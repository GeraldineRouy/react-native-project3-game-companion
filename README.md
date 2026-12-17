# Game Companion — Mini-projet 3 : Assistant visuel caméra + IA

Application mobile React Native (Expo) pour les joueurs et joueuses bloqués dans un jeu vidéo.
On envoie une capture d'écran (galerie) ou une photo de l'écran (appareil photo) : l'IA **Gemini** reconnaît le jeu et la situation.
L'application propose alors des **indices progressifs**, des informations sur le **lore** et le jeu, et des **liens de recherche** vers des solutions, des wikis et la bande originale.

## Captures d'écran

| Accueil | Résultat d'une analyse |
|---|---|
| ![Accueil avec une image choisie](docs/screenshots/home.png) | ![Indices, lore, infos du jeu et liens](docs/screenshots/result.png) |

| Historique | IA pas sûre du résultat |
|---|---|
| ![Historique des analyses](docs/screenshots/history.png) | ![Avertissement quand l'IA n'est pas sûre](docs/screenshots/low-confidence.png) |

## Installation et lancement

### Prérequis

- **Node.js** en version LTS (testé avec Node 24) et **npm**
- L'application **Expo Go** sur un téléphone Android ou iOS (l'appareil photo n'est pas disponible dans le navigateur)
- *(Facultatif)* une clé d'API Gemini, à créer gratuitement sur [Google AI Studio](https://aistudio.google.com)

### Étapes

```bash
git clone https://github.com/GeraldineRouy/react-native-project3-game-companion.git
cd react-native-project3-game-companion
npm install
cp .env.example .env
npx expo start
```

Le fichier `.env.example` active le **mode mock** par défaut (`EXPO_PUBLIC_USE_MOCK=true`) : l'application fonctionne tout de suite, **sans clé d'API**.

Ensuite, scanner le QR code affiché dans le terminal avec Expo Go.

> ⚠️ **Réseau :** certains Wi-Fi (école, entreprise) empêchent le téléphone de joindre l'ordinateur, et Expo Go affiche alors « Something went wrong ». Dans ce cas, connecter l'ordinateur au partage de connexion du téléphone, ou lancer `npx expo start --tunnel`.

### Variables d'environnement

| Variable | Rôle | Valeur par défaut |
|---|---|---|
| `EXPO_PUBLIC_AI_API_KEY` | clé d'API Gemini | *(vide)* |
| `EXPO_PUBLIC_AI_MODEL` | modèle Gemini utilisé | `gemini-3.5-flash-lite` |
| `EXPO_PUBLIC_USE_MOCK` | `true` = résultat simulé, `false` = vraie IA | `true` |

⚠️ Le fichier `.env` n'est lu **qu'au démarrage** : après une modification, arrêter Expo (`Ctrl+C`) et relancer `npx expo start`.

## Utilisation

