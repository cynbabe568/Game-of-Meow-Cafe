import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const url = process.env.URL || "http://localhost:4222/Game-of-Meow-Cafe/";
const folder = process.env.SHOTS || "/tmp/cafe-routes";
async function run(lang, width, height) {
  const p = await browser.newPage({
    viewport: { width, height },
    hasTouch: width < 600,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const click = (a) =>
    p
      .locator('[data-a="' + a + '"]')
      .first()
      .click();
  const phase = (name) =>
    p.locator('#bubble[data-phase="' + name + '"]').waitFor({ timeout: 15000 });
  const shot = async (name, delay) => {
    await phase(name);
    await p.waitForTimeout(delay);
    const [tag, bub] = await Promise.all(
      ["#guest-tag", "#bubble"].map((s) => p.locator(s).boundingBox()),
    );
    assert.ok(
      tag.y > bub.y + bub.height &&
        Math.abs(tag.x + tag.width / 2 - bub.x - bub.width / 2) < 5,
      name,
    );
    await p.screenshot({
      path: folder + "/" + lang + "-" + width + "-" + name + ".png",
    });
    return tag.x + tag.width / 2;
  };
  await p.goto(url);
  await click("lang:" + lang);
  await click("start");
  const entry = await shot("enter", 380);
  const stop = await shot("wait", 200);
  assert.ok(entry > stop + 8);
  if (width < 600) {
    const session = await p.context().newCDPSession(p);
    const swipe = async (a, b) => {
      const send = (type, x) =>
        session.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x ? [{ x, y: Math.round(height * 0.65) }] : [],
        });
      await send("touchStart", a);
      for (let i = 1; i <= 6; i++)
        await send("touchMove", a + ((b - a) * i) / 6);
      await send("touchEnd");
      await p.waitForTimeout(100);
    };
    const fixed = async () =>
      Promise.all(["header", "nav"].map((s) => p.locator(s).boundingBox()));
    const ui = await fixed();
    const pan = () =>
      p.evaluate(() =>
        parseFloat(document.body.style.getPropertyValue("--pan")),
      );
    const start = await pan();
    for (let i = 0; i < 2; i++) await swipe(width - 25, 25);
    assert.ok((await pan()) < start - width);
    assert.deepEqual(await fixed(), ui);
    assert.equal(await p.locator("dialog[open]").count(), 0);
    for (let i = 0; i < 2; i++) await swipe(25, width - 25);
    assert.ok(Math.abs((await pan()) - start) < 2);
  }
  await p.locator("#bubble").click();
  for (const a of ["item:0", "item:1", "serve"]) await click(a);
  const seated = await shot("sit", 850);
  assert.ok(Math.abs(seated - stop) < 3);
  assert.ok((await shot("exit", 550)) > stop + 8);
  await p.waitForSelector("#bubble", { state: "hidden" });
  await p.reload();
  await phase("wait");
  const saved = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("meow-cafe-v1")),
  );
  assert.equal(saved.lang, lang);
  assert.equal(saved.reviews, 1);
  assert.ok(saved.coins >= 520);
  assert.deepEqual(errors, []);
  console.log(lang, width, height, entry, stop, saved.coins, "OK");
  await p.close();
}
try {
  for (const test of [
    ["zh", 390, 844],
    ["zh", 1440, 900],
    ["fr", 360, 800],
    ["en", 1280, 720],
    ["ja", 390, 844],
  ])
    await run(...test);
} finally {
  await browser.close();
}
