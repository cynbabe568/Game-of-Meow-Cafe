import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const read = (path) => readFileSync("dist/" + path, "utf8");
const data = (path) =>
  "data:image/webp;base64," + readFileSync("dist/" + path).toString("base64");
const assets = readdirSync("dist/assets");
const bundle = (ext) => read("assets/" + assets.find((x) => x.endsWith(ext)));
const css = bundle(".css").replace("/cafe.webp", data("cafe.webp"));
const js = bundle(".js").replace(/<\/script/gi, "<\\/script");
const files = Object.fromEntries(
  assets
    .filter((x) => x.endsWith(".webp"))
    .map((x) => [x, data("assets/" + x)]),
);
const html = read("index.html")
  .replace(
    /<script .*?<\/script>/,
    () =>
      `<script id="packed-art" type="application/json">${JSON.stringify(files)}</script><script type="module">${js}</script>`,
  )
  .replace(/<link rel="stylesheet".*?>/, () => `<style>${css}</style>`);
writeFileSync("dist/Meow-Cafe.html", html);
