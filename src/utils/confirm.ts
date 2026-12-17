import { Alert, Platform } from "react-native";

/**
 * Asks the user to confirm an action, then calls onConfirm if they accept.
 * Alert.alert does nothing in a web browser, so the web version uses window.confirm.
 */
export function confirm(title: string, message: string, confirmLabel: string, onConfirm: () => void) {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: "Annuler", style: "cancel" },
    { text: confirmLabel, style: "destructive", onPress: onConfirm },
  ]);
}
