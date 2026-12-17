import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";

type InfoRowProps = {
  label: string;
  value: string;
};

/**
 * One "label: value" line. Shows "Inconnu" when the AI left the value empty.
 */
export default function InfoRow({ label, value }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, value === "" && styles.unknown]}>{value || "Inconnu"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    paddingVertical: 4,
  },
  label: {
    width: 120,
    fontWeight: "bold",
    color: colors.text,
  },
  value: {
    flex: 1,
    color: colors.text,
  },
  unknown: {
    color: colors.mutedText,
    fontStyle: "italic",
  },
});
