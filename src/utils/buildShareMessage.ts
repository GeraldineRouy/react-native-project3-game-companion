import type { GameAnalysis } from "@/types/analysis";
import { buildHelpLinks } from "@/utils/buildHelpLinks";

/**
 * Builds the text shared by email, Discord, messages…
 * Only the first (small) hint is shared, to avoid spoiling the game for others.
 */
export function buildShareMessage(analysis: GameAnalysis): string {
  const title = [analysis.gameTitle || "Jeu non identifié", analysis.zone].filter((part) => part !== "").join(" — ");
  const videoLink = buildHelpLinks(analysis)[0];

  const lines = [
    `🎮 ${title}`,
    analysis.objective !== "" ? `🎯 Objectif : ${analysis.objective}` : "",
    analysis.hints[0] ? `💡 Petit indice : ${analysis.hints[0]}` : "",
    videoLink ? `📺 Vidéos de solution : ${videoLink.url}` : "",
  ].filter((line) => line !== ""); // remove the lines with no information

  const footer = "Analysé avec Game Companion (informations générées par une IA, à vérifier).";
  return `${lines.join("\n")}\n\n${footer}`;
}
