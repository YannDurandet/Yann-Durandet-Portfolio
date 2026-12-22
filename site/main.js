const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const T = (k) => $(`[data-t="${k}"]`);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reduced.matches || root.classList.contains('still');
const store = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const fmt = (ms) => `${Math.floor(ms / 60000)}:${(ms % 60000 / 1000).toFixed(3).padStart(6, '0')}`;
const mm = (px) => `${(px * 25.4 / 96).toFixed(3)} mm`;       // CSS defines 96px as one inch, so this is exact
const kmh = (pxPerS) => pxPerS * 25.4 / 96 / 1000 * 3.6;
const visible = new WeakSet();
const eyes = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target))));
const watch = (el) => { eyes.observe(el); return el; };
const ticks = [];                                               // everything that runs per frame shares one loop

/* pause button */
const hold = $('#hold');
const label = () => hold.setAttribute('aria-label', still() ? 'Play motion' : 'Pause motion');
hold.addEventListener('click', () => { store.set('still', root.classList.toggle('still') ? 1 : null); if (!still()) try { sessionStorage.removeItem('still'); } catch {} label(); });
label();
const launching = root.classList.contains('launch') && !!$('#lights') && !still();
store.set('launched', 1);

/* clock */
const akl = T('akl'), clock = new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
const showClock = () => { akl.textContent = clock.format(new Date()); };
showClock(); setInterval(showClock, 1000);

/* the lap: time spent in each third of the page, plus a throttle trace of scroll speed */
const secs = $$('[data-s]');
if (secs.length) {
  const key = `lap:${location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/')}`, home = !!$('#work');
  const saved = store.get(key) || {};
  let acc = saved.acc || [0, 0, 0], trace = saved.trace || [], done = !!saved.done, best = saved.best || 0;
  const flag = home ? $('#contact') : $('#flag'), cells = [0, 1, 2].map(T), tot = T('tot'), fin = T('fin');
  let last = 0, start = performance.now() + (launching ? 3300 : 0), y = scrollY, sampled = 0, span = 100;
  const sum = () => acc[0] + acc[1] + acc[2];
  const save = () => store.set(key, { acc, trace, done, best });
  addEventListener('pagehide', save);

  const paint = (s) => {
    const t = fmt(sum()); tot.textContent = t; if (done) fin.textContent = t;
    acc.forEach((a, i) => { const run = i === s && !done; cells[i].textContent = a ? (a / 1000).toFixed(run ? 1 : 3) : `S${i + 1}`; cells[i].className = run ? 'run' : a ? 'ok' : ''; });
  };
  const draw = () => {
    const fig = $('.trace'); if (trace.length < 8) return;
    const top = Math.max(...trace.map((d) => d[1]), 1), n = trace.length - 1;
    const names = ['g', 'p', 'y'], d = ['', '', ''];
    trace.forEach(([s, v], i) => { const pt = `${(i / n * 1000).toFixed(1)} ${(98 - v / top * 94).toFixed(1)}`; d[s] += (i && trace[i - 1][0] === s ? 'L' : 'M') + pt; if (i < n && trace[i + 1][0] !== s) { const [, w] = trace[i + 1]; d[s] += `L${((i + 1) / n * 1000).toFixed(1)} ${(98 - w / top * 94).toFixed(1)}`; } });
    names.forEach((c, i) => $(`path.${c}`, fig).setAttribute('d', d[i]));
    $('figcaption', fig).textContent = `Your throttle trace. Top scroll speed ${kmh(top).toFixed(1)} km/h.`;
    fig.hidden = false;
    if (!still()) fig.firstElementChild.animate([{ clipPath: 'inset(-10px 100% -10px 0)' }, { clipPath: 'inset(-10px 0 -10px 0)' }], { duration: 1400, easing: 'cubic-bezier(.3,0,.2,1)' });
  };
  const pits = () => {
    if (!home) return;
    const stops = ['sofia', 'vantage', 'dord', 'pinpire'].map((n) => store.get(`lap:${location.pathname.replace(/(index\.html)?$/, '')}${n}`)?.acc).filter(Boolean).map((a) => a[0] + a[1] + a[2]).filter((t) => t > 1000);
    T('pit').textContent = stops.length ? `Plus ${stops.length} pit stop${stops.length > 1 ? 's' : ''} in the case studies, ${fmt(stops.reduce((a, b) => a + b))}` : '';
  };
  const finish = (fresh) => {
    const t = sum(); paint(-1); draw(); pits();
    if (home) $('#again').hidden = false;
    if (!fresh) return;
    if (best) { const d = (t - best) / 1000; T('pit').textContent = `${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(3)} on your best lap`; fin.style.color = d < 0 ? 'var(--p)' : 'var(--y)'; }
    best = best ? Math.min(best, t) : t; save();
  };
  $('#again')?.addEventListener('click', () => {
    acc = [0, 0, 0]; trace = []; done = false; span = 100; y = scrollY; fin.textContent = '0:00.000'; $('.trace').hidden = true; $('#again').hidden = true; T('pit').textContent = '';
    scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' }); $('.logo').focus({ preventScroll: true });
    start = performance.now() + 900;
  });
  if (done) finish(false); else paint(-1);

  ticks.push((now) => {
    if (done) return;
    if (now < start) { last = now; y = scrollY; return; }
    const dt = last ? Math.min(now - last, 250) : 0; last = now;
    const mid = innerHeight * .55; let s = 0;
    secs.forEach((el, i) => { if (el.getBoundingClientRect().top < mid) s = i; });
    acc[s] += dt;
    if (now - sampled > span) {
      trace.push([s, Math.round(Math.abs(scrollY - y) / Math.max(now - sampled, 1) * 1000)]); y = scrollY; sampled = now;
      if (trace.length > 600) { trace = trace.filter((_, i) => i % 2); span *= 2; }   // long laps lose resolution, not memory
    }
    if (flag.getBoundingClientRect().top < innerHeight * .8) { done = true; finish(true); return; }
    if (!still()) paint(s);
  });
}

