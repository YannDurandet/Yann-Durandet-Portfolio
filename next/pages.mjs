// The pages search engines and shared links land on: /dord, /vantage, /sofia, /projects, /brand-identity, /web-design, /ux-design, /engineering.
// Plain HTML. Case study words come from content.mjs, gallery cards from gallery.mjs, service words are below. Run by build.mjs
import { transformSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { CASES } from './content.mjs';
import { BADGE, EXCLUDE, GALLERY, PROJECTS } from './gallery.mjs';
import { S, CV, MAIL } from './about.mjs';

export const SITE = 'https://durandet.studio';
const e = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---- who: the same person and studio on every page, tied together by @id ---- */
const PERSON = { '@type': 'Person', '@id': `${SITE}/#yann`, name: 'Yann Durandet', url: `${SITE}/`, jobTitle: 'Product designer and front-end engineer', email: 'durandet.yann.pro@gmail.com', worksFor: { '@id': `${SITE}/#studio` }, address: { '@type': 'PostalAddress', addressLocality: 'Auckland', addressCountry: 'NZ' }, knowsAbout: ['Product design', 'UX design', 'UX research', 'Design systems', 'Front-end engineering', 'Astro', 'React', 'Applied AI', 'Brand identity', 'Web design'], sameAs: ['https://www.linkedin.com/in/yann-durandet-web-designer/', 'https://x.com/YannDurandet', 'https://yanndurandet.me/', 'https://github.com/YannDurandet', 'https://dord.racing'] };
const STUDIO = { '@type': 'Organization', '@id': `${SITE}/#studio`, name: 'DRNDT Studio', alternateName: ['DRNDT', 'Durandet Studio'], url: `${SITE}/`, logo: `${SITE}/launch/apple-touch-icon.png`, image: `${SITE}/launch/share-3d.jpg`, description: 'Product design, front-end engineering and applied AI by Yann Durandet, based in Auckland, New Zealand.', founder: { '@id': `${SITE}/#yann` }, address: PERSON.address, areaServed: [{ '@type': 'City', name: 'Auckland' }, { '@type': 'Country', name: 'New Zealand' }, 'Worldwide'], sameAs: ['https://instagram.com/durandet.studio'] };
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'DRNDT Studio', alternateName: ['DRNDT', 'Durandet Studio', 'durandet.studio'], url: `${SITE}/`, inLanguage: 'en-NZ', publisher: { '@id': `${SITE}/#studio` } };
const ld = (...graph) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

/** Everything a page says about itself in its head, the home page included */
export const head = ({ path, title, desc, share, shareAlt, type = 'website', graph }) => `<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<meta name="author" content="Yann Durandet">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="${SITE}${path}">
<link rel="icon" href="/launch/favicon.ico" sizes="32x32">
<link rel="icon" href="/launch/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/launch/apple-touch-icon.png">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="DRNDT Studio">
<meta property="og:locale" content="en_NZ">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}${share}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(shareAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@YannDurandet">
<meta name="twitter:creator" content="@YannDurandet">
<meta name="twitter:image:alt" content="${e(shareAlt)}">
${ld(...graph)}`;

export const HOME = {
  path: '/', title: 'Product Designer and Front-End Engineer in Auckland | Yann Durandet',
  desc: 'Yann Durandet designs products, builds the front end and works with AI. Based in Auckland. Available now for contract, fixed-term and remote work.',
  share: '/launch/share-3d.jpg', shareAlt: "The letters DRNDT standing in Auckland's harbour, in a black and white 3D scan of the city",
  graph: [WEBSITE, STUDIO, PERSON, { '@type': 'WebPage', '@id': `${SITE}/#page`, url: `${SITE}/`, name: 'Product designer and front-end engineer in Auckland', isPartOf: { '@id': `${SITE}/#site` }, about: { '@id': `${SITE}/#yann` }, primaryImageOfPage: `${SITE}/launch/share-3d.jpg`, inLanguage: 'en-NZ' }],
};

