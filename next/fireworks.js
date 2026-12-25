// Click the Sky Tower and it goes off like on New Year's Eve: jets round the decks, shells over the city, a willow off the mast.
// Every spark is one or more points whose whole flight is worked out in the vertex shader from the time since the click.
import * as THREE from 'three';
export const SHOW = 12.5;                                               // seconds
const LIGHTS = 6, G = 9.8;

function script(seed) {                                                // one show, in metres round the foot of the tower
  let r = seed; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }, spread = (a, b) => a + (b - a) * rnd();
  const pos = [], vel = [], time = [], look = [], lights = [], side = rnd() < .5 ? -1 : 1;
  const spark = (o, v, t0, life, k, power, size, tail = 1, gap = .03, glint = 0) => { for (let i = 0; i < tail; i++) { pos.push(...o); vel.push(...v); time.push(t0, life, k, i * gap); look.push(power * (1 - i / tail) ** 1.6, size * (1 - .5 * i / tail), glint, rnd()); } };
  const flash = (t, p, power, size) => { spark(p, [0, 0, 0], t, .5, 1, power * 1.4, size * 1.6); lights.push({ t, p, power }); };
  const jets = (t, y, radius, n, speed, lift, sweep, tail = 24) => {   // comets thrown off a deck, one after the other round the tower
    for (let i = 0; i < n; i++) { const a = side * i / n * Math.PI * 2 + 1, c = Math.cos(a), s = Math.sin(a), up = Math.sin(lift), out = Math.cos(lift), v = speed * spread(.94, 1.06); spark([c * radius, y, s * radius], [c * out * v, up * v, s * out * v], t + sweep * i / n, spread(1.6, 2.1), .9, 2.2, 3.2, tail, .02); }
    lights.push({ t: t + sweep * .4, p: [0, y + 20, 0], power: .7 });
  };
  const shell = (t, p, R, n, willow = false) => {
    const o = [Math.sign(p[0]) * 14, 225, 0], T = .95, v = p.map((x, i) => (x - o[i]) / T + (i === 1 ? G * T / 2 : 0)); spark(o, v, t - T, T, .01, .9, 2.6, 16, .017);
    const k = willow ? 1.15 : 1.9; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y), v = R * k * spread(.9, 1.06); spark(p, [Math.cos(a) * q * v, y * v + (willow ? 14 : 5), Math.sin(a) * q * v], t, willow ? spread(3.2, 4.2) : spread(1.5, 2.3), k, willow ? 1.5 : 1.7, willow ? 3 : 3.4, willow ? 26 : 16, willow ? .042 : .028, willow ? .8 : rnd() < .4 ? 1 : 0); }
    flash(t, p, willow ? 1.5 : 1, willow ? 120 : 80);
  };
  jets(0, 192, 17, 32, 150, .45, .9); jets(.75, 224, 12, 26, 150, .85, .7);
  [62, 100, 138].forEach((y, i) => jets(1.75 + i * .28, y, 8, 20, 120, .25, .05, 20));
  // over the harbour side, so they stand in front of the city and not above the top of the screen
  [[-190, 285], [205, 265], [-40, 325], [-390, 235], [380, 250], [110, 330], [-230, 315]].forEach(([x, y], i) => shell(2.95 + i * .46, [side * x + spread(-18, 18), y + spread(-12, 12), spread(-260, -60)], spread(105, 130), 190));
  [70, 120, 192, 224, 262].forEach((y, i) => jets(6.5 + i * .07, y, i < 2 ? 8 : i < 4 ? 15 : 5, 24, 135 + i * 8, .2 + i * .17, .02));
  [[-270, 285], [275, 280], [-480, 230], [480, 235]].forEach(([x, y], i) => shell(7.25 + (i >> 1) * .35, [x, y, spread(-240, -100)], 125, 190)); shell(8.05, [0, 318, -20], 215, 280, true);
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', pos, 3], ['vel', vel, 3], ['time', time, 4], ['look', look, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
  return { g, lights };
}

