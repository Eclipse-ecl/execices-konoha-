/* Bandage : passer le rouleau par-dessus le bras, tirer jusqu'à la bonne tension, puis surveiller la main. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, PAS = 62, L = 54, A = 0.4, B = 0.66, Z = 250;
  const T = [[0, 287, 623], [120, 304, 627], [240, 325, 625], [360, 344, 620], [480, 357, 615], [600, 367, 617], [720, 368, 629], [780, 330, 650]], bord = (X, j) => { X = D.borne(X, 0, 779); let i = 1; while (T[i][0] < X) i++; const a = T[i - 1], b = T[i]; return D.mix(a[j], b[j], (X - a[0]) / (b[0] - a[0])); };
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.bras; this.tourne = true; this.zone = [1200, 720]; this.focus = { x: 715, y: 455 }; this.tours = []; this.total = J.aide ? 7 : 8; this.x0 = D.hasard(225, 255); this.bleu = 0; this.phase = 'tour'; this.tens = 0; this.oisif = 0; this.vole = 1; this.derive = 0; this.fente = new S.Ligne([[300, 452], [400, 474], [500, 460]]); this.gare(); this.r = [...this.pose];
    }
    entre() { this.J.dire('Attrape le rouleau et passe-le par-dessus le bras'); }
    cible() { return this.x0 + this.tours.length * PAS; }
    /* le rouleau attend à côté du bras ; en expert, c'est à toi de le décaler */
    gare() { const X = this.J.aide || !this.tours.length ? this.cible() : this.tours[this.tours.length - 1].X; this.pose = [X, bord(X, 2) + 92]; }
    serres() { return [A + this.derive - (this.J.aide ? 0.02 : -0.03), B + this.derive + (this.J.aide ? 0.02 : -0.03)]; }
    bas(p) {
      const J = this.J, T = J.tol;
      if (this.phase === 'tour') { if (D.dist(p.x, p.y, ...this.pose) > 150 * T && !(p.y > bord(p.x, 2) - 30 && Math.abs(p.x - this.pose[0]) < 130 * T)) return; this.g = [this.pose[0] - p.x, this.pose[1] - p.y]; this.tire = true; this.Xb = null; this.oisif = 0; Son.gaze(1); return; }
      if (this.phase === 'desserre') {
        if (p.y < bord(p.x, 1) - 90 || p.y > bord(p.x, 2) + 90) return; let i = 0; this.tours.forEach((t, n) => { if (Math.abs(t.X - p.x) < Math.abs(this.tours[i].X - p.x)) i = n; }); if (Math.abs(this.tours[i].X - p.x) > 90) return;
        if (Math.abs(this.tours[this.ti].X - p.x) < 50 * T) { this.p0 = [p.x, p.y]; this.tire = true; this.lache = 1; Son.gaze(1); } else { J.note('rate', p.x, p.y, 'autre'); J.blesser(3); } return;
      }
      if (this.phase === 'agrafe') { const X = p.x, f = this.tours[this.tours.length - 1].X, d = Math.abs(X - f), pl = X > 290 && X < 515 && p.y > 390 && p.y < 550, n = p.y < bord(X, 1) - 30 || p.y > bord(X, 2) + 30 || X > f + 80 || X < this.x0 - 60 ? 'hors' : pl ? 'plaie' : null; J.note(n ? 'rate' : d < 85 ? 'parfait' : 'bien', X, p.y, n, 2); if (n) return J.blesser(5); this.ag = [X, p.y]; Son.metal(1); this.sorti = 0.01; J.dire(''); }
    }
    haut() {
      const J = this.J; if (!this.tire) return; this.tire = false;
      if (this.phase === 'desserre') { const v = this.lache, t = this.tours[this.ti]; if (v > B) { this.lache = 1; return; } if (v < A - 0.16) { J.note('rate', t.X, 460, 'defait'); J.blesser(6); this.lache = 1; return; } J.note(this.att < 7 && v > A - 0.04 ? 'parfait' : 'bien', t.X, 440, null, 2.5); t.v = 0.5; this.bleu = 0; J.soigner(10); this.phase = 'agrafe'; Son.tissu(1); J.dire('Pose l\'attache au bout de la bande'); return; }
      if (this.phase !== 'tour') return; const v = this.tens, X = this.Xb; this.tens = 0; if (X == null || this.r[1] > bord(this.r[0], 1) - 6 || v < 0.06) { J.dire('Va jusqu\'à l\'autre côté du bras, sans lâcher'); return; }
      const [a, b] = this.serres(), biais = D.borne(this.r[0] - X, -44, 44), ec = X + biais / 2 - this.cible(), e = Math.abs(ec), T = J.tol; let n = 'parfait', code = null;
      if (v < a - 0.13) { n = 'rate'; code = 'lache'; } else if (v > b + 0.13) { n = 'rate'; code = 'serre'; } else if (v < a || v > b) n = 'bien'; if (e > 36 * T) { n = 'rate'; code = ec > 0 ? 'trou' : 'epais'; } else if (e > 20 * T && n === 'parfait') n = 'bien';
      J.note(n, X, bord(X, 1) + 60, code); if (n === 'rate') J.blesser(5); else J.soigner(1.8); this.tours.push({ X, v: v > b + 0.13 ? 1.6 : v < a - 0.13 ? -0.3 : 0.5, biais }); if (v > b) this.bleu += (v - b) * 1.7; Son.tissu(1.2); this.derive = J.aide ? D.hasard(-0.05, 0.05) : D.hasard(-0.13, 0.13); this.vole = 0; this.de = [...this.r];
      if (this.tours.length >= this.total) { this.phase = 'attend'; this.att = D.hasard(0.7, 1.3); J.dire('Regarde la main'); } else { this.gare(); J.dire(J.aide && this.tours.length === 1 ? 'Recommence en suivant les pointillés' : 'Tour ' + (this.tours.length + 1) + ' sur ' + this.total); }
    }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.7 + this.bleu * 1.6; if (this.bleu > 0.16) this.bleu = Math.min(1, this.bleu + dt * 0.02); this.vole = Math.min(1, this.vole + dt * 3); this.oisif += dt;
      if (this.phase === 'tour') {
        if (this.tire) {
          this.r = [p.x + this.g[0], p.y + this.g[1]]; const [X, Y] = this.r, h = bord(X, 1); if (Y > bord(X, 2) + 34) this.Xb = null; else if (this.Xb == null) { this.Xb = X; if (J.aide && !this.tours.length) J.dire('Continue jusqu\'à l\'autre côté du bras'); }
          const v = Y < h ? D.borne((h - Y) / Z, 0, 1.2) : 0; if (v > 0 && !this.tens && J.aide && this.tours.length < 2) J.dire('Tire encore : lâche quand l\'aiguille est dans le vert'); this.tens = v; if (v > 0 && (this.son = (this.son || 0) - dt) < 0) { this.son = 0.1; Son.tension(v); }
          if (v > 1.05) { J.note('rate', X, h, 'arrache'); J.blesser(8); this.bleu += 0.2; this.tire = false; this.tens = 0; }
        } else { /* le rouleau passe sous le bras et revient de l'autre côté */ const u = this.vole; this.r = this.de && u < 1 ? (u < 0.45 ? [this.de[0], D.mix(this.de[1], bord(this.de[0], 1) + 40, u / 0.45)] : [this.pose[0], D.mix(bord(this.pose[0], 2) - 40, this.pose[1], (u - 0.45) / 0.55)]) : [...this.pose]; }
      }
      /* le bras gonfle après coup : un tour devient trop serré */
      if (this.phase === 'attend' && (this.att -= dt) < 0) { const t = this.tours.findIndex((t) => t.v > 1.25); if (t >= 0 || this.bleu > 0.14 || Math.random() < 0.6) { this.ti = t >= 0 ? t : 1 + Math.floor(Math.random() * (this.tours.length - 2)); for (const o of this.tours) o.v = Math.min(o.v, 0.5); this.tours[this.ti].v = 1.6; this.bleu = Math.max(this.bleu, 0.5); this.phase = 'desserre'; this.att = 0; this.lache = 1; Son.alerte(); J.dire('La main bleuit : desserre le tour qui pince la peau'); } else { this.phase = 'agrafe'; J.dire('Pose l\'attache au bout de la bande'); } }
      if (this.phase === 'desserre') { this.att += dt; if (this.tire) this.lache = Math.max(0, 1 - D.dist(p.x, p.y, ...this.p0) / 260); }
      this.vb = D.mix(this.vb || 0, this.bleu, Math.min(1, dt * 2.5)); if (this.sorti) { this.sorti += dt; if (this.sorti > 0.8) { this.sorti = -99; J.etape(0); J.finir(true); } }
    }
    peau() { return { uCyan: D.borne((this.vb || 0) * 1.7, 0, 1), uCyanX: 0.46 }; }
    tour(x, t, i, al) {
      const h = bord(t.X + t.biais, 1), b = bord(t.X, 2), e = t.v > 1.25 ? 9 : t.v < 0 ? -7 : 0, l = L - (t.v > 1.25 ? 8 : 0), P = [[t.X - l, b + 1 - e, 1], [t.X - l + t.biais * 0.4 - 4, (h + b) / 2], [t.X - l + t.biais, h - 1 + e, 1], [t.X + t.biais, h - 11 + e], [t.X + l + t.biais, h - 1 + e, 1], [t.X + l + t.biais * 0.4 - 4, (h + b) / 2], [t.X + l, b + 1 - e, 1], [t.X, b + 11 - e]];
      x.save(); x.globalAlpha = al || 1; D.forme(x, P, '#fbf6ea'); x.save(); x.clip(); x.fillStyle = '#d3cbd6'; x.fillRect(t.X - 200, b - 62, 400, 90); x.fillStyle = 'rgba(190,180,196,.55)'; D.forme(x, [[t.X + l - 14, b, 1], [t.X + l + t.biais * 0.4 - 18, (h + b) / 2], [t.X + l + t.biais - 14, h, 1], [t.X + l + 40, h, 1], [t.X + l + 40, b, 1]], 'rgba(190,180,196,.55)'); x.strokeStyle = 'rgba(150,140,160,.5)'; x.lineWidth = 2; for (let k = -2; k < 3; k++) { x.beginPath(); x.moveTo(t.X + k * 20, b); x.quadraticCurveTo(t.X + k * 20 + t.biais * 0.4 - 4, (h + b) / 2, t.X + k * 20 + t.biais, h); x.stroke(); } x.restore(); D.trait(x, P, 5.5, E, true); if (t.v > 1.25) for (const s of [-1, 1]) D.encre(x, [[t.X + s * (l + 6), h + 20], [t.X + s * (l + 26), h + 44], [t.X + s * (l + 8), h + 70]], 6, '#a2394a'); if (t.v < 0) D.encre(x, [[t.X - 20, b - 8], [t.X, b + 14], [t.X + 26, b - 6]], 5, E); x.restore();
    }
    /* trace du prochain tour, en pointillés */
    trace(x, X) { x.save(); x.lineCap = 'butt'; for (const [w, c] of [[9, 'rgba(255,250,240,.9)'], [5, '#d9637a']]) { x.lineWidth = w; x.strokeStyle = c; x.setLineDash([20, 13]); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X + s * L, bord(X, 2) + 6); x.lineTo(X + s * L, bord(X, 1) - 6); x.stroke(); } } x.restore(); }
    bande(x, r, X, tens) {
      const h = bord(X, 1), bi = D.borne(r[0] - X, -44, 44), dessus = r[1] < h; x.save(); x.beginPath(); x.rect(0, Math.max(r[1], h) - 8, 1500, 1000); x.clip(); this.tour(x, { X, v: 0.5, biais: bi }); x.restore(); if (!dessus) return;
      const w = L * (1 - tens * 0.35), P = [[X - L + bi, h, 1], [r[0] - w * 0.7, r[1], 1], [r[0] + w * 0.7, r[1], 1], [X + L + bi, h, 1]]; D.forme(x, P, D.fondre('#fffaf0', '#f0a8a0', D.borne((tens - 0.7) * 3, 0, 1))); D.trait(x, P, 5.5, E, true); for (let i = -1; i <= 1; i++) D.trait(x, [[X + bi + i * 26, h - 4], [r[0] + i * 18, r[1] + 6]], 2.5, 'rgba(150,140,160,.7)');
    }
    dessine(x, J) {
      const jeu = J.etat === 'jeu', po = J.portrait, q = J.ptr;
      S.plaie(x, this.fente, (t) => { const w = 13 * Math.sin(Math.PI * t); return [w, w]; }, { reflet: 0, rougeur: 0.3 }); D.arrondi(x, 292, 398, 220, 146, 10); x.fillStyle = 'rgba(255,255,255,.94)'; x.fill(); x.lineWidth = 5; x.strokeStyle = E; x.stroke(); x.fillStyle = 'rgba(190,30,44,.75)'; S.goutte(x, 402, 470, 38, D.graine(4));
      this.tours.forEach((t) => this.tour(x, t)); if (J.aide && this.tours.length > 3) D.ovale(x, 402, 470, 44, 30, 'rgba(200,60,70,.28)');
      if (this.phase === 'tour') {
        if (J.aide && jeu && this.vole >= 1) this.trace(x, this.cible());
        /* démonstration : un rouleau fantôme fait le geste tant que personne n'a commencé */
        if (J.aide && jeu && !this.tire && !this.tours.length) { const u = (this.oisif % 2.2) / 1.7, X = this.pose[0]; if (u < 1) { const Y = D.mix(this.pose[1], bord(X, 1) - 0.5 * Z, D.doux(u)); x.save(); x.globalAlpha = 0.5 * Math.min(1, (1 - u) * 5); if (Y < bord(X, 2)) this.bande(x, [X, Y], X, 0); S.sprite(x, 'rouleau', X, Y, 190, { rot: 1.57 }); x.restore(); } }
        if (this.tire && this.Xb != null) this.bande(x, this.r, this.Xb, this.tens); const u = this.vole, cache = !this.tire && u < 1 ? D.borne(Math.abs(u - 0.45) * 5, 0, 1) : 1; x.save(); x.globalAlpha = cache; S.sprite(x, 'rouleau', ...this.r, 210, { rot: 1.57, ombre: 14 }); x.restore();
        if (jeu && !this.tire && J.aide && u >= 1) S.viseur(x, this.r[0], this.r[1], 92 + 9 * Math.sin(J.t * 5), '#ffd9a0');
        if (this.tire && this.tens > 0 && J.aide) { const [a, b] = this.serres(), R = po ? 104 : 70; this.jauge(x, this.r[0] + (po ? 236 : 210), Math.max(po ? 210 : 120, bord(this.r[0], 1) - 40), R, this.tens / 1.1, a / 1.1, b / 1.1); }
      }
      if (this.phase === 'desserre') { /* le tour qui pince : bande tendue, peau rouge et plissée de chaque côté */
        const t = this.tours[this.ti], k = this.lache, b0 = 0.5 + 0.5 * Math.sin(J.t * 7); this.tour(x, { ...t, v: k > B ? 1.6 : 0.5 }); if (k > B) for (const s of [-1, 1]) { D.encre(x, [[t.X + s * 50, bord(t.X, 1) + 8], [t.X + s * 34, 420], [t.X + s * 32, 500], [t.X + s * 50, bord(t.X, 2) - 8]], 12, '#c2303f'); for (const y of [380, 465, 550]) D.encre(x, [[t.X + s * 88, y - 12], [t.X + s * 56, y], [t.X + s * 88, y + 12]], 7, '#c2303f'); } if (J.aide && k > B) { x.fillStyle = `rgba(214,60,70,${0.12 + 0.16 * b0})`; x.fillRect(t.X - 44, bord(t.X, 1) + 8, 88, bord(t.X, 2) - bord(t.X, 1) - 16); }
        if (J.aide && this.att > 5 && !this.tire) S.viseur(x, t.X, 465, 96 + 10 * Math.sin(J.t * 6), '#ffd9a0'); if (this.tire && J.aide) this.jauge(x, t.X + (po ? 236 : 210), 300, po ? 104 : 70, this.lache, A - 0.16, B);
      }
      if (this.phase === 'agrafe' && jeu && !this.ag) S.sprite(x, 'anneau', q.doigt || !q.vu ? this.tours[this.tours.length - 1].X : q.x, q.doigt || !q.vu ? (J.portrait ? 745 : 235) + 8 * Math.sin(J.t * 5) : q.y, 90, { ombre: 10 }); if (this.ag) S.sprite(x, 'anneau', ...this.ag, 90, { ombre: 4 });
    }
    jauge(x, X, Y, R, v, a, b) { x.save(); x.translate(X, Y); if (this.J.vue.r) x.rotate(-1.57); S.arc(x, 0, 0, R, v, a, b); x.restore(); }
  }
  KZ.exercice({
    vie: 84, limite: 60, etapes: ['包'], debut: (J) => new Scene(J),
    erreurs: { lache: ['緩', 'Trop lâche : le bandage glissera. Tire un peu plus.'], serre: ['締', 'Trop serré : le sang ne passe plus. Tire un peu moins.'], arrache: ['裂', 'Bande tirée à fond : tu fais un garrot.'], trou: ['隙', 'Trou entre deux tours : recouvre la moitié du précédent.'], epais: ['重', 'Tours empilés au même endroit.'], autre: ['違', 'Ce tour va bien : cherche celui qui pince la peau.'], plaie: ['傷', 'Attache posée sur la plaie.'], hors: ['外', 'Attache posée hors du bandage.'], defait: ['解', 'Bandage défait : desserre un peu moins.'] },
  });
})();
