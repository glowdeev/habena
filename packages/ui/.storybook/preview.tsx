import type { Preview } from "@storybook/react-vite";

import "../src/styles.css";

import { ThemeProvider } from "../src/context/ContextTheme";

const preview: Preview = {
  // Every story renders inside the real provider, so components behave the
  // same here as they do in an app.
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
  parameters: {
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
  },
};

export default preview;
