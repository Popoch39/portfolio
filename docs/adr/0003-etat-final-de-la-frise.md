# 0003 · État final de la Frise

- Statut : acceptée
- Date : 2026-11-02
- Spec : #9

## Contexte

La section Parcours devient la **Frise** (maquette D · Maquette inclinée) : un git graph posé sur un plan incliné vers l'arrière, sur un aplat accent pleine largeur. Dans la scène, le graphe file en diagonale à −22° et la caméra suit HEAD. L'ADR 0001 veut que le HTML et le CSS rendent l'**état final** et qu'une scène anime vers lui. Or une diagonale figée sort du cadre dès que le graphe dépasse la largeur de l'écran : sans JS ou en mouvement réduit, il faudrait défiler en deux dimensions pour la suivre.

## Décision

- À l'état final, le plan reste incliné vers l'arrière, mais le graphe est **droit**, de gauche à droite, entièrement construit : trait plein, piquets levés, toutes les étiquettes à pleine opacité.
- Le plan est posé dans une **bande à défilement horizontal natif**, focalisable et nommée comme région. La **perspective est portée par la bande** elle-même : son point de fuite reste fixe pendant que le contenu défile, si bien que la caméra ne bouge pas et que le graphe passe dessous.
- La scène ajoute la diagonale de −22°, coupe le défilement natif de la bande et fait avancer HEAD au défilement vertical. L'état final n'a donc pas le même cadrage que la scène : c'est un écart assumé avec la règle « la scène anime vers l'état final » de l'ADR 0001.
- Tout l'assemblage (commits, branches, positions, chemin SVG, aparté) est calculé au build par `careerGraph()` et le composant ; le navigateur ne reçoit que du HTML et du SVG.

## Options écartées

- **Garder la diagonale avec un défilement en deux dimensions** : la bande devrait défiler en x et en y à la fois, au doigt comme au clavier.
- **Poser le graphe à plat** : on perd le plan incliné, qui est la mise en scène retenue.
- **Remplacer la Frise par une liste** à l'état final : la page sans JS ou en mouvement réduit ne montrerait plus le graphe.

## Conséquences

- La liste ordonnée des commits est le contenu : le SVG du graphe et la grille sont en `aria-hidden`.
- Firefox ne peint pas un SVG non transformé dans un contexte 3D (`preserve-3d`) : le SVG du graphe porte un `translateZ(0)`.
- La bande couvre tout l'aplat, le titre posé dessus : la grille court jusqu'en haut de l'aplat, derrière le titre. L'œil (`perspective-origin`) est remonté au bord haut de l'aplat pour que l'horizon reste hors cadre et que la grille n'ait pas à être démesurément profonde ; sur les petits téléphones, debout ou couchés, il reste bas comme avant, la grille étant alors plus profonde par rapport à la fenêtre.
- La perspective agrandit ce qui est devant `main` et élargit d'autant le défilement de la bande : la grille ne déborde devant le trait que jusqu'au bord bas de l'aplat. Au bout du défilement, le coin haut droit reste sans grille : une grille assez large pour le couvrir élargirait encore le défilement.
- Grille et graphe sont posés sur deux copies du plan : la scène estompe les étiquettes lointaines sous le titre sans estomper la grille. À l'état final, sur un téléphone couché, les étiquettes des branches ne tiennent pas sous le titre : celui-ci les couvre, grille comprise.
- La mémoire graphique du plan (calques de la largeur du graphe) est à mesurer en DPR 3 ; la scène remplace la grille géante par un calque de la taille du cadre.

## Amendment · newest first, two screens (2026-11-30, #137)

The critique of 2026-11-30 (spec #133) found the Frise opening on the 2018 diploma and keeping the current job for the end of a 4,500 px pinning, HEAD left at 0.39 opacity at the end of the scene, and branch codes (`main ← lea, access-code, cda`) in the text a recruiter reads.

- **Newest first.** The strip starts on HEAD, at the left, and runs back in time to `init` on the right. `careerGraph()` keeps its data oldest first; the component mirrors the positions and lists the commits newest first, so the list, the strip and the scene read in the same order. The branches are drawn from their merge back to their fork.
- **The scene moves a reading point** from HEAD back to `init`, the camera following it; HEAD is no longer the moving point but the newest commit, readable on entering the section, in the scene as at the final state.
- **Pinned for 200svh** at most, with `pin` under a mouse and `sticky` under a finger (ADR 0001), the track now `300svh` tall.
- **A reached commit stays lit**: labels no longer fade behind the reading point, so every commit, HEAD included, is at full opacity at the end of the scene.
- **No branch code in the text**: a label's meta line gives its date alone, the trainings are named by their own commits, and the heading's aside counts jobs and trainings in plain words. Git's vocabulary stays in the graph's shape (lanes, forks, merges) and in HEAD's name.
- The final state, reduced motion and the page without JS keep the same content, in the new order.
