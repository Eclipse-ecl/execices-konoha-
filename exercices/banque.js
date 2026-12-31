/* Banque du sang : peu de poches, plusieurs blessés, une compatibilité à respecter et un O− à garder. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE;
  const DONNE = { 'O−': ['O−', 'O+', 'A−', 'A+', 'B−', 'B+', 'AB−', 'AB+'], 'O+': ['O+', 'A+', 'B+', 'AB+'], 'A−': ['A−', 'A+', 'AB−', 'AB+'], 'A+': ['A+', 'AB+'], 'B−': ['B−', 'B+', 'AB−', 'AB+'], 'B+': ['B+', 'AB+'], 'AB−': ['AB−', 'AB+'], 'AB+': ['AB+'] }, G = Object.keys(DONNE);
  const LITS = [[337, 279], [616, 279], [889, 279], [445, 662], [747, 662], [1058, 662], [1171, 279]];
  const va = (d, r) => DONNE[d].includes(r);
  /* reste-t-il une répartition qui sauve tout le monde ? */
  const possible = (rec, dons) => { const pris = dons.map(() => -1), cher = (i, vu) => { for (let j = 0; j < dons.length; j++) if (!vu[j] && va(dons[j], rec[i])) { vu[j] = 1; if (pris[j] < 0 || cher(pris[j], vu)) { pris[j] = i; return true; } } return false; }; return rec.every((_, i) => cher(i, [])); };
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.champ; this.tourne = true; this.focus = { x: 750, y: 470 }; this.zone = [1500, 690]; this.indice = 224; const n = J.portrait ? 6 : 7; let rec, dons, g = 0; do { rec = Array.from({ length: n }, () => D.choix(['O−', 'O+', 'A−', 'A+', 'A+', 'B−', 'B+', 'AB−', 'AB+'])); dons = rec.map((r) => { const c = G.filter((d) => va(d, r)); return Math.random() < 0.35 ? r : D.choix(c); }); g++; } while (g < 300 && (!dons.includes('O−') || new Set(rec).size < 5 || dons.filter((d) => d === 'O−').length > 2 || dons.filter((d, i) => d === rec[i]).length > 4)); if (J.aide) dons.push(D.choix(['A+', 'B+', 'AB+', 'AB−']));
      const arr = J.aide ? 1 : 2; this.p = rec.map((r, i) => ({ r, i, v: D.hasard(0.62, 1), d: D.hasard(0.013, 0.021), x: LITS[i][0], y: LITS[i][1], etat: i >= n - arr ? 'route' : 'attend', arr: D.hasard(9, 17), t: 0, a: D.hasard(-0.03, 0.03) })); this.dons = D.melange(dons).map((d) => ({ d })); this.fini = 0;
    }
    entre() { this.J.dire('Une poche par blessé, garde l\'O−'); }
    /* étagère à poches, à droite ou en bas */
    lieu(j) { const J = this.J, n = this.dons.length; if (J.portrait) { const c = Math.ceil(n / 2), w = Math.min(84, (J.w - 20) / c); return [J.w / 2 + (j % c - (c - 1) / 2) * w, J.pied - 124 + Math.floor(j / c) * 78, 70]; } const l = Math.ceil(n / 2), h = Math.min(132, (J.h - 150) / l); return [J.w - 128 + (j % 2) * 78, 128 + h * 0.4 + Math.floor(j / 2) * h, h * 0.86]; }
    bas(p) { this.dons.forEach((o, j) => { if (o.pris) return; const [X, Y, h] = this.lieu(j); if (Math.abs(p.sx - X) < 38 && Math.abs(p.sy - Y) < h / 2 + 4) this.k = o; }); if (this.k) Son.tissu(0.7); }
    haut(p) {
      const o = this.k, J = this.J; this.k = null; if (!o) return; const q = this.p.find((q) => q.etat === 'attend' && Math.abs(p.x - q.x) < 100 && Math.abs(p.y - q.y) < 175); if (!q) return; o.pris = true; if (!va(o.d, q.r)) { const neg = o.d.endsWith('+') && q.r.endsWith('−') && va(o.d.replace('+', '−'), q.r); J.note('rate', q.x, q.y, neg ? 'rhesus' : 'incompat', 2); J.blesser(18); q.v = Math.max(0.12, q.v - 0.4); q.choc = 1; this.bilan(); return; }
      const av = possible(this.p.filter((u) => u.etat !== 'ok' && u.etat !== 'mort').map((u) => u.r), this.dons.filter((u) => !u.pris || u === o).map((u) => u.d)); q.etat = 'ok'; q.t = 0; q.poche = o.d; const ap = possible(this.p.filter((u) => u.etat !== 'ok' && u.etat !== 'mort').map((u) => u.r), this.dons.filter((u) => !u.pris).map((u) => u.d)), g = av && !ap; J.note(g ? 'bien' : 'parfait', q.x, q.y, null, 2); if (g) { J.faute(o.d === 'O−' ? 'gaspille' : 'mal'); J.notes.push({ type: 'rate', p: 1 }); } J.soigner(6); Son.sang(0.4); this.bilan();
    }
    bilan() { const J = this.J; if (this.p.every((q) => q.etat === 'ok' || q.etat === 'mort')) this.fin = 0.01; }
    maj(dt) {
      const J = this.J; J.drain = 0.15; if (this.fin) { this.fin += dt; if (this.fin > 1) { this.fin = -99; const m = this.p.filter((q) => q.etat === 'mort').length; J.finir(m < 3, 'vie'); } return; }
      for (const q of this.p) { q.t += dt; q.choc = Math.max(0, (q.choc || 0) - dt); if (q.etat === 'route') { if (J.duree > q.arr) { q.etat = 'attend'; q.t = 0; q.v = 0.55; Son.alerte(); J.dire('Un blessé de plus'); } continue; } if (q.etat === 'ok') { q.v = Math.min(1, q.v + dt * 0.4); continue; } if (q.etat !== 'attend') continue; q.v -= q.d * J.vit * dt; if (q.v <= 0) { q.etat = 'mort'; q.v = 0; const sans = !this.dons.some((o) => !o.pris && va(o.d, q.r)); J.note('rate', q.x, q.y, sans ? 'penurie' : 'tard', 3); J.blesser(28); Son.plat(); this.bilan(); } }
    }
    dessine(x, J) {
      for (const q of this.p) { if (q.etat === 'route') continue; const k = q.etat === 'attend' && q.t < 0.6 && J.duree > 3 ? D.sortie(q.t / 0.6) : 1; S.sprite(x, 'brancard', q.x + (q.choc ? D.vague(J.t * 40, 1) * 9 * q.choc : 0), q.y - (1 - k) * 320, 350, { rot: q.a, ombre: 10, alpha: k, teinte: q.etat === 'mort' ? '#1a1220' : q.choc ? '#d02a3a' : null, force: q.etat === 'mort' ? 0.72 : 0.5 * (q.choc || 0) }); if (q.etat === 'ok') { S.sprite(x, 'poche', q.x + 82, q.y - 96, 118, { ombre: 8 }); D.trait(x, [[q.x + 80, q.y - 40], [q.x + 62, q.y + 8], [q.x + 24, q.y + 26]], 8, E); D.trait(x, [[q.x + 80, q.y - 40], [q.x + 62, q.y + 8], [q.x + 24, q.y + 26]], 4, '#c4141f'); } }
    }
    poche(x, X, Y, h, d, o) { S.sprite(x, 'poche', X, Y, h, { ombre: o || 5 }); const f = h * (d.length > 2 ? 0.165 : 0.2); x.font = `700 ${f}px Outfit, sans-serif`; x.textAlign = 'center'; x.fillStyle = '#8f1d18'; x.fillText(d, X, Y + h * 0.11 + f * 0.36); }
    ecran(x, J) {
      const e = this.J.portrait ? 0.72 : 1; for (const q of this.p) { if (q.etat === 'route') continue; const [X, Y] = J.versEcran(q.x, q.y + (J.portrait ? 0 : 58)), r = 33 * e, bas = q.v < 0.3 && q.etat === 'attend'; D.ovale(x, X + 3, Y + 5, r + 6, r + 6, 'rgba(20,8,14,.5)'); D.ovale(x, X, Y, r + 6, r + 6, E); D.ovale(x, X, Y, r, r, q.etat === 'mort' ? '#6b6068' : bas && Math.sin(J.t * 12) > 0 ? '#ffd0c8' : '#fbf3df'); x.lineCap = 'butt'; x.lineWidth = 7 * e; x.strokeStyle = q.etat === 'mort' ? '#4a4048' : D.fondre('#e8402f', '#4fbf7c', D.borne(q.v * 1.3 - 0.15, 0, 1)); x.beginPath(); x.arc(X, Y, r - 1, -1.57, -1.57 + D.TAU * q.v); x.stroke(); x.font = `700 ${(q.r.length > 2 ? 20 : 25) * e}px Outfit, sans-serif`; x.textAlign = 'center'; x.fillStyle = '#2b1d1a'; x.fillText(q.r, X, Y + 8 * e); }
      if (J.etat !== 'jeu') return; const p = J.portrait, a = this.lieu(0), n = this.dons.length; D.arrondi(x, p ? 8 : J.w - 176, p ? J.pied - 168 : 112, p ? J.w - 16 : 166, p ? 166 : J.h - 142, 16); x.fillStyle = 'rgba(34,28,37,.9)'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#5a4c60'; x.stroke(); this.dons.forEach((o, j) => { const [X, Y, h] = this.lieu(j); if (o.pris || o === this.k) { D.arrondi(x, X - 24, Y - h * 0.3, 48, h * 0.7, 8); x.lineWidth = 2; x.setLineDash([5, 5]); x.strokeStyle = 'rgba(255,255,255,.18)'; x.stroke(); x.setLineDash([]); } else this.poche(x, X, Y, h, o.d); }); if (this.k) this.poche(x, J.ptr.sx, J.ptr.sy - (J.ptr.doigt ? 40 : 0), 128 * (p ? 0.8 : 1), this.k.d, 16);
    }
  }
  KZ.exercice({
    vie: 86, limite: 60, bpm: 98, debut: (J) => new Scene(J),
    erreurs: { incompat: ['拒', 'Groupe incompatible : l\'organisme rejette le sang.'], rhesus: ['−', 'Un receveur négatif ne reçoit que du négatif.'], gaspille: ['惜', 'O− donné à quelqu\'un qui pouvait recevoir autre chose.'], mal: ['配', 'Cette poche était la seule possible pour un autre blessé.'], penurie: ['空', 'Plus aucune poche compatible pour ce blessé.'], tard: ['遅', 'Blessé transfusé trop tard.'] },
  });
})();
