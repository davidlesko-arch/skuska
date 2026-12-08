// Smrekový dvor – Veľká Lomnica. Podklad: PD Jozef Lech (1.NP, 2.NP, pohľady), 09/2026.
// Súradnice v metroch: x pozdĺž domu (0–20,5), z od zadnej fasády (0) k prednej (11,0), terasa po 16,0.
import { H, V, rectOutline } from './engine.js';

const W = 20.5, Dp = 11, E = .4;            // vonkajší rozmer, hrúbka obvodovej steny
const ZM0 = 3.673, ZM1 = 3.923;              // stredná nosná stena
const Y2 = 3.0, HH = 2.72;                   // úroveň 2.NP, svetlá výška

/* ---------- 1.NP ---------- */
const win = (a, w, o = {}) => ({ a, w, k: 'win', ...o });
const small = a => ({ a, w: .6, k: 'win', sill: 1.35, head: 2.0, n: 1 });
const fr = (a, w = 2, o = {}) => ({ a, w, k: 'french', ...o });
const door = (a, w = .8, o = {}) => ({ a, w, k: 'door', ...o });
const entry = a => ({ a, w: 1.1, k: 'entry', head: 2.2 });

const walls1 = [
  H(0, W, 0, E, [entry(2.476), win(4.476, 1.5, { head: 2.3 }), small(7.226), entry(9.126), entry(10.576), small(13.801), entry(15.801), win(18.001, 1.5, { head: 2.3 })], { ext: 1, out: -1 }),
  H(0, W, Dp - E, E, [fr(1.335), fr(3.9), fr(7.85), fr(10.635), fr(14.6), fr(17.165)], { ext: 1, out: 1 }),
  V(E, Dp - E, 0, E, [small(2.25), fr(4.65, 1.5, { rail: 1 })], { ext: 1, out: -1 }),
  V(E, Dp - E, W - E, E, [win(4.65, 1.5, { head: 2.3 })], { ext: 1, out: 1 }),
  // medzibytové steny
  V(E, Dp - E, 6.80, .25), V(E, Dp - E, 13.45, .25),
  V(E, ZM0, 10.30, .25), V(6.885, Dp - E, 10.30, .25, [door(7.05, .8, { swing: -1 })]),
  // stredná stena
  H(E, 6.80, ZM0, .25, [door(2.5, .8)]), H(7.05, 10.30, ZM0, .25, [door(9.15, .8)]), H(10.55, 13.45, ZM0, .25), H(13.70, W - E, ZM0, .25, [door(15.8, .8)]),
  // priečky – zadný trakt
  V(E, ZM0, 2.035, .115, [door(2.6, .7, { swing: -1 })]), V(E, ZM0, 3.65, .115, [door(2.7, .8)]),
  V(E, ZM0, 8.685, .115, [door(2.6, .7, { swing: -1 })]),
  V(E, ZM0, 15.335, .115, [door(2.6, .7, { swing: -1 })]), V(E, ZM0, 16.95, .115, [door(2.7, .8)]),
  // priečky – predný trakt
  V(6.885, Dp - E, 3.785, .115, [door(7.05, .8)]), H(3.785, 6.80, 6.885, .115),
  H(10.55, 13.45, 6.885, .115),
  V(6.885, Dp - E, 17.085, .115, [door(7.05, .8)]), H(17.085, W - E, 6.885, .115),
];
const apt1 = (dx, n, mid) => [
  { id: n + 'bath', name: 'Kúpeľňa', floor: 'tile', rect: [.4 + dx, .4, 2.035 + dx, ZM0] },
  { id: n + 'hall', name: 'Chodba', floor: 'tile', rect: [2.15 + dx, .4, 3.65 + dx, ZM0] },
  ...(mid ? [] : [{ id: n + 'room', name: 'Izba', area: 9.93, accent: 'e', rect: [3.765 + dx, .4, 6.8 + dx, ZM0] }]),
  { id: n + 'liv', name: 'Obývačka s kuchyňou', area: mid ? 31.03 : 31.53, accent: [['w', 7.0, Dp - E]], rects: [[.4 + dx, ZM1, 3.785 + dx, Dp - E], [3.785 + dx, ZM1, 6.8 + dx, 6.885]], lx: 2.1 + dx, lz: 7.6 },
  { id: n + 'bed', name: 'Spálňa', area: 10.44, accent: 'e', rect: [3.9 + dx, 7.0, 6.8 + dx, Dp - E] },
];
const furn1 = (dx, mid) => [
  ['wc', 1.5 + dx, .78, 0], ['basin', .68 + dx, 1.7, 3], ['shower', .87 + dx, 3.2, 2, { w: .9, d: .9 }], ['washer', 1.72 + dx, 3.35, 2],
  ['wardrobe', 2.42 + dx, 1.2, 3, { w: 1.4, d: .5 }],
  ...(mid ? [] : [['bed', 5.72 + dx, 1.75, 1, { w: 1.6, d: 2.0 }], ['wardrobe', 5.25 + dx, 3.36, 2, { w: 2.6 }]]),
  ['dining', 2.1 + dx, 5.35, 0, { n: 6 }], ['rug', 2.0 + dx, 8.7, 1, { w: 2.6, d: 2.2 }],
  ['sofa', .9 + dx, 8.7, 3, { w: 2.3 }], ['coffee', 2.15 + dx, 8.7, 1], ['tv', 3.58 + dx, 9.3, 1, { w: 1.6 }], ['plant', .75 + dx, 10.25, 0],
  ['kitchen', 5.25 + dx, 4.23, 0, { w: 2.9, hob: -.5, dark: 1 }], ['kitchen', 6.49 + dx, 5.75, 1, { w: 1.7, sink: .1, upper: false, dark: 1 }], ['kitchen', 4.9 + dx, 6.57, 2, { w: .62, fridge: 0, upper: false, dark: 1 }],
  ['bed', 5.72 + dx, 9.0, 1, { w: 1.6, d: 2.0 }], ['wardrobe', 5.4 + dx, 7.3, 0, { w: 2.6 }], ['plant', 4.2 + dx, 10.3, 0, { s: .8 }],
  ['floorlamp', .75 + dx, 7.25, 0], ['art', .425 + dx, 8.7, 3, { w: 1.5, h: .75, y: 1.3, k: 2 }], ['mirror', 3.64 + dx, 1.35, 1], ['towel', 2.02 + dx, 1.7, 1],
  ...(mid ? [] : [['desk', 4.45 + dx, .72, 0]]),
];
const R = 3.0 / 18; // výška stupňa
const stairs = [
  { x: 11.95, z: 3.17, dir: [1, 0], n: 2, w: 1, tread: .25, i0: 0, rise: R },
  { x: 12.45, z: 3.17, dir: [1, 0], n: 3, w: 1, tread: 1 / 3, i0: 2, rise: R },
  { x: 12.95, z: 2.67, dir: [0, -1], n: 5, w: 1, tread: .254, i0: 5, rise: R },
  { x: 12.95, z: 1.40, dir: [0, -1], n: 3, w: 1, tread: 1 / 3, i0: 10, rise: R },
  { x: 12.45, z: .90, dir: [-1, 0], n: 4, w: 1, tread: .25, i0: 13, rise: R },
];

