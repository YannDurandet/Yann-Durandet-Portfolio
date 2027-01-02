// Opens the site the way a visitor does and fails if something is broken.
//   node scripts/check.mjs                            everything: Chromium and WebKit, phone and desktop, 3D on and off, the plain pages
//   node scripts/check.mjs --quick                    for a tweak: Chromium only, no plain pages. The 3D starts for real once per device,
//                                                     then a still copy that only draws when asked is used to look at every stop and About
//   node scripts/check.mjs https://durandet.studio    the same on the deployed site (goes with --quick too)
//   --only=text                                       just the jobs with that text in their name, e.g. --only=sofia or --only="webkit phone"
// Every run saves what it saw in shots/, named like chromium-phone-3d-sofia-about.png. It checks public/, so build first.
import { chromium, devices, webkit } from 'playwright';
import sharp from 'sharp';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const args = process.argv.slice(2), quick = args.includes('--quick'), only = args.find((a) => a.startsWith('--only='))?.slice(7), remote = args.find((a) => /^https?:/.test(a))?.replace(/\/$/, '');
const unknown = args.filter((a) => a !== '--quick' && !a.startsWith('--only=') && !/^https?:/.test(a)); if (unknown.length) { console.error('Unknown option: ' + unknown.join(' ')); process.exit(2); }
const SHOTS = fileURLToPath(new URL('../shots/', import.meta.url)), WAIT = 240_000;   // without a graphics card a flight takes minutes, not seconds
const STOPS = ['drndt', 'dord', 'vantage', 'sofia'], SECTION = { drndt: '#a', dord: '#b', vantage: '#v2', sofia: '#s', projects: '#p' };
const DEVICE = {
  chromium: { desktop: { viewport: { width: 1280, height: 720 } }, phone: devices['Galaxy S24'] || devices['Pixel 7'] },
  webkit: { desktop: { viewport: { width: 1280, height: 720 } }, phone: devices['iPhone 15'] },
};

/* ---- browsers ---- */
const ENGINES = quick || only?.includes('chromium') ? { chromium } : only?.includes('webkit') ? { webkit } : { chromium, webkit };
const srv = remote ? { url: remote, close() {} } : await serve();
const proxy = remote && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
// Every visit gets a browser of its own: without a graphics card a browser draws all its pages on one processor core
const start = (name) => {
  const engine = ENGINES[name], spare = '/opt/pw-browsers/chromium';   // the one in Claude's cloud container, when the installed Playwright expects another version
  return engine.launch({ proxy, executablePath: name === 'chromium' && !existsSync(engine.executablePath()) && existsSync(spare) ? spare : undefined });
};
for (const name of Object.keys(ENGINES)) try { await (await start(name)).close(); } catch (e) {
  console.error(`${name} did not start, so nothing was checked. Install it with: cd scripts && npx playwright install --with-deps ${name}\n${e.message.split('\n').slice(0, 6).join('\n')}`); srv.close(); process.exit(2);
}

