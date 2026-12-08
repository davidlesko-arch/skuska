// Obnova a prístavba rodinného domu – Prešov, Lúčna (k.ú. Nižná Šebastová). Podklad: PD Ing. arch. Radoslav Seman, 07/2026, výkresy 5–13.
// Súradnice v metroch: x zľava doprava podľa pôdorysu (0–9,885 + schodisková prístavba do 11,35), z zhora nadol (0–10,04).
import { H, V } from './engine.js';

const T = .5, W = 9.885, Dp = 10.04, XI = W - T, ZI = Dp - T, FH = 3.0, HH = 2.65;
const WX = 11.35, WZ0 = 1.05, WZ1 = 4.03, SN = 1.425, SS = 3.655;       // prístavba schodiska
const TAN = Math.tan(40 * Math.PI / 180), KNEE = 1.3, Y3 = 2 * FH, HA = 2.6;
const E = (o) => ({ ext: 1, out: o });
const win = (a, w, o = {}) => ({ a, w, k: 'win', sill: .95, head: 2.4, ...o });
const hi = (a, w = .75) => win(a, w, { sill: 1.6, head: 2.35, n: 1 });
const fr = (a, w, o = {}) => ({ a, w, k: 'french', head: 2.35, ...o });
const door = (a, w = .8, o = {}) => ({ a, w, k: 'door', ...o });
const ent = (a, o = {}) => ({ a, w: .9, k: 'door', mat: 'entry', ...o });
const open = (a, w, o = {}) => ({ a, w, k: 'open', head: 2.2, ...o });

const P = [[0, 0], [8.13, 0], [8.13, WZ0], [WX, WZ0], [WX, WZ1], [W, WZ1], [W, Dp], [0, Dp]];
const VOID = [7.98, SN, 10.975, SS];
const R = FH / 18;
const flightB = [
  { x: 9.96, z: 2.54, dir: [1, 0], n: 1, w: 2.2, tread: 1.01, i0: 8, rise: R },
  { x: 9.96, z: 1.96, dir: [-1, 0], n: 9, w: 1.05, tread: .22, i0: 9, rise: R },
];
const stairs1 = [
  { x: 8.55, z: WZ1, dir: [0, -1], n: 2, w: .7, tread: .19, i0: 0, rise: R, solid: 1 },
  { x: 8.55, z: SS, dir: [0, -1], n: 1, w: .7, tread: 1.07, i0: 2, rise: R, solid: 1 },
  { x: 8.9, z: 3.12, dir: [1, 0], n: 5, w: 1.05, tread: .212, i0: 3, rise: R }, ...flightB,
];
const stairs2 = [{ x: 7.98, z: 3.12, dir: [1, 0], n: 8, w: 1.05, tread: .2475, i0: 0, rise: R }, ...flightB];
const narrow = [1.72, 2.37, 3.02].map(a => win(a, .35, { sill: .4, head: 2.6, n: 1 }));
const wing = (south) => [
  H(8.13, WX, WZ0, .375, [], E(-1)), V(SN, SS, 10.975, .375, narrow, E(1)), H(W, WX, SS, .375, [], E(1)), south,
];

