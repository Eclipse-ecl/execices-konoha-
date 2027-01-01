/* Joueurs, scores, records et réglages : le seul fichier qui parle à Supabase.
   Base à installer une fois : supabase/01-scores.sql dans Supabase > SQL Editor.
   Tout est aussi gardé dans le navigateur : sans réseau le jeu marche pareil, et les parties
   partent en ligne à la prochaine visite.
   La clé « publishable » est faite pour être publique. Ne jamais mettre ici une clé
   « secret » ou « service_role », ni le code de la gérance. Pour couper Supabase : laisser URL_PROJET vide. */
(function () {
  'use strict';
  const URL_PROJET = 'https://lesjwinyokwlzbjxrcbu.supabase.co';
  const CLE_PUBLIQUE = 'sb_publishable_YVOznBF-zB3f3bDoxZ8QXw_607euSok';

  const KZ = (window.KZ = window.KZ || {});
  const actif = !!(URL_PROJET && CLE_PUBLIQUE);
  const JOUEURS = 'konoha-exercices-joueurs', DONNEES = 'konoha-exercices-v1', ANCIENNE = 'konoha-exercices-cle';
  const lireLocal = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const ecrireLocal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée : gardé le temps de la page */ } };
  const uuid = () => { const o = crypto.getRandomValues(new Uint8Array(16)); o[6] = (o[6] & 15) | 64; o[8] = (o[8] & 63) | 128; return [...o].map((v) => v.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5'); };

  /* ---------- Supabase, sans bibliothèque ---------- */
  const appel = async (nom, corps) => {
    if (!actif) throw Object.assign(new Error('Supabase coupé'), { reseau: true });
    const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); let r;
    try { r = await fetch(URL_PROJET + '/rest/v1/rpc/' + nom, { method: 'POST', keepalive: true, signal: c.signal, headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) }); } catch (e) { throw Object.assign(new Error('Pas de réseau'), { reseau: true }); } finally { clearTimeout(t); }
    const b = await r.text(); let j = null; try { j = b ? JSON.parse(b) : null; } catch (e) { /* page d'erreur */ }
    if (!r.ok) { const code = (j && j.code) || ''; throw Object.assign(new Error((j && j.message) || 'Erreur ' + r.status), { code, reseau: !code || /^(PGRST|08|53|57)/.test(code) }); } return j;
  };

  /* ---------- les joueurs de ce navigateur : { actif, liste: [{ cle, prenom, nom, inscrit }] } ----------
     la clé, tirée au hasard, désigne l'appareil ; le prénom et le nom désignent la personne */
  let J = lireLocal(JOUEURS); if (!J || !Array.isArray(J.liste)) J = { actif: null, liste: [] };
  const moi = () => J.liste.find((j) => j.cle === J.actif) || null, garderJ = () => ecrireLocal(JOUEURS, J);
  const NOM = /^\p{L}[\p{L}' -]{1,23}$/u, propre = (t) => String(t || '').replace(/[\u2019\u02bc`]/g, "'").replace(/\s+/g, ' ').trim(), plat = (t) => propre(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

  /* ---------- parties et records du joueur ---------- */
  let memoire = null, pour = null;
  const vide = () => ({ parties: [], records: {}, attente: [] });
  const lire = () => {
    const m = moi(), c = m ? m.cle : ''; if (memoire && pour === c) return memoire; const d = lireLocal(c ? DONNEES + ':' + c.slice(0, 8) : DONNEES);
    memoire = d && Array.isArray(d.parties) ? Object.assign(vide(), d) : vide(); pour = c; return memoire;
  };
  const ecrire = () => ecrireLocal(pour ? DONNEES + ':' + pour.slice(0, 8) : DONNEES, memoire);
  const cle = (mission, mode) => mission + ':' + mode;
  const mieux = (a, b) => !b || a.score > b.score || (a.score === b.score && a.temps_ms < b.temps_ms);

  /* mêmes seuils et mêmes niveaux que dans supabase/01-scores.sql */
  const SEUILS = [[920, 'S'], [800, 'A'], [650, 'B'], [480, 'C'], [0, 'D']], PAS = 12, MAX = 30;
  const rang = (score) => SEUILS.find((s) => score >= s[0])[1], points = (r) => 'DCBAS'.indexOf(r) + 1;

  /* un nom déjà connu de la base rejoint la fiche de cette personne : ses résultats suivent d'un appareil à l'autre */
  const inscrireEnLigne = async (m) => { try { await appel('exo_inscrire', { p_cle: m.cle, p_prenom: m.prenom, p_nom: m.nom }); } catch (e) { if (e.code !== 'EX003') throw e; } m.inscrit = true; garderJ(); };
  /* envoie ce qui attend, dans l'ordre ; une partie refusée par la base est oubliée, une panne la garde pour plus tard */
  let envoi = null;
  const envoyer = () => {
    if (!actif || !moi()) return Promise.resolve(); if (envoi) return envoi;
    envoi = (async () => {
      const m = moi(), d = lire(); if (!m.inscrit) await inscrireEnLigne(m);
      while (d.attente.length && moi() === m) {
        const p = d.attente[0];
        try { await appel('exo_enregistrer', { p_cle: m.cle, p_jeton: p.jeton, p_exercice: p.mission, p_mode: p.mode, p_reussi: p.reussi, p_score: p.score, p_temps_ms: Math.min(p.temps_ms, 1800000), p_combo_max: Math.min(p.combo_max || 0, 999), p_erreurs: (p.erreurs || []).slice(0, 12) }); } catch (e) {
          if (e.code === 'EX001') { m.inscrit = false; m.retire = true; garderJ(); memoire = vide(); ecrire(); throw e; } if (e.reseau) throw e;
        }
        d.attente.shift(); if (memoire === d) ecrire();
      }
    })().finally(() => { envoi = null; });
    return envoi;
  };
  /* records en ligne et records du navigateur : on garde le meilleur. Jamais plus d'une seconde d'attente. */
  let synchro = null;
  const synchroniser = () => {
    const m = moi(); if (!actif || !m) return Promise.resolve();
    synchro = synchro || (async () => {
      await envoyer(); const n0 = lire().parties.length, l = (await appel('exo_mes_records', { p_cle: m.cle })) || [], d = lire(); if (moi() !== m) return; const enLigne = {};
      for (const r of l) enLigne[cle(r.exercice, r.mode)] = Object.assign({ mission: r.exercice, reussi: true }, r);
      /* records faits avant l'inscription : ils partent aussi, les normaux d'abord */
      if (d.reprise) { for (const k of Object.keys(d.records).sort((a, b) => /expert$/.test(a) - /expert$/.test(b))) if (mieux(d.records[k], enLigne[k]) && !d.attente.some((a) => cle(a.mission, a.mode) === k && a.score >= d.records[k].score)) d.attente.push(Object.assign({}, d.records[k], { jeton: uuid() })); delete d.reprise; }
      /* la base fait foi (la gérance peut effacer) ; on y ajoute seulement ce qui n'est pas encore parti */
      if (lire().parties.length === n0) { d.records = enLigne; for (const a of d.attente) { const k = cle(a.mission, a.mode); if (a.reussi && mieux(a, d.records[k])) d.records[k] = a; } } ecrire(); await envoyer();
    })().catch(() => { synchro = null; });
    return Promise.race([synchro, new Promise((ok) => setTimeout(ok, 1000))]);
  };
  const changerDe = (c) => { J.actif = c; garderJ(); memoire = null; synchro = null; };

  KZ.Scores = {
    rang, points,
    niveau(pts) { const n = Math.min(MAX, 1 + Math.floor(pts / PAS)); return { n, max: n >= MAX, dans: n >= MAX ? PAS : pts % PAS, pas: PAS }; },
    pointsDe: (records) => Object.values(records).reduce((a, r) => a + points(r.rang), 0),

    /* ---------- joueur ---------- */
    joueur() { const m = moi(); return m && !m.retire ? { prenom: m.prenom, nom: m.nom } : null; },
    joueurs: () => J.liste.filter((j) => !j.retire).map((j) => ({ prenom: j.prenom, nom: j.nom, actif: j.cle === J.actif })),
    /* renvoie null si tout va bien, sinon la phrase à afficher */
    async inscrire(prenom, nom, corriger) {
      const p = propre(prenom), n = propre(nom); if (!NOM.test(p)) return 'Le prénom doit avoir 2 à 24 lettres.'; if (!NOM.test(n)) return 'Le nom doit avoir 2 à 24 lettres.';
      const connu = J.liste.find((j) => plat(j.prenom) === plat(p) && plat(j.nom) === plat(n)); let m = moi();
      if (corriger && m) {
        /* déjà connu de la base : c'est elle qui accepte ou refuse le nouveau nom */
        if (actif && m.inscrit) try { await appel('exo_inscrire', { p_cle: m.cle, p_prenom: p, p_nom: n }); } catch (e) { return e.reseau ? 'Pas de connexion. Réessaie dans un moment.' : e.message; }
        Object.assign(m, { prenom: p, nom: n, retire: false }); garderJ(); synchro = null;
      }
      else if (connu) { connu.retire = false; m = connu; changerDe(connu.cle); }
      else {
        /* le premier inscrit reprend la clé et les parties déjà faites sur ce navigateur */
        const premier = !J.liste.length, a = premier ? lireLocal(DONNEES) : null; let c = null; if (premier) try { c = localStorage.getItem(ANCIENNE); } catch (e) { /* pas de stockage */ }
        m = { cle: /^[0-9a-f-]{36}$/.test(c || '') ? c : uuid(), prenom: p, nom: n, inscrit: false }; J.liste.push(m); changerDe(m.cle);
        if (a && Array.isArray(a.parties)) { memoire = Object.assign(vide(), a, { reprise: true }); pour = m.cle; ecrire(); }
        try { localStorage.removeItem(ANCIENNE); localStorage.removeItem(DONNEES); } catch (e) { /* rien à ranger */ }
      }
      synchroniser(); return null;
    },

    /* ---------- parties ---------- */
    /* partie = { mission, mode, reussi, score, temps_ms, combo_max, erreurs:[codes] } → { rang, record, nouveau } */
    async enregistrer(partie) {
      const d = lire(), k = cle(partie.mission, partie.mode), r = partie.reussi ? rang(partie.score) : null, p = Object.assign({}, partie, { rang: r, jeton: uuid(), jouee_le: new Date().toISOString() });
      d.parties.push(p); if (d.parties.length > 300) d.parties.splice(0, d.parties.length - 300);
      const nouveau = p.reussi && mieux(p, d.records[k]); if (nouveau) d.records[k] = p; if (actif && moi()) { d.attente.push(p); if (d.attente.length > 500) d.attente.shift(); } ecrire(); envoyer().catch(() => {});
      return { rang: r, record: d.records[k] || null, nouveau };
    },
    async record(mission, mode) { await synchroniser(); return lire().records[cle(mission, mode)] || null; },
    /* se termine quand la base a vraiment répondu : un nouvel appareil reçoit alors les résultats des autres */
    async aJour() { await synchroniser(); await synchro; },
    async records() { await synchroniser(); return Object.assign({}, lire().records); },
    async expertDebloque(mission) { await synchroniser(); const r = lire().records[cle(mission, 'normal')]; return !!r && (r.rang === 'A' || r.rang === 'S'); },

    /* ---------- classement : visible par tout le monde ---------- */
    async classement() { await envoyer().catch(() => {}); return appel('exo_classement_general', { p_cle: moi() ? moi().cle : null }); },
    classementExercice: (id, mode) => appel('exo_classement', { p_exercice: id, p_mode: mode, p_cle: moi() ? moi().cle : null }),
    fiche: (id) => appel('exo_fiche', { p_id: id }),
  };

  /* ---------- gérance : rien n'est lisible sans le code, vérifié par la base ---------- */
  const PASSE = 'konoha-exercices-gerance'; let passe = null; try { passe = sessionStorage.getItem(PASSE); } catch (e) { /* redemandé à chaque page */ }
  const garderP = (v) => { passe = v; try { v ? sessionStorage.setItem(PASSE, v) : sessionStorage.removeItem(PASSE); } catch (e) { /* gardé le temps de la page */ } };
  const g = (nom, corps) => appel('exo_gerance_' + nom, Object.assign({ p_passe: passe }, corps)).catch((e) => { if (e.code === 'EX002') garderP(null); throw e; });
  KZ.Gerance = {
    ouverte: () => !!passe,
    async ouvrir(code) { const p = await appel('exo_gerance_ouvrir', { p_code: code }); if (p) garderP(p); return !!p; },
    async fermer() { const p = passe; garderP(null); if (p) await appel('exo_gerance_fermer', { p_passe: p }).catch(() => {}); },
    liste: () => g('liste'), parties: (id) => g('parties', { p_id: id }), exercices: () => g('exercices'),
    renommer: (id, prenom, nom) => g('renommer', { p_id: id, p_prenom: prenom, p_nom: nom }), reunir: (garde, retire) => g('reunir', { p_garde: garde, p_retire: retire }),
    retirer: (id, parties) => g('retirer', { p_id: id, p_parties: parties }), effacer: (id) => g('effacer', { p_id: id }), supprimer: (id) => g('supprimer', { p_id: id }),
    async code(ancien, nouveau) { const p = await g('code', { p_ancien: ancien, p_nouveau: nouveau }); if (p) garderP(p); return !!p; },
    memeNom: (a, b) => plat(a.prenom + ' ' + a.nom) === plat(b.prenom + ' ' + b.nom), nomValide: (t) => NOM.test(propre(t)),
  };

  /* réglages d'affichage : propres à l'appareil, restent toujours en local */
  const REG = 'konoha-exercices-reglages', reg = Object.assign({ theme: 'sombre', son: true }, lireLocal(REG));
  KZ.Reglages = { lire: (k) => reg[k], ecrire: (k, v) => { reg[k] = v; ecrireLocal(REG, reg); } };
})();
