// Builds the 3D portfolio: the page and its 404 into public/, their files into public/launch/. Usage: cd next && npm i, then from the repo root: node next/build.mjs
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import './about.mjs';
import { HOME, PAGES, SITE, head, llms, sitemap } from './pages.mjs';

const from = (f) => fileURLToPath(new URL(f, import.meta.url));
const root = (f) => fileURLToPath(new URL('../public/' + f, import.meta.url));
const to = (f) => fileURLToPath(new URL('../public/launch/' + f, import.meta.url));
// Browsers keep these files for hours, so every version gets a folder of its own, named after what is in it.
// A new page then never runs with an old script or stylesheet, and an unchanged version keeps its folder.
const FILES = ['style.css', 'flat.css', 'flat.js', 'poster.jpg', 'poster.avif', 'mono-400.woff2', 'mono-500.woff2', 'mono-600.woff2', 'img/dord.jpg', 'img/vantage.jpg', 'img/sofia.jpg', 'img/dord.avif', 'img/vantage.avif', 'img/sofia.avif'];
const bundle = async (file, format) => (await build({ entryPoints: [from(file)], bundle: true, minify: true, format, write: false, outfile: 'out.js', logLevel: 'warning' })).outputFiles[0].contents;
const app = await bundle('src.js', 'esm'), city = await bundle('city.js', 'iife');   // the page, and the worker that builds the city for it
const hash = createHash('sha256').update(app).update(city); for (const f of FILES) hash.update(readFileSync(from(f)));
const V = `v/${hash.digest('hex').slice(0, 10)}/`;
rmSync(to(''), { recursive: true, force: true }); mkdirSync(to(V + 'img'), { recursive: true });
writeFileSync(to(V + 'app.js'), app); writeFileSync(to(V + 'city.js'), city);
for (const f of FILES) copyFileSync(from(f), to(V + f));
for (const f of ['og.jpg', 'favicon.svg', 'favicon.ico', 'apple-touch-icon.png']) copyFileSync(from(f), to(f));
copyFileSync(from('gallery.js'), to('gallery.js'));
for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'og.jpg']) copyFileSync(from(f), root(f));   // browsers and old links also ask for these at the top level
copyFileSync(from('og.jpg'), to('share-3d.jpg'));   // X and others cache share images by address: give a new picture a new name
copyFileSync(from('Yann_Durandet_CV.pdf'), root('Yann_Durandet_CV.pdf'));

// The page is served at /, its files stay in /launch/
let html = readFileSync(from('index.html'), 'utf8');
const sub = (a, b) => { if (!html.includes(a)) throw new Error('build: missing ' + a); html = html.replace(a, () => b); };
sub('<title>DRNDT Studio opening</title>', head(HOME));
html = html.replace(/<meta name="claude:search"[^>]*>\n/, '');
sub('href="mono-400.woff2"', `href="/launch/${V}mono-400.woff2"`);
sub('<link rel="stylesheet" href="style.css">', `<link rel="preload" as="image" type="image/avif" href="/launch/${V}poster.avif" fetchpriority="high">\n<link rel="stylesheet" href="style.css">`);
sub('href="style.css"', `href="/launch/${V}style.css"`);
sub('src="app.js"', `src="/launch/${V}app.js"`);
sub('src="flat.js"', `src="/launch/${V}flat.js"`);
sub('href="flat.css"', `href="/launch/${V}flat.css"`);
html = html.replace(/<body[^>]*>/, '$&<!--email_off-->').replace('</body>', '<!--/email_off--></body>');   // stops Cloudflare scrambling the email address

// One page per project and per service, the sitemap, and what robots and language models read.
// A page's date in the sitemap only moves when the page itself changes, not when the build folder gets a new name.
const old = existsSync(root('sitemap.xml')) ? readFileSync(root('sitemap.xml'), 'utf8') : '', today = new Date().toISOString().slice(0, 10), dates = {};
const publish = (path, file, text) => {
  const plain = (s) => s.replace(/launch\/v\/[0-9a-f]+/g, ''), same = existsSync(root(file)) && plain(readFileSync(root(file), 'utf8')) === plain(text);
  dates[path] = (same && old.match(new RegExp(`<loc>${SITE}${path}</loc><lastmod>([^<]+)`))?.[1]) || today; writeFileSync(root(file), text);
};
publish('/', 'index.html', html);
for (const p of PAGES) publish(p.path, p.path.slice(1) + '.html', p.render(V));
rmSync(root('work'), { recursive: true, force: true }); cpSync(from('work'), root('work'), { recursive: true });
cpSync(from('og'), to('og'), { recursive: true });
writeFileSync(root('sitemap.xml'), sitemap((path) => dates[path]));
writeFileSync(root('llms.txt'), llms());
writeFileSync(root('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);


writeFileSync(root('404.html'), `<!DOCTYPE html>
<html lang="en-NZ"><head><meta charset="utf-8"><title>Page not found | DRNDT Studio</title><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#000000"><link rel="icon" href="/launch/favicon.svg" type="image/svg+xml">
<style>body{margin:0;min-height:100dvh;display:grid;place-content:center;gap:12px;text-align:center;background:#000;color:#fff;font:16px/1.5 system-ui,sans-serif}h1{font-size:24px;margin:0}a{color:#fff}</style></head>
<body><h1>Page not found</h1><a href="/">Go to DRNDT Studio</a></body></html>
`);
console.log('built public/');
