// Checks the hand-over from the holding page to the 3D site, with zero moved to a few seconds from now. Usage: node scripts/check-launch.mjs
// WRANGLER=/path/to/wrangler runs it on Cloudflare's own local runtime instead of serve.mjs.
import { chromium } from 'playwright';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let fails = 0;
const ok = (c, msg) => { if (!c) fails++; console.log(`  ${c ? '✓' : '✗'} ${msg}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const root = new URL('..', import.meta.url).pathname, src = (f) => readFileSync(join(root, 'public', f), 'utf8');

const ZERO = /ZERO = Date\.parse\('([^']+)'\)/.exec(src('_worker.js'))[1], END = /countdownEnd:\s*'([^']+)'/.exec(src('main.js'))[1];
ok(ZERO === END, `server and countdown agree on zero (${ZERO})`);
ok(new Date(END).toISOString() === '2027-01-15T20:45:00.000Z', 'zero is 15 Jan 2027, 21:45 in Paris');

// a copy of the site that behaves like production, with zero 30 s away
const dir = mkdtempSync(join(tmpdir(), 'drndt-launch-')), at = Math.ceil(Date.now() / 1e3) * 1e3 + 30e3, iso = new Date(at).toISOString();
for (const d of ['public', 'scripts']) cpSync(join(root, d), join(dir, d), { recursive: true, filter: (f) => !f.includes('node_modules') });
writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
writeFileSync(join(dir, 'public/_worker.js'), src('_worker.js').replace(ZERO, iso).replace(/const isPreview = .*/, 'const isPreview = () => false;'));
writeFileSync(join(dir, 'public/main.js'), src('main.js').replace(END, iso));
const port = 8790 + Math.floor(Math.random() * 100), url = `http://127.0.0.1:${port}`;
const run = process.env.WRANGLER ? [process.env.WRANGLER, ['pages', 'dev', 'public', '--port', port, '--ip', '127.0.0.1', '--compatibility-date', '2026-12-01']] : ['node', ['scripts/serve.mjs', port]];
const server = spawn(run[0], run[1].map(String), { cwd: dir, stdio: 'ignore', detached: true });
for (let i = 0; i < 80; i++) { try { await fetch(url + '/clock'); break; } catch { await sleep(250); } }
const get = async (p) => { const r = await fetch(url + p); return { status: r.status, body: await r.text(), h: r.headers }; };
const is3d = (b) => b.includes('/launch/app.js');

console.log(`before zero (${((at - Date.now()) / 1e3).toFixed(0)} s left)`);
let r = await get('/'); ok(r.status === 200 && !is3d(r.body), 'holding page at /');
r = await get('/?launch'); ok(!is3d(r.body), '/?launch does nothing on the live domain');
for (const p of ['/launch/', '/launch/index.html', '/launch/app.js', '/launch/og.jpg']) { r = await get(p); ok(r.status === 404 && !is3d(r.body), `${p} is a 404`); }

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async (name, skew, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, ...opts }), page = await ctx.newPage(), v = { name, page, errors: [] };
  if (skew) await ctx.addInitScript((k) => { const real = Date.now.bind(Date); Date.now = () => real() + k; }, skew);
  page.on('pageerror', (e) => v.errors.push(String(e)));
  page.on('console', (m) => /Content Security Policy/i.test(m.text()) && v.errors.push(m.text()));
  page.on('domcontentloaded', () => { v.loads = (v.loads || 0) + 1; if (v.loads > 1) v.at ??= Date.now(); });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  return v;
};
const views = await Promise.all([open('visitor', 0), open('visitor whose clock is 3 min fast', 18e4), open('visitor whose clock is 3 min slow', -18e4), open('visitor with reduced motion', 0, { reducedMotion: 'reduce' })]);
await sleep(Math.max(0, at - Date.now() - 1500));
for (const v of views) ok(v.loads === 1 && /^T-00:00:00:0[123]$/.test(await v.page.textContent('#timecode')), `${v.name}: still on the countdown just before zero (${await v.page.textContent('#timecode').catch(() => 'gone')})`);
await sleep(Math.max(0, at - Date.now()) + 100);

console.log('after zero');
r = await get('/'); ok(r.status === 200 && is3d(r.body), 'new visitors get the 3D site 0.1 s after zero');
ok(/script-src 'self'/.test(r.h.get('content-security-policy') || ''), 'security headers are kept');
r = await get('/launch/app.js'); ok(r.status === 200, 'its files are open');
r = await get('/no-such-page'); ok(r.status === 404 && r.body.includes('Page not found'), 'unknown pages get the new 404');
for (let i = 0; i < 60 && views.some((v) => !v.at); i++) await sleep(250);
for (const v of views) {
  ok(v.at && (await v.page.evaluate(() => !!document.querySelector('script[src="/launch/app.js"]'))), `${v.name}: switched by itself, ${v.at ? ((v.at - at) / 1e3).toFixed(1) + ' s after zero' : 'never'}`);
}
await sleep(4000);
for (const v of views) ok(!v.errors.length && (await v.page.evaluate(() => document.querySelectorAll('#pings g').length > 0)) && v.loads === 2, `${v.name}: the 3D site runs, no errors, one reload ${v.errors[0] || ''}`);
await browser.close();
process.kill(-server.pid);
console.log(fails ? `\n${fails} FAILED` : '\nall checks passed');
process.exit(fails ? 1 : 0);
