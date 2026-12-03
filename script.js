{
const CATS={T:"Terrain & matériel",E:"Équipes & responsables",S:"Score & positions",A:"Actions de jeu & filet",V:"Service, attaque, contre",I:"Interruptions & retards",L:"Le libéro",C:"Conduite & sanctions",R:"Arbitres & gestes",F:"Consignes FFvolley 26-27"};
// [thème, question, [bonne réponse, ...mauvaises], explication, référence]
const Q=[
["T","Quelles sont les dimensions du terrain de jeu ?",["18 m × 9 m","18 m × 8 m","20 m × 10 m","16 m × 9 m"],"Le terrain est un rectangle de 18 × 9 m, soit deux camps de 9 × 9 m.","R. 1.1"],
["T","Quelle est la largeur minimale de la zone libre (hors compétitions FIVB) ?",["3 m","2 m","5 m","6,5 m"],"La zone libre mesure au moins 3 m de chaque côté. Pour les compétitions FIVB : 5 m sur les côtés et 6,5 m derrière les lignes de fond.","R. 1.1"],
["T","Quelle est la largeur des lignes du terrain ?",["5 cm","3 cm","8 cm","10 cm"],"Les lignes mesurent 5 cm et sont tracées à l'intérieur du terrain : un ballon qui touche la ligne est donc dedans.","R. 1.3.1"],
["T","Où est tracée la ligne d'attaque ?",["Son bord extérieur est à 3 m de l'axe de la ligne centrale","Son axe est à 3 m de l'axe de la ligne centrale","Son bord intérieur est à 3 m du filet","Son bord extérieur est à 3,5 m de la ligne centrale"],"C'est le bord extérieur de la ligne d'attaque qui est à 3 m de l'axe de la ligne centrale : la ligne fait partie de la zone avant.","R. 1.3.4"],
["T","À qui appartient la largeur de la ligne centrale ?",["Aux deux camps, de manière égale","Au camp de l'équipe au service","Au camp du 1er arbitre","À aucun des deux camps"],"L'axe de la ligne centrale divise le terrain, mais toute sa largeur appartient également aux deux camps.","R. 1.3.3"],
["T","Quelle est la hauteur du filet pour les hommes et pour les femmes ?",["2,43 m et 2,24 m","2,45 m et 2,24 m","2,43 m et 2,20 m","2,40 m et 2,15 m"],"Hauteur mesurée au centre du terrain ; les extrémités ne doivent pas dépasser de plus de 2 cm la hauteur réglementaire.","R. 2.1"],
["T","De combien l'antenne dépasse-t-elle le haut du filet ?",["80 cm","50 cm","1 m","1,80 m"],"L'antenne mesure 1,80 m ; sa partie supérieure dépasse le filet de 80 cm, peinte de bandes de 10 cm.","R. 2.4"],
["T","Quelles sont la circonférence et le poids du ballon ?",["65-67 cm et 260-280 g","63-65 cm et 250-270 g","66-68 cm et 270-290 g","65-67 cm et 280-300 g"],"Circonférence 65 à 67 cm, poids 260 à 280 g, pression 0,30 à 0,325 kg/cm².","R. 3.1"],
["T","Quelle est la température minimale autorisée dans la salle ?",["10 °C","5 °C","12 °C","15 °C"],"La température minimale ne peut être inférieure à 10 °C (50 °F).","R. 1.5"],
["T","Où les poteaux doivent-ils être placés (hors compétitions FIVB) ?",["Entre 0,50 m et 1 m à l'extérieur des lignes de côté","Exactement sur les lignes de côté","Entre 1 m et 2 m à l'extérieur des lignes de côté","À 3 m des lignes de côté"],"Poteaux à 0,50-1 m des lignes de côté, hauteur 2,55 m. En compétitions FIVB : à 1 m et rembourrés.","R. 2.5.1"],

["E","Après quel moment la composition de l'équipe ne peut-elle plus être modifiée ?",["Après la signature de la feuille de match par le capitaine et l'entraîneur","Après le tirage au sort","Au coup de sifflet du premier service","À la fin du 1er set"],"Une fois la feuille de match signée par le capitaine et l'entraîneur, la composition est figée.","R. 4.1.3"],
["E","Selon les consignes FFvolley, combien de membres au maximum compose une équipe pour un match officiel ?",["19 (12 joueurs + 2 libéros + 5 officiels)","14 (12 joueurs + 2 libéros)","17 (14 joueurs + 3 officiels)","20 (14 joueurs + 6 officiels)"],"Jusqu'à 12 joueurs réguliers, 2 libéros maximum et 5 officiels : entraîneur, deux adjoints, médecin, kiné.","Consignes CFA R. 4"],
["E","En FFvolley, quels numéros de maillot sont autorisés ?",["De 1 à 99","De 1 à 20","De 0 à 99","De 1 à 30"],"Les consignes FFvolley renvoient au RGES 17.1 : numéros de 1 à 99 (la règle FIVB de base prévoit 1 à 20).","Consignes CFA R. 4"],
["E","En FFvolley, une équipe inscrit 13 joueurs. Que doit-elle faire concernant le libéro ?",["Inscrire au moins un libéro","Inscrire obligatoirement deux libéros","Rien, le libéro reste facultatif","Retirer un joueur, 12 est le maximum"],"De 0 à 12 joueurs : 0, 1 ou 2 libéros au choix. Avec 13 ou 14 joueurs, au moins un libéro est obligatoire.","Consignes CFA R. 4"],
["E","Comment le capitaine d'équipe est-il identifié sur le maillot ?",["Une barrette de 8 × 2 cm sous le numéro de poitrine","Un brassard au bras gauche","Un numéro de couleur différente","Une barrette au dos sous le numéro"],"La barrette de 8 × 2 cm est placée sous le numéro de la poitrine.","R. 4.3.4"],
["E","Qui est l'interlocuteur officiel de l'entraîneur pendant le match ?",["Le 2e arbitre","Le 1er arbitre","Le marqueur","Le capitaine en jeu"],"Dans ses fonctions, l'interlocuteur officiel de l'entraîneur est le 2e arbitre.","R. 5.2.1"],
["E","Ballon hors-jeu : qui est le seul membre de l'équipe autorisé à parler aux arbitres ?",["Le capitaine en jeu","L'entraîneur","N'importe quel joueur sur le terrain","L'entraîneur adjoint"],"Seul le capitaine en jeu peut s'adresser aux arbitres, pour demander une explication sur l'application des règles ou formuler une demande.","R. 5.1.2"],
["E","Un libéro peut-il être capitaine ?",["Oui, capitaine d'équipe ou capitaine en jeu","Non, jamais","Seulement capitaine d'équipe, pas en jeu","Seulement si l'équipe n'a qu'un libéro"],"Les libéros peuvent être capitaine d'équipe ou capitaine en jeu.","R. 5"],
["E","L'entraîneur principal doit quitter le banc. Qui peut le remplacer dans ses fonctions ?",["Un entraîneur adjoint, à la demande du capitaine en jeu et avec l'autorisation du 1er arbitre","Le capitaine d'équipe automatiquement","Le médecin de l'équipe","Personne, l'équipe joue sans entraîneur"],"L'entraîneur adjoint peut assumer les fonctions d'entraîneur pendant son absence, mais il ne peut pas entrer en jeu comme joueur.","R. 5.3.2"],
["E","Pendant le jeu, où l'entraîneur peut-il se tenir debout ou marcher ?",["Dans la zone libre devant son banc, du prolongement de la ligne d'attaque jusqu'à l'aire d'échauffement","Partout le long de la ligne de côté","Uniquement assis sur le banc","Jusqu'à la ligne centrale"],"Il peut donner ses instructions depuis cette portion de zone libre, sans perturber ni retarder le jeu.","R. 5.2.3.4"],

["S","Comment un set (hors set décisif) est-il gagné ?",["25 points avec au moins 2 points d'écart","25 points, peu importe l'écart","21 points avec 2 points d'écart","Le premier à 30 points"],"À 24-24, le jeu continue jusqu'à 2 points d'écart (26-24, 27-25…).","R. 6.2"],
["S","À 2 sets partout, comment se joue le 5e set ?",["En 15 points avec au moins 2 points d'écart","En 25 points avec 2 points d'écart","En 15 points secs","En 11 points avec 2 points d'écart"],"Le set décisif se joue en 15 points avec 2 points d'écart minimum.","R. 6.3.2"],
["S","Une équipe déclarée forfait perd sur quel score ?",["0-3 au match et 0-25 à chaque set","0-3 au match et 0-15 à chaque set","0-2 au match","0-3, les sets ne sont pas enregistrés"],"Forfait : 0-3 pour le match et 0-25 pour chaque set.","R. 6.4.1"],
["S","Deux adversaires commettent une faute en même temps. Que se passe-t-il ?",["Double faute : l'échange est rejoué","Point à l'équipe au service","Point à l'équipe en réception","Le 1er arbitre choisit la faute la plus grave"],"Fautes simultanées d'adversaires = double faute, échange rejoué.","R. 6.1.2.2"],
["S","Deux fautes sont commises successivement. Laquelle est sanctionnée ?",["Seulement la première","Seulement la dernière","Les deux","La plus grave"],"Si deux fautes ou plus sont commises successivement, seule la première est prise en compte.","R. 6.1.2.1"],
["S","Que choisit le gagnant du tirage au sort ?",["Soit servir ou recevoir, soit le côté du terrain","Servir ou recevoir ET le côté du terrain","Uniquement le côté du terrain","Uniquement le service"],"Le gagnant choisit l'un des deux, le perdant obtient le choix restant.","R. 7.1.2"],
["S","Selon la règle FIVB, combien dure l'échauffement officiel au filet si les équipes ont disposé d'un terrain auparavant ?",["6 minutes ensemble","10 minutes ensemble","3 minutes ensemble","5 minutes ensemble"],"6 minutes ensemble si les équipes ont déjà eu un terrain, 10 minutes sinon. En séparé : 3 ou 5 minutes chacune.","R. 7.2.1"],
["S","Quel joueur doit être placé plus loin de la ligne centrale que le joueur en position 2 ?",["Le joueur en position 1","Le joueur en position 6","Le joueur en position 3","Le joueur en position 5"],"Chaque arrière doit être plus loin de la ligne centrale que son avant correspondant : 1 derrière 2, 6 derrière 3, 5 derrière 4.","R. 7.4.2.1"],
["S","Comment les positions des joueurs sont-elles contrôlées ?",["Par la position des pieds en contact avec le sol","Par la position des épaules","Par la position du bassin","Par la position de la tête"],"C'est le dernier contact des pieds avec le sol qui fixe la position du joueur.","R. 7.4.3"],
["S","Au moment de la frappe du service, quelle contrainte de position s'applique aux joueurs de l'équipe au service (hors serveur) ?",["Aucune : ils sont libres de leur position dans leur camp","Ils doivent respecter l'ordre de rotation","Les avants doivent toucher la ligne d'attaque","Ils doivent être derrière la ligne d'attaque"],"Seule l'équipe en réception doit être en ordre de rotation au moment de la frappe ; les joueurs de l'équipe au service sont libres, mais dans leur camp.","R. 7.4"],
["S","Le serveur pose le pied sur la ligne de fond en servant et l'équipe en réception est en faute de position. Que siffle-t-on ?",["La faute de service","La faute de position","Une double faute","Rien, l'échange continue"],"Une faute de service au moment de la frappe prévaut sur la faute de position adverse.","R. 7.5.2 / 12.7.1"],
["S","Le service est correctement frappé mais tombe dehors, et l'équipe en réception était en faute de position. Que siffle-t-on ?",["La faute de position","La faute de service","Une double faute","On rejoue l'échange"],"La faute de position a été commise en premier (à la frappe) : c'est elle qui est sanctionnée.","R. 7.5.3 / 12.7.2"],
["S","Une faute de rotation est découverte mais le moment exact de la faute ne peut pas être déterminé. Quelle est la sanction ?",["Point et service à l'adversaire, aucun point annulé","Tous les points de l'équipe fautive dans le set sont annulés","Le set est rejoué","Avertissement sans conséquence"],"Si le moment est inconnu, la seule sanction est le gain d'un point et du service pour l'adversaire.","R. 7.7.2"],
["S","Quand l'équipe en réception gagne le droit de servir, comment tourne-t-elle ?",["Dans le sens des aiguilles d'une montre : le joueur en 2 va en 1","Dans le sens inverse : le joueur en 1 va en 2","Le joueur en 6 va en 1","L'entraîneur choisit le nouveau serveur"],"Rotation d'une position dans le sens horaire : 2 → 1 pour servir, 1 → 6, etc.","R. 7.6.2"],

["A","Le ballon touche la ligne de fond. Il est…",["Dedans","Dehors","À rejouer","Dedans seulement s'il touche plus de la moitié de la ligne"],"Le ballon est dedans dès qu'une partie du ballon touche le terrain, lignes comprises.","R. 8.3"],
["A","Le ballon touche le plafond. Il est…",["Dehors","Toujours en jeu","À rejouer","Dehors seulement si c'est la 3e touche"],"Ballon qui touche un objet hors du terrain, le plafond ou une personne extérieure au jeu = dehors.","R. 8.4.2"],
["A","Le ballon touche le filet à l'extérieur des bandes de côté. Il est…",["Dehors","Toujours en jeu","En jeu s'il retombe dans le terrain","À rejouer"],"Il est dehors s'il touche les antennes, câbles, poteaux ou le filet à l'extérieur des bandes de côté.","R. 8.4.3"],
["A","Combien de touches une équipe a-t-elle après un contre ?",["3 touches","2 touches","1 touche","4 touches, contre compris"],"La touche de contre ne compte pas comme touche d'équipe : l'équipe garde 3 touches.","R. 14.4.1"],
["A","Le joueur qui vient de toucher le ballon au contre peut-il faire la touche suivante ?",["Oui, c'est permis","Non, c'est une double touche","Seulement si le contre était collectif","Seulement si c'est un joueur avant"],"La première touche après le contre peut être faite par n'importe quel joueur, y compris le contreur.","R. 14.4.2"],
["A","Deux adversaires touchent simultanément le ballon au-dessus du filet et le ballon reste en jeu. Combien de touches a l'équipe qui le récupère ?",["3 nouvelles touches","2 touches","1 touche","Le jeu est arrêté et rejoué"],"L'équipe qui reçoit le ballon a droit à 3 nouvelles touches. Si le ballon tombe dehors, la faute revient à l'équipe de l'autre côté du filet.","R. 9.1.2.2"],
["A","Sur la première touche d'équipe (hors 9.2.4), le ballon touche successivement les avant-bras puis l'épaule du réceptionneur dans la même action. Est-ce une faute ?",["Non, c'est permis à la première touche","Oui, double touche","Oui, ballon tenu","Seulement si c'est le libéro"],"À la première touche, des contacts consécutifs sont permis s'ils ont lieu au cours de la même action.","R. 9.2.3.2"],
["A","Un réceptionneur envoie le ballon (1re touche) dans la zone libre adverse par l'espace extérieur. Peut-il être récupéré ?",["Oui, s'il revient par l'espace extérieur du même côté, sans toucher le camp adverse","Non, il est hors-jeu dès qu'il franchit le plan du filet","Oui, et il peut revenir par l'espace de passage","Seulement par le libéro"],"Sur 1re touche, le ballon peut être rejoué dans la limite des touches. Sur 2e ou 3e touche, il est hors-jeu dès qu'il traverse le plan du filet.","R. 10.1.2"],
["A","Le ballon déchire les mailles du filet. Que se passe-t-il ?",["L'échange est annulé et rejoué","Point à l'équipe qui défend","Le ballon reste en jeu","Point à l'équipe qui attaque"],"Si le ballon déchire le filet ou le démonte, l'échange est rejoué.","R. 10.3.2"],
["A","Un joueur pose le pied dans le camp adverse. Quand n'est-ce PAS une faute ?",["Si une partie du pied reste en contact avec la ligne centrale ou directement au-dessus, sans gêner l'adversaire","Si le pied est entièrement dans le camp adverse mais sans gêner","Jamais, toute pénétration est une faute","Seulement après une attaque réussie"],"Le pied peut toucher le camp adverse si une partie reste sur ou au-dessus de la ligne centrale et sans interférer.","R. 11.2.2.1"],
["A","Un joueur touche le filet à l'extérieur des antennes pendant une action. Est-ce une faute ?",["Non, sauf s'il prend appui pour toucher le ballon (touche assistée)","Oui, toujours","Oui, si c'est la bande supérieure","Seulement pour le contreur"],"Toucher le filet en dehors des antennes n'est pas une faute, sauf règle 9.1.3 (touche assistée).","R. 11.3.2 / 11.4.4"],
["A","Le ballon frappe le filet et le filet touche un contreur adverse. Faute ?",["Non, pas de faute","Oui, faute du contreur","Oui, double faute","Oui, si le contreur est en l'air"],"Il n'y a pas de faute si le ballon envoyé dans le filet provoque le contact du filet avec un adversaire.","R. 11.3.3"],
["A","Qu'est-ce qui fait partie de « l'action de jouer le ballon » pour juger une faute de filet ?",["L'impulsion, la frappe (ou sa tentative) et la reprise d'appui au sol sans danger","Seulement le contact avec le ballon","Seulement la frappe et l'impulsion","Toute la durée de l'échange"],"L'action comprend l'impulsion, la frappe ou sa tentative, et la retombée, prêt pour une nouvelle action.","R. 11.3.1"],

["V","De combien de temps dispose le serveur après le coup de sifflet du 1er arbitre ?",["8 secondes","5 secondes","10 secondes","6 secondes"],"Le serveur doit frapper le ballon dans les 8 secondes qui suivent le coup de sifflet.","R. 12.4.4"],
["V","Un joueur sert avant le coup de sifflet de l'arbitre. Que se passe-t-il ?",["Le service est annulé et recommencé","Point à l'adversaire","Avertissement pour retard","Le service est valable"],"Un service effectué avant le coup de sifflet est annulé et recommencé.","R. 12.4.5"],
["V","Avant de servir, que peut faire le serveur avec le ballon ?",["Le faire rebondir ou jongler, mais un seul lancer ou lâcher est autorisé","Le lancer deux fois s'il le rattrape","Rien, il doit lancer dès le sifflet","Le lancer autant de fois qu'il veut dans les 8 secondes"],"Faire rebondir le ballon ou jongler est permis ; un seul lancer ou lâcher en vue de la frappe.","R. 12.4.2"],
["V","Au service sauté, à quel moment le serveur ne doit-il pas toucher le terrain ni le sol hors zone de service ?",["Au moment de l'impulsion","Au moment de la frappe en l'air","À la retombée","Pendant tout le service"],"Au moment de la frappe ou de l'impulsion (service sauté), il ne doit toucher ni le terrain (ligne de fond incluse) ni le sol hors de la zone de service. Il peut retomber dans le terrain.","R. 12.4.3"],
["V","Un joueur arrière saute derrière la ligne d'attaque, frappe un ballon au-dessus du filet et retombe en zone avant. Faute ?",["Non, c'est une attaque arrière légale","Oui, il retombe en zone avant","Oui, un arrière ne peut pas attaquer","Seulement si le ballon est contré"],"Son impulsion ne doit ni toucher ni franchir la ligne d'attaque ; après la frappe, il peut retomber en zone avant.","R. 13.2.2"],
["V","Un joueur arrière, en zone avant, frappe vers l'adversaire un ballon entièrement au-dessus du filet, qui franchit le filet. Faute ?",["Oui, faute d'attaque du joueur arrière","Non, c'est permis","Seulement s'il saute","Non, si l'adversaire ne touche pas le ballon"],"Un arrière peut attaquer en zone avant seulement si une partie du ballon est plus basse que le haut du filet au moment du contact.","R. 13.3.3"],
["V","Le libéro fait une passe haute avec les doigts depuis SA ZONE AVANT ; un attaquant frappe le ballon entièrement au-dessus du filet et l'attaque est effective. Décision ?",["Faute d'attaque","Action légale","Faute du libéro uniquement","Double faute"],"Interdit si la passe en touche haute du libéro est faite dans sa zone avant. Depuis la zone arrière, le ballon peut être attaqué librement.","R. 13.3.6 / 19.3.1.4"],
["V","À quel moment une frappe d'attaque est-elle « effective » ?",["Quand le ballon franchit entièrement le plan vertical du filet ou est touché par un adversaire","Dès que le joueur touche le ballon","Quand le ballon touche le sol","Quand le ballon touche le filet"],"La frappe d'attaque est effective dès que le ballon traverse entièrement le plan vertical du filet ou qu'il est touché par un adversaire.","R. 13.1.3"],
["V","Contrer le service adverse est…",["Interdit","Permis s'il est fait par un joueur avant","Permis si le ballon est au-dessus du filet","Permis seulement en set décisif"],"Contrer le service adverse est une faute.","R. 14.5"],
["V","Le libéro tente un contre sans toucher le ballon. Est-ce une faute ?",["Oui, même une tentative de contre est interdite au libéro","Non, il faut un contre effectif","Non, s'il est en zone avant","Seulement si le contre est collectif"],"Le libéro ne peut ni servir, ni contrer, ni tenter de contrer. Pour un joueur arrière (non libéro), seule la participation à un contre effectif est fautive.","R. 14.6.6 / 19.3.1.3"],
["V","Un contreur touche le ballon dans l'espace adverse avant la frappe d'attaque de l'adversaire. Décision ?",["Faute de contre (franchissement)","Action légale","Légal s'il ne touche pas le filet","Double faute"],"Il n'est pas permis de toucher le ballon au-delà du filet avant que l'adversaire ait exécuté sa frappe d'attaque.","R. 14.3 / 14.6.1"],
["V","Pendant le service, les joueurs de l'équipe au service peuvent-ils lever les mains au-dessus de la tête ?",["Non, pas tant que le ballon n'a pas franchi le filet","Oui, à condition de ne pas sauter","Oui, seulement les joueurs arrières","Oui, si le serveur reste visible"],"Les joueurs de l'équipe au service ne sont pas autorisés à lever les mains au-dessus de la tête jusqu'à ce que le ballon ait franchi le filet.","R. 12.5.3"],

["I","Combien de temps-morts et de remplacements une équipe peut-elle demander par set ?",["2 temps-morts et 6 remplacements","1 temps-mort et 6 remplacements","2 temps-morts et 5 remplacements","3 temps-morts et 6 remplacements"],"Maximum deux temps-morts et six remplacements par set.","R. 15.1"],
["I","Combien dure un temps-mort ?",["30 secondes","45 secondes","1 minute","20 secondes"],"Tous les temps-morts demandés durent 30 secondes (durée modifiable seulement en compétitions FIVB).","R. 15.4.1"],
["I","Combien dure un intervalle entre deux sets ?",["3 minutes, l'intervalle entre le 2e et le 3e set pouvant aller jusqu'à 10 minutes","2 minutes","5 minutes","3 minutes, sans exception"],"Tous les intervalles durent 3 minutes ; celui entre le 2e et le 3e set peut être allongé à 10 minutes par l'organisme compétent.","R. 18.1"],
["I","Dans le set décisif, quand les équipes changent-elles de camp ?",["Dès que l'équipe qui mène atteint 8 points","À 7 points","À 10 points","Elles ne changent pas de camp"],"À 8 points de l'équipe qui mène, changement sans délai, positions inchangées.","R. 18.2.2"],
["I","Un joueur de la formation de départ est remplacé. Peut-il revenir dans le set ?",["Oui, une seule fois, et uniquement à sa place dans la formation de départ","Oui, à n'importe quelle position","Non, jamais dans le même set","Oui, autant de fois que nécessaire"],"Il peut sortir une fois et revenir une fois par set, à sa position initiale, à la place de son remplaçant.","R. 15.6.1"],
["I","Un remplacement illégal est découvert après la reprise du jeu. Quelle est la procédure ?",["Point et service à l'adversaire, correction, annulation des points de l'équipe fautive depuis la faute","Simple avertissement pour retard","Le set est perdu","On corrige sans sanction"],"L'adversaire gagne un point et le service, le remplacement est corrigé, les points de l'équipe fautive depuis la faute sont annulés.","R. 15.9.2"],
["I","Une équipe fait sa première demande non fondée, sans incidence sur le jeu ni retard. Conséquence ?",["Rejetée et enregistrée sur la feuille de match, sans autre conséquence","Avertissement pour retard","Pénalisation pour retard","Rien n'est noté"],"La première demande non fondée sans retard est rejetée et notée. Toute nouvelle demande non fondée dans le match = retard de jeu.","R. 15.11.2"],
["I","Quelle est la sanction du 2e retard de jeu d'une équipe dans le match ?",["Pénalisation pour retard : point et service à l'adversaire","Avertissement pour retard","Expulsion de l'entraîneur","Perte du set"],"1er retard : avertissement pour retard. 2e et suivants, pour n'importe quel motif : pénalisation (point + service).","R. 16.2.3"],
["I","Un joueur blessé ne peut être remplacé ni régulièrement ni exceptionnellement. Que prévoit la règle ?",["3 minutes de récupération, une seule fois dans le match pour ce joueur","5 minutes de récupération par set","Un temps-mort supplémentaire","L'équipe est immédiatement déclarée incomplète"],"3 minutes de récupération, pas plus d'une fois par match pour le même joueur. S'il ne se rétablit pas, l'équipe est incomplète.","R. 17.1.2"],
["I","Les interruptions imprévues d'un match totalisent plus de 4 heures. Que se passe-t-il ?",["Le match entier est rejoué","Seul le set interrompu est rejoué","On reprend avec le même score","Match gagné par l'équipe qui mène"],"Au-delà de 4 heures au total, tout le match est rejoué.","R. 17.3.3"],
["I","Après un remplacement exceptionnel, le joueur blessé peut-il revenir dans le match ?",["Non, il ne peut plus réintégrer le match","Oui, au set suivant","Oui, après un échange terminé","Oui, s'il est guéri"],"Le joueur remplacé exceptionnellement ne peut plus participer à la rencontre.","R. 15.7"],
["I","Lors d'un remplacement multiple, comment procède-t-on ?",["Par paires successives, chaque remplacement validé par le marqueur","Tous les joueurs entrent en même temps","Un seul remplacement par interruption","Par demandes séparées avec un échange entre chacune"],"Les remplaçants doivent être dans la zone de remplacement au même moment ; les remplacements se font par paires, l'une après l'autre.","R. 15.10.4"],

["L","Combien de libéros une équipe peut-elle inscrire au maximum ?",["2","1","3","Autant qu'elle veut"],"Chaque équipe peut désigner jusqu'à deux libéros ; un seul peut être sur le terrain à la fois.","R. 19.1"],
["L","Les changements impliquant le libéro…",["ne comptent pas comme remplacements, sont illimités, avec un échange terminé entre deux changements","comptent comme remplacements","sont limités à 6 par set","peuvent se faire pendant l'échange"],"Changements illimités et non comptabilisés, mais il faut un échange de jeu terminé entre deux changements (sauf exceptions).","R. 19.3.2.1"],
["L","Par où le libéro entre-t-il et sort-il du terrain ?",["Par la zone de changement du libéro, côté bancs, entre la ligne d'attaque et la ligne de fond","Par la zone de remplacement","Par n'importe quel endroit","Derrière la ligne de fond"],"La zone de changement du libéro est la partie de la zone libre côté bancs, limitée par le prolongement de la ligne d'attaque et la ligne de fond.","R. 1.4.4 / 19.3.2.7"],
["L","Par qui le libéro actif peut-il être changé ?",["Par le joueur régulier qu'il avait remplacé ou par le second libéro","Par n'importe quel joueur arrière","Par n'importe quel remplaçant","Uniquement par le second libéro"],"Le libéro actif ne peut sortir qu'au profit du joueur dont il a pris la place ou du second libéro.","R. 19.3.2.2"],
["L","Un changement de libéro a lieu après le sifflet du service, mais avant la frappe. Que fait l'arbitre ?",["Il ne le refuse pas ; à la fin de l'échange il informe le capitaine que les récidives seront sanctionnées","Il siffle une faute","Il donne immédiatement un retard de jeu","Il fait rejouer le service"],"Le 1er changement tardif n'est pas refusé. Toute répétition entraîne l'arrêt du jeu et une sanction de retard.","R. 19.3.2.5 / 19.3.2.6"],
["L","Une équipe a deux libéros et l'un se blesse. Peut-elle redésigner un nouveau libéro ?",["Non, elle joue avec le libéro restant ; redésignation seulement si celui-ci devient aussi inapte","Oui, immédiatement","Oui, au set suivant","Oui, si l'entraîneur le demande"],"Avec deux libéros, aucune redésignation n'est acceptée tant que le libéro restant peut jouer.","R. 19.4.3.1"],
["L","En début de set, quand le libéro peut-il entrer sur le terrain ?",["Après que le 2e arbitre a vérifié les positions de départ","Dès le coup de sifflet du 1er arbitre","Avant la vérification des positions","Après le premier échange"],"Le libéro ne peut entrer qu'après le contrôle des positions par le 2e arbitre.","R. 19.3.2.3"],
["L","Le libéro peut-il faire une attaque (en zone arrière) sur un ballon entièrement au-dessus du filet ?",["Non, d'où que ce soit (terrain ou zone libre)","Oui, depuis la zone arrière","Oui, s'il saute derrière la ligne d'attaque","Oui, en set décisif"],"Le libéro ne peut effectuer une frappe d'attaque d'où que ce soit si, au moment du contact, le ballon est entièrement plus haut que le haut du filet.","R. 19.3.1.2"],

["C","Quelle est la sanction de la première conduite grossière d'un membre de l'équipe ?",["Pénalisation (carton rouge) : point et service à l'adversaire","Avertissement (carton jaune)","Expulsion","Disqualification"],"1re conduite grossière : pénalisation. 2e par le même membre : expulsion. 3e : disqualification.","R. 21.3.1"],
["C","Quelle est la sanction de la première conduite injurieuse ?",["Expulsion","Pénalisation","Avertissement","Disqualification"],"La première conduite injurieuse est sanctionnée par une expulsion, sans sanction préalable nécessaire.","R. 21.3.2.2"],
["C","Quelle est la sanction d'une agression physique ?",["Disqualification dès la première fois","Expulsion","Pénalisation","Expulsion puis disqualification en cas de récidive"],"La première attaque physique ou agression menaçante est sanctionnée par une disqualification.","R. 21.3.3.2"],
["C","Comment l'arbitre montre-t-il une expulsion ?",["Cartons jaune et rouge ensemble","Cartons jaune et rouge séparément","Carton rouge seul","Carton jaune seul"],"Expulsion : jaune + rouge ensemble. Disqualification : jaune + rouge dans deux mains séparées.","R. 21.6"],
["C","Combien de temps dure une expulsion ?",["Le reste du set en cours, au vestiaire","Le reste du match","3 minutes","Jusqu'au prochain temps-mort"],"Le membre expulsé va au vestiaire jusqu'à la fin du set. Disqualifié : pour le reste du match.","R. 21.3.2.1"],
["C","Le carton jaune pour comportement incorrect mineur, c'est…",["Un avertissement formel, pas une sanction, inscrit sur la feuille de match","Une sanction donnant un point à l'adversaire","Une expulsion temporaire","Un retard de jeu"],"Étape 1 : avertissement verbal via le capitaine. Étape 2 : carton jaune, qui signale que le niveau de sanction est atteint.","R. 21.1"],
["C","Un joueur a une conduite grossière pendant l'intervalle entre deux sets. Quand s'applique la sanction ?",["Au set suivant","Elle n'est pas appliquée","Au set précédent","Au prochain match"],"Tout comportement incorrect avant ou entre les sets est sanctionné et appliqué au set suivant.","R. 21.5"],
["C","Les sanctions de retard de jeu sont…",["des sanctions d'équipe, valables tout le match","des sanctions individuelles","remises à zéro à chaque set","sans conséquence sur le score"],"Avertissement et pénalisation pour retard sont des sanctions d'équipe qui restent en vigueur tout le match.","R. 16.2.1"],

["R","Qui peut siffler pendant le match ?",["Uniquement le 1er et le 2e arbitre","Les arbitres et le marqueur","Les arbitres et les juges de ligne","Tout le corps arbitral"],"Seuls le 1er et le 2e arbitre peuvent siffler ; le marqueur utilise le buzzer.","R. 22.2.1"],
["R","Après avoir sifflé une faute, dans quel ordre le 1er arbitre fait-il ses gestes ?",["Équipe qui va servir, nature de la faute, joueur fautif","Nature de la faute, joueur fautif, équipe qui va servir","Joueur fautif, nature de la faute, équipe qui va servir","Équipe qui va servir uniquement"],"Pour le 1er arbitre : a) équipe au service, b) nature de la faute, c) joueur fautif. Le 2e arbitre commence par la nature de la faute.","R. 22.2.3.1"],
["R","Qui juge les fautes de position de l'équipe en réception ?",["Le 2e arbitre","Le 1er arbitre","Le marqueur","Les juges de ligne"],"Le 2e arbitre juge les fautes de position de l'équipe en réception ; le 1er arbitre celles de l'équipe au service.","R. 24.3.2.2 / 23.3.2.3a"],
["R","Le 2e arbitre doit signaler au 1er arbitre et à l'entraîneur concerné…",["le 2e temps-mort et les 5e et 6e remplacements","chaque temps-mort et chaque remplacement","uniquement le 6e remplacement","le 1er temps-mort"],"Il contrôle le nombre d'interruptions et signale le 2e temps-mort ainsi que les 5e et 6e remplacements.","R. 24.2.7"],
["R","Quand le marqueur signale-t-il une erreur d'ordre au service ?",["Immédiatement après la frappe du service","Avant la frappe du service","À la fin de l'échange","À la fin du set"],"Le marqueur contrôle l'ordre au service et signale toute erreur immédiatement après la frappe.","R. 27.2.2.2"],
["R","Que signifie le geste « lever huit doigts écartés » ?",["Retard au service (plus de 8 secondes)","Changement de camp au 8e point","8e remplacement","Faute de position"],"C'est le geste officiel du retard au service.","Fig. 11 (11)"],
["R","Que signifie le geste « lever verticalement les deux pouces » ?",["Double faute et échange à rejouer","Ballon dedans","Fin de set","Remplacement autorisé"],"Deux pouces levés : double faute / échange à rejouer.","Fig. 11 (23)"],
["R","Le geste « lever lentement l'avant-bras, paume de la main vers le haut » indique…",["Un ballon tenu","Un ballon non lancé au service","Une faute d'attaque","Un ballon touché"],"C'est le geste du ballon tenu. Le bras tendu paume vers le haut (sans mouvement lent) indique un ballon non lancé ou lâché au service.","Fig. 11 (16)"],
["R","Comment un juge de ligne signale-t-il un ballon touché ?",["Il lève le fanion et touche le dessus avec la paume de sa main libre","Il pointe le fanion vers le sol","Il agite le fanion au-dessus de la tête","Il croise les bras devant la poitrine"],"Fanion levé + paume sur le dessus = ballon touché. Bras croisés = jugement impossible.","Fig. 12 (3)"],
["R","Avec deux juges de ligne, où se placent-ils ?",["Aux coins les plus proches de la main droite de chaque arbitre, en diagonale à 1-2 m du coin","Chacun derrière une ligne de fond, au centre","À côté de chaque arbitre","Aux deux coins côté table de marque"],"Chacun contrôle à la fois la ligne de fond et la ligne de côté de son coin.","R. 29.1"],
["R","À quelle hauteur doit se situer la vue du 1er arbitre ?",["Environ 50 cm au-dessus du filet","Au niveau du haut du filet","Environ 1 m au-dessus du filet","Environ 30 cm au-dessus du filet"],"Le 1er arbitre est sur un podium, la vue située approximativement 50 cm au-dessus du filet.","R. 23.1"],

["F","Consigne FFvolley 2026-2027 : sur une passe en touche haute (2e touche d'équipe) vers un coéquipier, les contacts consécutifs dans la même action sont…",["Autorisés, mais si la passe devient une attaque qui franchit le filet, c'est une faute de double contact","Toujours interdits","Toujours autorisés, même si le ballon passe le filet","Autorisés seulement pour le passeur titulaire"],"Nouvelle règle : double contact toléré si le ballon reste dans l'action de passe. Si le ballon franchit le plan du filet vers l'adversaire, faute de double contact.","Consignes CFA R. 9"],
["F","Consigne FFvolley 2026-2027 : comment doit être exécutée une feinte pour être légale ?",["Avec les doigts d'une seule main, contact bref, sans changement de direction","À deux mains, de bas en haut","Avec la paume, en accompagnant le ballon","Comme on veut, si le ballon n'est pas lancé"],"Application stricte de la R. 9.2.2 : pousser, soulever, porter le ballon n'est pas autorisé.","Consignes CFA R. 13"],
["F","Consigne FFvolley : une attaque à deux mains est-elle autorisée ?",["Oui, si le ballon va du bas vers le haut et que le geste technique est parfait","Non, jamais","Oui, dans tous les cas","Seulement pour un joueur arrière"],"L'attaque à deux mains est tolérée à ces deux conditions ; sinon c'est un ballon porté ou poussé.","Consignes CFA R. 13"],
["F","Consigne FFvolley : quand l'équipe en réception doit-elle être en ordre de rotation correct ?",["Au coup de sifflet ; elle peut bouger dès le 1er mouvement du serveur, la faute éventuelle étant sifflée à la frappe","Pendant tout le service jusqu'au franchissement du filet","Seulement au moment de la frappe, elle peut bouger avant le sifflet","Jamais, seule l'équipe au service est contrôlée"],"Avant le sifflet : positions correctes. Après le premier mouvement du serveur (bras ou pied) : déplacements autorisés. Faute de position sifflée au moment de la frappe.","Consignes CFA R. 7"],
["F","Consigne FFvolley : une queue de cheval touche le filet pendant l'action. Est-ce une faute ?",["Seulement si cela affecte le jeu ou interrompt l'échange","Toujours","Jamais","Seulement côté contre"],"Les cheveux ne sont une faute que s'ils ont un impact sur le jeu (ex. queue de cheval coincée).","Consignes CFA R. 11"],
["F","Consigne FFvolley : pendant un contre, le ballon touche la main puis le pied dans la même action. Faute ?",["Non, contact main + pied dans la même action autorisé","Oui, double touche","Oui, le pied est interdit au contre","Oui, si le ballon retombe chez le contreur"],"Contact du pied au contre dans une même action : pas de faute.","Consignes CFA R. 14"],
["F","Consigne FFvolley : l'entraîneur demande un temps-mort en appuyant sur le buzzer, sans faire le geste officiel. Que peut faire l'arbitre ?",["Ne pas l'autoriser","Il doit l'accorder","Il donne un avertissement pour retard","Il l'accorde et note une demande non fondée"],"Sans geste officiel (se lever, demande orale, buzzer seul), les arbitres peuvent refuser le temps-mort. Intention de retarder = retard de jeu.","Consignes CFA R. 15"],
["F","Consigne FFvolley : un échange est à rejouer. Une équipe veut demander un temps-mort. Est-ce possible ?",["Non, rien ne peut être demandé, sauf remplacement pour blessure","Oui, un temps-mort uniquement","Oui, un temps-mort et un remplacement","Oui, si c'est le 1er temps-mort du set"],"En cas d'échange à rejouer, ni temps-mort ni remplacement ne peuvent être demandés (sauf blessure).","Consignes CFA R. 6"],
["F","Consigne FFvolley : set décisif, le 8e point est marqué par l'équipe en réception. Que se passe-t-il ?",["Cette équipe fait sa rotation avant de changer de côté et avant de servir","On change de côté, puis elle fait sa rotation au service suivant","Pas de rotation, elle garde ses positions","Elle change de côté sans rotation et sert"],"La rotation est faite avant le changement de côté et avant de servir.","Consignes CFA R. 18"],
["F","Consigne FFvolley : une faute d'attaque d'un joueur arrière ou du libéro peut être sifflée à quel moment ?",["Une fois l'attaque terminée (ballon passé le filet ou touché par un adversaire)","Dès que le joueur saute","Dès le contact avec le ballon","À la fin de l'échange"],"La faute ne peut être sifflée qu'une fois l'attaque effective.","Consignes CFA R. 13"],
["F","Consigne FFvolley : qui siffle la faute d'attaque consécutive à une passe en touche haute du libéro depuis sa zone avant ?",["Uniquement le 1er arbitre","Uniquement le 2e arbitre","Les deux arbitres","Le marqueur au buzzer"],"Seul le 1er arbitre a autorité pour siffler cette faute : le 2e arbitre ne la siffle jamais.","Consignes CFA R. 13"],
["F","Protocole FFvolley : combien de temps avant l'heure du match l'enregistrement des équipes doit-il être terminé ?",["30 minutes","15 minutes","45 minutes","1 heure"],"Clôture de la feuille de match à H-30, tirage au sort à H-29, échauffement officiel de 10 minutes à partir de H-15.","Consignes CFA Annexe D"],
["F","Consigne FFvolley : à quel moment une équipe peut-elle être déclarée incomplète faute de joueurs présents ?",["Uniquement à l'heure officielle du début du match","À la clôture de la feuille de match","Au tirage au sort","Dès que l'arbitre arrive"],"L'équipe ne peut être déclarée incomplète qu'à l'heure officielle du début du match.","Consignes CFA R. 5"],
["F","Consigne FFvolley : un remplacement exceptionnel pour blessure peut être effectué par…",["N'importe quel joueur hors du terrain, sauf le libéro et le joueur que le libéro a remplacé","Uniquement un remplaçant n'ayant pas encore joué","Le libéro","Le joueur qui avait été remplacé par le blessé uniquement"],"Le remplacement exceptionnel ne compte pas comme régulier, est inscrit sur la FDME, et le blessé ne revient plus.","Consignes CFA R. 17"]
];

// ---------- VRAI / FAUX : [thème, énoncé, vrai?, explication, référence]
const VF=[
["T","L'espace de jeu libre doit mesurer au moins 7 m de haut à partir de la surface de jeu.",1,"Hauteur libre minimale : 7 m (12,5 m en compétitions FIVB).","R. 1.1"],
["T","Pour les compétitions FIVB, l'espace de jeu libre doit mesurer au moins 12,5 m de haut.",1,"C'est la hauteur imposée pour les compétitions FIVB, mondiales et officielles.","R. 1.1"],
["T","Il est permis de jouer sur une surface légèrement glissante si les deux capitaines sont d'accord.",0,"Il est interdit de jouer sur une surface rugueuse ou glissante.","R. 1.2.1"],
["T","En salle, la surface du terrain doit être de couleur claire.",1,"La règle impose une surface de couleur claire en salle.","R. 1.2.2"],
["T","Pour les terrains de plein air, une pente d'écoulement de 5 mm par mètre est autorisée.",1,"C'est la pente maximale autorisée en extérieur.","R. 1.2.3"],
["T","Pour les terrains de plein air, des lignes en matériau solide sont autorisées.",0,"Les lignes constituées de matériaux solides sont interdites.","R. 1.2.3"],
["T","Les lignes de côté et de fond sont tracées à l'extérieur du terrain de jeu.",0,"Elles sont tracées à l'intérieur du terrain : elles en font partie.","R. 1.3.2"],
["T","Chaque camp mesure 9 m × 9 m.",1,"La ligne centrale divise le terrain de 18 × 9 m en deux camps égaux.","R. 1.3.3"],
["T","La ligne centrale s'étend sous le filet d'une ligne de côté à l'autre.",1,"Elle s'étend sous le filet jusqu'aux lignes de côté.","R. 1.3.3"],
["T","Les zones avant sont censées se prolonger au-delà des lignes de côté jusqu'au bout de la zone libre.",1,"C'est utile notamment pour juger les attaques des joueurs arrières et les passes du libéro.","R. 1.4.1"],
["T","La zone de service mesure 9 m de large.",1,"Elle est délimitée par deux traits de 15 cm dans le prolongement des lignes de côté.","R. 1.4.2"],
["T","Les traits latéraux de la zone de service ne font pas partie de la zone de service.",0,"Ces deux traits sont inclus dans la largeur de la zone de service.","R. 1.4.2"],
["T","En profondeur, la zone de service s'étend jusqu'au fond de la zone libre.",1,"Le serveur peut reculer jusqu'au bout de la zone libre.","R. 1.4.2"],
["T","La zone de remplacement est délimitée par le prolongement des deux lignes d'attaque jusqu'à la table de marque.",1,"C'est là que doivent se faire les remplacements.","R. 1.4.3"],
["T","L'éclairage ne devrait pas être inférieur à 300 lux.",1,"300 lux minimum ; 2000 lux pour les compétitions FIVB.","R. 1.6"],
["T","Pour les compétitions FIVB, l'éclairage doit être d'au moins 1000 lux.",0,"Il faut au moins 2000 lux, mesurés à 1 m au-dessus de l'aire de jeu.","R. 1.6"],
["T","Les deux extrémités du filet peuvent dépasser de 5 cm la hauteur réglementaire.",0,"Elles doivent être à la même hauteur et ne pas dépasser de plus de 2 cm la hauteur réglementaire.","R. 2.1.2"],
["T","La hauteur du filet est mesurée au centre du terrain.",1,"La mesure se fait au centre, puis on vérifie les extrémités.","R. 2.1.2"],
["T","Le filet mesure 1 m de large (± 3 cm) et 9,50 à 10 m de long.",1,"Ce sont les dimensions réglementaires du filet.","R. 2.2"],
["T","Les mailles du filet sont des carrés noirs de 10 cm.",1,"Mailles carrées noires de 10 cm.","R. 2.2"],
["T","La bande inférieure du filet mesure 7 cm de large.",0,"La bande supérieure fait 7 cm, la bande inférieure 5 cm.","R. 2.2"],
["T","Les bandes de côté font partie du filet.",1,"Elles mesurent 5 cm × 1 m et sont considérées comme faisant partie du filet.","R. 2.3"],
["T","Les antennes sont fixées sur le bord intérieur des bandes de côté.",0,"Elles sont fixées sur le bord extérieur de chaque bande de côté.","R. 2.4"],
["T","Les antennes sont considérées comme faisant partie du filet.",1,"Elles délimitent latéralement l'espace de passage.","R. 2.4"],
["T","Les poteaux peuvent être fixés au sol à l'aide de câbles.",0,"Ils doivent être fixés au sol sans câbles, arrondis et lisses.","R. 2.5.2"],
["T","Les poteaux doivent avoir une hauteur de 2,55 m.",1,"Hauteur 2,55 m, de préférence réglables.","R. 2.5.1"],
["T","La pression intérieure du ballon doit être de 0,30 à 0,325 kg/cm².",1,"Soit 294,3 à 318,82 hPa.","R. 3.1"],
["T","Tous les ballons d'un match doivent avoir les mêmes caractéristiques.",1,"Circonférence, poids, pression, modèle, couleur… identiques.","R. 3.2"],
["T","Pour les compétitions FIVB, trois ballons et quatre ramasseurs sont utilisés.",0,"Cinq ballons et six ramasseurs (un à chaque angle de la zone libre et un derrière chaque arbitre).","R. 3.3"],
["T","Pour les compétitions FIVB, la ligne d'attaque est prolongée par 5 traits pointillés de 15 cm espacés de 20 cm.",1,"Sur une longueur totale de 1,75 m.","R. 1.3.4"],
["T","Le ballon doit obligatoirement être d'une seule couleur.",0,"Il peut être de couleur uniforme et claire, ou présenter une combinaison de couleurs.","R. 3.1"],
["T","Pour les compétitions FIVB, la zone libre mesure 5 m depuis les lignes de côté et 6,5 m depuis les lignes de fond.",1,"Ce sont les dimensions FIVB.","R. 1.1"],
["E","Seules les personnes inscrites sur la feuille de match peuvent normalement entrer dans la zone de compétition et participer à l'échauffement officiel.",1,"C'est la règle de base sur la composition des équipes.","R. 4.1.1"],
["E","Les joueurs qui ne sont pas en jeu peuvent s'échauffer avec un ballon dans leur aire d'échauffement pendant le jeu.",0,"Pendant le jeu, l'échauffement se fait sans ballon.","R. 4.2.3"],
["E","Pendant les intervalles de set, les joueurs peuvent s'échauffer avec des ballons dans leur propre zone libre.",1,"C'est autorisé pendant les intervalles.","R. 4.2.4"],
["E","Pendant les arrêts de jeu, les remplaçants peuvent s'échauffer sans ballon dans la zone libre derrière leur terrain.",1,"C'est prévu par la règle.","R. 4.2.3.2"],
["E","Les bancs d'équipe sont situés de part et d'autre de la table de marque, à l'extérieur de la zone libre.",1,"C'est leur emplacement réglementaire.","R. 4.2.1"],
["E","Les chaussures doivent avoir des semelles en caoutchouc ou composites, sans talon.",1,"Chaussures légères et souples, sans traces.","R. 4.3.2"],
["E","Sur le dos, les numéros doivent mesurer au moins 15 cm de haut.",0,"15 cm minimum sur la poitrine, 20 cm sur le dos.","R. 4.3.3.2"],
["E","La largeur de la bande formant le chiffre doit être d'au moins 2 cm.",1,"C'est la largeur minimale.","R. 4.3.3.2"],
["E","Le 1er arbitre peut autoriser des joueurs à jouer pieds nus.",1,"C'est un changement d'équipement qu'il peut autoriser.","R. 4.4.1"],
["E","Un joueur peut changer un maillot mouillé contre un maillot d'un autre numéro entre deux sets.",0,"Couleur, modèle et numéro doivent être identiques.","R. 4.4.2"],
["E","Par temps froid, l'équipe peut jouer en survêtement s'ils sont identiques et réglementairement numérotés.",1,"Sauf les libéros, qui gardent une couleur différente.","R. 4.4.3"],
["E","Les joueurs peuvent porter des lunettes ou des lentilles à leurs propres risques.",1,"C'est autorisé à leurs risques.","R. 4.5.2"],
["E","Les dispositifs de compression (protection contre les blessures) sont interdits.",0,"Ils peuvent être portés pour la protection ou le soutien.","R. 4.5.3"],
["E","Le capitaine en jeu peut demander à vérifier les positions des équipes.",1,"Ballon hors-jeu, il peut le demander.","R. 5.1.2.2"],
["E","Le capitaine en jeu peut demander des temps-morts même quand l'entraîneur est présent.",0,"Seulement en l'absence de l'entraîneur (et s'il n'y a pas d'adjoint qui le remplace).","R. 5.1.2.3"],
["E","Une réclamation officielle peut être inscrite en fin de match même si elle n'a pas été annoncée au 1er arbitre pendant le match.",0,"Le capitaine en jeu doit réserver ce droit immédiatement auprès du 1er arbitre.","R. 5.1.3.2 / 23.2.4"],
["E","Avant chaque set, l'entraîneur remet au 2e arbitre ou au marqueur la fiche de position remplie et signée.",1,"Avec une tablette, la transmission électronique est officielle.","R. 5.2.3.1"],
["E","L'entraîneur adjoint qui remplace l'entraîneur peut aussi entrer en jeu comme joueur.",0,"Il ne peut pas entrer au jeu comme joueur.","R. 5.3.2"],
["E","L'entraîneur adjoint assis sur le banc n'a pas de droit d'intervention.",1,"Sauf s'il remplace l'entraîneur absent.","R. 5.3.1"],
["E","Le capitaine et l'entraîneur sont tous deux responsables de la conduite et de la discipline de leur équipe.",1,"C'est le principe de la règle 5.","R. 5"],
["E","L'entraîneur et les autres membres de l'équipe peuvent donner des instructions aux joueurs sur l'aire de jeu.",1,"Sans perturber ni retarder le match.","R. 5.2.3.4"],
["E","À la fin du match, le capitaine remercie les arbitres et signe la feuille de match.",1,"Il ratifie ainsi le résultat.","R. 5.1.3.1"],
["S","Une équipe marque un point lorsque l'équipe adverse reçoit une pénalité.",1,"Un point est marqué par un ballon au sol adverse, une faute adverse ou une pénalité adverse.","R. 6.1.1"],
["S","Si l'équipe en réception gagne l'échange, elle marque un point et doit ensuite servir.",1,"Elle effectue alors une rotation.","R. 6.1.3.2"],
["S","Une équipe déclarée incomplète perd les points et les sets qu'elle avait déjà acquis.",0,"Elle conserve ses points et sets acquis ; l'adversaire reçoit ce qui lui manque.","R. 6.4.3"],
["S","Une équipe qui ne se présente pas à l'heure sans raison valable est déclarée forfait.",1,"Même score que pour un refus de jouer.","R. 6.4.2"],
["S","Si un set décisif doit être joué, un nouveau tirage au sort est effectué.",1,"Il décide du premier service et des côtés pour le 5e set.","R. 7.1"],
["S","En cas d'échauffements séparés, l'équipe qui reçoit en premier passe la première au filet.",0,"C'est l'équipe qui a le premier service qui passe en premier.","R. 7.2.3"],
["S","Une différence entre les positions sur le terrain et la fiche, constatée avant le début du set, entraîne une pénalité.",0,"Les joueurs reprennent les positions de la fiche, sans pénalité.","R. 7.3.5.1"],
["S","Si un joueur non inscrit sur la fiche de position est sur le terrain avant le début du set, l'entraîneur peut le garder en demandant un remplacement réglementaire.",1,"Le remplacement est enregistré sur la feuille de match.","R. 7.3.5.3"],
["S","La position 6 correspond à l'arrière droit.",0,"Le 6 est l'arrière centre ; l'arrière droit est le poste 1.","R. 7.4.1.2"],
["S","La position 4 correspond à l'avant gauche.",1,"Avants : 4 gauche, 3 centre, 2 droit.","R. 7.4.1.1"],
["S","Après la frappe du service, les joueurs peuvent occuper n'importe quelle position dans leur camp et dans la zone libre.",1,"Les contraintes de position ne valent qu'au moment de la frappe.","R. 7.4.4"],
["S","Un joueur entré sur un remplacement illégal, une fois le jeu repris, est traité comme une faute de position avec les conséquences d'un remplacement illégal.",1,"C'est ce que prévoit la règle.","R. 7.5.1"],
["S","En cas de faute de rotation, c'est le 2e arbitre qui arrête le jeu en sifflant.",0,"C'est le marqueur, avec le buzzer.","R. 7.7.1.1"],
["S","Si la faute de rotation n'est découverte qu'après la fin de l'échange, un seul point est donné à l'adversaire, quel que soit le résultat de l'échange.",1,"C'est précisé par la règle.","R. 7.7.1.1"],
["S","Le 2e set commence par le service de l'équipe qui avait servi en premier au 1er set.",0,"Il commence par le service de l'autre équipe.","R. 12.1.2"],
["S","Quand l'équipe au service gagne l'échange, le même joueur (ou son remplaçant) sert à nouveau.",1,"Pas de rotation dans ce cas.","R. 12.2.2.1"],
["S","La perte du service pour dépassement du temps limite compte comme un échange de jeu terminé.",1,"Comme l'octroi d'une pénalité.","R. 6.1.3"],
["S","Le ballon est en jeu dès le coup de sifflet du 1er arbitre.",0,"Il est en jeu à partir de la frappe de service autorisée.","R. 8.1"],
["S","Le ballon est hors-jeu au moment de la faute signalée par un coup de sifflet.",1,"Sans faute, au moment du coup de sifflet.","R. 8.2"],
["S","En compétition FIVB, l'échauffement officiel au filet dure 10 minutes ensemble.",1,"C'est la durée imposée par la FIVB.","R. 7.2.1"],
["S","Au moment de la frappe du service, l'équipe en réception doit être en ordre de rotation.",1,"Sinon, faute de position.","R. 7.4"],
["A","Une équipe peut récupérer le ballon au-delà de sa propre zone libre et au-dessus de la table de marque.",1,"C'est explicitement permis.","R. 9"],
["A","Une collision entre deux coéquipiers est une faute.",0,"Une collision entre joueurs ne constitue pas une faute.","R. 9.1.2.1"],
["A","Lorsque deux coéquipiers touchent le ballon simultanément, il est compté deux touches.",1,"Sauf au contre.","R. 9.1.2.1"],
["A","Lorsque deux coéquipiers vont au ballon mais qu'un seul le touche, une seule touche est comptée.",1,"C'est précisé par la règle.","R. 9.1.2.1"],
["A","Un joueur sur le point de toucher le filet peut être retenu par un coéquipier.",1,"C'est l'exception à la touche assistée.","R. 9.1.3"],
["A","Un joueur peut prendre appui sur un coéquipier pour atteindre le ballon.",0,"C'est une touche assistée, donc une faute.","R. 9.1.3"],
["A","Le ballon doit rebondir dans la direction du filet.",0,"Il peut rebondir dans n'importe quelle direction.","R. 9.2.2"],
["A","Si deux adversaires touchent simultanément le ballon au-dessus du filet et qu'il tombe dehors, la faute revient à l'équipe placée de l'autre côté du filet.",1,"C'est la règle des contacts simultanés.","R. 9.1.2.2"],
["A","Un contact prolongé et simultané entre deux adversaires au-dessus du filet est sanctionné comme ballon tenu.",0,"Le jeu continue.","R. 9.1.2.3"],
["A","Le ballon venant de l'adversaire peut toucher le filet lors de son franchissement.",1,"Ce n'est pas une faute.","R. 10.2"],
["A","Le ballon qui passe sous le filet vers le camp adverse reste en jeu jusqu'à ce qu'il ait complètement franchi le plan vertical du filet.",1,"Il peut donc encore être rattrapé.","R. 10.1.3"],
["A","Après sa frappe d'attaque, un joueur peut passer la main de l'autre côté du filet si le contact a eu lieu dans son propre espace.",1,"À condition que le ballon ne soit ni attrapé ni lancé.","R. 11.1.2"],
["A","Toucher le camp adverse avec la main est toujours une faute.",0,"C'est permis si cela ne gêne pas l'adversaire.","R. 11.2.2.2"],
["A","Un joueur peut pénétrer dans le camp adverse après que le ballon a été déclaré hors-jeu.",1,"Plus rien ne peut alors être gêné.","R. 11.2.3"],
["A","Un joueur peut pénétrer dans la zone libre adverse s'il ne gêne pas l'adversaire.",1,"C'est autorisé.","R. 11.2.4"],
["A","Toucher l'antenne pendant l'action de jouer le ballon est une faute.",1,"L'antenne fait partie du filet.","R. 11.4.4"],
["A","Utiliser le filet entre les antennes pour se stabiliser est une faute.",1,"C'est une interférence.","R. 11.4.4"],
["A","Un ballon venant de la 2e touche, passé par l'espace extérieur vers la zone libre adverse, peut être récupéré et renvoyé par l'espace extérieur.",0,"Seulement sur la 1re touche ; sur 2e ou 3e touche, il est hors-jeu dès qu'il traverse le plan du filet.","R. 10.1.2.3"],
["A","Quand un joueur va récupérer un ballon passé par l'espace extérieur, l'équipe adverse peut l'en empêcher.",0,"L'équipe adverse ne peut pas empêcher une telle action.","R. 10.1.2.2"],
["A","Un ballon saisi ou lancé, qui ne rebondit pas après la touche, est un ballon tenu.",1,"Définition du ballon tenu.","R. 9.3.3"],
["A","Au contre, des contacts consécutifs par un ou plusieurs contreurs sont permis s'ils ont lieu dans la même action.",1,"C'est une exception à la double touche.","R. 9.2.3.1"],
["A","Le ballon est dehors lorsque toute la partie qui touche le sol est entièrement en dehors des lignes.",1,"S'il touche la ligne, il est dedans.","R. 8.4.1"],
["A","Les joueurs peuvent toucher le poteau et les cordes à l'extérieur des antennes si cela n'interfère pas avec le jeu.",1,"Sauf touche assistée.","R. 11.3.2"],
["V","Le service peut être frappé avec les deux mains.",0,"Il est frappé avec une main ou n'importe quelle partie du bras.","R. 12.4.1"],
["V","Après la frappe du service, le serveur peut retomber à l'intérieur du terrain.",1,"Il peut aussi marcher hors de la zone de service.","R. 12.4.3"],
["V","Il y a écran même si la frappe du service est visible pour l'équipe qui reçoit.",0,"Si la frappe ou la trajectoire est visible, il ne s'agit pas d'un écran.","R. 12.5.2"],
["V","Le 1er arbitre peut avertir une équipe via le capitaine en jeu s'il soupçonne un écran délibéré.",1,"C'est prévu par la règle.","R. 12.5.3"],
["V","Un service qui touche un joueur de l'équipe au service est fautif.",1,"Faute après la frappe.","R. 12.6.2.1"],
["V","Un service qui touche la bande supérieure du filet entre les antennes et passe chez l'adversaire est fautif.",0,"Le ballon peut toucher le filet lors de son franchissement.","R. 10.2"],
["V","Un service qui passe au-dessus d'un écran est fautif.",1,"C'est une faute de service.","R. 12.6.2.3"],
["V","Le service et le contre sont considérés comme des frappes d'attaque.",0,"Toutes les actions vers l'adversaire SAUF le service et le contre sont des frappes d'attaque.","R. 13.1.1"],
["V","Un joueur avant peut attaquer à n'importe quelle hauteur si le contact a lieu dans son propre espace.",1,"C'est la règle de base.","R. 13.2.1"],
["V","Lors de son impulsion, un joueur arrière qui attaque au-dessus du filet peut poser le pied sur la ligne d'attaque.",0,"Son pied ne doit ni toucher ni franchir la ligne d'attaque.","R. 13.2.2.1"],
["V","Attaquer le service adverse est permis si le ballon se trouve derrière la zone avant.",1,"La faute ne concerne que le ballon en zone avant et entièrement au-dessus du filet.","R. 13.2.4"],
["V","Au moment du contact au contre, une partie du corps doit être plus haute que le sommet du filet.",1,"C'est la définition du contre.","R. 14.1.1"],
["V","Un contre qui envoie le ballon dehors n'est pas une faute, car la touche de contre ne compte pas.",0,"Le contre qui envoie le ballon dehors est une faute de contre.","R. 14.6.4"],
["V","Contrer le ballon dans l'espace adverse à l'extérieur des antennes est une faute.",1,"C'est une faute au contre.","R. 14.6.5"],
["V","Un joueur arrière (non libéro) qui fait une tentative de contre sans toucher le ballon commet une faute.",0,"Pour un arrière, seule la participation à un contre effectif est fautive.","R. 14.6.2"],
["V","Un libéro peut faire une manchette depuis sa zone avant vers un attaquant qui frappe au-dessus du filet.",1,"Seule la passe haute avec les doigts dans la zone avant est restreinte.","R. 19.3.1.4"],
["V","Un joueur ne peut pas attaquer un ballon entièrement au-dessus du filet provenant d'une passe haute avec les doigts du libéro faite dans sa zone avant.",1,"C'est une faute d'attaque.","R. 13.3.6"],
["V","Une passe haute avec les doigts du libéro faite derrière la zone avant peut être attaquée librement.",1,"La restriction ne vaut que dans la zone avant.","R. 19.3.1.4"],
["V","Le contre ne compte pas comme une des trois touches de l'équipe.",1,"Après un contre, l'équipe a encore 3 touches.","R. 14.4.1"],
["V","Un seul lancer ou lâcher du ballon est autorisé au service.",1,"Dribbler est permis, mais un seul lancer.","R. 12.4.2"],
["I","Les seules interruptions réglementaires sont les temps-morts et les remplacements.",1,"Définition des interruptions.","R. 15"],
["I","Une équipe peut demander un ou deux temps-morts et un remplacement dans la même interruption.",1,"Les demandes peuvent se suivre.","R. 15.2.1"],
["I","Une équipe peut faire deux demandes de remplacement consécutives dans la même interruption.",0,"C'est interdit ; plusieurs joueurs peuvent être remplacés dans une même demande.","R. 15.2.2"],
["I","Il doit y avoir un échange terminé entre deux demandes de remplacement séparées d'une même équipe, sauf blessure, expulsion ou disqualification.",1,"C'est la règle.","R. 15.2.3"],
["I","Un remplacement effectué avant le début du set n'est pas comptabilisé.",0,"Il est enregistré comme un remplacement régulier du set.","R. 15.3.2"],
["I","Pendant un temps-mort, les joueurs en jeu doivent aller dans la zone libre près de leur banc.",1,"C'est obligatoire.","R. 15.4.2"],
["I","L'entraîneur doit toujours faire le geste de remplacement.",0,"Seulement pour une blessure ou avant le début du set ; sinon l'entrée du remplaçant dans la zone vaut demande.","R. 15.10.3.1"],
["I","Si le remplaçant n'est pas prêt au moment de la demande, le remplacement est refusé et l'équipe est sanctionnée pour retard.",1,"C'est la règle.","R. 15.10.3.2"],
["I","Demander un temps-mort après le coup de sifflet autorisant le service est une demande non fondée.",1,"C'est trop tard.","R. 15.11.1.1"],
["I","Demander un 3e temps-mort dans un set est une demande non fondée.",1,"Le maximum est 2 par set.","R. 15.11.1.4"],
["I","La 2e demande non fondée d'une équipe dans le match constitue un retard de jeu.",1,"Toute nouvelle demande non fondée = retard.","R. 15.11.3"],
["I","Les sanctions pour retard sont remises à zéro à chaque set.",0,"Elles restent en vigueur pour tout le match.","R. 16.2.1.1"],
["I","Les sanctions pour retard infligées entre les sets s'appliquent au set suivant.",1,"C'est la règle.","R. 16.2.4"],
["I","En cas d'incident extérieur pendant l'échange, le point revient à l'équipe qui avait l'avantage.",0,"Le jeu est arrêté et l'échange est rejoué.","R. 17.2"],
["I","Après une interruption de moins de 4 heures, si le match reprend sur le même terrain, le set interrompu reprend avec le même score.",1,"Mêmes joueurs et positions.","R. 17.3.2.1"],
["I","Après une interruption de moins de 4 heures, si le match reprend sur un autre terrain, le set interrompu est annulé et rejoué.",1,"Avec les mêmes formations de départ.","R. 17.3.2.2"],
["I","Au changement de camp du set décisif, les positions des joueurs restent les mêmes.",1,"Seul le côté change.","R. 18.2.2"],
["I","Si le changement de camp du set décisif est oublié, les points marqués depuis le 8e point sont annulés.",0,"On change dès que l'erreur est signalée ; les points restent acquis.","R. 18.2.2"],
["I","Le changement de camp dans le 5e set est considéré comme un intervalle.",0,"Les définitions précisent que ce n'est pas un intervalle.","Définitions"],
["I","Un remplacement exceptionnel compte comme un remplacement régulier.",0,"Il ne compte pas comme régulier, mais il est enregistré et repris dans le total du set et du match.","R. 15.7"],
["I","Lors d'un remplacement multiple, si l'un est illégal, tous les remplacements sont refusés.",0,"Le légal est accordé, l'illégal refusé et sanctionné d'un retard.","R. 15.10.4"],
["I","Prolonger une interruption après avoir reçu l'ordre de reprendre le jeu est un retard de jeu.",1,"C'est un type de retard.","R. 16.1.2"],
["I","Après une demande rejetée et sanctionnée d'un avertissement pour retard, l'équipe peut encore demander une interruption dans la même interruption.",0,"Ce n'est pas permis avant la fin de l'échange suivant.","R. 15.2.4"],
["I","Le temps de récupération de 3 minutes peut être accordé plusieurs fois au même joueur dans un match.",0,"Une seule fois par match pour un même joueur.","R. 17.1.2"],
["I","L'intervalle entre le 2e et le 3e set peut être allongé jusqu'à 10 minutes.",1,"Par l'organisme compétent, à la demande de l'organisateur.","R. 18.1"],
["I","Pendant l'intervalle, on procède au changement de camp et à l'enregistrement des équipes sur la feuille de match.",1,"C'est ce que prévoit la règle.","R. 18.1"],
["L","À tout moment, un seul libéro peut se trouver sur le terrain.",1,"L'autre est le second libéro.","R. 19.1.3"],
["L","Les deux libéros d'une équipe doivent porter le même uniforme.",0,"Ils peuvent avoir des uniformes différents l'un de l'autre.","R. 19.2"],
["L","Le libéro peut servir s'il arrive en position 1.",0,"Il ne peut ni servir, ni contrer, ni tenter de contrer.","R. 19.3.1.3"],
["L","Un changement de libéro ne peut avoir lieu que ballon hors-jeu et avant le sifflet du service.",1,"Sauf début de set, après vérification des positions.","R. 19.3.2.4"],
["L","Le joueur régulier peut reprendre la place de n'importe lequel des deux libéros.",1,"C'est prévu par la règle.","R. 19.3.2.2"],
["L","Un changement illégal de libéro constaté avant l'échange suivant est corrigé et sanctionné d'un retard de jeu.",1,"C'est la procédure.","R. 19.3.2.9"],
["L","Un libéro déclaré inapte peut revenir au jeu plus tard dans le match.",0,"Il ne peut plus prendre part au jeu pour le reste du match.","R. 19.4.2.2"],
["L","Le libéro peut être déclaré inapte à jouer par l'entraîneur pour n'importe quelle raison.",1,"C'est explicitement prévu.","R. 19.4.1"],
["L","Si le libéro redésigné devient lui aussi inapte, d'autres redésignations sont permises.",1,"C'est autorisé.","R. 19.4.2.4"],
["L","Le capitaine d'équipe peut être redésigné comme nouveau libéro.",1,"Si l'entraîneur le demande.","R. 19.4.2.5"],
["L","Le numéro du libéro redésigné est inscrit dans la case remarques de la feuille de match.",1,"Et sur la feuille de contrôle du libéro.","R. 19.4.2.6"],
["L","Les changements impliquant le libéro comptent dans les 6 remplacements du set.",0,"Ils ne sont pas comptabilisés comme remplacements.","R. 19.3.2.1"],
["L","Le libéro et le joueur changé entrent et sortent par la zone de remplacement.",0,"Par la zone de changement du libéro.","R. 19.3.2.7"],
["L","En compétition FIVB senior, une équipe qui inscrit plus de 12 joueurs doit inscrire deux libéros.",1,"C'est obligatoire dans ce cas.","R. 19.1.1"],
["L","Le libéro peut faire une attaque depuis la zone libre si le ballon est entièrement au-dessus du filet.",0,"D'où que ce soit, y compris de la zone libre, c'est interdit.","R. 19.3.1.2"],
["L","Le maillot du libéro peut ne pas être numéroté.",0,"Il doit être numéroté comme les autres.","R. 19.2"],
["L","Le libéro peut remplacer n'importe quel joueur de la ligne arrière.",1,"Uniquement des joueurs arrières.","R. 19.3.1.1"],
["L","Si le libéro est expulsé et que l'équipe a deux libéros, il peut être immédiatement changé par le second libéro.",1,"C'est le résumé de la règle 19.","R. 19.5"],
["C","Les participants doivent accepter les décisions des arbitres sans les discuter.",1,"Avec un esprit sportif.","R. 20.1.2"],
["C","En cas de doute, n'importe quel joueur peut demander des éclaircissements à l'arbitre.",0,"Seulement via le capitaine en jeu.","R. 20.1.2"],
["C","La communication entre membres d'une même équipe pendant le match est autorisée.",1,"C'est explicitement autorisé.","R. 20.2.2"],
["C","Les comportements incorrects mineurs sont sanctionnés par un point pour l'adversaire.",0,"Ils ne sont pas sanctionnés : avertissement verbal, puis carton jaune.","R. 21.1"],
["C","Une conduite injurieuse comprend les gestes ou propos insultants ou diffamatoires, ou toute action exprimant le mépris.",1,"Définition de la règle.","R. 21.2.2"],
["C","L'agression comprend l'attaque physique réelle mais aussi un comportement agressif ou menaçant.",1,"Définition de la règle.","R. 21.2.3"],
["C","Un entraîneur expulsé peut rester sur le banc sans intervenir.",0,"Il doit se rendre au vestiaire jusqu'à la fin du set.","R. 21.3.2.1"],
["C","Les sanctions pour comportement incorrect sont des sanctions d'équipe.",0,"Ce sont des sanctions individuelles (les sanctions pour retard, elles, sont d'équipe).","R. 21.4.1"],
["C","Une expulsion pour conduite injurieuse nécessite une sanction préalable.",0,"Aucune sanction préalable n'est nécessaire.","R. 21.4.3"],
["C","Une disqualification se montre avec les cartons jaune et rouge tenus ensemble dans une main.",0,"Ensemble = expulsion ; dans deux mains séparées = disqualification.","R. 21.6"],
["C","Les sanctions pour comportement incorrect restent en vigueur pour toute la durée du match.",1,"Elles sont enregistrées sur la feuille de match.","R. 21.4.1"],
["C","Un avertissement pour retard se montre en couvrant le poignet avec un carton jaune.",1,"Rouge au poignet = pénalisation pour retard.","Fig. 11 (25)"],
["C","La répétition d'un comportement incorrect par le même membre est sanctionnée progressivement.",1,"Chaque nouvelle infraction entraîne une sanction plus sévère.","R. 21.4.2"],
["C","Le carton jaune pour comportement mineur est inscrit sur la feuille de match.",1,"Sans autre conséquence immédiate.","R. 21.1"],
["R","Le marqueur peut siffler pour signaler une faute de rotation.",0,"Il utilise le buzzer ; seuls les deux arbitres sifflent.","R. 22.2.1"],
["R","Les arbitres sifflent la fin de l'échange seulement s'ils sont sûrs de la faute et en ont identifié la nature.",1,"C'est la procédure.","R. 22.2.1.2"],
["R","Quand la faute est sifflée par le 2e arbitre, le 1er arbitre indique ensuite la nature de la faute.",0,"Le 1er arbitre indique seulement l'équipe qui va servir.","R. 22.2.3.2"],
["R","Les décisions du 1er arbitre pendant le match sont souveraines.",1,"Il peut annuler celles des autres officiels.","R. 23.2.1"],
["R","Le 1er arbitre peut décider sur des questions non prévues par les règles.",1,"Il a pouvoir de décision sur toutes les questions du jeu.","R. 23.2.3"],
["R","Le 2e arbitre peut remplacer le 1er arbitre si celui-ci devient incapable d'assurer sa tâche.",1,"C'est prévu.","R. 24.2.1"],
["R","Le 2e arbitre peut signaler, sans siffler, des fautes hors de sa compétence, mais sans insister.",1,"C'est prévu.","R. 24.2.2"],
["R","Le 2e arbitre siffle les fautes de position de l'équipe au service.",0,"C'est le 1er arbitre ; le 2e arbitre juge l'équipe en réception.","R. 23.3.2.3a / 24.3.2.2"],
["R","Si le marqueur ne peut pas continuer, c'est le 2e arbitre qui tient la feuille de match.",0,"C'est le marqueur adjoint qui le remplace.","R. 28.2"],
["R","Les juges de ligne utilisent un fanion de 40 × 40 cm.",1,"C'est la taille réglementaire.","R. 29.2.1"],
["R","Le geste d'un arbitre fait d'une seule main correspond au côté de l'équipe fautive ou demandeuse.",1,"C'est la règle des gestes.","R. 30.1"],
["R","L'arbitre de réserve remplace le 2e arbitre en cas d'absence ou si celui-ci devient 1er arbitre.",1,"C'est prévu.","R. 26.2.2"],
["R","À la fin du match, le marqueur fait d'abord signer les arbitres, puis les capitaines.",0,"Il signe lui-même, puis les capitaines, puis les arbitres.","R. 27.2.3.3"],
["R","Le 1er arbitre dirige le match du début à la fin et a autorité sur tous les membres des équipes et du corps arbitral.",1,"C'est son autorité.","R. 23.2.1"],
["R","Le 1er arbitre ne doit pas autoriser la discussion de ses décisions.",1,"Mais il donne des explications au capitaine en jeu qui le demande.","R. 23.2.4"],
["R","À la demande du 1er arbitre, un juge de ligne doit répéter son geste.",1,"C'est la règle.","R. 29.2.2"],
["F","Consigne FFvolley : si le terrain est décentré, le 1er arbitre indique aux capitaines, au tirage au sort, la limite de zone libre pour servir.",1,"C'est la consigne sur l'aire de jeu.","Consignes CFA R. 1"],
["F","Consigne FFvolley : un match peut commencer même si une maille du filet est cassée.",0,"Un match ne peut pas être joué avec une maille cassée.","Consignes CFA R. 2"],
["F","Consigne FFvolley : au début de chaque set, les juges de ligne vérifient les bandes latérales et la position des antennes.",1,"Bandes perpendiculaires, antennes au-dessus du bord extérieur des lignes de côté.","Consignes CFA R. 2"],
["F","Consigne FFvolley : le capitaine peut demander à vérifier les licences adverses à tout moment du match.",0,"Uniquement avant le tirage au sort, avec l'accord du 1er arbitre.","Consignes CFA R. 4"],
["F","Consigne FFvolley : manchons, bas de contention et t-shirts de compression à manches longues sont autorisés.",1,"C'est précisé dans les consignes.","Consignes CFA R. 4"],
["F","Consigne FFvolley : toute anomalie (matériel, organisation) doit être consignée dans la case remarques de la FDME.",1,"C'est un rappel des consignes.","Consignes CFA R. 4"],
["F","Consigne FFvolley : les remplaçants peuvent jouer avec un ballon pendant les sets.",0,"Ils ne peuvent pas jouer avec un ballon durant les sets.","Consignes CFA R. 5"],
["F","Consigne FFvolley : un nouveau capitaine en jeu doit lever le bras pour se signaler.",1,"Le 2nd arbitre peut aussi le désigner.","Consignes CFA R. 5"],
["F","Consigne FFvolley : l'entraîneur peut demander une explication au marqueur si le score ou le nombre d'interruptions lui semble incorrect.",1,"C'est prévu.","Consignes CFA R. 5"],
["F","Consigne FFvolley : si l'adversaire est pénalisé pendant une interruption et que l'équipe en réception tourne, elle peut remettre en poste 4 le joueur qu'elle venait de remplacer.",1,"Cas particulier rare mais réglementaire.","Consignes CFA R. 6"],
["F","Consigne FFvolley : la réponse à une demande d'explication du capitaine doit utiliser la terminologie du règlement.",1,"C'est la consigne.","Consignes CFA R. 6"],
["F","Consigne FFvolley : à la fin de chaque set, le 2nd arbitre demande de préférence d'abord la fiche de position de l'équipe qui a perdu le set.",0,"De préférence celle qui a gagné le set précédent.","Consignes CFA R. 7"],
["F","Consigne FFvolley : un entraîneur qui retarde systématiquement la remise de sa fiche de position est sanctionné d'un retard de jeu.",1,"C'est la consigne.","Consignes CFA R. 7"],
["F","Consigne FFvolley : en cas de faute de position, l'arbitre fait le geste en indiquant les deux joueurs fautifs.",1,"Au moment de la frappe du service.","Consignes CFA R. 7"],
["F","Consigne FFvolley : pour juger une faute de touche, le 1er arbitre doit tenir compte de la position du joueur avant et après la touche.",0,"Seule la partie du corps en contact avec le ballon compte.","Consignes CFA R. 9"],
["F","Consigne FFvolley : seules les fautes vues peuvent être sifflées.",1,"C'est rappelé dans les consignes.","Consignes CFA R. 9"],
["F","Consigne FFvolley : un contre qui accompagne ou porte le ballon est sanctionné comme ballon tenu.",1,"Le contre doit être une interception.","Consignes CFA R. 14"],
["F","Consigne FFvolley : le 2nd arbitre se concentre principalement sur la trajectoire du ballon.",0,"Il se concentre sur le filet, les pénétrations et l'antenne de son côté ; le 1er arbitre suit le ballon.","Consignes CFA R. 11"],
["F","Consigne FFvolley : face à un premier écran, l'arbitre commence par prévenir (sifflet ou parole).",1,"Puis avertissement au capitaine, puis faute.","Consignes CFA R. 12"],
["F","Consigne FFvolley : une feinte peut être faite avec la paume de la main si le contact est bref.",0,"Avec les doigts d'une seule main, contact bref, sans changement de direction.","Consignes CFA R. 13"],
["F","Consigne FFvolley : les joueurs peuvent reprendre leur place sur le terrain avant la fin du temps-mort.",1,"C'est autorisé.","Consignes CFA R. 15"],
["F","Consigne FFvolley : si le marqueur n'a pas d'avertisseur sonore, le 2nd arbitre siffle pour annoncer le remplacement.",1,"C'est la procédure.","Consignes CFA R. 15"],
["F","Consigne FFvolley : pour un remplacement, le 2nd arbitre se place près du poteau, entre celui-ci et la table de marque.",1,"Pour voir les joueurs et le marqueur.","Consignes CFA R. 15"],
["F","Consigne FFvolley : la sanction pour retard de jeu est attribuée au joueur fautif et non à l'équipe.",0,"C'est une sanction d'équipe.","Consignes CFA R. 16"],
["F","Consigne FFvolley : un avertissement pour retard s'inscrit dans la colonne A de la FDME.",1,"Pénalité : colonne P.","Consignes CFA R. 16"],
["F","Consigne FFvolley : une expulsion s'inscrit dans la colonne D de la FDME.",0,"Expulsion : colonne E ; disqualification : colonne D.","Consignes CFA R. 21"],
["F","Consigne FFvolley : l'intervalle prolongé entre le 2e et le 3e set doit être notifié au moment du tirage au sort.",1,"C'est la consigne.","Consignes CFA R. 18"],
["F","Consigne FFvolley : avec un système à un seul ballon, celui-ci est laissé à la table de marque pendant les intervalles.",1,"Avec 3 ballons, ils restent aux ramasseurs.","Consignes CFA R. 18"],
["F","Consigne FFvolley : pendant les temps-morts, le 2nd arbitre prend possession du ballon.",0,"Il ne doit pas prendre possession du ballon.","Consignes CFA R. 18"],
["F","Consigne FFvolley : avec deux libéros, le libéro actif est inscrit sur la 1re des deux lignes réservées.",1,"Avant la signature de l'entraîneur.","Consignes CFA R. 19"],
["F","Consigne FFvolley : les arbitres portent une ceinture noire et des chaussures blanches.",1,"Avec pantalon et maillot de la FFvolley.","Consignes CFA R. 22"],
["F","Consigne FFvolley : un téléphone est autorisé à la table de marque s'il est en mode silencieux.",0,"Aucun téléphone n'est autorisé à la table.","Consignes CFA R. 28"],
["F","Consigne FFvolley : l'observateur CFA peut s'asseoir à la table de marque.",1,"Avec le marqueur et l'assistant marqueur.","Consignes CFA R. 28"],
["F","Protocole FFvolley : le tirage au sort a lieu à H-29.",1,"Juste après la clôture de la feuille à H-30.","Consignes CFA Annexe D"],
["F","Protocole FFvolley : à H-12, le 2nd arbitre récupère les fiches de position du 1er set.",1,"Puis il les remet ensemble au marqueur.","Consignes CFA Annexe D"],
["F","Protocole FFvolley : à la présentation, le 1er arbitre a toujours son épaule droite près du filet.",0,"Son épaule gauche.","Consignes CFA Annexe D"],
["F","Protocole FFvolley : à la présentation, le capitaine se place en premier, puis le libéro, puis les autres joueurs.",1,"Le 2e libéro se place en fin d'alignement.","Consignes CFA Annexe D"],
["F","Consigne FFvolley : seuls le capitaine en jeu et l'entraîneur peuvent intervenir durant le match.",1,"Le 1er arbitre doit les identifier.","Consignes CFA R. 5"],
["F","Consigne FFvolley : pour l'équipe au service, les 5 joueurs autres que le serveur sont libres de leur position à l'intérieur du terrain.",1,"Ils gardent leur statut d'avant ou d'arrière.","Consignes CFA R. 12"],
["F","Consigne FFvolley : le serveur peut commencer son mouvement hors de la zone de service si son dernier appui est entièrement dans la zone au moment de la frappe ou du saut.",1,"C'est la consigne sur la position du serveur.","Consignes CFA R. 12"],
["F","Consigne FFvolley : si un ballon est joué dans le filet et touche un joueur adverse immobile, il n'y a pas de faute de filet.",1,"C'est rappelé dans les consignes.","Consignes CFA R. 11"],
["F","Consigne FFvolley : une demande non fondée qui a retardé le jeu est enregistrée comme retard de jeu.",1,"Sinon, simple demande non fondée.","Consignes CFA R. 16"],
["F","Consigne FFvolley : avant le set décisif, le 2nd arbitre donne le ballon au premier serveur du set.",1,"C'est la consigne.","Consignes CFA R. 18"]
];

// ---------- CONSTRUCTION DE LA BANQUE
const BANK=[],cnt={};
const add=(f,c,q,o,e,r,vf)=>{cnt[f]=(cnt[f]||0)+1;BANK.push({id:f+"-"+cnt[f],f,c,q,o,e,r,vf})};
Q.forEach(x=>add("h"+x[0],x[0],x[1],x[2],x[3],x[4]));
VF.forEach(x=>add("v"+x[0],x[0],"Vrai ou faux ? "+x[1],x[2]?["Vrai","Faux"]:["Faux","Vrai"],x[3],x[4],1));
const pickD=(good,pool,n=3)=>[...new Set(pool)].filter(x=>x!==good).slice(0,n);

// Scores de set
{
  const run=(pairs,dec)=>{let i=0;const T=dec?15:25;
    for(const [x,y] of pairs)for(const [a,b] of (x===y?[[x,y]]:[[x,y],[y,x]])){i++;
      const w=Math.max(a,b),l=Math.min(a,b),over=w>=T&&w-l>=2;
      const good=over?`Fin du set, gagné par ${a>b?"A":"B"}`:"Le jeu continue";
      const e=over?`${a>b?"A":"B"} a atteint ${w} points avec ${w-l} points d'écart.`:(w<T?`Aucune équipe n'a encore atteint ${T} points.`:`À ${a}-${b}, il manque les 2 points d'écart.`);
      add(dec?"sc5":"sc","S",`${dec?"5e set (décisif)":"Set "+(i%4+1)}, score : équipe A ${a} – ${b} équipe B. Que décide l'arbitre ?`,
        [good,...pickD(good,["Fin du set, gagné par A","Fin du set, gagné par B","Le jeu continue"])],
        e+` Un set ${dec?"décisif se gagne en 15":"se gagne en 25"} points avec au moins 2 points d'écart.`,dec?"R. 6.3.2":"R. 6.2")}};
  run([...[8,12,15,18,20,21,22,23].map(l=>[25,l]),...[24,25,26,27,28,29,30].map(l=>[l+2,l]),[24,23],[24,24],[25,24],[26,26],[27,26],[28,27],[23,21],[24,22],[30,29],[25,25],[29,28],[24,18]],0);
  run([...[4,7,9,11,12,13].map(l=>[15,l]),...[14,15,16,17,18,19].map(l=>[l+2,l]),[14,13],[14,14],[15,14],[16,16],[17,16],[13,11],[14,9],[19,18],[15,15],[12,12]],1);
}
// Suite du match
for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(const w of ["A","B"]){
  const na=a+(w==="A"),nb=b+(w==="B"),k=a+b+1,nx=Math.min(k+1,5);let good,e;
  if(na===3||nb===3){good=`${w} gagne le match ${Math.max(na,nb)}-${Math.min(na,nb)}`;e="Le match est gagné par l'équipe qui remporte 3 sets."}
  else if(na===2&&nb===2){good="Un 5e set décisif en 15 points, après un nouveau tirage au sort";e="À 2 sets partout, le 5e set se joue en 15 points (2 points d'écart), avec un nouveau tirage au sort."}
  else{good=`Le set n°${k+1} se joue en 25 points`;e="Aucune équipe n'a 3 sets : le set suivant est un set normal en 25 points."}
  add("mat","S",`Sets : équipe A ${a} – ${b} équipe B. L'équipe ${w} remporte le set n°${k}. Quelle est la suite ?`,
    [good,...pickD(good,[`${w} gagne le match 3-${Math.min(na,nb)}`,`Le set n°${nx} se joue en 25 points`,"Un 5e set décisif en 15 points, après un nouveau tirage au sort",`Le set n°${nx} se joue en 15 points sans tirage au sort`])],e,"R. 6.3 / 7.1")}
// Premier service de chaque set
for(const t of ["A","B"]){const o=t==="A"?"B":"A";
  [[2,o],[3,t],[4,o],[5,"T"]].forEach(([k,ans])=>{const good=ans==="T"?"L'équipe désignée par un nouveau tirage au sort":`L'équipe ${ans}`;
    add("prem","S",`L'équipe ${t} a servi en premier au 1er set. Quelle équipe sert en premier au set n°${k} ?`,[good,...pickD(good,["L'équipe A","L'équipe B","L'équipe désignée par un nouveau tirage au sort","L'équipe qui a gagné le set précédent"])],
      "Chaque set commence par le service de l'équipe qui n'a pas servi en premier au set précédent ; pour le 5e set, un nouveau tirage au sort décide.","R. 12.1")})}
// Rotations
{
  const FORMS=[[7,4,12,9,1,15],[3,10,6,14,8,2],[11,5,17,1,13,9],[2,18,4,7,16,10],[9,1,8,3,12,6],[14,6,2,11,5,19]];
  FORMS.forEach(F=>{const txt=F.map((n,i)=>`P${i+1} n°${n}`).join(" · ");
    for(let k=1;k<=5;k++){const at=p=>F[(p-1+k)%6];
      for(const [p,lab] of [[1,"est au service (poste 1)"],[4,"occupe le poste 4 (avant gauche)"],[6,"occupe le poste 6 (arrière centre)"]]){
        const g=at(p);
        add("rot","S",`Formation de départ : ${txt}. Depuis le début du set, l'équipe a effectué ${k} rotation${k>1?"s":""}. Quel joueur ${lab} ?`,
          [g,...pickD(g,[F[p-1],F[((p-1-k)%6+6)%6],F[(p+k)%6],...F])].map(n=>"n°"+n),
          `Chaque rotation décale les joueurs d'un poste dans le sens des aiguilles d'une montre (2→1, 1→6, 6→5…). Après ${k} rotation${k>1?"s":""}, le poste ${p} est occupé par le joueur parti du poste ${(p-1+k)%6+1}.`,"R. 7.6")}}});
  const NUM=[[8,1],[13,2],[4,3],[10,4],[15,5],[2,6],[6,1],[11,2],[17,3],[1,4],[9,5],[12,6],[3,1],[16,2],[7,3],[19,4],[5,5],[14,6],[18,1],[20,2],[10,3],[2,4],[11,5],[4,6]];
  NUM.forEach(([n,p],i)=>{const rec=i%12<6,np=rec?(p===1?6:p-1):p;
    add("mvt","S",`Le joueur n°${n} est en poste ${p}. Son équipe, ${rec?"en réception":"au service"}, gagne l'échange. Où se trouve-t-il pour le service suivant ?`,
      [`Poste ${np}`,...pickD(`Poste ${np}`,[`Poste ${p}`,`Poste ${p%6+1}`,`Poste ${p===1?6:p-1}`,`Poste ${(p+2)%6+1}`,`Poste ${(p+3)%6+1}`])],
      rec?"L'équipe qui regagne le service tourne d'un poste dans le sens des aiguilles d'une montre (2→1, 1→6…).":"L'équipe au service qui gagne l'échange garde le service sans tourner.","R. 7.6.2 / 12.2.2")})
}
// Fautes de position
{
  const PN={1:"arrière droit",2:"avant droit",3:"avant centre",4:"avant gauche",5:"arrière gauche",6:"arrière centre"};
  const P=(q,f,e,r)=>add("pos","S",q,f?["Faute de position","Pas de faute","Faute de rotation"]:["Pas de faute","Faute de position","Faute de rotation"],e,r);
  const pre="Équipe en réception, au moment de la frappe du service :";
  for(const [A,B] of [[2,1],[3,6],[4,5]]){
    P(`${pre} les deux pieds du joueur en poste ${B} (${PN[B]}) sont plus près de la ligne centrale que le pied avant du joueur en poste ${A} (${PN[A]}).`,1,`L'arrière doit être au même niveau ou avoir au moins une partie d'un pied plus éloignée de la ligne centrale que le pied avant de son avant correspondant. Faute sifflée par le 2e arbitre.`,"R. 7.4.3.1");
    P(`${pre} le joueur en poste ${B} a un pied plus éloigné de la ligne centrale que le pied avant du joueur en poste ${A}, son autre pied étant devant.`,0,"Il suffit qu'une partie d'un pied de l'arrière soit plus éloignée de la ligne centrale que le pied avant de l'avant correspondant.","R. 7.4.3.1");
    P(`${pre} le pied arrière du joueur en poste ${B} est exactement au même niveau que le pied avant du joueur en poste ${A}.`,0,"Être au même niveau est autorisé.","R. 7.4.3.1");
    P(`Équipe en réception, juste APRÈS la frappe du service : le joueur en poste ${B} passe devant le joueur en poste ${A}.`,0,"Après la frappe du service, les joueurs peuvent se déplacer librement dans leur camp.","R. 7.4.4");
  }
  for(const [A,B] of [[3,6],[4,5]])P(`Équipe AU SERVICE, au moment de la frappe : le joueur en poste ${B} (${PN[B]}) est collé au filet, devant le joueur en poste ${A}.`,0,"Les joueurs de l'équipe au service (hors serveur) sont libres de leur position dans leur camp ; ils gardent leur statut d'avant ou d'arrière pour attaquer et contrer.","R. 7.4 / Consignes CFA R. 7");
  for(const [Lp,Rp] of [[4,3],[3,2],[5,6],[6,1]]){
    P(`${pre} les deux pieds du joueur en poste ${Lp} (${PN[Lp]}) sont plus proches de la ligne de côté droite que les deux pieds du joueur en poste ${Rp} (${PN[Rp]}).`,1,`Le joueur en poste ${Rp} doit être au même niveau ou avoir une partie de pied plus proche de la ligne de côté droite que le pied le plus éloigné de cette ligne du joueur en poste ${Lp}. Ici, ils sont inversés.`,"R. 7.4.3.2");
    P(`${pre} le joueur en poste ${Lp} a un pied plus à droite que les pieds du joueur en poste ${Rp}, mais son autre pied est plus à gauche que ceux du poste ${Rp}.`,0,`Le joueur en poste ${Rp} a une partie de pied plus proche de la ligne de côté droite que le pied le plus à gauche du joueur en poste ${Lp} : c'est correct.`,"R. 7.4.3.2");
    P(`${pre} le pied gauche du joueur en poste ${Rp} est exactement au même niveau latéral que le pied gauche du joueur en poste ${Lp}, son pied droit étant plus à droite.`,0,"Le même niveau est autorisé, et le joueur de droite a bien une partie de pied plus à droite.","R. 7.4.3.2");
    P(`Équipe en réception, juste après la frappe du service : le joueur en poste ${Rp} croise et passe à gauche du joueur en poste ${Lp}.`,0,"Après la frappe, les déplacements sont libres.","R. 7.4.4");
  }
  for(const [Lp,Rp] of [[4,3],[3,2],[5,6]])P(`Équipe AU SERVICE, au moment de la frappe : le joueur en poste ${Rp} se trouve à gauche du joueur en poste ${Lp}.`,0,"Seul le serveur a une contrainte de position dans l'équipe au service ; les autres doivent seulement être dans leur camp.","R. 7.4 / Consignes CFA R. 7");
}
// Sanctions de comportement
{
  const SN={P:"Pénalisation (carton rouge)",E:"Expulsion (jaune + rouge ensemble)",D:"Disqualification (jaune + rouge séparés)",W:"Avertissement (carton jaune), sans sanction"};
  const ACT=["un joueur sur le terrain","un remplaçant assis sur le banc","l'entraîneur","l'entraîneur adjoint"];
  const ACTS=[["une conduite grossière","P"],["une conduite injurieuse (propos insultants)","E"],["une agression (geste physique menaçant)","D"]];
  const PREV=[[null,"n'avait reçu aucune sanction"],["P","avait déjà reçu une pénalisation pour conduite grossière"],["E","avait déjà été expulsé (conduite injurieuse) lors d'un set précédent"]];
  const rk={P:1,E:2,D:3},nx={P:"E",E:"D"};
  const CQ={P:"Pénalisation : un point et le service pour l'adversaire.",E:"Expulsion : le membre va au vestiaire jusqu'à la fin du set en cours.",D:"Disqualification : le membre va au vestiaire pour le reste du match."};
  ACT.forEach(who=>{PREV.forEach(([pv,pt])=>ACTS.forEach(([txt,base])=>{let res=base;if(pv&&rk[nx[pv]]>rk[res])res=nx[pv];
      add("san","C",`Pendant le match, ${who}, qui ${pt}, commet ${txt}. Quelle sanction ?`,[SN[res],...pickD(SN[res],Object.values(SN))],
        (pv?"Sanction progressive : une nouvelle infraction du même membre entraîne une sanction plus sévère. ":"")+CQ[res],"R. 21.3 / 21.4.2 / Fig. 9")}));
    add("san","C",`${who[0].toUpperCase()+who.slice(1)} proteste légèrement contre une décision (comportement mineur). L'équipe n'a encore reçu aucun avertissement. Que fait le 1er arbitre ?`,
      ["Un avertissement verbal via le capitaine en jeu","Un carton jaune immédiatement","Une pénalisation (carton rouge)","Une expulsion"],"Comportement mineur, étape 1 : avertissement verbal via le capitaine en jeu ; étape 2 : carton jaune. Ce ne sont pas des sanctions.","R. 21.1");
    for(const s of ["P","E","D"])add("csq","C",`Quelle est la conséquence d'une ${SN[s].split(" (")[0].toLowerCase()} infligée à ${who} ?`,
      [["Un point et le service pour l'adversaire","Vestiaire jusqu'à la fin du set en cours","Vestiaire pour le reste du match"][rk[s]-1],...pickD(["Un point et le service pour l'adversaire","Vestiaire jusqu'à la fin du set en cours","Vestiaire pour le reste du match"][rk[s]-1],["Un point et le service pour l'adversaire","Vestiaire jusqu'à la fin du set en cours","Vestiaire pour le reste du match","Aucune conséquence, simple inscription sur la feuille"])],CQ[s],"R. 21.3 / Fig. 9")});
}
// Retards
{
  const RT=["demande un remplacement illégal","tarde à reprendre le jeu après un temps-mort malgré le signal","fait sa 2e demande non fondée du match","a un joueur qui refait ses lacets pour retarder la reprise","n'a pas son remplaçant prêt au moment de la demande de remplacement"];
  const W="Avertissement pour retard (carton jaune au poignet), sans point",PN2="Pénalisation pour retard : point et service à l'adversaire (carton rouge au poignet)";
  [[0,"n'a encore reçu aucune sanction de retard dans le match"],[1,"a reçu un avertissement pour retard au set précédent"],[2,"a déjà reçu un avertissement et une pénalisation pour retard"]].forEach(([n,pt])=>RT.forEach(t=>{const g=n?PN2:W;
    add("ret","I",`Une équipe qui ${pt} ${t}. Quelle sanction ?`,[g,n?W:PN2,"Expulsion du membre concerné","Aucune sanction, simple remarque sur la feuille"],
      "1er retard dans le match : avertissement pour retard. 2e et suivants, par n'importe quel membre et pour n'importe quel motif : pénalisation. Ce sont des sanctions d'équipe valables tout le match.","R. 16.2")}));
}
// Gestes officiels
{
  const G=[["Autorisation de servir","Déplacer la main pour indiquer la direction du service"],["Équipe au service","Étendre le bras du côté de l'équipe qui va servir"],["Changement de camp","Lever les avant-bras devant et derrière et les tourner autour du corps"],["Temps-mort","Poser la paume d'une main sur les doigts de l'autre tenus verticalement (forme de T)"],["Remplacement","Faire tourner un avant-bras autour de l'autre"],["Avertissement pour comportement","Montrer un carton jaune"],["Pénalité pour comportement","Montrer un carton rouge"],["Expulsion","Montrer les cartons jaune et rouge joints"],["Disqualification","Montrer les cartons jaune et rouge dans deux mains séparées"],["Fin de set ou de match","Croiser les avant-bras devant la poitrine, mains ouvertes"],["Ballon non lancé ou lâché au service","Lever le bras tendu, paume de la main vers le haut"],["Retard au service","Lever huit doigts écartés"],["Faute de contre ou écran","Lever verticalement les deux bras, paumes vers l'avant"],["Faute de position ou de rotation","Faire un mouvement circulaire avec l'index"],["Ballon dedans","Étendre le bras et les doigts vers le sol"],["Ballon dehors","Lever les avant-bras verticalement, mains ouvertes, paumes vers soi"],["Ballon tenu","Lever lentement l'avant-bras, paume de la main vers le haut"],["Double contact","Lever deux doigts écartés"],["Quatre touches","Lever quatre doigts écartés"],["Filet touché par un joueur","Indiquer le côté du filet concerné avec la main correspondante"],["Franchissement au-dessus du filet","Placer une main au-dessus du filet, paume vers le bas"],["Faute d'attaque","Faire un mouvement de haut en bas avec l'avant-bras, main ouverte"],["Pénétration dans le camp adverse ou ballon sous le filet","Montrer du doigt la ligne centrale ou la ligne concernée"],["Double faute et échange à rejouer","Lever verticalement les deux pouces"],["Ballon touché","Frotter avec la paume d'une main les doigts de l'autre placés verticalement"],["Retard de jeu","Couvrir le poignet avec un carton jaune ou rouge"]];
  const LJ=[["Ballon dedans","Pointer le fanion vers le sol"],["Ballon dehors","Lever le fanion verticalement"],["Ballon touché","Lever le fanion et toucher le dessus avec la paume de la main libre"],["Faute d'espace de passage, objet extérieur ou faute de pied au service","Agiter le fanion au-dessus de la tête et montrer l'antenne ou la ligne"],["Jugement impossible","Lever et croiser les bras et les mains devant la poitrine"]];
  const mk=(L,who,ref)=>L.forEach(([m,g],i)=>{const om=L.map(x=>x[0]),og=L.map(x=>x[1]),rot=a=>[...a.slice(i+1),...a.slice(0,i)];
    add("ges","R",`${who} : « ${g} ». Que signifie ce geste ?`,[m,...pickD(m,rot(om))],`Geste officiel : ${m.toLowerCase()}.`,ref);
    add("ges","R",`Quel est le geste officiel ${who==="Geste du juge de ligne"?"du juge de ligne":"de l'arbitre"} pour : ${m.toLowerCase()} ?`,[g,...pickD(g,rot(og))],`Geste officiel : ${g.toLowerCase()}.`,ref)});
  mk(G,"Geste de l'arbitre","Fig. 11");mk(LJ,"Geste du juge de ligne","Fig. 12");
}
// Qui est responsable ?
{
  const W={a:"Le 1er arbitre",b:"Le 2e arbitre",m:"Le marqueur",j:"Le juge de ligne"};
  [["les fautes du serveur dans l'exécution du service","a","R. 23.3.2.3a"],["les fautes de position de l'équipe au service","a","R. 23.3.2.3a"],["l'écran au service","a","R. 23.3.2.3a"],["le ballon tenu","a","R. 23.3.2.3b"],["la double touche","a","R. 23.3.2.3b"],["les quatre touches","a","R. 23.3.2.3b"],["le franchissement au-dessus du filet, principalement du côté de l'attaquant","a","R. 23.3.2.3c"],["la faute d'attaque après une passe haute du libéro dans sa zone avant (consigne FFvolley)","a","Consignes CFA R. 13"],["l'autorisation du service par un coup de sifflet","a","R. 12.3"],["le tirage au sort avant le match","a","R. 23.3.1.2"],["les sanctions pour comportement incorrect","a","R. 23.3.2.2"],["le contrôle de l'échauffement des équipes avant le match","a","R. 23.3.1.3"],
   ["la pénétration dans le camp adverse et l'espace sous le filet","b","R. 24.3.2.1"],["les fautes de position de l'équipe en réception","b","R. 24.3.2.2"],["le contact fautif d'un joueur avec le filet, prioritairement du côté du contre","b","R. 24.3.2.3"],["le contact du ballon avec un objet extérieur","b","R. 24.3.2.5"],["l'autorisation des remplacements","b","R. 15.10.3.3"],["l'octroi des 3 minutes de récupération à un joueur blessé","b","R. 24.2.8"],["la vérification des positions sur le terrain au début de chaque set","b","R. 24.3.1"],["la vérification de l'état du sol, principalement dans la zone avant","b","R. 24.2.9"],["le contrôle des membres de l'équipe sur le banc","b","R. 24.2.4"],
   ["signaler une erreur d'ordre au service immédiatement après la frappe","m","R. 27.2.2.2"],["annoncer aux arbitres le 8e point du set décisif","m","R. 27.2.2.5"],["contrôler la durée des intervalles entre les sets","m","R. 27.2.2.8"],["enregistrer les points marqués sur la feuille de match","m","R. 27.2.2.1"],["signaler aux arbitres une demande d'interruption non fondée","m","R. 27.2.2.4"],
   ["signaler un ballon dedans ou dehors tombé près de sa ligne","j","R. 29.2.1.1"],["signaler un ballon dehors touché par l'équipe qui le reçoit","j","R. 29.2.1.2"],["signaler la faute de pied du serveur","j","R. 29.2.1.5"],["signaler un joueur (autre que le serveur) hors de son camp au moment de la frappe du service","j","R. 29.2.1.4"],["signaler le contact d'un joueur avec les 80 cm supérieurs de l'antenne de son côté","j","R. 29.2.1.6"]
  ].forEach(([t,w,r])=>add("qui","R",`Qui est chargé de juger ou de signaler : ${t} ?`,[W[w],...pickD(W[w],Object.values(W))],`C'est une responsabilité de ${W[w].toLowerCase()}.`,r));
}
// Dedans / dehors
[["Le ballon touche la ligne de côté.","Dedans","Les lignes font partie du terrain.","R. 8.3"],["Le ballon touche juste le bord de la ligne de fond.","Dedans","Une partie du ballon touche la ligne : il est dedans.","R. 8.3"],["Le ballon touche le sol à 1 cm à l'extérieur de la ligne de côté.","Dehors","Toute la partie en contact avec le sol est hors des lignes.","R. 8.4.1"],["Le ballon touche le plafond.","Dehors","Plafond = dehors.","R. 8.4.2"],["Le ballon touche la chaise du 1er arbitre.","Dehors","C'est un objet extérieur.","R. 8.4.2"],["Le ballon touche la table de marque.","Dehors","C'est un objet extérieur.","R. 8.4.2"],["Le ballon touche un spectateur.","Dehors","Personne extérieure au jeu.","R. 8.4.2"],["Le ballon touche l'antenne.","Dehors","Ballon qui touche l'antenne = dehors.","R. 8.4.3"],["Le ballon touche le poteau.","Dehors","Poteau = dehors.","R. 8.4.3"],["Le ballon touche le filet à l'extérieur de la bande de côté.","Dehors","Le filet à l'extérieur des bandes de côté rend le ballon dehors.","R. 8.4.3"],["Le service touche la bande supérieure du filet entre les antennes et passe chez l'adversaire.","Le jeu continue","Le ballon peut toucher le filet en le franchissant.","R. 10.2"],["Une attaque passe au-dessus de l'antenne vers le camp adverse.","Dehors","Le ballon doit passer dans l'espace de passage, entre les antennes.","R. 8.4.4"],["Le ballon passe entièrement sous le filet vers le camp adverse.","Dehors","Il a franchi entièrement l'espace inférieur.","R. 8.4.5"],["La 2e touche part dans le filet et un coéquipier reprend le ballon en 3e touche.","Le jeu continue","Un ballon envoyé dans le filet peut être repris dans la limite des 3 touches.","R. 10.3.1"],["La 3e touche passe par l'espace extérieur vers la zone libre adverse.","Dehors","Sur 2e ou 3e touche, il est hors-jeu dès qu'il traverse le plan du filet.","R. 10.1.2.3"],["La 1re touche part par l'espace extérieur vers la zone libre adverse ; un joueur la récupère sans toucher le camp adverse.","Le jeu continue","Sur 1re touche, le ballon peut être rejoué s'il revient par l'espace extérieur du même côté.","R. 10.1.2"],["Un joueur va récupérer le ballon au-dessus de la table de marque.","Le jeu continue","Le ballon peut être récupéré au-dessus de la table de marque.","R. 9"],["Le ballon touche un panneau publicitaire derrière la zone libre.","Dehors","Objet extérieur.","R. 8.4.2"],["Le ballon touche le câble du filet à l'extérieur de l'antenne.","Dehors","Câbles = dehors.","R. 8.4.3"]
].forEach(([s,g,e,r])=>add("io","A",`Que se passe-t-il ? ${s}`,[g,...pickD(g,["Dedans","Dehors","Le jeu continue","L'échange est rejoué"])],e,r));
// Issue d'une faute
{
  const FA=[["une faute de quatre touches","b"],["un ballon tenu","b"],["une double touche","b"],["un contact avec le filet entre les antennes pendant l'action de jouer le ballon","b"],["une pénétration complète du pied dans le camp adverse","b"],["une faute d'attaque d'un joueur arrière","b"],["un contre effectif réalisé par un joueur arrière","b"],["une touche assistée (appui sur un coéquipier)","b"],["une 2e sanction de retard de jeu dans le match","b"],["une 1re conduite grossière dans le match","b"],
    ["un service frappé plus de 8 secondes après le sifflet","s"],["une faute de pied du serveur sur la ligne de fond","s"],["un écran au service","s"],["un service qui tombe dehors","s"],["un service qui touche un coéquipier du serveur","s"],["une faute de rotation (mauvais serveur)","s"],["un joueur (autre que le serveur) hors de son camp au moment de la frappe","s"],
    ["une faute de position (ordre de rotation non respecté en réception)","r"],["un contre du service adverse","r"],["une attaque du service en zone avant, ballon entièrement au-dessus du filet","r"]];
  const GA="Point pour B, qui obtient le service et effectue une rotation",GB="Point pour A, qui garde le service",RJ="L'échange est rejoué",NF="Pas de faute, le jeu continue";
  FA.forEach(([f,t])=>{for(const who of (t==="b"?["A","B"]:t==="s"?["A"]:["B"])){const g=who==="A"?GA:GB;
    add("iss","A",`L'équipe A est au service. L'équipe ${who} (${who==="A"?"au service":"en réception"}) commet ${f}. Quelle est l'issue ?`,[g,...pickD(g,[GA,GB,RJ,NF])],
      `C'est une faute de l'équipe ${who} : l'adversaire marque un point${who==="A"?" et récupère le service, avec une rotation":" et, étant déjà au service, le garde"}.`,"R. 6.1.3")}});
  [["les deux équipes commettent une faute exactement en même temps",RJ,"Double faute : l'échange est rejoué.","R. 6.1.2.2"],["un ballon venant d'un autre terrain roule dans le camp pendant l'échange",RJ,"Incident extérieur : l'échange est rejoué.","R. 17.2"],["le ballon déchire le filet",RJ,"L'échange est annulé et rejoué.","R. 10.3.2"],["le joueur qui vient de contrer touche à nouveau le ballon juste après",NF,"La première touche après le contre peut être faite par le contreur.","R. 14.4.2"],["un joueur touche le poteau sans interférer avec le jeu",NF,"Toucher le poteau hors des antennes sans interférer n'est pas une faute.","R. 11.3.2"]
  ].forEach(([s,g,e,r])=>add("iss","A",`L'équipe A est au service. Pendant l'échange, ${s}. Quelle est l'issue ?`,[g,...pickD(g,[GA,GB,RJ,NF])],e,r));
}
// Remplacements
{
  const NS=[[4,11,9,15],[7,16,2,13],[10,3,18,6],[12,8,5,1],[14,19,7,3],[6,20,13,10],[1,17,11,2]];
  const LG="Remplacement légal",IL="Remplacement illégal",EX="Remplacement exceptionnel";
  NS.forEach(([S,R,Qn,T])=>{const A=(q,g,e,r)=>add("rem","I",q,[g,...pickD(g,[LG,IL,EX])],e,r);
    A(`Le n°${S} (formation de départ) a été remplacé par le n°${R}. Plus tard dans le set, le n°${S} revient à la place du n°${R}.`,LG,"Un joueur de départ peut sortir une fois et revenir une fois, à sa place, pour le joueur qui l'avait remplacé.","R. 15.6.1");
    A(`Le n°${S} (formation de départ) a été remplacé par le n°${R}. Plus tard dans le set, le n°${Qn} veut entrer à la place du n°${R}.`,IL,`Le n°${R} ne peut être remplacé que par le n°${S}, le joueur de départ qu'il a remplacé.`,"R. 15.6.2");
    A(`Le n°${S} (formation de départ) est sorti pour le n°${R}, puis est revenu. Plus tard dans le même set, le n°${S} veut ressortir pour le n°${R}.`,IL,"Un joueur de départ ne peut sortir qu'une fois par set.","R. 15.6.1");
    A(`Le n°${S} (formation de départ) a été remplacé par le n°${R}. Plus tard, le n°${S} veut entrer à la place du n°${T}.`,IL,"Il ne peut revenir qu'à sa place dans la formation de départ.","R. 15.6.1");
    A(`Au set précédent, le n°${S} a été remplacé par le n°${R} sans revenir. Dans ce nouveau set, le n°${S} est dans la formation de départ et est remplacé par le n°${Qn}.`,LG,"Les limitations de remplacement repartent à zéro à chaque set.","R. 15.6");
    A(`Le n°${R} est entré pour le n°${S}, puis est ressorti. Plus tard dans le même set, le n°${R} veut entrer à la place du n°${T}.`,IL,"Un remplaçant n'entre qu'une fois par set.","R. 15.6.2");
    A(`L'équipe a déjà effectué 6 remplacements dans le set. Elle demande le n°${Qn} pour le n°${T}.`,IL,"Maximum 6 remplacements par set : la demande est non fondée.","R. 15.1 / 15.11.1.4");
    A(`Le n°${S}, blessé, ne peut pas continuer et aucun remplacement régulier n'est possible. Le n°${Qn}, qui n'est pas sur le terrain, le remplace.`,EX,`C'est un remplacement exceptionnel, hors limites : le n°${S} ne pourra plus rejouer du match.`,"R. 15.7");
  });
}
// Libéro
{
  const NL=[[5,17,6,10],[1,20,9,3],[13,7,2,11],[18,16,4,8],[3,14,12,7],[19,2,10,15]];
  NL.forEach(([L,L2,P,X])=>{const C=(q,g,e,r)=>add("lib","L",q,[g,...pickD(g,["Changement légal","Changement illégal","Remplacement régulier à enregistrer"])],e,r);
    const A=(q,g,e,r)=>add("lib","L",q,[g,...pickD(g,["Action légale","Faute d'attaque","Faute du libéro, point à l'adversaire"])],e,r);
    C(`Le libéro n°${L} est entré à la place du n°${P}. Après un échange terminé, le n°${X} (qui n'est pas le n°${P}) entre à la place du libéro.`,"Changement illégal",`Le libéro ne peut être changé que par le joueur qu'il a remplacé (n°${P}) ou par le second libéro.`,"R. 19.3.2.2");
    C(`Le libéro n°${L} est entré à la place du n°${P}. Après un échange terminé, le second libéro n°${L2} prend sa place.`,"Changement légal","Le libéro actif peut être changé par le second libéro.","R. 19.3.2.2");
    C(`Le libéro n°${L} entre à la place du n°${P} ; pendant la même interruption, le n°${P} revient à la place du libéro.`,"Changement illégal","Il faut un échange de jeu terminé entre deux changements du libéro.","R. 19.3.2.1");
    C(`Le n°${P}, joueur avant en poste 4, est changé par le libéro n°${L}.`,"Changement illégal","Le libéro ne peut remplacer qu'un joueur de la ligne arrière.","R. 19.3.1.1");
    add("lib","L",`Le libéro n°${L} est en poste 5 à la place du n°${P}. Son équipe regagne le service et tourne : le libéro doit passer en poste 4. Que se passe-t-il ?`,[`Il doit quitter le terrain : le n°${P} revient`,"Il reste en poste 4 sans pouvoir attaquer ni contrer","N'importe quel remplaçant le remplace",`Le second libéro n°${L2} le remplace en poste 4`],"Le libéro ne joue que comme arrière : il doit être changé par le joueur qu'il avait remplacé.","R. 19.3.1.2 / 19.3.2.2");
    A(`Le libéro n°${L} fait une passe haute avec les doigts depuis sa zone avant ; le n°${X} attaque un ballon dont une partie est plus basse que le haut du filet.`,"Action légale","La restriction ne vaut que si le ballon est entièrement au-dessus du filet.","R. 13.3.6");
    A(`Le libéro n°${L} fait une manchette depuis sa zone avant ; le n°${X} smashe un ballon entièrement au-dessus du filet.`,"Action légale","Seule la passe haute avec les doigts dans la zone avant est restreinte.","R. 19.3.1.4");
    A(`Le libéro n°${L} fait une passe haute avec les doigts derrière la ligne des 3 m ; le n°${X} smashe un ballon entièrement au-dessus du filet.`,"Action légale","Depuis la zone arrière, la passe du libéro peut être attaquée librement.","R. 19.3.1.4");
    A(`Le libéro n°${L} fait une passe haute avec les doigts, un pied posé sur la ligne d'attaque ; le n°${X} smashe un ballon entièrement au-dessus du filet et l'attaque est effective.`,"Faute d'attaque","La ligne d'attaque fait partie de la zone avant : la passe est jugée faite dans la zone avant.","R. 1.4.1 / 13.3.6");
  });
}
// Temps-morts et remplacements restants
for(let s=1;s<=5;s++)for(let n=0;n<=2;n++){const g=n<2?"Le temps-mort est accordé (30 secondes)":"Refusé : demande non fondée, enregistrée (sans sanction si c'est la 1re du match et sans retard)";
  add("tm","I",`Set n°${s} : l'équipe a déjà pris ${n} temps-mort${n>1?"s":""} et en demande un autre, ballon hors-jeu, avant le sifflet du service.`,[g,...pickD(g,["Le temps-mort est accordé (30 secondes)","Refusé : demande non fondée, enregistrée (sans sanction si c'est la 1re du match et sans retard)","Pénalisation pour retard immédiate","Accordé, mais il ne dure que 15 secondes"])],"Chaque équipe a droit à 2 temps-morts de 30 secondes par set.","R. 15.1 / 15.11")}
for(let n=0;n<=6;n++)add("tm","I",`L'équipe a déjà effectué ${n} remplacement${n>1?"s":""} dans ce set. Combien peut-elle encore en faire dans ce set ?`,[String(6-n),...pickD(String(6-n),[String((7-n)%8),String((8-n)%8),String((13-n)%8)])],"6 remplacements maximum par set (le 2e arbitre signale les 5e et 6e).","R. 15.1 / 24.2.7");
// Changement de camp
{
  const CH="Changement de camp immédiat, positions inchangées",NO="Pas de changement de camp maintenant",FG="On change dès que l'erreur est signalée, le score reste acquis";
  const C=(q,g,e)=>add("cmp","I",q,[g,...pickD(g,[CH,NO,FG,"Changement de camp et nouvelle rotation des deux équipes"])],e,"R. 18.2.2");
  for(const [a,b] of [[8,0],[8,3],[8,5],[8,6],[8,7]]){C(`5e set : l'équipe A vient de marquer et mène ${a}–${b}.`,CH,"Dans le set décisif, on change de camp dès que l'équipe qui mène atteint 8 points.");C(`5e set : l'équipe B vient de marquer, score A ${b}–${a} B.`,CH,"Dès que l'équipe qui mène atteint 8 points, changement sans délai.")}
  for(const [a,b] of [[7,4],[7,6],[7,7],[6,6],[5,7]])C(`5e set, score : A ${a}–${b} B.`,NO,"Aucune équipe n'a encore atteint 8 points.");
  for(const [a,b,s] of [[8,5,2],[8,3,3],[8,6,4]])C(`Set n°${s}, score : A ${a}–${b} B.`,NO,"On ne change de camp en cours de set que dans le set décisif.");
  for(const [a,b] of [[10,6],[9,8],[12,9]])C(`5e set, score A ${a}–${b} B : on s'aperçoit que le changement de camp à 8 points a été oublié.`,FG,"Le changement se fait dès que l'erreur est signalée ; les points marqués restent acquis.");
}

// Valeurs chiffrées
{
  const V=[["2,43 m","la hauteur du filet pour les hommes","R. 2.1.1","T"],["2,24 m","la hauteur du filet pour les femmes","R. 2.1.1","T"],["7 m","la hauteur minimale de l'espace de jeu libre","R. 1.1","T"],["1,80 m","la longueur de l'antenne","R. 2.4","T"],["80 cm","la partie de l'antenne qui dépasse le haut du filet","R. 2.4","T"],["2,55 m","la hauteur des poteaux","R. 2.5.1","T"],["65 à 67 cm","la circonférence du ballon","R. 3.1","T"],["260 à 280 g","le poids du ballon","R. 3.1","T"],["0,30 à 0,325 kg/cm²","la pression intérieure du ballon","R. 3.1","T"],["10 °C","la température minimale de la salle","R. 1.5","T"],["300 lux","l'éclairage minimal (hors FIVB)","R. 1.6","T"],["2000 lux","l'éclairage minimal en compétition FIVB","R. 1.6","T"],["8 secondes","le délai pour frapper le service après le sifflet","R. 12.4.4","V"],["30 secondes","la durée d'un temps-mort","R. 15.4.1","I"],["6","le nombre maximal de remplacements par set","R. 15.1","I"],["8 points","le score de l'équipe qui mène déclenchant le changement de camp au 5e set","R. 18.2.2","I"],["4 heures","la durée d'interruption au-delà de laquelle tout le match est rejoué","R. 17.3.3","I"],["15 points","le score à atteindre dans le set décisif","R. 6.3.2","S"],["25 points","le score à atteindre dans un set non décisif","R. 6.2","S"],["8 × 2 cm","la taille de la barrette du capitaine","R. 4.3.4","E"],["1 à 20","les numéros de maillot prévus par la règle FIVB de base","R. 4.3.3","E"],["1 à 99","les numéros de maillot autorisés en FFvolley","Consignes CFA R. 4","F"],["40 × 40 cm","la taille du fanion des juges de ligne","R. 29.2.1","R"],["50 cm","la hauteur de la vue du 1er arbitre au-dessus du filet","R. 23.1","R"],["H-30","la clôture de la feuille de match (protocole FFvolley)","Consignes CFA Annexe D","F"],["9,50 à 10 m","la longueur du filet","R. 2.2","T"],["12,5 m","la hauteur minimale de l'espace libre en compétition FIVB","R. 1.1","T"]];
  const M=V.map(x=>x[1]);
  V.forEach(([v,m,r,c],i)=>add("val",c,`Dans les règles, à quoi correspond la valeur « ${v} » ?`,[m,...pickD(m,[M[(i+5)%M.length],M[(i+11)%M.length],M[(i+17)%M.length],M[(i+3)%M.length]])],`${v[0].toUpperCase()+v.slice(1)} : ${m}.`,r));
}
// ---------- APPLICATION
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let seen=new Set(store.get("vq-seen",[]));
const saveSeen=()=>store.set("vq-seen",[...seen]);

let sel=new Set(store.get("vq-cats",Object.keys(CATS))),num=store.get("vq-num",20),run=null,cur=0,filt="all";
const NUMS=[10,20,40,100];

function renderHome(){
  $("cats").innerHTML=`<button class="chip" data-c="*" aria-pressed="${sel.size===Object.keys(CATS).length}">Tous</button>`+
    Object.entries(CATS).map(([k,v])=>`<button class="chip" data-c="${k}" aria-pressed="${sel.has(k)}">${esc(v)}<small>${BANK.filter(q=>q.c===k).length}</small></button>`).join("");
  $("nums").innerHTML=NUMS.map(n=>`<button class="chip" data-n="${n}" aria-pressed="${num===n}">${n} questions</button>`).join("");
  const pool=BANK.filter(q=>sel.has(q.c)),fresh=pool.filter(q=>!seen.has(q.id)).length;
  $("avail").textContent=pool.length?`${Math.min(num,pool.length)} questions tirées parmi ${pool.length}`:"Choisis au moins un thème";
  $("seenTxt").textContent=pool.length?`${fresh} question${fresh>1?"s":""} jamais vue${fresh>1?"s":""} dans cette sélection (${BANK.length} au total). Les questions déjà vues ne reviennent qu'une fois toute la sélection parcourue.`:"";
  $("go").disabled=!pool.length;
  const h=store.get("vq-hist",[]);
  $("histCard").hidden=!h.length;
  $("hist").innerHTML=h.slice(0,6).map(r=>`<li><span>${esc(r.d)} · ${esc(r.t)}</span><b>${esc(r.s)} / ${esc(r.n)} (${Math.round(r.s/r.n*100)} %)</b></li>`).join("");
}
$("cats").onclick=e=>{const b=e.target.closest("[data-c]");if(!b)return;const c=b.dataset.c,all=Object.keys(CATS);
  if(c==="*")sel=new Set(sel.size===all.length?[]:all);else sel.has(c)?sel.delete(c):sel.add(c);
  store.set("vq-cats",[...sel]);renderHome()};
$("nums").onclick=e=>{const b=e.target.closest("[data-n]");if(!b)return;num=+b.dataset.n;store.set("vq-num",num);renderHome()};
$("reset").onclick=()=>{seen=new Set();saveSeen();$("reset").textContent="Questions vues remises à zéro";renderHome()};

function show(id){for(const s of ["home","quiz","res"])$(s).hidden=s!==id;window.scrollTo(0,0)}

// tirage varié : on alterne entre familles de questions pour éviter les séries du même type
function spread(arr,n){const g={};for(const q of shuffle(arr))(g[q.f]=g[q.f]||[]).push(q);
  const fams=shuffle(Object.keys(g)),out=[];
  while(out.length<n){let any=false;for(const f of fams)if(g[f].length&&out.length<n){out.push(g[f].pop());any=true}if(!any)break}
  return out}
function draw(pool,n){
  let fresh=pool.filter(q=>!seen.has(q.id)),picked=[],cycle=false;
  if(fresh.length<n){picked=fresh;for(const q of pool)seen.delete(q.id);saveSeen();cycle=true;
    const ids=new Set(picked.map(q=>q.id));fresh=pool.filter(q=>!ids.has(q.id))}
  return {qs:shuffle(picked.concat(spread(fresh,n-picked.length))),cycle};
}
function start(qs,label,cycle){
  run={label,items:qs.map(q=>{const opts=q.vf?["Vrai","Faux"]:shuffle(q.o);return{q,opts,good:opts.indexOf(q.o[0]),pick:-1}})};
  cur=0;$("warn").hidden=true;
  $("cyc").hidden=!cycle;$("cyc").textContent=cycle?"Tu as vu toutes les questions de cette sélection : un nouveau tour commence (les questions restantes jamais vues passent en premier).":"";
  show("quiz");renderQ();
}
$("go").onclick=()=>{const pool=BANK.filter(q=>sel.has(q.c));const {qs,cycle}=draw(pool,Math.min(num,pool.length));
  start(qs,sel.size===Object.keys(CATS).length?"Tous thèmes":[...sel].map(k=>CATS[k]).join(", "),cycle)};

function renderQ(){
  const it=run.items[cur],n=run.items.length,done=run.items.filter(i=>i.pick>-1).length;
  if(!seen.has(it.q.id)){seen.add(it.q.id);saveSeen()}
  $("qn").textContent=`Question ${cur+1} sur ${n}`;
  $("qa").textContent=`${done} répondue${done>1?"s":""}`;
  $("bar").style.width=(done/n*100)+"%";
  $("qt").textContent=CATS[it.q.c];
  $("qq").textContent=it.q.q;
  $("qo").innerHTML=it.opts.map((o,i)=>`<button class="opt" role="radio" data-i="${i}" aria-checked="${it.pick===i}"><span class="k">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("");
  $("prev").disabled=cur===0;
  $("next").textContent=cur===n-1?"Terminer et corriger":"Suivante";
  $("dots").innerHTML=run.items.map((x,i)=>`<button class="dot${x.pick>-1?" done":""}${i===cur?" cur":""}" data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("");
}
function pick(i){if(i>=run.items[cur].opts.length)return;run.items[cur].pick=i;$("warn").hidden=true;renderQ()}
$("qo").onclick=e=>{const b=e.target.closest(".opt");if(b)pick(+b.dataset.i)};
$("dots").onclick=e=>{const b=e.target.closest(".dot");if(b){cur=+b.dataset.i;renderQ()}};
$("prev").onclick=()=>{if(cur>0){cur--;renderQ()}};
$("next").onclick=()=>{if(cur<run.items.length-1){cur++;renderQ();return}finish(false)};
$("quit").onclick=()=>{run=null;show("home");renderHome()};
document.addEventListener("keydown",e=>{
  if($("quiz").hidden||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/^[1-4]$/.test(e.key))pick(+e.key-1);
  else if(e.key==="ArrowRight")$("next").click();
  else if(e.key==="ArrowLeft")$("prev").click();
});

function finish(force){
  const miss=run.items.map((x,i)=>x.pick<0?i+1:0).filter(Boolean);
  if(miss.length&&!force){
    $("warn").hidden=false;
    $("warn").innerHTML=`Il reste ${miss.length} question${miss.length>1?"s":""} sans réponse (n° ${miss.slice(0,12).join(", ")}${miss.length>12?"…":""}). Elles seront comptées fausses. <div class="row" style="margin-top:10px"><button class="btn" id="force">Corriger quand même</button></div>`;
    $("force").onclick=()=>finish(true);return;
  }
  const n=run.items.length,s=run.items.filter(x=>x.pick===x.good).length;
  const h=store.get("vq-hist",[]);
  h.unshift({d:new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"short"}),t:run.label.length>40?run.label.slice(0,38)+"…":run.label,s,n});
  store.set("vq-hist",h.slice(0,20));
  filt="all";renderRes();show("res");
}

