import { Linking, Pressable, StyleSheet, Text } from "react-native";
import SectionCard from "@/components/SectionCard";
import type { HelpLink } from "@/utils/buildHelpLinks";
import { colors } from "@/constants/colors";

type LinksCardProps = {
  links: HelpLink[];
};

/**
 * Search links built by the app (never by the AI), opened in the browser.
 */
export default function LinksCard({ links }: LinksCardProps) {
  const openLink = (url: string) => {
    Linking.openURL(url).catch(console.error);
  };

  return (
    <SectionCard title="🔗 Pour aller plus loin">
      {links.map((link) => (
        <Pressable
          key={link.label}
          onPress={() => openLink(link.url)}
          style={({ pressed }) => [styles.link, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel={`${link.label}, ${link.description}`}
        >
          <Text style={styles.label}>{link.label} ↗</Text>
          <Text style={styles.description}>{link.description}</Text>
        </Pressable>
      ))}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: 48,
    justifyContent: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.background,
  },
  pressed: {
    opacity: 0.5,
  },
  label: {
    fontSize: 15,
    fontWeight: "bold",
    color: colors.accent,
  },
  description: {
    fontSize: 12,
    color: colors.mutedText,
  },
});
