/* Garrot : le poser au-dessus de la plaie, hors articulation, tourner jusqu'à l'arrêt du sang, écrire l'heure sur l'étiquette. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, COUDE = 725;
  const H = [[0, 295, 650], [200, 311, 653], [400, 346, 627], [600, 375, 609], [700, 372, 618], [900, 326, 656], [1100, 296, 674], [1300, 266, 669], [1500, 250, 650]], bord = (X, j) => { let i = 1; while (i < H.length - 1 && H[i][0] < X) i++; const a = H[i - 1], b = H[i]; return D.mix(a[j], b[j], (X - a[0]) / (b[0] - a[0])); };
  const J0 = (J) => J.aide ? 0.28 : 0.5;
  /* chiffres à repasser au pinceau, dans une case de 1 sur 1,6 */
  const CH = [
    [[0.5, 0], [0.16, 0.22], [0.05, 0.8], [0.16, 1.38], [0.5, 1.6], [0.84, 1.38], [0.95, 0.8], [0.84, 0.22], [0.5, 0]], [[0.2, 0.35], [0.55, 0], [0.55, 1.6]], [[0.08, 0.4], [0.25, 0.08], [0.6, 0], [0.9, 0.25], [0.82, 0.7], [0.05, 1.6], [0.95, 1.6]],
    [[0.1, 0.15], [0.5, 0], [0.88, 0.2], [0.8, 0.6], [0.4, 0.75], [0.88, 0.95], [0.9, 1.35], [0.5, 1.6], [0.06, 1.42]], [[0.7, 1.6], [0.7, 0], [0.03, 1.1], [0.97, 1.1]], [[0.88, 0], [0.2, 0], [0.12, 0.7], [0.55, 0.58], [0.93, 0.9], [0.88, 1.35], [0.5, 1.6], [0.06, 1.42]],
    [[0.8, 0.05], [0.3, 0.4], [0.08, 1], [0.2, 1.45], [0.55, 1.6], [0.9, 1.35], [0.85, 0.95], [0.5, 0.78], [0.12, 1.05]], [[0.05, 0], [0.95, 0], [0.4, 1.6]], [[0.5, 0.75], [0.14, 0.45], [0.24, 0.08], [0.5, 0], [0.76, 0.08], [0.86, 0.45], [0.5, 0.75], [0.08, 1.1], [0.18, 1.5], [0.5, 1.6], [0.82, 1.5], [0.92, 1.1], [0.5, 0.75]], [[0.88, 0.5], [0.6, 0.8], [0.2, 0.7], [0.08, 0.35], [0.3, 0.03], [0.7, 0.03], [0.9, 0.35], [0.85, 1], [0.5, 1.6]],
  ], CASE = [-2.36, -1.2, 0.2, 1.36];
  const semer = (P) => { const o = []; for (let i = 1; i < P.length; i++) { const l = D.dist(...P[i - 1], ...P[i]), n = Math.max(1, Math.round(l / 0.13)); for (let k = i > 1 ? 1 : 0; k <= n; k++) o.push({ x: D.mix(P[i - 1][0], P[i][0], k / n), y: D.mix(P[i - 1][1], P[i][1], k / n), k: 0 }); } return o; };
  class Scene {
    constructor(J, n, r) { this.J = J; this.n = n || 0; this.reste = r || D.melange([0, 1, 0]); this.photo = KZ.Images.coude; this.tourne = true; this.zone = [1200, 620]; this.focus = { x: 720, y: 490 }; this.sang = new KZ.Sang(1500, 1000); this.dx = this.dy = 0; const haut = this.reste[this.n % 3]; this.px = haut ? D.hasard(500, 560) : D.hasard(980, 1130); this.py = D.hasard(430, 500); const i = D.hasard(0.75, 1.15) * D.choix([1, -1]), v = (u, w) => [this.px + Math.cos(i) * u - Math.sin(i) * w, this.py + Math.sin(i) * u + Math.cos(i) * w]; this.lg = new S.Ligne([v(-118, 5), v(-52, -12), v(8, 9), v(62, -7), v(120, 6)]); this.phase = 'pose'; this.a = 0; this.but = (J.aide ? D.hasard(1.5, 2.3) : D.hasard(2.3, 3.4)) * D.TAU; this.sens = 0; this.tient = 0; this.sorti = 0; }
    entre() { this.J.dire('Pose la sangle au bon endroit'); }
    flux() { return this.gx == null ? 1 : D.borne(1 - this.a / this.but, 0, 1); }
    bas(p) {
      const J = this.J;
      if (this.phase === 'pose') { const d = this.px - p.x; if (p.y < 220 || p.y > 760) return; let n = 'parfait', code = null; if (d < 60) { n = 'rate'; code = 'dessous'; } else if (Math.abs(p.x - COUDE) < 95) { n = 'rate'; code = 'joint'; } else if (d > 430 || (this.px > COUDE && p.x > COUDE && d < 110) || d < 100) n = 'bien'; J.note(n, p.x, p.y, code, 3); if (n === 'rate') { J.blesser(9); return; } this.gx = p.x; this.phase = 'tourne'; this.ang = null; Son.tissu(1); J.dire('Tourne le bâton jusqu\'à l\'arrêt du sang, puis lâche'); return; }
      if (this.phase === 'tourne') this.ang = Math.atan2(p.y - this.cy(), p.x - this.gx); if (this.phase === 'heure') { this.trace = [this.local(p)]; this.encre.push(this.trace); this.ecrire(this.trace[0]); }
    }
    cy() { return (bord(this.gx, 1) + bord(this.gx, 2)) / 2 - 40; }
    bouge(p) {
      if (this.phase === 'tourne' && p.bas && this.ang != null) { const a = Math.atan2(p.y - this.cy(), p.x - this.gx); let d = a - this.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); this.ang = a; if (Math.abs(d) > 1.2) return; const av = this.a; if (!this.sens && Math.abs(d) > 0.02) this.sens = Math.sign(d); d *= this.sens || 1; /* on tourne dans le sens qu'on veut ; plus c'est serré, plus le bâton résiste */ const r = av / this.but; if (d > 0) d *= r < 0.75 ? 1 : D.borne(D.mix(1, J0(this.J), (r - 0.75) / 0.3), J0(this.J), 1); this.a = Math.max(0, av + d); if (Math.floor(av / 0.8) !== Math.floor(this.a / 0.8)) Son.tension(D.borne(this.a / this.but, 0, 1)); if (Math.abs(d) > 0.07) this.tient = 0; }
      if (this.phase === 'heure' && p.bas && this.trace) { const a = this.trace[this.trace.length - 1], b = this.local(p), n = Math.ceil(D.dist(...a, ...b) / 0.08); for (let i = 1; i <= n && this.trace; i++) this.ecrire([D.mix(a[0], b[0], i / n), D.mix(a[1], b[1], i / n)]); if (n && this.trace) this.trace.push(b); }
    }
    haut() { const J = this.J; if (this.phase === 'heure') this.trace = null; else if (this.phase === 'tourne') { if (this.a >= this.but * 0.96) this.fixer(); else if (!J.aide && this.a > this.but * 0.4) this.derape = 1; } }
    fixer() { const J = this.J, r = this.a / this.but; J.note(r < 1.2 ? 'parfait' : 'bien', this.gx, this.cy(), null, 3); if (r >= 1.2) J.faute('fort'); J.soigner(14); this.phase = 'heure'; const h = new Date(), v = (n) => String(n).padStart(2, '0'); this.chiffres = [...v(h.getHours()) + v(h.getMinutes())].map((c) => ({ c: +c, pts: semer(CH[c]), fait: 0 })); this.encre = []; this.trace = null; this.att = 0; J.dire('Repasse l\'heure au pinceau'); Son.metal(0.8); }
    /* étiquette : place à l'écran, taille d'une case, et passage du monde à l'étiquette */
    etiquette() { const p = this.J.vue.r; return { X: 725, Y: p ? 490 : 480, e: p ? 104 : 124, r: p ? -1.5708 : 0 }; }
    local(p) { const c = this.etiquette(), x = p.x - c.X, y = p.y - c.Y; return c.r ? [-y / c.e, x / c.e] : [x / c.e, y / c.e]; }
    ecrire(l) {
      const J = this.J; this.chiffres.forEach((q, i) => { if (q.fait) return; for (const o of q.pts) if (!o.k && D.dist(l[0], l[1], CASE[i] + o.x, o.y - 0.62) < 0.25) o.k = 1; if (q.pts.filter((o) => o.k).length < q.pts.length * 0.85) return; q.fait = 1; const c = this.etiquette(), u = CASE[i] + 0.5, w = 0.1; J.note(this.att < 9 ? 'parfait' : 'bien', c.X + (c.r ? w : u) * c.e, c.Y + (c.r ? -u : w) * c.e, null, 0.5); Son.frotte(0.6); });
      if (this.phase === 'heure' && this.chiffres.every((q) => q.fait)) { if (this.att > 14) J.faute('heure'); this.phase = 'fini'; this.trace = null; Son.tampon(); this.sorti = 0.01; }
    }
    battement() { const f = this.flux(), J = this.J; if (f > 0.03) { this.sang.jaillir(this.px + D.hasard(-30, 30), this.py, f); Son.sang(f); J.blesser((J.aide ? 1 : 1.5) * f * J.vit); if (this.phase === 'pose' && J.duree > 9 && !this.tard) { this.tard = 1; J.faute('lent'); } } }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.5; if (this.phase === 'heure') this.att += dt; this.sang.maj(dt); this.dy = D.vague(J.t * 1.3, 2) * 5; if (this.derape > 0) { this.derape -= dt * 1.5; if (this.phase === 'tourne' && !p.bas) this.a = Math.max(0, this.a - dt * 7); }
      if (this.phase === 'tourne') { const r = this.a / this.but; if (r > 1.6) { J.note('rate', this.gx, this.cy(), 'broie'); J.blesser(10); this.a = this.but * 0.7; this.ang = null; J.ptr.bas = false; } else if (p.bas && r >= 0.96) { this.tient += dt; if (this.tient > 0.6) this.fixer(); } }
      if (this.sorti) { this.sorti += dt; if (this.sorti > 0.8) { this.sorti = -99; J.etape(this.n); if (this.n >= (J.aide ? 1 : 2)) J.finir(true); else J.changer(new Scene(J, this.n + 1, this.reste)); } }
    }
    peau() { return { uCyan: this.phase === 'heure' || this.phase === 'fini' ? 0.3 : this.gx ? D.borne(this.a / this.but - 0.5, 0, 1) * 0.5 : 0, uCyanX: (this.gx || 0) / 1500 + 0.05 }; }
    bande(x, X, a) { const l = 34, h = bord(X, 1) - 9, b = bord(X, 2) + 9, s = 1 + 0.12 * Math.sin(a * 2); const P = [[X - l * s, h], [X - l * 0.7 - 6, (h + b) / 2], [X - l * s, b, 1], [X + l * s, b, 1], [X + l * 0.7 - 2, (h + b) / 2], [X + l * s, h, 1]]; x.save(); x.translate(12, 14); D.forme(x, P, 'rgba(42,20,32,.28)'); x.restore(); D.forme(x, P, '#8a4a26'); x.save(); x.clip(); x.fillStyle = '#5f2f18'; x.fillRect(X + l * 0.35, h, l, b - h); x.restore(); D.trait(x, P, 6, E, true); for (const s2 of [-1, 1]) { x.setLineDash([10, 9]); D.trait(x, [[X + s2 * l * 0.6, h + 10], [X + s2 * l * 0.42, (h + b) / 2], [X + s2 * l * 0.6, b - 10]], 3, '#d9a06a'); x.setLineDash([]); } }
    fiche(x, J) {
      const c = this.etiquette(), e = c.e, w = 5.5 * e, h = 3 * e, q = J.ptr; x.save(); x.translate(c.X, c.Y); x.rotate(c.r - 0.015); const bord2 = [[-w / 2 + 40, -h / 2, 1], [w / 2, -h / 2, 1], [w / 2, h / 2, 1], [-w / 2 + 40, h / 2, 1], [-w / 2, h / 2 - 60, 1], [-w / 2, -h / 2 + 60, 1]]; x.save(); x.translate(12, 16); D.forme(x, bord2, 'rgba(42,20,32,.35)'); x.restore(); D.forme(x, bord2, '#f6ead0'); D.trait(x, bord2, 7, E, true); D.ovale(x, -w / 2 + 34, 0, 15, 15, E); D.trait(x, [[-w / 2 + 34, 0], [-w / 2 - 60, -40], [-w / 2 - 150, -20]], 7, '#8a4a26');
      D.ovale(x, 0, 0.02 * e, 8, 8, E); D.ovale(x, 0, 0.42 * e, 8, 8, E); x.fillStyle = '#6f4a3a'; x.textAlign = 'center'; x.font = `600 ${0.27 * e}px Outfit, sans-serif`; x.fillText('Heure de pose du garrot', 0, -h / 2 + 0.44 * e);
      this.chiffres.forEach((k, i) => { for (const o of k.pts) if (!o.k) D.ovale(x, (CASE[i] + o.x) * e, (o.y - 0.62) * e, 6, 6, J.aide ? '#c9a27c' : '#dcc4a0'); });
      x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#a3201b'; x.lineWidth = 0.13 * e; for (const t of this.encre) { x.beginPath(); t.forEach((u, i) => i ? x.lineTo(u[0] * e, u[1] * e) : x.moveTo(u[0] * e, u[1] * e)); if (t.length === 1) x.lineTo(t[0][0] * e + 0.1, t[0][1] * e); x.stroke(); }
      this.chiffres.forEach((k, i) => { if (!k.fait) return; x.beginPath(); CH[k.c].forEach((u, j) => { const X = (CASE[i] + u[0]) * e, Y = (u[1] - 0.62) * e; j ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); });
      if (this.phase === 'fini') S.tampon(x, '刻', w / 2 - 0.55 * e, h / 2 - 0.42 * e, 0.8 * e); x.restore();
      if (this.phase === 'heure' && q.vu && J.etat === 'jeu') { x.save(); x.translate(q.x, q.y); x.rotate(c.r); D.trait(x, [[14, -26], [150, -250]], 27, E); D.trait(x, [[14, -26], [150, -250]], 17, '#c08a50'); D.forme(x, [[0, 0, 1], [2, -34], [18, -46, 1], [34, -34, 1], [22, -10]], '#a3201b'); D.trait(x, [[0, 0, 1], [2, -34], [18, -46, 1], [34, -34, 1], [22, -10]], 5, E, true); x.restore(); }
    }
    dessine(x, J) {
      const f = this.flux(); S.plaie(x, this.lg, (t) => { const w = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.8); return [w * (17 + 5 * Math.sin(t * 19)), w * (15 + 5 * Math.sin(t * 23 + 2))]; }, { graine: 4, reflet: 0, rougeur: 0.28 }); const q = J.ptr;
      if (f > 0.03 && J.etat === 'jeu') { const k = Math.max(0, 1 - J.phase * 3); for (let i = 0; i < 3; i++) { const a = -1.57 + (i - 1) * 0.5, l = (50 + 110 * k) * f; if (l > 20) { const P = [[this.px, this.py], [this.px + Math.cos(a) * l * 0.5, this.py - l * 0.6], [this.px + Math.cos(a) * l * 1.2, this.py - l * 0.8 + (1 - k) * 50]]; D.encre(x, P, 20 * k + 7, E, { deb: 0 }); D.encre(x, P, 13 * k + 3, '#c4141f', { deb: 0 }); } } }
      if (this.phase === 'pose' && q.vu && J.etat === 'jeu') { x.save(); x.globalAlpha = 0.8; if (q.y > 200 && q.y < 780) this.bande(x, D.borne(q.x, 60, 1440), 0); else S.sprite(x, 'garrot', q.x, q.y, 210, { ombre: 14 }); x.restore(); }
      if (this.gx) { this.bande(x, this.gx, this.a); const Y = this.cy(); D.ovale(x, this.gx, Y, 44, 32, E); D.ovale(x, this.gx, Y, 38, 26, '#a35a30'); for (let i = 0; i < Math.min(6, this.a / 3); i++) D.encre(x, [[this.gx - 34, Y - 14 + i * 6], [this.gx, Y - 4 + i * 6], [this.gx + 34, Y - 16 + i * 6]], 4, E); S.sprite(x, 'baton', this.gx, Y, 330, { rot: this.a + 0.5, ombre: 16 }); if (this.tient > 0) S.viseur(x, this.gx, Y, 66, '#8dffc4', this.tient / 0.6); if (this.phase === 'tourne') { x.save(); x.translate(this.gx, Y + 245); x.rotate(J.vue.r ? -1.57 : 0); S.arc(x, 0, 0, 72, this.a / this.but / 1.6, 0.96 / 1.6, 1.2 / 1.6, J.aide); x.restore(); } }
      if (this.phase === 'heure' || this.phase === 'fini') this.fiche(x, J);
    }
  }
  KZ.exercice({
    vie: 86, limite: 75, bpm: 100, etapes: ['一', '二'], debut: (J) => new Scene(J),
    erreurs: { dessous: ['上', 'Garrot du mauvais côté : entre le coeur et la plaie.'], joint: ['節', 'Jamais sur l\'articulation : l\'artère n\'est pas comprimée.'], broie: ['砕', 'Beaucoup trop serré : le nerf est écrasé.'], fort: ['強', 'Un peu trop serré : arrête dès que le sang s\'arrête.'], heure: ['刻', 'Heure notée trop tard : elle dit quand retirer le garrot.'], lent: ['遅', 'Trop d\'hésitation avant de poser le garrot.'] },
  });
})();
