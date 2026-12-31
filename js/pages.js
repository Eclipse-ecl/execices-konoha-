/* Outils communs aux pages classement et gérance. Les noms viennent des joueurs : toujours du texte, jamais du HTML. */
(function () {
  'use strict';
  const KZ = window.KZ, $ = KZ.$, im = document.querySelector('.decor img'); if (im) im.src = KZ.Images.salle.src || KZ.Images.salle;
  const h = (balise, classe, ...dedans) => { const e = document.createElement(balise); if (classe) e.className = classe; for (const d of dedans.flat()) if (d != null) e.append(d); return e; };
  const pc = (a, b) => (b ? Math.round(a / b * 100) : 0), nom = (j) => j.prenom + ' ' + j.nom, N = KZ.Catalogue.length;
  const jour = (d) => { if (!d) return 'jamais'; const j = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return j <= 0 ? 'aujourd\'hui' : j === 1 ? 'hier' : j < 30 ? 'il y a ' + j + ' jours' : new Date(d).toLocaleDateString('fr-FR'); };
  const secondes = (ms) => (ms == null ? '' : ms >= 60000 ? Math.floor(ms / 60000) + ' min ' + String(Math.round(ms % 60000 / 1000)).padStart(2, '0') : Math.round(ms / 1000) + ' s');
  const jauge = (v, max, texte) => { const b = h('div', 'mesure', h('span', '', texte)), i = h('i'); i.style.width = Math.max(0, Math.min(100, v / max * 100)) + '%'; b.append(h('div', 'piste', i)); return b; };
  const niveau = (pts) => { const n = KZ.Scores.niveau(pts), e = jauge(n.dans, n.pas, n.max ? 'au maximum' : n.dans + ' sur ' + n.pas + ' points'); e.classList.add('niveau'); e.prepend(h('b', '', String(n.n))); return e; };
  const rang = (r) => (r ? h('span', 'note ' + r, r) : h('span', 'note vide', '·')), place = (p) => (p <= 3 ? h('span', 'tampon place', '一二三'[p - 1]) : h('span', 'place', String(p)));
  /* colonnes : [titre, classe, (ligne) => contenu] ; une ligne s'ouvre d'un clic ou avec Entrée */
  const table = (cols, lignes, ouvrir, classeLigne) => {
    const t = h('table', ''), tr = h('tr'); for (const c of cols) { const th = h('th', c[1], c[0]); th.scope = 'col'; tr.append(th); } t.append(h('thead', '', tr)); const b = h('tbody');
    for (const l of lignes) { const r = h('tr', classeLigne ? classeLigne(l) : ''); for (const c of cols) r.append(h('td', c[1], c[2](l))); if (ouvrir) { r.tabIndex = 0; r.setAttribute('role', 'button'); r.onclick = () => ouvrir(l); r.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(l); } }; } b.append(r); }
    t.append(b); return t;
  };
  const rien = (texte, refaire) => { const p = h('div', 'rien', h('p', '', texte)); if (refaire) { const b = h('button', 'bouton', 'Réessayer'); b.type = 'button'; b.onclick = refaire; p.append(b); } return p; };
  const panne = (e) => (e && e.reseau ? 'Pas de connexion avec la base des scores.' : (e && e.message) || 'La base n\'a pas répondu.');
  /* les 24 exercices d'un joueur, service par service */
  const carnet = (fiche) => { const par = {}; for (const f of fiche) par[f.exercice] = f; return h('div', 'carnet', KZ.Groupes.map((g) => h('section', '', h('h2', '', g.nom), KZ.Catalogue.filter((c) => c.groupe === g.id).map((c) => { const f = par[c.id]; return h('div', 'ligne' + (f ? '' : ' vierge'), h('span', 'titre', c.nom, h('small', '', f ? f.gagnes + ' réussis sur ' + f.essais : 'pas encore essayé')), rang(f && f.normal != null ? KZ.Scores.rang(f.normal) : null), rang(f && f.expert != null ? KZ.Scores.rang(f.expert) : null)); })))); };
  const gagnees = (v) => (Number(v.essais) ? pc(v.gagnes, v.essais) + ' % (' + v.gagnes + ' sur ' + v.essais + ')' : 'aucune partie');
  KZ.P = { h, $, pc, gagnees, nom, N, jour, secondes, jauge, niveau, rang, place, table, rien, panne, carnet };
})();
