// Rodinný dom – Malý Šariš. Podklad: skica 1.NP a 2.NP, Jozef Lech, 03/2026.
// Súradnice v metroch: x zľava doprava (0–17,0), z zhora nadol podľa pôdorysu (0–26,2).
import { H, V, parapet } from './engine.js';

const T = .45, Y2 = 3.3, H1 = 3.0, H2 = 2.6;
const fr = (a, w, o = {}) => ({ a, w, k: 'french', head: 2.35, ...o });
const win = (a, w, sill, head, o = {}) => ({ a, w, k: 'win', sill, head, ...o });
const door = (a, w = .8, o = {}) => ({ a, w, k: 'door', ...o });
const E = (o) => ({ ext: 1, out: o });

const out1 = [[0, 0], [5.715, 0], [5.715, 5.75], [10.25, 5.75], [10.25, 12.9], [17.016, 12.9], [17.016, 21.42], [8.0, 21.42], [8.0, 26.2], [0, 26.2]];
const out2 = [[3.75, 12.9], [14.75, 12.9], [14.75, 21.42], [7.55, 21.42], [7.55, 17.5], [3.75, 17.5]];
const VOID = [4.2, 15.05, 7.6, 17.05];

const walls1 = [
  // obvod
  H(0, 5.715, 0, T, [fr(4.0, .6, { n: 1 })], E(-1)),
  V(T, 26.2 - T, 0, T, [win(1.1, .6, 1.5, 2.1, { n: 1 }), win(6.75, 3.3, 1.05, 1.65, { n: 3 }), win(19.2, 2, 1.7, 2.3), win(22.6, 2, 1.7, 2.3)], E(-1)),
  V(T, 5.75, 5.265, T, [fr(2.7, 3.0, { n: 3 })], E(1)),
  H(5.265, 10.25, 5.75, T, [fr(5.72, 4.08, { head: 2.85, n: 3 })], E(-1)),
  V(6.2, 13.35, 9.8, T, [fr(6.4, 4.0, { head: 2.85, n: 3 })], E(1)),
  H(10.25, 17.016, 12.9, T, [fr(10.6, 2.0), fr(13.95, 2.0)], E(-1)),
  V(12.9, 21.42, 16.566, T, [], E(1)),
  H(8.0, 16.566, 20.97, T, [{ a: 8.5, w: .9, k: 'entry', head: 2.35 }, win(12.4, 2, 1.7, 2.3)], E(1)),
  V(20.97, 26.2, 7.55, T, [], E(1)),
  H(0, 8.0, 25.75, T, [{ a: 1.5, w: 5, k: 'garage', head: 2.85 }], E(1)),
  // vnútorné
  H(T, 5.265, 2.335, .115, [door(2.3, .6), door(4.1, .6)]), V(T, 2.335, 3.19, .115),
  H(T, 5.265, 5.95, .25, [door(4.35)]),
  V(6.2, 17.2, 3.9, .3, [{ a: 6.9, w: 3.3, k: 'open', head: 2.1 }, door(16.3, .8, { swing: -1 })]),
  H(T, 3.9, 10.7, .115, [{ a: 2.3, w: .7, k: 'open' }]), H(T, 3.9, 13.05, .3, [door(1.2)]),
  H(T, 3.9, 17.2, .3, [door(.65)]), H(3.9, 10.05, 17.2, .3, [door(8.45)]),
  V(17.5, 20.97, 7.55, T, [door(17.9, .8, { swing: -1 })]),
  V(13.35, 17.2, 9.8, .25), V(17.2, 20.97, 10.05, .25, [door(17.75), door(19.3, .7)]),
  V(13.35, 18.715, 13.25, .115, [door(17.85, .7)]), H(10.3, 13.25, 17.4, .115, [door(12.2, .8, { swing: -1 })]),
  H(10.3, 16.566, 18.715, .25, [door(12.6, .7)]), V(18.965, 20.97, 11.4, .115),
];
const rooms1 = [
  { id: 'kup1', name: 'Kúpeľňa', floor: 'tile', rect: [T, T, 3.19, 2.335] },
  { id: 'sat1', name: 'Šatník', rect: [3.305, T, 5.265, 2.335] },
  { id: 'spalna', name: 'Spálňa', area: 16.9, rect: [T, 2.45, 5.265, 5.95] },
  { id: 'kuchyna', name: 'Kuchyňa', area: 15.5, floor: 'tile', rect: [T, 6.2, 3.9, 10.7] },
  { id: 'sat2', name: 'Šatník', area: 7.7, rect: [T, 10.815, 3.9, 13.05] },
  { id: 'tech', name: 'Technická miestnosť', area: 13.3, floor: 'tile', rect: [T, 13.35, 3.9, 17.2] },
  { id: 'obyv', name: 'Obývačka s jedálňou', area: 61.6, rect: [3.9, 6.2, 9.8, 17.2], lx: 7, lz: 10.5 },
  { id: 'garaz', name: 'Garáž', area: 58.6, floor: 'concrete', rect: [T, 17.5, 7.55, 25.75] },
  { id: 'zadv', name: 'Zádverie', area: 7.1, floor: 'tile', rect: [8.0, 17.5, 10.05, 20.97] },
  { id: 'chodba', name: '', floor: 'tile', rect: [10.3, 17.515, 13.25, 18.715] },
  { id: 'izba', name: 'Izba', area: 12.9, rect: [10.05, 13.35, 13.25, 17.4] },
  { id: 'spalna2', name: 'Spálňa', area: 17.1, rect: [13.365, 13.35, 16.566, 18.715] },
  { id: 'wc', name: 'WC', floor: 'tile', rect: [10.3, 18.965, 11.4, 20.97] },
  { id: 'kup2', name: 'Kúpeľňa', area: 10.1, floor: 'tile', rect: [11.515, 18.965, 16.566, 20.97] },
];
const furn1 = [
  ['shower', .95, .95, 0], ['basin', 2.35, .72, 0, { w: 1.4 }], ['wardrobe', 3.63, 1.4, 3, { w: 1.8 }], ['wardrobe', 4.95, 1.4, 1, { w: 1.8 }],
  ['bed', 1.6, 4.2, 3, { w: 1.8 }],
  ['kitchen', .77, 8.45, 3, { w: 4.4, sink: 0, dark: 1, upper: false }], ['kitchen', 2.5, 6.52, 0, { w: 2.8, dark: 1 }], ['kitchen', 2.5, 10.38, 2, { w: 2.8, dark: 1, fridge: -1.1 }],
  ['island', 2.45, 8.45, 1, { w: 1.5, d: .95, dark: 1 }],
  ['wardrobe', .77, 11.93, 3, { w: 2.2 }], ['wardrobe', 3.58, 11.93, 1, { w: 2.2 }],
  ['washer', 3.55, 14.6, 1], ['washer', 3.55, 15.3, 1], ['shelf', .65, 15.2, 3, { w: 2.4 }],
  ['dining', 7.6, 7.9, 0, { round: false, w: 2.4, d: 1.0, n: 6 }],
  ['rug', 6.5, 12.6, 0, { w: 3.2, d: 2.6 }], ['sofa', 6.6, 10.9, 0, { w: 1.6 }], ['sofa', 5.2, 12.6, 3, { w: 2.0 }], ['sofa', 6.6, 14.3, 2, { w: 1.6 }], ['coffee', 6.7, 12.6, 1], ['tv', 9.57, 12.9, 1, { w: 2.6 }], ['plant', 9.3, 15.9, 0, { s: 1.2 }],
  ['car', 2.5, 21.6, 0, { c: 0 }], ['car', 5.6, 21.6, 0, { c: 1 }],
  ['wardrobe', 8.3, 19.6, 3, { w: 1.8, d: .5 }],
  ['wardrobe', 12.93, 15.2, 1, { w: 3.4 }], ['sofa', 10.55, 16.2, 3, { w: 1.8 }], ['desk', 11.3, 13.72, 0],
  ['bed', 15.4, 16.1, 1, { w: 1.8 }], ['wardrobe', 13.7, 15.2, 3, { w: 3.4 }], ['desk', 14.9, 13.72, 0],
  ['wc', 10.85, 20.6, 2], ['shower', 12.0, 19.45, 0], ['basin', 14.5, 19.22, 0, { w: 1.7 }], ['bath', 16.15, 19.97, 1], ['wc', 13.0, 20.6, 2],
];
const R = Y2 / 19;
const stairs = [
  { x: 7.62, z: 16.6, dir: [-1, 0], n: 9, w: .9, tread: .28, i0: 0, rise: R },
  { x: 5.1, z: 16.15, dir: [-1, 0], n: 1, w: 1.8, tread: .85, i0: 9, rise: R },
  { x: 5.1, z: 15.7, dir: [1, 0], n: 8, w: .9, tread: .3, i0: 10, rise: R },
];

