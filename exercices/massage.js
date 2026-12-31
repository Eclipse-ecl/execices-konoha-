/* Massage cardiaque : bon endroit, bon rythme, bonne profondeur, puis deux insufflations. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, BUT = [752, 700], SERIE = 30;
  /* profondeur selon la durée de l'appui : un appui franc descend à 5 cm, insister casse une côte */
  const FOND = (h) => h < 0.09 ? 5.1 * Math.sin(1.571 * h / 0.09) : 5.1 + (h - 0.09) * 3.4;
  class Scene {
    constructor(J) { this.J = J; this.photo = KZ.Images.torse; this.l0 = 1500; this.haut0 = 2000; this.tourne = true; this.zone = [1120, 1000]; this.focus = { x: 750, y: 800 }; this.d = 0; this.n = 0; this.serie = 0; this.phase = 'place'; this.metro = 0; this.air = 0; this.gonfle = 0; }
    entre() { this.J.manuel = true; this.J.bpm = 0; this.J.phase = 0.9; this.J.dire('Place tes mains sur le torse'); }
    bas(p) {
      const J = this.J;
      if (this.phase === 'place') { const d = D.dist(p.x, p.y, ...BUT); if (d < 75 || d < 135) { this.m = [p.x, p.y]; J.note(d < 75 ? 'parfait' : 'bien', p.x, p.y, null, 3); this.phase = 'masse'; this.der = null; J.dire('Appuie et relâche en rythme'); Son.tissu(1); } else { J.note('rate', p.x, p.y, 'place', 2); J.blesser(7); if (d < 420) Son.os(); } return; }
      if (this.phase === 'masse') { if (this.d > 2.4) { this.plein = true; } this.appui = true; this.t0 = J.duree; this.r0 = performance.now(); } else if (this.phase === 'souffle') { this.appui = true; Son.inspire(); }
    }
    haut() {
      const J = this.J; if (!this.appui) return; this.appui = false;
      if (this.phase === 'masse') {
        const p = this.d = FOND(this.tenue()), it = this.der == null ? 0.55 : J.duree - this.der; this.der = J.duree; let n = 'parfait', code = null;
        if (p < 4.2) { n = 'rate'; code = 'faible'; } else if (p > 6.9) { n = 'rate'; code = 'cote'; } else if (p < 4.9 || p > 6.15) n = 'bien';
        if (n !== 'rate') { const [a, b, c, e] = J.aide ? [0.36, 0.46, 0.66, 0.95] : [0.4, 0.48, 0.63, 0.8]; if (it < a) { n = 'rate'; code = 'vite'; } else if (it > e) { n = 'rate'; code = 'lent'; } else if (it < b || it > c) n = 'bien'; } if (n === 'parfait' && this.plein) { n = 'bien'; J.faute('relache'); } this.plein = false;
        J.note(n, this.m[0], this.m[1] - 40, code); J.bpm = D.mix(J.bpm || 60 / it, 60 / it, 0.4); J.battre(n === 'rate' ? 0.4 : 1); if (code === 'cote') { Son.os(); J.blesser(8); } else J.soigner(n === 'parfait' ? 2.1 : n === 'bien' ? 1.6 : 0);
        this.n++; if (this.n >= this.combien()) { this.n = 0; this.phase = 'souffle'; this.reste = 2; J.dire('Maintiens pour souffler, regarde le thorax'); }
      } else if (this.phase === 'souffle') {
        const v = this.air; this.vide = true; let n = v > 0.8 && v < 1.04 ? 'parfait' : v > 0.6 && v < 1.18 ? 'bien' : 'rate'; J.note(n, BUT[0], BUT[1] - 150, v < 0.8 ? 'souffle' : n === 'rate' ? 'trop' : null, 2); if (n !== 'rate') J.soigner(6); else J.blesser(4);
        if (--this.reste <= 0) { this.serie++; J.etape(this.serie - 1); if (this.serie >= 2) { this.phase = 'repart'; this.fin = 0; J.dire(''); } else { this.phase = 'masse'; this.der = null; J.dire('Reprends tout de suite'); } }
      }
    }
    /* durée réelle de l'appui, même si l'écran est lent */
    tenue() { return Math.max(this.J.duree - this.t0, this.J.pause || this.J.gele ? 0 : (performance.now() - this.r0) / 1000); }
    combien() { return this.serie && this.J.aide ? 15 : SERIE; }
    maj(dt) {
      const J = this.J, a = this.appui; J.drain = this.phase === 'repart' ? 0 : J.aide ? 1.1 : 1.7; J.pale = D.mix(J.pale, 0.6, dt);
      if (this.phase === 'masse') { this.d = a ? FOND(this.tenue()) : Math.max(0, this.d - dt * 34); if (a && this.d > 7.4) this.haut(); const m = this.metro; this.metro = (m + dt * 110 / 60) % 1; if (this.metro < m && J.aide) Son.clic(); }
      else this.d = Math.max(0, this.d - dt * 34);
      if (this.phase === 'souffle') { if (a) { this.air += dt * 0.85 * J.vit; if (this.air > 1.35) this.haut(); } else this.air = Math.max(0, this.air - dt * 1.5); } else this.air = Math.max(0, this.air - dt * 1.5);
      if (this.phase === 'repart') { this.fin += dt; if (this.fin > 0.7 && J.manuel) { J.manuel = false; J.bpm = 72; J.pale = 0; J.vie = Math.min(100, J.vie + 15); Son.chakra(1); } if (this.fin > 2.6) J.finir(true); }
      if (J.bpm && this.phase === 'masse' && J.duree - (this.der || J.duree) > 1.4) J.bpm = 0;
    }
    peau() { const c = this.m || BUT; return { uDent: this.d * 0.05, uDentC: [c[0], c[1] + 30], uSouffle: this.air * 0.09, uCentre: [750, 760], uTaille: [1500, 2000] }; }
    dessine(x, J) {
      const q = J.ptr, r = J.vue.r ? -1.57 : 0;
      if (this.phase === 'place' && (q.vu || J.etat !== 'jeu')) this.mains(x, q.vu ? q.x : 1050, q.vu ? q.y : 1050, r, 1.04, 26);
      if (this.phase === 'masse') { const e = this.d / 6; if (J.aide) { const k = this.metro; x.lineWidth = 16 - 12 * k; x.strokeStyle = `rgba(255,246,234,${1 - k})`; x.beginPath(); x.arc(this.m[0], this.m[1], 170 + k * 130, 0, D.TAU); x.stroke(); } this.mains(x, this.m[0], this.m[1], r, 1.06 - 0.1 * e, 30 - 20 * e); const g = J.vue.r ? [this.m[0] - 60, this.m[1] - 330] : [this.m[0] + 330, this.m[1] - 60]; x.save(); x.translate(...g); x.rotate(r); S.arc(x, 0, 0, 92, this.d / 8, 4.9 / 8, 6.15 / 8, J.aide); S.texte(x, String(this.combien() - this.n), 0, 24, 62); x.restore(); }
      if (this.phase === 'souffle') { const g = J.vue.r ? [690, 380] : [1080, 640]; x.save(); x.translate(...g); x.rotate(r); S.arc(x, 0, 0, 92, this.air / 1.35, 0.8 / 1.35, 1.04 / 1.35, J.aide); S.texte(x, '息', 0, 26, 66); x.restore(); }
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
    vie: 58, limite: 80, etapes: ['一', '二'], debut: (J) => new Scene(J),
    erreurs: { place: ['胸', 'Mains mal placées : bas du sternum, jamais sur les côtes.'], faible: ['浅', 'Pas assez profond : le sang ne circule pas.'], cote: ['折', 'Trop profond : une côte a cassé.'], vite: ['速', 'Trop rapide : le coeur n\'a pas le temps de se remplir.'], lent: ['遅', 'Trop lent ou interrompu : garde 100 à 120 par minute.'], relache: ['緩', 'Laisse le thorax remonter entièrement.'], souffle: ['息', 'Insufflation trop courte : le thorax ne s\'est pas soulevé.'], trop: ['満', 'Trop d\'air : tu gonfles l\'estomac.'] },
  });
})();
