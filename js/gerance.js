/* Gérance : la base ne répond qu'avec un laissez-passer, donné contre le code. Rien de secret n'est écrit ici. */
(function () {
  'use strict';
  const KZ = window.KZ, G = KZ.Gerance, { h, pc, gagnees, nom, N, jour, secondes, jauge, niveau, rang, table, rien, panne } = KZ.P, q = (s) => document.querySelector(s), feuille = q('.feuille'), choix = q('.choix'), onglets = q('.onglets');
  KZ.menu(q('.menu'), 'gerance'); const FICHE = Object.fromEntries(KZ.Catalogue.map((c) => [c.id, c])); let ou = 'joueurs', cherche = '';
  const bouton = (texte, classe, f) => { const b = h('button', 'bouton ' + (classe || ''), texte); b.type = 'button'; b.onclick = f; return b; }, champ = (texte, type) => { const i = h('input'); i.type = type || 'text'; i.autocomplete = 'off'; i.spellcheck = false; return [h('label', '', texte, i), i]; };
  const alerte = () => { const a = h('p', 'alerte'); a.setAttribute('role', 'alert'); a.hidden = true; a.dire = (t) => { a.hidden = !t; a.textContent = t || ''; }; return a; };

  /* les raisons des erreurs sont écrites dans chaque exercice : on les lit là, une seule fois */
  let raisons = null; const RAISON = {}, script = (src) => new Promise((ok, non) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => non(new Error(src)); document.head.append(s); });
  const lireRaisons = () => (raisons = raisons || (async () => { for (const s of ['rendu', 'moteur', 'soin', 'corps', 'schemas', 'gestes', 'blessures', 'situation']) await script('js/' + s + '.js'); KZ.exercice = (d) => { RAISON[document.currentScript.src.match(/([a-z]+)\.js$/)[1]] = d.erreurs || {}; }; await Promise.all(KZ.Catalogue.map((c) => script('exercices/' + c.id + '.js').catch(() => {}))); })().catch(() => { raisons = null; }));
  const raison = (ex, code) => { const r = (RAISON[ex] || {})[code]; return r ? r[1] : code; };

  /* une erreur de laissez-passer ramène à la porte */
  const essai = async (f, sinon) => { try { return await f(); } catch (e) { if (e.code === 'EX002') { document.querySelectorAll('.voile.fixe').forEach((v) => v.remove()); porte('La gérance s\'est refermée. Entre le code de nouveau.'); return; } sinon(panne(e)); } };

  const porte = (message) => {
    choix.hidden = true; const [l, i] = champ('Code de la gérance', 'password'), a = alerte(), b = h('button', 'bouton', 'Ouvrir'), f = h('form', 'panneau porte', h('div', 'tete', h('span', 'tampon', '鍵'), h('div', '', h('h1', '', 'Réservé'), h('p', '', 'La liste des joueurs est protégée.'))), h('div', 'champs seul', l), a, h('div', 'boutons', b)); a.dire(message);
    f.onsubmit = async (e) => { e.preventDefault(); if (!i.value.trim()) return; b.disabled = true; a.dire(''); try { if (await G.ouvrir(i.value.trim())) return entrer(); a.dire('Ce n\'est pas le bon code.'); i.select(); } catch (x) { a.dire(x.code === '54000' ? 'Trop d\'essais. Réessaie dans un quart d\'heure.' : panne(x)); } finally { b.disabled = false; } }; feuille.className = 'feuille nue'; feuille.replaceChildren(f); i.focus({ preventScroll: true });
  };
  const entrer = () => { choix.hidden = false; feuille.className = 'feuille'; montrer(ou); };
  const montrer = (o) => { ou = o; [...onglets.children].forEach((b) => b.setAttribute('aria-selected', b.dataset.o === o)); feuille.replaceChildren(h('div', 'attente', 'Chargement')); ({ joueurs, exercices, code })[o](); };
  onglets.onclick = (e) => { const b = e.target.closest('button'); if (b) montrer(b.dataset.o); }; q('.quitter').onclick = async () => { await G.fermer(); porte(); };

  /* ---------- joueurs ---------- */
  let gens = [];
  const joueurs = () => essai(async () => {
    gens = (await G.liste()) || []; if (ou !== 'joueurs') return; if (!gens.length) return feuille.replaceChildren(rien('Personne n\'est encore inscrit.'));
    const somme = (k) => gens.reduce((t, j) => t + Number(j[k]), 0), essais = somme('essais'), tuile = (v, t) => h('div', '', h('b', '', String(v)), h('span', '', t)), i = h('input', 'cherche'), place = h('div', ''); i.type = 'search'; i.placeholder = 'Chercher un nom'; i.setAttribute('aria-label', 'Chercher un nom'); i.value = cherche;
    const liste = () => { const m = cherche.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim(), l = gens.filter((j) => nom(j).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().includes(m)); place.replaceChildren(l.length ? table([['Nom', 'c-nom', (j) => [h('b', '', nom(j)), gens.some((k) => k.id !== j.id && G.memeNom(j, k)) ? h('em', '', 'même nom') : null, h('small', '', j.reussis + ' exercices sur ' + N + ', vu ' + jour(j.derniere))]], ['Niveau', 'c-niv', (j) => niveau(j.points)], ['Exercices réussis', 'c-fait', (j) => jauge(j.reussis, N, j.reussis + ' sur ' + N)], ['Parties gagnées', 'c-taux', gagnees], ['Rangs S', 'c-s', (j) => String(j.rangs_s)], ['Inscrit', 'c-vu', (j) => jour(j.cree_le)], ['Vu', 'c-vu', (j) => jour(j.derniere)]], l, ouvrir) : rien('Aucun nom ne correspond.')); };
    i.oninput = () => { cherche = i.value; liste(); }; feuille.replaceChildren(h('div', 'tuiles', tuile(gens.length, gens.length > 1 ? 'joueurs' : 'joueur'), tuile(gens.filter((j) => j.derniere && Date.now() - new Date(j.derniere) < 7 * 864e5).length, 'actifs cette semaine'), tuile(essais, 'parties jouées'), tuile(pc(somme('gagnes'), essais) + ' %', 'parties gagnées')), i, place); liste();
  }, (m) => feuille.replaceChildren(rien(m, () => montrer(ou))));

  const ouvrir = (j) => {
    const corps = h('div', ''), a = alerte(), actions = h('div', 'boutons'), titre = h('h1', '', nom(j)), p = h('section', 'panneau large', h('div', 'tete', h('span', 'tampon', '名'), h('div', '', titre, h('p', '', 'Niveau ' + j.niveau + ', inscrit ' + jour(j.cree_le) + ', ' + j.appareils + (j.appareils > 1 ? ' appareils' : ' appareil')))), actions, a, corps); let change = false; const fermer = KZ.fenetre(p, () => { if (change) montrer('joueurs'); });
    const fait = () => { change = true; fermer(); }, agir = (f) => essai(async () => { await f(); fait(); }, a.dire);
    const accueil = () => { a.dire(''); actions.replaceChildren(bouton('Fermer', '', fermer), bouton('Renommer', 'second', renommer), gens.length > 1 ? bouton('Réunir', 'second', reunir) : '', bouton('Effacer les scores', 'second', () => sur('Effacer les ' + j.essais + ' parties de ' + nom(j) + ' ? Le nom reste. C\'est définitif.', 'Effacer', () => G.effacer(j.id))), bouton('Supprimer', 'second', () => sur('Supprimer ' + nom(j) + (j.essais ? ' et ' + (j.essais > 1 ? 'ses ' + j.essais + ' parties' : 'sa partie') : '') + ' ? C\'est définitif.', 'Supprimer', () => G.supprimer(j.id)))); };
    const sur = (texte, mot, f) => { a.dire(texte); actions.replaceChildren(bouton(mot, 'danger', () => agir(f)), bouton('Annuler', 'second', accueil)); };
    const renommer = () => { const [l1, i1] = champ('Prénom'), [l2, i2] = champ('Nom'); i1.maxLength = i2.maxLength = 24; i1.value = j.prenom; i2.value = j.nom; actions.replaceChildren(h('div', 'champs', l1, l2), bouton('Enregistrer', '', () => (G.nomValide(i1.value) && G.nomValide(i2.value) ? agir(() => G.renommer(j.id, i1.value, i2.value)) : a.dire('Le prénom et le nom doivent avoir 2 à 24 lettres.'))), bouton('Annuler', 'second', accueil)); i1.focus(); };
    /* même personne inscrite deux fois (téléphone et ordinateur) : ses parties passent sous un seul nom */
    const reunir = () => { const s = h('select'), autres = gens.filter((k) => k.id !== j.id).sort((x, y) => G.memeNom(y, j) - G.memeNom(x, j) || nom(x).localeCompare(nom(y), 'fr')); for (const k of autres) { const o = h('option', '', nom(k) + ' (niveau ' + k.niveau + ', ' + k.essais + ' parties)'); o.value = k.id; s.append(o); } const l = h('label', '', 'Ajouter à ' + nom(j) + ' les parties de', s); actions.replaceChildren(h('div', 'champs seul', l), bouton('Continuer', '', () => { const k = autres.find((v) => String(v.id) === s.value); sur('Les parties de ' + nom(k) + ' passeront sous le nom de ' + nom(j) + ', et l\'autre inscription disparaîtra. C\'est définitif.', 'Réunir', () => G.reunir(j.id, k.id)); }), bouton('Annuler', 'second', accueil)); };
    /* tentatives cochées : une barre reste en bas de la fiche tant qu'il y en a */
    const cochees = new Set(), barre = h('div', 'barre'), dits = (n) => (n > 1 ? n + ' tentatives' : 'une tentative'), titreNiveau = p.querySelector('.tete p');
    const pointer = (sur2) => { const n = cochees.size; barre.hidden = !n; if (!n) return; barre.replaceChildren(h('span', '', sur2 ? 'Supprimer ' + dits(n) + ' ? C\'est définitif.' : n > 1 ? n + ' cochées' : '1 cochée'), sur2 ? bouton('Oui, supprimer', 'danger', () => essai(async () => { const ids = [...cochees]; barre.querySelectorAll('button').forEach((b) => { b.disabled = true; }); await G.retirer(j.id, ids); change = true; j.essais -= ids.length; cochees.clear(); titreNiveau.textContent = 'Niveau recalculé, inscrit ' + jour(j.cree_le); accueil(); lire(); }, (m) => { a.dire(m); pointer(); })) : bouton('Supprimer', 'danger', () => pointer(true)), bouton('Annuler', 'second', () => { if (sur2) return pointer(); cochees.clear(); corps.querySelectorAll('.c-coche input').forEach((c) => { c.checked = false; }); pointer(); })); };
    const coche = (v) => { const c = h('input'), e = (FICHE[v.exercice] || { nom: v.exercice }).nom; c.type = 'checkbox'; c.checked = cochees.has(v.id); c.setAttribute('aria-label', 'Cocher ' + e + ' du ' + new Date(v.jouee_le).toLocaleString('fr-FR')); c.onchange = () => { c.checked ? cochees.add(v.id) : cochees.delete(v.id); pointer(); }; return h('label', '', c); };
    const lire = () => essai(async () => {
      const [l] = await Promise.all([G.parties(j.id), lireRaisons()]); pointer(); if (!l || !l.length) return corps.replaceChildren(rien('Aucune tentative pour le moment.')); const nb = {}; for (const v of l) for (const c of v.erreurs || []) { const k = v.exercice + ':' + c; nb[k] = (nb[k] || 0) + 1; } const f = Object.entries(nb).sort((x, y) => y[1] - x[1]).slice(0, 5);
      corps.replaceChildren(f.length ? h('div', 'bloc-titre', h('h2', '', 'Ses erreurs les plus fréquentes'), h('ul', 'soucis', f.map(([k, n]) => { const [e, c] = k.split(':'); return h('li', '', h('b', '', String(n)), h('span', '', raison(e, c), h('small', '', (FICHE[e] || { nom: e }).nom))); }))) : '', h('div', 'bloc-titre', h('h2', '', l.length >= 200 ? 'Ses 200 dernières tentatives' : 'Ses tentatives'), h('p', 'doux', 'Coche celles que tu veux supprimer.'), table([['', 'c-coche', coche], ['Exercice', 'c-nom', (v) => [h('b', '', (FICHE[v.exercice] || { nom: v.exercice }).nom), h('small', '', (v.mode === 'expert' ? 'Expert, ' : '') + new Date(v.jouee_le).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))]], ['Rang', 'c-rang', (v) => (v.reussi ? rang(v.rang) : h('span', 'note rate', 'Raté'))], ['Score', 'c-nb', (v) => String(v.score)], ['Temps', 'c-nb', (v) => secondes(v.temps_ms)], ['Erreurs', 'c-err', (v) => (v.erreurs || []).map((c) => h('span', '', raison(v.exercice, c)))]], l)), barre);
    }, (m) => corps.replaceChildren(rien(m, lire)));
    accueil(); corps.replaceChildren(h('div', 'attente', 'Chargement')); lire();
  };

  /* ---------- exercices : là où la section bloque ---------- */
  const exercices = () => essai(async () => {
    const [l] = await Promise.all([G.exercices(), lireRaisons()]); if (ou !== 'exercices') return; const t = (l || []).filter((v) => FICHE[v.exercice]), taux = (v) => (Number(v.essais) ? v.gagnes / v.essais : 2);
    t.sort((x, y) => taux(x) - taux(y) || KZ.Catalogue.indexOf(FICHE[x.exercice]) - KZ.Catalogue.indexOf(FICHE[y.exercice]));
    feuille.replaceChildren(h('p', 'intro', 'Les exercices les plus ratés sont en haut.'), table([['Exercice', 'c-nom', (v) => [h('b', '', FICHE[v.exercice].nom), h('small', '', 'Difficulté ' + FICHE[v.exercice].rang)]], ['Joueurs', 'c-s', (v) => String(v.joueurs)], ['Parties gagnées', 'c-fait garde', (v) => (Number(v.essais) ? jauge(v.gagnes, v.essais, gagnees(v)) : h('span', 'doux', 'pas encore joué'))], ['Erreurs les plus fréquentes', 'c-err', (v) => (v.fautes || []).map((f) => h('span', '', raison(v.exercice, f.code) + ' (' + f.n + ')'))]], t));
  }, (m) => feuille.replaceChildren(rien(m, () => montrer(ou))));

  /* ---------- changer le code ---------- */
  const code = () => {
    const [l1, i1] = champ('Code actuel', 'password'), [l2, i2] = champ('Nouveau code (10 caractères au moins)', 'password'), [l3, i3] = champ('Nouveau code, encore une fois', 'password'), a = alerte(), b = h('button', 'bouton', 'Changer le code'), f = h('form', 'reglage', h('p', '', 'Donne ce code seulement aux personnes de la gérance. Le changer ferme la gérance sur tous les autres appareils.'), h('div', 'champs seul', l1, l2, l3), a, h('div', 'boutons', b));
    f.onsubmit = (e) => { e.preventDefault(); if (i2.value.trim().length < 10) return a.dire('Le nouveau code est trop court.'); if (i2.value !== i3.value) return a.dire('Les deux nouveaux codes sont différents.'); essai(async () => { if (await G.code(i1.value.trim(), i2.value.trim())) { f.reset(); a.dire('Le code est changé.'); } else a.dire('Le code actuel n\'est pas le bon.'); }, a.dire); }; feuille.replaceChildren(f);
  };

  G.ouverte() ? entrer() : porte();
})();
