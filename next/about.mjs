// Writes the About sheets and the Work with me button into next/index.html, from content.mjs. Run by build.mjs
import {CASES} from './content.mjs';import {readFileSync,writeFileSync} from 'fs';
const PAGE=new URL('index.html',import.meta.url);
const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const h=(n,s,z)=>`<h${n} class="t" data-size="${z}">${e(s)}</h${n}>`;
export const MAIL='mailto:durandet.yann.pro@gmail.com?subject=Work%20with%20Yann%20Durandet';
export const CV='/Yann_Durandet_CV.pdf';
export const S=[['X (Twitter)','https://x.com/YannDurandet'],['Instagram','https://instagram.com/durandet.studio'],['LinkedIn','https://www.linkedin.com/in/yann-durandet-web-designer/'],['Email',MAIL]];
const ways=`<ul class="ways">${S.map(([k,u])=>`<li><a class="t" data-size="15" href="${u}">${k==='Email'?'durandet.yann.pro@gmail.com':k}</a></li>`).join('')}<li><a class="t" data-size="15" href="${CV}">Download CV</a></li></ul>`;
// the Work with me button and the stack of links that slides out of it
const contact=(id,cls='')=>`<button class="chip call${cls}" popovertarget="${id}"><span class="t swap" data-size="15"><span>Work with me</span><span>Close menu</span></span></button><span class="fan" id="${id}" popover>${S.map(([k,u],i)=>`<a class="chip" style="--n:${S.length-i}" href="${u}"><span class="t" data-size="15">${k}</span></a>`).join('')}</span>`;
const sheet=(id,c)=>`<dialog id="about-${id}" class="sheet" aria-label="About ${e(c.title)}"><div class="read" tabindex="-1" autofocus>
<div class="bar"><button class="chip shut"><span class="t" data-size="15">Close</span></button></div>
${h(2,c.title,30)}
<p class="lead">${e(c.hook)}</p>
<dl class="facts">${c.facts.map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>
${c.blocks.map(b=>b.quote?`<blockquote>${e(b.quote)}</blockquote>`:!b.h?'':b.visit?`<p><a class="t" data-size="19" href="${c.visit[1]}">${e(c.visit[0])}</a></p>`:`${h(3,b.h,19)}${b.list?`<dl>${b.list.map(([k,v])=>`<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl>`:''}${(b.p||[]).map(p=>`<p>${e(p)}</p>`).join('')}`).filter(Boolean).join('\n')}
<p class="end">${e(c.cta)}</p>${ways}
</div></dialog>`;
const deep=`<dialog id="about-drndt" class="deep" aria-label="About Yann Durandet"><div class="veil"><div class="swim" tabindex="-1" autofocus>
<h2 class="quote"><span>Sufficiently advanced</span> <span>engineering is</span> <span>indistinguishable from art</span></h2>
<div class="cols"><div>
<p class="lead">I design products, build the front end, and work with AI.</p>
<p>I am a product designer and front-end engineer based in Auckland. I take work from UX research and design systems through to production code. For two years at SGS I was the sole designer behind Sofia, an enterprise platform with 97,000 daily users, 17+ languages and 40+ countries. I also designed, built and maintain DORD, a live 2027 motorsport calendar covering 26 championships.</p>
<p>Available now for contract, fixed-term and remote work.</p>
<p><a href="/projects">Projects</a>, <a href="/ux-design">Product and UX design</a>, <a href="/engineering">engineering and AI</a>, <a href="/web-design">web design</a>, <a href="/brand-identity">brand identity</a>.</p>
<p><a href="${CV}">Download CV</a> · <a href="https://yanndurandet.me/blog/">Read my blog</a></p>
</div><div>
${[['Design','Figma, Affinity, UX research and audits, information architecture, UI, design systems, brand identity, design QA.'],['Engineering','Astro, React, HTML, CSS, JavaScript, Python, Git, Cloudflare, technical SEO, service workers, responsive web development.'],['Applied AI','LLMs including Claude, Grok, Mistral and Hermes. Agentic workflows and MCP server integration. AI-assisted development.']].map(([k,v])=>`${h(3,k,19)}<p>${v}</p>`).join('\n')}
</div></div>
<p class="lead">Available now. Write to me and tell me about the role or the project.</p>
${ways}
</div></div><button class="chip shut"><span class="t" data-size="15">Close</span></button>${contact('fan-drndt')}</dialog>`;
// One sheet for every project in the harbour, filled in by yard.js. Without scripts /projects has the same words and pictures
const project=`<dialog id="about-yard" class="sheet" aria-label="Project"><div class="read" tabindex="-1" autofocus>
<div class="bar"><button class="chip shut"><span class="t" data-size="15">Close</span></button></div>
<h2 class="t" data-size="30"></h2><p class="lead"></p><p class="tags"></p><p class="go"><a class="t" data-size="19" href="/projects"></a></p><div class="shots"></div>
</div></dialog>`;
let t=readFileSync(PAGE,'utf8').replace(/\n<!--about-->[\s\S]*<!--\/about-->/,'');
t=t.replace('<script type="module"',`\n<!--about-->${['dord','vantage','sofia'].map(k=>sheet(k,CASES[k])).join('\n')}\n${project}\n${deep}<!--/about-->\n<script type="module"`.slice(1)).replace('</p>\n<!--about','</p>\n<!--about');
if(!t.includes('data-about="drndt"'))t=t.replace('Product design, engineering and AI</p></section>','Product design, engineering and AI</p><p><button class="chip" data-about="drndt"><span class="t" data-size="15">About</span></button></p></section>');
// The project Abouts are links to the project's own page, which search engines and new tabs follow. A plain click opens the sheet instead
t=t.replace(/<button class="chip" data-about="(dord|vantage|sofia)">(.*?)<\/button>/g,'<a class="chip" href="/$1" data-about="$1" draggable="false">$2</a>');
if(!t.includes('data-about="dord"')){const b=k=>`<p><a class="chip" href="/${k}" data-about="${k}" draggable="false"><span class="t" data-size="15">About</span></a></p></section>`;
t=t.replace('dord.racing</a></p></section>','dord.racing</a></p>'+b('dord')).replace('Brand identity</p></section>','Brand identity</p>'+b('vantage')).replace('97,000 daily users, 17+ languages</p></section>','97,000 daily users, 17+ languages</p>'+b('sofia'))
.replace(/<p id="c"><a class="t" data-size="15"( href="[^"]*")>Book a call<\/a>/,'<p id="c"><a class="chip"$1><span class="t" data-size="15">Book a call</span></a>')}
t=t.replace(/<p id="c">.*?<\/p>/,`<p id="c">${contact('fan')}</p>`);
writeFileSync(PAGE,t);