1. Sur l'accueil, choisir **🖼️ Galerie** (une capture d'écran) ou **📷 Photo** (photographier l'écran du jeu).
2. Toucher **✨ Analyser**.
3. L'écran du résultat présente :
   - 🎯 **l'objectif** et **3 indices progressifs** (petit indice, indice précis, solution), chacun caché derrière un bouton **« Révéler »**, à révéler dans l'ordre pour éviter de se gâcher le jeu ;
   - 📖 **le lore** : le contexte de l'histoire et les personnages visibles ;
   - 🎵 **les infos du jeu** : studio, année de sortie, compositeur de la bande originale ;
   - 🔗 **des liens** : vidéos de solution, wiki du jeu, Wikipédia, bande originale.
4. **📤 Partager le résumé** (jeu, objectif, petit indice, lien vers les vidéos) et **🖼️ Partager l'image** (la capture compressée), par e-mail, sur Discord, par message…
5. **📚 Historique** : toutes les analyses (image + résultat) restent sur le téléphone. Chacune peut être supprimée, ou tout effacer d'un coup.

## Mode mock

Avec `EXPO_PUBLIC_USE_MOCK=true`, l'appel à Gemini est remplacé par un **résultat simulé** (`src/services/mockAi.ts`) :

- un bouton **« 🎮 Utiliser l'image de démo »** apparaît sur l'accueil : une capture de Portal 2 intégrée à l'application (`assets/images/demo-screenshot.png`) ;
- un délai de 1,5 seconde simule le temps d'analyse ;
- le résultat est un **texte JSON**, comme celui de la vraie API, et passe donc par la même validation ;
- **pour tester les erreurs :** une analyse sur trois échoue volontairement ; le bouton **« Réessayer »** relance alors l'analyse.

Une image importée depuis la galerie reçoit aussi le résultat simulé (il parle toujours de Portal 2).

**Pour utiliser la vraie IA :** renseigner `EXPO_PUBLIC_AI_API_KEY` dans `.env`, passer `EXPO_PUBLIC_USE_MOCK=false`, puis relancer Expo.

## Fournisseur et modèle d'IA

**Gemini**, modèle `gemini-3.5-flash-lite`, de Google, comme pour les mini-projets 1 et 2. Pourquoi ce choix :

- **multimodal** : il analyse les images, ce qui était prévu dès le mini-projet 1 ;
- **sortie JSON** : l'API accepte `responseMimeType: "application/json"`, pour obtenir un résultat structuré ;
- **gratuit** : le modèle est disponible dans l'offre gratuite de Google AI Studio ;
- **simple à appeler** : une API REST, appelée avec `fetch` ; l'image est envoyée en Base64 dans la requête (`inline_data`).

## Choix techniques

### Traitement de l'image

L'image est **redimensionnée** à 1 024 pixels de large et **compressée** en JPEG (qualité 70 %) avant l'envoi (`src/services/image.ts`, avec `expo-image-manipulator`) :
- une photo de téléphone (plusieurs Mo) passe à environ 100 à 200 Ko : l'envoi est plus rapide et consomme moins de tokens ;
- l'image est envoyée en **Base64**, car la requête est écrite en JSON, qui ne transporte que du texte (le Base64 ajoute environ 33 % de taille, d'où l'intérêt de compresser) ;
- l'image est copiée dans le dossier « documents » de l'application (`expo-file-system`), car le dossier cache peut être vidé par le système.

### Les liens ne viennent pas de l'IA

Les modèles de langage **inventent souvent des adresses web** qui n'existent pas. L'IA ne fournit donc **jamais d'URL** : elle renvoie le nom du jeu et des mots-clés (`searchQuery`), et c'est **l'application** qui construit des liens de **recherche** (YouTube, Wikipédia, wikis Fandom) dans `src/utils/buildHelpLinks.ts`. Ces liens fonctionnent toujours.

### Validation de la réponse

La réponse de l'IA est traitée comme une donnée **non fiable** (`src/utils/parseAnalysis.ts`) :
- JSON illisible ou du mauvais type : message d'erreur clair, sans plantage ;
- champ manquant ou du mauvais type : remplacé par une valeur vide, affichée « Inconnu » ;
- aucun jeu ni indice reconnu : « Aucun jeu reconnu sur cette image » ;
- `confidence: "low"` : un avertissement demande de vérifier les informations.

### État global : un Context React

L'historique est partagé par **3 écrans** : l'accueil (qui ajoute une analyse et affiche le nombre d'analyses), le résultat (qui lit et supprime une analyse) et l'historique (qui liste et efface tout). Un **Context React** (`src/context/HistoryContext.tsx`) suffit pour ce besoin simple, sans ajouter de bibliothèque comme Redux ou Zustand. C'est le même choix que dans le mini-projet 2, déjà maîtrisé. Le Context charge l'historique au démarrage, puis le sauvegarde à chaque changement, avec `AsyncStorage`.

## Fonctionnalités

### Checklist fonctionnelle

- [x] Prise de photo **et** import depuis la galerie
- [x] Demande de permission de l'appareil photo, avec un message clair et un bouton « Ouvrir les réglages » en cas de refus
- [x] Image redimensionnée (1 024 px) et compressée (JPEG 70 %) avant l'envoi
- [x] Envoi de l'image à un modèle multimodal (Gemini), avec un prompt adapté
- [x] Résultat structuré en cartes : objectif et indices, lore, infos du jeu, liens
- [x] Historique des analyses conservé localement (image + résultat)
- [x] États de chargement, d'erreur (avec « Réessayer ») et de résultat vide gérés
- [x] Mode mock fonctionnel (image de démo + résultat simulé + erreur déclenchable)

### Checklist qualité

- [x] Réponse demandée en JSON, parsée et validée (champs manquants gérés sans plantage)
- [x] État global avec un Context React, justifié ci-dessus
- [x] Code typé en TypeScript
- [x] Paragraphe « Limites et risques » (ci-dessous)

### Bonus

- [x] Suppression d'une analyse, ou de tout l'historique, **images comprises** (vie privée)
- [x] Partage du résultat (e-mail, Discord, messages…) : le résumé avec l'API `Share` de React Native (seul le petit indice est partagé, pour ne pas gâcher le jeu), et l'image avec `expo-sharing`. Sur Android, un fichier ne peut pas être partagé avec un texte : il y a donc deux boutons. L'image de démo, intégrée à l'application, ne peut pas être partagée.
- [x] Consultation de l'historique hors ligne (les analyses et les images sont stockées sur le téléphone)

## Organisation du code

```
src/
├── app/                       # routes Expo Router : chaque fichier renvoie vers un écran
│   ├── _layout.tsx            # racine : SafeAreaProvider + HistoryProvider + navigation
│   ├── index.tsx              # /                → HomeScreen
│   ├── history.tsx            # /history         → HistoryScreen
│   └── analyses/[id].tsx      # /analyses/:id    → AnalysisScreen
├── screens/                   # HomeScreen, AnalysisScreen, HistoryScreen
├── components/                # GameImage, HintsCard, LinksCard, SectionCard, InfoRow, ErrorBanner, PrimaryButton
├── context/
│   └── HistoryContext.tsx     # état global : l'historique des analyses
├── services/
│   ├── image.ts               # appareil photo / galerie, permission, redimensionnement, compression
│   ├── prompts.ts             # les prompts envoyés à l'IA
│   ├── ai.ts                  # point d'entrée unique : mock ou Gemini, puis validation
│   ├── gemini.ts              # appel REST à Gemini avec l'image + gestion des erreurs
│   ├── mockAi.ts              # résultat simulé
│   └── storage.ts             # historique (AsyncStorage) et images (expo-file-system)
├── types/
│   └── analysis.ts            # GameAnalysis, Analysis, PreparedImage
├── utils/                     # parseAnalysis, buildHelpLinks, createId, formatDate, confirm
└── constants/
    └── colors.ts              # palette de couleurs
```

## Limites et risques

- **Erreurs du modèle :** l'IA peut se tromper de jeu, de niveau ou de personnage, ou inventer une information (une « hallucination »). Le prompt lui demande de laisser vide ce dont elle n'est pas sûre, et un avertissement s'affiche quand elle n'est pas sûre du jeu, mais rien ne garantit que les informations sont justes. Un message rappelle de les vérifier sur les wikis.
- **Qualité de l'image :** un jeu peu connu, ou une capture en basse résolution, est souvent mal reconnu (testé : l'IA a signalé qu'elle n'était pas sûre). Une **photo d'un écran** donne de moins bons résultats qu'une **capture d'écran**, à cause des reflets et des moirages.
- **Pas de titre de musique :** une image n'a pas de son. L'application donne le compositeur de la bande originale du jeu, et un lien de recherche vers l'OST, mais ne peut pas savoir quelle musique joue à l'écran.
- **Vie privée des images :** les images sont envoyées à Google. Sur l'offre gratuite, Google peut les utiliser pour améliorer ses produits. Il ne faut pas envoyer d'images contenant des informations personnelles (pseudo, conversations, adresse e-mail…). Les images de l'historique restent sur le téléphone et peuvent être supprimées.
- **Clé d'API embarquée dans l'application :** les variables `EXPO_PUBLIC_*` sont incluses dans le bundle. C'est acceptable pour un exercice, mais en production, la clé devrait rester sur un serveur intermédiaire (proxy).
- **Spoilers :** les indices sont cachés et se révèlent dans l'ordre, mais le lore peut dévoiler des éléments de l'histoire.
- **Web :** l'appareil photo n'est pas disponible dans le navigateur, et la copie des images dans l'historique peut y échouer.

## Utilisation de l'IA pour développer

Voir [AI_LOG.md](AI_LOG.md).

## Autrice

**Géraldine Rouy** — Master 1 Architecture des logiciels, ESGI — module React Native.
