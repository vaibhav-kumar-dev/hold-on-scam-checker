import { AtkinsonHyperlegibleNext_400Regular } from "@expo-google-fonts/atkinson-hyperlegible-next/400Regular";
import { AtkinsonHyperlegibleNext_600SemiBold } from "@expo-google-fonts/atkinson-hyperlegible-next/600SemiBold";
import { AtkinsonHyperlegibleNext_700Bold } from "@expo-google-fonts/atkinson-hyperlegible-next/700Bold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { HoldOnProvider } from "@/lib/hold-on-state";
import { HOLD_ON } from "@/lib/hold-on-ui";
import { PageAsks } from "@/lib/page-asks";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [loaded, failed] = useFonts({
    AtkinsonHyperlegibleNext_400Regular,
    AtkinsonHyperlegibleNext_600SemiBold,
    AtkinsonHyperlegibleNext_700Bold,
  });
  const ready = loaded || Boolean(failed);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <HoldOnProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: HOLD_ON.mist } }}>
          {/* The pearl carries the change from asking to answering, so this screen does not slide in. */}
          <Stack.Screen name="answer" options={{ animation: "none" }} />
        </Stack>
        <PageAsks />
      </HoldOnProvider>
    </SafeAreaProvider>
  );
}
