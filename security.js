/* Security Training: four security cameras around a Kingdom Hall. Tap the threats. */
(function () {
  'use strict';
  const root = document.getElementById('game-security');
  if (!root) return;
  const $ = id => document.getElementById('st-' + id);
  const VW = 640, VH = 360;

  // ---------- small helpers ----------
  let sr = Math.random; // seeded random while scenery is drawn, so a camera looks the same after a resize
  function seeded(seed) { return function () { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const srn = (a, b) => a + sr() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const spick = a => a[Math.floor(sr() * a.length)];
  const chance = p => Math.random() < p;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function toRGB(c) { if (Array.isArray(c)) return c; const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mul(c, f) { const a = toRGB(c); return `rgb(${clamp(a[0] * f | 0, 0, 255)},${clamp(a[1] * f | 0, 0, 255)},${clamp(a[2] * f | 0, 0, 255)})`; }
  function mix(c1, c2, t) { const a = toRGB(c1), b = toRGB(c2); return `rgb(${a[0] + (b[0] - a[0]) * t | 0},${a[1] + (b[1] - a[1]) * t | 0},${a[2] + (b[2] - a[2]) * t | 0})`; }
  function rgba(c, al) { const a = toRGB(c); return `rgba(${a[0]},${a[1]},${a[2]},${al})`; }

  // ---------- noise textures ----------
  function hash(x, y, s) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((s | 0) + 1, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function vnoise(x, y, s, P) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, w = i => ((i % P) + P) % P;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(w(xi), w(yi), s), b = hash(w(xi + 1), w(yi), s), c = hash(w(xi), w(yi + 1), s), d = hash(w(xi + 1), w(yi + 1), s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, s, P) { let t = 0, amp = .5; for (let o = 0; o < 4; o++) { t += amp * vnoise(x, y, s + o, P); x *= 2; y *= 2; P *= 2; amp *= .5; } return t / .9375; }
  function texture(w, h, fn) {
    const c = mk(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = fn(i, j), k = (j * w + i) * 4; d[k] = v[0]; d[k + 1] = v[1]; d[k + 2] = v[2]; d[k + 3] = 255; }
    x.putImageData(im, 0, 0); return c;
  }
  const TEX = {};
  function makeTextures() {
    if (TEX.ok) return;
    const r = () => Math.random() - .5;
    TEX.asphalt = texture(128, 128, (i, j) => { const g = (fbm(i / 16, j / 16, 1, 8) - .5) * 26 + r() * 22 + (Math.random() < .015 ? 26 : 0); return [76 + g, 78 + g, 81 + g]; });
    TEX.concrete = texture(128, 128, (i, j) => { const g = (fbm(i / 16, j / 16, 4, 8) - .5) * 20 + r() * 12; return [184 + g, 180 + g, 170 + g]; });
    TEX.grass = texture(128, 128, (i, j) => { const f = fbm(i / 16, j / 16, 3, 8) - .5, f2 = fbm(i / 8, j / 8, 9, 16) - .5, n = r() * 30; return [72 + f * 30 + f2 * 18 + n * .5, 100 + f * 44 + n, 48 + f * 18 + n * .4]; });
    TEX.field = texture(128, 128, (i, j) => { const f = fbm(i / 16, j / 16, 6, 8) - .5, n = r() * 24; return [122 + f * 40 + n, 124 + f * 36 + n, 74 + f * 20 + n * .5]; });
    TEX.shingle = texture(64, 64, (i, j) => { const row = Math.floor(j / 4), off = (row % 2) * 5, col = Math.floor((i + off) / 10); let g = (hash(col % 7, row, 9) - .5) * 20 + r() * 14; if (j % 4 === 0) g -= 24; if ((i + off) % 10 === 0) g -= 12; return [72 + g, 70 + g, 69 + g]; });
    TEX.brick = texture(96, 48, (i, j) => { const row = Math.floor(j / 3), off = (row % 2) * 4, col = Math.floor((i + off) / 8) % 12; const mortar = j % 3 === 2 || (i + off) % 8 === 7; const h = hash(col, row, 5); const b = mortar ? [168, 160, 148] : [134 + h * 42, 66 + h * 24, 50 + h * 16]; const n = r() * 14; return [b[0] + n, b[1] + n, b[2] + n]; });
    TEX.ok = true;
  }

  // ---------- 3D projection: every camera is a pinhole at (0, hc, 0) looking down +Z ----------
  function proj(cam, X, Y, Z) { return [cam.cx + cam.f * X / Z, cam.hz + cam.f * (cam.hc - Y) / Z]; }
  function edgeX(cam, Z, side, extra) { return side < 0 ? (-50 - cam.cx) * Z / cam.f - (extra || 0) : (VW + 50 - cam.cx) * Z / cam.f + (extra || 0); }
  function path(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
  function fillPoly(c, pts, style) { path(c, pts); c.fillStyle = style; c.fill(); }
  function q3(c, cam, pts, style) { fillPoly(c, pts.map(p => proj(cam, p[0], p[1], p[2])), style); }
  function seg3(c, cam, a, b, style, w) { const p = proj(cam, a[0], a[1], a[2]), q = proj(cam, b[0], b[1], b[2]); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.strokeStyle = style; c.lineWidth = w; c.stroke(); }
  function hull(ps) {
    ps = ps.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of ps) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop(); return lo.concat(up);
  }
  function shadow3(c, cam, x0, x1, z0, z1, h, a) {
    const [sx, sz] = cam.sun, pts = [];
    for (const x of [x0, x1]) for (const z of [z0, z1]) { pts.push(proj(cam, x, 0, z)); pts.push(proj(cam, x + sx * h, 0, Math.max(.5, z + sz * h))); }
    fillPoly(c, hull(pts), `rgba(10,14,20,${a})`);
  }
  // a box with only the faces the camera can see
  function box(c, cam, x0, x1, y0, y1, z0, z1, col, o) {
    o = o || {};
    if (o.shadow) shadow3(c, cam, x0, x1, z0, z1, y1, o.shadow);
    const C = toRGB(col), L = cam.light || { l: .8, r: .95, f: .9, t: 1.08 };
    if (x0 > 0) q3(c, cam, [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], o.left || mul(C, L.l));
    if (x1 < 0) q3(c, cam, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], o.right || mul(C, L.r));
    q3(c, cam, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], o.front || mul(C, L.f));
    if (y1 < cam.hc) q3(c, cam, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], o.top || mul(C, L.t));
  }
  // a rough leafy canopy, lit from the upper left
  function blobTree(c, x, y, r, base, sq) {
    const B = toRGB(base), n = clamp(r * 1.7 | 0, 10, 110); sq = sq || .9;
    c.fillStyle = mul(B, .62); c.beginPath(); c.ellipse(x, y + r * .08, r * .96, r * sq * .96, 0, 0, 7); c.fill();
    const m = n * 1.6;
    for (let i = 0; i < m; i++) {
      // inner clumps first, outer and upper clumps last so the light side sits on top
      const a = sr() * 6.283, d = Math.pow(i / m, .6) * r * .8, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * sq;
      const t = clamp(((x - px) * .55 + (y - py) * .95) / r, -1, 1);
      c.fillStyle = mul(B, .78 + .3 * t + srn(-.06, .06)); c.beginPath(); c.arc(px, py, r * srn(.2, .36), 0, 7); c.fill();
    }
    for (let i = 0; i < n * .6; i++) { const a = sr() * 6.283, d = Math.sqrt(sr()) * r * .9, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * sq; if (py > y + r * .2) continue; c.fillStyle = rgba(B.map(v => Math.min(255, v * 1.3 | 0)), .45); c.beginPath(); c.arc(px, py, Math.max(.6, r * .05), 0, 7); c.fill(); }
  }
  function tree3(c, cam, X, Z, h, R, base) {
    const pm = cam.f / Z, [x, y] = proj(cam, X, 0, Z), s = cam.sun;
    const [shx, shy] = proj(cam, X + s[0] * h * .55, 0, Math.max(.5, Z + s[1] * h * .55));
    c.fillStyle = 'rgba(10,16,10,.22)'; c.beginPath(); c.ellipse(shx, shy, R * pm * 1.1, R * pm * .38, 0, 0, 7); c.fill();
    const tw = Math.max(1, .38 * pm), top = proj(cam, X, h - R * 1.2, Z)[1];
    c.fillStyle = '#3f3226'; c.fillRect(x - tw / 2, top, tw, y - top);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, top, tw / 2, y - top);
    const [cx, cy] = proj(cam, X, h - R, Z);
    blobTree(c, cx, cy, R * pm, base || '#4d6b34');
  }
  function bush(c, cam, X, Z, w, h, base) {
    const pm = cam.f / Z, [x, y] = proj(cam, X, h * .45, Z);
    c.fillStyle = 'rgba(10,16,10,.25)'; c.beginPath(); c.ellipse(x + w * pm * .2, proj(cam, X, 0, Z)[1], w * pm * .6, w * pm * .15, 0, 0, 7); c.fill();
    blobTree(c, x, y, w * pm / 2, base || '#4a6a32', h / w * 1.1);
  }
  function lightPole(c, cam, X, Z, h) {
    const pm = cam.f / Z, [x, y] = proj(cam, X, 0, Z), top = proj(cam, X, h, Z)[1];
    const [shx, shy] = proj(cam, X + cam.sun[0] * h, 0, Math.max(.5, Z + cam.sun[1] * h));
    c.strokeStyle = 'rgba(10,14,20,.25)'; c.lineWidth = Math.max(1, .18 * pm); c.beginPath(); c.moveTo(x, y); c.lineTo(shx, shy); c.stroke();
    c.fillStyle = '#5d6168'; c.fillRect(x - Math.max(.7, .1 * pm), top, Math.max(1.4, .2 * pm), y - top);
    c.fillStyle = '#9a9ea4'; c.fillRect(x - Math.max(.7, .1 * pm), top, Math.max(.7, .07 * pm), y - top);
    c.fillStyle = '#3d4046'; c.fillRect(x - .9 * pm, top - .1 * pm, 1.8 * pm, .28 * pm);
    c.fillStyle = '#d9dccf'; c.fillRect(x - .75 * pm, top + .16 * pm, 1.5 * pm, .08 * pm);
    c.fillStyle = '#7d756a'; c.fillRect(x - .22 * pm, y - .5 * pm, .44 * pm, .5 * pm);
  }
  function house3(c, cam, X, Z, w, d, h, wall, roof) {
    box(c, cam, X - w / 2, X + w / 2, 0, h, Z, Z + d, wall);
    const rh = w * .32, mid = X;
    q3(c, cam, [[X - w / 2 - .3, h, Z - .3], [mid, h + rh, Z - .3], [mid, h + rh, Z + d + .3], [X - w / 2 - .3, h, Z + d + .3]], mul(roof, .9));
    q3(c, cam, [[X + w / 2 + .3, h, Z - .3], [mid, h + rh, Z - .3], [mid, h + rh, Z + d + .3], [X + w / 2 + .3, h, Z + d + .3]], mul(roof, 1.1));
    q3(c, cam, [[X - w / 2, h, Z], [X + w / 2, h, Z], [mid, h + rh, Z]], mul(wall, .95));
    const win = (a, b) => q3(c, cam, [[a, 1, Z - .01], [b, 1, Z - .01], [b, 2.1, Z - .01], [a, 2.1, Z - .01]], '#39424b');
    win(X - w * .35, X - w * .15); win(X + w * .15, X + w * .35);
  }

  // ---------- parked cars, drawn as boxes in 3D ----------
  const CAR_COLORS = ['#e9e9e6', '#e4e4e0', '#b9bcbf', '#9fa3a7', '#2a2c30', '#1c1d20', '#55585c', '#2b3c5c', '#7a1d1d', '#a33a2a', '#c9bfa8', '#3a4a3a', '#5b6b7a', '#6a5040'];
  // axis 'z': car length runs away from the camera; 'x': across. front: -1 means the nose points toward -axis.
  function parkedCar(c, cam, X, Z, col, axis, front) {
    const L = 4.5, W = 1.82, hl = L / 2, hw = W / 2, glass = '#1c232b', glassLit = '#3b4652';
    const ax = axis === 'x';
    const x0 = X - (ax ? hl : hw), x1 = X + (ax ? hl : hw), z0 = Z - (ax ? hw : hl), z1 = Z + (ax ? hw : hl);
    shadow3(c, cam, x0, x1, z0, z1, 1.45, .34);
    // tires peeking under the body
    c.fillStyle = '#111';
    const wheels = ax ? [[X - 1.4, z0], [X + 1.4, z0]] : [[x0, Z - 1.4], [x1, Z - 1.4], [x0, Z + 1.4], [x1, Z + 1.4]];
    for (const [wx, wz] of wheels) { const p = proj(cam, wx, 0, wz), q = proj(cam, wx, .62, wz), pm = cam.f / wz; c.beginPath(); c.ellipse(p[0], (p[1] + q[1]) / 2, (ax ? .34 : .14) * pm, (p[1] - q[1]) / 2, 0, 0, 7); c.fill(); }
    box(c, cam, x0, x1, .28, .92, z0, z1, col);
    // the cabin is a frustum set back from the nose
    const nose = front < 0 ? 1.15 : .95, tail = front < 0 ? .95 : 1.15;
    let b, t;
    if (ax) { const a0 = x0 + (front < 0 ? nose : tail), a1 = x1 - (front < 0 ? tail : nose); b = { x0: a0, x1: a1, z0: z0 + .1, z1: z1 - .1 }; t = { x0: a0 + .45, x1: a1 - .35, z0: z0 + .25, z1: z1 - .25 }; if (front > 0) { t.x0 = a0 + .35; t.x1 = a1 - .45; } }
    else { const a0 = z0 + (front < 0 ? nose : tail), a1 = z1 - (front < 0 ? tail : nose); b = { x0: x0 + .1, x1: x1 - .1, z0: a0, z1: a1 }; t = { x0: x0 + .25, x1: x1 - .25, z0: a0 + .45, z1: a1 - .35 }; if (front > 0) { t.z0 = a0 + .35; t.z1 = a1 - .45; } }
    const yb = .92, yt = 1.44;
    const B = (x, z) => [x, yb, z], T = (x, z) => [x, yt, z];
    if (b.x0 > 0) q3(c, cam, [B(b.x0, b.z0), T(t.x0, t.z0), T(t.x0, t.z1), B(b.x0, b.z1)], glassLit);
    if (b.x1 < 0) q3(c, cam, [B(b.x1, b.z0), T(t.x1, t.z0), T(t.x1, t.z1), B(b.x1, b.z1)], glassLit);
    q3(c, cam, [B(b.x0, b.z0), B(b.x1, b.z0), T(t.x1, t.z0), T(t.x0, t.z0)], glass);
    q3(c, cam, [T(t.x0, t.z0), T(t.x1, t.z0), T(t.x1, t.z1), T(t.x0, t.z1)], mul(col, 1.12));
    // lights on whichever end faces the camera
    const pm = cam.f / z0;
    if (!ax) {
      const lit = front < 0 ? '#e9e7dc' : '#9b1c1c';
      for (const s of [-1, 1]) { const p = proj(cam, X + s * .62, .74, z0 - .01); c.fillStyle = lit; c.fillRect(p[0] - .2 * pm, p[1] - .06 * pm, .4 * pm, .12 * pm); }
      const pl = proj(cam, X, .5, z0 - .01); c.fillStyle = front < 0 ? '#2a2a2a' : '#e8e8e0'; c.fillRect(pl[0] - .26 * pm, pl[1] - .07 * pm, .52 * pm, .14 * pm);
    } else {
      // side of the car faces the camera: door seams and a handle
      for (const dx of [-.15, 1.05]) seg3(c, cam, [X + dx * (front < 0 ? 1 : -1), .35, z0 - .01], [X + dx * (front < 0 ? 1 : -1), .9, z0 - .01], 'rgba(0,0,0,.35)', Math.max(.6, .03 * pm));
      const endX = front < 0 ? x0 : x1, p = proj(cam, endX, .74, Z);
      if (endX > 0 && front < 0) { c.fillStyle = '#e9e7dc'; c.fillRect(p[0] - .05 * pm, p[1] - .4 * pm, .08 * pm, .2 * pm); }
    }
  }

  // ---------- people ----------
  const SKIN = ['#f2cfb3', '#e8b896', '#d29b74', '#b07a52', '#8a5a3a', '#6a4029', '#4a2c1c'];
  const HAIR = ['#151210', '#2a1d15', '#4a3322', '#6e4d30', '#9b7448', '#c9a66b', '#8a8782', '#d4d1cb'];
  const SUIT = ['#1f2530', '#2a3140', '#3a3f47', '#1b1b1d', '#4b5059', '#2c3a52', '#3d3a36', '#56514a'];
  const TIE = ['#7a1f2b', '#2e4f8a', '#5a6b3a', '#8a6a2a', '#5b2e6b', '#2f6f6a', '#9a4a2a', '#b0b4ba'];
  const DRESS = ['#7a2e3b', '#2e4f7a', '#56693a', '#c4a07c', '#6b4a7a', '#b8606a', '#355f5a', '#d8d2c4', '#2b2b33', '#8a5a3a', '#4a6a8a'];
  const BLOUSE = ['#f2efe8', '#e9d8c8', '#cfe0ee', '#f0d6dc', '#e8e2b8', '#dfe8d8'];
  const TEE = ['#b83a3a', '#3b6fc2', '#e2e2e2', '#2f8f5b', '#d99a2b', '#555a60', '#7a3fa0', '#1f2a44', '#c86b8a'];
  const JEANS = ['#34466a', '#2a3550', '#4a5a78', '#3a3a3a', '#6b5a44', '#7d7462'];
  function newPerson(type) {
    const p = { h: rnd(.94, 1.06), child: false, skin: pick(SKIN), hair: pick(HAIR.slice(0, 6)), hs: 'short', top: '#333', tt: 'tee', bot: '#333', bt: 'pants', tie: null, shoes: '#1b1b1b', item: null, mask: false, gait: 'walk', sleeve: 'long', cap: '#24314a' };
    const kid = type === 'boy' || type === 'girl';
    if (type === 'brother' || type === 'boy' || type === 'elder') {
      p.top = pick(SUIT); p.tt = 'suit'; p.bot = chance(.8) ? p.top : pick(SUIT); p.tie = pick(TIE);
      p.item = chance(.6) ? 'bag' : chance(.4) ? 'bible' : null; p.hs = chance(.12) ? 'bald' : 'short';
    }
    if (type === 'sister' || type === 'girl') {
      p.h = rnd(.9, 1); p.hs = pick(['long', 'bun', 'long', 'bob']); p.tt = chance(.5) ? 'dress' : 'blouse';
      p.top = p.tt === 'dress' ? pick(DRESS) : pick(BLOUSE); p.bot = p.tt === 'dress' ? p.top : pick(DRESS); p.bt = 'skirt';
      p.shoes = pick(['#1b1b1b', '#5a3a28', '#6d6a66']); p.item = chance(.7) ? 'bag' : null; p.bagc = pick(['#2a1e17', '#5a3a28', '#1b1b1b', '#8a6a4a']);
    }
    if (kid) { p.child = true; p.h = rnd(.56, .72); p.item = chance(.3) ? 'bible' : null; }
    if (type === 'elder') { p.hair = pick(HAIR.slice(6)); p.item = chance(.45) ? 'cane' : 'bag'; p.h = rnd(.9, 1); }
    if (type === 'casual' || type === 'jogger' || type === 'trash') {
      p.tt = pick(['tee', 'tee', 'shirt', 'jacket']); p.top = pick(TEE); p.bot = pick(JEANS); p.bt = chance(.25) ? 'shorts' : 'pants';
      p.shoes = pick(['#e6e6e2', '#222', '#7a5a40', '#9aa3ad']); p.hs = pick(['short', 'short', 'long', 'cap', 'bald']); p.sleeve = p.tt === 'tee' ? 'short' : 'long';
      p.cap = pick(['#24314a', '#7a1d1d', '#2f2f2f', '#c9c2b0']);
    }
    if (type === 'jogger') { p.tt = 'tee'; p.sleeve = 'short'; p.bt = 'shorts'; p.bot = pick(['#1f1f22', '#24314a', '#555']); p.gait = 'jog'; p.shoes = '#e9e9e6'; }
    if (type === 'trash') { p.item = 'trash'; }
    if (type === 'mail') { p.top = '#9cb8d6'; p.tt = 'shirt'; p.sleeve = 'short'; p.bot = '#24314a'; p.bt = 'shorts'; p.item = 'satchel'; p.hs = 'cap'; p.cap = '#24314a'; }
    if (type === 'delivery') { p.top = '#5a4632'; p.tt = 'shirt'; p.sleeve = 'short'; p.bot = '#4a3a2a'; p.item = 'box'; p.hs = 'cap'; p.cap = '#4a3a2a'; }
    if (type === 'worker') { p.top = '#4f7a44'; p.tt = 'tee'; p.sleeve = 'short'; p.bot = pick(JEANS); p.hs = 'cap'; p.cap = '#c9c2b0'; p.item = 'mower'; p.shoes = '#5a4632'; }
    if (type === 'thug') { p.h = rnd(1.06, 1.14); p.top = pick(['#1c1d20', '#26282c', '#2d2a28', '#2a2f26']); p.tt = 'hoodie'; p.bot = '#17181a'; p.shoes = '#101010'; p.mask = true; p.hs = 'hood'; p.gloves = true; }
    return p;
  }
  function limb(c, pts, w, col) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
  function dot(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); }
  function ell(c, x, y, rx, ry, col, rot) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, 7); c.fillStyle = col; c.fill(); }
  // items held in a hand, drawn in person units (100 = full height). Weapons are drawn a little large so they read on a small camera.
  function heldItem(c, P, hx, hy, view) {
    const it = P.item; if (!it) return;
    c.save(); c.translate(hx, hy);
    if (it === 'bat') {
      c.rotate(view === 'side' ? -2.1 : -1.95);
      const g = c.createLinearGradient(0, -3, 0, 3); g.addColorStop(0, '#d9a868'); g.addColorStop(1, '#8a5a2a');
      path(c, [[-2, -1.3], [36, -3], [38, 0], [36, 3], [-2, 1.3]]); c.fillStyle = g; c.fill();
      dot(c, -2.5, 0, 1.9, '#3a2a1a');
    } else if (it === 'knife') {
      c.rotate(1.25); c.fillStyle = '#1d1d1d'; c.fillRect(-1, -1.6, 6, 3.2);
      path(c, [[5, -1.9], [17, -.5], [19, .6], [5, 1.6]]); c.fillStyle = '#e8ecef'; c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(6, -1.6, 10, .7);
    } else if (it === 'gun') {
      c.rotate(1.15); c.fillStyle = '#121212';
      c.fillRect(-1, -2, 13, 3.6); c.fillRect(-1, 1, 4, 7.5); c.fillStyle = '#3a3a3a'; c.fillRect(0, -2, 12, .9);
    } else if (it === 'crowbar') {
      c.rotate(1.2); limb(c, [[-2, 0], [28, 0]], 2.4, '#a32020'); c.beginPath(); c.arc(28, -3, 3, Math.PI * .5, Math.PI * 1.6, true); c.strokeStyle = '#a32020'; c.lineWidth = 2.4; c.stroke();
    } else if (it === 'bag') {
      const bc = P.bagc || '#2a1e17'; c.fillStyle = bc; c.fillRect(-5, 2, 11, 9); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(-5, 2, 11, 1.4); limb(c, [[-3, 2], [0, -1], [3, 2]], 1, bc);
    } else if (it === 'bible') {
      c.fillStyle = '#2a2320'; c.fillRect(-3.5, -2, 7, 9); c.fillStyle = '#c9a75a'; c.fillRect(2.5, -1.5, .8, 8);
    } else if (it === 'satchel') {
      c.fillStyle = '#3a4152'; c.fillRect(-6, -2, 12, 10);
    } else if (it === 'trash') {
      ell(c, 0, 9, 7, 9, '#141414'); ell(c, -2, 6, 2.5, 3, 'rgba(255,255,255,.12)'); limb(c, [[0, 0], [0, 1]], 2, '#141414');
    } else if (it === 'cane') {
      limb(c, [[0, 0], [3, -hy]], 1.6, '#4a3a2a');
    }
    c.restore();
  }
  function headSide(c, P, hx, hy, hr) {
    if (P.hs === 'hood') { dot(c, hx - 1, hy, hr + 2.6, P.top); }
    if (P.hs === 'long' && !P.mask) { c.fillStyle = P.hair; c.beginPath(); c.moveTo(hx - hr, hy - 2); c.lineTo(hx - hr - 1.2, hy + hr + 6); c.lineTo(hx + 1, hy + hr + 5); c.lineTo(hx + 1, hy); c.fill(); }
    dot(c, hx, hy, hr, P.mask ? '#141414' : P.skin);
    if (P.mask) {
      c.fillStyle = P.skin; c.fillRect(hx + hr * .1, hy - hr * .42, hr * .92, hr * .42);
      dot(c, hx + hr * .62, hy - hr * .22, Math.max(.6, hr * .11), '#111');
    } else {
      c.fillStyle = mul(P.skin, .92); c.beginPath(); c.moveTo(hx + hr * .95, hy - hr * .1); c.lineTo(hx + hr * 1.2, hy + hr * .25); c.lineTo(hx + hr * .9, hy + hr * .35); c.fill();
      dot(c, hx + hr * .55, hy - hr * .2, Math.max(.5, hr * .1), '#1a1410');
      c.fillStyle = P.hair;
      if (P.hs === 'bald') { c.beginPath(); c.arc(hx, hy, hr + .3, Math.PI * .7, Math.PI * 1.15); c.lineTo(hx - hr * .4, hy); c.fill(); }
      else { c.beginPath(); c.arc(hx - .2, hy - .3, hr + .6, Math.PI * .72, Math.PI * 1.74); c.closePath(); c.fill(); }
      if (P.hs === 'bun') dot(c, hx - hr * .8, hy - hr * .55, hr * .5, P.hair);
      if (P.hs === 'cap') { c.fillStyle = P.cap; c.beginPath(); c.arc(hx, hy - hr * .15, hr + .7, Math.PI, Math.PI * 2); c.fill(); c.fillRect(hx, hy - hr * .3, hr * 1.7, hr * .32); }
      dot(c, hx - hr * .15, hy + hr * .05, hr * .2, mul(P.skin, .85));
    }
    if (P.hs === 'hood') { c.strokeStyle = mul(P.top, 1.3); c.lineWidth = 1.4; c.beginPath(); c.arc(hx - 1, hy, hr + 2.2, Math.PI * 1.25, Math.PI * 2.35); c.stroke(); }
  }
  function headFront(c, P, hx, hy, hr, back) {
    if (P.hs === 'hood') dot(c, hx, hy + .5, hr + 2.6, P.top);
    if (P.hs === 'long' && !P.mask) { c.fillStyle = P.hair; c.fillRect(hx - hr - 1, hy - 1, hr * 2 + 2, hr + 7); }
    dot(c, hx, hy, hr, P.mask ? '#141414' : P.skin);
    if (P.mask) {
      if (!back) { c.fillStyle = P.skin; c.fillRect(hx - hr * .72, hy - hr * .42, hr * 1.44, hr * .42); dot(c, hx - hr * .33, hy - hr * .22, Math.max(.6, hr * .12), '#111'); dot(c, hx + hr * .33, hy - hr * .22, Math.max(.6, hr * .12), '#111'); ell(c, hx, hy + hr * .45, hr * .22, hr * .14, mul(P.skin, .8)); }
    } else if (back) {
      c.fillStyle = P.hair; if (P.hs !== 'bald') { c.beginPath(); c.arc(hx, hy, hr + .4, Math.PI * .92, Math.PI * 2.08); c.closePath(); c.fill(); }
      if (P.hs === 'bun') dot(c, hx, hy - hr * .5, hr * .5, P.hair);
    } else {
      dot(c, hx - hr * .36, hy - hr * .1, Math.max(.5, hr * .1), '#1a1410'); dot(c, hx + hr * .36, hy - hr * .1, Math.max(.5, hr * .1), '#1a1410');
      c.fillStyle = mul(P.skin, .78); c.fillRect(hx - hr * .25, hy + hr * .45, hr * .5, Math.max(.4, hr * .08));
      c.fillStyle = P.hair;
      if (P.hs !== 'bald') { c.beginPath(); c.arc(hx, hy - .2, hr + .5, Math.PI * 1.04, Math.PI * 1.96); c.lineTo(hx + hr * .6, hy - hr * .55); c.lineTo(hx - hr * .6, hy - hr * .55); c.closePath(); c.fill(); }
      if (P.hs === 'bun') dot(c, hx, hy - hr * 1.05, hr * .45, P.hair);
    }
    if (P.hs === 'cap' && !P.mask) { c.fillStyle = P.cap; c.beginPath(); c.arc(hx, hy - hr * .2, hr + .7, Math.PI, Math.PI * 2); c.fill(); if (!back) c.fillRect(hx - hr, hy - hr * .35, hr * 2, hr * .3); }
  }
  // side view, facing +x. Units: 100 = the person's height.
  function personSide(c, P, a) {
    const s = a.moving ? Math.sin(a.phase) : 0, jog = P.gait === 'jog', ch = P.child;
    const amp = jog ? .75 : .42, hipY = ch ? -45 : -50, shY = ch ? -75 : -81, hr = ch ? 10 : 6.6, headY = ch ? -88 : -91.6;
    const L1 = -hipY * .5, lw = ch ? 9 : 7.5, aw = ch ? 6 : 5.4;
    const legs = [1, -1].map(sg => { const k = s * sg, th = amp * k, bend = (k < 0 ? -k * .7 : .06) + (jog ? .5 : 0); const kx = Math.sin(th) * L1, ky = hipY + Math.cos(th) * L1, sh = th - bend; return { k, kx, ky, fx: kx + Math.sin(sh) * L1, fy: ky + Math.cos(sh) * L1 }; });
    const bob = -Math.max(legs[0].fy, legs[1].fy);
    c.translate(0, bob);
    const legCol = P.bt === 'pants' ? P.bot : P.skin, shoe = (L, col) => ell(c, L.fx + 2.6, L.fy - 1, 4.6, 2.3, col);
    const arm = (sg, col, hold) => {
      const k = s * sg, sw = hold ? .15 : -amp * .95 * k, el = hold ? (P.item === 'bat' ? -1.9 : .35) : (jog ? 1.5 : .3);
      const ex = Math.sin(sw) * 16, ey = shY + 2 + Math.cos(sw) * 16, hx = ex + Math.sin(sw + el) * 15, hy = ey + Math.cos(sw + el) * 15;
      const sleeve = P.sleeve === 'short' ? [[0, shY + 2], [Math.sin(sw) * 8, shY + 2 + Math.cos(sw) * 8]] : null;
      limb(c, [[0, shY + 2], [ex, ey], [hx, hy]], aw, sleeve ? P.skin : col);
      if (sleeve) limb(c, sleeve, aw + .6, col);
      dot(c, hx, hy, aw * .55, P.gloves ? '#111' : P.skin);
      return [hx, hy];
    };
    const hold = P.item && ['bat', 'knife', 'gun', 'crowbar', 'cane', 'trash'].includes(P.item);
    const both = P.item === 'box' || P.item === 'mower';
    if (!both) arm(-1, mul(P.top, .7), false);
    // back leg then front leg
    for (const [i, dark] of [[1, .75], [0, 1]]) {
      const L = legs[i];
      if (P.bt === 'shorts') { limb(c, [[0, hipY], [L.kx, L.ky]], lw + .5, mul(P.bot, dark)); limb(c, [[L.kx, L.ky], [L.fx, L.fy]], lw - 1, mul(P.skin, dark)); }
      else limb(c, [[0, hipY], [L.kx, L.ky], [L.fx, L.fy]], lw, mul(legCol, dark));
      shoe(L, mul(P.shoes, dark));
    }
    // torso
    const tw = ch ? 7.5 : 6.5, low = P.tt === 'suit' ? hipY + 9 : hipY + 2;
    if (P.bt === 'skirt') { fillPoly(c, [[-tw, hipY - 6], [tw + .5, hipY - 6], [tw + 7, -20], [-tw - 5, -20]], P.bot); }
    fillPoly(c, [[-tw, shY], [tw + .5, shY], [tw + 1, (shY + low) / 2], [tw, low], [-tw + .5, low], [-tw - .5, (shY + low) / 2]], P.top);
    fillPoly(c, [[-tw, shY], [-1, shY], [-1.5, low], [-tw + .5, low]], 'rgba(0,0,0,.18)');
    if (P.tt === 'suit') { fillPoly(c, [[tw - 1, shY], [tw + .6, shY], [tw - 1.5, shY + 10]], '#f2f2ee'); }
    if (P.item === 'satchel') { limb(c, [[-tw + 1, shY + 1], [tw, hipY]], 1.4, '#2a2f3a'); }
    c.fillStyle = P.skin; c.fillRect(-1.6, shY - 4.5, 4, 5);
    headSide(c, P, 1, headY, hr);
    if (both) {
      if (P.item === 'box') { arm(1, P.top, true); c.fillStyle = '#b08a5a'; c.fillRect(4, shY + 6, 13, 12); c.fillStyle = '#c9a676'; c.fillRect(4, shY + 6, 13, 2.5); c.fillStyle = '#d8c9a8'; c.fillRect(8, shY + 10, 6, 3); }
      else {
        // pushing a lawn mower
        limb(c, [[0, shY + 2], [10, shY + 12], [18, shY + 18]], aw, P.skin); limb(c, [[0, shY + 2], [7, shY + 8]], aw + .6, P.top);
        limb(c, [[18, shY + 18], [38, -8]], 1.6, '#2a2a2a'); c.fillStyle = '#b8352a'; fillPoly(c, [[30, -12], [50, -12], [52, -3], [28, -3]], '#b8352a');
        c.fillStyle = '#3a3a3a'; c.fillRect(38, -16, 6, 4); dot(c, 32, -2, 2.6, '#151515'); dot(c, 48, -2, 2.6, '#151515');
      }
    } else {
      const [hx, hy] = arm(1, P.top, hold || P.item === 'bag' || P.item === 'bible');
      heldItem(c, P, hx, hy, 'side');
    }
  }
  // seen from the front (coming toward the camera) or the back
  function personFront(c, P, a, back) {
    const s = a.moving ? Math.sin(a.phase) : 0, ch = P.child, jog = P.gait === 'jog';
    const hipY = ch ? -45 : -50, shY = ch ? -75 : -81, hr = ch ? 10 : 6.6, headY = ch ? -88 : -91.6, lw = ch ? 9 : 7.5, aw = ch ? 6 : 5.4;
    const lift = sg => Math.max(0, s * sg) * (jog ? 7 : 4);
    const bob = Math.abs(s) * (jog ? 2 : 1);
    c.translate(0, -bob * .3);
    for (const sg of [-1, 1]) {
      const fy = -lift(sg), x = sg * (ch ? 4.4 : 4.2);
      if (P.bt === 'shorts') { limb(c, [[x, hipY], [x, hipY * .55]], lw + .5, P.bot); limb(c, [[x, hipY * .55], [x * 1.05, fy - 1]], lw - 1, P.skin); }
      else limb(c, [[x, hipY], [x * 1.05, fy - 1]], lw, P.bt === 'pants' ? P.bot : P.skin);
      ell(c, x * 1.08, fy - 1, 3.6, 2.2, P.shoes);
    }
    const sw = ch ? 12 : 11, hw = ch ? 9 : 8, low = P.tt === 'suit' ? hipY + 8 : hipY + 2;
    if (P.bt === 'skirt') fillPoly(c, [[-hw - .5, hipY - 6], [hw + .5, hipY - 6], [hw + 6, -20], [-hw - 6, -20]], P.bot);
    // arms behind the body edges
    const hold = P.item && ['bat', 'knife', 'gun', 'crowbar', 'cane', 'trash', 'bag', 'bible'].includes(P.item);
    let hand = [sw + 2, hipY + 4];
    for (const sg of [-1, 1]) {
      if (P.item === 'box') { limb(c, [[sg * (sw - 1), shY + 2], [sg * (sw - 2), shY + 14], [sg * 6, shY + 16]], aw, P.top); continue; }
      if (P.item === 'bat' && sg === 1) { limb(c, [[sw - 1, shY + 2], [sw + 3, shY + 14], [sw - 2, shY + 6]], aw, P.top); dot(c, sw - 2, shY + 6, aw * .55, P.gloves ? '#111' : P.skin); hand = [sw - 2, shY + 6]; continue; }
      const swing = hold && sg === 1 ? 0 : s * sg * (jog ? 5 : 3);
      const hx = sg * (sw + 1.5), hy = hipY + 3 - swing;
      const col = P.sleeve === 'short' ? P.skin : P.top;
      limb(c, [[sg * (sw - 1), shY + 2], [hx, (shY + hy) / 2], [hx, hy]], aw, col);
      if (P.sleeve === 'short') limb(c, [[sg * (sw - 1), shY + 2], [sg * (sw + .5), shY + 10]], aw + .6, P.top);
      dot(c, hx, hy + 1, aw * .55, P.gloves ? '#111' : P.skin);
      if (sg === 1) hand = [hx, hy + 1];
    }
    fillPoly(c, [[-sw, shY], [sw, shY], [hw + 1, low], [-hw - 1, low]], P.top);
    fillPoly(c, [[sw * .25, shY], [sw, shY], [hw + 1, low], [hw * .2, low]], 'rgba(0,0,0,.14)');
    if (!back) {
      if (P.tt === 'suit') { fillPoly(c, [[-3.4, shY], [3.4, shY], [0, shY + 13]], '#f2f2ee'); if (P.tie) fillPoly(c, [[-1, shY + 1], [1, shY + 1], [1.6, shY + 12], [0, shY + 14], [-1.6, shY + 12]], P.tie); }
      if (P.tt === 'hoodie') { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-6, hipY - 10, 12, 6); limb(c, [[-2, shY + 1], [-2, shY + 9]], .8, '#777'); limb(c, [[2, shY + 1], [2, shY + 9]], .8, '#777'); }
      if (P.item === 'satchel') limb(c, [[-sw + 2, shY + 1], [sw - 2, hipY]], 1.6, '#2a2f3a');
    }
    c.fillStyle = P.skin; c.fillRect(-2, shY - 4.5, 4, 5);
    headFront(c, P, 0, headY, hr, back);
    if (P.item === 'box') { c.fillStyle = '#b08a5a'; c.fillRect(-9, shY + 7, 18, 13); c.fillStyle = '#c9a676'; c.fillRect(-9, shY + 7, 18, 2.5); }
    else if (P.item === 'mower') { c.fillStyle = '#b8352a'; c.fillRect(-12, back ? -14 : -12, 24, 10); limb(c, [[-9, -12], [-11, shY + 16]], 1.5, '#2a2a2a'); limb(c, [[9, -12], [11, shY + 16]], 1.5, '#2a2a2a'); }
    else heldItem(c, P, hand[0], hand[1], 'front');
  }

  // ---------- animals (meters; side view facing +x) ----------
  const SPECIES = {
    bear: { L: 1.75, Hs: 1.0, br: .44, legW: .27, c: '#3b2a1d', belly: '#2a1d14', hl: .44, hh: .38, sn: .22, snc: '#7a5a3a', ear: 'round', tail: 'nub', neck: 0, hump: true, stride: 1.4, label: 'a bear', threat: true },
    wolf: { L: 1.2, Hs: .82, br: .2, legW: .09, c: '#7f7b74', belly: '#cfc8bb', hl: .32, hh: .22, sn: .2, snc: '#bdb5a8', ear: 'point', tail: 'bushy', neck: .12, stride: 2.2, label: 'a wolf', threat: true },
    cougar: { L: 1.45, Hs: .7, br: .2, legW: .11, c: '#b08458', belly: '#e2cda9', hl: .26, hh: .22, sn: .08, snc: '#efe3cc', ear: 'small', tail: 'long', neck: .03, stride: 1.9, label: 'a mountain lion', threat: true },
    dog: { L: .9, Hs: .56, br: .16, legW: .08, c: '#c69a5a', belly: '#e0c08a', hl: .26, hh: .2, sn: .14, snc: '#d8b07a', ear: 'flop', tail: 'up', neck: .1, collar: true, stride: 3, label: 'a dog', threat: false },
    deer: { L: 1.3, Hs: 1.0, br: .22, legW: .055, c: '#8a6646', belly: '#dccbb2', hl: .3, hh: .17, sn: .13, snc: '#5a4a3a', ear: 'big', tail: 'white', neck: .5, stride: 1.8, label: 'a deer', threat: false },
    cat: { L: .46, Hs: .26, br: .08, legW: .036, c: '#6b6b6b', belly: '#bdbdbd', hl: .12, hh: .1, sn: .03, snc: '#d8c8c0', ear: 'point', tail: 'upcurl', neck: .03, stride: 5, label: 'a cat', threat: false }
  };
  function drawQuad(c, x, y, pm, dir, S, a) {
    const ph = a.phase, mv = a.moving;
    c.save(); c.translate(x, y); c.scale(pm * dir, pm);
    const rx = S.L / 2, by = -S.Hs * .74, ry = S.br, legTop = by + ry * .35, legLen = -legTop;
    ell(c, .1, 0, rx * 1.05, Math.max(.05, rx * .16), 'rgba(0,0,0,.26)');
    const C = S.color || S.c;
    const leg = (lx, off, col) => { const an = mv ? .42 * Math.sin(ph + off) : 0, kn = mv ? Math.max(0, -Math.sin(ph + off)) * .5 : 0; const kx = lx + Math.sin(an) * legLen * .52, ky = legTop + Math.cos(an) * legLen * .52, fx = kx + Math.sin(an - kn) * legLen * .5, fy = Math.min(0, ky + Math.cos(an - kn) * legLen * .5); limb(c, [[lx, legTop], [kx, ky], [fx, fy]], S.legW, col); ell(c, fx + S.legW * .3, fy, S.legW * .6, S.legW * .3, mul(col, .7)); };
    leg(rx * .6, Math.PI, mul(C, .68)); leg(-rx * .58, Math.PI * 1.5, mul(C, .68));
    // tail
    c.strokeStyle = S.tail === 'white' ? '#efe9df' : mul(C, .9); c.lineCap = 'round';
    if (S.tail === 'bushy') { c.lineWidth = S.L * .11; c.beginPath(); c.moveTo(-rx * .9, by - ry * .3); c.quadraticCurveTo(-rx * 1.35, by + ry * .4, -rx * 1.4, by + ry * 1.6); c.stroke(); }
    else if (S.tail === 'long') { c.lineWidth = S.L * .05; c.beginPath(); c.moveTo(-rx * .9, by - ry * .2); c.bezierCurveTo(-rx * 1.5, by + ry * 1.6, -rx * 1.9, by + ry * 2.2, -rx * 2.05, by + ry * .9); c.stroke(); dot(c, -rx * 2.05, by + ry * .9, S.L * .03, '#2a1e14'); }
    else if (S.tail === 'up') { c.lineWidth = S.L * .06; c.beginPath(); c.moveTo(-rx * .9, by - ry * .4); c.quadraticCurveTo(-rx * 1.3, by - ry * 1.4, -rx * 1.15, by - ry * 2.2 + (mv ? Math.sin(ph * 2) * .04 : 0)); c.stroke(); }
    else if (S.tail === 'upcurl') { c.lineWidth = S.L * .07; c.beginPath(); c.moveTo(-rx * .9, by - ry * .3); c.quadraticCurveTo(-rx * 1.5, by - ry * 2, -rx * 1.1, by - ry * 3.4); c.stroke(); }
    else if (S.tail === 'white') { c.lineWidth = S.L * .07; c.beginPath(); c.moveTo(-rx * .95, by - ry * .5); c.lineTo(-rx * 1.12, by - ry * .9); c.stroke(); }
    else { dot(c, -rx * .98, by - ry * .3, ry * .25, C); }
    const g = c.createLinearGradient(0, by - ry, 0, by + ry); g.addColorStop(0, mul(C, 1.15)); g.addColorStop(.55, C); g.addColorStop(1, S.belly);
    c.beginPath(); c.ellipse(0, by, rx, ry, 0, 0, 7); c.fillStyle = g; c.fill();
    if (S.hump) ell(c, rx * .42, by - ry * .55, rx * .34, ry * .55, mul(C, 1.1));
    // neck and head
    const hx = rx + S.hl * .25, hy = by - ry * .35 - S.neck - (S.hump ? ry * .1 : 0);
    fillPoly(c, [[rx * .45, by - ry * .9], [rx * .95, by - ry * .1], [hx + S.hl * .1, hy + S.hh * .4], [hx - S.hl * .15, hy - S.hh * .4]], mul(C, 1.03));
    ell(c, hx, hy, S.hl * .5, S.hh * .5, mul(C, 1.05));
    ell(c, hx + S.hl * .45 + S.sn * .35, hy + S.hh * .12, S.sn * .55 + .02, S.hh * .26, S.snc);
    dot(c, hx + S.hl * .45 + S.sn * .85, hy + S.hh * .02, S.hh * .1, '#141010');
    dot(c, hx + S.hl * .16, hy - S.hh * .14, S.hh * .07, '#0d0b0a');
    const ec = mul(C, .85);
    if (S.ear === 'point') fillPoly(c, [[hx - S.hl * .25, hy - S.hh * .35], [hx - S.hl * .05, hy - S.hh * 1.05], [hx + S.hl * .08, hy - S.hh * .38]], ec);
    else if (S.ear === 'round') dot(c, hx - S.hl * .15, hy - S.hh * .45, S.hh * .2, ec);
    else if (S.ear === 'small') dot(c, hx - S.hl * .15, hy - S.hh * .42, S.hh * .15, ec);
    else if (S.ear === 'flop') ell(c, hx - S.hl * .18, hy + S.hh * .05, S.hh * .17, S.hh * .4, mul(C, .7), .2);
    else if (S.ear === 'big') ell(c, hx - S.hl * .3, hy - S.hh * .7, S.hh * .18, S.hh * .45, ec, -.6);
    if (S.antlers) { c.strokeStyle = '#d8c8a8'; c.lineWidth = .035; c.beginPath(); c.moveTo(hx - .02, hy - S.hh * .4); c.lineTo(hx - .08, hy - .38); c.lineTo(hx + .1, hy - .52); c.moveTo(hx - .06, hy - .28); c.lineTo(hx + .1, hy - .33); c.stroke(); }
    if (S.collar) limb(c, [[rx * .8, by - ry * .9], [rx * 1.05, by - ry * .15]], .045, '#b8352a');
    leg(rx * .62, 0, C); leg(-rx * .56, Math.PI * .5, C);
    c.restore();
  }
  function drawRabbit(c, x, y, pm, dir, a) {
    const hop = a.moving ? Math.abs(Math.sin(a.phase * .5)) * .14 : 0;
    ell(c, x, y, .16 * pm, .03 * pm, 'rgba(0,0,0,.25)');
    c.save(); c.translate(x, y - hop * pm); c.scale(pm * dir, pm);
    ell(c, 0, -.11, .15, .1, '#8a7a66'); ell(c, .13, -.17, .07, .06, '#8f7f6a');
    ell(c, .1, -.27, .022, .08, '#7a6a58', -.2); ell(c, .13, -.27, .022, .08, '#86765f', .1);
    dot(c, -.14, -.12, .035, '#f2efe8'); dot(c, .16, -.18, .01, '#111');
    c.restore();
  }
  function drawSquirrel(c, x, y, pm, dir, a) {
    const hop = a.moving ? Math.abs(Math.sin(a.phase * .6)) * .1 : 0;
    ell(c, x, y, .16 * pm, .03 * pm, 'rgba(0,0,0,.22)');
    c.save(); c.translate(x, y - hop * pm); c.scale(pm * dir, pm);
    ell(c, -.17, -.2, .07, .13, '#8a6e56', -.35); ell(c, -.2, -.3, .06, .08, '#9a7e64', .3);
    ell(c, 0, -.08, .1, .065, '#7a6250'); ell(c, .03, -.05, .06, .04, '#b8a48a');
    dot(c, .09, -.13, .045, '#7a6250'); dot(c, .07, -.17, .015, '#6a5240'); dot(c, .11, -.14, .009, '#111');
    limb(c, [[.05, -.04], [.07, 0]], .02, '#6a5240'); limb(c, [[-.06, -.04], [-.05, 0]], .025, '#6a5240');
    c.restore();
  }
  function drawSnake(c, x, y, pm, dir, a) {
    const L = 1.7, t = a.phase * 1.2;
    c.save(); c.translate(x, y); c.scale(pm * dir, pm);
    const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30, px = -L / 2 + u * L; pts.push([px, -.03 + Math.sin(u * 9 - t) * .07 * (0.4 + u * .6) * .45]); }
    ell(c, 0, .01, L * .5, .05, 'rgba(0,0,0,.22)');
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#8a7a52'; c.lineWidth = .085; c.stroke();
    c.setLineDash([.06, .07]); c.strokeStyle = '#3e3424'; c.lineWidth = .07; c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#d8ccaa'; c.lineWidth = .05; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.lineTo(pts[0][0] - .07, pts[0][1]); c.stroke();
    const hd = pts[30]; fillPoly(c, [[hd[0] - .04, hd[1] - .05], [hd[0] + .1, hd[1] - .015], [hd[0] + .1, hd[1] + .015], [hd[0] - .04, hd[1] + .05]], '#5e5034');
    if (Math.sin(t * 3) > 0) limb(c, [[hd[0] + .1, hd[1]], [hd[0] + .17, hd[1] - .01], [hd[0] + .2, hd[1] + .015]], .012, '#b8352a');
    c.restore();
  }
  function drawFlock(c, cam, a) {
    const bb = [1e9, 1e9, -1e9, -1e9];
    a.birds.forEach((b, i) => {
      const Z = a.Z + b[1], X = a.X + b[0], pm = cam.f / Z;
      const fly = a.flyT || 0, up = fly * fly * 6 * (1 + i * .15);
      const [x, y0] = proj(cam, X + fly * b[2] * 3, 0, Z), y = y0 - up * pm;
      if (!fly) ell(c, x, y0, .14 * pm, .03 * pm, 'rgba(0,0,0,.2)');
      const peck = !fly && Math.sin(a.age * 4 + i * 1.7) > .6 ? .06 : 0, d = b[2] > 0 ? 1 : -1;
      c.save(); c.translate(x, y); c.scale(pm * d, pm);
      ell(c, 0, -.1, .14, .07, '#7d8088');
      if (fly) { const w = Math.sin(a.age * 25 + i) * .14; fillPoly(c, [[-.05, -.12], [.05, -.12], [0, -.12 - .18 - w]], '#6d7078'); }
      dot(c, .11, -.15 + peck, .05, '#4d5058'); ell(c, -.14, -.09, .07, .03, '#4d5058');
      c.restore();
      bb[0] = Math.min(bb[0], x - .2 * pm); bb[2] = Math.max(bb[2], x + .2 * pm); bb[1] = Math.min(bb[1], y - .3 * pm); bb[3] = Math.max(bb[3], y + .05 * pm);
    });
    a.bb = bb;
  }

  // ---------- vehicles (meters; side view facing +x) ----------
  const VEH = {
    sedan: { L: 4.7, H: 1.44, body: [[-2.35, -.3], [-2.37, -.8], [-2.2, -.94], [-1.42, -.99], [-.88, -1.42], [.42, -1.44], [1.18, -1.01], [2.12, -.87], [2.36, -.72], [2.38, -.32]], win: [[-1.27, -1.0], [-.82, -1.35], [.4, -1.36], [1.04, -1.0]], pillars: [-.16], wheels: [-1.42, 1.42], wr: .33, head: [2.3, -.74], tail: [-2.32, -.82], doors: [-.16, 1.0], driver: [.2, -1.18] },
    suv: { L: 4.8, H: 1.76, body: [[-2.4, -.32], [-2.42, -1.05], [-2.3, -1.7], [.85, -1.74], [1.5, -1.12], [2.32, -.98], [2.42, -.45], [2.38, -.32]], win: [[-2.2, -1.14], [-2.15, -1.62], [.78, -1.64], [1.36, -1.14]], pillars: [-1.3, -.2], wheels: [-1.5, 1.5], wr: .38, head: [2.34, -.9], tail: [-2.4, -1.2], doors: [-.2, 1.05], driver: [.45, -1.42] },
    minivan: { L: 5.1, H: 1.75, body: [[-2.55, -.3], [-2.55, -1.62], [-2.35, -1.72], [.85, -1.74], [1.95, -1.0], [2.5, -.86], [2.56, -.36]], win: [[-2.38, -1.1], [-2.3, -1.62], [.8, -1.64], [1.75, -1.08]], pillars: [-1.2, -.05], wheels: [-1.65, 1.7], wr: .35, head: [2.48, -.82], tail: [-2.54, -1.15], doors: [-.05, -1.2], driver: [.6, -1.38] },
    pickup: { L: 5.6, H: 1.85, body: [[-2.8, -.35], [-2.8, -1.08], [-.55, -1.08], [-.5, -1.85], [.75, -1.85], [1.4, -1.16], [2.72, -1.0], [2.8, -.42]], win: [[-.38, -1.16], [-.34, -1.74], [.68, -1.74], [1.24, -1.16]], pillars: [], wheels: [-1.85, 1.75], wr: .4, head: [2.74, -.9], tail: [-2.78, -.98], doors: [-.45], driver: [.35, -1.45], bed: true },
    van: { L: 5.5, H: 2.3, body: [[-2.75, -.36], [-2.75, -2.22], [-2.6, -2.3], [1.55, -2.3], [2.2, -1.38], [2.72, -1.14], [2.76, -.4]], win: [[1.25, -1.42], [1.25, -2.15], [1.58, -2.15], [2.05, -1.42]], pillars: [], wheels: [-1.85, 1.8], wr: .37, head: [2.68, -1.06], tail: [-2.74, -1.3], doors: [1.18], driver: [1.55, -1.75] },
    mail: { L: 4.3, H: 2.3, body: [[-2.15, -.35], [-2.15, -2.3], [.95, -2.3], [1.15, -1.3], [2.12, -1.1], [2.16, -.4]], win: [[.98, -1.38], [.98, -2.0], [1.06, -2.0], [1.08, -1.38]], pillars: [], wheels: [-1.35, 1.35], wr: .34, head: [2.1, -.98], tail: [-2.13, -1.2], doors: [.85], driver: [1.0, -1.7] }
  };
  function drawVehicle(c, cam, a) {
    const V = VEH[a.vt], pm = cam.f / a.Z, [x, y] = proj(cam, a.X, 0, a.Z), dir = a.dir || 1;
    a.bb = [x - V.L / 2 * pm, y - (V.H + (a.crew ? .9 : 0)) * pm, x + V.L / 2 * pm, y + .1 * pm];
    c.save(); c.translate(x, y); c.scale(pm * dir, pm);
    ell(c, .25, -.02, V.L * .54, .3, 'rgba(8,10,14,.38)');
    for (const w of V.wheels) dot(c, w, -V.wr, V.wr + .07, '#0c0c0c');
    const col = a.color;
    const g = c.createLinearGradient(0, -V.H, 0, 0); g.addColorStop(0, mul(col, 1.28)); g.addColorStop(.42, mul(col, 1.02)); g.addColorStop(.62, mul(col, .86)); g.addColorStop(1, mul(col, .55));
    path(c, V.body); c.fillStyle = g; c.fill();
    // cut the wheel arches
    for (const w of V.wheels) { c.beginPath(); c.arc(w, -V.wr, V.wr + .1, Math.PI, 0); c.fillStyle = '#0d0d0d'; c.fill(); }
    if (V.bed) { c.fillStyle = mul(col, .45); c.fillRect(-2.72, -1.12, 2.1, .1); }
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(-V.L / 2 + .05, -.44, V.L - .1, .12);
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .03; c.beginPath(); c.moveTo(-V.L / 2 + .2, -V.H * .58); c.lineTo(V.L / 2 - .4, -V.H * .52); c.stroke();
    if (a.mailStripe) { c.fillStyle = '#2b4f8a'; c.fillRect(-2.1, -1.05, 3.1, .14); c.fillStyle = '#b8352a'; c.fillRect(-2.1, -.9, 3.1, .07); }
    if (a.dents) { c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = .04; for (const d of a.dents) { c.beginPath(); c.moveTo(d[0], d[1]); c.quadraticCurveTo(d[0] + .15, d[1] - .12, d[0] + .3, d[1] + .03); c.stroke(); } c.fillStyle = 'rgba(120,70,30,.45)'; c.fillRect(-2.4, -.75, .6, .25); c.fillRect(.4, -.6, .4, .2); }
    // windows
    const wg = c.createLinearGradient(V.win[1][0], V.win[1][1], V.win[3][0], V.win[0][1]); wg.addColorStop(0, a.smashed ? '#0b0b0b' : '#56636f'); wg.addColorStop(.45, '#1d252d'); wg.addColorStop(1, a.smashed ? '#151515' : '#2e3a45');
    path(c, V.win); c.fillStyle = wg; c.fill();
    if (V.driver && a.driver !== false) { const [dx, dy] = V.driver; dot(c, dx, dy, .13, a.driverMask ? '#0e0e0e' : (a.driverSkin || '#c08a64')); if (a.driverMask) { c.fillStyle = a.driverSkin || '#c08a64'; c.fillRect(dx - .02, dy - .055, .13, .05); } else { c.fillStyle = '#1e1712'; c.beginPath(); c.arc(dx, dy - .02, .135, Math.PI * .9, Math.PI * 2.1); c.fill(); } }
    if (a.smashed) { c.strokeStyle = 'rgba(220,220,220,.7)'; c.lineWidth = .02; const [cx0, cy0] = V.win[3]; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(cx0 - .2, cy0 - .15); c.lineTo(cx0 - .2 + Math.cos(i) * .3, cy0 - .15 + Math.sin(i) * .25); } c.stroke(); }
    for (const p of V.pillars) { c.fillStyle = mul(col, .8); c.fillRect(p - .05, -V.H, .1, V.H * .75); }
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .025; for (const d of V.doors) { c.beginPath(); c.moveTo(d, -.42); c.lineTo(d, -V.H * .66); c.stroke(); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(d - .3, -V.H * .6, .16, .04); }
    ell(c, V.head[0], V.head[1], .09, .07, '#efeee4'); ell(c, V.tail[0], V.tail[1], .06, .09, '#9e1b1b');
    if (a.plate !== false) { c.fillStyle = '#e6e6de'; c.fillRect(V.L / 2 - .05, -.62, .05, .2); }
    for (const w of V.wheels) {
      dot(c, w, -V.wr, V.wr, '#171717'); const rg = c.createRadialGradient(w - .05, -V.wr - .05, .02, w, -V.wr, V.wr * .62); rg.addColorStop(0, '#c9ccd0'); rg.addColorStop(1, '#6d7176'); dot(c, w, -V.wr, V.wr * .6, rg);
      c.strokeStyle = '#4a4d52'; c.lineWidth = .035; for (let k = 0; k < 5; k++) { const an = (a.roll || 0) + k * 1.2566; c.beginPath(); c.moveTo(w, -V.wr); c.lineTo(w + Math.cos(an) * V.wr * .55, -V.wr + Math.sin(an) * V.wr * .55); c.stroke(); }
      dot(c, w, -V.wr, .05, '#2a2a2a');
    }
    if (a.crew) {
      // two masked men riding in the truck bed, holding bats
      for (const bx of [-2.1, -1.2]) { fillPoly(c, [[bx - .22, -1.08], [bx + .22, -1.08], [bx + .2, -1.55], [bx - .2, -1.55]], '#1d1e21'); dot(c, bx, -1.72, .15, '#0e0e0e'); c.fillStyle = '#c08a64'; c.fillRect(bx + .0, -1.78, .14, .05); limb(c, [[bx + .15, -1.4], [bx + .45, -2.25]], .07, '#b48650'); }
    }
    if (a.fire) {
      const t = a.age;
      for (let k = 0; k < 7; k++) { const fx = 1.2 + k * .17, fl = .55 + Math.abs(Math.sin(t * 9 + k * 2)) * .55; fillPoly(c, [[fx - .14, -.95], [fx + .14, -.95], [fx + Math.sin(t * 7 + k) * .06, -.95 - fl]], k % 2 ? '#f2a023' : '#e8541c'); fillPoly(c, [[fx - .06, -.95], [fx + .06, -.95], [fx, -.95 - fl * .55]], '#ffe27a'); }
    }
    c.restore();
    if (a.fire) {
      // smoke rises straight up in screen space
      for (const p of a.smoke) { const [sx, sy] = proj(cam, p.x, p.y, a.Z); dot(c, sx, sy, p.r * pm, `rgba(48,48,50,${clamp(.7 - p.age * .17, 0, .7)})`); }
    }
  }

  // ---------- actors ----------
  function drawActor(c, cam, a) {
    c.globalAlpha = clamp(a.alpha, 0, 1);
    const pm = cam.f / a.Z, [x, y0] = proj(cam, a.X, 0, a.Z), y = y0 - (a.Y || 0) * pm;
    if (a.kind === 'person') {
      const P = a.p, Hpx = pm * 1.75 * P.h, u = Hpx / 100;
      ell(c, x + Hpx * .12, y, Hpx * .22, Hpx * .05, 'rgba(8,10,14,.3)');
      let bb = [x - Hpx * .3, y - Hpx * 1.03, x + Hpx * .3, y + Hpx * .03];
      if (P.item === 'bat') bb = [x - Hpx * .45, y - Hpx * 1.25, x + Hpx * .45, bb[3]];
      if (P.item === 'mower') bb[a.mode === 'side' ? (a.dir > 0 ? 2 : 0) : 2] += (a.dir > 0 || a.mode !== 'side' ? 1 : -1) * Hpx * .5;
      let dogAt = null;
      if (P.dog) {
        const side = a.mode === 'side', dX = side ? a.dir * .95 : .7, dZ = side ? 0 : (a.mode === 'front' ? -.4 : .4);
        dogAt = { X: a.X + dX, Z: a.Z + dZ };
        const dpm = cam.f / dogAt.Z, [dx, dy] = proj(cam, dogAt.X, 0, dogAt.Z), ddir = side ? a.dir : 1;
        const draw = () => { drawQuad(c, dx, dy, dpm, ddir, P.dog, { phase: a.phase * 1.7, moving: a.moving }); const hand = [x + (side ? a.dir : 1) * Hpx * .14, y - Hpx * .45]; const col = [dx + ddir * P.dog.L * .45 * dpm, dy - P.dog.Hs * .85 * dpm]; c.strokeStyle = '#1a1a1a'; c.lineWidth = Math.max(.6, .02 * pm); c.beginPath(); c.moveTo(hand[0], hand[1]); c.quadraticCurveTo((hand[0] + col[0]) / 2, Math.max(hand[1], col[1]) + .15 * pm, col[0], col[1]); c.stroke(); };
        if (dogAt.Z > a.Z) draw(); else a._dog = draw;
        bb[0] = Math.min(bb[0], dx - P.dog.L * .8 * dpm); bb[2] = Math.max(bb[2], dx + P.dog.L * .8 * dpm);
      }
      c.save(); c.translate(x, y); c.scale(u, u);
      if (a.mode === 'side') { if (a.dir < 0) c.scale(-1, 1); personSide(c, P, a); } else personFront(c, P, a, a.mode === 'back');
      c.restore();
      if (a._dog) { a._dog(); a._dog = null; }
      a.bb = bb;
    } else if (a.kind === 'animal') {
      const S = a.S;
      if (S.small === 'rabbit') { drawRabbit(c, x, y, pm, a.dir, a); a.bb = [x - .25 * pm, y - .35 * pm, x + .25 * pm, y + .05 * pm]; }
      else if (S.small === 'squirrel') { drawSquirrel(c, x, y, pm, a.dir, a); a.bb = [x - .3 * pm, y - .35 * pm, x + .2 * pm, y + .05 * pm]; }
      else if (S.small === 'snake') { drawSnake(c, x, y, pm, a.dir, a); a.bb = [x - .95 * pm, y - .3 * pm, x + .95 * pm, y + .15 * pm]; }
      else { drawQuad(c, x, y, pm, a.dir, S, a); const top = S.Hs * .74 + S.br + S.neck + S.hh; a.bb = [x - S.L * .85 * pm, y - top * pm, x + S.L * .85 * pm, y + .05 * pm]; }
    } else if (a.kind === 'vehicle') drawVehicle(c, cam, a);
    else if (a.kind === 'flock') drawFlock(c, cam, a);
    else if (a.kind === 'flybird') {
      const w = Math.sin(a.age * 14 + a.seed) * .5;
      c.strokeStyle = '#2a2d33'; c.lineWidth = Math.max(.8, .06 * pm); c.beginPath(); c.moveTo(x - .35 * pm, y - w * .2 * pm); c.quadraticCurveTo(x - .15 * pm, y - .15 * pm, x, y); c.quadraticCurveTo(x + .15 * pm, y - .15 * pm, x + .35 * pm, y - w * .2 * pm); c.stroke();
      a.bb = [x - .5 * pm, y - .4 * pm, x + .5 * pm, y + .3 * pm];
    }
    c.globalAlpha = 1;
  }

  // path points are [X, Z, waitSeconds]
  function mkActor(cam, o) {
    const a = Object.assign({ cam, alpha: o.fadeIn ? 0 : 1, i: 1, wait: 0, phase: Math.random() * 6, age: 0, dir: 1, mode: 'side', moving: true, speed: 1.3, stride: 3.1 }, o);
    a.X = a.path[0][0]; a.Z = a.path[0][1]; a.wait = a.path[0][2] || 0;
    const n = a.path[1]; if (n) { const dx = n[0] - a.X, dz = n[1] - a.Z; a.dir = dx >= 0 ? 1 : -1; if (a.kind === 'person' && Math.abs(dx) < Math.abs(dz) * .7) a.mode = dz < 0 ? 'front' : 'back'; }
    return a;
  }
  const people = (cam, type, path, o) => mkActor(cam, Object.assign({ kind: 'person', p: newPerson(type), speed: rnd(1.1, 1.45), stride: 3.2 }, o, { path }));
  function vehicle(cam, vt, path, o) { return mkActor(cam, Object.assign({ kind: 'vehicle', vt, color: pick(CAR_COLORS), speed: rnd(5, 8), accel: 3, v: 0, roll: 0, driverSkin: pick(SKIN) }, o, { path })); }
  function animal(cam, sp, path, o) { const S = Object.assign({}, SPECIES[sp] || { small: sp }); return mkActor(cam, Object.assign({ kind: 'animal', S, speed: 1.2, stride: S.stride || 4 }, o, { path })); }
  function dogSpec() { const d = Object.assign({}, SPECIES.dog); const cols = [['#c69a5a', '#e0c08a'], ['#1d1b1a', '#3a3530'], ['#6b4a2e', '#a07a50'], ['#e8e2d6', '#f2eee6']]; const k = pick(cols); d.c = k[0]; d.belly = k[1]; if (chance(.35)) { d.L = .55; d.Hs = .32; d.br = .1; d.legW = .05; d.hl = .17; d.hh = .14; d.sn = .07; } return d; }
  function catSpec() { const d = Object.assign({}, SPECIES.cat); const k = pick([['#6b6b6b', '#bdbdbd'], ['#c27a3a', '#e8b880'], ['#1a1a1a', '#2a2a2a'], ['#8a7058', '#d8c8b0']]); d.c = k[0]; d.belly = k[1]; return d; }
  const MEETING = ['brother', 'brother', 'sister', 'sister', 'sister', 'elder', 'boy', 'girl'];
  const fam = () => pick(MEETING);

  // a family or a few friends walking together
  function group(cam, path, n, o) {
    const out = [], types = n > 2 ? ['brother', 'sister', ...Array(n - 2).fill(0).map(() => pick(['boy', 'girl']))] : [fam(), fam()];
    const sp = rnd(1.0, 1.25);
    types.forEach((t, i) => { const off = (i - (n - 1) / 2) * .75, oz = (i % 2) * .45; out.push(people(cam, t, path.map(p => [p[0] + off, p[1] + oz, p[2]]), Object.assign({ speed: sp }, o))); });
    return out;
  }
  function flock(cam, X, Z, n, wait) {
    const birds = []; for (let i = 0; i < n; i++) birds.push([rnd(-1.4, 1.4), rnd(-1, 1), chance(.5) ? 1 : -1]);
    return mkActor(cam, { kind: 'flock', birds, path: [[X, Z, wait]], speed: 0, flies: true, label: 'some birds looking for food' });
  }

  // ---------- the four cameras ----------
  // Each camera: projection, a static background, depth-sorted scenery pieces, and what can happen there.
  const CAMS = [];

  // CAM 1: the front doors under the covered drop-off
  CAMS.push({
    name: 'FRONT ENTRANCE', f: 560, hc: 4.4, hz: 86, cx: 320, sun: [.55, -.3], light: { l: .78, r: .95, f: .92, t: 1.06 },
    bg(c) {
      const cam = this;
      let g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, '#87a7c4'); g.addColorStop(1, '#d3dde4'); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      for (let X = -36; X < 36; X += srn(2.5, 4.5)) tree3(c, cam, X, srn(42, 50), srn(10, 14), srn(3, 4.5), spick(['#4a6534', '#3f5a2e', '#56703a']));
      // roof, eave and brick wall
      c.fillStyle = c.createPattern(TEX.shingle, 'repeat'); path(c, [[-30, 4.25, 18.6], [30, 4.25, 18.6], [30, 7.4, 27], [-30, 7.4, 27]].map(p => proj(cam, ...p))); c.fill();
      g = c.createLinearGradient(0, 30, 0, 92); g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(255,255,255,.06)'); c.fillStyle = g; c.fill();
      q3(c, cam, [[-30, 4.0, 18.6], [30, 4.0, 18.6], [30, 4.28, 18.6], [-30, 4.28, 18.6]], '#e6e3dc');
      c.fillStyle = c.createPattern(TEX.brick, 'repeat'); path(c, [[-30, 0, 19.1], [30, 0, 19.1], [30, 4.0, 19.1], [-30, 4.0, 19.1]].map(p => proj(cam, ...p))); c.fill();
      const ey = proj(cam, 0, 4, 19.1)[1]; g = c.createLinearGradient(0, ey, 0, ey + 14); g.addColorStop(0, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, ey, VW, 14);
      // windows
      for (const X0 of [3.7, 7.7, 11.7, 15.7]) for (const sg of [-1, 1]) {
        const a = sg < 0 ? -X0 - 1.3 : X0, b = a + 1.3;
        q3(c, cam, [[a - .08, .82, 19.08], [b + .08, .82, 19.08], [b + .08, 2.78, 19.08], [a - .08, 2.78, 19.08]], '#e4e1da');
        const p0 = proj(cam, a, 2.7, 19.07), p1 = proj(cam, b, .9, 19.07); const wg = c.createLinearGradient(p0[0], p0[1], p1[0], p1[1]); wg.addColorStop(0, '#6f8193'); wg.addColorStop(.5, '#27313b'); wg.addColorStop(1, '#3d4a57');
        q3(c, cam, [[a, .9, 19.07], [b, .9, 19.07], [b, 2.7, 19.07], [a, 2.7, 19.07]], wg);
        seg3(c, cam, [(a + b) / 2, .9, 19.06], [(a + b) / 2, 2.7, 19.06], '#e4e1da', 1.2); seg3(c, cam, [a, 1.9, 19.06], [b, 1.9, 19.06], '#e4e1da', 1);
        q3(c, cam, [[a - .12, .78, 19.0], [b + .12, .78, 19.0], [b + .12, .84, 19.0], [a - .12, .84, 19.0]], '#cfcac0');
      }
      // glass entrance with warm lights inside
      q3(c, cam, [[-1.75, 0, 19.08], [1.75, 0, 19.08], [1.75, 2.95, 19.08], [-1.75, 2.95, 19.08]], '#3b352e');
      const ig = c.createLinearGradient(0, proj(cam, 0, 2.9, 19)[1], 0, proj(cam, 0, 0, 19)[1]); ig.addColorStop(0, '#8a7c66'); ig.addColorStop(.5, '#5a5044'); ig.addColorStop(1, '#2e2a26');
      for (const [a, b, y0, y1] of [[-1.62, -1.02, .06, 2.32], [-.95, -.04, .06, 2.32], [.04, .95, .06, 2.32], [1.02, 1.62, .06, 2.32], [-1.62, 1.62, 2.4, 2.86]]) q3(c, cam, [[a, y0, 19.07], [b, y0, 19.07], [b, y1, 19.07], [a, y1, 19.07]], ig);
      for (const X of [-.2, .2]) seg3(c, cam, [X, .9, 19.06], [X, 1.5, 19.06], '#c9ccd0', 1.6);
      // shadow cast by the canopy
      q3(c, cam, [[-5.4, 0, 19.06], [5.4, 0, 19.06], [5.4, 3.2, 19.06], [-5.4, 3.2, 19.06]], 'rgba(0,0,0,.28)');
      // ground
      const asphalt = c.createPattern(TEX.asphalt, 'repeat'), concrete = c.createPattern(TEX.concrete, 'repeat'), grass = c.createPattern(TEX.grass, 'repeat');
      q3(c, cam, [[-40, 0, 17.3], [40, 0, 17.3], [40, 0, 19.1], [-40, 0, 19.1]], concrete);
      q3(c, cam, [[-40, 0, 13.4], [40, 0, 13.4], [40, 0, 17.3], [-40, 0, 17.3]], asphalt);
      q3(c, cam, [[-40, 0, 10.4], [40, 0, 10.4], [40, 0, 13.4], [-40, 0, 13.4]], concrete);
      q3(c, cam, [[-40, 0, 6], [40, 0, 6], [40, 0, 10.4], [-40, 0, 10.4]], grass);
      for (let X = -30; X <= 30; X += 1.6) seg3(c, cam, [X, 0, 10.4], [X, 0, 13.4], 'rgba(60,55,50,.35)', .8);
      for (let X = -30; X <= 30; X += 1.6) seg3(c, cam, [X, 0, 17.3], [X, 0, 19.1], 'rgba(60,55,50,.3)', .7);
      for (const Z of [13.4, 17.3]) q3(c, cam, [[-40, 0, Z], [40, 0, Z], [40, .14, Z], [-40, .14, Z]], '#d4cfc5');
      for (let X = -1.3; X < 1.3; X += .65) q3(c, cam, [[X, 0, 13.45], [X + .38, 0, 13.45], [X + .38, 0, 17.25], [X, 0, 17.25]], 'rgba(235,235,228,.8)');
      // oil stains in the lane
      for (let i = 0; i < 6; i++) { const p = proj(cam, srn(-8, 8), 0, srn(14.5, 16.5)); ell(c, p[0], p[1], srn(6, 14), srn(2, 4), 'rgba(20,20,20,.18)'); }
      shadow3(c, cam, -5.3, 5.3, 12.5, 19.1, 3.6, .2);
      q3(c, cam, [[-5.3, 0, 12.8], [5.3, 0, 12.8], [5.3, 0, 19.1], [-5.3, 0, 19.1]], 'rgba(0,0,0,.16)');
      // shrubs along the wall
      for (const X of [-3.4, -2.6, 2.6, 3.4, -6.4, -5.6, 5.6, 6.4, -9.8, -9.0, 9.0, 9.8, -13.8, 13.8]) bush(c, cam, X, 18.85, .9, .8, spick(['#4a6a32', '#3f5e2c', '#557538']));
      // the canopy roof and its sign
      q3(c, cam, [[-5.3, 3.62, 12.5], [5.3, 3.62, 12.5], [5.3, 3.62, 19.1], [-5.3, 3.62, 19.1]], '#bdbab3');
      for (let Z = 13; Z < 19; Z += .9) seg3(c, cam, [-5.3, 3.62, Z], [5.3, 3.62, Z], 'rgba(0,0,0,.08)', .8);
      q3(c, cam, [[-5.35, 3.12, 12.5], [5.35, 3.12, 12.5], [5.35, 3.64, 12.5], [-5.35, 3.64, 12.5]], '#eceae4');
      q3(c, cam, [[-5.35, 3.06, 12.5], [5.35, 3.06, 12.5], [5.35, 3.12, 12.5], [-5.35, 3.12, 12.5]], '#8f8a80');
      const [sx, sy] = proj(cam, 0, 3.37, 12.49), spm = cam.f / 12.5;
      c.fillStyle = '#2d3f58'; c.font = `600 ${(.27 * spm).toFixed(1)}px Arial, Helvetica, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('KINGDOM HALL OF JEHOVAH’S WITNESSES', sx, sy);
    },
    pieces(add) {
      const cam = this;
      for (const [X, Z] of [[-4.75, 12.9], [4.75, 12.9], [-4.75, 18.55], [4.75, 18.55]]) add(Z + .2, c => { box(c, cam, X - .2, X + .2, 0, 3.08, Z, Z + .4, '#e6e3dc', { shadow: .25 }); box(c, cam, X - .26, X + .26, 0, .35, Z - .06, Z + .46, '#b7b1a6'); });
      for (const X of [-7.5, 7.5]) add(10.9, c => { box(c, cam, X - .12, X + .12, 0, 1.0, 10.8, 11.04, '#3a3d42', { shadow: .25 }); box(c, cam, X - .15, X + .15, .88, 1.0, 10.77, 11.07, '#d8d6c8'); });
      for (const X of [-12.5, -10.5, 10.5, 12.5]) add(9.6, c => bush(c, cam, X, 9.6, 1.3, .9, spick(['#4a6a32', '#557538'])));
    },
    safe: [
      [4, cam => { // a car drops people off at the door
        const vt = pick(['sedan', 'suv', 'minivan', 'sedan', 'suv']), from = chance(.6) ? -1 : 1, stop = rnd(-.6, .9);
        const v = vehicle(cam, vt, [[edgeX(cam, 15.3, from, 3), 15.3], [stop, 15.3, rnd(4, 6)], [edgeX(cam, 15.3, -from, 3), 15.3]], { label: 'a car dropping people off at the door' });
        v.on = { 1: () => { const n = pick([1, 2, 2, 3]); for (let k = 0; k < n; k++) { const X = stop + rnd(-1.3, 1.3); spawn(people(cam, k === 2 ? pick(['boy', 'girl']) : fam(), [[X, 16.5], [X * .5, 18.1], [rnd(-.5, .5), 19.0]], { fadeIn: true, end: 'fade', label: 'someone arriving for the meeting' })); } } };
        return v;
      }],
      [3, cam => { const from = chance(.5) ? -1 : 1, Z = rnd(11.2, 12.4); const p = people(cam, chance(.7) ? fam() : 'casual', [[edgeX(cam, Z, from, 1), Z], [edgeX(cam, Z, -from, 1), Z]], { label: 'someone walking by' }); if (p.p.tt !== 'suit' && chance(.4)) { p.p.dog = dogSpec(); p.label = 'a neighbor walking a dog'; } return p; }],
      [3, cam => { const from = chance(.5) ? -1 : 1; return group(cam, [[edgeX(cam, 18.2, from, 1), 18.2], [rnd(-.6, .6), 18.4], [0, 19.05]], pick([2, 3, 4]), { end: 'fade', label: 'a family going to the meeting' }); }],
      [2, cam => { const to = chance(.5) ? -1 : 1; return people(cam, fam(), [[rnd(-.5, .5), 19.05], [rnd(-.5, .5), 18.2], [edgeX(cam, 18.2, to, 1), 18.2]], { fadeIn: true, label: 'someone leaving the hall' }); }],
      [2, cam => { const from = chance(.5) ? -1 : 1; return people(cam, fam(), [[edgeX(cam, 11.9, from, 1), 11.9], [-.1, 11.9], [-.1, 17.6], [.2, 19.05]], { end: 'fade', label: 'someone walking up to the door' }); }],
      [1, cam => { const from = chance(.5) ? -1 : 1; return people(cam, 'mail', [[edgeX(cam, 11.6, from, 1), 11.6], [edgeX(cam, 11.6, -from, 1), 11.6]], { label: 'the mail carrier' }); }],
      [1.5, cam => flock(cam, rnd(-6, 6), rnd(10.8, 12.6), pick([3, 4, 5]), rnd(9, 15))],
      [1, cam => { const from = chance(.5) ? -1 : 1, Z = rnd(9.3, 10.1); return animal(cam, 'squirrel', [[edgeX(cam, Z, from, 1), Z], [rnd(-3, 3), Z, rnd(1, 3)], [edgeX(cam, Z, -from, 1), Z + .3]], { speed: 2.2, label: 'a squirrel' }); }]
    ],
    threats: [
      [3, cam => { const from = chance(.5) ? -1 : 1; const p = people(cam, 'thug', [[edgeX(cam, 18.25, from, 1), 18.25], [.5, 18.45, 5], [-.4, 18.3, 1.5], [edgeX(cam, 18.25, -from, 1), 18.25]], { speed: 1.0, label: 'a person in a ski mask trying the door' }); return p; }],
      [2, cam => { const from = chance(.5) ? -1 : 1; const p = people(cam, 'thug', [[edgeX(cam, 11.7, from, 1), 11.7], [rnd(-2, 2), 11.6, 4], [edgeX(cam, 11.7, -from, 1), 11.8]], { speed: .95, label: 'a masked person carrying a bat' }); p.p.item = 'bat'; return p; }],
      [2, cam => { const from = chance(.5) ? -1 : 1; return animal(cam, 'snake', [[edgeX(cam, 10.9, from, 1), 10.9], [rnd(-1.5, 1.5), 10.8, 5], [edgeX(cam, 10.9, -from, 1), 11.0]], { speed: .65, stride: 2, label: 'a rattlesnake on the sidewalk' }); }],
      [2, cam => { const from = chance(.6) ? -1 : 1; return vehicle(cam, 'van', [[edgeX(cam, 15.3, from, 3), 15.3], [rnd(-.5, .5), 15.3, 7], [edgeX(cam, 15.3, -from, 3), 15.3]], { color: '#18191b', driverMask: true, dents: [[-1.5, -1.3], [.2, -1.0], [-.6, -1.7]], plate: false, speed: 4, label: 'a dark van with a masked driver' }); }],
      [2, cam => { const from = chance(.5) ? -1 : 1; const p = people(cam, chance(.5) ? 'thug' : 'casual', [[edgeX(cam, 18.2, from, 1), 18.2], [rnd(-3, 3), 18.3, 4], [edgeX(cam, 18.2, -from, 1), 18.2]], { speed: 1.0, label: 'a person holding a knife' }); p.p.item = 'knife'; if (!p.p.mask) p.p.hs = 'short'; return p; }]
    ]
  });

  // CAM 2: the front parking lot, looking out toward the street
  CAMS.push({
    name: 'FRONT PARKING', f: 520, hc: 6.5, hz: 58, cx: 320, sun: [.5, -.35], light: { l: .8, r: .95, f: .9, t: 1.08 },
    layout() {
      // which stalls have cars: [X, Z, color, front]
      const cars = [], stalls = [];
      for (const [z0, z1, front] of [[14.2, 19.2, -1], [26.6, 31.6, 1], [31.6, 36.6, -1], [43.2, 48.2, 1]]) for (let X = -27; X <= 27; X += 2.7) stalls.push([X, (z0 + z1) / 2, front]);
      for (const s of stalls) if (sr() < .55) cars.push([s[0], s[1], spick(CAR_COLORS), s[2]]);
      return { cars, stalls };
    },
    bg(c) {
      const cam = this;
      let g = c.createLinearGradient(0, 0, 0, cam.hz + 4); g.addColorStop(0, '#8eabc5'); g.addColorStop(1, '#d7e0e6'); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      c.fillStyle = c.createPattern(TEX.grass, 'repeat'); c.fillRect(0, cam.hz, VW, VH);
      for (let X = -110; X < 110; X += srn(4, 8)) tree3(c, cam, X, srn(105, 125), srn(9, 15), srn(3, 5), spick(['#4b6536', '#40592f', '#5a7240', '#6a7a48']));
      for (let X = -70; X < 70; X += srn(13, 18)) house3(c, cam, X, srn(74, 80), srn(8, 11), 8, srn(3, 5.5), spick(['#cfc6b4', '#b7c0c7', '#d8d2c2', '#a89a86', '#c2b39a']), spick(['#4d4a48', '#5b4a40', '#3e4145']));
      for (let X = -90; X < 90; X += srn(9, 16)) tree3(c, cam, X, srn(68, 72), srn(7, 10), srn(2.2, 3.4), spick(['#4b6536', '#56703c']));
      const asphalt = c.createPattern(TEX.asphalt, 'repeat'), concrete = c.createPattern(TEX.concrete, 'repeat');
      q3(c, cam, [[-120, 0, 60], [120, 0, 60], [120, 0, 67], [-120, 0, 67]], asphalt);
      for (let X = -120; X < 120; X += 6) q3(c, cam, [[X, 0, 63.4], [X + 3, 0, 63.4], [X + 3, 0, 63.65], [X, 0, 63.4 + .25]], '#c9a227');
      q3(c, cam, [[-120, 0, 57.5], [120, 0, 57.5], [120, 0, 59.6], [-120, 0, 59.6]], concrete);
      q3(c, cam, [[-50, 0, 9], [50, 0, 9], [50, 0, 52], [-50, 0, 52]], asphalt);
      q3(c, cam, [[-50, 0, 52], [50, 0, 52], [50, .15, 52], [-50, .15, 52]], '#cfcac0');
      // worn patches and stains
      for (let i = 0; i < 40; i++) { const Z = srn(12, 50), p = proj(cam, srn(-28, 28), 0, Z), s = cam.f / Z; ell(c, p[0], p[1], srn(.4, 1.4) * s, srn(.1, .35) * s, `rgba(${sr() < .5 ? '20,20,20' : '120,120,118'},.12)`); }
      // stall lines
      const W = 'rgba(232,232,224,.85)';
      for (const [z0, z1] of [[14.2, 19.2], [26.6, 36.6], [43.2, 48.2]]) for (let X = -28.35; X <= 28.4; X += 2.7) seg3(c, cam, [X, 0, z0], [X, 0, z1], W, Math.max(.6, .1 * cam.f / ((z0 + z1) / 2)));
      seg3(c, cam, [-28.35, 0, 31.6], [28.35, 0, 31.6], W, 1);
      // landscaped island with the light poles
      q3(c, cam, [[-11.6, 0, 30.8], [-8.4, 0, 30.8], [-8.4, 0, 32.4], [-11.6, 0, 32.4]], c.createPattern(TEX.grass, 'repeat'));
      q3(c, cam, [[8.4, 0, 30.8], [11.6, 0, 30.8], [11.6, 0, 32.4], [8.4, 0, 32.4]], c.createPattern(TEX.grass, 'repeat'));
      // a painted arrow
      q3(c, cam, [[-1.2, 0, 22.7], [1, 0, 22.7], [1, 0, 23.3], [-1.2, 0, 23.3]], 'rgba(232,232,224,.7)'); q3(c, cam, [[1, 0, 22.3], [2, 0, 23], [1, 0, 23.7]], 'rgba(232,232,224,.7)');
    },
    pieces(add) {
      const cam = this, L = this.lay;
      for (const [X, Z, col, front] of L.cars) add(Z - 1.5, c => parkedCar(c, cam, X, Z, col, 'z', front));
      for (const X of [-10, 10]) add(31.6, c => { bush(c, cam, X - .8, 31.6, 1.2, .8); lightPole(c, cam, X + .6, 31.6, 8.5); });
      add(11, c => { for (const X of [-9, 9]) { box(c, cam, X - .5, X + .5, 0, .5, 10.4, 11, '#9a948a'); bush(c, cam, X, 10.7, 1.3, .9, '#4f6e34'); } });
    },
    safe: [
      [4, cam => { const Z = pick([23, 39.8]), from = chance(.5) ? -1 : 1; return vehicle(cam, pick(['sedan', 'suv', 'minivan', 'pickup', 'sedan']), [[edgeX(cam, Z, from, 3), Z], [edgeX(cam, Z, -from, 3), Z]], { speed: rnd(3.5, 5.5), label: 'a car looking for a parking spot' }); }],
      [3, cam => { const right = chance(.5), Z = right ? 61.8 : 65.2; return vehicle(cam, pick(['sedan', 'suv', 'pickup', 'minivan', 'sedan', 'mail']), [[edgeX(cam, Z, right ? -1 : 1, 3), Z], [edgeX(cam, Z, right ? 1 : -1, 3), Z]], { speed: rnd(10, 13), label: 'a car on the street' }); }],
      [2, cam => { const from = chance(.5) ? -1 : 1; const p = people(cam, pick(['casual', 'jogger', 'casual']), [[edgeX(cam, 58.5, from, 1), 58.5], [edgeX(cam, 58.5, -from, 1), 58.5]], { label: 'a neighbor on the sidewalk' }); if (p.p.gait === 'jog') { p.speed = 2.8; p.label = 'a jogger'; p.stride = 2.2; } else if (chance(.5)) { p.p.dog = dogSpec(); p.label = 'a neighbor walking a dog'; } return p; }],
      [4, cam => { const car = pick(cam.lay.cars.filter(k => k[1] < 32)); if (!car) return null; const X = car[0] + 1.35, Z = car[1]; const aisle = Z < 20 ? Z : 25.5; const n = chance(.5) ? pick([2, 3]) : 1; return n > 1 ? group(cam, [[X, Z], [X, aisle], [X + rnd(-2, 2), 9.5]], n, { fadeIn: true, end: 'fade', label: 'a family walking to the hall' }) : people(cam, fam(), [[X, Z], [X, aisle], [X + rnd(-3, 3), 9.5]], { fadeIn: true, end: 'fade', label: 'someone walking to the hall' }); }],
      [2, cam => { const car = pick(cam.lay.cars.filter(k => k[1] < 32)); if (!car) return null; const X = car[0] + 1.35, Z = car[1]; return people(cam, fam(), [[X + rnd(-2, 2), 9.5], [X, Z < 20 ? Z : 25.5], [X, Z]], { fadeIn: true, end: 'fade', label: 'someone walking back to their car' }); }],
      [1.5, cam => flock(cam, rnd(-5, 5), rnd(21, 25), pick([4, 5, 6]), rnd(10, 16))]
    ],
    threats: [
      [3, cam => { const from = chance(.5) ? -1 : 1, cars = cam.lay.cars.filter(k => k[1] > 26 && k[1] < 32).sort((a, b) => from * (a[0] - b[0])); const stops = cars.filter(k => Math.abs(k[0]) < 9).slice(0, 2); const pth = [[edgeX(cam, 24, from, 1), 24]]; stops.forEach(k => pth.push([k[0] + .9, 25.9, 3.5])); pth.push([edgeX(cam, 24.5, -from, 1), 24.5]); return people(cam, 'thug', pth, { speed: .95, label: 'a masked person looking into cars' }); }],
      [2, cam => { const car = pick(cam.lay.cars.filter(k => k[1] < 20 && Math.abs(k[0]) < 7)) || [2, 16.7]; const p = people(cam, chance(.6) ? 'thug' : 'casual', [[car[0] + 1.35 + rnd(-1, 1), 9.6], [car[0] + 1.35, car[1] - .5, 6], [car[0] + 1.35, 23], [edgeX(cam, 23, 1, 1), 23]], { speed: 1.05, label: 'a person with a crowbar breaking into a car' }); p.p.item = 'crowbar'; if (!p.p.mask) { p.p.hs = 'cap'; p.p.top = '#2b2b2e'; } return p; }],
      [2, cam => { const from = chance(.5) ? -1 : 1; return animal(cam, 'bear', [[edgeX(cam, 23.5, from, 2), 23.5], [rnd(-2, 2), 22.6, 4.5], [edgeX(cam, 21, -from, 2), 21]], { speed: 1.25, label: 'a bear in the parking lot' }); }],
      [2, cam => { const from = chance(.5) ? -1 : 1; return vehicle(cam, 'van', [[edgeX(cam, 23, from, 3), 23], [rnd(-2, 2), 23, 7], [edgeX(cam, 23, -from, 3), 23]], { color: '#18191b', driverMask: true, dents: [[-1.5, -1.3], [.2, -1.0], [-.6, -1.7]], plate: false, speed: 3, label: 'a dark van with a masked driver' }); }],
      [2, cam => { const from = chance(.5) ? -1 : 1; return vehicle(cam, 'sedan', [[edgeX(cam, 39.8, from, 3), 39.8], [rnd(-3, 3), 39.8, 6], [edgeX(cam, 39.8, -from, 3), 39.8]], { color: '#4a4b4d', fire: true, smoke: [], smashed: true, dents: [[-1.4, -.8], [.5, -.7]], driver: false, speed: 2.4, label: 'a car on fire' }); }]
    ]
  });

  // CAM 3: the side parking lot along the building, with the side door
  CAMS.push({
    name: 'SIDE PARKING', f: 480, hc: 5.0, hz: 150, cx: 320, sun: [.5, -.25], light: { l: .7, r: .95, f: .9, t: 1.08 },
    layout() { const cars = []; for (let Z = 14.35; Z < 41; Z += 2.7) if (sr() < .6) cars.push([12.3, Z, spick(CAR_COLORS)]); return { cars }; },
    bg(c) {
      const cam = this;
      let g = c.createLinearGradient(0, 0, 0, cam.hz + 4); g.addColorStop(0, '#89a8c4'); g.addColorStop(1, '#d6dfe5'); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      c.fillStyle = c.createPattern(TEX.grass, 'repeat'); c.fillRect(0, cam.hz, VW, VH);
      for (let X = -40; X < 90; X += srn(3.5, 6)) tree3(c, cam, X, srn(64, 72), srn(11, 15), srn(3.5, 5), spick(['#4a6534', '#3f5a2e', '#56703a', '#4f6a30']));
      // chain-link fence at the back
      for (let X = -4; X < 80; X += 3) seg3(c, cam, [X, 0, 58], [X, 1.8, 58], '#8d9196', 1);
      seg3(c, cam, [-4, 1.8, 58], [80, 1.8, 58], '#8d9196', 1); q3(c, cam, [[-4, 0, 58], [80, 0, 58], [80, 1.8, 58], [-4, 1.8, 58]], 'rgba(150,155,160,.18)');
      const asphalt = c.createPattern(TEX.asphalt, 'repeat'), concrete = c.createPattern(TEX.concrete, 'repeat');
      q3(c, cam, [[-2.4, 0, 2], [16, 0, 2], [16, 0, 50], [-2.4, 0, 50]], asphalt);
      q3(c, cam, [[-6, 0, 50], [90, 0, 50], [90, 0, 55.5], [-6, 0, 55.5]], asphalt);
      q3(c, cam, [[-4, 0, 2], [-2.4, 0, 2], [-2.4, 0, 44.5], [-4, 0, 44.5]], concrete);
      for (let Z = 4; Z < 44; Z += 1.5) seg3(c, cam, [-4, 0, Z], [-2.4, 0, Z], 'rgba(60,55,50,.35)', .8);
      q3(c, cam, [[-2.4, 0, 2], [-2.4, .14, 2], [-2.4, .14, 44.5], [-2.4, 0, 44.5]], '#d4cfc5');
      for (let i = 0; i < 30; i++) { const Z = srn(12, 48), p = proj(cam, srn(-1, 14), 0, Z), s = cam.f / Z; ell(c, p[0], p[1], srn(.4, 1.3) * s, srn(.1, .3) * s, `rgba(${sr() < .5 ? '20,20,20' : '120,120,118'},.12)`); }
      for (let Z = 13; Z < 42; Z += 2.7) seg3(c, cam, [9.6, 0, Z], [15, 0, Z], 'rgba(232,232,224,.85)', Math.max(.6, .1 * cam.f / Z));
      // tree row on the right
      for (let Z = 20; Z < 50; Z += 6.5) tree3(c, cam, 21 + srn(-1, 1), Z, srn(8, 11), srn(2.8, 3.6), spick(['#4a6534', '#56703a']));
    },
    pieces(add) {
      const cam = this, L = this.lay;
      for (const [X, Z, col] of L.cars) add(Z - .9, c => parkedCar(c, cam, X, Z, col, 'x', -1));
      add(44.6, c => { box(c, cam, 10, 13.6, 0, 1.9, 44.6, 47.4, '#8a7258', { shadow: .3 }); for (let X = 10.3; X < 13.6; X += .3) seg3(c, cam, [X, 0, 44.59], [X, 1.9, 44.59], 'rgba(0,0,0,.2)', .7); box(c, cam, 10.4, 13.2, 1.5, 1.95, 45, 47, '#2e5a3a'); });
      // the building is one piece sorted just past its far end, so cars on the back driveway pass behind it
      add(46, c => {
        let g;
      // the building: roof, fascia, siding wall with brick base
      c.fillStyle = c.createPattern(TEX.shingle, 'repeat'); path(c, [[-3.55, 4.3, 1.5], [-3.55, 4.3, 45], [-13, 7.2, 45], [-13, 7.2, 1.5]].map(p => proj(cam, ...p))); c.fill();
      g = c.createLinearGradient(0, 0, 220, 0); g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(255,255,255,.05)'); c.fillStyle = g; c.fill();
      q3(c, cam, [[-3.55, 4.0, 1.5], [-3.55, 4.32, 1.5], [-3.55, 4.32, 45], [-3.55, 4.0, 45]], '#e6e3dc');
      q3(c, cam, [[-4, 0, 1.5], [-4, 4.0, 1.5], [-4, 4.0, 44.5], [-4, 0, 44.5]], '#c9bc9e');
      for (let Y = .75; Y < 4; Y += .2) seg3(c, cam, [-4, Y, 1.5], [-4, Y, 44.5], 'rgba(90,80,60,.35)', .7);
      q3(c, cam, [[-4, 0, 1.5], [-4, .7, 1.5], [-4, .7, 44.5], [-4, 0, 44.5]], '#8a4e3c');
      for (let Y = .12; Y < .7; Y += .2) seg3(c, cam, [-4, Y, 1.5], [-4, Y, 44.5], 'rgba(200,190,170,.35)', .6);
      q3(c, cam, [[-4, 3.6, 1.5], [-4, 4.0, 1.5], [-4, 4.0, 44.5], [-4, 3.6, 44.5]], 'rgba(0,0,0,.18)');
      for (const [z0, z1] of [[12.5, 14], [25, 26.5], [33.5, 35]]) { q3(c, cam, [[-4, 1.52, z0 - .08], [-4, 2.68, z0 - .08], [-4, 2.68, z1 + .08], [-4, 1.52, z1 + .08]], '#e8e5de'); q3(c, cam, [[-4, 1.6, z0], [-4, 2.6, z0], [-4, 2.6, z1], [-4, 1.6, z1]], '#33404c'); }
      q3(c, cam, [[-4, 0, 18.9], [-4, 2.3, 18.9], [-4, 2.3, 20.2], [-4, 0, 20.2]], '#4d5054');
      q3(c, cam, [[-4, 0, 19.0], [-4, 2.22, 19.0], [-4, 2.22, 20.1], [-4, 0, 20.1]], '#767a80');
      seg3(c, cam, [-4, 1.0, 19.85], [-4, 1.0, 20.0], '#cfd2d6', 1.5);
      box(c, cam, -4, -3.3, 2.38, 2.52, 18.7, 20.4, '#3a3d42');
      box(c, cam, -4, -3.85, 2.8, 3.05, 19.4, 19.7, '#2d2f33');
      for (const Z of [11.8, 30.4]) box(c, cam, -4, -3.88, 0, 4.0, Z, Z + .12, '#e1ddd5');
      });
      add(28, c => lightPole(c, cam, 7.6, 28, 8));
      add(12.4, c => bush(c, cam, -2.0, 12.4, 1.0, .8));
    },
    safe: [
      [3, cam => people(cam, fam(), [[-3.2, 46], [-3.2, 30], [-3.1, 10]], { label: 'someone walking along the side of the hall' })],
      [2, cam => people(cam, fam(), [[-3.0, 10.2], [-3.2, 19.5, .4], [-3.95, 19.5]], { end: 'fade', label: 'someone using the side door' })],
      [2, cam => { const car = pick(cam.lay.cars) || [12.3, 25]; return people(cam, fam(), [[-3.95, 19.5], [-3.0, 19.6], [9.0, car[1] + 1.1], [10.5, car[1] + 1.1]], { fadeIn: true, end: 'fade', label: 'someone walking to their car' }); }],
      [3, cam => { const from = chance(.5) ? -1 : 1, Z = rnd(51.5, 54); return vehicle(cam, pick(['sedan', 'suv', 'minivan', 'pickup']), [[edgeX(cam, Z, from, 3), Z], [edgeX(cam, Z, -from, 3), Z]], { speed: rnd(4, 6), label: 'a car on the driveway' }); }],
      [1.5, cam => people(cam, 'trash', [[-3.95, 19.5], [-2.8, 20], [9.5, 44.2, 2], [-2.8, 20.2], [-3.95, 19.5]], { fadeIn: true, end: 'fade', label: 'a brother taking out the trash' })],
      [1, cam => people(cam, 'delivery', [[edgeX(cam, 52, 1, 1), 52.5], [-3, 47], [-3.2, 19.5, 2], [-3.2, 30], [-3.2, 46], [edgeX(cam, 52, 1, 1), 52.5]], { label: 'a delivery driver with a package' })],
      [1.5, cam => { const c2 = catSpec(); const from = chance(.5) ? -1 : 1; return mkActor(cam, { kind: 'animal', S: c2, speed: .9, stride: 5, path: from < 0 ? [[-3.3, 45], [-3.3, rnd(25, 35), 3], [5, 20], [edgeX(cam, 18, 1, 1), 18]] : [[edgeX(cam, 30, 1, 1), 30], [4, 26, 2], [-3, 40], [-3.3, 46]], label: 'a cat' }); }],
      [1, cam => { const Z = rnd(30, 44); return animal(cam, 'squirrel', [[edgeX(cam, Z, 1, 1), Z], [rnd(4, 9), Z - 2, 2], [edgeX(cam, Z, 1, 1), Z - 4]], { speed: 2.2, label: 'a squirrel' }); }]
    ],
    threats: [
      [3, cam => people(cam, 'thug', [[edgeX(cam, 52.5, 1, 1), 52.5], [-2.8, 46], [-3.1, 20.4, 5.5], [-3.0, 10]], { speed: 1.05, label: 'a person in a ski mask trying the side door' })],
      [2, cam => { const p = people(cam, chance(.5) ? 'thug' : 'casual', [[-3.2, 47], [-3.2, 26, 3.5], [5, 18], [edgeX(cam, 17, 1, 1), 17]], { speed: 1.0, label: 'a person carrying a gun' }); p.p.item = 'gun'; if (!p.p.mask) { p.p.top = '#2a2b2f'; p.p.tt = 'jacket'; } return p; }],
      [2, cam => animal(cam, 'wolf', [[edgeX(cam, 34, 1, 2), 34], [rnd(1, 4), 29, 3], [edgeX(cam, 22, 1, 2), 22]], { speed: 1.6, label: 'a wolf in the parking lot' })],
      [2, cam => { const p = people(cam, 'thug', [[11.8, 48.5], [9.3, 46, 5], [5, 36], [6, 50.5], [edgeX(cam, 53, 1, 1), 53]], { fadeIn: true, speed: 1.0, label: 'a masked person with a knife hiding by the dumpster' }); p.p.item = 'knife'; return p; }],
      [2, cam => { const from = chance(.5) ? -1 : 1, Z = 52.5; return vehicle(cam, 'pickup', [[edgeX(cam, Z, from, 3), Z], [rnd(2, 6), Z, 6], [edgeX(cam, Z, -from, 3), Z]], { color: '#202124', crew: true, driverMask: true, plate: false, dents: [[-2.2, -.8], [.9, -.75]], speed: 3, label: 'a truck full of masked people with bats' }); }]
    ]
  });

  // CAM 4: behind the hall, the back yard with a road in the distance
  CAMS.push({
    name: 'REAR YARD', f: 540, hc: 4.5, hz: 100, cx: 320, sun: [.5, -.3], light: { l: .8, r: .95, f: .9, t: 1.08 },
    bg(c) {
      const cam = this;
      let g = c.createLinearGradient(0, 0, 0, cam.hz + 6); g.addColorStop(0, '#86a6c3'); g.addColorStop(1, '#d9e1e6'); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      c.fillStyle = '#9fb0a8'; c.beginPath(); c.moveTo(0, cam.hz); for (let x = 0; x <= VW; x += 20) c.lineTo(x, cam.hz - 10 - Math.sin(x / 90 + 1) * 6 - Math.sin(x / 37) * 3); c.lineTo(VW, cam.hz); c.fill();
      c.fillStyle = c.createPattern(TEX.field, 'repeat'); c.fillRect(0, cam.hz - 1, VW, VH);
      for (let X = -160; X < 160; X += srn(4, 8)) tree3(c, cam, X, srn(150, 175), srn(10, 15), srn(3.5, 5.5), spick(['#5d7350', '#667a56', '#56704a']));
      for (let X = -110; X < 110; X += srn(16, 26)) house3(c, cam, X, srn(112, 120), srn(8, 11), 8, srn(3, 5), spick(['#cfc6b4', '#b7c0c7', '#d8d2c2', '#a89a86']), spick(['#4d4a48', '#5b4a40']));
      const asphalt = c.createPattern(TEX.asphalt, 'repeat');
      q3(c, cam, [[-200, 0, 82], [200, 0, 82], [200, 0, 89.5], [-200, 0, 89.5]], asphalt);
      seg3(c, cam, [-200, 0, 82.3], [200, 0, 82.3], 'rgba(230,230,222,.8)', .8); seg3(c, cam, [-200, 0, 89.2], [200, 0, 89.2], 'rgba(230,230,222,.8)', .8);
      for (let X = -200; X < 200; X += 7) seg3(c, cam, [X, 0, 85.75], [X + 3, 0, 85.75], '#c9a227', .9);
      // utility poles and wires
      const tops = []; for (let X = -140; X <= 140; X += 35) { const b = proj(cam, X, 0, 91.5), t = proj(cam, X, 10, 91.5); c.fillStyle = '#5a4a3a'; c.fillRect(b[0] - 1, t[1], 2, b[1] - t[1]); c.fillRect(t[0] - 6, t[1] + 1, 12, 1.4); tops.push(t); }
      c.strokeStyle = 'rgba(40,40,40,.55)'; c.lineWidth = .7; for (let k = 0; k < tops.length - 1; k++) for (const dx of [-5, 5]) { const a = tops[k], b = tops[k + 1]; c.beginPath(); c.moveTo(a[0] + dx, a[1] + 1); c.quadraticCurveTo((a[0] + b[0]) / 2 + dx, a[1] + 6, b[0] + dx, b[1] + 1); c.stroke(); }
      const grass = c.createPattern(TEX.grass, 'repeat');
      q3(c, cam, [[-60, 0, 6], [60, 0, 6], [60, 0, 40], [-60, 0, 40]], grass);
      for (let X = -60, k = 0; X < 60; X += 2.4, k++) q3(c, cam, [[X, 0, 6], [X + 2.4, 0, 6], [X + 2.4, 0, 40], [X, 0, 40]], k % 2 ? 'rgba(255,255,230,.06)' : 'rgba(0,20,0,.06)');
      q3(c, cam, [[-6, 0, 6], [6, 0, 6], [6, 0, 11.5], [-6, 0, 11.5]], c.createPattern(TEX.concrete, 'repeat'));
      for (const X of [-3, 0, 3]) seg3(c, cam, [X, 0, 6], [X, 0, 11.5], 'rgba(60,55,50,.35)', .8);
      q3(c, cam, [[-6, 0, 11.5], [6, 0, 11.5], [6, .08, 11.5], [-6, .08, 11.5]], '#d4cfc5');
    },
    pieces(add) {
      const cam = this;
      add(40, c => {
        for (let X = -34; X <= 34; X += 2.4) box(c, cam, X - .07, X + .07, 0, 1.25, 40, 40.14, '#7d6650', { shadow: .2 });
        for (const Y of [.55, 1.1]) q3(c, cam, [[-34, Y, 40.05], [34, Y, 40.05], [34, Y + .1, 40.05], [-34, Y + .1, 40.05]], '#8c745c');
      });
      add(24, c => {
        box(c, cam, 8, 11.5, 0, 2.3, 24, 27.5, '#a89a80', { shadow: .3 });
        q3(c, cam, [[7.8, 2.3, 23.8], [9.75, 3.2, 23.8], [9.75, 3.2, 27.7], [7.8, 2.3, 27.7]], '#5a4f48');
        q3(c, cam, [[11.7, 2.3, 23.8], [9.75, 3.2, 23.8], [9.75, 3.2, 27.7], [11.7, 2.3, 27.7]], '#4a413b');
        q3(c, cam, [[8, 2.3, 24], [11.5, 2.3, 24], [9.75, 3.2, 24]], '#b5a78c');
        q3(c, cam, [[8.9, 0, 23.98], [10.6, 0, 23.98], [10.6, 1.9, 23.98], [8.9, 1.9, 23.98]], '#8f826b'); seg3(c, cam, [9.75, 0, 23.97], [9.75, 1.9, 23.97], 'rgba(0,0,0,.35)', 1);
      });
      add(22, c => tree3(c, cam, -7, 22, 10, 3.8, '#4b6a33'));
      add(34, c => tree3(c, cam, 13, 34, 6.5, 2.4, '#557538'));
      add(15, c => { box(c, cam, 1.5, 3.6, .7, .78, 15, 16.8, '#8a6a4a', { shadow: .25 }); for (const Z of [14.6, 17.0]) box(c, cam, 1.5, 3.6, .42, .47, Z, Z + .3, '#7a5a3e'); for (const X of [1.7, 3.3]) box(c, cam, X, X + .1, 0, .7, 15.7, 15.8, '#5a4430'); });
      add(10, c => { box(c, cam, -4.1, -2.9, 0, 1.0, 10, 11, '#a3a7ab', { shadow: .3 }); const p = proj(cam, -3.5, 1.0, 10.5); ell(c, p[0], p[1], 12, 4, '#3a3c40'); });
    },
    safe: [
      [3, cam => { const right = chance(.5), Z = right ? 84 : 87.5; return vehicle(cam, pick(['sedan', 'suv', 'pickup', 'minivan', 'sedan']), [[edgeX(cam, Z, right ? -1 : 1, 3), Z], [edgeX(cam, Z, right ? 1 : -1, 3), Z]], { speed: rnd(14, 18), label: 'a car on the road' }); }],
      [2, cam => { const from = chance(.5) ? -1 : 1, Z = rnd(55, 70), n = pick([1, 2, 3]); const out = []; for (let k = 0; k < n; k++) { const a = animal(cam, 'deer', [[edgeX(cam, Z, from, 2 + k * 1.5), Z + k * .8], [rnd(-8, 8), Z + k * .8 + rnd(-2, 2), rnd(3, 7)], [edgeX(cam, Z, -from, 2), Z + k]], { speed: 1.1, label: 'a deer' }); if (k === 0 && chance(.5)) a.S.antlers = true; out.push(a); } return out; }],
      [2, cam => { const X = rnd(-8, 8); return animal(cam, 'rabbit', [[X, 39.5], [X + rnd(-3, 3), rnd(24, 30), rnd(2, 5)], [X + rnd(-4, 4), rnd(16, 22), rnd(2, 4)], [X + rnd(-4, 4), 39.5]], { fadeIn: true, end: 'fade', speed: 1.4, stride: 3, label: 'a rabbit' }); }],
      [1.5, cam => flock(cam, rnd(-4, 6), rnd(14, 28), pick([3, 4, 5]), rnd(10, 15))],
      [1.5, cam => { const from = chance(.5) ? -1 : 1; const p = people(cam, pick(['jogger', 'casual']), [[edgeX(cam, 81.2, from, 1), 81.2], [edgeX(cam, 81.2, -from, 1), 81.2]], { label: 'someone on the side of the road' }); if (p.p.gait === 'jog') { p.speed = 2.8; p.stride = 2.2; p.label = 'a jogger'; } else { p.p.dog = dogSpec(); p.label = 'a neighbor walking a dog'; } return p; }],
      [1, cam => { const from = chance(.5) ? -1 : 1, Z = rnd(17, 30); return people(cam, 'worker', [[edgeX(cam, Z, from, 1.5), Z], [edgeX(cam, Z, -from, 1.5), Z]], { speed: .95, label: 'a brother mowing the lawn' }); }],
      [1.2, cam => { const from = chance(.5) ? -1 : 1, Z = rnd(20, 40), Y = rnd(5, 9); return mkActor(cam, { kind: 'flybird', seed: Math.random() * 9, Y, path: [[edgeX(cam, Z, from, 1), Z], [edgeX(cam, Z, -from, 1), Z]], speed: 7, label: 'a bird flying by' }); }]
    ],
    threats: [
      [3, cam => { const from = chance(.5) ? -1 : 1; return animal(cam, 'bear', [[edgeX(cam, 30, from, 2), 30], [2.5 - from * .5, 18.3, 5], [edgeX(cam, 26, -from, 2), 26]], { speed: 1.2, label: 'a bear in the yard' }); }],
      [2, cam => { const from = chance(.5) ? -1 : 1; return animal(cam, 'cougar', [[edgeX(cam, 30, from, 2), 30], [rnd(-2, 4), 26, 4.5], [edgeX(cam, 22, -from, 2), 22]], { speed: 1.0, label: 'a mountain lion in the yard' }); }],
      [2, cam => { const to = chance(.5) ? -1 : 1, X0 = rnd(-6, 2); return [0, 1].map(k => animal(cam, 'wolf', [[X0 + k * 1.2, 40.6 + k], [X0 + 3 + k * 1.3, 27 + k * 1.2, 2.5], [edgeX(cam, 22, to, 2 + k * 1.5), 22 + k]], { fadeIn: true, speed: 1.5, label: 'wolves in the yard' })); }],
      [2, cam => people(cam, 'thug', [[3.5, 40.3], [2, 25, 3], [-.5, 13, 3.5], [edgeX(cam, 16, -1, 1), 16]], { fadeIn: true, speed: 1.0, label: 'a masked person climbing over the fence' })],
      [1.5, cam => { const from = chance(.5) ? -1 : 1; return animal(cam, 'snake', [[edgeX(cam, 11, from, 1), 11], [rnd(-1, 1), 10.9, 5], [edgeX(cam, 11, -from, 1), 11]], { speed: .7, stride: 2, label: 'a rattlesnake on the patio' }); }]
    ]
  });

  // ---------- styles ----------
  const css = `
#game-security { background: var(--bg); color: var(--ink); font-family: var(--display); display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box;
  padding-left: max(12px, env(safe-area-inset-left, 0px)); padding-right: max(12px, env(safe-area-inset-right, 0px)); padding-block: 8px; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; position: relative; }
#game-security .wrap { width: 100%; max-width: 1400px; margin-inline: auto; display: flex; flex-direction: column; gap: 8px; flex: 1; min-height: 0; }
#game-security header { display: flex; align-items: center; gap: 10px 14px; flex-wrap: wrap; }
#game-security h1 { margin: 0; font-weight: 700; font-size: clamp(20px, 4.6vw, 28px); margin-right: auto; }
#game-security .score { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--muted); font-size: 16px; }
#game-security .pips { display: flex; gap: 2px; }
#game-security .pips svg { width: 20px; height: 20px; color: var(--edge); }
#game-security .pips svg.on { color: var(--win); animation: st-pop .4s cubic-bezier(.3,1.6,.5,1); }
#game-security .clock { font-family: ui-monospace, Menlo, Consolas, monospace; font-weight: 700; font-size: 16px; color: var(--muted); min-width: 4ch; text-align: right; }
#game-security .btn2 { border: 0; border-radius: 999px; background: var(--bar); color: var(--ink); font-family: var(--display); font-weight: 600; font-size: 15px; min-height: 40px; padding: 0 16px; cursor: pointer; }
#game-security main { flex: 1; min-height: 0; display: grid; place-items: center; background: #0a0d11; border-radius: 18px; padding: 8px; position: relative; box-shadow: inset 0 0 0 2px #1d232c; }
#game-security .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
#game-security .grid.focus { grid-template-columns: repeat(3, 1fr) !important; }
#game-security .grid.focus .cam.big { grid-column: 1 / -1; order: -1; }
#game-security .cam { position: relative; aspect-ratio: 16 / 9; background: #000; border-radius: 6px; overflow: hidden; box-shadow: 0 0 0 1px #262d38; }
#game-security .cam canvas { display: block; width: 100%; height: 100%; cursor: crosshair; touch-action: manipulation; }
#game-security .zoom { position: absolute; right: 6px; bottom: 6px; width: 34px; height: 34px; border-radius: 8px; border: 1px solid rgba(255,255,255,.35); background: rgba(0,0,0,.45); color: #fff; display: grid; place-items: center; cursor: pointer; padding: 0; }
#game-security .zoom svg { width: 20px; height: 20px; }
#game-security .grid.focus .cam:not(.big) .zoom { width: 26px; height: 26px; right: 3px; bottom: 3px; }
#game-security .log { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 14px; line-height: 1.35; background: var(--panel); border: 2px solid var(--edge); border-radius: 12px; padding: 6px 10px; min-height: 2.7em; display: flex; flex-direction: column; gap: 1px; }
#game-security .log div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--muted); }
#game-security .log div:first-child { color: var(--ink); }
#game-security .log .threat { color: var(--win); font-weight: 700; }
#game-security .log .miss { color: var(--next); }
#game-security .log .alert { color: #b7770e; font-weight: 700; }
#game-security .btn2[aria-pressed="true"] { background: #ffd27a; color: #3a2a00; }
#game-security footer { display: flex; justify-content: center; }
#game-security .hold { position: relative; overflow: hidden; border: 0; border-radius: 999px; background: var(--bar); color: var(--muted); font-family: var(--display); font-weight: 600; font-size: 16px; padding: 0 18px; min-height: 44px; cursor: pointer; touch-action: none; }
#game-security .hold .fill { position: absolute; inset: 0; background: var(--sel); transform-origin: left; transform: scaleX(0); opacity: .55; }
#game-security .hold .lbl { position: relative; }
#game-security .paused { position: absolute; inset: 0; z-index: 4; display: grid; place-items: center; background: rgba(5,8,12,.6); border-radius: 18px; }
#game-security .paused[hidden], #game-security .over[hidden] { display: none; }
#game-security .over { position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; background: color-mix(in srgb, var(--bg) 88%, transparent);
  padding: 16px max(16px, env(safe-area-inset-right, 0px)) max(16px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px)); overflow-y: auto; box-sizing: border-box; }
