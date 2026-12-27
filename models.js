// Geometrie procedurali: tutto il mondo è costruito da codice, senza file esterni.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const col = new T.Color();
// parte colorata: colore, rugosità e metallo finiscono nei vertici, così un solo materiale basta per tutto
export function P(g, c, o = {}) {
  g = g.index ? g.toNonIndexed() : g.clone();
  if (o.s) g.scale(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
  if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz); if (o.ry) g.rotateY(o.ry);
  g.translate(o.x || 0, o.y || 0, o.z || 0);
  const n = g.attributes.position.count, C = new Float32Array(n * 3), R = new Float32Array(n * 2); col.set(c);
  for (let i = 0; i < n; i++) { C.set([col.r, col.g, col.b], i * 3); R[i * 2] = o.r ?? .55; R[i * 2 + 1] = o.m ?? 0 }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aRM', new T.BufferAttribute(R, 2));
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'aRM'].includes(k)) g.deleteAttribute(k);
  return g;
}
export const M = a => mergeGeometries(a);
export const box = (w, h, d, r = .025) => r ? new RoundedBoxGeometry(w, h, d, r < .06 ? 1 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d);
export const cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);
export function mat(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aRM;varying vec2 vRM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRM=aRM;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRM;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vRM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vRM.y;');
  };
  return m;
}
const DK = '#25232b', MT = '#b9bec6';
// livelli di stampante: accento, scala, chiusa o aperta
export const LOOK = [
  { a: '#ff5a1f', b: '#f1ede6', s: 1 }, { a: '#ffc21a', b: '#33313a', s: 1.06 },
  { a: '#12a5b8', b: '#e9ebee', s: 1.05, box: 1 }, { a: '#e2447f', b: '#2b2a33', s: 1.12, box: 1, h: .15 },
  { a: '#5b4be0', b: '#dfe2e8', s: 1.2, box: 1, h: .22 }, { a: '#ffd76a', b: '#17151d', s: 1.24, box: 1, h: .3 },
];
export const BED = .96;
export function printer(i) {
  const L = LOOK[i], a = [], h = L.h || 0;
  // banco
  a.push(P(box(1.72, .07, 1.5), i > 2 ? '#4a4854' : '#d9a36b', { y: .7, r: .6 }), P(box(1.5, .05, 1.3), '#77737f', { y: .22, r: .5, m: .6 }));
  for (const x of [-.76, .76]) for (const z of [-.65, .65]) a.push(P(box(.07, .68, .07, .01), '#55525e', { x, z, y: .34, r: .4, m: .7 }));
  if (!L.box) {
    a.push(P(box(1.16, .11, .9, .04), L.b, { y: .8, r: .4 }), P(box(.34, .05, 1.1, .02), DK, { y: .87, m: .4 }));
    for (const x of [-.64, .64]) a.push(P(box(.1, 1.2, .12, .03), L.b, { x, y: 1.36, z: -.12, r: .35 }), P(cyl(.018, .018, 1.12, 8), MT, { x: x * .86, y: 1.4, z: -.05, r: .2, m: 1 }));
    a.push(P(box(1.42, .12, .14, .04), L.b, { y: 1.98, z: -.12, r: .35 }), P(box(1.44, .035, .15, .01), L.a, { y: 1.9, z: -.12 }));
    a.push(P(box(.34, .2, .05, .02), DK, { x: .42, y: .87, z: .5, rx: -.5 }), P(box(.1, .3, .06, .02), L.a, { x: -.4, y: 2.15, z: -.12 }));
    if (i) a.push(P(box(1.3, .05, .3, .02), L.a, { y: 2.06, z: -.12 }));
  } else {
    const H = 1.36 + h;
    a.push(P(box(1.46, .16, 1.32, .05), L.b, { y: .82, r: .35 }), ...[-.65, .65].flatMap(q => [P(box(.17, .14, 1.32, .04), L.b, { x: q, y: .8 + H, r: .35 }), P(box(1.46, .14, .17, .04), L.b, { z: q * .885, y: .8 + H, r: .35 })]), P(box(1.4, H, .05, .01), i % 2 ? '#3a3844' : '#c8ccd3', { y: .8 + H / 2, z: -.62 }));
    for (const x of [-.68, .68]) for (const z of [-.6, .6]) a.push(P(box(.1, H, .1, .03), L.b, { x, z, y: .8 + H / 2, r: .35 }));
    a.push(P(box(1.48, .03, .05, .01), L.a, { y: .72 + H, z: .65 }), P(box(.05, .03, 1.34, .01), L.a, { y: .72 + H, x: .72 }), P(box(.05, .03, 1.34, .01), L.a, { y: .72 + H, x: -.72 }), P(box(.42, .17, .04, .02), DK, { x: .36, y: .81 + H, z: .67 }));
    for (const x of [-.4, .4]) a.push(P(cyl(.014, .014, H - .2, 8), MT, { x, z: -.5, y: .8 + H / 2, r: .2, m: 1 }));
    if (i > 3) for (const x of [-.79, .79]) a.push(P(box(.1, H * .8, .5, .04), L.a, { x, y: .8 + H / 2, r: .3, m: .4 }));
    if (i > 4) a.push(P(new T.TorusGeometry(.42, .05, 6, 28), L.a, { y: 1 + H, rx: Math.PI / 2, r: .2, m: 1 }));
  }
  const H = 1.36 + h, s = L.s;
  const led = L.box ? P(box(1.2, .03, .03, 0), '#fff', { y: .7 + H, z: .52 }) : P(box(1.0, .025, .02, 0), '#fff', { y: 1.915, z: -.035 });
  const led2 = P(box(.24, .07, .015, 0), '#fff', L.box ? { x: .36, y: .81 + H, z: .695 } : { x: .42, y: .885, z: .527, rx: -.5 });
  const G = {
    body: M(a), led: M([led, led2]),
    beam: M(L.box ? [P(box(1.28, .06, .09, .02), '#6d6a78', { r: .3, m: .8 })] : [P(box(1.3, .08, .09, .02), '#6d6a78', { r: .3, m: .8 }), P(box(.16, .17, .17, .03), DK, { x: -.64 }), P(box(.16, .17, .17, .03), DK, { x: .64 })]),
    head: M([P(box(.22, .24, .2, .04), L.b, { y: .04, z: .1, r: .3 }), P(box(.225, .06, .205, .02), L.a, { y: .06, z: .1 }), P(cyl(.05, .05, .02, 16), DK, { y: .08, z: .205, rx: Math.PI / 2 }), P(box(.1, .07, .1, .01), DK, { y: -.11, z: .1 }), P(new T.ConeGeometry(.03, .06, 10), '#d9a441', { y: -.17, z: .1, rx: Math.PI, r: .25, m: 1 })]),
    bed: M([P(box(.98, .035, .98, .015), '#312f38', { r: .8 }), P(box(.94, .012, .94, 0), '#4d4a57', { y: .02, r: .55, m: .5 })]),
  };
  for (const k in G) G[k].scale(s, s, s);
  if (L.box) { G.glass = M([P(new T.BoxGeometry(1.3, H - .18, .01), '#fff', { y: .8 + H / 2, z: .62 }), P(new T.BoxGeometry(.01, H - .18, 1.1), '#fff', { x: -.69, y: .8 + H / 2 }), P(new T.BoxGeometry(.01, H - .18, 1.1), '#fff', { x: .69, y: .8 + H / 2 })]); G.glass.scale(s, s, s) }
  G.s = s; G.box = !!L.box; G.top = (L.box ? .95 + H : 2.1) * s; return G;
}
function twist(R, H, f, seg = 60, rows = 28) {
  const g = new T.CylinderGeometry(1, 1, H, seg, rows, false), p = g.attributes.position; g.translate(0, H / 2, 0);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), l = Math.hypot(x, z), a = Math.atan2(z, x), q = f(a, y / H) * R * l; p.setX(i, Math.cos(a) * q); p.setZ(i, Math.sin(a) * q) }
  g.computeVertexNormals(); return g;
}
const tube = (pts, r, n = 24, k = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, k, false);
export function products() {
  const W = '#fff', D = '#444', sin = Math.sin, cos = Math.cos, out = [];
  { // portachiavi: ingranaggio con anello
    const s = new T.Shape(), n = 12; for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * Math.PI * 2, r = i % 4 < 2 ? .3 : .245; s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r) }
    const h = new T.Path(); h.absarc(0, 0, .11, 0, 7, true); s.holes.push(h);
    out.push(M([P(new T.ExtrudeGeometry(s, { depth: .13, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 24 }), W, { rx: -Math.PI / 2, y: .012 }), P(new T.TorusGeometry(.09, .028, 10, 28), W, { rx: Math.PI / 2, x: .38, y: .07 })]));
  }
  out.push(M([P(twist(.27, .74, (a, y) => (.62 + .42 * sin(y * 3.4 + .35)) * (1 + .09 * sin(a * 9 + y * 5))), W)]));
  { // polpo
    const a = [P(new T.SphereGeometry(.21, 28, 20), W, { y: .3, s: [1, 1.12, 1] }), P(new T.SphereGeometry(.045, 12, 10), D, { x: -.085, y: .34, z: .19 }), P(new T.SphereGeometry(.045, 12, 10), D, { x: .085, y: .34, z: .19 })];
    for (let i = 0; i < 8; i++) { const t = i / 8 * 6.283 + .39; for (let k = 0; k < 6; k++) { const r = .15 + k * .062, b = t + sin(k * .9 + i) * .16; a.push(P(new T.SphereGeometry(.062 - k * .006, 10, 8), W, { x: cos(b) * r, z: sin(b) * r, y: .06 - k * .004 + (k > 4 ? .02 : 0) })) } }
    out.push(M(a));
  }
  out.push(M([P(twist(.27, .86, (a, y) => (.75 + .28 * sin(y * 6.6 + 1)) * (1 + .16 * sin(a * 5 + y * 3.6))), W), P(cyl(.24, .28, .05, 36), D, { y: .025 })]));
  out.push(M([P(new T.SphereGeometry(.34, 40, 28), W, { y: .4, s: [1, 1.05, 1.05] }), P(new T.SphereGeometry(.27, 32, 20), '#30303a', { y: .42, z: .125, s: [1, .78, 1], r: .12, m: .6 }), P(new T.TorusGeometry(.27, .05, 12, 40), W, { y: .07, rx: Math.PI / 2 }), P(cyl(.09, .09, .72, 24), W, { y: .4, rz: Math.PI / 2 }), P(box(.05, .1, .3, .02), W, { y: .76, z: -.02 })]));
  { // drone
    const a = [P(box(.3, .13, .36, .05), W, { y: .12 }), P(new T.SphereGeometry(.07, 16, 12), D, { y: .1, z: .19 })];
    for (const x of [-1, 1]) for (const z of [-1, 1]) a.push(P(box(.42, .05, .07, .02), W, { x: x * .17, z: z * .17, y: .12, ry: -x * z * Math.PI / 4 }), P(new T.TorusGeometry(.15, .02, 10, 32), W, { x: x * .31, z: z * .31, y: .16, rx: Math.PI / 2 }), P(cyl(.035, .045, .12, 12), D, { x: x * .31, z: z * .31, y: .12 }), P(cyl(.02, .015, .1, 8), W, { x: x * .3, z: z * .3, y: .05 }));
    out.push(M(a));
  }
  { // mano bionica
    const a = [P(cyl(.13, .17, .16, 24), W, { y: .08 }), P(new T.TorusGeometry(.15, .02, 8, 28), D, { y: .13, rx: Math.PI / 2 }), P(box(.32, .3, .13, .06), W, { y: .32 })];
    [[-.12, .11, .1], [-.04, .125, 0], [.04, .12, -.02], [.12, .1, -.12]].forEach(([x, l, t]) => { let y = .48, X = x; for (let k = 0; k < 3; k++) { a.push(P(new T.SphereGeometry(.031, 10, 8), D, { x: X, y }), P(new T.CapsuleGeometry(.031, l * .55, 4, 12), W, { x: X - t * .05, y: y + l * .52, z: k * .012, rz: t })); y += l; X -= t * l } });
    [[.18, .28, -.7], [.25, .36, -.45]].forEach(([x, y, r]) => a.push(P(new T.CapsuleGeometry(.036, .09, 4, 12), W, { x, y, z: .04, rz: r }))); out.push(M(a));
  }
  { // ugello di razzo
    const pt = []; for (let i = 0; i <= 30; i++) { const y = i / 30; pt.push(new T.Vector2(y < .62 ? .34 - .24 * Math.pow(y / .62, .75) : .1 + .13 * Math.sin(Math.min(1, (y - .62) / .2) * 1.57), y * .84)) }
    const a = [P(new T.LatheGeometry(pt, 48), W), P(cyl(.23, .23, .05, 36), W, { y: .85 })]; for (let i = 0; i < 6; i++) { const r = .32 - .036 * i - .004 * i * i * .3; a.push(P(new T.TorusGeometry(Math.max(.12, r), .014, 8, 48), W, { y: .05 + i * .075, rx: Math.PI / 2 })) }
    a.push(P(new T.TorusGeometry(.26, .04, 12, 40), D, { y: .72, rx: Math.PI / 2 })); for (let i = 0; i < 4; i++) { const t = i * 1.571 + .6; a.push(P(tube([[cos(t) * .26, .72, sin(t) * .26], [cos(t) * .33, .5, sin(t) * .33], [cos(t) * .2, .3, sin(t) * .2]], .02), D)) }
    out.push(M(a));
  }
  return out.map(g => { g.computeBoundingBox(); const b = g.boundingBox; g.translate(0, -b.min.y, 0); g.userData.h = b.max.y - b.min.y; return g });
}
export function spaghetti() {
  const a = []; let q = 3; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 5; k++) { const p = []; for (let i = 0; i < 26; i++) { const t = r() * 6.28, d = r() * .3; p.push([Math.cos(t) * d, .03 + r() * (.12 + .3 * (1 - d / .3)), Math.sin(t) * d]) } a.push(P(tube(p, .011, 90, 4), '#fff')) }
  return M(a);
}
export const spool = () => ({
  rim: M([-.065, .065].flatMap(z => [P(new T.RingGeometry(.07, .2, 22), '#2b2932', { z: z * 1.02, ry: z < 0 ? Math.PI : 0 }), P(new T.TorusGeometry(.2, .012, 4, 22), '#2b2932', { z })])),
  coil: M([P(new T.TorusGeometry(.125, .055, 6, 20), '#fff', { s: [1, 1, 1.1], r: .4 }), P(cyl(.175, .175, .11, 20), '#fff', { rx: Math.PI / 2, r: .4 })]),
});
export function van(c) {
  const a = [P(box(1.7, 1.5, 3, .14), c, { y: 1.15, z: -.45, r: .35 }), P(box(1.66, .85, 1.3, .16), c, { y: .82, z: 1.5, r: .35 }), P(box(1.5, .62, .7, .1), '#20222b', { y: 1.42, z: 1.12, r: .1, m: .5 }), P(box(1.74, .16, 4.3, .05), '#2b2932', { y: .42, z: .05 }), P(box(1.72, .22, 2.4, .02), '#fff', { y: 1.2, z: -.5 })];
  for (const x of [-.55, .55]) a.push(P(box(.3, .16, .05, .02), '#fff3cf', { x, y: .85, z: 2.15, r: .2 }), P(box(.2, .2, .05, .02), '#d5263c', { x: x * 1.2, y: .8, z: -1.96 }));
  for (const x of [-.8, .8]) for (const z of [-1.25, 1.4]) a.push(P(cyl(.36, .36, .24, 24), '#1d1b22', { x, z, y: .36, rz: Math.PI / 2, r: .85 }), P(cyl(.18, .18, .26, 16), MT, { x, z, y: .36, rz: Math.PI / 2, r: .3, m: .8 }));
  return M(a);
}
export function drone() {
  const a = [P(box(.7, .2, .7, .08), '#fbf7f2', { r: .3 }), P(box(.3, .06, .72, .02), '#ff5a1f', { y: .1 }), P(box(.5, .4, .5, .03), '#c99663', { y: -.36, r: .9 })], b = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) { a.push(P(box(.7, .06, .08, .02), DK, { x: x * .42, z: z * .42, ry: -x * z * Math.PI / 4 }), P(cyl(.05, .05, .16, 12), DK, { x: x * .68, z: z * .68, y: .06 }), P(new T.TorusGeometry(.36, .025, 8, 32), '#fbf7f2', { x: x * .68, z: z * .68, y: .1, rx: Math.PI / 2 })); b.push(P(new T.CircleGeometry(.33, 24), '#889', { x: x * .68, z: z * .68, y: .13, rx: -Math.PI / 2 })) }
  return { body: M(a), blur: M(b) };
}
export const robot = () => M([P(box(.62, .2, .8, .09), '#fbf7f2', { y: .2, r: .3 }), P(box(.64, .05, .82, .02), '#ff5a1f', { y: .2 }), P(box(.56, .03, .7, .01), '#3a3844', { y: .31 }), P(box(.34, .3, .3, .03), '#c99663', { y: .48, z: -.08, r: .9 }), P(cyl(.03, .03, .5, 8), DK, { y: .5, z: .33 }), P(new T.SphereGeometry(.1, 16, 12), DK, { y: .78, z: .33 }), P(new T.SphereGeometry(.035, 8, 8), '#8ff', { y: .79, x: .04, z: .42 }), P(new T.SphereGeometry(.035, 8, 8), '#8ff', { y: .79, x: -.04, z: .42 }), ...[-.27, .27].flatMap(x => [-.25, .25].map(z => P(cyl(.1, .1, .08, 14), '#1d1b22', { x, z, y: .1, rz: Math.PI / 2 })))]);
export const person = (c, h, i) => M([
  ...[-.1, .1].map(x => P(new T.CapsuleGeometry(.075, .34, 4, 10), '#3a3844', { x, y: .27 })), P(new T.CapsuleGeometry(.19, .3, 6, 16), c, { y: .78, s: [1, 1, .8], r: .8 }), P(box(.27, .34, .06, .02), '#fdf8f1', { y: .74, z: .14, r: .9 }),
  ...[-.24, .24].map(x => P(new T.CapsuleGeometry(.055, .3, 4, 10), c, { x, y: .8, rz: x * .7, r: .8 })), ...[-.29, .29].map(x => P(new T.SphereGeometry(.06, 10, 8), ['#d99a72', '#8a5a3c', '#f0c29c', '#b97a52'][i % 4], { x, y: .6 })),
  P(new T.SphereGeometry(.17, 20, 16), ['#d99a72', '#8a5a3c', '#f0c29c', '#b97a52'][i % 4], { y: 1.24, r: .75 }), P(new T.SphereGeometry(.18, 20, 14, 0, 6.3, 0, i % 2 ? 1.35 : 1.6), h, { y: 1.265, z: -.015, rx: -.28, r: .95 }), ...(i % 2 ? [] : [P(new T.SphereGeometry(.09, 12, 10), h, { y: 1.36, z: -.17, r: .95 })]),
  ...[-.06, .06].map(x => P(new T.SphereGeometry(.018, 8, 6), '#1d1b22', { x, y: 1.25, z: .162 }))]);
