// Writes the pages of the next site into site/. Usage: node scripts/site/build.mjs
//   --preview <dir>  writes a copy with relative links, for previews that are not served from a domain root.
import { readFileSync, writeFileSync, cpSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { BOOK, EMAIL, BOOKING, ORIGIN, SOCIALS, SIDE, PROJECTS, CASES } from './content.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url)), SITE = join(HERE, '../../site');
const preview = process.argv[2] === '--preview' ? process.argv[3] : null;
const OUT = preview || SITE;
if (preview) { mkdirSync(OUT, { recursive: true }); cpSync(SITE, OUT, { recursive: true }); }

const base = preview ? '' : '/';
const page = (name, hash = '') => (preview ? `${name || 'index'}.html` : `/${name}`) + hash;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const typo = (s) => esc(s).replace(/&quot;([^&]*)&quot;/g, '“$1”').replace(/'/g, '’');
const src = (img, w) => `${base}assets/${img}-${w}.webp`;
const picture = (img, [w, h], alt, sizes, extra = '') => `<img src="${src(img, 1920)}" srcset="${src(img, 960)} 960w, ${src(img, 1920)} 1920w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${extra}>`;
const book = (cls = 'btn') => `<a class="${cls}" href="${BOOK}">Book a 15-min intro call</a>`;
const pos = (code) => PROJECTS.findIndex((p) => p.code === code) + 1;
const of = (name) => PROJECTS.find((p) => p.page === name);

const PERSON = { '@type': 'Person', '@id': `${ORIGIN}/#yann`, name: 'Yann Durandet', jobTitle: 'Web and brand designer', url: ORIGIN, sameAs: SOCIALS.map((s) => s[1]) };
const STUDIO = { '@type': 'ProfessionalService', '@id': `${ORIGIN}/#studio`, name: 'DRNDT Studio', url: ORIGIN, image: `${ORIGIN}/assets/og-home.jpg`, email: EMAIL, founder: { '@id': `${ORIGIN}/#yann` }, address: { '@type': 'PostalAddress', addressLocality: 'Auckland', addressCountry: 'NZ' }, areaServed: ['New Zealand', 'Worldwide'], knowsLanguage: ['en', 'fr'], makesOffer: ['Brand identity', 'Web design', 'Creative direction', 'UX research'].map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })) };

function layout({ name, title, desc, body, ld, og = 'og-home', index = true, cls = '' }) {
  const url = ORIGIN + (name ? `/${name}` : '/');
  return `<!DOCTYPE html>
<html lang="en-NZ">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${index ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#0B0D11">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="${CASES[name] ? 'article' : 'website'}">
<meta property="og:site_name" content="DRNDT Studio">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/assets/${og}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@YannDurandet">
<link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${base}fonts/saira.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}styles.css">
<script src="${base}boot.js"></script>
<script src="${base}main.js" defer></script>
${ld ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld })}</script>\n` : ''}</head>
<body${cls ? ` class="${cls}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="bar in">
<a class="logo" href="${page('')}"><img src="${base}assets/logo.svg" width="138" height="26" alt="DRNDT Studio, home"></a>
<div class="lap" aria-hidden="true"><span class="tot" data-t="tot">0:00.000</span><span data-t="0">S1</span><span data-t="1">S2</span><span data-t="2">S3</span></div>
<button type="button" class="hold" id="hold" aria-label="Pause motion"><i aria-hidden="true"></i></button>
<p class="clk" aria-hidden="true">Auckland <b data-t="akl">--:--:--</b></p>
<nav aria-label="Primary"><a href="${page('', '#work')}">Work</a><a href="${page('', '#about')}">About</a><a href="${page('', '#contact')}">Contact</a></nav>
</header>
<main id="main">
${body}
</main>
<footer class="in">
<p class="fl">${SOCIALS.map(([n, u]) => `<a href="${u}">${n}</a>`).join('')}</p>
<p class="fl">${SIDE.map(([n, u]) => `<a href="${u}">${n}</a>`).join('')}</p>
<p class="fl"><a href="${page('privacy')}">Privacy</a><a href="${page('terms')}">Terms</a></p>
<p>© 2027 DRNDT Studio. Designed and built with too much caffeine.</p>
</footer>
</body>
</html>
`;
}