const WORK = {
  dord: {
    name: 'Department of Racing Drivers', short: 'DORD', title: 'DORD: Designed and Built Motorsport Calendar | DRNDT Studio',
    desc: 'DORD is a live 2027 motorsport calendar Yann Durandet designed, built and maintains: 26 championships, about 760 pages, Astro on Cloudflare.',
    alt: 'The DORD logo hanging over Queen Street, in a blue 3D scan of Auckland', colors: ['#fff', '#1555f1'], services: ['engineering', 'web-design', 'brand-identity'],
    figures: { 'The brand and the pages.': [['dord-motorsport-brand-and-race-calendar', 800, 1600, 1000, 'DORD wordmark with a racing car, beside a race calendar listing Formula 1, BTCC, IMSA and NASCAR rounds']] },
  },
  vantage: {
    name: 'Vantage Automobiles', short: 'Vantage', title: 'Vantage Automobiles: Brand Identity Case Study | DRNDT Studio',
    desc: 'Logo, colour palette, type and brand guidelines for Vantage, an independent automotive consultancy that started with no visual identity at all.',
    alt: 'The Vantage logo above four parked cars, in a cream 3D scan of Auckland', colors: ['#031d2f', '#ece7d4'], services: ['brand-identity'],
    figures: { 'What I built.': [['vantage-automobiles-logo', 800, 1600, 1000, 'Vantage logo in cream on dark blue, the V drawn with a hammer head']] },
  },
  sofia: {
    name: 'Sofia by SGS', short: 'Sofia', title: 'Sofia by SGS: Enterprise UX for 97,000 Daily Users | DRNDT Studio',
    desc: 'A two-year UX and UI redesign of the SGS oil condition monitoring platform: 97,000 daily users, 17+ languages, 40+ countries. Sole designer, every screen.',
    alt: 'The Sofia logo beside the Sky Tower, in an orange 3D scan of Auckland', colors: ['#32484f', '#eef4f3'], services: ['ux-design'],
    sheet: 'radial-gradient(90% 60% at 88% 0,rgb(28,70,92),transparent),radial-gradient(80% 55% at 0 42%,rgb(74,99,104),transparent),radial-gradient(90% 60% at 60% 100%,rgb(40,41,42),transparent),rgb(50,72,79)',
    figures: {
      'What is SOFIA?': [['sofia-sgs-logo', 800, 1600, 900, 'Sofia logo in white and orange on dark teal, the O drawn as a gear']],
      'Two years. Every screen. One designer.': [['sofia-sgs-form-before', 424, 848, 1120, 'A Sofia sample form before the redesign: yellow background, tiny fields and clashing colours'], ['sofia-sgs-form-after', 424, 848, 1120, 'The same Sofia form after the redesign: clear spacing, one colour and readable fields'], 'The same form, before and after.'],
      'What I built.': [['sofia-sgs-icon-set', 800, 1620, 450, 'Interface icons drawn for Sofia, from search and download to sample labels'], 'The icon set.'],
      'Shipped. Globally. Clean.': [['sofia-sgs-mobile-app', 800, 1600, 900, 'Phone on a marble step showing the Sofia mobile app'], 'The mobile app.'],
    },
  },
};

