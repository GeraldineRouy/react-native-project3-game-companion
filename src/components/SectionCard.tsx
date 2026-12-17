import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";

type SectionCardProps = {
  title: string;
  children: ReactNode;
};

/**
 * A titled card, used for each section of the result screen.
 * `children` is what is written between <SectionCard> and </SectionCard> (like Angular's <ng-content>).
 */
export default function SectionCard({ title, children }: SectionCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
  },
  title: {
    fontSize: 17,
    fontWeight: "bold",
    color: colors.accent,
    marginBottom: 8,
  },
});