/* ---------- 2.NP ---------- */
const hi = a => ({ a, w: .9, k: 'win', sill: 1.5, head: 2.15, n: 1 });
const walls2 = [
  H(0, W, 0, E, [hi(5.975), hi(8.80), hi(11.05), hi(14.45)], { ext: 1, out: -1 }),
  H(0, W, Dp - E, E, [fr(1.335), fr(3.9), fr(7.85), fr(10.635), fr(14.635), fr(17.2)], { ext: 1, out: 1 }),
  V(E, Dp - E, 0, E, [fr(1.65, 1.5, { rail: 1 }), fr(4.65, 1.5, { rail: 1 })], { ext: 1, out: -1 }),
  V(E, Dp - E, W - E, E, [fr(1.65, 1.5, { rail: 1 }), fr(4.65, 1.5, { rail: 1 })], { ext: 1, out: 1 }),
  V(ZM1, Dp - E, 6.80, .25),
  V(E, Dp - E, 10.30, .25, [door(2.45, 1.0, { mat: 'entry', swing: -1 }), door(6.3, .8, { swing: -1 })]),
  V(E, Dp - E, 13.45, .25, [door(4.4, .9, { mat: 'entry' })]),
  H(E, 10.30, ZM0, .25, [door(4.4, .8), door(6.0, .8)]), H(11.45, 13.45, ZM0, .25), H(13.70, W - E, ZM0, .25, [door(14.5, .7, { swing: -1 }), door(16.1, .8, { swing: -1 })]),
  // byt 4 – zadný trakt
  V(E, ZM0, 5.685, .115), H(5.80, 10.30, 2.06, .115, [door(6.0, .7, { swing: -1 }), door(7.7, .7, { swing: -1 })]), V(E, 2.06, 6.80, .115),
  // byt 5 – predsieň, kúpeľňa, spálňa
  H(10.55, 13.45, 5.9, .25, [door(10.7, .9, { mat: 'entry' })]), V(6.15, 7.45, 11.75, .115, [door(6.45, .7)]), H(10.55, 13.45, 7.45, .115, [door(10.75, .8)]),
  // byt 6 – predsieň
  V(ZM1, 5.6, 15.65, .115, [door(4.5, .8)]), H(13.70, 15.765, 5.6, .115),
  V(E, ZM0, 15.735, .115),
];
const rooms2 = [
  { id: 'b4bed', name: 'Spálňa', area: 17.30, accent: 'n', rect: [.4, .4, 5.685, ZM0] },
  { id: 'b4wc', name: 'WC', area: 1.79, floor: 'tile', rect: [5.8, .4, 6.8, 2.06] },
  { id: 'b4bath', name: 'Kúpeľňa', area: 5.28, floor: 'tile', rect: [6.915, .4, 10.3, 2.06] },
  { id: 'b4hall', name: 'Chodba', area: 6.75, floor: 'tile', rect: [5.8, 2.175, 10.3, ZM0] },
  { id: 'b4liv', name: 'Obývačka s kuchyňou', area: 42.73, rect: [.4, ZM1, 6.8, Dp - E] },
  { id: 'b5liv', name: 'Obývačka s kuchyňou', area: 21.70, accent: [['e', 7.4, Dp - E]], rect: [7.05, ZM1, 10.3, Dp - E] },
  { id: 'b5hall', name: 'Predsieň', area: 2.49, floor: 'tile', rect: [10.55, 6.15, 11.75, 7.45] },
  { id: 'b5bath', name: 'Kúpeľňa', area: 3.36, floor: 'tile', rect: [11.865, 6.15, 13.45, 7.45] },
  { id: 'b5bed', name: 'Spálňa', area: 8.73, accent: 'e', rect: [10.55, 7.565, 13.45, Dp - E] },
  { id: 'st2', name: 'Schodisko', floor: 'tile', rects: [[10.55, .4, 11.45, ZM1], [10.55, ZM0, 13.45, 5.9]], lx: 11.0, lz: 4.8 },
  { id: 'b6bath', name: 'Kúpeľňa', area: 6.66, floor: 'tile', rect: [13.7, .4, 15.735, ZM0] },
  { id: 'b6bed', name: 'Spálňa', area: 13.91, accent: 'n', rect: [15.85, .4, 20.1, ZM0] },
  { id: 'b6hall', name: 'Predsieň', area: 3.05, floor: 'tile', rect: [13.7, ZM1, 15.65, 5.6] },
  { id: 'b6liv', name: 'Obývačka s kuchyňou', area: 39.26, rects: [[15.765, ZM1, 20.1, Dp - E], [13.7, 5.715, 15.765, Dp - E]], lx: 17.4, lz: 8 },
];
const furn2 = [
  ['bed', 2.3, 1.55, 0, { w: 1.8 }], ['wardrobe', 5.37, 2.0, 1, { w: 3.0 }],
  ['wc', 6.3, .78, 0], ['shower', 7.4, .87, 0, { w: .9, d: .9 }], ['basin', 8.7, .66, 0, { w: 1.0 }], ['washer', 9.95, 1.3, 1],
  ['wardrobe', 9.3, 2.42, 0, { w: 1.6, d: .45 }],
  ['dining', 2.1, 5.45, 0, { n: 6 }], ['kitchen', .72, 8.6, 3, { w: 3.6, hob: 1.15, sink: .1, fridge: -1.5, dark: 1 }],
  ['rug', 5.0, 8.3, 1, { w: 3.0, d: 2.4 }], ['sofa', 4.4, 8.3, 3, { w: 2.4 }], ['coffee', 5.5, 8.3, 1], ['armchair', 5.4, 6.55, 0], ['armchair', 5.4, 10.0, 2], ['tv', 6.6, 8.3, 1],
  // byt 5
  ['kitchen', 8.9, 4.23, 0, { w: 2.75, sink: .3, fridge: -1.07, dark: 1 }], ['kitchen', 9.99, 5.45, 1, { w: 1.7, hob: 0, upper: false, dark: 1 }],
  ['dining', 7.9, 6.15, 1, { round: false, w: 1.2, d: .8, n: 2 }],
  ['sofa', 9.8, 8.6, 1, { w: 2.0 }], ['coffee', 8.6, 8.6, 1, { w: .9 }], ['armchair', 8.6, 10.05, 2], ['tv', 7.25, 8.6, 3, { w: 1.5 }],
  ['wc', 12.25, 6.48, 0], ['shower', 13.03, 6.57, 0, { w: .8, d: .8 }], ['basin', 13.17, 7.18, 1, { w: .5 }],
  ['bed', 12.37, 9.1, 1, { w: 1.6, d: 2.0, tables: false }], ['wardrobe', 10.87, 9.4, 3, { w: 1.6, d: .55 }],
  // byt 6
  ['wc', 15.0, .78, 0], ['basin', 13.98, 2.0, 3], ['shower', 14.17, 3.2, 2, { w: .9, d: .9 }], ['washer', 14.02, .9, 3],
  ['bed', 18.1, 1.55, 0, { w: 1.8 }], ['wardrobe', 16.17, 1.9, 3, { w: 2.8 }],
  ['wardrobe', 14.6, 5.33, 2, { w: 1.6, d: .45 }],
  ['dining', 18.3, 5.45, 0, { n: 6 }], ['kitchen', 19.78, 8.6, 1, { w: 3.6, hob: -1.15, sink: -.1, fridge: 1.5, dark: 1 }],
  ['rug', 16.9, 8.3, 1, { w: 3.0, d: 2.4 }], ['sofa', 17.9, 8.3, 1, { w: 2.4 }], ['coffee', 16.8, 8.3, 1], ['armchair', 16.9, 6.55, 0], ['armchair', 16.9, 10.0, 2], ['tv', 13.95, 8.3, 3],
  ['island', 2.55, 8.6, 3, { w: 1.8, d: .85, dark: 1, stools: 3 }], ['floorlamp', 4.25, 6.75, 0], ['art', 2.1, 3.94, 0, { w: 1.3, h: .8, k: 1 }], ['plant', .8, 3.35, 0, { s: .9 }], ['console', 7.2, 2.19, 0, { w: .8 }],
  ['floorlamp', 9.95, 10.05, 0], ['art', 10.285, 8.6, 1, { w: 1.3, h: .7, k: 0 }], ['towel', 12.6, 7.43, 2, { w: .4 }],
  ['island', 17.95, 8.6, 1, { w: 1.8, d: .85, dark: 1, stools: 3 }], ['floorlamp', 17.7, 6.8, 0], ['art', 18.3, 3.94, 0, { w: 1.3, h: .8, k: 2 }], ['plant', 19.7, 3.35, 0, { s: .9 }],
  ['outdoor', 4.6, 11.55, 0, { n: 2 }], ['outdoor', 9.0, 11.55, 0, { n: 2 }], ['outdoor', 16.6, 11.55, 0, { n: 2 }],
  ['plant', 1.0, 11.75, 0, { s: .9 }], ['plant', 13.0, 11.75, 0, { s: .9 }], ['plant', 19.0, 11.75, 0, { s: .9 }],
];

