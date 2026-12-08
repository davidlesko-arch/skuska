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

/* ---------- nábytok ---------- */
// každý kus sa stavia v lokálnych súradniciach (stred v 0, "chrbát" smerom -z) a otáča po 90°
function furnish(G, M, item, y) {
  const [type, x, z, rot = 0, a = {}] = item;
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = -rot * Math.PI / 2; G.add(g);
  const B = (x0, x1, y0, y1, z0, z1, m) => box(g, x0, x1, y0, y1, z0, z1, m);
  const w = a.w, d = a.d;
  switch (type) {
    case 'bed': { const W = w || 1.8, D = d || 2.1;
      B(-W / 2, W / 2, 0, .28, -D / 2, D / 2, M.oak); B(-W / 2 + .03, W / 2 - .03, .28, .5, -D / 2 + .05, D / 2 - .03, M.linen);
      B(-W / 2 + .02, W / 2 - .02, .5, .56, -D / 2 + .75, D / 2 - .02, M.bedding);
      B(-W / 2, W / 2, 0, 1.0, -D / 2 - .06, -D / 2, M.fabric2);
      const pw = W > 1.3 ? W / 2 - .12 : W - .2; for (const s of (W > 1.3 ? [-1, 1] : [0])) B(s * W / 4 - pw / 2, s * W / 4 + pw / 2, .5, .62, -D / 2 + .1, -D / 2 + .55, M.white);
      if (a.tables !== false) for (const s of [-1, 1]) { B(s * (W / 2 + .28) - .22, s * (W / 2 + .28) + .22, 0, .45, -D / 2, -D / 2 + .4, M.oak); }
      break; }
    case 'wardrobe': { const W = w || 2, D = d || .6, Hh = a.h || 2.4;
      B(-W / 2, W / 2, 0, Hh, -D / 2, D / 2, M.white); const n = Math.max(2, Math.round(W / .55));
      for (let i = 1; i < n; i++) B(-W / 2 + W * i / n - .004, -W / 2 + W * i / n + .004, .05, Hh - .05, D / 2, D / 2 + .004, M.steel);
      break; }
    case 'sofa': { const W = w || 2.2, D = d || .95;
      B(-W / 2, W / 2, 0, .42, -D / 2, D / 2, M.fabric); B(-W / 2, W / 2, .42, .85, -D / 2, -D / 2 + .22, M.fabric);
      B(-W / 2, -W / 2 + .2, .42, .62, -D / 2, D / 2, M.fabric); B(W / 2 - .2, W / 2, .42, .62, -D / 2, D / 2, M.fabric);
      const n = Math.round((W - .4) / .75) || 1, cw = (W - .4) / n;
      for (let i = 0; i < n; i++) B(-W / 2 + .2 + i * cw + .02, -W / 2 + .2 + (i + 1) * cw - .02, .42, .52, -D / 2 + .22, D / 2 - .02, M.fabric2);
      break; }
    case 'armchair': { const W = w || .85, D = d || .85;
      B(-W / 2, W / 2, 0, .4, -D / 2, D / 2, M.fabric2); B(-W / 2, W / 2, .4, .8, -D / 2, -D / 2 + .18, M.fabric2);
      B(-W / 2, -W / 2 + .14, .4, .58, -D / 2, D / 2, M.fabric2); B(W / 2 - .14, W / 2, .4, .58, -D / 2, D / 2, M.fabric2);
      break; }
    case 'coffee': { const W = w || 1.1, D = d || .6; B(-W / 2, W / 2, .32, .38, -D / 2, D / 2, M.walnut); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(sx * (W / 2 - .06) - .02, sx * (W / 2 - .06) + .02, 0, .32, sz * (D / 2 - .06) - .02, sz * (D / 2 - .06) + .02, M.black); break; }
    case 'rug': { const W = w || 2.4, D = d || 1.7; B(-W / 2, W / 2, 0, .015, -D / 2, D / 2, M.rug); break; }
    case 'tv': { const W = w || 1.8; B(-W / 2, W / 2, .12, .5, -.2, .2, M.oak); B(-W / 2 + .2, W / 2 - .2, .75, 1.5, -.2, -.16, M.black); break; }
    case 'dining': { const n = a.n || 6;
      if (a.round !== false) { const r = a.r || .6; cyl(g, 0, .72, .76, 0, r, M.oak, 36); cyl(g, 0, 0, .72, 0, .06, M.black); cyl(g, 0, 0, .03, 0, .3, M.black);
        for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, c = new THREE.Group(); c.position.set(Math.sin(an) * (r + .28), 0, Math.cos(an) * (r + .28)); c.rotation.y = an; g.add(c); chair(c, M); }
      } else { const W = w || 1.6, D = d || .9; B(-W / 2, W / 2, .72, .76, -D / 2, D / 2, M.oak);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(sx * (W / 2 - .07) - .03, sx * (W / 2 - .07) + .03, 0, .72, sz * (D / 2 - .07) - .03, sz * (D / 2 - .07) + .03, M.black);
        const per = Math.max(1, Math.floor(n / 2)); for (let i = 0; i < per; i++) for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(-W / 2 + W * (i + .5) / per, 0, s * (D / 2 + .25)); c.rotation.y = s > 0 ? 0 : Math.PI; g.add(c); chair(c, M); }
      } break; }
    case 'kitchen': { // rovná linka: spodné + horné skrinky, drez, varná doska
      const W = w || 2.4, D = .6, km = a.dark ? M.kitchenDark : M.kitchen;
      B(-W / 2, W / 2, .1, .86, -D / 2, D / 2 - .02, km); B(-W / 2, W / 2, 0, .1, -D / 2, D / 2 - .08, M.black);
      B(-W / 2, W / 2, .86, .9, -D / 2, D / 2, M.counter);
      const n = Math.round(W / .6); for (let i = 1; i < n; i++) B(-W / 2 + W * i / n - .003, -W / 2 + W * i / n + .003, .12, .84, D / 2 - .02, D / 2 - .016, M.black);
      if (a.upper !== false) { B(-W / 2, W / 2, 1.45, 2.2, -D / 2, -D / 2 + .35, km); B(-W / 2, W / 2, .9, 1.45, -D / 2, -D / 2 + .015, M.tileDark); }
      if (a.hob != null) { B(a.hob - .29, a.hob + .29, .9, .908, -.22, .22, M.black); if (a.upper !== false) B(a.hob - .3, a.hob + .3, 1.38, 1.45, -D / 2, -D / 2 + .42, M.steel); }
      if (a.sink != null) { B(a.sink - .3, a.sink + .3, .895, .905, -.2, .2, M.steel); cyl(g, a.sink, .9, 1.15, -.24, .015, M.chrome, 8); }
      if (a.fridge != null) B(a.fridge - .3, a.fridge + .3, 0, 2.2, -D / 2, D / 2 + .02, a.dark ? M.kitchenDark : M.steel);
      break; }
    case 'island': { const W = w || 1.8, D = d || .9; B(-W / 2 + .05, W / 2 - .05, 0, .86, -D / 2 + .05, D / 2 - .15, a.dark ? M.kitchenDark : M.kitchen); B(-W / 2, W / 2, .86, .9, -D / 2, D / 2, M.counter); break; }
    case 'wc': { B(-.18, .18, 0, .4, -.28, .25, M.ceramic); B(-.2, .2, .4, .43, -.28, .27, M.ceramic); B(-.2, .2, .4, .95, -.36, -.26, M.ceramic); break; }
    case 'basin': { const W = w || .8; B(-W / 2, W / 2, .45, .82, -.24, .22, M.oak); B(-W / 2 - .01, W / 2 + .01, .82, .88, -.25, .24, M.ceramic); cyl(g, 0, .88, 1.05, -.17, .014, M.chrome, 8); B(-W / 2 + .05, W / 2 - .05, 1.15, 1.95, -.25, -.235, M.glass); break; }
    case 'shower': { const W = w || .9, D = d || .9; B(-W / 2, W / 2, 0, .04, -D / 2, D / 2, M.ceramic); B(-W / 2, W / 2, .04, 2.0, D / 2 - .01, D / 2, M.glass); B(W / 2 - .01, W / 2, .04, 2.0, -D / 2, D / 2, M.glass); cyl(g, -W / 2 + .1, .04, 2.1, -D / 2 + .08, .012, M.chrome, 8); B(-W / 2 + .02, -W / 2 + .26, 2.08, 2.1, -D / 2 + .04, -D / 2 + .28, M.chrome); break; }
    case 'bath': { const W = w || 1.7, D = d || .75; B(-W / 2, W / 2, 0, .56, -D / 2, D / 2, M.ceramic); B(-W / 2 + .06, W / 2 - .06, .5, .565, -D / 2 + .06, D / 2 - .06, M.glass); break; }
    case 'washer': { B(-.3, .3, 0, .85, -.3, .28, M.white); const c = cyl(g, 0, 0, .02, 0, .19, M.black, 24); c.rotation.x = Math.PI / 2; c.position.set(0, .45, .29); break; }
    case 'desk': { const W = w || 1.3; B(-W / 2, W / 2, .72, .76, -.3, .3, M.oak); B(-W / 2, -W / 2 + .04, 0, .72, -.3, .3, M.oak); B(W / 2 - .04, W / 2, 0, .72, -.3, .3, M.oak); const c = new THREE.Group(); c.position.set(0, 0, .5); g.add(c); chair(c, M); break; }
    case 'shelf': { const W = w || 1.0, Hh = a.h || 1.8; B(-W / 2, W / 2, 0, Hh, -.17, .17, M.oak); break; }
    case 'plant': { const s = a.s || 1; cyl(g, 0, 0, .4 * s, 0, .17 * s, M.pot, 14, .2 * s); const p = new THREE.Mesh(new THREE.IcosahedronGeometry(.38 * s, 1), M.plant); p.position.y = .8 * s; p.scale.y = 1.4; p.castShadow = true; g.add(p); break; }
    case 'lounge': { // záhradné sedenie
      B(-.9, .9, 0, .35, -.4, .4, M.dark); B(-.9, .9, .35, .45, -.38, .4, M.linen); B(-.9, .9, .35, .75, -.4, -.28, M.dark); B(-.3, .3, 0, .3, .75, 1.25, M.dark); break; }
    case 'car': car(g, M, a.c || 0); break;
  }
  return g;
}
function chair(g, M) {
  box(g, -.21, .21, .42, .47, -.21, .21, M.fabric2); box(g, -.21, .21, .47, .88, .17, .21, M.fabric2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, sx * .18 - .015, sx * .18 + .015, 0, .42, sz * .18 - .015, sz * .18 + .015, M.black);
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
    for (const it of F.furniture || []) furnish(body, M, it, F.y + .008);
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
  for (const it of S.items || []) furnish(G.site, M, it, it[5] ?? 0);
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

  const { root, G } = build(D); scene.add(root);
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
  return { scene, camera, renderer, goView, setCut, S, D };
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
