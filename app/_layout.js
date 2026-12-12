import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import "../global.css";
import { colors } from "../constants/theme";
import { SettingsProvider } from "../lib/settings";

export default function RootLayout() {
  return (
    <SettingsProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ gestureEnabled: false }} />
        <Stack.Screen name="settings" options={{ presentation: "modal" }} />
        <Stack.Screen name="custom" options={{ presentation: "modal" }} />
        <Stack.Screen name="colors" options={{ presentation: "modal" }} />
      </Stack>
    </SettingsProvider>
  );
}