/* ---- one visit: a fresh browser profile, watched for errors ---- */
async function visit({ engine, device, name, off, calm, js = true }, path, act) {
  const browser = await start(engine), ctx = await browser.newContext({ ...DEVICE[engine][device], javaScriptEnabled: js, reducedMotion: calm ? 'reduce' : 'no-preference' }), page = await ctx.newPage(), bad = [];
  page.setDefaultTimeout(WAIT);
  const ok = (good, what) => { if (!good) bad.push(what); };
  // The visitor counter is Cloudflare's, only on the deployed site, and often blocked
  const ours = (url) => url.startsWith(new URL(srv.url).origin) && !url.includes('/cdn-cgi/'), theirs = (text) => /cloudflareinsights|\/cdn-cgi\//.test(text);
  let leaving = false;
  page.on('pageerror', (e) => { if (!(off && e.message.includes('No WebGL 2'))) bad.push('script error: ' + e.message); });   // app.js stops itself with that one
  page.on('console', (m) => { if (/GL_INVALID/.test(m.text())) bad.push('graphics: ' + m.text().slice(0, 200)); if (m.type() === 'error' && !theirs(m.text() + m.location().url) && !(name === '404' && /404/.test(m.text()))) bad.push('console: ' + m.text()); });
  page.on('requestfailed', (r) => { const hopped = name === 'links' && r.failure()?.errorText === 'net::ERR_ABORTED';   // that visit moves on to the next page while icons still load
    if (!leaving && !hopped && ours(r.url())) bad.push(`did not load: ${r.url()} (${r.failure()?.errorText})`); });
  page.on('response', (r) => { if (ours(r.url()) && r.status() >= 400 && name !== '404') bad.push(`${r.status()} ${r.url()}`); });
  if (off) await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); }; });   // what a browser without WebGL answers
  const shot = (what) => page.screenshot({ path: `${SHOTS}${engine}-${device}-${what}.png`, scale: 'css' });
  const press = (target) => (device === 'phone' ? page.locator(target).tap() : page.locator(target).click());   // both fail if something covers the target
  try { await act({ page, ok, shot, press, res: await page.goto(srv.url + path) }); } catch (e) { bad.push(e.message.split('\n').slice(0, 4).join(' ')); await shot(`${name}-FAILED`).catch(() => {}); }
  leaving = true; await browser.close(); return bad;
}

/* ---- what is looked at ---- */
const narrow = async ({ page, ok }, where) => { const [w, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w <= iw, `${where} is wider than the screen (${w} of ${iw}px)`); };
// Everything readable at a stop is on the screen, and nothing sits on top of something else
async function layout({ page, ok }, stop) {
  const out = await page.evaluate((section) => {
    const seen = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getBoundingClientRect().width > 0;
    const parts = [...document.querySelectorAll(`${section} h1,${section} h2,${section} p,#c>.call,#osm>a,#osm>button,#hint`)].filter((el) => seen(el) && !el.querySelector('p'));
    const box = parts.map((el) => { const chip = el.matches('.chip,button') ? el : el.querySelector('.chip'), rects = [];   // a button counts whole, words only as wide and tall as the words
      if (chip) rects.push(chip.getBoundingClientRect());
      else for (const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); walk.nextNode();) { const r = document.createRange(); r.selectNodeContents(walk.currentNode); rects.push(...[...r.getClientRects()].filter((b) => b.width)); }
      const side = (k, pick) => pick(...rects.map((b) => b[k])); return { n: el.textContent.trim().slice(0, 30), l: side('left', Math.min), t: side('top', Math.min), r: side('right', Math.max), b: side('bottom', Math.max) }; });
    const said = box.filter((b) => b.l < -1 || b.t < -1 || b.r > innerWidth + 1 || b.b > innerHeight + 1).map((b) => `"${b.n}" is partly off the screen`);
    box.forEach((a, i) => box.slice(i + 1).forEach((b) => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 3 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 3) said.push(`"${a.n}" and "${b.n}" overlap`); }));
    if (!seen(document.querySelector(`${section} h1,${section} h2`))) said.push('the title is not showing');
    if (![...document.querySelectorAll('#osm>a')].every(seen)) said.push('the map credit is not showing');
    return said;
  }, SECTION[stop]);
  for (const m of out) ok(false, `${stop}: ${m}`); await narrow({ page, ok }, stop);
}
// Open an About, read it to the end, close it
async function about({ page, ok, shot, press, tick = () => {} }, stop, label, escape) {
  const d = `#about-${stop}`, text = `${d} :is(.read,.swim)`;
  await press(`${SECTION[stop]} [data-about=${stop}]`); await tick(2);
  await page.waitForFunction((s) => { const el = document.querySelector(s); return el.closest('dialog').open && +getComputedStyle(el).opacity > .99 && el.closest('dialog').getAnimations({ subtree: true }).every((a) => a.playState !== 'running'); }, text);
  const now = await page.evaluate((s) => {
    const el = document.querySelector(s), h = el.querySelector('h2').getBoundingClientRect(), x = h.left + Math.min(h.width, 80) / 2, y = h.top + h.height / 2;
    return { top: el.scrollTop, seen: h.top >= 0 && h.bottom <= innerHeight, hit: el.contains(document.elementFromPoint(x, y)), wide: el.scrollWidth - el.clientWidth, words: el.innerText.trim().split(/\s+/).length };
  }, text);
  ok(now.top === 0, `${stop} About opens ${now.top}px down instead of at its top`); ok(now.seen && now.hit, `${stop} About opens without its title in view`);
  ok(now.wide <= 1, `${stop} About is ${now.wide}px too wide`); ok(now.words > 100, `${stop} About has only ${now.words} words`);
  if (label) await shot(`${label}-about`);
  const end = await page.evaluate(async (s) => { const el = document.querySelector(s); el.scrollTop = el.scrollHeight; await new Promise((r) => setTimeout(r, 100)); const b = [...el.querySelectorAll('a')].at(-1).getBoundingClientRect(); return b.width > 0 && b.top >= 0 && b.bottom <= innerHeight; }, text);
  ok(end, `${stop} About: its last link can't be reached by scrolling`);
  if (escape) await page.keyboard.press('Escape'); else await press(`${d} .shut`); await tick(1);
  await page.waitForFunction((s) => !document.querySelector(s).open && !/reading|diving/.test(document.documentElement.className), d);
}

