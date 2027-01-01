/* Mise en situation : parchemin explosif : des éclats dans deux zones du corps. */
window.KZ.situation({ blessures: ['eclatstorse', 'eclatsbras', 'eclatsjambe'], tirage: (D) => D.melange(['eclatstorse', 'eclatsbras', 'eclatsjambe']).slice(0, 2), vie: 84, bpm: 112, limite: 480 });
