// Writes the About sheets and the Contact me button into next/index.html, from content.mjs. Run by build.mjs
import {CASES} from './content.mjs';import {readFileSync,writeFileSync} from 'fs';
// The blog link shows up as soon as this is true: the page has to exist first
const BLOG=true,BLOG_LINK='<p><a class="t" data-size="15" href="https://yanndurandet.me/blog/">Read my blog</a></p>';
const PAGE=new URL('index.html',import.meta.url);
const e=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const h=(n,s,z)=>`<h${n} class="t" data-size="${z}">${e(s)}</h${n}>`;
export const S=[['X (Twitter)','https://x.com/YannDurandet'],['Instagram','https://instagram.com/durandet.studio'],['LinkedIn','https://www.linkedin.com/in/yann-durandet-web-designer/'],['durandet.yann.pro@gmail.com','mailto:durandet.yann.pro@gmail.com']];
const ways=`<ul class="ways">${S.map(([k,u])=>`<li><a class="t" data-size="15" href="${u}">${k}</a></li>`).join('')}</ul>`;
// the Contact me button and the stack of links that slides out of it
const contact=(id,cls='')=>`<button class="chip call${cls}" popovertarget="${id}"><span class="t swap" data-size="15"><span>Contact me</span><span>Close menu</span></span></button><span class="fan" id="${id}" popover>${S.map(([k,u],i)=>`<a class="chip" style="--n:${S.length-i}" href="${u}"><span class="t" data-size="15">${k.includes('@')?'Email':k}</span></a>`).join('')}</span>`;
const sheet=(id,c)=>`<dialog id="about-${id}" class="sheet" aria-label="About ${e(c.title)}"><div class="read" tabindex="-1" autofocus>
<div class="bar"><button class="chip shut"><span class="t" data-size="15">Close</span></button></div>
${h(2,c.title,30)}
<p class="lead">${e(c.hook)}</p>
<dl class="facts">${c.facts.map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>
${c.blocks.map(b=>b.quote?`<blockquote>${e(b.quote)}</blockquote>`:!b.h?'':b.visit?`<p><a class="t" data-size="19" href="${c.visit[1]}">${e(c.visit[0])}</a></p>`:`${h(3,b.h,19)}${b.list?`<dl>${b.list.map(([k,v])=>`<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl>`:''}${(b.p||[]).map(p=>`<p>${e(p)}</p>`).join('')}`).filter(Boolean).join('\n')}
<p class="end">${e(c.cta)}</p>${ways}
</div></dialog>`;
const deep=`<dialog id="about-drndt" class="deep" aria-label="About DRNDT Studio"><div class="veil"><div class="swim" tabindex="-1" autofocus>
<h2 class="quote"><span>Sufficiently advanced</span> <span>engineering is</span> <span>indistinguishable from art</span></h2>
<div class="cols"><div>
<p class="lead">I believe the best design doesn't just look right, it feels right, because it started with listening.</p>
<p>I work with founders, product teams, and companies who need design that actually earns trust, not just looks the part. For two years at SGS, I was the sole designer behind Sofia: a complete UX overhaul of an enterprise platform used daily by 97,000 people across 40+ countries. That same rigour is what I bring to every project, whatever the scale.</p>
<p>Based in Auckland. Working worldwide.</p>
<p><a href="/brand-identity">Brand identity</a>, <a href="/web-design">web design</a>, creative direction, <a href="/ux-design">UX research</a>.</p>
</div><div>
${[['Discovery','Auditing friction points and defining the business case before a single pixel is moved.'],['Iteration','Building scalable design systems through high-fidelity prototyping and constant feedback loops.'],['Handoff','Delivering developer-ready documentation and brand guidelines designed for long-term growth.']].map(([k,v])=>`${h(3,k,19)}<p>${v}</p>`).join('\n')}
</div></div>
<p class="lead">Ready to build something that feels as good as it looks? Send me a message and tell me about your project.</p>
${ways}
</div></div><button class="chip shut"><span class="t" data-size="15">Close</span></button>${contact('fan-drndt')}</dialog>`;
let t=readFileSync(PAGE,'utf8').replace(/\n<!--about-->[\s\S]*<!--\/about-->/,'');
t=t.replace('<script type="module"',`\n<!--about-->${['dord','vantage','sofia'].map(k=>sheet(k,CASES[k])).join('\n')}\n${deep}<!--/about-->\n<script type="module"`.slice(1)).replace('</p>\n<!--about','</p>\n<!--about');
if(!t.includes('data-about="drndt"'))t=t.replace('Brand and web design, Auckland</p></section>','Brand and web design, Auckland</p><p><button class="chip" data-about="drndt"><span class="t" data-size="15">About</span></button></p></section>');
// The project Abouts are links to the project's own page, which search engines and new tabs follow. A plain click opens the sheet instead
t=t.replace(/<button class="chip" data-about="(dord|vantage|sofia)">(.*?)<\/button>/g,'<a class="chip" href="/$1" data-about="$1" draggable="false">$2</a>');
if(!t.includes('data-about="dord"')){const b=k=>`<p><a class="chip" href="/${k}" data-about="${k}" draggable="false"><span class="t" data-size="15">About</span></a></p></section>`;
t=t.replace('dord.racing</a></p></section>','dord.racing</a></p>'+b('dord')).replace('Brand identity</p></section>','Brand identity</p>'+b('vantage')).replace('97,000 users</p></section>','97,000 users</p>'+b('sofia'))
.replace(/<p id="c"><a class="t" data-size="15"( href="[^"]*")>Book a call<\/a>/,'<p id="c"><a class="chip"$1><span class="t" data-size="15">Book a call</span></a>')}
t=t.replace(/<p id="c">.*?<\/p>/,`<p id="c">${contact('fan')}</p>`);
t=t.replace(BLOG_LINK,'');if(BLOG)t=t.replace('Brand and web design, Auckland</p>','$&'+BLOG_LINK);
writeFileSync(PAGE,t);
