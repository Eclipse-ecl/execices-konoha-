/* Points de suture : piquer d'un côté, ressortir en face, serrer juste assez. */
(function () {
  'use strict';
  const { D, S, Son, exercice } = window.KZ, KZ = window.KZ, E = KZ.ENCRE, BORD = 46, PORTEE = 90;
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.peau; this.tourne = true; this.zone = [1120, 620]; this.focus = { x: 745, y: 475 }; this.verre = true;
      this.sang = new KZ.Sang(1500, 1000); this.sang.pente = [0.1, 1]; this.rem = new S.Remous(J.aide ? 7 : 4.5, 34);
      const a = D.hasard(-70, 70), b = D.hasard(-70, 70), c = D.hasard(-60, 60); this.lg = new S.Ligne([[300, 470 + a], [600, 470 + a * 0.3 + c], [900, 470 + b * 0.3 - c], [1190, 470 + b]]);
      this.pts = []; this.fil = Math.ceil(this.lg.l / 128) + 2; this.max = D.hasard(30, 38); this.goutte = 0.5; this.dx = this.dy = 0;
    }
    entre() { this.J.dire('Pique d\'un côté, ressors en face'); }
    /* chaque point rapproche les berges autour de lui */
    ouverture(t) { let w = this.max * Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.55); for (const p of this.pts) { const d = (t - p.t) * this.lg.l / PORTEE; w *= 1 - p.f * Math.exp(-d * d); } return w; }
    reste() { let m = 0, l = 0; for (let i = 1; i < 60; i++) { const w = this.ouverture(i / 60); m = Math.max(m, w); l += w; } return { m, moy: l / 59 }; }
    bas(p) {
      if (this.phase === 'serre') { this.tient = true; return; } if (this.phase) return;
      const q = this.lg.proche(p.x, p.y), bord = this.ouverture(q.t), d = Math.abs(q.d) - bord; if (d < -4 || d > 190 * this.J.tol || q.t < 0.01 || q.t > 0.99) { if (d < -4) { this.J.note('rate', p.x, p.y, 'dedans'); this.J.blesser(4); this.sang.jaillir(p.x, p.y, 0.5); } return; }
      this.a = { x: p.x, y: p.y, t: q.t, c: Math.sign(q.d) || 1, d }; this.phase = 'passe'; Son.frotte(1);
    }
    haut(p) {
      if (this.phase === 'serre') return this.serrer(); if (this.phase !== 'passe') return; const q = this.lg.proche(p.x, p.y), d = Math.abs(q.d) - this.ouverture(q.t), a = this.a;
      if (Math.sign(q.d) === a.c || d < 4) { this.phase = null; this.J.note('rate', p.x, p.y, 'traverse'); this.J.blesser(4); this.sang.perle(a.x, a.y, 1); return; }
      const T = this.J.tol, biais = Math.abs(q.t - a.t) * this.lg.l / T, sym = Math.abs(d - a.d) / T, ecart = Math.max(Math.abs(a.d - BORD), Math.abs(d - BORD)) / T, t = (q.t + a.t) / 2; let voisin = Math.min(t, 1 - t) * this.lg.l * 1.7; for (const o of this.pts) voisin = Math.min(voisin, Math.abs(o.t - t) * this.lg.l);
      let n = 'parfait', code = null; if (biais > 20 || sym > 20 || ecart > 22 || voisin < 88) n = 'bien'; if (voisin < 48) { n = 'rate'; code = 'serres'; } else if (biais > 52) { n = 'rate'; code = 'biais'; } else if (sym > 48) { n = 'rate'; code = 'inegal'; } else if (Math.min(d, a.d) < 14) { n = 'rate'; code = 'bord'; }
      this.J.note(n, p.x, p.y, code); if (n === 'rate') { this.J.blesser(5); this.sang.jaillir(p.x, p.y, 0.4); } this.b = { x: p.x, y: p.y }; this.point = { a: { ...a }, b: this.b, t, f: 0, q: n }; this.pts.push(this.point); this.fil--; this.phase = 'serre'; this.tens = 0; this.tient = false; Son.frotte(1.4); this.J.dire('Maintiens pour serrer, relâche à temps');
    }
    serrer() {
      this.tient = false; const v = this.tens, p = this.point, x = (p.a.x + p.b.x) / 2, y = (p.a.y + p.b.y) / 2; let n = 'parfait', code = null;
      if (v < 0.42) { n = 'rate'; code = 'lache'; } else if (v < 0.74) n = 'bien'; else if (v > 1.12) { n = 'rate'; code = 'etrangle'; } else if (v > 1) n = 'bien';
      p.f = D.borne(v, 0.15, 1); p.trop = v > 1.12; if (p.trop) { this.J.blesser(6); Son.sang(1); } else { this.J.soigner(n === 'parfait' ? 5 : 2); Son.tissu(1); } this.J.note(n, x, y, code); this.phase = null; this.J.dire('');
      const r = this.reste(); if (r.m < 10.5) { this.J.vie = Math.min(100, this.J.vie + 8); this.J.finir(true); } else if (this.fil <= 0) { this.J.faute('ouverte'); this.J.finir(false, 'ouverte'); }
    }
    maj(dt) {
      const J = this.J, r = this.reste(); this.rem.maj(dt * J.vit, J.t); this.dx = this.rem.dx; this.dy = this.rem.dy; if (this.rem.neuf) Son.vent();
      J.drain = 0.45 + r.moy * 0.045; this.goutte -= dt * (0.3 + r.m / 40); if (this.goutte < 0) { this.goutte = D.hasard(0.25, 0.7); const t = D.hasard(0.1, 0.9), w = this.ouverture(t); if (w > 9) { const p = this.lg.a(t); const s = this.J.vue.r ? -1 : 1; this.sang.perle(p.x + p.nx * w * 0.8 * s, p.y + p.ny * w * 0.8 * s, 0.5); } } this.sang.maj(dt);
      if (this.phase === 'serre' && this.tient) { this.tens += dt * J.vit * 0.95 * (0.75 + 0.5 * this.tens); this.point.f = D.borne(this.tens, 0, 1); if ((this.son = (this.son || 0) - dt) < 0) { this.son = 0.07; Son.tension(Math.min(1, this.tens)); } if (this.tens > 1.4) this.serrer(); }
      if (this.phase === 'passe' && !J.ptr.bas) this.phase = null;
    }
    dessine(x, J) {
      S.plaie(x, this.lg, (t) => { const w = this.ouverture(t); return [w, w]; }, { graine: 7 });
      for (const p of this.pts) this.fils(x, p, p === this.point && this.phase === 'serre');
      const q = J.ptr; if (!q.vu || J.etat !== 'jeu') return;
      if (this.phase === 'passe') { const a = this.a, d = D.dist(a.x, a.y, q.x, q.y), mx = (a.x + q.x) / 2, my = (a.y + q.y) / 2; D.ovale(x, a.x, a.y, 7, 7, '#7d1626'); x.setLineDash([10, 9]); D.trait(x, [[a.x, a.y], [mx, my], [q.x, q.y]], 5, 'rgba(40,18,28,.55)'); x.setLineDash([]); D.encre(x, [[a.x, a.y], [a.x + (a.x - q.x) * 0.3 - 30, a.y + (a.y - q.y) * 0.3 + 10], [a.x - 130, a.y + (a.y > 470 ? 120 : -120)]], 6, '#f4efe6', { deb: 0, fin: 0 }); }
      if (this.phase !== 'serre') { const an = this.phase === 'passe' ? Math.atan2(q.y - this.a.y, q.x - this.a.x) : (this.lg.proche(q.x, q.y).d > 0 ? -1.57 : 1.57), g = S.aiguille(x, q.x, q.y, an, 40); this.outil(x, J, g[0], g[1]); }
      else { const p = this.point; for (const s of [p.a, p.b]) { const u = s === p.a ? 1 : -1; D.trait(x, [[s.x, s.y], [(s.x + q.x) / 2 + u * 24, (s.y + q.y) / 2], [q.x, q.y]], 8, E); D.trait(x, [[s.x, s.y], [(s.x + q.x) / 2 + u * 24, (s.y + q.y) / 2], [q.x, q.y]], 4.5, '#f4efe6'); } this.outil(x, J, q.x, q.y); }
    }
    outil(x, J, X, Y) { S.sprite(x, 'porteaiguille', X, Y, 430, { ax: 0.44, ay: 0.97, rot: J.vue.r ? 1.0 : 2.55, ombre: 12 }); }
    fils(x, p, vif) {
      const k = 1 - p.f, l = this.lg.a(p.t), sg = p.a.c, ra = (q, c) => { const d = this.max * (1 - k) * 0.9 * c; return [q.x - l.nx * d, q.y - l.ny * d]; }, a = ra(p.a, sg), b = ra(p.b, -sg);
      if (p.trop) { x.fillStyle = 'rgba(255,246,238,.85)'; D.ovale(x, l.x, l.y, 46, 30, x.fillStyle, Math.atan2(l.ty, l.tx)); for (let i = -2; i <= 2; i++) if (i) D.encre(x, [[l.x + l.nx * i * 14, l.y + l.ny * i * 14], [l.x + l.nx * i * 30 + l.tx * 10, l.y + l.ny * i * 30 + l.ty * 10]], 4, E); }
      for (const q of [a, b]) { D.ovale(x, q[0], q[1], 9, 9, E); D.ovale(x, q[0], q[1], 5, 5, '#c23b44'); }
      if (vif) return; D.trait(x, [a, b], 10, E); D.trait(x, [a, b], 5.5, '#f4efe6'); const n = [a[0] * 0.8 + b[0] * 0.2, a[1] * 0.8 + b[1] * 0.2]; for (const s of [-1, 1]) { const v = [n[0] + l.tx * 26 * s + l.nx * 8 * sg, n[1] + l.ty * 26 * s + l.ny * 8 * sg]; D.trait(x, [n, v], 8, E); D.trait(x, [n, v], 4, '#f4efe6'); } D.ovale(x, n[0], n[1], 8.500, 8.500, E); D.ovale(x, n[0], n[1], 5, 5, '#f4efe6');
    }
  }
  exercice({
    vie: 88, limite: 65, etapes: [], debut: (J) => new Scene(J),
    erreurs: { serres: ['等', 'Points trop rapprochés : espace-les régulièrement.'], biais: ['直', 'Aiguille de travers : passe bien en face.'], inegal: ['対', 'Un côté plus long que l\'autre : la berge se décale.'], bord: ['縁', 'Trop près du bord : le fil déchire la peau.'], dedans: ['中', 'Piqué dans la plaie au lieu de la peau.'], traverse: ['対', 'L\'aiguille n\'a pas traversé la plaie.'], lache: ['緩', 'Fil trop lâche : la plaie bâille.'], etrangle: ['締', 'Fil trop serré : la peau blanchit et meurt.'], ouverte: ['縫', 'Plus de fil, et la plaie est encore ouverte.'] },
  });
})();
