import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { env } from "~/env";

async function GET() {
  if (env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }

  try {
    const document = await readFile(
      join(process.cwd(), ".generated/openapi.json"),
      "utf8",
    );
    return new Response(document, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return Response.json(
        { error: "Ejecuta pnpm api:docs para generar la documentación." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    throw error;
  }
}

export { GET };
