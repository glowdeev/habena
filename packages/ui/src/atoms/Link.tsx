"use client";

import type { LinkProps } from "../context/ContextLink";
import { useLinkRenderer } from "../context/ContextLink";

// Renders through the app's router when a ProviderLink is present, else a plain anchor.
function Link(props: LinkProps) {
  const render = useLinkRenderer();
  return render(props);
}

export { Link };
