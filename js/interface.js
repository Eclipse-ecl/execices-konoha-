/* Menu, constantes du patient, panneau de départ et écran de fin. Charge l'exercice demandé : exercice.html?e=suture */
(function () {
  'use strict';
  const KZ = window.KZ, D = KZ.D, Son = KZ.Son, R = KZ.Reglages;
  const $ = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  const I = {
    maison: '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7M6 9.5V20h12V9.5"/></svg>', son: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>', muet: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM17 9.5l5 5M22 9.5l-5 5"/></svg>',
    lune: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.500 10.500z"/></svg>', soleil: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
    refaire: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 3-6.200M4 4v4.500h4.500"/></svg>', suite: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', aide: '<svg viewBox="0 0 24 24"><path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .500-1.500 1.200-1.500 2.300M12 18.500v.100"/></svg>', podium: '<svg viewBox="0 0 24 24"><path d="M9 20V6h6v14M3 20v-8h6M15 20v-6h6v6M2 20h20"/></svg>', gerance: '<svg viewBox="0 0 24 24"><path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/></svg>', gens: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>', fermer: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    cadenas: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  };
  const theme = () => { document.documentElement.dataset.theme = R.lire('theme'); };
  KZ.menu = (el, ici, aide) => {
    theme(); el.innerHTML = '';
    const a = $(`<a class="logo" href="index.html" aria-label="Accueil">医</a>`), l = [['index', I.maison, 'Tous les exercices'], ['classement', I.podium, 'Classement'], ['gerance', I.gerance, 'Gérance']].map((v) => $(`<a class="v-${v[0]}" href="${v[0]}.html" aria-label="${v[2]}" title="${v[2]}"${v[0] === ici ? ' aria-current="page"' : ''}>${v[1]}</a>`)), h = aide ? $(`<button class="aide" type="button" aria-label="Explications" title="Explications">${I.aide}</button>`) : '', s = $('<button type="button" aria-label="Son"></button>'), t = $('<button type="button" aria-label="Thème clair ou sombre"></button>');
    const maj = () => { s.innerHTML = R.lire('son') ? I.son : I.muet; t.innerHTML = R.lire('theme') === 'clair' ? I.lune : I.soleil; }; maj();
    s.onclick = () => { Son.couper(R.lire('son')); Son.reveiller(); maj(); }; t.onclick = () => { R.ecrire('theme', R.lire('theme') === 'clair' ? 'sombre' : 'clair'); theme(); maj(); };
    if (h) h.onclick = aide; el.append(a, ...l, $('<span class="pousse"></span>'), h, t, s);
  };

  /* fenêtre par-dessus la page : Échap ou un clic à côté la ferme, sauf si elle est obligatoire */
  KZ.fenetre = (el, apres, obligatoire) => {
    const v = $('<div class="voile fixe" role="dialog" aria-modal="true"></div>'), avant = document.activeElement; let ouverte = true; v.append(el); document.body.append(v); const page = document.querySelector('.page'); if (obligatoire && page) page.inert = true;
    const fermer = () => { if (!ouverte) return; ouverte = false; v.remove(); if (obligatoire && page) page.inert = false; document.removeEventListener('keydown', touche); if (avant && avant.focus) avant.focus({ preventScroll: true }); if (apres) apres(); }, touche = (ev) => { if (!obligatoire && ev.key === 'Escape' && document.body.lastElementChild === v) fermer(); };
    v.onpointerdown = (ev) => { if (!obligatoire && ev.target === v) fermer(); }; document.addEventListener('keydown', touche); const b = v.querySelector('input, .bouton'); if (b) b.focus({ preventScroll: true }); return fermer;
  };

  /* explications d'un exercice : les gestes dans l'ordre, ce qu'il faut reconnaître, ce qui fait échouer */
  const fr = (h) => h.replace(/ ([:!?;])/g, '\u00a0$1');
  KZ.explique = (id) => { const x = KZ.Explications[id]; return $(fr(`<div class="explique"><ol>${x.faire.map((t) => `<li>${t}</li>`).join('')}</ol>${x.memo.length ? `<div class="memo">${x.memo.map((m) => `<div><b>${m[0]}</b><span>${m[1]}</span></div>`).join('')}</div>` : ''}<p class="gare"><b>気</b><span>${x.gare}</span></p></div>`)); };

  /* qui joue : le prénom et le nom sont demandés une fois, à l'ouverture du site, puis gardés par le navigateur */
  KZ.identite = ({ corriger, fini, annuler }) => {
    const j = corriger ? KZ.Scores.joueur() : null, autres = corriger ? [] : KZ.Scores.joueurs(), p = $(`<form class="panneau identite" novalidate><div class="tete"><span class="tampon">名</span><div><h1>${corriger ? 'Corriger mon nom' : 'Qui es-tu ?'}</h1><p>Le prénom et le nom de ton personnage.</p></div></div>
      ${autres.length ? '<div class="connus"></div>' : ''}<div class="champs"><label>Prénom<input name="prenom" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" required></label><label>Nom<input name="nom" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" required></label></div>
      <p class="note">${corriger ? '' : 'Entre le même nom sur tous tes appareils : tes résultats te suivent. '}Tout le monde le voit dans le classement.</p><p class="alerte" role="alert" hidden></p><div class="boutons"><button class="bouton" type="submit">${corriger ? 'Enregistrer' : 'Entrer'}</button>${annuler ? '<button class="bouton second non" type="button">Annuler</button>' : ''}</div></form>`);
    if (j) { p.prenom.value = j.prenom; p.nom.value = j.nom; } const faire = async (a, b) => { const e = await KZ.Scores.inscrire(a, b, corriger), z = p.querySelector('.alerte'); z.hidden = !e; z.textContent = e || ''; if (!e) fini(); };
    for (const a of autres) { const b = $('<button type="button"></button>'); b.textContent = a.prenom + ' ' + a.nom; b.onclick = () => faire(a.prenom, a.nom); p.querySelector('.connus').append(b); }
    p.onsubmit = (ev) => { ev.preventDefault(); faire(p.prenom.value, p.nom.value); }; if (annuler) p.querySelector('.non').onclick = annuler; return p;
  };
  KZ.entree = (apres) => { if (KZ.Scores.joueur()) return false; const f = KZ.fenetre(KZ.identite({ fini: () => { f(); apres(); } }), null, true); return true; };
  theme();

  /* petit dessin animé du geste à faire : il montre comment bouger, jamais la bonne réponse */
  const GESTE = {
    maintenir: '<circle class="g-onde" cx="40" cy="30" r="12"/><g class="g-appui"><path d="M36 58V31a4 4 0 0 1 8 0v13l11 3a6 6 0 0 1 4 7l-2 12H40L29 53a4 4 0 0 1 6-4z"/></g>',
    taper: '<circle class="g-onde vite" cx="40" cy="30" r="12"/><g class="g-tape"><path d="M36 58V31a4 4 0 0 1 8 0v13l11 3a6 6 0 0 1 4 7l-2 12H40L29 53a4 4 0 0 1 6-4z"/></g>',
    glisser: '<path class="g-piste" d="M14 24h52"/><g class="g-glisse"><path d="M36 54V27a4 4 0 0 1 8 0v13l11 3a6 6 0 0 1 4 7l-2 12H40L29 49a4 4 0 0 1 6-4z"/></g>',
    tracer: '<path class="g-piste" d="M12 30q14-18 28-4t28-6"/><g class="g-trace"><path d="M36 54V27a4 4 0 0 1 8 0v13l11 3a6 6 0 0 1 4 7l-2 12H40L29 49a4 4 0 0 1 6-4z"/></g>',
    tourner: '<circle class="g-piste" cx="40" cy="34" r="20"/><g class="g-tourne"><path d="M36 38V11a4 4 0 0 1 8 0v13l11 3a6 6 0 0 1 4 7l-2 12H40L29 33a4 4 0 0 1 6-4z"/></g>',
  };
  const geste = (g) => `<svg class="geste" viewBox="0 0 80 80" aria-hidden="true">${GESTE[g] || ''}</svg>`;

  if (!document.querySelector('.scene')) { KZ.I = I; KZ.$ = $; return; }

  /* ---------- page d'exercice ---------- */
  const id = new URLSearchParams(location.search).get('e'), rang = KZ.Catalogue.findIndex((f) => f.id === id), fiche = KZ.Catalogue[rang];
  if (!fiche) { location.replace('index.html'); return; }
  document.title = fiche.nom + ' · Exercices médicaux de Konoha'; KZ.menu(document.querySelector('.menu'), '', () => aider()); document.querySelector('.menu').classList.add('en-soin');
  const scene = document.querySelector('.scene');
  const hudEl = $(`<div class="hud" hidden><div class="bloc vital"><div class="ligne"><svg class="coeur" viewBox="0 0 24 24"><path d="M12 21C5 15 2 11.500 2 7.800A5 5 0 0 1 12 6a5 5 0 0 1 10 1.800C22 11.500 19 15 12 21z"/></svg><canvas width="440" height="68"></canvas><span class="bpm">88</span></div><div class="jauge"><i class="trace"></i><i class="vie"></i></div></div><div class="droite"><div class="bloc temps">0</div><div class="gestes"></div></div></div>`);
  const comboEl = $('<div class="combo" aria-live="off"></div>'), direEl = $('<div class="dire" aria-live="polite"></div>'); scene.append(hudEl, comboEl, direEl);
  const q = (s) => hudEl.querySelector(s), ecg = q('canvas'), ex = ecg.getContext('2d'), coeur = q('.coeur'); let ecgX = 0, ecgY = 34, battu = 9, consigne = '', mal = 0, finCombo = 0; const dire = () => { if (consigne) direEl.textContent = consigne; direEl.classList.remove('mal'); direEl.classList.toggle('on', !!consigne); };
  const hud = {
    montrer(v) { document.querySelector('.page').classList.toggle('enjeu', v); clearTimeout(mal); mal = 0; if (!v) consigne = ''; direEl.classList.remove('mal'); hudEl.hidden = !v; scene.classList.toggle('libre', !v); if (!v) { comboEl.classList.remove('on'); direEl.classList.remove('on'); } else { ex.clearRect(0, 0, 440, 68); ecgX = 0; q('.gestes').innerHTML = ((KZ.exo && KZ.exo.etapes) || []).map((k) => `<span>${k}</span>`).join(''); } },
    combo(n) { clearTimeout(finCombo); comboEl.textContent = n + ' de suite'; comboEl.classList.toggle('on', n >= 3); if (n >= 3) finCombo = setTimeout(() => comboEl.classList.remove('on'), 1500); },
    battement() { battu = 0; coeur.animate([{ transform: 'scale(1.32)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); },
    etape(i) { const e = q('.gestes').children[i]; if (e) { e.classList.remove('ici'); e.classList.add('fait'); } },
    ici(i) { [...q('.gestes').children].forEach((e, j) => e.classList.toggle('ici', j === i)); },
    dire(t) { consigne = t || ''; if (!mal) dire(); },
    raison(c) { const e = KZ.exo && KZ.exo.erreurs && KZ.exo.erreurs[c]; if (!e) return; clearTimeout(mal); direEl.innerHTML = fr(`<b>${e[0]}</b><span>${e[1]}</span>`); direEl.classList.add('mal', 'on'); mal = setTimeout(() => { mal = 0; dire(); }, 3200); },
    maj(j, dt) {
      const v = D.borne(j.vie / 100, 0, 1), c = v > 0.55 ? '#5fbf86' : v > 0.28 ? '#e8b25a' : '#ff6464'; hudEl.style.setProperty('--c', c);
      q('.vie').style.transform = q('.trace').style.transform = `scaleX(${v})`; q('.bpm').textContent = Math.round(j.bpm);
      const s = Math.ceil(j.reste), t = q('.temps'); t.textContent = s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s; t.classList.toggle('presse', s <= 10);
      battu += dt; const pas = dt * 130, b = battu, y = 34 + (b < 0.05 ? 4 : b < 0.09 ? -26 : b < 0.13 ? 18 : b < 0.17 ? -3 : b > 0.27 && b < 0.4 ? -7 * Math.sin((b - 0.27) / 0.13 * 3.14) : 0);
      ex.globalCompositeOperation = 'destination-out'; ex.fillRect(ecgX, 0, 34, 68); ex.globalCompositeOperation = 'source-over'; ex.strokeStyle = c; ex.lineWidth = 3.5; ex.lineCap = 'round'; ex.beginPath(); ex.moveTo(ecgX, ecgY); ecgX += pas; ex.lineTo(ecgX, y); ex.stroke(); ecgY = y; if (ecgX > 440) { ecgX = 0; ex.clearRect(0, 0, 30, 68); }
    },
  };

  let jeu, def;
  KZ.exercice = (d) => { def = KZ.exo = d; };
  const script = (src) => new Promise((ok, non) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => non(new Error(src)); document.head.append(s); });
  const panneau = (el) => { scene.querySelectorAll('.voile').forEach((v) => v.remove()); if (el) { const v = $('<div class="voile"></div>'); v.append(el); scene.append(v); const b = v.querySelector('.bouton'); if (b) b.focus({ preventScroll: true }); } };
  const branche = () => { const im = KZ.Images.branche; if (!im) return ''; const c = document.createElement('canvas'); c.className = 'branche'; c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c; };

  const duree = (s) => s < 120 ? s + ' s' : Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + String(s % 60).padStart(2, '0') : '');
  const temps = (expert) => Math.round((def.limite || 60) * (expert ? 0.8 : 1.2));
  /* le bouton « ? » arrête le temps ; il n'existe pas en mode expert */
  const aider = () => {
    if (!jeu || jeu.gele || !def || (jeu.etat === 'jeu' && jeu.expert)) return; const enJeu = jeu.etat === 'jeu'; jeu.gele = true; if (enJeu) Son.ambiance(false);
    const p = $(`<section class="panneau guide"><div class="tete"><span class="tampon">${fiche.k}</span><div><h1>${fiche.nom}</h1><p>${fiche.but}</p></div></div><div class="boutons"><button class="bouton" type="button">${enJeu ? 'Reprendre' : 'Fermer'}</button></div></section>`); p.querySelector('.tete').after(KZ.explique(id));
    if (enJeu) { const n = $('<nav class="menu reglages" aria-label="Réglages"></nav>'); KZ.menu(n, ''); p.querySelector('.boutons').append(n); }
    const f = KZ.fenetre(p, () => { jeu.gele = false; if (enJeu) Son.ambiance(true); }); p.querySelector('.bouton').onclick = f;
  };
  const partie = (expert) => {
    if (!KZ.Scores.joueur()) return depart(); document.querySelector('.menu').classList.toggle('expert', expert); panneau(); const mode = expert ? 'expert' : 'normal';
    jeu.demarrer({ vie: def.vie || 85, limite: temps(expert), drain: def.drain == null ? 0.7 : def.drain, bpm: def.bpm, expert, debut: def.debut, arret: def.arret, fin: (f) => setTimeout(() => fin(f, mode), f.reussi ? 900 : 1300) });
  };

  const depart = async () => {
    if (!KZ.Scores.joueur()) { const f = KZ.identite({ fini: depart }); panneau(f); f.prenom.focus({ preventScroll: true }); return; }
    const p = $(`<section class="panneau guide"><div class="tete"><span class="tampon">${fiche.k}</span><div><h1>${fiche.nom}</h1><p>${fiche.but}</p></div></div><div class="apercu">${geste(fiche.geste)}<div class="fiche"><span>Difficulté <b>${fiche.rang}</b></span><span>Temps <b>${duree(temps(false))}</b></span><span class="rec">Record <b>aucun</b></span></div></div><div class="boutons"><button class="bouton" type="button">Commencer</button><button class="bouton second ex" type="button" disabled>${I.cadenas}Expert (rang A)</button></div></section>`);
    p.querySelector('.apercu').after(KZ.explique(id)); p.prepend(branche()); panneau(p); const r = await KZ.Scores.record(id, 'normal'), x = await KZ.Scores.expertDebloque(id); if (r) p.querySelector('.rec b').textContent = r.rang + ' · ' + r.score;
    const e = p.querySelector('.ex'); if (x) { e.disabled = false; e.textContent = 'Mode expert'; e.onclick = () => partie(true); } p.querySelector('.bouton').onclick = () => partie(false);
  };

  const fin = async (f, mode) => {
    document.querySelector('.menu').classList.remove('expert');
    const n = jeu.notes, tot = n.reduce((a, b) => a + b.p, 0) || 1, pr = n.reduce((a, b) => a + b.p * (b.type === 'parfait' ? 1 : b.type === 'bien' ? 0.62 : 0), 0) / tot;
    const score = f.reussi ? Math.round(1000 * D.borne(0.58 * pr + 0.12 * D.borne(jeu.reste / jeu.limite * 2.2, 0, 1) + 0.2 * D.borne(jeu.vie / 80, 0, 1) + 0.1 * D.borne(jeu.comboMax / Math.max(6, n.length * 0.6), 0, 1), 0, 1)) : 0;
    const err = Object.entries(jeu.erreurs).sort((a, b) => (jeu.graves[b[0]] || 0) - (jeu.graves[a[0]] || 0) || b[1] - a[1]), res = await KZ.Scores.enregistrer({ mission: id, mode, reussi: f.reussi, score, temps_ms: Math.round(jeu.duree * 1000), combo_max: jeu.comboMax, erreurs: err.slice(0, 12).map((x) => x[0]) });
    const E = def.erreurs || {}, cause = { vie: ['命', 'La vie du patient est tombée à zéro.'], temps: ['刻', 'Le temps est écoulé.'] }[f.cause] || (E[f.cause] || null), li = [];
    if (!f.reussi && cause) li.push(`<li><b>${cause[0]}</b><span><strong>${cause[1]}</strong></span></li>`);
    for (const [c, nb] of err.slice(0, /cas|multi/.test(fiche.groupe) ? 5 : 3)) if (E[c]) li.push(`<li><b>${E[c][0]}</b><span>${E[c][1]}${nb > 1 ? ` <em>${nb} fois</em>` : ''}</span></li>`);
    if (f.reussi && !err.length) li.push('<li class="bon"><b>完</b><span>Aucune erreur.</span></li>');
    const s = Math.round(jeu.duree), suiv = KZ.Catalogue[(rang + 1) % KZ.Catalogue.length], xp = await KZ.Scores.expertDebloque(id), pc = Math.round(pr * 100);
    const p = $(`<section class="panneau fin ${f.reussi ? '' : 'perdu'}"><div class="tete"><span class="tampon rang">${f.reussi ? res.rang : '失'}</span><div><h1>${f.reussi ? (res.nouveau ? 'Nouveau record' : 'Soin réussi') : 'Soin manqué'}</h1><p>${fiche.nom}${mode === 'expert' ? ', expert' : ''}</p></div></div>
      <div class="chiffres"><div><b>${score}</b><span>points</span></div><div><b>${duree(s)}</b><span>temps</span></div><div><b>${pc} %</b><span>précision</span></div><div><b>${res.record ? res.record.score : 'aucun'}</b><span>record</span></div></div>
      ${li.length ? `<ul class="fautes">${li.join('')}</ul>` : ''}<div class="regle">${fiche.regle.map((r) => `<div><b>${r[0]}</b>${r[1]}</div>`).join('')}</div>
      <div class="boutons"><button class="bouton" type="button">${I.refaire}Recommencer</button>${xp && f.reussi && mode === 'normal' ? '<button class="bouton second xp" type="button">Mode expert</button>' : ''}<a class="bouton second" href="exercice.html?e=${suiv.id}">${I.suite}${suiv.nom}</a></div></section>`);
    p.prepend(branche()); panneau(p); p.querySelector('.bouton').onclick = () => partie(mode === 'expert'); const b = p.querySelector('.xp'); if (b) b.onclick = () => partie(true); if (f.reussi) setTimeout(Son.tampon, 300);
  };

  (async () => {
    try {
      const im = fiche.images.concat('branche'); await Promise.all(im.map((n) => script('images/' + n + '.js'))); if (fiche.groupe === 'cas' || fiche.groupe === 'multi') { scene.classList.add('cas'); for (const s of ['schemas', 'gestes', 'blessures', 'situation']) await script('js/' + s + '.js'); } await script('exercices/' + id + '.js'); await KZ.chargerImages();
      jeu = KZ.jeu = new KZ.Moteur(scene, hud); jeu.aide = true; jeu.vit = 1; jeu.scene = def.debut(jeu); jeu.voile = 0; jeu.cadrer();
      /* téléphone tenu à l'horizontale : pas assez de place pour soigner, le temps s'arrête */
      const mq = matchMedia('(orientation: landscape) and (max-height: 480px) and (min-width: 560px) and (pointer: coarse)'), tour = $('<div class="tourne" role="status"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="8" width="24" height="48" rx="5"/><path d="M29 50h6"/></svg><p>Tourne ton téléphone à la verticale</p></div>'); scene.append(tour); const voir = () => { jeu.couche = mq.matches; tour.classList.toggle('on', mq.matches); if (jeu.etat === 'jeu' && !jeu.gele) Son.ambiance(!mq.matches); }; mq.addEventListener('change', voir); voir(); await depart();
    } catch (e) { console.error(e); panneau($('<section class="panneau"><h1>L\'exercice ne s\'ouvre pas</h1><p>Recharge la page. Si ça continue, ouvre le site avec Chrome, Edge ou Firefox à jour.</p><div class="boutons"><a class="bouton" href="index.html">Tous les exercices</a></div></section>')); }
  })();
})();