export const carton = () => M([P(box(.5, .42, .5, .015), '#c99663', { y: .21, r: .9 }), P(box(.1, .425, .505, 0), '#e6c79a', { y: .212, r: .5 })]);
export const cat = () => M([P(new T.SphereGeometry(.24, 20, 14), '#e8863a', { s: [1.25, .62, 1], y: .14, r: .95 }), P(new T.SphereGeometry(.13, 18, 14), '#e8863a', { x: .22, y: .2, z: .12, r: .95 }), P(new T.ConeGeometry(.045, .09, 4), '#e8863a', { x: .17, y: .33, z: .14 }), P(new T.ConeGeometry(.045, .09, 4), '#e8863a', { x: .28, y: .33, z: .1 }), P(new T.SphereGeometry(.05, 10, 8), '#fff4e6', { x: .29, y: .17, z: .21 }), P(tube([[-.25, .1, .05], [-.2, .08, .25], [0, .08, .3], [.12, .1, .27]], .04), '#c96a22', { r: .95 })]);
export const plant = () => { const a = [P(cyl(.22, .16, .34, 20), '#f1ede6', { y: .17 }), P(cyl(.2, .2, .02, 20), '#4b372b', { y: .34 })]; for (let i = 0; i < 11; i++) { const t = i * 2.4, r = .16 + (i % 4) * .07, h = .6 + (i * 37 % 10) / 14; a.push(P(new T.SphereGeometry(.12, 10, 8), i % 2 ? '#3f8f5a' : '#5aa86a', { s: [.5, 2.1, .16], rx: .5, ry: t, x: Math.sin(t) * r, z: Math.cos(t) * r, y: h })) } return M(a) };
export const tree = () => M([P(cyl(.12, .18, 1.2, 8), '#7a4f3a', { y: .6, r: .9 }), P(new T.IcosahedronGeometry(.95, 2), '#e0794a', { y: 1.9, r: .9 }), P(new T.IcosahedronGeometry(.7, 2), '#ee9a55', { y: 2.55, x: .3, r: .9 }), P(new T.IcosahedronGeometry(.6, 2), '#d2603f', { y: 1.7, x: -.6, z: .3, r: .9 })]);
export const pendant = () => M([P(cyl(.015, .015, 1.6, 6), DK, { y: .95 }), P(new T.CylinderGeometry(.08, .42, .28, 28, 1, true), '#ff5a1f', { r: .35 }), P(cyl(.08, .08, .06, 20), DK, { y: .16 })]);
