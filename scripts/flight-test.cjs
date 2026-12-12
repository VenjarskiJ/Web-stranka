// Run against vite preview --port 4219. Chrome uses software WebGL in CI.
const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const base = process.env.EDITION_URL || "http://127.0.0.1:4219/";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  const dir = ".codex-tools/edition/";
  fs.mkdirSync(dir, { recursive: true });
  try {
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
      [820, 950],
      [320, 720],
    ]) {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h },
        isMobile: w < 600,
        hasTouch: w < 600,
        colorScheme: "dark",
      });
      const p = await ctx.newPage();
      p.setDefaultTimeout(6000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      p.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      const loc = (s) => p.locator(s);
      const snap = async (n) =>
        p.screenshot({ path: dir + w + "-" + n + ".jpg", quality: 92 });
      const click = async (selector) => {
        const node = loc(selector);
        // The cell drifts until hovered: scroll the static stage, not the sprite.
        await loc(".airspace").scrollIntoViewIfNeeded();
        const b = await node.boundingBox();
        const pt = [b.x + b.width / 2, b.y + b.height / 2];
        if (w < 600) await p.touchscreen.tap(...pt);
        else await p.mouse.click(...pt);
      };
      await p.goto(base + "sk/");
      await p.evaluate(() => document.fonts.ready);
      await loc(".swift canvas:visible").waitFor();
      await p.waitForTimeout(330);
      await snap("flight");
      const start = await loc(".swift").getAttribute("style");
      await p.mouse.move(w * 0.88, h * 0.42);
      await p.waitForTimeout(220);
      assert.notEqual(await loc(".swift").getAttribute("style"), start);
      await click(".cell-0");
      assert.equal(await loc(".exposures").innerText(), "1 / 3");
      await click(".cell-0");
      assert.equal(await loc(".exposures").innerText(), "1 / 3");
      await click(".cell-1");
      await click(".cell-2");
      assert.equal(await loc(".exposures").innerText(), "3 / 3");
      assert.match(await loc(".shot-link").getAttribute("href"), /stitching/);
      await p.waitForTimeout(450);
      await snap("shot");
      await loc(".motion-mode").click();
      await p.waitForTimeout(160);
      const held = await loc(".swift").getAttribute("style");
      await p.waitForTimeout(270);
      assert.equal(await loc(".swift").getAttribute("style"), held);
      await loc(".take-shot").press("Enter");
      assert.match(await loc(".shot-link").getAttribute("href"), /kraft/);
      await loc(".sound-mode").click();
      await loc(".sound-mode[aria-pressed=true]").waitFor();
      await loc(".sound-mode").click();
      await loc(".theme-switch").click();
      await snap("day");
      await loc(".echo-mode").click();
      await loc(".ear-game").waitFor();
      await snap("echo");
      await loc(".pads button").first().click();
      await loc(".pads button.lit").waitFor();
      if (w === 1440) {
        await p.waitForTimeout(420);
        await loc(".ear-game").evaluate((n) => {
          window.melody = [];
          new MutationObserver((changes) => {
            for (const c of changes)
              if (c.target.classList.contains("lit"))
                window.melody.push(+c.target.dataset.pad);
          }).observe(n.querySelector(".pads"), {
            attributes: true,
            attributeFilter: ["class"],
            subtree: true,
          });
        });
        await loc(".listen").click();
        for (const count of [3, 4, 5]) {
          await p.waitForFunction(
            (n) =>
              document.querySelector(".game-status").textContent ===
              "Teraz ty · 0 / " + n,
            count,
          );
          const melody = await p.evaluate(() =>
            window.melody.splice(
              -1 * +document.querySelector(".game-status").textContent.at(-1),
            ),
          );
          assert.equal(melody.length, count);
          for (const key of melody)
            await p.keyboard.press(["a", "s", "d", "f"][key]);
        }
        await loc(".game-status").filter({ hasText: "Výborne" }).waitFor();
      }
      await loc(".exit-echo").click();
      assert(await loc(".pilot").isVisible());
      await loc(".brief-grid summary").nth(1).click();
      await loc(".brief-grid details[open] .action-solid").click();
      assert.equal(
        await loc("#contact select").evaluate((n) => n.selectedIndex),
        1,
      );
      assert.deepEqual(errors, []);
      console.log(w, "WebGL, photos, pause, chimes, topic OK");
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
