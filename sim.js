// Regole ed economia del gioco. Nessuna grafica qui: gira anche in Node per i test.
export const MATS = [
  { id: 'pla', n: 'PLA', eur: 20, c: '#ff5a1f' },
  { id: 'silk', n: 'PLA Silk', eur: 32, c: '#e2447f' },
  { id: 'petg', n: 'PETG', eur: 45, c: '#12a5b8' },
  { id: 'cf', n: 'Carbonio', eur: 800, c: '#3b3a42' },
  { id: 'ti', n: 'Titanio', eur: 6000, c: '#9aa3ad' },
];
export const PRODS = [
  { n: 'Portachiavi', m: 0, g: 20, t: 6, eur: 3, un: 0 },
  { n: 'Vaso a spirale', m: 0, g: 90, t: 12, eur: 13, un: 160 },
  { n: 'Polpo snodato', m: 1, g: 140, t: 18, eur: 40, un: 3000 },
  { n: 'Lampada onda', m: 2, g: 300, t: 26, eur: 150, un: 5e4 },
  { n: 'Casco spaziale', m: 2, g: 700, t: 36, eur: 620, un: 1.2e6 },
  { n: 'Telaio drone', m: 3, g: 400, t: 44, eur: 2600, un: 6e7 },
  { n: 'Mano bionica', m: 3, g: 600, t: 52, eur: 11000, un: 6e9 },
  { n: 'Ugello razzo', m: 4, g: 1200, t: 60, eur: 60000, un: 1.5e12 },
];
// p = pezzi per piatto, s = velocità
export const TIERS = [
  { n: 'Cubetto', p: 1, s: 1, eur: 38, d: 'Telaio aperto, economica' },
  { n: 'Portale X2', p: 2, s: 1.6, eur: 1500, d: 'Due pezzi per piatto' },
  { n: 'Scatola Pro', p: 4, s: 2.4, eur: 7e4, d: 'Camera chiusa, molto rapida' },
  { n: 'Torre Q', p: 9, s: 3.4, eur: 6e6, d: 'Piatto grande da nove pezzi' },
  { n: 'Titano', p: 20, s: 5, eur: 9e8, d: 'Classe industriale' },
  { n: 'Singolarità', p: 60, s: 7, eur: 4e11, d: 'Stampa più in fretta di quanto pensi' },
];
export const SITES = [
  { n: 'Garage', cols: 3, rows: 2, eur: 0 },
  { n: 'Laboratorio', cols: 5, rows: 3, eur: 9000 },
  { n: 'Capannone', cols: 7, rows: 5, eur: 5e6 },
  { n: 'Gigafactory', cols: 10, rows: 7, eur: 2e10 },
  { n: 'Stazione orbitale', cols: 10, rows: 10, eur: 2e13 },
];
export const SHIPS = [
  { id: 'eco', n: 'Economica', t: 45, k: 1, d: 'prezzo base' },
  { id: 'exp', n: 'Express', t: 15, k: 1.35, d: '+35%' },
  { id: 'dro', n: 'Drone', t: 4, k: 2, d: '+100%' },
];
export const UPS = [
  { id: 'spd', n: 'Ugello ad alto flusso', d: 'Velocità di stampa +25%', eur: 60, k: 3.5 },
  { id: 'brand', n: 'Marchio', d: 'Prezzi di vendita +30%', eur: 110, k: 4.2 },
  { id: 'cap', n: 'Scaffali', d: 'Magazzino filamento ×3', eur: 120, k: 6.5 },
  { id: 'cal', n: 'Calibrazione', d: 'Stampe fallite −25%', eur: 200, k: 3.4, max: 10 },
  { id: 'sup', n: 'Contratto fornitori', d: 'Costo filamento −10%', eur: 600, k: 5, max: 10 },
  { id: 'col', n: 'Robot raccoglitori', d: 'Ritirano da soli i pezzi finiti', eur: 450, k: 1, max: 1 },
  { id: 'ord', n: 'Riordino automatico', d: 'Compra bobine quando scendono sotto il 60%', eur: 5000, k: 1, max: 1 },
  { id: 'eye', n: 'Occhio anti spaghetti', d: 'Pulisce da solo le stampe fallite', eur: 2e4, k: 1, max: 1 },
  { id: 'rep', n: 'Autoreplica', d: 'Le stampanti stampano altre farm: i cloni raddoppiano di continuo, più in fretta a ogni livello', eur: 1.2e5, k: 90, max: 8 },
];
export const GOALS = [
  { t: 'Raccogli 3 stampe finite: cliccaci sopra', ok: s => s.st.col >= 3, r: 15 },
  { t: 'Ordina una bobina di PLA', ok: s => s.st.ord >= 1, r: 20, tab: 'fil' },
  { t: 'Compra la seconda stampante', ok: s => count(s) >= 2, r: 25, tab: 'prn' },
  { t: 'Migliora la velocità', ok: s => s.up.spd >= 1, r: 50, tab: 'upg' },
  { t: 'Compra il progetto del Vaso a spirale', ok: s => s.un[1], r: 80, tab: 'cat' },
  { t: 'Prova una consegna con drone', ok: s => s.st.dro >= 1, r: 100, tab: 'fil' },
  { t: 'Assumi i robot raccoglitori', ok: s => s.up.col, r: 250, tab: 'upg' },
  { t: 'Completa una commessa', ok: s => s.st.job >= 1, r: 500 },
  { t: 'Trasferisciti nel Laboratorio', ok: s => s.site >= 1, r: 2000, tab: 'prn' },
  { t: 'Diversifica: stampa due oggetti diversi insieme', ok: s => new Set(s.slots.filter(Boolean).map(l => l.p)).size > 1, r: 2500, tab: 'cat' },
  { t: 'Assumi la prima persona', ok: s => s.team.length > 0, r: 3000, tab: 'team' },
  { t: 'Attiva il riordino automatico', ok: s => s.up.ord, r: 3000, tab: 'upg' },
  { t: 'Attiva l\'Autoreplica', ok: s => s.up.rep, r: 3e4, tab: 'upg' },
  { t: 'Dai una specialità a una stampante di livello 2', ok: s => s.slots.some(l => l?.sp), r: 1e5 },
  { t: 'Trasferisciti nel Capannone', ok: s => s.site >= 2, r: 8e5, tab: 'prn' },
  { t: 'Arriva a 10 cloni', ok: s => s.clones >= 10, r: 1e7 },
  { t: 'Apri la Gigafactory', ok: s => s.site >= 3, r: 1e9, tab: 'prn' },
  { t: 'Compra il tuo primo rivale', ok: s => s.riv.n > 0, r: 5e9, tab: 'riv' },
  { t: 'Porta la farm in orbita', ok: s => s.site >= 4, r: 5e12, tab: 'prn' },
  { t: 'Registra il tuo primo brevetto', ok: s => s.pat > 0, r: 100, tab: 'pat' },
];
// Persone: ognuna ha un pregio e un difetto veri, che cambiano le regole
export const TEAM = [
  { id: 'agnese', n: 'Agnese', r: 'Tecnica', pay: .05, g: 'Fa manutenzione al doppio della velocità', b: 'Testarda: ignora le stampanti sotto il 50% di usura', c: '#12a5b8', h: '#3a2418', say: ['Questa cinghia canta ancora.', 'Chi ha stretto così questa vite?', 'Sotto il 50% non la tocco.'] },
  { id: 'turi', n: 'Turi', r: 'Tecnico', pay: .02, g: 'Fa manutenzione e costa pochissimo', b: 'Distratto: ogni tanto rovina una stampa', c: '#ffc21a', h: '#1d1b22', say: ['Ops.', 'Era già così quando sono arrivato.', 'Funziona? Allora non tocco più.'] },
  { id: 'priya', n: 'Priya', r: 'Commerciale', pay: .04, g: 'Sposta le stampanti sugli oggetti che rendono di più', b: 'Adora i polpi: ne vuole sempre qualcuno in stampa', c: '#e2447f', h: '#17151d', say: ['Il mercato cambia, noi pure.', 'Un polpo in più non fa male.', 'I vasi stanno calando.'] },
  { id: 'ivo', n: 'Ivo', r: 'Commerciale', pay: .08, g: 'Segue il mercato in tempo reale', b: 'Si fa pagare parecchio', c: '#5b4be0', h: '#d9c7a2', say: ['Vendi ora, spiega dopo.', 'Il mio tempo costa. Anche questo.', 'Prezzi freschi di giornata.'] },
  { id: 'samira', n: 'Samira', r: 'Comunicazione', pay: .04, g: 'Conquista quota di mercato di continuo', b: 'Dice sì a tutti: accetta ogni commessa', c: '#ff5a1f', h: '#4a2430', say: ['Certo che lo facciamo!', 'Il video del polpo sta girando.', 'Ho detto di sì, poi vediamo.'] },
  { id: 'leo', n: 'Leo', r: 'Comunicazione', pay: .02, g: 'Conquista quota a poco prezzo', b: 'Ogni tanto fa una gaffe e ne perde un po\'', c: '#8b5cf0', h: '#b5512a', say: ['Forse non dovevo pubblicarlo.', 'Era ironico, giuro.', 'Nuovo post, nuovo guaio.'] },
  { id: 'nerea', n: 'Nerea', r: 'Magazzino', pay: .04, g: 'Consegne più rapide del 35%', b: 'Ordina sempre qualcosa in più: filamento +5%', c: '#14784a', h: '#e8b04a', say: ['Il furgone è già qui.', 'Ho preso anche le merendine.', 'Scaffale tre, fila due.'] },
  { id: 'otto', n: 'Otto', r: 'Magazzino', pay: .03, g: 'Contratta: filamento −15%', b: 'Se la prende comoda: consegne più lente del 15%', c: '#a8705a', h: '#9aa3ad', say: ['Con calma si spende meno.', 'Ho strappato un altro sconto.', 'Prima il caffè.'] },
];
export const RIVALS = [
  { n: 'Plastica Lampo', b: 'Dario Lampo', d: 'Vende a meno di quanto spende e non sa ancora di esserne orgoglioso.' },
  { n: 'Filo Nero', b: 'Contessa Bruna', d: 'Compra tutto il filamento che trova, anche solo per non lasciarlo a te.' },
  { n: 'Ondastampa', b: 'I gemelli Riva', d: 'Uno abbassa i prezzi, l\'altro ti ruba i clienti. Non si capisce mai quale.' },
  { n: 'Monolite', b: 'Nessuno sa chi sia', d: 'Nessun volto, nessuna intervista, sessanta capannoni.' },
];
export const SPECS = [null, { n: 'Velocista', d: 'Stampa il 35% più in fretta', c: '#ffc21a' }, { n: 'Perfezionista', d: 'Pezzi pagati +35% e zero spaghetti', c: '#e2447f' }, { n: 'Corazzata', d: 'Resa +70% con PETG, carbonio e titanio', c: '#12a5b8' }];
export const FOCUS = [{ n: 'Crescere', d: 'I cloni raddoppiano il 25% più in fretta' }, { n: 'Produrre', d: 'Resa di tutte le farm +25%' }, { n: 'Risparmiare', d: 'Consumo di filamento −30%' }];
const NAMES = ['Agata', 'Bruno', 'Clelia', 'Dante', 'Elvira', 'Furio', 'Gilda', 'Hugo', 'Irma', 'Jole', 'Kira', 'Livio', 'Mafalda', 'Nino', 'Ofelia', 'Pino', 'Quinta', 'Rosalia', 'Saro', 'Tecla', 'Ugo', 'Vera', 'Walter', 'Zita', 'Alba', 'Berto', 'Cosima', 'Delio', 'Ester', 'Fosca'];
export const nameOf = i => NAMES[i % NAMES.length] + (i >= NAMES.length ? ' ' + (Math.floor(i / NAMES.length) + 1) : '');
export const TSLOT = [1, 2, 3, 4, 6];
const CLIENTS = ['Bottega Nera', 'Studio Marea', 'Liceo Archimede', 'Caffè Zagara', 'Teatro Minimo', 'Officine Etna', 'Libreria Onda', 'Museo del Mare', 'Agenzia Lampo', 'Orto Botanico', 'Radio Scirocco', 'Circolo Vela'];