export function fireworks({ foot, shared, occl, cam, height }) {
  const group = new THREE.Group(), glow = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const inv = { value: new THREE.Matrix4() }, px = { value: 1 }, tall = { value: 0 }, lamp = { value: Array.from({ length: LIGHTS }, () => new THREE.Vector4()) };
  const ground = 'uniform mat4 inv; vec3 behind(){ vec2 q = gl_FragCoord.xy / res; vec4 p = inv * vec4(vec3(q, texture2D(dep, q).r) * 2. - 1., 1.); return p.xyz / p.w; }';
  const sparks = (t, flip) => new THREE.ShaderMaterial({ ...glow, uniforms: { ...shared, inv, px, t, tall },
    vertexShader: `attribute vec3 vel; attribute vec4 time, look; uniform float t, px, tall; varying float a, soft;
    void main(){ float s = t - time.x - time.w, k = time.z, e = (1. - exp(-k * s)) / k; a = 0.; gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; if (s < 0. || s > time.y) return;
      bool jet = k > .89 && k < .91, rise = k < .1; vec3 p = vec3(position.x, jet ? position.y : 225. + (position.y - 225.) * (1. + 2.6 * tall), position.z) + vel * e * (jet ? vec3(1.) : rise ? vec3(1., 1. + 2.6 * tall, 1.) : vec3(1. + .6 * tall)); p.y -= rise ? (1. + 2.6 * tall) * ${(G / 2).toFixed(1)} * s * s : ${G.toFixed(1)} * (s - e) / k; p += vec3(${foot.toArray().map((v) => v.toFixed(1)).join(', ')});
      ${flip ? 'p.y = -p.y;' : ''} soft = look.y > 50. ? 4.5 : 1.6; float left = 1. - s / time.y; a = look.x * (look.y > 50. ? left * left * left : smoothstep(0., .55, left)) * mix(1., step(.45, fract(s * 9. + look.w * 7.)) * 1.7, look.z * smoothstep(.55, .3, left));
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); float size = look.y * px / gl_Position.w; gl_PointSize = clamp(size, 2.2, 420.)${flip ? ' * 1.6' : ''}; a *= clamp(size / 1.1, .45, 1.)${flip ? ' * .22' : ''}; }`,
    fragmentShader: `precision highp float; varying float a, soft; ${occl} ${ground} void main(){ ${flip ? 'if (behind().y > 1.) discard;' : 'hide();'} float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; gl_FragColor = vec4(a * pow(1. - r, soft) * 1.5, 0., 0., 0.); }` });
  // what the bursts light up: every wall and roof that faces one
  const light = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...glow, uniforms: { ...shared, inv, lamp }, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `precision highp float; uniform vec4 lamp[${LIGHTS}]; ${occl} ${ground} void main(){ if (texture2D(dep, gl_FragCoord.xy / res).r > .99999) discard; vec3 w = behind(), N = normalize(cross(dFdx(w), dFdy(w))), V = eye - w; if (dot(N, V) < 0.) N = -N;
      float s = 0.; for (int i = 0; i < ${LIGHTS}; i++) { vec3 d = lamp[i].xyz - w; float l = length(d); s += lamp[i].w * (.12 + max(dot(N, d / l), 0.)) / (1. + l * l / 26000.); } gl_FragColor = vec4(s * (w.y < 1. ? .16 : 1.5), 0., 0., 0.); }`.replace('uniform vec4 lamp', 'uniform vec3 eye; uniform vec4 lamp') }));
  light.renderOrder = -1; light.frustumCulled = false; group.add(light);
  const slots = [11, 2026, 777].map((seed) => { const { g, lights } = script(seed), t = { value: -1 }, both = [false, true].map((flip) => { const p = new THREE.Points(g, sparks(t, flip)); p.frustumCulled = false; group.add(p); return p; }); return { t, lights, both, from: -1e9 }; });
  let next = 0; group.visible = false;
  return { group,
    fire(clock) { const s = slots[next++ % slots.length]; if (clock - s.from < SHOW) return; s.from = clock; },
    // all: draw everything once, unseen, so the shaders are ready before the first click
    step(clock, harbour, portrait, all = false) {   // portrait: how much taller than wide the screen is. Its empty sky gets higher, bigger shells
      tall.value = harbour ? portrait : 0;
      const on = slots.filter((s) => { const t = clock - s.from, live = all || t < SHOW; s.t.value = all ? 7.3 : t; s.both[0].visible = live; s.both[1].visible = live && (all || harbour); return live; }); group.visible = on.length > 0; if (!on.length) return;
      inv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); px.value = height() * cam.projectionMatrix.elements[5] / 2;
      const lit = on.flatMap((s) => s.lights.map((l) => { const a = s.t.value - l.t; return { p: l.p, w: a < 0 ? 0 : l.power * Math.min(1, a / .12) * Math.exp(-a * 1.7) }; })).filter((l) => l.w > .004).sort((a, b) => b.w - a.w);
      lamp.value.forEach((v, i) => { const l = lit[i]; if (l) v.set(foot.x + l.p[0], foot.y + (l.p[1] > 240 ? 225 + (l.p[1] - 225) * (1 + 2.6 * tall.value) : l.p[1]), foot.z + l.p[2], l.w); else v.set(0, 0, 0, 0); });
    } };
}
