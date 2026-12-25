import { tower, TOWER_GLSL } from './tower.js';
import { fireworks } from './fireworks.js';
import { collection, CAR_GLSL } from './cars.js';
import city from './city.json';
import shore from './shore.json';
import shapes from './shapes.json';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

THREE.ColorManagement.enabled = false;
const $ = (s) => document.querySelector(s), Q = new URLSearchParams(location.search);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => x * x * (3 - 2 * x), lerp = (a, b, t) => a + (b - a) * t;

/* ---- geometry ---- */
const G = [];
const push = (geo, id) => { const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); g.setAttribute('id', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(id), 1)); G.push(g); };
const ring = (r) => { const a = []; for (let i = 0; i < r.length; i += 2) a.push(new THREE.Vector2(r[i] / 5, -r[i + 1] / 5)); return a; };
const shape = (rs) => { const s = new THREE.Shape(ring(rs[0])); s.holes = rs.slice(1).map((r) => new THREE.Path(ring(r))); return s; };
const up = (g, y) => { g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
// A start gantry across the real Queen Street
const DIR = new THREE.Vector3(45 - 120, 0, 931 - 698).normalize(), GATE = new THREE.Vector3(80, 9, 837);
for (const [h, m, ...rs] of city.b) {
  const H = h / 5; if (Math.hypot(rs[0][0] / 5 + 161.8, rs[0][1] / 5 - 661.9) < 24 && H > 150) continue;   // the map's stack of boxes makes way for the real tower
  if (H > m / 5) push(up(new THREE.ExtrudeGeometry(shape(rs), { depth: H - m / 5, bevelEnabled: false }), m / 5 + 2), 1 + Math.random() * .4);
}
for (const rs of city.l) push(up(new THREE.ExtrudeGeometry(shape(rs), { depth: 8, bevelEnabled: false }), -6), 2);
const house = (base, h, c) => {
  const p = [], v = []; for (let i = 0, x = 0, z = 0; i < c.length; i += 2) { x += c[i]; z += c[i + 1]; p.push(new THREE.Vector2(x, z)); }
  if (THREE.ShapeUtils.isClockWise(p)) p.reverse();
  const n = [], a = p.length; for (let i = 0; i < a; i++) { const s = p[i], e = p[(i + 1) % a], dx = e.x - s.x, dz = e.y - s.y, l = Math.hypot(dx, dz) || 1; v.push(s.x, base, s.y, s.x, h + base, s.y, e.x, h + base, e.y, s.x, base, s.y, e.x, h + base, e.y, e.x, base, e.y); for (let k = 0; k < 6; k++) n.push(dz / l, 0, -dx / l); }
  for (const f of THREE.ShapeUtils.triangulateShape(p, [])) for (const k of f) { v.push(p[k].x, h + base, p[k].y); n.push(0, 1, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); push(g, 1 + Math.random() * .4);
};
for (const [h, ...c] of city.f) house(2, h, c);
const TOWER = new THREE.Vector3(-161.8, 2, 661.9);
{ const parts = []; tower((g0, id) => { const g = g0.index ? g0.toNonIndexed() : g0; g.deleteAttribute('uv'); g.setAttribute('id', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(id), 1)); parts.push(g); }); G.push(mergeGeometries(parts).translate(TOWER.x, TOWER.y, TOWER.z)); }

const svg = new SVGLoader();
function solid(paths, w, depth, bev, flat, all = paths) {                                    // logo outline -> bevelled metal, centred, base on y = 0, facing the camera (north)
  const doc = svg.parse(`<svg>${paths.map((d) => `<path fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`), gs = [];
  for (const p of doc.paths) for (const s of p.toShapes()) gs.push(new THREE.ExtrudeGeometry(s, { depth: 100, bevelEnabled: true, bevelThickness: bev * 100 / depth, bevelSize: bev * 1, bevelOffset: -bev, bevelSegments: 1, curveSegments: 24 }));
  const g = mergeGeometries(gs), b = all === paths ? new THREE.Box3().setFromBufferAttribute(g.attributes.position) : new THREE.Box3().setFromPoints(svg.parse(`<svg>${all.map((d) => `<path d="${d}"/>`).join('')}</svg>`).paths.flatMap((p) => p.subPaths.flatMap((s) => s.getPoints(4))).map((p) => new THREE.Vector3(p.x, p.y, 0))), k = w / (b.max.x - b.min.x);
  g.translate(-(b.min.x + b.max.x) / 2, -b.max.y, 0); g.scale(-k, -k, depth / 100); if (flat) g.applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1)); g.computeVertexNormals(); return g;   // two flips: upright, and readable from the north
}
// A wordmark hung over the city. Its front face is tagged so each project can colour it apart from its sides.
const hang = (geo, at, dir, id, face = .95) => { const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); g.rotateY(Math.atan2(dir.x, dir.z)); g.translate(at.x, at.y, at.z); push(g, id === 6 ? 6.4 : 4); const n = g.attributes.normal, a = g.attributes.id; for (let i = 0; i < a.count; i++) { const d = n.getX(i) * dir.x + n.getZ(i) * dir.z; if (Math.abs(d) > .95 || -d > face) a.setX(i, id); } };
const LOGO = new THREE.Vector3(70, 0, -660), LK = 1180 / 336, tx = (x) => LOGO.x - (x - 168) * LK, tz = (y) => LOGO.z - (y - 62) * LK - 0;
const logo = solid(shapes.logo.slice(0, 5), 1180 * (324.5 / 336), 78, .5, true); logo.translate(LOGO.x + 1180 * (11.5 / 672), 2, LOGO.z); push(logo, 3);
// The ring round the T is the beacon: a thin hoop of light
const RING = new THREE.Vector3(tx(305.8), 3, tz(31.1)), RR = 30.6 * LK;
{ const s = new THREE.Shape().absarc(0, 0, RR + 2.2, 0, Math.PI * 2), h = new THREE.Path().absarc(0, 0, RR - 2.2, 0, Math.PI * 2); s.holes = [h]; const g = up(new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false, curveSegments: 96 }), 0); g.translate(RING.x, RING.y, RING.z); push(g, 7); }
hang(solid([shapes.dord], 27, 2.6, .5), GATE, DIR, 5);
const VDIR = new THREE.Vector3(26 - 57, 0, 1223 - 1134).normalize(), VGATE = new THREE.Vector3(-45, 6.4, 1188); hang(solid([shapes.vantage], 24, 1.4, .15), VGATE, VDIR, 5); const signGeo = G.pop();   // kept apart, so it can stay out of sight behind DORD
const SDIR = new THREE.Vector3(0, 0, -1), SW = 200, SK = SW / 330, SGATE = new THREE.Vector3(-282, 122, 690), city1 = G.length, gearRing = shapes.sofia[1].match(/M[^M]*/g);   // the gear turns, so it leaves the still city and lives with the moving things
[shapes.sofia[0], gearRing.filter((_, i) => i && i !== 3).join('')].forEach((d, i) => hang(solid([d], SW, 26 * SK, .6 * SK, false, shapes.sofia), SGATE, SDIR, 5 + i, .2))   // bevels count as the face, so no orange line between the gear and the letters
;
// Across the harbour: the North Shore with Devonport's houses on their real hills, and Rangitoto at its true distance, 11 km out
const city2 = G.length; for (const [base, h, ...c] of shore.f) house(base, h, c);
[shore.a, shore.b].forEach(([x0, z0, s, cols, hs], i) => {
  const v = [], ix = []; hs.forEach((h, k) => v.push(x0 + k % cols * s, h / 2, z0 + Math.floor(k / cols) * s));
  hs.forEach((h, k) => { const r = k + 1, d = k + cols, e = d + 1; if (r % cols && e < hs.length && Math.max(h, hs[r], hs[d], hs[e]) > 0) ix.push(k, d, r, r, d, e); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); push(g, 2.2 + i * .1);
});
const shoreGeo = mergeGeometries(G.splice(city2));
// cut into 700 m tiles so anything off screen costs nothing
const TILES = new Map(); for (const g of G.slice(0, city1)) { const p = g.attributes.position, big = p.count > 5000 || g.attributes.id.getX(0) > 1.5, k = big ? `x${TILES.size}` : `${Math.floor(p.getX(0) / 700)},${Math.floor(p.getZ(0) / 700)}`; if (!TILES.has(k)) TILES.set(k, []); TILES.get(k).push(g); }
const tiles = [...TILES.values()].map((g) => mergeGeometries(g)), sofiaGeo = mergeGeometries(G.slice(city1));

/* ---- the sensor ---- */
const bail = window.flat || (() => {}), probe = document.createElement('canvas').getContext('webgl2');   // flat.js: the same site as a page of stills
if (document.documentElement.classList.contains('flat') || !probe || !(probe.getExtension('EXT_color_buffer_float') || probe.getExtension('EXT_color_buffer_half_float'))) throw new Error('No WebGL 2');
probe.getExtension('WEBGL_lose_context')?.loseContext();   // some phones allow very few at a time
const R = new THREE.WebGLRenderer({ canvas: $('#v'), antialias: false, powerPreference: 'high-performance' });
R.debug.onShaderError = () => bail('a shader did not compile');
// Phones drop the graphics of a page left in the background. Start again when they give it back, unless it keeps happening
{ const v = $('#v'), KEY = 'lost'; let n = 0; try { n = +sessionStorage.getItem(KEY) || 0; } catch { /* storage off */ }
  v.addEventListener('webglcontextlost', () => { const wait = () => setTimeout(() => (document.hidden ? wait() : bail('the graphics did not come back')), 4000); wait(); });
  v.addEventListener('webglcontextrestored', () => { try { sessionStorage.setItem(KEY, n + 1); } catch { n = 9; } if (n < 3) location.reload(); else bail('the graphics keep failing'); }); }
R.autoClear = false; R.outputColorSpace = THREE.LinearSRGBColorSpace;
const cam = new THREE.PerspectiveCamera(30, 1, 2, 18000), mir = new THREE.PerspectiveCamera(), scene = new THREE.Scene();
const SM = Q.get('sm') | 0 || 2048;
const depthRT = () => new THREE.WebGLRenderTarget(SM, SM, { depthTexture: new THREE.DepthTexture(SM, SM, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const lights = [0, 1].map(() => ({ rt: depthRT(), cam: new THREE.OrthographicCamera(), m: new THREE.Matrix4(), d: new THREE.Vector3() }));
// The Vantage collection, parked in an arc under the name with every nose on the camera: E-Type, 33 Stradale, Cayenne, A110
const LOT = [[-47, 2.22, .80], [-16, 1.98, .84], [16, 2.46, .97], [47, 1.92, .74]].map(([deg, hl, hw]) => { const yaw = deg * Math.PI / 180, across = 8.6 * Math.sin(yaw), along = -18.2 + 8.6 * Math.cos(yaw), a = Math.atan2(VDIR.z, VDIR.x) + yaw; return { x: VGATE.x + VDIR.x * along - VDIR.z * across, z: VGATE.z + VDIR.z * along + VDIR.x * across, a, hl, hw }; });
const common = { lot: { value: LOT.map((c) => new THREE.Vector4(c.x, c.z, Math.cos(c.a), Math.sin(c.a))) }, lots: { value: LOT.map((c) => new THREE.Vector2(c.hl, c.hw)) }, key: { value: lights[0].d }, sky: { value: lights[1].d }, mk: { value: lights[0].m }, ms: { value: lights[1].m }, sk: { value: lights[0].rt.depthTexture }, ss: { value: lights[1].rt.depthTexture }, eye: { value: new THREE.Vector3() }, seed: { value: 0 }, integ: { value: 0 }, clip: { value: 0 }, fog: { value: 1 }, star: { value: 0 }, dull: { value: 0 }, haze: { value: 0 }, hoop: { value: new THREE.Vector4(RING.x, RING.y, RING.z, RR) } };
const mat = new THREE.ShaderMaterial({
  uniforms: common, side: THREE.DoubleSide,
  vertexShader: `attribute float id; attribute vec4 arch; varying vec4 cut; varying vec3 w, n; varying float vid; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; n = mat3(modelMatrix) * normal; vid = id; cut = arch; gl_Position = projectionMatrix * viewMatrix * p; }`,
  fragmentShader: `precision highp float; varying vec3 w, n; varying float vid;
  uniform vec3 key, sky, eye; uniform mat4 mk, ms; uniform sampler2D sk, ss; uniform float seed, integ, clip, fog, star, dull, haze; uniform vec4 hoop;
  float hash(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float sh(sampler2D t, mat4 m, vec3 p, float b){ vec4 q = m * vec4(p, 1.); vec3 c = q.xyz / q.w * .5 + .5; if (c.x < 0. || c.y < 0. || c.x > 1. || c.y > 1. || c.z > 1.) return 1.; return step(c.z - b, texture2D(t, c.xy).r); }
  float line(float v, float width){ float a = fwidth(v); float f = abs(fract(v - .5) - .5); return (1. - smoothstep(width, width + a, f)) * clamp(1.6 - a * 2.2, 0., 1.); }
  varying vec4 cut; uniform vec4 lot[4]; uniform vec2 lots[4]; ${CAR_GLSL} ${TOWER_GLSL}
  void main(){
    if (clip > .5 && w.y < 0.) discard;
    bool motor = vid > 9.5; if (motor && vid < 12.5 && cut.w > 1. && min(length(cut.xz), length(cut.yz)) < 1.) discard; float under = 0.;
    vec3 N = normalize(n), V = normalize(eye - w); if (dot(N, V) < 0.) N = -N;
    vec3 q = w + N * .9; float dist = length(eye - w);
    float a = sh(sk, mk, q, .0009), b = sh(ss, ms, q, .0009);
    float rough = vid > 2.5 ? .16 : .34, alb = .62;
    // tool marks: floors every 3.5 m on walls, a facing cutter's arcs on the ground
    if (vid < 1.5 && abs(N.y) < .5) {
      float t = dot(w.xz, normalize(vec2(-N.z, N.x))), bay = 1.2 + 1.8 * fract(vid * 37.), fl = 3.2 + fract(vid * 91.);
      vec2 g = vec2(t / bay, w.y / fl), cell = floor(g), aw = fwidth(g); float detail = clamp(1.5 - max(aw.x, aw.y) * 1.6, 0., 1.);
      vec2 e = abs(fract(g) - .5); float glass = (1. - smoothstep(.45, .45 + aw.x, e.x)) * (1. - smoothstep(.37, .37 + aw.y, e.y));
      float pane = hash(vec3(cell, floor(vid * 999.)));
      alb *= mix(.62, mix(.8, .10 + .62 * pane * pane, glass), detail);
      alb *= 1. - .35 * line(w.y / fl + .5, .012) * detail; rough = mix(rough, .12, glass * detail);
      N = normalize(N + glass * detail * (vec3(hash(vec3(cell, 3.)), hash(vec3(cell, 5.)), hash(vec3(cell, 8.))) - .5) * .09);
    }
    if (vid > 1.5 && vid < 2.5) { float a0 = length(w.xz - vec2(-900., 2600.)); alb = .17 + .05 * line(a0 / 9., .04) + .035 * line(a0 / .9, .12); }
    if (vid > 2.1 && vid < 2.4) { float t = w.y / 10., e = max(fwidth(t), 1e-4); alb = .36 + .5 * smoothstep(.0005, .003, e) * (1. - smoothstep(0., 1.3 * e, abs(fract(t - .5) - .5))) * clamp(1.3 - e * 2.5, 0., 1.); }   // hills carry contour lines, one every 10 m
    if (vid < 1.5 && N.y > .9) alb = (.34 + .42 * fract(vid * 53.)) * (1. - .25 * line(w.x / 2.4, .06));
    if (vid > 2.5) alb = vid < 3.5 && N.y < .5 ? .62 : .95; if (vid > 7.9 && vid < 9.) skytower(vid, w - vec3(${TOWER.toArray().map((v) => v.toFixed(1)).join(', ')}), alb, rough);
    float nl = max(dot(N, key), 0.), nh = max(dot(N, normalize(key + V)), 0.), a2 = rough * rough; a2 *= a2;
    float D = a2 / (3.14159 * pow(nh * nh * (a2 - 1.) + 1., 2.));
    float fres = .5 + .5 * pow(1. - max(dot(N, V), 0.), 4.);
    float direct = a * (nl * alb * (vid > 2.5 && vid < 3.5 && N.y < .5 ? 1.1 : 1.9) + min(D * fres * nl, mix(6., .35, dull)) * .5);
    float full = b * max(dot(N, sky), 0.) * 2. * alb * .55;                            // one sky sample; averages to true ambient light while the shot is held
    float quick = alb * .3 * (.35 + .65 * smoothstep(0., 45., w.y)) * (.6 + .4 * N.y);  // stand-in while moving
    float c = (direct + mix(quick, full, integ)) * (1. - .72 * dull);                    // the city goes dim for the fireworks, so their colours light it
    if (motor) c = !gl_FrontFacing && vid < 12.5 ? .01 : bodywork(vid, N, V, a);
    else if (vid > 1.5 && vid < 2.5 && dist < 160.) { for (int i = 0; i < 4; i++) { vec2 d = w.xz - lot[i].xy; d = abs(vec2(dot(d, lot[i].zw), dot(d, vec2(-lot[i].w, lot[i].z)))) - lots[i] * .86; under = max(under, .93 * exp(-pow(max(length(max(d, 0.)), 0.) / .34, 1.3))); } c *= 1. - under; }
    vec3 hv = vec3((w.xz - hoop.xz) * (hoop.w / max(length(w.xz - hoop.xz), 1.) - 1.), hoop.y - w.y).xzy; float hd = length(hv); c += alb * (.25 + .75 * max(dot(N, hv / max(hd, .1)), 0.)) * 1.1 / (1. + hd * hd / 500.);
    float speck = -log(max(hash(vec3(gl_FragCoord.xy, seed)), 1e-3));                    // radar speckle is exponential; it averages out as looks add up
    c *= mix(1., speck, .3); if (vid > 6.5 && vid < 7.5) c = 3.2;
    c *= mix(1., exp(-max(dist - haze - 900., 0.) / (vid > 2.25 && vid < 2.4 ? 16000. : 2300. - min(haze * .2, 600.))), fog);
    if (vid > 7.9 && vid < 9.) c = mix(c, 2.6 + c * 4., star);   // over the harbour the Sky Tower is lit like a landmark
    gl_FragColor = vec4(c, vid > 4.5 && vid < 5.5 ? 1. : 0., vid > 5.5 && vid < 6.2 ? 1. : 0., vid > 6.2 && vid < 6.5 || motor ? 0. : 1. - under); }`,
});
const sign = new THREE.Mesh(signGeo, mat), sofia = new THREE.Mesh(sofiaGeo, mat), parked = new THREE.Group(); collection().forEach((g, i) => { const m = new THREE.Mesh(g, mat); m.position.set(LOT[i].x, 2, LOT[i].z); m.rotation.y = -LOT[i].a; parked.add(m); }); const north = new THREE.Mesh(shoreGeo, mat); scene.add(north, parked, ...tiles.map((g) => new THREE.Mesh(g, mat)), sofia, sign);   // Sofia reads from the south, so it stays hidden until the camera is round there
const flat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
const HF = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const rtR = new THREE.WebGLRenderTarget(4, 4, HF), rtA = new THREE.WebGLRenderTarget(4, 4, { ...HF, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }), rtF = new THREE.WebGLRenderTarget(4, 4, { ...HF, samples: 4 }), rtC = new THREE.WebGLRenderTarget(4, 4, { ...HF, depthBuffer: false }), sum = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { ...HF, type: THREE.FloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })), glow = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(4, 4, { ...HF, depthBuffer: false }));
const water = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: { r: { value: rtR.texture }, res: { value: new THREE.Vector2() }, seed: common.seed, eye: common.eye, haze: common.haze, sk: common.sk, mk: common.mk, hoop: common.hoop },
  vertexShader: `varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
  fragmentShader: `precision highp float; varying vec3 w; uniform sampler2D r; uniform vec2 res; uniform float seed, haze; uniform vec3 eye; uniform sampler2D sk; uniform mat4 mk; uniform vec4 hoop;
  float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float sn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
  void main(){ vec2 u = gl_FragCoord.xy / res; float d = max(length(eye - w) - haze, 1.);
    float j = h(gl_FragCoord.xy + seed * 17.), k = h(gl_FragCoord.yx + seed * 31.);
    float chop = sn(w.xz * vec2(.012, .05)) - .5;
    u.y += (j - .5) * .03 + chop * .012; u.x += (k - .5) * .004;
    vec4 q = mk * vec4(w, 1.); vec3 s = q.xyz / q.w * .5 + .5; float lit = (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1.) ? 1. : step(s.z - .0009, texture2D(sk, s.xy).r);
    float swell = sn(w.xz * vec2(.05, .16) + sn(w.xz * .006) * 6.), sea = .02 + .085 * swell * swell * smoothstep(.25, .8, sn(w.xz * .0035 + 9.));
    gl_FragColor = vec4(texture2D(r, u).r * .5 * exp(-d / 9000.) + .10 / (1. + pow((length(w.xz - hoop.xz) - hoop.w) / 60., 2.)) * (.5 + swell) + sea * exp(-max(d - 1800., 0.) / 700.) * lit * (.5 - log(max(k, 1e-3)) * .5), 0., 0., 1.); }`,
}));
scene.add(water);

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
const pass = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; varying vec2 u; ${f}` });
const add = pass({ a: { value: null }, b: { value: null }, first: { value: 1 } }, 'uniform sampler2D a, b; uniform float first; void main(){ vec4 c = min(texture2D(a, u), 8.); gl_FragColor = c + (first > .5 ? vec4(0.) : texture2D(b, u)); }');
// what is bright enough to glow, taken once at a quarter of the size. Blurring the full picture directly cost 40 ms a frame on a MacBook
const lit = pass({ a: { value: null }, n: { value: 1 }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D a; uniform float n; uniform vec2 px; void main(){ float s = 0.; for (int i = 0; i < 16; i++) s += max(min(texture2D(a, u + (vec2(i % 4, i / 4) - 1.5) * px).r / n, 8.) - 1.05, 0.); gl_FragColor = vec4(s / 16.); }');
const blur = pass({ a: { value: null }, d: { value: new THREE.Vector2() }, q: { value: 0 } }, 'uniform sampler2D a; uniform vec2 d; uniform float q; void main(){ float s = 0., t = 0.; for (int i = -20; i <= 20; i++){ float w = q > .5 ? exp(-float(i * i) * .0125) : exp(-abs(float(i)) * .16); s += w * texture2D(a, u + d * float(i)).r; t += w; } gl_FragColor = vec4(s / t); }');
const out = pass({ g3: { value: null }, halo: { value: 0 }, a: { value: null }, g: { value: null }, g2: { value: null }, gain: { value: 1.35 }, n: { value: 1 }, boot: { value: 1 }, roof: { value: 0 }, speed: { value: 0 }, vp: { value: new THREE.Vector2(.5, .5) }, flip: { value: 0 }, pa: { value: 0 }, pb: { value: 0 }, face: { value: new THREE.Matrix3() }, f: { value: rtF.texture }, sky: { value: rtC.texture }, fire: { value: 0 }, res: { value: new THREE.Vector2() }, seed: { value: 1 } },
  `uniform sampler2D a, g, g2, g3, f, sky; uniform float fire, roof, halo, gain, n, boot, speed, flip, seed; uniform vec2 res, vp; uniform float pa, pb; uniform mat3 face;
  float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  // the mesh gradient of the Sofia app icon: teal from the top right, pale sage on the left, charcoal underneath
  vec3 mesh(vec2 p){
    vec3 s = vec3(0.); float t = 0.;
    #define PT(x, y, r, g, b) { vec2 e = p - vec2(x, y); float k = 1. / pow(dot(e, e) + .05, 1.7); s += k * vec3(r, g, b) / 255.; t += k; }
    PT(.1, 1.05, 34., 66., 84.) PT(.85, .75, 44., 88., 108.) PT(.55, .2, 74., 110., 122.) PT(-.6, .55, 108., 138., 146.) PT(-.8, -.05, 196., 216., 212.) PT(-.1, -.1, 124., 147., 152.) PT(.95, -.45, 63., 72., 72.) PT(0., -1., 48., 49., 50.) PT(-.75, -.8, 92., 100., 100.)
    return s / t;
  }
  vec3 icon(){ vec3 q = face * vec3(u * 2. - 1., 1.); vec2 p = q.xy / q.z / ${SK.toFixed(4)}; return p.x < 20. ? mesh((p - vec2(-62., 50.)) / 48.) : mesh((p - vec2(69., 50.)) / vec2(22., 50.)); }
  // each project has its own way of seeing: 1 DORD blue, 2 Vantage as a cream negative, 3 Sofia in SGS orange
  vec3 see(float id, float c, vec3 word){
    float on = .9 + .1 * smoothstep(.08, .4, c);
    if (id < .5) return vec3(c);
    if (id < 1.5) { vec3 h = vec3(.082, .333, .945); vec3 b = c < .3 ? mix(h * .62, h, c / .3) : mix(h, mix(h, vec3(1.), .42), (c - .3) / .7); return mix(b, vec3(1.), word.x * on); }
    if (id < 2.5) { vec3 k = vec3(.906, .886, .804), i = vec3(.012, .114, .184); return mix(mix(mix(k, mix(k, i, .52), smoothstep(0., .95, c)), i, word.x), mix(i, vec3(.965, .95, .89), c), word.z); }
    vec3 o = vec3(.945, .345, .125); vec3 b = c < .35 ? mix(o * .74, o, c / .35) : mix(o, vec3(1., .66, .38), (c - .35) / .65); vec3 m = icon(); return b * max(1. - word.x - word.y - word.z, 0.) + word.x * mix(b, vec3(1.), on) + m * (word.y * (.92 + .08 * on) + word.z * (.34 + .62 * smoothstep(.0, .9, c)));   // gear and ruler: the gradient runs down their sides too
  }
  float read(vec2 p){ return min(texture2D(a, p).r / n, 8.); }
  void main(){
    float c = 0.; vec2 dir = (u - vp) * speed; float j = h(gl_FragCoord.xy + seed);
    if (speed > .002) { for (int i = 0; i < 14; i++) c += read(u - dir * (float(i) + j) / 14.); c /= 14.; } else c = read(u);
    c *= mix(1., -log(max(h(gl_FragCoord.xy + seed * vec2(7.31, 3.17)), 1e-3)), .3 * sqrt(1. - 1. / n));   // held shots average the speckle away: put back exactly what is missing, so the grain never comes and goes
    vec4 car = texture2D(f, u); c = c * (1. - car.a) + car.r;
    c += mix(texture2D(g, u).r * .5 + texture2D(g2, u).r * .5, texture2D(g3, u).r * 1.5, halo);
    c *= mix(1., mix(.4, 1., smoothstep(0., .34, u.y)), step(.5, pb));
    c *= 1. - .85 * roof * smoothstep(.86, .97, u.y);                                  // on phones the city reaches the top, where the map credit is
    c = 1. - exp(-c * gain); c = pow(c, .86); c = smoothstep(.015, .97, c);
    float asp = res.x / res.y, s = u.x * asp + (1. - u.y) * 1.03;                      // same slant as the cut in the D
    float edge = boot * (asp + 1.2) - s;                                                // acquisition: the strip arrives left to right, coarse first
    if (boot < 1.) { float q = step(0., edge); float line = exp(-abs(edge) * 260.); c = c * q + line; }
    vec4 tag = texture2D(a, u) / n; vec3 word = vec3(tag.gb, 1. - tag.a) * (1. - car.a) + vec3(0., max(car.g, 0.), car.b); word.x = min(1., word.x + max(-car.g, 0.));
    vec3 col = see(step(0., flip * (asp + 1.1) - s) > .5 ? pb : pa, c, word);
    if (fire > .5) col = 1. - (1. - clamp(col, 0., 1.)) * exp(-1.5 * texture2D(sky, u).rgb);
    col += (j - .5) * .035;
    gl_FragColor = vec4(col, 1.); }`);
const draw = (m, rt) => { quad.material = m; R.setRenderTarget(rt); R.render(qs, qc); };

/* ---- camera path: over the harbour, through the D, up Queen Street ---- */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), wide = () => clamp(innerWidth / innerHeight / 1.6, .42, 1.15);
const st = (d, y) => GATE.clone().addScaledVector(DIR, d).setY(y);   // metres before (-) or past (+) the gantry
// Queen Street's real centreline, so cars and camera can both follow it
const QUEEN = new THREE.CatmullRomCurve3([[184, 430], [168, 498], [150, 574], [120, 698], [100, 768], [80, 837], [45, 931], [31, 969], [8, 1034], [-10, 1088], [-26, 1134], [-45, 1188], [-57, 1223], [-78, 1287], [-98, 1344], [-120, 1416], [-152, 1477]].map(([x, z]) => V3(x, 2, z)), false, 'catmullrom', .5);
const sv = (d, y) => VGATE.clone().addScaledVector(VDIR, d).setY(y);
// eye, look, lens. The three project stops are keys 9, 15 and 21.
const KEYS = [
  [V3(400, 700, -2130), V3(20, 40, -330), 30], [V3(390, 590, -1660), V3(60, 10, -250), 37], [V3(330, 330, -900), V3(170, 0, -60), 45], [V3(300, 150, -330), V3(262, 10, 160), 53], [V3(289, 62, 70), V3(215, 14, 310), 60], [V3(241, 34, 232), V3(180, 13, 450), 66], [V3(193, 18, 396), V3(146, 11, 590), 66], [V3(154, 10, 556), V3(104, 9, 755), 66], [V3(114, 6, 722), st(0, 10), 66], [st(-27, 4.2), st(0, 9.2), 66],
  [st(30, 5), st(90, 8), 72], [V3(33, 7, 963), V3(8, 8, 1034), 74], [V3(8, 8, 1034), V3(-22, 9, 1124), 72], [sv(-90, 6), sv(-10, 9), 68], [sv(-45, 4.6), sv(0, 8.6), 64], [sv(-23, 3.7), sv(0, 7.5), 60],
  [sv(24, 11), sv(90, 18), 72], [V3(-97, 50, 1334), V3(-90, 60, 1460), 72], [V3(-150, 130, 1440), V3(-330, 70, 1390), 66], [V3(-270, 205, 1420), V3(-430, 120, 1050), 58], [V3(-350, 222, 1320), V3(-370, 150, 740), 54], [V3(-272, 192, 925), V3(-262, 140, 640), 52],
  [V3(-330, 262, 800), V3(-290, 130, 60), 60], [V3(-230, 300, 60), V3(-120, 60, -640), 62], [V3(20, 330, -760), V3(860, 150, -1350), 50], [V3(330, 430, -1480), V3(1290, 170, -1320), 50], [V3(480, 600, -1960), V3(260, 60, -900), 40], [V3(400, 700, -2130), V3(20, 40, -330), 30],
];
const eyeP = new THREE.CatmullRomCurve3(KEYS.map((k) => k[0]), false, 'catmullrom', .5), lookP = new THREE.CatmullRomCurve3(KEYS.map((k) => k[1]), false, 'catmullrom', .5);
const STOPS = [0, .235, .49, .742], HOME = 27;
// [progress from, to, key from, to]
const LEGS = [[0, .235, 0, 9], [.235, .49, 9, 15], [.49, .742, 15, 21], [.742, 1, 21, 27]];
const keyAt = (s) => { let k = 0; for (const [a, b, i, j] of LEGS) { const x = clamp((s - a) / (b - a)); if (x > 0) k = lerp(i, j, x); } return k; };
const WIPES = [[.17, .204, 1], [.272, .3, 0], [.426, .46, 2], [.528, .556, 0], [.676, .71, 3], [.785, .815, 0]];
const at = () => { const s = prog - Math.floor(prog); return s < 0 ? 0 : s; };
let prog = 0, vel = 0, looks = 0, frame = 0, mx = 0, my = 0, sx = 0, sy = 0, W, H, t0 = performance.now(), last = t0, dirty = true;
let key = 0, dive = 0, deep = false, deepScroll = 0, tugged = 0, rise = () => {}; const overWater = () => Math.max(1290 / W, .8, 330 / (H * .4));   // metres per pixel
const pose = () => {
  key = keyAt(at()); const T = key / (KEYS.length - 1), w = wide(), air = clamp(Math.max(1 - key / 6, (key - 22) / 5)), nar = w < 1 ? 1 / w - 1 : 0; eyeP.getPoint(T, cam.position); const l = lookP.getPoint(T);
  if (nar) { cam.position.z -= 560 * nar * air; cam.position.y += 280 * nar * air; for (const [k, d, m] of [[9, DIR, 24], [15, VDIR, 21]]) cam.position.addScaledVector(d, -m * nar * clamp(1 - Math.abs(key - k) / 2)); }
  const sway = key < 6 ? -air : key > 19 ? lerp(.4, -1, clamp((key - 21) / 6)) * clamp(key - 19) : 0;
  cam.position.x += sx * sway * 90; cam.position.y += sy * (Math.abs(sway) * 60 + .8);
  const hug = ease(clamp(1 - Math.abs(key - 21) / 2.2));             // Sofia holds on to the Sky Tower, and the pair always sits on the right edge, whatever the screen
  if (hug > 0) {
    const t = Math.tan(26 * Math.PI / 180) * cam.aspect, land = clamp((cam.aspect - 1) / .6), D = Math.max(172, lerp(256, 222, land) / (lerp(1.72, 1.46, land) * t)), d = 300;   // close enough for the pair to fill the frame
    cam.position.lerp(V3(-272 + sx * 16, lerp(200, 192, land) + sy * 8, SGATE.z + D), hug);
    const a = Math.atan2(TOWER.x - cam.position.x, cam.position.z - TOWER.z) - Math.atan(lerp(.80, .69, land) * t); l.lerp(V3(cam.position.x + Math.sin(a) * d, cam.position.y - d * Math.tan(lerp(12, 15, land) * Math.PI / 180), cam.position.z - Math.cos(a) * d), hug);
  }
  const drop = still ? 0 : (1 - clamp((performance.now() - t0) / 2200)) ** 3; if (drop > 0 && !Q.has('manual')) { cam.position.y += 620 * drop; dirty = true; }
  common.fog.value = 1 - dive; common.star.value = clamp(Math.max(1.6 - key / 2.5, (key - 24.5) / 1.5));
  if (swing.x || swing.y) {                                          // a drag turns the camera round what it is looking at
    const arm = cam.position.clone().sub(l), low = cam.position.y; arm.applyAxisAngle(V3(0, 1, 0), -swing.x * .34); arm.applyAxisAngle(V3(arm.z, 0, -arm.x).normalize(), -swing.y * .16);
    cam.position.copy(l).add(arm); cam.position.y = Math.max(cam.position.y, low * .75, 3);
  }
  const i = Math.min(KEYS.length - 2, Math.floor(key)); cam.fov = lerp(KEYS[i][2], KEYS[i + 1][2], key - i) + 21 * nar * air; cam.up.set(0, 1, 0); cam.lookAt(l); cam.rotateZ(clamp(vel * 1.6, -.06, .06));
  common.dull.value = orbit ? orbit.w : 0;                           // dims the city, and stops the ground shining like a mirror when facing the low sun
  // Upright screens get lens compression: far back with a long lens, so the city stacks up behind the letters and the Sky Tower stands close and tall.
  // The letters fill the width and sit just above the text.
  let near = 2; common.haze.value = 0; const stack = out.uniforms.roof.value = ease(clamp((1 - cam.aspect) / .25)) * ease(clamp(Math.max(1 - key / 4, (key - 23.5) / 3.5)));
  if (stack > 0) {
    const D = 8000, tilt = .6, yaw = Math.atan2(-1800, 380), back = V3(Math.cos(yaw) * Math.cos(tilt), Math.sin(tilt), Math.sin(yaw) * Math.cos(tilt)), up = V3(-Math.cos(yaw) * Math.sin(tilt), Math.cos(tilt), -Math.sin(yaw) * Math.sin(tilt));
    const right = V3(-Math.sin(yaw), 0, Math.cos(yaw)), mid = LETTERS.getCenter(V3()), ends = [LETTERS.min, LETTERS.max, V3(LETTERS.min.x, 0, LETTERS.max.z), V3(LETTERS.max.x, 0, LETTERS.min.z), RING].flatMap((p) => { const x = V3().copy(p).sub(mid).dot(right); return p === RING ? [x - RR, x + RR] : [x]; }), a = Math.min(...ends), b = Math.max(...ends);
    const half = (b - a) / 2 / .93 / cam.aspect, c = mid.clone().addScaledVector(right, (a + b) / 2); c.addScaledVector(up, half * clamp((H - 215 - W * .14) / H * 2 - 1, 0, .5)); const goal = back.multiplyScalar(D).add(c).add(V3(sx * -90, sy * 60, 0)), d0 = cam.position.distanceTo(mid), d1 = goal.distanceTo(mid), t0 = Math.tan(cam.fov * Math.PI / 360);
    cam.position.lerp(goal, clamp((d0 * (d1 / d0) ** stack - d0) / (d1 - d0))); l.lerp(c, stack); cam.fov = 2 * Math.atan(t0 * (half / D / t0) ** stack) * 180 / Math.PI;   // distance and lens change in step, so the letters never shrink on the way in
    near = lerp(2, 3000, stack ** 4); common.haze.value = Math.max(0, cam.position.distanceTo(mid) - 1000) * stack; cam.up.set(0, 1, 0); cam.lookAt(l); cam.rotateZ(clamp(vel * 1.6, -.06, .06));
  }
  if (orbit) {                                                       // the fireworks: out to a distance, once round the Sky Tower, and back exactly where it was
    const { w, a } = orbit, c = V3(TOWER.x, 0, TOWER.z), arm = cam.position.clone().sub(c), tallness = Math.max(0, 1 - cam.aspect), az = Math.atan2(arm.z, arm.x) + a - swing.x * .5 * w, d = lerp(Math.hypot(arm.x, arm.z), 1000 + 250 * tallness, w);
    cam.position.set(c.x + Math.cos(az) * d, lerp(arm.y, 330, w), c.z + Math.sin(az) * d); cam.fov = lerp(cam.fov, 48 + 16 * tallness, w); cam.up.set(0, 1, 0); cam.lookAt(l.clone().sub(c).applyAxisAngle(V3(0, 1, 0), -a).add(c).lerp(V3(c.x, 245, c.z), w));
  }
  out.uniforms.roof.value *= 1 - dive;
  if (dive > 0) {                                                    // straight down on the water in front of the letters, panning as the text scrolls
    const e = ease(dive), D = 4600, fov = 2 * Math.atan(overWater() * H / 2 / D) * 180 / Math.PI, mpp = overWater();   // a long lens, so the T sits square in its ring
    cam.position.lerpVectors(cam.position, V3(70 + sx * 14, D, -372 - mpp * (H / 2 + deepScroll) + sy * 10), e); cam.quaternion.slerp(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), Math.PI).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -Math.PI / 2)), e); cam.fov = lerp(cam.fov, fov, e);
  } if (orbit) { near = lerp(near, 60, orbit.w); common.haze.value *= 1 - orbit.w; } cam.near = lerp(near, 900, dive ** 3); fxu.nf.value.x = cam.near; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
};
const most = () => (live < 1 ? 72 : 256);                            // a weaker GPU settles sooner, so the cars stay smooth
let res = 1, live = 1, slow = 0, late = false;                                     // live = what this GPU can fly at
const size = () => { const d = Math.min(devicePixelRatio, 2, Math.sqrt(4.6e6 / (innerWidth * innerHeight))) * res; W = innerWidth; H = innerHeight; R.setPixelRatio(d); R.setSize(W, H, false); const w = R.domElement.width, h = R.domElement.height; [rtA, rtF, rtC, ...sum].forEach((t) => t.setSize(w, h)); rtR.setSize(w >> 1, h >> 1); glow.forEach((t) => t.setSize(w >> 2, h >> 2)); cam.aspect = W / H; out.uniforms.res.value.set(w, h); water.material.uniforms.res.value.set(w, h); dirty = true; };
addEventListener('resize', size); size();
/* ---- checkpoints: each stop pulls you in. A nudge only leans the camera and it springs back; a real push breaks free and flies the whole leg ---- */
const NEED = 340, LEAN = .012, stopAt = (n) => Math.floor(n / 4) + STOPS[((n % 4) + 4) % 4];
// The project pages link back to their stop: /#dord, /#vantage, /#sofia
const START = Math.max(0, ['', '#dord', '#vantage', '#sofia'].indexOf(location.hash));
let station = START, flight = null, pull = 0, lean = 0, held = false, force = null, quiet = 0, calm = true, trail = 0, settle = 0;
const glide = (x, tour) => { const a = x ** (tour ? 1.45 : 1.9), b = (1 - x) ** (tour ? 1.6 : 2.5);   // the harbour tour doesn't rush its middle, where Devonport is
  return a / (a + b); };
const top = () => station % 4 === 0;                                  // the loop only runs forwards: Sofia leads on to DRNDT, but DRNDT is the top of the page
// The camera's part in the fireworks. Any push, click or Escape sends it home early
const ORBIT = 14; let orbit = null;
const tour = (dt) => {
  if (!orbit || paused) return; orbit.t += dt; const u = clamp(orbit.t / (orbit.home ? 1.8 : ORBIT));
  if (orbit.home) { const e = ease(u); orbit.w = orbit.home.w * (1 - e); orbit.a = lerp(orbit.home.a, orbit.home.a > Math.PI ? Math.PI * 2 : 0, e); }
  else { orbit.w = ease(clamp(orbit.t / 3)) * ease(clamp((ORBIT - orbit.t) / 3)); orbit.a = Math.PI * 2 * lerp(u, ease(u), .6); }
  dirty = true; if (u === 1) { orbit = null; root.classList.remove('party'); }
};
const celebrate = () => { party.fire(clock); orbit = { t: 0, w: 0, a: 0, home: null }; root.classList.add('party'); };
const homeward = () => { if (orbit && !orbit.home) { orbit.home = { w: orbit.w, a: orbit.a }; orbit.t = 0; } };
function fly(n) {
  if (flight || n === station || top() && n < station) return; homeward(); const legs = Math.abs(n - station); document.querySelector('.fan:popover-open')?.hidePopover();
  flight = { from: prog, to: stopAt(n), n, t: 0, d: legs === 1 ? [3, 2.7, 3, 6][((Math.min(n, station) % 4) + 4) % 4] : 2.4 + legs * 1.3 }; pull = 0; calm = false; settle = performance.now() + 700; dirty = true;
}
function shove(d) { if (flight) return; pull = clamp(pull + d, top() ? 0 : -NEED, NEED); if (Math.abs(pull) >= NEED) fly(station + Math.sign(pull)); }
const busy = () => !!document.querySelector('dialog[open]');
addEventListener('wheel', (e) => {
  if (busy() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault();
  const d = e.deltaY * [1, 40, innerHeight][e.deltaMode], now = performance.now(), size = Math.abs(d);
  // A trackpad keeps coasting after the fingers lift. That tail must not count as a new push: wait for a pause, or for the scroll to pick up again.
  if (!calm && !flight && now > settle && (now - quiet > 140 || size > 12 && size > trail * 1.6)) calm = true;
  quiet = now; trail = Math.max(size, trail * .9); if (calm) shove(clamp(d, -110, 110));
}, { passive: false });
// Click and drag: the view gives like it is on a rubber band, and springs back to the project on release
const swing = { x: 0, y: 0, vx: 0, vy: 0 }; let grab = null, dragged = false;
if (!still) {
  addEventListener('pointerdown', (e) => { dragged = false; if (e.isPrimary && e.button === 0 && !busy() && !e.target.closest?.('a,button')) grab = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; });
  addEventListener('pointermove', (e) => { if (grab?.id !== e.pointerId) return; const dx = e.clientX - grab.x0, dy = e.pointerType === 'mouse' ? e.clientY - grab.y0 : 0; if (!dragged && Math.hypot(dx, dy) < 6) return; dragged = true; document.documentElement.classList.add('drag'); const s = Math.min(innerWidth, 900) * .45; grab.x = Math.tanh(dx / s); grab.y = Math.tanh(dy / s); });   // up and down stays the swipe between projects on a phone
  const drop = () => { grab = null; document.documentElement.classList.remove('drag'); }; for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, drop);
}
function spring(dt) {
  if (grab && (flight || busy())) grab = null;
  if (grab) { const k = 1 - Math.exp(-dt * 12); swing.x = lerp(swing.x, grab.x, k); swing.y = lerp(swing.y, grab.y, k); swing.vx = swing.vy = 0; return; }
  if (!swing.x && !swing.y && !swing.vx && !swing.vy) return;
  for (let i = 0; i < 4; i++) for (const a of ['x', 'y']) { swing['v' + a] += (-95 * swing[a] - 8.5 * swing['v' + a]) * dt / 4; swing[a] += swing['v' + a] * dt / 4; }
  if (Math.hypot(swing.x, swing.y) < 8e-4 && Math.hypot(swing.vx, swing.vy) < .01) swing.x = swing.y = swing.vx = swing.vy = 0;
}
let ty = null; const loose = (e) => !busy() && e.touches.length === 1;
addEventListener('touchstart', (e) => { ty = loose(e) ? e.touches[0].clientY : null; held = ty !== null; }, { passive: true });
addEventListener('touchmove', (e) => { if (ty === null || !loose(e)) return; e.preventDefault(); const y = e.touches[0].clientY; shove((ty - y) * 3); ty = flight ? null : y; }, { passive: false });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, () => { held = false; ty = null; });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') homeward(); if (busy() || e.metaKey || e.ctrlKey || e.altKey || e.key === ' ' && e.target.closest?.('a,button')) return; const base = Math.floor(station / 4) * 4;
  const n = { ArrowDown: station + 1, PageDown: station + 1, ' ': station + (e.shiftKey ? -1 : 1), ArrowUp: station - 1, PageUp: station - 1, Home: base, End: base + 3 }[e.key]; if (n === undefined) return; e.preventDefault(); if (!e.repeat) fly(n);
});
function travel(dt) {
  if (force !== null) return force;
  if (flight) { flight.t = still ? 1 : Math.min(1, flight.t + dt / flight.d); const p = lerp(flight.from, flight.to, glide(flight.t, flight.n % 4 === 0 && flight.d === 6)); if (flight.t < 1) return p; station = flight.n; flight = null; lean = 0; return stopAt(station); }
  if (!held && performance.now() - quiet > 90) pull *= Math.exp(-dt * 5); if (Math.abs(pull) < 1) pull = 0;
  lean = still ? 0 : lerp(lean, LEAN * Math.sin(pull / NEED * 1.45), 1 - Math.exp(-dt * 9)); if (Math.abs(lean) < 2e-5 && !pull) lean = 0;
  return stopAt(station) + lean;
}

// Halton keeps the jitter even, so a held shot resolves fast
const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const far = () => key < 4 || key > 22.5, sees = () => key < 4 || key > 17.5 ? 0 : key > 7.5 && key < 9.6 || key > 13 && key < 15.6 ? 2 : 1;     // how much city the shadow maps must cover
const aim = (L, dir) => { const m = sees(), r = [far() ? 1700 : 1000, 520, 170][m]; L.d.copy(dir); const c = far() ? V3(0, 0, 150) : key > 17.5 ? V3(-250, 20, 760) : cam.getWorldDirection(V3()).multiplyScalar([0, 330, 60][m]).add(cam.position).setY(20); L.cam.left = L.cam.bottom = -r; L.cam.right = L.cam.top = r; L.cam.near = 1; L.cam.far = 5000; L.cam.position.copy(c).addScaledVector(dir, 2200); L.cam.up.set(0, Math.abs(dir.y) > .95 ? 0 : 1, 1); L.cam.lookAt(c); L.cam.updateProjectionMatrix(); L.cam.updateMatrixWorld(); L.m.multiplyMatrices(L.cam.projectionMatrix, L.cam.matrixWorldInverse); };
const KEY = V3(-.80, .36, .30).normalize(), KEY2 = V3(.62, .52, -.62).normalize(), KEY3 = V3(.62, .42, .55).normalize();

/* ---- things that never hold still: open-wheelers on Queen Street and the beacon ---- */
const live3d = new THREE.Scene(), CAR = [];
const block = (x0, x1, y0, y1, z0, z1, f = {}) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const front = p.getZ(i) > (z0 + z1) / 2; if (front) { p.setX(i, p.getX(i) * (f.nx ?? 1)); if (p.getY(i) > (y0 + y1) / 2) p.setY(i, y0 + (y1 - y0) * (f.ny ?? 1)); } else if (p.getY(i) > (y0 + y1) / 2) p.setY(i, y0 + (y1 - y0) * (f.ry ?? 1)); if (p.getY(i) > (y0 + y1) / 2) p.setX(i, p.getX(i) * (f.tx ?? 1)); } const n = g.toNonIndexed(); n.computeVertexNormals(); return n; };
const part = (g0, id) => { const g = g0.index ? g0.toNonIndexed() : g0; g.deleteAttribute('uv'); g.setAttribute('id', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(id), 1)); CAR.push(g); };
// nose points to +z, metres, wheels on y = 0
part(block(-.75, .75, .05, .1, -1.9, 1.3, { nx: .5 }), 4); part(block(-.36, .36, .12, .62, -.4, 1.2, { nx: .62, ny: .8, tx: .8 }), 4); part(block(-.22, .22, .14, .52, 1.2, 2.75, { nx: .5, ny: .45, tx: .8 }), 4);
for (const s of [-1, 1]) { const pod = block(0, .5, .1, .58, -1.5, .25, { ry: .45, tx: .9 }); pod.scale(s, 1, 1); pod.translate(s * .26, 0, 0); part(pod, 4); part(block(-.02, .02, .06, .32, 2.45, 2.95).translate(s * .96, 0, 0), 4); part(block(-.02, .02, .3, .98, -2.6, -2.05).translate(s * .5, 0, 0), 4); part(block(-.45, .45, -.02, .02, -.03, .03).rotateZ(s * .12).translate(s * .5, .4, 1.75), 4); part(block(-.45, .45, -.02, .02, -.03, .03).rotateZ(s * .1).translate(s * .5, .4, -1.65), 4); }
part(block(-.14, .14, .5, 1.02, -1.9, -.25, { ry: .3, tx: .6 }), 4); part(block(-.95, .95, .09, .13, 2.55, 2.9), 4); part(block(-.9, .9, .19, .22, 2.45, 2.62), 4); part(block(-.5, .5, .88, .93, -2.55, -2.2), 4); part(block(-.5, .5, .74, .78, -2.6, -2.4), 4);
part(new THREE.TorusGeometry(.3, .035, 6, 14, Math.PI).rotateX(-Math.PI / 2).translate(0, .84, .1), 4); part(new THREE.SphereGeometry(.14, 10, 8).translate(0, .74, .02), 8);
for (const [x, z, w, q] of [[.8, 1.75, .3, .34], [-.8, 1.75, .3, .34], [.78, -1.65, .38, .35], [-.78, -1.65, .38, .35]]) { part(new THREE.CylinderGeometry(q, q, w, 20).rotateZ(Math.PI / 2).translate(x, q, z), 6); part(new THREE.CylinderGeometry(.2, .2, w + .02, 14).rotateZ(Math.PI / 2).translate(x, q, z), 8); }
part(block(-.07, .07, .32, .46, -2.63, -2.58), 7);
const carGeo = mergeGeometries(CAR), occl = `uniform sampler2D dep; uniform vec2 res; uniform vec2 nf; float lin(float d){ return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); } void hide(){ if (lin(gl_FragCoord.z) > lin(texture2D(dep, gl_FragCoord.xy / res).r) + .35 + lin(gl_FragCoord.z) * .004) discard; }`;
const fxu = { dep: { value: rtA.depthTexture }, res: water.material.uniforms.res, nf: { value: new THREE.Vector2(2, 18000) }, time: { value: 0 }, key: common.key, mk: common.mk, sk: common.sk, eye: common.eye };
const carMat = new THREE.ShaderMaterial({ uniforms: fxu, side: THREE.DoubleSide,
  vertexShader: `attribute float id; varying vec3 w, n; varying float vid; void main(){ vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.); w = p.xyz; n = mat3(modelMatrix * instanceMatrix) * normal; vid = id; gl_Position = projectionMatrix * viewMatrix * p; }`,
  fragmentShader: `precision highp float; varying vec3 w, n; varying float vid; uniform vec3 key, eye; uniform mat4 mk; uniform sampler2D sk; ${occl}
  void main(){ hide(); vec3 N = normalize(n), V = normalize(eye - w); if (dot(N, V) < 0.) N = -N; vec4 q = mk * vec4(w + N * .4, 1.); vec3 c = q.xyz / q.w * .5 + .5; float s = step(c.z - .001, texture2D(sk, c.xy).r);
    float alb = vid > 7.5 ? .5 : vid > 5.5 ? .05 : .9, f = pow(1. - max(dot(N, V), 0.), 3.); vec3 H = normalize(key + V);
    float l = alb * (s * max(dot(N, key), 0.) * 1.9 + .16 + .34 * max(N.y, 0.)) + f * .35 + s * pow(max(dot(N, H), 0.), 60.) * 1.4; if (vid > 6.5 && vid < 7.5) l = 5.;
    gl_FragColor = vec4(l, 0., 0., 1.); }` });
const PACK = [0, 13, 58, 190, 204, 330, 470, 481, 640, 780, 796, 960].map((o, i) => ({ o, x: [2.6, -1.8, .6, -2.8, 1.4, 2.4, -1.6, 2.2, .2, -2.4, 1.8, -.6][i], w: i * 1.7 }));
const cars = new THREE.InstancedMesh(carGeo, carMat, PACK.length); cars.frustumCulled = false; live3d.add(cars);
const flatQ = (w, l, y) => new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2).translate(0, y, 0);
const shade = new THREE.InstancedMesh(flatQ(2.5, 6.4, .04), new THREE.ShaderMaterial({ uniforms: fxu, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: `precision highp float; varying vec2 u; ${occl} void main(){ hide(); gl_FragColor = vec4(0., 0., 0., .85 * smoothstep(1., .6, abs(u.x)) * smoothstep(1., .8, abs(u.y))); }` }), PACK.length); shade.frustumCulled = false; shade.renderOrder = -1; live3d.add(shade);
const glowMat = (frag, vert = '') => new THREE.ShaderMaterial({ uniforms: { ...fxu, amp: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: `varying vec2 u; varying vec3 w; void main(){ u = uv; vec4 p = ${vert || 'modelMatrix'} * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`, fragmentShader: `precision highp float; varying vec2 u; varying vec3 w; uniform float time, amp; uniform vec3 eye; ${occl} ${frag}` });
// what a slow shutter leaves behind each car: its tail light and the turbulence off the wheels
const wake = new THREE.InstancedMesh(mergeGeometries([flatQ(.16, 26, .4).translate(0, 0, -15.6), flatQ(.1, 17, .3).translate(.78, 0, -10.5), flatQ(.1, 17, .3).translate(-.78, 0, -10.5), new THREE.PlaneGeometry(26, .14).rotateY(-Math.PI / 2).translate(0, .4, -15.6)]), glowMat('void main(){ hide(); float a = abs(u.y - .5) * 2.; gl_FragColor = vec4(1.5 * pow(clamp(u.x > 2. ? 0. : 1. - u.y, 0., 1.), 0.) * .0 + 1.1 * tail(), 0., 0., 0.); }'.replace('void main', 'varying float tz; float tail(){ return pow(clamp(1. + (tz + 2.6) / 26., 0., 1.), 2.2); } void main'), 'instanceMatrix'), PACK.length);
wake.material.vertexShader = wake.material.vertexShader.replace('void main(){', 'varying float tz; void main(){ tz = position.z;'); wake.frustumCulled = false; live3d.add(wake);
// the beacon: light standing on the hoop, with a slow pulse climbing it
const beam = new THREE.Mesh(new THREE.CylinderGeometry(RR, RR, 520, 128, 1, true).translate(RING.x, RING.y + 262, RING.z), glowMat('void main(){ hide(); float h = u.y, e = 1. - abs(dot(normalize(vec3(w.x - (HX), 0., w.z - (HZ))), normalize(vec3(eye.x - w.x, 0., eye.z - w.z)))); float p = fract(time * .22), ringp = exp(-pow((h - p) * 26., 2.)) * (1. - p); gl_FragColor = vec4(amp * (pow(1. - h, 4.) * (.07 + .22 * e * e) + ringp * (.10 + .5 * e * e)), 0., 0., 0.); }'.replace('HX', RING.x.toFixed(2)).replace('HZ', RING.z.toFixed(2)))); live3d.add(beam);
// the harbour seen from straight above: long swells crossing each other, always moving
const sea = new THREE.Mesh(new THREE.PlaneGeometry(9000, 14000).rotateX(-Math.PI / 2).translate(0, 2.6, -4000), new THREE.ShaderMaterial({ uniforms: { ...fxu, hoop: common.hoop, amp: { value: 0 }, land: { value: 0 }, unit: { value: 1 } }, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  vertexShader: 'varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
  fragmentShader: `precision highp float; varying vec3 w; uniform float time, amp, unit, land; uniform vec3 eye; uniform vec4 hoop; uniform mat4 mk; uniform sampler2D sk; ${occl}
  float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float sn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
  float swell(vec2 p){ float s = 0., a = 1., f = 1.; vec2 warp = vec2(sn(p * .31 + time * .03), sn(p * .31 + 40. - time * .025)) * 5.; for (int i = 0; i < 5; i++) { float r = .5 + float(i) * 1.17 * (mod(float(i), 2.) * 2. - 1.) * .45; vec2 d = vec2(sin(r), cos(r)); float x = dot(p, d) * f + time * .62 * sqrt(f) + dot(warp, d.yx) * (.7 + .3 * f) + sn(p * f * .5 + float(i) * 7.) * 2.2; s += a * exp(sin(x) - 1.); a *= .46; f *= 1.66; } return s; }
  void main(){ if (lin(gl_FragCoord.z) > lin(texture2D(dep, gl_FragCoord.xy / res).r) + (w.x < hoop.x && distance(w.xz, hoop.xz) > hoop.w + 5. ? 40. : distance(w.xz, hoop.xz) < hoop.w - 5. ? 14. : .8) + (1. - amp) * 12.) discard;   // open water all round the T, no wharf
    float high = eye.y + (w.y - eye.y) * lin(texture2D(dep, gl_FragCoord.xy / res).r) / lin(gl_FragCoord.z), on = amp * mix(1., land, smoothstep(.6, 1.4, high));   // the streets only go under once the city is leaving the picture
    vec2 p = w.xz / (25. * unit); float e = .05, a = swell(p), gx = (swell(p + vec2(e, 0.)) - a) / e, gz = (swell(p + vec2(0., e)) - a) / e;
    vec4 q = mk * vec4(w, 1.); vec3 c = q.xyz / q.w * .5 + .5; float lit = (c.x < 0. || c.y < 0. || c.x > 1. || c.y > 1.) ? 1. : step(c.z - .0009, texture2D(sk, c.xy).r);
    float s = dot(vec2(gx, gz), vec2(-.86, .5)), wide = .45 + .75 * sn(w.xz / 340. + time * .02);
    float shore = mix(.55, 1., smoothstep(-900., -650., w.z)), up = smoothstep(-.35, 1.25, s); float l = (.010 + .085 * up * up + .19 * pow(up, 6.)) * wide * shore * mix(.15, 1., lit);
    l += (.17 + .20 * clamp(s, 0., 1.)) / (1. + pow((length(w.xz - hoop.xz) - hoop.w) / 30., 2.));
    gl_FragColor = vec4(l * on, 0., 0., on); }` })); sea.renderOrder = -2; live3d.add(sea);
// Sofia at work: the gear moves on by one tooth, sheds a drop of oil, and the ring it sends out reads the city window by window
sofiaGeo.computeBoundingBox(); const SFACE = sofiaGeo.boundingBox.max.z - SGATE.z;   // where the front of the letters is
const GEAR = (() => { const box = new THREE.Box2().setFromPoints(svg.parse(`<svg>${shapes.sofia.map((d) => `<path d="${d}"/>`).join('')}</svg>`).paths.flatMap((p) => p.subPaths.flatMap((s) => s.getPoints(4)))), k = SW / (box.max.x - box.min.x), c = V3((302 - (box.min.x + box.max.x) / 2) * k, (box.max.y - 162) * k, 0);   // 302, 162: the axle in the drawing
  const g = solid([shapes.gear.join('')], SW, 26 * SK, .6 * SK, false, shapes.sofia); g.rotateY(Math.PI); g.computeBoundingBox(); g.translate(-c.x, -c.y, SFACE - g.boundingBox.max.z); g.computeBoundingBox(); return { g, c, low: g.boundingBox.min.y }; })();
const oilMat = new THREE.ShaderMaterial({ uniforms: { ...fxu, oil: { value: 0 }, axle: { value: V3() } }, side: THREE.DoubleSide, vertexShader: 'varying vec3 w, n; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; n = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: `precision highp float; varying vec3 w, n; uniform float oil; uniform vec3 key, eye, axle; ${occl} void main(){ hide();
    if (oil < .5) { vec2 d = w.xy - axle.xy; float a = floor((degrees(atan(d.y, d.x)) - axle.z + 30.) / 45. + .5) * 45. - 30. + axle.z; if (abs(mod(a - 60., 180.) - 90.) < 22.5 && lin(texture2D(dep, gl_FragCoord.xy / res).r) < lin(gl_FragCoord.z) + 5.) discard; }   /* as drawn, one tooth runs behind the S and one behind the F */ vec3 N = normalize(n), V = normalize(eye - w); if (dot(N, V) < 0.) N = -N; float l = max(dot(N, key), 0.) * .9 + .16 + .25 * max(N.y, 0.) + oil * pow(max(dot(N, normalize(key + V)), 0.), 24.) * 3.; float face = oil > .5 ? 0. : smoothstep(.2, .3, N.z); gl_FragColor = vec4(l, face, 1. - face, 1.); }` });
const gear = new THREE.Mesh(GEAR.g, oilMat), dropMat = oilMat.clone(); dropMat.uniforms = { ...oilMat.uniforms, oil: { value: 1 } };
gear.position.copy(SGATE).add(GEAR.c); gear.position.z += 1.5; oilMat.uniforms.axle.value.set(gear.position.x, gear.position.y, 0); live3d.add(gear);
const oil = new THREE.Mesh(new THREE.LatheGeometry(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI; return new THREE.Vector2(Math.sin(a) * Math.pow(Math.sin(a / 2), 1.5) * 1.3, Math.cos(a) * 1.35); }), 28), dropMat); live3d.add(oil);
const DRIP = V3(gear.position.x, SGATE.y + GEAR.c.y + GEAR.low, SGATE.z + SFACE - 13 * SK), plumb = new THREE.Raycaster(DRIP.clone(), V3(0, -1, 0));
let land = 0, since = 0;
const wave = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { ...fxu, inv: { value: new THREE.Matrix4() }, hit: { value: V3() }, rad: { value: 0 }, amp: { value: 0 } }, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  vertexShader: 'varying vec2 u; void main(){ u = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `precision highp float; varying vec2 u; uniform sampler2D dep; uniform mat4 inv; uniform vec3 hit; uniform float rad, amp; float h(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  void main(){ float z = texture2D(dep, u * .5 + .5).r; if (z > .99999) discard; vec4 p = inv * vec4(u, z * 2. - 1., 1.); vec3 w = p.xyz / p.w; if (w.y < 1. || (w.y > ${(SGATE.y - 5).toFixed(1)} && abs(w.z - ${(SGATE.z - 13 * SK).toFixed(1)}) < 12. && w.x < ${(SGATE.x + SW / 2 + 2).toFixed(1)})) discard;
    float r = length(w.xz - hit.xz) + abs(w.y - hit.y) * .25, back = rad - r; if (back < -8.) discard; vec3 N = normalize(cross(dFdx(w), dFdy(w)));
    float crest = exp(-pow(back / (4. + rad * .012), 2.)), ring2 = exp(-pow((back - 46.) / 7., 2.)) * .35;
    vec2 col = abs(N.y) > .6 ? floor(w.xz / 9.) : vec2(floor(dot(w.xz, vec2(-N.z, N.x)) / 5.2 + .37), floor(w.y / 4.2 + .37)); float far = clamp(length(fwidth(w)) / 4., 0., 1.), k = h(vec3(col, floor(N.x * 4. + .5) + 3.)), lit = back > 0. ? mix(step(abs(N.y) > .6 ? .965 : .80, k), abs(N.y) > .6 ? .03 : .18, far) * exp(-back / (45. + 130. * fract(k * 17.))) : 0.;
    float calm = mix(.25, 1., max(smoothstep(.12, .34, u.y * .5 + .5), smoothstep(-.05, .15, u.x))), a = amp * calm * (crest + ring2), b = amp * calm * lit; gl_FragColor = vec4(a * .8 + b * .8, -(a * .55 + b * .62), 0., 0.); }` })); wave.frustumCulled = false; wave.renderOrder = -3; live3d.add(wave);
const party = fireworks({ foot: TOWER, shared: fxu, occl, cam, height: () => rtF.height });
const TOOTH = Math.PI / 4, BEAT = 6.4;
function sofiaFx() {
  const on = key > 19.2 && key < 22.4; gear.visible = key > 16 && key < 22.4; if (!on) since = clock - .2;
  const t0 = clock - since, n = Math.floor(t0 / BEAT), t = still ? 5.9 : t0 % BEAT, a = clamp(t / .75), step = a < 1 ? 1 - Math.pow(1 - a, 3) * Math.cos(a * 5.2) : 1;   // one tooth, with the recoil of a real escapement
  gear.rotation.z = still ? 0 : -(n % 8 + step) * TOOTH; oilMat.uniforms.axle.value.z = gear.rotation.z / TOOTH * 45;
  if (on && !land) { land = plumb.intersectObjects(scene.children, true).find((h) => h.object !== sofia && h.object.visible)?.point.y ?? 2; }
  const FALL = 1.15, s = clamp((t - .55) / .75), f = t - 1.45, y = DRIP.y - (DRIP.y - land) * clamp(f / FALL) ** 2, r = 4.6 * ease(s);
  oil.visible = on && !still && s > 0 && f < FALL; oil.scale.set(r * (f > 0 ? .86 : 1), r * (f > 0 ? 1.25 : 1), r * (f > 0 ? .86 : 1)); oil.position.set(DRIP.x, f > 0 ? y - 4 : DRIP.y + 2 - 6 * ease(s), DRIP.z);
  const g = (f - FALL) / 3.6, u = wave.material.uniforms; wave.visible = on && !still && g > 0 && g < 1; if (wave.visible) { u.hit.value.set(DRIP.x, land, DRIP.z); u.rad.value = 1150 * (1 - Math.pow(1 - g, 1.7)); u.amp.value = Math.pow(1 - g, 1.3); u.inv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); }
}
const LEN = QUEEN.getLength(), LOOP = 990, m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), ONE = V3(1, 1, 1);
let clock = 0, paused = false, idle = 0;   // idle: time spent paused, for the things that run on the page's clock
{ const b = $('#hold'); b.hidden = still; b.addEventListener('click', () => { paused = !paused; b.textContent = paused ? 'Play' : 'Pause'; b.setAttribute('aria-label', paused ? 'Play the motion' : 'Pause the motion'); document.documentElement.classList.toggle('paused', paused); }); }
function fx(dt) {
  if (!still && !paused) clock += dt; fxu.time.value = still ? .8 : clock;
  PACK.forEach((c, i) => {
    const d = (((clock * 62 - c.o + 430) % LOOP) + LOOP) % LOOP, on = d < 730 && key < 17.4, u = clamp(d / LEN, 0, .999), p = QUEEN.getPointAt(u), g = QUEEN.getTangentAt(u), x = c.x + Math.sin(clock * .9 + c.w) * .8;
    p.x += g.z * x; p.z -= g.x * x; p.y += .12; qt.setFromAxisAngle(cam.up, Math.atan2(g.x, g.z) + Math.cos(clock * .9 + c.w) * .012); m4.compose(p, qt, on ? ONE : V3(0, 0, 0)); cars.setMatrixAt(i, m4); shade.setMatrixAt(i, m4); wake.setMatrixAt(i, still ? m4.clone().scale(V3(0, 0, 0)) : m4);
  });
  for (const m of [cars, shade, wake]) { m.instanceMatrix.needsUpdate = true; m.visible = key > 3 && key < 11.6; } beam.visible = (key < 5 || key > 22) && dive < .98; beam.material.uniforms.amp.value = 1 - dive;
  sofiaFx(); party.step(clock, key < 5 || key > 22 || !!orbit); sea.visible = dive > .01; sea.material.uniforms.unit.value = overWater(); sea.material.uniforms.amp.value = ease(clamp(dive * 1.4)); sea.material.uniforms.land.value = ease(clamp((dive - .74) / .2));
  R.setRenderTarget(rtF); R.setClearColor(0, 0); R.clear(); R.render(live3d, cam); if (party.group.visible) { R.setRenderTarget(rtC); R.clear(); R.render(party.group, cam); } R.setClearColor(0, 1); out.uniforms.fire.value = party.group.visible ? 1 : 0;   // fireworks are in colour, so they get a picture of their own
}

// The running total of looks. While moving there is only one look, so it is shown straight from the sensor and nothing is added up
const gather = (first) => { add.uniforms.a.value = rtA.texture; add.uniforms.b.value = sum[0].texture; add.uniforms.first.value = first ? 1 : 0; draw(add, sum[1]); sum.reverse(); }, seen = () => (looks === 1 ? rtA : sum[0]).texture;
function look() { if (looks === 1) gather(true); north.visible = (key > 17 && key < 26.6 || !!orbit) && !dive; parked.visible = key > 9.4 && key < 17.5; sofia.visible = key > 16 && key < 22.4; sign.visible = key > 9.9 && key < 22.4;                                                  // one look of the sensor
  const i = looks + 1, jx = hal(i, 2) - .5, jy = hal(i, 3) - .5, w = rtA.width, h = rtA.height;
  common.seed.value = (frame++ % 997) + 1; common.eye.value.copy(cam.position);
  const k = KEY.clone().lerp(KEY2, clamp((key - 4) * .7)).lerp(KEY3, clamp((key - 16.5) * .8)).lerp(KEY, clamp((key - 21.5) / 3)).normalize(), sp = dive ? .006 : still || looks ? .045 : 0; k.x += (hal(i, 5) - .5) * sp; k.y += (hal(i, 7) - .5) * sp; aim(lights[0], k.normalize());
  const z = Math.sqrt(1 - hal(i, 2) * .98), ph = hal(i, 3) * 6.2832, s = Math.sqrt(1 - z * z); aim(lights[1], V3(Math.cos(ph) * s, z, Math.sin(ph) * s));
  common.integ.value = looks ? 1 : 0; water.visible = false; scene.overrideMaterial = flat;
  for (const L of looks ? lights : [lights[0]]) { R.setRenderTarget(L.rt); R.clear(); R.render(scene, L.cam); }
  scene.overrideMaterial = null;
  if (cam.position.z < 250 || key > 17.5 || orbit) {                                        // the harbour is a mirror: draw the view from under it
    mir.copy(cam); const m = new THREE.Matrix4().makeScale(1, -1, 1); mir.matrixAutoUpdate = false; mir.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(m); mir.projectionMatrix.copy(cam.projectionMatrix);
    common.clip.value = 1; R.setRenderTarget(rtR); R.setClearColor(0, 1); R.clear(); mir.matrixWorldAutoUpdate = false; common.eye.value.y *= -1; R.render(scene, mir); common.eye.value.y *= -1; common.clip.value = 0;
  }
  water.visible = true; cam.setViewOffset(w, h, jx, jy, w, h);
  R.setRenderTarget(rtA); R.setClearColor(0, 1); R.clear(); R.render(scene, cam); cam.clearViewOffset();
  if (looks) gather(false); looks++;
}
function show(now, fresh) {
  const boot = still ? 1 : clamp((now - t0 - 150) / 1500), p = V3().copy(cam.position).add(cam.getWorldDirection(V3()).multiplyScalar(100)).project(cam);
  // the front plane of the Sofia mark as the camera sees it, so its gradient sticks to the metal
  const m = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, fz = SGATE.z + SFACE, col = (x, y, z, w) => [0, 1, 3].map((i) => m[i] * x + m[i + 4] * y + m[i + 8] * z + m[i + 12] * w), [X, Y, O] = [col(1, 0, 0, 0), col(0, 1, 0, 0), col(SGATE.x, SGATE.y, fz, 1)];
  out.uniforms.face.value.set(X[0], Y[0], O[0], X[1], Y[1], O[1], X[2], Y[2], O[2]).invert();
  const o = out.uniforms; if (!still && !paused) o.seed.value = o.seed.value % 997 + 1; o.gain.value = lerp(2.1, 1.35, clamp(Math.min(key / 6, (HOME - key) / 3))); o.a.value = seen(); o.n.value = looks; o.speed.value = clamp(Math.abs(vel) * 1.3, 0, .16) * (1 - .9 * clamp(Math.min((key - 22.4) * 1.5, (25.9 - key) * 1.5)));   // Devonport and Rangitoto stay sharp
  o.vp.value.set(p.x * .5 + .5, p.y * .5 + .5); o.boot.value = boot;
  o.pa.value = o.pb.value = 0; o.flip.value = 1; let was = 0; for (const [a, b, c] of WIPES) if (at() > a) { o.pa.value = was; o.pb.value = was = c; o.flip.value = still ? 1 : clamp((at() - a) / (b - a)); }
  const halo = o.halo.value = clamp(Math.max(dive * 2, 1.6 - key / 3, (key - 23.4) / 2));   // streaks in the streets, a round halo over the harbour
  if (fresh) {
    const { width: w, height: h } = glow[0], smear = (from, to, x, y, q) => { const b = blur.uniforms; b.a.value = from.texture; b.d.value.set(x / w, y / h); b.q.value = q; draw(blur, to); };
    lit.uniforms.a.value = seen(); lit.uniforms.n.value = looks; lit.uniforms.px.value.set(1 / sum[0].width, 1 / sum[0].height); draw(lit, glow[4]);
    if (halo < 1) { smear(glow[4], glow[0], 1.6, 0, 0); smear(glow[0], glow[1], 0, 1.6, 0); }
    if (halo > 0 && !(looks > 1 && looks < 14)) {   // the first few sky samples are too uneven for a halo: keep the one of the moving shot. A tight blur first so the thin hoop leaves no stripes, then the wide one
      smear(glow[4], glow[2], .28, 0, 1); smear(glow[2], glow[3], 0, .28, 1); smear(glow[3], glow[2], 1.9, 0, 1); smear(glow[2], glow[3], 0, 1.9, 1); }
  }
  o.g.value = glow[0].texture; o.g2.value = glow[1].texture; o.g3.value = glow[3].texture;
  draw(out, null); return boot;
}

/* ---- point at a building and it is boxed with its real name and height ---- */
const names = city.n.map(([n, h, x0, z0, x1, z1]) => ({ n, h, b: new THREE.Box3(V3(x0, 2, z0), V3(x1, h + 2, z1)) })), ray = new THREE.Raycaster(), box = $('#box'); let hit = null;
const LETTERS = new THREE.Box3().setFromBufferAttribute(logo.attributes.position); names.push({ n: 'DRNDT Studio', b: LETTERS });
/* ---- pings: where each project is ---- */
const CH = 9.6;   // one character of 16px IBM Plex Mono
const PING = [['b', GATE, '#6f9dff', 'DORD'], ['v', VGATE, '#e7e2cd', 'Vantage'], ['s', V3(-392, 40, 740), '#ff6a2b', 'Sofia']].map(([id, at, col, name], i) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'a'), top = [90, 230, innerWidth < 700 ? 60 : 170][i]; el.setAttribute('href', `#${id}`); el.setAttribute('aria-label', `Fly to ${name}`); el.style.color = col;
  el.innerHTML = `<rect x="-8" y="-28" width="${name.length * CH + 26}" height="44" fill="transparent"/><path class="beam"/><g class="rings"><ellipse/><ellipse/><ellipse/></g><path class="dot" d="M0 -5L5 0L0 5L-5 0Z"/><text class="nm" x="12" y="5">${name}</text>`;
  $('#pings').prepend(el); el.addEventListener('click', (e) => { e.preventDefault(); if (nearTower(e.clientX, e.clientY, 11) /* on a phone the names lie across the tower */) celebrate(); else to(i + 1); }); return { el, at, top, w: name.length * CH, long: name.length * CH, k: [9, 15, 21][i], beam: el.querySelector('.beam'), rings: [...el.querySelectorAll('ellipse')], dot: [...el.querySelectorAll('.dot,.nm,rect')] };
});
// The Sky Tower has a secret. It is thin from the harbour, so anything close to it on screen counts
const nearTower = (x, y, reach = 20) => { if (still || paused || flight || orbit || dive > 0 || busy() || !(key < .5 || key > HOME - .5)) return false;
  const [a, b] = [TOWER.y, 328].map((h) => { const p = V3(TOWER.x, h, TOWER.z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }), t = clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2));
  return Math.hypot(x - lerp(a[0], b[0], t), y - lerp(a[1], b[1], t)) < Math.max(reach, Math.abs(b[1] - a[1]) * .05); };