/* ---- the home page in 3D: arrive at a stop, look, open its About, then travel on to the next ---- */
const drawn = (page) => page.waitForFunction(() => document.documentElement.classList.contains('flat') || window.sensor?.looks() > 2 && !document.querySelector('#v').style.opacity);
const landed = (page, stop) => page.locator(`#hint[data-next="${STOPS.indexOf(stop)}"]`).waitFor({ state: 'attached' });
async function push(page, engine, device) {
  if (device === 'desktop' && engine === 'webkit') return page.evaluate(() => { for (let i = 0; i < 8; i++) document.querySelector('#v').dispatchEvent(new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true })); });   // WebKit melts a spin into one notch per frame, too few to take off when frames are slow
  if (device === 'desktop') { await page.mouse.move(640, 300); await Promise.all(Array.from({ length: 8 }, () => page.mouse.wheel(0, 120))); return; }   // one spin of the wheel. Waiting for a slow frame after each notch would let the pull fade
  const y = [560, 500, 440, 380, 320, 260, 200];
  if (engine === 'chromium') { const cdp = await page.context().newCDPSession(page), send = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [{ x: 200, y: at }] : [] }); await send('touchStart', y[0]); for (const v of y.slice(1)) await send('touchMove', v); await send('touchEnd'); return; }
  await page.evaluate((ys) => { const fire = (type, v) => { const e = new Event(type, { bubbles: true, cancelable: true }); e.touches = v ? [{ clientX: 200, clientY: v }] : []; document.querySelector('#v').dispatchEvent(e); }; fire('touchstart', ys[0]); ys.slice(1).forEach((v) => fire('touchmove', v)); fire('touchend'); }, y);   // Playwright can't swipe in WebKit
}
const calmed = (page) => page.waitForFunction(() => !document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === 'running'));   // the words have finished fading in
async function look(v, stop, { device }) {
  const { page, ok, shot, press } = v; await calmed(page); await layout(v, stop); await shot(`3d-${stop}`);
  // Take away everything but the canvas, the still picture behind it too: is anything drawn?
  const css = await page.addStyleTag({ content: 'body,#v{background:#000!important}body>:not(#v){opacity:0!important;transition:none!important}' });
  const { channels } = await sharp(await page.screenshot({ scale: 'css' })).stats(), depth = Math.max(...channels.map((c) => c.stdev)); ok(depth > 12, `${stop}: the city is not drawn (contrast ${depth.toFixed(1)})`);
  await css.evaluate((el) => el.remove());
  await about(v, stop, `3d-${stop}`); if (!quick && device === 'desktop' && stop !== 'drndt') await about(v, stop, null, true);
  if (stop === 'drndt' && device === 'desktop') { await press('#c .call'); await page.locator('#fan a').last().waitFor(); ok(await page.locator('#fan a:visible').count() === 4, 'the contact menu does not show its 4 links'); await press('#c .call'); await page.locator('#fan').waitFor({ state: 'hidden' }); }
}
async function arrive({ page }, stop) { await drawn(page); if (await page.evaluate(() => document.documentElement.classList.contains('flat'))) throw new Error('the 3D gave up and the page of stills came instead'); await landed(page, stop); }
// The four stops are four visits side by side (the project pages link to /#dord and so on), each flying one leg: together they cover the whole loop
const city = (who, stop) => ({ ...who, name: `3d-${stop}`, run() {
  return visit(this, stop === 'drndt' ? '/' : '/#' + stop, async (v) => {
    await arrive(v, stop); await look(v, stop, this);
    const next = STOPS[(STOPS.indexOf(stop) + 1) % 4]; await push(v.page, this.engine, this.device); await landed(v.page, next); await calmed(v.page); await layout(v, next);
  });
} });
const boot = (who) => ({ ...who, name: '3d-start', run() { return visit(this, '/', (v) => arrive(v, 'drndt')); } });
// ?manual: the page draws nothing by itself, so without a graphics card this doesn't wait on frames nobody looks at
const still = (who, stop) => ({ ...who, name: `3d-${stop}`, calm: true, run() {
  return visit(this, `/?manual${stop === 'drndt' ? '' : '#' + stop}`, async (v) => {
    await v.page.waitForFunction(() => window.sensor || document.documentElement.classList.contains('flat'));
    v.tick = (n) => v.page.evaluate((k) => { for (let i = 0; i < k; i++) window.sensor?.step(0); }, n);   // no time passes, so nothing is caught mid-movement and blurred
    await v.tick(8); await arrive(v, stop); await look(v, stop, this);
  });
} });

