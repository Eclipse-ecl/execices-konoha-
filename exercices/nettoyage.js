/* Nettoyer une plaie : du centre vers l'extérieur, un passage par compresse, puis laisser sécher. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, PILE = [1215, 745], FLA = [1240, 215], RB = 62;
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.peau; this.tourne = true; this.zone = [1130, 690]; this.focus = { x: 770, y: 480 }; this.decale = 40; this.sang = new KZ.Sang(1500, 1000); this.rem = new S.Remous(J.aide ? 9 : 5, 18); this.dx = this.dy = 0;
      const a = D.hasard(-0.4, 0.4), R = (u, v) => [690 + Math.cos(a) * u - Math.sin(a) * v, 485 + Math.sin(a) * u + Math.cos(a) * v], l = D.hasard(120, 165); this.lg = new S.Ligne([R(-l, 0), R(-l * 0.4, D.hasard(-26, 26)), R(l * 0.4, D.hasard(-26, 26)), R(l, 0)]); this.sal = []; const n = J.aide ? 190 : 240; let g = 0; while (this.sal.length < n && g++ < 5000) { const x = D.hasard(300, 1080), y = D.hasard(190, 790), q = this.lg.proche(x, y), d = D.dist(x, y, q.x, q.y); if (d < 8 || d > 205 || Math.random() < d / 420) continue; this.sal.push({ x, y, r: D.hasard(4, 13), c: D.choix(['#6b4526', '#855a30', '#4d3a22', '#8a6a3a']), g: Math.floor(D.hasard(1, 99)) }); }
      this.n0 = this.sal.length; this.voile = []; this.main = 0; this.mode = 'prendre'; this.seche = 0; this.passes = 0; this.reprise = J.aide ? 3 : 2;
    }
    entre() { this.J.dire('Prends une compresse propre'); }
    d(p) { const q = this.lg.proche(p.x, p.y); return D.dist(p.x, p.y, q.x, q.y); }
    bas(p) {
      const J = this.J; if (this.mode === 'secher') { if (J.aide && this.seche < 0.7) return; J.note('rate', p.x, p.y, 'seche'); J.blesser(5); this.seche = 0; return; }
      if (D.dist(p.x, p.y, ...PILE) < 120) { if (this.mode === 'pret') return; this.mode = 'pret'; this.crasse = 0; Son.gaze(1.2); J.dire('Pars de la plaie et essuie vers l\'extérieur'); return; }
      if (this.mode === 'prendre') return; if (this.mode === 'usee') { J.note('rate', p.x, p.y, 'reutilise'); J.blesser(7); for (let i = 0; i < 9; i++) this.sal.push({ x: p.x + D.hasard(-50, 50), y: p.y + D.hasard(-50, 50), r: D.hasard(4, 10), c: '#6b4526', g: i + 1 }); return; }
      this.gl = true; this.d0 = this.dm = this.d(p); this.xm = p.x; this.ym = p.y; this.long = 0; this.pris = 0; this.trait = [[p.x, p.y]]; Son.gaze(1);
    }
    haut(p) {
      if (!this.gl) return; this.gl = false; const J = this.J; if (this.long < 40) return; this.mode = 'usee'; this.passes++; J.dire('Compresse neuve'); const d = this.dm; let n = 'parfait', code = null;
      if (this.d0 > (J.aide ? 115 : 78)) { n = 'rate'; code = 'dehors'; } else if (d < (J.aide ? 125 : 150)) { n = 'bien'; } else if (this.d0 > (J.aide ? 70 : 44)) n = 'bien'; if (this.pris < 5 && n !== 'rate') n = this.passes > 3 && this.pris < 2 ? 'rate' : 'bien', code = n === 'rate' ? 'vide' : null; J.note(n, p.x, p.y, code); if (n === 'rate') { J.blesser(6); if (code === 'dehors') for (let i = 0; i < 12; i++) { const l = this.lg.a(Math.random()); this.sal.push({ x: l.x + D.hasard(-24, 24), y: l.y + D.hasard(-24, 24), r: D.hasard(4, 9), c: '#6b4526', g: i + 1 }); } } else J.soigner(3);
      if (this.passes === this.reprise) { const l = this.lg.a(D.hasard(0.2, 0.8)), s = D.choix([1, -1]); for (let i = 0; i < 4; i++) this.sang.jaillir(l.x, l.y, 0.5); Son.sang(0.8); for (let i = 0; i < 26; i++) { const q = D.hasard(14, 130); this.sal.push({ x: l.x + l.nx * s * q + D.hasard(-40, 40), y: l.y + l.ny * s * q + D.hasard(-30, 30), r: D.hasard(4, 11), c: '#7a1420', g: i + 1 }); } }
      if (this.sal.length < this.n0 * (J.aide ? 0.1 : 0.05)) { this.mode = 'secher'; this.seche = 0; J.dire('Laisse sécher, ne touche plus'); }
    }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.7; this.rem.maj(dt * J.vit, J.t); this.dx = this.rem.dx; this.dy = this.rem.dy; this.sang.maj(dt); if (this.mode === 'secher') { this.seche += dt; if (this.seche > 2.2) { J.note('parfait', this.lg.a(0.5).x, this.lg.a(0.5).y, null, 2); J.finir(true); } return; }
      if (!this.gl) return; const l = this.trait[this.trait.length - 1], v = D.dist(p.x, p.y, ...l); if (v < 5) return; this.long += v; this.trait.push([p.x, p.y]); this.voile.push([p.x, p.y, l[0], l[1]]); this.sang.essuyer(p.x, p.y, RB, 0.8); const d = this.d(p);
      for (let i = this.sal.length - 1; i >= 0; i--) { const s = this.sal[i]; if (D.dist(s.x, s.y, p.x, p.y) < RB) { this.sal.splice(i, 1); this.pris++; this.crasse = Math.min(1, this.crasse + 0.05); } } if ((this.son = (this.son || 0) - dt) < 0) { this.son = 0.1; Son.frotte(0.5); }
      if (d > this.dm) this.dm = d; else if (this.dm - d > (J.aide ? 100 : 44) && this.pris > 2) { this.gl = false; this.mode = 'usee'; J.note('rate', p.x, p.y, 'retour'); J.blesser(7); J.dire('Compresse neuve'); const c = this.lg.proche(p.x, p.y); for (let i = 0; i < 12; i++) this.sal.push({ x: D.mix(p.x, c.x, Math.random()) + D.hasard(-30, 30), y: D.mix(p.y, c.y, Math.random()) + D.hasard(-30, 30), r: D.hasard(4, 10), c: '#6b4526', g: i + 1 }); }
    }
    dessine(x, J) {
      x.lineCap = 'round'; x.beginPath(); for (const v of this.voile) { x.moveTo(v[2], v[3]); x.lineTo(v[0], v[1]); } for (const [w, c] of [[1.8, 'rgba(176,92,22,.42)'], [1.62, 'rgba(236,160,58,.5)']]) { x.lineWidth = RB * w; x.strokeStyle = c; x.stroke(); }
      for (const s of this.sal) { x.fillStyle = s.c; S.goutte(x, s.x, s.y, s.r, D.graine(s.g)); } S.plaie(x, this.lg, (t) => { const w = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.7) * 26; return [w, w]; }, { graine: 12, rougeur: 0.35 });
      if (this.mode === 'secher') { const k = this.seche / 2.2, c = this.lg.a(0.5); for (let i = 0; i < 5; i++) { const u = (J.t * 0.5 + i / 5) % 1; D.encre(x, [[c.x - 200 + i * 95, c.y - 60 - u * 90], [c.x - 185 + i * 95, c.y - 90 - u * 90], [c.x - 205 + i * 95, c.y - 125 - u * 90]], 7 * (1 - u) + 1, `rgba(255,255,255,${0.9 * (1 - u)})`); } S.viseur(x, c.x, c.y - 190, 36, '#8dffc4', k); }
      /* sens du geste, montré pendant les premiers passages */
      if (J.aide && this.passes < 4 && this.mode === 'pret' && !this.gl) for (let i = 0; i < 8; i++) { const l = this.lg.a(0.14 + (i % 4) * 0.24), s = i < 4 ? 1 : -1, u = (J.t * 0.7) % 1, r = 62 + u * 120, X = l.x + l.nx * s * r, Y = l.y + l.ny * s * r, a = 1 - u, w = 20; const P = [[X - l.ny * w - l.nx * s * w, Y + l.nx * w - l.ny * s * w], [X, Y], [X + l.ny * w - l.nx * s * w, Y - l.nx * w - l.ny * s * w]]; D.trait(x, P, 15, `rgba(36,18,28,${a})`); D.trait(x, P, 8, `rgba(255,246,220,${a})`); }
      S.sprite(x, 'desinfectant', ...FLA, 200, { ombre: 12 }); S.sprite(x, 'compresse2', PILE[0], PILE[1], 190, { ombre: 12 }); const q = J.ptr; if (!q.vu || J.etat !== 'jeu' || this.mode === 'secher') return;
      if (this.mode === 'prendre') return S.viseur(x, q.x, q.y, 24, '#fff'); const h = this.gl ? 118 : 128; S.sprite(x, 'compresse2', q.x, q.y, h, { rot: 0.3, ombre: this.gl ? 6 : 20, teinte: '#e0913c', force: 0.3 }); if (this.crasse > 0.05) { x.save(); x.globalAlpha = D.borne(this.crasse * 1.3, 0, 1); x.translate(q.x, q.y); x.fillStyle = '#6b4526'; S.goutte(x, 0, 4, 34 * Math.sqrt(this.crasse), D.graine(4)); x.fillStyle = '#7a1420'; S.goutte(x, 12, 10, 18 * Math.sqrt(this.crasse), D.graine(6)); x.restore(); }
    }
  }
  KZ.exercice({
    vie: 86, limite: 55, bpm: 84, debut: (J) => new Scene(J),
    erreurs: { retour: ['戻', 'Revenu vers la plaie : la saleté y retourne.'], dehors: ['外', 'Commencé par l\'extérieur : la saleté entre dans la plaie.'], reutilise: ['使', 'Compresse déjà utilisée.'], vide: ['見', 'Passage sur une zone déjà propre.'], seche: ['乾', 'Touché avant que ce soit sec.'] },
  });
})();
