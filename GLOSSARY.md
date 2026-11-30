# Glossaire

## Animation

**Scène**
Toute animation dont le déclenchement ou l'avancement dépend du défilement : révélation à l'entrée, scrub, épinglage, séquence. Une scène passe par GSAP + ScrollTrigger et s'enregistre auprès du socle d'animation ; elle n'existe que si le mouvement est autorisé.
_À éviter_ : effet, animation de scroll.

**Révélation**
Scène la plus simple : un élément entre dans la vue et anime une fois vers son état final. Jamais sur ce qui est visible au premier affichage (hero, élément LCP). Le site n'en porte plus : la dernière, sur la liste de la Stack, a été remplacée par l'Atome (#15).

**Animation d'interface**
Animation qui ne dépend ni du défilement ni d'un état JS : survol, défilement du bandeau, transition entre pages. Elle reste en CSS (les transitions entre pages sont des view transitions cross-document). Le chargement de l'accueil n'en fait plus partie : c'est l'Intro.

**Détail**
La réponse de la page à un geste du visiteur (appui, survol, tap, sélection, focus), là où une scène répond au défilement : le nom qui sort du calage, la bague visée, l'adresse copiée, les modes de la statusline, la Traîne. Il s'enregistre auprès du socle d'animation comme une scène, mais existe quelle que soit la préférence de mouvement : il ne fait qu'écouter, et répond d'un coup en mouvement réduit. Sans JS, la page reste à son État final. Un détail qui écrit dans la statusline passe par sa seule voie d'écriture, qui rend la ligne à l'affichage courant et n'annonce rien aux lecteurs d'écran. Son message prend la place de la branche et du nom de fichier ; sous 1041 px, il emprunte aussi le côté droit, `:wq` compris, le temps qu'il reste.
_À éviter_ : micro-interaction, easter egg.

**Intro**
La séquence jouée une fois au chargement de l'accueil : l'assemblage de l'**Établi**, le clavier isométrique du hero, dont chaque pièce entre par un bord du hero, vissée, clipsée, pendant que le texte suit le montage (≈ 3,9 s). Keyframes CSS sous la classe `intro`, posée avant la première peinture ; rien ne la cache et rien ne la passe, la page défile pendant qu'elle joue (ADR 0012). Elle ne se joue ni au retour par l'historique, ni depuis une autre page du site, ni avec une ancre, ni en mouvement réduit. « Rejouer » relance le clavier seul.
_À éviter_ : loader, splash screen.

**Établi**
Le clavier mécanique en vue isométrique, moitié droite du hero (maquette E2 · Établi) : boîtier, PCB, vis, plaque, switchs et touches, h j k l dans le signal. Chaque pièce mobile est sa propre boîte HTML, pour que le compositeur la déplace (ADR 0012). Ses touches répondent à la main du visiteur : Frappe, Effleurement, et le Son pour les entendre (ADR 0013).
_À éviter_ : keyboard (réservé au code), illustration.

**Frappe**
Le Détail de l'Établi sous la main : au clic ou au tap, la touche va en fin de course tant qu'elle est tenue, puis remonte. Le Son allumé, elle s'entend : quand la touche descend sous la souris, une fois le doigt levé sous le doigt, car un doigt qui fait défiler la page ne frappe rien. Elle existe son coupé, et répond d'un coup en mouvement réduit.
_À éviter_ : clic, keypress.

**Effleurement**
La touche de l'Établi que la souris survole s'enfonce un peu ; le Son allumé, elle s'entend à peine. Une souris qui balaie le clavier n'en fait pas une rafale. Rien sous le doigt, qui ne survole pas.
_À éviter_ : hover.

**Son**
L'interrupteur sous l'Établi, à côté de « Rejouer », qui fait entendre la Frappe, l'Effleurement et les touches qui se clipsent quand « Rejouer » remonte le clavier : les frappes d'un clavier mécanique, celles de Typomaniac. Coupé par défaut, le choix est retenu par visiteur ; rien n'est chargé avant qu'il soit allumé. Indépendant de la Pause, qui fige ce qui bouge seul (ADR 0013).
_À éviter_ : SFX, sound design, ASMR, mute.

**Ouverture**
Le rôle de l'Intro auprès du socle : seule construite au chargement. Les pièces volant sur le compositeur, elle libère les scènes et l'Accroche dès que polices et images sont en place (`idle`), pendant l'assemblage : l'Intro finie, la page défile sans attendre. Sans Intro, elles sont construites une fois polices et images en place (ADR 0001).

**Accroche**
La phrase du hero (« Je construis les cartes de votre réseau électrique. »), réécrite en Vim d'une version à l'autre : chaque version parle à un public. Quatre versions, pour les seuls publics SIG, industrie et équipes produit. Minuteries en JS, pas une scène : elle attend la fin de l'Intro, se fige hors de l'écran et sous la Pause, et ne démarre pas en mouvement réduit. Son état final est la première version ; les lecteurs d'écran lisent une phrase stable.
_À éviter_ : lede (réservé au code), typewriter.

**Pause**
L'interrupteur de la statusline, à côté de `NORMAL`, qui fige le bandeau et l'Accroche puis les relance (WCAG 2.2.2). Une case à cocher native : le bandeau s'arrête même sans JS ; l'Accroche revient entière, au repos, sur sa version courante, et reprend de là. Le choix est retenu par visiteur. L'une des parties de la Statusline exposées aux lecteurs d'écran, avec le `:wq` (et, sous 861 px, le segment du Nuancier).
_À éviter_ : bouton play/pause, stop.

**Statusline**
La rangée d'encre fixée au bas de la fenêtre, sur toutes les pages, à la manière de Vim : le mode, la Pause, la branche, le fichier, le lever et le coucher du soleil, la position (`Bas`) et le `:wq` vermillon. Le `:wq` est un lien vers le Contact de l'accueil, nommé « Contact », atteignable à tout moment du défilement. Décorative pour les lecteurs d'écran, sauf deux parties : la Pause et ce lien (et, sous 861 px, le segment qui ouvre le Nuancier). Elle ne nomme plus le Papier en cours, qui se lit dans le Nuancier.
_À éviter_ : barre d'état, footer.

**Voile** _(retiré)_
La couche papier opaque qui couvrait la fenêtre pendant l'ancienne Intro (Fuseaux, ADR 0005). L'Établi s'assemble à découvert (ADR 0012).
_À éviter_ : overlay, masque.

**Terminateur** _(retiré du hero)_
La ligne qui séparait le jour de la nuit sur la carte du hero (ADR 0008). Le hero prend désormais le papier de la page ; seul reste le thème du site qui suit le soleil à Besançon (ADR 0012).
_À éviter_ : dark mode, thème sombre (pour la ligne elle-même).

**Nuancier**
The swatch book of strips, one strip per paper, that picks the site's Papier (ADR 0009). From 861px it is riveted in the bottom right corner of the window, shut at rest on the paper in force, and opens into a rosette on hover, to the keyboard or on a tap. Under 861px it has no corner: shut, it is out of sight and takes no room outside the Statusline, whose segment (the book's icon, named "Papier du site") opens it above the row and shuts it. The paper picked spreads over the page in a circle from its strip.
_À éviter_ : theme switcher, sélecteur de thème.

