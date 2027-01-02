// The site without its 3D: used when the browser has no WebGL 2, the graphics crash, or app.js cannot load or start.
// The projects then stack as a normal scrolling page of stills, with the same About sheets.
(() => {
  const root = document.documentElement, here = new URL('.', document.currentScript.src).href, KEY = 'flat';
  const note = (v) => { try { if (v) sessionStorage.setItem(KEY, v); return sessionStorage.getItem(KEY); } catch { return null; } };
  window.flat = (why) => {
    if (root.classList.contains('flat')) return;
    console.info('3D off:', why);
    if (root.classList.contains('ready') && note(why)) return location.reload();   // it was running: start over without it
    root.classList.remove('fly', 'at-b', 'at-v', 'at-s', 'reading', 'diving', 'ready');
    root.classList.add('flat');
    if (location.hash === '#projects') { location.replace('/projects'); return; }
    const to = { '#dord': 'b', '#vantage': 'v2', '#sofia': 's' }[location.hash];   // the project pages link to their stop
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: here + 'flat.css', onload: () => to && document.getElementById(to).scrollIntoView({ behavior: 'instant' }) }));
    for (const d of document.querySelectorAll('dialog')) { d.classList.remove('out'); if (d.open) d.close(); d.querySelector('.read,.swim').removeAttribute('style'); }
    document.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.stopImmediatePropagation();
      const about = e.target.closest('[data-about]'), d = e.target.closest('dialog');
      if (about) { e.preventDefault(); const s = document.getElementById('about-' + about.dataset.about); s.showModal(); const text = s.querySelector('.read,.swim'); text.focus({ preventScroll: true }); text.scrollTop = 0; root.classList.add('reading'); }
      else if (d && (e.target === d || e.target.closest('.shut'))) { d.close(); root.classList.remove('reading'); }
    }, true);
    document.addEventListener('cancel', (e) => { e.stopImmediatePropagation(); root.classList.remove('reading'); }, true);
  };
  if (note()) return flat(note());
  // Building the city takes about a second, so a worker does it while the page stays free. app.js picks the result up here
  window.city = new Promise((ok) => {
    const w = new Worker(here + 'city.js');
    w.onmessage = (e) => { ok(e.data); w.terminate(); };
    w.onerror = (e) => flat(e.message || 'city.js did not load');
  });
  addEventListener('error', (e) => { if ((e.target.src || '').endsWith('/app.js') || (e.message && !root.classList.contains('ready'))) flat(e.message || 'app.js did not load'); }, true);
  addEventListener('unhandledrejection', (e) => { if (!root.classList.contains('ready')) flat(e.reason?.message || 'app.js did not start'); });   // app.js waits for the city, so what goes wrong in it arrives as a rejection
})();
