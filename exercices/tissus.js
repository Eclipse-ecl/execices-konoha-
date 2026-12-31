/* Tissus morts : les reconnaître, les détourer aux ciseaux, les soulever à la pince. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, PLAT = [1245, 235];
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.peau; this.tourne = true; this.zone = [1140, 680]; this.focus = { x: 760, y: 470 }; this.verre = true; this.sang = new KZ.Sang(1500, 1000); this.rem = new S.Remous(J.aide ? 7 : 4.4, 24); this.dx = this.dy = 0; const a = D.hasard(-40, 40), b = D.hasard(-40, 40); this.lg = new S.Ligne([[300, 520 + a], [560, 480 + b], [860, 540 - b], [1140, 510 - a]]);
      const morts = J.aide ? 3 : 4, vifs = J.aide ? 2 : 3, n = morts + vifs, types = D.melange(Array(morts).fill(1).concat(Array(vifs).fill(0))); let c = Math.random() < 0.5 ? 1 : -1; this.z = types.map((m, i) => { const l = this.lg.a((i + 0.5) / n), k = c * 66; c = -c; return { m, x: l.x + l.nx * k, y: l.y + l.ny * k, r: D.hasard(56, 68), a: D.hasard(0, 6), b: D.hasard(0, 6), fait: 0, ang: null, sec: 0, som: 0, trace: [], e: 0, d: 0 }; });
      this.outils = new S.Outils(J, ['ciseaux', 'pince', 'scalpel']); this.sorti = 0; this.an = 0;
    }
    entre() { this.J.dire(this.J.aide ? 'Choisis un instrument, puis retire le tissu mort' : 'Choisis ton instrument'); }
    R(z, t) { return z.r * (1 + 0.15 * Math.sin(2 * t + z.a) + 0.09 * Math.sin(3 * t + z.b)); }
    outil(n) { this.J.dire(n === 'ciseaux' ? 'Découpe tout autour du tissu mort' : n === 'pince' ? 'Teste ou soulève le morceau coupé' : ''); this.k = null; }
    pres(p) { let m = null, d = 1e9; for (const z of this.z) { if (z.fait === 2) continue; const t = Math.atan2(p.y - z.y, p.x - z.x), e = Math.abs(D.dist(p.x, p.y, z.x, z.y) - this.R(z, t)), q = this.outils.nom === 'pince' ? D.dist(p.x, p.y, z.x, z.y) - z.r : e; if (q < d) { d = q; m = z; } } return d < (this.J.aide ? 56 : 36) * this.J.tol ? m : null; }
    bas(p) {
      const J = this.J, o = this.outils; if (o.touche_(p)) { J.ptr.bas = false; return; } if (!o.nom) return J.dire('Choisis ton instrument'); if (o.nom === 'scalpel') { J.note('rate', p.x, p.y, 'scalpel'); J.blesser(8); this.sang.jaillir(p.x, p.y, 0.8); return; }
      const z = this.pres(p); if (!z) return; if (o.nom === 'pince') { if (z.fait === 1) { this.k = z; z.px = p.x - z.x; z.py = p.y - z.y; Son.tissu(0.8); } else { z.test = 1; if (z.m) Son.frotte(0.6); else { Son.sang(0.4); this.sang.perle(p.x, p.y, 0.4); } } return; }
      if (z.fait) return; this.k = z; z.ang = Math.atan2(p.y - z.y, p.x - z.x); z.e = z.d = 0; z.nb = 0; Son.metal(0.4);
    }
    haut() { const J = this.J, k = this.k, p = J.ptr; this.k = null; if (!k) return; if (this.outils.nom === 'pince' && k.fait === 1) { if (D.dist(p.x, p.y, ...PLAT) < (J.aide ? 220 : 160)) { k.fait = 2; J.note('parfait', ...PLAT); J.soigner(6); Son.sang(0.5); if (this.z.every((z) => !z.m || z.fait === 2)) this.sorti = 0.01; } else { J.note('rate', p.x, p.y, 'lache', 0.6); J.blesser(3); } } }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.8; this.rem.maj(dt * J.vit, J.t); this.dx = this.rem.dx; this.dy = this.rem.dy; this.sang.maj(dt); for (const z of this.z) z.test = Math.max(0, (z.test || 0) - dt * 1.3); if (this.sorti) { this.sorti += dt; if (this.sorti > 0.8) { this.sorti = -99; J.finir(true); } return; }
      const k = this.k; if (!k) return; if (this.outils.nom === 'pince') { if (k.fait === 1) { k.x = p.x - k.px; k.y = p.y - k.py; } return; }
      const t = Math.atan2(p.y - k.y, p.x - k.x); let da = t - k.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 0.02) return; const ec = D.dist(p.x, p.y, k.x, k.y) - this.R(k, t); if (Math.abs(da) > 0.9 || Math.abs(ec) > (J.aide ? 92 : 64) * J.tol) { this.k = null; J.note('rate', p.x, p.y, ec > 0 ? 'sain' : 'reste'); J.blesser(6); if (ec > 0) this.sang.jaillir(p.x, p.y, 0.8); return; }
      if (k.sens == null) k.sens = Math.sign(da); this.an = t + 1.57 * k.sens + 1.57; if (Math.sign(da) !== k.sens) { k.ang = t; return; } k.ang = t; k.som += Math.abs(da); k.sec += Math.abs(da); k.trace.push([p.x - k.x, p.y - k.y]); k.e = Math.max(k.e, ec); k.d = Math.min(k.d, ec); if ((this.son = (this.son || 0) - dt) < 0) { this.son = 0.16; Son.metal(0.18); Son.tissu(0.4); this.clac = 1; }
      if (k.sec > 0.9) { k.sec = 0; if (!k.m) { J.note('rate', p.x, p.y, 'vivant'); J.blesser(11); this.sang.jaillir(p.x, p.y, 1); Son.sang(1); this.k = null; k.trace = []; k.som = 0; k.sens = null; return; } let n = 'parfait', code = null; const g = (J.aide ? 1.5 : 1) * J.tol; if (k.e > 34 * g) { n = 'rate'; code = 'sain'; } else if (k.d < -26 * g) { n = 'rate'; code = 'reste'; } else if (k.e > 18 * g || k.d < -11 * g) n = 'bien'; J.note(n, p.x, p.y, code); if (n === 'rate') { J.blesser(5); this.sang.jaillir(p.x, p.y, 0.6); } else J.soigner(0.7); k.e = k.d = 0; }
      if (k.som > 6.1) { k.fait = 1; this.k = null; Son.tissu(1.4); J.dire('Soulève le morceau à la pince'); J.eclats(...J.versEcran(k.x, k.y), '#cfe9ff', 10); }
    }
    tache(x, z, J) {
      if (z.fait === 2) return; const P = []; for (let i = 0; i < 22; i++) { const t = i / 22 * D.TAU, r = this.R(z, t); P.push([z.x + Math.cos(t) * r, z.y + Math.sin(t) * r]); } const o = z.fait === 1 ? 16 : 0; if (o) { x.save(); x.translate(o, o); D.forme(x, P, 'rgba(42,20,32,.35)'); x.restore(); }
      if (z.m) { D.forme(x, P, '#3c3038'); x.save(); x.clip(); D.ovale(x, z.x + z.r * 0.25, z.y + z.r * 0.3, z.r, z.r * 0.9, '#251b25'); const r = D.graine(Math.floor(z.a * 99)); for (let i = 0; i < 5; i++) { const a = r() * 6, q = z.r * 0.9; D.encre(x, [[z.x + Math.cos(a) * q * 0.15, z.y + Math.sin(a) * q * 0.15], [z.x + Math.cos(a + 0.35) * q * 0.55, z.y + Math.sin(a + 0.35) * q * 0.55], [z.x + Math.cos(a) * q, z.y + Math.sin(a) * q]], 5, '#120b12'); } D.ovale(x, z.x - z.r * 0.4, z.y - z.r * 0.45, z.r * 0.2, z.r * 0.08, '#6f5f69', -0.6); x.restore(); }
      else { const bat = Math.max(0, 1 - J.phase * 2.5), c = D.fondre('#7b3350', '#a83a58', bat); D.forme(x, P, z.test > 0 ? D.fondre(c, '#ffe0d2', z.test) : c); x.save(); x.clip(); D.ovale(x, z.x + z.r * 0.25, z.y + z.r * 0.3, z.r * 0.95, z.r * 0.85, 'rgba(70,16,48,.38)'); D.ovale(x, z.x - z.r * 0.35, z.y - z.r * 0.4, z.r * 0.3, z.r * 0.12, 'rgba(255,214,206,.85)', -0.6); const r = D.graine(Math.floor(z.a * 77)); for (let i = 0; i < 3; i++) D.encre(x, [[z.x - z.r + r() * 20, z.y + (i - 1) * 24], [z.x, z.y + (i - 1) * 20 + r() * 20 - 10], [z.x + z.r, z.y + (i - 1) * 26]], 5, 'rgba(214,72,92,.8)'); x.restore(); }
      D.trait(x, P, 5.5, E, true); if (z.trace.length > 1 && !z.fait) { x.beginPath(); z.trace.forEach((t, i) => i ? x.lineTo(z.x + t[0], z.y + t[1]) : x.moveTo(z.x + t[0], z.y + t[1])); x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = E; x.stroke(); x.lineWidth = 4.5; x.strokeStyle = '#d8474a'; x.stroke(); }
    }
    dessine(x, J) {
      S.sprite(x, 'haricot', ...PLAT, 330, { rot: 0.2, ombre: 14 }); S.plaie(x, this.lg, (t) => { const w = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.55) * 74; return [w, w]; }, { graine: 31 }); for (const z of this.z) if (z !== this.k) { if (z.fait) { D.ovale(x, z.x, z.y, 1, 1, E); } this.tache(x, z, J); } if (this.k) this.tache(x, this.k, J);
      const q = J.ptr, o = this.outils.nom; if (!q.vu || J.etat !== 'jeu' || !o) return; const r = J.vue.r; if (o === 'ciseaux') S.sprite(x, 'ciseaux', q.x, q.y, 420, { ax: 0.5, ay: 0.99, rot: (r ? -2.4 : 2.4) + (this.k ? Math.sin(J.t * 24) * 0.03 : 0), ombre: this.k ? 9 : 24 }); else S.sprite(x, o, q.x, q.y, 430, { ax: 0.52, ay: 0.99, rot: r ? -2.5 : 2.5, ombre: 18 });
    }
    ecran(x, J) { if (J.etat === 'jeu') this.outils.dessine(x); }
  }
  KZ.exercice({
    vie: 84, limite: 70, bpm: 92, debut: (J) => new Scene(J),
    erreurs: { vivant: ['赤', 'Tissu vivant coupé : il était rouge et irrigué.'], sain: ['広', 'Coupé trop large, dans le tissu sain.'], reste: ['残', 'Du tissu mort est resté : l\'infection peut repartir.'], scalpel: ['刀', 'Le scalpel incise, les ciseaux coupent.'], lache: ['落', 'Morceau lâché : dépose-le dans le plat.'] },
  });
})();
