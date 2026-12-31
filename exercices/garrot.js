/* Garrot : le poser au-dessus de la plaie, hors articulation, tourner jusqu'à l'arrêt du sang, noter l'heure. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, COUDE = 725;
  const H = [[0, 295, 650], [200, 311, 653], [400, 346, 627], [600, 375, 609], [700, 372, 618], [900, 326, 656], [1100, 296, 674], [1300, 266, 669], [1500, 250, 650]], bord = (X, j) => { let i = 1; while (i < H.length - 1 && H[i][0] < X) i++; const a = H[i - 1], b = H[i]; return D.mix(a[j], b[j], (X - a[0]) / (b[0] - a[0])); };
  class Scene {
    constructor(J, n, r) { this.J = J; this.n = n || 0; this.reste = r || D.melange([0, 1, 0]); this.photo = KZ.Images.coude; this.tourne = true; this.zone = [1200, 620]; this.focus = { x: 720, y: 490 }; this.sang = new KZ.Sang(1500, 1000); this.dx = this.dy = 0; const haut = this.reste[this.n % 3]; this.px = haut ? D.hasard(500, 560) : D.hasard(980, 1130); this.py = D.hasard(430, 500); const i = D.hasard(0.75, 1.15) * D.choix([1, -1]), v = (u, w) => [this.px + Math.cos(i) * u - Math.sin(i) * w, this.py + Math.sin(i) * u + Math.cos(i) * w]; this.lg = new S.Ligne([v(-118, 5), v(-52, -12), v(8, 9), v(62, -7), v(120, 6)]); this.phase = 'pose'; this.a = 0; this.but = D.hasard(2.3, 3.6) * D.TAU; this.tient = 0; this.sorti = 0; }
    entre() { this.J.dire('Pose la sangle au bon endroit'); }
    flux() { return this.gx == null ? 1 : D.borne(1 - this.a / this.but, 0, 1); }
    bas(p) {
      const J = this.J;
      if (this.phase === 'pose') { const d = this.px - p.x; if (p.y < 220 || p.y > 760) return; let n = 'parfait', code = null; if (d < 60) { n = 'rate'; code = 'dessous'; } else if (Math.abs(p.x - COUDE) < 95) { n = 'rate'; code = 'joint'; } else if (d > 430 || (this.px > COUDE && p.x > COUDE && d < 110) || d < 100) n = 'bien'; J.note(n, p.x, p.y, code, 3); if (n === 'rate') { J.blesser(9); return; } this.gx = p.x; this.phase = 'tourne'; this.ang = null; Son.tissu(1); J.dire('Tourne le bâton, puis tiens-le'); return; }
      if (this.phase === 'tourne') this.ang = Math.atan2(p.y - this.cy(), p.x - this.gx); if (this.phase === 'heure') this.bouge(p);
    }
    cy() { return (bord(this.gx, 1) + bord(this.gx, 2)) / 2 - 40; }
    bouge(p) {
      if (this.phase === 'tourne' && p.bas && this.ang != null) { const a = Math.atan2(p.y - this.cy(), p.x - this.gx); let d = a - this.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); this.ang = a; if (Math.abs(d) > 1.2) return; const av = this.a; this.a = Math.max(0, this.a + d); if (Math.floor(av / 0.8) !== Math.floor(this.a / 0.8)) Son.tension(D.borne(this.a / this.but, 0, 1)); if (Math.abs(d) > 0.03) this.tient = 0; }
      if (this.phase === 'heure' && p.bas) this.hm = Math.atan2(p.y - 760, p.x - 1240) + 1.57;
    }
    haut() { const J = this.J; if (this.phase === 'heure' && this.hm != null) { const d = Math.abs(Math.atan2(Math.sin(this.hm - this.heure), Math.cos(this.hm - this.heure))), n = d < 0.14 ? 'parfait' : d < 0.34 ? 'bien' : 'rate'; J.note(n, 1240, 700, n === 'rate' ? 'heure' : null, 2); if (n === 'rate') return J.blesser(3); this.phase = 'fini'; Son.tampon(); this.sorti = 0.01; } else if (this.phase === 'tourne') { if (this.a > this.but * 0.4 && this.tient < 0.5) this.derape = 1; } }
    battement() { const f = this.flux(), J = this.J; if (f > 0.03) { this.sang.jaillir(this.px + D.hasard(-30, 30), this.py, f); Son.sang(f); J.blesser(1.5 * f * J.vit); if (this.phase === 'pose' && J.duree > 9 && !this.tard) { this.tard = 1; J.faute('lent'); } } }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.5; this.sang.maj(dt); this.dy = D.vague(J.t * 1.3, 2) * 5; if (this.derape > 0) { this.derape -= dt * 1.5; if (this.phase === 'tourne' && !p.bas) this.a = Math.max(0, this.a - dt * 7); }
      if (this.phase === 'tourne') { const r = this.a / this.but; if (r > 1.42) { J.note('rate', this.gx, this.cy(), 'broie'); J.blesser(10); this.a = this.but * 0.7; this.ang = null; J.ptr.bas = false; } if (p.bas && r >= 0.97) { this.tient += dt; if (this.tient > 0.8) { J.note(r < 1.13 ? 'parfait' : 'bien', this.gx, this.cy(), null, 3); if (r >= 1.13) J.faute('fort'); J.soigner(14); this.phase = 'heure'; this.heure = D.hasard(0.6, 5.6); this.hm = null; J.dire('Note l’heure de pose'); Son.metal(0.8); } } }
      if (this.sorti) { this.sorti += dt; if (this.sorti > 0.8) { this.sorti = -99; J.etape(this.n); if (this.n >= (J.aide ? 1 : 2)) J.finir(true); else J.changer(new Scene(J, this.n + 1, this.reste)); } }
    }
    peau() { return { uCyan: this.phase === 'heure' || this.phase === 'fini' ? 0.3 : this.gx ? D.borne(this.a / this.but - 0.5, 0, 1) * 0.5 : 0, uCyanX: (this.gx || 0) / 1500 + 0.05 }; }
    bande(x, X, a) { const l = 34, h = bord(X, 1) - 9, b = bord(X, 2) + 9, s = 1 + 0.12 * Math.sin(a * 2); const P = [[X - l * s, h], [X - l * 0.7 - 6, (h + b) / 2], [X - l * s, b, 1], [X + l * s, b, 1], [X + l * 0.7 - 2, (h + b) / 2], [X + l * s, h, 1]]; x.save(); x.translate(12, 14); D.forme(x, P, 'rgba(42,20,32,.28)'); x.restore(); D.forme(x, P, '#8a4a26'); x.save(); x.clip(); x.fillStyle = '#5f2f18'; x.fillRect(X + l * 0.35, h, l, b - h); x.restore(); D.trait(x, P, 6, E, true); for (const s2 of [-1, 1]) { x.setLineDash([10, 9]); D.trait(x, [[X + s2 * l * 0.6, h + 10], [X + s2 * l * 0.42, (h + b) / 2], [X + s2 * l * 0.6, b - 10]], 3, '#d9a06a'); x.setLineDash([]); } }
    horloge(x, X, Y, r, a, fond) { D.ovale(x, X + 8, Y + 10, r, r, 'rgba(42,20,32,.3)'); D.ovale(x, X, Y, r, r, E); D.ovale(x, X, Y, r - 6, r - 6, fond); for (let i = 0; i < 12; i++) { const c = i / 12 * D.TAU; D.trait(x, [[X + Math.sin(c) * (r - 16), Y - Math.cos(c) * (r - 16)], [X + Math.sin(c) * (r - (i % 3 ? 24 : 32)), Y - Math.cos(c) * (r - (i % 3 ? 24 : 32))]], i % 3 ? 4 : 7, E); } if (a != null) { D.trait(x, [[X, Y], [X + Math.sin(a) * (r - 36), Y - Math.cos(a) * (r - 36)]], 13, E); D.trait(x, [[X, Y], [X + Math.sin(a) * (r - 38), Y - Math.cos(a) * (r - 38)]], 6, '#b3261e'); } D.ovale(x, X, Y, 9, 9, E); }
    dessine(x, J) {
      const f = this.flux(); S.plaie(x, this.lg, (t) => { const w = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.8); return [w * (17 + 5 * Math.sin(t * 19)), w * (15 + 5 * Math.sin(t * 23 + 2))]; }, { graine: 4, reflet: 0, rougeur: 0.28 }); const q = J.ptr;
      if (f > 0.03 && J.etat === 'jeu') { const k = Math.max(0, 1 - J.phase * 3); for (let i = 0; i < 3; i++) { const a = -1.57 + (i - 1) * 0.5, l = (50 + 110 * k) * f; if (l > 20) { const P = [[this.px, this.py], [this.px + Math.cos(a) * l * 0.5, this.py - l * 0.6], [this.px + Math.cos(a) * l * 1.2, this.py - l * 0.8 + (1 - k) * 50]]; D.encre(x, P, 20 * k + 7, E, { deb: 0 }); D.encre(x, P, 13 * k + 3, '#c4141f', { deb: 0 }); } } }
      if (this.phase === 'pose' && q.vu && J.etat === 'jeu') { x.save(); x.globalAlpha = 0.8; if (q.y > 200 && q.y < 780) this.bande(x, D.borne(q.x, 60, 1440), 0); else S.sprite(x, 'garrot', q.x, q.y, 210, { ombre: 14 }); x.restore(); }
      if (this.gx) { this.bande(x, this.gx, this.a); const Y = this.cy(); D.ovale(x, this.gx, Y, 44, 32, E); D.ovale(x, this.gx, Y, 38, 26, '#a35a30'); for (let i = 0; i < Math.min(6, this.a / 3); i++) D.encre(x, [[this.gx - 34, Y - 14 + i * 6], [this.gx, Y - 4 + i * 6], [this.gx + 34, Y - 16 + i * 6]], 4, E); S.sprite(x, 'baton', this.gx, Y, 330, { rot: this.a + 0.5, ombre: 16 }); if (this.tient > 0) S.viseur(x, this.gx, Y, 66, '#8dffc4', this.tient / 0.8); }
      if (this.phase === 'heure' || this.phase === 'fini') { this.horloge(x, 1240, 170, 92, this.heure, '#fff6e6'); D.arrondi(x, 1115, 640, 250, 240, 18); x.fillStyle = '#f3e6cc'; x.fill(); x.lineWidth = 6; x.strokeStyle = E; x.stroke(); this.horloge(x, 1240, 760, 96, this.hm, '#fffaf0'); }
    }
  }
  KZ.exercice({
    vie: 86, limite: 60, bpm: 100, etapes: ['一', '二'], debut: (J) => new Scene(J),
    erreurs: { dessous: ['上', 'Garrot du mauvais côté : entre le coeur et la plaie.'], joint: ['節', 'Jamais sur l’articulation : l’artère n’est pas comprimée.'], broie: ['砕', 'Beaucoup trop serré : le nerf est écrasé.'], fort: ['強', 'Un peu trop serré : arrête dès que le sang s’arrête.'], heure: ['刻', 'Heure mal notée : on ne sait plus quand le retirer.'], lent: ['遅', 'Trop d’hésitation avant de poser le garrot.'] },
  });
})();
