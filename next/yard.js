// Earlier projects stand as boards on the open waterfront west of the city, the same way DORD, Vantage and Sofia stand as signs.
import { BADGE, BOARDS, PROJECTS } from './gallery.mjs';

const ROWS = [
  { z: 236, ids: BOARDS.filter((b) => b.portrait).map((b) => b.id) },
  { z: 262, ids: BOARDS.filter((b) => !b.portrait).slice(0, 6).map((b) => b.id) },
  { z: 288, ids: BOARDS.filter((b) => !b.portrait).slice(6).map((b) => b.id) },
];
const byId = Object.fromEntries(BOARDS.map((b) => [b.id, b]));
const projectOf = (id) => PROJECTS.find((p) => p.id === id);

export const YARD = { x: -800, z: 250 };

export function placeBoards() {
  const placed = [];
  for (const row of ROWS) {
    const items = row.ids.map((id) => byId[id]);
    const width = (b) => (b.portrait ? 16 : 20);
    const gap = 5, span = items.reduce((s, b) => s + width(b), 0) + gap * (items.length - 1);
    let x = YARD.x - span / 2;
    for (const b of items) {
      const w = width(b), h = b.portrait ? w * (b.size[1] / b.size[0]) : w * (b.size[1] / b.size[0]);
      placed.push({ ...b, x: x + w / 2, y: 16 + h / 2, z: row.z, w, h });
      x += w + gap;
    }
  }
  return placed;
}

