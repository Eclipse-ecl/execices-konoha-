/* Bandage : tirer la bande par-dessus le bras, bien recouvrir, ni lâche ni garrot. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, PAS = 62, L = 54, A = 0.44, B = 0.62, Z = 260;
  const T = [[0, 287, 623], [120, 304, 627], [240, 325, 625], [360, 344, 620], [480, 357, 615], [600, 367, 617], [720, 368, 629], [780, 330, 650]], bord = (X, j) => { X = D.borne(X, 0, 779); let i = 1; while (T[i][0] < X) i++; const a = T[i - 1], b = T[i]; return D.mix(a[j], b[j], (X - a[0]) / (b[0] - a[0])); };
  class Scene {
    constructor(J) { this.J = J; this.photo = KZ.Images.bras; this.tourne = true; this.zone = [1300, 700]; this.focus = { x: 680, y: 480 }; this.decale = 50; this.tours = []; this.total = J.aide ? 7 : 8; this.x0 = D.hasard(170, 215); this.bleu = 0; this.gonfle = 0; this.phase = 'tour'; this.tens = 0; this.pX = this.x0; this.sorti = 0; this.derive = D.hasard(-0.05, 0.05); this.fente = new S.Ligne([[300, 452], [400, 474], [520, 460]]); this.verif = false; }
    entre() { this.J.dire('Tire la bande par-dessus le bras'); }
    cible() { return this.x0 + this.tours.length * PAS; }
    bas(p) {
      const J = this.J; if (this.phase === 'tour') { if (p.y < 540) return; const X = this.cible(), d = p.x - X; this.X = p.x; this.ec = d; this.tire = true; Son.gaze(1); return; }
      if (this.phase === 'desserre') { const i = this.tours.findIndex((t) => Math.abs(t.X - p.x) < 40 && p.y > 300 && p.y < 660); if (i >= 0) { this.px = p.x; this.py = p.y; this.ti = this.pire(); this.tire = true; } return; }
      if (this.phase === 'agrafe') { const X = p.x, f = this.tours[this.tours.length - 1].X, d = Math.abs(X - f), pl = X > 285 && X < 540; const n = p.y < 340 || p.y > 640 || X > f + 60 || X < this.x0 ? 'rate' : pl ? 'rate' : d < 60 ? 'parfait' : 'bien'; J.note(n, X, p.y, pl ? 'plaie' : n === 'rate' ? 'hors' : null, 2); if (n === 'rate') return J.blesser(5); this.ag = [X, p.y]; Son.metal(1); this.sorti = 0.01; J.dire(''); }
    }
    pire() { let m = 0; this.tours.forEach((t, i) => { if (t.v > this.tours[m].v) m = i; }); return m; }
    haut() {
      const J = this.J, p = J.ptr; if (!this.tire) return; this.tire = false; if (this.phase === 'desserre') return; if (this.phase !== 'tour') return;
      const v = this.tens, X = this.X; if (p.y > bord(X, 1)) { this.tens = 0; return; } let n = 'parfait', code = null; const a = A + this.derive, b = B + this.derive;
      if (v < a - 0.12) { n = 'rate'; code = 'lache'; } else if (v > b + 0.13) { n = 'rate'; code = 'serre'; } else if (v < a || v > b) n = 'bien'; const e = Math.abs(this.ec); if (e > 40) { n = 'rate'; code = this.ec > 0 ? 'trou' : 'epais'; } else if (e > 20 && n === 'parfait') n = 'bien';
      J.note(n, X, bord(X, 1) - 20, code); if (n === 'rate') J.blesser(5); else J.soigner(1.5); this.tours.push({ X, v: (v - a) / (b - a), biais: D.borne((p.x - X) * 0.5, -26, 26) }); if (v > b) this.bleu += (v - b) * 1.7; this.tens = 0; Son.tissu(1.2); this.derive = D.hasard(-0.09, 0.09); if (!J.aide) this.derive *= 1.4;
      if (this.tours.length >= this.total) { this.phase = 'agrafe'; J.dire('Regarde la main, puis pose l\'attache'); this.gonfleA = J.duree + D.hasard(0.6, 1.2); }
    }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.7 + this.bleu * 1.6; if (this.bleu > 0.16) this.bleu = Math.min(1, this.bleu + dt * 0.022);
      if (this.phase === 'tour' && this.tire) { const h = bord(this.X, 1); this.tens = p.y < h ? D.borne((h - p.y) / Z, 0, 1.2) : 0; if (this.tens > 0 && (this.son = (this.son || 0) - dt) < 0) { this.son = 0.1; Son.tension(this.tens); } if (this.tens > 0.98) { J.note('rate', this.X, h, 'arrache'); J.blesser(8); this.bleu += 0.3; this.tire = false; this.tens = 0; } }
      /* le bras gonfle après coup : le bandage devient trop serré, il faut le relâcher avant de le fixer */
      if (this.phase === 'agrafe' && !this.sorti && !this.verif && J.duree > this.gonfleA) { this.verif = true; if (this.bleu > 0.14 || Math.random() < 0.6) { this.bleu = Math.max(this.bleu, 0.5); this.phase = 'desserre'; this.att = 0; Son.alerte(); J.dire('La main change de couleur'); } }
      if (this.phase === 'desserre') { this.att += dt; if (this.tire) { const d = Math.max(0, p.y - this.py); this.relache = D.borne(d / 190, 0, 1.3); if (this.relache > 1.16) { J.note('rate', p.x, p.y, 'defait'); J.blesser(6); this.tire = false; this.relache = 0; } else if (this.relache > 0.72) { this.ok = (this.ok || 0) + dt; if (this.ok > 0.45) { J.note(this.att < 5 ? 'parfait' : 'bien', p.x, p.y, null, 2.5); this.bleu = 0.02; this.tours.forEach((t) => { t.v = Math.min(t.v, 0.5); }); J.soigner(10); this.phase = 'agrafe'; this.tire = false; Son.tissu(1); J.dire('Pose l\'attache loin de la plaie'); } } else this.ok = 0; } }
      this.vb = D.mix(this.vb || 0, this.bleu, dt * 2.5); if (this.sorti) { this.sorti += dt; if (this.sorti > 0.8) { this.sorti = -99; J.etape(0); J.finir(true); } }
    }
    peau() { return { uCyan: D.borne((this.vb || 0) * 1.5, 0, 1), uCyanX: 0.46 }; }
    tour(x, t, i, al) {
      const h = bord(t.X + t.biais, 1), b = bord(t.X, 2), e = t.v > 1.25 ? 9 : t.v < 0 ? -7 : 0, l = L - (t.v > 1.25 ? 8 : 0), P = [[t.X - l, b + 1 - e, 1], [t.X - l + t.biais * 0.4 - 4, (h + b) / 2], [t.X - l + t.biais, h - 1 + e, 1], [t.X + t.biais, h - 11 + e], [t.X + l + t.biais, h - 1 + e, 1], [t.X + l + t.biais * 0.4 - 4, (h + b) / 2], [t.X + l, b + 1 - e, 1], [t.X, b + 11 - e]];
      x.save(); x.globalAlpha = al || 1; D.forme(x, P, '#fbf6ea'); x.save(); x.clip(); x.fillStyle = '#d3cbd6'; x.fillRect(t.X - 200, b - 62, 400, 90); x.fillStyle = 'rgba(190,180,196,.55)'; D.forme(x, [[t.X + l - 14, b, 1], [t.X + l + t.biais * 0.4 - 18, (h + b) / 2], [t.X + l + t.biais - 14, h, 1], [t.X + l + 40, h, 1], [t.X + l + 40, b, 1]], 'rgba(190,180,196,.55)'); x.strokeStyle = 'rgba(150,140,160,.5)'; x.lineWidth = 2; for (let k = -2; k < 3; k++) { x.beginPath(); x.moveTo(t.X + k * 20, b); x.quadraticCurveTo(t.X + k * 20 + t.biais * 0.4 - 4, (h + b) / 2, t.X + k * 20 + t.biais, h); x.stroke(); } x.restore(); D.trait(x, P, 5.5, E, true); if (t.v > 1.25) for (const s of [-1, 1]) D.encre(x, [[t.X + s * (l + 6), h + 20], [t.X + s * (l + 26), h + 44], [t.X + s * (l + 8), h + 70]], 6, '#a2394a'); if (t.v < 0) D.encre(x, [[t.X - 20, b - 8], [t.X, b + 14], [t.X + 26, b - 6]], 5, E); x.restore();
    }
    dessine(x, J) {
      if (this.tours.length < 5) { S.plaie(x, this.fente, (t) => { const w = 13 * Math.sin(Math.PI * t); return [w, w]; }, { reflet: 0, rougeur: 0.3 }); D.arrondi(x, 300, 398, 224, 146, 10); x.fillStyle = 'rgba(255,255,255,.94)'; x.fill(); x.lineWidth = 5; x.strokeStyle = E; x.stroke(); S.goutte && (x.fillStyle = 'rgba(190,30,44,.75)', S.goutte(x, 410, 470, 38, D.graine(4))); }
      if (J.aide && this.phase === 'tour' && !this.tours.length && J.etat === 'jeu') { const X = this.cible(); D.trait(x, [[X, bord(X, 2) + 30], [X, bord(X, 2) + 62]], 8, '#d9637a'); }
      this.tours.forEach((t, i) => this.tour(x, t, i)); const q = J.ptr;
      if (this.phase === 'tour' && this.tire) { const X = this.X, h = bord(X, 1), dessus = q.y < h, yh = Math.max(q.y, h); const bi = D.borne((q.x - X) * 0.5, -26, 26); x.save(); x.beginPath(); x.rect(0, yh - 8, 1500, 1000); x.clip(); this.tour(x, { X, v: 0.5, biais: bi }, 0); x.restore(); if (dessus) { const w = L * (1 - this.tens * 0.35), P = [[X - L + bi, h, 1], [q.x - w * 0.7, q.y, 1], [q.x + w * 0.7, q.y, 1], [X + L + bi, h, 1]]; D.forme(x, P, '#fffaf0'); D.trait(x, P, 5.5, E, true); for (let i = -1; i <= 1; i++) D.trait(x, [[X + bi + i * 26, h - 4], [q.x + i * 18, q.y + 6]], 2.5, 'rgba(150,140,160,.7)'); } }
      if (this.phase === 'tour' && (q.vu || J.etat !== 'jeu')) { const X = q.vu ? q.x : 230, Y = q.vu ? q.y : 740; S.sprite(x, 'rouleau', X, Y, 210, { rot: 1.57, ombre: 14 }); if (this.tire && q.y < bord(this.X, 1)) { if (J.aide) S.arc(x, X + 190, Math.max(150, Y), 66, this.tens, A + this.derive, B + this.derive); } }
      if (this.phase === 'agrafe' && !this.ag && q.vu) S.sprite(x, 'anneau', q.x, q.y, 74, { ombre: 10 }); if (this.ag) S.sprite(x, 'anneau', ...this.ag, 74, { ombre: 4 });
      if (this.phase === 'desserre' && this.tire && J.aide) S.arc(x, q.x + 150, q.y, 60, this.relache / 1.3, 0.72 / 1.3, 1.16 / 1.3);
    }
  }
  KZ.exercice({
    vie: 84, limite: 60, etapes: ['包'], debut: (J) => new Scene(J),
    erreurs: { lache: ['緩', 'Trop lâche : le bandage glissera.'], serre: ['締', 'Trop serré : le sang ne passe plus.'], arrache: ['裂', 'Bande tirée à fond : tu fais un garrot.'], trou: ['隙', 'Trou entre deux tours : recouvre la moitié du précédent.'], epais: ['重', 'Tours empilés au même endroit.'], plaie: ['傷', 'Attache posée sur la plaie.'], hors: ['外', 'Attache posée hors du bandage.'], defait: ['解', 'Bandage défait en voulant le desserrer.'] },
  });
})();
