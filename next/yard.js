// The earlier projects stand on a wall of boards in the harbour, west of the letters, with the Sky Tower behind them.
// They are in colour, so they get a picture of their own, laid over the city by depth (see `yard` in the last pass of src.js).
import { BADGE, BOARDS, PROJECTS } from './gallery.mjs';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => x * x * (3 - 2 * x), lerp = (a, b, t) => a + (b - a) * t;
// Open water on every side. F is the way a visitor looks at the wall: straight at the Sky Tower
const F = { x: .452, z: .892 }, GAP = 4, BACK = 10;
export const YARD = { x: -790, z: -650 };

// Three tiers, each a little higher and further back. The second runs the other way, so scrolling never has to cross the whole wall
function placeBoards() {
  const posters = BOARDS.filter((b) => b.portrait), rest = BOARDS.filter((b) => !b.portrait), half = Math.ceil((rest.length - 2) / 2);
  const tiers = [[rest[0], ...posters, rest[1]], rest.slice(2, 2 + half), rest.slice(2 + half)], foot = [5, 37, 62];
  return tiers.flatMap((row, tier) => {
    const sized = row.map((b) => { const w = b.portrait ? 18.4 : tier ? 30 : 26; return { ...b, tier, w, h: w * b.size[1] / b.size[0] }; }), high = Math.max(...sized.map((b) => b.h));
    let x = -(sized.reduce((s, b) => s + b.w, 0) + GAP * (row.length - 1)) / 2;
    const placed = sized.map((b) => { const at = x + b.w / 2; x += b.w + GAP; return { ...b, x: YARD.x - F.z * at + F.x * BACK * tier, y: foot[tier] + high / 2, z: YARD.z + F.x * at + F.z * BACK * tier }; });
    return tier === 1 ? placed.reverse() : placed;
  });
}