// Clicking the letters opens their About. A click that only closes the contact menu doesn't count
{ let menu = false; addEventListener('pointerdown', () => { menu = !!$('.fan:popover-open'); }, true);
  addEventListener('click', (e) => { if (menu || dragged || busy() || e.target.closest('a,button,dialog')) return; if (orbit) return homeward(); if (nearTower(e.clientX, e.clientY)) return celebrate(); if (flight || key > .5) return; ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, cam); if (ray.ray.intersectsBox(LETTERS)) $('[data-about=drndt]').click(); }); }
const to = (i) => fly(Math.floor(station / 4) * 4 + i);
let small = null;
function pings(now) {
  if (small !== W < 700) { small = W < 700; for (const p of PING) { const r = p.el.querySelector('rect'); p.w = small ? 0 : p.long; r.setAttribute('x', small ? -20 : -8); r.setAttribute('width', small ? 40 : p.long + 26); } }   // phones only get the pings: the names would cover the tower
  for (const p of PING) {
    const near = p.at.distanceTo(cam.position), show = near > (p.k === 21 ? 900 : 90) && (key > 25.5 || key < p.k - .4) && !(key > 4 && key < 25 && p.k === 21) && !(p.k === 15 && key > 7 && key < 9.7), a = p.at.clone().project(cam), b = p.at.clone().setY(p.at.y + p.top * clamp(near / 700, .25, 1)).project(cam), vis = show && dive < .02 && a.z < 1 && Math.abs(a.x) < 1.1 && b.y < 1.1; p.el.style.display = vis ? '' : 'none'; p.tag = null; if (!vis) continue;
    const X = (a.x + 1) / 2 * W, Y = (1 - a.y) / 2 * H, T = Math.max(40, (1 - b.y) / 2 * H), e = p.at.clone().add(V3(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar((small ? 45 : 110) * clamp(near / 1500, .12, 1))).project(cam), rx = Math.abs(e.x - a.x) / 2 * W, tilt = clamp(Math.abs(cam.getWorldDirection(V3()).y) * 1.05, .16, 1);
    p.tag = [X - 14, T - 16, X + p.w + 22, T + 14]; p.beam.setAttribute('d', `M${X} ${Y}V${T + 5}`); p.dot.forEach((d) => { d.style.translate = `${X}px ${T}px`; });
    p.rings.forEach((r, i) => { const t = still ? (i + 1) / 3 : ((now - idle) / 2600 + i / 3 + p.k * .13) % 1, s = 1 - (1 - t) ** 2.4; r.setAttribute('cx', X); r.setAttribute('cy', Y); r.setAttribute('rx', rx * s); r.setAttribute('ry', rx * s * tilt); r.style.opacity = (1 - t) * .9; });
  }
}
const pick = (e) => { over = !!e.target.closest?.('a,button,dialog'); if (over) return; mx = e.clientX / W * 2 - 1; my = 1 - e.clientY / H * 2; };
addEventListener('pointermove', pick); addEventListener('pointerdown', pick);
let pointed = false, over = false; addEventListener('pointermove', () => { pointed = true; }, { once: true }); addEventListener('pointerdown', () => { pointed = true; }, { once: true });
function track() {
  const spire = pointed && !over && !grab && nearTower((mx + 1) / 2 * W, (1 - my) / 2 * H); root.classList.toggle('spire', spire);
  hit = null; if (party.group.visible || !pointed || over || dragged && grab || dive > 0 || key > 2.2 && key < 26.5 || Math.abs(vel) > .02) { box.classList.remove('on'); root.classList.remove('point'); $('#pings').classList.toggle('dim', party.group.visible); return; }
  ray.setFromCamera({ x: mx, y: my }, cam); let best = 1e9; const at = V3();
  for (const o of names) if (ray.ray.intersectBox(o.b, at)) { const d = at.distanceTo(ray.ray.origin); if (d < best) { best = d; hit = o; } }
  box.classList.toggle('on', !!hit); root.classList.toggle('point', hit?.b === LETTERS); $('#pings').classList.toggle('dim', !!hit); if (!hit) return;
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < 8; i++) { const p = V3(i & 1 ? hit.b.max.x : hit.b.min.x, i & 2 ? hit.b.max.y : hit.b.min.y, i & 4 ? hit.b.max.z : hit.b.min.z).project(cam), x = (p.x + 1) / 2 * W, y = (1 - p.y) / 2 * H; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); }
  a -= 7; b -= 7; c += 7; d += 7; const k = Math.min(16, (c - a) / 3, (d - b) / 3);
  $('#bk').setAttribute('d', `M${a} ${b + k}V${b}H${a + k}M${c - k} ${b}H${c}V${b + k}M${c} ${d - k}V${d}H${c - k}M${a + k} ${d}H${a}V${d - k}`);
  if (box.dataset.n !== hit.n) { box.dataset.n = hit.n; const label = hit.h ? `${hit.n} ${hit.h} m` : hit.n; $('#bl').textContent = label; box.dataset.w = label.length * CH; }
  const w = +box.dataset.w, mid = (b + d) / 2 - 9, spots = [[a, b - 27], [a, d + 11], [c + 13, mid], [a - w - 13, mid], [c + 13, d - 18], [a - w - 13, d - 18], [a, d + 40]].map(([x, y]) => [clamp(x, 12, W - w - 12), clamp(y, 12, H - 30)]);
  const free = ([x, y]) => PING.every(({ tag: g }) => !g || x > g[2] || x + w < g[0] || y - 5 > g[3] || y + 23 < g[1]), [x, y] = spots.find(free) || spots[1];
  $('#bl').setAttribute('transform', `translate(${x} ${y + 14})`);
  $('#bb').setAttribute('d', `M${x - 9} ${y - 7}h${w + 14}v31h${-w - 14}z`);
}

