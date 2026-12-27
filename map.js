// Mappa dei cloni: carta stampata a strati, dalla Sicilia al mondo
import { GEO } from './geo.js';
const HOME = [14.28, 37.56];
const SIC = [[13.36, 38.11], [15.08, 37.5], [15.55, 38.19], [15.28, 37.07], [14.72, 36.93], [13.58, 37.31], [14.06, 37.49], [12.52, 38.01], [14.25, 37.07], [12.44, 37.8], [13.08, 37.51], [14.02, 38.03]];
const ITA = [[12.5, 41.9], [9.19, 45.46], [14.25, 40.85], [7.69, 45.07], [11.34, 44.49], [11.25, 43.77], [16.87, 41.12], [9.11, 39.22], [12.33, 45.6], [15.65, 38.3], [13.36, 38.11], [15.08, 37.5], [8.95, 44.45], [13.5, 43.55], [12.39, 43.11], [14.22, 42.4], [13.77, 45.72], [16.6, 38.9], [15.8, 40.64], [18.17, 40.35], [8.56, 40.73], [11.12, 46.07], [10.99, 45.44], [10.33, 44.8]];
const MON = [[12.5, 41.9], [2.35, 48.85], [-0.12, 51.5], [13.4, 52.52], [-3.7, 40.4], [18.07, 59.33], [30.52, 50.45], [28.98, 41.01], [31.24, 30.04], [-74, 40.71], [-118.2, 34.05], [-99.13, 19.43], [-46.63, -23.55], [-58.4, -34.6], [-70.67, -33.45], [3.38, 6.52], [36.82, -1.29], [28.05, -26.2], [18.42, -33.92], [55.3, 25.2], [72.88, 19.08], [77.21, 28.61], [100.5, 13.75], [106.85, -6.2], [103.8, 1.35], [121.47, 31.23], [116.4, 39.9], [139.69, 35.69], [126.98, 37.57], [121, 14.6], [151.2, -33.87], [144.96, -37.81], [174.76, -36.85], [-79.38, 43.65], [-123.12, 49.28], [-87.63, 41.88], [37.62, 55.75], [82.93, 55.03], [-77.04, -12.05], [-17.45, 14.69]];
const SET = { sic: [GEO.sic, [12.2, 36.55, 15.8, 38.45], SIC, .16], ita: [GEO.ita, [6.4, 36.4, 18.8, 47.3], ITA, .5], mon: [GEO.mon, [-170, -56, 190, 80], MON, 7] };
export const stageOf = c => c < 6 ? 'sic' : c < 30 ? 'ita' : 'mon';
const rnd = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x) };
const cache = {};
function layout(k, w, H) {
  const h = H - (w < 700 ? 170 : 105);
  const id = k + w + 'x' + H; if (cache[id]) return cache[id]; const [R, b, C, J] = SET[k], cs = k === 'mon' ? 1.12 : 1 / Math.cos((b[1] + b[3]) / 2 * Math.PI / 180), s = Math.min(w * .92 / (b[2] - b[0]), h * .88 / ((b[3] - b[1]) * cs)), X = l => w / 2 + (l - (b[0] + b[2]) / 2) * s, Y = l => h / 2 - (l - (b[1] + b[3]) / 2) * cs * s;
  const p = new Path2D(); for (const r of R) { for (let i = 0; i < r.length; i += 2) p[i ? 'lineTo' : 'moveTo'](X(r[i]), Y(r[i + 1])); p.closePath() }
  const t = document.createElement('canvas').getContext('2d'), dots = []; for (let i = 0, n = 0; n < 700 && i < 6000; i++) { const c = C[i % C.length], j = i < C.length ? 0 : J * (.35 + Math.sqrt(i / 300)), x = X(c[0] + (rnd(i) - .5) * 2 * j), y = Y(c[1] + (rnd(i + 999) - .5) * 1.5 * j); if (j && !t.isPointInPath(p, x, y)) continue; dots.push([x, y]); n++ }
  return cache[id] = { p, dots, home: [X(HOME[0]), Y(HOME[1])] };
}
export function drawMap(cv, k, clones, t) {
  const d = Math.min(2, devicePixelRatio), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d) }
  const x = cv.getContext('2d'), L = layout(k, w, h), n = Math.min(L.dots.length, Math.max(1, Math.floor(clones))); x.setTransform(d, 0, 0, d, 0, 0); x.fillStyle = '#127f90'; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,255,255,.09)'; x.lineWidth = 1; for (let y = 6; y < h; y += 9) { x.beginPath(); for (let i = 0; i <= w; i += 18) x.lineTo(i, y + Math.sin(i * .012 + y * .05 + t * .5) * 3); x.stroke() }
  const D = k === 'mon' ? 4 : 9; for (let i = D; i >= 0; i--) { x.save(); x.translate(0, i * 1.6); x.fillStyle = i ? i % 2 ? '#c98a5b' : '#b97648' : '#ffe3c2'; x.fill(L.p); x.restore() } x.strokeStyle = '#fff6e8'; x.lineWidth = 1.2; x.stroke(L.p);
  const H = L.home; for (let i = 0; i < Math.min(n, 60); i++) { const a = L.dots[i], u = (t * .25 + rnd(i + 5)) % 1, mx = (H[0] + a[0]) / 2, my = (H[1] + a[1]) / 2 - Math.hypot(a[0] - H[0], a[1] - H[1]) * .28; x.strokeStyle = 'rgba(232,74,16,.28)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(...H); x.quadraticCurveTo(mx, my, ...a); x.stroke(); const q = 1 - u; x.fillStyle = '#e84a10'; x.beginPath(); x.arc(q * q * H[0] + 2 * q * u * mx + u * u * a[0], q * q * H[1] + 2 * q * u * my + u * u * a[1], 2.4, 0, 7); x.fill() }
  const r = k === 'mon' ? 3.4 : 5.5, fr = clones % 1; for (let i = 0; i < n; i++) { const a = L.dots[i], pu = 1 + Math.sin(t * 3 + i) * .08; x.fillStyle = '#241c2e'; x.beginPath(); x.arc(a[0], a[1] + 1.5, r * 1.3 * pu, 0, 7); x.fill(); x.fillStyle = ['#ff5a1f', '#ffc21a', '#e2447f', '#fff'][i % 4]; x.beginPath(); x.arc(a[0], a[1], r * pu, 0, 7); x.fill() }
  const nx = L.dots[n]; if (nx && fr > .02) { x.strokeStyle = '#e84a10'; x.lineWidth = 3; x.beginPath(); x.arc(nx[0], nx[1], r * 1.5, -1.57, -1.57 + fr * 6.283); x.stroke() }
  x.fillStyle = '#241c2e'; x.beginPath(); x.arc(H[0], H[1], r * 2, 0, 7); x.fill(); x.fillStyle = '#ff5a1f'; x.beginPath(); x.arc(H[0], H[1], r * 1.3, 0, 7); x.fill();
}
