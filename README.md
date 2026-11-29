
# Jaroslav Venjarski — portfolio

React/Vite portfolio with English and Slovak content, research publications, an interactive lab, and the Jaro companion.

## Development

Install from `package-lock.json` with `npm ci`, then run `npm run dev`. Build with `npm run build`.

## Search identity and a custom domain

The default canonical URL is `https://venjarskij.github.io/Web-stranka/`. The build injects the title, description, WebSite/ProfilePage/Person JSON-LD, favicon links, initial readable HTML, sitemap, and robots file. Identity is centralized in `src/content/site.ts`.

Google supports a separate site name at a domain/subdomain root, not a project subdirectory. Adding metadata at `/Web-stranka/` alone cannot guarantee replacement of the `github.io` site label. A project-level `robots.txt` also does not control the hostname root.

To finish a domain migration: register/select the owner's domain, configure GitHub Pages and DNS, set `SITE_URL` to the new HTTPS root in the build environment, rebuild and deploy, and request indexing in Google Search Console. Add `public/CNAME` only after the domain and GitHub Pages settings are actually configured. Do not point canonical URLs to an unconfigured domain. An alternative for the Google site-name field is serving the portfolio directly at `https://venjarskij.github.io/`; that still retains `github.io` in the URL.

## Jaro

`public/companion/jaro.webp` is a local export of the owner's existing v2 Jaro atlas (192×208 cells, 8×11 grid). It needs no Pets API or expiring URL in the browser. `source.json` records its stable source identity. The site does not modify the active pet in the app.

The companion greets, occasionally walks on desktop, looks toward nearby pointer movement and opens the contact options. On mobile it sits in the hero visual instead of covering page buttons. Reduced-motion preferences stop sprite animation; background tabs pause it. Visitors can hide it and restore it from the footer.

The optional `scripts/prepare-web-assets.py` reproduces favicon PNGs and the optimized atlas from a downloaded source at `.codex-tools/jaro-spritesheet.png`, using Pillow. Generated production assets are checked in, so Python and Pets access are not needed for normal builds.
