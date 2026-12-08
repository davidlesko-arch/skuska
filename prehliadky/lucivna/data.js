// Rezidencia Lučivná – bytový dom, 4 NP. Podklad: PD pre SZ (ARCHITEKT Dzurco s.r.o., 2/2026), výkresy 11–19.
// Súradnice v metroch: x od západu na východ (0–28,06), z od severu na juh (0–12,47); prístavba 1.NP z = −3,77…0.
import { H, V, rectOutline } from './engine.js';

const W = 28.06, Dp = 12.47, T = .52, C = .42, FH = 3.3;
const ZN = 4.89, ZC0 = 5.31, ZC1 = 7.07, ZS = 7.49, ZE = Dp - T;   // sever. trakt | chodba | juž. trakt
const XS = 24.24, XS1 = 24.64, XE = W - T;                         // schodisková stena, vnút. líce vých. steny
const AN = -3.77, AX = 30.78;                                      // prístavba 1.NP
const E = (o) => ({ ext: 1, out: o });
const win = (a, w = 1.35, o = {}) => ({ a, w, k: 'win', sill: .9, head: 2.5, ...o });
const fr = (a, w = 1.45, o = {}) => ({ a, w, k: 'french', head: 2.5, n: 1, ...o });
const door = (a, w = .8, o = {}) => ({ a, w, k: 'door', ...o });
const ent = (a, o = {}) => ({ a, w: .9, k: 'door', mat: 'entry', ...o });
const open = (a, w, o = {}) => ({ a, w, k: 'open', head: 2.4, ...o });

const VOID = [XS1, T, XE, 4.95];
const R = FH / 20;
const stairs = [
  { x: 26.8, z: 4.9, dir: [0, -1], n: 10, w: 1.35, tread: .27, i0: 0, rise: R, mat: 'concrete', solid: 0 },
  { x: 26.09, z: 2.2, dir: [0, -1], n: 1, w: 2.9, tread: 1.68, i0: 9, rise: R, mat: 'concrete' },
  { x: 25.38, z: 2.2, dir: [0, 1], n: 10, w: 1.35, tread: .27, i0: 10, rise: R, mat: 'concrete' },
];

