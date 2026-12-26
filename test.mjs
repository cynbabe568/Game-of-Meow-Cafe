import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
  slowMo: 40,
});
const p = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
});
const errors = [];
p.on("pageerror", (e) => {
  console.log(e);
  errors.push(e);
});
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text());
});
p.setDefaultTimeout(15000);
const click = (a) =>
  (a === "prep"
    ? p.locator("#bubble")
    : p.locator('[data-a="' + a + '"]').first()
  ).click();
const read = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("meow-cafe-v1")));
await p.goto(process.env.URL || "http://localhost:5173");
await p.waitForTimeout(900);
await p.screenshot({ path: "/tmp/start.png" });
await p.locator('[data-a="lang:fr"]').tap();
await click("start");
await p.waitForTimeout(1500);
await p.screenshot({ path: "/tmp/game.png" });
const tapActor = async (selector, dy) => {
  const box = await p.locator(selector).boundingBox();
  await p.touchscreen.tap(box.x + box.width / 2, box.y + dy);
};
await tapActor('#tags [data-a="cat:0"]', -30);
await p.waitForSelector('[data-a="love:0"]');
await click("close");
await tapActor("#guest-tag", 110);
await p.waitForSelector('[data-a="serve"]');
await click("close");
await p.locator("nav button").first().tap();
await click("close");
await click("prep");
await click("serve");
assert.ok(await p.locator("#feedback").innerText());
await click("item:0");
await click("item:1");
await click("serve");
assert.equal((await read()).coins, 531);
await click("cats");
await p.locator('dialog [data-a="cat:0"]').click();
await click("love:0");
await click("food");
await click("love:2");
await p.reload();
assert.equal((await read()).bond[0], 8);
assert.equal(await p.title(), "Café Miaou");
await p.setViewportSize({ width: 320, height: 650 });
for (const lang of ["en", "zh", "ja", "fr"]) {
  await click("settings");
  await click("languages");
  await click("lang:" + lang);
  await click("close");
  await p.waitForSelector('#bubble[data-phase="wait"]');
  for (const a of ["prep", "shop", "progress", "cats"]) {
    await click(a);
    assert.deepEqual(
      await p.evaluate(() =>
        Array.from(document.querySelectorAll("dialog,button,nav,header"))
          .filter((b) => b.scrollWidth > b.clientWidth + 2)
          .map((b) => b.innerText),
      ),
      [],
    );
    await click("close");
  }
}
await p.setViewportSize({ width: 1280, height: 760 });
await p.waitForTimeout(1300);
await p.screenshot({ path: "/tmp/desk.png" });
assert.deepEqual(errors, []);
for (let n = 1; n < 8; n++) {
  await p.waitForSelector('#bubble[data-phase="wait"]');
  const order = (await read()).order;
  await click("prep");
  for (const j of [
    [0, 1],
    [0, 2, 3],
    [4, 2],
    [5, 6, 7],
    [2, 8, 9],
  ][order]) {
    await click("item:" + j);
    await p.locator('[data-a="item:' + j + '"].primary').waitFor();
  }
  assert.deepEqual(
    await p
      .locator(".grid .primary")
      .evaluateAll((bs) => bs.map((b) => b.dataset.a).sort()),
    [
      [0, 1],
      [0, 2, 3],
      [4, 2],
      [5, 6, 7],
      [2, 8, 9],
    ][order]
      .map((x) => "item:" + x)
      .sort(),
  );
  await click("serve");
  await p.waitForSelector("dialog", { state: "hidden" });
  assert.equal((await read()).xp, n + 1);
}
assert.equal((await read()).xp, 8);
await click("cats");
await click("adopt:1");
await click("close");
await click("shop");
await click("buy:0");
await p.waitForTimeout(300);
await p.mouse.move(179, 517);
await p.mouse.down();
await p.mouse.move(330, 460, { steps: 8 });
await p.mouse.up();
await p.reload();
assert.ok((await read()).places[0][0] > 0.22);
assert.equal((await read()).bond[1], 0);
assert.deepEqual(errors, []);
// Exercise remaining controls in a funded copy of the same playtest save.
const funded = await browser.newPage({
  viewport: { width: 1280, height: 760 },
});
funded.on("pageerror", (e) => errors.push(e));
await funded.addInitScript(
  (data) => localStorage.setItem("meow-cafe-v1", JSON.stringify(data)),
  { ...(await read()), coins: 5000, order: 1 },
);
await funded.goto(p.url());
await funded.locator("#counter").click();
await funded.locator(".close").click();
await funded.locator("section").click();
await funded.locator(".close").click();
await funded.locator("nav button").last().click();
await funded.locator(".close").click();
const hit = async (a) =>
  funded
    .locator('[data-a="' + a + '"]')
    .first()
    .click();
await hit("settings");
await hit("help");
await hit("start");
await hit("cat:0");
await hit("love:1");
for (const i of [3, 4]) {
  await hit("food");
  await hit("love:" + i);
}
await hit("close");
for (const i of [2, 3]) {
  await hit("cats");
  await hit("adopt:" + i);
  await hit("close");
}
for (const i of [1, 2, 3, 4]) {
  await hit("shop");
  await hit("buy:" + i);
}
const result = await funded.evaluate(() =>
  JSON.parse(localStorage.getItem("meow-cafe-v1")),
);
assert.equal(Object.keys(result.places).length, 5);
assert.deepEqual(result.bond, [37, 0, 0, 0]);
await funded.screenshot({ path: "/tmp/full.png" });
assert.deepEqual(errors, []);
await browser.close();