/* the grid lights are a reaction test */
const lights = $('#lights');
if (lights) {
  const out = $('#lt'), bulbs = $$('i', lights); let state = 'idle', t0 = 0, timers = [], best = store.get('react') || 0;
  const say = (c, html) => { out.className = c; out.innerHTML = html; };
  const clear = () => { timers.forEach(clearTimeout); timers = []; bulbs.forEach((b) => b.classList.remove('on')); };
  const arm = () => {
    clear(); lights.classList.remove('intro'); state = 'armed'; say('', 'Wait for lights out.');
    bulbs.forEach((b, i) => timers.push(setTimeout(() => b.classList.add('on'), 500 + i * 700)));
    timers.push(setTimeout(() => { clear(); state = 'go'; t0 = performance.now(); }, 500 + 4 * 700 + 800 + Math.random() * 2200));
  };
  const press = (e) => {
    if (state === 'armed') { if (!timers.length) return; clear(); state = 'idle'; say('r', 'Jump start. Press to go again.'); return; }
    if (state !== 'go') return arm();
    const t = (Math.min(performance.now(), Math.max(e.timeStamp || 0, t0) || performance.now()) - t0) / 1000; state = 'idle';
    const pb = !best || t < best; if (pb) { best = t; store.set('react', t); }
    say(t < .2 ? 'p' : t < .3 ? 'g' : 'y', `<b>${t.toFixed(3)}</b> ${t < .2 ? 'Get in the car.' : t < .3 ? 'That is a clean start.' : 'You lost a place or two.'} ${pb ? '' : `Best ${best.toFixed(3)}.`}`);
  };
  let handled = 0;                                              // react on press, not release; click stays as the fallback for assistive tech
  lights.addEventListener('pointerdown', (e) => { if (e.button) return; handled = performance.now(); press(e); });
  lights.addEventListener('keydown', (e) => { if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); handled = performance.now(); press(e); });
  lights.addEventListener('keyup', (e) => { if (e.key === ' ') e.preventDefault(); });
  lights.addEventListener('click', (e) => { if (performance.now() - handled > 900) press(e); });
}

/* classification viewer */
const view = $('.view');
if (view) {
  watch(view);
  const rows = $$('.row[data-img]'), pic = $('.pic', view), imgs = [$('img', pic)];
  let cur = 0, want = 0, touched = -1e9, next = performance.now() + (launching ? 5200 : 3000);
  const load = (i) => imgs[i] || (imgs[i] = pic.appendChild(Object.assign(new Image(960, 600), { alt: '', decoding: 'async', src: rows[i].dataset.img })));
  const show = async (i) => {
    want = i; if (i === cur) return;
    const img = load(i); try { await img.decode(); } catch {}
    if (want !== i || i === cur) return;
    imgs.forEach((m, j) => m && (m.className = j === i ? 'cur' : j === cur ? 'was' : ''));
    rows[cur].classList.remove('cur'); rows[i].classList.add('cur'); cur = i;
    T('code').textContent = $('b', rows[i]).textContent; T('name').textContent = $('.nm', rows[i]).textContent;
    view.style.setProperty('--c', `var(--${rows[i].classList[1]})`);
    next = performance.now() + 2600;
  };
  rows.forEach((r, i) => ['pointerenter', 'focus', 'click'].forEach((ev) => r.addEventListener(ev, () => { touched = performance.now(); show(i); })));
  ticks.push((now) => { if (now > next && now - touched > 6000 && !still() && visible.has(view)) { next = now + 2600; const n = (cur + 1) % rows.length; show(n); if (rows[n + 1]) load(n + 1); } });
}

