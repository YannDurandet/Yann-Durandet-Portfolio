// Runs before first paint: the grid launch only plays once per visit, and a paused page stays paused.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  try {
    if (sessionStorage.getItem('still')) root.classList.add('still');
    if (!sessionStorage.getItem('launched')) root.classList.add('launch');
  } catch {}
})();
