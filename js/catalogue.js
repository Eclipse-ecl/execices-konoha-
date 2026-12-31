/* Liste des exercices : pour en ajouter un, une ligne ici et un fichier dans exercices/.
   but = ce qu'on fait ; regle = ce que le cours demande de retenir (affiché seulement à la fin). */
(function () {
  'use strict';
  const KZ = (window.KZ = window.KZ || {});
  KZ.Groupes = [
    { id: 'urgence', nom: 'Urgences', k: '急' }, { id: 'bloc', nom: 'Bloc opératoire', k: '術' }, { id: 'soin', nom: 'Salle de soin', k: '看' },
    { id: 'labo', nom: 'Laboratoire', k: '血' }, { id: 'chakra', nom: 'Chakra et diagnostic', k: '気' },
  ];
  const e = (id, groupe, k, nom, rang, geste, but, images, regle) => ({ id, groupe, k, nom, rang, geste, but, images: images.split(' '), regle });
  KZ.Catalogue = [
    e('compression', 'urgence', '止', 'Arrêter l\'hémorragie', 'C', 'maintenir', 'Appuie sur ce qui saigne', 'peau main objets gaze', [['血', 'Hémorragie en premier'], ['息', 'Puis la respiration'], ['骨', 'Puis les fractures'], ['包', 'Bandage en dernier']]),
    e('voies', 'urgence', '息', 'Dégager la gorge', 'B', 'glisser', 'Retire ce qui bloque l\'air', 'instruments outils', [['見', 'Regarder avant d\'entrer'], ['静', 'Ne pas toucher les parois'], ['待', 'Attendre la fin d\'un spasme'], ['息', 'Vérifier le souffle']]),
    e('massage', 'urgence', '心', 'Massage cardiaque', 'B', 'taper', 'Fais repartir le coeur', 'torse mains', [['胸', 'Bas du sternum'], ['拍', '100 à 120 par minute'], ['深', '5 à 6 cm, puis relâcher'], ['息', '2 insufflations entre deux séries']]),
    e('garrot', 'urgence', '縛', 'Poser un garrot', 'C', 'tourner', 'Coupe l\'arrivée du sang', 'coude outils objets', [['上', 'Au-dessus de la plaie'], ['節', 'Jamais sur l\'articulation'], ['締', 'Serrer jusqu\'à l\'arrêt du sang'], ['刻', 'Noter l\'heure de pose']]),
    e('fracture', 'urgence', '骨', 'Réaligner l\'os', 'B', 'glisser', 'Remets l\'os dans son axe', 'os avantbras outils drap', [['引', 'Tirer dans l\'axe'], ['合', 'Aligner les deux bouts'], ['緩', 'Relâcher doucement'], ['固', 'Immobiliser avec l\'attelle']]),
    e('bandage', 'urgence', '包', 'Bandage à la bonne tension', 'C', 'glisser', 'Enroule sans couper le sang', 'bras rouleau outils', [['痛', 'Douleur'], ['冷', 'Membre froid'], ['色', 'Peau qui change de couleur'], ['覚', 'Perte de sensibilité : trop serré']]),
    e('incision', 'bloc', '切', 'Inciser au scalpel', 'B', 'tracer', 'Suis la ligne, sans à-coup', 'peau instruments', [['刀', 'Scalpel : inciser seulement'], ['緩', 'Geste lent et fluide'], ['均', 'Vitesse régulière'], ['精', 'Précision avant vitesse']]),
    e('ecarteur', 'bloc', '開', 'Poser l\'écarteur', 'B', 'glisser', 'Ouvre le champ sans déchirer', 'peau outils', [['直', 'Perpendiculaire à la plaie'], ['中', 'Bien réparti sur la berge'], ['緩', 'Tirer progressivement'], ['色', 'Berge blanche : trop de tension']]),
    e('eclat', 'bloc', '摘', 'Retirer l\'éclat de kunai', 'A', 'glisser', 'Ressors-le par où il est entré', 'peau instruments outils objets main', [['鉗', 'Pince : tenir sans écraser'], ['軸', 'Retirer dans l\'axe d\'entrée'], ['止', 'Comprimer dès que ça saigne'], ['精', 'Précision avant vitesse']]),
    e('tissus', 'bloc', '鋏', 'Couper les tissus morts', 'A', 'tracer', 'Enlève le mort, garde le vivant', 'peau instruments outils', [['鋏', 'Ciseaux : tissus ouverts ou morts'], ['黒', 'Noir et sec : mort'], ['赤', 'Rouge et saignant : vivant'], ['縁', 'Couper au plus près du bord']]),
    e('suture', 'bloc', '縫', 'Points de suture', 'B', 'glisser', 'Referme la plaie point par point', 'peau instruments outils', [['直', 'Perpendiculaire à la plaie'], ['対', 'Même distance des deux côtés'], ['等', 'Points régulièrement espacés'], ['緩', 'Rapprocher sans étrangler']]),
    e('plateau', 'soin', '整', 'Préparer le plateau', 'D', 'glisser', 'Range chaque instrument à sa place', 'comptoir instruments objets outils', [['手', 'Purifier ses mains'], ['清', 'Stérile sur le plateau'], ['煮', 'Souillé à la stérilisation'], ['捨', 'Compresses usagées jetées']]),
    e('nettoyage', 'soin', '浄', 'Nettoyer une plaie', 'D', 'glisser', 'Désinfecte sans ramener la saleté', 'peau objets', [['中', 'Du centre vers l\'extérieur'], ['一', 'Un seul passage par compresse'], ['新', 'Compresse neuve à chaque fois'], ['乾', 'Laisser sécher']]),
    e('prise', 'soin', '採', 'Prise de sang', 'B', 'maintenir', 'Trouve la veine, puis pique', 'coude instruments objets main', [['縛', 'Poser le garrot'], ['消', 'Désinfecter'], ['刺', 'Piquer'], ['押', 'Retirer en appuyant avec la 2e compresse']]),
    e('injection', 'soin', '針', 'Doser l\'injection', 'B', 'maintenir', 'Bonne dose, sans bulle, sans brusquer', 'coude comptoir instruments objets', [['量', 'Dose exacte'], ['泡', 'Chasser l\'air'], ['角', 'Bon angle'], ['緩', 'Injecter lentement']]),
    e('douleur', 'soin', '痛', 'Calmer la douleur', 'B', 'maintenir', 'Choisis la méthode, puis applique-la', 'peau coude bras objets instruments outils main rouleau', [['薬', 'Chronique ou post-op : sédatif naturel'], ['圧', 'Terrain, urgence vitale : points de pression'], ['針', 'Chirurgie lourde : sédatif médicamenteux'], ['観', 'Observer avant de choisir']]),
    e('centrifugeuse', 'labo', '遠', 'La centrifugeuse', 'C', 'maintenir', 'Équilibre, lance, sépare le sang', 'labo comptoir rotor objets', [['黄', 'Plasma au-dessus'], ['白', 'Globules blancs et plaquettes au milieu'], ['赤', 'Globules rouges au fond'], ['衡', 'Toujours équilibrer les tubes']]),
    e('groupes', 'labo', '型', 'Groupes sanguins', 'B', 'glisser', 'Lis les réactions et classe les tubes', 'labo objets', [['A', 'Amas avec l\'anti-A'], ['B', 'Amas avec l\'anti-B'], ['AB', 'Amas avec les deux'], ['O', 'Aucun amas']]),
    e('banque', 'labo', '輸', 'La banque du sang', 'A', 'glisser', 'Transfuse tout le monde avec peu de poches', 'champ brancard objets', [['O−', 'Donne à tous : à garder'], ['AB+', 'Reçoit de tous'], ['−', 'Un négatif ne reçoit que du négatif'], ['同', 'Même groupe d\'abord']]),
    e('flux', 'chakra', '流', 'Le flux perturbé', 'B', 'taper', 'Trouve le circuit malade, rétablis-le', 'torse', [['火', 'Feu : coeur, poumons, thorax'], ['水', 'Eau : reins, vessie'], ['木', 'Bois : foie, méridiens latéraux'], ['金土', 'Métal : gros intestin. Terre : rate, abdomen']]),
    e('kaiseki', 'chakra', '解', 'Kaiseki Kenshin', 'A', 'maintenir', 'Sonde le corps, marque ce qui est grave', 'torse', [['骨', 'Fractures'], ['肉', 'Lésions musculaires'], ['内', 'Blessures internes'], ['流', 'Perturbations du réseau']]),
    e('loupe', 'chakra', '診', 'Lire les signes', 'B', 'glisser', 'Cherche les signes, puis tamponne', 'torse coude bras main objets', [['観', 'Observer'], ['識', 'Identifier'], ['考', 'Réfléchir'], ['動', 'Agir : pas de chakra classique sur un épuisement']]),
    e('triage', 'chakra', '選', 'Triage de guerre', 'S', 'glisser', 'Examine, puis pose une couleur', 'champ brancard main', [['赤', 'Critique stable : soigné en premier'], ['黄', 'Critique instable : stabilisé tout de suite'], ['緑', 'Léger : peut attendre'], ['黒', 'Non récupérable']]),
    e('chakra', 'chakra', '癒', 'Main curative', 'C', 'maintenir', 'Tiens ton chakra au bon niveau', 'peau main', [['均', 'Flux constant'], ['弱', 'Trop faible : rien ne se referme'], ['強', 'Trop fort : les tissus brûlent'], ['疲', 'Jamais sur un épuisement chakrique']]),
  ];
})();
