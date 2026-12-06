// Jeopardy : chaque thème a 5 questions, de 100 à 500 points. [question, réponse]
const JEOPARDY = {
  "Jeux vidéo": [
    ["Quel plombier moustachu est la mascotte de Nintendo ?", "Mario"],
    ["Dans quel jeu de Mojang construit-on un monde avec des blocs ?", "Minecraft"],
    ["Comment s'appelle la princesse que Link doit souvent sauver ?", "Zelda"],
    ["Quel éditeur français est derrière la série Assassin's Creed ?", "Ubisoft"],
    ["En quelle année la première PlayStation est-elle sortie en Europe ?", "1995"]
  ],
  "Cinéma": [
    ["Quel film de James Cameron raconte le naufrage d'un paquebot en 1912 ?", "Titanic"],
    ["Quel jeune sorcier porte une cicatrice en forme d'éclair ?", "Harry Potter"],
    ["Comment s'appelle le lionceau héros du Roi Lion ?", "Simba"],
    ["Qui a réalisé Pulp Fiction ?", "Quentin Tarantino"],
    ["Quel film coréen de Bong Joon-ho a reçu l'Oscar du meilleur film en 2020 ?", "Parasite"]
  ],
  "Séries": [
    ["Dans quelle série des braqueurs portent des masques de Dalí ?", "La Casa de Papel"],
    ["Dans quelle petite ville se déroule Stranger Things ?", "Hawkins"],
    ["Quel professeur de chimie est le héros de Breaking Bad ?", "Walter White"],
    ["Combien de saisons compte Game of Thrones ?", "8"],
    ["Comment s'appelle le café où se retrouvent les personnages de Friends ?", "Central Perk"]
  ],
  "Musique": [
    ["Quel chanteur belge a sorti « Alors on danse » ?", "Stromae"],
    ["De quel pays vient le groupe BTS ?", "Corée du Sud"],
    ["Quel rappeur marseillais a réuni des dizaines d'artistes sur « 13'Organisé » ?", "Jul"],
    ["Quel duo français jouait avec des casques de robots ?", "Daft Punk"],
    ["Quel album de Michael Jackson sorti en 1982 est le plus vendu de l'histoire ?", "Thriller"]
  ],
  "Manga & anime": [
    ["Quel ninja blond rêve de devenir Hokage ?", "Naruto"],
    ["Quel pirate au chapeau de paille veut devenir le roi des pirates ?", "Luffy"],
    ["Que faut-il réunir pour invoquer Shenron dans Dragon Ball ?", "Les 7 Dragon Balls (boules de cristal)"],
    ["Dans Death Note, comment s'appelle le shinigami qui accompagne Light ?", "Ryuk"],
    ["Quel studio japonais a produit Le Voyage de Chihiro ?", "Studio Ghibli"]
  ],
  "Sport": [
    ["Combien de joueurs une équipe de football a-t-elle sur le terrain ?", "11"],
    ["Quelle ville a accueilli les Jeux olympiques d'été 2024 ?", "Paris"],
    ["Quel club Kylian Mbappé a-t-il rejoint en 2024 ?", "Real Madrid"],
    ["Combien de Coupes du monde de football l'équipe de France masculine a-t-elle gagnées ?", "2 (1998 et 2018)"],
    ["Quel joueur détient le record de victoires à Roland-Garros ?", "Rafael Nadal"]
  ],
  "Internet & streaming": [
    ["Quel réseau social a pour logo un fantôme jaune ?", "Snapchat"],
    ["Quelle plateforme de streaming en direct appartient à Amazon ?", "Twitch"],
    ["Quel événement caritatif de streamers français a été créé par ZeratoR ?", "Le ZEvent"],
    ["Quel youtubeur français a gravi l'Everest pour son film Kaizen ?", "Inoxtag"],
    ["En quelle année YouTube a-t-il été créé ?", "2005"]
  ],
  "Culture G": [
    ["Quelle est la capitale de l'Espagne ?", "Madrid"],
    ["Combien de côtés a un hexagone ?", "6"],
    ["Quelle planète est surnommée la planète rouge ?", "Mars"],
    ["Qui a peint La Joconde ?", "Léonard de Vinci"],
    ["Quel est le plus long fleuve de France ?", "La Loire"]
  ],
  "Bouffe": [
    ["De quel pays vient la pizza ?", "Italie"],
    ["Quel fruit est l'ingrédient principal du guacamole ?", "L'avocat"],
    ["Comment dit-on « croquette » en espagnol ?", "Croqueta"],
    ["Dans quel pays les ramen sont-ils devenus un plat national ?", "Japon"],
    ["Quelle ville française a donné son nom à une célèbre moutarde ?", "Dijon"]
  ],
  "Géographie": [
    ["Quel est le plus grand océan du monde ?", "Le Pacifique"],
    ["Dans quel pays se trouve la tour de Pise ?", "Italie"],
    ["Quelle est la capitale du Japon ?", "Tokyo"],
    ["Quel est le plus haut sommet du monde ?", "L'Everest"],
    ["Quel pays est le plus peuplé du monde depuis 2023 ?", "L'Inde"]
  ],
  "Dessins animés": [
    ["Quelle éponge vit dans un ananas sous la mer ?", "Bob l'éponge"],
    ["Comment s'appelle la famille jaune de Springfield ?", "Les Simpson"],
    ["Quel chat chasse les cafards Joey, Marky et Dee Dee ?", "Oggy"],
    ["Dans Code Lyoko, comment s'appelle le programme ennemi ?", "XANA"],
    ["Quel studio a créé Toy Story, premier long métrage entièrement en images de synthèse ?", "Pixar"]
  ]
};
module.exports = { JEOPARDY };