// The projects in the harbour: every board faces the camera and nothing stands in front of it, its sheet opens, and there is a way home
const harbour = (who) => ({ ...who, name: '3d-projects', calm: true, run() {
  return visit(this, '/?manual#projects', async (v) => {
    const { page, ok, shot, press } = v, tick = (n) => page.evaluate((k) => { for (let i = 0; i < k; i++) window.sensor?.step(0); }, n);
    await page.waitForFunction(() => window.sensor || document.documentElement.classList.contains('flat')); await tick(4); await calmed(page); await page.waitForLoadState('networkidle'); await tick(4);
    await layout(v, 'projects'); await shot('3d-projects');
    const count = await page.evaluate(() => window.sensor.yard.boards.length); ok(count > 10, `only ${count} boards`);
    for (let i = 0; i < count; i++) {
      await page.keyboard.press('ArrowDown'); await tick(1); await layout(v, 'projects');
      const bad = await page.evaluate((n) => { const { yard, cam } = window.sensor, b = yard.boards[n], m = yard.scene.children[n].children[0], V = cam.position.constructor, at = (x, y) => m.localToWorld(new V(x * b.w / 2, y * b.h / 2, 0)).project(cam), said = [];
        if (yard.focus !== n) return ['the camera did not go there']; if (!(at(.9, 0).x > at(-.9, 0).x)) said.push('mirrored');
        for (const [x, y] of [[0, 0], [-.95, -.95], [.95, -.95], [-.95, .95], [.95, .95]]) { const p = at(x, y); if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1) said.push('partly off the screen'); else if (!yard.point(p.x, p.y) || yard.hovered !== n) said.push('another board is in front'); }
        return [...new Set(said)]; }, i);
      for (const b of bad) ok(false, `board ${i + 1}: ${b}`);
      if (i === 1) { await page.waitForLoadState('networkidle'); await tick(6); await shot('3d-projects-board'); }
    }
    await press('#p [data-yard-open]'); await page.waitForFunction(() => document.querySelector('#about-yard').open && [...document.querySelectorAll('#about-yard .shots img')].every((i) => i.complete && i.naturalWidth));
    ok(await page.locator('#about-yard h2').innerText() !== '', 'the project sheet has no title'); await calmed(page); await shot('3d-projects-about');
    await press('#about-yard .shut'); await page.waitForFunction(() => !document.querySelector('#about-yard').open);
    await press('#p [data-yard-back]'); await tick(2); await calmed(page); await layout(v, 'drndt');
  });
} });

