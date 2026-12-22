import Constants from "expo-constants";

const url = {
  getBaseUrl() {
    const configuredUrl = process.env.EXPO_PUBLIC_API_URL;
    if (configuredUrl) return configuredUrl.replace(/\/$/, "");

    if (__DEV__) {
      const host = Constants.expoConfig?.hostUri?.split(":")[0];
      if (host) return `http://${host}:3000`;
    }

    throw new Error("Set EXPO_PUBLIC_API_URL to the web server URL.");
  },
};

export { url };
