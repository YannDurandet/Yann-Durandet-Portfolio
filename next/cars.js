// The Vantage collection: four road cars lofted from their profiles, in metres. Nose at x = 0, tail at x = L, wheels on y = 0, z across.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const lerp = (a, b, t) => a + (b - a) * t, PAINT = 10, GLASS = 12, METAL = 13, BLACK = 14, LAMP = 15;
// smooth curve through [x, value] pairs (monotone cubic, so nothing overshoots between two points)
const curve = (p) => {
  const n = p.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return (x) => { if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1]; let i = 0; while (x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, a = t * t * (3 - 2 * t), b = t * (1 - t) * (1 - t) * h, c = t * t * (t - 1) * h; return p[i][1] * (1 - a) + p[i + 1][1] * a + b * m[i] + c * m[i + 1]; };
};
// a skin over sections: at(u) gives [x, ...points [z, y]] for one side, mirrored to the other; tag(i, j) names the part
function skin(xs, section, cols, tag) {
  const pos = [], uv = [], rows = xs.map((x) => { const c = new THREE.CatmullRomCurve3(section(x).map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal'); return Array.from({ length: cols + 1 }, (_, j) => { const p = c.getPoint(j / cols); return [x, p.y, Math.max(0, p.z)]; }); });
  const P = rows.length, C = cols + 1, idx = [], ids = [];
  for (const s of [1, -1]) for (const r of rows) for (const p of r) pos.push(p[0], p[1], p[2] * s);
  for (const s of [0, 1]) for (let i = 0; i < P - 1; i++) for (let j = 0; j < cols; j++) { const a = s * P * C + i * C + j, b = a + 1, c = a + C, d = c + 1; idx.push(...(s ? [a, b, c, b, d, c] : [a, c, b, b, c, d])); const id = tag((i + .5) / (P - 1), (j + .5) / cols); for (let k = 0; k < 6; k++) ids.push(id); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // the two halves meet on the centre line: point those normals straight along it so no seam shows
  const n = g.attributes.normal, q = g.attributes.position; for (let i = 0; i < n.count; i++) if (Math.abs(q.getZ(i)) < 1e-4) { const l = Math.hypot(n.getX(i), n.getY(i)) || 1; n.setXYZ(i, n.getX(i) / l, n.getY(i) / l, 0); }
  const f = g.toNonIndexed(); f.setAttribute('id', new THREE.Float32BufferAttribute(ids, 1)); return f;
}
const solid = (g, id) => { const f = g.index ? g.toNonIndexed() : g; f.deleteAttribute('uv'); f.setAttribute('id', new THREE.BufferAttribute(new Float32Array(f.attributes.position.count).fill(id), 1)); return f; };
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return a + (b - a) * (.5 - .5 * Math.cos(Math.PI * t)) * .5 + (b - a) * t * .5; });

function wheel(r, w, rim, style) {
  const out = [], pr = [[rim, -w / 2 + .012], [r - .035, -w / 2], [r - .008, -w / 2 + .03], [r, -w / 4], [r, w / 4], [r - .008, w / 2 - .03], [r - .035, w / 2], [rim, w / 2 - .012]];
  out.push(solid(new THREE.LatheGeometry(pr.map(([a, b]) => new THREE.Vector2(a, b)), 40).rotateX(Math.PI / 2), BLACK));
  out.push(solid(new THREE.LatheGeometry([[rim - .025, w / 2 - .05], [rim - .005, w / 2 - .012], [rim + .008, w / 2 - .006]].map(([a, b]) => new THREE.Vector2(a, b)), 40).rotateX(Math.PI / 2), METAL));
  out.push(solid(new THREE.CircleGeometry(rim, 32).translate(0, 0, w / 2 - .09), BLACK), solid(new THREE.CylinderGeometry(.035, .045, .05, 16).rotateX(Math.PI / 2).translate(0, 0, w / 2 - .02), METAL));
  if (style.wire) for (let i = 0; i < 36; i++) out.push(solid(new THREE.CylinderGeometry(.0035, .0035, rim - .03, 4).translate(0, rim / 2 + .01, 0).rotateX((i % 2 ? .09 : -.04)).rotateZ(i * Math.PI / 18 + (i % 4 < 2 ? .08 : -.08)).translate(0, 0, w / 2 - .055), METAL));
  else for (let i = 0; i < style.spokes; i++) { const b = new THREE.BoxGeometry(style.wide, rim - .03, .03, 1, 1, 1), p = b.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) p.setX(k, p.getX(k) * (style.hub || .7)); b.computeVertexNormals(); out.push(solid(b.translate(0, rim / 2 + .015, w / 2 - .045).rotateZ(i * Math.PI * 2 / style.spokes), METAL)); }
  return mergeGeometries(out);
}
const blob = (x, y, z, a, b, c, id) => [1, -1].map((s) => solid(new THREE.SphereGeometry(1, 24, 16).scale(a, b, c).translate(x, y, z * s), id));
const bar = (pts, r, id) => solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, r, 8), id);

