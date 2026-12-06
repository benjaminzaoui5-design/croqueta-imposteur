# L'Imposteur — La Croqueta (version en ligne)

Chaque joueur joue sur son propre PC ou téléphone. On crée un salon, on partage le code ou le lien, et la partie se joue en direct.

## Contenu du dossier

- `server.js` : le serveur de parties (salons, tours, votes, discussion)
- `words.js` : la liste de mots (154 paires pop culture + classiques). Ajoutez vos paires ici.
- `index.html` : le site que voient les joueurs
- `package.json` : les dépendances

## Mettre le site en ligne gratuitement (Render)

1. **Créer un compte GitHub** sur github.com (gratuit).
2. **Créer un dépôt** : bouton « New repository », nom `croqueta-imposteur`, puis « uploading an existing file » et glissez tout le contenu du dossier (sauf `node_modules` s'il existe). Validez avec « Commit changes ».
3. **Créer un compte Render** sur render.com avec « Sign in with GitHub ».
4. Dans Render : **New → Web Service**, choisissez le dépôt `croqueta-imposteur`.
5. Réglages :
   - Runtime : `Node`
   - Build Command : `npm install`
   - Start Command : `npm start`
   - Instance Type : `Free`
6. Cliquez **Create Web Service**. Après 2 à 3 minutes, Render donne une adresse du type `https://croqueta-imposteur.onrender.com`. C'est votre site.

Bon à savoir sur l'offre gratuite de Render : le serveur s'endort après environ 15 minutes sans joueurs. Le premier qui ouvre le site attend alors une trentaine de secondes, puis tout repart normalement. Les salons en cours sont perdus si le serveur redémarre.

## Tester sur votre PC avant

Installez Node.js (nodejs.org, version LTS), ouvrez un terminal dans le dossier puis :

```
npm install
npm start
```

Ouvrez http://localhost:3000 dans plusieurs onglets pour simuler plusieurs joueurs.

## Ajouter des mots

Dans `words.js`, ajoutez une ligne `["Mot 1","Mot 2"]` dans le thème voulu, ou créez un thème :

```
"Croqueta":[["Kameto","Zidane"],["Valorant","Laser game"]],
```

Pour qu'un nouveau thème fasse partie de « Pop culture (tout) », ajoutez son nom dans la liste `POP` en bas du fichier. Après modification sur GitHub, Render remet le site à jour tout seul.

## Comment on joue

- **Rejoindre une partie** : vous place dans un salon public ouvert, ou en crée un.
- **Créer une partie privée** : donne un code de 4 lettres et un lien d'invitation à copier.
- L'hôte règle le thème, le nombre de tours (1 à 5), le temps par mot et la visibilité, puis lance la partie (3 joueurs minimum, 12 maximum).
- Chacun voit son mot en haut de l'écran. À son tour, il écrit un mot. Tous les mots s'affichent dans le tableau.
- Ensuite tout le monde vote. L'imposteur gagne s'il n'est pas le plus voté (égalité en tête = victoire de l'imposteur).
- Un joueur qui perd la connexion revient dans sa partie en rouvrant le site.
