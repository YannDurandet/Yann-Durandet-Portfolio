// Share images for the next site, drawn from the site's own styles. Usage: node scripts/site/og.mjs
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { serve } from '../serve.mjs';
import { PROJECTS, CASES } from './content.mjs';

const SITE = fileURLToPath(new URL('../../site/', import.meta.url));
const srv = await serve(0, SITE), browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, bypassCSP: true, reducedMotion: 'reduce' });
await page.goto(`${srv.url}/404`);
const lights = '<div class="lights">' + '<i class="on"></i>'.repeat(5) + '</div>';
const logo = '<img src="/assets/logo.svg" style="width:190px">';
const cards = {
  home: `<div style="padding:52px 56px;height:630px;display:flex;flex-direction:column;justify-content:space-between"><div style="display:flex;justify-content:space-between;align-items:center">${lights}${logo}</div><h1 style="font-size:122px;margin:0;max-width:none;text-wrap:balance">Precision, empathy, and an obsessive attention to detail.</h1><div class="chk" style="margin:0 -56px"></div><p style="font-size:34px;font-weight:700">Yann Durandet, web and brand designer in Auckland</p></div>`,
};
for (const [name, c] of Object.entries(CASES)) {
  const p = PROJECTS.find((x) => x.page === name);
  cards[name] = `<div class="${p.c}" style="height:630px;display:grid;grid-template-columns:480px 720px"><div style="padding:48px 40px 44px 56px;display:flex;flex-direction:column;justify-content:space-between;border-left:16px solid var(--c)">${logo}<div><p style="font-size:250px;font-weight:900;font-stretch:58%;line-height:.8;letter-spacing:-.02em;color:var(--c)">${p.code}</p><h1 style="font-size:58px;margin:34px 0 8px">${c.title}</h1><p style="font-size:28px;color:var(--dim)">${p.kind}</p></div></div><img src="/assets/${p.img}-1920.webp" style="height:630px;object-fit:cover;object-position:${name === 'dord' ? '12%' : '50%'} 50%"></div>`;
}
for (const [name, html] of Object.entries(cards)) {
  await page.evaluate(async (h) => { document.body.className = ''; document.body.innerHTML = h; await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); }, html);
  await page.screenshot({ path: `${SITE}assets/og-${name}.jpg`, type: 'jpeg', quality: 86 });
}
await browser.close(); srv.close();
console.log(`wrote ${Object.keys(cards).length} share images`);