/* ---------- 1. NP – byt č. 1 (85,7 m²) + sklady v prístavbe ---------- */
const AH = { h: 2.4 };
const walls1 = [
  H(0, 8.13, 0, T, [hi(1.1), hi(3.7), hi(5.4, .55), hi(6.6, .55)], E(-1)), V(0, WZ0, 7.63, .5, [], E(1)),
  V(T, ZI, 0, T, [win(4.4, 1.5, { head: 2.45 }), win(6.26, 2.1, { head: 2.45, n: 3 })], E(-1)),
  H(0, W, ZI, T, [hi(3.46, 1.0)], E(1)),
  V(WZ1, ZI, XI, T, [{ a: 4.45, w: .9, k: 'entry', head: 2.1 }, fr(7.0, 2.1, { n: 2 })], E(1)),
  ...wing(H(8.13, W, SS, .375, [open(8.2, .7)])),
  V(T, ZI, 4.81, .375, [door(2.9), door(4.6), open(6.5, 1.0)]), H(T, 4.81, 3.8, .1), H(T, 4.81, 5.95, .1),
  H(5.185, XI, 5.9, .15, [door(6.3, .9)]), H(5.185, 7.63, 2.9, .1, [door(5.35, .6), door(6.6, .7)]), V(T, 2.9, 6.1, .1),
  V(WZ0, WZ1, 7.63, .5), V(WZ1, 5.9, 7.4, .15, [ent(4.9)]),
  // sklady (prístavba na západe)
  H(-6.9, 0, 1.2, .3, [-6.3, -5.25, -2.8, -1.75].map(a => win(a, .75, { sill: 1.4, head: 2.0, n: 1 })), { ...E(-1), ...AH }),
  H(-6.9, 0, 3.6, .3, [-6.25, -4.5, -2.75, -1.0].map(a => ({ a, w: .9, k: 'door', mat: 'entry', head: 1.97, swing: -1 })), { ...E(1), ...AH }),
  V(1.2, 3.9, -6.9, .3, [], { ...E(-1), ...AH }), V(1.5, 3.6, -5.2, .1, [], AH), V(1.5, 3.6, -3.45, .1, [], AH), V(1.5, 3.6, -1.7, .1, [], AH),
];
const rooms1 = [
  { id: 'a5', name: 'Izba', area: 14.0, rect: [T, T, 4.81, 3.8] },
  { id: 'a4', name: 'Izba', area: 8.6, accent: 'n', rect: [T, 3.9, 4.81, 5.95] },
  { id: 'a3', name: 'Obývacia izba', area: 15.0, accent: [['s', T, 3.3]], rect: [T, 6.05, 4.81, ZI] },
  { id: 'a2', name: 'Kuchyňa s jedálňou', area: 14.6, rects: [[5.185, 6.05, XI, ZI], [4.81, 6.5, 5.185, 7.5]], lx: 7.3, lz: 7.8 },
  { id: 'a1', name: 'Chodba', area: 6.2, rect: [5.185, 3.0, 7.4, 5.9] },
  { id: 'a6', name: 'WC', floor: 'tile', rect: [5.185, T, 6.1, 2.9] },
  { id: 'a7', name: 'Kúpeľňa', area: 6.0, floor: 'tile', rect: [6.2, T, 7.63, 2.9] },
  { id: 'z1', name: 'Zádverie', floor: 'tile', rect: [7.55, WZ1, XI, 5.9] },
  { id: 's1', name: 'Schodisko', floor: 'tile', rect: [8.13, SN, 10.975, SS] },
  ...[-6.6, -5.1, -3.35, -1.6].map((x, i) => ({ id: 'k' + i, name: 'Sklad', floor: 'concrete', rect: [x, 1.5, i ? x + 1.6 : -5.2, 3.6] })),
];
const flatFurn = (l) => [ // spoločné zariadenie bytov 1.NP a 2.NP
  ['bed', 2.65, 1.6, 0, { w: 1.8, art: false }], ['wardrobe', 4.48, 2.2, 1, { w: 2.2 }],
  ['bed', 1.6, 4.5, 3, { w: 1.0, d: 2.0 }], ['desk', 3.2, 5.6, 2], ['wardrobe', 4.48, 5.2, 1, { w: 1.2 }],
  ['sofa', 2.3, 8.95, 2, { w: 2.6 }], ['armchair', 4.1, 7.6, 1], ['coffee', 2.4, 7.7, 0], ['rug', 2.4, 7.8, 0, { w: 2.8 }], ['tv', 2.6, 6.32, 0, { w: 1.8 }],
  ['kitchen', 6.9, 9.2, 2, { w: 3.2, hob: -.6, sink: .35, fridge: 1.3 }], ['dining', 7.9, 7.2, 1, { n: 4 }], ['plant', 9.0, 6.4, 0, { s: .9 }],
  ['floorlamp', .72, 9.2, 0], ['art', 1.9, ZI - .015, 2, { w: 1.4, h: .75, y: 1.35, k: 0 }], ['plant', 4.4, 9.25, 0, { s: .8 }],
  ['art', 3.5, 3.915, 0, { w: .8, h: .6, y: 1.25, k: 1 }], ['rug', 3.0, 4.75, 0, { w: 1.5, d: 1.1 }], ['art', 8.3, 6.065, 0, { w: 1.0, h: .7, k: 2 }],
  ...l,
];
const furn1 = flatFurn([
  ['wc', 5.6, .95, 0], ['basin', 5.6, 2.6, 2, { w: .5 }], ['shower', 7.1, 1.05, 0], ['basin', 6.5, 2.1, 3, { w: .9 }],
  ['wardrobe', 5.52, 4.4, 3, { w: 1.6 }], ['shelf', 9.1, 5.65, 2, { w: 1.0, h: 1.1 }], ['tv', .78, 3.2, 3, { w: 1.0, hang: false }], ['console', 7.39, 3.9, 1, { w: .9 }], ['towel', 7.6, 2.2, 1],
  ['shelf', -6.3, 1.72, 0, { w: 1.0 }], ['shelf', -4.3, 1.72, 0, { w: 1.4 }], ['shelf', -2.55, 1.72, 0, { w: 1.4 }], ['shelf', -.8, 1.72, 0, { w: 1.4 }],
]);

