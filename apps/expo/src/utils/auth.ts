import type { BetterAuthClientPlugin } from "better-auth";
import * as SecureStore from "expo-secure-store";
import { expoClient } from "@better-auth/expo/client";
import { createAuthClient } from "better-auth/react";

import { url } from "./url";

class Auth {
  readonly client = createAuthClient({
    baseURL: url.getBaseUrl(),
    plugins: [
      // Adapt the pinned Expo plugin's Better Fetch types without erasing other plugin inference.
      expoClient({
        scheme: "acme",
        storagePrefix: "acme",
        storage: SecureStore,
        // Restore the session from the server using the persisted cookie on launch.
        disableCache: true,
      }) as unknown as Omit<
        ReturnType<typeof expoClient>,
        "fetchPlugins" | "getActions"
      > &
        Pick<BetterAuthClientPlugin, "fetchPlugins"> & {
          getActions: (
            ...args: Parameters<
              NonNullable<BetterAuthClientPlugin["getActions"]>
            >
          ) => ReturnType<ReturnType<typeof expoClient>["getActions"]>;
        },
    ],
  });

  getCookie(): string {
    return this.client.getCookie();
  }
}

const auth = new Auth();

export { auth };