function renderRes(){
  const it=run.items,n=it.length,s=it.filter(x=>x.pick===x.good).length,p=Math.round(s/n*100);
  const col=p>=80?"var(--grn)":p>=50?"var(--org)":"var(--red)",C=2*Math.PI*56;
  $("ring").innerHTML=`<circle cx="66" cy="66" r="56" fill="none" stroke="var(--line)" stroke-width="12"/>
    <circle cx="66" cy="66" r="56" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C*p/100} ${C}" transform="rotate(-90 66 66)"/>
    <text x="66" y="76" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="34" fill="currentColor">${p} %</text>`;
  $("verdict").textContent=p===100?"Sans faute, prêt pour le podium !":p>=80?"Très bon niveau":p>=60?"Bonnes bases, quelques règles à revoir":p>=40?"À retravailler":"Retour au règlement";
  $("sub").textContent=`${s} bonne${s>1?"s":""} réponse${s>1?"s":""} sur ${n} · ${run.label}`;
  $("redo").hidden=s===n;
  const by={};for(const x of it){const k=x.q.c;by[k]=by[k]||[0,0];by[k][1]++;if(x.pick===x.good)by[k][0]++}
  $("bars").innerHTML=Object.entries(by).map(([k,[g,t]])=>{const r=g/t*100;return`<div class="bar"><span>${esc(CATS[k])}</span><div class="t"><i style="width:${r}%;background:${r>=80?"var(--grn)":r>=50?"var(--org)":"var(--red)"}"></i></div><b>${g} / ${t}</b></div>`}).join("");
  $("fAll").setAttribute("aria-pressed",filt==="all");$("fKo").setAttribute("aria-pressed",filt==="ko");
  const rows=it.map((x,i)=>({x,i})).filter(({x})=>filt==="all"||x.pick!==x.good);
  $("list").innerHTML=rows.length?rows.map(({x,i})=>{const ok=x.pick===x.good;
    return`<div class="item"><span class="mark ${ok?"ok":"ko"}">${ok?"Juste":"Faux"}</span><span class="tag">${esc(CATS[x.q.c])}</span>
    <h3>${i+1}. ${esc(x.q.q)}</h3>
    ${ok?`<div class="ans ok">Ta réponse : <b>${esc(x.opts[x.pick])}</b></div>`:
      `<div class="ans ko">Ta réponse : <b>${x.pick<0?"aucune":esc(x.opts[x.pick])}</b></div><div class="ans ok">Bonne réponse : <b>${esc(x.opts[x.good])}</b></div>`}
    <p class="exp">${esc(x.q.e)} <span class="ref">${esc(x.q.r)}</span></p></div>`}).join(""):`<p class="hint">Aucune erreur, bravo !</p>`;
}
$("fAll").onclick=()=>{filt="all";renderRes()};
$("fKo").onclick=()=>{filt="ko";renderRes()};
$("redo").onclick=()=>start(shuffle(run.items.filter(x=>x.pick!==x.good).map(x=>x.q)),"Révision des erreurs",false);
$("again").onclick=()=>{show("home");renderHome()};

renderHome();
}