/* ---------- home ---------- */
const sectors = '<span class="sx" aria-hidden="true"><i></i><i></i><i></i></span>';
const cells = (p, i) => `<span class="pos">${i + 1}</span><b>${p.code}</b><span class="nm">${p.name}</span><span class="ds">${p.kind}</span><span class="kd">${p.type}</span>${sectors}`;
const rows = PROJECTS.map((p, i) => {
  const attrs = `class="row ${p.c}${i ? '' : ' cur'}" data-img="${src(p.img, 960)}"`;
  return `<li style="--i:${i}">${p.page ? `<a ${attrs} href="${page(p.page)}">${cells(p, i)}</a>` : `<button type="button" ${attrs}>${cells(p, i)}</button>`}</li>`;
}).join('\n');

const features = Object.entries(CASES).map(([name, c]) => {
  const p = of(name);
  return `<article class="ob ${p.c}">
<a class="shot" href="${page(name)}" tabindex="-1" aria-hidden="true">${picture(p.img, c.size, '', '(max-width: 900px) 100vw, 67vw', ` loading="lazy" style="view-transition-name:shot-${name}"`)}</a>
<div><p class="cd">P${pos(p.code)} ${p.code}</p><h3><a href="${page(name)}">${c.title}</a></h3><p>${typo(c.card)}</p>
${c.stats ? `<dl>${c.stats.slice(0, 3).map(([n, l]) => `<div><dt>${l}</dt><dd>${n}</dd></div>`).join('')}</dl>` : ''}
<p class="go" aria-hidden="true">Read the case study</p></div>
</article>`;
}).join('\n');

const finish = `<p class="fin" data-t="fin" aria-hidden="true">0:00.000</p>
<figure class="trace" hidden><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path class="g"/><path class="p"/><path class="y"/></svg><figcaption></figcaption></figure>`;

const home = `<section id="work" data-s="0">
<div class="in top">
<div class="say"><h1>Precision, empathy, and an obsessive attention to detail.</h1></div>
<div class="who"><p>Yann Durandet, web and brand designer. Now in Auckland and taking on new projects.</p>${book()}</div>
<div class="grid"><button type="button" id="lights" class="lights intro" aria-describedby="lt"><span class="vh">Reaction test. Press to start, then press again when the lights go out.</span><i></i><i></i><i></i><i></i><i></i></button><p id="lt" role="status">Press the lights and race them.</p></div>
</div>
<div class="board"><ol>
${rows}
<li style="--i:${PROJECTS.length}"><a class="row you" href="#contact"><span class="pos">${PROJECTS.length + 1}</span><b>YOU</b><span class="nm">Your project</span><span class="ds">In the pit lane</span><span class="kd">Open</span>${sectors}</a></li>
</ol>
<div class="view" aria-hidden="true"><div class="pic"><img class="cur" src="${src('sofia', 960)}" width="960" height="540" alt="" fetchpriority="high"></div><p class="cap"><b data-t="code">SOF</b><span data-t="name">Sofia by SGS</span></p></div></div>
<div class="in key"><span><i class="p"></i>Purple: the big one, 97,000 users</span><span><i class="g"></i>Green: delivered</span><span><i class="y"></i>Yellow: still running</span><span>Academic: from my degree in Digital Project Management and Web Design</span></div>
<h2 class="vh">Case studies</h2>
${features}
</section>
<section id="about" data-s="1" class="in">
<blockquote class="qt"><span>“Sufficiently advanced</span> <span>engineering is</span> <span>indistinguishable</span> <span>from <em>art</em>”</span></blockquote>
<h2>I believe the best design doesn’t just look right. It feels right, because it started with listening.</h2>
<div class="bio"><p>I work with founders, product teams, and companies who need design that actually earns trust, not just looks the part. For two years at SGS, I was the sole designer behind Sofia: a complete UX overhaul of an enterprise platform used daily by 97,000 people across 40+ countries. That same rigour is what I bring to every project, whatever the scale.</p>
<ul><li>Brand identity</li><li>Web design</li><li>Creative direction</li><li>UX research</li></ul></div>
<div class="sec"><div><i></i><h3>Discovery</h3><p>Auditing friction points and defining the business case before a single pixel is moved.</p></div><div><i></i><h3>Iteration</h3><p>Building scalable design systems through high-fidelity prototyping and constant feedback loops.</p></div><div><i></i><h3>Handoff</h3><p>Delivering developer-ready documentation and brand guidelines designed for long-term growth.</p></div></div>
</section>
<section id="contact" data-s="2"><div class="chk" aria-hidden="true"></div><div class="in end">
<p class="ll" aria-hidden="true">Your lap of this site</p>
${finish}
<p class="pit" data-t="pit" aria-hidden="true"></p>
<div class="ask"><h2>Ready to build something that feels as good as it looks?</h2><div><p>Book a 15-minute intro call to discuss your project. ${BOOKING} I usually reply within 24 hours.</p><p class="acts">${book()}<a class="alt" href="mailto:${EMAIL}">${EMAIL}</a><button type="button" class="alt" id="again" hidden>Go for a faster lap</button></p></div></div>
</div></section>`;