export const slotsOf = s => SITES[s.site].cols * SITES[s.site].rows;
export const count = s => s.slots.filter(Boolean).length;
const fresh = () => ({
  v: 1, eur: 25, tot: 0, all: 0, site: 0, pat: 0, runs: 0, clones: 1,
  slots: [{ t: 0, p: 0, st: 'wait', pr: 0, j: 0, u: 0, x: 0, sp: 0, nm: 0 }], named: 1, bought: TIERS.map((_, i) => i ? 0 : 1),
  stock: [.2, 0, 0, 0, 0], orders: [], un: PRODS.map((_, i) => !i), def: 0,
  up: Object.fromEntries(UPS.map(u => [u.id, 0])), autoShip: 0,
  mk: { f: PRODS.map(() => 1), h: PRODS.map(() => []), t: 0 }, riv: { on: false, n: 0, q: .5, t: 60, act: null, cd: 0 }, team: [], tt: {}, focus: 0,
  jobs: [], jobT: 40, stars: 0, trend: null, trendT: 90, goal: 0, rate: 0,
  st: { col: 0, ord: 0, dro: 0, job: 0, fail: 0, kg: 0, pcs: 0 }, time: 0, ts: 0,
});
export function load(o) {
  const s = fresh(); if (!o || o.v !== 1) return s;
  Object.assign(s, o); s.up = { ...fresh().up, ...o.up }; s.st = { ...fresh().st, ...o.st };
  // salvataggi della prima versione: le stampanti ricevono nome, esperienza e usura
  if (!o.mk) { let g = o.goal || 0; s.goal = g + (g > 9 ? 2 : 0) + (g > 11 ? 1 : 0) + (g > 14 ? 1 : 0) }
  s.slots.forEach(l => { if (l && l.nm == null) Object.assign(l, { u: 0, x: 0, sp: 0, nm: o.named ? s.named++ : (s._n = (s._n || 0) + 1) - 1 }) }); if (!o.named) s.named = s._n || 1; delete s._n;
  return s;
}
export const patMul = s => 1 + .5 * s.pat;
export const cap = s => 4 * 3 ** s.up.cap;
export const speed = s => 1.25 ** s.up.spd;
export const priceMul = s => 1.3 ** s.up.brand * (1 + .02 * s.stars) * patMul(s);
export const has = (s, id) => s.team.includes(id);
export const act = (s, k) => s.riv.act?.k === k ? s.riv.act : null;
// la tua quota di mercato e i rivali comprati spostano tutti i prezzi
export const rivMul = s => (s.riv.on && s.riv.n < RIVALS.length ? .7 + .6 * s.riv.q : 1) * 1.4 ** s.riv.n;
export const price = (s, p) => PRODS[p].eur * priceMul(s) * s.mk.f[p] * rivMul(s) * (s.trend?.p === p ? 2.5 : 1) * (act(s, 'war')?.p === p ? .55 : 1);
export const wage = s => s.team.reduce((a, id) => a + TEAM.find(t => t.id === id).pay, 0);
export const lvl = l => Math.min(10, Math.floor(Math.log2(1 + (l.x || 0) / 20)));
export const nextLvl = l => 20 * (2 ** (lvl(l) + 1) - 1);
export const matUse = s => s.up.rep && s.focus === 2 ? .7 : 1;
export const shipT = (s, i) => SHIPS[i].t * (has(s, 'nerea') ? .65 : 1) * (has(s, 'otto') ? 1.15 : 1);
export const matPrice = (s, m) => MATS[m].eur * .9 ** s.up.sup * (has(s, 'nerea') ? 1.05 : 1) * (has(s, 'otto') ? .85 : 1) * (act(s, 'hoard')?.m === m ? 1.9 : 1);
export const upCost = (s, u) => u.eur * u.k ** s.up[u.id];
export const tierCost = (s, t) => TIERS[t].eur * 1.17 ** s.bought[t];
export const failP = s => .07 * .75 ** s.up.cal;
// oltre un certo ritmo la velocità diventa pezzi in più, così le stampe restano visibili
export function plate(s, sl) {
  const p = PRODS[sl.p], T = TIERS[sl.t], raw = p.t / (T.s * speed(s) * (1 - .35 * (sl.u || 0)) * (sl.sp === 1 ? 1.35 : 1)), t = Math.max(3.5, raw);
  return { t, n: T.p * (t / raw) * s.clones * (1 + .06 * lvl(sl)) * (sl.sp === 3 && p.m > 1 ? 1.7 : 1) * (s.up.rep && s.focus === 1 ? 1.25 : 1) };
}
export const transit = (s, m) => s.orders.reduce((a, o) => a + (o.m === m ? o.kg : 0), 0);
export const free = (s, m) => Math.max(0, cap(s) - s.stock[m] - transit(s, m));
export const orderCost = (s, m, kg, sh) => kg * matPrice(s, m) * SHIPS[sh].k;
export const doubling = s => s.up.rep ? 480 / 1.4 ** (s.up.rep - 1) / (s.focus === 0 ? 1.25 : 1) : 0;
export const need = (s, m) => s.slots.reduce((a, l) => { if (!l || PRODS[l.p].m !== m) return a; const q = plate(s, l); return a + PRODS[l.p].g / 1000 * matUse(s) * q.n / q.t }, 0);
export const patGain = s => s.tot < 4e15 ? 0 : Math.floor((s.tot / 4e15) ** .3);

