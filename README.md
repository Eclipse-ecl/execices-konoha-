# Exercices médicaux de Konoha

38 exercices pratiques (24 gestes et 14 mises en situation) pour la section médicale (serveur Konoha Zenkai). On apprend les protocoles en faisant les gestes, à la souris ou au doigt.

## Ouvrir le site

Double-clique sur `index.html`. Rien à installer.

## Site en ligne

GitHub Pages est déjà activé sur ce dépôt : chaque envoi sur la branche par défaut met le site à jour en une ou deux minutes. L'adresse est dans **Settings > Pages**.

## Scores en ligne avec Supabase

Le SQL est déjà installé dans le projet Supabase relié au jeu, et l'adresse du projet est dans `js/scores.js`. Rien à faire.

Pour changer de projet : dans Supabase, ouvre **SQL Editor**, colle tout le contenu de `supabase/01-scores.sql`, puis **Run**. Remplace ensuite les deux lignes en haut de `js/scores.js`.

Pour choisir le code de la page Gérance dans un nouveau projet, lance une fois dans SQL Editor `select public.exo_gerance_definir('ton code');` (10 caractères au moins). Ne l'écris jamais dans un fichier du site.

Sans réseau, le jeu marche normalement : les parties attendent dans le navigateur et partent à la prochaine visite. Les tables commencent toutes par `exo_`, donc elles ne touchent pas au reste du projet. N'active pas les connexions anonymes de Supabase pour ce jeu, il n'en a pas besoin.

## Prénom et nom

À l'ouverture du site, chaque personne entre une seule fois le prénom et le nom de son personnage. Ils sont visibles par tout le monde dans le classement. Le nom désigne la personne : en entrant le même sur un PC, une tablette et un téléphone, on retrouve partout les mêmes résultats, et une seule ligne dans le classement. Majuscules et accents ne comptent pas. Il n'y a pas de mot de passe, donc quelqu'un qui entre le nom d'un autre joue à sa place ; la gérance peut supprimer ces tentatives. Si une personne a été inscrite sous deux orthographes, la gérance peut réunir ses fiches.

## Classement et gérance

`classement.html` montre à tous le niveau et les réussites de chacun, en général ou pour un exercice. Un rang D rapporte 1 point, un S en rapporte 5, en normal et en expert. Un niveau tous les 12 points, jusqu'au niveau 30.

`gerance.html` demande un code. On y voit toutes les parties et les erreurs de chaque personne, les exercices les plus ratés, et on peut supprimer des tentatives, renommer, réunir, effacer tous les scores ou supprimer quelqu'un. L'accès dure 12 heures. Le code se change depuis la page.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | le tableau des missions |
| `exercice.html` | la page commune à tous les exercices (`exercice.html?e=suture`) |
| `classement.html`, `gerance.html` | le classement et la gérance |
| `exercices/` | un fichier par exercice |
| `js/catalogue.js` | la liste des exercices : nom, difficulté, règle à retenir |
| `js/explications.js` | les explications affichées avant chaque exercice et avec le bouton « ? » |
| `js/scores.js` | joueurs, scores, records, réglages et Supabase |
| `js/moteur.js`, `js/soin.js`, `js/rendu.js`, `js/son.js` | moteur de jeu, instruments, sang et peau, sons |
| `js/situation.js` | le déroulé commun des mises en situation : examen, premiers soins, transport, Kaiseki, préparation, opération, rangement |
| `js/blessures.js` | les blessures, chacune avec ses signes, ses soins, ses pièges et son opération ; une mission en réunit une ou plusieurs |
| `js/gestes.js`, `js/schemas.js`, `js/corps.js` | gestes, cartes dessinées et anatomie des mises en situation |
| `images/` | dessins du jeu, et `images/fiches/` pour les vignettes de l'accueil |

Pour ajouter un exercice : une ligne dans `js/catalogue.js`, un fichier dans `exercices/`, ses explications dans `js/explications.js`, une vignette dans `images/fiches/`, et une ligne dans la liste du SQL.

Pour ajouter une mise en situation : décrire la blessure dans `js/blessures.js`, puis créer un fichier court dans `exercices/` qui dit quelles blessures tirer (voir `exercices/chute.js`).

## Notes et rangs

S à partir de 920 points, A à 800, B à 650, C à 480, D en dessous. Le mode normal explique chaque erreur sur le moment et pardonne davantage. Le mode expert s'ouvre avec un rang A : moins de temps, plus d'étapes et aucune aide.