/* ---------- typické podlažie: spoločné časti ---------- */
// severné byty B, C + chodba + schodisko + južné byty E, F (rovnaké na 2.–4.NP)
function common(p, hd) {
  const w = (a, o) => win(a, 1.35, { head: hd, ...o }), b = (a) => fr(a, 1.45, { head: hd });
  const walls = [
    // priečky severných bytov
    V(T, ZN, 6.8, .25), V(T, ZN, 9.8, .1, [door(3.7)]),
    V(2.36, ZN, 13.2, .1, [door(2.6, .7)]), H(13.2, 15.17, 2.36, .1), V(T, ZN, 15.17, .25),
    V(2.36, ZN, 17.3, .1, [door(2.6, .7)]), H(15.42, 17.4, 2.36, .1), V(T, ZN, 21.2, .1, [door(3.7)]),
    V(T, ZC1, XS, .4, [ent(5.75)]),
    // južné byty E, F
    V(ZS, ZE, 9.38, .25), V(ZS, ZE, 12.53, .1, [door(10.9)]), V(ZS, 10.22, 16.44, .1, [door(9.2, .7)]), H(16.44, 18.49, 10.12, .1),
    V(ZS, ZE, 18.49, .25), V(ZS, 10.22, 20.69, .1, [door(9.2, .7)]), H(18.74, 20.79, 10.12, .1), V(ZS, ZE, 24.54, .1, [door(10.9)]),
    // východná stena
    V(T, ZE, XE, T, [], E(1)),
  ];
  const rooms = [
    { id: p + 'b2', name: 'Izba', area: 12.24, rect: [7.05, T, 9.8, ZN] },
    { id: p + 'b1', name: 'Obývacia izba', area: 17.02, rects: [[9.9, T, 13.2, ZN], [13.2, T, 15.17, 2.36]], lx: 11.6, lz: 2.6 },
    { id: p + 'b3', name: 'Kúpeľňa', area: 4.43, floor: 'tile', rect: [13.3, 2.46, 15.17, ZN] },
    { id: p + 'c3', name: 'Kúpeľňa', area: 4.67, floor: 'tile', rect: [15.42, 2.46, 17.3, ZN] },
    { id: p + 'c1', name: 'Obývacia izba', area: 20.49, rects: [[17.4, T, 21.2, ZN], [15.42, T, 17.4, 2.36]], lx: 19.3, lz: 2.6 },
    { id: p + 'c2', name: 'Izba', area: 12.71, rect: [21.3, T, XS, ZN] },
    { id: p + 'ch', name: 'Chodba', area: 31.83, floor: 'tile', rect: [6.3, ZC0, XS, ZC1], lx: 15.5, lz: 6.2 },
    { id: p + 'st', name: 'Schodisko', floor: 'tile', rect: [XS1, 4.95, XE, ZC1], lx: 26.1, lz: 6.05 },
    { id: p + 'e2', name: 'Izba', area: 12.93, rect: [9.63, ZS, 12.53, ZE] },
    { id: p + 'e1', name: 'Obývacia izba', area: 20.85, rects: [[12.63, ZS, 16.44, ZE], [16.44, 10.22, 18.49, ZE]], lx: 14.5, lz: 9.6 },
    { id: p + 'e3', name: 'Kúpeľňa', area: 4.56, floor: 'tile', rect: [16.54, ZS, 18.49, 10.12] },
    { id: p + 'f3', name: 'Kúpeľňa', area: 4.56, floor: 'tile', rect: [18.74, ZS, 20.69, 10.12] },
    { id: p + 'f1', name: 'Obývacia izba', area: 20.58, rects: [[20.79, ZS, 24.54, ZE], [18.74, 10.22, 20.79, ZE]], lx: 22.6, lz: 9.6 },
    { id: p + 'f2', name: 'Izba', area: 12.93, rect: [24.64, ZS, XE, ZE] },
  ];
  const furn = [
    // byt B
    ['bed', 8.4, 1.6, 0, { w: 1.6 }], ['wardrobe', 9.47, 3.6, 1, { w: 1.6 }],
    ['sofa', 10.4, 2.4, 3, { w: 2.0 }], ['coffee', 11.5, 2.4, 1], ['tv', 12.95, 3.6, 1, { w: 1.4 }], ['rug', 11.5, 2.4, 1],
    ['kitchen', 14.85, 1.44, 1, { w: 1.8 }], ['dining', 12.3, 1.2, 0, { n: 4 }],
    ['shower', 13.8, 4.4, 0], ['basin', 14.9, 3.2, 1, { w: .7 }], ['wc', 14.8, 4.4, 1],
    // byt C
    ['shower', 16.8, 4.4, 0], ['basin', 15.7, 3.2, 3, { w: .7 }], ['wc', 15.8, 4.4, 3],
    ['kitchen', 15.74, 1.44, 3, { w: 1.8 }], ['dining', 18.4, 1.2, 0, { n: 4 }],
    ['sofa', 20.7, 3.0, 1, { w: 2.0 }], ['coffee', 19.6, 3.0, 1], ['tv', 17.65, 3.6, 3, { w: 1.4 }], ['rug', 19.5, 3.0, 1],
    ['bed', 22.8, 1.6, 0, { w: 1.6 }], ['wardrobe', 21.62, 3.6, 3, { w: 1.6 }],
    // byt E
    ['bed', 10.7, 8.9, 3, { w: 1.6 }], ['wardrobe', 12.2, 8.6, 1, { w: 1.8 }],
    ['sofa', 13.15, 9.9, 3, { w: 2.0 }], ['coffee', 14.3, 9.9, 1], ['tv', 16.2, 9.0, 1, { w: 1.4 }], ['rug', 14.3, 9.9, 1],
    ['kitchen', 18.17, 11.0, 1, { w: 1.7 }], ['dining', 16.6, 11.1, 1, { n: 4 }],
    ['shower', 18.0, 8.0, 0], ['basin', 16.8, 9.3, 3, { w: .7 }], ['wc', 18.1, 9.5, 1],
    // byt F
    ['shower', 19.25, 8.0, 0], ['basin', 20.42, 9.3, 1, { w: .7 }], ['wc', 19.15, 9.5, 3],
    ['kitchen', 19.06, 11.0, 3, { w: 1.7 }], ['dining', 20.7, 11.1, 1, { n: 4 }],
    ['sofa', 24.02, 9.9, 1, { w: 2.0 }], ['coffee', 22.9, 9.9, 1], ['tv', 21.05, 9.0, 3, { w: 1.4 }], ['rug', 22.9, 9.9, 1],
    ['bed', 26.45, 8.9, 1, { w: 1.6 }], ['wardrobe', 24.97, 8.6, 3, { w: 1.8 }],
    ['plant', 23.8, 6.7, 0, { s: .9 }],
  ];
  // spoločná časť otvorov severnej a južnej fasády (od x = 7)
  const north = [w(8.17), b(10.21), w(12.91), w(16.1), b(18.63), w(21.59), win(25.39, 1.35, { sill: 1.3, head: hd })];
  const south = [w(10.23), b(13.97), w(15.94), w(19.71), b(21.72), w(25.9)];
  return { walls, rooms, furn, north, south };
}

// balkóny: [x0, x1, strana] strana −1 sever / +1 juh
function balconies(list) {
  const ex = [], gl = [];
  for (const [x0, x1, s] of list) {
    const z0 = s < 0 ? -1.2 : Dp, z1 = s < 0 ? 0 : Dp + 1.1, zo = s < 0 ? z0 : z1;
    ex.push([x0, x1, -.2, -.01, z0, z1, 'concrete'], [x0, x1, -.01, .0, z0, z1, 'terrace', { walk: 1 }]);
    ex.push([x0, x1, 1.06, 1.1, zo - .03, zo + .03, 'frame'], [x0 - .02, x0 + .02, 1.06, 1.1, z0, z1, 'frame'], [x1 - .02, x1 + .02, 1.06, 1.1, z0, z1, 'frame']);
    gl.push([x0, x1, 0, 1.06, zo - .01, zo + .01], [x0 - .01, x0 + .01, 0, 1.06, z0, z1], [x1 - .01, x1 + .01, 0, 1.06, z0, z1]);
  }
  return { ex, gl };
}
const liftDoor = [27.5, 27.54, 0, 2.1, 5.7, 6.7, 'steel'];
const lift = (y0, y1) => [W, AX, y0, y1, 5.0, 7.45, 'facade'];

