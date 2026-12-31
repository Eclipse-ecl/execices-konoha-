# Exercices médicaux de Konoha

24 exercices pratiques pour la section médicale (serveur Konoha Zenkai). On apprend les protocoles en faisant les gestes, à la souris ou au doigt.

## Ouvrir le site

Double-clique sur `index.html`. Rien à installer.

## Site en ligne

GitHub Pages est déjà activé sur ce dépôt : chaque envoi sur la branche par défaut met le site à jour en une ou deux minutes. L'adresse est dans **Settings > Pages**.

## Scores en ligne avec Supabase

Le SQL est déjà installé dans le projet Supabase relié au jeu, et l'adresse du projet est dans `js/scores.js`. Rien à faire.

Pour changer de projet : dans Supabase, ouvre **SQL Editor**, colle tout le contenu de `supabase/01-scores.sql`, puis **Run**. Remplace ensuite les deux lignes en haut de `js/scores.js`.

Sans réseau, les scores restent dans le navigateur et le jeu marche normalement. Les tables commencent toutes par `exo_`, donc elles ne touchent pas au reste du projet. N'active pas les connexions anonymes de Supabase pour ce jeu, il n'en a pas besoin.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | le tableau des missions |
| `exercice.html` | la page commune à tous les exercices (`exercice.html?e=suture`) |
| `exercices/` | un fichier par exercice |
| `js/catalogue.js` | la liste des exercices : nom, difficulté, règle à retenir |
| `js/scores.js` | scores, records, réglages et Supabase |
| `js/moteur.js`, `js/soin.js`, `js/rendu.js`, `js/son.js` | moteur de jeu, instruments, sang et peau, sons |
| `images/` | dessins du jeu, et `images/fiches/` pour les vignettes de l'accueil |

Pour ajouter un exercice : une ligne dans `js/catalogue.js`, un fichier dans `exercices/`, une vignette dans `images/fiches/`, et une ligne dans la liste du SQL.

## Notes et rangs

S à partir de 920 points, A à 800, B à 650, C à 480, D en dessous. Le mode expert s'ouvre avec un rang A : moins de temps, plus d'étapes et aucune jauge d'aide.