/* ---------- case studies ---------- */
const measured = (inner, cap) => `<figure class="fg"><div class="dx" aria-hidden="true"><span data-w></span></div><div class="dy" aria-hidden="true"><span data-h></span></div>${inner}${cap ? `<figcaption>${typo(cap)}</figcaption>` : ''}</figure>`;
const lens = '<span class="ln" aria-hidden="true"></span>';
const FULL = '(max-width: 900px) 92vw, 90vw';
const visit = (c, cls = 'btn') => `<a class="${cls}" href="${c.visit[1]}">${c.visit[0]}</a>`;

function block(b, c) {
  if (b.quote) return `<blockquote class="pq">${typo(b.quote)}</blockquote>`;
  if (b.compare) return `<div class="wide half">${measured(`<div class="cmp"><img src="${base}assets/${b.compare[1]}.webp" width="${b.size[0]}" height="${b.size[1]}" alt="The redesigned sample form: calm greys, aligned fields and clear checkboxes" loading="lazy"><img class="top" src="${base}assets/${b.compare[0]}.webp" width="${b.size[0]}" height="${b.size[1]}" alt="The old sample form: yellow background, navy table and mismatched controls" loading="lazy"><i aria-hidden="true"></i><input type="range" min="0" max="100" value="50" aria-label="Compare before and after" aria-valuetext="Half before, half after"></div>`, b.cap)}</div>`;
  if (b.img) return `<div class="wide">${measured(`<div class="im">${b.single ? `<img src="${base}assets/${b.img}.webp" width="${b.size[0]}" height="${b.size[1]}" alt="${esc(b.alt)}" loading="lazy">` : picture(b.img, b.size, b.alt, FULL, ' loading="lazy"')}${lens}</div>`, b.cap)}</div>`;
  const list = b.list ? `<ol class="tl">${b.list.map(([t, d], i) => `<li style="--i:${i}"><span class="pos">${i + 1}</span><b>${t}</b><p>${typo(d)}</p></li>`).join('')}</ol>` : '';
  return `<div class="cs"><h2>${typo(b.h)}</h2><div class="tx">${list}${(b.p || []).map((p) => `<p>${typo(p)}</p>`).join('')}${b.visit ? `<p>${visit(c)}</p>` : ''}</div></div>`;
}