const SERVICES = {
  'brand-identity': {
    name: 'Brand identity', h1: 'Brand identity and logo design in Auckland', title: 'Brand Identity and Logo Design in Auckland | DRNDT Studio',
    desc: 'Logo, colour, type and brand guidelines designed in Auckland by Yann Durandet. One designer from first call to final files, across New Zealand and worldwide.',
    alt: 'The letters DRNDT in Auckland harbour seen from a helicopter, in a black and white 3D scan',
    lead: 'Logo, colour, type and the rules that hold them together. One designer, from the first call to the final files.',
    blocks: [
      ['What you get.', [['Logo', 'A primary logo, a mark that works small, and the variations you need day to day.'], ['Colour and type', 'A palette and a type system chosen for who you need to convince.'], ['Guidelines', 'A document your team, your printer or your developer can follow without calling me.'], ['In use', 'The identity shown where people will meet it: website, stationery, signage, social.']]],
      ['How it goes.', [['Discovery', 'Where your business sits, who it has to win over, and what everyone around you already looks like.'], ['Iteration', 'Several directions get tested. One gets refined until nothing in it is there by accident.'], ['Handoff', 'Final files and guidelines, ready for whoever uses them next.']]],
      ['When it makes sense.', ['You are starting out and have nothing yet. Or the business has grown and the logo still looks like the first week.', 'Vantage Automobiles was the first kind: an automotive consultancy with no identity at all, in a trade that runs on trust.']],
    ], work: ['vantage', 'dord'],
  },
  'web-design': {
    name: 'Web design', h1: 'Web design in Auckland', title: 'Web Design in Auckland, New Zealand | DRNDT Studio',
    desc: 'Websites designed and built in Auckland by Yann Durandet: distinctive, fast on a phone and easy to find on Google. For businesses in New Zealand and beyond.',
    alt: 'The T of DRNDT lit by its beacon in front of the Auckland skyline, in a black and white 3D scan',
    lead: "Websites people remember, that load fast and that Google can read.",
    blocks: [
      ['What you get.', [['Design', 'Every page drawn for your business, on phone and desktop. No template underneath.'], ['Build', 'The real thing, live on your own domain.'], ['Search', 'Clean structure, proper titles, fast pages. The groundwork for Google is part of the job.'], ['Accessibility', 'Readable contrast, keyboard access, and motion that stops for people who ask it to.']]],
      ['See for yourself.', ['You are on the demo. The home page of this site is a 3D scan of Auckland built from real map and terrain data, with every project standing somewhere in the city.', 'This page is the opposite: plain, light, and there before you notice it loading. Knowing which one a page needs is most of the work.']],
      ['How it goes.', [['Discovery', 'What the site has to do, for whom, and what is in the way today.'], ['Iteration', 'High-fidelity prototypes you can click, and short feedback loops.'], ['Handoff', 'A finished site, with the documentation to keep it that way.']]],
      ['Built, not only drawn.', ['I design the site and I build it. DORD runs on Astro and Cloudflare, with timezone localisation, search, themes, a service worker, calendar feeds and technical SEO.']],
    ], work: ['dord'],
  },
  'ux-design': {
    name: 'UX design', h1: 'UX and product design in Auckland', title: 'UX and Product Design in Auckland | DRNDT Studio',
    desc: 'UX audits, information architecture, design systems and interface design by Yann Durandet in Auckland. Sole designer behind a platform with 97,000 daily users.',
    alt: 'Auckland and the letters DRNDT seen from straight above, in a black and white 3D scan',
    lead: 'For software that works, technically, and that people still struggle with.',
    blocks: [
      ['What you get.', [['UX audit', 'Every screen and every flow mapped, with what is broken and what it costs you.'], ['Information architecture', 'Navigation built around what people come to do, not around the database.'], ['Interface design', 'High-fidelity screens for every size you support.'], ['Component library', 'Documented parts your developers can reuse, so the next feature matches the last one.'], ['Design QA', 'I stay through the build, until what ships is what was designed.']]],
      ['Tested at scale.', ['For two years I was the sole designer on Sofia, the SGS platform for oil condition monitoring: 97,000 daily users, 40+ countries, 17+ languages.', 'I audited it, rebuilt the navigation, designed its first component library and redrew every screen. It shipped worldwide without a single major regression in user feedback.']],
      ['When it makes sense.', ['Support keeps answering the same questions. New features take longer because nothing matches. Or nobody has ever looked at the product as a whole.']],
    ], work: ['sofia'],
  },
  engineering: {
    name: 'Engineering and AI', h1: 'Front-end engineering and applied AI in Auckland', title: 'Front-End Engineering and Applied AI in Auckland | Yann Durandet',
    desc: 'Astro, React, HTML, CSS, JavaScript, Python, Git and Cloudflare, plus LLMs and MCP workflows. Yann Durandet designs the product and builds it. Based in Auckland, available now.',
    alt: 'The letters DRNDT standing in Auckland harbour, in a black and white 3D scan of the city',
    lead: 'I design the product, then I build it. Front-end engineering, and AI where it actually helps.',
    blocks: [
      ['What I use.', [['Front end', 'Astro, React, HTML, CSS and JavaScript. Responsive sites that stay fast on a phone.'], ['Other tools', 'Python, Git and GitHub, Cloudflare, technical SEO, service workers.'], ['Design tools', 'Figma and Affinity, from first layout through to design QA.'], ['Applied AI', 'LLMs including Claude, Grok, Mistral and Hermes. Agentic workflows and MCP server integration. AI-assisted development.']]],
      ['Proof, live.', ['DORD is the clearest example. I designed, built and still maintain a 2027 motorsport calendar for 26 championships: about 760 pages, including 554 event pages and 139 track guides. Astro, hosted on Cloudflare, with timezone localisation, search and filtering, dark and light themes, a service worker, calendar feeds, a newsletter, and technical SEO.', 'This portfolio is the other one: a 3D scan of Auckland on the home page, and plain pages behind it for search.']],
      ['How I work with teams.', ['I can join as a product designer who ships front-end code, or as a front-end engineer who can own the interface. Available now for contract, fixed-term and remote work.']],
    ], work: ['dord'],
  },
};

