/* Écarteur : accrocher la berge, tirer dans l'axe, doucement, puis tenir. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, MIN = 92, MAX = 116, RUPT = 150;
  class Scene {
    constructor(J, n) {
      this.J = J; this.n = n || 0; this.photo = KZ.Images.peau; this.tourne = true; this.zone = [1040, 700]; this.focus = { x: 745, y: 470 }; this.sang = new KZ.Sang(1500, 1000); this.rem = new S.Remous(J.aide ? 6.5 : 4, 30); this.dx = this.dy = 0;
      const a = D.hasard(-0.42, 0.42), c = D.hasard(-46, 46), L = D.hasard(330, 370), X = 745, Y = 465, r = (u, v) => [X + Math.cos(a) * u - Math.sin(a) * v, Y + Math.sin(a) * u + Math.cos(a) * v];
      this.lg = new S.Ligne([r(-L, 0), r(-L * 0.35, c), r(L * 0.35, -c), r(L, 0)]); this.cr = []; this.fini = 0;
    }
    entre() { this.J.dire('Accroche la berge et tire doucement'); }
    /* crochets par berge : s = 1 ou -1 */
    larg(t) { const b = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.62), f = (s) => { let q = 0; for (const k of this.cr) if (k.s === s) q += Math.pow(k.tire * Math.exp(-Math.pow((t - k.t) / 0.3, 2)), 5); return b * (7 + Math.pow(q, 0.2)); }; return [f(1), f(-1)]; }
    bas(p) {
      const q = this.lg.proche(p.x, p.y), s = Math.sign(q.d) || 1, w = this.larg(q.t)[s > 0 ? 0 : 1]; if (Math.abs(Math.abs(q.d) - w) > 46 * this.J.tol) return;
      const pris = this.cr.filter((k) => k.s === s); if (pris.length >= 2 || q.t < 0.07 || q.t > 0.93) { this.J.note('rate', p.x, p.y, 'bout'); return; }
      this.k = { t: q.t, s, tire: 0, an: 0, tens: 0, stable: 0 }; this.cr.push(this.k); this.px = p.x; this.py = p.y; Son.metal(0.5);
    }
    lache(code, dur) { const k = this.k, l = this.lg.a(k.t); this.cr.splice(this.cr.indexOf(k), 1); this.k = null; if (dur) { this.J.note('rate', l.x + l.nx * k.s * 60, l.y + l.ny * k.s * 60, code); this.J.blesser(9); this.sang.jaillir(l.x + l.nx * k.s * 40, l.y + l.ny * k.s * 40, 1); Son.sang(1); } }
    haut() { if (this.k) this.lache(); }
    maj(dt) {
      const J = this.J, p = J.ptr; this.rem.maj(dt * J.vit, J.t); this.dx = this.rem.dx; this.dy = this.rem.dy; if (this.rem.neuf) Son.vent(); this.sang.maj(dt); const k = this.k;
      if (this.fini) { this.fini += dt; if (this.fini > 0.9) { this.fini = -99; if (this.n >= (J.aide ? 1 : 2)) J.finir(true); else { J.etape(this.n); J.changer(new Scene(J, this.n + 1)); } } return; }
      if (!k) return; const l = this.lg.a(k.t), vx = p.x - this.px, vy = p.y - this.py, d = Math.hypot(vx, vy), but = D.borne(d * 0.72, 0, 170), av = k.tire;
      k.tire = D.mix(k.tire, but, dt * 7); const vit = Math.max(0, (k.tire - av) / dt); if (d > 12) k.dir = [vx / d, vy / d]; const cos = k.dir ? (k.dir[0] * l.nx + k.dir[1] * l.ny) * k.s : 1; k.an = Math.acos(D.borne(cos, -1, 1));
      k.tens = k.tire + vit * 0.16 + Math.max(0, k.an - 0.35) * 60; if ((this.son = (this.son || 0) - dt) < 0 && vit > 5) { this.son = 0.08; Son.tension(D.borne(k.tens / RUPT, 0, 1)); }
      if (k.an > 1.2 && d > 60) return this.lache('biais', true); if (k.tens > RUPT) return this.lache('dechire', true);
      if (k.tire > MIN && k.tire < MAX && vit < 26) k.stable += dt * J.vit; else k.stable = Math.max(0, k.stable - dt * 2);
      if (k.stable > 0.75) {
        const frere = this.cr.find((o) => o !== k && o.s === k.s), ec = frere ? Math.abs(frere.t - k.t) : null; let n = 'parfait', code = null; if (k.an > 0.16 || (frere ? ec < 0.27 || ec > 0.52 : Math.abs(Math.abs(k.t - 0.5) - 0.18) > 0.1)) n = 'bien'; if (k.an > 0.55) { n = 'rate'; code = 'biais'; } else if (frere && ec < 0.15) { n = 'rate'; code = 'proches'; }
        k.fixe = true; this.k = null; const X = l.x + l.nx * k.s * k.tire, Y = l.y + l.ny * k.s * k.tire; J.note(n, X, Y, code); Son.metal(1.2); if (n !== 'rate') J.soigner(3); if (this.cr.length >= 4) { this.fini = 0.01; Son.tissu(1); }
      }
    }
    dessine(x, J) {
      const W = (t) => this.larg(t); S.plaie(x, this.lg, W, { graine: 11 + this.n });
      /* au fond : le muscle, puis l'éclat qu'on cherche */
      const m = Math.min(...[0.35, 0.5, 0.65].map((t) => { const w = W(t); return w[0] + w[1]; })), a = D.borne((m - 110) / 70, 0, 1); if (a > 0) { const c = this.lg.a(0.52); x.save(); S.bande(x, this.lg, (t) => W(t).map((v) => v * 0.6)); x.clip(); S.sprite(x, 'eclat', c.x, c.y, 210, { rot: Math.atan2(c.ty, c.tx) + 1.2, alpha: a, ombre: 8 }); x.restore(); }
      for (const k of this.cr) {
        const l = this.lg.a(k.t), w = W(k.t)[k.s > 0 ? 0 : 1], X = l.x + l.nx * k.s * w, Y = l.y + l.ny * k.s * w, dir = k.dir || [l.nx * k.s, l.ny * k.s], bl = D.borne((k.tens - MAX) / 34, 0, 1);
        if (bl > 0 && !k.fixe) { D.ovale(x, X + dir[0] * 26, Y + dir[1] * 26, 80, 44, `rgba(255,250,244,${bl * 0.8})`, Math.atan2(l.ty, l.tx)); for (let i = -1; i <= 1; i++) D.encre(x, [[X + l.tx * i * 40 + dir[0] * 20, Y + l.ty * i * 40 + dir[1] * 20], [X + l.tx * i * 66 + dir[0] * 74, Y + l.ty * i * 66 + dir[1] * 74]], 5, D.a(E, bl)); }
        S.sprite(x, 'ecarteur', X - dir[0] * 20, Y - dir[1] * 20, 470, { ax: 0.4, ay: 0.03, rot: Math.atan2(dir[1], dir[0]) - 1.57, ombre: 12 }); if (k === this.k && J.aide) { const c = [X + dir[0] * 60 + l.tx * 150, Y + dir[1] * 60 + l.ty * 150]; S.arc(x, c[0], c[1], 58, k.tens / RUPT, MIN / RUPT, MAX / RUPT); if (k.stable > 0) S.viseur(x, c[0], c[1], 24, '#8dffc4', k.stable / 0.75); }
      }
      const q = J.ptr; if (!this.k && q.vu && J.etat === 'jeu' && !this.fini) { const c = this.lg.proche(q.x, q.y), l = this.lg.a(c.t), s = Math.sign(c.d) || 1; S.sprite(x, 'ecarteur', q.x, q.y, 470, { ax: 0.4, ay: 0.03, rot: Math.atan2(l.ny * s, l.nx * s) - 1.57, ombre: 16 }); }
    }
  }
  KZ.exercice({
    vie: 85, limite: 60, etapes: ['一'], drain: 0.8, debut: (J) => new Scene(J),
    erreurs: { biais: ['直', 'Écarteur de travers : tire perpendiculairement à la plaie.'], dechire: ['裂', 'Tiré trop vite ou trop fort : la berge s\'est déchirée.'], proches: ['中', 'Les deux écarteurs d\'un côté sont trop proches.'], bout: ['端', 'Mal placé : ni au bout de la plaie, ni trois du même côté.'] },
  });
})();
