/* Scores, records et réglages.
   C'est le SEUL fichier à remplacer pour passer à Supabase : garder les mêmes fonctions.
   Toutes renvoient des promesses, comme le fera Supabase. */
(function () {
  'use strict';
  const KZ = (window.KZ = window.KZ || {});
  const CLE = 'konoha-exercices-v1';
  let memoire = null; /* secours si le navigateur refuse le stockage (navigation privée) */

  const lire = () => {
    if (memoire) return memoire;
    try { const d = JSON.parse(localStorage.getItem(CLE)); if (d && Array.isArray(d.parties)) return (memoire = d); } catch (e) { /* stockage illisible : on repart de zéro */ }
    return (memoire = { parties: [], records: {} });
  };
  const ecrire = () => { try { localStorage.setItem(CLE, JSON.stringify(memoire)); } catch (e) { /* on garde la partie en mémoire */ } };
  const cle = (mission, mode) => mission + ':' + mode;

  /* mêmes seuils que dans supabase/01-scores.sql */
  const SEUILS = [[920, 'S'], [800, 'A'], [650, 'B'], [480, 'C'], [0, 'D']];

  KZ.Scores = {
    rang: (score) => SEUILS.find((s) => score >= s[0])[1],

    /* partie = { mission, mode, reussi, score, temps_ms, combo_max, erreurs:[codes] } → { rang, record, nouveau } */
    async enregistrer(partie) {
      const d = lire(), k = cle(partie.mission, partie.mode), rang = partie.reussi ? this.rang(partie.score) : null;
      const p = Object.assign({}, partie, { rang, jouee_le: new Date().toISOString() });
      d.parties.push(p); if (d.parties.length > 300) d.parties.splice(0, d.parties.length - 300);
      const avant = d.records[k] || null;
      const mieux = p.reussi && (!avant || p.score > avant.score || (p.score === avant.score && p.temps_ms < avant.temps_ms));
      if (mieux) d.records[k] = p;
      ecrire(); return { rang, record: d.records[k] || null, nouveau: mieux };
    },
    async record(mission, mode) { return lire().records[cle(mission, mode)] || null; },
    async records() { return Object.assign({}, lire().records); },
    async expertDebloque(mission) { const r = lire().records[cle(mission, 'normal')]; return !!r && (r.rang === 'A' || r.rang === 'S'); },
  };

  /* réglages d'affichage : propres à l'appareil, restent toujours en local */
  const REG = 'konoha-exercices-reglages';
  let reg = { theme: 'sombre', son: true };
  try { reg = Object.assign(reg, JSON.parse(localStorage.getItem(REG)) || {}); } catch (e) { /* valeurs par défaut */ }
  KZ.Reglages = { lire: (k) => reg[k], ecrire: (k, v) => { reg[k] = v; try { localStorage.setItem(REG, JSON.stringify(reg)); } catch (e) { /* tant pis */ } } };
})();
