import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  // Stories live beside the component, at whatever atomic level it sits in.
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-vitest"],
  viteFinal: (viteConfig) => {
    // Storybook needs react() for the JSX runtime; the vitest project adds its own copy.
    const reactPlugins = process.env.VITEST ? [] : [react()];
    viteConfig.plugins = [
      ...(viteConfig.plugins ?? []),
      ...reactPlugins,
      tailwindcss(),
    ];
    return viteConfig;
  },
};

export default config;