/* ---------- 2. NP – byt č. 2 (76,2 m²) ---------- */
const balcony = { ex: [[W, 11.45, -.22, -.01, 4.2, 9.9, 'concrete'], [W, 11.45, -.01, 0, 4.2, 9.9, 'terrace', { walk: 1 }],
  [W, 11.45, 1.06, 1.1, 9.86, 9.9, 'frame'], [11.41, 11.45, 1.06, 1.1, 4.2, 9.9, 'frame']],
  gl: [[W, 11.45, 0, 1.06, 9.87, 9.89], [11.42, 11.44, 0, 1.06, 4.2, 9.9]] };
const walls2 = [
  H(0, 8.13, 0, T, [hi(5.6, .55), hi(7.0, .55)], E(-1)), V(0, WZ0, 7.63, .5, [], E(1)),
  V(T, ZI, 0, T, [win(1.525, 2.1, { n: 3 }), win(4.25, 1.5), win(6.11, 2.1, { n: 3 })], E(-1)),
  H(0, W, ZI, T, [hi(3.46, 1.0)], E(1)),
  V(WZ1, ZI, XI, T, [fr(7.0, 2.1, { n: 2 })], E(1)),
  ...wing(H(6.67, W, SS, .375)),
  V(T, ZI, 4.81, .375, [door(2.9), door(4.6), open(6.4, 1.0)]), H(T, 4.81, 3.8, .1), H(T, 4.81, 5.95, .1),
  H(5.185, XI, 5.9, .15, [door(5.4, .9)]), V(T, 5.9, 6.67, .33, [ent(2.6), door(4.6, .7)]),
  H(5.185, 6.67, 2.65, .1, [door(5.6, .7)]), H(7.0, 8.13, WZ0, .375),
];
const rooms2 = [
  { id: 'b3', name: 'Izba', area: 14.0, rect: [T, T, 4.81, 3.8] },
  { id: 'b4', name: 'Detská izba', area: 8.8, accent: 'n', rect: [T, 3.9, 4.81, 5.95] },
  { id: 'b6', name: 'Obývacia izba', area: 14.8, accent: [['s', T, 3.3]], rect: [T, 6.05, 4.81, ZI] },
  { id: 'b5', name: 'Kuchyňa s jedálňou', area: 15.4, rects: [[5.185, 6.05, XI, ZI], [4.81, 6.4, 5.185, 7.4]], lx: 7.3, lz: 7.8 },
  { id: 'b1', name: 'Chodba', area: 4.6, rect: [5.185, 2.75, 6.67, 5.9] },
  { id: 'b2', name: 'Kúpeľňa s WC', area: 4.6, floor: 'tile', rect: [5.185, T, 6.67, 2.65] },
  { id: 'b7', name: 'Kúpeľňa s WC', area: 4.7, floor: 'tile', rect: [7.0, WZ1, XI, 5.9] },
  { id: 's2', name: 'Schodisko', area: 2.6, floor: 'tile', rect: [7.0, SN, 7.98, SS] },
  { id: 'bb', name: 'Balkón', floor: 'terrace', rect: [W, 4.2, 11.45, 9.9] },
];
const furn2 = flatFurn([
  ['shower', 5.7, 1.0, 0], ['wc', 6.3, 1.9, 1], ['basin', 5.45, 2.2, 3, { w: .6 }],
  ['bath', 8.5, 4.45, 0, { w: 1.7 }], ['basin', 7.4, 5.62, 2, { w: .8 }], ['wc', 9.0, 5.45, 2],
  ['wardrobe', 5.52, 3.9, 3, { w: 1.4 }], ['lounge', 10.7, 8.6, 1, {}], ['mirror', 6.66, 4.05, 1, { w: .5 }], ['towel', 7.03, 4.9, 3], ['outdoor', 10.55, 6.3, 1, { n: 2 }], ['planter', 11.38, 7.1, 1, { w: 1.6 }],
]);

