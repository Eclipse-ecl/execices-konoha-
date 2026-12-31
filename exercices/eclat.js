/* Éclat de kunai : pince dans l'axe d'entrée, puis compresse dès que ça saigne. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, PLAT = [1235, 235], COURSE = 175;
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.peau; this.tourne = true; this.zone = [1140, 680]; this.focus = { x: 760, y: 470 }; this.verre = () => this.outils.nom === 'pince'; this.sang = new KZ.Sang(1500, 1000); this.rem = new S.Remous(J.aide ? 7 : 4.2, 30); this.dx = this.dy = 0; const a = D.hasard(-50, 50), b = D.hasard(-50, 50);
      this.lg = new S.Ligne([[330, 520 + a], [600, 500 + b], [880, 520 - b], [1150, 520 - a]]); const n = J.aide ? 3 : 4; this.ec = Array.from({ length: n }, (_, i) => { const t = 0.17 + 0.66 * (i + D.hasard(0.25, 0.75)) / n; return { t, a: -1.57 + D.hasard(-0.75, 0.75) + (Math.random() < 0.4 ? 3.14 : 0), p: 0, h: D.hasard(120, 160), r: D.hasard(-0.2, 0.2), v: D.hasard(-22, 22) }; });
      this.outils = new S.Outils(J, ['pince', 'compresse2', 'scalpel']); this.saigne = null; this.sorti = 0;
    }
    entre() { this.J.dire('Choisis ton instrument'); }
    larg(t) { const b = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.55); return [b * 92, b * 92]; }
    outil(n) { this.J.dire(n === 'pince' ? 'Saisis l\'éclat et tire dans son axe' : n === 'compresse2' ? 'Maintiens la compresse' : ''); this.k = null; }
    lieu(e) { const l = this.lg.a(e.t), c = Math.cos(e.a), s = Math.sin(e.a); return { x: l.x + l.nx * e.v + c * e.p * COURSE, y: l.y + l.ny * e.v + s * e.p * COURSE, c, s }; }
    bas(p) {
      const J = this.J, o = this.outils; if (o.touche_(p)) { J.ptr.bas = false; return; } if (!o.nom) return J.dire('Choisis ton instrument');
      if (o.nom === 'scalpel') { J.note('rate', p.x, p.y, 'scalpel'); J.blesser(9); this.sang.jaillir(p.x, p.y, 0.9); return; } if (o.nom === 'compresse2') { Son.gaze(1.4); return; }
      if (this.saigne) { J.note('rate', p.x, p.y, 'dabord'); J.blesser(4); return; }
      let m = null, dm = (J.aide ? 96 : 74) * J.tol; for (const e of this.ec) { if (e.fait) continue; const l = this.lieu(e), X = l.x + l.c * 34, Y = l.y + l.s * 34, d = D.dist(p.x, p.y, X, Y); if (d < dm) { dm = d; m = e; } } if (!m) { J.note('rate', p.x, p.y, 'vide'); J.blesser(3); return; } this.k = m; this.ox = p.x; this.oy = p.y; this.p0 = m.p; this.lat = 0; this.vite = 0; this.lx = p.x; this.ly = p.y; Son.metal(0.6);
    }
    haut() { const J = this.J, k = this.k, p = J.ptr; this.k = null; if (!k) return; if (k.p >= 1) { if (D.dist(p.x, p.y, ...PLAT) < (J.aide ? 215 : 150)) { k.fait = true; k.libre = false; k.place = [PLAT[0] + D.hasard(-30, 30), PLAT[1] + D.hasard(-50, 50), D.hasard(0, 6)]; J.note(k.sale ? 'bien' : 'parfait', ...PLAT, null, 2.5); Son.metal(1.4); J.soigner(6); if (this.saigne) J.dire('Ça saigne : prends la compresse et appuie'); this.fini(); } else { J.note('rate', p.x, p.y, 'lache'); J.blesser(7); k.p = 0.35; k.libre = false; } } else k.p = Math.max(0, k.p - 0.15); }
    fini() { const n = this.ec.filter((e) => e.fait).length; if (n >= this.ec.length && !this.saigne) this.sorti = 0.01; }
    battement() { const J = this.J, s = this.saigne; if (!s) return; const q = J.ptr, d = D.dist(q.x, q.y, s.x, s.y); if (q.bas && this.outils.nom === 'compresse2' && d < 110) { J.note(d < 55 ? 'parfait' : 'bien', q.x, q.y); s.k += d < 55 ? 0.36 : 0.22; if (s.k >= 1) { this.saigne = null; J.soigner(8); J.eclats(...J.versEcran(s.x, s.y), '#8dffc4', 18); J.dire('Reprends la pince'); this.fini(); } } else { this.sang.jaillir(s.x, s.y, 1); Son.sang(1); J.blesser(3.2 * J.vit); s.n = (s.n || 0) + 1; if (s.n === (J.aide ? 9 : 5)) J.faute('tarde'); } }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.75; this.rem.maj(dt * J.vit, J.t); this.dx = this.rem.dx; this.dy = this.rem.dy; this.sang.maj(dt); if (p.bas && this.outils.nom === 'compresse2') this.sang.essuyer(p.x, p.y, 84, dt * 2.4);
      if (this.sorti) { this.sorti += dt; if (this.sorti > 0.8) { this.sorti = -99; J.finir(true); } return; } const k = this.k; if (!k) return; const c = Math.cos(k.a), s = Math.sin(k.a), vx = p.x - this.ox, vy = p.y - this.oy, v = D.dist(p.x, p.y, this.lx, this.ly) / dt; this.lx = p.x; this.ly = p.y; this.vite = D.mix(this.vite, v, dt * 8);
      if (k.p < 1) { const av = vx * c + vy * s, la = Math.abs(-vx * s + vy * c), pn = D.borne(this.p0 + av / COURSE, 0, 1), tol = J.aide ? 46 : 22; if (la > tol) { J.note('rate', p.x, p.y, 'axe'); J.blesser(8); k.sale = true; this.sang.jaillir(p.x, p.y, 0.9); Son.sang(1); k.p = Math.max(0, k.p - 0.25); this.k = null; return; } if (this.vite > (J.aide ? 900 : 620) && pn > k.p + 0.02) { J.note('rate', p.x, p.y, 'brusque'); J.blesser(7); k.sale = true; k.p = Math.max(0, k.p - 0.2); this.k = null; return; } this.lat = la; if (pn > k.p && (this.son = (this.son || 0) - dt) < 0) { this.son = 0.13; Son.frotte(0.7); } k.p = pn; if (k.p >= 1) { const l = this.lieu(k); k.libre = true; Son.tissu(1); this.sang.jaillir(l.x - c * COURSE, l.y - s * COURSE, 1); J.dire('Dépose-le dans le plat'); if (Math.random() < 0.75 || this.ec.filter((e) => e.fait).length === 0) this.saigne = { x: l.x - c * COURSE, y: l.y - s * COURSE, k: 0 }; } }
    }
    dessine(x, J) {
      S.sprite(x, 'haricot', ...PLAT, 330, { rot: 0.2, ombre: 14 }); for (const e of this.ec) if (e.place) S.sprite(x, 'eclat', e.place[0], e.place[1], e.h * 0.6, { rot: e.place[2] });
      S.plaie(x, this.lg, (t) => this.larg(t), { graine: 21 }); const q = J.ptr;
      for (const e of this.ec) { if (e.fait) continue; const l = this.lieu(e); if (e.libre && this.k === e) continue; const h = e.h * 1.25, rot = Math.atan2(l.s, l.c) + 1.57; /* partie visible hors du muscle */ x.save(); const l0 = this.lg.a(e.t), bx = l0.x + l0.nx * e.v, by = l0.y + l0.ny * e.v; x.beginPath(); x.translate(bx, by); x.rotate(rot); x.rect(-140, -900, 280, 904); x.rotate(-rot); x.translate(-bx, -by); x.clip(); S.sprite(x, 'eclat', l.x - l.c * h * 0.18, l.y - l.s * h * 0.18, h, { rot, ombre: 6 }); x.restore(); x.save(); x.translate(bx, by); x.rotate(rot); D.ovale(x, 0, 2, h * 0.24, 13, E); D.ovale(x, 0, 4, h * 0.2, 8, '#5d0f1f'); x.restore(); }
      if (this.saigne && J.etat === 'jeu') { const s = this.saigne, k = Math.max(0, 1 - J.phase * 3); for (let i = 0; i < 4; i++) { const a = -1.57 + (i - 1.5) * 0.45, l = 40 + 100 * k, P = [[s.x, s.y], [s.x + Math.cos(a) * l * 0.5, s.y - l * 0.55], [s.x + Math.cos(a) * l, s.y - l * 0.7 + (1 - k) * 55]]; D.encre(x, P, 18 * k + 7, E, { deb: 0 }); D.encre(x, P, 12 * k + 3, '#c4141f', { deb: 0 }); } }
      if (!q.vu || J.etat !== 'jeu') return; const o = this.outils.nom, k = this.k; if (k && k.libre) S.sprite(x, 'eclat', q.x, q.y + 20, k.h * 1.25, { rot: Math.atan2(Math.sin(k.a), Math.cos(k.a)) + 1.57, ombre: 24 });
      if (o === 'pince') S.sprite(x, 'pince', q.x, q.y, 430, { ax: 0.5, ay: 0.99, rot: J.vue.r ? -2.5 : 2.5, ombre: k ? 10 : 24 }); if (o === 'scalpel') S.sprite(x, 'scalpel', q.x, q.y, 430, { ax: 0.55, ay: 0.99, rot: J.vue.r ? -2.5 : 2.45, ombre: 24 }); if (o === 'compresse2') S.main(x, q.x, q.y, q.bas ? 520 : 560, { ombre: q.bas ? 7 : 28 });
      if (k && k.p < 1 && J.aide) { const l0 = this.lg.a(k.t), c = Math.cos(k.a), s = Math.sin(k.a), X = l0.x + l0.nx * k.v, Y = l0.y + l0.ny * k.v, P = [[X + c * 60, Y + s * 60], [X + c * 330, Y + s * 330]], F = [[X + c * 300 - s * 26, Y + s * 300 + c * 26], P[1], [X + c * 300 + s * 26, Y + s * 300 - c * 26]]; x.save(); x.lineCap = x.lineJoin = 'round'; for (const [w, col] of [[13, 'rgba(30,14,18,.55)'], [6, '#fff']]) { x.lineWidth = w; x.strokeStyle = col; x.setLineDash([2, 24]); x.beginPath(); x.moveTo(...P[0]); x.lineTo(...P[1]); x.stroke(); x.setLineDash([]); x.beginPath(); F.forEach((f, i) => i ? x.lineTo(...f) : x.moveTo(...f)); x.stroke(); } x.restore(); }
      if (k && k.p < 1 && J.aide) S.viseur(x, q.x, q.y, 30, this.lat > 32 ? '#ff6b6b' : this.lat > 18 ? '#ffd9a0' : '#8dffc4', Math.max(0.03, k.p));
    }
    ecran(x, J) { if (J.etat === 'jeu') this.outils.dessine(x); }
  }
  KZ.exercice({
    vie: 84, limite: 75, bpm: 98, debut: (J) => new Scene(J),
    erreurs: { axe: ['軸', 'Sorti de travers : l\'éclat a coupé en ressortant.'], brusque: ['速', 'Arraché trop vite.'], scalpel: ['刀', 'Le scalpel sert seulement à inciser.'], dabord: ['止', 'Ça saigne : comprime avant de continuer.'], tarde: ['遅', 'Compresse posée trop tard.'], vide: ['見', 'Pince refermée dans la plaie, sans éclat.'], lache: ['落', 'Éclat retombé dans la plaie : dépose-le dans le plat.'] },
  });
})();
