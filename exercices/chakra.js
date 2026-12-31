/* Main curative : avancer le long de la plaie en gardant la main à la bonne hauteur (près = fort). */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, N = 60;
  class Scene {
    constructor(J, n) {
      this.J = J; this.n = n || 0; this.total = J.aide ? 2 : 3; this.photo = KZ.Images.peau; this.tourne = true; this.zone = [1120, 660]; this.focus = { x: 745, y: 470 }; this.sang = new KZ.Sang(1500, 1000); this.rem = new S.Remous(J.aide ? 7 : 4, 24); this.dx = this.dy = 0; const a = D.hasard(-60, 60), b = D.hasard(-60, 60);
      this.lg = new S.Ligne([[330, 560 + a], [560, 540 + b], [820, 580 - b], [1130, 555 - a]]); this.o = Array.from({ length: N }, (_, i) => Math.pow(Math.sin((i + 0.5) / N * Math.PI), 0.6)); this.br = new Array(N).fill(0); this.g = D.hasard(0, 9); this.niv = 0; this.tac = 0; this.ec = 0; this.rouvre = J.aide ? D.hasard(0.45, 0.65) : D.hasard(0.3, 0.45); this.nr = J.aide ? 1 : 2; this.fait = 0;
    }
    entre() { this.J.dire('Longe la plaie : plus près, plus fort'); }
    /* niveau voulu : change d'un tissu à l'autre et dans le temps */
    cible(t) { return D.borne(0.52 + 0.2 * Math.sin(t * 8 + this.g) + 0.07 * D.vague(this.J.t * 0.9, this.g), 0.24, 0.8); }
    lire() { const p = this.J.ptr, q = this.lg.proche(p.x, p.y), d = D.dist(p.x, p.y, q.x, q.y); return { t: q.t, d, n: D.borne(1 - (d - 12) / 250, 0, 1) }; }
    battement() { const i = this.pire(); if (this.o[i] > 0.35) { const l = this.lg.a((i + 0.5) / N); this.sang.jaillir(l.x, l.y, 0.35 * this.o[i]); this.J.blesser(0.6); } }
    pire() { let m = 0; this.o.forEach((v, i) => { if (v > this.o[m]) m = i; }); return m; }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.7; this.rem.maj(dt * J.vit, J.t); this.dx = this.rem.dx; this.dy = this.rem.dy; this.sang.maj(dt); if (this.f) { this.f += dt; if (this.f > 0.8) { this.f = -99; J.etape(this.n); J.soigner(8); if (this.n + 1 >= this.total) J.finir(true); else J.changer(new Scene(J, this.n + 1)); } return; }
      this.on = p.bas; if (!p.bas) { this.niv = D.mix(this.niv, 0, dt * 6); return; } const L = this.lire(), c = this.cible(L.t), e = L.n - c; this.niv = L.n; this.e = e; this.lt = L.t; const l = (J.aide ? 0.1 : 0.075) * D.mix(1, J.tol, 0.5), ok = Math.abs(e) < l * 1.7; this.tac += dt; this.ec = Math.max(this.ec, Math.abs(e)); let ouvert = 0; const large = 0.075 + 0.13 * (1 - L.n); /* de loin, le chakra s'étale : aucun creux n'est hors d'atteinte */
      for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, k = Math.max(0, 1 - Math.abs(u - L.t) / large) * D.mix(1, 0.72, 1 - L.n); if (!k) continue; ouvert = Math.max(ouvert, this.o[i]); if (ok && this.o[i] > 0) { this.o[i] = Math.max(0, this.o[i] - dt * k * (Math.abs(e) < l ? 1.05 : 0.6) * J.vit); } if (e > l * 1.7) this.br[i] = Math.min(1, this.br[i] + dt * k * 1.1); else this.br[i] = Math.max(0, this.br[i] - dt * k * 0.4); }
      if ((this.son = (this.son || 0) - dt) < 0) { this.son = 0.22; ok ? Son.chakra(0.4) : Son.vent && (e > 0 ? Son.frotte(0.7) : 0); J.chakra(p.sx, p.sy, 40, 2); } if (this.tac > 0.75) { this.tac = 0; if (ouvert > 0.04 || this.ec > l * 1.7) { const n = this.ec < l ? 'parfait' : this.ec < l * 1.9 ? 'bien' : 'rate'; if (n !== 'rate') { if (ouvert > 0.04) J.note(n, p.x, p.y); this.fb = 0; J.soigner(0.8); } else if (e > 0) { J.note('rate', p.x, p.y, 'fort'); J.blesser(7); } else if (++this.fb >= 2 || !(this.fb = this.fb || 1)) { J.note('rate', p.x, p.y, 'faible'); J.blesser(4); this.fb = 0; } } this.ec = Math.abs(e); }
      const reste = this.o.reduce((a, b) => a + b, 0) / N; if (reste < this.rouvre && this.nr > 0) { this.nr--; this.rouvre *= 0.4; const fer = this.o.map((v, i) => [v, i]).filter((v) => v[0] < 0.02 && v[1] > 6 && v[1] < N - 7); if (fer.length) { const i = D.choix(fer)[1]; for (let k = -5; k <= 5; k++) this.o[i + k] = Math.max(this.o[i + k], 0.85 * (1 - Math.abs(k) / 6)); const q = this.lg.a(i / N); for (let k = 0; k < 6; k++) this.sang.jaillir(q.x, q.y, 0.9); Son.sang(1); J.secousse = 0.7; J.dire('La plaie se rouvre'); } }
      if (reste < 0.012) { this.f = 0.01; J.dire(''); J.eclats(...J.versEcran(this.lg.a(0.5).x, this.lg.a(0.5).y), '#8dffc4', 30); }
    }
    dessine(x, J) {
      const W = (t) => { const v = D.borne(t * N - 0.5, 0, N - 1), i = Math.floor(v), w = D.mix(this.o[i], this.o[Math.min(N - 1, i + 1)], v - i) * 44; return [w, w]; }; x.lineCap = 'round'; x.beginPath(); this.lg.p.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.lineWidth = 16; x.strokeStyle = 'rgba(236,160,150,.6)'; x.stroke(); x.lineWidth = 5; x.strokeStyle = 'rgba(255,226,216,.95)'; x.stroke();
      for (let i = 0; i < N; i++) if (this.br[i] > 0.05) { const l = this.lg.a((i + 0.5) / N); D.ovale(x, l.x, l.y, 52, 58, `rgba(150,50,20,${this.br[i] * 0.16})`); }
      /* chaque portion encore ouverte est une petite plaie */
      let i = 0; while (i < N) { if (this.o[i] < 0.03) { i++; continue; } let j = i; while (j < N && this.o[j] >= 0.03) j++; const a = Math.max(0, (i - 0.4) / N), b = Math.min(1, (j + 0.4) / N); if (j - i > 1) S.plaie(x, this.lg, (t) => { const u = D.borne(Math.min((t - a), (b - t)) / 0.025, 0, 1), w = W(t)[0] * Math.sqrt(u); return [w, w]; }, { t0: a, t1: b, graine: 9, reflet: 0, rougeur: 0.3 }); i = j; }
      const q = J.ptr; if (!q.vu || J.etat !== 'jeu') return; const L = this.lire(), l = this.lg.a(L.t), n = this.on ? this.niv : 0, e = this.e || 0, lim = J.aide ? 0.1 : 0.075, col = e > lim * 1.7 ? '#ff9a4a' : e < -lim * 1.7 ? '#9fc4ff' : '#7dffb8';
      if (this.on) { S.chakra(x, l.x, l.y, 40 + n * 85, J.t, col, 0.5 + n * 0.4); x.lineCap = 'round'; for (let k = 0; k < 5; k++) { const o = (k - 2) * 26, P = [[q.x + o * 1.2, q.y + 20], [D.mix(q.x, l.x, 0.5) + o + D.vague(J.t * 5, k) * 16, D.mix(q.y, l.y, 0.5)], [l.x + o * 0.8, l.y]]; D.encre(x, P, 5 + n * 12, D.a(col, 0.55), { min: 0.3 }); } }
      const bas = q.y > l.y ? 1 : -1; S.main(x, q.x, q.y, 440, { img: 'paume', ax: 0.4, ay: 0.36, ombre: 16 + (1 - L.n) * 30 }); if (this.on) S.chakra(x, q.x - 6, q.y + 8, 62 + n * 26, J.t + 3, col, 0.75);
      if (J.aide) { const c = this.cible(L.t); S.arc(x, q.x + 215, q.y - 90, 52, this.on ? this.niv : 0, Math.max(0, c - lim), Math.min(1, c + lim)); }
    }
  }
  KZ.exercice({
    vie: 82, limite: 70, bpm: 92, etapes: ['一', '二'], debut: (J) => { S.paume(); return new Scene(J); },
    erreurs: { fort: ['焼', 'Chakra trop fort : les tissus brûlent.'], faible: ['弱', 'Chakra trop faible : rien ne se referme.'] },
  });
})();
