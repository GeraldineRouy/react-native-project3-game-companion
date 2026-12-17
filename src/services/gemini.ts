import { ANALYZE_SCREENSHOT_PROMPT, SYSTEM_PROMPT } from "@/services/prompts";

const API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
// Images take longer to analyze than text.
const REQUEST_TIMEOUT_MS = 30000;

const API_KEY = process.env.EXPO_PUBLIC_AI_API_KEY;
const MODEL = process.env.EXPO_PUBLIC_AI_MODEL;

// Shape of the parts of the Gemini response we use (the real response has more fields).
type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string }[] };
  }[];
  promptFeedback?: { blockReason?: string };
};

/**
 * Turns an HTTP error status into a message the user can understand.
 */
function getErrorMessage(status: number): string {
  if (status === 400) return "Requête refusée : vérifiez le modèle et la clé d'API dans .env.";
  if (status === 401 || status === 403) return "Clé d'API invalide ou non autorisée.";
  if (status === 413) return "Image trop lourde pour être envoyée.";
  if (status === 429) return "Quota dépassé : trop de requêtes, patientez un moment.";
  if (status >= 500) return "Le service d'IA est indisponible pour le moment, réessayez plus tard.";
  return `Erreur inattendue du service d'IA (HTTP ${status}).`;
}

/**
 * Sends the image to Gemini and returns the raw text of its answer (expected: JSON).
 */
export async function analyzeWithGemini(imageBase64: string): Promise<string> {
  if (!API_KEY || !MODEL) {
    throw new Error("Clé d'API ou modèle manquant : complétez .env, ou passez EXPO_PUBLIC_USE_MOCK=true.");
  }

  const body = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [
      {
        role: "user",
        parts: [
          // The image is sent "inline", as Base64 text inside the JSON request.
          { inline_data: { mime_type: "image/jpeg", data: imageBase64 } },
          { text: ANALYZE_SCREENSHOT_PROMPT },
        ],
      },
    ],
    // Ask Gemini to answer with JSON only.
    generationConfig: { responseMimeType: "application/json" },
  };

  // Abort the request if Gemini takes too long to answer.
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/${MODEL}:generateContent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": API_KEY,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("L'IA a mis trop de temps à répondre, réessayez.");
    }
    throw new Error("Pas de connexion réseau : vérifiez votre accès à internet.");
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(response.status));
  }

  const data: GeminiResponse = await response.json();

  if (data.promptFeedback?.blockReason) {
    throw new Error("L'IA a refusé d'analyser cette image (filtre de contenu).");
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) {
    throw new Error("L'IA a renvoyé une réponse vide, réessayez.");
  }
  return text;
}
