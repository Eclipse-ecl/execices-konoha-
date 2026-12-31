/* Boîte à outils du soignant : instruments, plaies, sang, chakra, gants. Tout est cerné d'encre, en aplats. */
(function () {
  'use strict';
  const KZ = window.KZ, D = KZ.D, E = KZ.ENCRE, Son = KZ.Son; const S = (KZ.S = {});
  S.PEAU = { clair: '#ffe3cc', base: '#f9dcc0', ombre: '#c89278', rouge: '#e88a78' };

  /* image posée par son point d'ancrage (ax, ay de 0 à 1), hauteur h ; ombre portée nette, façon dessin animé */
  S.sprite = (x, nom, px, py, h, o) => {
    o = o || {}; const im = KZ.Images[nom]; if (!im) return; const e = h / im.height, w = im.width * e, ax = o.ax == null ? 0.5 : o.ax, ay = o.ay == null ? 0.5 : o.ay;
    if (o.ombre) { const c = S.silhouette(nom); x.save(); x.globalAlpha = (o.alpha == null ? 1 : o.alpha) * 0.3; x.translate(px + o.ombre, py + o.ombre * 1.2); x.rotate(o.rot || 0); x.scale(o.miroir ? -1 : 1, 1); x.drawImage(c, -w * ax, -h * ay, w, h); x.restore(); }
    x.save(); if (o.alpha != null) x.globalAlpha *= o.alpha; x.translate(px, py); x.rotate(o.rot || 0); x.scale(o.miroir ? -1 : 1, 1); x.drawImage(im, -w * ax, -h * ay, w, h);
    if (o.teinte) { const c = S.silhouette(nom, o.teinte); x.globalAlpha *= o.force == null ? 0.6 : o.force; x.drawImage(c, -w * ax, -h * ay, w, h); } x.restore();
  };
  const sil = {}; S.silhouette = (nom, coul) => { const k = nom + (coul || ''); if (sil[k]) return sil[k]; const im = KZ.Images[nom], c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = coul || '#2a1420'; x.fillRect(0, 0, c.width, c.height); return (sil[k] = c); };
  /* taches de sang ou de boue collées à un instrument (souillé), toujours au même endroit */
  const sou = {}; S.souille = (nom, coul) => {
    const k = nom + coul; if (sou[k]) return sou[k]; const im = KZ.Images[nom], c = document.createElement('canvas'), r = D.graine(nom.length * 77 + 3); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 5; i++) { const X = im.width * (0.2 + r() * 0.6), Y = im.height * (0.45 + r() * 0.5), R = 16 + r() * 34; x.fillStyle = E; S.goutte(x, X, Y, R + 4, r); x.fillStyle = coul; S.goutte(x, X, Y, R, D.graine(i)); } KZ.Images[k] = c; return (sou[k] = k);
  };
S.goutte = (x, X, Y, R, r) => { const n = 7, P = [], g = r || Math.random, d = g() * 6; for (let i = 0; i < n; i++) { const a = d + i / n * D.TAU, q = R * (i % 2 ? 0.72 : 1) * (0.85 + g() * 0.3); P.push([X + Math.cos(a) * q, Y + Math.sin(a) * q * 0.86]); } x.beginPath(); D.trace(x, P, true); x.fill(); };
  /* main gantée de manche : la manche continue hors de l'image */
  S.main = (x, px, py, h, o) => { o = Object.assign({ ax: 0.33, ay: 0.33 }, o); const im = KZ.Images.main, w = im.width * h / im.height, X = (u) => (u - o.ax) * w, Y = (v) => (v - o.ay) * h; x.save(); x.translate(px, py); x.rotate(o.rot || 0); const L = 1500, a = [X(0.7), Y(0.985)], b = [X(0.985), Y(0.79)]; x.beginPath(); x.moveTo(...a); x.lineTo(a[0] + L * 0.6, a[1] + L * 0.95); x.lineTo(b[0] + L * 0.95, b[1] + L * 0.62); x.lineTo(...b); x.fillStyle = '#f6f6fc'; x.fill(); x.beginPath(); x.moveTo(...a); x.lineTo(a[0] + L * 0.6, a[1] + L * 0.95); x.lineTo(a[0] + L * 0.72, a[1] + L * 0.9); x.lineTo(a[0] + w * 0.07, a[1] - 6); x.fillStyle = '#cfd1ea'; x.fill(); x.lineWidth = 5.5; x.strokeStyle = '#2b1a22'; x.beginPath(); x.moveTo(...a); x.lineTo(a[0] + L * 0.6, a[1] + L * 0.95); x.moveTo(...b); x.lineTo(b[0] + L * 0.95, b[1] + L * 0.62); x.stroke(); x.restore(); S.sprite(x, 'main', px, py, h, o); };

  /* repère local le long d'une plaie : t de 0 à 1, dist perpendiculaire */
  S.Ligne = class {
    constructor(pts) { this.p = D.echant(pts, false, 8); const L = [0]; for (let i = 1; i < this.p.length; i++) L.push(L[i - 1] + D.dist(...this.p[i], ...this.p[i - 1])); this.L = L; this.l = L[L.length - 1]; }
    a(t) { const v = D.borne(t, 0, 1) * this.l, L = this.L; let i = 1; while (i < L.length - 1 && L[i] < v) i++; const k = (v - L[i - 1]) / (L[i] - L[i - 1] || 1), a = this.p[i - 1], b = this.p[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const tx = (b[0] - a[0]) / n, ty = (b[1] - a[1]) / n; return { x: D.mix(a[0], b[0], k), y: D.mix(a[1], b[1], k), tx, ty, nx: -ty, ny: tx }; }
    /* point le plus proche : { t, d signé, x, y } */
    proche(x, y) { let m = 1e9, r = null; for (let i = 1; i < this.p.length; i++) { const a = this.p[i - 1], b = this.p[i], dx = b[0] - a[0], dy = b[1] - a[1], n = dx * dx + dy * dy || 1, k = D.borne(((x - a[0]) * dx + (y - a[1]) * dy) / n, 0, 1), X = a[0] + dx * k, Y = a[1] + dy * k, d = Math.hypot(x - X, y - Y); if (d < m) { m = d; const l = Math.sqrt(n), s = (-(dy) * (x - X) + dx * (y - Y)) >= 0 ? 1 : -1; r = { t: (this.L[i - 1] + l * k) / this.l, d: d * s, x: X, y: Y }; } } return r; }
  };
  /* bande de largeur variable autour d'une ligne : larg(t) → [gauche, droite] */
  S.bande = (x, lg, larg, t0, t1, n) => { n = n || 44; t0 = t0 || 0; t1 = t1 == null ? 1 : t1; x.beginPath(); const g = [], d = []; for (let i = 0; i <= n; i++) { const t = D.mix(t0, t1, i / n), p = lg.a(t), w = larg(t); g.push([p.x + p.nx * w[0], p.y + p.ny * w[0]]); d.push([p.x - p.nx * w[1], p.y - p.ny * w[1]]); } g.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); for (let i = n; i >= 0; i--) x.lineTo(...d[i]); x.closePath(); };
  /* plaie ouverte : peau rougie, lèvre, graisse, muscle strié, fond. larg(t) → [haut, bas] en pixels */
  S.plaie = (x, lg, larg, o) => {
    o = o || {}; const t0 = o.t0 || 0, t1 = o.t1 == null ? 1 : o.t1, W = (m, e) => (t) => { const w = larg(t); const f = e == null ? 0 : e * Math.min(1, (w[0] + w[1]) / 26); return [Math.max(0, w[0] * m + f), Math.max(0, w[1] * m + f)]; };
    if (o.rougeur !== 0) { S.bande(x, lg, W(1, 24), t0, t1); x.fillStyle = `rgba(226,110,96,${o.rougeur || 0.4})`; x.fill(); }
    S.bande(x, lg, W(1, 7), t0, t1); x.fillStyle = E; x.fill(); S.bande(x, lg, W(1, 3), t0, t1); x.fillStyle = '#f6a693'; x.fill();
    S.bande(x, lg, W(0.88), t0, t1); x.fillStyle = '#d8474a'; x.fill();
    x.save(); x.clip(); S.bande(x, lg, W(0.66), t0, t1); x.fillStyle = '#a3202f'; x.fill();
    x.lineWidth = 3; x.strokeStyle = 'rgba(243,150,132,.75)'; const r = D.graine(o.graine || 5), n = Math.round(lg.l / 26); for (let i = 1; i < n; i++) { const p = lg.a((i + r() * 0.5) / n), w = larg(i / n), h = (w[0] + w[1]) / 2; if (h < 10) continue; for (const s of [1, -1]) { const q = s > 0 ? w[0] : w[1]; x.beginPath(); x.moveTo(p.x + p.nx * s * q * 0.86, p.y + p.ny * s * q * 0.86); x.lineTo(p.x + p.nx * s * q * (0.45 + r() * 0.2) + p.tx * 6, p.y + p.ny * s * q * (0.45 + r() * 0.2) + p.ty * 6); x.stroke(); } }
    S.bande(x, lg, W(0.4), t0, t1); x.fillStyle = '#5d0f1f'; x.fill(); x.restore();
    if (o.reflet !== 0) { x.lineCap = 'round'; x.lineWidth = 4; x.strokeStyle = 'rgba(255,238,226,.85)'; x.beginPath(); for (let i = 0; i <= 8; i++) { const t = D.mix(t0, t1, 0.18 + i * 0.03), p = lg.a(t), w = larg(t)[1] * 0.78; if (larg(t)[1] < 9) { x.moveTo(p.x, p.y); continue; } i ? x.lineTo(p.x - p.nx * w, p.y - p.ny * w) : x.moveTo(p.x - p.nx * w, p.y - p.ny * w); } x.stroke(); }
  };
  /* aiguille courbe : la pointe est en (px, py) et avance dans la direction an ; renvoie l'endroit où la pince la tient */
  S.aiguille = (x, px, py, an, r) => { const cx = px + Math.cos(an - 1.57) * r, cy = py + Math.sin(an - 1.57) * r, P = []; for (let i = 0; i <= 14; i++) { const u = an + 1.57 - i / 14 * 2.7; P.push([cx + Math.cos(u) * r, cy + Math.sin(u) * r]); } D.encre(x, P, 13, E, { deb: 0.5, fin: 0, min: 0.2 }); D.encre(x, P, 6.5, '#e8edf2', { deb: 0.5, fin: 0, min: 0.1 }); return P[10]; };
  /* cercle de repère du geste (pointeur) */
  S.viseur = (x, px, py, r, c, k) => { x.lineWidth = 4; x.strokeStyle = E; x.beginPath(); x.arc(px, py, r + 3, 0, D.TAU); x.stroke(); x.strokeStyle = c || '#fff'; x.beginPath(); x.arc(px, py, r, -1.57, -1.57 + D.TAU * (k == null ? 1 : k)); x.stroke(); };
  /* jauge en arc : zone verte entre a et b, aiguille à v (0 à 1) */
  S.arc = (x, px, py, r, v, a, b, montre) => { const A = (t) => Math.PI * (0.8 + 1.4 * t); x.lineCap = 'round'; x.lineWidth = 24; x.strokeStyle = E; x.beginPath(); x.arc(px, py, r, A(0), A(1)); x.stroke(); x.lineWidth = 15; x.strokeStyle = '#efe6da'; x.beginPath(); x.arc(px, py, r, A(0), A(1)); x.stroke(); if (montre !== false) { x.lineCap = 'butt'; x.strokeStyle = '#5fbf86'; x.beginPath(); x.arc(px, py, r, A(a), A(b)); x.stroke(); } const t = A(D.borne(v, 0, 1)), c = Math.cos(t), s = Math.sin(t); x.lineCap = 'round'; x.lineWidth = 13; x.strokeStyle = E; x.beginPath(); x.moveTo(px + c * (r - 26), py + s * (r - 26)); x.lineTo(px + c * (r + 14), py + s * (r + 14)); x.stroke(); x.lineWidth = 6; x.strokeStyle = v > b ? '#ff5a5a' : '#ffd9a0'; x.stroke(); };
  /* tampon rouge à kanji */
  S.tampon = (x, k, px, py, t, c, rot) => { x.save(); x.translate(px, py); x.rotate(rot == null ? -0.09 : rot); D.arrondi(x, -t / 2, -t / 2, t, t, t * 0.16); x.fillStyle = c || '#b3261e'; x.fill(); x.lineWidth = t * 0.035; x.strokeStyle = 'rgba(255,233,221,.45)'; D.arrondi(x, -t * 0.43, -t * 0.43, t * 0.86, t * 0.86, t * 0.12); x.stroke(); x.fillStyle = '#ffe9dd'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${t * (k.length > 1 ? (k.length > 2 ? 0.36 : 0.46) : 0.62)}px ${/^[A-Z0-9+−]+$/.test(k) ? '600 1px Outfit'.slice(8) : '"Yuji Boku"'}, serif`; if (/^[A-Z0-9+−]+$/.test(k)) x.font = `600 ${t * (k.length > 2 ? 0.36 : k.length > 1 ? 0.44 : 0.58)}px Outfit, sans-serif`; x.fillText(k, 0, t * 0.03); x.restore(); x.textBaseline = 'alphabetic'; };
  S.texte = (x, t, px, py, h, c, al) => { x.font = `600 ${h}px Outfit, sans-serif`; x.textAlign = al || 'center'; x.lineWidth = h * 0.28; x.lineJoin = 'round'; x.strokeStyle = E; x.strokeText(t, px, py); x.fillStyle = c || '#fff6ea'; x.fillText(t, px, py); };
  /* flamme de chakra : disques concentriques verts, aux bords vivants */
  S.chakra = (x, px, py, r, t, c, al) => { x.save(); x.globalAlpha *= al == null ? 1 : al; const L = [[1, 0.18], [0.78, 0.3], [0.52, 0.55]]; for (const [k, a] of L) { x.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * D.TAU, q = r * k * (1 + 0.05 * Math.sin(u * 5 + t * 6 + k * 9) + 0.04 * Math.sin(u * 9 - t * 8)); i ? x.lineTo(px + Math.cos(u) * q, py + Math.sin(u) * q) : x.moveTo(px + Math.cos(u) * q, py + Math.sin(u) * q); } x.fillStyle = D.a(c || '#6dffb0', a); x.fill(); } x.restore(); };
  /* porte-instruments : le joueur choisit lui-même son outil (clic, doigt ou touches 1 à 5) */
  S.Outils = class {
    constructor(J, noms, i) { this.J = J; this.n = noms; this.i = i == null ? -1 : i; this.touche = (e) => { const k = +e.key - 1; if (k >= 0 && k < this.n.length && J.scene && J.scene.outils === this && J.etat === 'jeu') this.prend(k); }; addEventListener('keydown', this.touche); }
    get nom() { return this.n[this.i] || null; }
    prend(k) { if (k !== this.i) { this.i = k; this.t = 1; Son.metal(0.5); if (this.J.scene.outil) this.J.scene.outil(this.nom); } }
    place(k) { const J = this.J, c = J.portrait ? Math.min(70, (J.w - 40) / this.n.length - 8) : 78, n = this.n.length; return J.portrait ? [J.w / 2 + (k - (n - 1) / 2) * (c + 8), J.h - 158, c] : [56, J.h / 2 + 34 + (k - (n - 1) / 2) * (c + 10), c]; }
    touche_(p) { const y = p.sy + (p.doigt && this.J.scene.decale || 0); for (let k = 0; k < this.n.length; k++) { const [X, Y, c] = this.place(k); if (Math.abs(p.sx - X) < c / 2 + 4 && Math.abs(y - Y) < c / 2 + 4) { this.prend(k); return true; } } return false; }
    dessine(x) { this.t = Math.max(0, (this.t || 0) - 0.06); this.n.forEach((n, k) => { const [X, Y, c] = this.place(k), on = k === this.i; x.save(); x.translate(X, Y); if (on) x.scale(1.06 + this.t * 0.12, 1.06 + this.t * 0.12); D.arrondi(x, -c / 2, -c / 2, c, c, 14); x.fillStyle = on ? '#f0d9c0' : 'rgba(34,28,37,.86)'; x.fill(); x.lineWidth = on ? 4 : 2; x.strokeStyle = on ? '#d9637a' : '#5a4c60'; x.stroke(); const im = KZ.Images[n], h = c * 0.86, e = Math.min(1, c * 0.86 / (im.width * h / im.height)); x.rotate(im.height > im.width * 1.7 ? 0.6 : 0); S.sprite(x, n, 0, 0, h * e, {}); x.restore(); }); }
  };
  /* spasme : le corps bouge, avec un signe avant-coureur (alerte de 0 à 1) */
  S.Remous = class { constructor(p, f) { this.p = p; this.f = f; this.t = D.hasard(p * 0.6, p); this.dx = this.dy = 0; this.alerte = 0; this.k = 0; } maj(dt, T) { this.t -= dt; this.alerte = this.t < 0.7 ? 1 - Math.max(0, this.t) / 0.7 : 0; if (this.t <= 0) { this.k = 1; this.a = D.hasard(0, D.TAU); this.t = D.hasard(this.p * 0.7, this.p * 1.3); this.neuf = true; } else this.neuf = false; this.k = Math.max(0, this.k - dt * 1.5); const q = this.k * this.f; this.dx = Math.cos(this.a || 0) * q * Math.sin(this.k * 9) + D.vague(T * 0.9, 1) * this.f * 0.12; this.dy = Math.sin(this.a || 0) * q * Math.sin(this.k * 9) + D.vague(T * 1.1, 5) * this.f * 0.12; } };
})();
