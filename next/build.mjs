// Builds the 3D portfolio: the page and its 404 into public/, their files into public/launch/. Usage: cd next && npm i, then from the repo root: node next/build.mjs
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import './about.mjs';

const from = (f) => fileURLToPath(new URL(f, import.meta.url));
const root = (f) => fileURLToPath(new URL('../public/' + f, import.meta.url));
const to = (f) => fileURLToPath(new URL('../public/launch/' + f, import.meta.url));
// Browsers keep these files for hours, so every version gets a folder of its own, named after what is in it.
// A new page then never runs with an old script or stylesheet, and an unchanged version keeps its folder.
const FILES = ['style.css', 'flat.css', 'flat.js', 'poster.jpg', 'mono-400.woff2', 'mono-500.woff2', 'mono-600.woff2', 'img/dord.jpg', 'img/vantage.jpg', 'img/sofia.jpg'];
const app = (await build({ entryPoints: [from('src.js')], bundle: true, minify: true, format: 'esm', write: false, outfile: 'app.js', logLevel: 'warning' })).outputFiles[0].contents;
const hash = createHash('sha256').update(app); for (const f of FILES) hash.update(readFileSync(from(f)));
const V = `v/${hash.digest('hex').slice(0, 10)}/`;
rmSync(to(''), { recursive: true, force: true }); mkdirSync(to(V + 'img'), { recursive: true });
writeFileSync(to(V + 'app.js'), app);
for (const f of FILES) copyFileSync(from(f), to(V + f));
for (const f of ['og.jpg', 'favicon.svg', 'favicon.ico', 'apple-touch-icon.png']) copyFileSync(from(f), to(f));
for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'og.jpg']) copyFileSync(from(f), root(f));   // browsers and old links also ask for these at the top level
copyFileSync(from('og.jpg'), to('share-3d.jpg'));   // X and others cache share images by address: give a new picture a new name

// The page is served at /, its files stay in /launch/
const DESC = 'Brand and web design by Yann Durandet, Auckland. Fly through a 3D scan of the city, from project to project.';
let html = readFileSync(from('index.html'), 'utf8');
const sub = (a, b) => { if (!html.includes(a)) throw new Error('build: missing ' + a); html = html.replace(a, b); };
sub('<title>DRNDT Studio opening</title>', `<title>DRNDT Studio | Yann Durandet, brand and web design</title>
<meta name="description" content="${DESC}">
<link rel="canonical" href="https://durandet.studio/">
<link rel="icon" href="/launch/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/launch/apple-touch-icon.png">
<link rel="icon" href="/launch/favicon.ico" sizes="32x32">
<meta property="og:type" content="website">
<meta property="og:title" content="DRNDT Studio">
<meta property="og:description" content="${DESC}">
<meta property="og:url" content="https://durandet.studio/">
<meta property="og:image" content="https://durandet.studio/launch/share-3d.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The letters DRNDT standing in Auckland's harbour, in a black and white 3D scan of the city">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="DRNDT Studio">
<meta name="twitter:description" content="${DESC}">
<meta name="twitter:image" content="https://durandet.studio/launch/share-3d.jpg">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Yann Durandet', jobTitle: 'Brand and web designer', url: 'https://durandet.studio/', image: 'https://durandet.studio/launch/share-3d.jpg', address: { '@type': 'PostalAddress', addressLocality: 'Auckland', addressCountry: 'NZ' }, brand: { '@type': 'Brand', name: 'DRNDT Studio' }, sameAs: ['https://instagram.com/durandet.studio', 'https://www.linkedin.com/in/yann-durandet-web-designer/', 'https://x.com/YannDurandet'] })}</script>`);
html = html.replace(/<meta name="claude:search"[^>]*>\n/, '');
sub('href="mono-400.woff2"', `href="/launch/${V}mono-400.woff2"`);
sub('href="style.css"', `href="/launch/${V}style.css"`);
sub('src="app.js"', `src="/launch/${V}app.js"`);
sub('src="flat.js"', `src="/launch/${V}flat.js"`);
sub('href="flat.css"', `href="/launch/${V}flat.css"`);
html = html.replace(/<body[^>]*>/, '$&<!--email_off-->').replace('</body>', '<!--/email_off--></body>');   // stops Cloudflare scrambling the email address
writeFileSync(root('index.html'), html);

writeFileSync(root('404.html'), `<!DOCTYPE html>
<html lang="en-NZ"><head><meta charset="utf-8"><title>Page not found | DRNDT Studio</title><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#000000"><link rel="icon" href="/launch/favicon.svg" type="image/svg+xml">
<style>body{margin:0;min-height:100dvh;display:grid;place-content:center;gap:12px;text-align:center;background:#000;color:#fff;font:16px/1.5 system-ui,sans-serif}h1{font-size:24px;margin:0}a{color:#fff}</style></head>
<body><h1>Page not found</h1><a href="/">Go to DRNDT Studio</a></body></html>
`);
console.log('built public/');
