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
    if (this.canvas.parentElement?.id === "world" && img.src)
      window.seen.add(blobs.get(img.src));
    return draw.call(this, img, ...args);
  };
}, sizes);
const url = process.env.URL || "http://localhost:5173";
await p.goto(url);
p.setDefaultTimeout(22000);
const seen = (file) =>
  p.waitForFunction((file) => window.seen.has(file + ".webp"), file);
await seen("visitor-1-idle");
for (const n of [1, 2, 3, 4]) await seen("visitor-1-walk-" + n);
await p.locator("#bubble").click();
for (const a of ["item:0", "item:1", "serve"])
  await p.locator('[data-a="' + a + '"]').click();
await seen("visitor-1-sit");
await p.screenshot({ path: "/tmp/paint-seat.png" });
await p.evaluate(() => window.seen.clear());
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
  await p.goto(url + "?" + i);
  await seen("visitor-" + (i + 1) + "-idle");
  await p.locator("#bubble").click();
  for (const a of ["item:0", "item:1", "serve"])
    await p.locator('[data-a="' + a + '"]').click();
  await seen("visitor-" + (i + 1) + "-sit");
}
assert.deepEqual(errors, []);
await browser.close();
