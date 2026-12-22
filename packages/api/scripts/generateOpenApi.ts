import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { OpenAPIV3_1 } from "@trpc/openapi";
import { generateOpenAPIDocument } from "@trpc/openapi";

const document = await generateOpenAPIDocument(
  fileURLToPath(new URL("../src/root.ts", import.meta.url)),
  {
    title: "Acme API",
    version: "0.1.0",
    servers: [{ url: "/api/trpc", description: "Servidor actual" }],
  },
);

document.info.description = `API compartida por la aplicación móvil y la web de Acme.

Los endpoints están agrupados por router. Las consultas usan GET y las mutaciones POST.
Las peticiones de prueba se envían a la API real y usan la sesión del navegador en este mismo origen.
Los endpoints protegidos requieren iniciar sesión; el servidor comprueba los permisos de cada operación.

### Formato de las peticiones tRPC

Esta API usa SuperJSON. Los parámetros van dentro de \`json\`, por ejemplo:
\`{ "json": { "limit": 10 } }\`.
En GET se envían como un único parámetro \`input\`; en POST, como el cuerpo JSON.
Las respuestas contienen \`result.data.json\`, y los errores \`error.json\`.

Los campos Date requieren metadatos de SuperJSON además de la fecha ISO. Por ejemplo:
\`{ "json": { "expiresAt": "2027-01-01T00:00:00.000Z" }, "meta": { "values": { "expiresAt": ["Date"] }, "v": 1 } }\`.
Desde la app o la web, el cliente tRPC con SuperJSON realiza esta conversión automáticamente.

### Actualizar la documentación

Se genera al iniciar \`pnpm dev:next\`. Después de cambiar la API, ejecuta
\`pnpm api:docs\` y recarga esta página.
Los tipos se extraen del router; las validaciones adicionales de Zod y los permisos se aplican en el servidor.`;

function superJsonSchema(
  schema: OpenAPIV3_1.SchemaObject,
): OpenAPIV3_1.SchemaObject {
  return {
    type: "object",
    properties: {
      json: schema,
      meta: {
        type: "object",
        description:
          "Metadatos de SuperJSON para Date y otros tipos especiales. Se pueden omitir para JSON ordinario.",
        additionalProperties: true,
      },
    },
    required: ["json"],
    additionalProperties: false,
  };
}

const paths = (document.paths ??= {});

for (const path of Object.values(paths)) {
  for (const generatedOperation of [path?.get, path?.post]) {
    if (!generatedOperation) continue;
    const operation: OpenAPIV3_1.OperationObject = generatedOperation;
    operation.summary = operation.operationId;

    for (const parameter of operation.parameters ?? []) {
      if ("$ref" in parameter) continue;
      const content = parameter.content?.["application/json"];
      if (content?.schema) content.schema = superJsonSchema(content.schema);
      // JSON query content must not also declare a parameter serialization style.
      delete parameter.style;
      delete parameter.explode;
    }

    const body = operation.requestBody;
    if (body && !("$ref" in body)) {
      const content = body.content["application/json"];
      if (content?.schema) content.schema = superJsonSchema(content.schema);
    }

    const success = operation.responses?.["200"];
    if (success && !("$ref" in success)) {
      const schema = success.content?.["application/json"]?.schema;
      const result =
        schema && "properties" in schema
          ? schema.properties?.result
          : undefined;
      if (result?.properties?.data) {
        result.properties.data = superJsonSchema(result.properties.data);
      }
    }
  }
}

const error = document.components?.responses?.Error;
if (error && !("$ref" in error)) {
  const schema = error.content?.["application/json"]?.schema;
  if (schema && "properties" in schema && schema.properties?.error) {
    schema.properties.error = superJsonSchema(schema.properties.error);
  }
}

const procedureCount = Object.keys(paths).length;

// Better Auth owns the authentication endpoints. This one is the documented example.
paths["/sign-in/email"] = {
  post: {
    operationId: "auth.signInEmail",
    summary: "Iniciar sesión con correo y contraseña",
    description:
      "Endpoint de Better Auth. Usa JSON normal, no SuperJSON, y crea la cookie de sesión.",
    tags: ["auth"],
    servers: [{ url: "/api/auth" }],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["email", "password"],
            properties: {
              email: { type: "string", format: "email" },
              password: { type: "string" },
            },
          },
        },
      },
    },
    responses: {
      "200": { description: "Sesión iniciada" },
      "401": { description: "Correo o contraseña incorrectos" },
      "429": { description: "Demasiadas solicitudes" },
    },
  },
};

const outputDirectory = new URL(
  "../../../apps/nextjs/.generated/",
  import.meta.url,
);
await mkdir(outputDirectory, { recursive: true });
await writeFile(
  new URL("openapi.json", outputDirectory),
  `${JSON.stringify(document, null, 2)}\n`,
);
console.log(
  `Generated OpenAPI documentation for ${procedureCount} tRPC procedures.`,
);
