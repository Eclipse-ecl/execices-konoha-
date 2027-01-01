/* Kaiseki Kenshin : former la sphère, la promener sur le corps, toucher une anomalie et dire ce que c'est. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, { OSO } = KZ.Corps, FAM = [['骨', 'os', 'Os|cassé'], ['肉', 'muscle', 'Muscle|déchiré'], ['内', 'interne', 'Saignement|interne'], ['流', 'reseau', 'Chakra|bloqué'], ['旧', 'ancienne', 'Ancienne,|guérie']];
  const { os, cote, squelette, muscles, RES } = KZ.Corps;
  let CQ = null, CM = null;
  class Scene {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.torse; this.l0 = 1500; this.haut0 = 2000; this.tourne = true; this.zone = [1180, 1560]; this.focus = { x: 750, y: 1040 }; if (!CQ) { CQ = D.calque(1500, 2000, squelette, 0.7); CM = D.calque(1500, 2000, muscles, 0.6); } this.r = 215; this.en = 1; this.phase = 'forme'; this.k = 0; this.les = []; this.menu = null;
      const pris = [], lib = (x, y) => pris.every((q) => D.dist(x, y, ...q) > 230) && pris.push([x, y]), F = { os: () => { const i = Math.floor(D.hasard(1, 7)), m = Math.random() < 0.5 ? 1 : 0, l = new S.Ligne(cote(i, m)).a(D.hasard(0.28, 0.62)); return { ...l, an: Math.atan2(l.ty, l.tx) }; }, muscle: () => { const m = Math.random() < 0.5 ? 1 : 0, q = D.choix([[500, 620], [420, 700], [470, 1150], [670, 1250]]); return { x: m ? 1500 - q[0] : q[0], y: q[1], an: D.hasard(-0.5, 0.5) }; }, interne: () => { const q = D.choix([[600, 1030], [930, 1010], [760, 1380], [900, 1250], [590, 720]]); return { x: q[0] + D.hasard(-30, 30), y: q[1], an: 0 }; }, reseau: () => { const l = D.choix(RES).a(D.hasard(0.25, 0.75)); return { ...l, an: Math.atan2(l.ty, l.tx) }; } };
      const mettre = (f, faux) => { for (let i = 0; i < 80; i++) { const q = F[f](); if (q.x < 345 || q.x > 1155 || q.y < 450 || q.y > 1600) continue; if (lib(q.x, q.y)) { this.les.push({ f, faux, x: q.x, y: q.y, an: q.an, g: Math.floor(Math.random() * 99) }); return; } } }; for (const f of ['os', 'muscle', 'interne', 'reseau']) mettre(f); if (!J.aide) mettre(D.choix(['os', 'interne', 'reseau'])); mettre('os', 1); mettre(J.aide ? 'muscle' : 'os', 1); if (!J.aide) mettre('muscle', 1); this.n = this.les.filter((l) => !l.faux).length;
    }
    entre() { this.J.dire('Fais des cercles avec le point vert'); }
    centre() { const J = this.J, c = J.versMonde(J.w / 2, J.h / 2); return c; }
    suite() { const n = this.les.filter((l) => !l.faux && !l.vu).length; this.J.dire(n ? (n > 1 ? 'Encore ' + n + ' blessures graves à trouver' : 'Encore une blessure grave à trouver') : ''); }
    /* rayon de la sphère, et l'anomalie la plus proche d'un point */
    rayon() { return (this.J.portrait ? 270 : this.r) * (0.7 + 0.3 * this.en); }
    pres(x, y, max) { let l = null, dm = max; for (const q of this.les) { if (q.vu) continue; const d = D.dist(q.x, q.y, x, y); if (d < dm) { dm = d; l = q; } } return l; }
    /* les cinq réponses en bas : une rangée sur grand écran, deux sur téléphone ; l'anomalie est agrandie au-dessus */
    cases() {
      const J = this.J, p = J.portrait, c = p ? 3 : 5, e = 8, w = Math.min(p ? 118 : 146, (J.w - 24) / c - e), h = Math.min(p ? 112 : 138, J.h * (p ? 0.155 : 0.3)), H = (p ? 2 : 1) * (h + e) + 44, L = c * (w + e) + e, X = (J.w - L) / 2, Y = p ? J.pied - H : J.h - H - 18;
      return { X, Y, L, H, l: FAM.map((_, i) => { const y = p ? Math.floor(i / 3) : 0, k = p ? i % 3 : i, d = p && y ? (w + e) / 2 : 0; return [X + e + k * (w + e) + d, Y + 40 + y * (h + e), w, h]; }) };
    }
    bas(p) {
      const J = this.J; if (this.phase === 'forme') { this.a0 = null; return; } if (this.menu && this.menu.t < 0.2) return;
      if (this.menu) { const i = this.cases().l.findIndex((c) => p.sx >= c[0] && p.sx <= c[0] + c[2] && p.sy >= c[1] && p.sy <= c[1] + c[3]); if (i >= 0) this.marque(i); else { this.menu = null; this.suite(); } this.t0 = null; return; }
      /* ce qui était déjà visible avant de poser le doigt */
      this.t0 = J.duree; this.x0 = p.sx; this.y0 = p.sy; this.glisse = false; this.ici = this.vue && D.dist(p.x, p.y, ...this.vue) < this.rayon() + 20 ? this.pres(p.x, p.y, 125) : null; this.dansVue = this.vue && D.dist(p.x, p.y, ...this.vue) < this.rayon();
    }
    haut(p) {
      const J = this.J; if (this.phase !== 'sonde' || this.menu || this.t0 == null) return; this.t0 = null; if (D.dist(p.sx, p.sy, this.x0, this.y0) > 20) return; const l = this.ici;
      if (l) { const c = J.versEcran(l.x, l.y); this.menu = { l, sx: c[0], sy: c[1], t: 0 }; this.vue = [l.x, l.y]; this.fige = 1; Son.clic(); J.dire(''); } else if (!J.aide && this.dansVue && J.duree - (this.vide || -9) > 0.6) { this.vide = J.duree; J.note('rate', p.x, p.y, 'rien'); J.blesser(6); }
    }
    marque(i) {
      const J = this.J, l = this.menu.l, v = l.faux ? 'ancienne' : l.f; this.menu = null;
      if (FAM[i][1] !== v) { J.note('rate', l.x, l.y, l.faux ? 'ancienne' : FAM[i][1] === 'ancienne' ? 'grave' : 'type'); J.blesser(10); this.suite(); return; }
      J.note('parfait', l.x, l.y, null, l.faux ? 1 : 2); l.vu = l.faux ? 2 : 1; Son.tampon(); J.soigner(l.faux ? 3 : 6); if (this.les.every((q) => q.faux || q.vu)) this.f = 0.01; this.suite();
    }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 1; if (this.f) { this.f += dt; if (this.f > 0.9) { this.f = -99; J.finir(true); } return; }
      if (this.phase === 'forme') {
        this.tour = ((this.tour || 0) + dt * 4.2) % D.TAU; if (!p.bas) { this.a0 = null; return; } const c = [J.w / 2, J.h / 2], a = Math.atan2(p.sy - c[1], p.sx - c[0]), d = D.dist(p.sx, p.sy, ...c); if (this.a0 != null && d > 24) { let e = a - this.a0; e = Math.atan2(Math.sin(e), Math.cos(e)); const g = Math.sign(e); if (this.sens == null && Math.abs(e) > 0.02) this.sens = g; if (g === this.sens) this.k += Math.abs(e) / (J.aide ? 11 : 22); else this.k = Math.max(0, this.k - Math.abs(e) / 10); if ((this.son = (this.son || 0) - dt) < 0) { this.son = 0.2; Son.chakra(0.3 + this.k * 0.5); J.chakra(p.sx, p.sy, 16, 3); } } this.a0 = a;
        if (this.k >= 1) { this.phase = 'sonde'; this.en = 1; this.k = 0; this.sens = null; this.t0 = null; this.vue = [p.x, p.y]; J.note('parfait', ...this.centre()); if (this.deja) this.suite(); else J.dire('Promène la sphère : elle rougit près d\'une anomalie'); this.deja = true; } return;
      }
      if (this.menu) { this.menu.t += dt; return; }
      /* la sphère suit la souris ; au doigt, elle passe juste au-dessus pour rester visible, et reste où on la laisse */
      if (p.bas && this.t0 != null && D.dist(p.sx, p.sy, this.x0, this.y0) > 14) this.glisse = true; const b = p.doigt && this.glisse ? J.versMonde(p.sx, Math.max(J.portrait ? 100 : 40, p.sy - 74)) : [p.x, p.y];
      if (this.fige) { if (!this.fx) this.fx = [p.sx, p.sy]; if (D.dist(p.sx, p.sy, ...this.fx) > 14) { this.fige = 0; this.fx = null; } } if (!this.fige) this.vue = [D.mix(this.vue[0], b[0], Math.min(1, dt * 18)), D.mix(this.vue[1], b[1], Math.min(1, dt * 18))];
      const l = this.pres(...this.vue, 420), d = l ? D.dist(l.x, l.y, ...this.vue) : 999; this.chaud = J.aide ? D.mix(this.chaud || 0, D.borne((400 - d) / 270, 0, 1), Math.min(1, dt * 8)) : 0; if (J.aide && d < 110 && !this.dit) { this.dit = true; J.dire('Touche l\'anomalie pour l\'examiner'); }
      this.en -= dt / (J.aide ? 34 : 15); if ((this.son = (this.son || 0) - dt) < 0) { this.son = 0.75 - 0.45 * this.chaud; Son.chakra(0.16 + 0.16 * this.chaud); }
      if (this.en <= 0) { this.phase = 'forme'; this.chaud = 0; J.note('rate', ...this.vue, 'epuise'); J.blesser(J.aide ? 5 : 9); J.dire('Refais des cercles pour reformer la sphère'); this.t0 = null; }
    }
    lesion(x, l, J) {
      x.save(); x.translate(l.x, l.y); x.rotate(l.an || 0); const b = Math.max(0, 1 - J.phase * 2.2); if (l.f === 'os' && !l.faux) { D.ovale(x, 0, 0, 66, 52, `rgba(255,60,50,${0.28 + b * 0.25})`); x.fillStyle = '#7b1520'; D.forme(x, [[-10, -24, 1], [7, -8, 1], [-5, 4, 1], [12, 24, 1], [0, 24, 1], [-17, 4, 1], [-5, -8, 1], [-22, -24, 1]], '#4a0a14'); D.trait(x, [[18, -26], [34, -34]], 5, E); D.trait(x, [[-24, 24], [-38, 36]], 5, E); } else if (l.f === 'os') { D.ovale(x, 0, 0, 36, 25, E); D.ovale(x, 0, 0, 30, 19, OSO); D.ovale(x, -4, -4, 23, 12, '#fff7e4'); D.trait(x, [[-3, -13], [4, 0], [-3, 13]], 3, 'rgba(120,96,74,.8)'); }
      else if (l.f === 'muscle' && !l.faux) { D.ovale(x, 0, 0, 74, 54, `rgba(255,120,60,${0.22 + b * 0.18})`); D.forme(x, [[-54, 0], [-20, -28], [8, -18], [52, -4], [16, 24], [-22, 20]], E); D.forme(x, [[-46, 0], [-18, -21], [8, -12], [42, -3], [14, 17], [-20, 14]], '#4a0a1c'); for (let i = 0; i < 5; i++) { D.trait(x, [[-40 + i * 18, -26], [-34 + i * 18, -6]], 5, '#f29a90'); D.trait(x, [[-34 + i * 18, 26], [-38 + i * 18, 8]], 5, '#f29a90'); } } else if (l.f === 'muscle') { D.trait(x, [[-46, 4], [0, -5], [48, 3]], 13, 'rgba(240,206,196,.95)'); for (let i = -2; i < 3; i++) D.trait(x, [[i * 18, -12], [i * 18 + 3, 12]], 4, 'rgba(250,230,222,.9)'); }
      else if (l.f === 'interne') { const r = 62 + b * 16, g = D.graine(l.g), P = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = r * (0.75 + g() * 0.45); P.push([Math.cos(a) * q, Math.sin(a) * q * 0.8]); } D.forme(x, P, E); x.save(); x.scale(0.9, 0.9); D.forme(x, P, '#a00f22'); x.restore(); x.save(); x.scale(0.52, 0.52); D.forme(x, P, '#e0303c'); x.restore(); } else if (l.f === 'reseau') { x.lineCap = 'round'; for (const [w, c] of [[20, E], [11, '#c45bff']]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.45 + J.t * 3, q = 10 + i * 1.35; i ? x.lineTo(Math.cos(a) * q, Math.sin(a) * q) : x.moveTo(10, 0); } x.stroke(); } for (let i = 0; i < 4; i++) { const u = (J.t * 1.5 + i / 4) % 1, a = i * 1.7 + 1; D.ovale(x, Math.cos(a) * (50 + u * 50), Math.sin(a) * (50 + u * 50), 7 * (1 - u), 7 * (1 - u), '#e9b8ff'); } }
      x.restore();
    }
    dedans(x, J) { x.fillStyle = '#123039'; x.fillRect(-200, -200, 1900, 2400); x.globalAlpha = 0.24; x.drawImage(KZ.Images.torse, 0, 0, 1500, 2000); x.globalAlpha = 1; x.drawImage(CM, 0, 0, 1500, 2000); x.drawImage(CQ, 0, 0, 1500, 2000); { const b = 1 + 0.08 * Math.max(0, 1 - J.phase * 3); D.ovale(x, 806, 690, 88 * b, 104 * b, 'rgba(230,70,90,.62)', -0.4); x.lineWidth = 6; x.strokeStyle = 'rgba(60,8,22,.8)'; x.stroke(); } for (const l of RES) { x.lineCap = 'round'; const P = l.p.filter((_, i) => i % 3 === 0); x.lineWidth = 10; x.strokeStyle = 'rgba(70,190,255,.5)'; x.beginPath(); P.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); const n = Math.round(l.l / 70); for (let i = 0; i < n; i++) { const q = l.a((i / n + J.t * 130 / l.l) % 1); D.ovale(x, q.x, q.y, 6, 6, '#d6f3ff'); } } for (const l of this.les) this.lesion(x, l, J); }
    dessine(x, J) {
      for (const l of this.les) if (l.vu) S.tampon(x, l.vu === 2 ? '旧' : FAM.find((f) => f[1] === l.f)[0], l.x, l.y, 96, null, J.vue.r ? -1.66 : -0.09); if (this.phase !== 'sonde' || !this.vue || this.menu) return;
      const [X, Y] = this.vue, r = this.rayon(); x.save(); x.beginPath(); x.arc(X, Y, r, 0, D.TAU); x.clip(); this.dedans(x, J); x.restore(); S.anneau(x, X, Y, r * (1 + 0.02 * (this.chaud || 0) * Math.sin(J.t * 16)), J.t, D.fondre('#7dffb8', '#ff5a4a', this.chaud || 0));
    }
    /* l'anomalie agrandie dans l'espace libre, pour la comparer aux dessins */
    loupe(x, J, M) {
      const l = this.menu.l, v = J.vue, h0 = J.portrait ? 78 : 14, R = Math.min((M.Y - h0) / 2 - 10, J.w * 0.4, 190), u = D.doux(this.menu.t / 0.18), X = D.mix(this.menu.sx, J.w * (J.h < 480 ? 0.64 : 0.5), u), Y = D.mix(this.menu.sy, (h0 + M.Y) / 2, u), q = D.mix(R * 0.5, R, u);
      x.fillStyle = `rgba(15,10,16,${0.5 * u})`; x.fillRect(0, 0, J.w, J.h); x.save(); x.beginPath(); x.arc(X, Y, q, 0, D.TAU); x.clip(); x.translate(X, Y); x.scale(q / 170, q / 170); if (v.r) x.transform(0, 1, -1, 0, 0, 0); x.translate(-l.x, -l.y); this.dedans(x, J); x.restore(); S.anneau(x, X, Y, q, J.t, '#7dffb8');
    }
    /* une réponse : le dessin de la blessure sur son tissu (en expert, seulement le kanji) */
    image(x, i, X, Y, w, h, J) {
      D.arrondi(x, X, Y, w, h, 10); x.save(); x.clip(); x.fillStyle = '#123039'; x.fillRect(X, Y, w, h); x.translate(X + w / 2, Y + h / 2); if (!J.aide) { x.font = `${h * 0.72}px "Yuji Boku", serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe9dd'; x.fillText(FAM[i][0], 0, 3); x.textBaseline = 'alphabetic'; x.restore(); return; }
      const k = h / 150; x.scale(k, k); if (i === 0 || i === 4) os(x, [[-150, 0], [150, 0]], 34); if (i === 1) { x.fillStyle = '#b22c3a'; x.fillRect(-200, -100, 400, 200); for (let v = -90; v < 100; v += 20) D.trait(x, [[-200, v], [200, v + 6]], 5, 'rgba(246,150,140,.6)'); } if (i === 3) D.trait(x, [[-200, 0], [200, 0]], 11, 'rgba(70,190,255,.7)');
      this.lesion(x, { f: i === 4 ? 'os' : FAM[i][1], faux: i === 4, x: 0, y: 0, an: 0, g: 3 }, J); x.restore();
    }
    ecran(x, J) {
      if (J.etat !== 'jeu') return; if (this.phase === 'forme') { const X = J.w / 2, Y = J.h / 2, R = Math.min(J.w, J.h) * 0.24; x.lineWidth = 5; x.setLineDash([14, 14]); x.strokeStyle = 'rgba(125,255,184,.75)'; x.beginPath(); x.arc(X, Y, R, 0, D.TAU); x.stroke(); x.setLineDash([]); if (this.k > 0) { S.chakra(x, X, Y, R * (0.3 + this.k * 0.6), J.t, '#7dffb8', 0.8); S.viseur(x, X, Y, R + 12, '#8dffc4', this.k); } if (!J.ptr.bas) { const s = this.sens || 1; for (let i = 5; i >= 0; i--) { const a = (this.tour || 0) * s - i * 0.13 * s; D.ovale(x, X + Math.cos(a) * R, Y + Math.sin(a) * R, 15 - i * 2, 15 - i * 2, i ? `rgba(125,255,184,${0.5 - i * 0.08})` : '#d9ffe9'); } } return; }
      const p = J.portrait, w = p ? 128 : 200, X = p ? J.w - w - 12 : J.w - w - 24, Y = p ? 96 : 104; D.arrondi(x, X - 6, Y - 6, w + 12, 26, 13); x.fillStyle = 'rgba(15,12,17,.85)'; x.fill(); D.arrondi(x, X, Y, Math.max(8, w * this.en), 14, 7); x.fillStyle = this.en < 0.25 ? '#ff7a5a' : '#7dffb8'; x.fill(); for (let i = 0; i < this.n; i++) { const ok = i < this.les.filter((l) => l.vu === 1).length; D.ovale(x, X + 10 + i * 26, Y + 42, 9, 9, 'rgba(15,12,17,.85)'); D.ovale(x, X + 10 + i * 26, Y + 42, 6, 6, ok ? '#ff5a4a' : '#5a4c60'); }
      if (!this.menu) return; const M = this.cases(); this.loupe(x, J, M); D.arrondi(x, M.X + 4, M.Y + 7, M.L, M.H, 18); x.fillStyle = 'rgba(20,8,14,.45)'; x.fill(); D.arrondi(x, M.X, M.Y, M.L, M.H, 18); x.fillStyle = '#221c25'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#3a3040'; x.stroke(); x.textAlign = 'center'; x.font = '26px "Kaushan Script", cursive'; x.fillStyle = '#e9a6b6'; x.fillText('Qu\'est-ce que c\'est ?', J.w / 2, M.Y + 29);
      M.l.forEach(([a, b, c, d], i) => { const on = !J.ptr.doigt && J.ptr.sx >= a && J.ptr.sx <= a + c && J.ptr.sy >= b && J.ptr.sy <= b + d, t = FAM[i][2].split('|'); D.arrondi(x, a, b, c, d, 12); x.fillStyle = on ? '#d9637a' : '#fbf3df'; x.fill(); this.image(x, i, a + 5, b + 5, c - 10, d - 48, J); x.font = `600 ${c < 112 ? 14 : 16}px Outfit, sans-serif`; x.fillStyle = E; x.textAlign = 'center'; t.forEach((v, k) => x.fillText(v, a + c / 2, b + d - 25 + k * 17)); });
    }
  }
  KZ.exercice({
    vie: 86, limite: 80, bpm: 78, debut: (J) => new Scene(J),
    erreurs: { ancienne: ['旧', 'Pâle et sans rouge : ancienne blessure, déjà guérie.'], grave: ['危', 'Rouge et vive : cette blessure est récente.'], type: ['違', 'Ce n\'est pas ce type de blessure : compare avec les dessins.'], rien: ['無', 'Rien d\'anormal à cet endroit.'], epuise: ['尽', 'Sphère épuisée : ne reste pas trop longtemps au même endroit.'] },
  });
})();
