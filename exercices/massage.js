/* Massage cardiaque : garder le rythme sans métronome, doser l'appui selon le thorax, suivre le corps qui glisse.
   Le coeur ne repart que si le massage a été assez bon. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, BUT = [752, 700], SERIE = 30, REPART = 70, REPARTX = 50;
  /* profondeur selon la durée de l'appui : un appui franc descend à 5 cm, insister casse une côte */
  const FOND = (h) => h < 0.09 ? 5.1 * Math.sin(1.571 * h / 0.09) : 5.1 + (h - 0.09) * 6;
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.torse; this.l0 = 1500; this.haut0 = 2000; this.tourne = true; this.zone = [1120, 1000]; this.focus = { x: 750, y: 800 }; this.d = 0; this.n = 0; this.serie = 0; this.phase = 'place'; this.metro = 0; this.guide = 1; this.air = 0; this.repere = 0;
      /* thorax souple, normal ou raide : le même appui ne descend pas pareil, l'aiguille le montre */
      this.raide = D.choix([0.82, 1, 1.35]); this.debit = D.hasard(0.72, 1.05); this.dx = this.dy = 0; this.ou = [0, 0]; this.prevoir();
    }
    entre() { this.J.manuel = true; this.J.bpm = 0; this.J.phase = 0.9; this.J.dire('Place tes mains sur le torse'); }
    /* le corps glisse deux fois par série, trois fois en expert, jamais au même moment */
    prevoir() { this.glisses = (this.J.aide ? [[8, 14], [19, 26]] : [[6, 10], [13, 18], [21, 27]]).map((v) => Math.round(D.hasard(...v))); }
    /* les bras fatiguent en fin de série : il faut appuyer un peu plus longtemps */
    effort() { return this.raide * (1 + 0.4 * Math.max(0, this.n - 14) / 15); }
    glisser() { let n; do n = [D.hasard(-115, 115), D.hasard(-95, 95)]; while (Math.hypot(n[0] - this.ou[0], n[1] - this.ou[1]) < 135); this.ou = n; this.grace = true; this.tg = this.J.duree; this.J.secousse = 0.8; Son.tissu(1.6); Son.vent(); this.J.dire('Le corps a glissé : replace tes mains'); this.rappel = 2.2; }
    bas(p) {
      const J = this.J;
      if (this.phase === 'place') { const d = D.dist(p.x, p.y, ...BUT); if (d < 130) { this.m = [p.x, p.y]; J.note(d < 75 ? 'parfait' : 'bien', p.x, p.y, null, 3); this.phase = 'masse'; this.der = null; J.dire('Appuie et relâche en rythme'); Son.tissu(1); } else { J.note('rate', p.x, p.y, 'place', 2); J.blesser(7); if (d < 420) Son.os(); } return; }
      if (this.phase === 'masse') { this.plein = this.d > 2.4; this.m = [p.x, p.y]; this.appui = true; this.t0 = J.duree; this.r0 = performance.now(); } else if (this.phase === 'souffle') { this.appui = true; Son.inspire(); }
    }
    haut() {
      const J = this.J; if (!this.appui) return; this.appui = false;
      if (this.phase === 'masse') {
        const p = this.d = FOND(this.tenue() / this.effort()), it = this.der == null ? 0.55 : J.duree - this.der, loin = D.dist(...this.m, ...BUT), doux = J.duree - (this.tg == null ? -9 : this.tg), [L1, L2] = J.aide ? [75, 130] : [60, 110]; if (loin > L2 && doux < (J.aide ? 0.95 : 0.8)) return; this.der = J.duree; let n = 'parfait', code = null;
        if (loin > L2) { n = 'rate'; code = 'place'; } else if (p < 4.4) { n = 'rate'; code = 'faible'; } else if (p > 6.6) { n = 'rate'; code = 'cote'; } else if (p < 4.85 || p > 6.05 || loin > L1) n = 'bien';
        /* 100 à 120 appuis par minute : 0,50 à 0,60 s entre deux */
        if (n !== 'rate') { const [a, b, c, e] = J.aide ? [0.44, 0.49, 0.61, 0.7] : [0.45, 0.495, 0.605, 0.67]; if (it < a) { n = 'rate'; code = 'vite'; } else if (it > e && !(this.grace && it < 1.4)) { n = 'rate'; code = 'lent'; } else if (it < b || it > c) n = 'bien'; }
        if (loin <= L2) this.grace = false; if (n === 'parfait' && this.plein && !this.grace) { n = 'bien'; J.faute('relache'); } this.plein = false;
        J.note(n, this.m[0], this.m[1] - 40, code); J.bpm = D.mix(J.bpm || 60 / it, 60 / it, 0.4); J.battre(n === 'rate' ? 0.4 : 1); if (code === 'cote') { Son.os(); J.blesser(9); } else if (code === 'place') { J.blesser(5); if (J.aide) this.repere = 1.6; } else J.soigner(n === 'parfait' ? 1.9 : n === 'bien' ? 1 : 0);
        /* le métronome se tait après dix appuis et revient un instant si le rythme se perd */
        if (code === 'vite' || code === 'lent') this.secours = 5; else if (this.secours) this.secours--;
        this.n++; if (this.glisses.includes(this.n)) this.glisser();
        if (this.n >= SERIE) { this.n = 0; this.phase = 'souffle'; this.reste = 2; this.rappel = 0; J.dire('Maintiens pour souffler, regarde le thorax'); }
      } else if (this.phase === 'souffle') {
        const v = this.air; let n = v > 0.82 && v < 1.02 ? 'parfait' : v > 0.66 && v < 1.13 ? 'bien' : 'rate'; J.note(n, BUT[0], BUT[1] - 150, v < 0.82 ? 'souffle' : n === 'rate' ? 'trop' : null, 2); if (n !== 'rate') J.soigner(n === 'parfait' ? 6 : 4); else J.blesser(5);
        if (--this.reste <= 0) {
          this.serie++; if (this.serie <= 2) J.etape(this.serie - 1); this.prevoir(); this.debit = D.hasard(0.72, 1.05);
          if (this.serie >= 2 && J.vie >= (J.aide ? REPART : REPARTX)) { this.phase = 'repart'; this.fin = 0; J.dire(''); } else { this.phase = 'masse'; this.der = null; J.dire(this.serie >= 2 ? 'Le coeur ne repart pas encore : continue' : 'Reprends tout de suite'); if (this.serie >= 2) Son.plat(); }
        }
      }
    }
    /* durée réelle de l'appui, même si l'écran est lent */
    tenue() { return Math.max(this.J.duree - this.t0, this.J.pause || this.J.gele ? 0 : (performance.now() - this.r0) / 1000); }
    maj(dt) {
      const J = this.J, a = this.appui; J.drain = this.phase === 'repart' ? 0 : J.aide ? 2.4 : 2; J.pale = D.mix(J.pale, D.borne((95 - J.vie) / 60, 0.1, 0.7), dt);
      this.dx = D.mix(this.dx, this.ou[0], Math.min(1, dt * 7)); this.dy = D.mix(this.dy, this.ou[1], Math.min(1, dt * 7)); this.repere = Math.max(0, this.repere - dt); if (this.rappel > 0 && (this.rappel -= dt) <= 0 && this.phase === 'masse') J.dire('Garde le rythme');
      if (this.phase === 'masse') { this.d = a ? FOND(this.tenue() / this.effort()) : Math.max(0, this.d - dt * 34); if (a && this.d > 7.4) this.haut(); const m = this.metro; this.metro = (m + dt * 110 / 60) % 1; const v = J.aide && (this.secours || (!this.serie && this.n < 10)) ? 1 : 0; this.guide = D.mix(this.guide, v, Math.min(1, dt * 4)); if (this.metro < m && v) Son.clic(); }
      else this.d = Math.max(0, this.d - dt * 34);
      if (this.phase === 'souffle') { if (a) { this.air += dt * this.debit * J.vit; if (this.air > 1.35) this.haut(); } else this.air = Math.max(0, this.air - dt * 1.5); } else this.air = Math.max(0, this.air - dt * 1.5);
      if (this.phase === 'repart') { this.fin += dt; if (this.fin > 0.7 && J.manuel) { J.manuel = false; J.bpm = 72; J.pale = 0; J.vie = Math.min(100, J.vie + 15); Son.chakra(1); } if (this.fin > 2.6) J.finir(true); }
      if (J.bpm && this.phase === 'masse' && J.duree - (this.der || J.duree) > 1.4) J.bpm = 0;
    }
    peau() { const c = this.m || BUT; return { uDent: this.d * 0.05, uDentC: [c[0], c[1] + 30], uSouffle: this.air * 0.09, uCentre: [750, 760], uTaille: [1500, 2000] }; }
    dessine(x, J) {
      const q = J.ptr, r = J.vue.r ? -1.57 : 0;
      if (this.phase === 'place' && (q.vu || J.etat !== 'jeu')) this.mains(x, q.vu ? q.x : 1050, q.vu ? q.y : 1050, r, 1.04, 26);
      if (this.phase === 'masse') {
        const e = this.d / 6, M = this.appui ? this.m : [q.x, q.y], k = this.metro; if (this.guide > 0.03) { x.lineWidth = 16 - 12 * k; x.strokeStyle = `rgba(255,246,234,${(1 - k) * this.guide})`; x.beginPath(); x.arc(BUT[0], BUT[1], 170 + k * 130, 0, D.TAU); x.stroke(); }
        this.mains(x, M[0], M[1], r, 1.06 - 0.1 * e, 30 - 20 * e); if (this.repere > 0) S.viseur(x, BUT[0], BUT[1], 60, '#ffd9a0', Math.min(1, this.repere));
        const g = J.vue.r ? [BUT[0] - 60, BUT[1] - 330] : [BUT[0] + 330, BUT[1] - 60]; x.save(); x.translate(...g); x.rotate(r); S.arc(x, 0, 0, 92, this.d / 8, 4.85 / 8, 6.05 / 8, J.aide); S.texte(x, String(SERIE - this.n), 0, 24, 62); x.restore();
      }
      if (this.phase === 'souffle') { const g = J.vue.r ? [690, 380] : [1080, 640]; x.save(); x.translate(...g); x.rotate(r); S.arc(x, 0, 0, 92, this.air / 1.35, 0.82 / 1.35, 1.02 / 1.35, J.aide); S.texte(x, '息', 0, 26, 66); x.restore(); }
      if (this.phase === 'repart') S.chakra(x, 752, 700, 200 + 26 * Math.exp(-J.phase * 5), J.t, '#6dffb0', D.borne(this.fin - 0.5, 0, 1) * 0.8);
    }
    mains(x, X, Y, r, e, o) {
      /* les manches continuent hors de l'écran, vers le soignant */
      S.sprite(x, 'mains', X, Y, 760 * e, { ax: 0.5, ay: 0.36, rot: r, ombre: o }); const h = 760 * e, w = h * 560 / 825, P = (u, v) => [(u / 468 - 0.5) * w, (v / 690 - 0.36) * h]; x.save(); x.translate(X, Y); x.rotate(r);
      for (const [a, da, b, db] of [[P(1, 686), [-28, 102], P(161, 686), [-14, 60]], [P(466, 686), [27, 100], P(307, 686), [15, 60]]]) { const l = h * 1.9, t = (p, d) => { const n = Math.hypot(...d); return [p[0] + d[0] / n * l, p[1] + d[1] / n * l]; }, a2 = t(a, da), b2 = t(b, db), m = (u) => [D.mix(b[0], a[0], u), D.mix(b[1], a[1], u)], m2 = (u) => [D.mix(b2[0], a2[0], u), D.mix(b2[1], a2[1], u)]; const pol = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); }; const om = o / Math.SQRT2; pol([a, b, b2, a2].map((p) => [p[0] + om, p[1] + om]), 'rgba(36,18,28,.3)'); pol([a, b, b2, a2], '#dfe3f5'); pol([b, m(0.3), m2(0.36), b2], '#c0cdec'); D.trait(x, [a, a2], 4.5, KZ.ENCRE); D.trait(x, [b, b2], 4.5, KZ.ENCRE); }
      x.restore(); S.sprite(x, 'mains', X, Y, 760 * e, { ax: 0.5, ay: 0.36, rot: r });
    }
  }
  KZ.exercice({
    vie: 55, limite: 100, etapes: ['一', '二'], debut: (J) => new Scene(J),
    erreurs: { place: ['胸', 'Mains mal placées : bas du sternum, jamais sur les côtes.'], faible: ['浅', 'Pas assez profond : appuie un peu plus longtemps.'], cote: ['折', 'Trop profond : une côte a cassé. Relâche plus vite.'], vite: ['速', 'Trop rapide : le coeur n\'a pas le temps de se remplir.'], lent: ['遅', 'Trop lent ou interrompu : garde 100 à 120 par minute.'], relache: ['緩', 'Laisse le thorax remonter entièrement.'], souffle: ['息', 'Insufflation trop courte : le thorax ne s\'est pas soulevé.'], trop: ['満', 'Trop d\'air : tu gonfles l\'estomac.'] },
  });
})();