/* ---- the floating contact button steps back once an About shows its own list of links ---- */
document.querySelectorAll('dialog .ways').forEach((list) => new IntersectionObserver(([e]) => root.classList.toggle('listed', e.isIntersecting && e.intersectionRatio > .98), { root: list.closest('.read,.swim'), rootMargin: list.closest('.deep') ? '0px 0px -84px' : '0px', threshold: [0, .98, 1] }).observe(list));

/* ---- about: the full story of each project, on its own sheet ---- */
document.querySelectorAll('[data-about]').forEach((b) => b.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); const d = $(`#about-${b.dataset.about}`); d.showModal(); const text = d.querySelector('.read,.swim'); text.focus({ preventScroll: true }); text.scrollTop = 0;   /* Safari focuses the first link instead, down at the end */ root.classList.add('reading'); if (d.matches('.deep')) { deep = dirty = true; deepScroll = tugged = 0; rise(); root.classList.add('diving'); } }));
// Leaving plays the way in backwards, then really closes. Under the DRNDT text the camera already climbs while the words go
const shut = (d) => {
  if (!d.open || d.classList.contains('out')) return; if (d.matches('.deep')) { deep = false; dirty = true; } if (still) return d.close();
  d.classList.add('out'); const el = d.matches('.deep') ? d.querySelector('.swim') : d; Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(() => d.classList.contains('out') && d.close());
};
document.querySelectorAll('dialog').forEach((d) => {
  d.addEventListener('close', () => { d.classList.remove('out'); root.classList.remove('reading', 'diving', 'listed'); if (d.matches('.deep')) { deep = false; tugged = 0; d.querySelector('.swim').style.transform = ''; dirty = true; } });
  d.addEventListener('cancel', (e) => { e.preventDefault(); shut(d); }); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.shut')) shut(d); });
});

