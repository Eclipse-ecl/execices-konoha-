/* Mises en situation : un patient, le protocole entier en sept phases.
   観 observer, 止 stabiliser, 運 déplacer, 診 Kaiseki Kenshin, 浄 préparer, 術 opérer, 片 ranger.
   Les blessures viennent de js/blessures.js, une ou plusieurs par patient ; ce fichier les met en scène, avec les crises, le renfort, les gants et les aggravations. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S, Son } = KZ, E = KZ.ENCRE, { tache, fleche, kunai, eclat } = KZ.Trace, { os, artere, veine } = KZ.Corps;
  const PHASES = [['観', 'Observer'], ['止', 'Stabiliser'], ['運', 'Déplacer'], ['診', 'Kaiseki Kenshin'], ['浄', 'Préparer'], ['術', 'Opérer'], ['片', 'Ranger']];
  const ONDE = (n) => !!KZ.Trace.ONDES[n], POULS = (n) => ONDE(n) && n[0] === 'p';
  const nom = (n) => KZ.Sch[n].t.replace('|', ' ');

  /* crises de l'opération : signe montré, ordre attendu, conséquence si personne ne réagit */
  const CRISES = {
    saigne: { s: 'hemorragie', o: 'compresser', t: 'Ça saigne', v: 'hemorragie' }, souffle: { s: 'faible', o: 'ballon', t: 'Il ne respire presque plus', v: 'faible' }, tension: { s: 'pfaible', o: 'perfuser', t: 'Le pouls s\'effondre', v: 'pfaible' },
    agite: { s: 'spasme', o: 'tenir', t: 'Le patient se débat', v: 'hemorragie' }, glisse: { s: 'referme', o: 'ecarter', t: 'La plaie se referme', v: 'hemorragie' }, coeur: { s: 'pirregulier', o: 'masser', t: 'Le coeur s\'emballe', v: 'coeurfou' }, porter: { s: 'porter', o: 'porter', t: 'Trop lourd pour toi', v: 'osdeplace' },
  };
  const ORDRES = ['compresser', 'ballon', 'perfuser', 'tenir', 'ecarter', 'masser'];

  const CONSEIL = {
    inciser: 'Suis les pointillés, lentement', ecarter: 'Tire un bord jusqu\'au vert, puis lâche', aspirer: 'Passe la canule sur le liquide', extraire: 'Tire doucement, dans l\'axe', recoudre: 'Glisse d\'un point à celui d\'en face', fermer: 'Referme la peau, point par point', bander: 'Déroule la bande sans aller trop vite', clamper: 'Pince du côté d\'où vient le sang', declamper: 'Retire le clamp très doucement', couper: 'Coupe seulement le tissu noir', injecter: 'Appuie, et lâche dans le vert', perfuser: 'Appuie, et lâche dans le vert', chakra: 'Appuie et relâche pour rester dans le vert', couverture: 'Appuie et relâche pour rester dans le vert',
    choc: 'Appuie quand les cercles se touchent', masser: 'Appuie quand les cercles se touchent', ballon: 'Appuie quand les cercles se touchent', garrot: 'Fais des cercles, lâche dans le vert', ligature: 'Fais des cercles, lâche dans le vert', lavande: 'Fais des cercles, lâche dans le vert', caler: 'Pose les compresses autour, sans toucher la lame', attelle: 'Pose les sangles, jamais sur la fracture', collier: 'Garde ton doigt sur la tête', compresser: 'Appuie sur le saignement et suis-le', delimiter: 'Fais le tour de la rougeur', tuber: 'Descends au milieu, sans toucher les parois', rincer: 'Frotte pour faire partir la saleté', gaze: 'Pose les compresses, sans serrer', poison: 'Tire chaque bulle doucement hors du corps', tenketsu: 'Touche chaque point éteint', meche: 'Fais entrer la mèche dans la plaie', isoler: 'Attrape chaque décharge avec le bâton et éloigne-la', surelever: 'Appuie et relâche pour rester dans le vert', vider: 'Appuie et relâche pour rester dans le vert', aligner: 'Ramène l\'os sur son ombre et tiens-le',
    nettoyer: 'Frotte toutes les taches', steriliser: 'Garde la chaleur dans le vert', laver: 'Frotte toutes les saletés des mains', ganter: 'Tire chaque gant par la manchette', plateau: 'Prends seulement ce qui sert à ce soin', desinfecter: 'Du centre vers l\'extérieur', jeter: 'Chaque chose à sa place, les gants en dernier', porter: 'Déplace le brancard sans à-coup',
  };

  /* ---------- une carte illustrée ---------- */
  const cache = {}, carte = (x, n, X, Y, w, h, J, o) => {
    o = o || {}; const texte = J.aide && !o.nu, hl = texte ? (KZ.Sch[n].t.includes('|') ? 29 : 17) : 0; x.save();
    D.arrondi(x, X, Y, w, h, 12); x.fillStyle = '#fbf3df'; x.fill();
    if (ONDE(n)) KZ.schema(x, n, X + 5, Y + 5, w - 10, h - 10 - hl, J.t);
    else { const W = Math.round(w - 10), H = Math.round(h - 10 - hl), cle = n + W + 'x' + H + (KZ.Images.nueg ? 1 : 0); if (!cache[cle]) cache[cle] = D.calque(W, H, (c) => KZ.schema(c, n, 0, 0, W, H, 0.8), 2); x.drawImage(cache[cle], X + 5, Y + 5, W, H); }
    D.arrondi(x, X, Y, w, h, 12); x.lineWidth = o.trait || 2.5; x.strokeStyle = o.c || E; x.stroke();
    if (texte) { const L = KZ.Sch[n].t.split('|'), t = Math.min(12.5, w / 7.4); x.font = `600 ${t}px Outfit, sans-serif`; x.textAlign = 'center'; x.fillStyle = '#2b1d1a'; L.forEach((l, i) => x.fillText(l, X + w / 2, Y + h - 7 - (L.length - 1 - i) * 12.5, w - 6)); } x.restore();
  };

  /* ---------- le plateau de cartes, en bas de l'écran ---------- */
  class Bac {
    constructor(ph, o) { this.ph = ph; this.J = ph.J; this.l = []; this.v = 0; this.on = false; Object.assign(this, o); }
    poser(noms, direct) { this.l = D.melange(noms).map((n, i) => ({ n, t: -i * 0.06, ko: 0 })); this.direct = direct; this.on = true; this.choix = this.prise = null; }
    enlever(c) { this.l = this.l.filter((v) => v !== c); if (this.choix === c) this.choix = null; }
    mesure() {
      const J = this.J, p = J.portrait, n = Math.max(1, this.l.length), col = p ? (n <= 4 ? n : Math.ceil(n / 2)) : n, rang = Math.ceil(n / col), w = Math.min(p ? 104 : 118, (J.w - (p ? 10 : 40)) / col - 6), h = Math.min(w * (J.aide ? 1.06 : 0.9), J.h * (p ? (rang > 1 ? 0.113 : 0.14) : 0.2)); return { p, col, rang, w, h, H: rang * (h + 6) + (p ? 8 : 16) };
    }
    get haut() { const m = this.mesure(), b = m.p ? this.J.pied : this.J.h; return b - m.H + (1 - this.v) * (m.H + 20); }
    get reserve() { return this.v * this.mesure().H; }
    cases() { const m = this.mesure(), y0 = this.haut + (m.p ? 5 : 9); return this.l.map((c, i) => { const r = Math.floor(i / m.col), n = r < m.rang - 1 ? m.col : this.l.length - r * m.col, k = i - r * m.col; return [this.J.w / 2 + (k - (n - 1) / 2) * (m.w + 6) - m.w / 2, y0 + r * (m.h + 6), m.w, m.h]; }); }
    sous(p) { return this.v > 0.1 && p.sy > this.haut; }
    bas(p) {
      if (!this.on) return this.sous(p); const i = this.cases().findIndex((c) => p.sx >= c[0] && p.sx <= c[0] + c[2] && p.sy >= c[1] - 3 && p.sy <= c[1] + c[3] + 3);
      if (i >= 0) { const c = this.l[i]; this.prise = { c, x: p.sx, y: p.sy }; Son.clic(); return true; } if (this.sous(p)) return true;
      if (this.choix && !this.direct) { const c = this.choix; this.pointe = true; this.jouer(c, p.sx, p.sy); return true; } return false;
    }
    bouge(p) { const q = this.prise; if (q && !q.glisse && D.dist(p.sx, p.sy, q.x, q.y) > 13) { q.glisse = true; this.choix = null; } }
    bout(p) { return [p.sx, p.sy - (p.doigt ? 50 : 0)]; }
    fin(p) { const q = this.prise; this.pointe = false; if (!q) return false; this.prise = null; if (q.glisse) { const [X, Y] = this.bout(p); if (Y < this.haut - 4) this.jouer(q.c, X, Y); } else if (this.direct) this.jouer(q.c, this.J.w / 2, this.haut / 2); else { this.choix = this.choix === q.c ? null : q.c; if (this.choix && this.J.aide) this.J.dire(nom(q.c.n) + ' : touche l\'endroit'); } return true; }
    jouer(c, X, Y) { this.choix = null; (this.joue || this.ph.joue).call(this.ph, c, X, Y); }
    touche(k) { const c = this.l[k]; if (!this.on || !c) return; if (this.direct) this.jouer(c, this.J.w / 2, this.haut / 2); else { this.choix = this.choix === c ? null : c; Son.clic(); } }
    maj(dt) { this.v = D.borne(this.v + (this.on && this.l.length ? dt : -dt) * 5, 0, 1); for (const c of this.l) { c.t += dt; c.ko = Math.max(0, c.ko - dt * 2.4); } }
    dessine(x) {
      const J = this.J; if (this.v <= 0) return; const y = this.haut, m = this.mesure(); x.fillStyle = '#17131a'; x.fillRect(0, y, J.w, J.h); x.fillStyle = this.coul || '#3a3040'; x.fillRect(0, y, J.w, this.coul ? 4 : 2);
      const C = this.cases(); this.l.forEach((c, i) => { const q = C[i], k = D.rebond(D.borne(c.t / 0.25, 0, 1)), pris = this.prise && this.prise.c === c && this.prise.glisse, ch = this.choix === c; x.save(); x.globalAlpha = pris ? 0.25 : 1; x.translate(q[0] + q[2] / 2 + Math.sin(c.ko * 22) * 7 * c.ko, q[1] + q[3] / 2 - (ch ? 7 : 0)); x.scale(k, k); carte(x, c.n, -q[2] / 2, -q[3] / 2, q[2], q[3], J, { c: c.ko > 0 ? '#d22f2f' : ch ? '#d9637a' : null, trait: c.ko > 0 || ch ? 5 : 2.5 }); x.restore(); });
      const q = this.prise; if (q && q.glisse) { const [X, Y] = this.bout(J.ptr), w = m.w * 0.82, h = w * 0.82, dedans = Y < y - 4; x.save(); x.globalAlpha = 0.95; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 13, Y - 20); x.lineTo(X + 13, Y - 20); x.closePath(); x.fillStyle = '#fbf3df'; x.fill(); x.lineWidth = 5; x.strokeStyle = E; x.stroke(); carte(x, q.c.n, X - w / 2, Y - 18 - h, w, h, J, { nu: 1, c: '#d9637a', trait: 4 }); x.beginPath(); x.moveTo(X, Y - 2); x.lineTo(X - 10, Y - 19); x.lineTo(X + 10, Y - 19); x.closePath(); x.fillStyle = '#d9637a'; x.fill(); x.restore(); if (dedans && !this.direct) S.viseur(x, X, Y, 13, '#ffe9dd'); }
    }
  }

  /* ---------- le directeur du cas ---------- */
  class Cas {
    constructor(J, def) { this.J = J; this.def = def; this.c = KZ.patient(def.tirage(D, J.expert), J.expert); this.i = 0; this.maux = []; this.gants = 'aucun'; this.soutien = 0; this.r = { e: 'pret', t: 0 }; this.crise = null; this.avis = null; this.ordres = new Bac({ J, joue: (c) => this.ordonner(c) }, { coul: '#d9637a' }); this.file = this.c.crises.slice(0, (J.aide ? 2 : 3) + (this.c.Z.filter((z) => z.ops).length > 1 ? 1 : 0)); this.nc = 0; }
    get occupe() { return this.r.e === 'ordres'; }
    /* chaque aggravation pèse jusqu'à la fin : la vie baisse plus vite */
    get base() { return this.J.aide ? 0.27 + 0.13 * this.maux.length : 0.34 + 0.2 * this.maux.length; }
    /* une phase est finie : tampon, puis la suivante */
    suite() { const J = this.J; J.etape(this.i); this.i++; J.soigner(5); if (this.i >= PHASES.length) { J.finir(true); return; } this.crise = null; J.changer(new KZ.Phases[this.i](this)); }
    entre() { this.titre = 0; if (this.J.hud.ici) this.J.hud.ici(this.i); }
    /* une mauvaise décision : on voit ce qu'on a fait et ce que ça provoque */
    aggraver(code, de, vers, sx, sy, leger) { const J = this.J, p = J.versMonde(sx == null ? J.w / 2 : sx, sy == null ? J.h * 0.42 : sy); J.graves[code] = 1; J.note('rate', ...p, code, leger ? 5 : 8); J.mots.pop(); /* l'encart dit déjà que c'est raté */ J.blesser(leger ? 5 : 10); J.vieMax = Math.max(60, J.vieMax - (leger ? 3 : 6)); J.vie = Math.min(J.vie, J.vieMax); Son.alerte(); if (this.maux.length < 6) this.maux.push(vers); this.avis = { de, vers, t: 0 }; }
    /* ---------- crises ---------- */
    lancer(n, fini, rate) { const J = this.J, d = J.aide ? 15 : 10; this.crise = { n, d, t: d, fini, rate }; this.nc++; Son.alerte(); J.secousse = Math.max(J.secousse, 0.7); if (J.aide && this.nc < 3) J.dire(n === 'porter' ? 'Trop lourd : appelle le renfort' : CRISES[n].t + ' : appelle le renfort'); }
    appeler() {
      const J = this.J, r = this.r, m = J.versMonde(J.w / 2, J.h * 0.4); if (r.e !== 'pret') { Son.clic(); return; } const ph = J.scene; if (ph.geste && ph.geste.haut) ph.geste.haut(J.ptr);
      if (!this.crise) { J.note('rate', ...m, 'renfortvide', 0.6); this.r = { e: 'parti', t: J.aide ? 11 : 15, d: J.aide ? 11 : 15 }; return; } this.r = { e: 'arrive', t: 0 }; Son.tissu(1);
    }
    ordonner(c) {
      const J = this.J, cr = this.crise, m = J.versMonde(J.w / 2, J.h * 0.4); if (!cr) return;
      if (CRISES[cr.n].o !== c.n) { c.ko = 1; J.note('rate', ...m, 'ordre'); J.blesser(6); cr.t -= 1.5; return; }
      this.ordres.on = false; this.crise = null; this.r = { e: 'aide', t: 9, n: c.n }; this.soutien = 9; J.note('parfait', ...m, null, 2); J.soigner(8); Son.gaze(1); J.hud.dire(''); if (cr.fini) cr.fini(); if (J.scene.rappel) J.scene.rappel();
    }
    echoue() { const cr = this.crise, J = this.J; this.crise = null; this.ordres.on = false; if (this.r.e !== 'pret') this.r = { e: 'parti', t: 6, d: 6 }; if (cr.rate) cr.rate(); else this.aggraver('troptard', CRISES[cr.n].s, CRISES[cr.n].v); if (J.scene.rappel) J.scene.rappel(); }
    /* ---------- gants ---------- */
    changer() {
      const J = this.J, ph = J.scene, m = J.versMonde(J.w / 2, J.h * 0.45); if (!ph.ganter || ph.geste || this.occupe) { Son.clic(); return; } if (this.gants === 'propres') { J.note('rate', ...m, 'gantspropres', 0.5); return; }
      ph.ganter(1, () => { this.gants = 'propres'; J.soigner(3); ph.pret(); });
    }
    /* ---------- boutons à droite ---------- */
    boutons() { const J = this.J, p = J.portrait, w = p ? 56 : 92, h = p ? 50 : 84, L = [{ n: 'renfort', x: J.w - (p ? 10 : 14) - w, y: p ? 60 : 112, w, h }]; if (this.gants !== 'aucun' && this.i >= 4) L.push(p ? { n: 'gants', x: L[0].x - w - 6, y: L[0].y, w, h } : { n: 'gants', x: L[0].x, y: L[0].y + h + 8, w, h }); const ph = this.J.scene; if (this.c.Z.length > 1 && ph && ph.zones) { const bas = Math.max(...L.map((b) => b.y + b.h)), y0 = p ? (this.i ? 128 : 182) : bas + 14, H = p ? Math.min(58, (J.h * 0.74 - 60 - y0) / this.c.Z.length - 5) : Math.min(76, (J.h * 0.78 - y0) / this.c.Z.length - 7); this.c.Z.forEach((z, i) => L.push({ n: 'zone', z: i, x: J.w - (p ? 8 : 14) - w, y: y0 + i * (H + (p ? 5 : 7)), w, h: H })); } return L; }
    bas(p) { const b = this.boutons().find((q) => p.sx >= q.x - 4 && p.sx <= q.x + q.w + 4 && p.sy >= q.y - 4 && p.sy <= q.y + q.h + 4); this.pris = false; if (b) { this.pris = true; b.n === 'renfort' ? this.appeler() : b.n === 'gants' ? this.changer() : this.J.scene.allerZone(b.z); return true; } if (this.occupe) { this.pris = true; this.ordres.bas(p); return true; } return false; }
    bouge(p) { if (this.occupe) this.ordres.bouge(p); }
    haut(p) { if (!this.pris) return false; if (this.occupe) this.ordres.fin(p); this.pris = false; return true; }
    maj(dt) {
      const J = this.J, r = this.r, cr = this.crise; if (this.titre != null) { this.titre += dt; if (this.titre > 1.7) this.titre = null; } if (this.avis && (this.avis.t += dt) > 3.4) this.avis = null; this.soutien = Math.max(0, this.soutien - dt); this.ordres.maj(dt);
      if (r.e === 'arrive' && (r.t += dt) > 0.9) { this.r = { e: 'ordres', t: 0 }; const o = CRISES[cr ? cr.n : 'saigne'].o; this.ordres.poser([o, ...D.melange(ORDRES.filter((n) => n !== o)).slice(0, J.aide ? 3 : 4)], true); if (J.aide) J.dire('Dis au renfort quoi faire'); } else if (r.e === 'aide' && (r.t -= dt) <= 0) this.r = { e: 'parti', t: 4, d: 4 }; else if (r.e === 'parti' && (r.t -= dt) <= 0) this.r = { e: 'pret', t: 0 };
      if (cr) { cr.t -= dt; if (cr.t <= 0) this.echoue(); } J.drain = this.base + (cr ? (cr.n === 'porter' ? 0.2 : 1.25) : 0); J.bpmVoulu = (this.def.bpm || 104) + (cr ? 34 : 0) - (this.soutien > 0 ? 12 : 0);
    }
    dessine(x) {
      const J = this.J, p = J.portrait, cr = this.crise, r = this.r;
      /* mains du renfort, qui entrent par le haut */
      const k = r.e === 'arrive' ? D.doux(r.t / 0.8) : r.e === 'ordres' ? 1 : r.e === 'aide' ? Math.min(1, r.t) : 0; if (k > 0 && !(r.e === 'aide' && J.scene.tient)) { const h = p ? 190 : 250; for (const s of [-1, 1]) S.sprite(x, s < 0 ? 'gantd' : 'gantg', J.w * 0.5 + s * h * 0.42 + Math.sin(J.t * 4 + s) * 4, -h * 0.55 + k * (h * (p ? 1.25 : 1.1)), h, { rot: 3.14 + s * 0.22, ombre: 12 }); }
      /* alerte : le signe, et le temps qui reste */
      if (cr) { const R = p ? 40 : 52, X = p ? J.w / 2 : J.w / 2, Y = p ? 176 : 92, b = 1 + 0.05 * Math.sin(J.t * 11); D.ovale(x, X, Y, (R + 12) * b, (R + 12) * b, 'rgba(179,38,30,.5)'); D.ovale(x, X, Y, R + 4, R + 4, E); x.save(); x.beginPath(); x.arc(X, Y, R, 0, D.TAU); x.clip(); KZ.schema(x, CRISES[cr.n].s, X - R * 1.1, Y - R * 1.1, R * 2.2, R * 2.2, J.t); x.restore(); x.lineCap = 'butt'; x.lineWidth = 9; x.strokeStyle = E; x.beginPath(); x.arc(X, Y, R + 3, 0, D.TAU); x.stroke(); x.lineWidth = 6; x.strokeStyle = cr.t < 5 ? '#ff6464' : '#ffd76a'; x.beginPath(); x.arc(X, Y, R + 3, -1.57, -1.57 + D.TAU * Math.max(0, cr.t / cr.d)); x.stroke(); if (J.aide) S.texte(x, CRISES[cr.n].t, X, Y + R + 28, p ? 15 : 18, '#ffd9d0'); }
      /* ce qui s'est aggravé, toujours visible */
      const t = p ? 30 : 42; this.maux.forEach((m, i) => { const X = 12, Y = (p ? 126 : J.scene.sousHud || 112) + i * (t + 6); carte(x, m, X, Y, t, t, J, { nu: 1, c: '#d22f2f', trait: 3 }); });
      for (const b of this.boutons()) b.n === 'zone' ? this.zone(x, b) : this.bouton(x, b, cr, r);
      this.ordres.dessine(x);
      if (this.avis) { const a = this.avis, e = D.rebond(D.borne(a.t / 0.25, 0, 1)) * (a.t > 3.1 ? (3.4 - a.t) / 0.3 : 1), w = p ? 104 : 132, h = w * (J.aide ? 1.08 : 0.9); x.save(); x.translate(J.w / 2, p ? J.h * 0.36 : J.h * 0.4); x.scale(e, e); D.arrondi(x, -w * 1.4, -h * 0.62, w * 2.8, h * 1.24, 20); x.fillStyle = '#3a1216'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#d9534a'; x.stroke(); carte(x, a.de, -w * 1.28, -h / 2, w, h, J); carte(x, a.vers, w * 0.28, -h / 2, w, h, J, { c: '#d22f2f', trait: 5 }); fleche(x, [-w * 0.2, 0], [w * 0.22, 0], '#ff8b8b', 14); x.restore(); }
      if (this.titre != null && !this.avis) { const u = this.titre, a = D.borne(u < 0.18 ? u / 0.18 : (1.7 - u) / 0.4, 0, 1), q = PHASES[this.i], e = 1 + 0.9 * (1 - D.sortie(u / 0.22)), T = p ? 74 : 96; x.save(); x.globalAlpha = a; x.translate(J.w / 2, J.h * (p ? 0.34 : 0.4)); x.save(); x.scale(e, e); S.tampon(x, q[0], 0, -T * 0.3, T); x.restore(); x.font = `${p ? 34 : 46}px "Kaushan Script", cursive`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = E; x.strokeText(q[1], 0, T * 0.72); x.fillStyle = '#ffe9dd'; x.fillText(q[1], 0, T * 0.72); x.restore(); }
    }
    /* une zone du corps à examiner : ✓ quand tout y est fait (mode normal) */
    zone(x, b) {
      const J = this.J, ph = J.scene, z = this.c.Z[b.z], ici = ph.iz === b.z, neuf = !ici && !(ph.vues && ph.vues[b.z]), fini = J.aide && ph.zoneFinie && ph.vues && ph.vues[b.z] && ph.zoneFinie(b.z); x.save(); x.translate(b.x + b.w / 2, b.y + b.h / 2); if (neuf && J.aide) { const k = 1 + 0.035 * Math.sin(J.t * 7); x.scale(k, k); }
      D.arrondi(x, -b.w / 2, -b.h / 2, b.w, b.h, 12); x.fillStyle = ici ? '#fbf3df' : '#e3d6bd'; x.fill(); x.lineWidth = ici ? 5 : 2.5; x.strokeStyle = ici ? '#d9637a' : neuf ? '#ffd76a' : E; x.stroke(); const g = b.h - (J.portrait ? 15 : 20); KZ.schema(x, z.k, -g / 2, -b.h / 2 + 3, g, g, J.t, true); x.font = `600 ${J.portrait ? 10 : 13}px Outfit, sans-serif`; x.textAlign = 'center'; x.fillStyle = '#2b1d1a'; x.fillText(z.nom, 0, b.h / 2 - (J.portrait ? 5 : 7), b.w - 4); if (fini) S.tampon(x, '完', b.w / 2 - 8, -b.h / 2 + 10, J.portrait ? 20 : 26, '#2f7d51'); x.restore();
    }
    bouton(x, b, cr, r) {
      const J = this.J, ren = b.n === 'renfort', appel = ren && cr && r.e === 'pret' && J.aide, sale = !ren && this.gants !== 'propres', k = appel || (sale && J.aide && J.scene.rappelGants) ? 1 + 0.05 * Math.sin(J.t * 9) : 1; x.save(); x.translate(b.x + b.w / 2, b.y + b.h / 2); x.scale(k, k); D.arrondi(x, -b.w / 2, -b.h / 2, b.w, b.h, 14); x.fillStyle = ren ? (r.e === 'pret' ? '#b3261e' : '#3a3040') : sale ? '#5a1a20' : '#221c25'; x.fill(); x.lineWidth = appel ? 4 : 2.5; x.strokeStyle = appel ? '#ffe9dd' : ren ? '#e9a6b6' : sale ? '#ff8b8b' : '#5fbf86'; x.stroke();
      const g = b.h - (J.portrait ? 18 : 24); x.globalAlpha = ren && r.e === 'parti' ? 0.4 : 1;
      if (ren) { for (const s of [-1, 1]) { const X = s * g * 0.27, Y = -b.h / 2 + 5 + g / 2; D.arrondi(x, X - g * 0.22, Y + g * 0.04, g * 0.44, g * 0.44, g * 0.18); x.fillStyle = '#fff6ea'; x.fill(); D.ovale(x, X, Y - g * 0.2, g * 0.17, g * 0.17, '#fff6ea'); } } else { S.sprite(x, 'gantsplies', 0, -b.h / 2 + 6 + g / 2, g * 0.86); if (this.gants === 'sales') { tache(x, g * 0.16, -b.h / 2 + 6 + g / 2, g * 0.16, '#c41f2c', 5, 0.8, 2); tache(x, -g * 0.2, -b.h / 2 + 10 + g / 2, g * 0.1, '#c41f2c', 8, 0.8, 2); } if (this.gants === 'troues') { D.trait(x, [[-g * 0.2, -b.h / 2 + 4 + g * 0.3, 1], [0, -b.h / 2 + 6 + g * 0.5, 1], [-g * 0.1, -b.h / 2 + 6 + g * 0.7, 1]], 5, '#17131a'); } }
      x.globalAlpha = 1; x.font = `600 ${J.portrait ? 11 : 14}px Outfit, sans-serif`; x.textAlign = 'center'; x.fillStyle = '#fff6ea'; x.fillText(ren ? 'Renfort' : 'Gants', 0, b.h / 2 - (J.portrait ? 5 : 8)); if (ren && r.e === 'parti') { D.arrondi(x, -b.w / 2 + 6, -3, (b.w - 12) * (1 - r.t / r.d), 6, 3); x.fillStyle = '#e9a6b6'; x.fill(); } x.restore();
    }
  }

  /* ---------- socle des phases ---------- */
  class Phase {
    constructor(C) { this.C = C; this.J = C.J; this.c = C.c; this.bacs = new Bac(this); this.faits = []; this.t = 0; this.bac = 0; }
    get verre() { return !!(this.geste && this.geste.verre && !this.C.occupe); }
    get enPortrait() { return this.J.h > this.J.w * 1.1; }
    get tete() { return this.enPortrait ? 42 : 0; }
    entre() { this.C.entre(); this.debut && this.debut(); }
    /* corps du patient vu du dessus */
    corps(i, dedans) { const z = (this.z = this.c.Z[i]), V = KZ.Corps.VUES[z.photo]; this.iz = i; (this.vues = this.vues || {})[i] = 1; this.photo = KZ.Images[V.photo]; this.l0 = V.l; this.haut0 = V.h; this.tourne = true; this.dedans = dedans; if (this.sangs) this.sang = this.sangs[i]; const v = (dedans ? z.interne : z.vue).slice(), P = (this.cibles ? this.cibles(i) : []).map((q) => [q.x, q.y, (q.t || 150) * 0.42]), a = V.h > V.l ? 1 : 0; this.axe = a; this.pan = null; this.bord = null;
      if (P.length) { const m = [0, 1].map((n) => [Math.min(...P.map((q) => q[n] - q[2])), Math.max(...P.map((q) => q[n] + q[2]))]); this.bord = m[a]; for (const n of [0, 1]) v[n] = D.borne((m[n][0] + m[n][1]) / 2, v[n] - 240, v[n] + 240); if (this.enPortrait) v[a] = (m[a][0] + m[a][1]) / 2; } this.poser(v); }
    /* changer de zone : un volet passe, la carte choisie reste en main */
    allerZone(i) { if (this.geste || this.ensuite || this.termine != null || i === this.iz) { Son.clic(); return; } this.corps(i, this.dedans); this.J.cadrer(); this.volet = 1; Son.tissu(0.7); if (this.surZone) this.surZone(); }
    /* tenir une carte au-dessus d'une zone la fait venir */
    survol(dt) { const q = this.bacs.prise, p = this.J.ptr; if (!this.zones || !q || !q.glisse) { this.sv = 0; return; } const b = this.C.boutons().find((v) => v.n === 'zone' && p.sx >= v.x && p.sx <= v.x + v.w && p.sy >= v.y && p.sy <= v.y + v.h); this.sv = b && b.z !== this.iz ? (this.sv || 0) + dt : 0; if (this.sv > 0.32) { this.sv = 0; this.allerZone(b.z); } }
    get zones() { return false; }
    poser(v) { if (this.enPortrait && this.haut0 > this.l0) v = [v[0], v[1], Math.min(v[2], 960), v[3]]; this.cam = v.slice(); this.but = v; this.focus = { x: v[0], y: v[1] }; this.zone = [v[2], v[3]]; this.large = v; }
    viser(v) { this.but = v || this.large; }
    /* sur téléphone, le corps se montre entre le bandeau du haut et le plateau : s'il ne tient pas, on le fait glisser */
    get bandeau() { return this.enPortrait && !!this.cibles; }
    get fenetre() { const J = this.J; return [80 + this.tete, J.h - 60 - this.bac]; }
    defiler(dt) {
      this.plus = [false, false]; if (!this.bandeau || !this.bord || this.geste || this.ensuite) { this.tire = null; return; } const J = this.J, p = J.ptr, [y0, y1] = this.fenetre, k = J.vue.k, H = (y1 - y0) / k, [a, b] = this.bord; if (b - a <= H) { this.pan = null; this.large[this.axe] = (a + b) / 2; return; }
      if (this.pan == null) this.pan = a; const q = this.bacs.prise, porte = q && q.glisse, sphere = this.dedans && p.bas && !this.bacs.sous(p) && !this.C.pris, Y = porte ? this.bacs.bout(p)[1] : p.sy - (p.doigt ? 70 : 0), sens = porte || sphere ? (Y < y0 + 34 && Y > 0 ? -1 : Y > y1 - 34 && Y < y1 + 20 ? 1 : 0) : 0; this.attend = sens && sens === this.sens ? (this.attend || 0) + dt : 0; this.sens = sens; if (this.attend > 0.28) this.pan += sens * dt * 330 / k;
      if (this.tire) this.pan = this.tire.c - (p.sy - this.tire.y) / k; this.pan = D.borne(this.pan, a + H / 2, b - H / 2); this.plus = [this.pan > a + H / 2 + 24, this.pan < b - H / 2 - 24]; this.large[this.axe] = this.pan; if (this.tire || sens) this.cam[this.axe] = this.pan; if (this.tire || sens) J.cadrer();
    }
    /* flèches : le corps continue au-delà de l'écran */
    fleches(x) { const J = this.J, [y0, y1] = this.fenetre; (this.plus || []).forEach((v, i) => { if (!v) return; const s = i ? 1 : -1, Y = (i ? y1 - 24 : y0 + 24) + s * 4 * Math.sin(J.t * 5); D.ovale(x, J.w / 2, i ? y1 - 24 : y0 + 24, 19, 19, 'rgba(23,19,26,.82)'); x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 4.5; x.strokeStyle = '#ffe9dd'; x.beginPath(); x.moveTo(J.w / 2 - 8, Y - s * 4); x.lineTo(J.w / 2, Y + s * 4); x.lineTo(J.w / 2 + 8, Y - s * 4); x.stroke(); }); }
    camera(dt) {
      const b = this.bacs.reserve, o = this.C.ordres.reserve, r = Math.max(b, o); let bouge = Math.abs(r - this.bac) > 0.5; this.bac = r; if (this.cam) { const k = Math.min(1, dt * 7); let e = 0; for (let i = 0; i < 4; i++) { const d = this.but[i] - this.cam[i]; e = Math.max(e, Math.abs(d)); this.cam[i] += d * k; } if (e > 0.6) { bouge = true; } this.focus = { x: this.cam[0], y: this.cam[1] }; this.zone = [this.cam[2], this.cam[3]]; }
      if (bouge) this.J.cadrer(); const J = this.J, px = Math.round(J.portrait ? 0 : Math.max(0, r)); if (px !== J.bacPx) { J.bacPx = px; J.el.style.setProperty('--bac', px + 'px'); }
    }
    soigner(n, X, Y, o, apres, vue) { this.bacs.on = false; const g = KZ.Gestes[n](this, Object.assign({ x: X, y: Y }, o)); g.nom = g.nom || n; this.demarre(g, apres, vue || [X, Y, 760, 620]); }
    demarre(g, apres, vue) { this.bacs.on = false; this.geste = g; this.apres = apres; this.viser(vue); this.rappel(); }
    rappel() { this.J.dire(this.geste ? CONSEIL[this.geste.nom] || '' : this.conseil || ''); }
    gesteFini(g) { this.J.soigner(this.J.aide ? 2.2 : 1.5); this.faits.push(g); this.geste = null; this.viser(); const f = this.apres; this.apres = null; this.attente = 0.35; this.ensuite = f; }
    maj(dt) {
      this.t += dt; this.volet = Math.max(0, (this.volet || 0) - dt * 4); this.survol(dt); this.C.maj(dt); this.bacs.maj(dt); this.defiler(dt); this.camera(dt); if (this.J.etat !== 'jeu') return; if (this.ensuite && (this.attente -= dt) <= 0) { const f = this.ensuite; this.ensuite = null; f(); }
      if (this.geste && !this.C.occupe) this.geste.avance(dt); if (this.pas) this.pas(dt); if (this.termine != null && !this.C.crise && (this.termine -= dt) <= 0) { this.termine = null; this.C.suite(); }
    }
    fin(t) { this.bacs.on = false; this.J.dire(''); this.termine = t || 0.9; }
    bas(p) { if (this.C.bas(p) || this.termine != null) return; if (this.geste) { this.geste.bas(p); return; } if (this.ensuite) return; if (this.bacs.bas(p)) return; if (this.clic) this.clic(p); if (this.pan != null && !this.dedans) this.tire = { y: p.sy, c: this.pan }; }
    bouge(p) { this.C.bouge(p); this.bacs.bouge(p); }
    haut(p) { this.tire = null; if (this.C.haut(p)) return; if (this.geste) { this.geste.haut(p); return; } this.bacs.fin(p); }
    local(x, g, f) { x.save(); x.translate(g.ox, g.oy); x.scale(g.e, g.e); f(); x.restore(); }
    dessine(x, J) { if (this.fond) this.fond(x, J); for (const g of this.faits) if (g.iz == null || g.iz === this.iz) this.local(x, g, () => g.final(x)); if (this.devant) this.devant(x, J); if (this.geste) { if (this.voile) { x.fillStyle = 'rgba(15,10,16,.55)'; x.fillRect(-2000, -2000, 6000, 6000); } const g = this.geste; this.local(x, g, () => g.dessine(x, J)); } }
    ecran(x, J) { if (this.volet > 0) { const k = this.volet; x.fillStyle = `rgba(23,14,20,${0.85 * k})`; x.fillRect(0, 0, J.w, J.h); } if (this.bandeau) { const y = 80 + this.tete; x.fillStyle = '#17131a'; x.fillRect(0, 0, J.w, y); x.fillStyle = '#3a3040'; x.fillRect(0, y - 2, J.w, 2); this.fleches(x); } if (J.etat !== 'jeu') return; if (this.dessus) this.dessus(x, J); this.bacs.dessine(x); this.C.dessine(x); }
    refus(c, sx, sy, code, mal) { const J = this.J; if (c) c.ko = 1; J.note('rate', ...J.versMonde(sx, sy), code, 3); J.blesser(mal == null ? 5 : mal); this.J.dire(this.conseil || ''); }
  }
  /* étiquette d'un signe trouvé, reliée au corps */
  const epingle = (x, J, n, X, Y) => { const t = J.portrait ? 38 : 50, [sx, sy] = J.versEcran(X, Y), a = sx > J.w / 2 ? 1 : -1, px = sx + a * t * 1.05, py = sy - t * 0.95; D.trait(x, [[sx, sy], [px, py]], 6, E); D.trait(x, [[sx, sy], [px, py]], 3, '#8dffc4'); D.ovale(x, sx, sy, 7, 7, E); D.ovale(x, sx, sy, 4, 4, '#8dffc4'); carte(x, n, px - t / 2, py - t / 2, t, t, J, { nu: 1, c: '#5fbf86', trait: 4 }); };

  const saigner = (sang, L) => { for (const s of L) if (s.n === 'hemorragie') { const g = D.graine(Math.round(s.x)); for (let i = 0; i < 16; i++) { const a = g() * 6.28, d = g() * s.t * 0.4; sang.tache(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d * 0.8, s.t * (0.16 + g() * 0.16), 0.9); } for (let i = 0; i < 3; i++) sang.perle(s.x + (i - 1) * 40, s.y + 24, 1.3); } };
  /* ---------- 観 observer ---------- */
  class Observer extends Phase {
    constructor(C) {
      super(C); const c = this.c; this.signes = []; this.leurres = []; c.Z.forEach((z, i) => { for (const [n, x, y, t, r] of z.signes) this.signes.push({ n, x, y, z: i, t: t || 170, r: r || 0 }); for (const [n, x, y, t, r] of z.leurres) this.leurres.push({ n, x, y, z: i, t: t || 150, r: r || 0, faux: 1 }); }); this.onde = { souffle: c.souffle, pouls: c.pouls };
      this.sangs = c.Z.map((z, i) => { const V = KZ.Corps.VUES[z.photo], g = new KZ.Sang(V.l, V.h, 0.4); saigner(g, this.signes.filter((s) => s.z === i)); return g; }); for (const k of ['souffle', 'pouls']) if (!/normal$/.test(this.onde[k])) this.signes.push({ n: this.onde[k], moniteur: k }); this.corps(0); this.conseil = c.Z.length > 1 ? 'Examine chaque zone, puis place les signes graves' : 'Regarde et écoute, puis place chaque signe grave';
    }
    cibles(i) { return [...this.signes, ...this.leurres].filter((s) => s.z === i); }
    debut() { this.bacs.poser([...this.signes.map((s) => s.n), ...this.c.faux]); this.rappel(); }
    get zones() { return true; }
    zoneFinie(i) { const L = this.signes.filter((s) => s.z === i); return L.length > 0 && L.every((s) => s.vu); }
    get tete() { return this.enPortrait ? 96 : 0; }
    moniteurs() { const J = this.J, p = J.portrait, w = p ? Math.min(180, (J.w - 28) / 2) : Math.min(178, (J.w - 576) / 2 - 8), h = p ? 48 : 60; return ['souffle', 'pouls'].map((k, i) => p ? { k, x: 10 + i * (w + 8), y: 124, w, h } : { k, x: 456 + i * (w + 8), y: 14, w, h }); }
    joue(c, sx, sy) {
      const J = this.J, m = this.moniteurs().find((q) => sx >= q.x - 6 && sx <= q.x + q.w + 6 && sy >= q.y - 6 && sy <= q.y + q.h + 6), [X, Y] = J.versMonde(sx, sy);
      if (m) { const s = this.signes.find((q) => q.moniteur === m.k && !q.vu); if (s && s.n === c.n) { this.vu(c, s, X, Y); return; } this.refus(c, sx, sy, ONDE(c.n) ? 'ecoute' : 'pasla', 4); return; }
      let b = null, d0 = 1e9; for (const s of [...this.signes, ...this.leurres]) { if (s.moniteur || s.z !== this.iz) continue; const d = D.dist(X, Y, s.x, s.y); if (d < s.t * 0.62 + 34 * J.tol && d < d0 - (s.n === c.n ? 60 : 0)) { d0 = d; b = s; } }
      if (b && b.n === c.n && !b.faux && !b.vu) { this.vu(c, b, X, Y); return; } this.refus(c, sx, sy, ONDE(c.n) ? 'ondecorps' : b && b.faux ? 'leurre' : b ? 'confondu' : 'pasla', 4);
    }
    vu(c, s, X, Y) { s.vu = true; this.bacs.enlever(c); this.J.note('parfait', X, Y); this.J.soigner(3); Son.tampon(); this.rappel(); if (this.signes.every((q) => q.vu)) this.fin(1.1); }
    battement() { for (const s of this.signes) if (s.n === 'hemorragie' && s.z === this.iz) this.sang.jaillir(s.x, s.y, 0.34); }
    pas(dt) { this.sang.maj(dt); this.air = (this.air == null ? 0.8 : this.air) - dt; if (this.air < 0) { this.air = 3.2; const n = this.onde.souffle; (Son[n] || (n === 'faible' ? () => {} : Son.inspire))(); } }
    fond(x, J) { for (const s of [...this.leurres, ...this.signes]) if (s.z === this.iz && s.n !== 'hemorragie') { x.save(); x.translate(s.x, s.y); x.rotate(s.r); KZ.schema(x, s.n, -s.t / 2, -s.t / 2, s.t, s.t, J.t, true); x.restore(); } }
    dessus(x, J) {
      for (const m of this.moniteurs()) { const s = this.signes.find((q) => q.moniteur === m.k), vu = s && s.vu; D.arrondi(x, m.x, m.y, m.w, m.h, 14); x.fillStyle = 'rgba(23,19,26,.92)'; x.fill(); x.lineWidth = 3; x.strokeStyle = vu ? '#5fbf86' : this.bacs.prise || this.bacs.choix ? '#e9a6b6' : '#5a4c60'; x.stroke(); x.save(); D.arrondi(x, m.x + 3, m.y + 3, m.w - 6, m.h - 6, 11); x.clip(); const n = this.onde[m.k], f = KZ.Trace.ONDES[n], k = m.h / 92, x0 = m.x + m.h * 0.86; S.sprite(x, m.k === 'pouls' ? 'coeur' : 'poumons', m.x + m.h * 0.45, m.y + m.h / 2, m.h * 0.66 * (m.k === 'pouls' ? 1 + 0.08 * Math.max(0, 1 - J.phase * 3) : 1)); x.beginPath(); for (let i = 0; i <= 90; i++) { const X = x0 + i / 90 * (m.w - m.h * 0.86), Y = m.y + m.h / 2 + f(i / 90 * 7 + 40 + J.t * 2.4) * k; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.lineWidth = 3.5; x.lineJoin = 'round'; x.strokeStyle = m.k === 'pouls' ? '#ff8b8b' : '#9fe3ff'; x.stroke(); x.restore(); if (vu) S.tampon(x, '完', m.x + m.w - 4, m.y + 6, J.portrait ? 24 : 30, '#2f7d51'); }
      for (const s of this.signes) if (s.vu && s.z === this.iz) epingle(x, J, s.n, s.x, s.y);
    }
  }

  /* ---------- 止 stabiliser ---------- */
  class Stabiliser extends Phase {
    constructor(C) { super(C); const c = this.c; this.conseil = 'Le plus urgent d\'abord'; this.soins = c.soins.slice(); this.signes = []; c.Z.forEach((z, i) => { for (const [n, x, y, t, r] of z.signes) this.signes.push({ n, x, y, z: i, t: t || 170, r: r || 0, v: 1 }); }); this.sangs = c.Z.map((z, i) => { const V = KZ.Corps.VUES[z.photo], g = new KZ.Sang(V.l, V.h, 0.4); saigner(g, this.signes.filter((s) => s.z === i)); return g; }); this.corps(0); }
    debut() { this.montre(); }
    cibles(i) { return [...this.signes.filter((s) => s.z === i), ...this.soins.filter((s) => s.z === i && !s.partout)]; }
    get zones() { return !this.geste; }
    zoneFinie(i) { return !this.soins.some((s) => s.z === i && !s.partout); }
    battement() { for (const s of this.signes) if (s.n === 'hemorragie' && s.v > 0.5 && s.z === this.iz) this.sang.jaillir(s.x, s.y, 0.36); }
    pas(dt) { this.sang.maj(dt); for (const s of this.signes) if (s.n === 'hemorragie' && s.v < 0.5 && s.z === this.iz) { s.q = (s.q || 0) + dt; if (s.q < 2.6) this.sang.essuyer(s.x + D.hasard(-50, 50), s.y + D.hasard(-50, 50), s.t * 0.7, 0.09); } }
    montre() { if (!this.soins.length) { this.fin(0.8); return; } if (!this.piege) this.piege = D.melange(Object.keys(this.c.pieges)).slice(0, this.J.aide ? 2 : 3); this.bacs.poser([...this.soins.map((s) => s.n), ...this.piege]); this.rappel(); }
    joue(c, sx, sy) {
      const J = this.J, P = this.c.pieges[c.n], [X, Y] = J.versMonde(sx, sy); if (P && this.piege.includes(c.n)) { this.piege = this.piege.filter((n) => n !== c.n); this.bacs.enlever(c); this.C.aggraver(P[1], c.n, P[0], sx, sy); this.rappel(); return; }
      const s = this.soins.find((q) => q.n === c.n && (q.partout || q.z === this.iz)) || this.soins.find((q) => q.n === c.n); if (!s) return; if (this.soins.some((q) => q.p < s.p)) { this.refus(c, sx, sy, 'priorite', 6); return; } if (!s.partout && (s.z !== this.iz || D.dist(X, Y, s.x, s.y) > 190 + 60 * J.tol)) { this.refus(c, sx, sy, 'pasla', 3); return; }
      const v = this.z.vue, x = s.partout ? D.borne(X, v[0] - 180, v[0] + 180) : s.x, y = s.partout ? D.borne(Y, v[1] - 120, v[1] + 120) : s.y; J.note('parfait', x, y, null, 0.8); const iz = this.iz;
      this.soigner(c.n, x, y, s.o, () => { this.soins.splice(this.soins.indexOf(s), 1); const g = this.c.Z[s.z].calme[c.n]; if (g) for (const q of this.signes) if (q.z === s.z && g.includes(q.n)) q.v = 0.28; for (const f of this.faits) if (f.iz == null) f.iz = iz; this.montre(); });
    }
    fond(x, J) { for (const s of this.signes) { if (s.n === 'hemorragie' || s.z !== this.iz) continue; x.save(); x.globalAlpha = s.v; x.translate(s.x, s.y); x.rotate(s.r); KZ.schema(x, s.n, -s.t / 2, -s.t / 2, s.t, s.t, J.t, true); x.restore(); } }
    saigne(X, Y) { const [a, b] = this.J.versEcran(X, Y); this.J.eclats(a, b, '#c41f2c', 7); }
  }

  /* ---------- 運 déplacer ---------- */
  const CHEMIN = [[330, 800], [480, 710], [660, 645], [850, 620], [1010, 540], [1114, 428]], PORTES = [580, 860];
  class Deplacer extends Phase {
    constructor(C) { super(C); this.photo = KZ.Images.transfert; this.tourne = true; this.poser([690, 540, 1180, 860]); this.conseil = 'Choisis sa position pour le transport'; this.etat = 'position'; this.chocs = 0; }
    debut() { const P = this.c.position; this.bacs.poser([P, ...D.melange(Object.keys(this.c.positions).filter((n) => n !== P)).slice(0, this.J.aide ? 2 : 3)], true); this.rappel(); }
    joue(c, sx, sy) { const J = this.J, P = this.c.positions[c.n]; if (c.n !== this.c.position) { this.bacs.enlever(c); this.C.aggraver(P[1], c.n, P[0], sx, sy); return; } J.note('parfait', ...J.versMonde(J.w / 2, J.h * 0.36), null, 1.5); Son.tissu(1); this.etat = 'route'; this.posee = c.n; this.route(); }
    route() { this.bacs.on = false; const g = new KZ.G.Suivre(this, { x: 0, y: 0, pts: CHEMIN, tol: 74, vmax: 250, code: 'hors', codeV: 'brusquer', mal: 4, guide: 1, demo: 0.35, outil: 'brancard', dessinOutil: () => {}, bruit: () => Son.frotte(0.4) }); g.nom = 'porter'; g.verre = false; this.vm = g.vmax; this.demarre(g, () => this.lever()); }
    suivi(g) { const X = g.lg.a(g.k).x, d = Math.min(...PORTES.map((t) => Math.abs(X - t))); g.v0 = this.vm * D.mix(0.58, 1, D.doux((d - 45) / 110)); if (g.fautes > this.chocs) { this.chocs = g.fautes; if (this.chocs === 3) this.C.aggraver('secoue', 'porter', this.c.secousse); } }
    lever() { this.etat = 'lever'; this.conseil = 'Il faut être deux pour le poser sur la table'; this.C.lancer('porter', () => { this.etat = 'pose'; this.fin(1.3); }, () => { this.C.aggraver('porteseul', 'porter', this.c.secousse); this.etat = 'pose'; this.fin(1.3); }); }
    fond(x, J) {
      const lg = this.lg || (this.lg = new S.Ligne(CHEMIN)); if (!this.portes) this.portes = PORTES.map((X) => { let m = 0; for (let t = 0; t <= 1; t += 0.01) if (Math.abs(lg.a(t).x - X) < Math.abs(lg.a(m).x - X)) m = t; return [X, lg.a(m).y]; });
      for (const [X, Y] of this.portes) { const h = 150; x.fillStyle = 'rgba(20,10,16,.35)'; x.fillRect(X - 8, -80, 60, Y - h + 80); x.fillRect(X - 8, Y + h, 60, 1200); for (const [a, b] of [[-80, Y - h], [Y + h, 1100]]) { x.fillStyle = E; x.fillRect(X - 32, a, 64, b - a); x.fillStyle = '#e8d9bd'; x.fillRect(X - 25, a + 7, 50, b - a - 14); x.fillStyle = '#cdb994'; x.fillRect(X + 5, a + 7, 20, b - a - 14); } for (const y of [Y - h, Y + h]) { x.fillStyle = E; x.fillRect(X - 40, y - 24, 80, 48); x.fillStyle = '#8a5d36'; x.fillRect(X - 33, y - 17, 66, 34); } x.fillStyle = E; x.fillRect(X - 17, Y - h + 24, 34, h * 2 - 48); x.fillStyle = '#a87544'; x.fillRect(X - 11, Y - h + 24, 22, h * 2 - 48); x.fillStyle = '#6b4425'; x.fillRect(X + 3, Y - h + 24, 8, h * 2 - 48); }
      const k = this.etat === 'position' ? 0 : this.geste ? this.geste.k : 1, q = lg.a(k), v = this.geste ? this.geste.v || 0 : 0; if (this.etat === 'pose') S.sprite(x, 'brancard', 1114, 428, 392, { ombre: 6 }); const choc = PORTES.some((t) => Math.abs(q.x - t) < 62) ? 2.4 : 1; this.b = [q.x, q.y + D.vague(J.t * 20, 1) * Math.min(9, v / 70) * choc, D.mix(1.57 + Math.atan2(q.ty, q.tx), 0, D.doux((k - 0.72) / 0.28))];
    }
    devant(x, J) { if (this.etat !== 'pose' && this.b) S.sprite(x, 'brancard', this.b[0], this.b[1], 400, { rot: this.b[2], ombre: 16 }); }
    dessus(x, J) { if (this.etat !== 'position') { const t = J.portrait ? 44 : 60; if (this.posee && this.b && this.etat === 'route') { const [X, Y] = J.versEcran(this.b[0], this.b[1]); carte(x, this.posee, X + (J.portrait ? 44 : 120), Y - t - 20, t, t, J, { nu: 1, c: '#5fbf86', trait: 4 }); } return; } const L = [...new Set(this.c.Z.flatMap((z) => z.signes.map((s) => s[0]))), ...['souffle', 'pouls'].map((k) => this.c[k]).filter((n) => n && !/normal$/.test(n))], n = L.length, t = Math.min(J.portrait ? 62 : 84, (J.w - 30) / n - 8), y = J.portrait ? 150 : 120; L.forEach((m, i) => carte(x, m, J.w / 2 + (i - (n - 1) / 2) * (t + 8) - t / 2, y, t, t, J, { nu: 1 })); }
  }

  /* ---------- 診 Kaiseki Kenshin ---------- */
  class Kaiseki extends Phase {
    constructor(C) { super(C); const c = this.c; this.l = []; this.faux = []; c.Z.forEach((z, i) => { for (const [n, x, y, t, r] of z.lesions) this.l.push({ n, x, y, z: i, t: t || 190, r: r || 0 }); for (const [n, x, y, t, r] of z.vieux) this.faux.push({ n, x, y, z: i, t: t || 150, r: r || 0, faux: 1 }); }); this.en = 1; this.corps(0, 1); this.surZone(); this.conseil = c.Z.length > 1 ? 'Passe la sphère sur chaque zone, place ce que tu trouves' : 'Passe la sphère sur le corps, place ce que tu trouves'; }
    cibles(i) { return [...this.l, ...this.faux].filter((s) => s.z === i); }
    surZone() { const v = this.cam; this.R = this.z.photo === 'bras' || this.z.photo === 'jambe' ? 185 : 215; this.p = [v[0], v[1]]; this.ins = KZ.Corps.dedans(this.z.photo); }
    get zones() { return true; }
    zoneFinie(i) { const L = this.l.filter((s) => s.z === i); return L.length > 0 && L.every((s) => s.vu); }
    debut() { this.bacs.poser([...this.l.map((s) => s.n), ...this.c.fausses]); this.rappel(); }
    pas(dt) {
      const J = this.J, p = J.ptr, b = this.bacs, q = b.prise && b.prise.glisse; let c = null, sous = b.sous(p) && !q; if (q) c = b.bout(p); else if (p.vu && !sous && (!p.doigt || p.bas)) c = [p.sx, p.sy - (p.doigt ? 70 : 0)]; if (c && c[1] < b.haut - 4) { const m = J.versMonde(...c); this.p = [D.mix(this.p[0], m[0], Math.min(1, dt * 16)), D.mix(this.p[1], m[1], Math.min(1, dt * 16))]; this.actif = true; } else this.actif = false;
      if (this.casse > 0) { this.casse -= dt; if (this.casse <= 0) this.en = 1; return; } this.en = D.borne(this.en + dt * (this.actif && !this.C.occupe ? -1 / (J.aide ? 17 : 11) : 1 / 4), 0, 1); if (this.en <= 0) { this.casse = 1.8; J.note('rate', ...this.p, 'sphere'); J.blesser(4); } if (this.actif && (this.bruit = (this.bruit || 0) - dt) < 0) { this.bruit = 0.9; Son.chakra(0.16); }
    }
    joue(c, sx, sy) {
      const J = this.J, [X, Y] = J.versMonde(sx, sy); if (this.casse > 0) { this.refus(c, sx, sy, 'sphere', 2); return; } let b = null, d0 = 1e9; for (const s of [...this.l, ...this.faux]) { if (s.vu || s.z !== this.iz) continue; const d = D.dist(X, Y, s.x, s.y); if (d < s.t * 0.55 + 46 * J.tol && d < d0 - (s.n === c.n ? 70 : 0)) { d0 = d; b = s; } }
      if (b && b.n === c.n && !b.faux) { b.vu = true; this.bacs.enlever(c); J.note('parfait', b.x, b.y, null, 1.5); J.soigner(4); Son.tampon(); this.rappel(); if (this.l.every((s) => s.vu)) this.fin(1.2); return; } this.refus(c, sx, sy, b && b.faux ? 'guerie' : b ? 'confondu' : 'rienvu', 5);
    }
    fond(x, J) {
      x.fillStyle = 'rgba(12,20,34,.34)'; x.fillRect(-300, -300, 2100, 2600); const k = this.casse > 0 ? 0 : 0.72 + 0.28 * this.en, r = this.R * k * (J.portrait ? 1.06 : 1); for (const s of this.l) if (s.vu && s.z === this.iz) { x.save(); x.beginPath(); x.arc(s.x, s.y, s.t * 0.62, 0, D.TAU); x.clip(); x.drawImage(this.ins, 0, 0, this.l0, this.haut0); this.un(x, s, J); x.restore(); x.lineWidth = 6; x.strokeStyle = '#5fbf86'; x.beginPath(); x.arc(s.x, s.y, s.t * 0.62, 0, D.TAU); x.stroke(); } if (r < 20) return;
      const [X, Y] = this.p; x.save(); x.beginPath(); x.arc(X, Y, r, 0, D.TAU); x.clip(); x.drawImage(this.ins, 0, 0, this.l0, this.haut0); for (const s of [...this.faux, ...this.l]) if (s.z === this.iz) this.un(x, s, J); x.restore(); S.anneau(x, X, Y, r, J.t); x.lineCap = 'butt'; x.lineWidth = 13; x.strokeStyle = this.en < 0.3 ? '#ff6464' : '#f2fff8'; x.beginPath(); x.arc(X, Y, r + 17, -1.57, -1.57 + D.TAU * this.en); x.stroke();
    }
    un(x, s, J) { x.save(); x.translate(s.x, s.y); x.rotate(s.r); KZ.schema(x, s.n, -s.t / 2, -s.t / 2, s.t, s.t, J.t, true); x.restore(); }
    dessus(x, J) { for (const s of this.l) if (s.vu && s.z === this.iz) epingle(x, J, s.n, s.x, s.y); }
  }

  /* ---------- 浄 préparer ---------- */
  const AVANT = { nettoyer: [], steriliser: [], laver: ['nettoyer', 'steriliser'], ganter: ['laver'], plateau: ['ganter'], desinfecter: ['ganter'] };
  /* instruments demandés par chaque geste */
  const OUTIL = { inciser: 'scalpel', ecarter: 'ecarteur', aspirer: 'canule', extraire: 'pince', recoudre: 'porteaiguille', fermer: 'porteaiguille', couper: 'ciseaux', clamper: 'clamp', injecter: 'seringue', bander: 'rouleau', gaze: 'compresse2', meche: 'gaze', couverture: 'couverture', lavande: 'mortier' }, TAILLE = { scalpel: 250, ecarteur: 250, canule: 190, pince: 260, porteaiguille: 250, ciseaux: 250, clamp: 230, seringue: 270, rouleau: 120, compresse2: 130, gaze: 130, couverture: 150, mortier: 140 };
  const sol = (C) => { const p = C.J.h > C.J.w * 1.1; return p ? [750, 500, 760, 860] : [750, 500, 1240, 820]; };
  class Preparer extends Phase {
    constructor(C) { super(C); this.decor(); this.libre = () => sol(this.C); this.fait = []; this.conseil = 'Prépare la salle dans le bon ordre'; }
    decor() { this.photo = KZ.Images.comptoir; }
    debut() { this.montre(); }
    montre() { if (this.fait.length === 6) { this.fin(0.7); return; } this.photo = KZ.Images.comptoir; this.bacs.poser([...Object.keys(AVANT).filter((n) => !this.fait.includes(n)), ...(this.opere ? [] : ['operer'])], true); this.rappel(); }
    pret() { this.faits.length = 0; this.montre(); }
    joue(c, sx, sy) {
      if (c.n === 'operer') { this.opere = true; this.bacs.enlever(c); this.C.aggraver('operer', 'operer', 'infection', sx, sy); return; } const m = AVANT[c.n].find((n) => !this.fait.includes(n)); if (m) { const sale = m === 'laver' || m === 'ganter'; this.refus(c, sx, sy, sale ? (m === 'laver' ? 'mainssales' : 'sansgants') : 'salleavant', 5); return; }
      if (this.C.gants === 'propres' && (c.n === 'nettoyer' || c.n === 'steriliser')) this.C.gants = 'sales'; this.J.note('parfait', ...this.J.versMonde(this.J.w / 2, this.J.h * 0.35), null, 0.6); this.faits.length = 0; this[c.n](() => { this.fait.push(c.n); this.faits.length = 0; this.montre(); });
    }
    cadre() { return sol(this.C); }
    nettoyer(f) { const p = this.J.portrait, T = []; for (let i = 0; i < 7; i++) T.push({ x: (i % 3 - 1) * (p ? 210 : 330) + D.hasard(-50, 50), y: (Math.floor(i / 3) - 1) * 210 + D.hasard(-40, 40), r: D.hasard(44, 66), v: 1, g: i + 2, c: D.choix(['#7a5a3c', '#8f1f2b', '#5d6b3c']) }); const g = new KZ.G.Frotter(this, { x: 750, y: 500, taches: T, outil: 'compresse2', h: 190, dessin: (x, q) => { tache(x, q.x, q.y, q.r, q.c, q.g, 0.74, 5); tache(x, q.x - 9, q.y - 8, q.r * 0.46, 'rgba(255,255,255,.18)', q.g + 1, 0.6); } }); g.nom = 'nettoyer'; this.demarre(g, f); }
    steriliser(f) { const g = new KZ.G.Regle(this, { x: 750, y: 480, dur: 3.2, nu: 1, bouge: 0.1, code: 'tropchaudeau', mal: 3, bruit: () => Son.chakra(0.2), dessin: (x, g, J) => { for (let i = 0; i < 9; i++) { const a = (i - 4) * 46, h = 60 + g.v * 130 + 16 * Math.sin(J.t * 13 + i * 2); D.forme(x, [[a - 26, 200, 1], [a - 16, 200 - h * 0.5], [a, 200 - h, 1], [a + 16, 200 - h * 0.5], [a + 26, 200, 1]], i % 2 ? '#ffb03d' : '#ff7a2f'); } S.sprite(x, 'marmite', 0, 0, 380, { ombre: 14 }); for (let i = 0; i < 4; i++) { const u = (J.t * 0.5 + i / 4) % 1; x.globalAlpha = (1 - u) * g.v; D.ovale(x, -90 + i * 60 + Math.sin(u * 6) * 16, -120 - u * 170, 26 + u * 26, 20 + u * 20, '#f4f7fa'); x.globalAlpha = 1; } } }); g.nom = 'steriliser'; this.demarre(g, f); }
    laver(f) { S.nue(); const T = [[-170, -130], [-120, 10], [-196, 70], [150, -120], [190, 20], [126, 90], [-60, -60], [70, -40]].map(([x, y], i) => ({ x: x + D.hasard(-16, 16), y: y + D.hasard(-16, 16), r: 27, v: 1, g: i })); const g = new KZ.G.Frotter(this, { x: 750, y: 470, taches: T, coul: '#bfe9ff', dessous: (x, g, J) => { D.ovale(x, 0, 40, 430, 330, 'rgba(36,18,28,.35)'); D.ovale(x, 0, 30, 420, 320, E); D.ovale(x, 0, 30, 408, 308, '#eef3f6'); D.ovale(x, 0, 40, 356, 260, '#9fd6ec'); for (let i = 0; i < 3; i++) { x.lineWidth = 6; x.strokeStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(Math.sin(J.t + i) * 20, 40, 120 + i * 84, 86 + i * 60, 0, 0, D.TAU); x.stroke(); } S.sprite(x, 'nueg', -140, 10, 430, { rot: 0.16 }); S.sprite(x, 'nued', 140, 10, 430, { rot: -0.16 }); }, dessin: (x, q, J) => { const r = q.r * (0.5 + 0.5 * q.v); for (let j = 0; j < 7; j++) { const b = j / 7 * D.TAU + J.t * 0.6 + q.g; D.trait(x, [[q.x, q.y], [q.x + Math.cos(b) * (r + 11), q.y + Math.sin(b) * (r + 11)]], 7, E); } D.ovale(x, q.x, q.y, r + 4, r + 4, E); D.ovale(x, q.x, q.y, r, r, '#8dbb3c'); D.ovale(x, q.x - r * 0.3, q.y - r * 0.3, r * 0.3, r * 0.22, '#dff2a0'); }, force: this.J.aide ? 110 : 150 }); g.nom = 'laver'; this.demarre(g, f); }
    ganter(n, f) { if (typeof n === 'function') { f = n; n = 2; } const g = new KZ.G.Enfiler(this, { x: 750, y: 480, n, e: this.J.portrait ? 0.96 : 1.1 }); g.nom = 'ganter'; this.bacs.on = false; this.demarre(g, () => { this.C.gants = 'propres'; f(); }); }
    plateau(f) {
      const p = this.J.portrait, c = this.c, bon = D.melange([...new Set([...c.ops.map((o) => OUTIL[o]).filter(Boolean), 'compresse2'])]).slice(0, 5), faux = D.melange(Object.keys(TAILLE).filter((n) => !bon.includes(n) && !(n === 'gaze' && bon.includes('compresse2')) && !(n === 'compresse2' && bon.includes('gaze')))).slice(0, this.J.aide ? 2 : 3), L = D.melange([...bon.map((n) => ({ n })), ...faux.map((n) => ({ n, leurre: 1, motif: 'inutile' })), { n: D.choix(['scalpel', 'pince', 'ciseaux']), leurre: 1, sale: '#a3141f', motif: 'souille' }]), col = p ? 4 : 4;
      L.forEach((q, i) => { q.h = TAILLE[q.n] * (p ? 0.74 : 0.86); q.r = D.hasard(-0.2, 0.2); q.x = q.x0 = p ? (i % col - 1.5) * 172 : 20 + (i % col) * 148; q.y = q.y0 = p ? 40 + Math.floor(i / col) * 230 : -165 + Math.floor(i / col) * 300; });
      const lieu = p ? { id: 'plateau', x: 0, y: -250, r: 190, l: 560, h: 260 } : { id: 'plateau', x: -350, y: 0, r: 240, l: 420, h: 560 }; lieu.dessin = (x) => { const { x: X, y: Y, l, h } = lieu; D.arrondi(x, X - l / 2 + 8, Y - h / 2 + 12, l, h, 26); x.fillStyle = 'rgba(36,18,28,.35)'; x.fill(); D.arrondi(x, X - l / 2, Y - h / 2, l, h, 26); x.fillStyle = '#aab4bd'; x.fill(); x.lineWidth = 9; x.strokeStyle = E; x.stroke(); D.arrondi(x, X - l / 2 + 26, Y - h / 2 + 26, l - 52, h - 52, 16); x.fillStyle = '#8fb79a'; x.fill(); x.lineWidth = 5; x.stroke(); };
      const g = new KZ.G.Ranger(this, { x: 750, y: 500, objets: L, lieux: [lieu], demo: 0, juge: (q) => q.leurre ? q.motif : null }); g.nom = 'plateau'; this.demarre(g, f);
    }
    desinfecter(f) { this.photo = KZ.Images.peau; const P = []; for (let i = 0; i <= 44; i++) { const a = i * 0.43, r = 12 + i * 4.9; P.push([Math.cos(a) * r * 1.16, Math.sin(a) * r * 0.9]); } const g = new KZ.G.Suivre(this, { x: 750, y: 480, pts: P, vmax: 980, tol: 50, mal: 2, code: 'retour', codeV: 'presse', outil: 'compresse2', h: 150, guide: 0, demo: 0.45, coul: '#ffe9dd', bruit: () => Son.gaze(0.6), dessinOutil: (x, n, X, Y, h, J) => S.sprite(x, n, X, Y, h, { rot: 0.3, ombre: J.ptr.bas ? 6 : 20, teinte: '#e0913c', force: 0.35 }), trace: (x, g) => { x.globalAlpha = 0.42; g.reste(x, 0, Math.max(0.001, g.k), 74, '#e0913c'); x.globalAlpha = 1; } }); g.nom = 'desinfecter'; this.demarre(g, f); }
    dessus(x, J) { if (this.geste && this.geste.nom === 'plateau') { const L = this.c.lesions.map((s) => s[0]), n = L.length, t = J.portrait ? 44 : 66; L.forEach((m, i) => J.portrait ? carte(x, m, J.w / 2 + (i - (n - 1) / 2) * (t + 6) - t / 2, 130, t, t, J, { nu: 1, c: '#5fbf86' }) : carte(x, m, 14 + i * (t + 6), 112, t, t, J, { nu: 1, c: '#5fbf86' })); } }
  }

  /* ---------- le champ opératoire ---------- */
  const ORG = { poumon: ['#f3a3a8', '#e8868f', '#b8505f'], foie: ['#9c4532', '#7f3325', '#4a1712'], rate: ['#84407f', '#6b2f68', '#371238'], muscle: ['#b9303d', '#97212f', '#f29a90'], ventre: ['#f0a79c', '#e38a80', '#a9474b'], peau: ['#f2c27e', '#e6a95f', '#9a5f34'], dos: ['#b9303d', '#97212f', '#f29a90'] };
  class Champ {
    constructor(d, C) { Object.assign(this, { C, lg: null, k: 0, ouvre: 0, flaques: [], objets: [], morts: [], saletes: null, clamp: null, os: 1, ferme: 0 }, d); this.organe = d.organe || 'muscle'; this.objetNom = d.objet || 'eclat'; this.objet = KZ.Objets[this.objetNom]; this.l = D.melange(this.flaques).map((f) => ({ x: f[0], y: f[1], r: f[2], r0: f[2], c: f[3] || '#b3141f' })); this.flaques = this.l; this.objets = this.objets.map((o) => ({ x: o[0], y: o[1], an: o[2] })); this.morts = this.morts.map((m, i) => ({ x: m[0], y: m[1], r: m[2], mort: m[3], v: 2, g: i + 3 })); this.sens = this.sens || 1; }
    haut() { return 16 + 140 * this.ouvre * (this.C.crise && this.C.crise.n === 'glisse' ? 0.62 + 0.08 * Math.sin(this.C.J.t * 4) : 1); }
    yv(X) { return -6 + 26 * Math.sin(X / 130) * this.sens; }
    larg() { const h = this.haut(); return (t) => { const w = h * Math.pow(Math.max(0, Math.sin(Math.PI * D.borne(t / Math.max(0.02, this.k), 0, 1))), 0.5) * (this.k < 1 ? 0.8 : 1); return [w, w]; }; }
    dessine(x, J) {
      if (!this.lg) { if (this.fenetre) { x.save(); x.beginPath(); x.ellipse(0, 0, 330, 196, 0, 0, D.TAU); x.clip(); this.dedans(x, J); x.restore(); for (const [w, c] of [[24, E], [14, '#6dffb0'], [5, '#eafff4']]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.ellipse(0, 0, 330 + 2 * Math.sin(J.t * 3), 196 + 2 * Math.cos(J.t * 3), 0, 0, D.TAU); x.stroke(); } return; } if (this.brule) { const a = this.vif ? 0.45 : 1; x.globalAlpha = a; tache(x, 0, 10, 300, 'rgba(238,120,90,.75)', 5, 0.62); tache(x, 6, 12, 236, '#c93a34', 8, 0.62, 5); tache(x, -60, -20, 90, '#e0604c', 12, 0.7); tache(x, 110, 50, 74, '#e0604c', 4, 0.7); x.globalAlpha = 1; } if (this.reseau) { for (let i = 0; i < 5; i++) { const a = i / 5 * D.TAU - 1.57, c = this.vif ? '#6cc4ff' : '#7d8ea6', P = [[0, 0], [Math.cos(a + 0.25) * 150, Math.sin(a + 0.25) * 110], [Math.cos(a) * 330, Math.sin(a) * 230]]; D.trait(x, P, 26, 'rgba(36,18,28,.5)'); D.trait(x, P, 15, c); } D.ovale(x, 0, 0, 62, 62, E); D.ovale(x, 0, 0, 53, 53, this.vif ? '#6cc4ff' : '#5b6a80'); } if (this.dehors) { this.lesMorts(x, J); this.lesSaletes(x, J); if (this.objets.length) this.choses(x, J); } return; } if (this.ferme >= 1) { S.cicatrice(x, this.lg, 6); return; } const L = this.larg(); S.plaie(x, this.lg, L, { t1: this.k, graine: 7 });
      if (this.ouvre > 0.2) { S.bande(x, this.lg, (t) => { const w = L(t); return [w[0] * 0.84, w[1] * 0.84]; }, 0, this.k); x.save(); x.clip(); this.dedans(x, J); x.restore(); S.bande(x, this.lg, (t) => { const w = L(t); return [w[0] * 0.84, w[1] * 0.84]; }, 0, this.k); x.lineWidth = 8; x.strokeStyle = 'rgba(60,8,22,.8)'; x.stroke(); }
      if (this.tenu && !this.ferme) { const h = this.haut(); for (const s of [-1, 1]) for (const X of [-190, 190]) S.sprite(x, 'ecarteur', X, s * (h - 30), 300, { ax: 0.4, ay: 0.04, rot: s < 0 ? 3.14 : 0, ombre: 10 }); }
    }
    dedans(x, J) {
      const [a, b, c] = ORG[this.organe], s = this.organe === 'poumon' ? 1 + 0.025 * Math.sin(J.t * 2.1) : 1 + 0.008 * Math.max(0, 1 - J.phase * 3); x.save(); x.fillStyle = a; x.fillRect(-460, -260, 920, 520); x.scale(s, s); const g = D.graine(11);
      if (this.organe === 'muscle' || this.organe === 'dos') { for (let i = 0; i < 15; i++) { const y = -220 + i * 31; D.trait(x, [[-460, y + g() * 18], [-100, y - 12], [160, y + 14], [460, y + g() * 18]], i % 3 ? 5 : 12, i % 3 ? 'rgba(242,154,144,.5)' : b); } } else if (this.organe === 'ventre') { for (let i = 0; i < 9; i++) { const X = -380 + i * 95, Y = (i % 2 ? 46 : -52); D.ovale(x, X, Y, 76, 60, E, 0.3); D.ovale(x, X, Y, 69, 53, b, 0.3); D.ovale(x, X - 18, Y - 20, 26, 11, 'rgba(255,230,224,.6)', 0.2); } } else { for (let i = 0; i < 8; i++) tache(x, -390 + i * 112, (g() - 0.5) * 230, 74 + g() * 40, b, i + 3, 0.8); for (let i = 0; i < 3; i++) D.encre(x, [[-460, -130 + i * 130], [-150, -96 + i * 130 + g() * 30], [170, -140 + i * 130], [460, -100 + i * 130]], 8, c); D.ovale(x, -210, -96, 84, 17, 'rgba(255,255,255,.35)', -0.12); }
      if (this.organe === 'dos') S.sprite(x, 'vertebres', 0, 0, 520, { rot: 1.57 }); if (this.organeImg) S.sprite(x, ...this.organeImg); x.restore();
      if (this.osCasse) { os(x, [[-460, 0], [-20, 0]], 84); D.forme(x, [[-24, -46, 1], [6, -22, 1], [-12, -4, 1], [14, 16, 1], [-22, 46, 1]], KZ.Corps.OSO); D.trait(x, [[-24, -46, 1], [6, -22, 1], [-12, -4, 1], [14, 16, 1], [-22, 46, 1]], 9, E); const al = J.scene.geste && J.scene.geste.nom === 'aligner'; if (this.os && !al) { x.save(); x.translate(58, 74); x.rotate(0.2); os(x, [[26, 0], [420, 0]], 84); D.forme(x, [[30, -46, 1], [4, -22, 1], [22, -4, 1], [-4, 16, 1], [30, 46, 1]], KZ.Corps.OSO); D.trait(x, [[30, -46, 1], [4, -22, 1], [22, -4, 1], [-4, 16, 1], [30, 46, 1]], 9, E); x.restore(); } if (!this.os) { os(x, [[20, 0], [460, 0]], 84); D.trait(x, [[2, -42, 1], [14, -20, 1], [0, 0, 1], [16, 20, 1], [2, 42, 1]], 7, 'rgba(163,32,47,.9)'); } }
      if (this.vaisseau) { const P = [], n = 24; for (let i = 0; i <= n; i++) { const X = -460 + i / n * 920; P.push([X, this.yv(X)]); } (this.vaisseau === 'veine' ? veine : artere)(x, P, 54); if (!this.repare) { const F = this.fuite, Y = this.yv(F); D.forme(x, [[F - 24, Y - 12, 1], [F - 6, Y - 20], [F + 24, Y - 2, 1], [F + 4, Y + 16], [F - 18, Y + 12]], E); D.forme(x, [[F - 16, Y - 8, 1], [F - 4, Y - 13], [F + 16, Y - 1, 1], [F + 2, Y + 10]], '#5d0f1f'); } const p = (J.phase * 1.1) % 1; for (let i = 0; i < 5; i++) { const X = this.sens > 0 ? -440 + (i + p) * 170 : 440 - (i + p) * 170; if (this.clamp != null && (X - this.clamp) * this.sens > 0) continue; if (!this.repare && (X - this.fuite) * this.sens > 0) continue; const Y = this.yv(X); D.trait(x, [[X - this.sens * 12, Y - 13], [X + this.sens * 8, Y], [X - this.sens * 12, Y + 13]], 7, 'rgba(255,233,221,.85)'); } if (!this.repare && this.clamp == null) { const u = Math.pow(1 - J.phase, 2); for (let i = 0; i < 6; i++) { const a = this.sens > 0 ? -1.9 + i * 0.22 : -1.2 - i * 0.22, d = 30 + 110 * (1 - u) + i * 9; D.ovale(x, this.fuite + Math.cos(a) * d, this.yv(this.fuite) + Math.sin(a) * d, 13 * u + 4, 13 * u + 4, '#c41f2c'); } } }
      if (this.trou && !this.repare) { S.plaie(x, this.lt || (this.lt = new S.Ligne(this.trou)), (t) => { const w = 24 * (1 - (this.cousu || 0) * 0.85) * Math.pow(Math.sin(t * Math.PI), 0.6); return [w, w]; }, { graine: 9, rougeur: 0.5 }); if (this.organe === 'poumon') for (let i = 0; i < 4; i++) { const u = (J.t * 0.8 + i / 4) % 1; D.ovale(x, -90 + i * 60, -u * 70, 11 * (1 - u) + 4, 11 * (1 - u) + 4, 'rgba(226,244,252,.85)'); } }
      this.lesMorts(x, J); this.lesSaletes(x, J);
      for (const f of this.flaques) if (f.r > 1) { const b2 = 1 + 0.03 * Math.sin(J.t * 3 + f.x); tache(x, f.x, f.y, f.r * b2 + 4, E, Math.round(f.r0), 0.74); tache(x, f.x, f.y, f.r * b2, f.c, Math.round(f.r0), 0.74); D.ovale(x, f.x - f.r * 0.3, f.y - f.r * 0.3, f.r * 0.3, f.r * 0.12, 'rgba(255,255,255,.5)', -0.3); }
      if (this.pus) { tache(x, 0, 10, 130 * this.pus, E, 4, 0.66); tache(x, 0, 10, 124 * this.pus, '#c9b64a', 4, 0.66); tache(x, -20, -8, 70 * this.pus, '#eedc78', 6, 0.6); }
      if (this.objets.length && !this.dehors) this.choses(x, J);
    }
    lesMorts(x, J) { for (const m of this.morts) { if (m.v <= 0) { tache(x, m.x, m.y, m.r * 0.8, 'rgba(255,190,176,.35)', m.g, 0.8); continue; } const k = 0.75 + 0.25 * m.v / 2; if (m.mort) { tache(x, m.x, m.y, m.r * k, E, m.g, 0.82); tache(x, m.x, m.y, m.r * 0.86 * k, '#3a2a26', m.g, 0.82); tache(x, m.x - 6, m.y - 6, m.r * 0.5 * k, '#5b4338', m.g + 1, 0.8); } else { const b2 = 1 + 0.06 * Math.max(0, 1 - J.phase * 2.5); tache(x, m.x, m.y, m.r * b2, E, m.g, 0.82); tache(x, m.x, m.y, m.r * 0.86 * b2, '#7d1626', m.g, 0.82); tache(x, m.x - 8, m.y - 8, m.r * 0.46, '#c23b44', m.g + 1, 0.8); } } }
    lesSaletes(x, J) { const g = J.scene && J.scene.geste; if (this.saletes && !(g && g.nom === 'rincer')) for (const q of this.saletes) tache(x, q.x, q.y, q.r, q.c || '#6b4d33', q.g + 3, 0.7, 5); }
    choses(x, J) { const ph = J.scene, g = ph && ph.geste; if (g && g.nom === 'extraire') return; for (const o of this.objets) { if (o.parti) continue; x.save(); x.translate(o.x, o.y); this.objet.dessin(x, o, 0, J); x.restore(); } }
  }
  KZ.Champ = Champ;
  /* objets à retirer, dessinés depuis leur pointe : ils sortent dans la direction an */
  KZ.Objets = {
    lame: { manche: 150, dessin: (x, q) => { x.rotate(q.an + 1.57); x.translate(0, -84); kunai(x, 0, 1.3); } }, eclat: { manche: 46, dessin: (x, q) => { x.rotate(q.an + 1.57); eclat(x, 0, 0.95); } }, esquille: { manche: 30, dessin: (x, q) => { x.rotate(q.an); const P = [[-54, 6, 1], [-20, -24, 1], [56, -14, 1], [20, 18, 1]]; D.forme(x, P, KZ.Corps.OS); D.forme(x, [[-54, 6, 1], [4, 0, 1], [56, -14, 1], [20, 18, 1]], KZ.Corps.OSO); D.trait(x, P, 7, E, true); } },
    senbon: { manche: 120, dessin: (x, q) => { x.rotate(q.an + 1.57); x.fillStyle = E; x.fillRect(-9, -190, 18, 214); x.fillStyle = '#dfe7ee'; x.fillRect(-4, -185, 8, 200); x.fillStyle = '#d9637a'; x.fillRect(-4, -185, 8, 38); } }, echarde: { manche: 40, dessin: (x, q) => { x.rotate(q.an); const P = [[-76, 0, 1], [-30, -17, 1], [70, -12, 1], [80, 4, 1], [-24, 18, 1]]; D.forme(x, P, '#a8763f'); D.trait(x, P, 8, E, true); D.trait(x, [[-40, 0], [60, -2]], 4, '#6b4425'); } },
  };

  /* les mêmes, encore plantés dans la peau */
  KZ.Plantes = { lame: (x) => { tache(x, 0, 6, 62, 'rgba(190,30,40,.7)', 4, 0.66); kunai(x, 1, 1.3); }, eclat: (x) => { tache(x, 0, 4, 46, 'rgba(190,30,40,.7)', 5, 0.7); eclat(x, 1, 1); }, senbon: (x) => { tache(x, 0, 2, 26, 'rgba(150,60,170,.6)', 3, 0.8); x.fillStyle = E; x.fillRect(-9, -190, 18, 192); x.fillStyle = '#dfe7ee'; x.fillRect(-4, -185, 8, 184); x.fillStyle = '#d9637a'; x.fillRect(-4, -185, 8, 38); } };

  /* ---------- 術 opérer ---------- */
  class Operer extends Phase {
    constructor(C) { super(C); this.photo = KZ.Images.peau; this.libre = () => (this.enPortrait ? [750, 490, 820, 660] : [750, 490, 1180, 700]); this.reste = this.c.Z.filter((z) => z.ops); this.total = this.reste.reduce((a, z) => a + z.ops.filter((o) => o !== 'gants' && o !== 'troue').length, 0); this.faitsN = 0; this.ox = 750; this.oy = 490; this.champ = new Champ({}, C); this.ops = []; this.pieges = []; this.tc = D.hasard(11, 16); if (this.reste.length === 1) this.ouvrir(this.reste[0]); }
    /* une zone après l'autre : on installe son champ opératoire */
    ouvrir(z) { this.reste = this.reste.filter((q) => q !== z); this.z = z; this.choix = null; this.champ = new Champ(Object.assign({}, z.champ), this.C); this.ops = z.ops.slice(); this.faits = []; this.pieges = D.melange(Object.keys(z.piegesOp)); }
    debut() { this.z ? this.montre() : this.choisir(); }
    choisir() { this.choix = this.reste.slice(); this.conseil = 'Quelle blessure opérer en premier ?'; this.bacs.poser(this.choix.map((z) => z.k), true); this.rappel(); }
    suivante() { this.volet = 1; Son.tissu(0.7); this.C.gants = 'sales'; this.besoin = true; this.rappelGants = this.J.aide; this.faits = []; this.z = null; this.champ = new Champ({}, this.C); if (this.reste.length > 1) this.choisir(); else { this.ouvrir(this.reste[0]); this.montre(); } }
    /* marqueurs : gants souillés ou percés avant l'étape suivante */
    marques() { while (this.ops[0] === 'gants' || this.ops[0] === 'troue') { const t = this.ops.shift() === 'troue'; this.C.gants = t ? 'troues' : 'sales'; this.besoin = true; if (t) { Son.tissu(1); this.J.secousse = 0.5; } this.rappelGants = this.J.aide; } }
    get suivants() { const o = this.ops[0]; return o == null ? [] : Array.isArray(o) ? o : [o]; }
    montre() {
      this.marques(); if (!this.ops.length) { if (this.reste.length) this.suivante(); else this.fin(1); return; } const L = [], tous = this.ops.flat().filter((n) => n !== 'gants' && n !== 'troue'); for (const n of tous) if (!L.includes(n)) L.push(n); const cartes = L.slice(0, this.J.aide ? 4 : 5), P = this.pieges.slice(0, this.J.aide ? 1 : 2); this.bacs.poser([...cartes, ...P], true); this.conseil = this.besoin && this.J.aide ? 'Tes gants sont ' + (this.C.gants === 'troues' ? 'percés' : 'souillés') : 'Quel est le prochain geste ?'; this.rappel();
    }
    pret() { this.besoin = false; this.rappelGants = false; this.faits = this.faits.filter((g) => g.nom !== 'ganter'); this.choix ? this.choisir() : this.montre(); }
    ganter(n, f) { this.voile = true; this.bacs.on = false; const g = new KZ.G.Enfiler(this, { x: 750, y: 480, n, e: 0.94 }); g.nom = 'ganter'; this.demarre(g, () => { this.voile = false; f(); }); }
    joue(c, sx, sy) {
      const J = this.J; if (this.choix) { const z = this.choix.find((q) => q.k === c.n); if (this.choix.some((q) => q.grave < z.grave)) { this.refus(c, sx, sy, 'zoneapres', 6); return; } J.note('parfait', this.ox, this.oy); this.volet = 1; this.ouvrir(z); this.montre(); return; }
      const P = this.z.piegesOp[c.n]; if (this.pieges.includes(c.n) && P && !this.suivants.includes(c.n)) { this.pieges = this.pieges.filter((n) => n !== c.n); this.bacs.enlever(c); this.C.aggraver(P[1], c.n, P[0], sx, sy); return; }
      if (!this.suivants.includes(c.n)) { this.refus(c, sx, sy, 'troptot', 6); return; } if (this.besoin && this.C.gants !== 'propres') { this.besoin = false; this.rappelGants = false; this.C.aggraver('gantsoubli', 'gants', 'infection', sx, sy); } J.note('parfait', this.ox, this.oy, null, 0.8); this.operer(c.n);
    }
    operer(n) {
      const ch = this.champ, o = Object.assign({}, this.z.reglages[n]); if (n === 'aspirer') { if (!ch.flaques.length) ch.flaques.push(...[[-120, 20, 50], [40, -30, 58], [150, 40, 44]].map(([x, y, r]) => ({ x, y, r, r0: r, c: '#b3141f' }))); } if (n === 'recoudre' && ch.vaisseau && !ch.repare) Object.assign(o, { pts: [[ch.fuite - 62, ch.yv(ch.fuite) + 2], [ch.fuite, ch.yv(ch.fuite)], [ch.fuite + 62, ch.yv(ch.fuite) - 2]], n: 3, h: 46 }); else if (n === 'recoudre' && ch.trou) o.pts = ch.trou; if (n === 'fermer') { o.pts = ch.lg ? ch.lg.p.filter((_, i, a) => i % Math.ceil(a.length / 5) === 0 || i === a.length - 1) : undefined; ch.tenu = 0; if (!o.pts) delete o.pts; }
       if (n === 'clamper') ch.clamp = null;
      this.soigner(n, this.ox, this.oy, o, () => { this.apresOp(n); const a = this.ops[0]; if (Array.isArray(a) && a.length > 1) this.ops[0] = a.filter((m) => m !== n); else this.ops.shift(); this.faitsN++; if (['aspirer', 'extraire', 'couper', 'inciser'].includes(n) && this.C.gants === 'propres') this.taches = 1; this.montre(); });
    }
    apresOp(n) { const ch = this.champ, garde = ['bander', 'gaze', 'meche', 'attelle']; if (n === 'inciser') ch.k = 1; if (n === 'ecarter') { ch.tenu = 1; ch.ouvre = Math.max(0.85, Math.min(1, ch.ouvre)); } if (n === 'aspirer') { ch.flaques.length = 0; ch.pus = 0; } if (n === 'recoudre') ch.repare = ch.repare || (ch.trou || ch.vaisseau ? 1 : 0); if (n === 'fermer') { ch.ferme = 1; ch.ouvre = 0; } if (n === 'extraire') ch.objets.length = 0; if (n === 'rincer') ch.saletes = null; if (n === 'aligner') ch.os = 0; if (['chakra', 'gaze', 'tenketsu', 'choc', 'injecter'].includes(n)) ch.vif = 1; if (!garde.includes(n) && n !== 'recoudre') this.faits = this.faits.filter((g) => garde.includes(g.nom) || (g.nom === 'recoudre' && n !== 'fermer')); if (n === 'bander') this.faits = this.faits.filter((g) => g.nom === 'bander'); }
    suivi(g) { const ch = this.champ; if (g.nom === 'inciser') { ch.lg = g.lg; ch.k = g.k; } }
    cousu(g) { const ch = this.champ; if (g.nom === 'fermer') ch.ouvre = 0.9 * (1 - g.fait); else ch.cousu = g.fait; }
    saigne(X, Y, k) { const ch = this.champ; if (ch.lg && ch.ouvre > 0.3 && this.geste && this.geste.nom !== 'aspirer') ch.flaques.push({ x: D.borne(X - this.ox, -200, 200), y: D.borne(Y - this.oy, -70, 70), r: 14 + 20 * k, r0: 34, c: '#b3141f' }); const [a, b] = this.J.versEcran(X, Y); this.J.eclats(a, b, '#c41f2c', 8); }
    pas(dt) {
      const C = this.C, J = this.J, cr = C.crise; this.tc -= dt; if (!cr && C.file.length && this.termine == null && this.faitsN >= 1 && !this.choix && (C.r.e === 'pret' || (C.r.e === 'parti' && C.r.t < 4.1)) && (this.tc <= 0 || this.faitsN >= this.total - 2 - (C.file.length - 1) * 2) && !(this.geste && this.geste.nom === 'ganter')) { const k = Math.max(0, C.file.findIndex((n) => n !== 'glisse' || this.champ.ouvre > 0.5)); if (C.file[k] === 'glisse' && this.champ.ouvre < 0.5) C.file[k] = 'agite'; C.lancer(C.file.splice(k, 1)[0]); this.tc = D.hasard(15, 22); if (C.occupe) return; }
      const ag = cr && cr.n === 'agite' ? 1 : 0; this.ag = D.mix(this.ag || 0, ag, Math.min(1, dt * 4)); this.dx = this.ag * 26 * D.vague(J.t * 5.5, 2); this.dy = this.ag * 20 * D.vague(J.t * 4.7, 6); if (cr && cr.n === 'saigne' && Math.random() < dt * 2.4) this.saigne(this.ox + D.hasard(-160, 160), this.oy + D.hasard(-60, 60), 0.8);
    }
    get tient() { const r = this.C.r; return r.e === 'aide' && ['ecarter', 'tenir', 'compresser'].includes(r.n); }
    fond(x, J) { x.save(); x.translate(this.ox, this.oy); this.champ.dessine(x, J); const ch = this.champ, pl = KZ.Plantes[ch.objetNom]; if (pl && ch.ouvre < 0.25 && !ch.ferme && ch.objets.length && !(this.geste && this.geste.nom === 'extraire')) for (const o of ch.objets) { x.save(); x.translate(o.x, o.y); x.rotate(o.an + 1.57); pl(x); x.restore(); } x.restore(); }
    devant(x, J) { if (this.tient) { const k = Math.min(1, this.C.r.t), h = 470; for (const s of [-1, 1]) S.sprite(x, s < 0 ? 'gantd' : 'gantg', this.ox + s * 330, this.oy - 250 - (1 - k) * 240, h, { rot: 3.14 + s * 0.3, ombre: 10 }); } }
    dessus(x, J) {
      const p = J.portrait; if (this.choix) { const n = this.choix.length, t = p ? 64 : 92, H = t + 20, y0 = (p ? J.h * 0.38 : J.h * 0.4) - (n * H) / 2; this.choix.forEach((z, i) => { const L = z.lesions.map((l) => l[0]), w = (L.length + 1) * (t + 8) + 22, X = J.w / 2 - w / 2, Y = y0 + i * H; D.arrondi(x, X - 8, Y - 7, w + 16, t + 14, 16); x.fillStyle = 'rgba(23,19,26,.82)'; x.fill(); carte(x, z.k, X, Y, t, t, J, { nu: 1 }); fleche(x, [X + t + 5, Y + t / 2], [X + t + 21, Y + t / 2], '#e9a6b6', 7); L.forEach((m, k) => carte(x, m, X + t + 28 + k * (t + 8), Y, t, t, J, { nu: 1 })); }); return; }
      const L = [...(this.c.Z.length > 1 ? [this.z.k] : []), ...(p ? [] : this.z.lesions.map((l) => l[0]))], t = p ? 42 : 58; L.forEach((m, i) => carte(x, m, (p ? 10 : 14) + i * (t + 6), p ? 112 : 112, t, t, J, { nu: 1 }));
    }
    get sousHud() { return 182; }
  }

  /* ---------- 片 ranger ---------- */
  class Ranger extends Phase {
    constructor(C) { super(C); this.photo = KZ.Images.comptoir; this.libre = () => sol(this.C); this.conseil = 'Chaque chose à sa place'; }
    debut() {
      const J = this.J, p = J.portrait, c = this.c, outils = [...new Set(c.ops.flat().map((o) => OUTIL[o]).filter((n) => n && TAILLE[n] > 180 && n !== 'canule'))], L = D.melange([...D.melange(outils).slice(0, 3).map((n) => ({ n, ou: 'cuve', sale: '#a3141f' })), { n: 'compresse2', ou: 'seau', sale: '#c41f2c' }, { n: 'compresse2', ou: 'seau', sale: '#a3141f' }, { n: 'rouleau', ou: 'seau', sale: '#a3141f' }]).concat({ n: 'gantsplies', ou: 'seau', sale: '#c41f2c', gants: 1 });
      L.forEach((q, i) => { q.h = (TAILLE[q.n] || 130) * (p ? 0.72 : 0.84); q.r = D.hasard(-0.4, 0.4); const k = q.gants ? 7 : i; q.x = q.x0 = p ? (k % 4 - 1.5) * 176 : -500 + (k % 4) * 168; q.y = q.y0 = p ? -60 - Math.floor(k / 4) * 230 : -150 + Math.floor(k / 4) * 300; });
      const cuve = p ? { id: 'cuve', x: -190, y: 250, r: 150 } : { id: 'cuve', x: 350, y: -185, r: 165 }, seau = p ? { id: 'seau', x: 190, y: 250, r: 150 } : { id: 'seau', x: 350, y: 195, r: 165 };
      cuve.dessin = (x, l) => { S.sprite(x, 'marmite', l.x, l.y, 290, { ombre: 12 }); S.tampon(x, '熱', l.x + 130, l.y + 110, 56, '#2f6d8f'); if (J.aide) S.texte(x, 'À stériliser', l.x, l.y + 176, 26); }; seau.dessin = (x, l) => { D.ovale(x, l.x + 10, l.y + 14, 150, 150, 'rgba(36,18,28,.35)'); for (const [r, c2] of [[150, E], [142, '#a8763f'], [124, E], [117, '#5b3a22'], [96, '#3c2415']]) D.ovale(x, l.x, l.y, r, r, c2); for (let i = 0; i < 14; i++) { const a = i / 14 * D.TAU; D.trait(x, [[l.x + Math.cos(a) * 124, l.y + Math.sin(a) * 124], [l.x + Math.cos(a) * 143, l.y + Math.sin(a) * 143]], 5, E); } S.tampon(x, '捨', l.x + 130, l.y + 110, 56); if (J.aide) S.texte(x, 'À éliminer', l.x, l.y + 176, 26); };
      const g = new KZ.G.Ranger(this, { x: 750, y: 490, objets: L, lieux: [cuve, seau], demo: 0, juge: (q, l, G) => q.ou !== l.id ? (l.id === 'cuve' ? 'reutilise' : 'jete') : q.gants && G.l.some((v) => !v.f && v !== q) ? 'gantstot' : null }); g.nom = 'jeter'; this.demarre(g, () => { this.C.gants = 'aucun'; this.faits.length = 0; KZ.Phases[4].prototype.laver.call(this, () => { this.J.dire(''); this.C.suite(); }); });
    }
  }
  KZ.Phases = [Observer, Stabiliser, Deplacer, Kaiseki, Preparer, Operer, Ranger];

  const ERREURS = {
    ecoute: ['聴', 'Ce n\'est pas le bruit ou le pouls affiché.'], ondecorps: ['聴', 'Le souffle et le pouls se placent sur les deux écrans.'], pasla: ['処', 'Pas à cet endroit.'], leurre: ['旧', 'Cette marque est sans danger.'], confondu: ['違', 'Autre chose se trouve ici.'], priorite: ['先', 'Mauvais ordre : hémorragie, respiration, fracture, bandage.'], hors: ['道', 'Le brancard a cogné.'], brusquer: ['急', 'Brancard secoué : avance sans à-coup.'], secoue: ['揺', 'Trop de chocs pendant le transport : l\'état s\'aggrave.'], porteseul: ['運', 'Patient soulevé seul, sans renfort : il a été secoué.'],
    sphere: ['球', 'Sphère épuisée : reviens sur les cartes pour la recharger.'], guerie: ['旧', 'Os déjà guéri : ce n\'est pas la blessure.'], rienvu: ['無', 'Aucune lésion à cet endroit.'], salleavant: ['清', 'D\'abord la table propre et les instruments stérilisés.'], mainssales: ['手', 'Mains pas encore lavées.'], sansgants: ['袋', 'Mets d\'abord tes gants.'], operer: ['菌', 'Opérer sans préparation : la plaie s\'infecte.'], tropchaudeau: ['沸', 'Ça déborde : baisse le feu.'], inutile: ['要', 'Inutile pour ce soin : prépare seulement le nécessaire.'], souille: ['汚', 'Instrument souillé : il n\'est pas stérile.'], retour: ['戻', 'Compresse revenue en arrière : elle ramène la saleté.'], presse: ['速', 'Trop vite : des zones sont oubliées.'],
    zoneapres: ['急', 'Une autre blessure menace sa vie plus vite.'], troptot: ['順', 'Pas maintenant : un autre geste passe avant.'], gantsoubli: ['菌', 'Gants souillés gardés : la plaie s\'infecte.'], gantspropres: ['袋', 'Tes gants étaient encore propres.'], renfortvide: ['助', 'Renfort appelé sans urgence : il repart.'], ordre: ['命', 'Mauvais ordre donné au renfort.'], troptard: ['遅', 'Personne n\'a réagi à temps : l\'état s\'aggrave.'], reutilise: ['捨', 'Ça ne se stérilise pas : à éliminer.'], jete: ['熱', 'Un instrument se stérilise, il ne se jette pas.'], gantstot: ['袋', 'Gants retirés trop tôt : il reste des objets souillés.'],
  };
  /* def = { blessures: [toutes celles qui peuvent sortir], tirage: (D, expert) → celles de cette partie, vie, limite, bpm } */
  KZ.situation = (def) => {
    if (!def.tirage) def.tirage = () => def.blessures;
    KZ.exercice({ vie: def.vie || 82, limite: def.limite || 330, drain: 0.24, bpm: def.bpm || 104, etapes: PHASES.map((p) => p[0]), erreurs: Object.assign({}, KZ.ErreursGestes, ERREURS, KZ.codesBlessures(def.blessures)), debut: (J) => new Observer(new Cas(J, def)) });
  };
  addEventListener('keydown', (e) => { const J = KZ.jeu, s = J && J.scene; if (!s || !s.C || J.etat !== 'jeu' || J.gele || J.passage || e.repeat) return; if (e.key === 'r' || e.key === 'R') s.C.appeler(); else if (e.key === 'g' || e.key === 'G') s.C.changer(); else if (+e.key > 0) { const b = s.C.occupe ? s.C.ordres : s.geste ? null : s.bacs; if (b) b.touche(+e.key - 1); } });
})();
