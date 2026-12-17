import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";

type ErrorBannerProps = {
  message: string;
  onRetry: () => void;
};

export default function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.text}>{message}</Text>
      <Pressable onPress={onRetry} style={styles.button} accessibilityRole="button" accessibilityLabel="Réessayer">
        <Text style={styles.buttonText}>Réessayer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.dangerBackground,
  },
  text: {
    flex: 1,
    marginRight: 10,
    color: colors.danger,
  },
  button: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.danger,
  },
  buttonText: {
    color: colors.white,
    fontWeight: "bold",
  },
});