// The way a visitor gets there: from the home page, flying for real. The boards must be there on arrival, also after the window changes size and on a second visit
const sail = (who) => ({ ...who, name: '3d-flight-projects', run() {
  return visit(this, '/', async (v) => {
    const { page, ok, shot, press } = v, colour = async (when) => {
      await page.waitForFunction(() => window.sensor.yard.mix === 1 && window.sensor.looks() > 2); await page.waitForLoadState('networkidle'); await page.waitForTimeout(1500);
      const { data } = await sharp(await page.screenshot({ scale: 'css' })).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let n = 0; for (let i = 0; i < data.length; i += 3) if (Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) > 60) n++;
      ok(n / (data.length / 3) > .02, `${when}: no boards in the harbour (${(n / (data.length / 3) * 100).toFixed(1)}% colour)`); };
    await arrive(v, 'drndt'); await press('#a [data-yard]'); await colour('first visit'); await shot('3d-flight-projects');
    const { width, height } = page.viewportSize(); await page.setViewportSize({ width: width - 40, height: height - 40 }); await page.waitForTimeout(500); await colour('after a resize');
    await press('#p [data-yard-back]'); await page.waitForFunction(() => window.sensor.yard.mix === 0); await page.setViewportSize({ width, height }); await page.waitForTimeout(500); await calmed(page);
    await press('#a [data-yard]'); await colour('second visit');
  });
} });