// quota della tua produzione dedicata a ogni oggetto; con poche stampanti il mercato assorbe tutto
export function shares(s) {
  const w = PRODS.map(() => 0); let W = 0, n = 0; for (const l of s.slots) if (l) { const k = TIERS[l.t].p * TIERS[l.t].s; w[l.p] += k; W += k; n++ }
  return w.map(x => x / W * Math.min(1, n / 6));
}
export const demand = (s, p) => 1 + .25 * Math.sin(s.time / (55 + p * 9) + p * 2.1 + s.runs);
// la ripartizione che rende di più, usata dai commerciali
export function ideal(s) {
  const n = count(s), c = Math.min(1, n / 6), v = PRODS.map((P, p) => s.un[p] ? (P.eur * priceMul(s) * rivMul(s) * (s.trend?.p === p ? 2.5 : 1) * (act(s, 'war')?.p === p ? .55 : 1) * demand(s, p) - P.g / 1000 * matUse(s) * matPrice(s, P.m) * SHIPS[s.autoShip].k) / P.t : 0);
  let lo = -1e300, hi = Math.max(...v) * 1.35; lo = -hi * 2; let x = [];
  for (let i = 0; i < 60; i++) { const L = (lo + hi) / 2; x = v.map(a => a > 0 ? Math.max(0, (1.35 - L / a) / (2 * c)) : 0); x.reduce((a, b) => a + b, 0) > 1 ? lo = L : hi = L }
  const k = x.map(a => Math.round(a * n)); if (has(s, 'priya') && s.un[2]) k[2] = Math.max(k[2], Math.ceil(n * .1)); return k;
}
export const svcCost = (s, l) => { const q = plate(s, l); return q.n * price(s, l.p) * 1.5 * l.u };
export const svcAll = s => s.slots.reduce((a, l) => a + (l && l.u > .05 ? svcCost(s, l) : 0), 0);
export const adCost = s => Math.max(400, s.rate * 25);
export const hitCost = s => Math.max(300, s.rate * 12);
export const buyRival = s => Math.max(2e4, s.rate * 90);
export const hireCost = s => Math.max(250, s.rate * 30);

