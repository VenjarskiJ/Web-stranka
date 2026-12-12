
# Jaroslav Venjarski — portfolio

React/Vite portfolio with English and Slovak content, research publications, an interactive lab, and the Jaro companion.

## Development

Install from `package-lock.json` with `npm ci`, then run `npm run dev`. Build with `npm run build`.

## Flight deck — current edition

The English and Slovak pages are pre-rendered by Vite from `src/cinema/pages.ts`. Work, publications and contact links work without JavaScript. The homepage opens with three flying research frames. Click one to reveal its question and project link, or choose the bird to cycle through them. Without JavaScript each frame is a direct link. A collaboration picker passes the topic to the contact form without transmitting any personal data.

The [original hummingbird illustration](docs/prism-swift.md) is animated with a WebGL2 feather rig (`plumage.ts`) and a 2D light field (`spectrum.ts`). Without WebGL, the local WebP remains visible. Motion pauses offscreen or when the tab is hidden. Settings respect reduced motion and a manual pause. Select **Play Echo** to play notes on A/S/D/F or repeat three patterns with the pads. Audio is off until explicitly enabled. No microphone access or remote calls.

The HiRISE photograph (PIA22512; NASA/JPL-Caltech/University of Arizona) is included locally as `public/lyot-dune.webp`. `edge-study.ts` derives a Sobel edge image and a five-colour luminance map from it. A native range input clips the selected result; dragging never recomputes the pixels. Without scripting, visitors see the original image with its credit. This is an illustration of image processing, not a result from a Mars research project.

The light/dark switch starts with the system preference and persists a manual choice under `jv:theme`. The first-paint theme is set in `index.html`; subsequent changes and lab components use `src/cinema/theme.ts`.

After building, run `node scripts/atlas-test.cjs` with Playwright available and Chrome installed to exercise both languages, mobile navigation, static fallbacks and game flows. To test the three responsive widths and theme persistence, serve the build with `npm run preview -- --host 127.0.0.1 --port 4219` and run `node scripts/edition-test.cjs` (or set `EDITION_URL`). Run `node scripts/flight-test.cjs` against the same preview for WebGL, keyboard / touch capture, the Echo game and contact topics. Screenshots go to `.codex-tools/cinema` and `.codex-tools/edition`.

## Signal Room — interactive edition

The optional playground at `/play/signal-room/` features a locally lit, textured BoomBox and a miniature Ingenuity helicopter. On desktop, drag the radio stage or use the arrow keys to orbit; scrolling changes the camera path. A single WebGL canvas runs a GPU particle field and a Three.js composer (bloom, velocity-sensitive chromatic/lens effects and a beat-driven wave). Enter the playground to perform on four synthesizer pads (1–4) and fly with WASD/arrows or tap a beacon for autopilot. Three captures unlock the colour remix; Escape returns to the exhibition. Sound starts muted and needs a user gesture.

Touch, reduced-motion and constrained devices start with a local studio render. The flight and beat controls remain playable without WebGL. The 3D edition is optional; rendering pauses offscreen and in hidden tabs. Credits, source links and usage terms live in `public/models/credits.html`. The geometry in BoomBox is unmodified; to reproduce the lightweight texture pack, run `python scripts/pack-radio.py ORIGINAL.glb public/models/boombox.glb` with Pillow. Build validates GLB, HDR and preview assets before and after bundling.

The camera lab retains its controls. The original profile portrait used for search previews is separate from the interactive homepage photograph.

## Search identity and a custom domain

GitHub Pages builds use the deployed base URL reported by the Pages service for the canonical URL, portrait metadata and sitemap. This reads the existing hosting configuration; it does not set a domain or change DNS. Local builds without `SITE_URL` use `https://jaroslavvenjarski.com/`. Identity is centralized in `src/content/site.ts`.

Google supports a separate site name at a domain/subdomain root, not a project subdirectory. Adding metadata at `/Web-stranka/` alone cannot guarantee replacement of the `github.io` site label. A project-level `robots.txt` also does not control the hostname root.

The photo in About is the same image referenced by the profile's `primaryImageOfPage`, the person's `image`, and the social preview tags. The JV monogram is the separate site favicon. Google chooses whether to show a portrait and uses one favicon per hostname; neither appearance can be forced.

To finish a domain migration: register/select the owner's domain, configure GitHub Pages and DNS, set `SITE_URL` to the new HTTPS root in the build environment, rebuild and deploy, and request indexing in Google Search Console. Add `public/CNAME` only after the domain and GitHub Pages settings are actually configured. Do not point canonical URLs to an unconfigured domain. An alternative for the Google site-name field is serving the portfolio directly at `https://venjarskij.github.io/`; that still retains `github.io` in the URL.

## Jaro

`public/companion/jaro.webp` is a local export of the owner's existing v2 Jaro atlas (192×208 cells, 8×11 grid). It needs no Pets API or expiring URL in the browser. `source.json` records its stable source identity. The site does not modify the active pet in the app.

The projectionist appears in the Rooftop Cinema scene below the research index. The figure links to the short film game. Scene animation is mounted on approach, pauses offscreen, and respects reduced motion.

The optional `scripts/prepare-web-assets.py` reproduces favicon PNGs and the optimized atlas from a downloaded source at `.codex-tools/jaro-spritesheet.png`, using Pillow. Generated production assets are checked in, so Python and Pets access are not needed for normal builds.
