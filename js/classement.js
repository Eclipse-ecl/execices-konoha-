/* Classement : tout le monde peut le lire. */
(function () {
  'use strict';
  const KZ = window.KZ, { h, pc, gagnees, nom, N, jour, secondes, jauge, niveau, rang, place, table, rien, panne, carnet } = KZ.P, q = (s) => document.querySelector(s), feuille = q('.feuille'), quoi = q('#quoi'), bascule = q('.bascule');
  KZ.menu(q('.menu'), 'classement'); let mode = 'normal', tour = 0;
  for (const g of KZ.Groupes) { const o = h('optgroup'); o.label = g.nom; for (const c of KZ.Catalogue.filter((v) => v.groupe === g.id)) { const p = h('option', '', c.nom); p.value = c.id; o.append(p); } quoi.append(o); }
  const qui = (l, sous) => [h('b', '', nom(l)), l.moi ? h('em', '', 'toi') : null, sous ? h('small', '', sous) : null];

  const ouvrir = async (l) => {
    const corps = h('div', 'attente', 'Chargement'), fermer = h('button', 'bouton second', 'Fermer'), t = h('div', 'tete', h('span', 'tampon', '名'), h('div', '', h('h1', '', nom(l)), h('p', '', l.place != null ? (l.place === 1 ? '1er' : l.place + 'e') + ' du classement' : ''))); fermer.type = 'button';
    const p = h('section', 'panneau large', t, corps, h('div', 'boutons', fermer)); fermer.onclick = KZ.fenetre(p);
    try { const f = await KZ.Scores.fiche(l.id); corps.className = ''; corps.replaceChildren(h('div', 'cols', h('span', '', 'Exercice'), h('span', '', 'Normal'), h('span', '', 'Expert')), carnet(f || [])); } catch (e) { corps.replaceChildren(rien(panne(e))); }
  };

  const charger = async () => {
    const n = ++tour, id = quoi.value; bascule.hidden = !id; feuille.replaceChildren(h('div', 'attente', 'Chargement'));
    try {
      const l = (await (id ? KZ.Scores.classementExercice(id, mode) : KZ.Scores.classement())) || []; if (n !== tour) return;
      if (!l.length) return feuille.replaceChildren(rien(id ? 'Personne n\'a encore réussi cet exercice' + (mode === 'expert' ? ' en expert.' : '.') : 'Personne n\'est encore inscrit. Le premier nom entré apparaîtra ici.'));
      const moi = (v) => (v.moi ? 'moi' : '');
      feuille.replaceChildren(id
        ? table([['Place', 'c-place', (v) => place(v.place)], ['Nom', 'c-nom', (v) => qui(v)], ['Rang', 'c-rang', (v) => rang(v.rang)], ['Score', 'c-nb', (v) => String(v.score)], ['Temps', 'c-nb', (v) => secondes(v.temps_ms)]], l, ouvrir, moi)
        : table([['Place', 'c-place', (v) => place(v.place)], ['Nom', 'c-nom', (v) => qui(v, v.reussis + ' exercices sur ' + N + (v.essais ? ', ' + pc(v.gagnes, v.essais) + ' % de réussite' : ''))], ['Niveau', 'c-niv', (v) => niveau(v.points)], ['Exercices réussis', 'c-fait', (v) => jauge(v.reussis, N, v.reussis + ' sur ' + N)], ['Parties gagnées', 'c-taux', gagnees], ['Rangs S', 'c-s', (v) => String(v.rangs_s)], ['Vu', 'c-vu', (v) => jour(v.derniere)]], l, ouvrir, moi));
      const m = feuille.querySelector('.moi'); if (m && l.length > 10) m.scrollIntoView({ block: 'center' });
    } catch (e) { if (n === tour) feuille.replaceChildren(rien(panne(e), charger)); }
  };
  quoi.onchange = charger; bascule.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; [...bascule.children].forEach((c) => c.setAttribute('aria-pressed', c === b)); charger(); };
  if (!KZ.entree(charger)) charger();
})();
