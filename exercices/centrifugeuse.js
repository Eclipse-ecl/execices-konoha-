/* Centrifugeuse : équilibrer les tubes, tenir la vitesse, puis séparer les trois couches à la pipette. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, C = [560, 500], R = 330, RT = 219;
  const JAUNE = '#f0c95a', BLANC = '#f6ead8', ROUGE = '#a3101f', MELE = '#b01a28';
  const place = (i, a) => { const u = -Math.PI / 2 + i * Math.PI / 4 + (a || 0); return [C[0] + Math.cos(u) * RT, C[1] + Math.sin(u) * RT]; };
  /* 1 et 2 : le rotor */
  class Rotor {
    constructor(J) {
      this.J = J; this.photo = KZ.Images.comptoir; this.libre = (p) => p ? [560, 740, 860, 1390] : [700, 500, 1160, 880]; this.phase = 'charge'; this.a = 0; this.v = 0; const m = D.melange([0.35, 0.5, 0.65, 0.8]).slice(0, J.aide ? 3 : 4); this.tubes = D.melange(m.concat(m)).map((q, i) => ({ q, x0: 0, y0: 0, i, trou: null })); this.poser(); const k = Math.floor(Math.random() * 8), t = this.tubes[0]; t.trou = k; this.fixe = t; this.att = 0;
    }
    poser() { this.tubes.forEach((t, i) => { const p = this.J.portrait; t.x0 = p ? 260 + (i % 4) * 200 : 1055 + (i % 2) * 120; t.y0 = p ? 1080 + Math.floor(i / 4) * 220 : 190 + Math.floor(i / 2) * 205; }); }
    entre() { this.J.dire('Place les tubes pour équilibrer le rotor'); }
    pos(t) { return t === this.k ? [this.J.ptr.x, this.J.ptr.y] : t.trou == null ? [t.x0, t.y0] : place(t.trou, this.a); }
    bas(p) { const J = this.J; if (this.phase === 'charge') { let m = null, dm = 90; for (const t of this.tubes) { if (t === this.fixe) continue; const q = this.pos(t), d = Math.abs(p.x - q[0]) < 50 && t.trou == null ? Math.abs(p.y - q[1]) * 0.8 : D.dist(p.x, p.y, ...q); if (d < dm) { dm = d; m = t; } } if (m) { this.k = m; m.av = m.trou; m.trou = null; Son.metal(0.4); } else if (this.tubes.every((t) => t.trou != null) && D.dist(p.x, p.y, ...C) < 90) this.lancer(); } }
    haut(p) {
      const J = this.J, t = this.k; this.k = null; if (!t) return; let m = -1, dm = 74; for (let i = 0; i < 8; i++) { const q = place(i, this.a), d = D.dist(p.x, p.y, ...q); if (d < dm && !this.tubes.some((u) => u.trou === i)) { dm = d; m = i; } } if (m < 0) return; t.trou = m; Son.metal(0.9); const o = this.tubes.find((u) => u !== t && u.trou === (m + 4) % 8);
      if (o) { const ok = Math.abs(o.q - t.q) < 0.02; J.note(ok ? 'parfait' : 'rate', p.x, p.y, ok ? null : 'poids'); if (!ok) { J.blesser(7); t.trou = null; } } if (this.tubes.every((t) => t.trou != null)) J.dire('Touche le centre pour lancer');
    }
    lancer() { this.phase = 'tourne'; this.tenu = 0; this.cible = D.hasard(0.5, 0.62); this.J.dire('Maintiens pour accélérer, reste dans le vert'); Son.vent(); this.tac = 0; this.pg = D.hasard(0, 9); }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.45; this.poser(); if (this.phase === 'charge') { this.a = D.vague(J.t * 0.3, 2) * 0.02; return; } if (this.phase === 'freine') { this.v = Math.max(0, this.v - dt * 0.45); this.a += this.v * dt * 26; if (this.v <= 0) { this.phase = 'fini'; J.etape(0); J.changer(new Couches(J, 0)); } return; }
      if (this.phase !== 'tourne') return; const f = J.aide ? 0.05 : 0.09; this.v = D.borne(this.v + (p.bas ? 0.36 : -0.3) * dt * J.vit + D.vague(J.t * 1.7, this.pg) * f * dt * 3, 0, 1); this.a += this.v * dt * 26; if ((this.son = (this.son || 0) - dt) < 0) { this.son = 0.22 - this.v * 0.14; Son.frotte(0.15 + this.v * 0.5); } const l = J.aide ? 0.1 : 0.075, d = Math.abs(this.v - this.cible); this.cible = D.borne(this.cible + D.vague(J.t * 0.6, this.pg + 3) * dt * 0.07, 0.42, 0.72);
      if (d < l) { this.tenu += dt; this.tac += dt; this.ds = Math.max(this.ds || 0, d); if (this.tac > 1) { this.tac = 0; J.note(this.ds < l * 0.6 ? 'parfait' : 'bien', ...C); this.ds = 0; } } else { this.tac = Math.max(0, this.tac - dt); if (this.v > this.cible + l * 2.2) { J.secousse = Math.max(J.secousse, 0.6); if ((this.al = (this.al || 0) + dt) > 0.9) { this.al = 0; J.note('rate', ...C, 'vite'); J.blesser(8); } } else if (this.tenu > 0.5 && this.v < this.cible - l * 2) { if ((this.al = (this.al || 0) + dt) > 1.2) { this.al = 0; J.note('rate', ...C, 'lent'); J.blesser(5); } } }
      if (this.tenu > 5) { this.phase = 'freine'; J.soigner(8); Son.succes && Son.metal(1); J.dire(''); }
    }
    dessine(x, J) {
      x.fillStyle = 'rgba(16,14,30,.72)'; x.fillRect(-3000, -3000, 7500, 7000); D.ovale(x, C[0] + 14, C[1] + 20, R + 46, R + 46, 'rgba(8,4,14,.5)'); D.ovale(x, C[0], C[1], R + 44, R + 44, E); D.ovale(x, C[0], C[1], R + 36, R + 36, '#5b6672'); D.ovale(x, C[0], C[1], R + 14, R + 14, '#2d333c'); const fl = this.v > 0.12; x.save(); x.translate(...C); x.rotate(this.a); x.translate(-C[0], -C[1]); S.sprite(x, 'rotor', ...C, R * 2); x.restore();
      const tube = (t, X, Y, a) => { D.ovale(x, X, Y, 43, 43, E); D.ovale(x, X, Y, 37, 37, '#bfe6f2'); D.ovale(x, X, Y, 30, 30, MELE); D.ovale(x, X, Y, 30 * (1 - t.q) + 2, 30 * (1 - t.q) + 2, '#7a0e1a'); D.ovale(x, X - 12, Y - 13, 7, 5, 'rgba(255,255,255,.85)', -0.6); };
      for (const t of this.tubes) { if (t === this.k) continue; if (t.trou == null) S.tube(x, t.x0, t.y0, 190, [[MELE, 0, t.q]], { ombre: 8 }); else { const q = this.pos(t); tube(t, ...q); if (this.phase === 'charge') { const u = Math.atan2(q[1] - C[1], q[0] - C[0]), X = q[0], Y = q[1] - 4; S.tube(x, X, Y, 128, [[MELE, 0, t.q]], { ombre: 6 }); } } }
      if (fl) { x.save(); x.translate(...C); for (let i = 0; i < 26; i++) { const a = this.a * 1.0 + i * 0.7, r = 90 + (i * 47) % 230; x.lineWidth = 4 + (i % 3) * 3; x.strokeStyle = i % 2 ? `rgba(255,255,255,${this.v * 0.35})` : `rgba(170,20,34,${this.v * 0.5})`; x.beginPath(); x.arc(0, 0, r, a, a + 0.4 + this.v * 1.3); x.stroke(); } x.restore(); }
      if (this.phase === 'charge' && this.tubes.every((t) => t.trou != null)) { const k = 0.5 + 0.5 * Math.sin(J.t * 6); D.ovale(x, ...C, 58, 58, `rgba(141,255,196,${0.3 + k * 0.4})`); }
      if (this.k) S.tube(x, J.ptr.x, J.ptr.y + 20, 200, [[MELE, 0, this.k.q]], { ombre: 24, rot: 0.08 });
      if (this.phase === 'tourne' || this.phase === 'freine') { const l = J.aide ? 0.1 : 0.075; S.arc(x, C[0], C[1], 92, this.v, this.cible - l, this.cible + l); if (this.tenu > 0) S.viseur(x, C[0], C[1], R + 24, '#8dffc4', Math.min(1, this.tenu / 5)); }
    }
  }
  /* 3 : prélever chaque couche sans mélanger, puis la ranger dans le bon flacon */
  class Couches {
    constructor(J, n) { this.J = J; this.n = n; this.photo = KZ.Images.labo; this.libre = (p) => p ? [890, 510, 640, 860] : [860, 510, 1000, 860]; const a = D.hasard(0.36, 0.5), b = a + D.hasard(0.055, 0.075); this.lim = [a, b, D.hasard(0.88, 0.94)]; this.vol = [1, 1, 1]; this.trou = 0; this.but = D.melange([0, 1, 2]); this.pip = null; this.phase = 'aspire'; this.py = 160; this.trouble = 0; }
    entre() { this.J.dire('Prélève du haut vers le bas'); }
    Y(t) { return 880 - t * 640; }
    haute() { return this.vol[2] > 0 ? 2 : this.vol[1] > 0 ? 1 : this.vol[0] > 0 ? 0 : -1; }
    niveau() { const [a, b, c] = this.lim; return [a * this.vol[0], a * this.vol[0] + (b - a) * this.vol[1], a * this.vol[0] + (b - a) * this.vol[1] + (c - b) * this.vol[2]]; }
    flacon(i) { return [1105, 330 + i * 190]; }
    bas() {} 
    haut(p) { const J = this.J; if (!this.pip || this.pip.q < 0.05) return; for (let i = 0; i < 3; i++) { const f = this.flacon(i); if (D.dist(p.x, p.y, ...f) < 105) { const ok = this.but[i] === this.pip.c; J.note(ok ? (this.pip.q > 0.95 ? 'parfait' : 'bien') : 'rate', ...f, ok ? null : 'melange', 2); if (!ok) { J.blesser(10); this.pip = null; this.vol[this.pc] = 1; return; } this.fait = (this.fait || []).concat(i); Son.sang(0.3); this.pip = null; J.soigner(5); if (this.fait.length === 3) { J.etape(this.n + 1); if (this.n >= (J.aide ? 0 : 1)) J.finir(true); else J.changer(new Couches(J, this.n + 1)); } return; } } }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.6; this.trouble = Math.max(0, this.trouble - dt); if (!p.bas || p.x > 900) return; if (this.pip && this.pip.q >= 1) return; const dans = Math.abs(p.x - 700) < 90; if (!dans) return; const y = p.y, L = this.niveau(), yt = (this.Y(0) - y) / 640; if (yt > L[2] || yt < 0) return; const c = yt < L[0] ? 0 : yt < L[1] ? 1 : 2, h = this.haute();
      if (c !== h) { if (this.trouble <= 0) { this.trouble = 1.2; J.note('rate', p.x, p.y, 'profond'); J.blesser(8); } return; } if (!this.pip) this.pip = { c, q: 0 }; if (this.pip.c !== c) { if (this.trouble <= 0) { this.trouble = 1.2; J.note('rate', p.x, p.y, 'melange'); J.blesser(8); } return; }
      this.pc = c; const v = dt * (c === 1 ? 1.1 : 0.5) * J.vit; this.pip.q = Math.min(1, this.pip.q + v); this.vol[c] = Math.max(0, 1 - this.pip.q); if ((this.son = (this.son || 0) - dt) < 0) { this.son = 0.2; Son.sang(0.12); } if (this.pip.q >= 1) { J.note('parfait', p.x, p.y); J.dire('Range la couche dans son flacon'); }
    }
    dessine(x, J) {
      x.fillStyle = 'rgba(10,8,20,.55)'; x.fillRect(-3000, -3000, 7500, 7000); const L = this.niveau(), Y = (t) => this.Y(t), col = [ROUGE, BLANC, JAUNE]; /* grand tube */
      x.save(); x.translate(12, 16); D.arrondi(x, 610, 130, 180, 770, 88); x.fillStyle = 'rgba(8,4,14,.45)'; x.fill(); x.restore(); D.arrondi(x, 610, 130, 180, 770, [16, 16, 88, 88]); x.fillStyle = 'rgba(206,236,246,.94)'; x.fill(); x.save(); x.clip(); let b = 0; for (let i = 0; i < 3; i++) { const h = L[i]; if (h > b) { x.fillStyle = col[i]; x.fillRect(600, Y(h), 200, Y(b) - Y(h) + (i ? 0 : 60)); x.fillStyle = 'rgba(40,10,30,.18)'; x.fillRect(738, Y(h), 60, Y(b) - Y(h) + 60); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(700, Y(h), 90, 9, 0, 0, D.TAU); x.fill(); } b = h; } if (this.trouble > 0) for (let i = 0; i < 9; i++) D.ovale(x, 640 + (i * 37) % 120, Y(L[0]) - 40 + Math.sin(J.t * 6 + i) * 60, 18, 12, `rgba(163,16,31,${this.trouble * 0.4})`); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(630, 170, 16, 610); x.restore(); D.arrondi(x, 610, 130, 180, 770, [16, 16, 88, 88]); x.lineWidth = 9; x.strokeStyle = E; x.stroke(); D.arrondi(x, 594, 112, 212, 36, 14); x.fillStyle = '#dff2f8'; x.fill(); x.lineWidth = 8; x.stroke();
      /* flacons : disque = plaquettes et globules blancs, goutte = plasma, cellule rouge */
      for (let i = 0; i < 3; i++) { const [X, Yf] = this.flacon(i), c = this.but[i], ok = (this.fait || []).includes(i); D.ovale(x, X + 8, Yf + 60, 88, 30, 'rgba(8,4,14,.4)'); D.arrondi(x, X - 80, Yf - 66, 160, 134, 22); x.fillStyle = 'rgba(214,238,246,.95)'; x.fill(); x.save(); x.clip(); if (ok) { x.fillStyle = col[c]; x.fillRect(X - 80, Yf - 26, 160, 100); } x.restore(); D.arrondi(x, X - 80, Yf - 66, 160, 134, 22); x.lineWidth = 7; x.strokeStyle = E; x.stroke(); D.arrondi(x, X - 54, Yf - 88, 108, 28, 8); x.fillStyle = '#a7774a'; x.fill(); x.lineWidth = 6; x.stroke(); D.arrondi(x, X - 46, Yf - 38, 92, 84, 8); x.fillStyle = '#fbf3df'; x.fill(); x.lineWidth = 4; x.stroke(); if (c === 0) for (const [u, v] of [[-14, -10], [16, 4], [-10, 20]]) { D.ovale(x, X + u, Yf + 2 + v, 15, 12, E); D.ovale(x, X + u, Yf + 2 + v, 12, 9, '#d8303a'); D.ovale(x, X + u, Yf + 2 + v, 5, 3.5, '#8f1420'); } else if (c === 1) { D.ovale(x, X - 8, Yf + 2, 20, 20, E); D.ovale(x, X - 8, Yf + 2, 17, 17, '#f6ead8'); for (const [u, v] of [[-13, -2], [-3, 6], [-6, -6]]) D.ovale(x, X + u, Yf + 2 + v, 6, 6, '#8a68b8'); for (const [u, v] of [[24, -16], [28, 14], [18, 26]]) { D.ovale(x, X + u, Yf + 2 + v, 6, 5, E); D.ovale(x, X + u, Yf + 2 + v, 4, 3, '#c9a3dc'); } } else { const P = [[X, Yf - 28, 1], [X + 20, Yf + 6], [X, Yf + 32], [X - 20, Yf + 6]]; D.forme(x, P, JAUNE); D.trait(x, P, 5, E, true); } }
      const q = J.ptr, X = q.vu ? q.x : 820, y = q.vu ? q.y : 260; x.save(); x.translate(X, y); const pq = this.pip ? this.pip.q : 0; for (const [w, c] of [[30, E], [20, '#e4f4fa']]) { x.lineCap = 'butt'; x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(0, -40); x.lineTo(0, -330); x.stroke(); x.lineWidth = w * 0.5; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -44); x.stroke(); } if (pq > 0) { x.lineWidth = 18; x.strokeStyle = col[this.pip.c]; x.beginPath(); x.moveTo(0, -42); x.lineTo(0, -42 - pq * 250); x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(0, -4); x.lineTo(0, -44); x.stroke(); } D.ovale(x, 0, -372, 34, 50, E); D.ovale(x, 0, -372, 28, 44, '#d9637a'); D.ovale(x, -9, -388, 7, 14, '#ffc2cc'); x.restore();
    }
  }
  KZ.exercice({
    vie: 84, limite: 80, bpm: 76, etapes: ['一', '二'], debut: (J) => new Rotor(J),
    erreurs: { poids: ['衡', 'Tubes de poids différents face à face : le rotor vibre.'], vite: ['速', 'Trop vite : les cellules éclatent.'], lent: ['遅', 'Trop lent : le sang ne se sépare pas.'], profond: ['混', 'Pipette trop profonde : les couches se mélangent.'], melange: ['違', 'Couche versée dans le mauvais flacon.'] },
  });
})();
