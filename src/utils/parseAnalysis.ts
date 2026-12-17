import type { GameAnalysis } from "@/types/analysis";

const MAX_HINTS = 3;
const MAX_CHARACTERS = 8;

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asTextList(value: unknown, maxLength: number): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.map(asText).filter((text) => text !== "").slice(0, maxLength);
}

function asObject(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

/**
 * Turns the AI answer (expected: a JSON object) into a clean GameAnalysis.
 * Missing or wrong fields get an empty value instead of crashing the app.
 * Throws an error with a readable message if the answer can't be used at all.
 */
export function parseAnalysis(aiAnswer: string): GameAnalysis {
  // Some models wrap JSON in a Markdown code block: remove it.
  const cleanedAnswer = aiAnswer.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(cleanedAnswer);
  } catch {
    throw new Error("Réponse de l'IA illisible : elle n'était pas au format JSON.");
  }

  const data = asObject(parsedValue);
  if (Object.keys(data).length === 0) {
    throw new Error("Réponse de l'IA inattendue : un objet JSON était attendu.");
  }

  const lore = asObject(data.lore);
  const gameInfo = asObject(data.gameInfo);

  const analysis: GameAnalysis = {
    gameTitle: asText(data.gameTitle),
    confidence: data.confidence === "high" ? "high" : "low",
    zone: asText(data.zone),
    objective: asText(data.objective),
    hints: asTextList(data.hints, MAX_HINTS),
    lore: {
      summary: asText(lore.summary),
      characters: asTextList(lore.characters, MAX_CHARACTERS),
    },
    gameInfo: {
      developer: asText(gameInfo.developer),
      releaseYear: asText(gameInfo.releaseYear),
      composer: asText(gameInfo.composer),
    },
    searchQuery: asText(data.searchQuery),
  };

  // Empty result: the AI recognized nothing useful.
  if (analysis.gameTitle === "" && analysis.hints.length === 0) {
    throw new Error("Aucun jeu reconnu sur cette image. Essayez avec une capture d'écran plus nette.");
  }

  if (analysis.searchQuery === "") {
    analysis.searchQuery = [analysis.gameTitle, analysis.zone].filter((part) => part !== "").join(" ");
  }
  return analysis;
}