/* ---------- podkrovie – byt č. 3 (78,1 m²) ---------- */
const hz = (z) => Math.min(HA, KNEE + TAN * Math.min(z, Dp - z) - .06);
// priečka pozdĺž z so stupňovitou výškou pod šikminou
const VS = (z0, z1, x, t, ops = [], o = {}) => {
  const cuts = [z0, ...[1.0, 1.55, Dp - 1.55, Dp - 1.0].filter(c => c > z0 && c < z1), z1], out = [];
  for (let i = 0; i < cuts.length - 1; i++) { const a = cuts[i], b = cuts[i + 1]; out.push(V(a, b, x, t, ops.filter(q => q.a >= a && q.a < b), { ...o, h: Math.min(hz(a), hz(b)) })); }
  return out;
};
const HS = (x0, x1, z, t, ops = [], o = {}) => H(x0, x1, z, t, ops, { ...o, h: Math.min(hz(z), hz(z + t)) });
const aw = { sill: .85, head: 2.35 };
const walls3 = [
  H(0, 8.13, 0, T, [], { ...E(-1), h: KNEE }), H(0, W, ZI, T, [], { ...E(1), h: KNEE }),
  V(1.55, Dp - 1.55, 0, T, [win(1.78, 1.5, aw), win(3.88, 1.5, aw), win(5.74, 1.5, aw)], { ...E(-1), h: HA }),
  V(WZ1, Dp - 1.55, XI, T, [fr(6.8, .9, { n: 1 })], { ...E(1), h: HA }),
  H(6.67, W, SS, .375, [], { h: 4.3 }), H(6.67, 7.63, WZ0, .375, [], { h: 2.1 }),
  ...VS(T, 5.88, 4.74, .1, [door(2.9), door(4.6)]), HS(T, 4.74, 3.73, .1), HS(T, XI, 5.88, .1, [open(4.95, 1.3, { head: 2.1 })]),
  HS(4.84, 6.55, 2.4, .1, [door(5.5, .7)]), ...VS(T, 5.88, 6.55, .12, [ent(2.55), door(4.7, .7)]),
];
const rooms3 = [
  { id: 'c3', name: 'Izba', area: 13.5, rect: [T, T, 4.74, 3.73] },
  { id: 'c4', name: 'Detská izba', area: 8.8, rect: [T, 3.83, 4.74, 5.88] },
  { id: 'c5', name: 'Obývacia izba s kuchyňou', area: 30.6, rect: [T, 5.98, XI, ZI], lx: 5, lz: 7.8 },
  { id: 'c1', name: 'Chodba', area: 6.0, rect: [4.84, 2.5, 6.55, 5.88] },
  { id: 'c2', name: 'WC', floor: 'tile', rect: [4.84, T, 6.55, 2.4] },
  { id: 'c6', name: 'Kúpeľňa s WC', area: 4.9, floor: 'tile', rect: [6.67, WZ1, XI, 5.88] },
  { id: 's3', name: 'Schodisko', area: 2.7, floor: 'tile', rect: [6.67, SN, 7.98, SS] },
  { id: 'cb', name: 'Balkón', floor: 'terrace', rect: [W, 4.2, 11.45, 9.9] },
];
const furn3 = [
  ['bed', 2.6, 2.0, 0, { w: 1.8 }], ['wardrobe', 4.4, 2.7, 1, { w: 1.6, h: 2.2 }],
  ['bed', 1.6, 4.45, 3, { w: 1.0, d: 2.0 }], ['desk', 3.3, 5.5, 2], ['wardrobe', 4.4, 5.0, 1, { w: 1.2, h: 2.2 }],
  ['sofa', 2.2, 8.4, 2, { w: 2.6 }], ['armchair', 4.0, 7.3, 1], ['coffee', 2.3, 7.2, 0], ['rug', 2.3, 7.4, 0, { w: 2.8 }], ['tv', 2.5, 6.25, 0, { w: 1.8 }],
  ['island', 5.9, 7.9, 1, { w: 1.8 }], ['kitchen', 6.6, 8.75, 2, { w: 2.4, upper: false }], ['dining', 8.1, 7.3, 1, { n: 4 }],
  ['wc', 5.3, 1.3, 0], ['basin', 6.28, 1.9, 1, { w: .5 }], ['bath', 8.4, 4.45, 0, { w: 1.7 }], ['basin', 7.2, 5.6, 2, { w: .8 }], ['wc', 9.0, 5.4, 2],
  ['lounge', 10.6, 6.0, 1, {}], ['outdoor', 10.7, 8.6, 1, { n: 2 }], ['floorlamp', .85, 8.9, 0], ['plant', 4.35, 6.45, 0, { s: .8 }], ['rug', 3.0, 4.7, 0, { w: 1.5, d: 1.1 }],
];