const face = (V) => `@font-face{font-family:Mono;src:url(/launch/${V}mono-400.woff2) format('woff2');font-weight:400;font-display:swap}@font-face{font-family:Mono;src:url(/launch/${V}mono-500.woff2) format('woff2');font-weight:500;font-display:swap}@font-face{font-family:Mono;src:url(/launch/${V}mono-600.woff2) format('woff2');font-weight:600;font-display:swap}`;
const css = (V) => transformSync(face(V) + readFileSync(new URL('page.css', import.meta.url), 'utf8'), { loader: 'css', minify: true }).code.trim();
const galleryCss = (V) => transformSync(face(V) + readFileSync(new URL('gallery.css', import.meta.url), 'utf8'), { loader: 'css', minify: true }).code.trim();
const SIZE = { 'sofia-before': [848, 1120], 'sofia-after': [848, 1120], 'sofia-icons': [1600, 900], 'sofia-phone': [1600, 900], 'sonar-full': [1600, 900], 'f1-australia': [1190, 1684], 'f1-china': [1400, 1981], 'f1-miami': [1400, 1981], 'f1-leclerc': [1400, 1981], 'f1-verstappen': [1400, 1981], 'zigzaggo-banner': [1400, 632] };
const sizeOf = (id, size) => size || SIZE[id] || [1600, 1000];
const list = (rows) => `<dl>${rows.map(([k, v]) => `<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl>`;
const img = ([name, small, w, h, alt], sizes) => `<img src="/work/${name}.jpg" srcset="/work/${name}-${small}.avif ${small}w, /work/${name}-${w}.avif ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${e(alt)}" loading="lazy" decoding="async">`
  .replace(/<img src="([^"]+)" srcset="([^"]+)" sizes="([^"]+)"/, '<picture><source type="image/avif" srcset="$2" sizes="$3"><img src="$1"') + '</picture>';
const figure = (f) => { const cap = f.find((x) => typeof x === 'string'), pics = f.filter(Array.isArray), half = pics.length > 1; const all = pics.map((p) => img(p, half ? '(max-width:1000px) 48vw, 310px' : '(max-width:1000px) 95vw, 642px')).join(''); return `<figure>${half ? `<div class="pair">${all}</div>` : all}${cap ? `<figcaption>${e(cap)}</figcaption>` : ''}</figure>`; };
const NARROW = '(max-width:1000px)';
const still = (id, alt) => ({
  preload: `<link rel="preload" as="image" type="image/avif" media="${NARROW}" imagesrcset="/work/${id}-auckland-800.avif 800w, /work/${id}-auckland-1600.avif 1600w" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="image" type="image/avif" media="(min-width:1000.1px)" imagesrcset="/work/${id}-auckland-tall-720.avif 720w, /work/${id}-auckland-tall-1080.avif 1080w" imagesizes="max(50vw, 80vh)" fetchpriority="high">`,
  html: `<div class="still"><picture><source media="${NARROW}" type="image/avif" srcset="/work/${id}-auckland-800.avif 800w, /work/${id}-auckland-1600.avif 1600w" sizes="100vw" width="1600" height="900"><source type="image/avif" srcset="/work/${id}-auckland-tall-720.avif 720w, /work/${id}-auckland-tall-1080.avif 1080w" sizes="max(50vw, 80vh)" width="1080" height="1350"><img src="/work/${id}-auckland.jpg" width="1600" height="900" alt="${e(alt)}" fetchpriority="high"></picture></div>`,
});
const links = (ids, from, name) => ids.map((id) => `<li><a href="/${id}">${e(from[id][name])}</a></li>`).join('');

const page = (id, d, body, more) => {
  const url = `${SITE}/${id}`, pic = still(id, d.alt), [bg, ink] = d.colors || ['#000', '#fff'], h1 = d.h1 || d.name;
  const crumbs = { '@type': 'BreadcrumbList', '@id': `${url}#path`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'DRNDT Studio', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: d.name, item: url }] };
  const meta = { path: `/${id}`, title: d.title, desc: d.desc, share: `/launch/og/${id}.jpg`, shareAlt: d.alt, type: d.h1 ? 'website' : 'article', graph: [WEBSITE, STUDIO, PERSON, { '@type': 'WebPage', '@id': `${url}#page`, url, name: h1, description: d.desc, inLanguage: 'en-NZ', isPartOf: { '@id': `${SITE}/#site` }, primaryImageOfPage: `${SITE}/launch/og/${id}.jpg`, breadcrumb: { '@id': `${url}#path` }, mainEntity: { '@id': `${url}#${d.h1 ? 'service' : 'work'}` } }, crumbs, more(url)] };
  return (V) => `<!DOCTYPE html>
<html lang="en-NZ" style="--bg:${bg};--ink:${ink}${d.sheet ? `;--sheet:${d.sheet}` : ''}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="${bg}">
${head(meta)}
${pic.preload}
<link rel="preload" href="/launch/${V}mono-400.woff2" as="font" type="font/woff2" crossorigin>
<style>${css(V)}</style>
</head>
<body><!--email_off-->
${pic.html}
<div class="sheet"></div>
<div class="read">
<nav aria-label="Breadcrumb"><ol><li><a class="chip" href="/">DRNDT Studio</a></li><li aria-current="page">${e(d.short || d.name)}</li></ol></nav>
<main>
<h1>${e(h1)}</h1>
${body}
</main>
<footer>
<p class="end">${e(d.cta || 'Available now for contract, fixed-term and remote work.')}</p>
<p><a class="chip" href="${MAIL}">Work with me</a></p>
<ul class="row">${S.slice(0, -1).map(([k, u]) => `<li><a href="${u}">${k}</a></li>`).join('')}<li><a href="${CV}">Download CV</a></li><li><a href="https://yanndurandet.me/blog/">Blog</a></li></ul>
<h2>Work</h2>
<ul class="row"><li><a href="/projects">Projects</a></li>${links(Object.keys(WORK).filter((k) => k !== id), WORK, 'name')}</ul>
<h2>Services</h2>
<ul class="row">${links(Object.keys(SERVICES).filter((k) => k !== id), SERVICES, 'name')}</ul>
<p>Yann Durandet, Auckland, New Zealand. Available now for contract, fixed-term and remote work.</p>
</footer>
</div>
<!--/email_off--></body>
</html>
`;
};

