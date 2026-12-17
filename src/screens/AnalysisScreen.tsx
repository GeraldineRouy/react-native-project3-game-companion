import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useHistory } from "@/context/HistoryContext";
import GameImage from "@/components/GameImage";
import SectionCard from "@/components/SectionCard";
import HintsCard from "@/components/HintsCard";
import LinksCard from "@/components/LinksCard";
import InfoRow from "@/components/InfoRow";
import PrimaryButton from "@/components/PrimaryButton";
import { buildHelpLinks } from "@/utils/buildHelpLinks";
import { canShareImage, shareImage, shareSummary } from "@/services/share";
import { formatDate } from "@/utils/formatDate";
import { confirm } from "@/utils/confirm";
import { colors } from "@/constants/colors";

export default function AnalysisScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getAnalysis, deleteAnalysis } = useHistory();
  const analysis = getAnalysis(id);

  if (!analysis) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: "Analyse introuvable" }} />
        <Text style={styles.notFound}>Cette analyse n'existe pas ou a été supprimée.</Text>
      </View>
    );
  }

  const { result } = analysis;

  // Both open the phone's share menu (email, Discord, messages…).
  const handleShareSummary = () => {
    shareSummary(analysis).catch(console.error);
  };

  const handleShareImage = () => {
    shareImage(analysis).catch((error) => {
      Alert.alert("Partage impossible", error instanceof Error ? error.message : "Le partage de l'image a échoué.");
    });
  };

  const handleDelete = () => {
    confirm("Supprimer l'analyse", "Supprimer cette analyse et son image ?", "Supprimer", () => {
      deleteAnalysis(analysis.id);
      router.back();
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <Stack.Screen options={{ title: result.gameTitle || "Jeu inconnu" }} />
      <ScrollView contentContainerStyle={styles.content}>
        <GameImage uri={analysis.imageUri} />
        <Text style={styles.date}>Analysée le {formatDate(analysis.createdAt)}</Text>

        <View style={styles.header}>
          <Text style={styles.title}>{result.gameTitle || "Jeu non identifié"}</Text>
          {result.zone !== "" && <Text style={styles.zone}>{result.zone}</Text>}
          {result.confidence === "low" && (
            <Text style={styles.lowConfidence} accessibilityRole="alert">
              ⚠️ L'IA n'est pas sûre d'avoir reconnu le jeu : vérifiez les informations.
            </Text>
          )}
        </View>

        <HintsCard objective={result.objective} hints={result.hints} />

        <SectionCard title="📖 Lore">
          {result.lore.summary !== "" && <Text style={styles.text}>{result.lore.summary}</Text>}
          <InfoRow label="Personnages" value={result.lore.characters.join(", ")} />
        </SectionCard>

        <SectionCard title="🎵 Infos du jeu">
          <InfoRow label="Studio" value={result.gameInfo.developer} />
          <InfoRow label="Sortie" value={result.gameInfo.releaseYear} />
          <InfoRow label="Musique" value={result.gameInfo.composer} />
        </SectionCard>

        <LinksCard links={buildHelpLinks(result)} />

        <Text style={styles.disclaimer}>
          Informations générées par une IA : elles peuvent être fausses. Vérifiez-les sur les wikis.
        </Text>

        <View style={styles.actions}>
          <PrimaryButton title="📤 Partager le résumé" onPress={handleShareSummary} />
          {canShareImage(analysis) && <PrimaryButton title="🖼️ Partager l'image" onPress={handleShareImage} />}
          <PrimaryButton title="Supprimer l'analyse" variant="danger" onPress={handleDelete} />
        </View>
      </ScrollView>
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
  },
  date: {
    marginTop: 6,
    fontSize: 12,
    color: colors.mutedText,
  },
  header: {
    marginTop: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.text,
  },
  zone: {
    fontSize: 15,
    color: colors.mutedText,
  },
  lowConfidence: {
    marginTop: 8,
    padding: 8,
    borderRadius: 8,
    color: colors.danger,
    backgroundColor: colors.dangerBackground,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
    marginBottom: 6,
  },
  disclaimer: {
    marginTop: 16,
    fontSize: 12,
    fontStyle: "italic",
    color: colors.mutedText,
    textAlign: "center",
  },
  actions: {
    marginTop: 16,
    gap: 12,
  },
  notFound: {
    textAlign: "center",
    marginTop: 40,
    color: colors.mutedText,
  },
});
