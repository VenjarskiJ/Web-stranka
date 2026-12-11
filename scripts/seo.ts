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
    const item = works.find((w) => w.id + ".html" === key);
    const title = item
      ? item.title + " · " + identity.name
      : "Jaroslav Venjarski · Počítačové videnie";
    const body = item
      ? '<div class="atlas"><header class="mast"><a href="./#research">← Jaroslav Venjarski</a><a href="./#publications">Publications</a><a href="./#contact">Contact</a></header><main>' +
        page().match(
          new RegExp('<article id="' + item.id + '"[\\s\\S]*?</article>'),
        )![0] +
        "<section><h2>" +
        publications[item.paper].title +
        "</h2><p>" +
        publications[item.paper].authors +
        '</p><a href="' +
        publications[item.paper].url +
        '">Read paper · DOI ↗</a></section></main></div>'
      : page(true);
    return html
      .replace(
        /<div id="root">[\s\S]*?<\/div>\s*<\/body>/,
        '<div id="root">' + body + "</div></body>",
      )
      .replaceAll(escapeHtml(identity.title), escapeHtml(title))
      .replaceAll('"' + url + '"', '"' + absolute(key) + '"')
      .replace(
        '<html lang="en">',
        item ? '<html lang="en">' : '<html lang="sk">',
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
      const fallback = page();
      return html
        .replace("<!-- portfolio:seo -->", head)
        .replace("<!-- portfolio:initial -->", fallback);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const key = req.url?.split("?")[0].slice(1) ?? "";
        if (Object.hasOwn(plates, key)) {
          res.setHeader("Content-Type", "image/svg+xml");
          res.end(plates[key]);
          return;
        }
        if (key === "sk.html" || works.some((w) => key === w.id + ".html")) {
          server
            .transformIndexHtml(
              "/index.html",
              readFileSync("index.html", "utf8"),
            )
            .then((html) => {
              res.setHeader("Content-Type", "text/html; charset=utf-8");
              res.end(edition(html, key));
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
      for (const key of ["sk.html", ...works.map((w) => w.id + ".html")])
        writeFileSync(resolve(dir, key), edition(html, key));
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(plates))
        this.emitFile({ type: "asset", fileName, source });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeHtml(url)}</loc></url></urlset>\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n\nSitemap: ${absolute("sitemap.xml")}\n`,
      });
    },
  };
}
import { page, plates } from "../src/atlas/page";
import { works, publications } from "../src/content/papers";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
