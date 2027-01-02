// Lightbox for /projects. Cards still open the picture if this file does not run.
(() => {
  const box = document.querySelector('#light');
  if (!box) return;
  const fig = box.querySelector('figure'), cap = box.querySelector('figcaption'), title = box.querySelector('[data-title]');
  let pic = fig.querySelector('img');
  let shots = [], i = 0;
  const show = (n) => {
    i = (n + shots.length) % shots.length;
    const s = shots[i];
    if (!pic) { pic = document.createElement('img'); fig.prepend(pic); }
    pic.src = s.src; pic.alt = s.alt; pic.width = s.w; pic.height = s.h;
    cap.textContent = s.alt + (shots.length > 1 ? ` (${i + 1} of ${shots.length})` : '');
    title.textContent = s.title;
  };
  const open = (card) => {
    shots = [...card.querySelectorAll('[data-shot]')].map((el) => ({ src: el.dataset.shot, alt: el.dataset.alt, w: +el.dataset.w, h: +el.dataset.h, title: card.dataset.title }));
    if (!shots.length) return;
    show(0); box.showModal();
  };
  document.querySelector('.grid').addEventListener('click', (e) => {
    const a = e.target.closest('a.pic'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); open(a.closest('.card'));
  });
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.querySelector('[data-prev]').addEventListener('click', () => show(i - 1));
  box.querySelector('[data-next]').addEventListener('click', () => show(i + 1));
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
})();