{ const d = $('.swim'), dialog = $('.deep'), lay = () => d.style.setProperty('--logo', `${Math.round(330 / overWater())}px`); lay(); addEventListener('resize', lay); const place = () => { deepScroll = d.scrollTop - tugged * .4; dirty = true; rise(); };
  // The words come up from the bottom edge and are tied to the logo: wherever the camera shows its lower edge, they stay below it
  rise = () => {
    if (!dialog.open) return; let low = -1e9; if (dive < 1) { cam.updateMatrixWorld(); for (const x of [-420, 70, 670]) for (const y of [0, 80]) low = Math.max(low, (1 - V3(x, y, -662).project(cam).y) / 2 * H); }
    const home = 290 / overWater() - deepScroll, up = clamp((dive - .5) / .5), off = dive < 1 ? Math.max(0, low - home, H * (1 - up) ** 2.6) : 0;
    if (d.parentNode.scrollTop) d.parentNode.scrollTop = 0;   // for browsers without overflow: clip
    d.style.transform = `translateY(${(off + tugged * .4).toFixed(1)}px)`; d.style.opacity = ease(clamp((dive - .58) / .36)).toFixed(3);
  }; d.addEventListener('scroll', place, { passive: true });
  // past the top, the page pulls back like the checkpoints do: let go and it settles, keep going and you are back over the harbour
  let last = 0, trail = 0, own = true, y0 = null, raf = 0;
  const leave = () => { shut(dialog); calm = false; quiet = performance.now(); settle = quiet + 700; pull = 0; };
  const back = () => { raf = 0; if (y0 === null && performance.now() - last > 90) tugged = tugged < 2 ? 0 : tugged * .84; place(); if (tugged) raf = requestAnimationFrame(back); };
  const tug = (v) => { if (dialog.classList.contains('out')) return; tugged = clamp(v, 0, NEED); if (tugged >= NEED) return leave(); place(); raf ||= requestAnimationFrame(back); };
  d.addEventListener('wheel', (e) => {
    const v = -e.deltaY * [1, 40, innerHeight][e.deltaMode], now = performance.now(), size = Math.abs(v); if (now - last > 140 || size > 12 && size > trail * 1.6) own = d.scrollTop <= 0; last = now; trail = Math.max(size, trail * .9);
    if (v < 0) { if (tugged) { e.preventDefault(); tug(tugged + v); } return; } if (d.scrollTop <= 0 && own && (dive > .9 || still)) { e.preventDefault(); tug(tugged + Math.min(v, 110)); }
  }, { passive: false });
  d.addEventListener('touchstart', (e) => { y0 = e.touches.length === 1 && d.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
  d.addEventListener('touchmove', (e) => { if (y0 === null) return; const v = e.touches[0].clientY - y0; if (v <= 0 && !tugged) { y0 = null; return; } e.preventDefault(); tug(v * 2.2); if (!deep) y0 = null; }, { passive: false });
  for (const n of ['touchend', 'touchcancel']) d.addEventListener(n, () => { y0 = null; });
}

const root = document.documentElement, hint = $('#hint');
function step(now) {
  if (paused) idle += now - last; const dt = clamp((now - last) / 1000, 0, .05); last = now;
  const before = prog; prog = travel(dt); const was = dive; dive = still ? +deep : clamp(dive + (deep ? dt / 3 : -dt / 1.9)); const dove = dive !== was;
  vel = lerp(vel, dt ? (prog - before) / dt : 0, .3); if (Math.abs(vel) < .0005) vel = 0;
  const ax = still || paused ? sx : mx, ay = still || paused ? sy : my, k = 1 - Math.exp(-dt * 3); const px = sx, py = sy; sx = lerp(sx, ax, k); sy = lerp(sy, ay, k); if (Math.abs(sx - ax) < .002) sx = ax; if (Math.abs(sy - ay) < .002) sy = ay;
  tour(dt); const hung = swing.x + swing.y * 7; spring(dt); const moved = hung !== swing.x + swing.y * 7 || prog !== before || px !== sx || py !== sy || dirty || dove; if (moved) { looks = 0; dirty = false; }
  const s = at(), stop = STOPS.findIndex((x, i) => i && s > x - .03 && s < x + .036); root.classList.toggle('fly', s > .016 && s < .984); hint.style.setProperty('--pull', Math.abs(pull) / NEED);
  const next = flight ? -1 : ((station % 4) + 4) % 4; if (hint.dataset.next != next) hint.dataset.next = next; ['b', 'v', 's'].forEach((c, i) => root.classList.toggle(`at-${c}`, stop === i + 1));
  if (!Q.has('manual')) {
    if (moved) { if (late && dt > .028) { if (++slow > 14 && live > .45) { live = live > .9 ? .7 : .45; slow = 0; } } else slow = Math.max(0, slow - 1); }   // drop resolution, never frames
    if (live !== res) { res = live; size(); dirty = false; looks = 0; }   // one size for flying and resting: rebuilding the buffers at every start and stop is a freeze
  }
  if (moved || !frame) pose(); if (dove || deep && dive < 1) rise();
  const fresh = looks < most(); if (fresh) look();
  fx(dt); const boot = show(now, fresh); track(); pings(now); return boot;
}
window.sensor = { SFACE, get orbit() { return orbit; }, celebrate, party, get clock() { return clock; }, swing, tick(dt) { return prog = travel(dt); }, set dive(v) { deep = !!v; dive = v; dirty = true; }, get dive() { return dive; }, path: (k) => eyeP.getPoint(k / HOME).toArray(), RING, RR, common, cam, set clock(v) { clock = v; }, go(p) { force = prog = p; dirty = true; }, get station() { return station; }, get pull() { return pull; }, get flying() { return !!flight; }, step, looks: () => looks, get prog() { return prog; } };
// Everything is drawn once, small and unseen, before the first frame: shaders compile and the city goes to the GPU here, not halfway through a flight
const warm = async () => {
  const v = $('#v'), all = [], next = () => new Promise((ok) => { requestAnimationFrame(ok); setTimeout(ok, 200); }); v.style.opacity = 0; res = .15; size();
  for (const s of [scene, live3d]) s.traverse((o) => { if (o.frustumCulled) { all.push(o); o.frustumCulled = false; } });
  for (const [p, d] of [[0, 0], [STOPS[1], 0], [STOPS[2], 0], [STOPS[3], 0], [0, 1]]) {
    await next(); prog = p; dive = d; looks = 0; pose(); for (let i = 0; i < 2; i++) look();
    fx(0); const seen = [oil, wave].map((o) => o.visible); if (p === STOPS[3]) { oil.visible = wave.visible = true; R.setRenderTarget(rtF); R.render(live3d, cam); [oil.visible, wave.visible] = seen; }
    if (!p && !d) { party.step(0, true, true); R.setRenderTarget(rtC); R.render(party.group, cam); party.step(0, true); } looks = 14; show(performance.now(), true);
  }
  for (const o of all) o.frustumCulled = true;
  prog = stopAt(START); dive = vel = 0; res = live; size(); looks = 0; dirty = true; last = performance.now(); t0 = START ? -1e9 : last; await next(); v.style.opacity = '';
};
// Never let more than two frames wait for the graphics card: a queue there is what makes a page stop answering
const gl = R.getContext(), queue = [], behind = () => { while (queue.length && gl.getSyncParameter(queue[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(queue.shift()); return queue.length > 1; };
if (!Q.has('manual')) { const loop = (now) => {
  if (root.classList.contains('flat')) return; requestAnimationFrame(loop); if (behind()) return; late = queue.length > 0;   // a slow frame only counts if the card is still busy: browsers also slow a page down themselves, in the background or on low battery
  if (!still || looks < most() || dirty) { step(now); queue.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)); gl.flush(); } else track();
}; warm().then(() => requestAnimationFrame(loop)); }
root.classList.add('ready');
