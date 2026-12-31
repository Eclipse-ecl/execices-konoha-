/* Préparer le plateau : trier de plus en plus vite sans jamais toucher du stérile avec des mains sales.
   En expert, une commande s'ajoute : seuls les instruments demandés vont sur le plateau. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE;
  const LIEUX = { plateau: [180, 415, 215], cuve: [1310, 200, 245], seau: [1310, 660, 200] }, BOL = [557, 730, 140], CASES = [[510, 290], [720, 270], [930, 300], [430, 510], [640, 480], [850, 500], [1010, 580]];
  const TOUS = ['scalpel', 'ciseaux', 'pince', 'porteaiguille', 'seringue', 'ecarteur', 'clamp', 'haricot', 'aiguille', 'fil'], TAILLE = { scalpel: 200, ciseaux: 200, pince: 200, porteaiguille: 195, seringue: 205, ecarteur: 200, clamp: 195, haricot: 185, aiguille: 125, fil: 140, compresse2: 130 };
  /* étiquettes des bacs : place à l'écran large, place au téléphone (scène tournée) */
  const NOMS = [['Propre', [185, 655], [418, 415]], ['Instrument taché', [1300, 408], [1050, 240]], ['Compresse tachée', [1290, 815], [1050, 695]], ['Mains sales', [557, 880], [557, 905]]];
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.comptoir; this.tourne = true; this.focus = { x: 750, y: 470 }; this.zone = [1500, 900]; this.obj = []; this.pose = []; this.sales = false; this.lave = 0; this.n = 0; this.total = J.aide ? 18 : 30; this.att = 0.4; this.vap = 0; this.dernier = '';
      this.commande(); this.file = [];
    }
    commande() { this.requis = D.melange(TOUS).slice(0, 4); this.carteT = 0; }
    entre() { this.consigne(); }
    consigne() { this.J.dire(!this.J.aide ? 'Seulement ce qui est sur la commande' : this.n < 6 ? 'Propre sur le plateau, taché dans la cuve' : 'Compresse tachée : dans le seau'); }
    tirage() { if (this.J.aide) { if (!this.file.length || this.n === 6) this.file = D.melange(this.n < 6 ? ['ok', 'ok', 'ok', 'sang', 'sang', 'ok'] : ['ok', 'ok', 'sang', 'sang', 'compresse', 'compresse', 'compresseok']); const g = this.file.pop(); return { g, nom: g.startsWith('compresse') ? 'compresse2' : D.choix(TOUS) }; } if (!this.file.length) { const r = D.choix(this.requis), autre = TOUS.filter((t) => !this.requis.includes(t)); this.file = D.melange(['ok', 'ok', 'sang', 'sang', 'compresse', this.J.aide ? 'ok' : 'boue', 'inutile', 'compresseok']).map((g) => ({ g, nom: g.startsWith('compresse') ? 'compresse2' : g === 'inutile' ? D.choix(autre) : g === 'ok' ? D.choix(this.requis) : D.choix(TOUS), r })); } return this.file.pop(); }
    naitre() {
      const libres = CASES.filter((c) => !this.obj.some((o) => D.dist(o.cx, o.cy, ...c) < 60)); if (!libres.length) return false; const t = this.tirage(), c = D.choix(libres), nb = this.J.aide ? D.choix([4, 5]) : D.choix([1, 1, 2]); let im = t.nom, but = 'plateau', sale = false;
      if (t.g === 'sang' || t.g === 'boue') { im = S.souille(t.nom, t.g === 'sang' ? '#b01824' : '#7a5128', nb); but = 'cuve'; sale = true; } else if (t.g === 'compresse') { im = S.souille(t.nom, '#b01824', nb + 1); but = 'seau'; sale = true; } else if (t.g === 'inutile') but = 'rien';
      this.obj.push({ im, nom: t.nom, but, sale, cx: c[0], cy: c[1], x: c[0], y: -160, a: D.hasard(-0.5, 0.5) + D.choix([0, 1.57]), t: 0, vie: this.J.aide ? 15 : 6.2, h: TAILLE[t.nom] }); this.n++; Son.metal(0.35); if (this.J.aide && this.n === 7) this.consigne(); return true;
    }
    bas(p) {
      if (D.dist(p.x, p.y, BOL[0], BOL[1]) < BOL[2]) { this.dansBol = true; this.lx = p.x; this.ly = p.y; return; }
      let m = null, dm = 105; for (const o of this.obj) { const d = D.dist(p.x, p.y, o.x, o.y); if (d < dm) { dm = d; m = o; } } if (!m) return; this.k = m; m.tenu = true; m.ox = m.x - p.x; m.oy = m.y - p.y; this.obj.splice(this.obj.indexOf(m), 1); this.obj.push(m); Son.metal(0.3);
      if (m.sale) { if (!this.sales) { this.sales = true; this.lave = 0; this.J.dire('Mains sales : lave-les avant de toucher du propre'); } } else if (this.sales) { m.sale = true; m.but = m.nom === 'compresse2' ? 'seau' : 'cuve'; m.im = S.souille(m.nom, '#7d5aa6', 4); this.J.note('rate', m.x, m.y, 'mains'); this.J.blesser(8); }
    }
    haut(p) {
      this.dansBol = false; const o = this.k, J = this.J; this.k = null; if (!o) return; o.tenu = false; const ou = this.lieu(p); if (!ou) { o.cx = D.borne(o.x, 420, 1080); o.cy = D.borne(o.y, 120, 860); return; }
      const bon = ou === o.but; if (bon) { J.note(o.t < (J.aide ? 6 : 2.4) ? 'parfait' : 'bien', p.x, p.y); J.soigner(2); } else { J.note('rate', p.x, p.y, o.but === 'rien' ? 'inutile' : o.sale && ou === 'plateau' ? 'souille' : o.but === 'seau' ? 'jeter' : o.but === 'cuve' ? 'cuve' : 'perdu'); J.blesser(o.sale && ou === 'plateau' ? 12 : 7); }
      this.obj.splice(this.obj.indexOf(o), 1); if (ou === 'plateau') { if (bon) { const i = this.pose.length % 8; this.pose.push({ im: o.im, h: o.h * 0.62, x: 85 + (i % 4) * 62, y: 330 + Math.floor(i / 4) * 150, a: 0.05 }); if (this.pose.length > 8) this.pose.shift(); } } else if (ou === 'cuve') { this.vap = 1; Son.chakra && Son.frotte(0.7); } else Son.gaze(1); this.fini();
    }
    lieu(p) { for (const n in LIEUX) { const l = LIEUX[n]; if (D.dist(p.x, p.y, l[0], l[1]) < l[2]) return n; } return null; }
    fini() { if (this.n >= this.total && !this.obj.some((o) => o.but !== 'rien')) this.J.finir(true); }
    maj(dt) {
      const J = this.J, p = J.ptr, v = J.vit; J.drain = 0.25; this.vap = Math.max(0, this.vap - dt * 0.8); this.carteT += dt; const r = D.mix(J.aide ? 3 : 1.7, J.aide ? 1.7 : 0.95, Math.min(1, this.n / this.total)); this.att -= dt; if (this.att < 0 && this.n < this.total) { if (this.naitre()) this.att = r; else { this.att = 0.5; } if (!J.aide && this.n === Math.floor(this.total / 2) && !this.change) { this.change = true; this.commande(); this.file = []; for (const o of this.obj) if (!o.sale && o.nom !== 'compresse2') o.but = this.requis.includes(o.nom) ? 'plateau' : 'rien'; Son.tampon(); J.dire('Nouvelle commande'); } }
      for (const o of this.obj.slice()) { o.t += dt; if (o.tenu) { o.x = p.x + o.ox; o.y = p.y + o.oy; continue; } o.x = D.mix(o.x, o.cx, 1 - Math.pow(0.0005, dt)); o.y = D.mix(o.y, o.cy, 1 - Math.pow(0.0005, dt)); if (o.t > o.vie / v * (o.but === 'rien' ? 0.7 : 1)) { this.obj.splice(this.obj.indexOf(o), 1); if (o.but !== 'rien') { J.note('rate', o.x, o.y, 'traine'); J.blesser(6); } this.fini(); } }
      if (this.dansBol && p.bas) { const d = D.dist(p.x, p.y, this.lx, this.ly); this.lx = p.x; this.ly = p.y; if (D.dist(p.x, p.y, BOL[0], BOL[1]) < BOL[2] + 30 && this.sales) { this.lave += d / (J.aide ? 420 : 620); if ((this.son = (this.son || 0) - dt) < 0 && d > 2) { this.son = 0.18; Son.frotte(0.6); } if (this.lave >= 1) { this.sales = false; J.note('parfait', BOL[0], BOL[1] - 40, null, 0.6); J.eclats(...J.versEcran(BOL[0], BOL[1]), '#bfe9ff', 18); this.consigne(); } } }
    }
    /* une étiquette en papier, toujours lisible droite */
    nom(x, t, P, on) {
      const v = this.J.vue.r, L = v ? t.split(' ') : [t], h = 18 + L.length * 36; x.save(); x.translate(...P); x.rotate((v ? -1.5708 : 0) - 0.02); x.font = '600 32px Outfit, sans-serif'; const l = Math.max(...L.map((u) => x.measureText(u).width)) + 40;
      D.arrondi(x, -l / 2 + 5, -h / 2 + 7, l, h, 9); x.fillStyle = 'rgba(30,14,18,.4)'; x.fill(); D.arrondi(x, -l / 2, -h / 2, l, h, 9); x.fillStyle = on ? '#ffe08a' : '#fbf3df'; x.fill(); x.lineWidth = 4.5; x.strokeStyle = E; x.stroke(); x.fillStyle = E; x.textAlign = 'center'; L.forEach((u, i) => x.fillText(u, 0, 11 + (i - (L.length - 1) / 2) * 36)); x.restore();
    }
    /* odeur au-dessus de ce qui est taché, éclat sur ce qui est propre */
    signe(x, o) { const J = this.J, h = o.h * 0.5; x.save(); x.translate(o.x, o.y); x.rotate(J.vue.r ? -1.5708 : 0); if (o.sale) for (let i = -1; i <= 1; i++) { const P = []; for (let k = 0; k <= 5; k++) P.push([i * 34 + Math.sin(k * 1.5 + J.t * 5 + i) * 9, -h * 0.55 - k * 13]); D.trait(x, P, 10, E); D.trait(x, P, 5, '#b58be6'); } else { const k = 0.65 + 0.35 * Math.sin(J.t * 4 + o.cx), R = 27 * k, P = []; for (let i = 0; i < 8; i++) { const a = i * 0.7854 - 1.5708, q = i % 2 ? R * 0.3 : R; P.push([44 + Math.cos(a) * q, -h * 0.55 + Math.sin(a) * q, 1]); } D.forme(x, P, '#fffdf0'); D.trait(x, P, 4, E, true); } x.restore(); }
    dessine(x, J) {
      if (J.aide) { const sur = this.k ? ['plateau', 'cuve', 'seau'].indexOf(this.lieu(J.ptr)) : -1; NOMS.forEach((n, i) => { if (i === 3 && !this.sales) return; this.nom(x, n[0], n[J.vue.r ? 2 : 1], i === sur || i === 3); }); }
      for (const o of this.pose) S.sprite(x, o.im, o.x, o.y + 10, o.h, { rot: o.a, ombre: 5 });
      if (this.vap > 0) for (let i = 0; i < 4; i++) D.ovale(x, 1200 + i * 75, 150 - (1 - this.vap) * 120 + i % 2 * 30, 46 + 30 * (1 - this.vap), 34 + 20 * (1 - this.vap), `rgba(255,255,255,${this.vap * 0.55})`);
      if (this.sales || this.dansBol) { const k = (J.t * 0.8) % 1; if (this.sales && J.aide) S.viseur(x, BOL[0], BOL[1], 124, '#bfe9ff', Math.max(0.02, this.lave)); if (this.dansBol) for (let i = 0; i < 2; i++) { x.lineWidth = 4; x.strokeStyle = `rgba(255,255,255,${0.8 * (1 - (k + i * 0.5) % 1)})`; x.beginPath(); x.arc(BOL[0], BOL[1] - 8, 24 + ((k + i * 0.5) % 1) * 78, 0, D.TAU); x.stroke(); } }
      for (const o of this.obj) { const reste = o.vie / J.vit * (o.but === 'rien' ? 0.7 : 1) - o.t, cl = reste < 1.6 && o.but !== 'rien' && !o.tenu ? 0.5 + 0.5 * Math.sin(J.t * 18) : 0, al = o.but === 'rien' && reste < 0.5 ? reste * 2 : 1; S.sprite(x, o.im, o.x, o.y, o.h * (o.tenu ? 1.08 : 1), { rot: o.a, ombre: o.tenu ? 26 : 9, alpha: al, teinte: cl ? '#ff5a3a' : null, force: cl * 0.45 }); if (J.aide) this.signe(x, o); }
      const q = J.ptr; if (q.vu && J.etat === 'jeu') { if (this.sales) { const r = D.graine(5); for (let i = 0; i < 6; i++) { const a = i + J.t * (0.6 + r() * 0.6), R = 34 + r() * 22; x.fillStyle = E; S.goutte(x, q.x + Math.cos(a) * R, q.y + Math.sin(a) * R, 12, D.graine(i)); x.fillStyle = '#8d5fc0'; S.goutte(x, q.x + Math.cos(a) * R, q.y + Math.sin(a) * R, 8.5, D.graine(i)); } S.viseur(x, q.x, q.y, 22, '#b58be6'); } else S.viseur(x, q.x, q.y, 22, '#bff3ff'); }
    }
  }
  /* commande du soin : seulement les silhouettes requises ; à la verticale sur téléphone */
  Scene.prototype.ecran = function (x, J) {
    if (J.etat !== 'jeu' || J.aide) return; const p = J.portrait, c = p ? 46 : 74, L = c * 4 + 24, X = p ? 36 : J.w / 2 + 40, Y = p ? J.h * 0.56 : 62, k = D.rebond(Math.min(1, this.carteT * 2)); x.save(); x.translate(X, Y); x.scale(k, k); if (p) x.rotate(1.5708); const h = c + 16; D.arrondi(x, -L / 2 + 5, -h / 2 + 7, L, h, 12); x.fillStyle = 'rgba(30,14,18,.4)'; x.fill(); D.arrondi(x, -L / 2, -h / 2, L, h, 12); x.fillStyle = '#fbf3df'; x.fill(); x.lineWidth = 3.5; x.strokeStyle = E; x.stroke(); D.arrondi(x, -L / 2 + 6, -h / 2 + 6, L - 12, h - 12, 8); x.lineWidth = 1.5; x.strokeStyle = '#c9a36a'; x.stroke();
    this.requis.forEach((n, i) => { const im = KZ.Images[n], H = Math.min(c * 0.96, c * 0.86 * im.height / im.width); x.save(); x.translate((i - 1.5) * c, 0); if (p) x.rotate(-1.5708); S.sprite(x, n, 0, 0, H, { rot: im.width < 160 ? 0.3 : 0 }); x.restore(); }); x.restore();
  };
  KZ.exercice({
    vie: 84, limite: 75, bpm: 72, debut: (J) => new Scene(J),
    erreurs: { mains: ['手', 'Mains sales sur du matériel stérile : il est à refaire.'], souille: ['菌', 'Objet taché posé sur le plateau propre.'], jeter: ['捨', 'Une compresse tachée se jette dans le seau.'], cuve: ['煮', 'Un instrument taché se stérilise dans la cuve, on ne le jette pas.'], inutile: ['要', 'Cet instrument n\'est pas sur la commande : laisse-le.'], perdu: ['違', 'Cet objet est propre : sa place est sur le plateau.'], traine: ['遅', 'Objet laissé trop longtemps sur la table.'] },
  });
})();