const walls2 = [
  H(3.75, 14.75, 12.9, T, [win(8.4, .6, .9, 2.25, { n: 1 }), fr(10.9, 3.0, { n: 3 })], E(-1)),
  V(13.35, 20.97, 14.3, T, [fr(17.1, .6, { n: 1, rail: 1 })], E(1)),
  H(7.55, 14.75, 20.97, T, [fr(8.3, 3.0, { n: 3, rail: 1 }), win(12.0, 2, 1.7, 2.3)], E(1)),
  V(17.5, 20.97, 7.55, T, [], E(-1)), H(3.75, 8.0, 17.05, T, [], E(1)), V(13.35, 17.05, 3.75, T, [], E(-1)),
  H(4.2, 9.65, 14.93, .115, [door(8.6, .7, { swing: -1 })]), V(13.35, 16.05, 9.65, .115, [door(15.1, .8)]),
  H(8.0, 14.3, 16.05, .115, [door(8.4, .8)]), V(16.05, 17.05, 7.6, .115),
  V(16.165, 20.97, 11.25, .115, [door(16.5, .7), door(19.5, .7)]), H(11.365, 14.3, 18.7, .115),
];
const rooms2 = [
  { id: 'kup3', name: 'Kúpeľňa', area: 9.4, floor: 'tile', rect: [4.2, 13.35, 9.65, 14.93] },
  { id: 'hala2', name: 'Chodba', floor: 'wood', rect: [7.6, 15.045, 9.65, 16.05] },
  { id: 'izba2', name: 'Izba', area: 12.2, rect: [9.765, 13.35, 14.3, 16.05] },
  { id: 'spalna3', name: 'Spálňa', area: 15.6, rect: [8.0, 16.165, 11.25, 20.97] },
  { id: 'sat3', name: 'Šatník', area: 7.4, rect: [11.365, 16.165, 14.3, 18.7] },
  { id: 'kup4', name: 'Kúpeľňa', area: 6.3, floor: 'tile', rect: [11.365, 18.815, 14.3, 20.97] },
];
const furn2 = [
  ['bath', 4.95, 14.0, 0, { w: 1.4, d: 1.15 }], ['basin', 6.9, 13.62, 0, { w: 1.8 }], ['wc', 9.15, 13.75, 0],
  ['sofa', 11.0, 15.55, 2, { w: 1.9 }], ['wardrobe', 13.97, 14.9, 1, { w: 2.0 }], ['desk', 13.0, 13.72, 0],
  ['bed', 10.15, 18.7, 1, { w: 1.8 }], ['tv', 8.25, 18.7, 3, { w: 1.6 }],
  ['wardrobe', 12.8, 18.38, 2, { w: 2.8 }], ['wardrobe', 13.97, 17.0, 1, { w: 1.5 }],
  ['shower', 11.85, 19.3, 0], ['basin', 14.03, 19.5, 1, { w: .9 }], ['wc', 13.9, 20.55, 1],
];

