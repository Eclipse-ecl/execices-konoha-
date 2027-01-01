/* Moteur commun aux missions : boucle, caméra, souris et doigt, constantes du patient, notes, combo, effets. */
(function () {
  'use strict';
  const KZ = window.KZ, D = KZ.D, Son = KZ.Son;
  const ENCRE = '#24121c';

  /* chaque image est rangée dans un fichier .js : une page ouverte en local n'a pas le droit de lire un .jpg vers WebGL */
  KZ.chargerImages = () => Promise.all(Object.keys(KZ.Images || {}).map((k) => new Promise((ok, non) => { const i = new Image(); i.onload = () => { KZ.Images[k] = i; ok(); }; i.onerror = () => non(new Error('image ' + k)); if (KZ.Images[k] instanceof Image) return ok(); i.src = KZ.Images[k]; })));

  class Moteur {
    constructor(el, hud) {
      this.el = el; this.hud = hud; this.fond = el.querySelector('.dessous'); this.toile = el.querySelector('.dessus'); this.x = this.toile.getContext('2d');
      this.rendu = new KZ.Rendu(this.fond); this.t = 0; this.ptr = { x: 0, y: 0, sx: 0, sy: 0, bas: false, doigt: false, vu: false };
      this.parts = []; this.mots = []; this.cercles = []; this.secousse = 0; this.flash = 0; this.lignes = 0; this.rouge = 0; this.noir = 0; this.voile = 1; this.etat = 'attente';
      this.taille(); new ResizeObserver(() => this.taille()).observe(el);
      const ev = (type, f) => this.toile.addEventListener(type, (e) => { this.place(e); f(e); }, { passive: false });
      ev('pointerdown', (e) => { e.preventDefault(); Son.reveiller(); if (this.actif && this.actif !== e.pointerId) return; this.actif = e.pointerId; try { this.toile.setPointerCapture(e.pointerId); } catch (_) { /* pointeur déjà relâché */ } this.ptr.bas = true; this.appel('bas'); });
      ev('pointermove', (e) => { if (this.actif && this.actif !== e.pointerId) return; this.appel('bouge'); });
      const fin = (e) => { if (this.actif && this.actif !== e.pointerId) return; this.actif = null; if (!this.ptr.bas) return; this.ptr.bas = false; this.appel('haut'); };
      ev('pointerup', fin); ev('pointercancel', fin); this.toile.addEventListener('contextmenu', (e) => e.preventDefault());
      document.addEventListener('visibilitychange', () => { if (document.hidden && this.etat === 'jeu') { this.pause = true; Son.ambiance(false); } else { this.pause = false; if (this.etat === 'jeu' && !this.gele) Son.ambiance(true); } });
      let avant = 0; const tour = (m) => { requestAnimationFrame(tour); const dt = Math.min(0.05, (m - avant) / 1000 || 0.016); avant = m; if (this.pause || this.gele || this.couche) return; this.maj(dt); this.dessine(); };
      requestAnimationFrame(tour);
    }
    appel(n) { if (this.etat === 'jeu' && this.scene && !this.passage && this.scene[n]) this.scene[n](this.ptr); }
    taille() {
      const r = this.el.getBoundingClientRect(); this.w = Math.max(1, r.width); this.h = Math.max(1, r.height); this.d = Math.min(2, window.devicePixelRatio || 1);
      this.toile.width = Math.round(this.w * this.d); this.toile.height = Math.round(this.h * this.d);
      const g = Math.min(this.d, 1.5); this.dg = g; this.fond.width = Math.round(this.w * g); this.fond.height = Math.round(this.h * g); this.cadrer();
    }
    /* cadrage : l'image couvre l'écran, la zone utile reste visible ; si le format ne colle pas, la scène pivote d'un quart de tour */
    cadrer() {
      const s = this.scene, W = (s && s.l0) || 1500, H = (s && s.haut0) || 1000, p = this.h > this.w * 1.1, f = (s && ((p && s.focusP) || s.focus)) || { x: W / 2, y: H / 2 }; const r = !!(s && s.tourne && p !== H > W), w = r ? H : W, h = r ? W : H;
      const hud = this.h > 500 ? (p ? 46 : 26) : 18; let k = Math.max(this.w / w, this.h / h);
      /* zone = rectangle utile (monde) : on réduit ou on agrandit pour qu'il tienne, sans jamais montrer de bord vide */
      const bac = (s && s.bac) || 0, tete = (s && s.tete) || 0, outils = (p && s && s.outils ? 86 : 0) + bac, haut = (p ? 80 : hud) + tete, bas = (p ? 60 + ((s && s.socle) || 0) : hud) + outils, vu = this.h - outils, serre = p || bac || tete, sur = s && s.bandeau ? haut : 0; if (serre) k = Math.max(this.w / w, (vu - sur) / h);
      if (s && s.zone) { const zw = r ? s.zone[1] : s.zone[0], zh = r ? s.zone[0] : s.zone[1]; k = Math.max(k, Math.min(this.w / zw, (this.h - (serre ? haut + bas : hud * 2)) / zh)); } let X = r ? H - f.y : f.x, Y = r ? f.x : f.y;
      const mx = this.w / 2 / k, my = this.h / 2 / k; X = D.borne(X, mx, Math.max(mx, w - mx)); Y = serre ? D.borne(Y - (haut - bas) / 2 / k, (this.h / 2 - sur) / k, Math.max(my, h - (vu - this.h / 2) / k)) : D.borne(Y - hud / k, my, Math.max(my, h - my));
      this.vue = { k, r, X, Y, H, W }; this.portrait = p; this.fondVue = null;
      /* scène libre : le décor couvre l'écran, le premier plan est mis à l'échelle à part pour tenir en entier */
      if (s && s.libre) { this.fondVue = this.vue; const c = s.libre(p), bas = (p ? 60 : 26) + bac, haut = (p ? 80 : 26) + tete; k = Math.min(this.w / c[2], (this.h - haut - bas) / c[3]); this.vue = { k, r: false, X: c[0], Y: c[1] + (bas - haut) / 2 / k, H, W }; } if (s && s.sang) s.sang.pente = r ? [1, 0.12] : [0.12, 1];
      /* un doigt sur un petit écran est moins précis qu'une souris : les gestes fins tolèrent plus d'écart */
      this.tol = p ? D.borne(0.78 / this.vue.k, 1, 1.8) : 1;
    }
    /* ligne au-dessus de la consigne : rien d'utile ne doit descendre plus bas */
    get pied() { return this.h - (this.portrait ? 60 : 20); }
    /* dx, dy de la scène : tout le corps se déplace (respiration, spasme) */
    versEcran(x, y) { if (this.scene) { x += this.scene.dx || 0; y += this.scene.dy || 0; } const v = this.vue, a = v.r ? v.H - y : x, b = v.r ? x : y; return [(a - v.X) * v.k + this.w / 2 + this.sx0, (b - v.Y) * v.k + this.h / 2 + this.sy0]; }
    versMonde(sx, sy) { const v = this.vue, a = (sx - this.w / 2) / v.k + v.X, b = (sy - this.h / 2) / v.k + v.Y, p = v.r ? [b, v.H - a] : [a, b]; if (this.scene) { p[0] -= this.scene.dx || 0; p[1] -= this.scene.dy || 0; } return p; }
    place(e) { const r = this.toile.getBoundingClientRect(), p = this.ptr; p.sx = e.clientX - r.left; p.sy = e.clientY - r.top; p.doigt = e.pointerType === 'touch';
      /* geste relatif : le doigt pousse l'outil de loin, sans le cacher ni le faire sauter */
      if (p.doigt && this.scene && this.scene.relatif) { const v = this.rel || (this.rel = { x: this.w / 2, y: this.h / 2 }); if (e.type === 'pointerdown') { v.dx = v.x - p.sx; v.dy = v.y - p.sy; } if (v.dx != null) { const X = D.borne(p.sx + v.dx, 0, this.w), Y = D.borne(p.sy + v.dy, 0, this.h); v.dx = X - p.sx; v.dy = Y - p.sy; p.sx = v.x = X; p.sy = v.y = Y; } } p.vu = true; [p.x, p.y] = this.versMonde(p.sx, p.sy); }
    get sx0() { return this._sx || 0; } get sy0() { return this._sy || 0; }

    /* ---------- partie ---------- */
    demarrer(cfg) {
      Object.assign(this, { vie: cfg.vie, vieMax: 100, limite: cfg.limite, reste: cfg.limite, expert: cfg.expert, notes: [], erreurs: {}, graves: {}, combo: 0, comboMax: 0, duree: 0, bpm: 96, phase: 0, cfg, etat: 'jeu', parts: [], mots: [], cercles: [], noir: 0, rouge: 0, pale: 0, drain: cfg.drain || 0, aide: !cfg.expert, vit: cfg.expert ? 1.3 : 1, bpmVoulu: cfg.bpm || 88, manuel: false });
      this.hud.montrer(true); Son.reveiller(); Son.ambiance(true); this.changer(cfg.debut(this), true);
    }
    changer(sc, direct) {
      const f = () => { this.scene = sc; this.cadrer(); [this.ptr.x, this.ptr.y] = this.versMonde(this.ptr.sx, this.ptr.sy); if (sc.entre) sc.entre(); };
      if (direct) { this.voile = 1; f(); this.passage = { sens: -1 }; } else { this.passage = { sens: 1, f }; }
    }
    /* note immédiate d'un geste */
    note(type, x, y, code, poids) {
      if (this.etat !== 'jeu') return; const [sx, sy] = this.versEcran(x, y);
      this.notes.push({ type, p: poids || 1 });
      if (type === 'rate') {
        this.combo = 0; this.secousse = 1; this.rouge = 0.8; Son.rate(); if (code) this.faute(code); this.eclats(sx, sy, '#ff5a5a', 8);
      } else {
        this.combo++; this.comboMax = Math.max(this.comboMax, this.combo); const p = type === 'parfait';
        p ? Son.parfait(this.combo) : Son.bien(); this.cercles.push({ x: sx, y: sy, t: 0, p }); this.eclats(sx, sy, p ? '#8dffc4' : '#cfe9ff', p ? 14 : 6); if (p && this.combo % 5 === 0) this.lignes = 1;
      }
      this.mots.push({ m: { parfait: 'Parfait', bien: 'Bien', rate: 'Raté' }[type], type, x: D.borne(sx, 80, this.w - 80), y: D.borne(sy - 46, 130, this.h - 60), t: 0 }); if (this.mots.length > 4) this.mots.shift();
      this.hud.combo(this.combo);
    }
    /* une étape est finie : son tampon apparaît */
    battre(force) { this.phase = 0; Son.coeur(force || 0.8, 0.3); this.hud.battement(); }
    etape(i) { Son.tampon(); this.secousse = Math.max(this.secousse, 0.35); this.hud.etape(i); }
    dire(t) { this.hud.dire(this.aide ? t : ''); }
    soigner(n) { this.vie = Math.min(this.vieMax, this.vie + n); }
    /* en mode normal on apprend : les fautes coûtent moins cher et leur raison s'affiche tout de suite */
    blesser(n) { this.vie -= n * (this.aide ? 0.75 : 1); }
    faute(code) { this.erreurs[code] = (this.erreurs[code] || 0) + 1; if (this.aide) this.hud.raison(code); }
    finir(reussi, cause) { if (this.etat !== 'jeu') return; this.etat = 'fin'; Son.ambiance(false); this.hud.montrer(false); if (reussi) Son.succes(); else { Son.plat(); setTimeout(Son.echec, 500); } this.cfg.fin({ reussi, cause }); }

    /* ---------- effets ---------- */
    eclats(sx, sy, c, n) { for (let i = 0; i < n; i++) { const a = D.hasard(0, D.TAU), v = D.hasard(60, 260); this.parts.push({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: D.hasard(2, 5), c, t: 0, d: D.hasard(0.35, 0.7) }); } }
    chakra(sx, sy, r, n) { for (let i = 0; i < n; i++) { const a = D.hasard(0, D.TAU); this.parts.push({ x: sx + Math.cos(a) * r, y: sy + Math.sin(a) * r, vx: -Math.sin(a) * 20, vy: -D.hasard(30, 80), r: D.hasard(1.5, 3.6), c: '#7dffb8', t: 0, d: D.hasard(0.5, 1), doux: 1 }); } }

    maj(dt) {
      this.t += dt; const s = this.scene;
      if (this.passage) { const p = this.passage; this.voile = D.borne(this.voile + p.sens * dt / 0.22, 0, 1); if (p.sens > 0 && this.voile >= 1) { p.f(); this.passage = { sens: -1 }; } else if (p.sens < 0 && this.voile <= 0) this.passage = null; }
      this.secousse = Math.max(0, this.secousse - dt * 2.6); this.rouge = Math.max(0, this.rouge - dt * 2); this.lignes = Math.max(0, this.lignes - dt * 1.6);
      const q = this.secousse * this.secousse * 13; this._sx = q * D.vague(this.t * 47, 1); this._sy = q * D.vague(this.t * 43, 4);
      for (const l of [this.parts, this.mots, this.cercles]) for (let i = l.length - 1; i >= 0; i--) { const p = l[i]; p.t += dt; if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; if (!p.doux) { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; } } if (p.t > (p.d || 0.75)) l.splice(i, 1); }
      if (this.etat === 'jeu') {
        [this.ptr.x, this.ptr.y] = this.versMonde(this.ptr.sx, this.ptr.sy); this.duree += dt; this.reste = Math.max(0, this.reste - dt);
        const danger = 1 - D.borne(this.vie / 70, 0, 1); if (!this.manuel) { this.bpm = D.mix(this.bpm, (this.bpmVoulu || 88) + danger * 62, dt * 0.8); this.phase += dt * this.bpm / 60; } this.pale = D.mix(this.pale, D.borne((55 - this.vie) / 55, 0, 1), dt * 1.5);
        if (this.phase >= 1) { this.phase -= 1; Son.coeur(0.35 + danger * 0.65, danger); this.hud.battement(); if (s && !this.passage && s.battement) s.battement(); }
        Son.tendre(danger); Son.rythme();
        if (!this.passage) { this.vie -= this.drain * this.vit * (this.aide ? 0.8 : 1) * dt; if (s && s.maj) s.maj(dt); }
        if (this.etat === 'jeu' && this.vie <= 0) { this.vie = 0; if (!(this.cfg.arret && this.cfg.arret())) this.finir(false, 'vie'); }
        else if (this.etat === 'jeu' && this.reste <= 0) this.finir(false, 'temps');
        this.hud.maj(this, dt);
      } else if (s && s.repos) s.repos(dt);
    }

    dessine() {
      const s = this.scene, x = this.x; if (!s) return; let v = this.fondVue || this.vue; const g = this.dg;
      if (s.peindre) s.peindre(this.rendu, this);
      else {
        /* pixels écran → monde, rangé par colonnes pour WebGL */
        const k = 1 / (v.k * g), ox = v.X - (this.w / 2 + this.sx0) / v.k, oy = v.Y - (this.h / 2 + this.sy0) / v.k;
        const mx = s.dx || 0, my = s.dy || 0, inv = v.r ? [0, -k, 0, k, 0, 0, oy - mx, v.H - ox - my, 1] : [k, 0, 0, 0, k, 0, ox - mx, oy - my, 1];
        const base = { uInv: inv, uTaille: [v.W, v.H], uCentre: [v.W / 2, v.H / 2], uLampe: [250, -300], uMain: [this.ptr.x, this.ptr.y], uT: this.t % 1000, uSouffle: 0, uPale: this.pale || 0, uCyan: 0, uCyanX: 0.62, uDent: 0, uDentC: [750, 500], uNoir: this.noir, uRouge: this.rouge * 0.5, uH: this.fond.height, uVacille: 0.012 * D.vague(this.t * 3, 2) };
        this.rendu.peindre('peau', { uPhoto: { cle: 'photo', src: s.photo }, uPlaie: { cle: 'plaie', src: s.plaie || KZ.vide }, uSang: { cle: 'sang', src: s.sang ? s.sang.c : KZ.vide, frais: s.sang && s.sang.sale } }, Object.assign(base, s.peau ? s.peau() : null)); if (s.sang) s.sang.sale = false;
      }
      v = this.vue; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.toile.width, this.toile.height); x.save(); x.scale(this.d, this.d);
      if (s.dessine && !s.peindre) { x.save(); x.translate(this.w / 2 + this.sx0, this.h / 2 + this.sy0); x.scale(v.k, v.k); x.translate(-v.X, -v.Y); if (v.r) x.transform(0, 1, -1, 0, v.H, 0); x.translate(s.dx || 0, s.dy || 0); s.dessine(x, this); x.restore(); }
      if (s.ecran) s.ecran(x, this);
      if (s.verre) this.verre(x, s);
      this.effets(x); x.restore();
    }
    /* au doigt, une loupe au-dessus montre ce que le doigt cache */
    verre(x, s) {
      const p = this.ptr, on = this.etat === 'jeu' && p.doigt && p.bas && !this.passage && (s.verre === true || s.verre()); this.ve = D.mix(this.ve || 0, on ? 1 : 0, 0.3); if (this.ve < 0.05) return;
      const R = 58, z = 1.55, d = this.d, g = this.dg, haut = p.sy > 210; if (on) { const c = haut ? [D.borne(p.sx, R + 8, this.w - R - 8), p.sy - 112] : [p.sx > this.w / 2 ? p.sx - 118 : p.sx + 118, Math.max(R + 84, p.sy)]; this.vc = this.vc && this.ve > 0.4 ? [D.mix(this.vc[0], c[0], 0.35), D.mix(this.vc[1], c[1], 0.35)] : c; }
      const [X, Y] = this.vc, q = R * D.doux(this.ve), l = q / z; x.save(); x.beginPath(); x.arc(X, Y, q, 0, D.TAU); x.clip(); x.fillStyle = '#17131a'; x.fill();
      x.drawImage(this.fond, (p.sx - l) * g, (p.sy - l) * g, 2 * l * g, 2 * l * g, X - q, Y - q, 2 * q, 2 * q); x.drawImage(this.toile, (p.sx - l) * d, (p.sy - l) * d, 2 * l * d, 2 * l * d, X - q, Y - q, 2 * q, 2 * q); x.restore();
      x.lineWidth = 7; x.strokeStyle = ENCRE; x.beginPath(); x.arc(X, Y, q, 0, D.TAU); x.stroke(); x.lineWidth = 3.5; x.strokeStyle = '#e9a6b6'; x.stroke();
    }
    effets(x) {
      const W = this.w, H = this.h;
      for (const p of this.parts) { const a = 1 - p.t / p.d; x.globalAlpha = a; D.ovale(x, p.x, p.y, p.r * (p.doux ? 1 : a), p.r * (p.doux ? 1 : a), p.c); } x.globalAlpha = 1;
      for (const c of this.cercles) { const k = D.sortie(c.t / 0.55), a = 1 - c.t / 0.55; if (a <= 0) continue; x.lineWidth = (c.p ? 9 : 5) * a; x.strokeStyle = c.p ? `rgba(141,255,196,${a})` : `rgba(207,233,255,${a})`; x.beginPath(); x.arc(c.x, c.y, 14 + k * (c.p ? 72 : 46), 0, D.TAU); x.stroke(); }
      /* lignes de vitesse, comme une case de manga */
      const L = Math.max(this.lignes, this.rouge * 0.9); if (L > 0.02) { x.fillStyle = this.rouge > this.lignes ? `rgba(60,6,14,${L * 0.75})` : `rgba(255,250,235,${L * 0.75})`; const R = Math.hypot(W, H) / 2, r = D.graine(Math.floor(this.t * 14)); x.beginPath(); for (let i = 0; i < 64; i++) { const a = r() * D.TAU, e = 0.006 + r() * 0.02, q = R * (0.7 + r() * 0.28 + (1 - L) * 0.3); x.moveTo(W / 2 + Math.cos(a) * q, H / 2 + Math.sin(a) * q); x.lineTo(W / 2 + Math.cos(a - e) * R * 1.3, H / 2 + Math.sin(a - e) * R * 1.3); x.lineTo(W / 2 + Math.cos(a + e) * R * 1.3, H / 2 + Math.sin(a + e) * R * 1.3); } x.fill(); }
      /* bord rouge qui bat quand la vie est basse */
      if (this.etat === 'jeu' && this.vie < 35) { const a = (1 - this.vie / 35) * (0.35 + 0.35 * Math.pow(1 - this.phase, 2)); x.fillStyle = D.degR(x, W / 2, H / 2, Math.min(W, H) * 0.42, Math.hypot(W, H) * 0.56, 'rgba(150,10,24,0)', `rgba(150,10,24,${a})`); x.fillRect(0, 0, W, H); }
      x.textAlign = 'center'; x.lineJoin = 'round';
      for (const m of this.mots) { const k = D.rebond(m.t / 0.2), a = 1 - D.doux((m.t - 0.45) / 0.3); x.save(); x.globalAlpha = a; x.translate(m.x, m.y - m.t * 26); x.rotate(-0.07); x.scale(k, k); x.font = `${this.portrait ? 32 : 42}px "Kaushan Script", cursive`; x.lineWidth = 9; x.strokeStyle = ENCRE; x.strokeText(m.m, 0, 0); x.fillStyle = { parfait: '#8dffc4', bien: '#f7f2ea', rate: '#ff6b6b' }[m.type]; x.fillText(m.m, 0, 0); x.restore(); }
      if (this.voile > 0) { x.fillStyle = `rgba(15,12,17,${this.voile})`; x.fillRect(0, 0, W, H); }
    }
  }
  KZ.Moteur = Moteur; KZ.ENCRE = ENCRE;
  KZ.vide = document.createElement('canvas'); KZ.vide.width = KZ.vide.height = 4; { const v = KZ.vide.getContext('2d'); v.fillRect(0, 0, 4, 4); }
})();
