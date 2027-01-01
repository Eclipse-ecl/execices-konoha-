/* Accueil : tableau des missions. Les fiches viennent de js/catalogue.js, les rangs de js/scores.js. */
(function () {
  'use strict';
  const KZ = window.KZ, $ = KZ.$, D = KZ.D, R = KZ.Reglages, q = (s) => document.querySelector(s);
  KZ.menu(q('.menu'), 'index');
  const mur = q('.mur'), img = q('.fond img'), planche = q('.planche'), plaques = q('.plaques'); img.src = KZ.Images.tableau.src || KZ.Images.tableau;

  /* l'intérieur du tableau, dans le dessin (1600 × 900) ; on l'étire pour qu'il épouse la zone des fiches */
  const IN = [400, 200, 1200, 628];
  const cadrer = () => {
    const W = mur.clientWidth, H = mur.clientHeight, tel = innerWidth <= 760, bas = H <= 640;
    if (tel) { const k = Math.max(W / 560, H / 380); img.style.transform = `translate(${W / 2 - 800 * k}px, ${H / 2 - 414 * k}px) scale(${k})`; mur.style.setProperty('--lx', '50%'); mur.style.setProperty('--ly', '-6%'); return; }
    const hx = bas ? 74 : 96, sy = (H - hx - (bas ? 92 : 124)) / 494, T = [Math.max(96, W * 0.085), hx + 66 * sy, 0, 428 * sy]; T[2] = W - T[0] * 2; const sx = T[2] / (IN[2] - IN[0]);
    img.style.transform = `translate(${T[0] - IN[0] * sx}px, ${T[1] - IN[1] * sy}px) scale(${sx}, ${sy})`; ['--px', '--py', '--pw', '--ph'].forEach((n, i) => mur.style.setProperty(n, T[i] + 'px')); mur.style.setProperty('--lx', T[0] + (225 - IN[0]) * sx + 'px'); mur.style.setProperty('--ly', T[1] + (330 - IN[1]) * sy + 'px');
  };
  addEventListener('resize', cadrer); cadrer();

  let rec = {}, actif = R.lire('groupe'); if (!KZ.Groupes.some((g) => g.id === actif)) actif = KZ.Groupes[0].id;
  const liste = (g) => KZ.Catalogue.filter((f) => f.groupe === g), fait = (f) => rec[f.id + ':normal'] || rec[f.id + ':expert'];
  const montrer = (g) => {
    actif = g; R.ecrire('groupe', g); [...plaques.children].forEach((b) => { const on = b.dataset.g === g; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); const G = KZ.Groupes.find((v) => v.id === g); planche.innerHTML = `<h2>${G.nom}</h2>`; planche.classList.toggle('dense', liste(g).length > 6);
    liste(g).forEach((f, i) => { const n = rec[f.id + ':normal'], x = rec[f.id + ':expert'], a = $(`<a class="mission" href="exercice.html?e=${f.id}" style="--i:${i};--r:${[-1.4, 1, -0.6, 1.3, -1, 0.7][i % 6]}deg"><span class="vue"><img src="images/fiches/${f.id}.webp" alt="" width="480" height="320"></span><span class="bas"><b>${f.nom}</b><small>Difficulté <em class="${f.rang}">${f.rang}</em>${x ? ' · Expert ' + x.rang : n ? ' · ' + n.score + ' pts' : ''}</small></span>${n ? `<span class="sceau" aria-label="Ton rang : ${n.rang}">${n.rang}</span>` : ''}</a>`); planche.append(a); });
  };
  const compter = () => {
    const n = KZ.Catalogue.filter(fait).length, t = KZ.Catalogue.length; q('.compte b').textContent = n; q('.compte span').textContent = t; q('.avance .jauge i').style.transform = `scaleX(${n / t})`;
    const j = KZ.Scores.joueur(), c = q('.joueur'); c.querySelector('b').textContent = j ? j.prenom + ' ' + j.nom : 'Entre ton nom'; c.querySelector('small').textContent = j ? 'Niveau ' + KZ.Scores.niveau(KZ.Scores.pointsDe(rec)).n : 'pour commencer';
    [...plaques.children].forEach((b) => { const l = liste(b.dataset.g); b.querySelector('span span').textContent = l.filter(fait).length + ' sur ' + l.length; });
  };
  for (const g of KZ.Groupes) { const b = $(`<button class="plaque" type="button" role="tab" data-g="${g.id}" aria-label="${g.nom}"><i aria-hidden="true">${g.k}</i><span><b>${g.nom}</b><span></span></span></button>`); b.onclick = () => montrer(g.id); plaques.append(b); }
  plaques.onkeydown = (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; const i = KZ.Groupes.findIndex((g) => g.id === actif), n = (i + s + KZ.Groupes.length) % KZ.Groupes.length; montrer(KZ.Groupes[n].id); plaques.children[n].focus(); };
  q('.hasard').onclick = (e) => { e.preventDefault(); const a = KZ.Catalogue.filter((f) => !fait(f)), f = D.choix(a.length ? a : KZ.Catalogue); location.href = 'exercice.html?e=' + f.id; };
  const charger = async () => {
    try { rec = (await KZ.Scores.records()) || {}; } catch (e) { /* hors ligne */ } compter(); montrer(actif);
    /* la base a parfois plus d'une seconde de retard, surtout sur un nouvel appareil : on complète quand elle répond */
    await KZ.Scores.aJour(); const r = await KZ.Scores.records(); if (JSON.stringify(r) !== JSON.stringify(rec)) { rec = r; compter(); montrer(actif); }
  };
  compter(); charger(); KZ.entree(charger);
  /* le joueur : entrer son nom, le corriger, ou laisser la place à quelqu'un d'autre */
  const demander = (corriger) => { const f = KZ.fenetre(KZ.identite({ corriger, fini: () => { f(); charger(); }, annuler: () => f() })); };
  q('.joueur').onclick = () => {
    const j = KZ.Scores.joueur(); if (!j) return demander(false); const p = $('<section class="panneau"><div class="tete"><span class="tampon">名</span><div><h1></h1><p>Tes parties sont enregistrées à ce nom.</p></div></div><div class="boutons"><button class="bouton autre" type="button">Changer de joueur</button><button class="bouton second nom" type="button">Corriger mon nom</button><button class="bouton second non" type="button">Fermer</button></div></section>');
    p.querySelector('h1').textContent = j.prenom + ' ' + j.nom; const f = KZ.fenetre(p); p.querySelector('.non').onclick = f; p.querySelector('.autre').onclick = () => { f(); demander(false); }; p.querySelector('.nom').onclick = () => { f(); demander(true); };
  };

  /* pétales qui tombent devant le mur */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const c = q('.petales'), x = c.getContext('2d'); let W, H, k; const taille = () => { k = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * k; c.height = H * k; }; taille(); addEventListener('resize', taille);
    const P = Array.from({ length: 13 }, () => ({ x: Math.random(), y: Math.random(), v: D.hasard(0.028, 0.06), a: Math.random() * 6, s: D.hasard(6, 11), w: Math.random() * 6 })); let av = performance.now();
    const pas = (t) => { const dt = Math.min(0.05, (t - av) / 1000); av = t; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); for (const p of P) { p.y += p.v * dt; p.x += (0.012 + Math.sin(t / 1400 + p.w) * 0.014) * dt * 2; p.a += dt * 1.1; if (p.y > 1.04) { p.y = -0.04; p.x = Math.random(); } if (p.x > 1.04) p.x = -0.04; x.save(); x.translate(p.x * W, p.y * H); x.rotate(p.a); x.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(t / 700 + p.w))); x.beginPath(); x.moveTo(-p.s, 0); x.quadraticCurveTo(-p.s * 0.2, -p.s * 0.9, p.s, -p.s * 0.25); x.lineTo(p.s * 0.7, 0); x.lineTo(p.s, p.s * 0.25); x.quadraticCurveTo(-p.s * 0.2, p.s * 0.9, -p.s, 0); x.fillStyle = '#f3b3c2'; x.fill(); x.lineWidth = 1.2; x.strokeStyle = 'rgba(80,24,44,.75)'; x.stroke(); x.restore(); } requestAnimationFrame(pas); }; requestAnimationFrame(pas);
  }
})();
