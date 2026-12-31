/* Le flux perturbé : lire la fiche, trouver le circuit malade, le rétablir en rythme sur les tenketsu. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, M = (P) => P.map(([x, y]) => [1500 - x, y]);
  /* tracés sur le corps (torse, 1500 × 2000) ; organes = [x, y, rx, ry] */
  const NATURES = [
    { id: '火', c: '#ff6b45', signes: ['Fatigue rapide', 'Souffle court'], t: [[[750, 520], [560, 560], [470, 700], [560, 850], [720, 800], [760, 680], [900, 560], [1030, 700], [940, 850], [790, 820]]], org: [[800, 700, 74, 84], [575, 700, 92, 150], [940, 690, 84, 145]] },
    { id: '水', c: '#48a9ff', signes: ['Récupération lente', 'Chakra instable'], t: [[[590, 1130], [520, 1240], [600, 1350], [690, 1430], [750, 1580], [810, 1430], [900, 1350], [980, 1240], [910, 1130]]], org: [[590, 1235, 58, 92], [910, 1235, 58, 92], [750, 1580, 74, 60]] },
    { id: '木', c: '#6fd769', signes: ['Chakra agressif', 'Déconcentration'], t: [[[420, 800], [396, 960], [410, 1120], [560, 1040], [660, 1000]], M([[420, 800], [396, 960], [410, 1130], [440, 1300]])], org: [[590, 1005, 150, 84], [655, 1090, 34, 44]] },
    { id: '金', c: '#e3ebf6', signes: ['Chakra lourd', 'Essoufflement'], t: [[[520, 600], [500, 800], [540, 1000], [520, 1200], [530, 1480], [750, 1500], [970, 1480], [980, 1200], [960, 1000], [1000, 800], [980, 600]]], org: [[750, 1375, 215, 130]] },
    { id: '土', c: '#e2ad4b', signes: ['Faiblesse', 'Cicatrise très mal'], t: [[[960, 980], [860, 1060], [760, 1130], [690, 1240], [760, 1330], [850, 1250], [790, 1170], [650, 1130]]], org: [[985, 990, 60, 88], [850, 1075, 100, 74]] },
  ];
  class Scene {
    constructor(J, n, vus) {
      this.J = J; this.n = n || 0; this.total = J.aide ? 2 : 3; this.vus = vus || D.melange([0, 1, 2, 3, 4]); this.m = this.vus[this.n]; this.photo = KZ.Images.torse; this.l0 = 1500; this.haut0 = 2000; this.tourne = true; this.zone = [960, 1500]; this.focus = { x: 750, y: 1020 }; this.libre2 = 0; this.phase = 'lire'; this.att = 0; this.guerit = 0;
      /* malade et leurre : deux circuits semblent anormaux, la fiche tranche */
      const g = D.melange(['couleur', 'densite', 'vitesse', 'rupture']); this.leurre = D.choix([0, 1, 2, 3, 4].filter((i) => i !== this.m)); this.cir = NATURES.map((q, i) => ({ q, L: q.t.map((t) => new S.Ligne(t)), mal: i === this.m ? g[0] : i === this.leurre ? g[1] : null, v: D.hasard(0.9, 1.1), o: Math.random() })); this.sig = D.melange(NATURES[this.m].signes).slice(0, J.aide ? 2 : 1);
    }
    entre() { this.J.dire('Lis la fiche, touche le circuit malade'); this.J.bpmVoulu = 92; }
    bas(p) {
      const J = this.J; if (this.phase === 'lire') { let m = -1, dm = 60 * J.tol; this.cir.forEach((c, i) => c.L.forEach((l) => { const q = l.proche(p.x, p.y), d = D.dist(p.x, p.y, q.x, q.y) - (i === this.m ? 6 : 0); if (d < dm) { dm = d; m = i; } })); if (m < 0) return; if (m !== this.m) { J.note('rate', p.x, p.y, m === this.leurre ? 'leurre' : 'circuit', 3); J.blesser(16); return; } J.note(this.att < 6 ? 'parfait' : 'bien', p.x, p.y, null, 3); this.lancer(); return; }
      if (this.phase === 'rythme') { const t = this.t; let m = null; for (const q of this.not) { if (q.f) continue; if (D.dist(p.x, p.y, q.x, q.y) < 95 * J.tol) { m = q; break; } } const e0 = this.not.find((q) => !q.f && q.t - t < this.ap); if (!m || !e0) return; const e = Math.abs(m.t - t); if (m !== e0 && m.t - e0.t > 0.05) { J.note('rate', p.x, p.y, 'ordre'); J.blesser(4); return; } m.f = 1; const n = e < 0.1 ? 'parfait' : e < 0.2 ? 'bien' : 'rate'; J.note(n, m.x, m.y, n === 'rate' ? (m.t > t ? 'tot' : 'tard') : null); if (n === 'rate') J.blesser(6); else { J.soigner(1.6); this.guerit += 1 / this.not.length; m.ok = J.t; Son.chakra && Son.sang(0); } }
    }
    lancer() {
      const J = this.J, c = this.cir[this.m]; this.phase = 'rythme'; this.t = -1.3; this.ap = J.aide ? 1.05 : 0.8; const pas = (J.aide ? 0.56 : 0.44), n = J.aide ? 14 : 18; let t = 0; const L = c.L, pts = []; L.forEach((l) => { const k = Math.round(9 * (L.length > 1 ? 0.6 : 1)); for (let i = 0; i < k; i++) { const a = l.a((i + 0.5) / k); pts.push([a.x, a.y]); } }); this.pts = pts; this.not = []; let i = Math.floor(Math.random() * 3), s = 1; for (let k = 0; k < n; k++) { const q = pts[i]; this.not.push({ x: q[0], y: q[1], t, k: k % 8 + 1 }); const r = Math.random(); t += pas * (r < 0.24 && k % 4 ? 0.5 : r > 0.86 ? 1.5 : 1); const sauts = [1, 1, 2, 1]; i += s * D.choix(sauts); if (i >= pts.length || i < 0) { s = -s; i = D.borne(i, 0, pts.length - 1) + s; } } J.dire('Touche chaque tenketsu quand le cercle se ferme');
    }
    maj(dt) {
      const J = this.J; this.att += dt; J.drain = this.phase === 'lire' ? 1.2 : 0.6; if (this.phase === 'rythme') { this.t += dt; for (const q of this.not) if (!q.f && this.t - q.t > 0.22) { q.f = 1; J.note('rate', q.x, q.y, 'manque'); J.blesser(6); } if (this.not.every((q) => q.f)) { this.phase = 'fini'; this.f = 0; } }
      if (this.phase === 'fini') { this.f += dt; if (this.f > 0.9) { this.f = -99; if (this.guerit < 0.55) { J.note('rate', 750, 1000, 'reprise'); J.blesser(10); this.guerit = 0; this.f = 0; this.phase = 'lire'; this.lancer(); return; } J.etape(this.n); J.soigner(8); if (this.n + 1 >= this.total) J.finir(true); else J.changer(new Scene(J, this.n + 1, this.vus)); } }
    }
    circuit(x, c, i, J) {
      const sel = this.phase !== 'lire', moi = i === this.m, al = sel ? (moi ? 1 : 0.1) : 1, g = moi ? this.guerit : 0, mal = c.mal && g < 0.9 ? c.mal : null, T = J.t; x.save(); x.globalAlpha = al; for (const o of c.q.org) { const b = 1 + 0.03 * Math.sin(T * 2 + i); D.ovale(x, o[0], o[1], o[2] * b, o[3] * b, D.a(c.q.c, 0.2)); x.lineWidth = 3; x.strokeStyle = D.a(c.q.c, 0.55); x.stroke(); }
      let col = c.q.c; if (mal === 'couleur') col = D.fondre('#4d3d55', c.q.c, g); c.L.forEach((l, j) => { const casse = mal === 'rupture' ? [0.44, 0.58] : null, N = Math.round(l.l / (mal === 'densite' ? D.mix(105, 34, g) : 34)), v = (mal === 'vitesse' ? D.mix(c.o < 0.5 ? 0.22 : 3.1, 1, g) : 1) * 95 * c.v; const seg = (a, b) => { const P = []; for (let u = 0; u <= 18; u++) { const q = l.a(D.mix(a, b, u / 18)); P.push(q); } for (const [w, cc] of [[24, 'rgba(12,8,24,.75)'], [15, D.a(col, 0.34)]]) { x.lineCap = 'round'; x.lineWidth = w; x.strokeStyle = cc; x.beginPath(); P.forEach((q, u) => u ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y)); x.stroke(); } }; if (casse) { seg(0, casse[0]); seg(casse[1], 1); } else seg(0, 1);
        for (let k = 0; k < N; k++) { let t = ((k / N) + T * v / l.l) % 1; if (mal === 'densite' && k % 3) t = (t + (k % 3) * -0.018 + 1) % 1; if (casse && t > casse[0] - 0.02) { if (t < casse[1] + 0.02) { const q = l.a(casse[0]); const u = (t - casse[0]) / 0.14; if (u > 0 && u < 1) D.ovale(x, q.x + Math.sin(k * 7) * 60 * u, q.y + Math.cos(k * 5) * 60 * u, 7 * (1 - u), 7 * (1 - u), col); continue; } if (t > casse[1] && k % 3) continue; } const q = l.a(t); D.ovale(x, q.x, q.y, 9.5, 9.5, E); D.ovale(x, q.x, q.y, 7, 7, mal === 'couleur' ? D.fondre('#7a6780', '#ffffff', g) : D.clair(col, 0.55)); } }); x.restore();
    }
    dessine(x, J) {
      /* le corps devient sombre et translucide, le réseau s'allume */
      x.fillStyle = 'rgba(20,18,48,.6)'; x.fillRect(0, 0, 1500, 2000); this.cir.forEach((c, i) => { if (i !== this.m) this.circuit(x, c, i, J); }); this.circuit(x, this.cir[this.m], this.m, J);
      if (this.phase === 'rythme') { for (const q of this.pts) { D.ovale(x, q[0], q[1], 20, 20, E); D.ovale(x, q[0], q[1], 14, 14, '#f3e7ff'); } const pr = this.not.filter((q) => !q.f && q.t - this.t < this.ap); let av = null; for (const q of pr.slice().reverse()) { const k = D.borne((q.t - this.t) / this.ap, 0, 1), c = NATURES[this.m].c; if (av && J.aide) { x.setLineDash([10, 14]); D.trait(x, [[q.x, q.y], [av.x, av.y]], 5, D.a('#ffffff', 0.35)); x.setLineDash([]); } av = q; x.globalAlpha = Math.min(1, (1 - k) * 4); D.ovale(x, q.x, q.y, 50, 50, E); D.ovale(x, q.x, q.y, 43, 43, c); D.ovale(x, q.x, q.y, 30, 30, '#fff6ea'); D.ovale(x, q.x - 16, q.y - 20, 11, 7, 'rgba(255,255,255,.9)', -0.6); for (const [w, cc] of [[14, E], [7, '#ffffff']]) { x.lineWidth = w; x.strokeStyle = cc; x.beginPath(); x.arc(q.x, q.y, 48 + k * 130, 0, D.TAU); x.stroke(); } x.globalAlpha = 1; } }
    }
    ecran(x, J) {
      if (J.etat !== 'jeu') return; const p = J.portrait, w = p ? 178 : 250, h = p ? 84 + this.sig.length * 0 : 128, X = p ? 10 : 16, Y = p ? 104 : 106; if (this.phase !== 'lire' && p) return; x.save(); x.translate(X, Y); x.rotate(-0.015); D.arrondi(x, 6, 8, w, h, 10); x.fillStyle = 'rgba(10,4,12,.45)'; x.fill(); D.arrondi(x, 0, 0, w, h, 10); x.fillStyle = '#fbf3df'; x.fill(); x.lineWidth = 3.5; x.strokeStyle = E; x.stroke(); const f = p ? 17 : 24; x.textAlign = 'left'; x.fillStyle = '#2b1d1a'; x.font = `600 ${f}px Outfit, sans-serif`; this.sig.forEach((t, i) => { const y = h / 2 + (i - (this.sig.length - 1) / 2) * f * 1.75 + f * 0.35; D.ovale(x, 18, y - f * 0.34, 5, 5, '#b3261e'); x.fillStyle = '#2b1d1a'; x.fillText(t, 32, y); }); x.restore();
    }
  }
  KZ.exercice({
    vie: 86, limite: 75, bpm: 90, etapes: ['一', '二'], debut: (J) => new Scene(J),
    erreurs: { circuit: ['見', 'Ce circuit coulait normalement.'], leurre: ['惑', 'Circuit anormal, mais sans rapport avec la fiche.'], tot: ['早', 'Tenketsu touché trop tôt.'], tard: ['遅', 'Tenketsu touché trop tard.'], manque: ['逃', 'Tenketsu manqué.'], ordre: ['順', 'Mauvais ordre : suis le courant.'], reprise: ['乱', 'Le flux est resté perturbé.'] },
  });
})();
