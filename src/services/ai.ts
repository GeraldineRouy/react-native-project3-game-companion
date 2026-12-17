import type { GameAnalysis } from "@/types/analysis";
import { analyzeWithGemini } from "@/services/gemini";
import { analyzeWithMock } from "@/services/mockAi";
import { parseAnalysis } from "@/utils/parseAnalysis";

export const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK === "true";

/**
 * Single entry point to the AI: the rest of the app doesn't know
 * whether the answer comes from the mock or from Gemini.
 * The answer is always validated before being used.
 */
export async function analyzeScreenshot(imageBase64: string | null): Promise<GameAnalysis> {
  if (USE_MOCK) {
    return parseAnalysis(await analyzeWithMock());
  }
  if (!imageBase64) {
    throw new Error("Aucune image à analyser.");
  }
  return parseAnalysis(await analyzeWithGemini(imageBase64));
}
