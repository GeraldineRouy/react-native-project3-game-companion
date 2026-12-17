import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

// The demo image used by the mock mode (bundled with the app).
const DEMO_IMAGE = require("../../assets/images/demo-screenshot.png");

type GameImageProps = {
  uri: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Shows an analyzed image: a local file, or the demo image when uri is "demo".
 * The box sets the size (full width, 16:9) and the image just fills it:
 * this way, the image's own size (e.g. 1280x720 for a bundled image) is ignored.
 */
export default function GameImage({ uri, style }: GameImageProps) {
  const source = uri === "demo" ? DEMO_IMAGE : { uri };
  return (
    <View style={[styles.box, style]}>
      <Image source={source} style={styles.image} resizeMode="contain" accessibilityLabel="Image du jeu analysée" />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#000000",
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