/* ---------- 2. a 3. NP ---------- */
function typical(n) {
  const p = 'n' + n, hd = 2.5, c = common(p, hd);
  const walls = [
    H(0, W, 0, T, [win(.95), fr(3.35), ...c.north], E(-1)),
    H(0, W, ZE, T, [win(.73), fr(4.47), win(6.43), ...c.south], E(1)),
    V(T, ZE, 0, T, [win(3.75, .7, { sill: 1.1, n: 1 }), win(6.0, .7, { sill: 1.1, n: 1 })], E(-1)),
    H(6.05, XS, ZN, C, [ent(12.0), ent(18.7)]), H(T, XE, ZC1, C, [ent(6.3), ent(15.1), ent(21.8)]),
    // byt A (západ)
    V(T, 3.33, 3.38, .1, [door(2.3)]), H(T, 3.48, 3.33, .1), H(T, 6.05, ZN, .15, [door(4.5, .9)]),
    V(5.04, ZC1, 3.52, .12, [door(5.9, .7)]), V(5.04, ZC1, 6.05, .25, [ent(5.75)]),
    // byt D (juhozápad)
    V(ZS, ZE, 3.42, .1, [door(10.9)]), V(ZS, 10.22, 7.33, .1, [door(9.2, .7)]), H(7.33, 9.38, 10.12, .1),
    ...c.walls,
  ];
  const rooms = [
    { id: p + 'a2', name: 'Izba', area: 8.05, rect: [T, T, 3.38, 3.33] },
    { id: p + 'a1', name: 'Obývacia izba', area: 18.46, rects: [[3.48, T, 6.8, ZN], [T, 3.43, 3.48, ZN]], lx: 5.1, lz: 2.4 },
    { id: p + 'a3', name: 'Kúpeľňa', area: 5.11, floor: 'tile', rect: [T, 5.04, 3.52, ZC1] },
    { id: p + 'a4', name: 'Predsieň', area: 3.78, rect: [3.64, 5.04, 6.05, ZC1] },
    { id: p + 'd2', name: 'Izba', area: 12.93, rect: [T, ZS, 3.42, ZE] },
    { id: p + 'd1', name: 'Obývacia izba', area: 20.85, rects: [[3.52, ZS, 7.33, ZE], [7.33, 10.22, 9.38, ZE]], lx: 5.4, lz: 9.6 },
    { id: p + 'd3', name: 'Kúpeľňa', area: 4.56, floor: 'tile', rect: [7.43, ZS, 9.38, 10.12] },
    ...c.rooms,
  ];
  const furn = [
    ['bed', 1.6, 1.9, 3, { w: 1.5 }], ['wardrobe', 2.5, .84, 0, { w: 1.4 }],
    ['sofa', 6.3, 2.3, 1, { w: 2.0 }], ['coffee', 5.2, 2.3, 1], ['tv', 3.75, 2.0, 3, { w: 1.4 }], ['kitchen', 2.0, 4.55, 2, { w: 2.6 }],
    ['shower', 1.0, 5.55, 0], ['basin', 2.3, 5.33, 0, { w: .8 }], ['wc', 3.1, 6.6, 1], ['wardrobe', 4.5, 5.38, 0, { w: 1.4 }],
    ['bed', 1.6, 8.9, 3, { w: 1.6 }], ['wardrobe', 3.1, 8.6, 1, { w: 1.8 }],
    ['sofa', 4.05, 9.9, 3, { w: 2.0 }], ['coffee', 5.2, 9.9, 1], ['tv', 7.08, 9.0, 1, { w: 1.4 }], ['rug', 5.2, 9.9, 1],
    ['kitchen', 9.06, 11.0, 1, { w: 1.7 }], ['dining', 7.5, 11.1, 1, { n: 4 }],
    ['shower', 8.9, 8.0, 0], ['basin', 7.7, 9.3, 3, { w: .7 }], ['wc', 9.0, 9.5, 1],
    ...c.furn,
  ];
  const sb = [[4.05, 6.35, 1], [13.55, 15.85, 1], [21.3, 23.6, 1]];
  const B = balconies(n === 2 ? sb : [[2.95, 5.25, -1], [9.8, 12.1, -1], [18.2, 20.5, -1], ...sb]);
  const F = { name: n + '. NP', y: (n - 1) * FH, h: 2.75, slabT: .55, outline: rectOutline(0, 0, W, Dp), walls, rooms, furniture: furn, voids: [VOID], stairs,
    extras: [...B.ex, liftDoor, lift(-.55, 2.75)], glass: [...B.gl] };
  if (n === 2) { // terasy na streche prístavby
    rooms.push({ id: 'ter1', name: 'Terasa', area: 27.2, floor: 'terrace', rect: [.1, AN + .1, 7.1, 0] },
      { id: 'ter2', name: 'Terasa', area: 31.48, floor: 'terrace', rect: [7.2, AN + .1, 15.25, 0] },
      { id: 'ter3', name: 'Terasa', area: 72.31, floor: 'terrace', rects: [[15.35, AN + .1, AX - .1, 0], [W, 0, AX - .1, 4.9]], lx: 22, lz: -1.9 });
    F.extras.push([7.12, 7.18, 0, 1.8, AN + .1, 0, 'frost'], [15.27, 15.33, 0, 1.8, AN + .1, 0, 'frost'],
      [0, AX, 1.06, 1.1, AN + .02, AN + .08, 'frame'], [.02, .08, 1.06, 1.1, AN, 0, 'frame'], [AX - .08, AX - .02, 1.06, 1.1, AN, 5.0, 'frame']);
    F.glass.push([0, AX, 0, 1.06, AN + .04, AN + .06], [.04, .06, 0, 1.06, AN, 0], [AX - .06, AX - .04, 0, 1.06, AN, 5.0]);
  }
  return F;
}

