/* Voies respiratoires : descendre la pince sans toucher les parois, saisir, ressortir. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, PORT = 1.25, RAY = 0.66, COUL = ['#f7a8a0', '#ef8a88', '#e06a70', '#c84a58', '#a93247', '#872338', '#651829', '#450f1e', '#2a0913', '#150409'];
  class Scene {
    constructor(J) {
      this.J = J; this.g = D.hasard(0, 9); this.z = 0; this.n = 0; this.total = J.aide ? 2 : 3; this.fond = 6.4 + D.hasard(0, 1); this.prise = false; this.anneau = 0; this.serre = 0; this.sp = D.hasard(3.4, 5); this.contact = 0; this.sorte = D.melange(['dent', 'caillou', 'eclat', 'bois']); this.focus = { x: 750, y: 500 }; this.relatif = true;
    }
    entre() { this.J.dire('Maintiens pour avancer, reste au centre'); }
    axe(z) { const a = Math.min(1, z / 2.5); return [(Math.sin(z * 0.62 + this.g) * 0.4 + Math.sin(z * 1.21 + this.g * 2) * 0.14) * a, (Math.cos(z * 0.53 + this.g * 1.7) * 0.32 + Math.sin(z * 1.05 + this.g) * 0.12) * a]; }
    m() { return Math.min(this.J.w, this.J.h) * 0.56; }
    /* centre et rayon du passage à la profondeur d devant l'oeil */
    cercle(d) { const J = this.J, m = this.m(), a = this.axe(this.z + d), b = this.axe(this.z), u = m / d; return [J.w / 2 + J.sx0 + (a[0] - b[0] * 0.75) * u, J.h / 2 + 10 + J.sy0 + (a[1] - b[1] * 0.75) * u, RAY * u * (1 - 0.36 * this.serre) * (1 + 0.05 * Math.sin((this.z + d) * 3.1))]; }
    marge() { const c = this.cercle(PORT), p = this.J.ptr, r = (this.prise ? 0.13 : 0.07) * this.m(); return (c[2] - D.dist(p.sx, p.sy, c[0], c[1]) - r) / this.m(); }
    haut() {} bas() { if (!this.prise && this.fond - this.z < 0.16) { const J = this.J, c = this.cercle(PORT), d = D.dist(J.ptr.sx, J.ptr.sy, c[0], c[1]) / this.m(); if (d < 0.2) { this.prise = true; this.marque(d < 0.1 ? 'parfait' : 'bien', null, 2); Son.metal(1); J.dire('Ressors doucement'); this.anneau = 0; } else this.marque('rate', 'vide'); } }
    marque(n, code, poids) { const J = this.J, a = J.versMonde(J.ptr.sx, J.ptr.sy); J.note(n, a[0], a[1], code, poids); }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 1.15; this.sp -= dt * J.vit; const av = this.sp < 0.75 && this.sp > 0; this.alerte = av; if (this.sp < -1.35) this.sp = D.hasard(2.8, 5); this.serre = D.mix(this.serre, this.sp < 0 ? 1 : av ? 0.22 + 0.12 * Math.sin(J.t * 30) : 0, dt * 9); if (this.sp < 0 && this.sp + dt * J.vit >= 0) Son.toux();
      if (!p.vu) return; const g = this.marge(); this.contact = Math.max(0, this.contact - dt);
      if (g < 0 && this.contact <= 0) { this.contact = 0.9; this.marque('rate', this.serre > 0.6 ? 'spasme' : 'paroi'); J.blesser(this.prise ? 8 : 6); Son.sang(0.7); this.sp = Math.min(this.sp, 0.5); this.sale = Math.min(1, (this.sale || 0) + 0.3); if (this.prise && this.serre > 0.8) { this.prise = false; this.fond = Math.min(this.fond, this.z + 1.2); this.marque('rate', 'lachee'); } }
      if (!p.bas || g < -0.06) return; if (this.serre > 0.65) { if (this.contact <= 0) { this.contact = 1.1; this.marque('rate', 'force'); J.blesser(5); } return; }
      const v = dt * J.vit * (this.prise ? 1.35 : 1.6); this.z += this.prise ? -v : Math.min(v, Math.max(0, this.fond - 0.05 - this.z)); if (!this.prise && this.fond - this.z < 0.12) J.dire('Vise et touche pour saisir'); this.anneau += v; this.son = (this.son || 0) - dt; if (this.son < 0) { this.son = 0.24; Son.frotte(0.35); }
      if (this.anneau > 1) { this.anneau -= 1; this.marque(g > 0.24 ? 'parfait' : 'bien'); }
      if (this.prise && this.z <= 0) { this.z = 0; this.prise = false; this.n++; J.soigner(22); Son.inspire(); J.etape(this.n - 1); if (this.n >= this.total) { J.bpmVoulu = 78; J.finir(true); } else { this.g = D.hasard(0, 9); this.fond = 6.6 + D.hasard(0, 1.4); J.dire('Il en reste un'); } }
    }
    peindre() {}
    ecran(x, J) {
      const W = J.w, H = J.h, m = this.m(); x.fillStyle = COUL[0]; x.fillRect(0, 0, W, H); const pas = 0.62, z0 = Math.ceil(this.z / pas) * pas;
      for (let i = 0; i < 15; i++) {
        const d = z0 + i * pas - this.z + 0.16; if (d < 0.2) continue; const c = this.cercle(d), k = i === 14 ? 9 : Math.min(COUL.length - 1, d * 1.12), f = D.fondre(COUL[Math.floor(k)], COUL[Math.min(9, Math.floor(k) + 1)], k % 1), P = [], q = D.graine(Math.round((z0 + i * pas) * 10)), ph = q() * 6; for (let j = 0; j < 72; j++) { const a = j / 72 * D.TAU, r = c[2] * (1 + 0.016 * Math.sin(a * 2 + ph) + 0.01 * Math.sin(a * 3 + ph * 2)); P.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
        x.beginPath(); P.forEach((v, j) => j ? x.lineTo(...v) : x.moveTo(...v)); x.closePath(); x.fillStyle = this.serre > 0.3 ? D.fondre(f, '#7a4a8c', this.serre * 0.35) : f; x.fill(); x.lineWidth = Math.max(1.5, 5.5 / Math.sqrt(d + 0.3)); x.strokeStyle = d > 4 ? '#1a060d' : '#4a1420'; x.stroke();
        /* ombre nette en bas, reflet humide en haut */
        x.save(); x.clip(); x.fillStyle = 'rgba(70,8,28,.22)'; x.beginPath(); x.ellipse(c[0] - c[2] * 0.12, c[1] - c[2] * 0.2, c[2] * 1.05, c[2] * 0.98, 0, 0, D.TAU); x.rect(c[0] + c[2] * 2, c[1] - c[2] * 2, -c[2] * 4, c[2] * 4); x.fill('evenodd'); x.restore(); if (i % 2 === 0 && d < 4) { const a = -2.2 + q() * 0.5; x.save(); x.translate(c[0] + Math.cos(a) * c[2] * 1.07, c[1] + Math.sin(a) * c[2] * 1.07); x.rotate(a + 1.57); D.ovale(x, 0, 0, c[2] * 0.09, c[2] * 0.03, 'rgba(255,255,255,.92)'); D.ovale(x, c[2] * 0.16, 0, c[2] * 0.03, c[2] * 0.02, 'rgba(255,255,255,.92)'); x.restore(); }
      }
      const s = this.sorte[this.n % 4], p = J.ptr; if (!this.prise) { const d = this.fond - this.z + PORT - 0.05, c = this.cercle(d), r = 0.36 * m / d; if (d < 8) this.debris(x, s, c[0], c[1], r, J.t * 0 + 0.4, D.borne(1 - (d - PORT) / 6, 0.25, 1)); }
      if (this.sale) { x.fillStyle = `rgba(170,14,30,${this.sale * 0.5})`; const r = D.graine(9); for (let i = 0; i < this.sale * 14; i++) S.goutte(x, r() * W, r() * H, 6 + r() * 26, r); }
      if (p.vu && J.etat !== 'attente') { if (this.prise) this.debris(x, s, p.sx, p.sy + 0.02 * m, 0.28 * m, 0.4 + Math.sin(J.t * 3) * 0.06, 1); const h = m * 1.5; S.sprite(x, 'pince', p.sx + 6, p.sy - 4, h, { ax: 0.5, ay: 0.995, rot: 2.6, ombre: 14 }); if (J.aide) { const g = D.borne(this.marge() / 0.4, 0, 1); S.viseur(x, p.sx, p.sy, 20, g > 0.55 ? '#8dffc4' : g > 0.2 ? '#ffd9a0' : '#ff6b6b'); } }
      if (this.alerte || this.serre > 0.5) { const a = this.serre * 0.55; x.fillStyle = D.degR(x, W / 2, H / 2, m * 0.5, Math.hypot(W, H) * 0.55, 'rgba(60,20,70,0)', `rgba(60,20,70,${a})`); x.fillRect(0, 0, W, H); if (this.alerte && J.aide) S.texte(x, '!', W / 2, H * 0.3, 84, '#ffd9a0'); }
    }
    debris(x, s, X, Y, r, rot, vue) {
      x.save(); x.translate(X, Y); x.rotate(rot); x.globalAlpha = vue; const f = (c, p, l) => { D.forme(x, p, c); x.lineWidth = r * 0.09; x.lineJoin = 'round'; x.strokeStyle = E; x.stroke(); if (l) D.forme(x, l, 'rgba(60,30,50,.3)'); }, k = (t) => t.map((v) => [v[0] * r, v[1] * r, v[2]]);
      if (s === 'dent') f('#fff7e6', k([[-0.62, -0.6], [-0.2, -0.75], [0, -0.62], [0.25, -0.78], [0.66, -0.55], [0.6, 0], [0.4, 0.85, 1], [0.12, 0.2], [-0.16, 0.2], [-0.42, 0.85, 1], [-0.6, 0]]), k([[0.3, -0.7], [0.66, -0.55], [0.6, 0], [0.4, 0.8, 1], [0.24, 0.1]]));
      else if (s === 'caillou') f('#a8a29c', k([[-0.7, -0.1, 1], [-0.3, -0.7, 1], [0.35, -0.6, 1], [0.75, 0, 1], [0.4, 0.6, 1], [-0.35, 0.62, 1]]), k([[0.1, -0.1, 1], [0.75, 0, 1], [0.4, 0.6, 1], [-0.35, 0.62, 1]]));
      else if (s === 'eclat') S.sprite(x, 'eclat', 0, 0, r * 2, { ombre: r * 0.1 }); else S.sprite(x, 'baton', 0, 0, r * 2.1, { rot: 0.8, ombre: r * 0.1 }); x.restore();
    }
  }
  KZ.exercice({
    vie: 78, limite: 70, bpm: 104, etapes: ['一', '二'], debut: (J) => new Scene(J),
    erreurs: { paroi: ['壁', 'Paroi touchée : la gorge gonfle et saigne.'], spasme: ['縮', 'La gorge s\'est refermée sur la pince : reste bien au centre.'], force: ['待', 'Avancé pendant le spasme : attends qu\'il passe.'], vide: ['見', 'Pince refermée dans le vide.'], lachee: ['落', 'Débris lâché : il est retombé plus bas.'] },
  });
})();
