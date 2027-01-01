/* Gestes des mises en situation. Chaque geste se joue sur place, en coordonnées locales autour de (ox, oy).
   op = la scène qui l'accueille : elle reçoit gesteFini(geste, note) à la fin. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, { tache, goutte, kunai, eclat } = KZ.Trace, { os, artere } = KZ.Corps;
  const G = (KZ.G = {});
  const outil = (x, nom, X, Y, h, J, o) => S.sprite(x, nom, X, Y, h, Object.assign({ ax: 0.5, ay: 0.985, rot: J.vue.r ? -2.5 : 2.45, ombre: J.ptr.bas ? 9 : 22 }, o));

  class Geste {
    constructor(op, o) { Object.assign(this, { op, J: op.J, C: op.C, o, ox: o.x, oy: o.y, e: o.e || 1, t: 0, refus: -9, fautes: 0, verre: true }); }
    loc(p) { return [(p.x - this.ox) / this.e, (p.y - this.oy) / this.e]; }
    mon(X, Y) { return [this.ox + X * this.e, this.oy + Y * this.e]; }
    get T() { return this.J.tol * (this.C.soutien > 0 ? 1.25 : 1); }
    note(type, X, Y, code, poids) { this.J.note(type, ...this.mon(X, Y), code, poids); }
    /* une faute par demi-seconde au plus, pour ne pas punir deux fois le même dérapage */
    rate(X, Y, code, mal) { if (this.J.duree - this.refus < 0.75) return; this.refus = this.J.duree; this.fautes++; this.note('rate', X, Y, code); this.J.blesser(mal == null ? 5 : mal); if (this.op.saigne && mal) this.op.saigne(...this.mon(X, Y), 0.5); }
    fini(type, X, Y) { if (this.clos) return; this.clos = true; if (this.fautes > 1) type = 'bien'; this.note(type, X || 0, Y || 0, null, 1.5); this.op.gesteFini(this, type); }
    son(f, n) { if ((this._s = (this._s || 0) - this.dt) < 0) { this._s = n; f(); } }
    /* un doigt montre le mouvement tant que le joueur n'a pas commencé (mode normal) */
    demo(x, f, d) { if (!this.J.aide || this.touche || this.t < 0.5) return; const u = (this.t % (d || 2.2)) / (d || 2.2), p = f(D.doux(Math.min(1, u * 1.25))); S.doigt(); x.save(); x.globalAlpha = u > 0.86 ? (1 - u) / 0.14 : Math.min(1, u * 9); S.sprite(x, 'doigt', p[0], p[1], 300, { ax: 0.5, ay: 0.9, rot: this.J.vue.r ? -2.5 : 2.5, ombre: 12 }); x.restore(); }
    /* la jauge se place à côté du geste, du premier côté où elle tient entière à l'écran */
    jauge(x, J, gx, gy, r, ...v) {
      const R = (r + 20) * this.e * J.vue.k, g = J.portrait ? [10, 150, J.w - 10, J.h - 64] : [10, 84, J.w - 92, J.h - 66], l = Math.hypot(gx, gy);
      const tient = ([X, Y]) => { const [a, b] = J.versEcran(...this.mon(X, Y)); return a - R >= g[0] && a + R <= g[2] && b - R >= g[1] && b + R <= g[3]; };
      const P = [[gx, gy], [-gx, -gy], [gy, gx], [-gy, -gx], [l * 0.75, l * 0.75], [-l * 0.75, l * 0.75], [l * 0.75, -l * 0.75], [-l * 0.75, -l * 0.75]], but = P.find(tient) || P[0];
      this.pj = this.pj ? [D.mix(this.pj[0], but[0], 0.14), D.mix(this.pj[1], but[1], 0.14)] : but; S.arc(x, ...this.pj, r, ...v);
    }
    bas() { this.touche = true; } haut() {} maj() {} dessine() {} final() {}
    /* sur un petit écran le doigt parcourt moins de pixels : la vitesse permise suit l'échelle */
    avance(dt) { this.t += dt; this.dt = dt; if (this.vmax) { if (this.v0 == null) this.v0 = this.vmax; this.vmax = this.v0 * D.borne(this.J.tol, 1, 1.5); } this.maj(dt); }
  }
  G.Geste = Geste;

  /* suivre une ligne sans dévier ni aller trop vite : inciser, bander, glisser un tube, tracer, désinfecter */
  G.Suivre = class extends Geste {
    constructor(op, o) { super(op, o); this.lg = new S.Ligne(o.pts); this.k = 0; this.v = 0; this.som = 0; this.nb = 0; this.tol = o.tol || 42; this.vmax = (o.vmax || 430) * (op.J.aide ? 1.15 : 1); }
    proche(X, Y) { let m = 1e9, r = null; const f = 190 / this.lg.l; for (let i = -6; i <= 30; i++) { const t = D.borne(this.k + f * i / 30, 0, 1), q = this.lg.a(t), d = D.dist(X, Y, q.x, q.y); if (d < m) { m = d; r = { t, d }; } } const c = r.t; for (let i = -8; i <= 8; i++) { const t = D.borne(c + f * i / 240, 0, 1), q = this.lg.a(t), d = D.dist(X, Y, q.x, q.y); if (d < m) { m = d; r = { t, d }; } } return r; }
    bas(p) { super.bas(); const [X, Y] = this.loc(p), q = this.lg.a(this.k); if (D.dist(X, Y, q.x, q.y) < 74 * this.T) { this.on = true; this.v = 0; this.hors = 0; } }
    haut() { this.on = false; }
    maj(dt) {
      const J = this.J; if (!this.on || !J.ptr.bas) { this.on = false; this.v = 0; return; } const [X, Y] = this.loc(J.ptr), q = this.proche(X, Y), tol = this.tol * this.T;
      if (q.d > tol) { this.hors = (this.hors || 0) + dt; if (this.hors > 0.14) { this.rate(X, Y, this.o.code || 'devie', this.o.mal); this.on = false; } return; } this.hors = 0;
      const a = Math.max(0, q.t - this.k), pas = Math.min(a, this.vmax * 1.5 * dt / this.lg.l), vit = a * this.lg.l / Math.max(dt, 0.008); this.v = D.mix(this.v, Math.min(vit, this.vmax * 2.4), Math.min(1, dt * 9)); this.k += pas; this.som += q.d * dt; this.nb += dt;
      if (this.v > this.vmax * 1.28) { this.rate(X, Y, this.o.codeV || 'vite', this.o.mal); this.v = this.vmax * 0.5; } if (pas > 0 && this.o.bruit) this.son(this.o.bruit, 0.16); if (this.op.suivi) this.op.suivi(this);
      if (this.k > 1 - Math.max(0.015, (this.T - 0.6) * 24 / this.lg.l)) { this.k = 1; const q2 = this.som / Math.max(0.01, this.nb) / tol; const f = this.lg.a(1); this.fini(q2 < 0.42 && !this.fautes ? 'parfait' : 'bien', f.x, f.y); }
    }
    reste(x, a, b, w, c, tirets) { x.beginPath(); const n = 50; for (let i = 0; i <= n; i++) { const q = this.lg.a(D.mix(a, b, i / n)); i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y); } x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = c; if (tirets) x.setLineDash(tirets); x.stroke(); x.setLineDash([]); }
    dessine(x, J) {
      if (this.o.dessous) this.o.dessous(x, this, J); if (this.o.trace) this.o.trace(x, this, J);
      if (J.aide || this.k > 0.02 || this.o.guide) { this.reste(x, this.k, 1, 11, 'rgba(36,18,28,.5)', [18, 20]); this.reste(x, this.k, 1, 6, this.o.coul || '#ffe9dd', [18, 20]); }
      const q = this.lg.a(this.k); if (!this.on) { const b = 1 + 0.16 * Math.sin(J.t * 6); D.ovale(x, q.x, q.y, 25 * b, 25 * b, E); D.ovale(x, q.x, q.y, 19 * b, 19 * b, '#8dffc4'); }
      const p = this.loc(J.ptr); if (this.on) { const v = this.v / this.vmax, c = v < 0.85 ? '#8dffc4' : v < 1.1 ? '#ffd76a' : '#ff6464'; S.viseur(x, q.x, q.y, 36, c, D.borne(v, 0.05, 1)); }
      if (this.o.outil && J.ptr.vu) (this.o.dessinOutil || outil)(x, this.o.outil, ...(this.on ? [q.x, q.y] : p), this.o.h || 400, J); this.demo(x, (u) => { const r = this.lg.a(D.mix(this.k, Math.min(1, this.k + (this.o.demo || 1)), u)); return [r.x, r.y]; }, 2.8);
    }
    final(x) { if (this.o.trace) { this.k = 1; this.o.trace(x, this, this.J); } }
  };

  /* écarter : tirer jusqu'à la bonne ouverture, sans déchirer */
  G.Ouvrir = class extends Geste {
    constructor(op, o) { super(op, o); this.v = 0; this.a = 0.7; this.b = op.J.aide ? 0.9 : 0.86; }
    h() { return this.op.champ.haut(); }
    bas(p) { super.bas(); const [X, Y] = this.loc(p), d = Math.abs(Math.abs(Y) - this.h()); if (Math.abs(X) < 170 && d < 84 * this.T) { this.on = true; this.s = Math.sign(Y) || -1; this.y0 = Math.abs(Y); this.v0 = this.v; } }
    haut() { if (!this.on) return; this.on = false; if (this.v >= this.a) this.fini(this.v <= this.b ? 'parfait' : 'bien', 0, -this.h()); else this.J.dire('Encore un peu, jusqu\'au vert'); }
    maj(dt) { const J = this.J; if (this.on && J.ptr.bas) { const Y = this.loc(J.ptr)[1] * this.s, c = this.v0 + (Y - this.y0) / 190; this.v = D.mix(this.v, D.borne(c, 0, 1.2), Math.min(1, dt * 7)); this.son(() => Son.tension(Math.min(1, this.v)), 0.09); if (this.v > 1.04) { this.rate(0, this.s * this.h(), 'dechire', 8); this.v = 0.5; this.on = false; } } this.op.champ.ouvre = 0.1 + 0.9 * Math.min(1, this.v / 0.86); }
    outils(x, J) { const h = this.h(); for (const s of [-1, 1]) S.sprite(x, 'ecarteur', 0, s * (h - 12), 400, { ax: 0.4, ay: 0.04, rot: s < 0 ? 3.14 : 0, ombre: 12 }); }
    dessine(x, J) { this.outils(x, J); this.jauge(x, J, 300, 0, 92, this.v / 1.1, this.a / 1.1, this.b / 1.1, J.aide); this.demo(x, (u) => [60, -this.h() - u * 130]); }
  };

  /* aspirer les flaques ; laisser la canule coller au tissu le blesse */
  G.Vider = class extends Geste {
    constructor(op, o) { super(op, o); this.l = op.champ.flaques; this.tot = this.l.reduce((a, b) => a + b.r, 0) || 1; this.colle = 0; }
    bas() { super.bas(); this.on = true; } haut() { this.on = false; this.colle = 0; }
    maj(dt) {
      const J = this.J, [X, Y] = this.loc(J.ptr); let touche = 0; if (this.on && J.ptr.bas) { for (const f of this.l) { const d = D.dist(X, Y, f.x, f.y); if (f.r > 0 && d < f.r + 26 * this.T) { f.r = Math.max(0, f.r - dt * (J.aide ? 72 : 58)); touche = 1; } } if (touche) { this.colle = Math.max(0, this.colle - dt * 2); this.son(() => Son.aspire(0.8), 0.17); } else { this.colle += dt; if (this.colle > (J.aide ? 1.3 : 0.9)) { this.colle = 0; this.rate(X, Y, 'succion', 6); } } }
      if (!J.aide) for (const f of this.l) if (f.r > 8 && !touche) f.r = Math.min(f.r0, f.r + dt * 3); const r = this.l.reduce((a, b) => a + b.r, 0); if (r / this.tot < 0.03) { this.l.length = 0; this.fini(this.fautes ? 'bien' : 'parfait', X, Y); }
    }
    dessine(x, J) { const [X, Y] = this.loc(J.ptr); if (J.ptr.vu) { const a = J.vue.r ? -2.5 : 2.3, v = [Math.sin(a), -Math.cos(a)]; x.save(); D.trait(x, [[X, Y], [X + v[0] * 130, Y + v[1] * 130]], 26, E); D.trait(x, [[X, Y], [X + v[0] * 130, Y + v[1] * 130]], 17, '#c9d2d8'); D.trait(x, [[X + v[0] * 130, Y + v[1] * 130], [X + v[0] * 260 + 40, Y + v[1] * 260], [X + v[0] * 620, Y + v[1] * 560 + 120]], 40, E); D.trait(x, [[X + v[0] * 130, Y + v[1] * 130], [X + v[0] * 260 + 40, Y + v[1] * 260], [X + v[0] * 620, Y + v[1] * 560 + 120]], 30, '#c9b48c'); x.restore(); D.ovale(x, X, Y, 11, 11, E); if (this.on && this.colle > 0.25) S.viseur(x, X, Y, 36, '#ff6464', this.colle / (J.aide ? 1.3 : 0.9)); } const f = this.l.find((q) => q.r > 20); if (f) this.demo(x, (u) => [f.x + Math.cos(u * 9) * 26, f.y + Math.sin(u * 9) * 18]); }
  };

  /* tirer un objet doucement et dans son axe : lame, éclat, aiguille, bulle de poison, clamp */
  G.Tirer = class extends Geste {
    constructor(op, o) { super(op, o); this.i = 0; this.u = 0; this.v = 0; this.l = o.objets; this.L = o.l || 230; this.vmax = (o.vmax || 250) * (op.J.aide ? 1.25 : 1); this.tol = o.tol || 46; }
    get q() { return this.l[this.i]; }
    pos(q, u) { return [q.x + Math.cos(q.an) * u, q.y + Math.sin(q.an) * u]; }
    prise() { const q = this.q; return this.pos(q, this.u + (this.o.manche || 0)); }
    bas(p) { super.bas(); const [X, Y] = this.loc(p), m = this.prise(); if (D.dist(X, Y, ...m) < 84 * this.T) { this.on = true; this.d = [X - m[0], Y - m[1]]; this.v = 0; } }
    haut() { this.on = false; }
    maj(dt) {
      const J = this.J, q = this.q; if (!this.on || !J.ptr.bas || !q) { this.on = false; this.lat = 0; return; } const [X, Y] = this.loc(J.ptr), dx = X - this.d[0] - q.x, dy = Y - this.d[1] - q.y, c = Math.cos(q.an), s = Math.sin(q.an), u = dx * c + dy * s - (this.o.manche || 0), lat = -dx * s + dy * c;
      const a = Math.max(0, u - this.u), vit = a / Math.max(0.008, dt); this.v = D.mix(this.v, Math.min(vit, this.vmax * 3), Math.min(1, dt * 8)); this.lat = lat; this.u = Math.max(this.u, Math.min(u, this.u + this.vmax * 1.6 * dt)); if (a > 1) this.son(() => this.o.bruit ? this.o.bruit() : Son.frotte(0.5), 0.14);
      if (this.v > this.vmax * 1.35) { this.rate(...this.prise(), this.o.codeV || 'arrache', 7); this.u *= 0.55; this.on = false; return; } if (Math.abs(lat) > this.tol * this.T && this.u < this.L * 0.8) { this.rate(...this.prise(), this.o.code || 'tordu', 7); this.on = false; return; }
      if (this.u >= this.L) { this.on = false; q.parti = 1; if (this.o.sorti) this.o.sorti(q, this.i); this.i++; this.u = 0; if (this.i >= this.l.length) this.fini(this.fautes ? 'bien' : 'parfait', ...this.pos(q, this.L)); else this.note(this.fautes ? 'bien' : 'parfait', ...this.pos(q, this.L), null, 0.7); }
    }
    dessine(x, J) {
      this.l.forEach((q, i) => { if (i < this.i) return; const p = this.pos(q, i === this.i ? this.u : 0); x.save(); x.translate(...p); this.o.dessin(x, q, i === this.i ? this.u / this.L : 0, J); x.restore(); }); const q = this.q; if (!q) return; const m = this.prise();
      if (J.aide || this.on) { const a = this.pos(q, this.L + (this.o.manche || 0)); x.setLineDash([14, 14]); D.trait(x, [m, a], 11, 'rgba(36,18,28,.45)'); D.trait(x, [m, a], 6, '#8dffc4'); x.setLineDash([]); KZ.Trace.fleche(x, this.pos(q, this.L - 30 + (this.o.manche || 0)), a, '#5fbf86', 11); }
      if (this.on) S.viseur(x, ...m, 46, this.v < this.vmax * 0.9 ? '#8dffc4' : this.v < this.vmax * 1.15 ? '#ffd76a' : '#ff6464', D.borne(this.v / this.vmax, 0.05, 1)); else S.viseur(x, ...m, 40 + 5 * Math.sin(J.t * 6), '#8dffc4');
      if (J.ptr.vu && this.o.outil) outil(x, this.o.outil, ...(this.on ? m : this.loc(J.ptr)), 400, J); this.demo(x, (u) => { const a = this.pos(q, u * this.L + (this.o.manche || 0)); return a; }, 3);
    }
  };

  /* recoudre : d'un point à son voisin d'en face */
  G.Coudre = class extends Geste {
    constructor(op, o) { super(op, o); this.lg = new S.Ligne(o.pts); this.n = o.n || 5; this.h = o.h || 56; this.p = []; for (let i = 0; i < this.n; i++) { const q = this.lg.a((i + 0.5) / this.n); this.p.push({ a: [q.x + q.nx * this.h, q.y + q.ny * this.h], b: [q.x - q.nx * this.h, q.y - q.ny * this.h], t: (i + 0.5) / this.n, f: 0 }); } }
    get fait() { return this.p.filter((q) => q.f).length / this.n; }
    bas(p) { super.bas(); const P = this.loc(p); let m = 62 * this.T; this.de = null; for (const q of this.p) { if (q.f) continue; for (const c of ['a', 'b']) { const d = D.dist(...P, ...q[c]); if (d < m) { m = d; this.de = { q, c, d }; } } } if (this.de) Son.frotte(1); else if (this.lg.proche(...P) && Math.abs(this.lg.proche(...P).d) < 20 && !this.J.aide) this.rate(...P, 'dedans', 4); }
    haut(p) { if (!this.de) return; const P = this.loc(p), { q, c, d } = this.de, b = q[c === 'a' ? 'b' : 'a'], e = D.dist(...P, ...b); this.de = null; if (D.dist(...P, ...q[c]) < 34) return; if (e > 50 * this.T) { this.rate(...P, 'biais', 4); return; } q.f = 1; Son.tissu(0.9); this.note(e + d < 46 * this.T ? 'parfait' : 'bien', ...b, null, 0.5); if (this.op.cousu) this.op.cousu(this); if (this.p.every((v) => v.f)) this.fini(this.fautes ? 'bien' : 'parfait', ...b); }
    points(x, seul) { for (const q of this.p) { if (!q.f) continue; D.trait(x, [q.a, q.b], 12, E); D.trait(x, [q.a, q.b], 6.5, '#f4efe6'); for (const c of [q.a, q.b]) { D.ovale(x, ...c, 9, 9, E); D.ovale(x, ...c, 5, 5, '#c23b44'); } } }
    dessine(x, J) {
      this.points(x); const P = this.loc(J.ptr); for (const q of this.p) { if (q.f) continue; const pres = Math.min(D.dist(...P, ...q.a), D.dist(...P, ...q.b)) < 150; if (!J.aide && !pres) continue; for (const c of [q.a, q.b]) { D.ovale(x, ...c, 14, 14, E); D.ovale(x, ...c, 9, 9, J.aide ? '#8dffc4' : '#e8b25a'); } }
      if (this.de && J.ptr.bas) { const a = this.de.q[this.de.c]; D.trait(x, [a, P], 11, E); D.trait(x, [a, P], 6, '#f4efe6'); } if (J.ptr.vu) { const an = this.de ? Math.atan2(P[1] - this.de.q[this.de.c][1], P[0] - this.de.q[this.de.c][0]) : 1.57, g = S.aiguille(x, ...P, an, 34); S.sprite(x, 'porteaiguille', g[0], g[1], 380, { ax: 0.44, ay: 0.97, rot: J.vue.r ? 1.0 : 2.55, ombre: 12 }); }
      const q = this.p.find((v) => !v.f); if (q) this.demo(x, (u) => [D.mix(q.a[0], q.b[0], u), D.mix(q.a[1], q.b[1], u)]);
    }
    final(x) { this.points(x); }
  };

  /* maintenir une pression sur un point qui bouge */
  G.Tenir = class extends Geste {
    constructor(op, o) { super(op, o); this.k = 0; this.R = o.r || 74; this.g = Math.random() * 9; this.dur = (o.dur || 2.6) * (op.J.aide ? 1 : 1.25); this.a = o.amp == null ? 46 : o.amp; }
    cible() { const c = this.C.soutien > 0 ? 0.4 : 1; return [this.a * c * D.vague(this.t * 1.1, this.g), this.a * 0.7 * c * D.vague(this.t * 1.3, this.g + 3)]; }
    bas() { super.bas(); this.on = true; } haut() { this.on = false; }
    maj(dt) { const J = this.J, c = this.cible(), d = D.dist(...this.loc(J.ptr), ...c), ok = this.on && J.ptr.bas && d < this.R * this.T; if (ok) { this.k += dt / this.dur; this.hors = 0; this.son(() => Son.gaze(0.6), 0.3); } else { this.k = Math.max(0, this.k - dt * 0.28); if (this.on && J.ptr.bas) { this.hors = (this.hors || 0) + dt; if (this.hors > 0.5) { this.hors = 0; this.rate(...this.loc(J.ptr), this.o.code || 'acote', 4); } } } if (this.k >= 1) this.fini(this.fautes ? 'bien' : 'parfait', ...c); if (this.o.fuite && !ok && Math.random() < dt * 5) this.op.saigne && this.op.saigne(...this.mon(...c), 0.35); }
    dessine(x, J) { const c = this.cible(), P = this.loc(J.ptr); if (!(this.on && J.ptr.bas)) { D.ovale(x, ...c, this.R, this.R * 0.8, 'rgba(255,70,60,.28)'); if (this.o.source) this.o.source(x, c, J); } S.viseur(x, ...c, this.R + 16, '#8dffc4', Math.max(0.01, this.k)); if (J.ptr.vu) { const nom = this.o.outil || 'compresse2'; S.sprite(x, nom, ...P, this.o.h || 170, { rot: 0.2, ombre: this.on ? 6 : 22, teinte: this.o.fuite ? '#a3141f' : null, force: 0.65 * this.k }); if (!this.o.nu) S.sprite(x, 'gantd', P[0] + 30, P[1] + (this.on ? 8 : -6), 330, { ax: 0.42, ay: 0.26, rot: J.vue.r ? -1.9 : -0.35, ombre: this.on ? 6 : 20 }); } this.demo(x, () => c, 1.8); }
    final(x) { if (this.o.garde) S.sprite(x, 'compresse2', 0, 0, 150, { rot: 0.2, ombre: 6, teinte: this.o.fuite ? '#a3141f' : null, force: 0.4 }); }
  };

  /* clamper du bon côté : en amont de la fuite, là d'où vient le sang */
  G.Clamper = class extends Geste {
    constructor(op, o) { super(op, o); const c = op.champ; this.sens = c.sens; this.tr = c.fuite; }
    bas() { super.bas(); this.on = true; }
    haut(p) { if (!this.on) return; this.on = false; const [X, Y] = this.loc(p), d = (this.tr - X) * this.sens; if (Math.abs(Y - this.op.champ.yv(X)) > 64 * this.T) return; if (d < -18) { this.rate(X, Y, 'aval', 8); return; } if (d < 34) { this.rate(X, Y, 'surtrou', 5); return; } this.op.champ.clamp = X; Son.metal(1); this.fini(d < 190 ? 'parfait' : 'bien', X, Y); }
    dessine(x, J) { const P = this.loc(J.ptr); if (J.ptr.vu) S.sprite(x, 'clamp', ...P, 380, { ay: 0.04, rot: J.vue.r ? -2.5 : 2.4, ombre: this.on ? 8 : 24 }); this.demo(x, () => [0, 110], 1.6); }
  };

  /* couper seulement ce qui est mort */
  G.Trier = class extends Geste {
    constructor(op, o) { super(op, o); this.l = op.champ.morts; this.verre = false; }
    bas(p) { super.bas(); const P = this.loc(p); this.coup = 0.18; let m = null, d0 = 1e9; for (const q of this.l) { if (q.v <= 0) continue; const d = D.dist(...P, q.x, q.y); if (d < q.r + 20 * this.T && d < d0) { d0 = d; m = q; } } if (!m) return; Son.metal(0.5); if (!m.mort) { this.rate(...P, 'vivant', 8); return; } m.v--; Son.tissu(0.8); if (m.v <= 0) this.note('parfait', m.x, m.y, null, 0.5); if (this.l.every((q) => !q.mort || q.v <= 0)) this.fini(this.fautes ? 'bien' : 'parfait', m.x, m.y); }
    maj(dt) { this.coup = Math.max(0, (this.coup || 0) - dt); }
    dessine(x, J) { if (J.ptr.vu) outil(x, 'ciseaux', ...this.loc(J.ptr), 400, J, { rot: (J.vue.r ? -2.4 : 2.4) + (this.coup ? Math.sin(J.t * 40) * 0.05 : 0) }); }
  };

  /* doser : maintenir pour pousser, lâcher au repère */
  G.Doser = class extends Geste {
    constructor(op, o) { super(op, o); this.neuf(); this.verre = false; }
    neuf() { const l = this.J.aide ? 0.15 : 0.1; this.a = D.hasard(0.45, 0.78); this.b = this.a + l; this.v = 0; }
    bas() { super.bas(); this.on = true; }
    haut() { if (!this.on) return; this.on = false; if (this.v < 0.04) return; if (this.v >= this.a && this.v <= this.b) { Son.bien(); this.fini(this.fautes ? 'bien' : 'parfait', 0, 0); } else if (this.v > this.b) { this.rate(0, 0, 'surdose', 9); this.neuf(); } }
    maj(dt) { if (this.on && this.J.ptr.bas) { this.v += dt * 0.34 * this.J.vit; this.son(() => Son.frotte(0.5), 0.12); if (this.v > 1) { this.on = false; this.rate(0, 0, 'surdose', 9); this.neuf(); } } }
    dessine(x, J) { S.sprite(x, 'seringue', 0, 0, 430, { ax: 0.5, ay: 0.985, rot: J.vue.r ? -2.3 : 2.3, ombre: 10 }); const g = J.vue.r ? [0, -190] : [-190, -10]; this.jauge(x, J, ...g, 104, this.v, this.a, this.b); this.demo(x, () => [0, 30], 1.6); }
  };

  /* agir en rythme : respirer, masser, relancer */
  G.Rythme = class extends Geste {
    constructor(op, o) { super(op, o); this.p = (o.periode || 1) / (op.J.aide ? 1 : 1.12); this.n = (o.n || 5) + (op.J.aide ? 0 : 2); this.ok = 0; this.h = -1.2 * this.p; this.pas = 0; this.verre = false; }
    bas() {
      super.bas(); if (this.h < -0.5 * this.p) return; const i = Math.round(this.h / this.p), e = Math.abs(this.h - i * this.p); if (i < this.pas) return; this.pas = i + 1; this.clic = 0.2; this.vide = 0; const g = J(this);
      if (e < 0.11 * g) { this.ok++; this.note('parfait', 0, -40, null, 0.5); } else if (e < 0.21 * g) { this.ok++; this.note('bien', 0, -40, null, 0.5); } else { this.rate(0, -40, this.o.code || 'rythme', 4); return; } this.o.bruit ? this.o.bruit() : Son.coeur(1, 0.2); this.J.soigner(1.5); if (this.ok >= this.n) this.fini(this.fautes ? 'bien' : 'parfait', 0, 0);
    }
    maj(dt) { this.h += dt; this.clic = Math.max(0, (this.clic || 0) - dt); const i = Math.floor((this.h - 0.3 * this.p) / this.p); if (i >= this.pas && this.h > 0) { this.pas = i + 1; this.vide = (this.vide || 0) + 1; if (this.touche || this.vide > 3) { if (this.vide > 1) { this.rate(0, -40, this.o.code || 'rythme', 4); this.vide = 0; } } } }
    dessine(x, J) { const u = this.h < 0 ? 0 : ((this.h / this.p) % 1), R = 104, r = R + (1 - u) * 150, k = this.clic ? 0.93 : 1; if (this.o.dessin) { x.save(); x.scale(k, k); this.o.dessin(x, J, this); x.restore(); } x.lineWidth = 15; x.strokeStyle = E; x.beginPath(); x.arc(0, 0, R, 0, D.TAU); x.stroke(); x.lineWidth = 8; x.strokeStyle = '#8dffc4'; x.stroke(); if (this.h >= -0.05) { x.lineWidth = 13; x.strokeStyle = E; x.beginPath(); x.arc(0, 0, r, 0, D.TAU); x.stroke(); x.lineWidth = 7; x.strokeStyle = u > 0.86 || u < 0.08 ? '#8dffc4' : '#ffe9dd'; x.stroke(); } for (let i = 0; i < this.n; i++) { const a = -1.57 + (i - (this.n - 1) / 2) * 0.24; D.ovale(x, Math.cos(a) * (R + 42), Math.sin(a) * (R + 42), 12, 12, E); D.ovale(x, Math.cos(a) * (R + 42), Math.sin(a) * (R + 42), 8, 8, i < this.ok ? '#8dffc4' : '#5a4c60'); } if (J.aide && !this.touche && this.h > 0) { S.doigt(); S.sprite(x, 'doigt', 0, u > 0.9 || u < 0.1 ? 10 : 46, 300, { ax: 0.5, ay: 0.9, rot: J.vue.r ? -2.5 : 2.5, ombre: 12 }); } }
  };
  const J = (g) => (g.J.aide ? 1.35 : 1) * (g.C.soutien > 0 ? 1.2 : 1);

  /* garder une puissance ou une chaleur dans la zone : ni trop, ni trop peu */
  G.Regle = class extends Geste {
    constructor(op, o) { super(op, o); this.v = 0; this.k = 0; this.dur = (o.dur || 3.4) * (op.J.aide ? 1 : 1.3); this.l = (o.larg || 0.26) * (op.J.aide ? 1.15 : 0.9); this.m = o.centre || 0.62; this.g = Math.random() * 9; this.verre = false; }
    zone() { const m = this.m + (this.o.bouge || 0) * D.vague(this.t * 0.8, this.g); return [D.borne(m - this.l / 2, 0.1, 0.9), D.borne(m + this.l / 2, 0.2, 0.97)]; }
    bas() { super.bas(); this.on = true; } haut() { this.on = false; }
    maj(dt) { const on = this.on && this.J.ptr.bas, [a, b] = this.zone(); this.v = D.borne(this.v + dt * (on ? 0.5 : -0.38), 0, 1); const ok = this.v >= a && this.v <= b; if (ok) { this.k += dt / this.dur; this.son(() => this.o.bruit ? this.o.bruit() : Son.chakra(0.3), 0.55); } else if (this.v > 0.985) { this.rate(0, 0, this.o.code || 'tropfort', this.o.mal || 6); this.v = 0.3; this.on = false; } else this.k = Math.max(0, this.k - dt * 0.06); if (this.k >= 1) this.fini(this.fautes ? 'bien' : 'parfait', 0, 0); }
    dessine(x, J) { const [a, b] = this.zone(); if (this.o.dessin) this.o.dessin(x, this, J); else S.chakra(x, 0, 0, 60 + this.v * 130, J.t, '#6dffb0', 0.95); S.viseur(x, 0, 0, 118, '#8dffc4', Math.max(0.01, this.k)); const g = J.vue.r ? [0, -236] : [-250, 0]; this.jauge(x, J, ...g, 96, this.v, a, b); if (!this.touche) this.demo(x, () => [0, 40], 1.8); else if (!this.o.nu && J.ptr.vu) { S.nue(); S.sprite(x, 'gantd', ...this.loc(J.ptr), 330, { ax: 0.45, ay: 0.4, rot: J.vue.r ? -1.8 : -0.4, ombre: 12 }); } }
  };

  /* réaligner un os : ramener le morceau sur son ombre et le tenir */
  G.Aligner = class extends Geste {
    constructor(op, o) { super(op, o); const s = Math.random() < 0.5 ? 1 : -1; this.p = [D.hasard(40, 76), s * D.hasard(66, 92)]; this.r = s * 0.22; this.p0 = this.p.slice(); this.k = 0; this.rem = new S.Remous(op.J.aide ? 3.4 : 2.1, 46); }
    bas(p) { super.bas(); const [X, Y] = this.loc(p); if (X > this.p[0] - 60 && X < this.p[0] + 420 && Math.abs(Y - this.p[1]) < 110 * this.T) { this.on = true; this.d = [X - this.p[0], Y - this.p[1]]; } }
    haut() { this.on = false; }
    maj(dt) { const J = this.J; this.rem.maj(dt * J.vit, J.t); const c = this.C.soutien > 0 ? 0.35 : 1; if (this.on && J.ptr.bas) { const [X, Y] = this.loc(J.ptr); this.p[0] = D.mix(this.p[0], X - this.d[0] + this.rem.dx * c * 0.8, Math.min(1, dt * 8)); this.p[1] = D.mix(this.p[1], Y - this.d[1] + this.rem.dy * c * 0.8, Math.min(1, dt * 8)); } const d = Math.hypot(...this.p), ok = this.on && d < 24 * this.T; if (ok) { this.k += dt / (J.aide ? 0.9 : 1.2); this.son(() => Son.os(), 0.5); } else this.k = Math.max(0, this.k - dt); if (d > 190) { this.rate(...this.p, 'ecarte', 7); this.p = this.p0.slice(); this.on = false; } if (this.k >= 1) { this.p = [0, 0]; if (this.op.champ) this.op.champ.os = 0; Son.os(); this.fini(this.fautes ? 'bien' : 'parfait', 0, 0); } }
    morceau(x, X, Y, r, al) { x.save(); x.globalAlpha = al; x.translate(X, Y); x.rotate(r); os(x, [[26, 0], [420, 0]], 84); D.forme(x, [[30, -46, 1], [4, -22, 1], [22, -4, 1], [-4, 16, 1], [30, 46, 1]], KZ.Corps.OSO); D.trait(x, [[30, -46, 1], [4, -22, 1], [22, -4, 1], [-4, 16, 1], [30, 46, 1]], 9, E); x.restore(); }
    dessine(x, J) { if (J.aide) this.morceau(x, 0, 0, 0, 0.28); const d = Math.hypot(...this.p) / 110; this.morceau(x, ...this.p, this.r * Math.min(1, d), 1); if (this.k > 0) S.viseur(x, 0, 0, 92, '#8dffc4', this.k); this.demo(x, (u) => [D.mix(this.p0[0], 0, u) + 180, D.mix(this.p0[1], 0, u)]); }
  };

  /* frotter pour faire disparaître des taches : table, mains, plaie sale, suie */
  G.Frotter = class extends Geste {
    constructor(op, o) { super(op, o); this.l = o.taches; this.verre = false; }
    bas(p) { super.bas(); this.on = true; this.a = this.loc(p); } haut() { this.on = false; }
    maj() { const J = this.J; if (!this.on || !J.ptr.bas) return; const P = this.loc(J.ptr), d = D.dist(...P, ...this.a); this.a = P; if (d < 1) return; for (const q of this.l) { if (q.v <= 0) continue; if (D.dist(...P, q.x, q.y) < q.r + 46 * this.T) { q.v -= Math.min(d, 90) / (this.o.force || (J.aide ? 150 : 210)); if (q.v <= 0) { J.eclats(...J.versEcran(...this.mon(q.x, q.y)), this.o.coul || '#bfe9ff', 9); Son.bien(); } } } this.son(() => Son.frotte(0.7), 0.15); if (this.l.every((q) => q.v <= 0)) this.fini('parfait', ...P); }
    dessine(x, J) { if (this.o.dessous) this.o.dessous(x, this, J); for (const q of this.l) if (q.v > 0) { x.globalAlpha = 0.25 + 0.75 * Math.min(1, q.v); this.o.dessin(x, q, J); x.globalAlpha = 1; } if (J.ptr.vu && this.o.outil) S.sprite(x, this.o.outil, ...this.loc(J.ptr), this.o.h || 170, Object.assign({ rot: 0.3 + (this.on ? Math.sin(J.t * 18) * 0.05 : 0), ombre: this.on ? 6 : 20 }, this.o.so)); const q = this.l.find((v) => v.v > 0); if (q) this.demo(x, (u) => [q.x + Math.sin(u * 15) * 60, q.y + Math.cos(u * 7) * 16]); }
  };

  /* tourner pour serrer : garrot, ligature */
  G.Tourner = class extends Geste {
    constructor(op, o) { super(op, o); this.v = 0; this.a = 0.68; this.b = op.J.aide ? 0.88 : 0.83; this.r = 0; this.verre = false; }
    bas(p) { super.bas(); this.on = true; const P = this.loc(p); this.an = Math.atan2(P[1], P[0]); }
    haut() { if (!this.on) return; this.on = false; if (this.v >= this.a) this.fini(this.v <= this.b && !this.fautes ? 'parfait' : 'bien', 0, 0); }
    maj(dt) { const J = this.J; if (this.on && J.ptr.bas) { const P = this.loc(J.ptr), a = Math.atan2(P[1], P[0]); let e = a - this.an; e = Math.atan2(Math.sin(e), Math.cos(e)); this.an = a; if (Math.hypot(...P) > 26) { if (!this.sens && Math.abs(e) > 0.03) this.sens = Math.sign(e); if (Math.sign(e) === this.sens) { this.v += Math.abs(e) / (J.aide ? 13 : 16); this.r += e; this.son(() => Son.tension(Math.min(1, this.v)), 0.1); } } if (this.v > 1) { this.rate(0, 0, 'tropserre', 7); this.v = 0.45; this.on = false; } } else this.v = Math.max(0, this.v - dt * 0.05); }
    corps(x) { const s = 1 - this.v * 0.16; if (this.o.dessin) { this.o.dessin(x, this, s); return; } x.save(); x.scale(s, 1); S.sprite(x, 'garrot', 0, 0, 250, { ombre: 8, rot: this.J.vue.r ? 0 : 0 }); x.restore(); S.sprite(x, 'baton', 0, 0, 200, { rot: this.r + 0.8, ombre: 8 }); }
    dessine(x, J) { this.corps(x); const g = J.vue.r ? [0, -230] : [-240, 0]; this.jauge(x, J, ...g, 92, this.v / 1.05, this.a / 1.05, this.b / 1.05, J.aide); this.demo(x, (u) => [Math.cos(u * 6.283 - 1) * 110, Math.sin(u * 6.283 - 1) * 110], 2); }
    final(x) { this.corps(x); }
  };

  /* poser des éléments aux bons endroits, sans toucher la zone fragile */
  G.Placer = class extends Geste {
    constructor(op, o) { super(op, o); this.l = o.cibles.map((c) => ({ x: c[0], y: c[1], r: c[2] || 0, f: 0 })); this.verre = false; }
    bas(p) { super.bas(); const P = this.loc(p), I = this.o.interdit; let m = null, d0 = 78 * this.T; for (const q of this.l) { const d = D.dist(...P, q.x, q.y); if (!q.f && d < d0) { d0 = d; m = q; } } if (I && D.dist(...P, I[0], I[1]) < I[2] && d0 > 30) { this.rate(...P, this.o.code || 'touche', 7); return; } if (!m) return; m.f = 1; (this.o.bruit || (() => Son.gaze(1)))(); this.note(d0 < 40 * this.T ? 'parfait' : 'bien', m.x, m.y, null, 0.4); if (this.l.every((q) => q.f)) this.fini(this.fautes ? 'bien' : 'parfait', m.x, m.y); }
    un(x, q, o) { if (this.o.dessin) { x.save(); x.translate(q.x, q.y); x.rotate(q.r); if (o && o.alpha) x.globalAlpha = o.alpha; this.o.dessin(x, q); x.restore(); } else S.sprite(x, this.o.sprite || 'compresse', q.x, q.y, this.o.h || 120, Object.assign({ rot: q.r, ombre: 6 }, o)); }
    dessine(x, J) { if (this.o.dessous) this.o.dessous(x, this, J); for (const q of this.l) { if (q.f) this.un(x, q); else if (J.aide) this.un(x, q, { alpha: 0.3 + 0.12 * Math.sin(J.t * 5), ombre: 0 }); } if (J.ptr.vu && !J.ptr.doigt) { const P = this.loc(J.ptr); this.un(x, { x: P[0], y: P[1], r: 0 }, { ombre: 18 }); } const q = this.l.find((v) => !v.f); if (q) this.demo(x, () => [q.x, q.y], 1.5); }
    final(x) { if (this.o.dessous) this.o.dessous(x, this, this.J); for (const q of this.l) if (q.f) this.un(x, q); }
  };

  /* enfiler ou changer ses gants : tirer par la manchette, lentement, sans toucher les doigts */
  G.Enfiler = class extends Geste {
    constructor(op, o) { super(op, o); S.nue(); for (const n of ['gantg', 'gantd']) if (!KZ.Images[n + 'v']) { const im = KZ.Images[n]; KZ.Images[n + 'v'] = D.calque(im.width, im.height, (x) => { x.drawImage(im, 0, 0, im.width, im.height * 0.7, 0, 0, im.width, im.height * 0.7); }); } this.n = o.n || 2; this.i = 0; this.u = 0; this.v = 0; this.H = 440; this.D = 250; this.verre = false; this.vmax = op.J.aide ? 430 : 360; }
    X(i) { return this.n === 2 ? (i ? 165 : -165) : 0; }
    /* les bras entrent par le bas de l'écran */
    avance(dt) { const J = this.J; if (!this.on) { const y = J.versMonde(J.w / 2, J.h)[1] - this.H * 0.49 * this.e; if (Math.abs(y - this.oy) > 0.5) this.oy = this.t ? D.mix(this.oy, y, Math.min(1, dt * 9)) : y; } super.avance(dt); }
    manche() { return [this.X(this.i), this.H * 0.2 - (1 - this.u) * this.D]; }
    bas(p) { super.bas(); const [X, Y] = this.loc(p), m = this.manche(); if (Math.abs(X - m[0]) < 130 && Math.abs(Y - m[1]) < 62 * this.T) { this.on = true; this.d = Y - m[1]; this.v = 0; return; } if (Math.abs(X - m[0]) < 130 && Y < m[1] - 62 * this.T && Y > m[1] - this.H * 0.75) this.rate(X, Y, 'gantdoigts', 4); }
    haut() { this.on = false; }
    maj(dt) { const J = this.J; if (!this.on || !J.ptr.bas) { this.on = false; return; } const Y = this.loc(J.ptr)[1] - this.d, c = D.borne(1 - (this.H * 0.2 - Y) / this.D, 0, 1), a = Math.max(0, c - this.u) * this.D; this.v = D.mix(this.v, Math.min(a / Math.max(0.008, dt), this.vmax * 3), Math.min(1, dt * 9)); this.u = Math.max(this.u, Math.min(c, this.u + this.vmax * 1.4 * dt / this.D)); if (a > 1) this.son(() => Son.tension(this.u * 0.7), 0.1); if (this.v > this.vmax * 1.35) { this.rate(...this.manche(), 'ganttroue', 4); this.u = 0; this.on = false; return; } if (this.u > 0.985) { this.on = false; this.i++; this.u = 0; Son.gaze(1); const m = [this.X(this.i - 1), 0]; if (this.i >= this.n) this.fini(this.fautes ? 'bien' : 'parfait', ...m); else this.note(this.fautes ? 'bien' : 'parfait', ...m, null, 0.6); } }
    dessine(x, J) { for (let i = 0; i < this.n; i++) { const g = this.n === 2 ? (i ? 'd' : 'g') : 'd', X = this.X(i); if (i < this.i) { S.sprite(x, 'gant' + g, X, 0, this.H, { ombre: 10 }); continue; } S.sprite(x, 'nue' + g, X, 0, this.H, { ombre: 10 }); if (i === this.i) { S.sprite(x, 'gant' + g + 'v', X, -(1 - this.u) * this.D, this.H * (1.02 - 0.02 * this.u), { ombre: 14 * (1 - this.u), alpha: 0.96 }); } } const m = this.manche(); if (this.i < this.n) { if (this.on) S.viseur(x, ...m, 44, this.v < this.vmax * 0.85 ? '#8dffc4' : this.v < this.vmax * 1.1 ? '#ffd76a' : '#ff6464', D.borne(this.v / this.vmax, 0.05, 1)); else if (J.aide) S.viseur(x, ...m, 40 + 5 * Math.sin(J.t * 6), '#8dffc4'); this.demo(x, (u) => [m[0], m[1] + u * this.D], 2.6); } }
  };

  /* trier : chaque objet va à sa place. o.objets = [{n, h, ou, sale}], o.lieux = [{id, x, y, r, dessin}] */
  G.Ranger = class extends Geste {
    constructor(op, o) { super(op, o); this.l = o.objets; this.verre = false; this.faits = []; }
    bas(p) { super.bas(); const P = this.loc(p); let m = null, d0 = 86 * this.T; for (const q of this.l) { if (q.f) continue; const d = D.dist(...P, q.x, q.y); if (d < d0) { d0 = d; m = q; } } if (!m) return; if (m.touche && m.touche(this)) return; this.q = m; this.d = [P[0] - m.x, P[1] - m.y]; Son.metal(0.3); }
    haut() { const q = this.q; if (!q) return; this.q = null; const P = [q.x, q.y], l = this.o.lieux.find((v) => D.dist(...P, v.x, v.y) < v.r + 30 * this.T); if (!l) { q.v = 1; return; } const e = this.o.juge(q, l, this); if (e) { this.rate(...P, e, 4); q.v = 1; return; } q.f = l.id; q.x = l.x + D.hasard(-0.4, 0.4) * l.r; q.y = l.y + D.hasard(-0.34, 0.34) * l.r; Son.metal(0.6); this.note('parfait', l.x, l.y, null, 0.5); if (this.l.every((v) => v.f || v.leurre)) this.fini(this.fautes ? 'bien' : 'parfait', l.x, l.y); }
    maj(dt) { const J = this.J, q = this.q; if (q && J.ptr.bas) { const P = this.loc(J.ptr); q.x = P[0] - this.d[0]; q.y = P[1] - this.d[1] - (J.ptr.doigt ? 26 : 0); } else for (const v of this.l) if (v.v && !v.f) { v.x = D.mix(v.x, v.x0, Math.min(1, dt * 9)); v.y = D.mix(v.y, v.y0, Math.min(1, dt * 9)); } }
    un(x, q, pris) { x.save(); x.translate(q.x, q.y); if (q.f) x.scale(0.72, 0.72); const o = { rot: q.r || 0, ombre: pris ? 24 : 8 }; S.sprite(x, q.n, 0, 0, q.h, o); if (q.sale) { const P = [[-0.1, -0.18, 15], [0.06, 0.1, 19], [-0.04, 0.3, 12]]; x.rotate(q.r || 0); P.forEach(([a, b, c], i) => tache(x, a * q.h * 0.3, b * q.h, c * Math.min(0.62, q.h / 300), q.sale, 4 + i * 3, 0.8)); } x.restore(); }
    dessine(x, J) { for (const l of this.o.lieux) l.dessin(x, l, J); for (const q of this.l) if (q.f) this.un(x, q); for (const q of this.l) if (!q.f && q !== this.q) this.un(x, q); if (this.q) this.un(x, this.q, 1); const q = this.l.find((v) => !v.f && !v.leurre); if (q && this.o.demo) { const l = this.o.lieux[0]; this.demo(x, (u) => [D.mix(q.x, l.x, u), D.mix(q.y, l.y, u)]); } }
  };

  /* ---------- catalogue : un soin → un geste réglé ---------- */
  const bandes = (x, g) => { const n = 9, m = Math.round(g.k * n); for (let i = 0; i < m; i++) { const q = g.lg.a((i + 0.5) / n); x.save(); x.translate(q.x, q.y); x.rotate(Math.atan2(q.ty, q.tx) + (i % 2 ? 0.1 : -0.08)); D.arrondi(x, -42, -g.o.large / 2, 84, g.o.large, 10); x.fillStyle = E; x.fill(); D.arrondi(x, -36, -g.o.large / 2 + 5, 72, g.o.large - 10, 8); x.fillStyle = i % 2 ? '#e9e1cf' : '#f6f1e4'; x.fill(); D.trait(x, [[-30, -g.o.large / 2 + 16], [-26, g.o.large / 2 - 16]], 3, 'rgba(120,100,90,.35)'); x.restore(); } };
  const ligne = (a, b, c) => [[-a, b], [-a / 3, -b * 0.6], [a / 3, c || b * 0.5], [a, -b * 0.4]];
  const cercle = (rx, ry, t) => { const P = []; for (let i = 0; i <= 26; i++) { const a = -1.57 + i / 26 * D.TAU * (t || 0.97); P.push([Math.cos(a) * rx, Math.sin(a) * ry]); } return P; };
  const sprite = (n, h, o) => (x) => S.sprite(x, n, 0, 0, h, o);
  const F = (KZ.Gestes = {
    inciser: (op, o) => new G.Suivre(op, Object.assign({ pts: ligne(330, D.hasard(-22, 22)), outil: 'scalpel', h: 420, tol: 34, vmax: 330, bruit: () => Son.tissu(0.5), code: 'devie', mal: 5, coul: '#a3202f' }, o)),
    ecarter: (op, o) => new G.Ouvrir(op, o), aspirer: (op, o) => new G.Vider(op, o), clamper: (op, o) => new G.Clamper(op, o), couper: (op, o) => new G.Trier(op, o), injecter: (op, o) => new G.Doser(op, o), aligner: (op, o) => new G.Aligner(op, o),
    declamper: (op, o) => { const c = op.champ; return new G.Tirer(op, Object.assign({ objets: [{ x: c.clamp, y: c.yv(c.clamp), an: -1.57 }], l: 170, vmax: 150, tol: 70, manche: -60, codeV: 'brusque', dessin: (x) => S.sprite(x, 'clamp', 0, 0, 340, { ay: 0.04, rot: 3.14, ombre: 10 }), sorti: () => { c.clamp = null; } }, o)); },
    extraire: (op, o) => { const c = op.champ; return new G.Tirer(op, Object.assign({ objets: c.objets, l: 230, manche: c.objet.manche || 0, outil: 'pince', dessin: (x, q, k) => c.objet.dessin(x, q, k), code: 'tordu' }, o)); },
    recoudre: (op, o) => new G.Coudre(op, Object.assign({ pts: [[-170, 10], [0, -8], [170, 8]], n: 4 }, o)),
    fermer: (op, o) => new G.Coudre(op, Object.assign({ pts: ligne(330, 12), n: op.J.aide ? 5 : 6, h: 70 }, o)),
    compresser: (op, o) => new G.Tenir(op, Object.assign({ fuite: 1, garde: 1 }, o)),
    chakra: (op, o) => new G.Regle(op, Object.assign({ bouge: op.J.aide ? 0.08 : 0.16 }, o)),
    couverture: (op, o) => new G.Regle(op, Object.assign({ dur: 2.6, code: 'tropchaud', nu: 1, bruit: () => Son.gaze(0.6), dessin: (x, g) => { S.sprite(x, 'couverture', 0, 20, 300, { ombre: 14 }); KZ.Trace.halo(x, 0, 0, 210, '#ff8b3d', 0.1 + g.v * 0.5); } }, o)),
    choc: (op, o) => new G.Rythme(op, Object.assign({ n: 5, periode: 1.05, dessin: (x, J, g) => { S.chakra(x, 0, 0, 96, J.t, '#ffe04a', g.clic ? 1 : 0.35); } }, o)),
    masser: (op, o) => new G.Rythme(op, Object.assign({ n: 8, periode: 0.62, dessin: (x, J, g) => S.sprite(x, 'mains', 0, 30, 330, { ombre: g.clic ? 4 : 16, rot: J.vue.r ? -1.57 : 0 }), bruit: () => Son.coeur(1.2, 0) }, o)),
    ballon: (op, o) => new G.Rythme(op, Object.assign({ n: 4, periode: 1.5, code: 'souffle', bruit: () => Son.inspire(), dessin: (x, J, g) => S.sprite(x, 'ballon', 0, 0, g.clic ? 262 : 290, { ombre: 12, rot: J.vue.r ? -1.57 : 0 }) }, o)),
    perfuser: (op, o) => new G.Doser(op, o),
    garrot: (op, o) => new G.Tourner(op, Object.assign({ dessin: (x, g, s) => { const m = g.o.demi || 135, w = 58 * (1 - 0.18 * (1 - s)); D.trait(x, [[0, -m, 1], [9, 0], [0, m, 1]], w + 16, E); D.trait(x, [[0, -m, 1], [9, 0], [0, m, 1]], w, '#7a4a2a'); D.trait(x, [[-15, -m + 8, 1], [-6, 0], [-15, m - 8, 1]], 8, '#a8703f'); D.trait(x, [[17, -m + 8, 1], [26, 0], [17, m - 8, 1]], 6, '#56301a'); x.save(); x.rotate(g.r || 0); D.arrondi(x, -98, -14, 196, 28, 13); x.fillStyle = E; x.fill(); D.arrondi(x, -91, -7, 182, 14, 7); x.fillStyle = '#d8b06a'; x.fill(); x.restore(); D.ovale(x, 0, 0, 25, 25, E); D.ovale(x, 0, 0, 17, 17, '#a8703f'); } }, o)), ligature: (op, o) => new G.Tourner(op, Object.assign({ dessin: (x, g, s) => { const m = g.o.demi || 135; for (const X of [-34, 34]) { x.save(); x.scale(s, 1); D.trait(x, [[X, -m], [X + 14, 0], [X, m]], 26, E); D.trait(x, [[X, -m], [X + 14, 0], [X, m]], 15, '#6dffb0'); x.restore(); } S.chakra(x, 0, 0, 60 + g.v * 70, g.J.t, '#6dffb0', 0.6); } }, o)),
    caler: (op, o) => new G.Placer(op, Object.assign({ cibles: [[-92, 20, 0.15], [92, 20, -0.15], [-52, 96, 0.5], [52, 96, -0.5]], interdit: [0, -40, 54], code: 'lamebouge' }, o)),
    attelle: (op, o) => new G.Placer(op, Object.assign({ cibles: [[-230, 0], [-130, 0], [130, 0], [230, 0]], interdit: [0, 0, 74], code: 'surfracture', dessous: (x) => { for (const s of [-1, 1]) { const Y = s * 112 - 27; D.arrondi(x, -322, Y + 8, 644, 54, 16); x.fillStyle = 'rgba(36,18,28,.3)'; x.fill(); D.arrondi(x, -322, Y, 644, 54, 16); x.fillStyle = '#c08a4e'; x.fill(); D.arrondi(x, -316, Y + 32, 632, 18, 9); x.fillStyle = '#9a6a38'; x.fill(); D.trait(x, [[-290, Y + 16], [-80, Y + 20], [120, Y + 13], [290, Y + 18]], 4, 'rgba(90,54,24,.6)'); D.arrondi(x, -322, Y, 644, 54, 16); x.lineWidth = 9; x.strokeStyle = E; x.stroke(); } }, dessin: (x) => { x.fillStyle = E; x.fillRect(-24, -138, 48, 276); x.fillStyle = '#f4efe2'; x.fillRect(-18, -132, 36, 264); x.fillStyle = 'rgba(120,100,90,.25)'; x.fillRect(4, -132, 14, 264); } }, o)),
    collier: (op, o) => new G.Tenir(op, Object.assign({ outil: 'gantsplies', h: 10, amp: 64, dur: 3, code: 'tetebouge' }, o)),
    delimiter: (op, o) => new G.Suivre(op, Object.assign({ pts: cercle(150, 120), vmax: 430, tol: 46, mal: 0, code: 'bordrate', guide: 0, coul: '#dfe9ff', demo: 0.4, trace: (x, g) => g.reste(x, 0, g.k, 11, '#22406e') }, o)),
    bander: (op, o) => new G.Suivre(op, Object.assign({ pts: ligne(310, 26), outil: 'rouleau', h: 190, vmax: 380, tol: 52, mal: 2, code: 'bandemal', codeV: 'bandeserre', large: 230, trace: bandes, dessinOutil: (x, n, X, Y, h) => S.sprite(x, n, X, Y, h, { rot: 1.57, ombre: 12 }), bruit: () => Son.gaze(0.5) }, o)),
    tuber: (op, o) => new G.Suivre(op, Object.assign({ pts: [[0, -330], [26, -180], [-22, -20], [24, 130], [0, 300]], vmax: 260, tol: 25, code: 'paroi', mal: 6, demo: 0.5, dessous: (x, g, J) => { D.arrondi(x, -214, -374, 428, 748, 40); x.fillStyle = 'rgba(36,18,28,.35)'; x.fill(); x.save(); D.arrondi(x, -200, -360, 400, 720, 32); x.clip(); x.fillStyle = '#4a1420'; x.fillRect(-200, -360, 400, 720); for (const s of [-1, 1]) { const P = []; for (let i = 0; i <= 12; i++) { const q = g.lg.a(i / 12); P.push([q.x + s * (62 + 8 * Math.sin(J.t * 3 + i)), q.y]); } const B = [[s * 210, 370, 1], [s * 210, -370, 1]]; D.forme(x, [[P[0][0], -370, 1], ...P, [P[12][0], 370, 1], ...B], '#e0605a'); D.trait(x, [[P[0][0], -370, 1], ...P, [P[12][0], 370, 1]], 11, E); for (let i = 1; i < 12; i += 2) D.trait(x, [[P[i][0] + s * 16, P[i][1]], [P[i][0] + s * 90, P[i][1] + 8]], 7, 'rgba(160,40,50,.6)'); } x.restore(); D.arrondi(x, -200, -360, 400, 720, 32); x.lineWidth = 20; x.strokeStyle = E; x.stroke(); D.arrondi(x, -200, -360, 400, 720, 32); x.lineWidth = 8; x.strokeStyle = '#6dffb0'; x.stroke(); }, trace: (x, g) => { g.reste(x, 0, Math.max(0.001, g.k), 34, E); g.reste(x, 0, Math.max(0.001, g.k), 23, '#dff1fa'); } }, o)),
    rincer: (op, o) => new G.Frotter(op, Object.assign({ outil: 'pichet', h: 200, so: { ax: 0.1, ay: 0.3, rot: -0.5 }, taches: (op.champ ? op.champ.saletes : null) || [0, 1, 2, 3, 4].map((i) => ({ x: -190 + i * 95, y: (i % 2 ? 50 : -50), r: 40, v: 1, g: i })), dessin: (x, q) => tache(x, q.x, q.y, q.r * (0.45 + 0.55 * q.v), q.c || '#6b4d33', q.g + 3, 0.7, 5) }, o)),
    gaze: (op, o) => new G.Placer(op, Object.assign({ cibles: [[-180, -20, 0.1], [0, 10, -0.05], [180, -10, 0.08]], sprite: 'compresse2', h: 200 }, o)),
    poison: (op, o) => new G.Tirer(op, Object.assign({ objets: [[-140, 40, -1.9], [10, 60, -1.45], [150, 30, -1.1]].map(([x, y, an]) => ({ x, y, an })), l: 250, vmax: 170, tol: 74, code: 'bulleperdue', codeV: 'bulleperdue', bruit: () => Son.chakra(0.25), dessin: (x, q, k, J) => { const g = 1 + 0.07 * Math.sin(J.t * 5 + q.x), r = 34 + k * 30; for (const [v, c] of [[r + 7, E], [r, '#8fd0f2'], [r * (0.25 + 0.5 * k), '#9a3fd0']]) D.ovale(x, 0, 0, v * g, v / g, c); D.ovale(x, -r * 0.35, -r * 0.4, r * 0.24, r * 0.15, 'rgba(255,255,255,.9)', -0.5); } }, o)),
    tenketsu: (op, o) => new G.Placer(op, Object.assign({ cibles: [[0, -150], [-150, -30], [150, -30], [-90, 130], [90, 130]].map(([x, y]) => [x + D.hasard(-16, 16), y + D.hasard(-16, 16)]), code: 'rienla', bruit: () => Son.chakra(0.9), dessin: (x) => { D.ovale(x, 0, 0, 30, 30, E); D.ovale(x, 0, 0, 23, 23, '#6cc4ff'); D.ovale(x, 0, 0, 11, 11, '#eaf8ff'); } }, o)),
    meche: (op, o) => new G.Suivre(op, Object.assign({ pts: [[240, -150], [150, -40], [60, 20], [-40, -6], [-110, 24]], vmax: 300, tol: 44, mal: 3, code: 'paroi', demo: 0.8, trace: (x, g) => { g.reste(x, 0, Math.max(0.001, g.k), 44, E); g.reste(x, 0, Math.max(0.001, g.k), 32, '#f4efe2'); } }, o)),
    lavande: (op, o) => new G.Tourner(op, Object.assign({ dessin: (x, g) => { S.sprite(x, 'mortier', 0, 0, 300, { ombre: 12 }); S.sprite(x, 'lavande', 210, -40, 260, { rot: 0.3, ombre: 8 }); for (let i = 0; i < 7; i++) { const a = g.r + i * 0.9; D.ovale(x, Math.cos(a) * 46, Math.sin(a) * 30, 9, 7, '#4a3a78'); } } }, o)),
    isoler: (op, o) => new G.Tirer(op, Object.assign({ objets: [[-90, 20, -2.4], [80, 10, -0.7], [0, 80, 1.57]].map(([x, y, an]) => ({ x, y, an })), l: 190, vmax: 420, tol: 80, outil: 'baton', code: 'contact', codeV: 'contact', bruit: () => Son.chakra(0.5), dessin: (x, q, k, J) => { for (let i = 0; i < 4; i++) { const a = i * 1.57 + J.t * 3, P = [[Math.cos(a) * 14, Math.sin(a) * 14, 1], [Math.cos(a + 0.3) * 36, Math.sin(a + 0.3) * 36, 1], [Math.cos(a) * 62, Math.sin(a) * 62, 1]]; D.trait(x, P, 15, E); D.trait(x, P, 8, '#ffe04a'); } D.ovale(x, 0, 0, 22, 22, E); D.ovale(x, 0, 0, 15, 15, '#fff6c0'); } }, o)),
  });
  F.surelever = (op, o) => new G.Regle(op, Object.assign({ dur: 1.8, centre: 0.55, nu: 1, code: 'troplever', bruit: () => Son.tissu(0.4), dessin: (x, g) => { D.arrondi(x, -130, 40 - g.v * 90, 260, 80, 24); x.fillStyle = '#e9eef4'; x.fill(); x.lineWidth = 9; x.strokeStyle = E; x.stroke(); KZ.Trace.fleche(x, [0, 20 - g.v * 90], [0, -70 - g.v * 90], '#5fbf86', 15); } }, o));
  F.vider = (op, o) => new G.Regle(op, Object.assign({ dur: 2, centre: 0.58, nu: 1, code: 'troplever', bruit: () => Son.sang(0.4), dessin: (x, g, J) => { for (let i = 0; i < 4; i++) { const u = (J.t * 0.9 + i / 4) % 1; if (g.v > 0.2) goutte(x, -30 + i * 20, -40 + u * 150, 16, '#8fd0f2'); } S.sprite(x, 'haricot', 0, 130, 190, { ombre: 10 }); } }, o));
  F.frotter = F.couverture;

  /* phrases d'erreur communes : [kanji, explication] */
  KZ.ErreursGestes = {
    devie: ['線', 'La lame a quitté la ligne : avance lentement.'], vite: ['速', 'Geste trop rapide : la précision passe avant la vitesse.'], dechire: ['裂', 'Écarteur tiré trop fort : les bords se déchirent.'], succion: ['吸', 'La canule est restée collée au tissu : aspire seulement le liquide.'], arrache: ['急', 'Tiré trop vite : l\'objet coupe en sortant.'], tordu: ['軸', 'Tiré de travers : reste dans l\'axe.'], biais: ['対', 'Le point n\'arrive pas en face.'], dedans: ['中', 'Piqué dans la plaie au lieu du bord.'], acote: ['押', 'Pression à côté de la plaie.'], aval: ['流', 'Clamp posé après la fuite : le sang arrive toujours.'], surtrou: ['穴', 'Clamp posé sur la déchirure : elle s\'agrandit.'], vivant: ['生', 'Tissu vivant coupé : seul le tissu noir est mort.'], surdose: ['量', 'Dose dépassée.'], rythme: ['拍', 'À contretemps : appuie quand les cercles se touchent.'], souffle: ['息', 'Air envoyé à contretemps.'], tropfort: ['強', 'Trop de chakra d\'un coup.'], tropchaud: ['熱', 'Réchauffé trop vite.'], ecarte: ['骨', 'Os tiré dans le mauvais sens.'], tropserre: ['締', 'Trop serré : plus rien ne passe.'], lamebouge: ['動', 'Tu as touché la lame : elle a bougé dans la plaie.'], surfracture: ['折', 'Sangle posée sur la fracture.'], tetebouge: ['首', 'La tête a bougé.'], bordrate: ['縁', 'Trace le bord exact de la rougeur.'], bandemal: ['巻', 'Bande posée de travers.'], bandeserre: ['締', 'Bande tirée trop vite : elle serre trop.'], paroi: ['壁', 'Tu as touché la paroi.'], bulleperdue: ['泡', 'La bulle a éclaté : le poison repart dans le corps.'], contact: ['雷', 'La décharge est revenue vers toi.'], troplever: ['高', 'Trop haut, trop vite.'], brusque: ['急', 'Clamp retiré trop vite : la pression revient d\'un coup.'], rienla: ['無', 'Rien à cet endroit.'], touche: ['触', 'Zone fragile touchée.'], gantdoigts: ['指', 'Gant touché par les doigts : il n\'est plus stérile.'], ganttroue: ['破', 'Gant tiré trop vite : il se déchire.'],
  };
})();
