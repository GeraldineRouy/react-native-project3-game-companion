import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import SectionCard from "@/components/SectionCard";
import { colors } from "@/constants/colors";

const HINT_LABELS = ["Petit indice", "Indice précis", "Solution"];

type HintsCardProps = {
  objective: string;
  hints: string[];
};

/**
 * Progressive hints: each one stays hidden until the player taps "Révéler",
 * and a hint can only be revealed after the previous one (to avoid spoilers).
 */
export default function HintsCard({ objective, hints }: HintsCardProps) {
  const [revealedCount, setRevealedCount] = useState(0);

  return (
    <SectionCard title="🎯 Objectif et indices">
      {objective !== "" && <Text style={styles.objective}>{objective}</Text>}
      {hints.length === 0 && <Text style={styles.muted}>Aucun indice disponible pour cette image.</Text>}

      {hints.map((hint, index) => {
        const label = HINT_LABELS[index] ?? `Indice ${index + 1}`;
        const isRevealed = index < revealedCount;
        const isNext = index === revealedCount;

        return (
          <View key={index} style={styles.hint}>
            <Text style={styles.hintLabel}>{label}</Text>
            {isRevealed ? (
              <Text style={styles.hintText}>{hint}</Text>
            ) : (
              <Pressable
                onPress={() => setRevealedCount(index + 1)}
                disabled={!isNext}
                style={[styles.revealButton, !isNext && styles.locked]}
                accessibilityRole="button"
                accessibilityLabel={`Révéler : ${label}`}
                accessibilityState={{ disabled: !isNext }}
              >
                <Text style={styles.revealText}>{isNext ? "👁️ Révéler" : "🔒 Révélez d'abord l'indice précédent"}</Text>
              </Pressable>
            )}
          </View>
        );
      })}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  objective: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
    marginBottom: 6,
  },
  muted: {
    color: colors.mutedText,
  },
  hint: {
    marginTop: 10,
  },
  hintLabel: {
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  hintText: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  revealButton: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.accent,
    backgroundColor: colors.white,
  },
  locked: {
    opacity: 0.5,
  },
  revealText: {
    color: colors.accent,
    fontWeight: "bold",
  },
});
