// What the AI tells us about a game screenshot, after validation (see utils/parseAnalysis.ts).
export type GameAnalysis = {
  gameTitle: string;
  // "high": the AI is sure of the game; "low": it is guessing.
  confidence: "high" | "low";
  zone: string;
  objective: string;
  // Progressive hints: from a small nudge to the full solution.
  hints: string[];
  lore: {
    summary: string;
    characters: string[];
  };
  gameInfo: {
    developer: string;
    releaseYear: string;
    composer: string;
  };
  // Keywords used by the APP to build search links (the AI never gives URLs).
  searchQuery: string;
};

// One entry of the history: the image and its analysis.
export type Analysis = {
  id: string;
  createdAt: string;
  // A local file URI, or "demo" for the demo image of the mock mode.
  imageUri: string;
  result: GameAnalysis;
};

// The image sent to the AI: a local file (to display and keep) and its Base64 data (to send).
export type PreparedImage = {
  uri: string;
  base64: string;
};
