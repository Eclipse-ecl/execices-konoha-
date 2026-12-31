/* Petits outils communs : nombres, hasard, couleurs, courbes, dégradés. */
(function () {
  'use strict';
  const KZ = (window.KZ = window.KZ || {});
  const D = (KZ.D = {});

  /* ---------- nombres ---------- */
  D.TAU = Math.PI * 2;
  D.borne = (v, a, b) => (v < a ? a : v > b ? b : v);
  D.mix = (a, b, t) => a + (b - a) * t;
  D.doux = (t) => { t = D.borne(t, 0, 1); return t * t * (3 - 2 * t); };
  D.sortie = (t) => 1 - Math.pow(1 - D.borne(t, 0, 1), 3);
  D.rebond = (t) => { t = D.borne(t, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  D.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  D.hasard = (a, b) => a + Math.random() * (b - a);
  D.choix = (l) => l[Math.floor(Math.random() * l.length)];
  D.melange = (l) => { const t = l.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  /* hasard reproductible : un décor garde la même tête d'une image à l'autre */
  D.graine = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  D.vague = (t, g) => Math.sin(t * 1.0 + g) * 0.5 + Math.sin(t * 2.3 + g * 1.7) * 0.3 + Math.sin(t * 4.1 + g * 0.6) * 0.2;

  /* ---------- couleurs ---------- */
  const cacheC = new Map();
  D.rvb = (c) => {
    let v = cacheC.get(c);
    if (v) return v;
    if (c[0] === '#') {
      const h = c.length === 4 ? c.slice(1).split('').map((x) => x + x).join('') : c.slice(1);
      v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); v.push(1);
    } else { v = c.match(/[\d.]+/g).map(Number); if (v.length < 4) v.push(1); }
    cacheC.set(c, v); return v;
  };
  D.a = (c, al) => { const v = D.rvb(c); return `rgba(${v[0]},${v[1]},${v[2]},${al})`; };
  D.fondre = (c1, c2, t) => { const a = D.rvb(c1), b = D.rvb(c2); return `rgba(${a.slice(0, 3).map((x, i) => Math.round(D.mix(x, b[i], t))).join(',')},${D.mix(a[3], b[3], t)})`; };
  D.fonce = (c, t) => D.fondre(c, '#1a0c20', t);
  D.clair = (c, t) => D.fondre(c, '#fff6e8', t);

  /* ---------- courbes ----------
     Une forme s'écrit "x,y x,y x,y!" ; le ! marque un angle vif. */
  const cacheP = new Map();
  D.pts = (s) => {
    if (typeof s !== 'string') return s;
    let v = cacheP.get(s);
    if (!v) {
      v = s.trim().split(/\s+/).map((t) => { const c = t.endsWith('!'); if (c) t = t.slice(0, -1); const p = t.split(','); return [+p[0], +p[1], c ? 1 : 0]; });
      cacheP.set(s, v);
    }
    return v;
  };
  D.segs = (src, ferme) => {
    const P = D.pts(src), n = P.length, S = [], m = ferme ? n : n - 1;
    const tang = (i) => {
      if (P[i][2] || (!ferme && (i === 0 || i === n - 1))) return null;
      const a = P[(i - 1 + n) % n], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [dx / l, dy / l];
    };
    for (let i = 0; i < m; i++) {
      const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.36;
      const ta = tang(i), tb = tang((i + 1) % n), ux = (b[0] - a[0]) / 3, uy = (b[1] - a[1]) / 3;
      S.push([a[0], a[1], ta ? a[0] + ta[0] * L : a[0] + ux, ta ? a[1] + ta[1] * L : a[1] + uy, tb ? b[0] - tb[0] * L : b[0] - ux, tb ? b[1] - tb[1] * L : b[1] - uy, b[0], b[1]]);
    }
    return S;
  };
  D.trace = (x, src, ferme) => {
    const S = D.segs(src, ferme);
    if (!S.length) return;
    x.moveTo(S[0][0], S[0][1]);
    for (const s of S) x.bezierCurveTo(s[2], s[3], s[4], s[5], s[6], s[7]);
    if (ferme) x.closePath();
  };
  D.forme = (x, src, plein) => { x.beginPath(); D.trace(x, src, true); if (plein) { x.fillStyle = plein; x.fill(); } };
  D.echant = (src, ferme, pas) => {
    const S = D.segs(src, ferme), R = [];
    for (const s of S) {
      const L = Math.hypot(s[6] - s[0], s[7] - s[1]), n = Math.max(3, Math.ceil(L / (pas || 6)));
      for (let i = 0; i < n; i++) {
        const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
        R.push([a * s[0] + b * s[2] + c * s[4] + d * s[6], a * s[1] + b * s[3] + c * s[5] + d * s[7]]);
      }
    }
    const f = S[S.length - 1]; if (f) R.push([f[6], f[7]]);
    return R;
  };
  /* trait d'encre : plein au milieu, effilé aux bouts comme une plume */
  D.ruban = (x, E, larg) => {
    const n = E.length; if (n < 2) return;
    const g = [], d = [];
    for (let i = 0; i < n; i++) {
      const a = E[Math.max(0, i - 1)], b = E[Math.min(n - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const w = larg(i / (n - 1), i) / 2;
      g.push([E[i][0] + nx * w, E[i][1] + ny * w]); d.push([E[i][0] - nx * w, E[i][1] - ny * w]);
    }
    x.beginPath(); x.moveTo(g[0][0], g[0][1]);
    for (let i = 1; i < n; i++) x.lineTo(g[i][0], g[i][1]);
    for (let i = n - 1; i >= 0; i--) x.lineTo(d[i][0], d[i][1]);
    x.closePath();
  };
  D.encre = (x, src, w, coul, o) => {
    o = o || {};
    const E = D.echant(src, o.ferme, o.pas || Math.max(3, w * 1.6)), deb = o.deb == null ? 0.25 : o.deb, fin = o.fin == null ? 0.35 : o.fin, m = o.min == null ? 0.12 : o.min;
    D.ruban(x, E, (t) => {
      let k = 1; if (deb && t < deb) k = Math.min(k, D.mix(m, 1, Math.sin((t / deb) * 1.57))); if (fin && t > 1 - fin) k = Math.min(k, D.mix(m, 1, Math.sin(((1 - t) / fin) * 1.57)));
      if (o.ferme) k = 0.72 + 0.28 * Math.sin(t * 12.56 + (o.ph || 0));
      return w * k;
    });
    x.fillStyle = coul; x.fill();
  };
  D.trait = (x, src, w, coul, ferme) => { x.beginPath(); D.trace(x, src, ferme); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = coul; x.stroke(); };
  D.degL = (x, x0, y0, x1, y1, ...st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(st.length < 2 ? 0 : i / (st.length - 1), c)); return g; };
  D.degR = (x, cx, cy, r0, r1, ...st) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); st.forEach((c, i) => Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(st.length < 2 ? 0 : i / (st.length - 1), c)); return g; };
  D.halo = (x, cx, cy, r, coul, al) => { x.fillStyle = D.degR(x, cx, cy, 0, r, [0, D.a(coul, al)], [0.35, D.a(coul, al * 0.45)], [1, D.a(coul, 0)]); x.fillRect(cx - r, cy - r, r * 2, r * 2); };
  D.ovale = (x, cx, cy, rx, ry, c, rot) => { x.beginPath(); x.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, D.TAU); if (c) { x.fillStyle = c; x.fill(); } };
  D.arrondi = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : (x.moveTo(X + r, Y), x.arcTo(X + w, Y, X + w, Y + h, r), x.arcTo(X + w, Y + h, X, Y + h, r), x.arcTo(X, Y + h, X, Y, r), x.arcTo(X, Y, X + w, Y, r), x.closePath()); };

  /* ---------- calques ---------- */
  D.calque = (w, h, fn, ech) => {
    const c = document.createElement('canvas'); ech = ech || 1;
    c.width = Math.max(1, Math.ceil(w * ech)); c.height = Math.max(1, Math.ceil(h * ech));
    const x = c.getContext('2d'); x.scale(ech, ech); if (fn) fn(x, w, h); c.ech = ech; return c;
  };
  /* flou sans ctx.filter (Safari ne le connaît pas) : réduction puis agrandissement */
  D.flou = (calque, force) => {
    let k = Math.max(1, force), w = calque.width, h = calque.height, src = calque;
    while (k > 1) { const c = document.createElement('canvas'); c.width = Math.max(1, w >> 1); c.height = Math.max(1, h >> 1); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); src = c; w = c.width; h = c.height; k /= 2; }
    while (src.width < calque.width) { const c = document.createElement('canvas'); c.width = Math.min(calque.width, src.width * 2); c.height = Math.min(calque.height, src.height * 2); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); src = c; }
    src.ech = calque.ech; return src;
  };
})();
