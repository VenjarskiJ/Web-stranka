import { identity } from "../src/content/site";
import type { Plugin } from "vite";

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export function seoPlugin(configuredUrl: string = identity.url): Plugin {
  const siteUrl = new URL(configuredUrl);
  if (!["https:", "http:"].includes(siteUrl.protocol))
    throw new Error("SITE_URL must be an HTTP(S) URL.");
  siteUrl.search = "";
  siteUrl.hash = "";
  if (!siteUrl.pathname.endsWith("/")) siteUrl.pathname += "/";
  const url = siteUrl.href;
  const absolute = (file: string) => new URL(file, url).href;
  function edition(html: string, key: string) {
    const { path, sk } = resolvePage(key);
    const { body, title, description } = render(path, sk);
    const base =
      key === "404.html"
        ? siteUrl.pathname
        : "../".repeat(key.split("/").length - 1) || "./";
    const canonical = absolute(route(path, sk));
    const pageGraph = structuredClone(graph);
    Object.assign(pageGraph["@graph"][1], {
      "@id": canonical + "#profile",
      url: canonical,
      name: title,
      description,
      "@type": path === "" || path === "about" ? "ProfilePage" : "WebPage",
    });
    return html
      .replace(
        /<div id="root">[\s\S]*?<\/div>\s*<\/body>/,
        () => '<div id="root">' + body + "</div></body>",
      )
      .replace('<base href="./">', '<base href="' + base + '">')
      .replaceAll(escapeHtml(identity.title), escapeHtml(title))
      .replaceAll(escapeHtml(identity.description), escapeHtml(description))
      .replaceAll('"' + url + '"', '"' + canonical + '"')
      .replace(
        /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
        () =>
          '<script type="application/ld+json">' +
          JSON.stringify(pageGraph).replace(/</g, "\\u003c") +
          "</script>",
      )
      .replace('<html lang="en">', sk ? '<html lang="sk">' : '<html lang="en">')
      .replace('content="en_GB"', sk ? 'content="sk_SK"' : 'content="en_GB"')
      .replace(
        'locale:alternate" content="sk_SK"',
        sk
          ? 'locale:alternate" content="en_GB"'
          : 'locale:alternate" content="sk_SK"',
      )
      .replace(
        "index,follow,",
        path === "404" ? "noindex,follow," : "index,follow,",
      );
  }
  const portrait = identity.portrait;
  const portraitUrl = absolute(portrait.file);
  const photoRef = { "@id": `${url}#portrait` };
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        url,
        name: identity.name,
        alternateName: "Jaroslav Venjarski — Research & Engineering",
        inLanguage: ["en", "sk"],
        publisher: { "@id": `${url}#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile`,
        url,
        name: identity.title,
        description: identity.description,
        isPartOf: { "@id": `${url}#website` },
        mainEntity: { "@id": `${url}#person` },
        primaryImageOfPage: photoRef,
      },
      {
        "@type": "Person",
        "@id": `${url}#person`,
        name: identity.name,
        url,
        image: photoRef,
        jobTitle: "Researcher, educator and research engineer",
        email: `mailto:${identity.email}`,
        sameAs: [...identity.profiles],
        knowsAbout: [
          "Computer vision",
          "3D reconstruction",
          "Novel view synthesis",
          "Signal processing",
          "Research engineering",
        ],
        affiliation: {
          "@type": "CollegeOrUniversity",
          name: "Slovak University of Technology in Bratislava",
          url: "https://www.stuba.sk/",
        },
      },
      {
        "@type": "ImageObject",
        ...photoRef,
        url: portraitUrl,
        contentUrl: portraitUrl,
        width: portrait.width,
        height: portrait.height,
        caption: portrait.alt.en,
      },
    ],
  };
  return {
    name: "portfolio-search-identity",
    transformIndexHtml(html) {
      const head = `
    <title>${escapeHtml(identity.title)}</title>
    <meta name="description" content="${escapeHtml(identity.description)}" />
    <meta name="author" content="${identity.name}" />
    <meta name="application-name" content="${identity.name}" />
    <meta name="robots" content="index,follow,max-image-preview:large" />
    <meta property="og:type" content="profile" />
    <meta property="og:site_name" content="${identity.name}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${escapeHtml(identity.title)}" />
    <meta property="og:description" content="${escapeHtml(identity.description)}" />
    <meta property="og:locale" content="en_GB" />
    <meta property="og:locale:alternate" content="sk_SK" />
    <meta property="og:image" content="${portraitUrl}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="${portrait.width}" />
    <meta property="og:image:height" content="${portrait.height}" />
    <meta property="og:image:alt" content="${portrait.alt.en}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(identity.title)}" />
    <meta name="twitter:description" content="${escapeHtml(identity.description)}" />
    <meta name="twitter:image" content="${portraitUrl}" />
    <meta name="twitter:image:alt" content="${portrait.alt.en}" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
    <link rel="icon" type="image/png" sizes="192x192" href="./favicon-192.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />
    <link rel="manifest" href="./site.webmanifest" />
    <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>`;
      const fallback = render("", false).body;
      return html
        .replace("<!-- cinema:base -->", '<base href="./">')
        .replace("<!-- portfolio:seo -->", head)
        .replace("<!-- portfolio:initial -->", fallback);
    },
    configurePreviewServer(server) {
      // Match the static host on direct, extensionless URLs and deep misses.
      server.middlewares.use((req, res, next) => {
        const request = new URL(req.url ?? "/", "http://localhost");
        const raw = request.pathname.slice(1);
        if (!raw || raw === "index.html" || raw === "models/credits.html" || files.includes(raw)) return next();
        if (files.includes(raw + "/index.html")) {
          res.writeHead(301, { Location: "/" + raw + "/" + request.search });
          res.end();
          return;
        }
        if (
          files.includes(raw + "index.html") ||
          !req.headers.accept?.includes("text/html")
        )
          return next();
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        res.end(
          readFileSync(resolve(server.config.build.outDir, "404.html"), "utf8"),
        );
      });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const raw = req.url?.split("?")[0].slice(1) ?? "";
        if (!raw || raw === "models/credits.html") return next();
        if (files.includes(raw + "/index.html")) {
          res.writeHead(301, { Location: "/" + raw + "/" });
          res.end();
          return;
        }
        const key = raw.endsWith("/") ? raw + "index.html" : raw;
        if (Object.hasOwn(plates, key)) {
          res.setHeader("Content-Type", "image/svg+xml");
          res.end(plates[key]);
          return;
        }
        const missing =
          !files.includes(key) &&
          key !== "index.html" &&
          req.headers.accept?.includes("text/html") &&
          !key.startsWith("@");
        if (files.includes(key) || missing) {
          server
            .transformIndexHtml(
              "/index.html",
              readFileSync("index.html", "utf8"),
            )
            .then((html) => {
              res.setHeader("Content-Type", "text/html; charset=utf-8");
              if (missing) res.statusCode = 404;
              res.end(edition(html, missing ? "404.html" : key));
            })
            .catch(next);
          return;
        }
        next();
      });
    },
    writeBundle(options) {
      const dir = options.dir ?? "dist",
        html = readFileSync(resolve(dir, "index.html"), "utf8");
      for (const key of files) {
        mkdirSync(dirname(resolve(dir, key)), { recursive: true });
        writeFileSync(resolve(dir, key), edition(html, key));
      }
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(plates))
        this.emitFile({ type: "asset", fileName, source });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.flatMap((p) => [false, true].map((sk) => "<url><loc>" + escapeHtml(absolute(route(p, sk))) + "</loc></url>")).join("")}</urlset>\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n\nSitemap: ${absolute("sitemap.xml")}\n`,
      });
    },
  };
}
import { plates } from "../src/atlas/page";
import { files, paths, route, render, resolvePage } from "../src/cinema/pages";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
