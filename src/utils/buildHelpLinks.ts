import type { GameAnalysis } from "@/types/analysis";

export type HelpLink = {
  label: string;
  description: string;
  url: string;
};

/**
 * Builds SEARCH links from the AI keywords.
 * The AI never writes URLs itself: language models often invent links that don't exist.
 * Search pages always exist, so these links always work.
 */
export function buildHelpLinks(analysis: GameAnalysis): HelpLink[] {
  const game = analysis.gameTitle || analysis.searchQuery;
  const query = analysis.searchQuery || game;

  const links: HelpLink[] = [
    {
      label: "Vidéos de solution",
      description: "Recherche YouTube",
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${query} soluce walkthrough`)}`,
    },
    {
      label: "Wiki du jeu",
      description: "Recherche des wikis de fans (Fandom)",
      url: `https://www.google.com/search?q=${encodeURIComponent(`${game} wiki fandom`)}`,
    },
    {
      label: "Wikipédia",
      description: "Recherche sur Wikipédia en français",
      url: `https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(game)}`,
    },
    {
      label: "Bande originale (OST)",
      description: "Recherche YouTube de la musique du jeu",
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${game} OST soundtrack`)}`,
    },
  ];

  return links;
}
