/* Mise en situation : arme empoisonnée dans la jambe ou le bras, poison dans le corps. */
window.KZ.situation({ blessures: ['kunai', 'senbon', 'poison'], tirage: () => [Math.random() < 0.7 ? 'kunai' : 'senbon', 'poison'], vie: 84, bpm: 110, limite: 460 });
