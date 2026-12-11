// Production regression suite. Requires Playwright and a local Chromium browser.
const { chromium } = require("playwright"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const { join, resolve, extname } = require("node:path"),
  zlib = require("node:zlib");
const server = require("node:http").createServer((req, res) => {
  const f = resolve(
    "dist",
    "." +
      (req.url.split("?")[0] === "/" ? "/index.html" : req.url.split("?")[0]),
  );
  if (
    !f.startsWith(resolve("dist") + require("node:path").sep) ||
    !fs.existsSync(f) ||
    !fs.statSync(f).isFile()
  ) {
    res.writeHead(404);
    res.end();
    return;
  }
  const ext = extname(f),
    type =
      {
        ".svg": "image/svg+xml",
        ".html": "text/html; charset=utf-8",
        ".js": "application/javascript",
        ".css": "text/css",
        ".png": "image/png",
        ".ttf": "font/ttf",
        ".wasm": "application/wasm",
      }[ext] || "application/octet-stream";
  const data = fs.readFileSync(f);
  const compressed = /html|js|css|svg/.test(ext);
  res.writeHead(200, {
    "Content-Type": type,
    ...(compressed ? { "Content-Encoding": "gzip" } : {}),
  });
  res.end(compressed ? zlib.gzipSync(data) : data);
});
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: process.env.TEST_WEBGL ? [] : ["--disable-webgl"],
  });
  try {
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const url = "http://127.0.0.1:" + server.address().port + "/";
    const errors = [],
      dir = ".codex-tools/atlas";
    fs.mkdirSync(dir, { recursive: true });
    for (const mode of ["desktop", "phone", "static"]) {
      const phone = mode === "phone",
        js = mode !== "static";
      const page = await browser.newPage({
        viewport: phone
          ? { width: 390, height: 844 }
          : { width: 1440, height: 900 },
        isMobile: phone,
        hasTouch: phone,
        javaScriptEnabled: js,
        reducedMotion: phone ? "reduce" : "no-preference",
      });
      page.setDefaultTimeout(5000);
      page.on("pageerror", (e) => errors.push(String(e)));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      if (js)
        await page.addInitScript(() => {
          window.vitals = { cls: 0, lcp: 0 };
          new PerformanceObserver((l) =>
            l.getEntries().forEach((x) => {
              if (!x.hadRecentInput) vitals.cls += x.value;
            }),
          ).observe({ type: "layout-shift", buffered: true });
          new PerformanceObserver(
            (l) => (vitals.lcp = l.getEntries().at(-1).startTime),
          ).observe({ type: "largest-contentful-paint", buffered: true });
        });
      await page.goto(url, { waitUntil: "networkidle" });
      if (js) await page.waitForSelector(".painted");
      await page.waitForTimeout(900);
      console.log(
        mode,
        await page.evaluate(() => [
          innerWidth,
          document.documentElement.scrollWidth,
          window.vitals,
        ]),
      );
      await page.screenshot({ path: join(dir, mode + "-vision.png") });
      assert.equal(
        await page.locator(js ? ".publication-row" : ".paper").count(),
        5,
      );
      if (js) {
        const click = async (selector) =>
          page.locator(selector)[phone ? "tap" : "click"]();
        await click(".print-tabs button:nth-child(3)");
        await page.locator(".optical-print input").press("ArrowRight");
        await page.waitForSelector('.exposed-frame[src*="01.webp"]');
        if (!phone) {
          const box = await page.locator(".orbiting").boundingBox();
          await page.mouse.move(
            box.x + box.width * 0.5,
            box.y + box.height * 0.5,
          );
          await page.mouse.down();
          await page.mouse.move(
            box.x + box.width * 0.72,
            box.y + box.height * 0.5,
          );
          await page.mouse.up();
          assert.notEqual(
            await page.locator(".optical-print input").inputValue(),
            "1",
          );
        }
        await click(".print-tabs button:first-child");
        await click(".entry-actions button");
        await page.waitForSelector(".contact-modal, [role=dialog]");
        await page.keyboard.press("Escape");
        await click('.quick-links a[href="#research"]');
        await page.waitForTimeout(1500);
        await page.screenshot({ path: join(dir, mode + "-work.png") });
        await click(".pair > div:first-child button:nth-of-type(3)");
        assert.equal(
          await page.locator(".pair [aria-pressed=true]").count(),
          2,
        );
        await page.locator("#viewpoints input").press("ArrowRight");
        await page.locator("#stitching input").press("ArrowLeft");
        await click(".bonus button:first-child");
        await page.waitForSelector("#flight[open]");
        await page.getByText("Camera · 0 m").click();
        await page.waitForSelector("#snap:visible");
        await page.keyboard.press("Escape");
        await click(".bonus button:last-child");
        await page.waitForSelector("#signal-room");
        await page.locator(".room-enter").click();
        await page.locator(".room-beacon").click();
        await page.waitForFunction(() =>
          document
            .querySelector(".room-console output")
            ?.textContent.includes("01 / 03"),
        );
        await page.keyboard.press("Escape");
        await page.goto(url + "sk.html#publications");
        await page.waitForSelector(".publication-row");
        await page.waitForTimeout(1200);
        await page.screenshot({ path: join(dir, mode + "-sk.png") });
      } else {
        await page.locator('.mast a[href="#publications"]').click();
        await page.goBack();
        await page.locator('.mast a[href="#contact"]').click();
      }
      for (const path of ["viewpoints", "kraft", "stitching"]) {
        await page.goto(url + path + ".html");
        if (js) await page.waitForSelector(".demo-frame");
        assert.match(
          await page.locator("section a").getAttribute("href"),
          /doi.org/,
        );
      }
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await browser.close();
    server.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
