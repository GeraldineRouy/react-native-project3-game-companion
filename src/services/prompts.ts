/**
 * All the prompts sent to the AI live in this file, so they are easy to find and tweak.
 */

export const SYSTEM_PROMPT = `
Tu es un assistant pour joueurs et joueuses de jeux vidéo.
On t'envoie une capture d'écran ou une photo d'un écran de jeu.
Tu identifies le jeu et la situation, puis tu aides à progresser avec des indices progressifs, sans gâcher la surprise.
Tu réponds en français, uniquement avec un objet JSON valide, sans Markdown ni texte autour.
Règles de prudence :
- N'écris JAMAIS d'adresse web (URL).
- N'invente rien : si tu n'es pas sûr d'une information, laisse une chaîne vide "".
- Si tu n'es pas sûr du jeu, mets "confidence": "low".
`.trim();

export const ANALYZE_SCREENSHOT_PROMPT = `
Analyse cette image de jeu vidéo et réponds avec un objet JSON de cette forme exacte :
{
  "gameTitle": "nom du jeu, ou \\"\\" si inconnu",
  "confidence": "high" ou "low",
  "zone": "nom du niveau, du chapitre ou de la zone visible, ou \\"\\"",
  "objective": "ce que le joueur semble devoir faire ici, en une phrase",
  "hints": [
    "indice 1 : un petit coup de pouce, sans rien révéler",
    "indice 2 : plus précis",
    "indice 3 : la solution complète"
  ],
  "lore": {
    "summary": "le contexte de l'histoire à ce moment du jeu, en 2 ou 3 phrases",
    "characters": ["noms des personnages VISIBLES sur l'image"]
  },
  "gameInfo": {
    "developer": "studio de développement",
    "releaseYear": "année de sortie",
    "composer": "compositeur ou compositrice de la bande originale du jeu"
  },
  "searchQuery": "mots-clés courts pour chercher une solution de ce passage, par exemple : Portal 2 chapitre 3"
}
`.trim();
