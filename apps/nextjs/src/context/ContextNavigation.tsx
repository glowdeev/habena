"use client";

import type { ReactNode } from "react";
import NextLink from "next/link";

import type { LinkProps } from "@acme/ui";
import { ProviderLink } from "@acme/ui";

interface ProviderNavigationProps {
  children: ReactNode;
}

function renderLink(props: LinkProps) {
  return <NextLink {...props} />;
}

// Design-system links become client-side navigations inside the app.
function ProviderNavigation({ children }: ProviderNavigationProps) {
  return <ProviderLink render={renderLink}>{children}</ProviderLink>;
}

export { ProviderNavigation };
