// Checks for the next site in site/. Usage: node scripts/site/check.mjs
import { chromium } from 'playwright';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from '../serve.mjs';

const SITE = fileURLToPath(new URL('../../site/', import.meta.url));
const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const PAGES = ['/', '/sofia', '/vantage', '/dord', '/pinpire', '/privacy', '/terms', '/nothing/here'];
const SIZES = [[1920, 1080], [1440, 900], [1024, 768], [820, 1180], [390, 844], [320, 640], [844, 390]];
let fails = 0; const bad = (m) => { fails++; console.log('  ✗ ' + m); };

// static: every internal link, anchor and file exists
const html = Object.fromEntries(readdirSync(SITE).filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(SITE + f, 'utf8')]));
for (const [f, h] of Object.entries(html)) {
  for (const [, u] of h.matchAll(/(?:href|src|data-img)="(\/[^"]*|#[^"]*)"/g)) {
    const [path, hash] = u.split('#'), file = path === '' ? f : path === '/' ? 'index.html' : path.slice(1) + (/\.\w+$/.test(path) ? '' : '.html');
    if (!existsSync(SITE + file)) bad(`${f}: ${u} does not exist`);
    else if (hash && !html[file]?.includes(`id="${hash}"`)) bad(`${f}: no #${hash} in ${file}`);
  }
  for (const [, u] of h.matchAll(/https:\/\/durandet\.studio(\/assets\/[^"]+)"/g)) if (!existsSync(SITE + u.slice(1))) bad(`${f}: share image ${u} missing`);
  if ((h.match(/<h1[ >]/g) || []).length !== 1) bad(`${f}: not exactly one h1`);
  if (/\u2014/.test(h.replace(/<main[\s\S]*lg[\s\S]*<\/main>/, ''))) bad(`${f}: em dash in copy`);
}

const srv = await serve(0, SITE), browser = await chromium.launch();
const run = async (path, [width, height], motion) => {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: motion ? 'no-preference' : 'reduce', bypassCSP: false }), page = await ctx.newPage(), at = `${path} ${width}×${height}${motion ? ' motion' : ''}`;
  page.on('pageerror', (e) => bad(`${at}: ${e.message}`));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !(path === '/nothing/here' && /404/.test(m.text()))) bad(`${at}: ${m.text()}`); });
  page.on('request', (r) => { if (new URL(r.url()).origin !== srv.url && !r.url().startsWith('data:')) bad(`${at}: outside request ${r.url()}`); });
  const res = await page.goto(srv.url + path); if (res.status() !== (path === '/nothing/here' ? 404 : 200)) bad(`${at}: status ${res.status()}`);
  await page.evaluate(() => document.fonts.ready);
  if (motion) {                                                   // scroll the whole page: nothing may throw, everything must land in place, the lap must finish
    await page.waitForTimeout(path === '/' ? 3800 : 300);
    for (let y = 0, H = await page.evaluate(() => document.documentElement.scrollHeight); y < H; y += height * .3) { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(60); }
    await page.waitForTimeout(400);
    const lap = await page.evaluate(() => { const f = document.querySelector('[data-t=fin]'); return f && { t: f.textContent, trace: !document.querySelector('.trace').hidden }; });
    if (lap && (lap.t === '0:00.000' || !lap.trace)) bad(`${at}: lap did not finish ${JSON.stringify(lap)}`);
  }
  const o = await page.evaluate(() => {
    const out = [...document.querySelectorAll('main *, header *, footer *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && getComputedStyle(e).position !== 'absolute' && !e.closest('.pic,.shot,.trace,.vh,.cal,.im'); }).map((e) => e.className || e.tagName);
    const small = [...document.querySelectorAll('a,button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 24 && !e.closest('p,h3,.lg') && !e.matches('.skip'); }).map((e) => e.textContent.trim());
    return { wide: document.documentElement.scrollWidth - innerWidth, out: out.slice(0, 4), small };
  });
  if (o.wide > 0 || (!motion && o.out.length)) bad(`${at}: overflow ${JSON.stringify(o)}`);
  if (o.small.length) bad(`${at}: small targets ${o.small}`);
  if (!motion && (width === 1440 || width === 390)) {
    const v = await ctx.newCDPSession(page).then((s) => s.send('Runtime.evaluate', { expression: AXE + ';axe.run({resultTypes:["violations"]}).then(r=>JSON.stringify(r.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target+" "+(n.any[0]?.message||""))])))', awaitPromise: true, returnByValue: true }));
    for (const x of JSON.parse(v.result.value)) bad(`${at}: axe ${JSON.stringify(x)}`);
  }
  await ctx.close();
};
const jobs = PAGES.flatMap((p) => [...SIZES.map((s) => [p, s, false]), [p, [1440, 900], true], [p, [390, 844], true]]), total = jobs.length;
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await run(...j); }));
await browser.close(); srv.close();
console.log(fails ? `${fails} problem(s)` : `all good: ${PAGES.length} pages, ${total} runs`);
process.exit(fails ? 1 : 0);