/* ---------- 4. NP ---------- */
function top() {
  const p = 'n4', hd = 2.2, c = common(p, hd), o = { sill: .95, head: hd };
  const walls = [
    H(0, W, 0, T, [win(1.3, 2.0, o), ...c.north], E(-1)),
    H(0, W, ZE, T, [win(1.5, 2.0, o), fr(4.9, 1.45, { head: hd }), win(6.9, 1.25, o), ...c.south], E(1)),
    V(T, ZE, 0, T, [win(5.15, 1.35, o)], E(-1)),
    H(6.05, XS, ZN, C, [ent(12.0), ent(18.7)]), H(4.17, XE, ZC1, C, [open(4.7, 1.0, { head: 2.05 }), ent(15.1), ent(21.8)]),
    // veľký byt G (západ)
    V(T, ZE, 4.05, .12, [door(2.9), door(5.6), open(8.6, 1.6, { head: 2.05 })]), H(T, 4.05, 4.22, .12), H(T, 4.05, 7.37, .12),
    H(4.17, 6.8, 2.3, .1, [door(5.0, .7)]), V(ZC0, ZC1, 6.05, .25, [ent(5.75)]),
    V(ZS, 10.22, 7.33, .1, [door(9.2, .7)]), H(7.33, 9.38, 10.12, .1),
    ...c.walls,
  ];
  const rooms = [
    { id: 'g3', name: 'Izba', area: 13.06, rect: [T, T, 4.05, 4.22] },
    { id: 'g4', name: 'Izba', area: 10.13, rect: [T, 4.34, 4.05, 7.37] },
    { id: 'g5', name: 'Obývacia izba', area: 15.74, rect: [T, 7.49, 4.05, ZE] },
    { id: 'g6', name: 'Kuchyňa + jedáleň', area: 14.56, rects: [[4.17, ZS, 7.33, ZE], [7.33, 10.22, 9.38, ZE]], lx: 5.7, lz: 9.8 },
    { id: 'g7', name: 'Kúpeľňa', area: 4.37, floor: 'tile', rect: [7.43, ZS, 9.38, 10.12] },
    { id: 'g1', name: 'Predsieň', area: 11.51, rects: [[4.17, 2.4, 6.8, ZC0], [4.17, ZC0, 6.05, ZC1]], lx: 5.3, lz: 4.2 },
    { id: 'g2', name: 'Sklad', area: 3.29, rect: [4.17, T, 6.8, 2.3] },
    ...c.rooms,
  ];
  const furn = [
    ['bed', 1.6, 2.2, 3, { w: 1.8 }], ['wardrobe', 3.7, 2.0, 1, { w: 1.8 }],
    ['bed', 1.55, 6.3, 3, { w: 1.2 }], ['desk', 3.6, 6.2, 1], ['wardrobe', 2.4, 4.67, 0, { w: 1.6 }],
    ['sofa', 1.05, 9.8, 3, { w: 2.2 }], ['coffee', 2.2, 9.8, 1], ['tv', 3.78, 10.6, 1, { w: 1.4 }], ['rug', 2.2, 9.8, 1],
    ['kitchen', 9.06, 11.0, 1, { w: 1.7 }], ['kitchen', 5.9, 7.82, 0, { w: 2.4 }], ['dining', 5.7, 10.3, 0, { n: 6 }],
    ['shower', 8.9, 8.0, 0], ['basin', 7.7, 9.3, 3, { w: .7 }], ['wc', 9.0, 9.5, 1],
    ['wardrobe', 6.47, 3.6, 1, { w: 1.8 }], ['shelf', 5.5, .7, 0, { w: 2.2 }],
    ...c.furn,
  ];
  const B = balconies([[9.8, 12.1, -1], [18.2, 20.5, -1], [4.5, 6.8, 1], [13.55, 15.85, 1], [21.3, 23.6, 1]]);
  return { name: '4. NP', y: 3 * FH, h: 2.45, slabT: .55, outline: rectOutline(0, 0, W, Dp), walls, rooms, furniture: furn, voids: [VOID],
    extras: [...B.ex, liftDoor, lift(-.55, 3.4), [W - .05, AX + .08, 3.4, 3.55, 4.92, 7.53, 'dark'], [XS1, XS1 + .04, 0, 1.0, T, 4.95, 'frame'], [XS1, XE, 0, 1.0, 4.93, 4.97, 'frame']], glass: B.gl,
    roofSlab: { y: 12.68, t: .33, mat: 'ceiling' } };
}

