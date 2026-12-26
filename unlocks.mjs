import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await browser.newPage({
  viewport: { width: 320, height: 650 },
  hasTouch: true,
});
const url = process.env.URL || "http://localhost:5173";
p.setDefaultTimeout(5000);
await p.addInitScript(() => {
  const [lang, xp] = location.search.slice(1).split("-");
  localStorage.setItem(
    "meow-cafe-v1",
    JSON.stringify({ lang, xp: +xp, opened: true }),
  );
});
const hit = (a) =>
  p
    .locator('[data-a="' + a + '"]')
    .first()
    .click();
for (const lang of ["fr", "zh", "en", "ja"]) {
  const labels = JSON.parse(readFileSync("locales/" + lang + ".json", "utf8"));
  for (const xp of [0, 2, 4]) {
    await p.goto(url + "?" + lang + "-" + xp);
    for (const [menu, key, needed] of [
      ["shop", "buy:0", 2],
      ["cats", "adopt:1", 3],
    ]) {
      await hit(menu);
      const button = p.locator('[data-a="' + key + '"]');
      const locked = xp / 2 + 1 < needed;
      assert.equal(await button.isDisabled(), locked);
      if (locked) {
        assert.match(
          await button.innerText(),
          new RegExp("🔒.*" + needed, "s"),
        );
        assert.equal(
          await button.evaluate((el) => getComputedStyle(el).backgroundColor),
          "rgb(228, 226, 223)",
        );
        if (xp === 0)
          await p.screenshot({ path: "/tmp/" + menu + lang + ".png" });
        await hit("close");
      } else {
        await button.click();
        if (menu === "cats") {
          const back = p.locator('dialog [data-a="cats"]');
          assert.equal(await back.innerText(), labels.allCats);
          await back.click();
          await hit("close");
        }
      }
    }
    const save = await p.evaluate(() =>
      JSON.parse(localStorage.getItem("meow-cafe-v1")),
    );
    if (xp >= 2) assert.ok(save.places[0]);
    if (xp === 4) assert.equal(save.bond[1], 0);
    console.log(lang, xp / 2 + 1);
  }
}
await browser.close();
