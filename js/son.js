/* Sons entièrement fabriqués en JavaScript : coeur, instruments, tissus, os, koto et taiko. */
(function () {
  'use strict';
  const KZ = (window.KZ = window.KZ || {});
  let c = null, sortie, sec, salle, bruit, musique, actif = KZ.Reglages ? KZ.Reglages.lire('son') : true;
  const S = (KZ.Son = {});

  const init = () => {
    if (c) return true;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    c = new A();
    sortie = c.createGain(); sortie.gain.value = actif ? 0.85 : 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; sortie.connect(comp); comp.connect(c.destination);
    sec = c.createGain(); sec.connect(sortie);
    /* écho d'une salle carrelée */
    salle = c.createConvolver(); const n = c.sampleRate * 1.6, b = c.createBuffer(2, n, c.sampleRate);
    for (let v = 0; v < 2; v++) { const d = b.getChannelData(v); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.4); }
    salle.buffer = b; const g = c.createGain(); g.gain.value = 0.32; salle.connect(g); g.connect(sortie);
    musique = c.createGain(); musique.gain.value = 0.5; musique.connect(sec); musique.connect(salle);
    bruit = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  };
  S.reveiller = () => { if (init() && c.state !== 'running') c.resume().catch(() => {}); };
  S.actif = () => actif;
  S.couper = (v) => { actif = !v; if (KZ.Reglages) KZ.Reglages.ecrire('son', actif); if (c) sortie.gain.setTargetAtTime(actif ? 0.85 : 0, c.currentTime, 0.04); };

  const pret = () => c && c.state === 'running' && actif;
  const env = (t, a, v, d, but) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(sec); if (but) g.connect(salle); return g; };
  const osc = (f0, f1, t, dur, type, v, a, echo) => { const o = c.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); o.connect(env(t, a || 0.004, v, dur, echo)); o.start(t); o.stop(t + dur + 0.1); };
  const souffle = (t, dur, type, f0, f1, q, v, a, echo) => { const s = c.createBufferSource(); s.buffer = bruit; s.loop = true; const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); s.connect(f); f.connect(env(t, a || 0.005, v, dur, echo)); s.start(t, Math.random()); s.stop(t + dur + 0.15); };
  /* corde pincée (Karplus-Strong) : le koto */
  const cordes = new Map();
  const corde = (f, t, v, but) => {
    let b = cordes.get(f);
    if (!b) { const sr = c.sampleRate, n = Math.floor(sr * 1.7), N = Math.round(sr / f); b = c.createBuffer(1, n, sr); const d = b.getChannelData(0), r = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) { p = p * 0.45 + (Math.random() * 2 - 1) * 0.55; r[i] = p; } for (let i = 0; i < n; i++) { const j = i % N, k = (j + 1) % N; d[i] = r[j] * Math.min(1, (n - i) / 4000); r[j] = (r[j] + r[k]) * 0.4985; } cordes.set(f, b); }
    const s = c.createBufferSource(); s.buffer = b; const g = c.createGain(); g.gain.value = v; s.connect(g); g.connect(but || musique); s.start(t);
  };
  const GAMME = [146.83, 155.56, 196, 220, 233.08, 293.66, 311.13, 392, 440, 466.16, 587.33, 622.25, 783.99, 880];
  const taiko = (t, v) => { osc(118, 46, t, 0.42, 'sine', v, 0.002, 1); souffle(t, 0.07, 'lowpass', 900, 200, 0.7, v * 0.5); };

  const faire = (fn) => (...a) => { if (pret()) fn(c.currentTime + 0.004, ...a); };
  S.coeur = faire((t, v, stress) => { osc(64 + (stress || 0) * 14, 34, t, 0.15, 'sine', 0.75 * v, 0.006); osc(52, 30, t + 0.17 - (stress || 0) * 0.04, 0.17, 'sine', 0.5 * v, 0.006); });
  S.parfait = faire((t, combo) => { const i = 5 + Math.min(8, combo || 0); corde(GAMME[i], t, 0.55, salle); corde(GAMME[i], t, 0.5); corde(GAMME[Math.min(13, i + 2)], t + 0.07, 0.45); osc(GAMME[i] * 4, 0, t, 0.35, 'sine', 0.05, 0.002, 1); });
  S.bien = faire((t) => { corde(GAMME[3], t, 0.5); });
  S.rate = faire((t) => { osc(150, 52, t, 0.32, 'sawtooth', 0.16, 0.003); osc(98, 92, t, 0.38, 'square', 0.07); souffle(t, 0.2, 'lowpass', 1200, 160, 0.6, 0.4); });
  S.sang = faire((t, v) => { souffle(t, 0.16, 'bandpass', 520, 210, 1.8, 0.4 * v); souffle(t + 0.05, 0.12, 'bandpass', 900, 380, 3, 0.2 * v); });
  S.gaze = faire((t, v) => { souffle(t, 0.22, 'bandpass', 2600, 1500, 0.7, 0.13 * v, 0.05); });
  S.tissu = faire((t, v) => { souffle(t, 0.34, 'bandpass', 3400, 1300, 0.6, 0.16 * v, 0.08); });
  S.tension = faire((t, k) => { osc(190 + k * 520, 200 + k * 560, t, 0.05, 'triangle', 0.035 + k * 0.04); souffle(t, 0.05, 'bandpass', 1500 + k * 2500, 0, 6, 0.1 * k); });
  S.metal = faire((t, v) => { for (const [f, k] of [[2350, 1], [3710, 0.6], [5480, 0.35], [7900, 0.2]]) osc(f, f * 0.995, t, 0.45, 'sine', 0.07 * k * (v || 1), 0.001, 1); souffle(t, 0.02, 'highpass', 5000, 0, 0.5, 0.2); });
  S.os = faire((t) => { for (let i = 0; i < 4; i++) souffle(t + i * 0.013 * (1 + Math.random()), 0.045, 'bandpass', 1500 + Math.random() * 1500, 500, 2.2, 0.75, 0.001, 1); osc(210, 70, t, 0.12, 'triangle', 0.35, 0.001); });
  S.frotte = faire((t, v) => { souffle(t, 0.06, 'bandpass', 700, 420, 5, 0.35 * v); });
  S.toux = faire((t) => { for (const d of [0, 0.2]) { souffle(t + d, 0.15, 'bandpass', 820, 340, 1.4, 0.6, 0.008, 1); osc(170, 92, t + d, 0.13, 'sawtooth', 0.08); } });
  S.inspire = faire((t) => { souffle(t, 1.1, 'bandpass', 480, 1500, 0.9, 0.3, 0.5, 1); });
  /* souffles malades : sifflant, mouillé, court */
  S.siffle = faire((t) => { souffle(t, 0.9, 'bandpass', 900, 1700, 9, 0.5, 0.25, 1); osc(1180, 1420, t + 0.1, 0.8, 'sine', 0.05, 0.25, 1); souffle(t + 1.1, 0.8, 'bandpass', 1500, 800, 8, 0.35, 0.2, 1); });
  S.gargouille = faire((t) => { for (let i = 0; i < 9; i++) { const d = i * 0.11 + Math.random() * 0.06; osc(150 + Math.random() * 190, 330 + Math.random() * 240, t + d, 0.08, 'sine', 0.12, 0.01); } souffle(t, 1, 'bandpass', 420, 700, 1.4, 0.22, 0.3); });
  S.court = faire((t) => { for (let i = 0; i < 3; i++) souffle(t + i * 0.34, 0.2, 'bandpass', 620, 1100, 1.1, 0.3, 0.06, 1); });
  S.aspire = faire((t, v) => { souffle(t, 0.17, 'bandpass', 1300, 1900, 2.4, 0.22 * v, 0.02); osc(90 + Math.random() * 60, 200, t, 0.1, 'sine', 0.1 * v); });
  S.vent = faire((t) => { souffle(t, 1.9, 'bandpass', 260, 900, 0.8, 0.5, 0.7, 1); });
  S.alerte = faire((t) => { taiko(t, 0.8); taiko(t + 0.16, 0.9); corde(GAMME[1], t, 0.6); corde(GAMME[4], t, 0.5); });
  S.chakra = faire((t, v) => { osc(330, 660, t, 0.9, 'sine', 0.06 * v, 0.25, 1); osc(495, 990, t, 0.9, 'sine', 0.04 * v, 0.3, 1); souffle(t, 0.9, 'highpass', 5000, 9000, 0.5, 0.035 * v, 0.3); });
  S.tampon = faire((t) => { taiko(t, 1.1); souffle(t, 0.09, 'lowpass', 2400, 300, 0.7, 0.8); });
  S.succes = faire((t) => { [2, 4, 5, 7, 9, 10].forEach((n, i) => corde(GAMME[n], t + i * 0.12, 0.6)); taiko(t + 0.72, 0.6); });
  S.echec = faire((t) => { [7, 6, 4, 1, 0].forEach((n, i) => corde(GAMME[n] / 2, t + i * 0.22, 0.6)); osc(55, 40, t + 0.9, 1.8, 'sine', 0.3, 0.2, 1); });
  S.plat = faire((t) => { osc(440, 0, t, 1.7, 'sine', 0.05, 0.02); });
  S.clic = faire((t) => { souffle(t, 0.025, 'bandpass', 2600, 0, 2, 0.25); });

  /* musique : quelques notes de koto, un taiko qui se resserre quand la vie baisse */
  let prochain = 0, pas = 0, tens = 0, joue = false, fond = null;
  S.ambiance = (v) => {
    joue = v; if (!c) return;
    if (v && !fond) { const s = c.createBufferSource(); s.buffer = bruit; s.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 210; const g = c.createGain(); g.gain.value = 0.05; s.connect(f); f.connect(g); g.connect(sec); s.start(); fond = s; }
    if (!v && fond) { fond.stop(); fond = null; }
  };
  S.tendre = (v) => { tens = v; };
  S.rythme = () => {
    if (!joue || !pret()) return; const t = c.currentTime; if (prochain < t) prochain = t + 0.05;
    while (prochain < t + 0.12) {
      const p = pas % 16;
      if (p === 0 || (tens > 0.35 && p === 8) || (tens > 0.6 && (p === 3 || p === 11)) || (tens > 0.8 && p % 2 === 0)) taiko(prochain, 0.2 + tens * 0.3);
      if (Math.random() < (p % 4 === 0 ? 0.4 : 0.1)) corde(GAMME[Math.floor(Math.random() * 6)] / (Math.random() < 0.4 ? 2 : 1), prochain, 0.16 + 0.12 * Math.random());
      pas++; prochain += 0.29 - tens * 0.08;
    }
  };
})();
