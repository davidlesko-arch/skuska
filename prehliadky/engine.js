// 3D prehliadka domu – spoločný engine (LEFA Solutions)
// Model sa skladá z dát projektu (data.js): podlažia, steny s otvormi, miestnosti, nábytok, okolie.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const EYE = 1.62;

/* ---------- textúry (kreslené do canvasu, žiadne externé súbory) ---------- */
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function canvasTex(size, draw, tile) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; t.repeat.set(1 / tile, 1 / tile);
  return t;
}
function noise(g, s, n, alpha, r) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${r() < .5 ? 0 : 255},${r() < .5 ? 0 : 255},${r() < .5 ? 0 : 255},${alpha * r()})`;
    g.fillRect(r() * s, r() * s, 1 + r() * 2, 1 + r() * 2);
  }
}
const TEX = {
  wood: (base = [176, 138, 96]) => canvasTex(512, (g, s) => {
    const r = rnd(7); const rows = 8, ph = s / rows;
    for (let i = 0; i < rows; i++) {
      let x = -r() * s * .5;
      while (x < s) {
        const w = s * (.35 + r() * .3), k = .86 + r() * .24;
        g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`;
        g.fillRect(x, i * ph, w - 1, ph - 1);
        g.strokeStyle = 'rgba(60,40,20,.10)';
        for (let j = 0; j < 5; j++) { const y = i * ph + r() * ph; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + (r() - .5) * 4); g.stroke(); }
        x += w;
      }
    }
    g.fillStyle = 'rgba(40,25,10,.25)';
    for (let i = 0; i <= rows; i++) g.fillRect(0, i * ph - 1, s, 1);
  }, 1.6),
  tile: (col = '#d9d6d0', grout = '#b8b4ac', n = 4) => canvasTex(256, (g, s) => {
    const r = rnd(3); g.fillStyle = grout; g.fillRect(0, 0, s, s);
    const t = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = col; g.globalAlpha = .9 + r() * .1; g.fillRect(i * t + 1, j * t + 1, t - 2, t - 2); }
    g.globalAlpha = 1; noise(g, s, 500, .04, r);
  }, 2.4),
  stone: () => canvasTex(512, (g, s) => {
    const r = rnd(11); g.fillStyle = '#4c4a47'; g.fillRect(0, 0, s, s);
    const rows = 9, rh = s / rows;
    for (let i = 0; i < rows; i++) {
      let x = -r() * 60;
      while (x < s) {
        const w = 40 + r() * 70, k = 105 + r() * 70;
        g.fillStyle = `rgb(${k | 0},${k * .97 | 0},${k * .92 | 0})`;
        g.beginPath(); g.roundRect(x + 2, i * rh + 2, w - 4, rh - 4, 7); g.fill();
        x += w;
      }
    }
    noise(g, s, 5000, .09, r);
  }, 2.2),
  grass: () => canvasTex(512, (g, s) => {
    const r = rnd(5); g.fillStyle = '#6f9a4e'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${40 + r() * 70 | 0},${110 + r() * 80 | 0},${30 + r() * 50 | 0},.35)`; g.fillRect(r() * s, r() * s, 2, 3 + r() * 4); }
  }, 5),
  paving: () => canvasTex(256, (g, s) => {
    const r = rnd(9); g.fillStyle = '#8b8a86'; g.fillRect(0, 0, s, s);
    const n = 8, t = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = 150 + r() * 30; g.fillStyle = `rgb(${k | 0},${k | 0},${k * .98 | 0})`; g.fillRect(i * t + 1 + (j % 2) * t / 2 - (j % 2 ? t : 0) * 0, j * t + 1, t - 2, t - 2); }
    noise(g, s, 1500, .06, r);
  }, 1.6),
  plaster: () => canvasTex(256, (g, s) => { const r = rnd(2); g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s); noise(g, s, 2500, .035, r); }, 1.5),
  slats: (a = '#8a5a34', b = '#6f4526') => canvasTex(128, (g, s) => {
    const n = 8, t = s / n; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * t, 0, t - 2, s); g.fillStyle = '#3a2413'; g.fillRect(i * t + t - 2, 0, 2, s); }
  }, 0.8),
  rooftile: (c = '#3b3d42') => canvasTex(128, (g, s) => {
    g.fillStyle = c; g.fillRect(0, 0, s, s); g.fillStyle = 'rgba(0,0,0,.28)';
    for (let j = 0; j < 4; j++) { g.fillRect(0, j * 32, s, 3); for (let i = 0; i < 4; i++) g.fillRect(i * 32 + (j % 2) * 16, j * 32, 2, 32); }
  }, 1.2),
};


/* ---------- farebné varianty interiéru ---------- */
export const THEMES = [
  { name: 'Teplý minimalizmus', wall: '#e3d7c6', accentWall: '#9c8468', fabric: '#9c8b76', fabric2: '#d6c8b1', bedding: '#c2b099', accent: '#b5603a', accent2: '#8a6a4f', kitchen: '#ded6c8', kitchenDark: '#5a5048', counter: '#bfae98', rug: '#d8cdbb', rug2: '#c9bba5', wood: '#e9d3b6', oak: '#b98d5f', curtain: '#f6f1e8', splash: '#cdbda6', pot: '#b9a48c' },
  { name: 'Škandinávsky svetlý', wall: '#f3f2ee', accentWall: '#9fb0ad', fabric: '#98a4a6', fabric2: '#e6e2da', bedding: '#c3ced1', accent: '#d6a23f', accent2: '#5e7f86', kitchen: '#f2f0eb', kitchenDark: '#8f9a9c', counter: '#d8d4cc', rug: '#e7e4dd', rug2: '#cfd6d6', wood: '#fff0da', oak: '#cfa878', curtain: '#ffffff', splash: '#e9e6df', pot: '#f1efea' },
  { name: 'Moderný grafit', wall: '#dedcd7', accentWall: '#3a3f45', fabric: '#4b5057', fabric2: '#bdb6aa', bedding: '#6d7680', accent: '#c18b3c', accent2: '#8d2f2a', kitchen: '#3d4146', kitchenDark: '#26292d', counter: '#1f2022', rug: '#a09d98', rug2: '#6f6e6b', wood: '#c8b69c', oak: '#8a6a4a', curtain: '#e9e7e2', splash: '#57595c', pot: '#2b2d30' },
  { name: 'Prírodný zelený', wall: '#ede9dd', accentWall: '#5d7260', fabric: '#6e826f', fabric2: '#dcd3c0', bedding: '#a8b49b', accent: '#c7784a', accent2: '#d9b76a', kitchen: '#5f7361', kitchenDark: '#3f5143', counter: '#d9d2c2', rug: '#d6ceb9', rug2: '#b9c0a3', wood: '#ffffff', oak: '#b98d5f', curtain: '#f7f4ea', splash: '#e6e0d0', pot: '#c7784a' },
];
function applyTheme(M, t) {
  const set = (k, c) => M[k].color.set(c);
  set('wall', t.wall); set('accentWall', t.accentWall); set('fabric', t.fabric); set('fabric2', t.fabric2); set('bedding', t.bedding);
  set('accent', t.accent); set('accent2', t.accent2); set('kitchen', t.kitchen); set('kitchenDark', t.kitchenDark); set('counter', t.counter);
  set('rug', t.rug); set('rug2', t.rug2); set('wood', t.wood); set('oak', t.oak); set('curtain', t.curtain); set('splash', t.splash); set('potWarm', t.pot);
}
const LOGO = 'data:image/webp;base64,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';
function tvTexture() { // obrazovka TV: logo LEFA + text
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const draw = img => {
    const gr = g.createLinearGradient(0, 0, 1280, 720); gr.addColorStop(0, '#101317'); gr.addColorStop(.55, '#1b1f24'); gr.addColorStop(1, '#2a241b'); g.fillStyle = gr; g.fillRect(0, 0, 1280, 720);
    g.strokeStyle = 'rgba(200,162,74,.55)'; g.lineWidth = 3; g.strokeRect(34, 34, 1212, 652);
    if (img) { const w = 760, h = w * img.height / img.width; g.drawImage(img, (1280 - w) / 2, 120, w, h); }
    g.fillStyle = '#c8a24a'; g.fillRect(540, 440, 200, 3);
    g.textAlign = 'center'; g.fillStyle = '#f3ede0'; g.font = '600 50px Georgia, "Times New Roman", serif'; g.fillText('Staviame domovy, v ktorých sa dobre žije', 640, 520);
    g.fillStyle = '#c8a24a'; g.font = '500 30px -apple-system, "Segoe UI", Roboto, Arial, sans-serif'; g.fillText('DEVELOPMENT  ·  STAVBY  ·  NEHNUTEĽNOSTI', 640, 580);
    g.fillStyle = '#c4c0b7'; g.font = '400 30px -apple-system, "Segoe UI", Roboto, Arial, sans-serif'; g.fillText('www.lefasolutions.sk', 640, 640);
    t.needsUpdate = true;
  };
  draw(null); const img = new Image(); img.onload = () => draw(img); img.src = LOGO;
  return t;
}
function artTex(k) { // abstraktný obraz do rámu
  return canvasTex(256, (g, s) => { const r = rnd(31 + k * 17); g.fillStyle = '#efe8dc'; g.fillRect(0, 0, s, s);
    const cols = [['#b5603a', '#d9ccb7', '#5a5048'], ['#8a6a4f', '#c8a24a', '#3a3f45'], ['#6e826f', '#d9b76a', '#a58f76']][k % 3];
    for (let i = 0; i < 5; i++) { g.fillStyle = cols[i % 3]; g.globalAlpha = .55 + r() * .4; g.beginPath(); g.ellipse(r() * s, s * (.35 + r() * .6), s * (.15 + r() * .3), s * (.1 + r() * .25), r() * 3, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = '#2b2d30'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, s * .3); g.bezierCurveTo(s * .3, s * .1, s * .6, s * .6, s, s * .35); g.stroke(); }, 1);
}

function std(o) { return new THREE.MeshStandardMaterial(o); }
function makeMaterials(style = {}) {
  const M = {};
  M.facade = std({ color: style.facade || '#f1efea', map: TEX.plaster(), roughness: .95 });
  M.wall = std({ color: style.wall || '#efece6', roughness: .95 });
  M.ceiling = std({ color: '#fbfaf8', roughness: 1 });
  M.dark = std({ color: style.dark || '#3a3c40', roughness: .75 });
  M.frame = std({ color: style.frame || '#2b2d30', roughness: .5, metalness: .3 });
  M.glass = new THREE.MeshStandardMaterial({ color: '#a9c7d6', roughness: .05, metalness: .1, transparent: true, opacity: .22, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false });
  M.glassRail = new THREE.MeshStandardMaterial({ color: '#bcd8e0', roughness: .05, metalness: .1, transparent: true, opacity: .28, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false });
  M.frost = new THREE.MeshStandardMaterial({ color: '#e8eef0', roughness: .6, transparent: true, opacity: .8, side: THREE.DoubleSide });
  M.wood = std({ color: '#ffffff', map: TEX.wood(style.woodFloor), roughness: .7 });
  M.tile = std({ color: '#ffffff', map: TEX.tile(), roughness: .45 });
  M.tileDark = std({ color: '#ffffff', map: TEX.tile('#8d8f92', '#6f7174'), roughness: .5 });
  M.terrace = std({ color: '#ffffff', map: TEX.tile('#b9b4aa', '#8f8a80', 3), roughness: .8 });
  M.stone = std({ color: '#ffffff', map: TEX.stone(), roughness: .95 });
  M.grass = std({ color: '#ffffff', map: TEX.grass(), roughness: 1 });
  M.paving = std({ color: '#ffffff', map: TEX.paving(), roughness: .95 });
  M.asphalt = std({ color: '#55585c', roughness: 1 });
  M.concrete = std({ color: '#b9b8b4', roughness: .9 });
  M.soffit = std({ color: '#ffffff', map: TEX.slats(), roughness: .7 });
  M.roof = std({ color: '#ffffff', map: TEX.rooftile(style.roof), roughness: .8 });
  M.door = std({ color: '#f1eee8', roughness: .6 });
  M.entry = std({ color: style.entry || '#34363a', roughness: .5, metalness: .2 });
  M.white = std({ color: '#f5f4f1', roughness: .5 });
  M.ceramic = std({ color: '#ffffff', roughness: .15 });
  M.chrome = std({ color: '#c9cdd1', roughness: .2, metalness: .9 });
  M.fabric = std({ color: style.fabric || '#8e9aa3', roughness: 1 });
  M.fabric2 = std({ color: style.fabric2 || '#c9b79c', roughness: 1 });
  M.linen = std({ color: '#f2efe9', roughness: 1 });
  M.bedding = std({ color: style.bedding || '#b9c4c9', roughness: 1 });
  M.oak = std({ color: '#b98d5f', roughness: .6 });
  M.walnut = std({ color: '#6b4a32', roughness: .6 });
  M.kitchen = std({ color: style.kitchen || '#e9e6df', roughness: .4 });
  M.kitchenDark = std({ color: style.kitchenDark || '#3d4146', roughness: .5 });
  M.counter = std({ color: '#2e2f31', roughness: .3 });
  M.black = std({ color: '#151617', roughness: .3 });
  M.steel = std({ color: '#9da2a6', roughness: .35, metalness: .8 });
  M.rug = std({ color: style.rug || '#d8d2c6', roughness: 1 });
  M.plant = std({ color: '#4f7d3c', roughness: 1 });
  M.pot = std({ color: '#55585c', roughness: .8 });
  M.trunk = std({ color: '#5f4a37', roughness: 1 });
  M.leaf = std({ color: '#557f3e', roughness: 1 });
  M.leaf2 = std({ color: '#3f6b3a', roughness: 1 });
  M.car = [std({ color: '#8b8f94', roughness: .3, metalness: .7 }), std({ color: '#1d2126', roughness: .3, metalness: .7 }), std({ color: '#a3261f', roughness: .3, metalness: .6 }), std({ color: '#e8e8e6', roughness: .3, metalness: .5 })];
  M.tyre = std({ color: '#151515', roughness: .9 });
  M.accentWall = std({ color: '#a58f76', roughness: .9 });
  M.accent = std({ color: '#b5603a', roughness: 1 });
  M.accent2 = std({ color: '#8a6a4f', roughness: 1 });
  M.rug2 = std({ color: '#c9bba5', roughness: 1 });
  M.curtain = new THREE.MeshStandardMaterial({ color: '#f6f1e8', roughness: 1, transparent: true, opacity: .8, side: THREE.DoubleSide });
  M.shade = std({ color: '#f4ead8', roughness: .9, emissive: '#ffd9a0', emissiveIntensity: .6 });
  M.led = std({ color: '#fff1d6', emissive: '#ffe0ad', emissiveIntensity: 1.6 });
  M.brass = std({ color: '#b08d4f', roughness: .35, metalness: .8 });
  M.mirror = std({ color: '#e3eaee', roughness: .04, metalness: 1, envMapIntensity: 2 });
  M.splash = std({ color: '#cdbda6', map: TEX.plaster(), roughness: .5 });
  M.ceramicWarm = std({ color: '#e7ddcd', roughness: .6 });
  M.potWarm = std({ color: '#b9a48c', roughness: .8 });
  M.plant2 = std({ color: '#6c9a4f', roughness: 1 });
  M.tv = new THREE.MeshBasicMaterial({ map: tvTexture(), toneMapped: false });
  M.art = [0, 1, 2].map(k => { const t = artTex(k); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: .9 }); });
  applyTheme(M, THEMES[0]);
  return M;
}

/* ---------- geometria ---------- */
function boxGeo(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); }
  return g;
}
function box(parent, x0, x1, y0, y1, z0, z1, mat, opt = {}) {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  if (w < 1e-4 || h < 1e-4 || d < 1e-4) return null;
  const m = new THREE.Mesh(boxGeo(w, h, d), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  m.castShadow = opt.cast !== false; m.receiveShadow = opt.receive !== false;
  if (opt.walk) m.userData.walk = true;
  parent.add(m); return m;
}
function cyl(parent, x, y0, y1, z, r, mat, seg = 20, rTop) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop ?? r, r, y1 - y0, seg), mat);
  m.position.set(x, (y0 + y1) / 2, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
// doska (podlaha/strop) z polygónu s dierami
function slab(parent, outline, holes, yTop, t, matTop, opt = {}) {
  const sh = new THREE.Shape(outline.map(p => new THREE.Vector2(p[0], -p[1])));
  for (const h of holes || []) sh.holes.push(new THREE.Path([[h[0], h[1]], [h[2], h[1]], [h[2], h[3]], [h[0], h[3]]].map(p => new THREE.Vector2(p[0], -p[1]))));
  const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, matTop); m.position.y = yTop - t;
  m.castShadow = opt.cast !== false; m.receiveShadow = true; if (opt.walk) m.userData.walk = true;
  parent.add(m); return m;
}

/* ---------- steny s otvormi ---------- */
function buildWall(G, M, w, y0, H) {
  const h = w.h ?? H, yb = y0 + (w.y ?? 0), mat = w.mat ? M[w.mat] : (w.ext ? M.facade : M.wall);
  const P = (a0, a1, ya, yb2, p0 = w.p, p1 = w.p + w.t, m = mat, o) => w.ax === 'x' ? box(G, a0, a1, ya, yb2, p0, p1, m, o) : box(G, p0, p1, ya, yb2, a0, a1, m, o);
  const ops = (w.ops || []).slice().sort((a, b) => a.a - b.a);
  let cur = w.a0;
  for (const o of ops) {
    const kind = o.k || 'win';
    const sill = o.sill ?? (kind === 'win' ? .9 : 0), head = o.head ?? (kind === 'door' || kind === 'entry' || kind === 'open' || kind === 'garage' ? 2.05 : 2.45);
    if (o.a > cur) P(cur, o.a, yb, yb + h);
    if (sill > 0) P(o.a, o.a + o.w, yb, yb + sill);
    if (head < h) P(o.a, o.a + o.w, yb + head, yb + h);
    const c = w.p + w.t / 2, a0 = o.a, a1 = o.a + o.w, f = .06;
    if (kind === 'win' || kind === 'french') {
      const d0 = c - .04, d1 = c + .04;
      P(a0, a1, yb + sill, yb + sill + f, d0, d1, M.frame); P(a0, a1, yb + head - f, yb + head, d0, d1, M.frame);
      P(a0, a0 + f, yb + sill, yb + head, d0, d1, M.frame); P(a1 - f, a1, yb + sill, yb + head, d0, d1, M.frame);
      const n = o.n ?? (o.w > 1.3 ? 2 : 1);
      for (let i = 1; i < n; i++) { const m = a0 + o.w * i / n; P(m - f / 2, m + f / 2, yb + sill, yb + head, d0, d1, M.frame); }
      P(a0 + f, a1 - f, yb + sill + f, yb + head - f, c - .012, c + .012, M.glass, { cast: false });
      if (sill > 0 && w.ext) { const so = w.out > 0 ? [w.p + w.t, w.p + w.t + .05] : [w.p - .05, w.p]; P(a0 - .03, a1 + .03, yb + sill - .03, yb + sill, so[0], so[1], M.frame); }
      if (w.ext && w.out && o.cur !== false && o.w >= .9 && head - sill > 1 && h > head + .08) { // záclony / závesy z interiéru
        const sg = w.out > 0 ? -1 : 1, face = w.out > 0 ? w.p : w.p + w.t, q0 = face + sg * .07, q1 = face + sg * .1, top = Math.min(head + .12, h - .03);
        P(a0 - .15, a1 + .15, yb + top, yb + top + .025, face + sg * .06, face + sg * .11, M.black, { cast: false });
        const pw = Math.min(.5, o.w * .24), bot = kind === 'french' ? .03 : Math.max(sill - .06, .03);
        for (const c0 of [a0 - .1, a1 + .1 - pw]) for (let i = 0; i < 5; i++) { const off = (i % 2) * .025 * sg; P(c0 + i * pw / 5, c0 + (i + 1) * pw / 5, yb + bot, yb + top, q0 + off, q1 + off, M.curtain, { cast: false }); }
      }
      if (o.rail && w.out) { // francúzske okno so skleneným zábradlím
        const q = w.out > 0 ? w.p + w.t + .06 : w.p - .06;
        P(a0 - .05, a1 + .05, yb + .05, yb + 1.05, q - .01, q + .01, M.glassRail, { cast: false });
        P(a0 - .05, a1 + .05, yb + 1.05, yb + 1.09, q - .025, q + .025, M.frame);
      }
    } else if (kind === 'door') {
      const dm = o.mat ? M[o.mat] : M.door;
      P(a0, a0 + .04, yb, yb + head, w.p - .01, w.p + w.t + .01, dm); P(a1 - .04, a1, yb, yb + head, w.p - .01, w.p + w.t + .01, dm);
      P(a0, a1, yb + head - .04, yb + head, w.p - .01, w.p + w.t + .01, dm);
      // krídlo otvorené o 90°
      const hinge = o.hinge === 1 ? a1 - .04 : a0 + .04, sw = o.swing ?? 1, len = o.w - .1;
      const q0 = sw > 0 ? w.p + w.t : w.p - len, q1 = sw > 0 ? w.p + w.t + len : w.p;
      const hh = o.hinge === 1 ? [hinge - .04, hinge] : [hinge, hinge + .04];
      P(hh[0], hh[1], yb + .01, yb + head - .05, q0, q1, dm);
    } else if (kind === 'garage') {
      P(a0, a1, yb, yb + head, c - .03, c + .03, M.entry);
      for (let i = 1; i < 5; i++) P(a0, a1, yb + head * i / 5 - .008, yb + head * i / 5 + .008, c - .035, c + .035, M.black);
    } else if (kind === 'entry') {
      const d0 = c - .04, d1 = c + .04;
      P(a0, a1, yb, yb + head, d0, d1, M.entry);
      if (o.glass !== false) P(a0 + o.w * .62, a0 + o.w * .8, yb + .3, yb + head - .3, d0 - .005, d1 + .005, M.glass, { cast: false });
      const hx = a0 + .12; P(hx, hx + .03, yb + .8, yb + 1.4, (w.out > 0 ? d1 : d0 - .05), (w.out > 0 ? d1 + .05 : d0), M.chrome);
    }
    cur = o.a + o.w;
  }
  if (cur < w.a1) P(cur, w.a1, yb, yb + h);
}

/* ---------- nábytok a dekorácie ---------- */
function vase(g, M, x, y, z, s = 1, mat) { // váza so suchými vetvičkami
  cyl(g, x, y, y + .2 * s, z, .07 * s, mat || M.ceramicWarm, 14, .035 * s);
  for (const [dx, dz, hh] of [[.5, .1, .42], [-.4, .3, .36], [.1, -.5, .48], [-.2, -.2, .3]]) {
    const b = cyl(g, x, y, y + hh * s, z, .006, M.walnut, 5); b.castShadow = false;
    b.position.set(x + dx * .09 * s, y + .2 * s + hh * s / 2 - .02, z + dz * .09 * s); b.rotation.set(dz * .35, 0, -dx * .35);
  }
}
function books(g, M, x, y, z, rot = 0) {
  const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = rot; g.add(b);
  box(b, -.14, .14, 0, .035, -.1, .1, M.accent2); box(b, -.13, .12, .035, .065, -.09, .09, M.linen); box(b, -.11, .11, .065, .09, -.08, .08, M.accent);
}
function cushion(g, mat, x, y, z, s = .42, ry = 0, tilt = -.3) {
  const m = new THREE.Mesh(boxGeo(s, s, .13), mat); m.position.set(x, y + s / 2, z); m.rotation.set(tilt, ry, 0, 'YXZ'); m.castShadow = true; g.add(m); return m;
}
function pendant(g, M, x, z, H, yb = 1.6, r = .17) { // závesné svietidlo zo stropu
  if (!H || H < 2.3) return;
  const c = cyl(g, x, yb + .26, H - .02, z, .006, M.black, 5); c.castShadow = false;
  cyl(g, x, H - .05, H - .02, z, .05, M.black, 12);
  const s = cyl(g, x, yb, yb + .26, z, r, M.shade, 20, r * .45); s.castShadow = false;
}
function tableLamp(g, M, x, y, z) { cyl(g, x, y, y + .2, z, .045, M.brass, 10, .02); const s = cyl(g, x, y + .2, y + .4, z, .11, M.shade, 16, .075); s.castShadow = false; }
function framed(g, M, x0, x1, y0, y1, z, k = 0) { // obraz v ráme, lícom k +z
  box(g, x0, x1, y0, y1, z, z + .025, M.black, { cast: false });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - .06, y1 - y0 - .06), M.art[k % M.art.length]); p.position.set((x0 + x1) / 2, (y0 + y1) / 2, z + .027); g.add(p);
}
// každý kus sa stavia v lokálnych súradniciach (stred v 0, "chrbát" smerom -z) a otáča po 90°
function furnish(G, M, item, y, ctx = {}) {
  const [type, x, z, rot = 0, a = {}] = item;
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = -rot * Math.PI / 2; G.add(g);
  const B = (x0, x1, y0, y1, z0, z1, m, o) => box(g, x0, x1, y0, y1, z0, z1, m, o);
  const w = a.w, d = a.d, H = ctx.H, hang = ctx.hang !== false && a.hang !== false;
  switch (type) {
    case 'bed': { const W = w || 1.8, D = d || 2.1, dbl = W > 1.3, tb = a.tables !== false;
      B(-W / 2, W / 2, .06, .3, -D / 2, D / 2, M.oak); B(-W / 2 + .03, W / 2 - .03, .3, .52, -D / 2 + .03, D / 2 - .03, M.linen);
      B(-W / 2 - .012, W / 2 + .012, .33, .6, -D / 2 + .72, D / 2 + .012, M.bedding);               // prikrývka prevesená cez boky
      B(-W / 2 - .02, W / 2 + .02, .32, .612, D / 2 - .62, D / 2 - .2, M.accent2);                   // prehoz
      const hw = tb ? W / 2 + .62 : W / 2 + .05;
      B(-hw, hw, 0, 1.18, -D / 2 - .06, -D / 2, M.accentWall);                                       // široké čalúnené čelo
      for (let xx = -hw + .6; xx < hw - .3; xx += .6) B(xx - .004, xx + .004, .05, 1.16, -D / 2 - .001, -D / 2 + .003, M.black, { cast: false });
      for (const s of (dbl ? [-1, 1] : [0])) { const cx = s * W / 4, pw = dbl ? W / 2 - .14 : W - .2;
        B(cx - pw / 2, cx + pw / 2, .52, .64, -D / 2 + .12, -D / 2 + .55, M.white);
        cushion(g, M.fabric2, cx, .56, -D / 2 + .2, Math.min(.5, pw), 0, -.35); }
      cushion(g, M.accent, 0, .58, -D / 2 + .42, .36, .12, -.45);
      if (tb) for (const s of [-1, 1]) { const cx = s * (W / 2 + .3); B(cx - .22, cx + .22, .08, .46, -D / 2, -D / 2 + .4, M.oak); B(cx - .22, cx + .22, 0, .08, -D / 2 + .03, -D / 2 + .37, M.black); tableLamp(g, M, cx, .46, -D / 2 + .18); }
      if (hang && a.art !== false && dbl) { framed(g, M, -.75, -.05, 1.45, 2.05, -D / 2 - .05, 0); framed(g, M, .05, .75, 1.45, 2.05, -D / 2 - .05, 1); }
      break; }
    case 'wardrobe': { const W = w || 2, D = d || .6, Hh = a.h || 2.4;
      B(-W / 2, W / 2, 0, Hh, -D / 2, D / 2, M.white); const n = Math.max(2, Math.round(W / .55));
      for (let i = 1; i < n; i++) B(-W / 2 + W * i / n - .003, -W / 2 + W * i / n + .003, .05, Hh - .05, D / 2, D / 2 + .003, M.black, { cast: false });
      for (let i = 0; i < n; i++) { const hx = -W / 2 + W * (i + (i % 2 ? .12 : .88)) / n; B(hx - .008, hx + .008, .95, 1.25, D / 2, D / 2 + .025, M.brass, { cast: false }); }
      break; }
    case 'sofa': { const W = w || 2.2, D = d || .95;
      B(-W / 2, W / 2, .06, .42, -D / 2, D / 2, M.fabric); B(-W / 2 + .04, W / 2 - .04, 0, .06, -D / 2 + .04, D / 2 - .04, M.black);
      B(-W / 2, W / 2, .42, .85, -D / 2, -D / 2 + .22, M.fabric);
      B(-W / 2, -W / 2 + .2, .42, .62, -D / 2, D / 2, M.fabric); B(W / 2 - .2, W / 2, .42, .62, -D / 2, D / 2, M.fabric);
      const n = Math.round((W - .4) / .75) || 1, cw = (W - .4) / n;
      for (let i = 0; i < n; i++) B(-W / 2 + .2 + i * cw + .015, -W / 2 + .2 + (i + 1) * cw - .015, .42, .53, -D / 2 + .22, D / 2 - .02, M.fabric2);
      cushion(g, M.accent, -W / 2 + .45, .5, -D / 2 + .36, .42, .25); cushion(g, M.linen, -W / 2 + .8, .5, -D / 2 + .34, .38, -.1);
      cushion(g, M.accent2, W / 2 - .45, .5, -D / 2 + .36, .42, -.25);
      if (W > 2.1) cushion(g, M.accent, W / 2 - .82, .5, -D / 2 + .34, .36, .15);
      B(W / 2 - .215, W / 2 + .012, .5, .632, -D / 2 + .35, -D / 2 + .75, M.linen);                    // deka cez opierku
      break; }
    case 'armchair': { const W = w || .85, D = d || .85;
      B(-W / 2, W / 2, .08, .4, -D / 2, D / 2, M.fabric2); B(-W / 2, W / 2, .4, .8, -D / 2, -D / 2 + .18, M.fabric2);
      B(-W / 2, -W / 2 + .14, .4, .58, -D / 2, D / 2, M.fabric2); B(W / 2 - .14, W / 2, .4, .58, -D / 2, D / 2, M.fabric2);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(sx * (W / 2 - .06) - .02, sx * (W / 2 - .06) + .02, 0, .08, sz * (D / 2 - .06) - .02, sz * (D / 2 - .06) + .02, M.oak);
      cushion(g, M.accent, 0, .44, -D / 2 + .3, .36, 0, -.3);
      break; }
    case 'coffee': { const W = w || 1.1, D = d || .6; B(-W / 2, W / 2, .32, .38, -D / 2, D / 2, M.walnut); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(sx * (W / 2 - .06) - .02, sx * (W / 2 - .06) + .02, 0, .32, sz * (D / 2 - .06) - .02, sz * (D / 2 - .06) + .02, M.black);
      B(-W / 2 + .08, W / 2 - .08, .1, .13, -D / 2 + .08, D / 2 - .08, M.walnut);
      books(g, M, -W / 4, .38, 0, .3); cyl(g, W / 4, .38, .395, 0, .14, M.brass, 20); vase(g, M, W / 4, .395, 0, .7);
      break; }
    case 'rug': { const W = w || 2.4, D = d || 1.7; B(-W / 2, W / 2, 0, .015, -D / 2, D / 2, M.rug, { cast: false }); B(-W / 2 + .12, W / 2 - .12, .015, .018, -D / 2 + .12, D / 2 - .12, M.rug2, { cast: false }); break; }
    case 'tv': { const W = w || 1.8, sw = Math.min(W - .2, 1.7), sh = sw * 9 / 16, sy = 1.28;
      B(-W / 2, W / 2, .14, .5, -.2, .2, M.oak); B(-W / 2 + .05, W / 2 - .05, 0, .14, -.18, .14, M.black);
      for (let i = 1; i < 3; i++) B(-W / 2 + W * i / 3 - .003, -W / 2 + W * i / 3 + .003, .16, .48, .2, .203, M.black, { cast: false });
      if (hang) { const ph = Math.min((H || 2.6) - .25, 2.35), pw = W / 2 + .25;                      // obkladová stena za TV + LED pásy
        B(-pw, pw, .5, ph, -.2, -.185, M.accentWall);
        for (let xx = -pw + .12; xx < pw - .05; xx += .12) B(xx - .012, xx + .012, .5, ph, -.185, -.172, M.accentWall, { cast: false });
        B(-pw - .02, -pw, .5, ph, -.2, -.18, M.led, { cast: false }); B(pw, pw + .02, .5, ph, -.2, -.18, M.led, { cast: false }); }
      B(-sw / 2 - .015, sw / 2 + .015, sy - sh / 2 - .015, sy + sh / 2 + .015, -.17, -.145, M.black);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), M.tv); scr.position.set(0, sy, -.143); g.add(scr);
      vase(g, M, -W / 2 + .2, .5, 0, .9); books(g, M, W / 2 - .25, .5, 0, -.2);
      break; }
    case 'dining': { const n = a.n || 6;
      if (a.round !== false) { const r = a.r || .6; cyl(g, 0, .72, .76, 0, r, M.oak, 36); cyl(g, 0, 0, .72, 0, .06, M.black); cyl(g, 0, 0, .03, 0, .3, M.black);
        for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, c = new THREE.Group(); c.position.set(Math.sin(an) * (r + .28), 0, Math.cos(an) * (r + .28)); c.rotation.y = an; g.add(c); chair(c, M); }
        vase(g, M, 0, .76, 0, 1); if (hang) pendant(g, M, 0, 0, H, 1.55, .2);
      } else { const W = w || 1.6, D = d || .9; B(-W / 2, W / 2, .72, .76, -D / 2, D / 2, M.oak);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(sx * (W / 2 - .07) - .03, sx * (W / 2 - .07) + .03, 0, .72, sz * (D / 2 - .07) - .03, sz * (D / 2 - .07) + .03, M.black);
        const per = Math.max(1, Math.floor(n / 2)); for (let i = 0; i < per; i++) for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(-W / 2 + W * (i + .5) / per, 0, s * (D / 2 + .25)); c.rotation.y = s > 0 ? 0 : Math.PI; g.add(c); chair(c, M); }
        vase(g, M, 0, .76, 0, 1); if (hang) { if (W > 1.5) { pendant(g, M, -W / 4, 0, H, 1.55); pendant(g, M, W / 4, 0, H, 1.55); } else pendant(g, M, 0, 0, H, 1.55, .2); }
      } break; }
    case 'kitchen': { // rovná linka: spodné + horné skrinky, drez, varná doska
      const W = w || 2.4, D = .6, km = a.dark ? M.kitchenDark : M.kitchen;
      B(-W / 2, W / 2, .1, .86, -D / 2, D / 2 - .02, km); B(-W / 2, W / 2, 0, .1, -D / 2, D / 2 - .08, M.black);
      B(-W / 2, W / 2, .86, .9, -D / 2, D / 2, M.counter);
      const n = Math.round(W / .6);
      for (let i = 1; i < n; i++) B(-W / 2 + W * i / n - .003, -W / 2 + W * i / n + .003, .12, .84, D / 2 - .02, D / 2 - .016, M.black, { cast: false });
      for (let i = 0; i < n; i++) { const hx = -W / 2 + W * (i + .5) / n; B(hx - .09, hx + .09, .775, .79, D / 2 - .02, D / 2 + .005, M.black, { cast: false }); }
      if (a.upper !== false) { B(-W / 2, W / 2, 1.45, 2.2, -D / 2, -D / 2 + .35, km); B(-W / 2, W / 2, .9, 1.45, -D / 2, -D / 2 + .015, M.splash);
        for (let i = 1; i < n; i++) B(-W / 2 + W * i / n - .003, -W / 2 + W * i / n + .003, 1.47, 2.18, -D / 2 + .35, -D / 2 + .354, M.black, { cast: false });
        B(-W / 2 + .03, W / 2 - .03, 1.435, 1.45, -D / 2 + .28, -D / 2 + .31, M.led, { cast: false }); }
      if (a.hob != null) { B(a.hob - .29, a.hob + .29, .9, .908, -.22, .22, M.black); if (a.upper !== false) B(a.hob - .3, a.hob + .3, 1.38, 1.45, -D / 2, -D / 2 + .42, M.steel); }
      if (a.sink != null) { B(a.sink - .3, a.sink + .3, .895, .905, -.2, .2, M.steel); cyl(g, a.sink, .9, 1.18, -.24, .014, M.black, 8); B(a.sink - .012, a.sink + .012, 1.16, 1.18, -.24, -.08, M.black); }
      if (a.fridge != null) B(a.fridge - .3, a.fridge + .3, 0, 2.2, -D / 2, D / 2 + .02, a.dark ? M.kitchenDark : M.steel);
      { const used = [a.hob, a.sink, a.fridge].filter(v => v != null); let px = null;                  // dekorácia na voľnom kúsku dosky
        for (let xx = -W / 2 + .3; xx <= W / 2 - .3; xx += .3) if (used.every(u => Math.abs(u - xx) > .55)) { px = xx; break; }
        if (px != null) { B(px - .13, px + .13, .9, 1.22, -D / 2 + .03, -D / 2 + .055, M.oak); cyl(g, px + .25, .9, 1.05, -D / 2 + .14, .05, M.ceramicWarm, 12); } }
      break; }
    case 'island': { const W = w || 1.8, D = d || .9; B(-W / 2 + .05, W / 2 - .05, 0, .86, -D / 2 + .05, D / 2 - .15, a.dark ? M.kitchenDark : M.kitchen); B(-W / 2, W / 2, .86, .9, -D / 2, D / 2, M.counter);
      cyl(g, -W / 4, .9, .93, 0, .16, M.oak, 20); vase(g, M, W / 4, .9, 0, .9); if (hang) { pendant(g, M, -W / 4, 0, H, 1.65, .13); pendant(g, M, W / 4, 0, H, 1.65, .13); }
      for (let i = 0, n = a.stools || 0; i < n; i++) { const sx = -W / 2 + W * (i + .5) / n; cyl(g, sx, .62, .67, D / 2 + .22, .17, M.oak, 18); cyl(g, sx, .02, .62, D / 2 + .22, .02, M.black, 8); cyl(g, sx, 0, .02, D / 2 + .22, .16, M.black, 18); cyl(g, sx, .22, .235, D / 2 + .22, .12, M.black, 14); }
      break; }
    case 'wc': { B(-.18, .18, 0, .4, -.28, .25, M.ceramic); B(-.2, .2, .4, .43, -.28, .27, M.ceramic); B(-.2, .2, .4, .95, -.36, -.26, M.ceramic); B(-.1, .1, .98, 1.08, -.36, -.345, M.chrome); break; }
    case 'basin': { const W = w || .8; B(-W / 2, W / 2, .45, .82, -.24, .22, M.oak); B(-W / 2 - .01, W / 2 + .01, .82, .88, -.25, .24, M.ceramic); cyl(g, 0, .88, 1.05, -.17, .014, M.black, 8);
      const r = Math.min(.36, W / 2 - .04);
      for (const [rr, zz, m] of [[r + .025, -.245, M.led], [r, -.238, M.mirror]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(rr, 40), m); c.position.set(0, 1.55, zz); g.add(c); }
      B(-W / 2 + .06, -W / 2 + .2, .88, .93, .0, .14, M.accent2); cyl(g, W / 2 - .14, .88, 1.0, .05, .03, M.ceramicWarm, 10);
      break; }
    case 'shower': { const W = w || .9, D = d || .9; B(-W / 2, W / 2, 0, .04, -D / 2, D / 2, M.ceramic); B(-W / 2, W / 2, .04, 2.0, D / 2 - .01, D / 2, M.glass); B(W / 2 - .01, W / 2, .04, 2.0, -D / 2, D / 2, M.glass); cyl(g, -W / 2 + .1, .04, 2.1, -D / 2 + .08, .012, M.black, 8); B(-W / 2 + .02, -W / 2 + .26, 2.08, 2.1, -D / 2 + .04, -D / 2 + .28, M.black); break; }
    case 'bath': { const W = w || 1.7, D = d || .75; B(-W / 2, W / 2, 0, .56, -D / 2, D / 2, M.ceramic); B(-W / 2 + .06, W / 2 - .06, .5, .565, -D / 2 + .06, D / 2 - .06, M.glass); cyl(g, -W / 2 + .12, .56, .78, 0, .014, M.black, 8); B(-W / 2 + .12, -W / 2 + .26, .76, .78, -.012, .012, M.black); B(W / 2 - .35, W / 2 - .05, .56, .6, -D / 2, D / 2, M.accent2); break; }
    case 'washer': { B(-.3, .3, 0, .85, -.3, .28, M.white); const c = cyl(g, 0, 0, .02, 0, .19, M.black, 24); c.rotation.x = Math.PI / 2; c.position.set(0, .45, .29); break; }
    case 'desk': { const W = w || 1.3; B(-W / 2, W / 2, .72, .76, -.3, .3, M.oak); B(-W / 2, -W / 2 + .04, 0, .72, -.3, .3, M.oak); B(W / 2 - .04, W / 2, 0, .72, -.3, .3, M.oak); const c = new THREE.Group(); c.position.set(0, 0, .5); g.add(c); chair(c, M);
      B(-.17, .17, .76, .775, -.08, .16, M.steel); const l = B(-.17, .17, .775, 1.0, -.1, -.088, M.black); if (l) l.rotation.x = -.2;
      tableLamp(g, M, W / 2 - .2, .76, -.15); books(g, M, -W / 2 + .25, .76, -.1, .2);
      break; }
    case 'shelf': { const W = w || 1.0, Hh = a.h || 1.8, n = Math.max(2, Math.round(Hh / .38));
      B(-W / 2, -W / 2 + .025, 0, Hh, -.17, .17, M.oak); B(W / 2 - .025, W / 2, 0, Hh, -.17, .17, M.oak); B(-W / 2, W / 2, 0, Hh, -.17, -.155, M.accentWall);
      for (let i = 0; i <= n; i++) { const yy = Math.min(Hh - .025, .04 + (Hh - .065) * i / n); B(-W / 2, W / 2, yy, yy + .025, -.17, .17, M.oak);
        if (i < n) { const k = i % 3, yb = yy + .025;
          if (k === 0) { let xx = -W / 2 + .06; const cols = [M.accent, M.linen, M.accent2, M.fabric, M.walnut, M.fabric2]; for (let j = 0; xx < W / 2 - .3; j++) { const bw = .03 + (j * 7 % 3) * .012, bh = .2 + (j * 5 % 4) * .025; B(xx, xx + bw, yb, yb + bh, -.1, .08, cols[j % cols.length], { cast: false }); xx += bw + .004; } }
          else if (k === 1) { vase(g, M, -W / 4, yb, 0, .6); books(g, M, W / 4, yb, 0, .2); }
          else { cyl(g, W / 5, yb, yb + .16, 0, .07, M.ceramicWarm, 14, .05); books(g, M, -W / 4, yb, 0, -.3); } } }
      break; }
    case 'plant': { const s = a.s || 1; cyl(g, 0, 0, .38 * s, 0, .15 * s, M.potWarm, 16, .19 * s); cyl(g, 0, .38 * s, .75 * s, 0, .015 * s, M.trunk, 6);
      for (const [dx, dy, dz, r] of [[0, .95, 0, .3], [.18, .78, .1, .2], [-.16, .82, -.12, .22], [.05, 1.22, -.08, .2], [-.1, 1.08, .14, .17]]) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), dy > 1 ? M.plant2 : M.plant); p.position.set(dx * s, dy * s, dz * s); p.scale.y = 1.25; p.castShadow = true; g.add(p); }
      break; }
    case 'floorlamp': { cyl(g, 0, 0, .025, 0, .15, M.black, 20); const c = cyl(g, 0, .025, 1.42, 0, .012, M.black, 6); c.castShadow = false; const sh = cyl(g, 0, 1.38, 1.68, 0, .2, M.shade, 20, .14); sh.castShadow = false; break; }
    case 'art': { const W = w || 1.0, Hh = a.h || .7, y0 = a.y ?? 1.3; framed(g, M, -W / 2, W / 2, y0, y0 + Hh, 0, a.k || 0); break; }
    case 'mirror': { const W = w || .6, Hh = a.h || 1.7; B(-W / 2, W / 2, .15, .15 + Hh, 0, .02, M.black, { cast: false }); const m = new THREE.Mesh(new THREE.PlaneGeometry(W - .05, Hh - .05), M.mirror); m.position.set(0, .15 + Hh / 2, .022); g.add(m); break; }
    case 'console': { const W = w || 1.0; B(-W / 2, W / 2, .78, .82, 0, .3, M.oak); B(-W / 2, W / 2, .3, .33, .02, .28, M.oak);
      for (const sx of [-1, 1]) B(sx * (W / 2 - .03) - .015, sx * (W / 2 - .03) + .015, 0, .78, .02, .28, M.black);
      tableLamp(g, M, -W / 2 + .18, .82, .15); vase(g, M, W / 2 - .2, .82, .15, .8); books(g, M, 0, .33, .15, .1);
      if (hang) { for (const [rr, zz, m] of [[.33, .012, M.black], [.3, .016, M.mirror]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(rr, 40), m); c.position.set(0, 1.5, zz); g.add(c); } }
      break; }
    case 'bench': { const W = w || 1.1; B(-W / 2, W / 2, .4, .45, 0, .36, M.oak); for (const sx of [-1, 1]) B(sx * (W / 2 - .04) - .02, sx * (W / 2 - .04) + .02, 0, .4, .02, .34, M.oak);
      B(-W / 2 + .03, W / 2 - .03, .45, .51, .02, .34, M.fabric2); cushion(g, M.accent, -W / 4, .5, .12, .32, .1, -.2);
      if (hang) { B(-W / 2, W / 2, 1.1, 1.85, 0, .02, M.accentWall); for (let i = 0; i < 3; i++) { const hx = -W / 2 + W * (i + .5) / 3; B(hx - .015, hx + .015, 1.65, 1.68, .02, .09, M.brass); }
        B(-W / 2 + .1, -W / 2 + .1 + W / 3.4, 1.0, 1.66, .03, .1, M.fabric); B(W / 2 - .12 - W / 4, W / 2 - .12, 1.15, 1.66, .03, .09, M.accent2); }
      break; }
    case 'towel': { const W = w || .5; for (const sx of [-1, 1]) B(sx * W / 2 - .012, sx * W / 2 + .012, .6, 1.6, .03, .054, M.black, { cast: false });
      for (let i = 0; i < 6; i++) B(-W / 2, W / 2, .66 + i * .17, .68 + i * .17, .03, .054, M.black, { cast: false });
      B(-W / 2 + .05, W / 2 - .05, .95, 1.36, .05, .075, M.accent2, { cast: false }); break; }
    case 'outdoor': { const n = a.n || 4, r = n > 2 ? .5 : .33; cyl(g, 0, .7, .73, 0, r, M.dark, 28); cyl(g, 0, 0, .7, 0, .035, M.black, 8); cyl(g, 0, 0, .02, 0, r * .6, M.black, 20);
      for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2 + Math.PI / 2, c = new THREE.Group(); c.position.set(Math.sin(an) * (r + .3), 0, Math.cos(an) * (r + .3)); c.rotation.y = an; g.add(c);
        box(c, -.22, .22, .4, .44, -.22, .22, M.dark); box(c, -.22, .22, .44, .82, .18, .22, M.dark); box(c, -.2, .2, .44, .48, -.2, .18, M.fabric2);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(c, sx * .19 - .015, sx * .19 + .015, 0, .4, sz * .19 - .015, sz * .19 + .015, M.black); }
      cyl(g, 0, .73, .85, 0, .07, M.potWarm, 12, .09); const p = new THREE.Mesh(new THREE.IcosahedronGeometry(.13, 1), M.plant2); p.position.y = .95; g.add(p);
      break; }
    case 'planter': { const W = w || 1.4; B(-W / 2, W / 2, 0, .45, 0, .32, M.dark); B(-W / 2 + .03, W / 2 - .03, .44, .46, .03, .29, M.trunk);
      for (let i = 0, n = Math.round(W / .3); i < n; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(.17 + (i % 3) * .03, 1), i % 2 ? M.plant : M.plant2); p.position.set(-W / 2 + W * (i + .5) / n, .6 + (i % 2) * .08, .16); p.scale.y = 1.3; p.castShadow = true; g.add(p); }
      break; }
    case 'lounge': { // záhradné sedenie
      B(-.9, .9, 0, .35, -.4, .4, M.dark); B(-.9, .9, .35, .45, -.38, .4, M.linen); B(-.9, .9, .35, .75, -.4, -.28, M.dark); B(-.3, .3, 0, .3, .75, 1.25, M.dark);
      cushion(g, M.accent, -.55, .43, -.2, .38, .2); cushion(g, M.accent2, .55, .43, -.2, .38, -.2); break; }
    case 'car': car(g, M, a.c || 0); break;
  }
  return g;
}
function chair(g, M) {
  box(g, -.21, .21, .42, .47, -.21, .21, M.fabric2); box(g, -.21, .21, .47, .88, .17, .21, M.fabric2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, sx * .18 - .015, sx * .18 + .015, 0, .42, sz * .18 - .015, sz * .18 + .015, M.oak);
}
function car(g, M, ci) { // jednoduché auto, predok smerom +z
  const m = M.car[ci % M.car.length];
  box(g, -.9, .9, .3, .78, -2.2, 2.2, m); box(g, -.82, .82, .78, 1.38, -1.5, .9, M.black); box(g, -.84, .84, 1.36, 1.42, -1.45, .8, m);
  for (const sx of [-1, 1]) for (const sz of [-1.35, 1.4]) { const c = cyl(g, 0, 0, .24, 0, .34, M.tyre, 18); c.rotation.z = Math.PI / 2; c.position.set(sx * .82, .34, sz); }
  box(g, -.75, .75, .55, .68, 2.2, 2.21, M.white); box(g, -.75, .75, .55, .68, -2.21, -2.2, std({ color: '#7a1512' }));
}
function tree(G, M, x, y, z, s = 1, kind = 0) {
  cyl(G, x, y, y + 1.6 * s, z, .12 * s, M.trunk, 8);
  if (kind === 1) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.3 * s, 4.2 * s, 9), M.leaf2); c.position.set(x, y + 3.2 * s, z); c.castShadow = true; G.add(c); }
  else for (const [dx, dy, dz, r] of [[0, 2.6, 0, 1.4], [.7, 2.1, .3, 1], [-.6, 2.2, -.4, 1.05], [.1, 3.4, -.2, .95]]) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M.leaf); c.position.set(x + dx * s, y + dy * s, z + dz * s); c.castShadow = true; G.add(c); }
}

/* ---------- strechy ---------- */
function gableRoof(G, M, r) { // r: {x0,x1,z0,z1,y, pitch(°), ridge:'x'|'z', over, t}
  const over = r.over ?? .6, t = r.t ?? .22, mat = M[r.mat || 'roof'];
  const along = r.ridge === 'x' ? [r.x0 - over, r.x1 + over] : [r.z0 - over, r.z1 + over];
  const span = r.ridge === 'x' ? [r.z0, r.z1] : [r.x0, r.x1];
  const half = (span[1] - span[0]) / 2 + over, mid = (span[0] + span[1]) / 2, tan = Math.tan(r.pitch * Math.PI / 180);
  const rise = half * tan, yEave = r.y - over * tan, len = along[1] - along[0], sl = Math.hypot(half, rise);
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(boxGeo(len, t, sl + .05), mat); m.castShadow = m.receiveShadow = true;
    const ang = Math.atan2(rise, half);
    if (r.ridge === 'x') { m.position.set((along[0] + along[1]) / 2, yEave + rise / 2 + t / 2, mid + s * half / 2); m.rotation.x = s * ang; }
    else { m.geometry = boxGeo(sl + .05, t, len); m.position.set(mid + s * half / 2, yEave + rise / 2 + t / 2, (along[0] + along[1]) / 2); m.rotation.z = -s * ang; }
    G.add(m);
  }
  if (r.noGables) return { ridgeY: yEave + rise };
  // štíty
  const gh = (span[1] - span[0]) / 2 * tan;
  for (const a of (r.ridge === 'x' ? [r.x0, r.x1] : [r.z0, r.z1])) {
    const sh = new THREE.Shape([new THREE.Vector2(span[0], 0), new THREE.Vector2(span[1], 0), new THREE.Vector2(mid, gh)]);
    const g = new THREE.ExtrudeGeometry(sh, { depth: r.gt ?? .3, bevelEnabled: false });
    const m = new THREE.Mesh(g, M[r.gmat || 'facade']); m.castShadow = m.receiveShadow = true;
    if (r.ridge === 'x') { m.rotation.y = -Math.PI / 2; m.position.set(a === r.x0 ? a + (r.gt ?? .3) : a, r.y, 0); m.scale.z = 1; m.position.x = a === r.x0 ? r.x0 + (r.gt ?? .3) : r.x1; }
    else { m.position.set(0, r.y, a === r.z0 ? r.z0 : r.z1 - (r.gt ?? .3)); }
    G.add(m);
  }
  return { ridgeY: yEave + rise };
}

/* ---------- stavba scény ---------- */
function build(D) {
  const M = makeMaterials(D.style);
  const root = new THREE.Group();
  const G = { site: new THREE.Group(), base: new THREE.Group(), floors: [], roof: new THREE.Group() };
  root.add(G.site, G.base, G.roof);
  const A = { box: (grp, b) => box(grp, b[0], b[1], b[2], b[3], b[4], b[5], M[b[6]], b[7] || {}) };

  D.floors.forEach((F, i) => {
    const g = new THREE.Group(), body = new THREE.Group(), top = new THREE.Group(); g.add(body, top); root.add(g);
    G.floors.push({ g, body, top, F });
    const outline = F.outline || D.outline;
    // nosná doska pod podlažím + nášľapné vrstvy miestností
    slab(body, outline, F.voids, F.y - .012, F.slabT ?? .28, M.ceiling);
    for (const r of F.rooms) for (const q of (r.rects || [r.rect])) box(body, q[0], q[2], F.y - .012, F.y + .008, q[1], q[3], M[r.floor || 'wood'], { walk: true, cast: false });
    for (const w of F.walls) buildWall(body, M, w, F.y, F.h);
    for (const r of F.rooms) for (const ac of (typeof r.accent === 'string' ? [...r.accent].map(c => [c]) : r.accent || [])) { // farebná akcentová stena
      const q = r.rects ? r.rects[0] : r.rect, [sd, f0, f1] = ac, t = .012, y0 = F.y + .008, y1 = F.y + (ac[3] || F.h) - .01, o = { cast: false };
      if (sd === 'n') box(body, f0 ?? q[0], f1 ?? q[2], y0, y1, q[1], q[1] + t, M.accentWall, o); else if (sd === 's') box(body, f0 ?? q[0], f1 ?? q[2], y0, y1, q[3] - t, q[3], M.accentWall, o);
      else if (sd === 'w') box(body, q[0], q[0] + t, y0, y1, f0 ?? q[1], f1 ?? q[3], M.accentWall, o); else box(body, q[2] - t, q[2], y0, y1, f0 ?? q[1], f1 ?? q[3], M.accentWall, o); }
    for (const it of F.furniture || []) furnish(body, M, it, F.y + .008, { H: F.h, hang: F.hang !== false });
    for (const s of F.stairs || []) for (let k = 0; k < s.n; k++) {
      const yt = F.y + (s.i0 + k + 1) * s.rise, a0 = k * s.tread, a1 = (k + 1) * s.tread, hw = s.w / 2;
      const [dx, dz] = s.dir, px = -dz, pz = dx;
      const xs = [s.x + dx * a0 + px * hw, s.x + dx * a1 - px * hw], zs = [s.z + dz * a0 + pz * hw, s.z + dz * a1 - pz * hw];
      box(body, Math.min(...xs), Math.max(...xs), yt - (s.solid ? yt - F.y : .2), yt, Math.min(...zs), Math.max(...zs), M[s.mat || 'oak'], { walk: true });
    }
    for (const b of F.extras || []) box(body, b[0], b[1], F.y + b[2], F.y + b[3], b[4], b[5], M[b[6]], b[7] || {});
    for (const b of F.glass || []) box(body, b[0], b[1], F.y + b[2], F.y + b[3], b[4], b[5], M[b[6] || 'glassRail'], { cast: false });
    // strop (len ak nad ním nie je ďalšie podlažie – inak ho tvorí doska vyššieho podlažia)
    if (F.ceiling) for (const q of F.ceiling) box(top, q[0], q[2], F.y + F.h, F.y + F.h + .05, q[1], q[3], M.ceiling, { cast: false });
    if (F.roofSlab) slab(top, F.roofSlab.outline || outline, F.roofSlab.voids, F.roofSlab.y, F.roofSlab.t ?? .25, M[F.roofSlab.mat || 'ceiling'], { walk: !!F.roofSlab.walk });
    for (const b of F.topBoxes || []) box(top, b[0], b[1], b[2], b[3], b[4], b[5], M[b[6]], b[7] || {});
    for (const r of F.gables || []) gableRoof(top, M, r);
  });
  for (const b of D.base || []) A.box(G.base, b);
  for (const b of D.baseGlass || []) box(G.base, b[0], b[1], b[2], b[3], b[4], b[5], M[b[6] || 'glassRail'], { cast: false });
  for (const c of D.columns || []) cyl(G.base, c[0], c[2], c[3], c[1], c[4] || .15, M[c[5] || 'dark']);
  // strecha
  const R = D.roof || {};
  for (const b of R.boxes || []) A.box(G.roof, b);
  for (const r of R.gables || []) gableRoof(G.roof, M, r);
  if (R.slab) slab(G.roof, R.slab.outline || D.outline, R.slab.voids, R.slab.y, R.slab.t ?? .3, M.ceiling);
  // okolie
  const S = D.site || {};
  if (S.terrain) {
    const t = S.terrain, seg = t.seg || 80, pg = new THREE.PlaneGeometry(t.size, t.size, seg, seg); pg.rotateX(-Math.PI / 2);
    const p = pg.attributes.position, uv = pg.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + t.cx, z = p.getZ(i) + t.cz; p.setXYZ(i, x, t.h(x, z), z); uv.setXY(i, x, z); }
    pg.computeVertexNormals();
    const m = new THREE.Mesh(pg, M.grass); m.receiveShadow = true; m.userData.walk = true; G.site.add(m);
  }
  for (const b of S.boxes || []) A.box(G.site, b);
  for (const t of S.trees || []) tree(G.site, M, t[0], t[1], t[2], t[3], t[4]);
  for (const it of S.items || []) furnish(G.site, M, it, it[5] ?? 0, { hang: false });
  if (D.custom) D.custom({ THREE, M, G, root, box, cyl, slab, furnish, gableRoof });
  return { root, G, M };
}

/* ---------- aplikácia ---------- */
export function start(D) {
  const $ = s => document.querySelector(s);
  document.title = D.title + ' – 3D prehliadka | ' + D.brand;
  $('#brand').textContent = D.brand; $('#title').textContent = D.title;
  $('#bullets').innerHTML = D.bullets.map(b => `<li>${b}</li>`).join('');
  $('#contact').innerHTML = D.contact; $('#note').innerHTML = D.note || '';
  $('#infoToggle').onclick = () => $('#info').classList.toggle('open');

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  document.body.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  // obloha
  const sky = document.createElement('canvas'); sky.width = 16; sky.height = 256; const sg = sky.getContext('2d');
  const gr = sg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5b93c9'); gr.addColorStop(.45, '#a9cbe6'); gr.addColorStop(.52, '#e4edf2'); gr.addColorStop(1, '#e9eef0'); sg.fillStyle = gr; sg.fillRect(0, 0, 16, 256);
  const skyT = new THREE.CanvasTexture(sky); skyT.colorSpace = THREE.SRGBColorSpace; skyT.mapping = THREE.EquirectangularReflectionMapping; scene.background = skyT;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
  scene.fog = new THREE.Fog('#dfe8ee', 90, 260);

  const { root, G, M } = build(D); scene.add(root);
  const C = D.center || [10, 0, 6];
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9b2a4', 1.15));
  const sun = new THREE.DirectionalLight('#fff3dd', 2.6); const sd = D.sun || [-18, 30, 26];
  sun.position.set(C[0] + sd[0], sd[1], C[2] + sd[2]); sun.target.position.set(C[0], 0, C[2]); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); const sc = sun.shadow.camera, e = D.shadowExtent || 30;
  sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 120; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;

  const rig = new THREE.Group(); scene.add(rig);
  const head = new THREE.DirectionalLight('#ffffff', .0); head.position.set(.6, .5, 1);
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .08, 500); rig.add(camera); camera.add(head, head.target); head.target.position.set(0, 0, -1);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true; orbit.maxPolarAngle = Math.PI / 2 - .03; orbit.minDistance = 4; orbit.maxDistance = 90;

  const S = { mode: 'orbit', cut: 0, yaw: 0, pitch: 0, site: true, tween: null, view: null };
  const walkables = []; root.traverse(o => { if (o.userData.walk) walkables.push(o); });
  const ray = new THREE.Raycaster();

  function setCut(k) {
    S.cut = k;
    G.floors.forEach((f, i) => { f.g.visible = !k || i < k; f.top.visible = !k || i < k - 1; });
    G.roof.visible = !k;
    document.querySelectorAll('#modes [data-cut]').forEach(b => b.classList.toggle('on', +b.dataset.cut === k));
    labels();
  }
  function setMode(m) {
    S.mode = m; orbit.enabled = m === 'orbit'; head.intensity = m === 'walk' ? .55 : 0;
    if (m === 'orbit') { rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); }
    else { camera.position.set(0, renderer.xr.isPresenting ? 0 : EYE, 0); camera.rotation.set(0, 0, 0); }
    $('#hint').textContent = m === 'walk' ? 'Ťahaním sa rozhliadnite · klik na podlahu = presun · W A S D' : 'Ťahaním otáčate model · koliesko / dva prsty = priblíženie';
    $('#hint').style.opacity = 1; clearTimeout(setMode.t); setMode.t = setTimeout(() => $('#hint').style.opacity = 0, 6000);
  }
  function applyWalk() { rig.rotation.set(0, S.yaw, 0); camera.rotation.set(S.pitch, 0, 0); }
  function goView(v, instant) {
    S.view = v.id; document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.id === v.id));
    try { history.replaceState(null, '', '#' + v.id); } catch (e) { }
    if (v.cut != null) setCut(v.cut); else if (S.cut && v.walk) setCut(0); else if (S.cut && !v.walk) setCut(0);
    const p = new THREE.Vector3(...v.pos), l = new THREE.Vector3(...v.look);
    if (v.walk) {
      const yaw = Math.atan2(-(l.x - p.x), -(l.z - p.z)), pitch = Math.atan2(l.y - (p.y + EYE), Math.hypot(l.x - p.x, l.z - p.z));
      if (S.mode === 'walk' && !instant) S.tween = { t: 0, p0: rig.position.clone(), p1: p, y0: S.yaw, y1: S.yaw + shortAng(yaw - S.yaw), q0: S.pitch, q1: pitch };
      else { setMode('walk'); rig.position.copy(p); S.yaw = yaw; S.pitch = pitch; applyWalk(); S.tween = null; }
    } else {
      const was = S.mode; setMode('orbit');
      if (was === 'orbit' && !instant) S.tween = { t: 0, o: true, p0: camera.position.clone(), p1: p, l0: orbit.target.clone(), l1: l };
      else { camera.position.copy(p); orbit.target.copy(l); orbit.update(); S.tween = null; }
    }
  }
  const shortAng = a => Math.atan2(Math.sin(a), Math.cos(a));

  // UI
  const vb = $('#views'); D.views.forEach(v => { const b = document.createElement('button'); b.textContent = v.label; b.dataset.id = v.id; b.onclick = () => goView(v); vb.append(b); });
  const mb = $('#modes');
  const mk = (txt, attrs, fn) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = txt; Object.assign(b.dataset, attrs); b.onclick = fn; mb.append(b); return b; };
  mk('Celý dom', { cut: 0 }, () => goView(D.views[0]));
  const topView = k => { const F = D.floors[k - 1]; setCut(k); const was = S.mode; setMode('orbit'); const o = D.topView || {}; const c = o.center || C;
    const p = new THREE.Vector3(c[0], F.y + (o.height || 30), c[2] + .01), l = new THREE.Vector3(c[0], F.y, c[2]);
    if (was === 'orbit') S.tween = { t: 0, o: true, p0: camera.position.clone(), p1: p, l0: orbit.target.clone(), l1: l }; else { camera.position.copy(p); orbit.target.copy(l); orbit.update(); }
    document.querySelectorAll('#views button').forEach(b => b.classList.remove('on')); };
  D.floors.forEach((F, i) => mk(F.name + ' zhora', { cut: i + 1 }, () => topView(i + 1)));
  const sb = mk('Okolie <i></i>', {}, () => { S.site = !S.site; G.site.visible = S.site; sb.classList.toggle('on', S.site); }); sb.className = 'sw on';

  // farebné varianty interiéru
  let themeI = 0; const lblT = document.createElement('div'); lblT.className = 'lbl'; lblT.textContent = 'Štýl interiéru'; mb.append(lblT);
  const tb = THEMES.map((t, i) => { const b = mk(`<i class="dot" style="background:${t.accentWall}"></i><i class="dot" style="background:${t.accent}"></i> ${t.name}`, { theme: i }, () => setTheme(i)); b.classList.add('th'); return b; });
  function setTheme(i) { themeI = i; applyTheme(M, THEMES[i]); tb.forEach((b, j) => b.classList.toggle('on', j === i)); }
  setTheme(0);
  // popisky miestností v pôdorysnom reze
  const L = $('#labels'); let labelEls = [];
  function labels() {
    L.innerHTML = ''; labelEls = []; if (!S.cut) return;
    const F = D.floors[S.cut - 1];
    for (const r of F.rooms) { if (!r.name) continue; const q = r.rects ? r.rects[0] : r.rect; const b = document.createElement('button');
      b.innerHTML = r.name + (r.area ? ` <small>${String(r.area).replace('.', ',')} m²</small>` : '');
      const pos = new THREE.Vector3(r.lx ?? (q[0] + q[2]) / 2, F.y + .1, r.lz ?? (q[1] + q[3]) / 2);
      b.onclick = () => { const v = D.views.find(v => v.room === r.id); if (v) goView(v, true); else { setCut(0); setMode('walk'); rig.position.set(pos.x, F.y, pos.z); applyWalk(); } };
      L.append(b); labelEls.push({ b, pos }); }
  }
  const v3 = new THREE.Vector3();
  function placeLabels() { for (const l of labelEls) { v3.copy(l.pos).project(camera); const vis = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05; l.b.style.display = vis ? '' : 'none'; if (vis) { l.b.style.left = (v3.x + 1) / 2 * innerWidth + 'px'; l.b.style.top = (1 - v3.y) / 2 * innerHeight + 'px'; } } }

  // ovládanie – chôdza
  const el = renderer.domElement; let drag = null; const keys = {};
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId }; });
  addEventListener('pointermove', e => { if (!drag || S.mode !== 'walk' || e.pointerId !== drag.id) return;
    S.yaw += (e.clientX - drag.x) * .0045; S.pitch = Math.max(-1.3, Math.min(1.3, S.pitch + (e.clientY - drag.y) * .0045)); drag.x = e.clientX; drag.y = e.clientY; S.tween = null; applyWalk(); });
  addEventListener('pointerup', e => { if (!drag) return; const moved = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy); drag = null; if (moved > 6 || e.target !== el) return;
    if (S.mode === 'orbit' && !S.cut) return;
    ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
    const hit = ray.intersectObjects(root.children, true).find(h => h.object.visible && isShown(h.object) && h.object.material.opacity > .5);
    if (!hit || !hit.object.userData.walk) return;
    if (S.mode === 'orbit') { setCut(0); setMode('walk'); rig.position.copy(hit.point); S.pitch = 0; applyWalk(); return; }
    S.tween = { t: 0, p0: rig.position.clone(), p1: hit.point.clone(), y0: S.yaw, y1: S.yaw, q0: S.pitch, q1: S.pitch }; });
  function isShown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
  addEventListener('keydown', e => { keys[e.code] = true; }); addEventListener('keyup', e => { keys[e.code] = false; });
  el.addEventListener('wheel', e => { if (S.mode === 'walk') { camera.fov = Math.max(35, Math.min(80, camera.fov + e.deltaY * .02)); camera.updateProjectionMatrix(); } }, { passive: true });
  addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

  // VR (WebXR) – tlačidlo sa ukáže len na zariadení, ktoré VR podporuje
  const vrBtn = $('#vrBtn');
  if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(ok => { if (!ok) return; vrBtn.hidden = false; renderer.xr.enabled = true;
    vrBtn.onclick = async () => { try { const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }); renderer.xr.setReferenceSpaceType('local-floor');
      if (S.mode !== 'walk') goView(D.views.find(v => v.walk), true); camera.position.set(0, 0, 0); await renderer.xr.setSession(s); s.addEventListener('end', () => { camera.position.set(0, EYE, 0); }); } catch (e) { } };
    for (let i = 0; i < 2; i++) { const c = renderer.xr.getController(i); rig.add(c);
      c.addEventListener('select', () => { const m = new THREE.Matrix4().extractRotation(c.matrixWorld); ray.ray.origin.setFromMatrixPosition(c.matrixWorld); ray.ray.direction.set(0, 0, -1).applyMatrix4(m);
        const hit = ray.intersectObjects(walkables, false)[0]; if (hit) rig.position.copy(hit.point); }); } }).catch(() => { });

  const clock = new THREE.Clock(), down = new THREE.Vector3(0, -1, 0), fwd = new THREE.Vector3();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .1);
    if (S.tween) { const T = S.tween; T.t = Math.min(1, T.t + dt / .9); const k = T.t * T.t * (3 - 2 * T.t);
      if (T.o) { camera.position.lerpVectors(T.p0, T.p1, k); orbit.target.lerpVectors(T.l0, T.l1, k); }
      else { rig.position.lerpVectors(T.p0, T.p1, k); S.yaw = T.y0 + (T.y1 - T.y0) * k; S.pitch = T.q0 + (T.q1 - T.q0) * k; applyWalk(); }
      if (T.t >= 1) S.tween = null; }
    if (S.mode === 'walk') {
      const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      if (f || s) { S.tween = null; fwd.set(-Math.sin(S.yaw) * f + Math.cos(S.yaw) * s, 0, -Math.cos(S.yaw) * f - Math.sin(S.yaw) * s).normalize().multiplyScalar(2.6 * dt); rig.position.add(fwd);
        ray.set(v3.copy(rig.position).setY(rig.position.y + 1.1), down); const h = ray.intersectObjects(walkables, false).find(h => isShown(h.object)); if (h && rig.position.y - h.point.y < 1.6) rig.position.y += (h.point.y - rig.position.y) * Math.min(1, dt * 12); }
    } else orbit.update();
    renderer.render(scene, camera);
    if (labelEls.length) placeLabels();
  });

  const h = location.hash.slice(1); goView(D.views.find(v => v.id === h) || D.views[0], true);
  addEventListener('hashchange', () => { const v = D.views.find(v => v.id === location.hash.slice(1)); if (v && v.id !== S.view) goView(v); });
  $('#loader').style.opacity = 0; setTimeout(() => $('#loader').remove(), 600);
  return { scene, camera, renderer, goView, setCut, setTheme, S, D };
}

/* pomocné funkcie pre dátové súbory */
export const H = (x0, x1, z, t, ops, o = {}) => ({ ax: 'x', a0: x0, a1: x1, p: z, t, ops, ...o });   // stena pozdĺž osi x
export const V = (z0, z1, x, t, ops, o = {}) => ({ ax: 'z', a0: z0, a1: z1, p: x, t, ops, ...o });   // stena pozdĺž osi z
export const rectOutline = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// atika / obvodový múrik po obryse (osovo rovnobežné hrany)
export function parapet(outline, y0, y1, t, mat = 'facade', skip = []) {
  const inside = (x, z) => { let c = false; for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) { const [xi, zi] = outline[i], [xj, zj] = outline[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const out = [];
  outline.forEach((a, i) => { if (skip.includes(i)) return; const b = outline[(i + 1) % outline.length];
    if (a[1] === b[1]) { const s = inside((a[0] + b[0]) / 2, a[1] + .01) ? 1 : -1; out.push([Math.min(a[0], b[0]), Math.max(a[0], b[0]), y0, y1, Math.min(a[1], a[1] + s * t), Math.max(a[1], a[1] + s * t), mat]); }
    else { const s = inside(a[0] + .01, (a[1] + b[1]) / 2) ? 1 : -1; out.push([Math.min(a[0], a[0] + s * t), Math.max(a[0], a[0] + s * t), y0, y1, Math.min(a[1], b[1]), Math.max(a[1], b[1]), mat]); } });
  return out;
}
