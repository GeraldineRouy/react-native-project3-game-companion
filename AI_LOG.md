# AI_LOG — Utilisation de l'IA pour développer ce projet

## 1. Outils d'IA utilisés

- **Claude Code** (modèle Claude Opus 5.5, d'Anthropic), utilisé dans le terminal, avec mon skill « accompagnement » :
  - pour tenir le délai, l'IA a écrit l'ensemble du code, puis me l'a expliqué ;
  - j'ai ensuite demandé à revoir ensemble les notions nouvelles (permission, compression, Base64), avec une question de compréhension pour chacune.
- **Gemini** (`gemini-3.5-flash-lite`, de Google) : c'est le modèle utilisé **par l'application** pour analyser les images, pas pour coder.

---

## 2. Trois prompts significatifs

### 1. Proposer mon propre thème

   > « En prenant une capture écran ou une photo d'un écran de jeu vidéo, on obtiendrait des liens de wiki et vidéos de solutions/walkthrough pour progresser dans le jeu, ça marcherait ? »

   *Pourquoi il est important :* Vérifier qu'on n'obtienne pas des résultats approximatifs ou complètement faux. Parfois, sur des jeux peu connus, l'app risquerait de ne pas donner le bon résultat ou des liens vers des URLs inventées/hallucinées.

### 2. Enrichir l'idée… et accepter ses limites

   > « Proposer des solutions/astuces mais aussi des infos autour du lore du jeu : nom des personnages, nom du niveau, nom des personnes qui y ont travaillé, s'il y a de la musique : nom du titre, où acheter l'OST, qui en est l'auteur... »

   *Pourquoi il est important :* De la même manière que pour 1 : si le modèle ne reconnaît pas le bon jeu, les ressources données seront fausses. De plus, la seule info qu'on donne au modèle est une image qui ne contient aucun son, on ne sait pas si les infos traitées grâce à l'image permettront à coup sûr de retrouver le titre de la musique joué à ce moment précis dans le jeu et donc son auteur.

### 3. Reprendre la main sur ce que l'IA avait fait

   > « Ah mais tu as déjà tout fait ? »

   *Pourquoi il est important :* J'avais accordé à mon LLM de générer le code sur les fonctionnalités déjà abordées sur les 2 projets précédents. Mais Claude est allé trop vite car il a codé en une seule fois la première version de l'app, en générant aussi du code ave des fonctionnalités que je n'avais pas encore vues.

---

## 3. Erreurs ou limites de l'IA repérées et corrigées

### 1. La même commande Git erronée qu'au projet 2

   L'IA avait déjà supprimé `LICENSE` avec `git rm`, puis m'a donné une commande `git add` qui le contenait encore, avec une liste de fichiers écrite de mémoire. Git a répondu `fatal : le chemin 'LICENSE' ne correspond à aucun fichier`.

   *Correction :* l'IA a relu l'état réel du dépôt (`git status`) et m'a donné une commande avec `git add -u`, qui n'enregistre que les fichiers déjà suivis (ici, les suppressions).

### 2. Image de démo trop grande

   L'IA a affiché les images avec `width: "100%"` et `aspectRatio`. Pour l'image de démo, intégrée à l'application avec `require()`, React Native utilisait la taille propre de l'image (1 280 × 720), et l'image débordait de l'écran.

   *Correction :* l'image est placée dans une boîte (`View`) qui fixe la taille, et l'image remplit simplement cette boîte (`width` et `height` à 100 %).

### 3. Le risque des liens inventés (limite anticipée)

   Les modèles de langage inventent souvent des URL qui n'existent pas. Demander « des liens vers des wikis et des vidéos » à l'IA aurait donné des liens cassés.

   *Correction :* l'IA renvoie seulement des mots-clés, et l'application construit elle-même des liens de recherche (`src/utils/buildHelpLinks.ts`).

---

## 4. Ce que j'ai appris

- **Les permissions natives** : Pour que l'application récupère une photo, il faut demander à l'utilisateur s'il est d'accord que l'application récupère les images du mobile. Un refus peut devenir définitif (Android après 2 refus, iOS après 1), d'où le bouton « Ouvrir les réglages ».
- **Redimensionner et compresser une image avant l'envoi** : plus rapide, moins de tokens, moins de stockage ; mais trop compressée, elle devient illisible pour l'IA.
- **Le Base64** : le JSON ne transporte que du texte ; l'image est transformée en texte grâce à Base64, mais le résultat devient environ 33 % plus lourd.
- **require() d'une image est résolu à la compilation** : un mauvais nom de fichier empêche toute l'application de se charger.
- **Ne jamais demander d'URL à une IA** : lui demander des données, et construire les liens dans le code.
- **Une IA qui génère du code peut aller très vite** : c'est à moi de ralentir pour comprendre ce qu'elle produit.