#game-security .over > div { margin: auto; }
#game-security .over > div { width: min(100%, 560px); background: var(--panel); border: 2px solid var(--edge); border-radius: 22px; padding: 22px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; box-sizing: border-box; }
#game-security .over svg.badge { width: 84px; height: 84px; color: var(--accent); }
#game-security .over h2 { margin: 0; font-size: clamp(28px, 7vw, 40px); font-weight: 700; }
#game-security .over p { margin: 0; font-family: var(--body); font-size: 17px; line-height: 1.45; color: var(--ink); }
#game-security .over ul { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px 14px; width: 100%; text-align: left; font-family: var(--body); font-size: 15px; color: var(--muted); }
#game-security .over li::before { content: ''; display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--next); margin-right: 8px; vertical-align: middle; }
#game-security .over .ok li::before { background: var(--win); }
#game-security .over small { color: var(--muted); font-family: var(--body); font-size: 15px; }
#game-security .go { border: 0; border-radius: 999px; background: var(--accent); color: #ffffff; font-family: var(--display); font-weight: 600; font-size: 20px; padding: 14px 30px; min-height: 52px; cursor: pointer; }
#game-security .btn2:focus-visible, #game-security .go:focus-visible, #game-security .hold:focus-visible, #game-security .zoom:focus-visible { outline: 3px solid var(--sel); outline-offset: 2px; }
#game-security .stars { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 21; }
#game-security .stars i { position: absolute; top: -40px; width: 26px; height: 26px; background: var(--sel); clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); animation: st-fall linear forwards; }
@keyframes st-fall { to { transform: translateY(110vh) rotate(360deg); } }
@keyframes st-pop { from { transform: scale(.3); } to { transform: scale(1); } }
@media (max-height: 560px) { #game-security .over svg.badge { display: none; } #game-security .over > div { padding: 12px 16px; gap: 6px; } #game-security .over h2 { font-size: 24px; } #game-security .over p { font-size: 14.5px; line-height: 1.35; } #game-security .over ul { font-size: 14px; grid-template-columns: repeat(2, 1fr); } #game-security .go { min-height: 44px; padding: 10px 24px; font-size: 18px; } #game-security footer { display: none; } #game-security .log { min-height: 0; padding: 3px 10px; } #game-security .log div + div { display: none; } #game-security h1 { font-size: 20px; } #game-security .btn2 { min-height: 34px; } #game-security main { padding: 5px; } }
@media (max-width: 560px) { #game-security .log { font-size: 12.5px; } #game-security .pips svg { width: 15px; height: 15px; } #game-security .score span#st-count { display: none; } }
@media (prefers-reduced-motion: reduce) { #game-security .stars { display: none; } #game-security .pips svg.on { animation: none; } }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const SHIELD = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l22 8v18c0 14-10 24-22 30C20 54 10 44 10 30V12z" fill="currentColor"/><path d="M22 32l7 7 13-14" fill="none" stroke="var(--panel)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ZOOM_IN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
  const ZOOM_OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7"/></svg>';

  // ---------- game state ----------
  const GOAL = 10, KEY = 'security-training-v1';
  let saved = { bestTen: 0, shiftsTen: 0, hints: true };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') saved = Object.assign(saved, s); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} }
  const G = { running: false, paused: false, T: 0, score: 0, caught: [], missed: 0, wrong: 0, threat: null, threatNext: 0, lastCam: -1, lastFn: null, focus: -1, done: false };
  let RS = 1, NOISE = [], VIG = null, SCAN = null, scratch = null;

  function wpick(list) { let tot = 0; for (const [w] of list) tot += w; let r = Math.random() * tot; for (const it of list) { r -= it[0]; if (r <= 0) return it[1]; } return list[list.length - 1][1]; }
  function spawn(a) { if (!a) return; (Array.isArray(a) ? a : [a]).forEach(x => { if (x) x.cam.actors.push(x); }); }
  CAMS.forEach((cam, k) => { cam.k = k; cam.seed = 1000 + k * 77; cam.actors = []; cam.marks = []; cam.next = 0; cam.pieceList = []; });

  // ---------- building the scenery ----------
  function makeEffects() {
    NOISE = [0, 1, 2].map(() => { const w = 320, h = 180, c = mk(w, h), x = c.getContext('2d'), im = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 128 + (Math.random() - .5) * 120; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c; });
    VIG = mk(VW, VH); const v = VIG.getContext('2d'), g = v.createRadialGradient(VW / 2, VH / 2, VH * .35, VW / 2, VH / 2, VW * .62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); v.fillStyle = g; v.fillRect(0, 0, VW, VH);
    SCAN = mk(VW, VH); const s = SCAN.getContext('2d'); s.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < VH; y += 2) s.fillRect(0, y, VW, 1);
  }
  function buildBg(cam) {
    cam.bgc = mk(VW * RS, VH * RS); const c = cam.bgc.getContext('2d'); c.scale(RS, RS);
    sr = seeded(cam.seed); cam.bg(c); sr = Math.random;
    cam.frame = mk(VW * RS, VH * RS); cam.fx = cam.frame.getContext('2d');
  }
  function buildPieces(cam) {
    if (cam.layout) { sr = seeded(cam.laySeed || 7); cam.lay = cam.layout(); }
    const W = VW * RS, H = VH * RS;
    if (!scratch || scratch.width !== W) scratch = mk(W, H);
    const sx = scratch.getContext('2d', { willReadFrequently: true });
    const list = [];
    sr = seeded(cam.seed + 5);
    cam.pieces(function (z, fn) {
      sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, W, H); sx.setTransform(RS, 0, 0, RS, 0, 0); fn(sx);
      const d = sx.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y += 2) { const row = y * W * 4; for (let x = 0; x < W; x += 2) if (d[row + x * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (x1 < 0) return;
      x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W, x1 + 3); y1 = Math.min(H, y1 + 3);
      const img = mk(x1 - x0, y1 - y0); img.getContext('2d').drawImage(scratch, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
      list.push({ piece: true, Z: z, img, x: x0, y: y0 });
    });
    sr = Math.random;
    cam.pieceList = list;
  }

  // ---------- moving things ----------
  function step(a, dt) {
    a.age += dt;
    if (a.alpha < 1 && !a.fading && !a.caught) a.alpha = Math.min(1, a.alpha + dt * 1.6);
    if (a.fire) {
      a.puff = (a.puff || 0) - dt;
      if (a.puff <= 0) { a.puff = .07; a.smoke.push({ x: a.X + (a.dir || 1) * rnd(1.2, 2.2), y: 1.2, r: rnd(.3, .5), age: 0, dx: rnd(-.3, .3) }); }
      for (const p of a.smoke) { p.age += dt; p.y += dt * 1.3; p.r += dt * .55; p.x += p.dx * dt; }
      a.smoke = a.smoke.filter(p => p.age < 4);
    }
    if (a.caught) { a.moving = false; a.ct = (a.ct || 0) + dt; if (a.ct > 1.8) { a.alpha -= dt * 1.5; if (a.alpha <= 0) a.dead = true; } return; }
    if (a.fading) { a.alpha -= dt * 1.6; if (a.alpha <= 0) a.dead = true; }
    if (a.kind === 'flock') { if (!a.flyT) { a.wait -= dt; if (a.wait <= 0) a.flyT = .001; } else { a.flyT += dt; if (a.flyT > 2.4) a.dead = true; } return; }
    if (a.wait > 0) { a.wait -= dt; a.moving = false; if (a.kind === 'vehicle') a.v = 0; return; }
    const t = a.path[a.i];
    if (!t) { if (a.end === 'fade') a.fading = true; else a.dead = true; a.moving = false; return; }
    const dx = t[0] - a.X, dz = t[1] - a.Z, d = Math.hypot(dx, dz);
    let sp = a.speed;
    if (a.kind === 'vehicle') { const target = (t[2] || 0) > 0 ? Math.min(a.speed, Math.sqrt(2 * 2.2 * d) + .15) : a.speed; a.v += clamp(target - a.v, -6 * dt, a.accel * dt); sp = Math.max(0, a.v); }
    const sd = sp * dt;
    if (d > .02) {
      if (a.kind === 'person') { if (Math.abs(dx) >= Math.abs(dz) * .7) { a.mode = 'side'; a.dir = dx > 0 ? 1 : -1; } else a.mode = dz < 0 ? 'front' : 'back'; }
      else if (Math.abs(dx) > Math.abs(dz) * .25) a.dir = dx > 0 ? 1 : -1;
    }
    if (sd >= d) {
      a.X = t[0]; a.Z = t[1];
      if (a.on && a.on[a.i]) a.on[a.i](a);
      a.wait = t[2] || 0; a.i++;
      if (a.i >= a.path.length) { if (a.end === 'fade') a.fading = true; else a.dead = true; }
    } else { a.X += dx / d * sd; a.Z += dz / d * sd; }
    a.moving = sd > 1e-4;
    a.phase += sd * a.stride;
    if (a.kind === 'vehicle') a.roll += sd / VEH[a.vt].wr * (a.dir || 1);
  }
  function scheduleSafe(cam, now) {
    const busy = cam.actors.filter(a => !a.threat && !a.dead).length;
    if (busy < (cam.k === 3 ? 4 : 6)) spawn(wpick(cam.safe)(cam));
    cam.next = now + rnd(3, cam.k === 3 ? 9 : 7);
  }
  function warm(cam) {
    for (let n = 0; n < 2; n++) {
      const before = cam.actors.length; spawn(wpick(cam.safe)(cam));
      const t = rnd(2, 9); for (let s = 0; s < t; s += .1) cam.actors.slice(before).forEach(a => step(a, .1));
    }
    cam.actors = cam.actors.filter(a => !a.dead);
    cam.next = (cam.amb || 0) + rnd(1, 4);
  }
  const kindOf = label => /van|truck|car on fire/.test(label) ? 'vehicle' : /bear|wolf|wolves|lion|snake/.test(label) ? 'animal' : 'person';
  function spawnThreat() {
    // try a few picks so the same kind of threat does not show up twice in a row
    let cam, fn, acts = [];
    for (let tries = 0; tries < 6; tries++) {
      let k; do { k = Math.floor(Math.random() * 4); } while (k === G.lastCam);
      cam = CAMS[k]; fn = wpick(cam.threats.filter(t => t[1] !== G.lastFn));
      acts = [].concat(fn(cam)).filter(Boolean);
      if (acts.length && (kindOf(acts[0].label) !== G.lastKind || tries === 5)) break;
    }
    if (!acts.length) { G.threatNext = G.T + 2; return; }
    acts.forEach(a => { a.threat = true; cam.actors.push(a); });
    G.threat = { cam, acts, label: acts[0].label, caught: false, vis: 0, alerted: false };
    G.lastCam = cam.k; G.lastFn = fn; G.lastKind = kindOf(acts[0].label);
  }

  // ---------- drawing a camera ----------
  const pad2 = n => String(n).padStart(2, '0');
  function stamp() { const d = new Date(); let h = d.getHours(); const ap = h < 12 ? 'AM' : 'PM'; h = h % 12 || 12; return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}-${d.getFullYear()}  ${h}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())} ${ap}`; }
  function renderCam(cam, now) {
    const f = cam.fx; if (!f || !cam.disp.width) return;
    f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1;
    f.drawImage(cam.bgc, 0, 0);
    const items = cam.pieceList.concat(cam.actors).sort((a, b) => b.Z - a.Z);
    for (const it of items) {
      if (it.piece) { f.setTransform(1, 0, 0, 1, 0, 0); f.drawImage(it.img, it.x, it.y); }
      else { f.setTransform(RS, 0, 0, RS, 0, 0); try { drawActor(f, cam, it); } catch (e) { it.dead = true; } }
    }
    f.setTransform(1, 0, 0, 1, 0, 0); f.globalAlpha = 1;
    const W = cam.frame.width, H = cam.frame.height;
    f.globalCompositeOperation = 'saturation'; f.fillStyle = 'rgba(128,128,128,.3)'; f.fillRect(0, 0, W, H);
    f.globalCompositeOperation = 'overlay'; f.globalAlpha = .28; f.drawImage(NOISE[(now * 30 | 0) % 3], -rnd(0, 40), -rnd(0, 20), W + 40, H + 20);
    f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1; f.drawImage(VIG, 0, 0, W, H); f.drawImage(SCAN, 0, 0, W, H);
    // to the screen
    const d = cam.dx, dw = cam.disp.width, dh = cam.disp.height, k = dw / VW;
    d.imageSmoothingEnabled = true; d.imageSmoothingQuality = 'high';
    if (cam.glitch > now) { const band = (now * 997 % 1) * H | 0; d.drawImage(cam.frame, 0, 0, W, H, 0, 0, dw, dh); d.drawImage(cam.frame, 0, band, W, 18 * RS, rnd(-12, 12) * k, band / H * dh, dw, 18 * RS / H * dh); }
    else d.drawImage(cam.frame, 0, 0, dw, dh);
    // camera overlay text
    const px = dw / Math.max(1, cam.disp.clientWidth || dw), cssW = dw / px;
    const fs = Math.round(clamp(cssW / 30, 7.5, 14) * px);
    d.font = `700 ${fs}px ui-monospace, Menlo, Consolas, monospace`; d.textBaseline = 'top';
    const txt = (s, x, y, al) => { d.textAlign = al || 'left'; d.fillStyle = 'rgba(0,0,0,.55)'; d.fillText(s, x + 1, y + 1); d.fillStyle = '#f2f4f2'; d.fillText(s, x, y); };
    const m = fs * .6;
    txt(`CAM 0${cam.k + 1}`, m, m); if (cssW >= 220) txt(cam.name, m, dh - fs - m);
    txt(cssW < 300 ? stamp().split('  ')[1] : stamp(), dw - m, m, 'right');
    if ((now % 1.4) < .9) { d.fillStyle = '#e53935'; d.beginPath(); d.arc(dw - m - fs * .4, m + fs * 1.9, fs * .32, 0, 7); d.fill(); txt('REC', dw - m - fs * 1.05, m + fs * 1.45, 'right'); }
    // tap markers
    const sc = dw / VW;
    cam.marks = cam.marks.filter(mk2 => now - mk2.t < 1.7);
    for (const mk2 of cam.marks) {
      const b = mk2.a.bb || mk2.bb, al = 1 - Math.max(0, now - mk2.t - 1.1) / .6; if (!b) continue;
      const x0 = b[0] * sc - 4, y0 = b[1] * sc - 4, w = (b[2] - b[0]) * sc + 8, h = (b[3] - b[1]) * sc + 8;
      d.globalAlpha = clamp(al, 0, 1); d.lineWidth = Math.max(2, 2.5 * k);
      d.strokeStyle = mk2.ok ? '#3ddc84' : '#ff3b30'; d.setLineDash(mk2.ok ? [6 * k, 4 * k] : []);
      d.strokeRect(x0, y0, w, h); d.setLineDash([]);
      const lab = mk2.ok ? 'ALL CLEAR' : 'THREAT CAUGHT', lw = d.measureText(lab).width + fs * .6;
      d.fillStyle = mk2.ok ? 'rgba(20,110,60,.85)' : 'rgba(200,30,30,.9)'; const ly = Math.max(0, y0 - fs * 1.35); d.fillRect(x0, ly, lw, fs * 1.3);
      d.fillStyle = '#fff'; d.textAlign = 'left'; d.fillText(lab, x0 + fs * .3, ly + fs * .15);
      d.globalAlpha = 1;
    }
    // hints: an amber MOTION alert on the camera, then a pulsing ring around the threat if it goes unnoticed
    const T0 = G.threat;
    if (saved.hints && G.running && T0 && T0.cam === cam && !T0.caught && T0.vis > .8) {
      const pulse = .5 + .5 * Math.sin(now * 6);
      d.strokeStyle = `rgba(255,176,32,${.55 + .45 * pulse})`; d.lineWidth = Math.max(3.5 * px, 5 * k); d.strokeRect(d.lineWidth / 2, d.lineWidth / 2, dw - d.lineWidth, dh - d.lineWidth);
      if ((now % 1) < .65) {
        const lab = 'MOTION', tw = d.measureText(lab).width, bx = dw / 2 - tw / 2 - fs * .9, by = m;
        d.fillStyle = 'rgba(255,176,32,.92)'; d.fillRect(bx, by, tw + fs * 1.8, fs * 1.35);
        d.fillStyle = '#2a1a00'; d.textAlign = 'left'; d.fillText(lab, bx + fs * 1.3, by + fs * .17);
        d.beginPath(); d.moveTo(bx + fs * .65, by + fs * .2); d.lineTo(bx + fs * 1.05, by + fs * 1.12); d.lineTo(bx + fs * .25, by + fs * 1.12); d.closePath(); d.fill();
      }
      const a = T0.acts.find(x => !x.dead && x.bb);
      if (a && T0.vis > 10) {
        const b = a.bb, cx = (b[0] + b[2]) / 2 * sc, cy = (b[1] + b[3]) / 2 * sc, r = Math.max((b[2] - b[0]) * sc, (b[3] - b[1]) * sc) * .75 + 10 * px;
        d.strokeStyle = `rgba(255,176,32,${.5 + .5 * pulse})`; d.lineWidth = Math.max(2.5 * px, 3.5 * k);
        d.beginPath(); d.arc(cx, cy, r * (1 + .12 * pulse), 0, 7); d.stroke();
      }
    }
    if (cam.k === G.flash && now < G.flashT) { d.strokeStyle = 'rgba(255,59,48,.9)'; d.lineWidth = 6 * k; d.strokeRect(0, 0, dw, dh); }
  }

  // ---------- page ----------
  root.innerHTML = `
<div class="wrap">
  <header>
    <h1>Security Training</h1>
    <div class="score" aria-live="polite"><span class="pips" id="st-pips"></span><span id="st-count">0 of ${GOAL} threats</span></div>
    <div class="clock" id="st-clock" aria-label="Shift time">0:00</div>
    <button type="button" class="btn2" id="st-hints" aria-pressed="true">Hints on</button>
    <button type="button" class="btn2" id="st-pause">Pause</button>
  </header>
  <main id="st-main">
    <div class="grid" id="st-grid"></div>
    <div class="paused" id="st-paused" hidden><button type="button" class="go" id="st-resume">Back to watching</button></div>
  </main>
  <div class="log" id="st-log" aria-live="polite"><div>Waiting for your shift to start.</div></div>
  <footer><button class="hold" id="st-newBtn" type="button"><span class="fill"></span><span class="lbl">Hold for a new shift</span></button></footer>
</div>
<div class="over" id="st-intro">
  <div>
    <svg class="badge" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l22 8v18c0 14-10 24-22 30C20 54 10 44 10 30V12z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="29" r="9" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="29" r="3" fill="currentColor"/></svg>
    <h2>Security Training</h2>
    <p>You're on the security team today. Watch the four cameras around the Kingdom Hall and tap anything dangerous.</p>
    <ul><li>A person in a ski mask</li><li>Someone carrying a weapon</li><li>A wild animal, like a bear or a wolf</li><li>A scary-looking vehicle</li></ul>
    <p>Brothers, sisters, neighbors, pets and ordinary cars are fine. Catch ${GOAL} threats to finish your shift.</p>
    <small id="st-bestIntro"></small>
    <button type="button" class="go" id="st-start">Start shift</button>
  </div>
</div>
<div class="over" id="st-done" hidden>
  <div>
    <svg class="badge" viewBox="0 0 64 64" aria-hidden="true" style="color:var(--win)"><path d="M32 4l22 8v18c0 14-10 24-22 30C20 54 10 44 10 30V12z" fill="currentColor"/><path d="M22 32l7 7 13-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <h2>Shift complete!</h2>
    <p id="st-doneText"></p>
    <ul class="ok" id="st-doneList"></ul>
    <small id="st-doneBest"></small>
    <button type="button" class="go" id="st-again">Start a new shift</button>
  </div>
</div>
<div class="stars" id="st-stars"></div>`;

  const grid = $('grid');
  CAMS.forEach((cam, k) => {
    const box = document.createElement('div'); box.className = 'cam';
    const cv = document.createElement('canvas'); cv.setAttribute('aria-label', `Camera ${k + 1}, ${cam.name.toLowerCase()}`);
    const zb = document.createElement('button'); zb.type = 'button'; zb.className = 'zoom'; zb.innerHTML = ZOOM_IN; zb.setAttribute('aria-label', `Make camera ${k + 1} bigger`);
    box.append(cv, zb); grid.appendChild(box);
    cam.box = box; cam.disp = cv; cam.dx = cv.getContext('2d'); cam.zb = zb;
    cv.addEventListener('pointerdown', e => tap(cam, e));
    zb.addEventListener('click', () => { G.focus = G.focus === k ? -1 : k; layout(); });
  });

  function paintScore() {
    $('pips').innerHTML = Array.from({ length: GOAL }, (_, i) => SHIELD.replace('<svg', `<svg class="${i < G.score ? 'on' : ''}"`)).join('');
    $('count').textContent = `${G.score} of ${GOAL} threats`;
  }
  const fmt = s => `${Math.floor(s / 60)}:${pad2(Math.floor(s % 60))}`;
  function log(msg, cls) {
    const box = $('log'), el = document.createElement('div');
    el.textContent = `${stamp().split('  ')[1]}  ${msg}`; if (cls) el.className = cls;
    box.prepend(el); while (box.children.length > 2) box.lastChild.remove();
  }
  function tap(cam, e) {
    e.preventDefault();
    if (!G.running || G.paused || G.done) return;
    const r = cam.disp.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * VW, vy = (e.clientY - r.top) / r.height * VH;
    const minHit = clamp(30 / (r.width / VW), 18, 70);
    const hits = cam.actors.filter(a => a.bb && !a.dead && !a.caught && a.alpha > .3).filter(a => {
      let [x0, y0, x1, y1] = a.bb; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      if (x1 - x0 < minHit) { x0 = cx - minHit / 2; x1 = cx + minHit / 2; } if (y1 - y0 < minHit) { y0 = cy - minHit / 2; y1 = cy + minHit / 2; }
      return vx >= x0 - 4 && vx <= x1 + 4 && vy >= y0 - 4 && vy <= y1 + 4;
    }).sort((a, b) => (b.threat ? 1 : 0) - (a.threat ? 1 : 0) || a.Z - b.Z);
    const a = hits[0]; if (!a) return;
    const now = performance.now() / 1000;
    if (a.threat && G.threat && G.threat.acts.includes(a)) {
      G.threat.caught = true; G.threat.acts.forEach(x => { x.caught = true; cam.marks.push({ a: x, t: now, ok: false }); });
      G.score++; G.caught.push(G.threat.label); G.threatNext = G.T + rnd(11, 18);
      log(`CAM 0${cam.k + 1}: Threat caught! ${cap(G.threat.label)}.`, 'threat');
      paintScore();
      if (G.score >= GOAL) { G.done = true; setTimeout(finish, 1600); }
    } else if (!a.threat) {
      if (cam.marks.some(m => m.a === a)) return;
      G.wrong++; cam.marks.push({ a, t: now, ok: true });
      log(`CAM 0${cam.k + 1}: All clear. That's just ${a.label || 'someone at the hall'}.`);
    }
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- sizing ----------
  function layout() {
    grid.classList.toggle('focus', G.focus >= 0);
    CAMS.forEach((cam, k) => { cam.box.classList.toggle('big', k === G.focus); cam.zb.innerHTML = k === G.focus ? ZOOM_OUT : ZOOM_IN; cam.zb.setAttribute('aria-label', k === G.focus ? 'Show all four cameras the same size' : `Make camera ${k + 1} bigger`); });
    const main = $('main'), r = main.getBoundingClientRect(), gap = 6, avW = r.width - 16, avH = r.height - 16;
    if (avW <= 0 || avH <= 0) return;
    let w, cols = 2;
    if (G.focus < 0) {
      // pick whichever arrangement gives each camera the most room: 2x2, one column, or one row
      const opts = [[2, Math.min(avW, ((avH - gap) / 2) * 16 / 9 * 2 + gap), 2], [1, Math.min(avW, ((avH - 3 * gap) / 4) * 16 / 9), 1], [4, Math.min(avW, avH * 16 / 9 * 4 + 3 * gap), 4]];
      let best = null; for (const [c2, gw, n] of opts) { const cell = (gw - (n - 1) * gap) / n; if (!best || cell > best[2] + 1) best = [c2, gw, cell]; }
      cols = best[0]; w = best[1];
    } else w = Math.min(avW, (avH - gap + (2 * gap / 3) * 9 / 16) / (9 / 16 + 3 / 16));
    grid.style.gridTemplateColumns = G.focus < 0 ? `repeat(${cols}, 1fr)` : '';
    grid.style.width = Math.floor(w) + 'px';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let maxPx = 0;
    CAMS.forEach(cam => { const cw = cam.box.clientWidth, ch = cam.box.clientHeight; const zs = Math.round(clamp(cw * .085, 22, 34)); cam.zb.style.width = cam.zb.style.height = zs + 'px'; const W = Math.max(1, Math.round(cw * dpr)), H = Math.max(1, Math.round(ch * dpr)); if (cam.disp.width !== W || cam.disp.height !== H) { cam.disp.width = W; cam.disp.height = H; } maxPx = Math.max(maxPx, W); });
    const want = clamp(Math.round(maxPx / VW * 4) / 4, 1, 1.5);
    if (want !== RS || !CAMS[0].bgc) { RS = want; CAMS.forEach(cam => { buildBg(cam); buildPieces(cam); }); }
  }

  // ---------- running ----------
  function startShift() {
    makeTextures(); if (!VIG) makeEffects();
    Object.assign(G, { running: true, paused: false, T: 0, score: 0, caught: [], missed: 0, wrong: 0, threat: null, threatNext: rnd(5, 7), lastCam: -1, lastFn: null, lastKind: '', done: false });
    CAMS.forEach(cam => { cam.laySeed = (Math.random() * 1e9) | 0; cam.actors = []; cam.marks = []; });
    $('intro').hidden = true; $('done').hidden = true; $('paused').hidden = true; $('pause').textContent = 'Pause';
    layout();
    CAMS.forEach(cam => { if (cam.layout) buildPieces(cam); warm(cam); });
    $('log').innerHTML = ''; log('Shift started. Watch all four cameras.');
    paintScore();
    last = 0; if (!raf) raf = requestAnimationFrame(loop);
  }
  function finish() {
    G.running = false;
    const t = G.T; saved.shiftsTen++; const isBest = !saved.bestTen || t < saved.bestTen; if (isBest) saved.bestTen = t; save();
    $('doneText').textContent = `You caught ${GOAL} threats in ${fmt(t)}. The congregation is safe!`;
    $('doneList').innerHTML = ''; G.caught.forEach(s => { const li = document.createElement('li'); li.textContent = cap(s); $('doneList').appendChild(li); });
    $('doneBest').textContent = isBest && saved.shiftsTen > 1 ? 'That is your fastest shift yet!' : saved.bestTen ? `Fastest shift: ${fmt(saved.bestTen)}` : '';
    $('done').hidden = false; $('again').focus();
    const box = $('stars'); for (let i = 0; i < 26; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + 'vw'; s.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; s.style.animationDelay = Math.random() * .5 + 's'; box.appendChild(s); setTimeout(() => s.remove(), 4000); }
  }
  let raf = 0, last = 0, lastDraw = 0;
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    const now = ts / 1000, visible = !root.hidden && document.visibilityState === 'visible';
    let dt = last ? Math.min(.05, now - last) : 0; last = now;
    if (!visible || !CAMS[0].bgc) return;
    const live = G.running && !G.paused && !G.done;
    if (!G.paused) {
      if (live) { G.T += dt; $('clock').textContent = fmt(G.T); }
      for (const cam of CAMS) {
        for (const a of cam.actors) step(a, dt);
        cam.actors = cam.actors.filter(a => !a.dead);
        cam.amb = (cam.amb || 0) + dt;
        if (cam.amb >= cam.next) scheduleSafe(cam, cam.amb);
        if (Math.random() < dt / 25) cam.glitch = now + .15;
      }
    }
    if (live) {
      if (G.threat && G.threat.acts.every(a => a.dead)) {
        if (!G.threat.caught) { G.missed++; log(`CAM 0${G.threat.cam.k + 1}: Something suspicious just left. Keep watching!`, 'miss'); G.threatNext = G.T + rnd(4, 6); }
        G.threat = null;
      }
      if (G.threat && !G.threat.caught) {
        const a = G.threat.acts.find(x => !x.dead);
        if (a && a.bb && a.bb[2] > 15 && a.bb[0] < VW - 15 && a.alpha > .5) {
          G.threat.vis += dt;
          if (saved.hints && !G.threat.alerted && G.threat.vis > .8) { G.threat.alerted = true; log(`CAM 0${G.threat.cam.k + 1}: Motion alert! Check camera ${G.threat.cam.k + 1}.`, 'alert'); }
        }
      }
      if (!G.threat && !G.done && G.T >= G.threatNext) spawnThreat();
    }
    if (now - lastDraw < 1 / 30 - .002) return;
    lastDraw = now;
    for (const cam of CAMS) renderCam(cam, now);
  }
  function setPause(p) { if (!G.running) return; G.paused = p; $('paused').hidden = !p; $('pause').textContent = p ? 'Resume' : 'Pause'; }
  function paintHints() { $('hints').textContent = saved.hints ? 'Hints on' : 'Hints off'; $('hints').setAttribute('aria-pressed', saved.hints ? 'true' : 'false'); }
  $('hints').addEventListener('click', () => { saved.hints = !saved.hints; save(); paintHints(); });
  paintHints();
  $('pause').addEventListener('click', () => setPause(!G.paused));
  $('resume').addEventListener('click', () => setPause(false));
  $('start').addEventListener('click', startShift);
  $('again').addEventListener('click', startShift);
  (function holdButton(btn, action) {
    const fill = btn.querySelector('.fill'); let t0 = 0, r = 0;
    function tick(t) { const p = Math.min(1, (t - t0) / 1000); fill.style.transform = `scaleX(${p})`; if (p >= 1) { stop(); action(); return; } r = requestAnimationFrame(tick); }
    function go(e) { if ((e && e.repeat) || r) return; t0 = performance.now(); r = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(r); r = 0; fill.style.transform = 'scaleX(0)'; }
    btn.addEventListener('pointerdown', e => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) {} go(); });
    btn.addEventListener('pointerup', stop); btn.addEventListener('pointercancel', stop); btn.addEventListener('lostpointercapture', stop);
    btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(e); } });
    btn.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') stop(); });
    btn.addEventListener('contextmenu', e => e.preventDefault());
  })($('newBtn'), startShift);
  if (saved.bestTen) $('bestIntro').textContent = `Fastest shift so far: ${fmt(saved.bestTen)}`;
  paintScore();

  // draw the quiet cameras behind the start screen too, so the page never looks empty
  let ready = false;
  function prepare() { if (ready || root.hidden) return; ready = true; makeTextures(); makeEffects(); layout(); CAMS.forEach(warm); if (!raf) raf = requestAnimationFrame(loop); }
  new MutationObserver(() => { if (!root.hidden) { prepare(); requestAnimationFrame(layout); } else if (G.running && !G.done) setPause(true); }).observe(root, { attributes: true, attributeFilter: ['hidden'] });
  window.addEventListener('resize', () => { if (!root.hidden && ready) layout(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && G.running && !G.done) setPause(true); });
  if (!root.hidden) prepare();

  // for testing from the console
  window.__security = { G, CAMS, spawnThreat, startShift };
})();
