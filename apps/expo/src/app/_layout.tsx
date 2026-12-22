import { useEffect } from "react";
import { Platform, useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useReducedMotion } from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SplashScreen, Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { ProviderToast } from "~/context/ContextToast";
import { queryClient } from "~/utils/api";

import "../styles.css";

void SplashScreen.preventAutoHideAsync();

const screenAnimation = Platform.select({
  // Android uses the system's short duration for this horizontal push.
  android: "ios_from_right",
  ios: "simple_push",
} as const);

function RootLayout() {
  const colorScheme = useColorScheme();
  const reduceMotion = useReducedMotion();
  const mode = colorScheme === "dark" ? "dark" : "light";

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return (
    <GestureHandlerRootView>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ProviderToast>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: reduceMotion ? "none" : screenAnimation,
                animationDuration: 200,
                statusBarStyle: mode === "dark" ? "light" : "dark",
                headerStyle: {
                  backgroundColor: getTokenValue("semantic/bg/surface", mode),
                },
                headerTintColor: getTokenValue("semantic/fg/base", mode),
                headerTitleStyle: {
                  fontFamily: getTokenValue(
                    "typography/font-family/primary",
                    mode,
                  ),
                },
                contentStyle: {
                  backgroundColor: getTokenValue("semantic/bg/canvas", mode),
                },
              }}
            />
          </ProviderToast>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default RootLayout;