**Papier**
Le fond choisi dans le Nuancier, sur tout le site, avec son encre et son signal : Jour (`light`), Nuit (`dark`), cinq palettes d'éditeur connues sous leur nom officiel (Solarized Light, Nord, Gruvbox Light, Catppuccin Mocha, Tokyo Night) ou Auto (`auto`, qui suit le soleil à Besançon : sombre du coucher au lever). Tiré au sort à chaque visite, ou choisi pour la visite.
_À éviter_ : thème, mode sombre, `:set bg=` (retiré).

**Traîne**
Le curseur du site sous une souris, sur toutes les pages : un point d'encre, qui est l'image même du curseur (une par Papier, à l'encre claire sur la bande de la Frise et la statusline, imprimées sombres sur tous), texte compris, et un anneau fin qui le suit avec un court retard et s'ouvre sur ce qui répond au clic. Seul l'anneau est déplacé par script : rien au repos, ni pointeur sorti, ni pendant l'Intro ; sans retard en mouvement réduit ; sans JS, le point seul. Au doigt et en couleurs forcées, le curseur reste celui du système. Elle répond au pointeur et ne boucle pas : la Pause ne la concerne pas.
_À éviter_ : curseur custom, follower.

**Défilement lissé**
Défilement à la molette et au trackpad interpolé par ScrollSmoother (environ 1 s d'inertie). Jamais au doigt, jamais sous `prefers-reduced-motion: reduce`, jamais sans JS : le défilement reste alors natif. Sur un téléphone ou une tablette, il n'existe pas du tout, et les scènes épinglées défilent comme une page native.
_À éviter_ : smooth scroll (qui désigne aussi `scroll-behavior: smooth`).

**État final**
Rendu que donnent le HTML et le CSS seuls : tout le contenu visible, à sa place. Une scène anime depuis un état de départ vers cet état final ; sans JS ou en mouvement réduit, la page reste à l'état final sans rien défaire.

## Langues

**Bascule**
Le passage d'une langue du site à l'autre, du français (à `/`) à l'anglais (sous `/en/`) ou l'inverse, et son contrôle « FR / EN » dans l'en-tête, la langue courante soulignée. La langue est l'adresse et rien d'autre : rien n'est deviné ni retenu. Sans JS, c'est une simple navigation (ADR 0011).
_À éviter_ : sélecteur de langue, language switcher ; « bascule » pour le passage café ⇄ visio du Formulaire du Café.

**Anagramme**
L'animation de la Bascule sur le haut de la page : les lettres communes aux deux langues glissent en arc vers leur nouvelle place, les autres sombrent ou naissent sur place, et les ancres (le nom, Besançon, les chiffres des coordonnées) ne bougent pas. La page d'arrivée s'ouvre sur son État final, sans Intro ni Voile.
_À éviter_ : morphing, traduction animée.

## Parcours

**Frise**
The scene of the Parcours section: the career drawn as a graph of commits on a tilted plane, over the dark aplat. It opens on HEAD and goes back in time to `init`, pinned for two screens at most. At the final state, the graph runs straight in a strip that scrolls horizontally, HEAD at its start (ADR 0003).
_À éviter_ : timeline, git graph.

**commit**
A step of the Frise: the diploma (`init`), a job, an internship, a mission, or a merge that brings a branch back to `main`. Commits read newest first; a label gives the date and the name in plain words, never the branch's name. Once the scene reaches a commit, it stays lit: at the end, every commit is at full opacity.

**branche**
Une formation : elle part de `main` à son début et y revient par le poste qui la suit, ou par une fusion sans étiquette.

**HEAD**
The newest commit, dated "today": the current job. The Frise opens on it, at full opacity, in the scene as at the final state.

## Stack

**Atome**
The Stack section's scene: beside labels that are readable from the moment the section is entered, the bagues go from the target to the gyroscope, then to the atom around a nucleus, lie back down nested and rise into the tower. It pins two screens at most (spec #133). Its final state is the tower.
_À éviter_ : gyroscope, vue éclatée.

**Bague**
The ring of a stack category, one per category, in the profile's order from the base of the tower to its top. Once the tower stands, a bague takes the accent when the visitor aims at it (hover, tap, label focused from the keyboard): it lifts a notch and the statusline answers `stack=`; the SIG label is in full ink, the accent never carrying text on the paper (ADR 0006). The scroll no longer lights the bagues one by one (#138).
_À éviter_ : ring, orbite.

**Pastille**
Le logo d'un outil imprimé seul sur la bande de sa bague, sans disque, incliné avec elle. Un outil sans logo n'a pas de pastille : il reste dans l'étiquette.
_À éviter_ : chip, icône, électron.

**Tour**
The final stack of the bagues, each at its height, with its label (category and tools) beside it: the Atome's final state. The labels are listed from the top of the tower down, the order the keyboard walks them in; each is a list item named by its category, its tools as its description. Under the tower in portrait, beside it in a low window, they are all shown during the scene too.

## Café

**Café**
The section between the Stack and the Contact: it offers to talk about a project over a coffee, with no commitment, or in visio, beside the Montage. Its paragraph and its two actions are at their final state from the moment the section is reached, while the Montage plays; on a stacked window tall enough they share the pinned screen with the moka. The two actions open the Formulaire du Café, one in café mode, the other in visio mode; without JavaScript, they write an email.
_Avoid_: CTA, moka section.

**Formulaire du Café**
Le formulaire qui s'ouvre sur place dans le Café, à la place du paragraphe et des actions, pour proposer un échange à Louis : Nom, E-mail, Quand ? et Message (facultatif), numérotés de 1 à 4. Il a deux modes, **café** (« Un café, à Besançon. ») et **visio** (« Une visio, où que vous soyez. »), entre lesquels on passe sans perdre sa saisie. Il envoie un vrai mail par la route du Worker (ADR 0010).
_À éviter_ : modale, popup, overlay, formulaire de contact.

**Démontage**
Ce que fait la moka quand le Formulaire du Café s'ouvre : le feu s'éteint, la caméra recule et quatre blocs se lèvent du haut vers le bas (le couvercle ; le collecteur ; le filtre et le joint ; la chaudière et l'entonnoir). Chaque champ valide repose son bloc ; l'envoi ou la fermeture reposent tout et rallument le feu. Une animation d'interface en CSS, pas une scène : l'inverse du Montage, qui reste intact.
_À éviter_ : explosion, vue éclatée.

**Repère**
L'étiquette numérotée reliée par un trait à un bloc levé pendant le Démontage : 1 le couvercle, 2 le collecteur, 3 le filtre, 4 la chaudière. Son numéro est celui du champ qui repose le bloc.
_À éviter_ : callout, légende, label.

**Montage**
The Café section's scene, pinned for two screens (200svh): a Moka Express true to the Bialetti is put back together piece by piece over a stove, the collector screwed on in one turn (the Vissage), then the fire is lit and the camera closes in on the steaming lid. Only the moka moves: the Café's text and actions stand still from the start. Its final state is the assembled moka on the fire, seen close up.
_Avoid_: assembly, moka animation.

**Pièce**
L'une des six parties de la moka, dans l'ordre du Montage : la chaudière, l'entonnoir et son café, le filtre, le joint, le collecteur, le couvercle. Le réchaud n'en est pas une : il est là dès le départ.
_À éviter_ : calque (réservé au dessin), élément.

**Vissage**
Le tour complet, dans le sens horaire, que fait le collecteur une fois posé sur le pas de vis de la chaudière, comme sur une vraie moka.
_À éviter_ : rotation.