const ground = z => z <= .5 ? 0 : z >= 11 ? -2.4 : -2.4 * (z - .5) / 10.5;

export default {
  brand: 'LEFA Solutions',
  title: 'Smrekový dvor – Veľká Lomnica',
  bullets: [
    'Veľká Lomnica · <b>ulica Smreková</b> · výhľad na Tatry',
    '<b>6 bytových jednotiek</b> v dome – 3 byty na prízemí, 3 apartmány na poschodí',
    '1.NP: 3-izb. <b>62,16 m²</b> + terasa 21,7 m² · 2-izb. <b>51,73 m²</b> + terasa 26,2 m²',
    '2.NP: 2-izb. <b>74,05 m²</b> · <b>36,28 m²</b> · <b>62,88 m²</b> + balkón',
    'Kryté parkovanie pod terasou · exteriérové žalúzie · príprava na klimatizáciu',
  ],
  contact: 'LEFA Solutions s.r.o. · <a href="tel:+421948733133">0948 733 133</a><br><a href="mailto:info@lefasolutions.sk">info@lefasolutions.sk</a>',
  note: 'Vizualizácia je orientačná, vychádza z projektovej dokumentácie. Zariadenie interiéru a okolie sú ilustračné.',
  center: [10.25, 0, 7], sun: [16, 30, 24], shadowExtent: 32,
  topView: { center: [10.25, 0, 7.2], height: 21 },
  outline: rectOutline(0, 0, W, Dp),
  floors: [
    { name: 'Prízemie', y: 0, h: HH, walls: walls1, stairs,
      rooms: [...apt1(0, 'b1'), ...apt1(6.65, 'b2', true), ...apt1(13.3, 'b3'),
        { id: 'st1', name: 'Schodisko', area: 6.37, floor: 'tile', rect: [10.55, .4, 13.45, ZM0], lx: 11.3, lz: 2.4 }],
      furniture: [...furn1(0), ...furn1(6.65, true), ...furn1(13.3)],
      extras: [[0, .95, 0, HH, Dp, 12.15, 'dark']],
    },
    { name: 'Poschodie', y: Y2, h: HH, walls: walls2, rooms: rooms2, furniture: furn2, voids: [[11.45, .4, 13.45, ZM0]],
      extras: [[19.55, W, 0, HH, Dp, 12.15, 'dark'], [11.43, 11.47, .98, 1.02, 1.4, ZM0, 'frame'],
        [0, W, -.28, -.02, Dp, 12.15, 'dark'], [.05, 19.55, -.02, 0, Dp, 12.1, 'terrace', { walk: 1 }], [.05, W - .05, -.31, -.28, Dp, 12.1, 'soffit', { cast: false }],
        [6.9, 6.95, 0, 1.9, Dp, 12.1, 'frost'], [13.55, 13.6, 0, 1.9, Dp, 12.1, 'frost']],
      glass: [[11.44, 11.46, .05, 1.0, 1.4, ZM0], [0, 19.55, 0, 1.1, 12.11, 12.13], [.02, .04, 0, 1.1, Dp, 12.13]],
    },
  ],
  // podnož, terasa na stĺpoch, balkón 2.NP
  base: [
    [.01, W - .01, -2.9, -.29, .01, Dp - .01, 'stone'],
    [0, W, -.27, -.02, Dp, 16, 'dark'], [.05, W - .05, -.02, 0, Dp, 15.95, 'terrace', { walk: 1 }],
    [6.85, 6.9, 0, 1.9, Dp, 13.6, 'frost'], [13.65, 13.7, 0, 1.9, Dp, 13.6, 'frost'],
    [0, W, -.04, 0, -1.7, 0, 'paving', { walk: 1 }],
  ],
  baseGlass: [
    [0, W, 0, 1.1, 15.96, 15.98], [.02, .04, 0, 1.1, 12.15, 15.98], [W - .04, W - .02, 0, 1.1, Dp, 15.98],
    [6.86, 6.88, 0, 1.1, 13.6, 15.98], [13.66, 13.68, 0, 1.1, 13.6, 15.98],
  ],
  columns: [[.3, 15.7, -2.4, -.27], [6.875, 15.7, -2.4, -.27], [13.675, 15.7, -2.4, -.27], [W - .3, 15.7, -2.4, -.27]],
  roof: {
    slab: { y: 6.0, t: .28 },
    boxes: [[-.35, W + .35, 5.9, 6.38, -.35, 12.55, 'dark'], [-.3, W + .3, 5.86, 5.9, -.3, 12.5, 'soffit', { cast: false }]],
  },
  site: {
    terrain: { size: 150, cx: 10, cz: 8, seg: 150, h: (x, z) => ground(z) - .03 },
    boxes: [
      [-4, W + 4, -2.44, -2.4, Dp, 23, 'paving', { walk: 1 }], [-40, 60, -2.45, -2.41, 23, 29.5, 'asphalt'],
      [-.6, 0, -2.9, -1.2, 9, 16, 'stone'], [W, W + .6, -2.9, -1.2, 9, 16, 'stone'],
    ],
    trees: [[-6, -1.2, 6, 1.2, 1], [-8, -2.4, 14, 1, 0], [27, -1.4, 7, 1.3, 1], [29, -2.4, 15, 1, 0], [-5, 0, -7, 1.1, 0], [8, 0, -9, 1.3, 1], [19, 0, -8, 1, 0], [30, 0, -5, 1.2, 1], [-12, -2.4, 34, 1.2, 0], [34, -2.4, 33, 1.1, 1], [12, -2.4, 36, 1.3, 0]],
    items: [
      ['car', 3.6, 13.3, 0, { c: 0 }, -2.4], ['car', 10.3, 13.3, 0, { c: 1 }, -2.4], ['car', 17.0, 13.4, 0, { c: 2 }, -2.4],
      ['outdoor', 3.4, 14.4, 0, { n: 4 }, 0], ['outdoor', 10.2, 14.4, 0, { n: 4 }, 0], ['outdoor', 17.0, 14.4, 0, { n: 4 }, 0], ['planter', 1.2, 15.92, 2, { w: 1.8 }, 0], ['planter', 12.2, 15.92, 2, { w: 1.8 }, 0], ['planter', 15.0, 15.92, 2, { w: 1.8 }, 0],
      ['lounge', 3.4, 12.2, 0, {}, 0], ['plant', 6.3, 15.4, 0, { s: 1.2 }, 0], ['lounge', 10.2, 12.2, 0, {}, 0], ['plant', 7.5, 15.4, 0, { s: 1.1 }, 0], ['lounge', 17.0, 12.2, 0, {}, 0], ['plant', 19.9, 15.4, 0, { s: 1.2 }, 0],
    ],
  },
  views: [
    { id: 'exterier', label: 'Exteriér', pos: [-9, 4.5, 31], look: [10, .6, 9] },
    { id: 'vstupy', label: 'Vstupy', pos: [29, 6, -15], look: [10, 1.5, 5] },
    { id: 'byt1', label: 'Byt 1 · obývačka', room: 'b1liv', walk: 1, pos: [2.0, 0, 10.4], look: [3.1, 1.1, 4.4] },
    { id: 'byt1-kuchyna', label: 'Kuchyňa', walk: 1, pos: [2.9, 0, 7.4], look: [6.0, 1.1, 4.5] },
    { id: 'byt1-spalna', label: 'Spálňa', room: 'b1bed', walk: 1, pos: [4.25, 0, 10.25], look: [6.1, .7, 8.0] },
    { id: 'byt1-kupelna', label: 'Kúpeľňa', room: 'b1bath', walk: 1, pos: [1.75, 0, 3.4], look: [.9, .8, .9] },
    { id: 'terasa', label: 'Terasa', walk: 1, pos: [.9, 0, 13.3], look: [9, 1.1, 13.6] },
    { id: 'schodisko', label: 'Schodisko', room: 'st1', walk: 1, pos: [11.0, 0, 1.2], look: [12.9, 1.2, 3.2] },
    { id: 'apartman4', label: 'Apartmán 4 · obývačka', room: 'b4liv', walk: 1, pos: [6.3, Y2, 10.1], look: [1.6, Y2 + 1.2, 5.2] },
    { id: 'apartman4-spalna', label: 'Spálňa', room: 'b4bed', walk: 1, pos: [4.9, Y2, 3.2], look: [1.8, Y2 + .8, 1.2] },
    { id: 'apartman5', label: 'Apartmán 5', room: 'b5liv', walk: 1, pos: [8.9, Y2, 10.3], look: [8.7, Y2 + 1.1, 4.6] },
    { id: 'apartman6', label: 'Apartmán 6', room: 'b6liv', walk: 1, pos: [14.2, Y2, 10.1], look: [19, Y2 + 1.2, 5.2] },
    { id: 'balkon', label: 'Balkón', walk: 1, pos: [1.2, Y2, 11.55], look: [14, Y2 + 1.2, 12.4] },
  ],
};
