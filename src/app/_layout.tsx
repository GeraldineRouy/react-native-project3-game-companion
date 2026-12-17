import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { HistoryProvider } from "@/context/HistoryContext";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <HistoryProvider>
        <Stack>
          <Stack.Screen name="index" options={{ title: "Game Companion" }} />
          <Stack.Screen name="history" options={{ title: "Historique" }} />
        </Stack>
      </HistoryProvider>
    </SafeAreaProvider>
  );
}
