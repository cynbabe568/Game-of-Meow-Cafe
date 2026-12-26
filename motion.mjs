import { readdirSync, statSync } from "node:fs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage({ viewport: { width: 960, height: 640 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e));
// Phaser turns downloaded files into blob URLs. Associate them with
// this pack's distinct byte lengths to check frames actually drawn.
const sizes = Object.fromEntries(
  readdirSync("public/assets")
    .filter((x) => x.endsWith(".webp"))
    .map((x) => [statSync("public/assets/" + x).size, x]),
);
assert.equal(Object.keys(sizes).length, 54);
await p.addInitScript((sizes) => {
  const blobs = new Map(),
    original = URL.createObjectURL;
  URL.createObjectURL = function (blob) {
    const url = original.call(URL, blob);
    blobs.set(url, sizes[blob.size]);
    return url;
  };
  localStorage.setItem(
    "meow-cafe-v1",
    JSON.stringify({
      lang: "en",
      guest: Number(location.search.slice(1)),
      opened: true,
      bond: [10, 10, 10, 10],
      time: 2,
    }),
  );
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  window.seen = new Set();
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...args) {
    if (this.canvas.parentElement?.id === "world" && img.src) {
      const file = blobs.get(img.src);
      window.seen.add(file);
      if (file?.endsWith("-sit.webp")) window.satAt ??= performance.now();
      if (
        window.satAt &&
        file?.startsWith("visitor-") &&
        file.includes("-walk-")
      )
        window.mealDuration ??= performance.now() - window.satAt;
    }
    return draw.call(this, img, ...args);
  };
}, sizes);
const url = process.env.URL || "http://localhost:5173";
await p.goto(url);
p.setDefaultTimeout(22000);
const seen = (file) =>
  p.waitForFunction((file) => window.seen.has(file + ".webp"), file);
async function checkMeal() {
  await p.waitForFunction(() => window.mealDuration > 0);
  const ms = await p.evaluate(() => window.mealDuration);
  console.log("Seated for", ms, "ms");
  assert.ok(ms >= 4300 && ms < 10000);
}
await p.waitForSelector('#bubble[data-phase="wait"]');
for (const n of [1, 2, 3, 4]) await seen("visitor-1-walk-" + n);
await p.locator("#bubble").click();
for (const a of ["item:0", "item:1", "serve"])
  await p.locator('[data-a="' + a + '"]').click();
await seen("visitor-1-sit");
await p.screenshot({ path: "/tmp/paint-seat.png" });
await p.evaluate(() => window.seen.clear());
await checkMeal();
for (const n of [1, 2, 3, 4]) await seen("visitor-1-walk-" + n);
for (const name of ["naihuang", "zhima", "xueqiu", "mashu"]) {
  for (const pose of [
    "idle",
    "happy",
    "sleep",
    "walk-1",
    "walk-2",
    "walk-3",
    "walk-4",
  ]) {
    await seen("cat-" + name + "-" + pose);
  }
}
for (let i = 1; i <= 3; i++) {
  const [width, height] = [
    [390, 844],
    [320, 650],
    [844, 390],
  ][i - 1];
  await p.setViewportSize({ width, height });
  await p.goto(url + "?" + i);
  await p.waitForSelector('#bubble[data-phase="wait"]');
  await p.screenshot({ path: "/tmp/order" + i + ".png" });
  const clear = await p.evaluate(() => {
    const b = document.querySelector("#bubble").getBoundingClientRect();
    return ["header", "#counter", "nav"].every((selector) => {
      const r = document.querySelector(selector).getBoundingClientRect();
      return (
        r.bottom < b.top ||
        r.top > b.bottom ||
        r.right < b.left ||
        r.left > b.right
      );
    });
  });
  assert.ok(clear);
  await p.locator("#bubble").click();
  for (const a of ["item:0", "item:1", "serve"])
    await p.locator('[data-a="' + a + '"]').click();
  await seen("visitor-" + (i + 1) + "-sit");
  await p.screenshot({ path: "/tmp/sitting" + i + ".png" });
  if (i === 1) {
    await p.locator('[data-a="settings"]').click();
    await p.waitForTimeout(1200);
    await p.locator(".close").click();
    await p.setViewportSize({ width: 844, height: 390 });
  }
  await checkMeal();
}
assert.deepEqual(errors, []);
await browser.close();
