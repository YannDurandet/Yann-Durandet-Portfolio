# CLAUDE.md: working agreements for durandet.studio

The site is a 3D Auckland in black and white. DRNDT stands in the harbour, and scrolling flies to DORD, Vantage and Sofia, each with an About panel. Without 3D it becomes a page of stills. Next to it are plain pages for search engines (`/dord`, `/vantage`, `/sofia`, `/projects`, `/brand-identity`, `/web-design`, `/ux-design`, `/engineering`). How it all fits together is in the README, under "The live site".

## Where to edit

- The site is built from `next/` into `public/`. Edit `next/`, then run `node next/build.mjs` and commit both. Never edit `public/*.html` or `public/launch/` by hand: the build overwrites them.
- `next/src.js` is the 3D, `next/city.js` builds the city for it in a worker (keep heavy startup work there, Lighthouse punishes it anywhere else), `next/style.css` the look, `next/flat.js` and `flat.css` the page of stills, `next/content.mjs` the case study words, `next/about.mjs` the DRNDT About and the contact links, `next/pages.mjs` the plain pages and everything search engines read, `next/gallery.mjs` the earlier projects, `next/yard.js` the boards that show them in the harbour (`/#projects`).
- `next/about.mjs` writes the Abouts into `next/index.html` at every build, so change those words in the `.mjs` files.
- **A push to `main` is a deploy.** Cloudflare Pages publishes `public/` within about a minute (`wrangler.toml` points it there; don't remove that file). A pull request gets a preview copy first: Cloudflare posts its address as a comment there.
- `public/_headers` holds the security policy. A new outside script, font or image is blocked until it is allowed there.
- Keep the OpenStreetMap and LINZ credits visible. The map licences require it.

## Small tweaks: keep them fast

For copy, CSS, SVG and layout nudges:

1. Make the edits in as few calls as possible, then build once.
2. Run `node scripts/check.mjs --quick` once. It takes about half a minute.
3. **If anything visible changed, look at it on a phone and on a desktop.** The quick check has just saved both: open the pair for what you touched, such as `shots/chromium-phone-3d-sofia-about.png` and `shots/chromium-desktop-3d-sofia-about.png`. Two images are enough for one change. Look before you say it's done, and fix what looks wrong.
4. Reply in 5 lines or fewer.

Skip the full check, Lighthouse and extra screen sizes for a tweak. Don't re-read files you already have.

Names in `shots/`: `<browser>-<phone|desktop>-<what>.png`, where what is `3d-<stop>`, `3d-<stop>-about`, `stills-<stop>` or `stills-<stop>-about`, and stop is `drndt`, `dord`, `vantage` or `sofia`. The quick check doesn't open the plain pages. After changing one, run `node scripts/check.mjs --only="chromium phone dord"` and the same with `desktop`, which saves `chromium-phone-dord.png` and so on. For the gallery, use `--only="chromium phone projects"` and `--only="chromium desktop projects"`.

## Bigger changes

Run the full `node scripts/check.mjs` before pushing to `main` when you touched the 3D, the scrolling, the About panels, `flat.js`, the build or `_headers`. After the deploy, run `node scripts/check.mjs https://durandet.studio --quick`.

- The full check covers Chromium and WebKit, phone and desktop, 3D on and off, flights between stops and to the harbour gallery, every About opened and closed, the plain pages and dead links.
- It takes about 8 minutes in the cloud container. Run it in the background, or in parts with `--only=chromium`, `--only=webkit`, `--only=sofia`.
- If it can't start a browser it stops with an error. Say which part was not checked; never call that a pass.
- WebKit here is not Safari on a real Mac or iPhone, and simulated phones are not real phones. Don't claim those were tested.
- Never weaken a check to make it pass. If the site changed on purpose, change the check in the same commit and say so.

## Setup

- `cd scripts && npm ci && npx playwright install --with-deps chromium webkit`, and `cd next && npm ci` for the build. In Claude's cloud container Chromium is already there and the check finds it, so install only `webkit`.
- Preview: `node scripts/serve.mjs`, then http://127.0.0.1:8787.
- No `npx -y` downloads on every run. Use what is installed in `scripts/node_modules`.
- If the user's Mac sleeps, the session stalls. For long work on the Mac itself, remind them to run `caffeinate -diums`.
- `holding/` is the old holding page. `shoot.mjs`, `layout-audit.mjs`, `contrast-audit.mjs` and `measure-wordmark.mjs` in `scripts/` only understand that page. Don't use them on the live site.
