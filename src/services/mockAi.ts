const MOCK_DELAY_MS = 1500;

// Number of analyses done since the app started: every 3rd one fails on purpose,
// to test the error state (then "Réessayer" succeeds).
let analysisCount = 0;

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// A fake but believable answer, written as JSON text exactly like the real API,
// so that the same validation code (parseAnalysis) is used.
const DEMO_ANSWER = {
  gameTitle: "Portal 2",
  confidence: "high",
  zone: "Salle de test avec lasers et tourelles",
  objective: "Neutraliser les tourelles qui gardent le passage, puis rejoindre la sortie de la salle de test.",
  hints: [
    "Les tourelles ne résistent pas à tout : regardez ce qui traverse déjà la salle.",
    "Un laser qui entre dans un portail ressort par l'autre, dans la même direction.",
    "Placez un portail sur le trajet du laser, et l'autre sur un mur face aux tourelles : le laser les balaie et les détruit. Le passage est alors libre.",
  ],
  lore: {
    summary:
      "Chell se réveille après un très long sommeil dans un centre de recherche en ruine. L'IA qui dirige les tests vient d'être réactivée, et elle n'a pas oublié leur dernière rencontre.",
    characters: ["Chell", "GLaDOS"],
  },
  gameInfo: {
    developer: "Valve",
    releaseYear: "2011",
    composer: "Mike Morasky",
  },
  searchQuery: "Portal 2 laser tourelles solution",
};

/**
 * Simulates the AI: waits a bit, then returns the demo answer.
 */
export async function analyzeWithMock(): Promise<string> {
  await wait(MOCK_DELAY_MS);
  analysisCount += 1;
  if (analysisCount % 3 === 0) {
    throw new Error("Erreur simulée : le service d'IA est injoignable.");
  }
  return JSON.stringify(DEMO_ANSWER);
}
