/* Fracture vue par transparence : tirer, aligner, relâcher, puis attelle et sangles. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, CY = 478, SX = 0.81, SH = 1.03, PX = 900 * SX;
  const osX = (X) => X < PX ? X / SX : 900 + (X - PX) / SH;
  class Scene {
    constructor(J, n) {
      this.J = J; this.n = n || 0; this.photo = KZ.Images.drap; this.tourne = true; this.zone = [1380, 640]; this.focus = { x: 720, y: 490 }; this.focusP = { x: 680, y: 490 }; this.fx = D.hasard(290, 520); this.s = Math.random() < 0.5 ? 1 : -1; this.ext = -D.hasard(26, 40); this.off = this.s * D.hasard(46, 66); this.o0 = this.off; this.phase = 'reduit'; this.tenu = 0; this.sg = []; this.sorti = 0; this.douleur = 0; this.max = 0; this.sp = D.hasard(2, 4); this.sx = 0;
      const r = D.graine(Math.floor(this.fx)); this.dents = Array.from({ length: 12 }, () => r() * 26 - 13); this.lot();
    }
    /* deux calques : bras + os, coupés en dents de scie au niveau de la fracture */
    lot() { const fait = (cote) => D.calque(1500, 1000, (x) => { x.beginPath(); const X = this.fx, y = (i) => 250 + i * 42; if (cote) { x.moveTo(1500, 0); x.lineTo(1500, 1000); x.lineTo(X, 1000); for (let i = 11; i >= 0; i--) x.lineTo(X + this.dents[i], y(i)); x.lineTo(X, 0); } else { x.moveTo(-10, 0); x.lineTo(X, 0); for (let i = 0; i < 12; i++) x.lineTo(X + this.dents[i], y(i)); x.lineTo(X, 1000); x.lineTo(-10, 1000); } x.closePath(); x.save(); x.clip(); const im = KZ.Images.os; x.shadowColor = '#7dffcb'; x.shadowBlur = 26; x.drawImage(im, 0, 0, 900, 1000, 0, 14, PX, 1000); x.drawImage(im, 900, 0, 600, 1000, PX, 14, 600 * SH, 1000); x.shadowBlur = 0; x.restore(); }, 0.8); this.prox = fait(0); this.dist = fait(1); }
    entre() { this.J.dire('Attrape la main et tire dans l\'axe'); }
    bas(p) { const J = this.J; if (this.phase === 'reduit') { if (p.x > 640 && p.y > 180 && p.y < 760) { this.px = p.x; this.py = p.y; this.e0 = this.ext; this.f0 = this.off; this.tire = true; Son.tissu(1); } } else if (this.phase === 'sangle') this.poser(p); }
    haut() { if (!this.tire) return; this.tire = false; const J = this.J; if (this.phase !== 'reduit') return; if (this.ext > 9) { J.note('rate', this.fx, CY, 'lache'); J.blesser(9); Son.os(); this.ext = -24; this.off = D.mix(this.off, this.o0, 0.5); this.max = 0; } }
    maj(dt) {
      const J = this.J, p = J.ptr; J.drain = 0.75; this.douleur = Math.max(0, this.douleur - dt); this.sp -= dt * J.vit; if (this.sp < 0) { this.sp = D.hasard(2.4, 4.6); this.sy = D.hasard(-1, 1); this.sk = 1; Son.vent(); } this.sk = Math.max(0, (this.sk || 0) - dt * 1.6);
      if (this.phase === 'reduit' && this.tire) {
        const libre = this.ext > 8 ? 1 : 0, jx = libre * this.sk * 14 * Math.sin(this.sk * 14), jy = libre * this.sk * 24 * (this.sy || 0), be = D.borne(this.e0 + (p.x - this.px) * 0.34 + jx, -44, 74), bo = D.borne(this.f0 + (p.y - this.py) * 0.5 + jy, -90, 90), ve = (be - this.ext) * 6, vo = (bo - this.off) * 6; const e = this.ext + ve * dt, colle = this.ext < 8;
        if (colle && Math.abs(this.off) > 9 && Math.abs(vo) > 60 && !this.gratte) { this.gratte = true; this.douleur = 1; J.note('rate', this.fx, CY, 'frotte'); J.blesser(6); Son.os(); }
        if (Math.abs(ve) > 190 && this.douleur <= 0) { this.douleur = 1; J.note('rate', this.fx, CY, ve > 0 ? 'brusque' : 'claque'); J.blesser(7); }
        this.ext = e; if (!colle || Math.abs(this.off) < 9) this.off += vo * dt; if (e > 10) this.gratte = false; if (e > 14 && !this.max) { this.max = 1; J.note('parfait', this.fx, CY - 30, null, 1.5); } if (e > 62 && this.douleur <= 0) { this.douleur = 1; J.note('rate', this.fx, CY, 'etire'); J.blesser(6); }
        if ((this.son = (this.son || 0) - dt) < 0 && Math.abs(ve) > 12) { this.son = 0.12; Son.tension(D.borne((e + 30) / 90, 0, 1)); }
        if (this.max && Math.abs(this.off) < 13 * J.tol && Math.abs(this.ext) < 6) { this.tenu += dt * J.vit; if (this.tenu > 0.7) { const o = Math.abs(this.off); J.note(o < 6 * J.tol ? 'parfait' : 'bien', this.fx, CY, null, 3); Son.os(); J.soigner(9); this.off *= 0.25; this.ext = 0; this.tire = false; this.phase = 'sangle'; this.pose = 0; J.dire('Place trois sangles sur l\'attelle'); } } else this.tenu = Math.max(0, this.tenu - dt * 2);
      }
      if (this.phase === 'sangle') this.pose = Math.min(1, this.pose + dt * 2.4); if (this.sorti) { this.sorti += dt; if (this.sorti > 0.9) { this.sorti = -99; J.etape(this.n); if (this.n >= (J.aide ? 1 : 2)) J.finir(true); else J.changer(new Scene(J, this.n + 1)); } }
    }
    poser(p) { const J = this.J; if (this.sorti || p.y < 200 || p.y > 760) return; const X = p.x, d = Math.abs(X - this.fx), v = Math.min(...this.sg.map((s) => Math.abs(s - X)), 999); let n = 'parfait', code = null; if (d < 72) { n = 'rate'; code = 'dessus'; } else if (v < 90) { n = 'rate'; code = 'groupe'; } else if (X > 800) { n = 'rate'; code = 'libre'; } else if (d < 105 || v < 130) n = 'bien'; J.note(n, X, CY, code); if (n === 'rate') return J.blesser(5); this.sg.push(X); Son.tissu(1.3); J.soigner(3); if (this.sg.length >= 3) { const g = this.sg.filter((s) => s < this.fx).length; if (g === 0 || g === 3) { J.note('rate', this.fx, CY, 'cotes'); this.sg.pop(); } else this.sorti = 0.01; } }
    dessine(x, J) {
      const bras = KZ.Images.avantbras, a = this.off * 0.0032, fx = this.fx, bout = (d) => { x.save(); if (d) { x.translate(fx + this.ext, CY + this.off); x.rotate(a); x.translate(-fx, -CY); } };
      const chair = (d) => { bout(d); x.beginPath(); if (d) x.rect(fx + 42, 0, 1600, 1000); else x.rect(-10, 0, fx - 32, 1000); x.clip(); x.save(); x.translate(16, 20); x.globalAlpha = 0.28; x.drawImage(S.silhouette('avantbras', '#5a6aa0'), 0, 0, 1500, 1000); x.restore(); x.drawImage(bras, 0, 0, 1500, 1000); x.globalAlpha = 0.72; x.drawImage(S.silhouette('avantbras', '#0f3b44'), 0, 0, 1500, 1000); x.restore(); };
      chair(0); chair(1);
      /* la peau reste continue entre les deux moitiés */
{ const T = (X) => { let i = 1; const L = [[240, 325, 625], [360, 344, 620], [480, 357, 615], [600, 367, 617]]; while (i < 3 && L[i][0] < X) i++; const u = (X - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return [D.mix(L[i - 1][1], L[i][1], u), D.mix(L[i - 1][2], L[i][2], u)]; }, c = Math.cos(a), n = Math.sin(a), R = (X, Y) => [fx + this.ext + (X - fx) * c - (Y - CY) * n, CY + this.off + (X - fx) * n + (Y - CY) * c], g = T(fx - 43), d = T(fx + 43), l = (k, dy) => [[fx - 90, T(fx - 90)[k] + dy], [fx - 43, g[k] + dy], R(fx + 43, d[k] + dy), R(fx + 90, T(fx + 90)[k] + dy)];
        const bande = (o, p, dx, dy, col) => { const E1 = D.echant(o, false, 8).filter((v) => v), E2 = D.echant(p, false, 8); x.beginPath(); E1.forEach((v, i) => i ? x.lineTo(v[0] + dx, v[1] + dy) : x.moveTo(v[0] + dx, v[1] + dy)); E2.reverse().forEach((v) => x.lineTo(v[0] + dx, v[1] + dy)); x.closePath(); x.fillStyle = col; x.fill(); };
        bande(l(0, 0), l(1, 0), 16, 20, 'rgba(90,106,160,.28)'); bande(l(0, 2), l(1, -2), 0, 0, '#4f605c'); bande(l(1, -58), l(1, -2), 0, 0, '#455350'); D.trait(x, l(0, 1), 6, '#1b2a2c'); D.trait(x, l(1, -1), 6, '#1b2a2c'); }
      x.drawImage(this.prox, 0, 0, 1500, 1000); bout(1); x.drawImage(this.dist, 0, 0, 1500, 1000); x.restore();
      if (this.phase === 'sangle') { const k = D.sortie(this.pose), y = CY + 118 + (1 - k) * 380; x.save(); x.translate(D.borne(fx + 20, 330, 470), y); x.rotate(1.57); S.sprite(x, 'attelle', 0, 0, 860, { ombre: 14 }); x.restore(); const T = [[0, 287, 623], [300, 334, 622], [600, 367, 617], [900, 263, 678]]; const sangle = (X, al) => { let i = 1; while (i < 3 && T[i][0] < X) i++; const t0 = T[i - 1], t1 = T[i], u = (X - t0[0]) / (t1[0] - t0[0]), h = D.mix(t0[1], t1[1], u) - 10, b = CY + 118 + 150; x.save(); x.globalAlpha = al; const P = [[X - 30, h, 1], [X - 36, (h + b) / 2], [X - 30, b, 1], [X + 30, b, 1], [X + 24, (h + b) / 2], [X + 30, h, 1]]; D.forme(x, P, '#e2cfa8'); x.save(); x.clip(); x.fillStyle = '#bfa479'; x.fillRect(X + 8, h, 40, b - h); x.restore(); D.trait(x, P, 6, E, true); D.arrondi(x, X - 24, (h + b) / 2 - 18, 48, 36, 8); x.fillStyle = '#9aa3ab'; x.fill(); x.lineWidth = 5; x.strokeStyle = E; x.stroke(); D.trait(x, [[X - 10, (h + b) / 2], [X + 14, (h + b) / 2]], 6, E); x.restore(); }; for (const s of this.sg) sangle(s, 1); if (J.ptr.vu && !this.sorti && this.pose >= 1) sangle(D.borne(J.ptr.x, 40, 880), 0.6); }
      if (this.tenu > 0) S.viseur(x, fx, CY - 210, 34, '#8dffc4', this.tenu / 0.7);
    }
  }
  KZ.exercice({
    vie: 84, limite: 70, bpm: 98, etapes: ['一', '二'], debut: (J) => new Scene(J),
    erreurs: { frotte: ['擦', 'Les deux bouts frottent : tire d\'abord, aligne ensuite.'], brusque: ['速', 'Traction trop brusque.'], claque: ['緩', 'Relâché d\'un coup : accompagne le retour.'], lache: ['離', 'Main lâchée sous tension : l\'os a sauté.'], etire: ['過', 'Trop tiré : les muscles se déchirent.'], dessus: ['折', 'Sangle posée sur la fracture.'], groupe: ['離', 'Sangles trop rapprochées.'], libre: ['手', 'Sangle posée sur la main, hors de l\'attelle.'], cotes: ['両', 'Il faut des sangles des deux côtés de la fracture.'] },
  });
})();
