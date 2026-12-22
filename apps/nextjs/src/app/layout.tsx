import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { getTokenValue } from "@acme/tailwind-config/tokens";
import { ThemeProvider, Toaster } from "@acme/ui";

import { ProviderNavigation } from "~/context/ContextNavigation";
import { TRPCReactProvider } from "~/trpc/react";

import "~/app/styles.css";

const metadata: Metadata = {
  title: "Acme",
  description: "Acme web application.",
};

const viewport: Viewport = {
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: getTokenValue("semantic/bg/canvas", "light"),
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: getTokenValue("semantic/bg/canvas", "dark"),
    },
  ],
};

function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground min-h-screen font-sans antialiased">
        <ThemeProvider>
          <ProviderNavigation>
            <TRPCReactProvider>{children}</TRPCReactProvider>
          </ProviderNavigation>
          {/* A modal dialog or drawer turns off pointer events on the body; toasts must stay clickable. */}
          <Toaster className="toaster group pointer-events-auto" />
        </ThemeProvider>
      </body>
    </html>
  );
}

export { RootLayout as default, metadata, viewport };
