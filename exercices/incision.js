/* Incision : suivre le tracé au scalpel, d'un seul geste, à vitesse constante. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, V = 235, SEG = 78;
  class Scene {
    constructor(J, n) {
      this.J = J; this.n = n || 0; this.photo = KZ.Images.peau; this.tourne = true; this.zone = [1120, 640]; this.focus = { x: 745, y: 475 }; this.verre = true; this.sang = new KZ.Sang(1500, 1000); this.dx = this.dy = 0; this.t = 0; this.cut = []; this.sorti = 0; this.vit = 0; this.lame = false;
      const a = D.hasard(-0.3, 0.3), s = D.choix([1, -1]), h = [70, 120, 150][this.n], P = [[-420, 0], [-220, -h * s * 0.8], [0, this.n === 1 ? -h * s : 0], [220, this.n === 1 ? -h * s * 0.7 : h * s * 0.8], [420, 0]], R = ([u, v]) => [745 + Math.cos(a) * u - Math.sin(a) * v, 470 + Math.sin(a) * u + Math.cos(a) * v]; this.lg = new S.Ligne(P.map(R)); this.rem = new S.Remous(J.aide ? 6 : 3.6, 26); this.d0 = this.d1 = 0; this.seg = 0;
    }
    entre() { this.J.dire(this.n ? '' : 'Pars d\'un bout, geste lent et régulier'); }
    bas(p) { const J = this.J, d = this.lg.a(this.t), k = D.dist(p.x, p.y, d.x, d.y); if (this.sorti) return; if (!this.t) { const f = this.lg.a(1); if (D.dist(p.x, p.y, f.x, f.y) < 60 * J.tol) { this.lg = new S.Ligne(this.lg.p.slice().reverse()); return this.bas(p); } } if (k < 62 * J.tol) { this.lame = true; this.ec = 0; this.vm = V; this.long = 0; this.lx = p.x; this.ly = p.y; Son.frotte(0.8); } else if (this.lg.proche(p.x, p.y).t > 0.02) { J.note('rate', p.x, p.y, 'milieu'); J.blesser(5); this.sang.jaillir(p.x, p.y, 0.4); } }
    haut() { if (!this.lame) return; this.lame = false; if (this.t < 0.985 && this.t > 0.02) { const l = this.lg.a(this.t); this.J.note('rate', l.x, l.y, 'leve'); this.J.blesser(4); } }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.75; this.rem.maj(dt * J.vit, J.t); this.dx = this.rem.dx; this.dy = this.rem.dy; this.sang.maj(dt); if (this.sorti) { this.sorti += dt; if (this.sorti > 0.8) { this.sorti = -99; J.etape(this.n); if (this.n >= 2) J.finir(true); else J.changer(new Scene(J, this.n + 1)); } return; }
      if (!this.lame) return; const v = D.dist(p.x, p.y, this.lx, this.ly) / dt; this.lx = p.x; this.ly = p.y; this.vit = D.mix(this.vit, v, dt * 9); const q = this.lg.proche(p.x, p.y), av = q.t - this.t;
      if (av < -0.03 || av > 0.16) { if (av > 0.16) { this.lame = false; J.note('rate', p.x, p.y, 'saut'); J.blesser(6); } return; }
      this.ec = Math.max(this.ec, Math.abs(q.d)); if (Math.abs(q.d) > 46 * J.tol) { this.lame = false; J.note('rate', p.x, p.y, 'hors'); J.blesser(9); this.sang.jaillir(p.x, p.y, 0.8); return; }
      if (av > 0) { const c = this.lg.l * av; this.t = q.t; this.cut.push([q.t, q.d]); this.long += c; this.seg += c; this.vs = (this.vs || 0) + c * this.vit; if ((this.son = (this.son || 0) - dt) < 0) { this.son = 0.1; Son.tissu(0.35 + D.borne(this.vit / 900, 0, 0.5)); } if (Math.random() < dt * 5) { const l = this.lg.a(q.t); this.sang.perle(l.x, l.y, 0.35); } }
      if (this.seg >= SEG) { const m = this.vs / this.seg / (V * J.vit), l = this.lg.a(this.t), e = this.ec / J.tol; let n = 'parfait', code = null; if (m > 2.1) { n = 'rate'; code = 'vite'; } else if (m < 0.3) { n = 'rate'; code = 'lent'; } else if (e > 30) { n = 'rate'; code = 'tremble'; } else if (m > 1.5 || m < 0.55 || e > 13) n = 'bien'; J.note(n, l.x, l.y, code); if (n === 'rate') { J.blesser(5); this.sang.jaillir(l.x, l.y, 0.6); } else J.soigner(1); this.seg = this.vs = this.ec = 0; }
      if (this.t > 0.985) { this.t = 1; this.lame = false; this.sorti = 0.01; J.soigner(6); Son.metal(0.7); }
    }
    dessine(x, J) {
      const v = J.aide ? 1 : D.borne(1.6 - (J.duree || 0) * 0.02, 0.25, 1); x.save(); x.globalAlpha = v; x.setLineDash([22, 16]); x.beginPath(); this.lg.p.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.lineWidth = 6; x.strokeStyle = '#5b3f8f'; x.lineCap = 'round'; x.stroke(); x.setLineDash([]); for (const t of [0, 1]) { const p = this.lg.a(t); D.trait(x, [[p.x - p.nx * 22, p.y - p.ny * 22], [p.x + p.nx * 22, p.y + p.ny * 22]], 6, '#5b3f8f'); } x.restore();
      if (this.t > 0.004) { const C = this.cut.length > 1 ? new S.Ligne([this.pt(0)].concat(this.cut.filter((c, i) => i % 5 === 0 || i === this.cut.length - 1).map((c) => this.pt(c[0], c[1])))) : null; if (C && C.l > 12) S.plaie(x, C, (t) => { const w = 15 * Math.pow(Math.max(0, Math.sin(Math.min(1, t * 1.0) * Math.PI)), 0.5) * D.borne(C.l / 160, 0.25, 1); return [w, w]; }, { graine: 6, reflet: C.l > 200 ? 1 : 0, rougeur: 0.25 }); }
      const q = J.ptr, X = q.vu ? q.x : 1090, Y = q.vu ? q.y : 610; if (!this.sorti && (q.vu || J.etat !== 'jeu')) { S.sprite(x, 'scalpel', X, Y, 430, { ax: 0.55, ay: 0.995, rot: J.vue.r ? -2.5 : 2.45, ombre: this.lame ? 7 : 24 }); if (J.aide && this.lame) S.arc(x, X - 130, Y - 130, 52, D.borne(this.vit / (V * J.vit) / 2.6, 0, 1), 0.55 / 2.6, 1.5 / 2.6); }
    }
    pt(t, d) { const l = this.lg.a(t); return [l.x + l.nx * (d || 0), l.y + l.ny * (d || 0)]; }
  }
  KZ.exercice({
    vie: 86, limite: 50, etapes: ['一', '二', '三'], debut: (J) => new Scene(J),
    erreurs: { vite: ['速', 'Trop rapide : la lame coupe trop profond.'], lent: ['遅', 'Trop lent : la lame accroche et dentelle la peau.'], tremble: ['震', 'Tremblement : la coupe s\'écarte du tracé.'], hors: ['外', 'Lame sortie du tracé.'], leve: ['離', 'Lame levée avant la fin : un seul geste.'], milieu: ['端', 'Commence par un bout du tracé.'], saut: ['跳', 'La lame a sauté un morceau.'] },
  });
})();
