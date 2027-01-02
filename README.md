# DRNDT Studio — "on hold" holding page

Single-screen, zero-build static page (`public/`). One link: Instagram. The previous portfolio is preserved in git:
tag `portfolio-archive-2026-11` / branch `archive/portfolio` (`git checkout portfolio-archive-2026-11`).

**Preview locally:** `node scripts/serve.mjs` → http://127.0.0.1:8787 (applies `public/_headers`, real 404s). Add `?t=2026-12-04T22:00:00Z` to fake "now" (QA only); `?slots` outlines the doodle slots.

**Edit copy/dates/lock point:** `CONFIG` at the top of `public/main.js` (day-level dates only — the file is public). `arrival` is a TODO until the real day is confirmed. **Countdown:** the top-right timecode and the gauge run to `countdownEnd` (15 Jan 2027, 21:45 Paris, shows `T-00:00:00:00` and holds at zero). The gauge number is whole minutes left in base 32 (digits 0-9 A-V, rounded up, zero-padded to 4) and its bar fills from `countdownStart` to `countdownEnd`. The thin bottom line is separate: it only moves during the flight window (`transitStart` → `arrival`). `bgTarget` is the Sky Tower lock point as a fraction of the background image; re-tune it after swapping the background.

**Console log (bottom-left):** the lines live in `public/index.html`, in the `<ul id="log">` block (search for `CONSOLE LOG`). One `<li>` per line; the class sets the colour: `w` white, `y` yellow, `r` red, e.g. `<li class="y">NEW LINE OF TEXT</li>`. Lines are typed one after another in order and loop forever; add lines anywhere in the list. After editing run `node scripts/make-404.mjs` so the 404 page matches. Speed and how many lines show at once: `CONFIG.log` in `public/main.js`. With reduced motion (or no JS) the list shows as a static log. It sits bottom-left on desktop; on phones and tablets it is part of the scrolling area below the first screen.

**Layout:** desktop (≥ 881px wide, landscape) is one fixed screen with no scroll; bottom-right stack = CDG/AKL times, countdown, base-32 gauge, barcode art (`doodle-bc`). Phones, portrait tablets, windows ≤ 880px wide and landscape phones scroll: the first screen is the hero (photo, wordmark, reticle, status), the stack and console flow below it, and the link stays pinned at the bottom. Markup: `.hero` (photo + HUD) and `.dock` (stack + console) in `public/index.html`.

**Grid + blur boxes:** the dashed grid is one SVG pattern (`<pattern id="g">` in `index.html`, 72px cells). `CONFIG.grid` in `main.js` must match it. Random cells fade in, blur the photo behind them, and fade out (`CONFIG.blur`: fade-in / hold / fade-out ranges in ms — each box picks its own, holds are skewed toward short with the odd long one — how often, bursts, and how many may be on screen: usually up to 8, sometimes up to 16). They sit under the grid marks and the HUD; with reduced motion you get a still set.

**Deploy:** serve `public/` as static assets. Preview first; production only after approval. `404.html` is derived from `index.html`: after editing `index.html` run `node scripts/make-404.mjs`.

**Checks:** see "Checks" under "The live site" below. `scripts/shoot.mjs`, `layout-audit.mjs`, `contrast-audit.mjs` and `measure-wordmark.mjs` were written for this holding page and don't work on the live site.

## Background videos
`public/video/Auckland2…5.mp4` play one after another, forever, with plain cuts (no fade). The order and the list are `CONFIG.videos` in `public/main.js`: add, remove or reorder entries there. Each clip can have its own reticle lock on the Sky Tower: `{ src, target: { x, y } }` (fractions of the frame; default `CONFIG.bgTarget`). Open the page with `?pick`, click the tower while that clip plays, and copy the numbers shown. Muted H.264 MP4, no audio; make new clips fast-start (`ffmpeg -i in.mp4 -c copy -movflags +faststart out.mp4`). The next clip loads while the current one plays. `public/video/poster.jpg` is the still shown while loading, with reduced motion, Save-Data, and when a clip cannot play (`node scripts/prep-video.mjs` rebuilds it from the first clip of the list; the first `<video>` in `index.html` must be that same clip).

## Add doodles
Six slots: `ring`, `tl`, `tr`, `bl`, `bc`, `edge` (see `?slots`). Drop `doodle-<slot>.svg` into `public/doodles/` **and add the slot name to `public/doodles/doodles.json`** (`{"slots":["ring","bl"]}`). The list exists so empty slots never request a missing file (browsers log every 404 to the console).