/* ---------- 1. NP ---------- */
const sm = (a) => win(a, .84, { sill: 1.45, head: 2.6, n: 1 });
const w18 = (a) => win(a, 1.8, { head: 2.4 }), f20 = (a) => fr(a, 2.0, { head: 2.4, n: 2 });
const out1 = [[0, AN], [AX, AN], [AX, 5.0], [W, 5.0], [W, Dp], [0, Dp]];
const walls1 = [
  // obvod
  H(0, AX, AN, T, [w18(1.12), f20(4.12), w18(7.92), f20(10.92), f20(15.12), w18(18.32), f20(21.92), w18(25.12), { a: 28.66, w: 1.1, k: 'entry', head: 2.1 }], E(-1)),
  V(AN + T, ZE, 0, T, [win(1.2, 1.5), { a: 5.75, w: .9, k: 'entry', head: 2.1 }, { a: 8.0, w: .9, k: 'entry', head: 2.1 }], E(-1)),
  V(AN + T, 5.0, AX - T, T, [win(-2.2, 1.2, { sill: 1.5, head: 2.25 }), win(.6, 1.2, { sill: 1.5, head: 2.25 })], E(1)),
  V(0, ZE, XE, T, [win(8.3, 1.18, { head: 2.36 }), win(10.0, 1.18, { head: 2.36 })], E(1)),
  H(0, W, ZE, T, [win(.73), fr(3.62), win(5.58), sm(13.4), sm(15.3), sm(19.0), sm(20.9), { a: 25.4, w: 1.3, k: 'entry', head: 2.2 }], E(1)),
  // pôvodná severná stena – nové otvory do prístavby
  H(T, XE, 0, T, [open(4.2, 2.6), open(10.6, 2.8), open(15.3, 2.3), open(21.3, 2.7)]),
  // prístavba
  V(AN + T, 0, 7.05, .25), V(AN + T, 0, 13.94, .21), V(AN + T, 0, 20.8, .24), V(AN + T, 0, 27.7, .36),
  V(AN + T, 0, 3.35, .1, [door(-1.0)]), V(AN + T, 0, 10.2, .1, [door(-1.0)]), V(AN + T, 0, 17.8, .1, [door(-1.0)]), V(AN + T, 0, 24.64, .1, [door(-1.0)]),
  // chodbové steny
  H(T, XS, ZN, C, [door(3.3, .9), door(13.5, .9), ent(16.6), ent(22.9)]),
  H(T, XE, ZC1, C, [door(4.8, .9), door(18.3, .9, { mat: 'entry' }), open(25.4, 1.3, { head: 2.2 })]),
  V(T, ZC1, XS, .4, [ent(5.75)]),
  // byt 04
  V(T, 2.95, 3.77, .1, [door(1.8)]), H(2.9, 3.87, 2.95, .1), V(2.95, ZN, 2.9, .1),
  V(2.95, ZN, 5.3, .1, [door(3.9, .7)]), H(5.3, 8.4, 2.95, .1), V(T, ZN, 8.4, .3), V(ZC0, ZC1, 4.2, .12),
  // byt 03 + zázemie v chodbovom trakte
  H(8.7, 11.8, 2.95, .1), V(2.95, ZN, 11.7, .1, [door(3.8, .7)]), V(T, ZN, 14.9, .3),
  V(ZC0, ZC1, 6.2, .12, [door(6.0, .7)]), V(ZC0, ZC1, 9.4, .12), V(ZC0, ZC1, 12.08, .12, [door(5.8, .7)]), V(ZC0, ZC1, 16.0, .2, [ent(5.75)]),
  // byty 02 a 01
  V(2.65, ZN, 17.65, .1, [door(3.6, .7)]), H(17.65, 19.9, 2.65, .1), V(T, ZN, 19.9, .25),
  V(2.65, ZN, 22.3, .1, [door(3.6, .7)]), H(20.15, 22.4, 2.65, .1),
  // juh: byt 05, sklady, vstup
  V(ZS, 9.4, 2.75, .1, [door(8.2)]), H(T, 2.85, 9.4, .1), V(ZS, ZE, 6.74, .1, [door(10.8)]), V(ZS, ZE, 9.77, .28),
  V(ZS, ZE, 15.9, .3, [door(8.0, .9)]), V(ZS, ZE, XS, .4),
];
const rooms1 = [
  { id: 'r042', name: 'Izba', area: 10.28, rect: [T, AN + T, 3.35, 0] },
  { id: 'r044', name: 'Izba', area: 12.67, rects: [[T, T, 3.77, 2.95], [T, 2.95, 2.9, ZN]], lx: 1.9, lz: 2.4 },
  { id: 'r041', name: 'Obývacia izba', area: 27.4, rects: [[3.87, T, 8.4, 2.95], [3.45, AN + T, 7.05, 0], [4.2, 0, 6.8, T], [3.0, 3.05, 5.3, ZN]], lx: 5.6, lz: -.4 },
  { id: 'r043', name: 'Kúpeľňa', area: 5.08, floor: 'tile', rect: [5.4, 3.05, 8.4, ZN] },
  { id: 'r045', name: 'Predsieň', area: 6.16, floor: 'tile', rect: [T, ZC0, 4.2, ZC1] },
  { id: 'r032', name: 'Izba', area: 10.28, rect: [7.3, AN + T, 10.2, 0] },
  { id: 'r031', name: 'Obývacia izba', area: 26.52, rects: [[8.7, T, 14.9, 2.95], [10.3, AN + T, 13.94, 0], [10.6, 0, 13.4, T], [11.8, 2.95, 14.9, ZN]], lx: 12.4, lz: -.4 },
  { id: 'r033', name: 'Kúpeľňa', area: 5.08, floor: 'tile', rect: [8.7, 3.05, 11.7, ZN] },
  { id: 'r035', name: 'Predsieň', area: 6.64, floor: 'tile', rect: [12.2, ZC0, 16.0, ZC1] },
  { id: 'r036', name: 'Sklad', area: 4.4, floor: 'tile', rect: [9.52, ZC0, 12.08, ZC1] },
  { id: 'r022', name: 'Izba', area: 10.28, rect: [17.9, AN + T, 20.8, 0] },
  { id: 'r021', name: 'Obývacia izba', area: 22.13, rects: [[15.2, T, 19.9, 2.65], [14.15, AN + T, 17.8, 0], [15.3, 0, 17.6, T], [15.2, 2.65, 17.65, ZN]], lx: 16.4, lz: -.4 },
  { id: 'r023', name: 'Kúpeľňa', area: 4.33, floor: 'tile', rect: [17.75, 2.75, 19.9, ZN] },
  { id: 'r012', name: 'Izba', area: 10.28, rect: [24.74, AN + T, 27.7, 0] },
  { id: 'r011', name: 'Obývacia izba', area: 25.28, rects: [[20.15, T, XS, 2.65], [21.04, AN + T, 24.64, 0], [21.3, 0, 24.0, T], [22.4, 2.65, XS, ZN]], lx: 22.8, lz: -.4 },
  { id: 'r013', name: 'Kúpeľňa', area: 4.48, floor: 'tile', rect: [20.15, 2.75, 22.3, ZN] },
  { id: 'r005', name: 'Technická miestnosť', area: 20.08, floor: 'concrete', rect: [W, AN + T, AX - T, 5.0] },
  { id: 'r003', name: 'Schodisko', area: 12.33, floor: 'tile', rect: [XS1, T, XE, ZC1], lx: 26.1, lz: 6.1 },
  { id: 'r004', name: 'Chodba', area: 14.13, floor: 'tile', rect: [16.2, ZC0, XS, ZC1] },
  { id: 'r054', name: 'Predsieň', area: 4.08, floor: 'tile', rect: [T, ZS, 2.75, 9.4] },
  { id: 'r051', name: 'Obývacia izba', area: 22.85, rects: [[2.85, ZS, 6.74, ZE], [T, 9.5, 2.85, ZE]], lx: 4.6, lz: 9.6 },
  { id: 'r052', name: 'Izba', area: 13.41, rect: [6.84, ZS, 9.77, ZE] },
  { id: 'r055', name: 'Chodba', area: 3.3, floor: 'tile', rect: [4.32, ZC0, 6.2, ZC1] },
  { id: 'r053', name: 'Kúpeľňa', area: 5.46, floor: 'tile', rect: [6.32, ZC0, 9.4, ZC1] },
  { id: 'r007', name: 'Spoločný sklad', area: 23.8, floor: 'concrete', rect: [10.05, ZS, 15.9, ZE] },
  { id: 'r006', name: 'Spoločný sklad', area: 33.94, floor: 'concrete', rect: [16.2, ZS, XS, ZE] },
  { id: 'r001', name: 'Vstupná predsieň', area: 12.79, floor: 'tile', rect: [XS1, ZS, XE, ZE] },
];
const furn1 = [
  // byt 04
  ['bed', 1.6, -1.9, 3, { w: 1.6 }], ['wardrobe', 3.03, -2.2, 1, { w: 1.6 }],
  ['bed', 1.6, 1.8, 3, { w: 1.6 }], ['wardrobe', 1.7, 4.55, 2, { w: 1.8 }],
  ['sofa', 6.55, -1.7, 1, { w: 2.0 }], ['coffee', 5.4, -1.7, 1], ['tv', 3.72, -2.0, 3, { w: 1.4 }], ['rug', 5.3, -1.7, 1],
  ['kitchen', 6.85, 2.63, 2, { w: 2.6 }], ['dining', 7.5, 1.4, 1, { n: 4 }],
  ['shower', 7.9, 4.4, 0], ['basin', 6.6, 3.32, 0, { w: .8 }], ['wc', 6.0, 4.45, 2],
  // byt 03
  ['bed', 8.4, -1.9, 3, { w: 1.6 }], ['wardrobe', 9.87, -2.2, 1, { w: 1.6 }],
  ['sofa', 13.45, -1.7, 1, { w: 2.0 }], ['coffee', 12.3, -1.7, 1], ['tv', 10.55, -2.0, 3, { w: 1.4 }], ['rug', 12.2, -1.7, 1],
  ['kitchen', 10.2, 2.63, 2, { w: 2.6 }], ['dining', 12.9, 1.6, 1, { n: 4 }],
  ['shower', 9.2, 4.4, 0], ['basin', 10.3, 3.32, 0, { w: .8 }], ['wc', 11.3, 4.45, 2],
  ['shelf', 10.8, 5.5, 0, { w: 2.0 }], ['wardrobe', 14.0, 5.63, 0, { w: 1.6 }],
  ['shower', 8.9, 5.8, 0], ['basin', 7.4, 5.58, 0, { w: .8 }], ['wc', 6.75, 6.65, 2], ['washer', 8.0, 6.7, 2],
  // byt 02
  ['bed', 19.7, -1.9, 1, { w: 1.6 }], ['wardrobe', 18.22, -2.2, 3, { w: 1.6 }],
  ['sofa', 14.65, -1.7, 3, { w: 2.0 }], ['coffee', 15.8, -1.7, 1], ['tv', 17.55, -2.0, 1, { w: 1.4 }], ['rug', 15.9, -1.7, 1],
  ['kitchen', 19.58, 1.5, 1, { w: 1.7 }], ['dining', 17.2, 1.5, 0, { n: 4 }],
  ['shower', 19.4, 3.25, 0], ['basin', 18.0, 4.0, 3, { w: .7 }], ['wc', 19.45, 4.5, 1],
  // byt 01
  ['bed', 26.6, -1.9, 1, { w: 1.6 }], ['wardrobe', 25.06, -2.2, 3, { w: 1.6 }],
  ['sofa', 21.55, -1.7, 3, { w: 2.0 }], ['coffee', 22.7, -1.7, 1], ['tv', 24.4, -2.0, 1, { w: 1.4 }], ['rug', 22.8, -1.7, 1],
  ['kitchen', 20.47, 1.5, 3, { w: 1.7 }], ['dining', 22.9, 1.5, 0, { n: 4 }],
  ['shower', 20.65, 3.25, 0], ['basin', 22.03, 4.0, 1, { w: .7 }], ['wc', 20.6, 4.5, 3],
  // byt 05
  ['wardrobe', 1.6, 7.82, 0, { w: 1.6 }], ['kitchen', .84, 10.7, 3, { w: 2.2 }],
  ['sofa', 4.8, 8.05, 0, { w: 2.2 }], ['coffee', 4.8, 9.2, 0], ['tv', 4.8, 11.7, 2, { w: 1.6 }], ['rug', 4.8, 9.4, 0],
  ['bed', 8.3, 8.9, 0, { w: 1.6 }], ['wardrobe', 9.44, 10.9, 1, { w: 1.8 }],
  // sklady, technika, vstup
  ...[10.9, 12.4, 13.9].map(x => ['shelf', x, 11.7, 2, { w: 1.3, h: 2.0 }]), ...[10.9, 12.4, 13.9].map(x => ['shelf', x, 7.72, 0, { w: 1.3, h: 2.0 }]),
  ...[17.1, 18.9, 20.7, 22.5].map(x => ['shelf', x, 11.7, 2, { w: 1.5, h: 2.0 }]), ...[20.6, 22.4].map(x => ['shelf', x, 7.72, 0, { w: 1.5, h: 2.0 }]),
  ['washer', 28.5, -2.8, 0], ['shelf', 29.9, 2.5, 1, { w: 2.4 }],
  ['plant', 27.0, 11.4, 0, { s: 1.1 }], ['shelf', 24.85, 8.6, 3, { w: 1.4, h: 1.1 }],
];
const annexOut = [[0, AN], [AX, AN], [AX, 5.0], [W, 5.0], [W, 0], [0, 0]];
const terr = (x) => [x, x + 3.4, -.3, -.2, AN - 3.2, AN, 'terrace', { walk: 1 }];

