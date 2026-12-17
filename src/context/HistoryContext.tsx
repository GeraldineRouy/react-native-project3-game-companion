import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Analysis, GameAnalysis } from "@/types/analysis";
import { deleteImage, keepImage, loadHistory, saveHistory } from "@/services/storage";
import { createId } from "@/utils/createId";

type HistoryContextValue = {
  history: Analysis[];
  isLoaded: boolean;
  getAnalysis: (id: string) => Analysis | undefined;
  addAnalysis: (imageUri: string, result: GameAnalysis) => Promise<Analysis>;
  deleteAnalysis: (id: string) => void;
  clearHistory: () => void;
};

const HistoryContext = createContext<HistoryContextValue | null>(null);

/**
 * Global state: the history of analyses, shared by the home, history and result screens.
 */
export function HistoryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<Analysis[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load the saved history once, when the app starts.
  useEffect(() => {
    loadHistory()
      .then(setHistory)
      .catch(console.error)
      .finally(() => setIsLoaded(true));
  }, []);

  // Save the history each time it changes, but only after loading it
  // (otherwise the empty starting list would erase the saved one).
  useEffect(() => {
    if (!isLoaded) {
      return;
    }
    saveHistory(history).catch(console.error);
  }, [history, isLoaded]);

  const getAnalysis = (id: string) => history.find((analysis) => analysis.id === id);

  const addAnalysis = async (imageUri: string, result: GameAnalysis) => {
    const id = createId();
    const keptImageUri = imageUri === "demo" ? "demo" : await keepImage(imageUri, id);
    const analysis: Analysis = { id, createdAt: new Date().toISOString(), imageUri: keptImageUri, result };
    setHistory((previousHistory) => [analysis, ...previousHistory]);
    return analysis;
  };

  const deleteAnalysis = (id: string) => {
    const analysis = getAnalysis(id);
    if (analysis) {
      deleteImage(analysis.imageUri);
    }
    setHistory((previousHistory) => previousHistory.filter((item) => item.id !== id));
  };

  const clearHistory = () => {
    history.forEach((analysis) => deleteImage(analysis.imageUri));
    setHistory([]);
  };

  return (
    <HistoryContext.Provider value={{ history, isLoaded, getAnalysis, addAnalysis, deleteAnalysis, clearHistory }}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory(): HistoryContextValue {
  const context = useContext(HistoryContext);
  if (context === null) {
    throw new Error("useHistory must be used inside a HistoryProvider.");
  }
  return context;
}
