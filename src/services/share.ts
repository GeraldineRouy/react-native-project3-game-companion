import { Share } from "react-native";
import * as Sharing from "expo-sharing";
import type { Analysis } from "@/types/analysis";
import { buildShareMessage } from "@/utils/buildShareMessage";

/**
 * Shares a text summary (email, Discord, messages…).
 * React Native's Share API only shares text on Android.
 */
export async function shareSummary(analysis: Analysis): Promise<void> {
  await Share.share({ message: buildShareMessage(analysis.result) });
}

/**
 * Tells whether the image can be shared: the demo image is bundled inside the app,
 * so it is not a file on the phone and expo-sharing can't share it.
 */
export function canShareImage(analysis: Analysis): boolean {
  return analysis.imageUri !== "demo";
}

/**
 * Shares the (already resized and compressed) image file with expo-sharing.
 * On Android, a file can't be shared together with a text: that's why there are two buttons.
 */
export async function shareImage(analysis: Analysis): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Le partage de fichiers n'est pas disponible sur cet appareil.");
  }
  await Sharing.shareAsync(analysis.imageUri, {
    mimeType: "image/jpeg",
    dialogTitle: `Capture de ${analysis.result.gameTitle || "jeu"}`,
  });
}