export function createYard({ THREE, renderer, cam, still, root }) {
  const scene = new THREE.Scene();
  const boards = placeBoards();
  const group = new THREE.Group();
  scene.add(group);
  const loader = new THREE.TextureLoader();
  const meshes = [];
  let loaded = false, focus = 0, mix = 0, goal = 0, hover = -1, from = 0, began = 0;
  const ray = new THREE.Raycaster();

  const stand = (b, i) => {
    const geo = new THREE.PlaneGeometry(b.w, b.h);
    const mat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(b.x, b.y, b.z);
    mesh.userData.i = i;
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(b.w + 0.7, b.h + 0.7), new THREE.MeshBasicMaterial({ color: 0x0c0c0c, side: THREE.DoubleSide }));
    frame.position.set(b.x, b.y, b.z + 0.08);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, b.y - b.h / 2, 0.45), new THREE.MeshBasicMaterial({ color: 0x222222 }));
    post.position.set(b.x, (b.y - b.h / 2) / 2, b.z + 0.2);
    group.add(frame, post, mesh);
    meshes.push(mesh);
  };
  boards.forEach(stand);

  const load = () => {
    if (loaded) return; loaded = true;
    boards.forEach((b, i) => {
      loader.load(`/work/gallery/${b.image}-800.webp`, (tex) => {
        tex.anisotropy = 4;
        meshes[i].material.map = tex;
        meshes[i].material.color.set(0xffffff);
        meshes[i].material.needsUpdate = true;
      });
    });
  };

  const eyeFor = (i) => {
    const b = boards[i] || boards[0];
    const back = b.portrait ? 48 : 56;
    return { eye: new THREE.Vector3(b.x, Math.max(b.y + 10, 28), b.z - back), look: new THREE.Vector3(b.x, b.y + 2, b.z) };
  };
  const overview = () => ({ eye: new THREE.Vector3(YARD.x, 62, 145), look: new THREE.Vector3(YARD.x, 22, 250) });

  let view = overview(), framed = false;
  const aim = (i) => { framed = i >= 0; focus = framed ? (i + boards.length) % boards.length : 0; view = framed ? eyeFor(focus) : overview(); paint(); };

  const sheet = document.createElement('dialog');
  sheet.id = 'about-yard'; sheet.className = 'sheet'; sheet.setAttribute('aria-label', 'Project');
  sheet.innerHTML = '<div class="read" tabindex="-1"><div class="bar"><button class="chip shut" type="button"><span class="t" data-size="15">Close</span></button></div><p class="badge"></p><h2 class="t" data-size="30"></h2><p class="lead"></p><div class="deck" hidden><div class="deck-track"></div><p class="deck-bar"><button class="chip" type="button" data-prev>Previous</button><button class="chip" type="button" data-next>Next</button></p></div><figure class="shot"><img alt=""></figure><p class="tags"></p></div>';
  document.body.append(sheet);
  const read = sheet.querySelector('.read');
  let slide = 0, slides = [];
  const showSlide = (n) => {
    if (!slides.length) return;
    slide = (n + slides.length) % slides.length;
    const s = slides[slide], img = sheet.querySelector('.shot img');
    img.src = `/work/gallery/${s.image}-1600.webp`; img.alt = s.alt;
    sheet.querySelector('.deck-bar').hidden = slides.length < 2;
    sheet.querySelector('.lead').dataset.slide = `${slide + 1} of ${slides.length}`;
  };
  const open = (i) => {
    const b = boards[i], p = projectOf(b.project);
    sheet.querySelector('.badge').textContent = BADGE[p.kind] || '';
    sheet.querySelector('h2').textContent = b.title;
    sheet.querySelector('.lead').textContent = p.desc;
    sheet.querySelector('.tags').textContent = p.tags.join(' · ');
    slides = p.deck ? p.slides : [{ image: b.image, alt: b.alt }];
    sheet.querySelector('.deck').hidden = !p.deck;
    sheet.querySelector('.shot').hidden = !!p.deck;
    read.scrollTop = 0;
    if (p.deck) {
      const track = sheet.querySelector('.deck-track');
      track.innerHTML = slides.map((s) => `<img src="/work/gallery/${s.image}-800.webp" alt="${s.alt}">`).join('');
      slide = 0; track.scrollLeft = 0;
    } else showSlide(0);
    sheet.showModal(); read.focus({ preventScroll: true }); read.scrollTop = 0; root.classList.add('reading');
  };
  sheet.querySelector('.shut').addEventListener('click', () => sheet.close());
  sheet.addEventListener('close', () => root.classList.remove('reading'));
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); sheet.close(); });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
  const turn = (dir) => {
    const track = sheet.querySelector('.deck-track');
    if (!sheet.querySelector('.deck').hidden) { slide = (slide + dir + slides.length) % slides.length; track.scrollTo({ left: slide * track.clientWidth, behavior: still ? 'auto' : 'smooth' }); return; }
    showSlide(slide + dir);
  };
  sheet.querySelector('[data-prev]').addEventListener('click', () => turn(-1));
  sheet.querySelector('[data-next]').addEventListener('click', () => turn(1));
  sheet.addEventListener('keydown', (e) => { if (!slides.length) return; if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });

  const name = document.querySelector('[data-yard-name]');
  const paint = () => { if (name) name.textContent = framed ? boards[focus].title : 'On the waterfront'; };

  const hit = (x, y, w, h) => {
    ray.setFromCamera({ x: (x / w) * 2 - 1, y: 1 - (y / h) * 2 }, cam);
    const found = ray.intersectObjects(meshes, false)[0];
    return found ? found.object.userData.i : -1;
  };

  return {
    boards, scene, sheet,
    get mix() { return mix; },
    get on() { return mix > 0.02 || goal > 0; },
    get focus() { return focus; },
    enter(i = -1) { load(); from = mix; goal = 1; began = performance.now(); if (still) mix = 1; aim(innerWidth < 700 && i < 0 ? 0 : i); root.classList.add('yard'); history.replaceState(null, '', '#projects'); },
    leave() { from = mix; goal = 0; began = performance.now(); if (still) mix = 0; if (location.hash === '#projects') history.replaceState(null, '', location.pathname); hover = -1; },
    step() {
      if (mix === goal) return false;
      const u = still ? 1 : Math.min(1, (performance.now() - began) / 2600);
      mix = from + (goal - from) * u;
      if (mix === 0) root.classList.remove('yard');
      return true;
    },
    pose(camera) {
      if (mix <= 0) return;
      const e = mix * mix * (3 - 2 * mix);
      camera.position.lerp(view.eye, e);
      const look = view.look.clone();
      camera.up.set(0, 1, 0); camera.lookAt(look);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 48, e);
      camera.near = THREE.MathUtils.lerp(camera.near, 2, e);
      camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    },
    draw() { if (mix > 0.01) renderer.render(scene, cam); },
    hoverAt(x, y, w, h) {
      if (mix < 0.95) { hover = -1; return; }
      hover = hit(x, y, w, h);
      meshes.forEach((m, i) => { m.position.y = boards[i].y + (!still && (i === hover || i === focus) ? 0.6 : 0); });
      root.classList.toggle('point', hover >= 0);
    },
    clickAt(x, y, w, h) {
      if (mix < 0.95) return false;
      const i = hit(x, y, w, h);
      if (i < 0) return false;
      if (i !== focus) { aim(i); return true; }
      open(i); return true;
    },
    next(dir) { aim(!framed ? (dir > 0 ? 0 : boards.length - 1) : focus + dir); },
    openFocus() { open(focus); },
  };
}