/* caliper: closes on the code and reads its real width */
const cal = $('.cal');
if (cal) {
  const big = $('.big', cal), read = $('[data-cal]', cal); let gap = still() ? 0 : 160, a = 0, b = 0;
  const range = document.createRange(); range.selectNodeContents(big);
  const measure = () => { const c = cal.getBoundingClientRect(), r = range.getBoundingClientRect(); a = r.left - c.left; b = r.right - c.left; cal.style.setProperty('--a', `${a}px`); cal.style.setProperty('--b', `${b}px`); set(); };
  const set = () => { cal.style.setProperty('--o', `${gap}px`); read.textContent = mm(b - a + 2 * gap); };
  document.fonts.ready.then(() => { measure(); new ResizeObserver(measure).observe(cal); });
  ticks.push(() => { if (!gap || !b) return; gap *= .94; if (gap < .02 || still()) gap = 0; set(); });
  big.addEventListener('pointerenter', () => { if (!still()) { gap = 60; } });
}

/* dimension lines */
const ro = new ResizeObserver((es) => es.forEach(({ target }) => { const fig = target.closest('.fg'), w = target.offsetWidth, h = target.offsetHeight; fig.style.setProperty('--h', `${h}px`); $('[data-w]', fig).textContent = mm(w); $('[data-h]', fig).textContent = mm(h); }));
$$('.fg > .im, .fg > .cmp').forEach((el) => ro.observe(el));

/* magnifying glass */
$$('.im').forEach((el, i) => {
  watch(el);
  const img = $('img', el), glass = $('.ln', el), Z = 2.2; let x = .72, y = .5, tx = x, ty = y, held = false, shown = '';
  const move = (e) => { const r = el.getBoundingClientRect(); held = true; tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; };
  el.addEventListener('pointermove', move); el.addEventListener('pointerdown', move); el.addEventListener('pointerleave', () => { held = false; });
  ticks.push((now) => {
    if (!visible.has(el) || !img.complete || !img.currentSrc) return;
    glass.classList.toggle('on', held || !still());
    if (!held && still()) return;
    if (shown !== img.currentSrc) { shown = img.currentSrc; const big = img.srcset ? img.src : shown; glass.style.backgroundImage = `url("${big}")`; }
    if (!held) { const t = now / 2600 + i * 1.7; tx = .5 + .3 * Math.cos(t); ty = .5 + .2 * Math.sin(t * 1.6); }
    x += (tx - x) * .14; y += (ty - y) * .14;
    const W = el.offsetWidth, H = el.offsetHeight, d = glass.offsetWidth, r = d / 2 - 3;
    glass.style.transform = `translate(${x * W - d / 2}px,${y * H - d / 2}px)`;
    glass.style.backgroundSize = `${W * Z}px ${H * Z}px`; glass.style.backgroundPosition = `${r - x * W * Z}px ${r - y * H * Z}px`;
  });
});

/* before and after */
$$('.cmp').forEach((el) => {
  watch(el);
  const input = $('input', el); let t0 = 0, mine = still();
  const set = (v) => { el.style.setProperty('--v', `${v}%`); input.setAttribute('aria-valuetext', `${Math.round(v)}% before, ${Math.round(100 - v)}% after`); };
  input.addEventListener('input', () => { mine = true; set(+input.value); });
  ticks.push((now) => {                                          // sweeps across once by itself, then waits for you
    if (mine || el.getBoundingClientRect().top > innerHeight * .55) return;
    t0 ||= now; const k = Math.min((now - t0) / 2200, 1), v = k < 1 ? 50 + 42 * Math.sin(k * Math.PI * 2) : 50;
    set(v); input.value = v; if (k === 1) mine = true;
  });
});

const loop = (now) => { requestAnimationFrame(loop); for (const t of ticks) t(now); };
requestAnimationFrame(loop);
