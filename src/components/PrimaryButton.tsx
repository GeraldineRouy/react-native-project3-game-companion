import { Pressable, StyleSheet, Text } from "react-native";
import { colors } from "@/constants/colors";

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "danger";
  disabled?: boolean;
};

/**
 * A big, easy-to-tap button (at least 48 px high, for accessibility).
 */
export default function PrimaryButton({ title, onPress, variant = "primary", disabled = false }: PrimaryButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.button,
        variant === "danger" && styles.danger,
        (pressed || disabled) && styles.faded,
      ]}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.accent,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  faded: {
    opacity: 0.5,
  },
  text: {
    color: colors.white,
    fontWeight: "bold",
    fontSize: 16,
  },
});
