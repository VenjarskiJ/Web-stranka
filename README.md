
# Jaroslav Venjarski — portfolio

React/Vite portfolio with English and Slovak content, research publications, an interactive lab, and the Jaro companion.

## Development

Install from `package-lock.json` with `npm ci`, then run `npm run dev`. Build with `npm run build`.

## The Missing View

The homepage is an interactive bilingual React portfolio with a canvas portrait, three hands-on research studies and two optional playgrounds. The Vite SEO plugin generates a static HTML edition for non-scripted visits. Each work has its own HTML entry. The optical sculpture uses inverse pinhole projection across multiple depth planes; the camera, landscape and glider are rendered with Canvas 2D and SVG, without a WebGL requirement. The camera moves through a bounded corridor rather than an unrestricted 3D city. The boatyard is synthetic, not an algorithm benchmark. The KRAFT comparison is a manually aligned crop, and the multiview study uses recorded video, not synthesized images.

Run `node scripts/atlas-test.cjs` after building, with Playwright available and Chrome installed. Local screenshots are saved under `.codex-tools/atlas`. The previous React experience remains accessible at `?studio`.

## Signal Room — interactive edition

The hero is a locally lit, textured BoomBox and a miniature Ingenuity helicopter. On desktop, drag the radio stage or use the arrow keys to orbit; scrolling changes the camera path. A single WebGL canvas runs a GPU particle field and a Three.js composer (bloom, velocity-sensitive chromatic/lens effects and a beat-driven wave). Enter the playground to perform on four synthesizer pads (1–4) and fly with WASD/arrows or tap a beacon for autopilot. Three captures unlock the colour remix; Escape returns to the exhibition. Sound starts muted and needs a user gesture.

Touch, reduced-motion and constrained devices start with a local studio render. The flight and beat controls remain playable without WebGL. The 3D edition is optional; rendering pauses offscreen and in hidden tabs. Credits, source links and usage terms live in `public/models/credits.html`. The geometry in BoomBox is unmodified; to reproduce the lightweight texture pack, run `python scripts/pack-radio.py ORIGINAL.glb public/models/boombox.glb` with Pillow. Build validates GLB, HDR and preview assets before and after bundling.

The camera lab retains its controls, and the About portrait is the original image with optional hover-only luminance parallax, not a reconstruction. The shader does not change the image supplied to search engines.

## Search identity and a custom domain

GitHub Pages builds use the deployed base URL reported by the Pages service for the canonical URL, portrait metadata and sitemap. This reads the existing hosting configuration; it does not set a domain or change DNS. Local builds without `SITE_URL` use `https://venjarskij.github.io/Web-stranka/`. Identity is centralized in `src/content/site.ts`.

Google supports a separate site name at a domain/subdomain root, not a project subdirectory. Adding metadata at `/Web-stranka/` alone cannot guarantee replacement of the `github.io` site label. A project-level `robots.txt` also does not control the hostname root.

The photo in About is the same image referenced by the profile's `primaryImageOfPage`, the person's `image`, and the social preview tags. The JV monogram is the separate site favicon. Google chooses whether to show a portrait and uses one favicon per hostname; neither appearance can be forced.

To finish a domain migration: register/select the owner's domain, configure GitHub Pages and DNS, set `SITE_URL` to the new HTTPS root in the build environment, rebuild and deploy, and request indexing in Google Search Console. Add `public/CNAME` only after the domain and GitHub Pages settings are actually configured. Do not point canonical URLs to an unconfigured domain. An alternative for the Google site-name field is serving the portfolio directly at `https://venjarskij.github.io/`; that still retains `github.io` in the URL.

## Jaro

`public/companion/jaro.webp` is a local export of the owner's existing v2 Jaro atlas (192×208 cells, 8×11 grid). It needs no Pets API or expiring URL in the browser. `source.json` records its stable source identity. The site does not modify the active pet in the app.

The companion greets, occasionally walks on desktop, looks toward nearby pointer movement and opens the contact options. On mobile it sits below the hero text instead of covering page buttons. Reduced-motion preferences stop sprite animation; background tabs and off-screen sprites pause it. Visitors can hide it and restore it from the footer. The former placeholder portrait card has been removed.

The optional `scripts/prepare-web-assets.py` reproduces favicon PNGs and the optimized atlas from a downloaded source at `.codex-tools/jaro-spritesheet.png`, using Pillow. Generated production assets are checked in, so Python and Pets access are not needed for normal builds.
