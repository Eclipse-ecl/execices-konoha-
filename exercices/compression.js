/* Hémorragie : garder la compresse sur le point qui jaillit, malgré les spasmes. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, PILE = [1235, 735];
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.peau; this.tourne = true; this.zone = [1120, 680]; this.focus = { x: 745, y: 480 }; this.sang = new KZ.Sang(1500, 1000); this.rem = new S.Remous(J.aide ? 5 : 3.4, 62); this.dx = this.dy = 0;
      this.lg = new S.Ligne([[330, 420 + D.hasard(-60, 60)], [560, 470 + D.hasard(-70, 70)], [850, 440 + D.hasard(-70, 70)], [1120, 480 + D.hasard(-60, 60)]]); this.larg = D.hasard(34, 44);
      const n = J.aide ? 5 : 7; this.pts = Array.from({ length: n }, (_, i) => ({ t: 0.09 + 0.82 * (i + D.hasard(0.2, 0.8)) / n, k: 0 })); this.i = Math.floor(Math.random() * n); this.imbibe = 0; this.couches = 1; this.libre = 0;
    }
    entre() { this.J.dire('Maintiens la compresse sur le jet'); const p = this.lieu(); for (let i = 0; i < 6; i++) this.sang.jaillir(p.x, p.y, 0.7); }
    w(t) { return this.larg * Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.5); }
    lieu() { return this.lg.a(this.pts[this.i].t); }
    surPile(p) { return D.dist(p.x, p.y, ...PILE) < 105 * this.J.tol; }
    bas(p) { if (this.surPile(p)) { if (this.imbibe > 0.35) { this.couches++; this.imbibe = 0; Son.gaze(2); this.J.note('parfait', ...PILE, null, 0.7); this.J.dire('Maintiens la compresse sur le jet'); } else this.J.note('rate', ...PILE, 'gache', 0.5); this.vide = true; return; } this.vide = false; Son.gaze(1.4); }
    battement() {
      const J = this.J, p = this.lieu(), pt = this.pts[this.i], q = J.ptr, d = D.dist(q.x, q.y, p.x, p.y), app = q.bas && !this.vide;
      if (app && d < 112 * J.tol) { const plein = this.imbibe > 0.92, n = plein ? 'rate' : d < 52 * J.tol ? 'parfait' : 'bien'; J.note(n, q.x, q.y, plein ? 'imbibe' : null); this.libre = 0; Son.sang(0.3); if (plein) { J.blesser(2); J.dire('Ajoute une compresse par-dessus'); } else { pt.k += n === 'parfait' ? 0.24 : 0.15; J.soigner(0.8); this.imbibe = Math.min(1, this.imbibe + 0.075 * J.vit); } if (d > 70 * J.tol) this.sang.jaillir(p.x, p.y, 0.3); }
      else { this.sang.jaillir(p.x, p.y, 1); Son.sang(1); J.blesser(1.5 * J.vit); this.libre++; if (app) J.note('rate', q.x, q.y, 'cote'); else if (this.libre > 3 && this.libre % 3 === 0) J.faute('lacher'); pt.k = Math.max(0, pt.k - 0.05); }
      if (pt.k >= 1) this.suivant(p);
    }
    suivant(p) { const J = this.J; this.pts[this.i].fait = true; J.eclats(...J.versEcran(p.x, p.y), '#8dffc4', 18); J.soigner(4); const r = this.pts.map((q, i) => i).filter((i) => !this.pts[i].fait); if (!r.length) return J.finir(true); this.i = D.choix(r); const n = this.lieu(); for (let i = 0; i < 4; i++) this.sang.jaillir(n.x, n.y, 0.8); Son.sang(1); if (!J.aide && Math.random() < 0.3) this.rem.t = 0.7; }
    maj(dt) { const J = this.J; J.drain = 0.7; this.rem.maj(dt * J.vit, J.t); this.dx = this.rem.dx; this.dy = this.rem.dy; if (this.rem.neuf) { Son.vent(); J.secousse = Math.max(J.secousse, 0.5); } if (J.ptr.bas && !this.vide) this.sang.essuyer(J.ptr.x, J.ptr.y, 90, dt * 2.2); this.sang.maj(dt); }
    dessine(x, J) {
      S.plaie(x, this.lg, (t) => { const w = this.w(t); return [w, w]; }, { graine: 3 });
      for (const p of this.pts) if (p.fait) { const a = this.lg.a(p.t); D.ovale(x, a.x, a.y, 25, 20, E); D.ovale(x, a.x, a.y, 20, 15, '#4a0c18'); D.ovale(x, a.x - 6, a.y - 6, 6, 3.500, '#a83a44', -0.5); }
      if (J.etat === 'jeu') { const p = this.lieu(), k = Math.max(0, 1 - J.phase * 3); if (k > 0 && !(J.ptr.bas && D.dist(J.ptr.x, J.ptr.y, p.x, p.y) < 80)) { for (let i = 0; i < 5; i++) { const a = -1.57 + (i - 2) * 0.42 + D.vague(J.t * 9, i) * 0.3, l = 60 + 90 * k; D.encre(x, [[p.x, p.y], [p.x + Math.cos(a) * l * 0.5, p.y + Math.sin(a) * l * 0.6], [p.x + Math.cos(a) * l, p.y + Math.sin(a) * l * 0.75 + (1 - k) * 60]], 20 * k + 6, E, { deb: 0 }); D.encre(x, [[p.x, p.y], [p.x + Math.cos(a) * l * 0.5, p.y + Math.sin(a) * l * 0.6], [p.x + Math.cos(a) * l * 0.96, p.y + Math.sin(a) * l * 0.72 + (1 - k) * 60]], 13 * k + 3, '#c4141f', { deb: 0 }); } } }
      S.sprite(x, 'compresse2', PILE[0], PILE[1] + 10, 170, { ombre: 10 }); if (this.imbibe > 0.7 && Math.sin(J.t * 9) > 0 && J.aide) S.viseur(x, PILE[0], PILE[1], 104, '#ffd9a0');
      const q = J.ptr; if (!q.vu && J.etat === 'jeu') return; const X = q.vu ? q.x : 980, Y = q.vu ? q.y : 640, ap = q.bas && !this.vide, h = ap ? 600 : 640;
      for (let i = this.couches - 1; i > 0; i--) S.sprite(x, 'compresse2', X + i * 9, Y + i * 8, 150, { rot: 0.4 * i, teinte: '#a3141f', force: 0.75 }); S.main(x, X, Y, h, { ombre: ap ? 7 : 30 }); if (this.imbibe > 0.05) S.sprite(x, 'gaze', X, Y, h, { ax: 0.33, ay: 0.33, alpha: this.imbibe * 0.95 });
    }
  }
  KZ.exercice({
    vie: 82, limite: 65, bpm: 96, debut: (J) => new Scene(J),
    erreurs: { cote: ['外', 'Pression à côté du point qui saigne.'], lacher: ['離', 'Pression relâchée : le sang repart aussitôt.'], imbibe: ['満', 'Compresse pleine : ajoutes-en une sans retirer la première.'], gache: ['無', 'Compresse ajoutée trop tôt : les réserves sont comptées.'] },
  });
})();