/* ---- the home page without 3D ---- */
const stills = (who) => ({ ...who, name: 'stills', off: true, run() {
  return visit(this, '/', async (v) => {
    const { page, ok, shot } = v; await page.locator('html.flat').waitFor({ state: 'attached' }); await page.waitForFunction(() => getComputedStyle(document.querySelector('#v')).display === 'none');
    await narrow(v, 'the page of stills');
    for (const stop of STOPS) {
      await page.locator(SECTION[stop]).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
      const pic = await page.locator(SECTION[stop]).evaluate(async (el) => { const url = [...getComputedStyle(el).backgroundImage.matchAll(/url\("([^"]+)"/g)].map((m) => m[1]); for (const u of url) { const i = new Image(); i.src = u; await i.decode().catch(() => {}); if (!i.naturalWidth) return u; } return url.length ? '' : 'none set'; });
      ok(!pic, `${stop}: picture missing (${pic})`); await shot(`stills-${stop}`); await about(v, stop, `stills-${stop}`);
    }
  });
} });
const noScript = (who) => ({ ...who, name: 'no-script', js: false, run() {
  return visit(this, '/', async (v) => { for (const stop of STOPS) v.ok(await v.page.locator(`#about-${stop} h2`).first().isVisible(), `${stop} About is hidden when scripts are off`); await narrow(v, 'the page without scripts'); });
} });

/* ---- the plain pages, from the sitemap ---- */
const sitemap = await (remote ? null : readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8')) ?? await (async () => { const b = await start(Object.keys(ENGINES)[0]); const t = await (await (await b.newContext()).request.get(srv.url + '/sitemap.xml')).text(); await b.close(); return t; })();
const PAGES = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]+)<\/loc>/g)].map((m) => m[1]);
if (!PAGES.length) { console.error('The sitemap lists no plain pages'); process.exit(2); }
const plain = (who, path) => ({ ...who, name: path.slice(1), run() {
  return visit(this, path, async (v) => {
    const { page, ok, shot, res } = v; ok(res.status() === 200, `answers ${res.status()}`); ok(await page.locator('h1').isVisible(), 'no title showing'); await shot(this.name); await narrow(v, path);
    for (const img of await page.locator('img').all()) { await img.scrollIntoViewIfNeeded(); ok(await img.evaluate(async (el) => { await el.decode().catch(() => {}); return el.naturalWidth > 0; }), `picture missing: ${await img.getAttribute('src')}`); }
  });
} });
// Every address on our own site that a page points to must answer. Links to other sites are not followed
const links = { engine: 'chromium', device: 'desktop', name: 'links', run() {
  return visit(this, '/', async ({ page, ok }) => {
    const all = new Set(); let mail = 0;
    for (const p of ['/', ...PAGES]) { await page.goto(srv.url + p, { waitUntil: 'domcontentloaded' }); for (const h of await page.locator('a[href]').evaluateAll((a) => a.map((x) => x.href || x.href?.baseVal || ''))) { if (typeof h === 'string' && h.startsWith('mailto:')) mail++; if (typeof h === 'string' && h.startsWith(srv.url)) all.add(h.split('#')[0]); } }
    ok(mail > PAGES.length, 'the email link is missing somewhere'); for (const u of all) { const r = await page.request.get(u); ok(r.status() < 400, `dead link: ${u} answers ${r.status()}`); }
  });
} };
const missing = { engine: 'chromium', device: 'phone', name: '404', run() { return visit(this, '/no-such-page', async ({ page, ok, res }) => { ok(res.status() === 404, `an unknown address answers ${res.status()} instead of 404`); ok(await page.locator('a[href="/"]').isVisible(), 'no way back to the home page'); }); } };

/* ---- run ---- */
const jobs = [];
for (const engine of Object.keys(ENGINES)) for (const device of ['phone', 'desktop']) { const who = { engine, device }; jobs.push(...(quick ? [boot(who), ...STOPS.map((s) => still(who, s))] : STOPS.map((s) => city(who, s))), harbour(who), ...(quick ? [] : [sail(who)]), stills(who)); if (!quick) jobs.push(noScript(who), ...PAGES.map((p) => plain(who, p))); }
if (!quick) jobs.push(links, missing);
const title = (j) => `${j.engine} ${j.device} ${j.name}`, todo = jobs.filter((j) => !only || title(j).includes(only)); if (!todo.length) { console.error(`No job matches --only=${only}. There are:\n${jobs.map(title).join('\n')}`); process.exit(2); }
if (!only) rmSync(SHOTS, { recursive: true, force: true }); mkdirSync(SHOTS, { recursive: true });
const from = Date.now(), queue = [...todo]; let fails = 0;
await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = queue.shift());) { const t = Date.now(), bad = [...new Set(await j.run())]; if (bad.length) fails++; console.log(`${bad.length ? '✗' : '✓'} ${title(j)} (${Math.round((Date.now() - t) / 1000)}s)${bad.map((b) => '\n    ' + b).join('')}`); } }));
srv.close();
console.log(`\n${fails ? `${fails} of ${todo.length} FAILED` : `All ${todo.length} passed`} in ${Math.round((Date.now() - from) / 1000)}s on ${srv.url}${quick ? ' (quick: no WebKit, no flights, no plain pages)' : only ? ` (only: ${only})` : ''}. Screenshots: shots/`);
process.exit(fails ? 1 : 0);
