import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory, File, Paths } from "expo-file-system";
import type { Analysis } from "@/types/analysis";

const STORAGE_KEY = "game-companion/history";
const IMAGES_FOLDER = "analyses";

// Checks that a value read from the phone looks like an Analysis (the stored data may be old or damaged).
function isAnalysis(value: unknown): value is Analysis {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.createdAt === "string" &&
    typeof item.imageUri === "string" &&
    typeof item.result === "object" &&
    item.result !== null
  );
}

export async function loadHistory(): Promise<Analysis[]> {
  const json = await AsyncStorage.getItem(STORAGE_KEY);
  if (json === null) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.filter(isAnalysis) : [];
  } catch {
    return [];
  }
}

export async function saveHistory(history: Analysis[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/**
 * The image manipulator saves its result in the cache folder, which the system may empty.
 * We copy the image into the app's documents folder to keep it in the history.
 * If the copy fails (for example on the web), we keep the original URI.
 */
export async function keepImage(sourceUri: string, analysisId: string): Promise<string> {
  try {
    const folder = new Directory(Paths.document, IMAGES_FOLDER);
    if (!folder.exists) {
      folder.create();
    }
    const destination = new File(folder, `${analysisId}.jpg`);
    await new File(sourceUri).copy(destination);
    return destination.uri;
  } catch (error) {
    console.warn("Could not copy the image:", error);
    return sourceUri;
  }
}

/**
 * Deletes the image file of an analysis (privacy: nothing stays on the phone).
 */
export function deleteImage(imageUri: string): void {
  if (imageUri === "demo") {
    return;
  }
  try {
    const file = new File(imageUri);
    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.warn("Could not delete the image:", error);
  }
}
