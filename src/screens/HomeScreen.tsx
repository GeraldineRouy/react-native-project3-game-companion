import { useState } from "react";
import { ActivityIndicator, Linking, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useHistory } from "@/context/HistoryContext";
import { pickImage, prepareImage } from "@/services/image";
import { analyzeScreenshot, USE_MOCK } from "@/services/ai";
import type { PreparedImage } from "@/types/analysis";
import GameImage from "@/components/GameImage";
import PrimaryButton from "@/components/PrimaryButton";
import ErrorBanner from "@/components/ErrorBanner";
import { colors } from "@/constants/colors";

// The image chosen by the user, before the analysis. "demo" = the demo image of the mock mode.
type SelectedImage = { kind: "demo" } | { kind: "file"; image: PreparedImage };

export default function HomeScreen() {
  const { addAnalysis, history } = useHistory();
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPermissionDenied, setIsPermissionDenied] = useState(false);

  const handlePick = async (source: "camera" | "gallery") => {
    setErrorMessage(null);
    setIsPermissionDenied(false);
    try {
      const result = await pickImage(source);
      if (result.status === "permissionDenied") {
        setIsPermissionDenied(true);
        return;
      }
      if (result.status === "canceled") {
        return;
      }
      setIsPreparing(true);
      setSelectedImage({ kind: "file", image: await prepareImage(result.uri) });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Impossible d'ouvrir l'image.");
    } finally {
      setIsPreparing(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) {
      return;
    }
    setIsAnalyzing(true);
    setErrorMessage(null);
    try {
      const base64 = selectedImage.kind === "file" ? selectedImage.image.base64 : null;
      const result = await analyzeScreenshot(base64);
      const imageUri = selectedImage.kind === "file" ? selectedImage.image.uri : "demo";
      const analysis = await addAnalysis(imageUri, result);
      setSelectedImage(null);
      router.push({ pathname: "/analyses/[id]", params: { id: analysis.id } });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Une erreur inattendue est survenue.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const isBusy = isPreparing || isAnalyzing;

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.intro}>
          Bloqué dans un jeu ? Envoyez une capture d'écran : l'IA reconnaît le jeu et vous propose des indices
          progressifs, du lore et des liens d'aide.
        </Text>

        <View style={styles.buttons}>
          <View style={styles.button}>
            <PrimaryButton title="🖼️ Galerie" onPress={() => handlePick("gallery")} disabled={isBusy} />
          </View>
          {Platform.OS !== "web" && (
            <View style={styles.button}>
              <PrimaryButton title="📷 Photo" onPress={() => handlePick("camera")} disabled={isBusy} />
            </View>
          )}
        </View>
        {USE_MOCK && (
          <PrimaryButton
            title="🎮 Utiliser l'image de démo"
            onPress={() => setSelectedImage({ kind: "demo" })}
            disabled={isBusy}
          />
        )}

        {isPermissionDenied && (
          <View style={styles.permission} accessibilityRole="alert">
            <Text style={styles.permissionText}>
              L'accès à l'appareil photo a été refusé. Autorisez-le dans les réglages du téléphone, ou importez une
              capture depuis la galerie.
            </Text>
            <PrimaryButton title="Ouvrir les réglages" onPress={() => Linking.openSettings()} />
          </View>
        )}

        {isPreparing && <ActivityIndicator style={styles.loader} size="large" color={colors.accent} />}

        {selectedImage && (
          <View style={styles.preview}>
            <GameImage uri={selectedImage.kind === "file" ? selectedImage.image.uri : "demo"} />
            <View style={styles.analyze}>
              {isAnalyzing ? (
                <View style={styles.analyzing}>
                  <ActivityIndicator color={colors.accent} />
                  <Text style={styles.analyzingText}>Analyse de l'image en cours…</Text>
                </View>
              ) : (
                <PrimaryButton title="✨ Analyser" onPress={handleAnalyze} />
              )}
            </View>
          </View>
        )}

        {errorMessage && <ErrorBanner message={errorMessage} onRetry={handleAnalyze} />}
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton title={`📚 Historique (${history.length})`} onPress={() => router.push("/history")} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  intro: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
  },
  permission: {
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.dangerBackground,
  },
  permissionText: {
    color: colors.danger,
  },
  loader: {
    marginTop: 12,
  },
  preview: {
    marginTop: 4,
  },
  analyze: {
    marginTop: 12,
  },
  analyzing: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
  },
  analyzingText: {
    color: colors.text,
  },
  footer: {
    padding: 16,
  },
});