const SL = (z) => Y3 + KNEE + TAN * z;   // výška spodnej hrany strechy nad severnou odkvapovou stenou
function custom({ THREE, M, G }) {
  const poly = (grp, pts, x0, x1, mat) => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))), { depth: x1 - x0, bevelEnabled: false });
    const m = new THREE.Mesh(g, M[mat || 'facade']); m.rotation.y = -Math.PI / 2; m.position.x = x1; m.castShadow = m.receiveShadow = true; grp.add(m);
  };
  const a = G.floors[2].body, top = Y3 + HA, k = Y3 + KNEE, rid = k + TAN * Dp / 2;
  // štíty podkrovia – bočné časti pod šikminou a vrch nad oknami
  for (const [x0, x1] of [[0, T], [XI, W]]) {
    if (x0 === 0) poly(a, [[0, Y3], [1.55, Y3], [1.55, top], [0, k]], x0, x1);
    poly(a, [[Dp, Y3], [Dp, k], [Dp - 1.55, top], [Dp - 1.55, Y3]], x0, x1);
  }
  poly(G.roof, [[1.55, top], [Dp - 1.55, top], [Dp / 2, rid]], 0, T);
  poly(G.roof, [[WZ1, top], [Dp - 1.55, top], [Dp / 2, rid], [WZ1, SL(WZ1)]], XI, W);
  // zárez pri severovýchodnom rohu a prístavba schodiska v úrovni podkrovia
  poly(a, [[0, Y3], [WZ0, Y3], [WZ0, SL(WZ0)], [0, k]], 7.63, 8.13);
  poly(a, [[WZ0, Y3], [SN, Y3], [SN, SL(WZ0)], [WZ0, SL(WZ0)]], 8.13, WX);
  poly(a, [[WZ0, Y3], [WZ1, Y3], [WZ1, SL(WZ1) - .1], [WZ0, SL(WZ0)]], 10.975, WX);
  poly(a, [[SS, Y3], [WZ1, Y3], [WZ1, SL(SS)], [SS, SL(SS)]], W, 10.975);
  // dorovnanie nadmuroviek po šikminu
  poly(a, [[0, k], [T, k], [T, SL(T) - .04]], 0, 8.13); poly(a, [[Dp, k], [Dp - T, SL(T) - .04], [Dp - T, k]], 0, W);
  // biely podhľad pod šikminami
  const ang0 = Math.atan(TAN);
  for (const sgn of [-1, 1]) {
    const za = .45, zb = Dp / 2, zm = (za + zb) / 2, m = new THREE.Mesh(new THREE.BoxGeometry(XI - T, .03, (zb - za) / Math.cos(ang0)), M.ceiling);
    m.position.set((T + XI) / 2, SL(zm) - .06, sgn < 0 ? zm : Dp - zm); m.rotation.x = sgn * ang0; G.roof.add(m);
  }
  // strecha nad prístavbou – pokračovanie severnej roviny
  const z0 = -.5, z1 = WZ1 + .35, ang = Math.atan(TAN), len = (z1 - z0) / Math.cos(ang);
  const r = new THREE.Mesh(new THREE.BoxGeometry(1.55, .22, len), M.roof); r.castShadow = r.receiveShadow = true;
  r.position.set(W + .45 + .775, SL((z0 + z1) / 2) + .13, (z0 + z1) / 2); r.rotation.x = -ang; G.roof.add(r);
}

