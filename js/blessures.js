/* Les blessures : chacune occupe une zone du corps et apporte ses signes, ses premiers soins, ses lésions et son opération.
   Une mise en situation en réunit une ou plusieurs ; js/situation.js s'occupe du déroulement.
   Soins : [carte, priorité, x, y, réglages]. Priorités du cours : 1 hémorragie, 2 respiration et circulation, 3 fracture, 4 le reste.
   Pièges et mauvaises positions : nom → [ce que ça provoque, explication, kanji]. */
(function () {
  'use strict';
  const KZ = window.KZ, D = KZ.D, B = (KZ.Blessures = {}), un = () => Math.random() < 0.5;
  KZ.Zones = {
    torse: { photo: 'torse', nom: 'Torse', k: 'ztorse', vue: [750, 740, 1120, 1000], interne: [750, 780, 1080, 1000], marques: [[480, 1180], [1010, 560], [960, 1150], [560, 480]], vieux: [[1000, 760], [500, 760]] },
    bras: { photo: 'bras', nom: 'Bras gauche', k: 'zbras', vue: [690, 490, 1300, 620], interne: [620, 490, 1180, 600], marques: [[560, 500], [960, 560], [220, 480]], vieux: [[230, 560], [1180, 380]] },
    jambe: { photo: 'jambe', nom: 'Jambe', k: 'zjambe', vue: [700, 450, 1340, 620], interne: [700, 450, 1240, 600], marques: [[300, 430], [1060, 520], [640, 470]], vieux: [[250, 400], [1080, 490]] },
    dos: { photo: 'dos', nom: 'Dos', k: 'zdos', vue: [750, 860, 1120, 1100], interne: [750, 880, 1080, 1060], marques: [[480, 560], [1000, 1280]], vieux: [[1020, 820], [480, 820]] },
  };
  const miroir = () => { const m = un(); return (x) => (m ? 1500 - x : x); };
  const LEURRES = ['cicatrice', 'tache', 'boue'];

  B.lame = {
    grave: 1.2, zone: 'torse', secousse: 'hemorragie', position: ['demiassis', 5, { aplat: ['court', 'À plat, le liquide écrase le poumon.', '平'], surleventre: ['poumonperce', 'Sur le ventre, la lame s\'enfonce.', '腹'], jambeslevees: ['faible', 'Jambes levées, il respire encore moins bien.', '脚'] }],
    pieges: { retirerlame: ['hemorragie', 'La lame bouchait la plaie : sans elle, le sang jaillit.', '刃'], boire: ['gargouille', 'Un blessé du poumon ne boit pas : il s\'étouffe.', '水'], appuyer: ['poumonperce', 'Appuyer sur le ventre pousse contre le poumon percé.', '押'] },
    piegesOp: { masser: ['hemorragie', 'Son coeur bat : le masser fait saigner davantage.', '心'], chakra: ['pointe', 'La peau se referme sur la lame encore dedans.', '閉'] },
    cas: () => { const X = miroir(); return {
      souffle: 'siffle', pouls: 'prapide', signes: [['lame', X(560), 540, 290], ['hemorragie', X(520), 800, 200]], leurres: [['cicatrice', X(960), 1060, 190], ['tache', X(1010), 600, 130]],
      soins: [['caler', 1, X(560), 560], ['ballon', 2, 750, 330]], calme: { caler: ['hemorragie'] }, lesions: [['pointe', X(600), 500, 190], ['poumonperce', X(470), 720, 190], ['liquide', X(600), 920, 200]], vieux: [['ancienne', X(1010), 760, 170]],
      ops: ['inciser', 'ecarter', 'aspirer', 'extraire', 'recoudre', 'gants', 'fermer', 'bander'], crises: ['souffle', 'saigne', 'glisse'], reglages: { extraire: { l: 170 } },
      champ: { organe: 'poumon', objet: 'lame', flaques: [[-170, 24, 62], [-40, -44, 54], [90, 40, 66, '#d99a3a'], [200, -22, 50]], objets: [[30, 30, -1.3]], trou: [[-100, 16], [0, -8], [100, 12]] },
    }; },
  };
  B.ventre = {
    grave: 1, zone: 'torse', secousse: 'pfaible', vue: [750, 1020, 1120, 1060], position: ['jambeslevees', 4, { assis: ['pfaible', 'Assis, le sang quitte la tête : il s\'évanouit.', '座'], demiassis: ['pfaible', 'Trop redressé : la tension chute encore.', '座'], surleventre: ['sangventre', 'Sur le ventre, l\'organe déchiré est écrasé.', '腹'] }],
    pieges: { boire: ['gonfle', 'Rien à boire avant une opération du ventre.', '水'], masserventre: ['sangventre', 'Masser le ventre agrandit la déchirure.', '揉'] },
    piegesOp: { chakra: ['sangventre', 'La peau se referme, le sang coule toujours dedans.', '閉'], masser: ['hemorragie', 'Son coeur bat : le masser le vide plus vite.', '心'] },
    cas: () => { const r = un(); return {
      pouls: 'pfaible', souffle: 'court', signes: [['bleu', r ? 1010 : 500, 1010, 240], ['gonfle', 750, 1330, 290], ['sueurs', 750, 560, 230]], leurres: [['cicatrice', r ? 520 : 1000, 1180, 180], ['tache', 480, 620, 120]],
      soins: [['perfuser', 1, 0, 0], ['couverture', 4, 0, 0]], lesions: [[r ? 'rate' : 'foieouvert', r ? 1040 : 560, 1040, 200], ['sangventre', 780, 1340, 250]], vieux: [['ancienne', r ? 500 : 1000, 780, 170]],
      ops: ['inciser', 'ecarter', 'aspirer', 'clamper', 'recoudre', 'declamper', 'gants', 'fermer', 'bander'], crises: ['tension', 'saigne', 'glisse'],
      champ: { organe: r ? 'rate' : 'foie', vaisseau: 'artere', fuite: D.hasard(-40, 50), sens: un() ? 1 : -1, flaques: [[-210, 10, 70], [-70, -40, 62], [90, 36, 76], [215, -20, 56]] },
    }; },
  };
  B.tibia = {
    grave: 3, zone: 'jambe', secousse: 'osdeplace', position: ['jambeattelle', 4, { assis: ['osdeplace', 'Jambe pendante : l\'os sort davantage.', '座'], surcote: ['osdeplace', 'Sur le côté, la fracture plie.', '横'], jambeslevees: ['osdeplace', 'Lever la jambe cassée fait bouger les deux bouts.', '脚'] }],
    pieges: { redresser: ['arterecoupee', 'Redresser à la main : l\'os coupe une artère.', '折'], masserventre: ['pfaible', 'Le ventre va bien : tu perds du temps.', '揉'], boire: ['gonfle', 'Rien à boire avant une opération.', '水'] },
    piegesOp: { chakra: ['osdeplace', 'L\'os se ressoude de travers.', '癒'], poison: ['hemorragie', 'Aucun poison ici, et le sang coule.', '毒'] },
    cas: () => ({
      pouls: 'prapide', signes: [['osvisible', 820, 480, 210], ['hemorragie', 650, 490, 170], ['deformee', 1010, 490, 200]], leurres: [['boue', 300, 430, 170], ['tache', 480, 520, 90]],
      soins: [['garrot', 1, 330, 432, { demi: 148 }], ['attelle', 3, 830, 500, { e: 0.92 }]], calme: { garrot: ['hemorragie'] }, lesions: [['osdeplace', 850, 490, 220], ['esquille', 690, 510, 160]], vieux: [['ancienne', 250, 400, 170]],
      ops: ['inciser', 'ecarter', 'extraire', 'aligner', 'troue', 'recoudre', 'fermer', 'attelle'], crises: ['agite', 'saigne', 'glisse'],
      champ: { organe: 'muscle', osCasse: 1, objet: 'esquille', objets: [[-150, 40, 2.2], [120, -40, -0.9]], trou: [[-150, 74], [0, 60], [150, 72]] }, reglages: { extraire: { l: 180 } },
    }),
  };
  B.artere = {
    grave: 1, zone: 'bras', secousse: 'hemorragie', position: ['membreleve', 2, { assis: ['pfaible', 'Assis, il s\'évanouit : trop de sang perdu.', '座'], surleventre: ['hemorragie', 'Sur le ventre, le bras reste en bas et saigne plus.', '腹'] }],
    pieges: { chakra: ['hemorragie', 'Le chakra ne referme pas une artère qui jaillit.', '癒'], rincer: ['hemorragie', 'L\'eau emporte le caillot : ça repart.', '水'] },
    piegesOp: { masser: ['hemorragie', 'Son coeur bat : le masser le vide plus vite.', '心'], chakra: ['arterecoupee', 'La peau se referme, l\'artère reste ouverte.', '閉'] },
    cas: () => ({
      pouls: 'prapide', signes: [['hemorragie', 440, 450, 210], ['doigtsbleus', 1200, 440, 240], ['fil', 640, 490, 130]], leurres: [['tache', 940, 560, 90], ['cicatrice', 230, 520, 150]],
      soins: [['compresser', 1, 440, 450], ['garrot', 1.5, 160, 460, { demi: 152 }]], calme: { garrot: ['hemorragie'] }, lesions: [['arterecoupee', 440, 430, 200], ['tendoncoupe', 660, 500, 170]], vieux: [['ancienne', 180, 560, 150]],
      ops: ['inciser', 'ecarter', 'clamper', 'aspirer', 'recoudre', 'declamper', 'gants', 'fermer', 'bander'], crises: ['saigne', 'tension', 'agite'],
      champ: { organe: 'muscle', vaisseau: 'artere', fuite: D.hasard(-50, 50), sens: 1, flaques: [[-200, 50, 50], [10, -60, 44], [200, 44, 52]] },
    }),
  };
  B.kunai = {
    grave: 1.9, zone: 'jambe', secousse: 'poisonsang', position: ['aplat', 1, { jambeslevees: ['poisonsang', 'Jambe levée, le poison redescend vers le coeur.', '脚'], assis: ['pfaible', 'Assis, il s\'évanouit.', '座'] }],
    pieges: { retirerlame: ['hemorragie', 'La lame bouchait la plaie : sans elle, le sang jaillit.', '刃'], sucer: ['poisonsang', 'Aspirer à la bouche t\'empoisonne aussi et n\'enlève rien.', '吸'] },
    piegesOp: { chakra: ['poisonsang', 'La peau se referme sur le poison.', '閉'] },
    cas: () => ({
      pouls: 'pirregulier', signes: [['lame', 860, 470, 280], ['veines', 620, 470, 230]], leurres: [['boue', 1080, 520, 120], ['cicatrice', 300, 420, 170]],
      soins: [['ligature', 1, 330, 432, { demi: 148 }], ['caler', 1, 860, 490, { e: 0.8 }]], lesions: [['pointe', 860, 490, 200], ['poisonsang', 620, 500, 180]], vieux: [['ancienne', 230, 400, 160]],
      ops: ['inciser', 'ecarter', 'extraire', 'rincer', 'recoudre', 'gants', 'fermer', 'bander'], crises: ['agite', 'saigne', 'glisse'],
      champ: { organe: 'muscle', objet: 'lame', objets: [[20, 30, -1.5]], trou: [[-90, 10], [0, -4], [90, 12]], saletes: [[-210, 20, 40], [-110, -46, 34], [110, 50, 36], [210, -20, 40]].map(([x, y, r], i) => ({ x, y, r, v: 1, g: i, c: '#8a3fc0' })) }, reglages: { extraire: { l: 170 } },
    }),
  };
  B.senbon = {
    grave: 1.9, zone: 'bras', secousse: 'poisonsang', position: ['aplat', 1, { jambeslevees: ['poisonsang', 'Le poison file plus vite vers le coeur.', '脚'], assis: ['pfaible', 'Assis, il s\'évanouit.', '座'] }],
    pieges: { sucer: ['poisonsang', 'Aspirer à la bouche t\'empoisonne aussi et n\'enlève rien.', '吸'], hasard: ['tendoncoupe', 'Tirées au hasard, les aiguilles coupent un tendon.', '乱'] },
    piegesOp: { inciser: ['hemorragie', 'Inutile d\'ouvrir : les aiguilles sortent dans l\'axe.', '刃'] },
    cas: () => ({
      pouls: 'pirregulier', signes: [['senbon', 430, 440, 230], ['veines', 660, 490, 200]], leurres: [['tache', 940, 560, 90], ['cicatrice', 230, 540, 140]], soins: [['ligature', 1, 170, 460, { demi: 150 }]], lesions: [['poisonsang', 600, 440, 190]], vieux: [['ancienne', 200, 560, 150]],
      ops: ['extraire', 'rincer', 'chakra', 'bander'], crises: ['agite', 'tension'], champ: { dehors: 1, objet: 'senbon', objets: [[-170, 20, -1.9], [0, 40, -1.5], [170, 10, -1.15]], saletes: [[-170, 30, 46], [0, 50, 44], [170, 20, 46]].map(([x, y, r], i) => ({ x, y, r, v: 1, g: i, c: '#8a3fc0' })) },
    }),
  };
  B.poison = {
    grave: 2, zone: 'torse', secousse: 'pirregulier', vue: [750, 860, 1120, 1020], position: ['surcote', 3, { assis: ['pfaible', 'Assis, il s\'évanouit.', '座'], jambeslevees: ['poisonsang', 'Jambes levées, le poison file vers le coeur.', '脚'], surleventre: ['faible', 'Sur le ventre, il étouffe s\'il vomit.', '腹'] }],
    pieges: { boire: ['gargouille', 'Il vomit : l\'eau passe dans les poumons.', '水'], masserventre: ['poisonfoie', 'Masser fait circuler le poison plus vite.', '揉'] },
    piegesOp: { inciser: ['hemorragie', 'Le poison est dans le sang : ouvrir n\'enlève rien.', '刃'], masser: ['poisonsang', 'Son coeur bat : le masser répand le poison.', '心'] },
    cas: () => ({
      pouls: 'pirregulier', souffle: 'court', signes: [['veines', 750, 660, 380], ['sueurs', un() ? 530 : 970, 1070, 250]], leurres: [['cicatrice', 760, 1330, 180], ['tache', 1030, 480, 110]], soins: [['perfuser', 2, 0, 0]], lesions: [['poisonfoie', 560, 1060, 220], ['poisonreins', 890, 1060, 200]], vieux: [['ancienne', 1000, 720, 170]],
      ops: ['poison', 'poison', 'injecter', 'chakra'], crises: ['coeur', 'souffle', 'agite'], champ: { fenetre: 1, organe: 'foie' },
    }),
  };
  B.katon = {
    grave: 1.8, zone: 'torse', secousse: 'court', position: ['demiassis', 4, { aplat: ['faible', 'À plat, la gorge gonflée se ferme.', '平'], surleventre: ['brulure', 'Sur le ventre, la brûlure frotte et s\'arrache.', '腹'] }],
    pieges: { glace: ['brulure', 'La glace brûle une deuxième fois la peau.', '氷'], arracher: ['brulure', 'Le tissu collé emporte la peau.', '剥'], huile: ['infection', 'L\'huile garde la chaleur et la saleté.', '油'] },
    piegesOp: { bander: ['cloques', 'Une bande serrée arrache la peau brûlée.', '締'], inciser: ['hemorragie', 'Rien à ouvrir : la brûlure est en surface.', '刃'] },
    cas: () => { const X = miroir(); return {
      souffle: 'court', pouls: 'prapide', signes: [['brulure', X(520), 640, 300], ['suie', 750, 310, 230], ['cloques', X(700), 960, 210]], leurres: [['cicatrice', X(1000), 1120, 180], ['tache', X(1040), 560, 120]], soins: [['ballon', 2, 750, 330], ['rincer', 4, X(520), 640]], lesions: [['gorge', 750, 340, 190], ['suiepoumon', X(560), 620, 240]], vieux: [['ancienne', X(1010), 760, 170]],
      ops: ['tuber', 'couper', 'chakra', 'gaze'], crises: ['souffle', 'tension', 'agite'], champ: { dehors: 1, brule: 1, morts: [[-170, 30, 50, 1], [-50, -70, 46, 0], [60, 60, 48, 1], [170, -40, 50, 1], [-20, 110, 42, 0]] },
    }; },
  };
  B.brulbras = {
    grave: 4, zone: 'bras', secousse: 'brulure', pieges: { arracher: ['brulure', 'Le tissu collé emporte la peau.', '剥'], huile: ['infection', 'L\'huile garde la chaleur et la saleté.', '油'] }, piegesOp: { inciser: ['hemorragie', 'Rien à ouvrir : la brûlure est en surface.', '刃'] },
    cas: () => ({
      signes: [['brulure', 430, 455, 250], ['cloques', 680, 490, 180]], leurres: [['tache', 950, 560, 90], ['cicatrice', 200, 520, 130]], soins: [['rincer', 4, 440, 455, { e: 0.8 }]], lesions: [['musclebrule', 440, 480, 210]], vieux: [['ancienne', 160, 560, 150]],
      ops: ['couper', 'chakra', 'gaze'], crises: ['agite', 'tension'], champ: { dehors: 1, brule: 1, morts: [[-160, -20, 50, 1], [-40, 60, 46, 0], [70, -50, 48, 1], [180, 40, 46, 0]] },
    }),
  };
  B.epuise = {
    grave: 3, zone: 'torse', secousse: 'pfaible', vue: [750, 900, 1120, 1060], position: ['jambeslevees', 3, { assis: ['pfaible', 'Assis, il perd connaissance.', '座'], demiassis: ['pfaible', 'Trop redressé : le sang n\'arrive plus à la tête.', '座'] }],
    pieges: { chakra: ['reseauvide', 'Épuisement : le chakra médical vide ce qu\'il lui reste.', '癒'], asseoir: ['pfaible', 'Assis, il perd connaissance.', '座'], masser: ['pirregulier', 'Son coeur bat encore : ne le masse pas.', '心'] },
    piegesOp: { chakra: ['reseauvide', 'Épuisement : le chakra médical vide ce qu\'il lui reste.', '癒'], inciser: ['hemorragie', 'Aucune plaie à ouvrir.', '刃'], choc: ['pirregulier', 'Son coeur est faible, il n\'est pas arrêté.', '雷'] },
    cas: () => { const X = miroir(); return {
      souffle: 'faible', pouls: 'pfaible', signes: [['eteint', 750, 1010, 320], ['froid', X(520), 600, 250]], leurres: [['boue', X(1000), 620, 180], ['cicatrice', X(960), 1230, 170]], soins: [['perfuser', 2, 0, 0], ['couverture', 4, 0, 0]], lesions: [['reseauvide', 750, 760, 300], ['noyau', 750, 1240, 230]], vieux: [['ancienne', X(1010), 800, 170]],
      ops: ['tenketsu', 'lavande', 'injecter', 'couverture'], crises: ['tension', 'souffle', 'coeur'], champ: { dehors: 1, reseau: 1 },
    }; },
  };
  B.dos = {
    grave: 2.8, zone: 'dos', secousse: 'moelle', position: ['enbloc', 9, { assis: ['moelle', 'Assis, les vertèbres pincent la moelle.', '座'], surcote: ['vertebre', 'Le dos se tord : la vertèbre glisse.', '横'], jambeslevees: ['moelle', 'Lever les jambes plie le dos cassé.', '脚'] }],
    pieges: { asseoir: ['moelle', 'Assis, les vertèbres pincent la moelle.', '座'], masserdos: ['vertebre', 'Masser un dos cassé déplace la vertèbre.', '揉'] },
    piegesOp: { masser: ['moelle', 'Appuyer sur ce dos écrase la moelle.', '心'], chakra: ['vertebre', 'L\'os se ressoude de travers.', '癒'] },
    cas: () => ({
      pouls: 'prapide', signes: [['bosse', 760, 1120, 260], ['bleu', un() ? 1000 : 520, 980, 230], ['spasme', 750, 620, 280]], leurres: [['cicatrice', 480, 1280, 180], ['tache', 1030, 560, 120]], soins: [['collier', 3, 750, 190], ['couverture', 4, 0, 0]], lesions: [['vertebre', 750, 1130, 220], ['moelle', 750, 880, 190]], vieux: [['ancienne', 1000, 820, 170]],
      ops: ['inciser', 'ecarter', 'extraire', 'aligner', 'troue', 'fermer', 'bander'], crises: ['agite', 'glisse', 'tension'], champ: { organe: 'dos', osCasse: 1, objet: 'esquille', objets: [[-110, -50, -1.1], [110, 56, 1.2]] }, reglages: { extraire: { l: 180 } },
    }),
  };
  B.raiton = {
    grave: 1.5, zone: 'torse', secousse: 'pirregulier', position: ['aplat', 3, { assis: ['pfaible', 'Assis, il s\'évanouit.', '座'], surleventre: ['faible', 'Sur le ventre, tu ne peux plus aider son coeur.', '腹'] }],
    pieges: { rincer: ['foudre', 'L\'eau conduit la décharge dans tout le corps.', '水'], frotter: ['brulure', 'Frotter arrache la peau brûlée.', '擦'] },
    piegesOp: { rincer: ['foudre', 'L\'eau conduit la décharge dans tout le corps.', '水'], inciser: ['hemorragie', 'Rien à ouvrir : c\'est le rythme du coeur qui est touché.', '刃'] },
    cas: () => { const X = miroir(); return {
      pouls: 'pirregulier', signes: [['foudre', X(600), 620, 400], ['spasme', X(620), 1080, 270]], leurres: [['cicatrice', X(1010), 1130, 180], ['tache', X(1040), 640, 120]], soins: [['isoler', 0.5, 750, 720], ['masser', 2, 750, 740]], lesions: [['coeurfou', 820, 740, 230], ['blocage', X(560), 1000, 200]], vieux: [['ancienne', X(1030), 620, 160]],
      ops: ['choc', 'injecter', 'tenketsu', 'chakra'], crises: ['coeur', 'agite', 'souffle'], champ: { fenetre: 1, organe: 'poumon', organeImg: ['coeur', 0, 0, 270] },
    }; },
  };
  const ECLATS = { torse: [560, 900], jambe: [800, 480], bras: [420, 450] };
  for (const z in ECLATS) B['eclats' + z] = {
    grave: z === 'torse' ? 1.6 : 2.6, zone: z, secousse: 'eclatinterne', position: ['aplat', 1, { assis: ['pfaible', 'Assis, il s\'évanouit.', '座'], surleventre: ['eclatinterne', 'Sur le ventre, les éclats s\'enfoncent.', '腹'] }],
    pieges: { extraire: ['hemorragie', 'Retirés sans savoir ce qu\'ils touchent, ils font jaillir le sang.', '抜'], frotter: ['eclatinterne', 'Frotter enfonce les éclats.', '擦'] }, piegesOp: { chakra: ['eclatinterne', 'La peau se referme sur les éclats.', '閉'] },
    cas: () => { const [a, y] = ECLATS[z], X = z === 'torse' ? miroir() : (v) => v, c = X(a), s = z === 'torse' ? 1 : 0.8; return {
      pouls: 'prapide', signes: [['eclats', c, y, 260 * s], ['hemorragie', c + (c > 750 ? -230 : 230) * s, y + (z === 'torse' ? 60 : 10), 180 * s]], leurres: KZ.Zones[z].marques.slice(0, 1).map(([p, q]) => ['cicatrice', z === 'torse' ? X(1000) : p, z === 'torse' ? 1200 : q, 150]),
      soins: [['compresser', 1, c + (c > 750 ? -230 : 230) * s, y + (z === 'torse' ? 60 : 10)]], calme: { compresser: ['hemorragie'] }, lesions: [['eclatinterne', c, y, 210 * s]], vieux: KZ.Zones[z].vieux.slice(z === 'torse' ? 0 : 1, z === 'torse' ? 1 : 2).map(([p, q]) => ['ancienne', z === 'torse' ? X(1000) : p, q, 150]),
      ops: ['inciser', 'ecarter', 'extraire', 'troue', 'recoudre', 'fermer', 'bander'], crises: ['saigne', 'agite', 'glisse'], champ: { organe: z === 'torse' ? 'ventre' : 'muscle', objet: 'eclat', objets: [[-170, 30, -1.9], [10, 50, -1.5], [170, 20, -1.1]], trou: [[-90, 30], [0, 16], [90, 28]] }, reglages: { extraire: { l: 180 } },
    }; },
  };
  B.noyade = {
    grave: 1.5, zone: 'torse', secousse: 'gargouille', position: ['surcote', 4, { aplat: ['eaupoumons', 'À plat, l\'eau repart dans les poumons.', '平'], assis: ['pfaible', 'Assis, il s\'évanouit.', '座'], jambeslevees: ['gargouille', 'Jambes levées, l\'estomac se vide dans la gorge.', '脚'] }],
    pieges: { appuyer: ['eaupoumons', 'Appuyer sur le ventre renvoie l\'eau vers les poumons.', '押'], frotter: ['pirregulier', 'Frotter un corps gelé renvoie le sang froid au coeur.', '擦'] },
    piegesOp: { inciser: ['hemorragie', 'Aucune plaie : il faut vider l\'eau, pas ouvrir.', '刃'], masser: ['pirregulier', 'Son coeur bat : ne le masse pas.', '心'] },
    cas: () => { const X = miroir(); return {
      souffle: 'gargouille', pouls: 'pfaible', signes: [['froid', X(540), 580, 290], ['gonfle', 800, 1180, 260]], leurres: [['boue', X(1000), 560, 180], ['cicatrice', X(480), 1180, 160]], soins: [['vider', 2, 750, 330], ['ballon', 2.5, 750, 330], ['couverture', 4, 0, 0]], lesions: [['eaupoumons', X(560), 660, 270], ['estomacplein', 940, 1060, 230]], vieux: [['ancienne', X(1030), 860, 160]],
      ops: ['tuber', 'aspirer', 'ballon', 'injecter', 'couverture'], crises: ['souffle', 'coeur', 'tension'], champ: { fenetre: 1, organe: 'poumon', flaques: [[-150, 40, 60, '#5aa9cf'], [-20, -60, 54, '#5aa9cf'], [130, 50, 62, '#5aa9cf']] },
    }; },
  };
  B.infection = {
    grave: 3.5, zone: 'jambe', secousse: 'poisonsang', position: ['jambeslevees', 1, { assis: ['gonfle', 'Jambe pendante : elle gonfle et bat.', '座'], surleventre: ['abces', 'Sur le ventre, l\'abcès est écrasé.', '腹'] }],
    pieges: { recoudre: ['abces', 'Refermer enferme le pus.', '縫'], frotter: ['traitrouge', 'Frotter pousse l\'infection dans le sang.', '擦'] }, piegesOp: { fermer: ['abces', 'Refermer enferme le pus : il faut laisser ouvert.', '縫'], chakra: ['abces', 'La peau se referme sur le pus.', '閉'] },
    cas: () => ({
      pouls: 'prapide', signes: [['pus', 930, 500, 200], ['rougeur', 690, 490, 250], ['traitrouge', 330, 430, 240]], leurres: [['boue', 1290, 480, 110], ['cicatrice', 130, 400, 150]], soins: [['perfuser', 2, 0, 0], ['delimiter', 4, 690, 490, { e: 0.86 }]], lesions: [['abces', 920, 500, 200], ['echarde', 700, 500, 170]], vieux: [['ancienne', 200, 400, 160]],
      ops: ['inciser', 'ecarter', 'aspirer', 'extraire', 'rincer', 'couper', 'gants', 'meche', 'bander'], crises: ['agite', 'tension', 'glisse'],
      champ: { organe: 'muscle', objet: 'echarde', objets: [[30, 40, -1.2]], flaques: [[-180, 20, 58, '#d2bd52'], [-50, -46, 56, '#d2bd52'], [70, 40, 64, '#d2bd52'], [200, -14, 52, '#d2bd52']], morts: [[-190, -30, 44, 1], [-60, 50, 42, 0], [80, -50, 46, 1], [200, 40, 42, 0]], saletes: [[-150, 40, 38], [-20, -40, 36], [110, 40, 38], [210, -30, 34]].map(([x, y, r], i) => ({ x, y, r, v: 1, g: i, c: '#b9a83c' })) }, reglages: { extraire: { l: 170 } },
    }),
  };
  for (const id in B) { B[id].id = id; B[id].pieges = B[id].pieges || {}; B[id].piegesOp = B[id].piegesOp || {}; }

  /* ---------- réunir les blessures d'un patient ---------- */
  const code = (n, id) => (n + id).slice(0, 16);
  KZ.codesBlessures = (ids) => { const e = {}; for (const id of ids) { const b = B[id]; for (const [k, v] of Object.entries(b.pieges)) e[code(k, id)] = [v[2], v[1]]; for (const [k, v] of Object.entries(b.piegesOp)) e[code('o' + k, id)] = [v[2], v[1]]; for (const [k, v] of Object.entries(b.position ? b.position[2] : {})) e[code('p' + k, id)] = [v[2], v[1]]; } return e; };
  const PARTOUT = ['perfuser', 'couverture'];
  KZ.patient = (ids, expert) => {
    const M = ids.map((id) => ({ b: B[id], id, c: B[id].cas() })), n = M.length, c = { Z: [], lesions: [], ops: [], pieges: {}, positions: {}, soins: [], crises: [], souffle: 'normal', pouls: 'pnormal' };
    for (const { b, id, c: m } of M) {
      const z = Object.assign({}, KZ.Zones[b.zone], { id: b.zone, blessure: id, signes: m.signes.slice(0, n === 1 ? 3 : n === 2 ? 2 : 1), leurres: m.leurres.slice(0, n === 1 || expert ? 2 : 1), lesions: m.lesions.slice(0, n > 2 ? 1 : 3), vieux: m.vieux || [], ops: m.ops, champ: m.champ, reglages: m.reglages || {}, calme: m.calme || {}, grave: b.grave, piegesOp: {} }, b.vue ? { vue: b.vue, interne: b.vue } : null), i = c.Z.length;
      for (const [k, v] of Object.entries(b.piegesOp)) z.piegesOp[k] = [v[0], code('o' + k, id)]; c.Z.push(z); c.lesions.push(...z.lesions); c.ops.push(...m.ops); c.crises.push(...(m.crises || []));
      for (const k of ['souffle', 'pouls']) if (m[k] && /normal$/.test(c[k])) c[k] = m[k];
      for (const s of m.soins) { const g = PARTOUT.includes(s[0]); if (g && c.soins.some((q) => q.n === s[0])) continue; c.soins.push({ n: s[0], p: s[1], z: i, x: s[2], y: s[3], o: s[4], partout: g }); }
    }
    /* un piège reste un piège seulement si aucune autre blessure ne demande ce geste */
    for (const { b, id } of M) for (const [k, v] of Object.entries(b.pieges)) if (!c.pieges[k] && !c.soins.some((s) => s.n === k)) c.pieges[k] = [v[0], code(k, id)];
    const P = M.filter((m) => m.b.position).sort((p, q) => q.b.position[1] - p.b.position[1]), ok = P[0].b.position; c.position = ok[0]; for (const [k, v] of Object.entries(ok[2])) c.positions[k] = [v[0], code('p' + k, P[0].id)]; c.secousse = P[0].b.secousse || 'hemorragie';
    /* plusieurs blessures : on examine aussi une zone saine */
    if (n > 1 && !c.Z.some((z) => z.id === 'dos')) for (const k of ['torse', 'bras', 'jambe']) if (!c.Z.some((z) => z.id === k) && c.Z.length < 3) { const q = KZ.Zones[k]; c.Z.push(Object.assign({}, q, { id: k, signes: [], lesions: [], sain: 1, leurres: D.melange(q.marques).slice(0, 2).map(([x, y], i) => [LEURRES[(i + 1) % 3], x, y, k === 'torse' ? 170 : 110]), vieux: q.vieux.slice(0, 1).map(([x, y]) => ['ancienne', x, y, 160]), calme: {} })); }
    const S = c.Z.flatMap((z) => z.signes.map((s) => s[0])), L = [...new Set(c.Z.flatMap((z) => z.leurres.map((s) => s[0])))], pris = [...S, c.souffle, c.pouls];
    c.faux = [D.choix(L), ...D.melange(['bleu', 'brulure', 'gonfle', 'cloques', 'pus', 'veines', 'suie', 'froid', 'gargouille', 'pfaible', 'siffle', 'eclats', 'osvisible'].filter((k) => !pris.includes(k)))].filter(Boolean).slice(0, expert ? 3 : 2);
    c.fausses = D.melange(['ancienne', 'cotecassee', 'foieouvert', 'coeurfou', 'osdeplace', 'eaupoumons', 'abces', 'reinbleu', 'vertebre', 'gorge'].filter((k) => !c.lesions.some((l) => l[0] === k))).slice(0, expert ? 3 : 2);
    c.crises = [...new Set(D.melange(c.crises))]; c.Z.sort((a, b) => ['torse', 'bras', 'jambe', 'dos'].indexOf(a.id) - ['torse', 'bras', 'jambe', 'dos'].indexOf(b.id)); const ordre = c.Z.map((z) => z.blessure); for (const s of c.soins) s.z = ordre.indexOf(ids[s.z]); return c;
  };
})();
