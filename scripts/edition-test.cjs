// Run against the local production preview. Set EDITION_URL to override.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const base = process.env.EDITION_URL || "http://127.0.0.1:4219/";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--disable-webgl"],
  });
  const dir = ".codex-tools/edition";
  fs.mkdirSync(dir, { recursive: true });
  try {
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
      [320, 720],
    ]) {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h },
        hasTouch: w < 600,
        isMobile: w < 600,
        colorScheme: "dark",
        reducedMotion: "reduce",
      });
      const p = await ctx.newPage();
      p.setDefaultTimeout(5000);
      const problems = [];
      p.on("pageerror", (e) => problems.push(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400) problems.push(r.url());
      });
      const go = async (path) => {
        await p.goto(base + path);
        await p.locator(".theme-switch:visible").waitFor();
      };
      const theme = () => p.locator("html").getAttribute("data-theme");
      const fit = () =>
        p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
      const snap = async (name) => {
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({
          path: dir + "/" + w + "-" + name + ".jpg",
          quality: 90,
        });
      };
      await go("");

      assert.equal(await theme(), "dark");
      assert(await fit());
      await snap("dark");
      await p.locator(".specimen").scrollIntoViewIfNeeded();
      const range = p.locator(".sample-input");
      await range.waitFor({ state: "visible" });
      await range.focus();
      await range.press("End");
      assert.equal(await range.inputValue(), "100");
      await range.press("Home");
      assert.equal(await range.inputValue(), "0");
      await range.fill("53");
      await range.scrollIntoViewIfNeeded();
      const box = await range.boundingBox();
      const y = box.y + box.height / 2;
      if (w < 600) {
        await p.touchscreen.tap(box.x + box.width * 0.72, y);
      } else {
        await p.mouse.move(box.x + box.width * 0.53, y);
        await p.mouse.down();
        await p.mouse.move(box.x + box.width * 0.72, y, { steps: 10 });
        await p.mouse.up();
      }
      assert(Number(await range.inputValue()) > 65);
      const sample = () =>
        p
          .locator(".specimen canvas")
          .evaluate((c) =>
            Array.from(c.getContext("2d").getImageData(25, 25, 1, 1).data),
          );
      const before = await sample();
      await p.locator("[data-filter=tone]").click();
      assert.notDeepEqual(await sample(), before);
      assert.equal(
        await p.locator("[data-filter=tone]").getAttribute("aria-pressed"),
        "true",
      );
      await p.locator("[data-filter=edges]").click();
      assert.deepEqual(await sample(), before);
      await range.fill("61");
      await p.evaluate(() => scrollTo(0, 0));
      await p.locator(".theme-switch").click();
      assert.equal(await theme(), "light");
      await snap("light");
      await p.reload();
      assert.equal(await theme(), "light");
      for (const path of [
        "sk/",
        "sk/work/",
        "work/kraft/",
        "about/",
        "play/",
        "publications/",
        "contact/",
        "play/rooftop-cinema/",
        "play/missing-view/",
        "play/signal-room/",
        "play/data-lab/",
        "models/credits.html",
        "play/camera-lab/",
      ]) {
        await go(path);
        assert.equal(await theme(), "light", path);
        assert(await fit(), path);
        if (path === "sk/work/") await snap("work");
        if (path === "contact/") await snap("contact");
        if (path === "play/camera-lab/") {
          await p.locator(".research-playground--light").waitFor();
          await p.locator(".theme-switch").click();
          await p.locator(".research-playground--dark").waitFor();
          assert.equal(await theme(), "dark");
        }
      }
      await go("");
      assert.equal(await theme(), "dark");
      await p.emulateMedia({ colorScheme: "light" });
      assert.equal(
        await theme(),
        "dark",
        "an explicit choice overrides the OS",
      );
      await p.evaluate(() => localStorage.removeItem("jv:theme"));
      await p.reload();
      assert.equal(await theme(), "light", "a fresh visit follows the OS");
      await p.emulateMedia({ colorScheme: "dark" });
      await p.waitForFunction(
        () => document.documentElement.dataset.theme === "dark",
      );
      assert.deepEqual(problems, []);
      await ctx.close();
      console.log(w, "OK");
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
