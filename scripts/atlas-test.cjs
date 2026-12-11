// Production regression suite. Requires Playwright and a local Chromium browser.
const { chromium } = require("playwright"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
const { join, resolve, extname } = require("node:path"),
  zlib = require("node:zlib");
const server = require("node:http").createServer((req, res) => {
  const f = resolve(
    "dist",
    "." + req.url.split("?")[0].replace(/\/$/, "/index.html"),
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
        ".webp": "image/webp",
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
      dir = ".codex-tools/cinema";
    fs.mkdirSync(dir, { recursive: true });
    for (const mode of ["static", "phone", "desktop"]) {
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
      page.on("console", (m) => {
        if (m.type() === "error")
          errors.push(mode + " " + page.url() + ": " + m.text());
      });
      page.on("pageerror", (e) =>
        errors.push(mode + " " + page.url() + ": " + String(e)),
      );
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
      if (js) {
        const capture = (name) =>
          page.screenshot({ path: join(dir, mode + "-" + name + ".png") });
        const click = async (selector) =>
          page.locator(selector)[phone ? "tap" : "click"]();
        const open = async (key) => page.goto(url + key, { waitUntil: "load" });
        await page.waitForTimeout(330);
        const stats = await page.evaluate(() => {
          const entries = [
            ...performance.getEntriesByType("navigation"),
            ...performance.getEntriesByType("resource"),
          ];
          return {
            ...window.vitals,
            bytes: entries.reduce((a, b) => a + b.encodedBodySize, 0),
            resources: entries.map((e) => new URL(e.name).pathname),
          };
        });
        console.log(mode, stats);
        assert(stats.bytes < 1500000);
        assert(
          !stats.resources.some((s) => /game-|avatar|StageCanvas/.test(s)),
        );
        assert(await page.locator(".projectionist").isVisible());
        assert.equal(await page.locator(".print-tabs").count(), 0);
        await capture("home");
        if (!phone) {
          for (const [ms, name] of [
            [2050, "flight"],
            [1680, "catch"],
          ]) {
            await page.waitForTimeout(ms);
            await capture(name);
          }
          await click("#still");
          const before = await page.locator("#ribbon").getAttribute("style");
          await page.waitForTimeout(250);
          assert.equal(
            await page.locator("#ribbon").getAttribute("style"),
            before,
          );
          await page.emulateMedia({ reducedMotion: "reduce" });
          await page.reload();
          await page.waitForTimeout(180);
          await capture("still");
          await page.emulateMedia({ reducedMotion: "no-preference" });
        }
        await click('nav a[href="./work/"]');
        await page.waitForSelector(".study");
        await page.waitForTimeout(450);
        if (phone)
          await page.locator(".study").first().scrollIntoViewIfNeeded();
        const scroll = await page.evaluate(() => scrollY);
        await capture("work");
        await click("#kraft");
        await page.waitForSelector(".pair");
        await page.waitForTimeout(420);
        await capture("detail");
        await click(".pair > div:first-child button:nth-of-type(3)");
        assert.equal(
          await page.locator(".pair [aria-pressed=true]").count(),
          2,
        );
        await page.goBack();
        await page.waitForTimeout(440);
        assert.equal(await page.evaluate(() => scrollY), scroll);
        await capture("back");
        for (const key of ["viewpoints", "stitching"]) {
          await open("work/" + key + "/");
          await page.locator(".demo-frame input").press("ArrowRight");
          if (key === "stitching") {
            await click(".seam-button");
            assert.equal(
              await page.locator(".seam-button").getAttribute("aria-pressed"),
              "true",
            );
          }
        }
        await open("play/missing-view/");
        await click("#launch");
        await page.waitForSelector("#flight[open]");
        await page.getByText("Camera · 0 m").click();
        await page.waitForSelector("#snap:visible");
        await page.keyboard.press("Escape");
        await open("play/signal-room/");
        await click(".room-enter");
        await click(".room-beacon");
        await page.waitForFunction(() =>
          document
            .querySelector(".room-console output")
            ?.textContent.includes("01 / 03"),
        );
        await page.keyboard.press("Escape");
        await open("sk.html#publications");
        await page.waitForSelector(".citation");
        assert.equal(await page.locator(".citation").count(), 5);
        await open("");
        await click(phone ? ".projectionist" : ".ticket");
        await page.waitForSelector(".projector");
        if (phone) {
          await page.waitForSelector("#mix button");
          await click("#mix > div:nth-child(2) button:last-child");
          await click("#mix > button:last-child");
          await page.waitForSelector("[download]");
          await click("#fly");
          await page.touchscreen.tap(130, 400);
          await click("#fly");
        } else {
          await page.waitForTimeout(550);
          await page.locator(".projector canvas").focus();
          await page.keyboard.down("Space");
          const begin = Date.now();
          for (let k = 1; k <= 3; k++) {
            await page.waitForFunction(
              (n) =>
                document
                  .querySelector("[role=status]")
                  .textContent.includes(n + "/3"),
              k,
              { timeout: 16000 },
            );
            await capture("frame-" + k);
          }
          console.log("Three frames (ms)", Date.now() - begin);
          await page.keyboard.up("Space");
          await page.waitForTimeout(5940);
          await capture("film-a");
          await page.waitForSelector("a[download]");
          const [download] = await Promise.all([
            page.waitForEvent("download"),
            click("[download]"),
          ]);
          await download.saveAs(join(dir, "poster.png"));
          const real = fs.readFileSync(join(dir, "poster.png"));
          assert.equal(real.readUInt32BE(0), 0x89504e47);
          const dims = await page.evaluate(
            async (src) => {
              const img = new Image();
              img.src = src;
              await img.decode();
              return [img.width, img.height];
            },
            "data:image/png;base64," + real.toString("base64"),
          );
          assert.deepEqual(dims, [1080, 875]);
          await click("#edit");
          for (let k = 1; k <= 3; k++)
            await click("#mix > div:nth-child(" + k + ") button:last-child");
          await click("#mix > button:first-of-type");
          await page.waitForTimeout(5650);
          await capture("film-b");
          await page.waitForSelector("a[download]");
          assert.match(
            await page.locator("a[download]").getAttribute("download"),
            /111/,
          );
          await click(".controls a:not([download])");
          await page.waitForSelector(".memory[style]");
          await page.waitForTimeout(450);
          await capture("returned");
          await click(".projectionist");
          await page.waitForSelector("#audio");
          await page.waitForTimeout(430);
          await click("#audio");
          assert.equal(
            await page.locator("#audio").getAttribute("aria-pressed"),
            "true",
          );
          await click("#fly");
          await click("nav .sig");
          await page.waitForTimeout(450);
        }
        const keys = [
          "",
          "work/",
          "work/kraft/",
          "work/stitching/",
          "work/viewpoints/",
          "about/",
          "play/",
          "publications/",
          "contact/",
          "play/camera-lab/",
          "play/signal-room/",
          "play/data-lab/",
          "play/rooftop-cinema/",
          "play/missing-view/",
        ];
        for (const locale of ["", "sk/"]) {
          for (const key of keys) {
            await open(locale + key);
            await page.reload();
            assert.equal(await page.locator("h1").count(), 1, key);
            assert.equal(
              await page.locator("html").getAttribute("lang"),
              locale ? "sk" : "en",
            );
            if (key)
              assert.equal(
                await page.locator("nav [aria-current]").count(),
                1,
                key,
              );
            const link = key ? "nav .sig" : "nav a:nth-child(2)";
            await page.waitForTimeout(120);
            assert(
              await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
              key,
            );
            await click(link);
            await page.waitForURL(url + locale + (key ? "" : "work/"));
            // Wait for the shared element transition to finish before traversing again.
            if (!phone) await page.waitForTimeout(425);
            await page.goBack();
            if (!phone) await page.waitForTimeout(425);
            assert.equal(page.url(), url + locale + key);
          }
        }
        console.log(mode, "28 routes, direct, refresh and back OK");
      } else {
        await page.locator('nav a[href="./publications/"]').click();
        assert.equal(await page.locator(".citation").count(), 5);
        await page.goBack();
        await page.waitForTimeout(500);
        await page.locator('nav a[href="./contact/"]').click();
      }
      for (const path of ["viewpoints", "kraft", "stitching"]) {
        await page.goto(url + path + ".html");
        if (js) await page.waitForSelector(".demo-frame");
        assert.match(
          await page.locator(".citation h2 a").getAttribute("href"),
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
