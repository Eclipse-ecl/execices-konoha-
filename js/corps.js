/* Anatomie partagée : squelette, muscles, réseau de chakra et intérieur du corps pour chaque vue. */
(function () {
  'use strict';
  const KZ = window.KZ, { D, S } = KZ, E = KZ.ENCRE, OS = '#efe7d0', OSO = '#b9ab92';
  const mir = (P, m) => m ? P.map(([a, b, c]) => [1500 - a, b, c]) : P;
  /* squelette, muscles et réseau dessinés une fois, sur calque */
  const os = (x, P, w) => { D.trait(x, P, w + 9, E); D.trait(x, P, w, OSO); x.save(); x.translate(-w * 0.12, -w * 0.14); D.trait(x, P, w * 0.66, OS); x.restore(); };
  const COTES = [[430, 380, 520, 200], [482, 330, 600, 270], [545, 300, 690, 322], [612, 285, 780, 352], [682, 280, 868, 370], [752, 285, 948, 372], [822, 300, 1020, 350], [890, 330, 1075, 300]];
  const cote = (i, m) => { const [y, ex, yb, l] = COTES[i]; return mir([[722, y], [620, y - 14], [ex + 70, y + 20], [ex + 22, y + 74], [ex + 44, D.mix(y, yb, 0.82)], [i < 6 ? 690 - i * 6 : 600 - (i - 6) * 40, yb]], m); };
  const squelette = (x) => {
    for (const m of [0, 1]) { os(x, mir([[232, 330], [214, 520], [206, 760], [196, 1000], [186, 1110]], m), 46); D.forme(x, mir([[206, 262], [266, 268], [282, 322], [236, 356], [188, 330]], m), OS); D.trait(x, mir([[206, 262], [266, 268], [282, 322], [236, 356], [188, 330]], m), 7, E, true); os(x, mir([[176, 1160], [150, 1400], [128, 1640]], m), 26); os(x, mir([[214, 1160], [206, 1400], [196, 1640]], m), 22); D.forme(x, mir([[318, 330], [460, 372], [520, 480], [470, 720], [430, 742], [360, 560]], m), 'rgba(214,202,176,.5)'); D.trait(x, mir([[318, 330], [460, 372], [520, 480], [470, 720], [430, 742], [360, 560]], m), 5, 'rgba(36,18,28,.6)', true); }
    for (let i = 0; i < 17; i++) { const y = 300 + i * 78, w = 40 + i * 1.6; for (const s of [-1, 1]) { D.forme(x, [[750 + s * w * 0.7, y + 14], [750 + s * (w + 40), y + 4], [750 + s * (w + 36), y + 24], [750 + s * w * 0.7, y + 40]], OSO); D.trait(x, [[750 + s * w * 0.7, y + 14], [750 + s * (w + 40), y + 4], [750 + s * (w + 36), y + 24], [750 + s * w * 0.7, y + 40]], 5, E, true); } D.arrondi(x, 750 - w, y, w * 2, 58, 16); x.fillStyle = OS; x.fill(); x.save(); x.clip(); x.fillStyle = OSO; x.fillRect(750 + w * 0.35, y, w, 60); x.restore(); D.arrondi(x, 750 - w, y, w * 2, 58, 16); x.lineWidth = 6; x.strokeStyle = E; x.stroke(); }
    for (const m of [0, 1]) for (let i = 7; i >= 0; i--) os(x, cote(i, m), 25); D.forme(x, [[706, 404, 1], [794, 404, 1], [786, 520], [796, 700], [770, 810], [750, 862], [730, 810], [704, 700], [714, 520]], OS); x.save(); x.clip(); x.fillStyle = OSO; x.fillRect(764, 400, 60, 480); x.restore(); D.trait(x, [[706, 404, 1], [794, 404, 1], [786, 520], [796, 700], [770, 810], [750, 862], [730, 810], [704, 700], [714, 520]], 7, E, true); for (const m of [0, 1]) os(x, mir([[724, 400], [600, 372], [440, 340], [290, 300]], m), 34);
    for (const m of [0, 1]) { const P = mir([[716, 1590], [600, 1450], [430, 1410], [352, 1500], [400, 1650], [520, 1720], [560, 1850], [690, 1860], [700, 1740]], m); D.forme(x, P, OS); x.save(); x.clip(); D.forme(x, mir([[600, 1520], [430, 1480], [400, 1580], [520, 1680], [640, 1680]], m), OSO); x.restore(); D.trait(x, P, 8, E, true); D.ovale(x, m ? 910 : 590, 1790, 44, 34, E); D.ovale(x, m ? 910 : 590, 1790, 37, 27, '#1d3a44'); }
  };
  const muscles = (x) => { x.lineCap = 'round'; for (const m of [0, 1]) { const f = (P, a, b, n) => { D.forme(x, mir(P, m), 'rgba(178,44,58,.8)'); x.save(); x.clip(); for (let i = 0; i < n; i++) { const t = i / (n - 1); D.trait(x, mir([[D.mix(a[0], a[2], t), D.mix(a[1], a[3], t)], [D.mix(b[0], b[2], t), D.mix(b[1], b[3], t)]], m), 5, 'rgba(246,150,140,.6)'); } x.restore(); D.trait(x, mir(P, m), 6, 'rgba(60,8,22,.85)', true); }; f([[728, 440], [520, 420], [330, 520], [300, 640], [420, 790], [600, 830], [730, 780]], [730, 450, 730, 780], [300, 560, 330, 690], 9); f([[250, 300], [150, 420], [140, 620], [210, 760], [290, 640], [320, 440]], [250, 310, 290, 340], [190, 740, 230, 750], 6); f([[735, 900], [600, 880], [590, 1100], [600, 1400], [700, 1600], [735, 1600]], [610, 900, 730, 900], [640, 1500, 735, 1600], 6); f([[570, 940], [400, 860], [380, 1100], [420, 1400], [580, 1480]], [400, 880, 400, 1240], [580, 1040, 580, 1460], 9); } };
  const RES = [[[750, 300], [750, 900], [750, 1300], [750, 1700]], [[750, 560], [520, 640], [420, 900], [470, 1250], [640, 1480], [750, 1560]], [[750, 560], [980, 640], [1080, 900], [1030, 1250], [860, 1480], [750, 1560]], [[750, 480], [460, 400], [240, 500], [190, 900], [160, 1400]], [[750, 480], [1040, 400], [1260, 500], [1310, 900], [1340, 1400]]].map((p) => new S.Ligne(p));

  /* ---------- intérieur de chaque vue, pour les mises en situation ---------- */
  const fond = (x, w, h) => { x.fillStyle = '#123039'; x.fillRect(-200, -200, w + 400, h + 400); };
  const fantome = (x, nom, w, h, a) => { x.globalAlpha = a || 0.24; x.drawImage(KZ.Images[nom], 0, 0, w, h); x.globalAlpha = 1; };
  const sp = (x, n, X, Y, h, o) => S.sprite(x, n, X, Y, h, o);
  /* vaisseau : contour, couleur, reflet */
  const vaisseau = (x, P, w, c, r) => { D.trait(x, P, w + 7, E); D.trait(x, P, w, c); x.save(); x.translate(0, -w * 0.2); D.trait(x, P, w * 0.24, r); x.restore(); };
  const artere = (x, P, w) => vaisseau(x, P, w, '#d8343c', '#ff9a92'), veine = (x, P, w) => vaisseau(x, P, w, '#4a67b8', '#9db6ef');
  const fibres = (x, P, c, a, b, n) => { D.forme(x, P, c); x.save(); x.clip(); for (let i = 0; i < n; i++) { const t = i / (n - 1); D.trait(x, [[D.mix(a[0], a[2], t), D.mix(a[1], a[3], t)], [D.mix(b[0], b[2], t), D.mix(b[1], b[3], t)]], 5, 'rgba(246,150,140,.55)'); } x.restore(); D.trait(x, P, 7, 'rgba(60,8,22,.85)', true); };
  const VUES = {
    torse: { photo: 'torse', l: 1500, h: 2000, dedans(x) {
      fond(x, 1500, 2000); fantome(x, 'torse', 1500, 2000); x.globalAlpha = 0.5; squelette(x); x.globalAlpha = 1;
      sp(x, 'reins', 750, 1150, 330); sp(x, 'poumons', 750, 560, 860); sp(x, 'coeur', 800, 760, 330); sp(x, 'foie', 610, 1030, 290); sp(x, 'estomac', 925, 1075, 330); sp(x, 'intestins', 752, 1400, 470);
      x.globalAlpha = 0.2; for (const m of [0, 1]) for (let i = 6; i >= 0; i--) os(x, cote(i, m), 22); x.globalAlpha = 1;
    } },
    jambe: { photo: 'jambe', l: 1500, h: 1000, dedans(x) {
      fond(x, 1500, 1000); fantome(x, 'jambe', 1500, 1000, 0.28);
      fibres(x, [[-60, 250, 1], [200, 290], [440, 350], [500, 385], [440, 470], [200, 540], [-60, 560, 1]], 'rgba(178,44,58,.72)', [-60, 270, -60, 550], [500, 375, 470, 460], 9); fibres(x, [[560, 395], [760, 395], [960, 440], [1170, 485], [960, 545], [740, 590], [580, 545]], 'rgba(178,44,58,.72)', [560, 400, 590, 545], [1170, 480, 1160, 500], 8);
      os(x, [[-60, 372], [200, 384], [430, 410]], 62); D.ovale(x, 470, 430, 62, 52, E); D.ovale(x, 470, 430, 54, 44, OS); os(x, [[596, 505], [860, 538], [1180, 556]], 26); os(x, [[560, 448], [860, 476], [1196, 524]], 50); D.ovale(x, 534, 400, 42, 34, E); D.ovale(x, 534, 400, 35, 27, OS);
      for (const [a, b] of [[[1240, 560], [1300, 590]], [[1246, 520], [1330, 420]], [[1262, 500], [1356, 350]], [[1274, 516], [1390, 330]]]) os(x, [a, b], 24);
      veine(x, [[-60, 470], [240, 486], [480, 500], [700, 560], [1000, 560], [1240, 540]], 15); artere(x, [[-60, 440], [240, 456], [470, 478], [700, 530], [1000, 540], [1250, 510]], 18);
    } },
    dos: { photo: 'dos', l: 1500, h: 2000, dedans(x) {
      fond(x, 1500, 2000); fantome(x, 'dos', 1500, 2000, 0.28); x.globalAlpha = 0.85; for (const m of [0, 1]) for (let i = 7; i >= 0; i--) os(x, cote(i, m).map(([a, b]) => [a, b + 30]), 24); x.globalAlpha = 1;
      for (const m of [0, 1]) { const P = mir([[330, 380], [500, 420], [600, 470], [560, 700], [500, 860], [440, 720]], m); D.forme(x, P, OS); x.save(); x.clip(); D.forme(x, mir([[430, 500], [600, 480], [560, 760], [470, 880]], m), OSO); x.restore(); D.trait(x, P, 8, E, true); }
      sp(x, 'reins', 750, 1210, 340, { alpha: 0.9 }); for (let i = 2; i >= 0; i--) sp(x, 'vertebres', 750, 320 + i * 372, 400);
      x.save(); x.beginPath(); x.rect(300, 1400, 900, 600); x.clip(); squelette(x); x.restore(); sp(x, 'vertebres', 750, 1436, 400);
    } },
    bras: { photo: 'bras', l: 1500, h: 1000, dedans(x) {
      fond(x, 1500, 1000); fantome(x, 'bras', 1500, 1000, 0.28); fibres(x, [[-60, 320, 1], [240, 340], [520, 380], [660, 420], [660, 560], [500, 590], [200, 606], [-60, 606, 1]], 'rgba(178,44,58,.7)', [-60, 330, -60, 600], [660, 425, 660, 555], 10);
      os(x, [[-60, 386], [300, 398], [660, 432]], 40); os(x, [[-60, 556], [300, 552], [660, 536]], 34); for (let i = 0; i < 6; i++) { const X = 716 + (i % 3) * 30, Y = 440 + Math.floor(i / 3) * 52 + (i % 3) * 8; D.ovale(x, X, Y, 24, 22, E); D.ovale(x, X, Y, 18, 16, OS); }
      for (const P of [[[780, 420], [890, 320], [1000, 262]], [[810, 440], [1040, 400], [1180, 380], [1310, 352]], [[816, 470], [1050, 450], [1200, 444], [1360, 432]], [[812, 500], [1040, 508], [1180, 522], [1320, 536]], [[800, 530], [1000, 570], [1110, 606], [1220, 640]]]) { os(x, P, 20); for (let i = 1; i < P.length - 1; i++) D.ovale(x, P[i][0], P[i][1], 15, 15, OS); }
      for (const k of [0, 1, 2]) { const P = [[200, 470 + k * 16], [660, 470 + k * 16], [860, 450 + k * 36], [1180, 400 + k * 62]]; D.trait(x, P, 13, E); D.trait(x, P, 8, '#f3ead6'); }
      veine(x, [[-60, 520], [300, 520], [660, 540], [860, 560]], 12); artere(x, [[-60, 440], [300, 440], [640, 404], [800, 440], [980, 470]], 16);
    } },
  };
  const garde = {};
  /* image fixe de l'intérieur, dessinée une seule fois par vue */
  const dedans = (nom) => garde[nom] || (garde[nom] = D.calque(VUES[nom].l, VUES[nom].h, VUES[nom].dedans, 0.8));
  KZ.Corps = { mir, os, cote, squelette, muscles, RES, OS, OSO, VUES, dedans, artere, veine, fibres, vaisseau };
})();
