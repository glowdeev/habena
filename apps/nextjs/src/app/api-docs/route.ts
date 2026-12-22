import { ApiReference } from "@scalar/nextjs-api-reference";

import { env } from "~/env";

function GET() {
  if (env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }

  return ApiReference(
    {
      url: "/api/openapi",
      pageTitle: "Acme · API",
      theme: "purple",
      cdn: "https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.78.1",
      defaultHttpClient: { targetKey: "js", clientKey: "fetch" },
      hideClientButton: true,
      showDeveloperTools: "never",
      agent: { disabled: true },
      telemetry: false,
    },
    { headers: { "Cache-Control": "no-store" } },
  )();
}

export { GET };
