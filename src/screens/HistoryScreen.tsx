import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useHistory } from "@/context/HistoryContext";
import GameImage from "@/components/GameImage";
import PrimaryButton from "@/components/PrimaryButton";
import { formatDate } from "@/utils/formatDate";
import { confirm } from "@/utils/confirm";
import { colors } from "@/constants/colors";

export default function HistoryScreen() {
  const { history, isLoaded, clearHistory } = useHistory();

  if (!isLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const handleClear = () => {
    confirm(
      "Tout effacer",
      "Supprimer toutes les analyses et leurs images de ce téléphone ? Cette action est définitive.",
      "Tout effacer",
      clearHistory,
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <FlatList
        data={history}
        keyExtractor={(analysis) => analysis.id}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: "/analyses/[id]", params: { id: item.id } })}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Analyse de ${item.result.gameTitle || "jeu inconnu"}`}
          >
            <GameImage uri={item.imageUri} style={styles.thumbnail} />
            <View style={styles.itemText}>
              <Text style={styles.title} numberOfLines={1}>
                {item.result.gameTitle || "Jeu non identifié"}
              </Text>
              <Text style={styles.zone} numberOfLines={1}>
                {item.result.zone}
              </Text>
              <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Aucune analyse pour l'instant.</Text>}
        contentContainerStyle={styles.list}
      />
      {history.length > 0 && (
        <View style={styles.footer}>
          <PrimaryButton title="🗑️ Tout effacer" variant="danger" onPress={handleClear} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  item: {
    flexDirection: "row",
    gap: 12,
    padding: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
  },
  pressed: {
    opacity: 0.6,
  },
  thumbnail: {
    width: 110,
  },
  itemText: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
  },
  zone: {
    color: colors.mutedText,
  },
  date: {
    marginTop: 4,
    fontSize: 12,
    color: colors.mutedText,
  },
  empty: {
    textAlign: "center",
    marginTop: 40,
    color: colors.mutedText,
  },
  footer: {
    padding: 16,
  },
});
