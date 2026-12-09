
# Jaroslav Venjarski — portfolio

React/Vite portfolio with English and Slovak content, research publications, an interactive lab, and the Jaro companion.

## Development

Install from `package-lock.json` with `npm ci`, then run `npm run dev`. Build with `npm run build`.

## Spatial optics

The hero is a procedural trefoil viewed as reflected light, depth samples and a reconstructed triangle mesh. Scroll or choose a mode; on a capable desktop drag the specimen to rotate it, or focus it and use the arrow keys. The flying probe shares its canvas. Lenis and GSAP enhance fine-pointer desktop navigation only; native anchors and keyboard navigation remain available.

Touch, reduced-motion and constrained devices use three static illustrations generated from the same geometry (`node scripts/generate-optics.mjs`). The camera lab retains its sliders with an interactive plan view on these devices. The About portrait is still the original image, with an optional hover-only luminance-based parallax shader; it is not a reconstructed face. The shader does not change the image supplied to search engines.

## Search identity and a custom domain

GitHub Pages builds use the deployed base URL reported by the Pages service for the canonical URL, portrait metadata and sitemap. This reads the existing hosting configuration; it does not set a domain or change DNS. Local builds without `SITE_URL` use `https://venjarskij.github.io/Web-stranka/`. Identity is centralized in `src/content/site.ts`.

Google supports a separate site name at a domain/subdomain root, not a project subdirectory. Adding metadata at `/Web-stranka/` alone cannot guarantee replacement of the `github.io` site label. A project-level `robots.txt` also does not control the hostname root.

The photo in About is the same image referenced by the profile's `primaryImageOfPage`, the person's `image`, and the social preview tags. The JV monogram is the separate site favicon. Google chooses whether to show a portrait and uses one favicon per hostname; neither appearance can be forced.

To finish a domain migration: register/select the owner's domain, configure GitHub Pages and DNS, set `SITE_URL` to the new HTTPS root in the build environment, rebuild and deploy, and request indexing in Google Search Console. Add `public/CNAME` only after the domain and GitHub Pages settings are actually configured. Do not point canonical URLs to an unconfigured domain. An alternative for the Google site-name field is serving the portfolio directly at `https://venjarskij.github.io/`; that still retains `github.io` in the URL.

## Jaro

`public/companion/jaro.webp` is a local export of the owner's existing v2 Jaro atlas (192×208 cells, 8×11 grid). It needs no Pets API or expiring URL in the browser. `source.json` records its stable source identity. The site does not modify the active pet in the app.

The companion greets, occasionally walks on desktop, looks toward nearby pointer movement and opens the contact options. On mobile it sits below the hero text instead of covering page buttons. Reduced-motion preferences stop sprite animation; background tabs and off-screen sprites pause it. Visitors can hide it and restore it from the footer. The former placeholder portrait card has been removed.

The optional `scripts/prepare-web-assets.py` reproduces favicon PNGs and the optimized atlas from a downloaded source at `.codex-tools/jaro-spritesheet.png`, using Pillow. Generated production assets are checked in, so Python and Pets access are not needed for normal builds.

On desktop, the flying probe can be clicked or focused and activated with Enter. A brief light burst, shockwave and 48 fragments replace the probe; it returns after a six-second cooldown. The actual hit target follows the rendered projection and does not intercept the rest of the page. The effect is disabled on mobile and with reduced motion.
