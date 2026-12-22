"use client";

import type { ComponentProps, ReactNode } from "react";
import { createContext, use } from "react";

type LinkProps = ComponentProps<"a"> & { href: string };
type LinkRenderer = (props: LinkProps) => ReactNode;

interface ProviderLinkProps {
  /** Renders a link with the app's router, for example `next/link`. */
  render: LinkRenderer;
  children: ReactNode;
}

function renderAnchor(props: LinkProps) {
  return <a {...props} />;
}

// The design system has no router; the app supplies its client-side link here.
const ContextLink = createContext<LinkRenderer>(renderAnchor);

function ProviderLink({ render, children }: ProviderLinkProps) {
  return <ContextLink value={render}>{children}</ContextLink>;
}

function useLinkRenderer() {
  return use(ContextLink);
}

export { ProviderLink, useLinkRenderer };
export type { LinkProps, LinkRenderer, ProviderLinkProps };
