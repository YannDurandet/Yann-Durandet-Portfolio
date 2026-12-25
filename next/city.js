// Builds the whole city, off the page's main thread: a second of work that used to freeze the page while it opened.
// flat.js starts this worker, src.js draws what it sends back.
import { tower } from './tower.js';
import { shows } from './fireworks.js';
import { collection } from './cars.js';
import { DIR, GATE, LK, LOGO, RING, RR, SGATE, SK, SW, TOWER, VDIR, VGATE } from './places.js';
import city from './city.json';
import shore from './shore.json';
import shapes from './shapes.json';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const G = [];
const push = (geo, id) => { const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); g.setAttribute('id', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(id), 1)); G.push(g); };
const ring = (r) => { const a = []; for (let i = 0; i < r.length; i += 2) a.push(new THREE.Vector2(r[i] / 5, -r[i + 1] / 5)); return a; };
const shape = (rs) => { const s = new THREE.Shape(ring(rs[0])); s.holes = rs.slice(1).map((r) => new THREE.Path(ring(r))); return s; };
const up = (g, y) => { g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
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
{ const parts = []; tower((g0, id) => { const g = g0.index ? g0.toNonIndexed() : g0; g.deleteAttribute('uv'); g.setAttribute('id', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(id), 1)); parts.push(g); }); G.push(mergeGeometries(parts).translate(TOWER.x, TOWER.y, TOWER.z)); }

// The logo loader wants a browser's XML parser, which workers don't have. Ours only ever holds paths, so this stands in for it
self.DOMParser = class {
  parseFromString(text) {
    const node = (nodeName, at, childNodes = []) => ({ nodeType: 1, nodeName, childNodes, hasAttribute: (k) => k in at, getAttribute: (k) => at[k] ?? null });
    return { querySelectorAll: () => [], documentElement: node('svg', {}, [...text.matchAll(/<path ([^>]*)\/>/g)].map(([, a]) => node('path', Object.fromEntries([...a.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]))))) };
  }
};
const svg = new SVGLoader();
function solid(paths, w, depth, bev, flat, all = paths) {                                    // logo outline -> bevelled metal, centred, base on y = 0, facing the camera (north)
  const doc = svg.parse(`<svg>${paths.map((d) => `<path fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`), gs = [];
  for (const p of doc.paths) for (const s of p.toShapes()) gs.push(new THREE.ExtrudeGeometry(s, { depth: 100, bevelEnabled: true, bevelThickness: bev * 100 / depth, bevelSize: bev * 1, bevelOffset: -bev, bevelSegments: 1, curveSegments: 24 }));
  const g = mergeGeometries(gs), b = all === paths ? new THREE.Box3().setFromBufferAttribute(g.attributes.position) : new THREE.Box3().setFromPoints(svg.parse(`<svg>${all.map((d) => `<path d="${d}"/>`).join('')}</svg>`).paths.flatMap((p) => p.subPaths.flatMap((s) => s.getPoints(4))).map((p) => new THREE.Vector3(p.x, p.y, 0))), k = w / (b.max.x - b.min.x);
  g.translate(-(b.min.x + b.max.x) / 2, -b.max.y, 0); g.scale(-k, -k, depth / 100); if (flat) g.applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1)); g.computeVertexNormals(); return g;   // two flips: upright, and readable from the north
}
// A wordmark hung over the city. Its front face is tagged so each project can colour it apart from its sides.
const hang = (geo, at, dir, id, face = .95) => { const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); g.rotateY(Math.atan2(dir.x, dir.z)); g.translate(at.x, at.y, at.z); push(g, id === 6 ? 6.4 : 4); const n = g.attributes.normal, a = g.attributes.id; for (let i = 0; i < a.count; i++) { const d = n.getX(i) * dir.x + n.getZ(i) * dir.z; if (Math.abs(d) > .95 || -d > face) a.setX(i, id); } };
const logo = solid(shapes.logo.slice(0, 5), 1180 * (324.5 / 336), 78, .5, true); logo.translate(LOGO.x + 1180 * (11.5 / 672), 2, LOGO.z); push(logo, 3);
// The ring round the T is the beacon: a thin hoop of light
{ const s = new THREE.Shape().absarc(0, 0, RR + 2.2, 0, Math.PI * 2), h = new THREE.Path().absarc(0, 0, RR - 2.2, 0, Math.PI * 2); s.holes = [h]; const g = up(new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false, curveSegments: 96 }), 0); g.translate(RING.x, RING.y, RING.z); push(g, 7); }
hang(solid([shapes.dord], 27, 2.6, .5), GATE, DIR, 5);
hang(solid([shapes.vantage], 24, 1.4, .15), VGATE, VDIR, 5); const signGeo = G.pop();   // kept apart, so it can stay out of sight behind DORD
const SDIR = new THREE.Vector3(0, 0, -1), city1 = G.length, gearRing = shapes.sofia[1].match(/M[^M]*/g);   // the gear turns, so it leaves the still city and lives with the moving things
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

// Sofia's gear turns on its own axle
sofiaGeo.computeBoundingBox(); const SFACE = sofiaGeo.boundingBox.max.z - SGATE.z;   // where the front of the letters is
const GEAR = (() => { const box = new THREE.Box2().setFromPoints(svg.parse(`<svg>${shapes.sofia.map((d) => `<path d="${d}"/>`).join('')}</svg>`).paths.flatMap((p) => p.subPaths.flatMap((s) => s.getPoints(4)))), k = SW / (box.max.x - box.min.x), c = new THREE.Vector3((302 - (box.min.x + box.max.x) / 2) * k, (box.max.y - 162) * k, 0);   // 302, 162: the axle in the drawing
  const g = solid([shapes.gear.join('')], SW, 26 * SK, .6 * SK, false, shapes.sofia); g.rotateY(Math.PI); g.computeBoundingBox(); g.translate(-c.x, -c.y, SFACE - g.boundingBox.max.z); g.computeBoundingBox(); return { g, c, low: g.boundingBox.min.y }; })();

/* ---- off to the page: the plain arrays change hands, nothing is copied ---- */
const moved = [], pack = (g) => {
  g.computeBoundingSphere(); const { center: c, radius } = g.boundingSphere, at = {};
  for (const [n, a] of Object.entries(g.attributes)) { at[n] = [a.array, a.itemSize, a.normalized]; moved.push(a.array.buffer); }
  if (g.index) moved.push(g.index.array.buffer);
  return { at, index: g.index?.array, ball: [c.x, c.y, c.z, radius] };
};
const L = new THREE.Box3().setFromBufferAttribute(logo.attributes.position);
const all = { tiles: tiles.map(pack), sofia: pack(sofiaGeo), sign: pack(signGeo), shore: pack(shoreGeo), lot: collection().map(pack), gear: { g: pack(GEAR.g), c: GEAR.c.toArray(), low: GEAR.low }, shows: shows().map(({ g, lights }) => ({ g: pack(g), lights })), SFACE, letters: [L.min.toArray(), L.max.toArray()], names: city.n };
postMessage(all, [...new Set(moved)]);
