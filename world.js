import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as G from './models.js';
import { SITES, MATS, PRODS, SHIPS, cap, TEAM, SPECS } from './sim.js';
const N = 100, CW = 2.35, CD = 3, { P, M, box, cyl } = G;
const PAL = { 0: ['#ff5a1f', '#ffc21a', '#12a5b8', '#f4f1ea', '#d5263c', '#3f8f5a'], 1: ['#e2447f', '#8b5cf0', '#ffb84a', '#38b6c9'], 2: ['#9fe3ec', '#ffd2a0', '#ff8c5a', '#c9b8ff'], 3: ['#3b3a42', '#2e2d35'], 4: ['#c3cad3'] };
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x) };
export const jobColor = (l, i) => { const p = PAL[PRODS[l.p].m]; return p[Math.floor(hash(i + 1, l.j + 1) * p.length)] };
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

function canvasTex(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep) } return t }
const grain = (x, w, h, n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = Math.random() < .5 ? `rgba(255,255,255,${Math.random() * a})` : `rgba(20,10,30,${Math.random() * a})`; const s = 1 + Math.random() * 3; x.fillRect(Math.random() * w, Math.random() * h, s, s) } };

// materiale degli oggetti in stampa: cresce strato per strato e il bordo resta incandescente
function printMat(depth) {
  const m = depth ? new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }) : new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .42, metalness: 0 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aGrow;varying vec2 vG;varying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=aGrow;vY=position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;varying float vY;').replace(depth ? '#include <map_fragment>' : '#include <color_fragment>', (depth ? '' : '#include <color_fragment>\n') + 'if(vY>vG.x)discard;');
    if (!depth) s.fragmentShader = s.fragmentShader
      .replace('#include <normal_fragment_maps>', 'float lf=vY*190.;float fd=1.-smoothstep(.5,2.2,fwidth(lf));normal=normalize(normal+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*sin(lf)*.24*fd);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vG.y;roughnessFactor=mix(roughnessFactor,.28,vG.y);')
      .replace('#include <emissivemap_fragment>', 'float hot=smoothstep(.035,0.,vG.x-vY)*step(vG.x,.95);totalEmissiveRadiance+=vec3(1.6,.55,.12)*hot;');
  };
  return m;
}
const GRADE = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, asp: { value: 1 }, tilt: { value: 1 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float t,tilt,asp;varying vec2 u;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){float b=smoothstep(.27,.62,abs(u.y-.47))*tilt;vec3 c=texture2D(tDiffuse,u).rgb;
  if(b>.01){float w=1.;for(int i=1;i<14;i++){float a=float(i)*2.4,r=sqrt(float(i)/14.)*.0085*b;c+=texture2D(tDiffuse,u+vec2(cos(a),sin(a)*asp)*r).rgb;w+=1.;}c/=w;}
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.16);c=mix(c,c*c*(3.-2.*c),.32);
  c*=1.-.32*smoothstep(.45,1.05,length((u-.5)*vec2(1.15,1.)));c+=(h(u+t)-.5)*.018;gl_FragColor=vec4(c,1.);}`,
};
// cielo e luce durante la giornata: ora, zenit, orizzonte, sole, intensità sole, luce diffusa, lampade
const DAY = [
  [0, '#1c1838', '#54396f', '#8fa2ff', 1.1, .42, 1], [.2, '#3a2a55', '#a45f78', '#ffb090', .7, .4, .9], [.28, '#f2a27c', '#ffd9b0', '#ffc38a', 2.6, .8, .25],
  [.42, '#8fc6cf', '#f6e3cb', '#fff0d8', 3.5, 1, 0], [.62, '#9cc3c6', '#fbdcb8', '#ffe4ba', 3.4, .95, 0], [.75, '#e98a6b', '#ffc48c', '#ff9d5c', 3, .75, .3], [.85, '#5d3a63', '#d1717a', '#ff8a70', 1.1, .45, .95], [1, '#1c1838', '#54396f', '#8fa2ff', 1.1, .42, 1],
];

export class World {
  constructor(canvas, sim) {
    this.sim = sim; this.cv = canvas; this.t = 0; this.day = .34; this.fx = []; this.popups = []; this.q = 2; this.auto = true;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1;
    const sc = this.sc = new T.Scene(), pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = .4;
    this.cam = new T.PerspectiveCamera(30, 1, 1, 400);
    const c = this.ctl = new OrbitControls(this.cam, canvas); Object.assign(c, { enableDamping: true, dampingFactor: .07, minPolarAngle: .35, maxPolarAngle: 1.36, minAzimuthAngle: -.35, maxAzimuthAngle: 1.75, screenSpacePanning: false, zoomToCursor: true });
    c.mouseButtons = { LEFT: T.MOUSE.PAN, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.ROTATE }; c.touches = { ONE: T.TOUCH.PAN, TWO: T.TOUCH.DOLLY_ROTATE };
    this.sun = new T.DirectionalLight('#fff', 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.normalBias = .035; this.sun.shadow.bias = -.0004; this.sun.shadow.radius = 3; sc.add(this.sun, this.sun.target);
    this.hemi = new T.HemisphereLight('#cfe6ee', '#c98f6a', 1); sc.add(this.hemi);
    this.lamps = [0, 1, 2, 3].map(() => { const l = new T.PointLight('#ffb870', 0, 16, 1.6); sc.add(l); return l });
    this.sky = new T.Mesh(new T.SphereGeometry(180, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, sp: { value: 0 } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;uniform float sp;varying vec3 p;float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec3 c=mix(b,a,smoothstep(-.05,.6,p.y));vec3 g=floor(p*130.);float s=step(.9965,h(g))*smoothstep(.5,.1,length(fract(p*130.)-.5))*h(g+3.);c+=s*3.*max(sp,smoothstep(.12,.03,a.g));gl_FragColor=vec4(c,1.);}' })); this.sky.userData.noAO = 1; sc.add(this.sky);
    this.vm = G.mat(); this.glowM = new T.MeshBasicMaterial({ vertexColors: true });
    this.inst(); this.site = null; this.post(); this.buildSite();
    this.ray = new T.Raycaster(); this.hover = -1; this.input();
    this.resize(); new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
  }
  im(g, m, n = N, o = {}) { const x = new T.InstancedMesh(g, m, n); x.count = 0; x.frustumCulled = false; x.castShadow = o.cast ?? true; x.receiveShadow = o.recv ?? true; if (o.col) x.setColorAt(0, new T.Color('#fff')); if (o.noAO) x.userData.noAO = 1; this.sc.add(x); return x }
  inst() {
    this.geo = G.LOOK.map((_, i) => G.printer(i));
    const glass = new T.MeshStandardMaterial({ color: '#dff3f7', transparent: true, opacity: .13, roughness: .05, metalness: .2, depthWrite: false });
    this.tier = this.geo.map(g => ({ body: this.im(g.body, this.vm), beam: this.im(g.beam, this.vm), head: this.im(g.head, this.vm), bed: this.im(g.bed, this.vm), led: this.im(g.led, this.glowM, N, { col: 1, cast: false, recv: false }), glass: g.glass && this.im(g.glass, glass, N, { cast: false, recv: false, noAO: 1 }) }));
    const pm = printMat(), dm = printMat(true); this.pg = G.products();
    this.prod = this.pg.map(g => { g.setAttribute('aGrow', new T.InstancedBufferAttribute(new Float32Array(N * 2), 2)); const m = this.im(g, pm, N, { col: 1, noAO: 1 }); m.customDepthMaterial = dm; return m });
    this.spag = this.im(G.spaghetti(), this.vm, N, { col: 1, noAO: 1 });
    const sp = G.spool(); this.rim = this.im(sp.rim, this.vm, 420); this.coil = this.im(sp.coil, this.vm, 420, { col: 1 });
    this.bots = this.im(G.robot(), this.vm, 10); this.botS = [];
    this.crew = {}; TEAM.forEach((t, i) => { const m = new T.Mesh(G.person(t.c, t.h, i), this.vm); m.castShadow = m.receiveShadow = true; m.visible = false; this.sc.add(m); this.crew[t.id] = { m, path: [], w: i * .4, a: 0, x: null, z: 0, wk: 0 } });
    this.flag = this.im(G.M([P(cyl(.035, .035, .05, 10), '#fff', { y: .05 }), P(new T.OctahedronGeometry(.13), '#fff', { y: .2, r: .2, m: .3 })]), this.vm, N, { col: 1 });
    this.bits = this.im(new T.BoxGeometry(.09, .09, .09), new T.MeshStandardMaterial({ roughness: .5 }), 260, { col: 1, noAO: 1 }); this.bit = [];
    this.cart = this.im(G.carton(), this.vm, 80); this.fly = [];
    this.vans = ['#ff5a1f', '#e2447f'].map(c => { const m = new T.Mesh(G.van(c), this.vm); m.castShadow = m.receiveShadow = true; m.visible = false; this.sc.add(m); return m });
    const d = G.drone(); this.drones = [0, 1, 2].map(() => { const m = new T.Mesh(d.body, this.vm), b = new T.Mesh(d.blur, new T.MeshBasicMaterial({ color: '#cdd', transparent: true, opacity: .35, side: T.DoubleSide, depthWrite: false })); b.userData.noAO = 1; m.add(b); m.castShadow = true; m.visible = false; this.sc.add(m); return m });
    { const g = d.body.clone(), c = g.attributes.color; for (let i = 0; i < c.count; i++) { const k = .06; c.setXYZ(i, c.getX(i) * k + .02, c.getY(i) * k, c.getZ(i) * k + .02) } this.spy = new T.Mesh(g, this.vm); this.spy.castShadow = true; const e = new T.Mesh(new T.SphereGeometry(.13, 14, 10), new T.MeshBasicMaterial({ color: new T.Color('#ff2338').multiplyScalar(3) })); e.position.set(0, .02, .38); this.spy.add(e); this.spy.visible = false; this.spy.scale.setScalar(1.25); this.sc.add(this.spy); this.spyA = 0 }
    this.sel = new T.Mesh(new T.RingGeometry(1.12, 1.22, 48), new T.MeshBasicMaterial({ color: '#ff5a1f', transparent: true })); this.sel.rotation.x = -Math.PI / 2; this.sel.visible = false; this.sel.userData.noAO = 1; this.sc.add(this.sel);
    this.pads = this.im(new T.PlaneGeometry(1.75, 1.55).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: canvasTex(256, 228, (x, w, h) => { x.strokeStyle = '#fff'; x.lineWidth = 7; x.setLineDash([24, 17]); x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 26); x.stroke(); x.setLineDash([]); x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(w / 2 - 24, h / 2); x.lineTo(w / 2 + 24, h / 2); x.moveTo(w / 2, h / 2 - 24); x.lineTo(w / 2, h / 2 + 24); x.stroke() }), transparent: true, opacity: .5, depthWrite: false }), N, { cast: false, recv: false, noAO: 1 });
  }
  pos(i, v = new T.Vector3()) { return v.set((i % this.cols - (this.cols - 1) / 2) * CW, 0, ((this.rows - 1) / 2 - Math.floor(i / this.cols)) * CD) }
  buildSite() {
    const s = this.sim.s, k = this.site = s.site, S = SITES[k]; this.cols = S.cols; this.rows = S.rows;
    if (this.grp) { this.sc.remove(this.grp); this.grp.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m && m !== this.vm && m !== this.glowM) { m.map?.dispose(); m.dispose() } }) }
    const g = this.grp = new T.Group(); this.sc.add(g);
    const W = this.W = S.cols * CW + 3.6, D = this.D = S.rows * CD + 3.4, H = this.H = [4.1, 4.4, 5.6, 6.6, 6][k], sp = k === 4;
    const add = (geo, m = this.vm, o = {}) => { const x = new T.Mesh(geo, m); x.castShadow = o.cast ?? true; x.receiveShadow = true; x.position.set(o.x || 0, o.y || 0, o.z || 0); if (o.ry) x.rotation.y = o.ry; if (o.noAO) x.userData.noAO = 1; g.add(x); return x };
    const floorC = ['#a8705a', '#2f7f8c', '#4d6f86', '#3d3a52', '#e4e2ea'][k], wallC = ['#e9dccb', '#f4efe8', '#dfe5e6', '#e5e0ea', '#cfd2dc'][k];
    // pavimento
    const ft = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = floorC; x.fillRect(0, 0, w, h); grain(x, w, h, 9000, .05); if (k === 0) { for (let i = 0; i < 8; i++) for (let j = -1; j < 8; j++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,220,180' : '60,20,10'},${Math.random() * .16})`; x.fillRect(i * 128, j * 256 + (i % 2) * 128, 126, 254) } x.fillStyle = 'rgba(40,15,10,.35)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 128 - 1, 0, 3, h); for (let j = 0; j < 5; j++) x.fillRect(i * 128, j * 256 + (i % 2) * 128, 128, 2) } } else { x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 4; x.strokeRect(0, 0, w, h); x.strokeStyle = 'rgba(0,0,0,.18)'; x.strokeRect(3, 3, w, h) } }, k ? [W / 5, D / 5] : [W / 6, D / 6]);
    const fl = add(box(W, .4, D, .08), new T.MeshStandardMaterial({ map: null, color: '#d8cfc6', roughness: .8 }), { y: -.21 }); fl.castShadow = !sp;
    const f2 = add(new T.PlaneGeometry(W - .1, D - .1).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: ft, roughness: k ? .32 : .6, metalness: k > 2 ? .15 : 0 }), { y: .001, cast: false });
    // corsie
    if (k) for (let j = 0; j < S.rows; j++) { const z = this.pos(j * S.cols).z + 1.42; for (const d of [-.42, .42]) add(new T.PlaneGeometry(S.cols * CW, .06).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: k === 4 ? '#ff5a1f' : '#ffc21a', roughness: .5 }), { y: .006, z: z + d, cast: false }) }
    // pareti posteriore e sinistra, tagliate come in un plastico
    const wt = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = wallC; x.fillRect(0, 0, w, h); if (k === 0) { for (let j = 0; j < 16; j++) for (let i = -1; i < 12; i++) { const c = 200 + Math.random() * 30; x.fillStyle = `rgba(${c},${c * .55 + Math.random() * 16},${c * .38},${j > 6 ? 1 : 0})`; if (j > 6) x.fillRect(i * 90 + (j % 2) * 45 + 2, j * 32 + 2, 86, 28) } x.fillStyle = '#f6ebdc'; x.fillRect(0, 214, w, 14) } else if (k === 2 || k === 3) { for (let i = 0; i < 64; i++) { const a = x.createLinearGradient(i * 16, 0, i * 16 + 16, 0); a.addColorStop(0, 'rgba(0,0,0,.13)'); a.addColorStop(.5, 'rgba(255,255,255,.2)'); a.addColorStop(1, 'rgba(0,0,0,.13)'); x.fillStyle = a; x.fillRect(i * 16, 0, 16, h) } x.fillStyle = k === 2 ? '#12a5b8' : '#5b4be0'; x.fillRect(0, h * .74, w, h * .26); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(0, h * .72, w, 8) } else { x.strokeStyle = 'rgba(40,30,60,.2)'; x.lineWidth = 3; for (let i = 0; i < 5; i++) x.strokeRect(i * 205, 0, 205, k === 4 ? h / 2 : h); if (k === 1) { x.fillStyle = '#ffc21a'; x.fillRect(0, h * .8, w, h * .2) } } grain(x, w, h, 3500, .04) }, [Math.max(1, Math.round(W / 9)), 1]);
    const wm = new T.MeshStandardMaterial({ map: wt, roughness: .85 }), edge = new T.MeshStandardMaterial({ color: '#fbf4ea', roughness: .7 });
    const wx = W / 2, wz = D / 2; add(new T.BoxGeometry(W + .3, H, .3), [edge, edge, edge, edge, wm, edge], { y: H / 2 - .4, z: -wz - .15 }); const wt2 = wt.clone(); wt2.repeat.set(Math.max(1, Math.round(D / 9)), 1); add(new T.BoxGeometry(.3, H, D), [new T.MeshStandardMaterial({ map: wt2, roughness: .85 }), edge, edge, edge, edge, edge], { y: H / 2 - .4, x: -wx - .15 });
    // finestre sulla parete sinistra
    const nw = Math.max(1, Math.floor(D / 5)); this.winM = new T.MeshBasicMaterial({ color: '#fff' });
    for (let i = 0; i < nw; i++) { const z = (i - (nw - 1) / 2) * 5; add(box(.1, 1.7, 3, .03), edge, { x: -wx + .02, y: H * .55, z }); for (const a of [-.72, .72]) add(new T.BoxGeometry(.12, 1.45, 1.3), this.winM, { x: -wx + .03, y: H * .55, z: z + a, cast: false }) }
    // scaffali con le bobine
    this.shelf = []; const nb = Math.max(1, Math.min(5, Math.floor((W - 1) / 3.1))), sg = [], sz = -wz + .42;
    for (let b = 0; b < nb; b++) { const x0 = -wx + 1.95 + b * 3.1; for (const x of [-1.45, 1.45]) for (const z of [-.24, .24]) sg.push(P(box(.07, 2.75, .07, .01), '#3a3844', { x: x0 + x, y: 1.37, z: sz + z, m: .6, r: .4 })); for (let y = 0; y < 4; y++) { sg.push(P(box(2.95, .06, .62, .01), '#e0ad76', { x: x0, y: .3 + y * .72, z: sz })); for (let i = 0; i < 6; i++) this.shelf.push([x0 - 1.2 + i * .48, .53 + y * .72, sz, y + b * 4]) } } this.shelf.sort((a, b) => a[3] - b[3]);
    add(M(sg));
    // insegna
    const sw = Math.min(W * .5, 9, k ? (H - 3.3) / .24 : 99), sign = canvasTex(1024, 220, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '800 150px Rubik, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('STRATO ZERO', w / 2, h / 2 + 8, w - 40) }); this.signM = new T.MeshBasicMaterial({ map: sign, transparent: true, color: '#ff5a1f' }); add(new T.PlaneGeometry(sw, sw * .215), this.signM, { x: k ? 0 : .3, y: k ? H - .4 - sw * .14 : H + .22, z: k ? -wz + .04 : -wz + .06, cast: false, noAO: 1 });
    // lampade a sospensione
    const lp = [], nl = Math.max(2, Math.round(S.cols / 2.2)), rl = Math.max(1, Math.round(S.rows / 2)); this.bulbM = new T.MeshBasicMaterial({ color: '#ffd9a0' }); const lg = [], bg = [];
    for (let i = 0; i < nl; i++) for (let j = 0; j < rl; j++) { const x = (i - (nl - 1) / 2) * (W - 2) / nl, z = (j - (rl - 1) / 2) * (D - 2) / rl; if (!sp) { lg.push(G.pendant().translate(x, H - .9, z)); bg.push(new T.SphereGeometry(.12, 12, 8).translate(x, H - .98, z)) } lp.push([x, z]) }
    if (lg.length) { add(M(lg), this.vm, { cast: false }); add(G.M(bg), this.bulbM, { cast: false }) }
    this.lamps.forEach((l, i) => { const p = lp[Math.floor((i + .5) * lp.length / 4)]; l.position.set(p[0], H - 1.4, p[1]); l.distance = 10 + W * .5 });
    // oggetti di scena
    const pr = [G.plant().scale(1.4, 1.4, 1.4).translate(wx - .8, 0, -wz + .8), G.plant().translate(-wx + .6, 0, wz - .6)];
    const cs = (x, y, z, r = 0) => pr.push(G.carton().rotateY(r).translate(x, y, z)); const cx = wx - .75; cs(cx, 0, wz - .7); cs(cx - .55, 0, wz - .65, .2); cs(cx - .1, .42, wz - .7, .5); if (k > 1) for (let i = 0; i < 8; i++) cs(cx - (i % 2) * .55, Math.floor(i / 4) * .42, 1 + (i >> 1) % 2 * .6);
    pr.push(G.cat().translate(cx - .1, .84, wz - .7)); add(M(pr));
    if (sp) {
      const tr = []; for (let i = 0; i < 4; i++) tr.push(P(box(W * .9, .22, .22), '#8d8a99', { y: -1 - (i % 2) * 1.6, z: (i < 2 ? -1 : 1) * D * .3, m: .8, r: .35 })); for (let i = 0; i < 14; i++) tr.push(P(box(.14, 1.9, .14), '#8d8a99', { x: (i - 6.5) * W * .065, y: -1.8, z: -D * .3, rz: i % 2 ? .6 : -.6, m: .8 }), P(box(.14, 1.9, .14), '#8d8a99', { x: (i - 6.5) * W * .065, y: -1.8, z: D * .3, rz: i % 2 ? .6 : -.6, m: .8 }));
      for (const q of [-1, 1]) { tr.push(P(box(8, .2, .2), '#8d8a99', { x: q * (wx + 4), y: -.6, m: .8 })); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) tr.push(P(box(3.6, .06, 2.5, .02), '#2c3b8f', { x: q * (wx + 5 + j * 3.75), y: -.6, z: (i - 2.5) * 2.65, r: .2, m: .7 })) } add(M(tr));
      const pl = add(new T.SphereGeometry(70, 96, 64), new T.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 n,p;void main(){p=normalize(position);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t;varying vec3 n,p;float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5);}float ns(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 q){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(q);q=q*2.03+7.;a*=.5;}return s;}
        void main(){float e=fb(p*3.2+2.);vec3 c=mix(vec3(.02,.12,.24),vec3(.04,.33,.42),smoothstep(.3,.5,e));c=mix(c,mix(vec3(.55,.4,.22),vec3(.2,.34,.16),fb(p*9.)),smoothstep(.5,.54,e));float cl=smoothstep(.5,.72,fb(p*5.+vec3(t*.01,0.,t*.006)));c=mix(c,vec3(.95),cl*.85);float l=max(0.,dot(p,normalize(vec3(.5,.75,.6))));float rim=pow(1.-max(0.,n.z),3.);gl_FragColor=vec4(c*(.12+l*1.1)+vec3(.25,.6,1.)*rim*.9*(.3+l),1.);}` }), { x: -30, y: -88, z: -45, cast: false, noAO: 1 }); pl.receiveShadow = false; this.planet = pl;
    } else {
      this.planet = null;
      this.gndM = new T.MeshStandardMaterial({ color: ['#d9a27c', '#d9a27c', '#cf9a80', '#c49788'][k], roughness: .95 }); const gd = add(new T.CircleGeometry(170, 64).rotateX(-Math.PI / 2), this.gndM, { y: -.42, cast: false });
      const rz = wz + 4.4; add(new T.PlaneGeometry(340, 4.6).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#57505f', roughness: .9 }), { y: -.4, z: rz, cast: false }); const ds = []; for (let i = -40; i < 40; i++) ds.push(P(new T.PlaneGeometry(1.5, .12), '#f7ead8', { rx: -Math.PI / 2, x: i * 3.4, z: rz, y: -.385 })); for (const q of [-2.5, 2.5]) ds.push(P(box(340, .14, .3, 0), '#efe0cd', { z: rz + q, y: -.36 })); add(M(ds), this.vm, { cast: false });
      const tm = this.im(G.tree(), this.vm, 46); this.sc.remove(tm); g.add(tm); const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); for (let i = 0, n = 0; n < 46 && i < 400; i++) { const a = hash(i, 1) * 6.283, r = Math.max(wx, wz) + 3.5 + hash(i, 2) * 34, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z - rz) < 4 || (Math.abs(x) < wx + 2.5 && Math.abs(z) < wz + 2.5) || (z > rz && z < rz + 12 && Math.abs(x) < wx + 6)) continue; const sc = .8 + hash(i, 3) * .9; m4.compose(new T.Vector3(x, -.42, z), q.setFromAxisAngle(up, a * 9), new T.Vector3(sc, sc, sc)); tm.setMatrixAt(n++, m4); tm.count = n }
    }
    // luce e inquadratura
    const R = Math.hypot(W, D) / 2 + 3, c = this.sun.shadow.camera; Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 140 }); c.updateProjectionMatrix();
    this.sc.fog = sp ? null : new T.Fog('#fff', 60 + W, 175); this.frame(); this.botS = []; this.fly = [];
  }
  frame() {
    const p = this.pad || { r: 0, b: 0, l: 0 }, ap = Math.min(1.35, ((this.w || 1) - p.r - p.l * .7) / ((this.h || 1) - p.b)), z = (this.h || 1) / ((this.h || 1) - p.b), v = new T.Vector3(.66, .74, 1).normalize(), d = Math.max(this.W / ap, this.D * .95, 6.5) * 1.95 * z + 3.4; this.ctl.target.set(0, .9, .2); this.cam.position.copy(v).multiplyScalar(d).add(this.ctl.target); this.ctl.minDistance = 5; this.ctl.maxDistance = d * 1.45; this.ctl.update(); this.off();
  }
  // il pannello copre un lato: sposta il centro ottico
  off() { const w = this.w || 1, h = this.h || 1, p = this.pad || { r: 0, b: 0, l: 0 }; this.cam.setViewOffset(w, h, (p.r - p.l) / 2, p.b / 2, w, h) }
  post() {
    const rt = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, samples: 4 }), c = this.comp = new EffectComposer(this.r, rt); c.addPass(new RenderPass(this.sc, this.cam));
    const g = this.ao = new GTAOPass(this.sc, this.cam, 8, 8); g.updateGtaoMaterial({ radius: .55, distanceExponent: 1.4, thickness: 1, scale: 1.25, samples: 12 }); g.updatePdMaterial({ radius: 6, samples: 8 }); g.blendIntensity = .95;
    g._overrideVisibility = function () { this._visibilityCache ??= []; this.scene.traverseVisible(o => { if (o.isPoints || o.isLine || o.userData.noAO) this._visibilityCache.push(o) }); this._visibilityCache.forEach(o => o.visible = false) }; g._restoreVisibility = function () { this._visibilityCache.forEach(o => o.visible = true); this._visibilityCache.length = 0 };
    c.addPass(g); this.bloom = new UnrealBloomPass(new T.Vector2(8, 8), .34, .5, 1.45); c.addPass(this.bloom); c.addPass(new OutputPass()); this.gr = new ShaderPass(GRADE); c.addPass(this.gr);
  }
  quality(q) { this.q = q; this.ao.enabled = q > 1; this.bloom.enabled = q > 0; this.gr.uniforms.tilt.value = q > 0 ? 1 : 0; this.r.shadowMap.autoUpdate = q > 0; this.sun.shadow.needsUpdate = true; this.resize() }
  resize() { const e = this.cv.parentElement, w = this.w = Math.max(2, e.clientWidth), h = this.h = Math.max(2, e.clientHeight), pr = Math.min(devicePixelRatio, [1, 1.25, 1.5, 2][this.q]); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.comp.setPixelRatio(pr); this.comp.setSize(w, h); this.gr.uniforms.asp.value = w / h; const f = this.cam.aspect; this.cam.aspect = w / h; this.off(); if (Math.abs(f - w / h) > .25) this.frame() }
  input() {
    const c = this.cv; let d = null; const at = e => { const b = c.getBoundingClientRect(); this.ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), this.cam); let bi = -1, bd = 1e9; const bx = new T.Box3(), p = new T.Vector3(), h = new T.Vector3(); for (let i = 0; i < this.cols * this.rows; i++) { this.pos(i, p); const l = this.sim.s.slots[i]; bx.min.set(p.x - .85, 0, p.z - .75); bx.max.set(p.x + .85, l ? 2.4 : .05, p.z + .75); if (this.ray.ray.intersectBox(bx, h)) { const q = h.distanceTo(this.cam.position); if (q < bd) { bd = q; bi = i } } } return bi };
    c.addEventListener('pointermove', e => { this.hover = at(e); c.style.cursor = this.hover >= 0 ? 'pointer' : 'grab' }); c.addEventListener('pointerleave', () => this.hover = -1);
    c.addEventListener('pointerdown', e => d = [e.clientX, e.clientY, e.button]); c.addEventListener('pointerup', e => { if (d && d[2] === 0 && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 6) this.onpick?.(at(e)); d = null }); c.addEventListener('contextmenu', e => e.preventDefault());
  }
  screen(i, y = 2.2) { const v = this.pos(i).setY(y).project(this.cam); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, ok: v.z < 1 } }
  burst(i, c, n = 9) { const p = this.pos(i); for (let k = 0; k < n && this.bit.length < 260; k++) this.bit.push({ x: p.x, y: 1.4, z: p.z, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 3, vz: (Math.random() - .5) * 3, l: 1.1, r: Math.random() * 6, c }) }
  deliver(sh, m) {
    const n = 7, from = sh === 2 ? [this.W / 2 - 1.4, 2, this.D / 2 - 1.2] : [0, .9, this.D / 2 + 3]; for (let i = 0; i < n && this.fly.length < 70; i++) { const s = this.shelf[Math.floor(Math.random() * this.shelf.length)]; this.fly.push({ a: from, b: [s[0], s[1], s[2] + .3], t: -i * .1 }) } this.fx.push({ sh, t: 0 });
  }
  daylight(dt) {
    this.day = (this.day + dt / 260) % 1; const d = this.day, sp = this.site === 4; let i = 0; while (DAY[i + 1][0] < d) i++; const A = DAY[i], B = DAY[i + 1], f = (d - A[0]) / (B[0] - A[0]), L = (k) => A[k] + (B[k] - A[k]) * f, C = (c, k) => c.set(A[k]).lerp(new T.Color(B[k]), f);
    const u = this.sky.material.uniforms; if (sp) { u.a.value.set('#07060f'); u.b.value.set('#171130'); u.sp.value = 1 } else { C(u.a.value, 1); C(u.b.value, 2); u.sp.value = 0 }
    C(this.sun.color, 3); this.sun.intensity = sp ? 3.2 : L(4); if (sp) this.sun.color.set('#fff3e2'); const a = sp ? 1 + Math.sin(this.t * .02) * .4 : (d - .5) * 2.4 + .75; this.sun.position.set(Math.sin(a) * 34, 38 + Math.cos((d - .5) * 6.283) * 6, 30); this.hemi.intensity = sp ? .55 : L(5) * .8; this.sc.environmentIntensity = sp ? .45 : .14 + L(5) * .3; if (this.sc.fog) this.sc.fog.color.copy(u.b.value);
    const lp = this.night = sp ? .55 : L(6), big = .5 + this.W / 22; for (const l of this.lamps) l.intensity = lp * 11 * big; this.bulbM.color.set('#ffd9a0').multiplyScalar(.6 + lp * 3.4); this.signM.color.set('#ff5a1f').multiplyScalar(.95 + lp * 1.5); this.winM.color.copy(u.b.value).multiplyScalar(sp ? 1 : .8 + (1 - lp) * .5); this.hemi.color.copy(u.a.value).lerp(new T.Color('#fff'), .35); this.r.toneMappingExposure = .7 + lp * .14;
  }
  update(dt) {
    const s = this.sim.s; this.t += dt; if (this.site !== s.site) this.buildSite(); this.daylight(dt);
    const m = this._m ??= new T.Matrix4(), q = this._q ??= new T.Quaternion(), p = this._p ??= new T.Vector3(), v = this._v ??= new T.Vector3(), sc = this._s ??= new T.Vector3(1, 1, 1), up = this._u ??= new T.Vector3(0, 1, 0), col = this._c ??= new T.Color(), e = this._e ??= new T.Euler(), I = this._i ??= new T.Quaternion();
    const set = (im, x, y, z, S = 1, rot = I) => { m.compose(v.set(x, y, z), rot, sc.set(S, S, S)); im.setMatrixAt(im.count++, m); return im.count - 1 };
    const all = [...this.tier.flatMap(t => Object.values(t).filter(Boolean)), ...this.prod, this.spag, this.flag, this.rim, this.coil, this.bots, this.bits, this.cart, this.pads]; for (const x of all) x.count = 0;
    const n = this.cols * this.rows; this.pop ??= []; let first = 0;
    for (let i = 0; i < n; i++) {
      this.pos(i, p); const l = s.slots[i]; if (!l) { if (first++ < 3 || i === this.hover) set(this.pads, p.x, .015, p.z); this.pop[i] = null; continue }
      const T0 = this.tier[l.t], g = this.geo[l.t], k = g.s, pg = this.pg[l.p]; let a = this.pop[i]; if (!a || a.t !== l.t) a = this.pop[i] = { t: l.t, a: a === undefined ? 1 : 0, hx: 0, hz: 0, by: 0 }; a.a = Math.min(1, a.a + dt * 2.4); const S = a.a < 1 ? 1 + Math.sin(a.a * 9) * (1 - a.a) * .22 - (1 - a.a) ** 3 : 1;
      const pr = l.st === 'print', H = pg.userData.h * .95 * k, gr = pr ? l.pr : l.st === 'ready' ? 1 : l.st === 'fail' ? l.pr * .6 : 0, y = G.BED * k, ph = this.t * 5 + i * 1.7;
      const tx = pr ? Math.sin(ph) * .24 + Math.sin(ph * 2.7) * .07 : -.44, tz = pr ? Math.cos(ph * .83) * .22 : g.box ? -.34 : .28, ty = pr ? gr * H : l.st === 'wait' ? .1 : H + .12, f = 1 - Math.exp(-dt * (pr ? 14 : 5)); a.hx += (tx - a.hx) * f; a.hz += (tz - a.hz) * f; a.by += (ty - a.by) * f;
      const bz = g.box ? 0 : a.hz * k, gy = y + a.by + .23 * k, gz = g.box ? a.hz * k - .1 * k : -.1 * k, sh = l.st === 'fail' ? Math.sin(this.t * 40) * .008 : 0;
      set(T0.body, p.x + sh, 0, p.z, S); set(T0.beam, p.x, gy * S, p.z + gz, S); set(T0.head, p.x + a.hx * k, gy * S, p.z + gz + .02, S); set(T0.bed, p.x, (y - .03) * S, p.z + bz, S); T0.glass && set(T0.glass, p.x, 0, p.z, S);
      const bl = .5 + .5 * Math.sin(this.t * 6); T0.led.setColorAt(set(T0.led, p.x, 0, p.z, S), pr ? (l.u > .7 ? col.set('#ff9a1a').multiplyScalar(.6 + bl) : col.set('#fff1dc').multiplyScalar(1 + this.night * 1.1)) : l.st === 'ready' ? col.set('#36d98a').multiplyScalar(1 + bl * 1.6) : l.st === 'fail' ? col.set('#ff2338').multiplyScalar(.6 + bl * 3) : l.dry ? col.set('#ffab1a').multiplyScalar(.5 + bl * 1.6) : col.set('#998'));
      const jc = jobColor(l, i);
      if (gr > .002 && l.st !== 'fail') { const P0 = this.prod[l.p], hop = l.st === 'ready' ? Math.abs(Math.sin(this.t * 3 + i)) * .035 : 0, id = set(P0, p.x, y + .005 + hop, p.z + bz, .95 * k); const A = P0.geometry.attributes.aGrow; A.setXY(id, gr >= 1 ? 9 : gr * pg.userData.h, l.p === 7 ? .95 : 0); A.needsUpdate = true; P0.setColorAt(id, col.set(jc)) }
      if (l.st === 'fail') this.spag.setColorAt(set(this.spag, p.x, y, p.z + bz, 1.15 * k), col.set(jc));
      if (l.sp) { q.setFromAxisAngle(up, this.t + i); this.flag.setColorAt(set(this.flag, p.x + (g.box ? .52 : .55) * k, (g.box ? g.top - .12 : 1.98) * k * S, p.z + (g.box ? .5 : -.12) * k, k * S, q), col.set(SPECS[l.sp].c)); }
      // bobina in cima, che gira mentre stampa
      q.setFromEuler(e.set(0, 0, pr ? -this.t * 1.4 : i)); const X = p.x + (g.box ? -.3 : -.4) * k, Y = g.top + (g.box ? .17 : .22) * k; set(this.rim, X, Y * S, p.z - .12 * k, k * S, q); this.coil.setColorAt(set(this.coil, X, Y * S, p.z - .12 * k, k * S, q), col.set(jc));
    }
    // scaffali: ogni fila mostra le scorte
    const ms = [0, 1, 2, 3, 4].filter(j => s.stock[j] > .01), per = Math.floor(this.shelf.length / Math.max(1, ms.length)); q.identity(); ms.forEach((j, z) => { const c = Math.ceil(Math.min(1, s.stock[j] / cap(s)) * per); for (let i = 0; i < c && this.rim.count < 418; i++) { const h = this.shelf[z * per + i]; set(this.rim, h[0], h[1], h[2], 1); this.coil.setColorAt(set(this.coil, h[0], h[1], h[2], 1), col.set(j === 0 ? PAL[0][i % 6] : MATS[j].c)) } });
    this.robots(dt, set, q, up); q.identity(); this.people(dt);
    for (let i = this.bit.length; i--;) { const b = this.bit[i]; b.l -= dt; if (b.l <= 0) { this.bit.splice(i, 1); continue } b.vy -= 11 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .05) { b.y = .05; b.vy *= -.4 } q.setFromEuler(e.set(b.r + this.t * 4, b.r, 0)); this.bits.setColorAt(set(this.bits, b.x, b.y, b.z, Math.min(1, b.l * 2), q), col.set(b.c)) }
    for (let i = this.fly.length; i--;) { const b = this.fly[i]; b.t += dt * 1.15; if (b.t >= 1) { this.fly.splice(i, 1); continue } if (b.t < 0) continue; const t = ease(b.t); q.setFromAxisAngle(up, b.t * 4); set(this.cart, b.a[0] + (b.b[0] - b.a[0]) * t, b.a[1] + (b.b[1] - b.a[1]) * t + Math.sin(t * Math.PI) * 2.6, b.a[2] + (b.b[2] - b.a[2]) * t, 1 - t * .35, q) }
    this.traffic(dt);
    for (const x of all) { x.visible = x.count > 0; x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true }
    const h = this.hover >= 0 ? this.hover : this.picked ?? -1; this.sel.visible = h >= 0 && !!s.slots[h]; if (this.sel.visible) { this.pos(h, this.sel.position); this.sel.position.y = .03; this.sel.scale.setScalar(1 + Math.sin(this.t * 5) * .03) }
    if (this.planet) { this.planet.rotation.y = this.t * .006; this.planet.material.uniforms.t.value = this.t }
    this.ctl.update(); const c = this.ctl.target, lx = this.W / 2, lz = this.D / 2; c.x = T.MathUtils.clamp(c.x, -lx, lx); c.z = T.MathUtils.clamp(c.z, -lz, lz); c.y = T.MathUtils.clamp(c.y, 0, 3); this.gr.uniforms.t.value = this.t % 7; this.sky.position.copy(this.cam.position);
  }
  robots(dt, set, q, up) {
    const s = this.sim.s; if (!s.up.col) return; const n = [2, 3, 5, 8, 10][s.site], ax = -this.W / 2 + 1.05, lane = j => this.pos(j * this.cols).z + 1.42;
    while (this.botS.length < n) { const j = this.botS.length % this.rows; this.botS.push({ x: ax + this.botS.length * .1, z: lane(j), path: [], w: this.botS.length * .5, a: 0 }) }
    for (const b of this.botS) {
      if (b.w > 0) b.w -= dt; else if (!b.path.length) { const j = Math.floor(Math.random() * this.rows), c = Math.floor(Math.random() * this.cols); b.path = Math.abs(b.z - lane(j)) > .1 ? [[ax, b.z], [ax, lane(j)], [this.pos(c).x, lane(j)]] : [[this.pos(c).x, b.z]] }
      else { const [x, z] = b.path[0], dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz), st = dt * 2.3; if (d < st) { b.x = x; b.z = z; b.path.shift(); if (!b.path.length) b.w = .5 + Math.random() } else { b.x += dx / d * st; b.z += dz / d * st; let ta = Math.atan2(dx, dz) - b.a; ta = Math.atan2(Math.sin(ta), Math.cos(ta)); b.a += ta * Math.min(1, dt * 9) } }
      q.setFromAxisAngle(up, b.a); set(this.bots, b.x, 0, b.z, 1, q);
    }
  }
  people(dt) {
    const s = this.sim.s, ax = -this.W / 2 + 1.5, lane = j => this.pos(j * this.cols).z + 1.42; this.crewSite ??= -1; if (this.crewSite !== this.site) { this.crewSite = this.site; for (const k in this.crew) this.crew[k].x = null }
    for (const id in this.crew) {
      const b = this.crew[id], on = s.team.includes(id); b.m.visible = on; if (!on) { b.x = null; continue } if (b.x === null) { b.x = ax; b.z = lane(this.rows - 1); b.path = [] }
      let mv = 0; if (b.w > 0) b.w -= dt; else if (!b.path.length) { const j = Math.floor(Math.random() * this.rows), x = this.pos(Math.floor(Math.random() * this.cols)).x + .3; b.path = [[ax, b.z], [ax, lane(j) + .2], [x, lane(j) + .2]] }
      else { const [x, z] = b.path[0], dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz), st = dt * 1.5; if (d < st) { b.x = x; b.z = z; b.path.shift(); if (!b.path.length) { b.w = 2 + Math.random() * 5; b.ta = Math.PI } } else { b.x += dx / d * st; b.z += dz / d * st; b.ta = Math.atan2(dx, dz); mv = 1 } }
      const e = Math.atan2(Math.sin((b.ta || 0) - b.a), Math.cos((b.ta || 0) - b.a)); b.a += e * Math.min(1, dt * 8); b.wk += dt * (mv ? 10 : 2); b.m.position.set(b.x, mv ? Math.abs(Math.sin(b.wk)) * .07 : Math.sin(b.wk) * .008, b.z); b.m.rotation.set(0, b.a, mv ? Math.sin(b.wk) * .06 : 0);
    }
    const a = s.riv.act ? 1 : 0; this.spyA += (a - this.spyA) * (1 - Math.exp(-dt * 1.6)); this.spy.visible = this.spyA > .01; const t = this.t * .5, u = 1 - this.spyA; this.spy.position.set(Math.sin(t) * this.W * .3 - u * 30, this.H + .6 + u * 16 + Math.sin(this.t * 3) * .12, Math.cos(t * .8) * this.D * .22); this.spy.rotation.set(.12, t + 1.57, Math.sin(this.t * 2) * .1);
  }
  where(id) { const b = this.crew[id]; if (!b?.m.visible) return null; const v = b.m.position.clone(); v.y = 1.75; v.project(this.cam); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h } }
  traffic(dt) {
    for (const f of this.fx) f.t += dt; this.fx = this.fx.filter(f => f.t < 3.5); const rz = this.D / 2 + 3.3, far = 46 + this.W, sp = this.site === 4;
    for (const sh of [0, 1]) { const v = this.vans[sh]; let x = null; const out = this.fx.find(f => f.sh === sh), inn = this.sim.s.orders.filter(o => o.sh === sh).sort((a, b) => a.left - b.left)[0]; if (inn && inn.left < 3.2) x = -far * Math.pow(Math.max(0, inn.left - .3) / 2.9, 2); else if (out) x = far * Math.pow(Math.max(0, out.t - 1.1) / 2.4, 2); v.visible = x !== null; if (v.visible) { v.position.set(x + sh * 5, sp ? -1.2 + Math.sin(this.t * 2) * .15 : -.4 + Math.abs(Math.sin(this.t * 13)) * .02 * Math.min(1, Math.abs(x)), rz + sh * 2.2); v.rotation.y = Math.PI / 2 } }
    let k = 0; const D = [...this.sim.s.orders.filter(o => o.sh === 2 && o.left < 3.6).map(o => o.left / 3.6), ...this.fx.filter(f => f.sh === 2).map(f => -f.t / 3.5)];
    for (const d of this.drones) { const u = D[k]; d.visible = u !== undefined; if (d.visible) { const a = Math.abs(u), e = a * a; d.position.set(this.W / 2 - 1.4 + (u > 0 ? 1 : -.6) * e * 34 + k * .9, 2.5 + a * 13 + Math.sin(this.t * 4 + k) * .08, this.D / 2 - 1.2 + e * 22); d.rotation.set(-a * .3, .5, u * .35) } k++ }
  }
  render() { this.comp.render() }
  // anteprime per i pannelli, disegnate una sola volta con gli stessi modelli del gioco
  thumbs() {
    const sc = new T.Scene(), c = new T.PerspectiveCamera(26, 1, .1, 50), S = 176; sc.environment = this.sc.environment; sc.environmentIntensity = .55; const k = new T.DirectionalLight('#fff', 2.6); k.position.set(3, 5, 4); sc.add(k); const r = this.r, sm = r.shadowMap.enabled; r.shadowMap.enabled = false; r.setPixelRatio(1); r.setSize(S, S, false); r.setClearColor(0, 0);
    const shot = (o, h, d, y) => { sc.add(o); c.position.set(d * .5, y + d * .34, d * .82); c.lookAt(0, y, 0); r.render(sc, c); sc.remove(o); return this.cv.toDataURL('image/png') };
    const pr = this.pg.map((g, i) => { const x = g.clone(); x.setAttribute('aRM', g.attributes.aRM); x.deleteAttribute('aGrow'); const m = new T.Mesh(x, new T.MeshStandardMaterial({ vertexColors: true, color: ['#ff5a1f', '#12a5b8', '#e2447f', '#ffd2a0', '#f4f1ea', '#4a4854', '#4a4854', '#c3cad3'][i], roughness: .4, metalness: i === 7 ? .9 : 0, side: T.DoubleSide })), h = g.userData.h; return shot(m, h, 1.3 + Math.max(h, .5) * 1.5, h * .48) });
    const ti = this.geo.map(g => { const o = new T.Group(); o.add(new T.Mesh(g.body, this.vm)); const b = new T.Mesh(g.bed, this.vm); b.position.y = G.BED * g.s; const w = new T.Mesh(g.beam, this.vm); w.position.set(0, 1.55 * g.s, -.1); const h = new T.Mesh(g.head, this.vm); h.position.copy(w.position); o.add(b, w, h, new T.Mesh(g.led, this.glowM)); return shot(o, 2, 6.4, 1.25) });
    r.shadowMap.enabled = sm; this.resize(); return { pr, ti };
  }
}