export class Sim {
  constructor(o, rnd = Math.random) { this.s = load(o); this.rnd = rnd; this.ev = []; this.inc = 0 }
  emit(k, d = {}) { if (this.ev.length < 400) this.ev.push({ k, ...d }) }
  pay(c) { if (!(this.s.eur >= c)) return false; this.s.eur -= c; return true }
  earn(v) { const s = this.s; s.eur += v; s.tot += v; s.all += v; this.inc += v }
  order(m, kg, sh, auto) {
    const s = this.s; kg = Math.min(kg, free(s, m)); if (kg < .05) return false;
    if (!this.pay(orderCost(s, m, kg, sh))) return false;
    s.orders.push({ m, kg, sh, left: shipT(s, sh), id: ++s.st.ord }); if (sh === 2) s.st.dro++;
    if (!auto) this.emit('order', { sh }); return true;
  }
  // slot libero, altrimenti quello col modello più vecchio
  target(t) {
    const s = this.s, n = slotsOf(s); let b = -1;
    for (let i = 0; i < n; i++) { const l = s.slots[i]; if (!l) return i; if (l.t < t && (b < 0 || l.t < s.slots[b].t)) b = i }
    return b;
  }
  buy(t, at = this.target(t)) {
    const s = this.s; if (at < 0 || !this.pay(tierCost(s, t))) return false;
    const o = s.slots[at]; s.bought[t]++;
    // telaio nuovo, stessa anima: nome, esperienza e specialità restano
    s.slots[at] = { t, p: o ? o.p : s.def, st: 'wait', pr: 0, j: o ? o.j + 1 : 0, u: 0, x: o?.x || 0, sp: o?.sp || 0, nm: o ? o.nm : s.named++ };
    this.emit('buy', { i: at }); return true;
  }
  upgrade(id) {
    const s = this.s, u = UPS.find(x => x.id === id); if (u.max && s.up[id] >= u.max) return false;
    if (!this.pay(upCost(s, u))) return false; s.up[id]++; this.emit('up', { id }); return true;
  }
  unlock(p) { const s = this.s; if (s.un[p] || !this.pay(PRODS[p].un)) return false; s.un[p] = true; this.emit('up', { id: 'prod' }); return true }
  assign(p, i) {
    const s = this.s; if (!s.un[p]) return;
    const set = l => { if (l && l.p !== p) { if (l.st === 'print') s.stock[PRODS[l.p].m] += (l.kg || 0) * (1 - l.pr); if (l.st === 'ready') this.collect(s.slots.indexOf(l)); Object.assign(l, { p, st: 'wait', pr: 0, j: l.j + 1 }) } };
    if (i == null) { s.def = p; s.slots.forEach(set) } else set(s.slots[i]);
  }
  // sposta un decimo delle stampanti verso un oggetto, o via da esso
  shift(p, dir, k) {
    const s = this.s; if (!s.un[p]) return; k ??= Math.max(1, Math.round(count(s) * .1)); const cnt = q => s.slots.filter(l => l?.p === q).length;
    for (; k > 0; k--) {
      const os = PRODS.map((_, i) => i).filter(i => i !== p && s.un[i]); if (!os.length) return;
      const from = dir > 0 ? os.reduce((a, b) => cnt(b) > cnt(a) ? b : a) : p, to = dir > 0 ? p : os.reduce((a, b) => shares(s)[b] * 3 - b < shares(s)[a] * 3 - a ? b : a);
      let i = -1; s.slots.forEach((l, j) => { if (l?.p === from && (i < 0 || (l.st === 'print' ? l.pr : 0) < (s.slots[i].st === 'print' ? s.slots[i].pr : 0))) i = j }); if (i < 0) return; this.assign(to, i);
    }
  }
  service(i) { const s = this.s, l = s.slots[i]; if (!l || !(l.u > 0) || !this.pay(svcCost(s, l))) return false; l.u = 0; this.emit('fix', { i }); return true }
  serviceAll() { this.s.slots.map((l, i) => [l, i]).filter(a => a[0]?.u > .05).sort((a, b) => b[0].u - a[0].u).forEach(a => this.service(a[1])) }
  spec(k, i) { const s = this.s, f = l => { if (l && !l.sp && lvl(l) >= 2) l.sp = k }; i == null ? s.slots.forEach(f) : f(s.slots[i]); this.emit('up', { id: 'spec' }) }
  hire(id) { const s = this.s; if (has(s, id) || s.team.length >= TSLOT[s.site] || !this.pay(hireCost(s))) return false; s.team.push(id); s.tt[id] = 0; this.emit('hire', { id }); return true }
  fire(id) { const s = this.s; s.team = s.team.filter(x => x !== id) }
  ad() { const s = this.s, r = s.riv; if (!r.on || r.cd > 0 || !this.pay(adCost(s))) return false; r.q = Math.min(1, r.q + .07); r.cd = 40; this.emit('up', { id: 'ad' }); return true }
  hit() { const s = this.s, r = s.riv; if (!r.act || !this.pay(hitCost(s))) return false; r.act = null; r.q = Math.min(1, r.q + .03); this.emit('hit'); return true }
  acquire() { const s = this.s, r = s.riv; if (r.q < .85 || r.n >= RIVALS.length || !this.pay(buyRival(s))) return false; this.emit('won', { n: r.n }); r.n++; r.q = .5; r.act = null; r.t = 80; s.st.riv = (s.st.riv || 0) + 1; return true }
  rival(dt) {
    const s = this.s, r = s.riv; if (!r.on) { if (s.site >= 1) { r.on = true; r.t = 45; this.emit('rival', { n: r.n }) } return } if (r.n >= RIVALS.length) return;
    r.cd = Math.max(0, r.cd - dt); r.q = Math.max(.1, r.q - .0006 * (1 + r.n * .4) * dt);
    if (r.act) { if ((r.act.left -= dt) <= 0) { r.act = null; r.t = 45 + this.rnd() * 45 } return }
    if ((r.t -= dt) > 0) return; const c = this.rnd(), sh = shares(s), p = sh.indexOf(Math.max(...sh)), j = s.jobs.findIndex(x => !x.on);
    if (c < .3) { if (j >= 0) { this.emit('steal', { c: s.jobs[j].c }); s.jobs.splice(j, 1) } else this.emit('smear'); r.q = Math.max(.1, r.q - .05); r.t = 45 + this.rnd() * 40 }
    else r.act = c < .68 ? { k: 'war', p, left: 45 } : { k: 'hoard', m: PRODS[p].m, left: 45 }; if (r.act) this.emit('act', r.act);
  }
  work(dt) {
    const s = this.s, T = (id, sec, f) => { if (!has(s, id)) return; s.tt[id] = (s.tt[id] || 0) + dt; if (s.tt[id] >= sec) { s.tt[id] = 0; f() } }, k = 1 + Math.floor(count(s) / 14);
    const fix = (min, n) => s.slots.map((l, i) => [l, i]).filter(a => a[0]?.u > min).sort((a, b) => b[0].u - a[0].u).slice(0, n).forEach(a => this.service(a[1]));
    T('agnese', 3, () => fix(.5, k * 2)); T('turi', 3, () => { fix(.25, k); if (this.rnd() < .05) { const i = s.slots.findIndex(l => l?.st === 'print'); if (i >= 0) { Object.assign(s.slots[i], { st: 'fail', w: 0 }); s.st.fail++; this.emit('fail', { i }); this.emit('say', { id: 'turi', t: 'Ops.' }) } } });
    const bal = n => { const a = ideal(s), c = PRODS.map((_, p) => s.slots.filter(l => l?.p === p).length); for (; n > 0; n--) { let up = -1, dn = -1; a.forEach((x, p) => { if (s.un[p]) { if (x > c[p] && (up < 0 || x - c[p] > a[up] - c[up])) up = p; if (x < c[p] && (dn < 0 || c[p] - x > c[dn] - a[dn])) dn = p } }); if (up < 0 || dn < 0) return; let i = s.slots.findIndex(l => l?.p === dn && l.st !== 'print'); if (i < 0) i = s.slots.findIndex(l => l?.p === dn && l.pr < .4); if (i < 0) return; this.assign(up, i); c[up]++; c[dn]-- } };
    T('priya', 9, () => bal(k)); T('ivo', 3, () => bal(k * 2));
    if (has(s, 'samira')) { if (s.riv.on) s.riv.q = Math.min(1, s.riv.q + .0016 * dt); s.jobs.forEach(j => j.on = true) }
    if (has(s, 'leo')) { s.riv.q = Math.min(1, s.riv.q + .0014 * dt); T('leo', 75, () => { if (this.rnd() < .5) { s.riv.q = Math.max(.1, s.riv.q - .05); this.emit('say', { id: 'leo', t: 'Forse non dovevo pubblicarlo.' }) } }) }
  }
  market(dt) {
    const s = this.s, sh = shares(s), k = 1 - Math.exp(-dt / 22); s.mk.f = s.mk.f.map((f, p) => f + ((1.35 - sh[p]) * demand(s, p) - f) * k);
    if ((s.mk.t += dt) > 4) { s.mk.t = 0; s.mk.h.forEach((h, p) => { h.push(+s.mk.f[p].toFixed(2)); if (h.length > 24) h.shift() }) }
  }
  move() {
    const s = this.s, n = SITES[s.site + 1]; if (!n || !this.pay(n.eur)) return false;
    s.site++; this.emit('site'); return true;
  }
  collect(i) {
    const s = this.s, l = s.slots[i]; if (!l || l.st !== 'ready') return false;
    const v = l.n * price(s, l.p) * (l.sp === 2 ? 1.35 : 1) * (1 - wage(s)); const L0 = lvl(l); l.x = (l.x || 0) + 1; l.u = Math.min(1, (l.u || 0) + .009); if (lvl(l) > L0) this.emit('lvl', { i, l: lvl(l) }); this.earn(v); s.st.col++; s.st.pcs += l.n;
    for (const j of s.jobs) if (j.on && j.p === l.p) j.done += l.n;
    Object.assign(l, { st: 'wait', pr: 0, j: l.j + 1 }); this.emit('sell', { i, v }); return true;
  }
  clean(i) { const l = this.s.slots[i]; if (l?.st !== 'fail') return false; Object.assign(l, { st: 'wait', pr: 0, j: l.j + 1 }); this.emit('clean', { i }); return true }
  accept(k) { const j = this.s.jobs[k]; if (j) j.on = true }
  skip(k) { this.s.jobs.splice(k, 1) }
  prestige() {
    const o = this.s, g = patGain(o); if (!g) return false;
    const f0 = o.slots.filter(Boolean).reduce((a, b) => b.nm < a.nm ? b : a); // la tua prima stampante ti segue
    const s = this.s = fresh(); Object.assign(s.slots[0], { nm: f0.nm, x: f0.x, sp: f0.sp }); Object.assign(s, { pat: o.pat + g, runs: o.runs + 1, all: o.all, goal: o.goal, named: o.named, st: o.st, time: o.time });
    s.eur = 25 * patMul(s); this.emit('site'); return true;
  }
  newJob() {
    const s = this.s, ps = PRODS.map((_, i) => i).filter(i => s.un[i]).slice(-3), p = ps[Math.floor(this.rnd() * ps.length)];
    let r = 0; s.slots.forEach(l => { if (l) { const q = plate(s, { ...l, p }); r += q.n / (q.t + 1) } });
    const q = Math.max(3, Math.ceil(r * (25 + this.rnd() * 35)));
    s.jobs.push({ c: CLIENTS[Math.floor(this.rnd() * CLIENTS.length)], p, q, done: 0, left: 110, tm: 110, on: false, eur: q * price({ ...s, trend: null }, p) * 2 });
  }
  tick(dt) {
    const s = this.s; s.time += dt; this.market(dt); this.rival(dt); this.work(dt);
    for (const o of s.orders) o.left -= dt;
    for (let i = s.orders.length; i--;) if (s.orders[i].left <= 0) { const o = s.orders[i]; s.stock[o.m] += o.kg; s.st.kg += o.kg; s.orders.splice(i, 1); this.emit('deliver', { sh: o.sh, m: o.m, kg: o.kg }) }
    if (s.up.rep) s.clones *= 2 ** (dt / doubling(s));
    s.slots.forEach((l, i) => {
      if (!l) return; const P = PRODS[l.p];
      if (l.st === 'wait') {
        const q = plate(s, l), full = P.g / 1000 * matUse(s) * q.n; let kg = full;
        // se manca filamento per il piatto intero, stampa quello che può
        if (s.stock[P.m] < kg) kg = s.stock[P.m] >= Math.min(full, P.g / 1000 * matUse(s)) ? s.stock[P.m] : 0;
        if (!kg) { l.dry = true; return }
        s.stock[P.m] -= kg; l.dry = false; l.st = 'print'; l.pr = 0; l.kg = kg; l.n = q.n * kg / full;
        l.bad = s.st.col > 5 && l.sp !== 2 && this.rnd() < failP(s) * (1 + 4 * (l.u || 0)) ? .3 + this.rnd() * .5 : 0;
      } else if (l.st === 'print') {
        l.pr += dt / plate(s, l).t;
        if (l.bad && l.pr >= l.bad) { l.st = 'fail'; l.w = 0; s.st.fail++; this.emit('fail', { i }) }
        else if (l.pr >= 1) { l.pr = 1; l.st = 'ready'; l.w = 0; this.emit('ready', { i }) }
      } else { l.w = (l.w || 0) + dt; if (l.st === 'ready' && s.up.col && l.w > .6) this.collect(i); if (l.st === 'fail' && s.up.eye && l.w > 1.5) this.clean(i) }
    });
    if (s.up.ord) for (let m = 0; m < 5; m++) {
      const n = need(s, m); if (!n || s.stock[m] + transit(s, m) > cap(s) * .6) continue;
      this.order(m, Math.min(free(s, m), s.eur * .4 / (matPrice(s, m) * SHIPS[s.autoShip].k)), s.autoShip, true);
    }
    // mai bloccati: se non resta più nulla arriva un campione gratuito
    if (s.eur < matPrice(s, 0) && !s.orders.length && s.slots.every(l => !l || (l.st === 'wait' && l.dry))) { s.stock[0] += .3; this.assign(0); this.emit('gift') }
    if (s.st.col > 12) {
      s.jobT -= dt; if (s.jobT <= 0) { s.jobT = 35 + this.rnd() * 30; if (s.jobs.length < 3) { this.newJob(); this.emit('job') } }
      s.trendT -= dt; if (s.trendT <= 0) {
        if (s.trend) { s.trend = null; s.trendT = 60 + this.rnd() * 60 }
        else { const ps = PRODS.map((_, i) => i).filter(i => s.un[i]).slice(-3); s.trend = { p: ps[Math.floor(this.rnd() * ps.length)] }; s.trendT = 45; this.emit('trend', { p: s.trend.p }) }
      }
    }
    for (let i = s.jobs.length; i--;) {
      const j = s.jobs[i]; j.left -= dt;
      if (j.done >= j.q) { this.earn(j.eur); s.stars++; s.st.job++; if (s.riv.on) s.riv.q = Math.min(1, s.riv.q + .04); s.jobs.splice(i, 1); this.emit('jobok', { v: j.eur, c: j.c }) }
      else if (j.left <= 0) { s.jobs.splice(i, 1); if (j.on) this.emit('jobno', { c: j.c }) }
    }
    const g = GOALS[s.goal]; if (g && g.ok(s)) { s.goal++; this.earn(g.r); this.emit('goal', { t: g.t, v: g.r }) }
    const a = 1 - Math.exp(-dt / 8); s.rate += (this.inc / dt - s.rate) * a; this.inc = 0;
  }
  offline(sec) {
    const s = this.s; if (!(s.up.col && s.up.ord) || sec < 60) return 0;
    const v = s.rate * Math.min(sec, 8 * 3600) * .5; this.earn(v); this.inc = 0; return v;
  }
}
const SUF = ['', ' mila', ' Mln', ' Mld', ' Bln', ' Brd', ' Trl', ' Trd', ' Qdl', ' Qdd'];
export function num(v, d = 2) {
  if (!isFinite(v)) return '∞'; if (v < 1000) return v.toLocaleString('it-IT', { maximumFractionDigits: v < 100 ? d : 0 });
  if (v < 1e4) return Math.floor(v).toLocaleString('it-IT', { useGrouping: 'always' });
  const e = Math.floor(Math.log10(v) / 3 + 1e-9); if (e >= SUF.length) return v.toExponential(2).replace('.', ',').replace('e+', 'e');
  const x = v / 1000 ** e; return x.toLocaleString('it-IT', { maximumFractionDigits: x < 10 ? 2 : x < 100 ? 1 : 0 }) + SUF[e];
}
export const eur = v => '€' + (v < 10 && v % 1 ? v.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : num(v, 0));
export const kg = v => v < 1 ? num(v * 1000, 0) + ' g' : v < 1000 ? num(v, 1) + ' kg' : num(v / 1000, 1) + ' t';
