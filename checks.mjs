import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
for (const [order, items] of [
  [0, 1],
  [0, 2, 3],
  [4, 2],
  [5, 6, 7],
  [2, 8, 9],
].entries()) {
  const p = await b.newPage({
    hasTouch: true,
    viewport: { width: 360, height: 740 },
  });
  p.setDefaultTimeout(4000);
  await p.addInitScript(
    (order) =>
      localStorage.setItem(
        "meow-cafe-v1",
        JSON.stringify({ lang: "fr", opened: true, order, xp: 8 }),
      ),
    order,
  );
  await p.goto(process.env.URL || "http://localhost:5173");
  await p.waitForTimeout(600);
  await p.locator("#bubble").tap();
  for (const i of items) await p.locator('[data-a="item:' + i + '"]').tap();
  await p.locator('[data-a="serve"]').tap();
  assert.equal(
    await p.evaluate(() => JSON.parse(localStorage.getItem("meow-cafe-v1")).xp),
    9,
  );
  console.log(order, "pass");
  await p.close();
}
for (const raw of [
  "{",
  "null",
  '{"lang":"bad"}',
  JSON.stringify({
    lang: "fr",
    opened: true,
    order: 42,
    guest: "x",
    places: { 0: null, 1: [0.3, 0.7], 2: ["bad", 1] },
    bond: [-1, 90, {}, null],
    coins: 356,
    age: -1,
    xp: 2.3,
  }),
]) {
  const page = await b.newPage({ viewport: { width: 320, height: 650 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.addInitScript(
    (value) => localStorage.setItem("meow-cafe-v1", value),
    raw,
  );
  await page.goto(process.env.URL || "http://localhost:5173");
  if (raw.includes('"fr"')) {
    await page.waitForSelector("#bubble");
    await page.waitForTimeout(1200);
    assert.ok(
      await page.evaluate(() =>
        Array.from(document.querySelectorAll("nav button")).every(
          (btn) =>
            btn.scrollWidth <= btn.clientWidth &&
            getComputedStyle(btn).whiteSpace === "nowrap",
        ),
      ),
    );
    await page.locator("#counter").click();
    await page.locator(".close").click();
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("meow-cafe-v1")),
    );
    assert.deepEqual(saved.bond, [0, 90, -1, -1]);
    assert.deepEqual(saved.places, { 1: [0.3, 0.7] });
    assert.equal(saved.coins, 356);
    assert.equal(saved.order, 0);
    assert.equal(saved.xp, 0);
  } else await page.waitForSelector('[data-a="lang:zh"]');
  assert.deepEqual(errors, []);
  await page.close();
}
await b.close();
