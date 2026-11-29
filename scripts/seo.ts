import { identity } from '../src/content/site';
import type { Plugin } from 'vite';

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function seoPlugin(configuredUrl: string = identity.url): Plugin {
  const siteUrl = new URL(configuredUrl);
  if (!['https:', 'http:'].includes(siteUrl.protocol)) throw new Error('SITE_URL must be an HTTP(S) URL.');
  siteUrl.search = '';
  siteUrl.hash = '';
  if (!siteUrl.pathname.endsWith('/')) siteUrl.pathname += '/';
  const url = siteUrl.href;
  const absolute = (file: string) => new URL(file, url).href;
  const portrait = identity.portrait;
  const portraitUrl = absolute(portrait.file);
  const photoRef = { '@id': `${url}#portrait` };
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${url}#website`, url, name: identity.name, alternateName: 'Jaroslav Venjarski — Research & Engineering', inLanguage: ['en', 'sk'], publisher: { '@id': `${url}#person` } },
      { '@type': 'ProfilePage', '@id': `${url}#profile`, url, name: identity.title, description: identity.description, isPartOf: { '@id': `${url}#website` }, mainEntity: { '@id': `${url}#person` }, primaryImageOfPage: photoRef },
      { '@type': 'Person', '@id': `${url}#person`, name: identity.name, url, image: photoRef, jobTitle: 'Researcher, educator and research engineer', email: `mailto:${identity.email}`, sameAs: [...identity.profiles], knowsAbout: ['Computer vision', '3D reconstruction', 'Novel view synthesis', 'Signal processing', 'Research engineering'], affiliation: { '@type': 'CollegeOrUniversity', name: 'Slovak University of Technology in Bratislava', url: 'https://www.stuba.sk/' } },
      { '@type': 'ImageObject', ...photoRef, url: portraitUrl, contentUrl: portraitUrl, width: portrait.width, height: portrait.height, caption: portrait.alt.en },
    ],
  };
  return {
    name: 'portfolio-search-identity',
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
    <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`;
      const fallback = `<main class="initial-profile" style="max-width:880px;margin:100px auto;padding:32px;font:18px/1.6 system-ui;color:#edf7ff;background:#08101c;border-radius:24px"><p>Research · Engineering · Education</p><h1>${identity.name}</h1><h2>Researching what machines can see. Building what people can experience.</h2><p>${identity.description}</p><p>Computer vision, 3D reconstruction, novel view synthesis and signal processing at the Slovak University of Technology in Bratislava.</p><p><a style="color:#67e8f9" href="mailto:${identity.email}">Discuss a research or project collaboration</a></p><p><a style="color:#c4b5fd" href="${identity.profiles[0]}">Publications on ResearchGate</a> · <a style="color:#c4b5fd" href="${identity.profiles[1]}">ORCID</a></p><noscript><img src="./${portrait.file}" alt="${portrait.alt.en}" width="110" height="113"><p>Enable JavaScript to explore the interactive portfolio.</p></noscript></main>`;
      return html.replace('<!-- portfolio:seo -->', head).replace('<!-- portfolio:initial -->', fallback);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeHtml(url)}</loc></url></urlset>\n` });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${absolute('sitemap.xml')}\n` });
    },
  };
}