const names = Object.keys(CASES);
function caseStudy(name) {
  const c = CASES[name], p = of(name), n = names[(names.indexOf(name) + 1) % names.length], nx = of(n);
  const sec = [0, 1, 2].map((s) => `<section class="s${s}" data-s="${s}">\n${c.blocks.filter((b) => b.s === s).map((b) => block(b, c)).join('\n')}\n</section>`);
  const body = `<div class="in ch">
<div class="cal" aria-hidden="true"><span class="big">${p.code}</span><i class="jw"></i><i class="jw r"></i><i class="rl"></i><b data-cal></b></div>
<div class="ti"><p class="cd">P${pos(p.code)} ${p.kind}</p><h1>${c.title}</h1><p class="hook">${typo(c.hook)}</p>${c.visit ? visit(c, 'btn sm') : ''}</div>
<dl class="ft">${c.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
</div>
<div class="wide">${measured(`<div class="im">${picture(p.img, c.size, c.alt, FULL, ` fetchpriority="high" style="view-transition-name:shot-${name}"`)}${lens}</div>`)}</div>
${c.stats ? `<dl class="in st">${c.stats.map(([k, v]) => `<div><dt>${v}</dt><dd>${k}</dd></div>`).join('')}</dl>` : ''}
${sec.join('\n')}
<div class="chk" aria-hidden="true"></div>
<div class="in end" id="flag"><p class="ll" aria-hidden="true">${c.lap}</p>
${finish}
${c.after ? `<p class="pit on">${c.after}</p>` : ''}
<div class="ask"><h2>${typo(c.cta)}</h2><div><p>Book a 15-minute intro call to discuss it. ${BOOKING}</p><p class="acts">${book()}<a class="alt" href="mailto:${EMAIL}">${EMAIL}</a></p></div></div></div>
<a class="nx ${nx.c}" href="${page(n)}"><span class="cd">Next: P${pos(nx.code)}</span><b aria-hidden="true">${nx.code}</b><span class="nm">${CASES[n].title}</span></a>`;
  return layout({ name, title: `${c.title}, case study | Yann Durandet`, desc: c.desc, og: `og-${name}`, cls: `case ${p.c}`, body, ld: [{ '@type': 'CreativeWork', name: c.title, headline: c.title, description: c.desc, url: `${ORIGIN}/${name}`, image: `${ORIGIN}/assets/og-${name}.jpg`, creator: PERSON }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Work', item: `${ORIGIN}/` }, { '@type': 'ListItem', position: 2, name: c.title, item: `${ORIGIN}/${name}` }] }] });
}

/* ---------- write ---------- */
const write = (file, html) => writeFileSync(join(OUT, file), html);
write('index.html', layout({ name: '', title: 'Yann Durandet | Web and brand designer in Auckland', desc: 'Yann Durandet is a web and brand designer in Auckland, New Zealand. Precision, empathy, and an obsessive attention to detail. Available for enterprise UX, brand identity, and web design.', body: home, ld: [STUDIO, PERSON, { '@type': 'WebSite', name: 'DRNDT Studio', url: ORIGIN }] }));
for (const n of names) write(`${n}.html`, caseStudy(n));

const legal = (name, title, desc) => write(`${name}.html`, layout({ name, title: `${title} | DRNDT Studio`, desc, index: false, cls: 'legal', body: `<div class="in lg"><p><a href="#fr" lang="fr">Version française</a></p>\n${readFileSync(join(HERE, `${name}.html`), 'utf8').replaceAll('{privacy}', page('privacy'))}</div>` }));
legal('privacy', 'Privacy policy', 'How DRNDT Studio handles your personal data.');
legal('terms', 'Terms of use', 'Terms of use of durandet.studio.');

write('404.html', layout({ name: '404', title: '404, did not finish | DRNDT Studio', desc: 'This page did not finish.', index: false, cls: 'dnf', body: `<div class="in"><p class="fin" aria-hidden="true">DNF</p><h1>This page did not finish.</h1><p>404. Whatever used to be at this address has retired from the race. These are still running:</p></div>
<div class="board"><ol>${PROJECTS.filter((p) => p.page).map((p, i) => `<li style="--i:${i}"><a class="row ${p.c}" href="${page(p.page)}">${cells(p, i)}</a></li>`).join('')}</ol></div>
<p class="in"><a class="btn" href="${page('')}">Back to the grid</a></p>` }));

if (!preview) write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...names].map((n) => `  <url><loc>${ORIGIN}/${n}</loc></url>`).join('\n')}
</urlset>
`);
console.log(`wrote ${names.length + 4} pages to ${OUT}`);
