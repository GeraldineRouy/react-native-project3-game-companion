import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { PreparedImage } from "@/types/analysis";

// Width of the image sent to the AI: big enough to read the screen, small enough to send quickly.
const MAX_IMAGE_WIDTH = 1024;
const JPEG_QUALITY = 0.7;

export type PickResult =
  | { status: "picked"; uri: string }
  | { status: "canceled" }
  | { status: "permissionDenied" };

/**
 * Opens the camera or the gallery and returns the chosen image.
 * The camera needs the user's permission; the gallery doesn't (the system picker handles it).
 */
export async function pickImage(source: "camera" | "gallery"): Promise<PickResult> {
  if (source === "camera") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      return { status: "permissionDenied" };
    }
  }

  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 1 };
  const result =
    source === "camera" ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);

  if (result.canceled || result.assets.length === 0) {
    return { status: "canceled" };
  }
  return { status: "picked", uri: result.assets[0].uri };
}

/**
 * Resizes and compresses the image before sending it to the AI,
 * and returns it as a local JPEG file plus its Base64 data.
 */
export async function prepareImage(uri: string): Promise<PreparedImage> {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: MAX_IMAGE_WIDTH, height: null });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ compress: JPEG_QUALITY, format: SaveFormat.JPEG, base64: true });

  if (!saved.base64) {
    throw new Error("Impossible de préparer l'image, essayez avec une autre.");
  }
  return { uri: saved.uri, base64: saved.base64 };
}