Currently live: `doodle-bc.webm`, the animated "barcodes and gates" (VP9 with transparency), under the gauge. It is a plain `<video>` inside the `#doodle-bc` slot in `index.html` (not loaded through `doodles.json`); replace the file to change it. Chrome/Edge honour the transparency; Safari (and possibly Firefox) may show it on a solid box. An HEVC-alpha `.mov` fallback can be added if that matters.

**"ON" frame:** the square around "ON" is `public/art/main-frame.svg`, recoloured amber with a CSS mask (single-colour art works best). Replace that file to change it; keep it square. It lives in `/art/`, not `/media/`, because `/media/*` is cached for a year.

SVG rules: set a `viewBox`, no fixed `width/height`; `fill="none"`, `stroke="currentColor"`, `stroke-width="1.5"`, `vector-effect="non-scaling-stroke"`; accents use `class="red"` or `class="amber"`; no raster images, scripts or fonts (outline text). Optional `data-draw=""` on the root draws the strokes on once at boot (skipped under reduced motion). From Illustrator export with *Styling → Presentation Attributes*.

## The live site: the 3D portfolio
Live since 23 December 2026. Every push to `main` deploys it: Cloudflare Pages serves `public/` (set in `wrangler.toml`) as plain files: `index.html` and `404.html`, with everything they load in `public/launch/`. There is no countdown and no server code.

- **Source:** `next/`. Case study words: `next/content.mjs`; the DRNDT About and the contact links: `next/about.mjs`. Build with `cd next && npm i && cd .. && node next/build.mjs`, which writes `public/` (commit both). Never edit `public/index.html` by hand.
- Each build puts its script, styles, fonts and stills in `public/launch/v/<hash>/`. Browsers keep files for hours, so a file that changes must never keep its address.
- `next/city.js` builds the city's geometry in a worker, so the page never freezes while it opens (that freeze cost Lighthouse about 30 points). `flat.js` starts it, `src.js` draws the result, `places.js` holds the positions both need. Heavy startup work belongs in the worker.
- `next/flat.js` and `flat.css` show the same site as a page of stills when 3D is missing or fails.
- **Search pages:** `next/pages.mjs` makes `/dord`, `/vantage`, `/sofia` (words from `content.mjs`), `/projects` (cards from `next/gallery.mjs`, pictures in `next/work/gallery/`; in the 3D city the same work stands on boards in the harbour, `/#projects`, made by `next/yard.js`) and `/brand-identity`, `/web-design`, `/ux-design`, `/engineering` (words in the file itself), plus every title, description, share tag and piece of structured data, the home page's included. They are plain HTML, styled by `next/page.css` or `next/gallery.css`, with pictures in `next/work/` and share images in `next/og/`. `/projects` loads `gallery.js` for the lightbox. The build also writes `sitemap.xml`, `robots.txt` and `llms.txt`. A page's date in the sitemap moves only when that page changes. The CV is `next/Yann_Durandet_CV.pdf`, copied to `/Yann_Durandet_CV.pdf`. To add a gallery project, append it in `gallery.mjs` and drop `{id}.jpg`, `{id}-800.webp` and `{id}-1600.webp` into `next/work/gallery/`.
- The project About buttons on the home page are links to those pages: a click opens the sheet, search engines follow the link. `/#dord`, `/#vantage` and `/#sofia` open the 3D city at that project.
- `.github/workflows/indexnow.yml` tells Bing and the other IndexNow search engines about new versions. Google reads the sitemap instead.
- `public/_redirects` sends the old portfolio's other pages to the closest one that exists now.
- The holding page is kept in `holding/`. Its script, styles and pictures are still in `public/`. Everything above this section, and the scripts named under "Checks" up there, is about that page.
- **Checks:** `node scripts/check.mjs` opens the site like a visitor: Chromium and WebKit, phone and desktop, 3D on and off, every About opened and closed, every plain page. Add `--quick` for a small change, `--only=sofia` for part of it, or an address such as `https://durandet.studio` for the deployed site. First time: `cd scripts && npm ci && npx playwright install --with-deps chromium webkit`. Screenshots land in `shots/`.
- `next/shore.json` is the far side of the harbour: ground heights from LINZ through the open Terrain Tiles (CC BY 4.0, keep the LINZ credit on the page) and OpenStreetMap houses for Devonport, with Rangitoto at its true distance. `next/mono-*.woff2` is IBM Plex Mono cut down to the letters the site uses (OFL, `next/mono-LICENSE.txt`).
- The map data needs the "© OpenStreetMap" credit to stay visible.

