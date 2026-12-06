# Les jeux de La Croqueta (en ligne)

Site multijoueur : chacun joue sur son PC ou son téléphone. Quatre jeux en onglets : **L'Imposteur**, **Jeopardy**, **Blind test** et **Foodle** (un plat mystère par jour, en solo).

Adresse : https://croqueta-imposteur.onrender.com

## Les fichiers

- `server.js` : le serveur (salons, codes, invitations, discussion)
- `imposteur.js`, `jeopardy.js`, `blindtest.js` : les règles de chaque jeu
- `words.js` : les paires de mots de L'Imposteur
- `questions.js` : les questions du Jeopardy (5 par thème, de 100 à 500 points)
- `tracks.js` : les morceaux du blind test (recherchés sur Deezer, extraits officiels de 30 s)
- `dishes.js` : les plats du Foodle (pays, type, ingrédient, cuisson, servi, piquant, indice)
- `index.html` : le site que voient les joueurs
- `util.js` : outils (correction tolérante des réponses)

## Ajouter du contenu

- **Une paire de mots** dans `words.js` : `["Mot 1","Mot 2"]`
- **Un thème Jeopardy** dans `questions.js` : un nom de thème et 5 lignes `["Question ?", "Réponse"]`, de la plus facile à la plus dure.
- **Un morceau** dans `tracks.js` :
  - Musique : `["recherche Deezer", "Titre", "Artiste"]`
  - Films, jeux, séries : `["recherche Deezer", "Nom de l'œuvre|autre nom accepté"]`
  - Astuce : testez la recherche sur deezer.com avant de l'ajouter.

- **Un plat du Foodle** dans `dishes.js` : `["Nom","Pays","Région","Type","Ingrédient","Cuisson","Servi",piquant 0 à 3,"Indice"]`, en reprenant les mêmes mots que les autres lignes. Attention : ajouter des plats change l'ordre des plats du jour à venir.

## Mettre à jour le site

1. Sur GitHub, ouvrez le dépôt, puis « Add file » → « Upload files » (ou modifiez un fichier avec le crayon).
2. Sur render.com, ouvrez le service `croqueta-imposteur`, puis **Manual Deploy** → **Deploy latest commit**.

L'offre gratuite de Render met le site en veille après 15 minutes sans joueurs : le premier visiteur attend environ 50 secondes.
