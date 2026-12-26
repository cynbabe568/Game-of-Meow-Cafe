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
await b.close();
