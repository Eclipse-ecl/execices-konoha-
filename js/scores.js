/* Scores, records et réglages : le seul fichier qui parle à Supabase.
   Avant la première utilisation : lancer supabase/01-scores.sql dans Supabase > SQL Editor.
   Chaque partie est aussi gardée dans le navigateur : sans réseau, ou tant que le SQL
   n'est pas installé, le jeu marche pareil.
   La clé « publishable » est faite pour être publique. Ne jamais mettre ici une clé
   « secret » ou « service_role ». Pour couper Supabase : laisser URL_PROJET vide. */
(function () {
  'use strict';
  const URL_PROJET = 'https://lesjwinyokwlzbjxrcbu.supabase.co';
  const CLE_PUBLIQUE = 'sb_publishable_YVOznBF-zB3f3bDoxZ8QXw_607euSok';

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

  /* ---------- Supabase, sans bibliothèque ---------- */
  const actif = !!(URL_PROJET && CLE_PUBLIQUE), SECRET = 'konoha-exercices-cle';
  /* clé secrète tirée au hasard, propre à ce navigateur : elle remplace un compte et un mot de passe */
  let cleNav = null; try { cleNav = localStorage.getItem(SECRET); } catch (e) { /* pas de stockage */ }
  const maCle = () => {
    if (cleNav) return cleNav; const o = crypto.getRandomValues(new Uint8Array(16)); o[6] = (o[6] & 15) | 64; o[8] = (o[8] & 63) | 128;
    cleNav = [...o].map((v) => v.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5'); try { localStorage.setItem(SECRET, cleNav); } catch (e) { /* gardée le temps de la page */ } return cleNav;
  };
  const fonction = async (nom, corps) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
    try { const r = await fetch(URL_PROJET + '/rest/v1/rpc/' + nom, { method: 'POST', keepalive: true, signal: c.signal, headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) }); if (!r.ok) throw new Error('Supabase ' + r.status); const b = await r.text(); return b ? JSON.parse(b) : null; } finally { clearTimeout(t); }
  };
  const mieux = (a, b) => !b || a.score > b.score || (a.score === b.score && a.temps_ms < b.temps_ms);
  /* les records en ligne complètent ceux du navigateur ; on n'attend jamais plus d'une seconde */
  let synchro = null; const synchroniser = () => {
    if (!actif || !cleNav) return Promise.resolve();
    synchro = synchro || fonction('exo_mes_records', { p_cle: cleNav }).then((l) => { const d = lire(); for (const r of l || []) { const k = cle(r.exercice, r.mode), p = Object.assign({ mission: r.exercice, reussi: true }, r); if (mieux(p, d.records[k])) d.records[k] = p; } ecrire(); }).catch(() => {});
    return Promise.race([synchro, new Promise((ok) => setTimeout(ok, 1000))]);
  };

  KZ.Scores = {
    rang: (score) => SEUILS.find((s) => score >= s[0])[1],

    /* partie = { mission, mode, reussi, score, temps_ms, combo_max, erreurs:[codes] } → { rang, record, nouveau } */
    async enregistrer(partie) {
      const d = lire(), k = cle(partie.mission, partie.mode), rang = partie.reussi ? this.rang(partie.score) : null, p = Object.assign({}, partie, { rang, jouee_le: new Date().toISOString() });
      d.parties.push(p); if (d.parties.length > 300) d.parties.splice(0, d.parties.length - 300);
      const nouveau = p.reussi && mieux(p, d.records[k]); if (nouveau) d.records[k] = p; ecrire();
      if (actif) fonction('exo_enregistrer', { p_cle: maCle(), p_exercice: p.mission, p_mode: p.mode, p_reussi: p.reussi, p_score: p.score, p_temps_ms: Math.min(p.temps_ms, 1800000), p_combo_max: Math.min(p.combo_max || 0, 999), p_erreurs: p.erreurs || [] }).catch(() => {});
      return { rang, record: d.records[k] || null, nouveau };
    },
    async record(mission, mode) { await synchroniser(); return lire().records[cle(mission, mode)] || null; },
    async records() { await synchroniser(); return Object.assign({}, lire().records); },
    async expertDebloque(mission) { await synchroniser(); const r = lire().records[cle(mission, 'normal')]; return !!r && (r.rang === 'A' || r.rang === 'S'); },
  };

  /* réglages d'affichage : propres à l'appareil, restent toujours en local */
  const REG = 'konoha-exercices-reglages';
  let reg = { theme: 'sombre', son: true };
  try { reg = Object.assign(reg, JSON.parse(localStorage.getItem(REG)) || {}); } catch (e) { /* valeurs par défaut */ }
  KZ.Reglages = { lire: (k) => reg[k], ecrire: (k, v) => { reg[k] = v; try { localStorage.setItem(REG, JSON.stringify(reg)); } catch (e) { /* tant pis */ } } };
})();
