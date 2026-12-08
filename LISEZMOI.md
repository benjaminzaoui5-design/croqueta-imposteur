# Les jeux de La Croqueta (en ligne)

Site multijoueur : chacun joue sur son PC ou son téléphone. Six jeux en onglets : **L'Imposteur**, **Jeopardy**, **Blind test**, **Quiz rapidité** (en ligne, à plusieurs), **Foodle** et **Rapdle** (un plat et un rappeur mystères par jour, en solo).

Adresse : https://croqueta-imposteur.onrender.com

## Les fichiers

- `server.js` : le serveur (salons, codes, invitations, discussion)
- `imposteur.js`, `jeopardy.js`, `blindtest.js` : les règles de chaque jeu
- `words.js` : les paires de mots de L'Imposteur
- `questions.js` : les questions du Jeopardy (5 par thème, de 100 à 500 points)
- `tracks.js` : les morceaux du blind test (recherchés sur Deezer, extraits officiels de 30 s)
- `dishes.js` : les plats du Foodle (pays, type, ingrédient, cuisson, servi, piquant, indice)
- `index.html` : le site que voient les joueurs
- `quiz.js` et `quizq.js` : le Quiz rapidité et ses questions (avec niveau 1 à 3)
- `rappers.js` : les rappeurs du Rapdle (origine, débuts, format, style, indice, notoriété)
- `admin.html`, `store.js`, `daily.js` : la page admin et la sauvegarde de ses réglages
- `util.js` : outils (correction tolérante des réponses)

## Ajouter du contenu

- **Une paire de mots** dans `words.js` : `["Mot 1","Mot 2"]`
- **Des questions Jeopardy** dans `questions.js` : ajoutez 5 lignes `["Question ?", "Réponse"]` à la suite d'un thème (100, 200, 300, 400, 500 points), ou créez un nouveau thème. Le site pioche des questions jamais jouées dans le salon.
- **Un morceau** dans `tracks.js` :
  - Musique (Rap FR, Variété française, Hits internationaux) : `["Titre", "Artiste"]` (la recherche Deezer se fait toute seule)
  - Films, jeux, séries : `["recherche Deezer", "Nom de l'œuvre|autre nom accepté"]`
  - Astuce : testez la recherche sur deezer.com avant de l'ajouter.

- **Un plat du Foodle** dans `dishes.js` : `["Nom","Pays","Région","Type","Ingrédient","Cuisson","Servi",piquant 0 à 3,"Indice"]`, en reprenant les mêmes mots que les autres lignes. Attention : ajouter des plats change l'ordre des plats du jour à venir.

## Mettre à jour le site

1. Sur GitHub, ouvrez le dépôt, puis « Add file » → « Upload files » (ou modifiez un fichier avec le crayon).
2. Sur render.com, ouvrez le service `croqueta-imposteur`, puis **Manual Deploy** → **Deploy latest commit**.

L'offre gratuite de Render met le site en veille après 15 minutes sans joueurs : le premier visiteur attend environ 50 secondes.

## Page admin

Adresse : https://croqueta-imposteur.onrender.com/admin

Elle permet de voir et forcer les réponses du jour (Foodle, Rapdle), de désactiver un extrait ou une question, d'ajouter des réponses acceptées au blind test, de valider une réponse refusée en pleine partie et de corriger des points.

Deux variables à créer sur Render (service → Environment → Add Environment Variable) :

- `ADMIN_PASSWORD` : le mot de passe de la page admin (choisis-le long).
- `GITHUB_TOKEN` : une clé GitHub pour sauvegarder les réglages dans le fichier `admin-data.json` du dépôt. À créer sur github.com → Settings → Developer settings → Fine-grained tokens : accès au seul dépôt `croqueta-imposteur`, permission « Contents : Read and write ».

Sans `ADMIN_PASSWORD`, la page admin reste fermée. Sans `GITHUB_TOKEN`, les réglages admin s'effacent quand le serveur redémarre.

## Jeopardy : plateaux de la commu
- `boards.js` : les plateaux intégrés (JEO BY L #2, #3, Croqueta par le L, Esteban Legoat, LeoPARDY 5, JEOPARDY 6).
- Dans le salon Jeopardy, l'animateur peut coller un lien `jeopardylabs.com/play/…` et cliquer « Importer ». Le plateau est gardé (si la clé GitHub est réglée sur Render) et se supprime depuis la page admin, onglet Jeopardy.
- Plateau au hasard : réglage « Cases Casino 🎰 » (0, 1 ou 2 cases roulette).

## Devine la langue
- `lgdata.js` : le catalogue des langues (nom, niveau 1 à 3, groupe de langues proches, pays avec code ISO numérique pour la carte, locuteurs, anecdote). Ajouter une langue = ajouter une ligne, ou passer par la page admin, onglet « Devine la langue ».
- `lg.js` : le moteur (extraits, manches, points, XP, succès, classements). `langue.js` : le mode multijoueur (salons de 2 à 10).
- Audio : jeu de données FLEURS de Google (licence CC BY 4.0, réutilisation commerciale autorisée avec mention de la source), lu en direct sur Hugging Face par le serveur. Les joueurs ne voient qu'un lien anonyme (/lg/a/…), jamais le nom de la langue.
- L'albanais et le basque n'existent pas dans FLEURS : importe des extraits pour eux dans l'admin (WAV, MP3, OGG ou FLAC, 3 Mo max). Les fichiers sont rangés dans le dossier `lg-audio` du dépôt GitHub.
- Scores, XP, succès et classements sont gardés dans `admin-data.json` (même sauvegarde GitHub que le reste). Sans `GITHUB_TOKEN` sur Render, ils sont effacés à chaque redémarrage du serveur.
- Les joueurs sont reconnus par leur navigateur (pas de compte) : en changeant de navigateur, on repart de zéro.

## Son (Croqueta Audio Engine)

- `audio.js` : moteur audio commun (Web Audio API). Bus séparés (général, musiques, ambiance, bruitages, interface, voix), fondus, anti-doublons, priorité aux extraits à deviner, chargement des sons d'un jeu seulement quand on l'ouvre, cache navigateur. Le manifeste des sons est intégré au fichier.
- `sons.js` : direction sonore. Réglages (bouton haut-parleur = muet, bouton curseurs = menu du son), ambiance de chaque écran, et bruitages déclenchés par l'état réel des parties (une seule fois par événement).
- `sons/` : 116 fichiers MP3 (7,8 Mo au total, ~0,4 à 1,7 Mo par jeu). Origines et licences dans `sons/CREDITS.txt` : créations originales + bruitages Kenney (CC0).
- Pendant un extrait de Blind test ou de Devine la langue, la musique se coupe et les bruitages se taisent automatiquement.

## L'Imposteur : base de mots et dernière chance

- `mots-imposteur.txt` : 649 associations validées (14 catégories, 3 difficultés). Une ligne = mot A | mot B | sous-catégorie | difficulté | proximité | indices communs | différence. Variantes acceptées après « = ».
- `imposteur-mots.js` : tirage (catégories multiples, mode aléatoire, pas de répétition dans un salon, sens tiré au hasard), validation de la dernière chance côté serveur, avis et statistiques.
- Admin → onglet « Imposteur » : statistiques, avis des joueurs, désactiver ou corriger une association (gardé dans admin-data.json, le fichier de base n'est pas modifié).