export default {
  brand: 'LEFA Solutions',
  title: 'Rezidencia Lučivná',
  bullets: [
    'Lučivná · bytový dom so <b>4 nadzemnými podlažiami</b> a výťahom',
    '1.NP: <b>5 bytov</b>, štyri s terasou do záhrady · spoločné sklady, technická miestnosť',
    '2.–3.NP: po <b>6 dvojizbových bytov</b> s balkónom alebo terasou',
    '4.NP: <b>veľký byt s 3 izbami a kuchyňou</b> + 4 dvojizbové byty s balkónom',
    'Pôdorys <b>28,06 × 12,47 m</b> + prístavba, na jej streche terasy bytov 2.NP',
  ],
  contact: 'LEFA Solutions s.r.o. · <a href="tel:+421948733133">0948 733 133</a><br><a href="mailto:info@lefasolutions.sk">info@lefasolutions.sk</a>',
  note: 'Vizualizácia je orientačná, vychádza z projektu pre stavebné povolenie (2/2026). Zariadenie interiéru, farby a okolie sú ilustračné, drobné detaily dispozície sú zjednodušené.',
  center: [14, 4, 5], sun: [26, 40, 34], shadowExtent: 46,
  topView: { center: [14.5, 0, 4.6], height: 33 },
  style: { roof: '#5b5f66', woodFloor: [196, 164, 124], facade: '#f3f1ec' },
  outline: out1,
  floors: [
    { name: '1. NP', y: 0, h: 2.75, outline: out1, walls: walls1, rooms: rooms1, furniture: furn1, stairs,
      roofSlab: { outline: annexOut, y: 3.28, t: .5, mat: 'concrete', walk: 1 },
      topBoxes: [[-.12, AX + .12, 3.1, 3.3, AN - .12, AN + .02, 'dark'], [-.12, 0, 3.1, 3.3, AN, 0, 'dark'], [AX, AX + .12, 3.1, 3.3, AN, 5.0, 'dark']],
      extras: [liftDoor, lift(-.3, 2.75)] },
    typical(2), typical(3), top(),
  ],
  base: [
    // výťahová šachta
    // sokel
    [-.03, W + .03, -.3, .45, Dp - .01, Dp + .03, 'stone'], [-.03, 0, -.3, .45, AN, Dp, 'stone'], [0, AX, -.3, .45, AN - .03, AN, 'stone'],
    // striešky nad vstupmi
    [25.1, 27.0, 2.45, 2.55, Dp, Dp + 1.3, 'dark'], [-1.2, 0, 2.45, 2.55, 5.3, 9.4, 'dark'],
    // predložené schody
    [25.1, 27.0, -.3, -.02, Dp, Dp + 1.5, 'concrete', { walk: 1 }], [-1.4, 0, -.3, -.02, 5.2, 9.5, 'concrete', { walk: 1 }],
  ],
  roof: {
    boxes: [[-.45, W + .45, 12.68, 12.84, -.45, Dp + .45, 'roof'], [-.5, W + .5, 12.6, 12.7, -.5, Dp + .5, 'dark']],
    gables: [{ x0: 0, x1: W, z0: 3.4, z1: 9.07, y: 12.84, pitch: 30, ridge: 'x', over: .25, mat: 'roof' }],
  },
  site: {
    terrain: { size: 180, cx: 14, cz: 5, seg: 4, h: () => -.32 },
    boxes: [
      terr(3.4), terr(10.2), terr(14.4), terr(21.2),
      [-3, 34, -.33, -.28, Dp, Dp + 3, 'paving', { walk: 1 }], [-3.5, 0, -.33, -.28, 4, 10.5, 'paving', { walk: 1 }],
      [-3, 34, -.33, -.29, Dp + 3, Dp + 8.5, 'paving'], [-60, 90, -.34, -.29, Dp + 8.5, Dp + 15, 'asphalt'],
      [27.6, 30.2, -.33, -.28, AN - 2.5, AN, 'paving', { walk: 1 }],
    ],
    trees: [[-7, -.32, -8, 1.2, 1], [5, -.32, -13, 1.1, 0], [17, -.32, -14, 1.3, 1], [30, -.32, -12, 1.1, 0], [38, -.32, -2, 1.2, 1], [39, -.32, 10, 1, 0],
      [-9, -.32, 3, 1.1, 0], [-10, -.32, 14, 1.2, 1], [-14, -.32, 34, 1.2, 0], [44, -.32, 34, 1.1, 1], [12, -.32, 36, 1.2, 1], [30, -.32, 37, 1, 0]],
    items: [['car', 3, Dp + 5.7, 0, { c: 0 }, -.29], ['car', 6, Dp + 5.7, 0, { c: 3 }, -.29], ['car', 11.5, Dp + 5.7, 0, { c: 1 }, -.29], ['car', 17.5, Dp + 5.7, 0, { c: 2 }, -.29], ['car', 20.5, Dp + 5.7, 0, { c: 0 }, -.29],
      ['lounge', 5.1, AN - 1.6, 0, {}, -.2], ['lounge', 11.9, AN - 1.6, 0, {}, -.2], ['lounge', 16.1, AN - 1.6, 0, {}, -.2], ['lounge', 22.9, AN - 1.6, 0, {}, -.2]],
  },
  views: [
    { id: 'exterier', label: 'Exteriér', pos: [44, 13, 36], look: [14, 5, 6] },
    { id: 'sever', label: 'Záhradná strana', pos: [-12, 11, -24], look: [14, 4, 3] },
    { id: 'vstup', label: 'Vstup', room: 'r001', walk: 1, pos: [26.6, 0, 11.2], look: [25.9, 1.1, 5] },
    { id: 'byt1', label: '1.NP · byt s terasou', room: 'r041', walk: 1, pos: [5.5, 0, 2.2], look: [5.4, 1.0, -3.3] },
    { id: 'byt1izba', label: '1.NP · izba', room: 'r042', walk: 1, pos: [2.9, 0, -.5], look: [1.2, .8, -2.6] },
    { id: 'schodisko', label: 'Schodisko', room: 'n2st', walk: 1, pos: [27.0, FH, 6.6], look: [25.5, FH + .5, 2.2] },
    { id: 'byt2', label: '2.NP · obývačka juh', room: 'n2e1', walk: 1, pos: [15.9, FH, 8.0], look: [13.4, FH + 1.0, 11.6] },
    { id: 'kuchyna2', label: '2.NP · kuchyňa', walk: 1, pos: [14.9, FH, 10.9], look: [18.2, FH + .9, 11.3] },
    { id: 'izba2', label: '2.NP · izba', room: 'n2e2', walk: 1, pos: [12.1, FH, 11.4], look: [10.2, FH + .8, 8.3] },
    { id: 'kupelna2', label: '2.NP · kúpeľňa', room: 'n2e3', walk: 1, pos: [16.9, FH, 8.0], look: [18.3, FH + .5, 9.7] },
    { id: 'byt2s', label: '2.NP · byt s terasou', room: 'n2b1', walk: 1, pos: [12.8, FH, 4.4], look: [10.6, FH + 1.1, .2] },
    { id: 'terasa', label: 'Terasa 2.NP', room: 'ter2', walk: 1, pos: [8.0, FH, -3.0], look: [15, FH + 1.0, -1.2] },
    { id: 'byt3', label: '3.NP · obývačka', room: 'n3f1', walk: 1, pos: [21.7, 2 * FH, 7.9], look: [23.6, 2 * FH + 1.0, 11.8] },
    { id: 'byt4', label: '4.NP · veľký byt', room: 'g6', walk: 1, pos: [4.7, 3 * FH, 8.0], look: [7.6, 3 * FH + .9, 11.6] },
    { id: 'byt4o', label: '4.NP · obývačka', room: 'g5', walk: 1, pos: [3.5, 3 * FH, 8.0], look: [1.2, 3 * FH + .8, 11.2] },
    { id: 'balkon', label: 'Balkón 4.NP', walk: 1, pos: [14.7, 3 * FH, 13.0], look: [0, 3 * FH + .9, 15.5] },
  ],
};