export function createYard({ THREE, renderer, cam, still, root, changed }) {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), boards = placeBoards(), scene = new THREE.Scene(), panels = [], TURN = Math.atan2(-F.x, -F.z);
  const top = Math.max(...boards.map((b) => b.y + b.h / 2)), time = { value: 0 }, eye = { value: V3() }, blank = new THREE.DataTexture(new Uint8Array([20, 20, 20, 255]), 1, 1); blank.needsUpdate = true;
  const face = (b, f, vert = '') => new THREE.ShaderMaterial({
    blending: THREE.NoBlending, side: THREE.DoubleSide, uniforms: { map: { value: blank }, light: { value: 1 }, time, eye, tier: { value: b.tier } },
    vertexShader: `varying vec2 u; varying vec3 w; void main(){ u = uv; vec4 p = modelMatrix * vec4(position, 1.); ${vert} w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `precision highp float; varying vec2 u; varying vec3 w; uniform sampler2D map; uniform float light, time, tier; uniform vec3 eye; uniform mat4 projectionMatrix; ${f}` });
  const steel = new THREE.ShaderMaterial({ blending: THREE.NoBlending, vertexShader: 'varying vec3 n; void main(){ n = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 n; void main(){ vec3 N = normalize(n); gl_FragColor = vec4(vec3(.05 + .5 * max(N.y, 0.) + .16 * abs(N.x)), 1.); }' });
  const WET = `float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float sn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
    uniform mat4 viewMatrix;
    void main(){ if (w.y > 0.) discard;   // the mirror image hangs under the water, so it takes the depth of the surface it is seen in
      vec3 p = eye + (w - eye) * eye.y / (eye.y - w.y); vec4 c = projectionMatrix * viewMatrix * vec4(p, 1.); gl_FragDepth = c.z / c.w * .5 + .5 - (3. - tier) * 4e-6;
      float a = sn(p.xz * .9 + time * .5) - .5, b = sn(p.zx * .23 - time * .22) - .5; vec2 q = u + vec2(a * .03 + b * .05, a * .05); if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) discard;
      float k = light * .5 * exp(w.y / 34.) * (.75 + .5 * sn(p.xz * vec2(.5, 1.3) + time * .3)); gl_FragColor = vec4(texture2D(map, q).rgb * k, min(1., k * 1.6)); }`.replace('uniform mat4 viewMatrix;', '');
  const slab = new THREE.BoxGeometry(1, 1, 1);
  boards.forEach((b, i) => {
    const g = new THREE.Group(), plane = new THREE.PlaneGeometry(b.w, b.h); g.rotation.y = TURN; g.position.set(b.x, b.y, b.z);
    const front = new THREE.Mesh(plane, face(b, 'void main(){ gl_FragColor = vec4(texture2D(map, u).rgb * light, 1.); }')), wet = new THREE.Mesh(plane, face(b, WET, 'p.y = -p.y;')); wet.frustumCulled = false; wet.renderOrder = -1 - b.tier;
    const back = new THREE.Mesh(slab, steel); back.scale.set(b.w + .5, b.h + .5, 1.1); back.position.z = -.6; g.add(front, wet, back);
    for (const s of [-.3, .3]) { const leg = new THREE.Mesh(slab, steel); leg.scale.set(.6, 120, .6); leg.position.set(b.w * s, -b.h / 2 - 60, -.8); g.add(leg); }
    front.userData.i = i; scene.add(g); panels.push({ b, g, front, wet, light: 1, size: 0 });
  });

  /* ---- pictures: small ones for the whole wall, a sharp one for the board in front of you ---- */
  const loader = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY' }); let loaded = false;
  const picture = (i, size) => { const p = panels[i]; if (!p || p.size >= size) return; p.size = size; loader.load(`/work/gallery/${p.b.image}-${size}.webp`, (img) => {
    if (p.size > size) return; const t = new THREE.Texture(img); t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; const was = p.front.material.uniforms.map.value; p.front.material.uniforms.map.value = p.wet.material.uniforms.map.value = t; if (was !== blank) was.dispose(); changed();
  }, undefined, () => { p.size = 0; }); };
  const load = () => { if (!loaded) { loaded = true; panels.forEach((_, i) => picture(i, 800)); } };

  /* ---- where the camera stands: square to the board, which keeps clear of the words and buttons ---- */
  const FOV = 40, tan = Math.tan(FOV * Math.PI / 360), fwd = V3(F.x, 0, F.z), right = V3(-F.z, 0, F.x);
  const stand = (i) => {
    const b = boards[i], a = cam.aspect, tall = a < 1, mid = b ? V3(b.x, b.y, b.z) : V3(YARD.x, top / 2, YARD.z), w = b ? b.w : 166, h = b ? b.h : top;
    const [fw, fh, cx, cy] = tall ? [b ? .86 : .94, .5, 0, .26] : b ? [.56, .72, .1, .08] : [.8, .74, .04, .1];
    const d = Math.max(w / fw / a, h / fh) / 2 / tan;
    return mid.addScaledVector(fwd, -d).addScaledVector(right, -cx * d * tan * a).setY(Math.max(3, mid.y - cy * d * tan));
  };
  let mix = 0, goal = 0, focus = -1, hover = -1, from = null, glide = 1, length = 1;
  const spot = V3(), place = () => { const to = stand(focus); if (!from || glide >= 1) return spot.copy(to); const e = ease(glide); return spot.copy(from).lerp(to, e).addScaledVector(fwd, -.3 * from.distanceTo(to) * Math.sin(Math.PI * e)); };   // longer moves swing out a little

  /* ---- the words, and the sheet with the whole project. src.js opens and closes it like every other About ---- */
  const $ = (s) => document.querySelector(s), title = $('#p h2'), kind = $('[data-yard-name]'), more = $('[data-yard-open]');
  const paint = () => { const b = boards[focus]; title.textContent = b ? b.title : 'Projects'; kind.textContent = b ? BADGE[b.kind] : 'Earlier work'; more.hidden = !b; };
  const sheet = $('#about-yard');
  const fill = () => {
    const b = boards[focus], p = PROJECTS.find((x) => x.id === b.project), pics = b.portrait ? [b] : [{ image: p.image, alt: p.alt, size: b.size }, ...(p.more || []).map((m) => ({ image: m.id, alt: m.alt, size: m.size || [1600, 1000] }))];
    sheet.setAttribute('aria-label', b.title); sheet.querySelector('h2').textContent = b.title; sheet.querySelector('.lead').textContent = p.desc;
    sheet.querySelector('.tags').textContent = [BADGE[p.kind], p.year, ...p.tags].filter(Boolean).join(' · ');
    const go = sheet.querySelector('.go'); go.hidden = !p.href; if (p.href) { go.firstElementChild.href = p.href; go.firstElementChild.textContent = new URL(p.href).host; }
    sheet.querySelector('.shots').replaceChildren(...pics.map((s) => Object.assign(new Image(s.size[0], s.size[1]), { src: `/work/gallery/${s.image}-1600.webp`, alt: s.alt })));
  };

  const aim = (i) => {
    if (i === focus) return; from = place().clone(); focus = i; const far = from.distanceTo(stand(i)); length = .75 + Math.min(.7, far / 260); glide = still || mix < .5 ? 1 : 0;
    if (i >= 0) { picture(i, 1600); picture(i + 1, 1600); } paint(); changed();
  };
  const ray = new THREE.Raycaster(), hit = (x, y) => { ray.setFromCamera({ x, y }, cam); return ray.intersectObjects(panels.map((p) => p.front), false)[0]?.object.userData.i ?? -1; };

  return {
    boards, scene, aim,
    get mix() { return mix; }, get on() { return mix > 0 || goal > 0; }, get here() { return goal > 0 && mix > .9; }, get moving() { return glide < .6 || mix !== goal; }, get focus() { return focus; }, get hovered() { return hover; },
    enter(now) { load(); goal = 1; if (still || now) mix = 1; focus = -1; glide = 1; paint(); root.classList.add('yard'); history.replaceState(null, '', '#projects'); changed(); },
    leave() { aim(-1); goal = 0; hover = -1; if (still) { mix = 0; root.classList.remove('yard'); } if (location.hash === '#projects') history.replaceState(null, '', location.pathname + location.search); changed(); },
    // one step along the wall. Past the last board, or back from the whole wall, is the way home
    next(dir) { const i = focus + dir; if (i < -1 || i >= boards.length) this.leave(); else aim(i); },
    step(dt) {
      if (!still) time.value += dt; let moved = false;
      if (mix !== goal) { mix = clamp(mix + (goal ? dt / 3.4 : -dt / 2.6)); moved = true; if (!goal && mix < .12) root.classList.remove('yard'); }
      if (glide < 1) { glide = Math.min(1, glide + dt / length); moved = true; }
      const k = still ? 1 : 1 - Math.exp(-dt * 7);
      panels.forEach((p, i) => { p.light = lerp(p.light, focus < 0 || i === focus ? 1 : i === hover ? .7 : .2, k); p.front.material.uniforms.light.value = p.wet.material.uniforms.light.value = p.light;
        p.g.position.y = p.b.y - (top + 12) * (1 - ease(clamp((mix - .3 - p.b.tier * .07 - (i % 7) * .015) / .45))); });   // they come up out of the water as you arrive
      return moved;
    },
    // From wherever the camera is to the wall. Distance and lens change in proportion, because upright screens start 8 km away behind a long lens
    pose(sx, sy, swing) {
      if (!mix) return 0;
      const e = ease(mix), goalEye = place().clone(), d1 = focus < 0 ? 300 : 60, look = goalEye.clone().addScaledVector(fwd, d1), arm = V3(-F.x, 0, -F.z).applyAxisAngle(V3(0, 1, 0), -swing.x * .3 - sx * .05);
      const ahead = cam.getWorldDirection(V3()), d0 = cam.position.distanceTo(look), l0 = cam.position.clone().addScaledVector(ahead, d0), d = d0 * (d1 / d0) ** e, t0 = Math.tan(cam.fov * Math.PI / 360);
      look.lerpVectors(l0, look, e); cam.position.copy(look).addScaledVector(ahead.negate().lerp(arm, e).normalize(), d); cam.position.y = Math.max(2.5, cam.position.y + sy * d1 * .02 * e);
      cam.up.set(0, 1, 0); cam.lookAt(look); cam.fov = 2 * Math.atan(t0 * (tan / t0) ** e) * 180 / Math.PI; cam.near = Math.max(2, Math.min(cam.near, d * .1)); return e;
    },
    draw() { eye.value.copy(cam.position); renderer.render(scene, cam); },
    point(x, y) { const i = mix === 1 && goal ? hit(x, y) : -1; hover = i; return i >= 0; },
    click(x, y) { if (mix < 1 || !goal) return; const i = hit(x, y); if (i < 0) return; if (i === focus) more.click(); else aim(i); },
    fill,
  };
}