function car(o) {
  const T = curve(o.top), F = curve(o.fender), W = curve(o.width), B = curve(o.sill), M = curve(o.waist), parts = [];
  const xs = span(0, o.L, 110), f = o.crest || .72;
  const sq = o.square || 0, shell = (x) => { const w = W(x), b = B(x), m = M(x), t = T(x), e = Math.max(F(x), t); return [[0, b], [w * .8, b], [w * .95, b + (m - b) * .28], [w, m], [w * (.955 + .03 * sq), m + (e - m) * (.6 + .12 * sq)], [w * f, e], [w * f * .5, t + (e - t) * .25], [0, t]]; };
  parts.push(skin(xs, shell, 40, () => PAINT + o.tone));
  // panel gaps: t runs round the section, 0 under the car, 1 on the centre line
  const on = (x, t, s) => { const p = new THREE.CatmullRomCurve3(shell(x).map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal').getPoint(t); return [x, p.y + .001, (p.z + .0015) * s]; }, run = (n, g) => Array.from({ length: n + 1 }, (_, i) => g(i / n));
  for (const s of [1, -1]) for (const [a, b, c = 0] of o.doors) { const lo = .34, hi = .66; for (const x of [a, b]) parts.push(bar(run(10, (i) => on(x + (x === b ? c * i : c * .3 * i), lerp(lo, hi, i), s)), .0045, BLACK)); parts.push(bar(run(12, (i) => on(lerp(a, b, i), lo, s)), .0045, BLACK)); }
  for (const [x, w = 1] of o.hood) for (const s of [1, -1]) parts.push(bar(run(12, (i) => on(x - .10 * (1 - i) ** 2, lerp(1 - .34 * w, 1, i), s)), .004, BLACK));
  for (const [x, w, r0] of o.wheels) for (const s of [1, -1]) { const k = r0 + o.gap + .03, dep = W(x) - .015 - (o.deep - .03); parts.push(solid(new THREE.CircleGeometry(k, 32, 0, Math.PI).rotateY(s < 0 ? Math.PI : 0).translate(x, r0 - .02, (o.deep - .03) * s), BLACK), solid(new THREE.CylinderGeometry(k, k, dep, 32, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI).translate(x, r0 - .02, (o.deep - .03 + dep / 2) * s), BLACK)); }
  // cabin
  const R = curve(o.roof), Gb = curve(o.cabin), Gr = curve(o.crown), [c0, c1] = [o.roof[0][0], o.roof.at(-1)[0]], cx = span(c0, c1, 80), u = (x) => { let k = 0; while (k < 80 && cx[k] < x) k++; return k / 80; };
  const side = o.side.map((p) => p.map(u)), top = o.glass.map((p) => p.map(u)), [lo, hi] = o.band || [.2, .62];
  parts.push(skin(cx, (x) => { const r = R(x), e = Math.max(F(x), T(x)), base = Math.min(r - .004, T(x) + (e - T(x)) * .7) - .05, gb = Gb(x), gr = Math.min(Gr(x), gb), h = r - base; return [[gb, base], [gb - (gb - gr) * .22, base + h * .35], [gb - (gb - gr) * .62, base + h * .74], [gr * .86, base + h * .955], [gr * .45, r - h * .006], [0, r]]; }, 30, (a, b) => side.some(([p, q]) => a > p && a < q) && b > lo && b < hi || top.some(([p, q]) => a > p && a < q) && b > (o.wrap || .72) ? GLASS : PAINT + o.tone));
  if (o.chrome) for (const s of [1, -1]) parts.push(bar(run(14, (i) => { const x = lerp(o.chrome[0], o.chrome[1], i), e = Math.max(F(x), T(x)); return [x, Math.min(R(x), T(x) + (e - T(x)) * .7) + .012, (Gb(x) - .004) * s]; }), .007, METAL));
  for (const [x, w, r, z] of o.wheels) for (const s of [1, -1]) { const g = wheel(r, w, o.rim, o.spokes); if (s < 0) g.rotateY(Math.PI); parts.push(g.translate(x, r, z * s)); }
  parts.push(solid(new THREE.BoxGeometry(o.L * .74, .12, o.floor || 1.1).translate(o.L * .5, B(o.L / 2) + .1, 0), BLACK), ...o.trim());
  const [a, b] = o.wheels, g = mergeGeometries(parts.map((p) => { for (const k of Object.keys(p.attributes)) if (!['position', 'normal', 'id'].includes(k)) p.deleteAttribute(k); return p; }));
  // wheel arches are cut per pixel: distance to each axle in arch radii, plus how far out the point sits
  const p = g.attributes.position, h = new Float32Array(p.count * 4), k = a[2] + o.gap; for (let i = 0; i < p.count; i++) h.set([(p.getX(i) - a[0]) / k, (p.getX(i) - b[0]) / (b[2] + (o.gapR ?? o.gap)), (p.getY(i) - a[2]) / k, Math.abs(p.getZ(i)) / o.deep], i * 4);
  g.setAttribute('arch', new THREE.BufferAttribute(h, 4)); g.translate(-o.L / 2, 0, 0); return g;
}

const etype = () => car({ L: 4.45, tone: .62, doors: [[2.02, 2.98, .06]], chrome: [2.3, 3.6], hood: [[1.86, 1.5]], gap: .045, gapR: -.02, deep: .52, rim: .2, spokes: { wire: true }, crest: .7,
  top: [[0, .50], [.05, .57], [.25, .665], [.7, .80], [1.3, .88], [2.0, .905], [2.6, .88], [3.4, .86], [3.95, .78], [4.3, .67], [4.45, .56]],
  fender: [[0, .50], [.05, .56], [.25, .66], [.6, .765], [.95, .815], [1.5, .80], [2.2, .815], [2.9, .835], [3.35, .845], [3.85, .77], [4.25, .66], [4.45, .55]],
  width: [[0, .20], [.04, .33], [.15, .47], [.4, .62], [.85, .745], [1.5, .80], [2.3, .825], [3.1, .825], [3.6, .79], [4.05, .69], [4.35, .55], [4.45, .40]],
  waist: [[0, .47], [.4, .50], [1.2, .53], [3, .56], [4, .57], [4.45, .53]], sill: [[0, .43], [.1, .34], [.4, .25], [1.2, .20], [3.2, .20], [3.9, .27], [4.3, .40], [4.45, .49]],
  roof: [[1.98, .87], [2.12, .94], [2.4, 1.12], [2.62, 1.205], [2.85, 1.225], [3.1, 1.20], [3.5, 1.085], [3.9, .915], [4.2, .745]],
  cabin: [[1.98, .60], [2.3, .655], [2.8, .67], [3.3, .64], [3.8, .52], [4.2, .34]], crown: [[1.98, .54], [2.35, .54], [2.8, .50], [3.4, .45], [3.9, .38], [4.2, .28]],
  side: [[2.42, 2.98], [3.03, 3.42]], glass: [[2.02, 2.56], [3.2, 3.88]], band: [.18, .60],
  wheels: [[.98, .15, .325, .635], [3.42, .15, .325, .635]],
  trim: () => [solid(new THREE.SphereGeometry(1, 28, 16).scale(.05, .075, .235).translate(.035, .50, 0), BLACK), bar([[.0, .50, -.30], [-.02, .50, 0], [.0, .50, .30]], .011, METAL), ...blob(.40, .665, .515, .15, .085, .085, LAMP), ...[1, -1].map((s) => bar([[.02, .43, .24 * s], [.1, .44, .42 * s], [.34, .45, .60 * s]], .024, METAL)), ...[1, -1].map((s) => bar([[4.40, .55, .28 * s], [4.36, .55, .52 * s], [4.05, .55, .70 * s]], .024, METAL))] });

const stradale = () => car({ L: 3.97, tone: .22, doors: [[1.24, 2.24, .05]], hood: [[.92, 1], [2.36, 1]], gap: .04, deep: .5, rim: .2, spokes: { spokes: 10, wide: .045, hub: .6 }, crest: .74,
  top: [[0, .36], [.04, .44], [.2, .53], [.5, .60], [.9, .655], [1.3, .72], [2.1, .78], [2.9, .79], [3.5, .76], [3.85, .71], [3.94, .64], [3.97, .52]],
  fender: [[0, .36], [.05, .45], [.22, .585], [.5, .725], [.8, .775], [1.15, .735], [1.7, .675], [2.2, .70], [2.7, .81], [3.05, .85], [3.45, .82], [3.83, .73], [3.94, .65], [3.97, .52]],
  width: [[0, .40], [.04, .56], [.18, .70], [.45, .80], [.8, .845], [1.3, .82], [1.9, .80], [2.5, .835], [3.05, .86], [3.6, .80], [3.88, .73], [3.97, .66]],
  waist: [[0, .34], [.5, .42], [1.6, .46], [3, .50], [3.97, .50]], sill: [[0, .30], [.08, .22], [.4, .16], [1.2, .14], [2.8, .14], [3.5, .2], [3.85, .30], [3.97, .40]],
  roof: [[.98, .67], [1.12, .735], [1.4, .885], [1.62, .965], [1.85, .99], [2.1, .975], [2.5, .92], [3.0, .845], [3.45, .775]],
  cabin: [[.98, .50], [1.25, .64], [1.7, .68], [2.2, .65], [2.8, .52], [3.45, .34]], crown: [[.98, .46], [1.4, .52], [1.8, .47], [2.3, .42], [3, .36], [3.45, .28]],
  side: [[1.34, 2.2]], glass: [[1.02, 1.6], [1.66, 1.98], [2.4, 3.1]], band: [.14, .74], wrap: .70,
  wheels: [[.80, .19, .305, .66], [3.15, .23, .315, .665]],
  trim: () => [...blob(.33, .575, .545, .20, .105, .135, LAMP), solid(new THREE.SphereGeometry(1, 24, 14).scale(.05, .05, .30).translate(.02, .355, 0), BLACK), solid(new THREE.SphereGeometry(1, 20, 14).scale(.03, .085, .085).translate(-.005, .37, 0), METAL), ...[1, -1].map((s) => solid(new THREE.SphereGeometry(1, 20, 12).scale(.19, .06, .035).translate(2.52, .56, .815 * s), BLACK)), ...blob(3.955, .60, .42, .03, .055, .055, LAMP), ...blob(3.955, .60, .56, .03, .055, .055, LAMP)] });

const cayenne = () => car({ L: 4.92, tone: .06, square: 1, doors: [[1.62, 2.76, 0], [2.80, 3.62, .10]], hood: [[1.18, 1.3]], gap: .05, deep: .66, rim: .285, spokes: { spokes: 10, wide: .055, hub: .8 }, crest: .84, floor: 1.4,
  top: [[0, .60], [.015, .80], [.07, .93], [.25, 1.00], [.7, 1.055], [1.25, 1.10], [2.4, 1.12], [3.8, 1.13], [4.55, 1.12], [4.80, 1.08], [4.89, .92], [4.92, .66]],
  fender: [[0, .60], [.015, .80], [.07, .945], [.25, 1.04], [.7, 1.10], [1.25, 1.115], [2.4, 1.09], [3.4, 1.11], [3.9, 1.14], [4.55, 1.13], [4.80, 1.07], [4.89, .92], [4.92, .66]],
  width: [[0, .74], [.02, .84], [.1, .91], [.4, .965], [.9, .985], [1.6, .97], [2.6, .97], [3.4, .985], [3.95, .995], [4.5, .96], [4.82, .90], [4.92, .82]],
  waist: [[0, .60], [.5, .70], [2, .74], [4, .78], [4.92, .72]], sill: [[0, .36], [.06, .29], [.5, .26], [1.4, .25], [3.4, .25], [4.4, .29], [4.8, .37], [4.92, .46]],
  roof: [[1.20, 1.09], [1.35, 1.165], [1.75, 1.42], [2.08, 1.60], [2.4, 1.675], [2.9, 1.69], [3.6, 1.67], [4.2, 1.615], [4.46, 1.565], [4.60, 1.45], [4.75, 1.24], [4.84, 1.08]],
  cabin: [[1.20, .80], [1.6, .87], [2.6, .89], [3.8, .885], [4.4, .85], [4.84, .76]], crown: [[1.20, .76], [1.8, .74], [2.6, .715], [3.8, .70], [4.4, .68], [4.84, .66]],
  side: [[1.78, 2.72], [2.79, 3.58], [3.66, 4.26]], glass: [[1.25, 2.04], [4.52, 4.76]], band: [.17, .60], wrap: .72,
  wheels: [[.90, .29, .395, .81], [3.80, .31, .395, .81]],
  trim: () => [...blob(.16, .885, .705, .20, .095, .20, LAMP), ...[.42, .50, .58].map((y) => solid(new THREE.BoxGeometry(.05, .03, 1.0).translate(-.002, y, 0), METAL)), solid(new THREE.BoxGeometry(.05, .24, 1.04).translate(.006, .50, 0), BLACK), ...[1, -1].map((s) => solid(new THREE.BoxGeometry(.10, .22, .26).rotateY(.42 * s).translate(.075, .50, .70 * s), BLACK)), ...[1, -1].map((s) => bar([[.02, .66, .60 * s], [.055, .665, .74 * s], [.13, .67, .86 * s]], .012, LAMP)), bar([[.10, .29, -.84], [.0, .29, 0], [.10, .29, .84]], .022, METAL), ...[1, -1].map((s) => bar([[2.1, 1.60, .705 * s], [2.4, 1.685, .70 * s], [3.2, 1.70, .69 * s], [4.0, 1.655, .68 * s], [4.3, 1.59, .67 * s]], .014, METAL)), ...[1, -1].map((s) => bar([[1.72, 1.145, .915 * s], [2.8, 1.15, .925 * s], [4.3, 1.17, .885 * s]], .010, METAL)), ...blob(1.80, 1.20, 1.02, .085, .075, .11, PAINT), ...[.79, .79].map((y, i) => bar(i ? [[4.0, y, .985], [2.8, y - .05, .98], [1.4, y - .06, .982]] : [[4.0, y, -.985], [2.8, y - .05, -.98], [1.4, y - .06, -.982]], .006, BLACK)), bar([[4.72, .95, -.86], [4.905, .96, -.55], [4.92, .96, 0], [4.905, .96, .55], [4.72, .95, .86]], .026, LAMP)] });

const berlinette = () => car({ L: 3.85, tone: .40, doors: [[1.40, 2.30, .05]], chrome: [1.4, 2.75], hood: [[1.06, 1], [2.62, .6]], gap: .04, deep: .46, rim: .185, spokes: { spokes: 4, wide: .10, hub: .7 }, crest: .72,
  top: [[0, .42], [.04, .50], [.2, .59], [.5, .66], [.9, .71], [1.3, .76], [2.2, .80], [2.9, .81], [3.4, .77], [3.72, .70], [3.82, .60], [3.85, .50]],
  fender: [[0, .42], [.04, .50], [.18, .62], [.42, .72], [.72, .765], [1.1, .755], [1.7, .75], [2.3, .775], [2.75, .815], [3.1, .81], [3.5, .75], [3.74, .68], [3.82, .60], [3.85, .50]],
  width: [[0, .34], [.04, .48], [.16, .60], [.4, .69], [.75, .735], [1.4, .735], [2.1, .74], [2.8, .765], [3.3, .73], [3.65, .66], [3.8, .58], [3.85, .50]],
  waist: [[0, .40], [.5, .47], [1.6, .50], [3, .53], [3.85, .50]], sill: [[0, .34], [.08, .27], [.4, .21], [1.2, .19], [2.6, .19], [3.3, .25], [3.7, .35], [3.85, .42]],
  roof: [[1.12, .74], [1.25, .80], [1.55, .985], [1.8, 1.095], [2.05, 1.13], [2.3, 1.115], [2.7, 1.02], [3.1, .895], [3.45, .775]],
  cabin: [[1.12, .55], [1.4, .62], [2.0, .64], [2.5, .60], [3.0, .48], [3.45, .32]], crown: [[1.12, .50], [1.5, .51], [2.0, .465], [2.6, .41], [3.1, .34], [3.45, .26]],
  side: [[1.58, 2.28], [2.34, 2.62]], glass: [[1.16, 1.74], [2.52, 3.06]], band: [.18, .60],
  wheels: [[.76, .17, .295, .575], [2.86, .20, .295, .58]],
  trim: () => [...blob(.20, .575, .50, .125, .095, .095, LAMP), ...blob(.055, .50, .245, .06, .078, .078, LAMP), ...[1, -1].map((s) => bar([[.03, .39, .10 * s], [.05, .39, .34 * s], [.22, .40, .58 * s]], .015, METAL)), solid(new THREE.BoxGeometry(.05, .05, .5).translate(.05, .33, 0), BLACK)] });

// c, then flag. A studio sky with the street's rooflines in it, so the panels have something to reflect.
export const CAR_GLSL = `
  float roofs(float a){ float s = a * 5.1, i = floor(s); return .12 + .30 * fract(sin(i * 91.7) * 437.5) + .05 * step(.5, fract(s * 2.)); }
  float studio(vec3 r){ if (r.y < 0.) return .16 * exp(r.y * 5.); float a = atan(r.z, r.x), up = smoothstep(-.015, .02, r.y - roofs(a) * .8); return mix(.10, .62 + .75 * exp(-r.y * 2.2), up) + 1.1 * smoothstep(.62, .68, r.y) * smoothstep(.93, .86, r.y); }
  float bodywork(float vid, vec3 N, vec3 V, float lit){
    float nv = max(dot(N, V), 0.), f = .05 + .95 * pow(1. - nv, 5.), e = studio(reflect(-V, N)), up = .5 + .5 * N.y;
    if (vid < 11.) { float t = vid - 10.; return t * (.35 + .75 * up) * mix(.6, 1., lit) + (.10 + .9 * f) * e; }
    if (vid < 12.5) return .01 + (.16 + .84 * f) * e;
    if (vid < 13.5) return .10 + .72 * e;
    if (vid < 14.5) return .012 + .035 * up + .25 * f * e;
    return .42 + .55 * e; }`;
export const collection = () => [etype(), stradale(), cayenne(), berlinette()];