const work = (id, w) => {
  const c = CASES[id], body = [`<p class="lead">${e(c.hook)}</p>`, `<dl class="facts">${c.facts.map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>`,
    `<p><a href="/#${id}">See it in the 3D city</a></p>`,
    ...c.blocks.map((b) => (b.quote ? `<blockquote><p>${e(b.quote)}</p></blockquote>` : !b.h ? '' : `<h2>${e(b.h)}</h2>${b.visit ? `<p><a href="${c.visit[1]}">${e(c.visit[0])}</a></p>` : ''}${b.list ? list(b.list) : ''}${(b.p || []).map((p) => `<p>${e(p)}</p>`).join('')}${w.figures[b.h] ? figure(w.figures[b.h]) : ''}`)).filter(Boolean),
    `<h2>What went into it</h2><ul class="row">${links(w.services, SERVICES, 'name')}</ul>`].join('\n');
  const pics = Object.values(w.figures).flat().filter(Array.isArray).map((p) => p[0]);
  return { path: `/${id}`, images: [`${id}-auckland`, ...pics], ...w, render: page(id, { ...w, cta: c.cta }, body, (url) => ({ '@type': 'CreativeWork', '@id': `${url}#work`, name: w.name, headline: c.hook, description: w.desc, url, creator: { '@id': `${SITE}/#yann` }, image: [`${SITE}/work/${id}-auckland.jpg`, ...pics.map((p) => `${SITE}/work/${p}.jpg`)], genre: w.services.map((s) => SERVICES[s].name), inLanguage: 'en-NZ', ...(c.visit && { sameAs: c.visit[1] }) })) };
};
const service = (id, s) => {
  const body = [`<p class="lead">${e(s.lead)}</p>`, ...s.blocks.map(([h, rows]) => `<h2>${e(h)}</h2>${Array.isArray(rows[0]) ? list(rows) : rows.map((p) => `<p>${e(p)}</p>`).join('')}`),
    `<h2>Proof.</h2>${s.work.map((k) => `<p><a href="/${k}">${e(WORK[k].name)}</a><br>${e(CASES[k].hook)}</p>`).join('')}`].join('\n');
  return { path: `/${id}`, images: [`${id}-auckland`], ...s, render: page(id, s, body, (url) => ({ '@type': 'Service', '@id': `${url}#service`, name: s.h1, serviceType: s.name, description: s.desc, url, provider: { '@id': `${SITE}/#studio` }, areaServed: STUDIO.areaServed })) };
};
const shot = (id, alt, size) => { const [w, h] = sizeOf(id, size); return `<span hidden data-shot="/work/gallery/${id}-1600.webp" data-alt="${e(alt)}" data-w="${w}" data-h="${h}"></span>`; };
const shown = PROJECTS.filter((p) => !EXCLUDE.includes(p.id) && !EXCLUDE.includes(p.image));
const picture = (id, alt, size, sizes) => { const [w, h] = sizeOf(id, size); return `<a class="pic" href="/work/gallery/${id}.jpg"><picture><source type="image/webp" srcset="/work/gallery/${id}-800.webp 800w, /work/gallery/${id}-1600.webp ${w}w" sizes="${sizes}"><img src="/work/gallery/${id}.jpg" width="${w}" height="${h}" alt="${e(alt)}" loading="lazy" decoding="async"></picture></a>`; };
const card = (p) => {
  const extras = p.more || [];
  const sizes = p.wide ? '(max-width:900px) 100vw, 66vw' : '(max-width:620px) 100vw, (max-width:900px) 50vw, 33vw';
  const pics = [picture(p.image, p.alt, p.size, sizes), shot(p.image, p.alt, p.size), ...extras.map((m) => shot(m.id, m.alt, m.size))].join('');
  const year = p.year ? `<span>${e(p.year)}</span>` : '';
  const href = p.href ? `<p class="more"><a href="${p.href}">${p.href.startsWith('http') ? 'Open the project' : 'Read the case study'}</a></p>` : '';
  const badge = BADGE[p.kind] ? `<p class="badge">${e(BADGE[p.kind])}</p>` : '';
  if (p.deck) {
    const slides = p.slides.map((s) => { const [w, h] = sizeOf(s.image, s.size); return `<img src="/work/gallery/${s.image}.jpg" srcset="/work/gallery/${s.image}-800.webp 800w, /work/gallery/${s.image}-1600.webp ${w}w" sizes="(max-width:900px) 100vw, 900px" width="${w}" height="${h}" alt="${e(s.alt)}" loading="lazy" decoding="async">`; }).join('');
    return `<article class="card deck" data-title="${e(p.title)}" data-deck>${badge}<h2>${e(p.title)}</h2><p class="meta">${year}<span class="tags">${p.tags.map((t) => `<span>${e(t)}</span>`).join('')}</span></p><p>${e(p.desc)}</p><div class="deck-track" tabindex="0">${slides}</div><p class="deck-bar"><button class="chip" type="button" data-prev>Previous</button><span data-deck-label>1 of ${p.slides.length}</span><button class="chip" type="button" data-next>Next</button></p>${href}</article>`;
  }
  return `<article class="card${p.wide ? ' wide' : ''}" data-title="${e(p.title)}">${pics}${badge}<h2>${e(p.title)}</h2><p class="meta">${year}<span class="tags">${p.tags.map((t) => `<span>${e(t)}</span>`).join('')}</span></p><p>${e(p.desc)}</p>${href}</article>`;
};
const posterCards = (p) => {
  const items = [{ id: p.image, alt: p.alt, size: p.size }, ...(p.more || [])];
  const names = { 'f1-australia': 'Australian Grand Prix', 'f1-china': 'Chinese Grand Prix', 'f1-miami': 'Miami Grand Prix', 'f1-leclerc': 'Charles Leclerc', 'f1-verstappen': 'Max Verstappen' };
  return items.map((item, i) => {
    const ordered = [...items.slice(i), ...items.slice(0, i)];
    const pics = [picture(item.id, item.alt, item.size, '(max-width:620px) 100vw, (max-width:900px) 50vw, 20vw'), ...ordered.map((m) => shot(m.id, m.alt, m.size))].join('');
    return `<article class="card portrait" data-title="${e(p.title)}">${pics}<p class="badge">${e(BADGE[p.kind])}</p><h2>${e(names[item.id] || p.title)}</h2><p class="meta"><span class="tags">${p.tags.map((t) => `<span>${e(t)}</span>`).join('')}</span></p><p>${e(i === 0 ? p.desc : item.alt)}</p></article>`;
  }).join('\n');
};
const galleryPage = () => {
  const images = shown.flatMap((p) => [`gallery/${p.image}`, ...(p.more || []).map((m) => `gallery/${m.id}`)]);
  const url = `${SITE}${GALLERY.path}`;
  const meta = { path: GALLERY.path, title: GALLERY.title, desc: GALLERY.desc, share: '/launch/og/projects.jpg', shareAlt: 'Australian Grand Prix poster from the project gallery', graph: [WEBSITE, STUDIO, PERSON, { '@type': 'CollectionPage', '@id': `${url}#page`, url, name: GALLERY.h1, description: GALLERY.desc, inLanguage: 'en-NZ', isPartOf: { '@id': `${SITE}/#site` }, about: { '@id': `${SITE}/#yann` } }] };
  return {
    path: GALLERY.path, images, name: GALLERY.h1, desc: GALLERY.desc,
    render: (V) => `<!DOCTYPE html>
<html lang="en-NZ">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#000000">
${head(meta)}
<link rel="preload" href="/launch/${V}mono-400.woff2" as="font" type="font/woff2" crossorigin>
<style>${galleryCss(V)}</style>
</head>
<body><!--email_off-->
<div class="wrap">
<nav aria-label="Breadcrumb"><ol><li><a class="chip" href="/">DRNDT Studio</a></li><li aria-current="page">Projects</li></ol></nav>
<main>
<h1>${e(GALLERY.h1)}</h1>
<p class="lead">${e(GALLERY.lead)}</p>
<p class="note">${e(GALLERY.note)}</p>
<p><a href="/#projects">See them on the 3D map</a></p>
<h2>Formula One posters</h2>
<div class="grid posters">
${shown.filter((p) => p.featured).map(posterCards).join('\n')}
</div>
${shown.filter((p) => p.deck).map((p) => card(p)).join('\n')}
<h2>More projects</h2>
<div class="grid">
${shown.filter((p) => !p.featured && !p.deck).map((p) => card(p)).join('\n')}
</div>
</main>
<dialog class="light" id="light" aria-label="Project picture">
<figure><figcaption></figcaption></figure>
<p class="bar"><button class="chip" type="button" data-prev>Previous</button><button class="chip" type="button" data-next>Next</button><button class="chip" type="button" data-close>Close</button></p>
<p hidden data-title></p>
</dialog>
<footer>
<p class="end">Available now for contract, fixed-term and remote work.</p>
<p><a class="chip" href="${MAIL}">Work with me</a></p>
<ul class="row">${S.slice(0, -1).map(([k, u]) => `<li><a href="${u}">${k}</a></li>`).join('')}<li><a href="${CV}">Download CV</a></li><li><a href="https://yanndurandet.me/blog/">Blog</a></li></ul>
<h2>Work</h2>
<ul class="row">${links(Object.keys(WORK), WORK, 'name')}</ul>
<h2>Services</h2>
<ul class="row">${links(Object.keys(SERVICES), SERVICES, 'name')}</ul>
<p>Yann Durandet, Auckland, New Zealand. Available now for contract, fixed-term and remote work.</p>
</footer>
</div>
<script src="/launch/gallery.js" defer></script>
<!--/email_off--></body>
</html>
`,
  };
};
export const PAGES = [galleryPage(), ...Object.entries(WORK).map(([k, w]) => work(k, w)), ...Object.entries(SERVICES).map(([k, s]) => service(k, s))];

export const sitemap = (changed) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[{ path: '/', images: [] }, ...PAGES].map((p) => `<url><loc>${SITE}${p.path}</loc><lastmod>${changed(p.path)}</lastmod>${(p.path === '/' ? ['/launch/share-3d.jpg'] : p.images.map((i) => `/work/${i}.jpg`)).map((i) => `<image:image><image:loc>${SITE}${i}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`;
export const llms = () => `# Yann Durandet

> Product designer and front-end engineer based in Auckland, New Zealand. Design, front-end engineering and applied AI. Available now for contract, fixed-term and remote work.

## Work

- [Projects](${SITE}/projects): ${GALLERY.desc}
${Object.entries(WORK).map(([k, w]) => `- [${w.name}](${SITE}/${k}): ${w.desc}`).join('\n')}

## Services

${Object.entries(SERVICES).map(([k, s]) => `- [${s.name}](${SITE}/${k}): ${s.desc}`).join('\n')}

## Contact

${S.map(([k, u]) => `- [${k}](${u})`).join('\n')}
- [Download CV](${SITE}${CV})
- [Blog](https://yanndurandet.me/blog/)
`;
