// Gallery page: lightbox, and the ZigZagGO deck. Pictures still open if this file does not run.
(() => {
  const deck = document.querySelector('[data-deck]');
  if (deck) {
    const track = deck.querySelector('.deck-track'), label = deck.querySelector('[data-deck-label]');
    const slides = [...track.children];
    const index = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    const go = (n) => { const i = (n + slides.length) % slides.length; track.scrollTo({ left: i * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
    const paint = () => { if (label) label.textContent = `${index() + 1} of ${slides.length}`; };
    deck.querySelector('[data-prev]')?.addEventListener('click', () => go(index() - 1));
    deck.querySelector('[data-next]')?.addEventListener('click', () => go(index() + 1));
    track.addEventListener('scroll', paint, { passive: true });
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(index() - 1); if (e.key === 'ArrowRight') go(index() + 1); });
    paint();
  }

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
  document.querySelector('.wrap')?.addEventListener('click', (e) => {
    const a = e.target.closest('a.pic'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); open(a.closest('.card'));
  });
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.querySelector('[data-prev]').addEventListener('click', () => show(i - 1));
  box.querySelector('[data-next]').addEventListener('click', () => show(i + 1));
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
})();