export default {
  brand: 'LEFA Solutions',
  title: 'Bytový dom – Prešov, Lúčna',
  bullets: [
    'Prešov, Lúčna ul. · obnova a prístavba rodinného domu',
    '<b>3 trojizbové byty</b>, na každom podlaží jeden: <b>85,7 m²</b> · <b>76,2 m²</b> · <b>78,1 m²</b>',
    'Prízemie s vlastným vstupom na terasu, 2.NP a podkrovie s <b>balkónom</b>',
    'Nová <b>schodisková prístavba</b> so samostatným vstupom do každého bytu',
    '<b>4 sklady</b> v prízemnej prístavbe · sedlová strecha 40°',
  ],
  contact: 'LEFA Solutions s.r.o. · <a href="tel:+421948733133">0948 733 133</a><br><a href="mailto:info@lefasolutions.sk">info@lefasolutions.sk</a>',
  note: 'Vizualizácia je orientačná, vychádza z projektu pre stavebný zámer (07/2026). Zariadenie interiéru, farby a okolie sú ilustračné; strešné okná a drobné detaily sú zjednodušené.',
  center: [4, 3.5, 5], sun: [24, 30, 22], shadowExtent: 34,
  topView: { center: [3.2, 0, 5], height: 22 },
  style: { roof: '#3b3d42', woodFloor: [190, 156, 114], facade: '#eeece6' },
  outline: P,
  floors: [
    { name: '1. NP', y: 0, h: HH, outline: P, walls: walls1, rooms: rooms1, furniture: furn1, stairs: stairs1,
      topBoxes: [[-7.2, .05, 2.4, 2.52, .85, 4.3, 'ceiling'], [-7.25, .05, 2.52, 2.72, .8, 4.35, 'oak'], [-7.2, 0, 2.72, 2.76, .85, 4.3, 'dark']] },
    { name: '2. NP', y: FH, h: HH, slabT: .35, outline: P, walls: walls2, rooms: rooms2, furniture: furn2, stairs: stairs2, voids: [VOID],
      extras: balcony.ex, glass: balcony.gl },
    { name: 'Podkrovie', hang: false, y: Y3, h: HA, slabT: .35, outline: P, walls: walls3, rooms: rooms3, furniture: furn3, voids: [VOID],
      extras: [...balcony.ex, [7.96, 8.0, 0, 1.0, SN, SS, 'frame']], glass: balcony.gl,
      ceiling: [[T, 1.55, 6.67, Dp - 1.55], [6.67, WZ1, XI, Dp - 1.55]] },
  ],
  base: [
    [-6.9, 0, -.25, 0, 1.2, 3.9, 'concrete'],
    [-.03, W + .03, -.25, .35, Dp - .01, Dp + .03, 'stone'], [-.03, 0, -.25, .35, 3.9, Dp, 'stone'], [W, W + .03, -.25, .35, WZ1, Dp, 'stone'],
    [W, 11.45, -.25, -.01, 4.2, 9.9, 'terrace', { walk: 1 }], [11.2, 11.45, -.25, 1.0, 4.5, 9.9, 'facade'],
    [11.37, 11.45, 0, 5.95, 4.2, 4.32, 'dark'], [11.37, 11.45, 0, 5.95, 9.78, 9.9, 'dark'],
  ],
  roof: { gables: [{ x0: 0, x1: W, z0: 0, z1: Dp, y: Y3 + KNEE, pitch: 40, ridge: 'x', over: .5, mat: 'roof', noGables: 1 }] },
  custom,
  site: {
    terrain: { size: 150, cx: 3, cz: 5, seg: 4, h: () => -.26 },
    boxes: [
      [-7.5, .2, -.27, -.22, 3.9, 5.6, 'paving', { walk: 1 }], [11.45, 15.5, -.27, -.22, -9, 12, 'paving', { walk: 1 }], [W, 11.45, -.27, -.22, WZ1, 4.2, 'paving'],
      [-50, 60, -.28, -.23, -15.5, -9, 'asphalt'],
    ],
    trees: [[-4, -.26, 12, 1.0, 1], [-1.5, -.26, 13.5, .9, 1], [1, -.26, 12.5, 1.0, 1], [8, -.26, 18, 1.2, 0], [-10, -.26, 9, 1.1, 0], [-13, -.26, -3, 1.2, 0],
      [20, -.26, 6, 1.1, 0], [21, -.26, 18, 1.2, 1], [3, -.26, -6, 1.0, 0], [-8, -.26, 22, 1.2, 0], [-22, -.26, -22, 1.2, 1], [26, -.26, -22, 1.1, 0]],
    items: [['car', 13.5, 2.5, 1, { c: 1 }, -.22], ['car', 13.5, -4, 1, { c: 3 }, -.22], ['lounge', 10.65, 6.3, 1, {}, -.01], ['outdoor', 10.6, 8.7, 1, { n: 2 }, -.01]],
  },
  views: [
    { id: 'exterier', label: 'Exteriér', pos: [27, 9, 20], look: [5, 4, 5] },
    { id: 'zahrada', label: 'Od záhrady', pos: [-17, 8, 21], look: [3, 3.5, 5] },
    { id: 'obyvacka', label: '1.NP · obývačka', room: 'a3', walk: 1, pos: [4.3, 0, 6.6], look: [1.6, .9, 9.2] },
    { id: 'kuchyna', label: '1.NP · kuchyňa', room: 'a2', walk: 1, pos: [5.7, 0, 6.5], look: [8.4, 1.0, 9.0] },
    { id: 'spalna', label: '1.NP · spálňa', room: 'a5', walk: 1, pos: [4.2, 0, 3.4], look: [2.2, .8, 1.0] },
    { id: 'detska', label: '1.NP · izba', room: 'a4', walk: 1, pos: [4.3, 0, 4.3], look: [1.2, .9, 5.3] },
    { id: 'kupelna', label: '1.NP · kúpeľňa', room: 'a7', walk: 1, pos: [7.0, 0, 3.45], look: [6.85, 1.0, .8] },
    { id: 'schodisko', label: 'Schodisko', room: 's2', walk: 1, pos: [7.35, FH, 3.2], look: [10.6, FH + .9, 2.2] },
    { id: 'byt2', label: '2.NP · obývačka', room: 'b6', walk: 1, pos: [4.3, FH, 6.6], look: [1.6, FH + .9, 9.2] },
    { id: 'kuchyna2', label: '2.NP · kuchyňa', room: 'b5', walk: 1, pos: [5.7, FH, 6.5], look: [8.6, FH + 1.0, 8.6] },
    { id: 'balkon', label: 'Balkón', room: 'bb', walk: 1, pos: [10.45, FH, 4.55], look: [10.9, FH + .7, 9.6] },
    { id: 'podkrovie', label: 'Podkrovie · obývačka', room: 'c5', walk: 1, pos: [8.6, Y3, 6.5], look: [2.5, Y3 + 1.0, 8.2] },
    { id: 'podkrovie-izba', label: 'Podkrovie · spálňa', room: 'c3', walk: 1, pos: [4.2, Y3, 3.3], look: [1.6, Y3 + 1.0, 1.4] },
  ],
};
