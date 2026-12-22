import type { Preview } from "@storybook/react-native";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ProviderToast } from "../src/context/ContextToast";

const preview: Preview = {
  decorators: [
    (Story) => (
      <GestureHandlerRootView>
        <SafeAreaProvider>
          <ProviderToast>
            <View className="bg-semantic-bg-canvas p-space-4 flex-1 justify-center">
              <Story />
            </View>
          </ProviderToast>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    ),
  ],
  parameters: {
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
  },
};

export default preview;
