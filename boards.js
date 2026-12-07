// Plateaux Jeopardy de la commu (importés de JeopardyLabs). Format : { id, name, cats:[{ name, qs:[{ q, a, qi:[images question], ai:[images réponse] }] x5 }] }
const BOARDS = [
 {
  "id": "leo2",
  "name": "JEO BY L #2",
  "cats": [
   {
    "name": "Colonization",
    "qs": [
     {
      "q": "Qui s'est fait voler un colon par le GOAT (Léo) lors d'une partie de Civilization VI ?",
      "a": "Mathis",
      "qi": [
       "https://www.nintendo.com/eu/media/images/10_share_images/games_15/nintendo_switch_4/H2x1_NSwitch_SidMeiersCivilizationVI_image1600w.jpg"
      ],
      "ai": [
       "https://www.sofoot.com/convert/LzIwMjMvMDcvMDYxMzM5MTAvSWNvbl9EU0NfMDM0Mi0xNDAweDkzMy5qcGc/image/mercato-ligue-1-ludovic-blas-du-fc-nantes-au-stade-rennais.jpg"
      ]
     },
     {
      "q": "Avant d'être canadien puis américain, quelle était la première nationalité d'Elon Musk ?",
      "a": "Sud-Africain",
      "qi": [
       "https://img.lemde.fr/2025/01/21/0/0/2796/1797/664/0/75/0/79d588d_sirius-fs-upload-1-nfsjp9r1rm0k-1737456996920-325038.jpg"
      ],
      "ai": [
       "https://content.imageresizer.com/images/memes/Elon-Musk-Weed-meme-9.jpg"
      ]
     },
     {
      "q": "Comment s'appelle le peuple autochtone néo-calédonien ?",
      "a": "Les Kanaks",
      "qi": [
       "https://blog.culturiles.com/wp-content/uploads/2019/04/5.jpg"
      ],
      "ai": [
       "https://www.lyonmag.com/media/images/thumb/870x489_664e369acf18e-gnblg-eakaa42mz.webp"
      ]
     },
     {
      "q": "Quel est la taille d'un colon humain ?",
      "a": "Entre 1.50m et 2m",
      "qi": [
       "https://cdn.futura-sciences.com/buildsv6/images/largeoriginal/7/7/d/77d7587a29_50035488_colon-healthallrefer.jpg"
      ],
      "ai": [
       "https://le-voisin-farceur.com/cdn/shop/products/faux-caca-bebe_600x.png?v=1652043797"
      ]
     },
     {
      "q": "Après l'empire britannique, quel empire fut le plus vaste du monde ?",
      "a": "L'empire mongol",
      "qi": [
       "https://fr.web.img6.acsta.net/pictures/21/08/13/15/47/1999795.jpg"
      ],
      "ai": [
       "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Pinedap.JPG/640px-Pinedap.JPG"
      ]
     }
    ]
   },
   {
    "name": "Queue et boules",
    "qs": [
     {
      "q": "Quel sport pratique la goat coréenne Seo Seoa ?",
      "a": "Le billard (évidemment)",
      "qi": [
       "https://philboxing.com/news/pix/seoa.wins.230227.300w.jpg"
      ],
      "ai": [
       "https://www.wowkorea.live/img/Profile/People/0/4554/2580_640.webp"
      ]
     },
     {
      "q": "De combien de testicules dispose le tricheur Lance Armstrong ?",
      "a": "1",
      "qi": [
       "https://static01.nyt.com/images/2011/02/17/sports/YCYCLING/YCYCLING-jumbo.jpg?quality=75&auto=webp&disable=upscale"
      ],
      "ai": [
       "https://lh3.googleusercontent.com/proxy/BkioizbskEkwZbvwq-03CLRtJSop3CURP--qOV0FA0GA6aEh9xSp3hKPIUsAfPLMb4iQVmFL9mCNtjqO9trx_4q6Pj7VmmqmQ_ENQ_bgpllXNlE"
      ]
     },
     {
      "q": "Combien pèse (en kg) cette boule de bowling floqué du numéro 10 ?",
      "a": "4.54 kg.\n4/5kg réponses acceptés.",
      "qi": [
       "https://shop.switchbowling.fr/img/p/1/3/13-large_default.jpg"
      ],
      "ai": [
       "https://i.ytimg.com/vi/HGnW43ydYlI/hqdefault.jpg"
      ]
     },
     {
      "q": "Quel animal à la plus longue queue du monde ?",
      "a": "La Girafe",
      "qi": [
       "https://upload.wikimedia.org/wikipedia/commons/e/ea/Who_is_the_Cutest%3F.jpg"
      ],
      "ai": [
       "https://img.freepik.com/photos-premium/girafe-long-cou-queue-noire_900101-27543.jpg"
      ]
     },
     {
      "q": "Combien de personnes se sont réunis le 27/08/2023 pour faire la plus grande queue leu leu du monde ? (à 500 près).",
      "a": "1710",
      "qi": [
       "https://media.ouest-france.fr/v1/pictures/MjAyMzA4Yjk1Y2VlNWM3ZGY3ZWFjNzRhOWZiYTMxZmI0MmU3YzM?width=630&height=354&focuspoint=50%2C25&cropresize=1&client_id=bpeditorial&sign=836895117b9b89f04f532ab31bd244afdc2ad42bacf1f1d6c1e3fc3ebede5c37"
      ],
      "ai": [
       "https://static.lpnt.fr//images/2023/07/15/24751917lpw-24752031-article-queue-leu-leu-record-du-monde-jpg_9654335.jpg"
      ]
     }
    ]
   },
   {
    "name": "N'oubliez pas les lyrics",
    "qs": [
     {
      "q": "Complète le vers de ce poème :\nFrère si je sors la AK ......",
      "a": "Frère si je sors la AK, je sais qu'ils feront tous caca",
      "qi": [
       "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJaup6jAAYovM1oqNj2QLpptsW8rBbwXR6Dw&s"
      ],
      "ai": [
       "https://farceetattrape-shop.com/cdn/shop/products/14_175_3_1ed8d698-651e-4175-bfed-46e739a8fbf0_1280x.jpg?v=1589477049"
      ]
     },
     {
      "q": "Complète cette phrase classique du rap français :\nQui peut prétendre faire du rap .......",
      "a": "Qui peut prétendre faire du rap sans prendre position",
      "qi": [
       "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSTaoNqK-Q9Iir6gE8DryKAIZhn-XGK6eC4kg&s"
      ],
      "ai": [
       "https://www.abcdrduson.com/wp-content/uploads/2002/04/Arsenik.jpg"
      ]
     },
     {
      "q": "Si j’devais choisir entre tout ce biff et toutes ces bitchs\nJe prendrais ............",
      "a": "Si j’devais choisir entre tout ce biff et toutes ces bitchs\nJe prendrais le gros chèque, parce que l’oseille est la plus bonne des schnecks",
      "qi": [
       "https://pbs.twimg.com/media/EXrcO7LWoAEiOS8.jpg"
      ],
      "ai": [
       "https://images7.memedroid.com/images/UPLOADED118/558de767c102d.jpeg"
      ]
     },
     {
      "q": "Complète cette phrase de B2O :\nC'est pas la rue mais l'être humain qui m'attriste\nComment leur faire confiance, .........",
      "a": "C'est pas la rue mais l'être humain qui m'attriste\nComment leur faire confiance, ils ont tué le Christ",
      "qi": [
       "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQPIgLEsZLDumhbPnDuu52Zxxi6XVRti4PTg&s"
      ],
      "ai": [
       "https://lh3.googleusercontent.com/proxy/zzvz6PU1Lpygw6LVDphTH5aYTqIAxBoXa5gi2lYIBXWE1k1YAtR_tQemzKgjX1PI15Lbd7JJE1-oqyg7NanlZX2G1eW-u8nipyAvO9nzdhspq5XTtQ3iSskPgg"
      ]
     },
     {
      "q": "Aucun d'nous retournera sa veste, pas d'veste réversible, Phaal fait et persiste\nÀ la fois brillant et flottant, .......",
      "a": "Aucun d'nous retournera sa veste, pas d'veste réversible, Phaal fait et persiste\nÀ la fois brillant et flottant, j'suis l'averse et l'éclaircie",
      "qi": [
       "https://www.rapcity.fr/wp-content/uploads/2020/01/alpha-wann-punchlines.jpg"
      ],
      "ai": [
       "https://cdn-www.konbini.com/files/2012/07/alpha-wann-les-pensees-de-phaal.jpg?width=3840&quality=75&format=webp"
      ]
     }
    ]
   },
   {
    "name": "L'histoire de la Croqueta",
    "qs": [
     {
      "q": "Quel est le bodycount de Mathis ?",
      "a": "",
      "qi": [
       "https://lesjolismoments.com/wp-content/uploads/2019/04/Elisa-WEB1(pp_w768_h511).jpg"
      ],
      "ai": [
       "https://correcteurs.blog.lemonde.fr/files/2014/01/index.jpg"
      ]
     },
     {
      "q": "Quel est le nom du mentaliste rencontré sur Among Us ?",
      "a": "Ben O'Ricard",
      "qi": [
       "https://w0.peakpx.com/wallpaper/424/542/HD-wallpaper-sad-impostor-among-us-meme.jpg"
      ],
      "ai": [
       "https://img-3.journaldesfemmes.fr/Gj89g8i9bTn_5h_5xIfDeW9fdRA=/1500x/smart/e715e1296d5d4acca6bcb72c2ad050e4/ccmcms-jdf/39945075.jpg"
      ]
     },
     {
      "q": "A qui doit-on le nom du discord \"La Croqueta\" ?",
      "a": "Nathan",
      "qi": [
       "https://twinfinite.net/wp-content/uploads/2022/09/How-To-Do-the-La-Croqueta-in-FIFA-23-2.jpg"
      ],
      "ai": [
       "https://preview.redd.it/c58t0mq7l2c71.jpg?width=640&crop=smart&auto=webp&s=70627b24343ab42ece9182c6d844404c80729a95"
      ]
     },
     {
      "q": "Quel était le pseudo de Lucas dans son équipe Ax_P ?",
      "a": "Ax_P_Pr3d4toR",
      "qi": [
       "https://i0.wp.com/www.toysandgeek.fr/images/2014/03/South-Park-No-Life-Geek.jpg"
      ],
      "ai": [
       "https://cs2.gtaall.eu/screenshots/d4861/2015-07/original/1ffde56a61c0a9c4e528904bb853f095a07baa8f/278717-GTA5-2015-07-17-14-45-27-58.jpg"
      ]
     },
     {
      "q": "Combien de ballons de vibranium a remporté Shaka Koko ?",
      "a": "55",
      "qi": [
       "https://storage.googleapis.com/lcdn-products/4/3/1/8/9/0/431890-large_default.webp"
      ],
      "ai": [
       "https://www.sofoot.com/convert/aHR0cHM6Ly9zb2Zvb3QuczMuZXUtY2VudHJhbC0xLmFtYXpvbmF3cy5jb20vbGVnYWN5L0lNRy9zb2Zvb3RfYXJ0aWNsZXMvbG9nb180NTE5NjYuanBn/image/tplaka-la-premiere-panthere-noire-en-partenariat-avec-disney-black-panther.jpg"
      ]
     }
    ]
   },
   {
    "name": "Footballeurs Internationaux Français",
    "qs": [
     {
      "q": "Qui est ce footballeur ?Parcours junior• 1993-1998 : US Fontenay\n• 1998-2001 : CO Vincennes\n• 2001-2002 : US Créteil\n• 2000-2003 : INF Clairefontaine\n• 2003-2004 : ESTAC Troyes\nParcours senior ⚽AnnéesClubMatchs (Buts)Total\n699 (50)2004-2007ESTAC Troyes69 (4)2007-2011AS Saint-Étienne154 (3)2011-2017Paris Saint-Germain295 (33)2017-2020Juventus FC133 (8)2020-2022Inter Miami CF48 (2)Sélections en équipe nationale 🇫🇷AnnéesÉquipeMatchs (Buts)2004-2005France -18 ans9 (0)2005-2006France -19 ans9 (0)2006-2009France Espoirs16 (1)2010-2019France84 (9)",
      "a": "M'sieur Blaise Matuidi",
      "qi": [],
      "ai": [
       "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Blaise_Matuidi_World_Cup_Trophy.jpg/280px-Blaise_Matuidi_World_Cup_Trophy.jpg"
      ]
     },
     {
      "q": "AnnéesClubMatchs (Buts)1998-1999Marsala24 (3)1999-2000Monza3 (0)2000-2002Nice40 (1)2002-2006Monaco120 (2)2006-2014Manchester United273 (7)2014-2017Juventus53 (2)2017Marseille10 (0)2018West Ham5 (0)",
      "a": "Patrice Evra",
      "qi": [],
      "ai": [
       "https://www.francetvinfo.fr/pictures/7O1p0VolM2EEBgrQ_yqffHea5F4/1200x900/2017/11/03/php0ejRMv_1.jpg"
      ]
     },
     {
      "q": "AnnéesClubMatchs (Buts)2010-2014AJ Auxerre51 (16)2014-2017Stade Rennais82 (18)2017-2019VfL Wolfsburg15 (0)2018-2019Saint-Étienne (prêt)9 (0)2019-2020Kayserispor3 (0)2020-2021Guingamp4 (0)",
      "a": "Paul-Georges Ntep",
      "qi": [],
      "ai": [
       "https://img.20mn.fr/luD2J6yVSCSKZwFvcKtMyQ/1444x920_capture-ecran-ntep"
      ]
     },
     {
      "q": "AnnéesClubMatchs (Buts)1993-1998Le Havre146 (7)1998-2001Lyon99 (11)2001-2002Bordeaux32 (1)2002-2004Lyon63 (4)2004-2005Milan AC11 (0)2005-2006Paris Saint-Germain42 (2)2006-2007Livourne3 (0)",
      "a": "Vikash Dhorasoo",
      "qi": [],
      "ai": [
       "https://pokerdb.thehendonmob.com/pictures/Vikash%20Dhorasoo_1593.jpg"
      ]
     },
     {
      "q": "AnnéesClubMatchs (Buts)2013-2014Grenoble27 (0)2014-2017Auxerre81 (0)2017-2019Montpellier67 (2)2019-2024Monaco140 (3)",
      "a": "Ruben Aguilar",
      "qi": [],
      "ai": [
       "https://ratings-images-prod.pulse.ea.com/FC25/full/player-shields/fr/223597.png?width=265"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "leo3",
  "name": "JEO BY L #3",
  "cats": [
   {
    "name": "Non moi je suis coach",
    "qs": [
     {
      "q": "Qui était le capitaine de l'Equipe de France victorieuse en 1998 ?",
      "a": "DD",
      "qi": [],
      "ai": [
       "https://www.leparisien.fr/resizer/Gp2E3ti82kMNIoYJAjlAZj99mMo=/932x582/cloudfront-eu-central-1.images.arcpublishing.com/leparisien/DDI7IAYYPVGYHH2JMBDNUAJFEE.jpg"
      ]
     },
     {
      "q": "Quel entraineur a emmené le PSG en finale de la ligue des champions en 2020 ?",
      "a": "Thomas Tuchel",
      "qi": [],
      "ai": [
       "https://ultimodiez.fr/wp-content/uploads/2020/12/PSG-La-conference-de-presse-de-Thomas-Tuchel-en-direct-1024x728.png"
      ]
     },
     {
      "q": "Quel coach qui bat sa femme est connu pour :\nOuuuuui, Good Job, Ouuuui",
      "a": "Fernand Lopez",
      "qi": [],
      "ai": [
       "https://resize.programme-television.org/original/var/premiere/storage/images/news/sport/sports-de-combat/j-ai-perdu-connaissance-a-deux-reprises-l-ex-femme-fernand-lopez-sort-du-silence-sur-les-violences-conjugales-4717513/101952584-1-fre-FR/J-ai-perdu-connaissance-a-deux-reprises-l-ex-femme-Fernand-Lopez-sort-du-silence-sur-les-violences-conjugales.jpg"
      ]
     },
     {
      "q": "Combien de vues sur YouTube comptabilise la chanson Le Coach de Soprano ? (à 50M près)",
      "a": "332M",
      "qi": [],
      "ai": [
       "https://i.ytimg.com/vi/xZcMaIyzxUY/maxresdefault.jpg"
      ]
     },
     {
      "q": "Quel ex joueur professionnel d'Hearthstone était réputé pour faire durer son tour jusqu'à la fin de la corde ?",
      "a": "Lifecoach",
      "qi": [],
      "ai": [
       "https://external-preview.redd.it/GxUiDaYQpAqf4Hoo1mLfXFX_rfuTfOIFrI2o8-p_LOc.jpg?width=640&crop=smart&auto=webp&s=da334abe8e8021770fc9a6f6d9f969fc1bd8d754"
      ]
     }
    ]
   },
   {
    "name": "Sectes et Insectes",
    "qs": [
     {
      "q": "Quelle secte, réputé pour le porte-à-porte est connu sous le sigle JW ?",
      "a": "Les témoins de Jehovah",
      "qi": [],
      "ai": [
       "https://www.watson.ch/fr/imgdb/ae37/Qx,A,0,0,1000,667,416,277,166,111/7348462820047898"
      ]
     },
     {
      "q": "Combien de pattes ont les insectes ?",
      "a": "6",
      "qi": [],
      "ai": [
       "https://cdn.futura-sciences.com/buildsv6/images/largeoriginal/c/3/4/c3449c7cc8_49335_def-insecte-mariea-flickr.jpg"
      ]
     },
     {
      "q": "Quel insecte peut vivre la tête coupée pendant plusieurs jours ?",
      "a": "Le cafard",
      "qi": [],
      "ai": [
       "https://insectopia.fr/wp-content/uploads/2021/12/cafard-vu-deface.jpg"
      ]
     },
     {
      "q": "De quel prophète s'inspire Orelsan dans l'intro de son album Le Chant des Sirènes ?",
      "a": "Raël - Raelsan",
      "qi": [],
      "ai": [
       "https://www.capital.fr/imgre//fit/~1~cap~2024~02~14~e7d7a44d-3089-40fd-91c8-635639b8df70.jpeg/896x504/focus-point/50%2C50/background-color/ffffff/quality/70/picture.jpg"
      ]
     },
     {
      "q": "Quelle secte sud-coréenne démarche les pauvres touristes perdus dans les rues de Séoul ?",
      "a": "La secte Moon",
      "qi": [],
      "ai": [
       "https://cdn-s-www.ledauphine.com/images/694983EE-BB60-47A5-B8E3-3DECFCA5FDAE/NW_raw/celebration-de-mariages-en-masse-par-l-eglise-de-l-unification-photo-by-lee-jae-won-reuters-1711551534.jpg"
      ]
     }
    ]
   },
   {
    "name": "Géo-Forme",
    "qs": [
     {
      "q": "",
      "a": "Japon",
      "qi": [
       "https://www.jetpunk.com/img/user-img/6e/6e7e8925be-450.webp"
      ],
      "ai": [
       "https://cdn.shopify.com/s/files/1/0485/7652/8551/files/mode-harajuku_1024x1024.jpg?v=1610731708"
      ]
     },
     {
      "q": "",
      "a": "Turquie",
      "qi": [
       "https://www.jetpunk.com/img/user-img/6d/6d06c1685f-450.webp"
      ],
      "ai": [
       "https://www.toutelaturquie.com/wp-content/uploads/2018/01/shutterstock_146251817-e1521044158431.jpg"
      ]
     },
     {
      "q": "",
      "a": "Thailande",
      "qi": [
       "https://www.jetpunk.com/img/user-img/73/73badd6378-450.webp"
      ],
      "ai": [
       "https://live.staticflickr.com/3790/14266634214_6e64d06f82_c.jpg"
      ]
     },
     {
      "q": "",
      "a": "Corée du Nord",
      "qi": [
       "https://www.jetpunk.com/img/user-img/8c/8c7059b7f1-450.webp"
      ],
      "ai": [
       "https://i0.wp.com/www.opindia.com/wp-content/uploads/2020/04/kim-kong-un.jpeg?resize=696%2C392&ssl=1"
      ]
     },
     {
      "q": "",
      "a": "Equateur",
      "qi": [
       "https://www.jetpunk.com/img/user-img/5f/5fbab44432-450.webp"
      ],
      "ai": [
       "https://fr.bernard-gallay.com/uploads/destinations/Galapagos_Islands/h2/yacht_charter_destination_galapagos_islands_paragraphe.jpg"
      ]
     }
    ]
   },
   {
    "name": "Langues du monde",
    "qs": [
     {
      "q": "Quelle est la langue la plus parlée au monde ?",
      "a": "Le Mandarin",
      "qi": [],
      "ai": [
       "https://thumbs.dreamstime.com/z/la-fille-imite-le-chinois-23916800.jpg"
      ]
     },
     {
      "q": "Quelle est la langue la plus parlée en Inde ?",
      "a": "L'hindi",
      "qi": [],
      "ai": [
       "https://www.linfodurable.fr/sites/linfodurable/files/styles/share/public/2018-03/shutterstock_118166239.jpg?itok=_t4y3Eg5"
      ]
     },
     {
      "q": "Quelle langue a été particulièrement consommée durant l'Antiquité et le Moyen-Age ?",
      "a": "La Langue de boeuf",
      "qi": [],
      "ai": [
       "https://www.la-viande.fr/sites/default/files/inline-images/LANGUE-BOEUF-VEAU-AGNEAU.jpg"
      ]
     },
     {
      "q": "Quelle langue est parlée au Philippines ?",
      "a": "Le Tagalog",
      "qi": [],
      "ai": [
       "https://images.partir.com/isMoQa45ikfzw6FkSeVfTS4n4EQ=/750x/filters:sharpen(0.3,0.3,true)/lieux-interet/philippines/philippines-el-nido.jpg"
      ]
     },
     {
      "q": "Quel ancien ministre (pedo) a créé la fête de la musique ?",
      "a": "Jack Lang",
      "qi": [],
      "ai": [
       "https://i.ytimg.com/vi/7-br_QVKnaE/sddefault.jpg"
      ]
     }
    ]
   },
   {
    "name": "Yu-Gi-Oh! & Pokémon",
    "qs": [
     {
      "q": "Cite un monstre de type dragon dans Yu-Gi-Oh!",
      "a": "",
      "qi": [],
      "ai": [
       "https://pokedekai.com/13238-large_default/Carte-YuGiOh-Dragon-Blanc-aux-Yeux-Bleus-MAGO-FR001.jpg"
      ]
     },
     {
      "q": "De quelle ville vient Sacha dans Pokémon ?",
      "a": "Bourg-Palette",
      "qi": [],
      "ai": [
       "https://www.pokebip.com/pages/jeuxvideo/rfvf/guide-des-lieux/maps/bourg-palette.png"
      ]
     },
     {
      "q": "Dans Yu-Gi-Oh! Combien de cartes faut-il pour composer Exodia le maudit ?",
      "a": "5",
      "qi": [],
      "ai": [
       "https://yugioh-vintage.com/wp-content/uploads/2020/12/SET-x5-FAN-CUSTOM-ANIME-COSPLAY-YU-GI-OH-EXODIA.jpg"
      ]
     },
     {
      "q": "A 50 près, combien de Pokémons compose le pokédex ?",
      "a": "1025",
      "qi": [],
      "ai": [
       "https://eternia.fr/public/media//rb/ressources/pokedex2.png"
      ]
     },
     {
      "q": "Dans Pokémon Or et Argent, quel Pokémon bloque la route en se confondant avec son environnement ?",
      "a": "Simularbre",
      "qi": [],
      "ai": [
       "https://www.media.pokekalos.fr/img/jeux/hgss/simularbre.png"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "croqueta-l",
  "name": "Jeopardy Croqueta par le L",
  "cats": [
   {
    "name": "Pirates & Caraïbes",
    "qs": [
     {
      "q": "Quel est le nom du monstre marin dans Pirates des Caraïbes ?",
      "a": "Le Kraken (à ne pas confondre avec le Bracken)",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quel combattant français de MMA est surnommé 'The Last Pirate' ?",
      "a": "Morgan Charrière",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quelle est la plus grande îles de Caraïbes ?",
      "a": "Cuba",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quel est le nom du premier album solo de Booba ?",
      "a": "Temps mort (2002)",
      "qi": [],
      "ai": []
     },
     {
      "q": "En quel année Christophe Colomb à posé son pied en Martinique ? (à 2 ans près)",
      "a": "1502",
      "qi": [],
      "ai": []
     }
    ]
   },
   {
    "name": "Les Dictateurs",
    "qs": [
     {
      "q": "En quelle année le H a t-il envahit la Pologne ?",
      "a": "1939",
      "qi": [],
      "ai": []
     },
     {
      "q": "Qui a précédé Joseph Staline ?",
      "a": "Lenine",
      "qi": [],
      "ai": []
     },
     {
      "q": "Comment s'appelle le livre de Mao ?",
      "a": "Petit livre rouge",
      "qi": [],
      "ai": []
     },
     {
      "q": "Le président de quel pays a été aperçu en train de drifter autour des portes de l'enfer ?",
      "a": "Turkménistan",
      "qi": [],
      "ai": []
     },
     {
      "q": "Trouve un des 3 dictateurs avec le plus long règne (Une seule tentative)",
      "a": "Fidel Castro 49 ans.\nKim Il Sung 46 ans.\nFrancisco Franco 36 ans.",
      "qi": [],
      "ai": []
     }
    ]
   },
   {
    "name": "N'oubliez pas les paroles (version ref internet)",
    "qs": [
     {
      "q": "Bonjour princesse, ça va ? t'as bien dormi ?\n_'__ ___ _____ _ ___ ? ____ ___ __ ___ ?\nMMMh... __________ .",
      "a": "t'as pas pensé à moi ? même pas un peu ?\nMéchante",
      "qi": [],
      "ai": []
     },
     {
      "q": "Eh ! On va bien manger.. Guettez le gateau, on va bien renta le gateau : _______, __________, ________ .\nIncroyable les gars !",
      "a": "Fraise, Framboise, Myrtilles",
      "qi": [],
      "ai": []
     },
     {
      "q": "OOOOhhh qu'est ce qu'ils m'ont fait ???\nEt pourtant __ l'__ ____ _________ ____ __ _______ !",
      "a": "je l'ai bien sécurisé avec le cadenas",
      "qi": [],
      "ai": []
     },
     {
      "q": "Est-ce que tu peux tchatcher comme moi je tchatche ?\n__ ________ __ ____ __ ______ __ ________ !\n________ __ _____ !",
      "a": "Je rrrrrrrroucoule, je brrrrois la langue de Molière\nPutain de merde",
      "qi": [],
      "ai": []
     },
     {
      "q": "Animal qui vit parmi nous :\n________",
      "a": "Etranger ?",
      "qi": [],
      "ai": []
     }
    ]
   },
   {
    "name": "Sports Non-Olympiques",
    "qs": [
     {
      "q": "Quel est le joueur d'échecs ayant atteint l'ELO le plus important de l'histoire ?",
      "a": "Magnus Carlsen",
      "qi": [],
      "ai": []
     },
     {
      "q": "Comment s'appelle le français champion olympique 2020 de Karaté ?",
      "a": "Steven da Costa",
      "qi": [],
      "ai": []
     },
     {
      "q": "De quel pays est originaire le Sambo ?",
      "a": "Russie",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quelle équipe a gagné le dernier major de Rocket League ?",
      "a": "G2",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quel est le score maximal pouvant être atteint au Snooker ?",
      "a": "147",
      "qi": [],
      "ai": []
     }
    ]
   },
   {
    "name": "Sexualité",
    "qs": [
     {
      "q": "Quel est l'organe sexuel externe féminin ?",
      "a": "Le clitoris",
      "qi": [],
      "ai": []
     },
     {
      "q": "Comment s'appelle la structure dans le corps humain qui produit à la fois le sperme et les hormones sexuelles mâles ?",
      "a": "Les testicules",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quelle hormone est principalement responsable de la régulation du cycle menstruel ?",
      "a": "Oestrogène",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quel est le prix d'un abonnement mensuel Onlyfans chez Chelxie (en dollars) ?",
      "a": "$35",
      "qi": [],
      "ai": []
     },
     {
      "q": "A combien de centimètres de l'entrée du vagin se trouve le point G ?",
      "a": "2 à 3",
      "qi": [],
      "ai": []
     }
    ]
   }
  ]
 },
 {
  "id": "esteban",
  "name": "JEOPARDY ESTEBAN LEGOAT",
  "cats": [
   {
    "name": "Letterboxd",
    "qs": [
     {
      "q": "Note à 0.5 près :",
      "a": "3.8",
      "qi": [
       "https://a.ltrbxd.com/resized/sm/upload/de/kp/63/hd/dWg33ektXuHmxjSjEulwDPTWbC2-0-1000-0-1500-crop.jpg?v=df40f228cb"
      ],
      "ai": []
     },
     {
      "q": "Note à 0.4 près :",
      "a": "3.3",
      "qi": [
       "https://a.ltrbxd.com/resized/sm/upload/t1/n6/d1/k6/g2mqdMU3jaz6uEosF5aqJgbw7e9-0-1000-0-1500-crop.jpg?v=f105fa4be0"
      ],
      "ai": []
     },
     {
      "q": "A 0.3 près :",
      "a": "4.4",
      "qi": [
       "https://a.ltrbxd.com/resized/sm/upload/1d/72/ob/2b/ocymxrKchgPiufnwL2bUhoQTinQ-0-1000-0-1500-crop.jpg?v=725939fe07"
      ],
      "ai": []
     },
     {
      "q": "Note à 0.2 près",
      "a": "2.3",
      "qi": [
       "https://a.ltrbxd.com/resized/film-poster/9/1/0/5/0/3/910503-my-fault-0-1000-0-1500-crop.jpg?v=d75853fc25"
      ],
      "ai": []
     },
     {
      "q": "Note à 0.1 près :",
      "a": "2.1",
      "qi": [
       "https://a.ltrbxd.com/resized/film-poster/5/6/9/2/6/8/569268-asterix-obelix-the-middle-kingdom-0-1000-0-1500-crop.jpg?v=452e2ac621"
      ],
      "ai": []
     }
    ]
   },
   {
    "name": "Esteban Legoat",
    "qs": [
     {
      "q": "Quelle est la date de naissance d'Esteban ?",
      "a": "08/10/2025",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quel est le signe astrologique d'Esteban ?",
      "a": "Balance",
      "qi": [],
      "ai": []
     },
     {
      "q": "Combien de ml de lait boit-il chaque jour, à 50 près ?",
      "a": "600ml",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quel est le record de caca d'Esteban en 24h ?",
      "a": "7",
      "qi": [],
      "ai": []
     },
     {
      "q": "Quel est le nom complet d'Esteban ?",
      "a": "Esteban Roger Joaquim Blanca Bachelet",
      "qi": [],
      "ai": []
     }
    ]
   },
   {
    "name": "IA pas wesh",
    "qs": [
     {
      "q": "",
      "a": "IA",
      "qi": [
       "https://imgv3.fotor.com/images/gallery/a-beautiful-forest-landscape-made-by-ai-landscape-generator.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Kandergrund, Suisse",
      "qi": [
       "https://images.pexels.com/photos/2286895/pexels-photo-2286895.jpeg?cs=srgb&dl=pexels-rfera-2286895.jpg&fm=jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "IA",
      "qi": [
       "https://cdn.pixabay.com/photo/2024/01/08/19/38/ai-generated-8496215_1280.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Photo Shutterstock",
      "qi": [
       "https://www.shutterstock.com/image-photo/smiling-cheerful-young-adult-african-600nw-1850821510.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "IA",
      "qi": [
       "https://i0.wp.com/unheardvoicesmag.com/wp-content/uploads/2025/03/TONL-black-women-AI-Image-Generator.jpg?resize=800%2C600&ssl=1"
      ],
      "ai": []
     }
    ]
   },
   {
    "name": "CASINO PARTOUCHE",
    "qs": [
     {
      "q": "MACHINE A SOUS : DESCENDS LE LEVIER",
      "a": "",
      "qi": [
       "https://m.media-amazon.com/images/I/61bxzYxLKaL.jpg"
      ],
      "ai": [
       "https://c8.alamy.com/compfr/f63y89/faillite-machine-a-sous-avec-trois-rouleaux-lettrage-illustration-sur-fond-blanc-f63y89.jpg"
      ]
     },
     {
      "q": "ROULETTE : Tu mises 200 sur ?",
      "a": "24, Noir.",
      "qi": [
       "https://thumbs.dreamstime.com/b/la-roue-de-roulette-de-casino-avec-le-casino-%C3%A9br%C3%A8che-sur-la-table-verte-jeu-94183571.jpg"
      ],
      "ai": []
     },
     {
      "q": "Tu as 10/4. Le croupier a 16.\nTu tires une carte ou tu restes ?",
      "a": "La carte qui sort : Roi",
      "qi": [
       "https://roarcdn.fitting-solutions.at/borgata/casino/en/blog/wp-content/uploads/2020/04/28094255/BlackjackTable.jpg?lossy=1&ssl=1"
      ],
      "ai": []
     },
     {
      "q": "ROULETTE : Tu mises 400 sur ?",
      "a": "32, Rouge.",
      "qi": [
       "https://thumbs.dreamstime.com/b/la-roue-de-roulette-de-casino-avec-le-casino-%C3%A9br%C3%A8che-sur-la-table-verte-jeu-94183571.jpg"
      ],
      "ai": []
     },
     {
      "q": "POKER : ALL-IN tout tes points pour doubler ton score ???",
      "a": "BRAVO TU DOUBLES TES POINTS (même si t'es en négatif)",
      "qi": [
       "https://preview.redd.it/first-time-ever-playing-actual-live-poker-in-for-200-out-v0-0r3n21nxgsuc1.jpeg?auto=webp&s=cd541ae5a201f42e2ced3b20b927e33b57ecd2c9"
      ],
      "ai": []
     }
    ]
   },
   {
    "name": "Les Fermiers",
    "qs": [
     {
      "q": "",
      "a": "20 saisons en Ligue 1.",
      "qi": [
       "https://upload.wikimedia.org/wikipedia/fr/thumb/c/c2/Logo_FC_Rouen_1899_-_2022.svg/langfr-250px-Logo_FC_Rouen_1899_-_2022.svg.png"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "1 saison en Ligue 1",
      "qi": [
       "https://upload.wikimedia.org/wikipedia/fr/thumb/e/eb/Logo_SR_Colmar_-_2016.svg/1075px-Logo_SR_Colmar_-_2016.svg.png"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "N'a jamais joué en Ligue 1.",
      "qi": [
       "https://upload.wikimedia.org/wikipedia/fr/thumb/c/c2/Logo_FC_Villefranche_Beaujolais_2015.svg/1113px-Logo_FC_Villefranche_Beaujolais_2015.svg.png"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "1 saison en Ligue 1",
      "qi": [
       "https://upload.wikimedia.org/wikipedia/fr/3/3f/Logo_Hy%C3%A8res_83_Football_Club_-_2021.svg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "n'a jamais joué en Ligue 1.",
      "qi": [
       "https://upload.wikimedia.org/wikipedia/fr/thumb/9/96/Logo_US_Orl%C3%A9ans_2011.svg/langfr-250px-Logo_US_Orl%C3%A9ans_2011.svg.png"
      ],
      "ai": []
     }
    ]
   }
  ]
 },
 {
  "id": "leopardy5",
  "name": "LeoPARDY 5",
  "cats": [
   {
    "name": "CROUS ou Prison",
    "qs": [
     {
      "q": "",
      "a": "Prison",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/10/5/1772826430-prison2.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Crous",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/10/5/1772826430-crous.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Prison",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/10/5/1772826430-prison1.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Prison",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/10/5/1772826430-prison3.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Prison",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/10/5/1772826449-prison4.jpg"
      ],
      "ai": []
     }
    ]
   },
   {
    "name": "Y'en a de Partouuuche",
    "qs": [
     {
      "q": "Machine à sous : 100 points pour jouer",
      "a": "JACKPOT +1000 points !!!!!!!!",
      "qi": [
       "https://www.jardindeco.com/data/img/produits/full/Machine-sous-lumineuse-blanc-03.jpg"
      ],
      "ai": [
       "https://img.freepik.com/vecteurs-premium/machine-sous-golden-remporte-jackpot-isole-fond-rouge-illustration-vectorielle_3482-4336.jpg"
      ]
     },
     {
      "q": "ROULETTE SOLO : Seul le joueur ayant choisi la case peut placer ses 200 points",
      "a": "35, Noir, Impair.",
      "qi": [
       "https://as2.ftcdn.net/v2/jpg/01/58/48/65/1000_F_158486556_3f1vUzdTXKRfDcAUTnItuYeQZSul0Pjt.jpg"
      ],
      "ai": []
     },
     {
      "q": "POKER : Ton adversaire a fait tapis, tu payes?",
      "a": "Il révèle : 10 et 10.\nLes cartes sortent : A / 2 / 4 / 10 / 10\nTu perds tout ton stack de point. Sauf si tu n'as pas tapis...",
      "qi": [
       "https://upswingpoker.com/wp-content/uploads/2016/12/1200x630-1.png"
      ],
      "ai": []
     },
     {
      "q": "BLACKJACK (en ligne) : Le croupier a un 4. Tu as un 7.",
      "a": "Les cartes tirées sont dans l'ordre : 5 / 10 / 9",
      "qi": [
       "https://www.black-jack.blog/wp-content/uploads/2024/09/comment-jouer-blackjack-.png"
      ],
      "ai": []
     },
     {
      "q": "ROULETTE MIXTE : TOUT LE MONDE MISE 500 points !",
      "a": "14, Rouge, Pair.",
      "qi": [
       "https://as2.ftcdn.net/v2/jpg/01/58/48/65/1000_F_158486556_3f1vUzdTXKRfDcAUTnItuYeQZSul0Pjt.jpg"
      ],
      "ai": []
     }
    ]
   },
   {
    "name": "Ca vient d'où ?",
    "qs": [
     {
      "q": "Farouk Cissé",
      "a": "France",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/10/5/1772827701-farouk.jpg"
      ],
      "ai": []
     },
     {
      "q": "Stipe Biuk",
      "a": "Croatie",
      "qi": [
       "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1R515MZQJD3POLbgoO3Ceb9aVxqceLvPZtPre9mL0KGMubFiqswzKBBfuPreu0QxC_3a0T-S_2ifv31VKeaTdBIWJjmKk0Ss3iL3sDNU&s=10"
      ],
      "ai": []
     },
     {
      "q": "Nikola Puric",
      "a": "Slovénie",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/10/5/1772827733-puric.jpg"
      ],
      "ai": []
     },
     {
      "q": "Tom Jones",
      "a": "Pays de Galles",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/10/5/1772827701-jones.jpg"
      ],
      "ai": []
     },
     {
      "q": "Itumeleng Mabizela",
      "a": "Afrique du Sud",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/10/5/1772827701-mabizela.jpg"
      ],
      "ai": []
     }
    ]
   },
   {
    "name": "Allo Docteur ?",
    "qs": [
     {
      "q": "De quoi est atteint le patient ?",
      "a": "Rien",
      "qi": [
       "https://media.istockphoto.com/id/1351650914/fr/photo/kit-de-test-dantig%C3%A8ne-covid-19-n%C3%A9gatif.jpg?s=612x612&w=0&k=20&c=vqfWpNEucRo0N2Q1tNNlbqX-lFlT7i6ygc9wbGThmT8="
      ],
      "ai": []
     },
     {
      "q": "De quoi est atteint le patient ?",
      "a": "Varicelle",
      "qi": [
       "https://www.mongeneraliste.be/wp-content/uploads/2011/10/varicelle-enfant-206x300.jpg"
      ],
      "ai": []
     },
     {
      "q": "De quoi souffre Tom Aspinall après avoir pris un eye-poke de Ciryl Gane ?",
      "a": "Rien c'est un comédien",
      "qi": [
       "https://www.lequipe.fr/_medias/img-photo-jpg/le-britannique-tom-aspinall-sous-le-choc-de-l-eye-poke-inflige-par-son-adversaire-ciryl-gane-lors-de/1500000002363410/0:0,1500:1000-828-552-75/fff29.jpg"
      ],
      "ai": []
     },
     {
      "q": "De quoi est atteint le patient ?",
      "a": "Fracture du tibia péroné",
      "qi": [
       "https://c8.alamy.com/compfr/a4gpw4/une-radiographie-montrant-une-fracture-du-tibia-et-du-perone-de-la-jambe-a4gpw4.jpg"
      ],
      "ai": []
     },
     {
      "q": "De quoi est atteint le patient ?",
      "a": "Rupture des ligaments croisés",
      "qi": [
       "https://www.iml.care/public/img/big/Ruptureduligamentcroispng_6008082755129.png"
      ],
      "ai": []
     }
    ]
   },
   {
    "name": "Le Juste Prix",
    "qs": [
     {
      "q": "Puff 6k Mangue glacée. A 2€ près",
      "a": "7.90€",
      "qi": [
       "https://res.cloudinary.com/dt5jbvjbo/image/upload/f_auto,q_auto/products/variants/63579/default"
      ],
      "ai": []
     },
     {
      "q": "Serviettes hygiéniques. A 50c près",
      "a": "2€35",
      "qi": [
       "https://static1.chronodrive.com/img/PM/Z/0/89/0Z_502589.jpg"
      ],
      "ai": []
     },
     {
      "q": "X-Peng G6. A 5000€ près.",
      "a": "42 990€",
      "qi": [
       "https://s-cdn.xpeng.com/commoncms/prod/2025-07-10/c7a73b3d8d324d74941074fbf340b513.png?x-oss-process=image%2Fresize%2Cw_3840%2Fquality%2Cq_90%2Finterlace%2C1"
      ],
      "ai": []
     },
     {
      "q": "Appartement 4 pièces (72m²) sur l'Ile de Porquerolles à Hyères. A 50k€ près",
      "a": "1 045 000€",
      "qi": [
       "https://file.bienici.com/photo/ag340369-514067582_photos.ubiflow.net_340369_514067582_photos_9.jpg_INSOON_EB_5512801818_20260216162105?width=600&height=370&fit=cover"
      ],
      "ai": []
     },
     {
      "q": "Pose d'ongles complète gel + décor. A 10€ près",
      "a": "70€",
      "qi": [
       "https://ocibel.com/cdn/shop/articles/Protocole-3-etapes-OCIBEL-20892544_1100x.jpg?v=1759227348"
      ],
      "ai": []
     }
    ]
   }
  ]
 },
 {
  "id": "jeopardy6",
  "name": "JEOPARDY 6",
  "cats": [
   {
    "name": "Geo Hunter 🌍🎯",
    "qs": [
     {
      "q": "Classe le Pays suivant : ITALIE 🇮🇹 🤌\n• Classement FIFA\n• Nombre d'habitants\n• Indice de criminalité\n• PIB\n• Production de riz",
      "a": "• Classement FIFA : 12\n• Nombre d'habitants : 25\n• Indice de criminalité : 66\n• PIB : 12\n• Production de riz : 30",
      "qi": [],
      "ai": []
     },
     {
      "q": "Classe le Pays suivant : JAPON 🇯🇵\n• Classement FIFA\n• Nombre d'habitants\n• Indice de criminalité\n• PIB\n• Production de riz",
      "a": "• Classement FIFA : 18\n• Nombre d'habitants : 12\n• Indice de criminalité : 139\n• PIB : 4\n• Production de riz : 12",
      "qi": [],
      "ai": []
     },
     {
      "q": "Classe le Pays suivant : BRESIL 🇧🇷\n• Classement FIFA\n• Nombre d'habitants\n• Indice de criminalité\n• PIB\n• Production de riz",
      "a": "• Classement FIFA : 6\n• Nombre d'habitants : 7\n• Indice de criminalité : 17\n• PIB : 5\n• Production de riz : 9",
      "qi": [],
      "ai": []
     },
     {
      "q": "Classe le Pays suivant : RD CONGO 🇨🇩\n• Classement FIFA :\n• Nombre d'habitants\n• Indice de criminalité\n• PIB\n• Production de riz",
      "a": "• Classement FIFA : 46\n• Nombre d'habitants : 15\n• Indice de criminalité : 12\n• PIB : 103\n• Production de riz : 32",
      "qi": [],
      "ai": []
     },
     {
      "q": "Classe le Pays suivant : IRAN 🇮🇷\n• Classement FIFA\n• Nombre d'habitants\n• Indice de criminalité\n• PIB\n• Production de riz",
      "a": "• Classement FIFA : 21\n• Nombre d'habitants : 17\n• Indice de criminalité : 28\n• PIB : 18\n• Production de riz : 28",
      "qi": [],
      "ai": []
     }
    ]
   },
   {
    "name": "Sarcelles ou Japon ❓",
    "qs": [
     {
      "q": "",
      "a": "Sarcelles",
      "qi": [
       "https://media.lesechos.com/api/v1/images/view/67c82ed90b55c84eab68589c/1280x720/01401058226313-web-tete.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Japon (Danchi)",
      "qi": [
       "https://preview.redd.it/danchi-japan-v0-jhvxj1gzi0hf1.jpg?width=1080&crop=smart&auto=webp&s=f4edc1be44cf9eaa28b844ea17d03ae5cdc198e6"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Sarcelles (restaurant Bozen)",
      "qi": [
       "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/26/f0/e5/fd/deco-bozen-sarcelles.jpg?w=1000&h=-1&s=1"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Japon (Fort Futtsu)",
      "qi": [
       "https://www.tracesofwar.com/upload/0427170907190527.JPG"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Sarcelles",
      "qi": [
       "https://img.francerent.com/attractions/parc-des-pr-s-sous-la-ville-sarcelles.jpg?w=400&dpr=2.6"
      ],
      "ai": []
     }
    ]
   },
   {
    "name": "Devine la profession 🤔",
    "qs": [
     {
      "q": "",
      "a": "",
      "qi": [
       "https://cdn-s-www.estrepublicain.fr/images/7BC3E525-ED9C-498E-8C9B-0A78B1945337/NW_raw/philippe-etchebest-etait-deja-venu-jouer-a-l-ete-2021-sur-le-site-du-malsaucy-afin-d-accompagner-le-groupe-the-inspector-cluzo-lors-du-festival-en-residence-secondaire-organise-par-l-equipe-des-eurockeennes-photo-er-michael-desprez-1655717567.jpg"
      ],
      "ai": [
       "https://www.gillespudlowski.com/wp-content/uploads/2021/12/phiiippe-etchebest.png"
      ]
     },
     {
      "q": "",
      "a": "",
      "qi": [
       "https://besttoppers.com/wp-content/uploads/2023/10/teanna-trump.jpg"
      ],
      "ai": [
       "https://pbs.twimg.com/amplify_video_thumb/1751055739018436608/img/wB32hr1wObYVR2d_.jpg"
      ]
     },
     {
      "q": "",
      "a": "",
      "qi": [
       "https://upload.wikimedia.org/wikipedia/commons/5/5d/Vikash_Dhorasoo.jpg"
      ],
      "ai": [
       "https://static.blog4ever.com/2014/12/790899/artfichier_790899_9601285_202302110808923.jpg"
      ]
     },
     {
      "q": "",
      "a": "",
      "qi": [
       "https://www.wrestlezone.com/wp-content/uploads/sites/8/2018/07/Fit-Finlay.jpg?w=800"
      ],
      "ai": [
       "https://i.redd.it/nzje3u0q0u7c1.jpeg"
      ]
     },
     {
      "q": "",
      "a": "Joueuse pro de poker",
      "qi": [
       "https://cdn.psychologytoday.com/sites/default/files/styles/image-article_inline_full_caption/public/field_blog_entry_images/2022-04/maria_ho_80.jpg?itok=SLhGCTQb"
      ],
      "ai": []
     }
    ]
   },
   {
    "name": "La France à la Coupe du Monde 🏆",
    "qs": [
     {
      "q": "Qui était le capitaine de l'Equipe de France victorieuse en 1998 ?",
      "a": "",
      "qi": [],
      "ai": [
       "https://i.pinimg.com/474x/7e/d1/78/7ed17848c90a465aeaf5c65a1d4c9658.jpg"
      ]
     },
     {
      "q": "Dans quel pays la France a joué ses matchs de poules de la Coupe du Monde 2002 ?",
      "a": "",
      "qi": [],
      "ai": [
       "https://framerusercontent.com/images/TkNT39lfE4jOYWm56zN31W98c.png"
      ]
     },
     {
      "q": "En 2006, quel joueur français rate son tir au but en finale contre l'Italie ?",
      "a": "",
      "qi": [],
      "ai": [
       "https://assets.goal.com/images/v3/blt60fa1f2db557c104/e8a232e680f7de9ed0b51523a2771fa6414be78c.jpg"
      ]
     },
     {
      "q": "Quel est l'unique buteur français de la Coupe du Monde 2010 ?",
      "a": "",
      "qi": [],
      "ai": [
       "https://cdn.plus.fifa.com/images/public/cms/4b/49/62/49/4b496249-3c22-4066-b826-a61625a8d21e.jpg?width=1200&height=630"
      ]
     },
     {
      "q": "A la Coupe du Monde 2014, quel joueur français était le plus capé avec 66 sélections ?",
      "a": "",
      "qi": [],
      "ai": [
       "https://media.ouest-france.fr/v1/pictures/MjAxNzAyZDBlZjE5OGNlNTRkMDBhYmVkZTIzMjU3YmMzNGRhMjg?width=1260&height=708&focuspoint=50%2C25&cropresize=1&client_id=bpeditorial&sign=ea4cdde5ee5863a2c219ce080091aebd9d6cbb8c8d4c4c7833b2d667b313e515"
      ]
     }
    ]
   },
   {
    "name": "E-sportif 👾",
    "qs": [
     {
      "q": "",
      "a": "FIFA",
      "qi": [
       "https://e.sport.fr/wp-content/uploads/2026/01/G_nnreaWYAEU7Hk.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Dota 2",
      "qi": [
       "https://upload.wikimedia.org/wikipedia/commons/6/61/Dota_2_desk_analysis_-_ESL_One_Frankfurt_2014_%28cropped_to_Ceb%29.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Valorant",
      "qi": [
       "https://preview.redd.it/apologize-to-christine-potter-chi-v0-ubfrxxfn712b1.jpg?width=683&format=pjpg&auto=webp&s=8fbe2b2cebddc4e42f7b49e76c2b36b0bf11be87"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "Starcraft 2",
      "qi": [
       "https://bnetcmsus-a.akamaihd.net/cms/blog_header/fj/FJ9L5VD6F1AV1518546202567.jpg"
      ],
      "ai": []
     },
     {
      "q": "",
      "a": "PUBG Mobile",
      "qi": [
       "https://image.noelshack.com/fichiers/2026/14/7/1775384949-capture-d-cran-2026-04-05-122850.png"
      ],
      "ai": []
     }
    ]
   }
  ]
 }
];
module.exports = { BOARDS };