export default {
  brand: 'LEFA Solutions',
  title: 'Rodinný dom – Malý Šariš',
  bullets: [
    'Malý Šariš · moderný rodinný dom s plochou strechou',
    'Prízemie: <b>obývačka s jedálňou 61,6 m²</b>, kuchyňa s ostrovom, 3 izby, 2 kúpeľne',
    'Poschodie: <b>spálňa so šatníkom a kúpeľňou</b>, izba, kúpeľňa',
    '<b>Dvojgaráž</b> s priamym vstupom do domu · technická miestnosť',
    'Pôdorys <b>17,0 × 26,2 m</b> · veľké presklenia do átria',
  ],
  contact: 'LEFA Solutions s.r.o. · <a href="tel:+421948733133">0948 733 133</a><br><a href="mailto:info@lefasolutions.sk">info@lefasolutions.sk</a>',
  note: 'Vizualizácia je orientačná, vychádza zo skice dispozície. Výšky, fasáda, zariadenie interiéru a okolie sú ilustračné.',
  center: [8.5, 0, 13], sun: [22, 32, 14], shadowExtent: 36,
  topView: { center: [8.5, 0, 13.5], height: 29 },
  style: { dark: '#35373b', woodFloor: [186, 150, 108] },
  outline: out1,
  floors: [
    { name: 'Prízemie', y: 0, h: H1, walls: walls1, rooms: rooms1, furniture: furn1, stairs,
      roofSlab: { y: Y2 - .05, t: .3, voids: [VOID], mat: 'concrete' },
      topBoxes: [...parapet(out1, Y2 - .05, Y2 + .5, T, 'facade'), ...parapet(out1, Y2 + .5, Y2 + .56, T + .06, 'dark')],
    },
    { name: 'Poschodie', y: Y2, h: H2, outline: out2, slabT: .05, walls: walls2, rooms: rooms2, furniture: furn2, voids: [VOID],
      glass: [[4.2, 7.6, .05, 1.0, 15.06, 15.08]],
      roofSlab: { y: Y2 + H2 + .3, t: .3, mat: 'concrete' },
      topBoxes: [...parapet(out2, Y2 + H2 + .3, Y2 + H2 + .7, T, 'dark')],
    },
  ],
  base: [
    [5.715, 10.25, -.12, -.01, 1.2, 5.75, 'wood', { walk: 1 }], [10.25, 17.016, -.12, -.01, 6.5, 12.9, 'wood', { walk: 1 }], [5.715, 10.25, -.12, -.011, 5.5, 5.75, 'wood'],
    [8.0, 10.6, -.12, -.01, 21.42, 23.2, 'terrace', { walk: 1 }],
    [7.9, 10.7, 2.75, 2.95, 21.42, 23.0, 'dark'],
  ],
  site: {
    terrain: { size: 160, cx: 8, cz: 13, seg: 4, h: () => -.14 },
    boxes: [
      [0, 8.0, -.16, -.1, 26.2, 34, 'paving', { walk: 1 }], [8.0, 17.016, -.16, -.1, 23.2, 34, 'paving', { walk: 1 }], [8.0, 10.6, -.16, -.1, 21.42, 23.2, 'paving'],
      [-50, 60, -.17, -.11, 34, 40.5, 'asphalt'],
    ],
    trees: [[14, -.14, 3, 1.1, 0], [-5, -.14, 4, 1.2, 1], [-6, -.14, 16, 1, 0], [22, -.14, 9, 1.2, 0], [23, -.14, 20, 1.1, 1], [-5, -.14, 30, 1, 1], [21, -.14, 31, 1, 0], [8, -.14, -8, 1.3, 1], [18, -.14, -5, 1, 0], [-9, -.14, 46, 1.2, 0], [28, -.14, 46, 1.1, 1]],
    items: [['lounge', 13.5, 8.2, 3, {}, -.01], ['plant', 16.3, 12.2, 0, { s: 1.2 }, -.01], ['plant', 6.3, 1.8, 0, { s: 1.1 }, -.01], ['lounge', 7.9, 2.6, 0, {}, -.01], ['car', 13.5, 28.5, 1, { c: 3 }, -.1]],
  },
  views: [
    { id: 'exterier', label: 'Exteriér', pos: [30, 9, 40], look: [8, 1, 15] },
    { id: 'atrium', label: 'Átrium', pos: [27, 8, -7], look: [9, 1, 11] },
    { id: 'obyvacka', label: 'Obývačka', room: 'obyv', walk: 1, pos: [9.0, 0, 15.6], look: [5.5, 1.2, 8.5] },
    { id: 'jedalen', label: 'Jedáleň', walk: 1, pos: [4.9, 0, 10.6], look: [8.6, 1.3, 7.2] },
    { id: 'kuchyna', label: 'Kuchyňa', room: 'kuchyna', walk: 1, pos: [5.4, 0, 8.6], look: [1.5, 1.0, 8.4] },
    { id: 'spalna', label: 'Spálňa', room: 'spalna', walk: 1, pos: [4.7, 0, 5.3], look: [1.6, .8, 3.9] },
    { id: 'izba', label: 'Izba', room: 'izba', walk: 1, pos: [12.4, 0, 16.9], look: [11.0, 1.1, 13.5] },
    { id: 'spalna2', label: 'Spálňa 2', room: 'spalna2', walk: 1, pos: [14.1, 0, 18.2], look: [15.6, .9, 14.6] },
    { id: 'kupelna', label: 'Kúpeľňa', room: 'kup2', walk: 1, pos: [13.4, 0, 20.5], look: [16.2, .6, 19.7] },
    { id: 'garaz', label: 'Garáž', room: 'garaz', walk: 1, pos: [4.05, 0, 18.0], look: [4.05, 1.0, 25] },
    { id: 'poschodie', label: 'Poschodie · spálňa', room: 'spalna3', walk: 1, pos: [8.5, Y2, 16.7], look: [10.6, Y2 + .9, 19.6] },
    { id: 'kupelna-hore', label: 'Kúpeľňa hore', room: 'kup3', walk: 1, pos: [8.3, Y2, 14.6], look: [5.0, Y2 + .6, 13.9] },
  ],
};
