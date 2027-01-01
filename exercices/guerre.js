/* Mise en situation : blessures tirées au hasard, deux en normal, trois en expert. */
(function () {
  const T = { torse: ['lame', 'ventre', 'poison', 'katon', 'raiton', 'eclatstorse'], bras: ['artere', 'senbon', 'brulbras', 'eclatsbras'], jambe: ['tibia', 'kunai', 'infection', 'eclatsjambe'] };
  window.KZ.situation({ blessures: Object.values(T).flat(), tirage: (D, expert) => D.melange(Object.keys(T)).slice(0, expert ? 3 : 2).map((z) => D.choix(T[z])), vie: 88, bpm: 112, limite: 540 });
})();
