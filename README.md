# Habena

Habena es una plantilla para empezar un proyecto con agentes de programación
con IA. Tiene dos partes:

- **La configuración de los agentes.** Las reglas, los servidores MCP, los hooks
  y un subagente revisor que usan Claude Code y Codex.
- **El monorepo.** Una aplicación web (Next.js), una aplicación móvil (Expo),
  una API compartida (tRPC), la base de datos (Drizzle), la autenticación
  (Better Auth) y los átomos del sistema de diseño de las dos plataformas.

Un proyecto nuevo empieza con las dos partes. Un proyecto que ya existe puede
adoptar solo la configuración de los agentes en pocos minutos.

El nombre viene del latín _habena_, que significa «rienda». La configuración
guía al agente, igual que una rienda guía a un caballo.

## Qué contiene

### El monorepo

| Ruta                                                       | Propósito                                                                                                                                          |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/nextjs`                                              | Aplicación web con Next.js (App Router). Monta la API en `/api/trpc`, la autenticación en `/api/auth` y la documentación de la API en `/api-docs`. |
| `apps/expo`                                                | Aplicación móvil con Expo y expo-router. Usa NativeWind, Reanimated y Storybook en el dispositivo.                                                 |
| `apps/expo/src/components/atoms/`                          | Los 36 átomos móviles. Cada átomo tiene su historia; todos menos `Skeleton` y `Spinner` tienen su prueba.                                          |
| `apps/expo/src/components/icons/`                          | Los 34 iconos nativos. `pnpm icons:generate` los genera; no los edite a mano.                                                                      |
| `packages/ui`                                              | Sistema de diseño web: 33 átomos con sus historias, los iconos, los hooks de formularios y las utilidades.                                         |
| `packages/api`                                             | API tRPC. `src/root.ts` empieza sin routers; cada entidad añade el suyo en `src/router/`.                                                          |
| `packages/auth`                                            | Better Auth con correo y contraseña, y el plugin de Expo.                                                                                          |
| `packages/db`                                              | Cliente y esquema de Drizzle. `pnpm auth:generate` genera `src/auth-schema.ts`.                                                                    |
| `packages/validators`                                      | Esquemas de Zod compartidos. Empieza vacío.                                                                                                        |
| `packages/testing`                                         | Base de datos de pruebas en memoria (PGlite), `seedUser` y `createTestSession`.                                                                    |
| `tooling/tailwind`                                         | Tema compartido. `figma-variables.json` es la fuente; el generador escribe `global.css` y `tokens.ts`.                                             |
| `tooling/icons`                                            | Generador de los iconos nativos a partir de los iconos web.                                                                                        |
| `tooling/eslint`, `tooling/prettier`, `tooling/typescript` | Configuración compartida de ESLint, Prettier y TypeScript.                                                                                         |
| `tooling/github/setup`                                     | Acción compuesta que instala pnpm, Node y las dependencias en la CI.                                                                               |
| `turbo/generators`                                         | Generador de paquetes nuevos (`pnpm turbo gen init`).                                                                                              |
| `docker-compose.yml`, `.env.example`                       | PostgreSQL local en el puerto 5435 y las variables de entorno.                                                                                     |
| `pnpm-workspace.yaml`, `turbo.json`                        | Espacios de trabajo, catálogo de versiones y tareas de Turborepo.                                                                                  |
| `lefthook.yml`                                             | Hooks de Git: formato al confirmar; lint y tipos antes de enviar.                                                                                  |

La plantilla solo trae átomos. Las carpetas `molecules`, `organisms`,
`templates` y `pages` existen, pero están vacías. La ruta de entrada de cada
aplicación está en blanco. Los textos y las imágenes de las historias son de
ejemplo. No hay pantallas de inicio de sesión: la autenticación solo tiene el
servidor y los clientes.

### La configuración de los agentes

| Ruta                                        | Propósito                                                                                                              |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `rulesync.jsonc`                            | Configuración de RuleSync: destinos (`claudecode`, `codexcli`) y funciones activas.                                    |
| `.rulesync/rules/project-guidance.md`       | Regla raíz. Genera `AGENTS.md` y `CLAUDE.md`.                                                                          |
| `.rulesync/rules/*.md`                      | Reglas por área (`agent-config`, `api`, `code-style`, `forms`, `mcp`, `product`, `structure`, `tech`, `testing`).      |
| `.rulesync/mcp.jsonc`                       | Lista canónica de servidores MCP.                                                                                      |
| `.rulesync/hooks.jsonc`                     | Lista canónica de hooks de Claude Code y Codex.                                                                        |
| `.rulesync/subagents/auditor.md`            | Subagente `auditor`: revisa el trabajo terminado y no edita archivos.                                                  |
| `tooling/rulesync/runner.mjs`               | Ejecutor fijado de RuleSync, con los comandos `preview`, `generate` y `check`.                                         |
| `tooling/rulesync/contract.json`            | Contrato de archivos generados y servidores MCP aprobados.                                                             |
| `tooling/rulesync/runner.test.mjs`          | Pruebas del ejecutor y del contrato.                                                                                   |
| `tooling/agent-hooks/verify.mjs`            | Hook de parada: ejecuta `pnpm typecheck` y las pruebas de la API antes de que el agente termine.                       |
| `tooling/agent-hooks/protect-generated.mjs` | Hook que bloquea la edición directa de archivos generados.                                                             |
| `tooling/agent-hooks/hooks.test.mjs`        | Pruebas de los dos hooks.                                                                                              |
| `tooling/habena/init.mjs`                   | Script que cambia el nombre y el alcance de paquetes de la plantilla.                                                  |
| `tooling/habena/init.test.mjs`              | Prueba del script de inicio.                                                                                           |
| `tooling/habena/placeholders.json`          | Valores de marcador actuales. El script de inicio lo lee y lo actualiza.                                               |
| `.claude/settings.json`                     | Permisos de Claude Code, escritos a mano. RuleSync genera su clave `hooks`.                                            |
| `AGENTS.md`, `CLAUDE.md`                    | Instrucciones raíz generadas para Codex y Claude Code.                                                                 |
| `.claude/rules/*.md`                        | Reglas por área generadas para Claude Code.                                                                            |
| `.claude/agents/`, `.codex/agents/`         | Subagente generado para Claude Code y Codex.                                                                           |
| `.mcp.json`, `.codex/config.toml`           | Servidores MCP generados para Claude Code y Codex.                                                                     |
| `.codex/hooks.json`                         | Hooks generados para Codex.                                                                                            |
| `.github/workflows/ci.yml`                  | CI: lint, formato, tipos y pruebas del monorepo, y el trabajo `rulesync` (RuleSync, deriva, hooks y script de inicio). |
| `.gitattributes`, `.gitignore`              | Finales de línea LF y entradas ignoradas.                                                                              |
| `.prettierignore`                           | Excluye los archivos generados del formateo.                                                                           |
| `package.json`, `pnpm-lock.yaml`            | Scripts de la raíz y dependencias.                                                                                     |
| `.nvmrc`                                    | Versión de Node (`22.21.0`).                                                                                           |

## Cómo funciona

### Fuentes de RuleSync y archivos generados

Las fuentes canónicas son `rulesync.jsonc` y la carpeta `.rulesync/`. Usted
edita solo esas fuentes. El ejecutor `tooling/rulesync/runner.mjs` usa RuleSync
16.10.0 y produce los archivos generados:

```
.rulesync/rules/project-guidance.md  →  AGENTS.md, CLAUDE.md
.rulesync/rules/<área>.md            →  .claude/rules/<área>.md
.rulesync/mcp.jsonc                  →  .mcp.json, .codex/config.toml
.rulesync/subagents/<nombre>.md      →  .claude/agents/<nombre>.md, .codex/agents/<nombre>.toml
.rulesync/hooks.jsonc                →  clave `hooks` de .claude/settings.json, .codex/hooks.json
```

Los archivos generados se confirman en Git. El comando `pnpm rulesync:check`
compara esos archivos con lo que generarían las fuentes. Si son distintos, el
comando falla. La CI ejecuta esta comprobación en cada cambio.

Las reglas por área solo se generan para Claude Code. Claude Code las carga
cuando trabaja en rutas que coinciden con su campo `globs`. La regla raíz indica
a los otros agentes qué archivo de `.claude/rules/` deben leer en cada área.

### Los dos hooks

Los hooks se declaran en `.rulesync/hooks.jsonc`. RuleSync los escribe en la
clave `hooks` de `.claude/settings.json` y en `.codex/hooks.json`. Los scripts
están en `tooling/agent-hooks/` y usan Node.js. Por eso funcionan igual en
Claude Code y en Codex, en cualquier sistema.

RuleSync reemplaza toda la clave `hooks` de `.claude/settings.json`. Un hook
escrito a mano en ese archivo desaparece la próxima vez que usted ejecuta
`pnpm rulesync:generate`. Las otras claves, como `permissions`, se conservan.
Edite esas claves en el propio archivo.

`protect-generated.mjs` solo se usa en Claude Code. Se ejecuta antes de cada
`Edit`, `Write`, `MultiEdit` o `NotebookEdit`. Lee `managedFiles` de
`tooling/rulesync/contract.json`. Si el archivo de destino está en esa lista o
dentro de `.claude/rules/`, el hook sale con código 2 y Claude no puede
editarlo. El mensaje le dice que edite la fuente en `.rulesync/` y que ejecute
`pnpm rulesync:generate`. Si el contrato no existe, el hook no bloquea nada. El
hook permite editar `.claude/settings.json`, porque sus permisos se escriben a
mano.

`verify.mjs` se usa en Claude Code y en Codex. Se ejecuta cuando el agente
quiere terminar. Hace lo siguiente, en este orden:

1. Si el agente ya se detuvo una vez por este hook, lo deja terminar.
2. Busca las comprobaciones que el proyecto define: el script `typecheck` del
   `package.json` raíz y el script `test` del paquete `@acme/api` en
   `packages/api`. Si no existe ninguna, sale con código 0 y no hace nada.
3. Reúne los archivos cambiados: los cambios sin confirmar, los archivos
   nuevos (también dentro de carpetas nuevas) y los commits de la rama que
   todavía no están en `main`.
4. Si ningún archivo cambiado es código o configuración de compilación
   (`package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `turbo.json`,
   `tsconfig*.json`), sale con código 0.
5. Ejecuta `pnpm typecheck`. Si cambió un archivo de `packages/` o un archivo
   de compilación de la raíz, ejecuta también `pnpm -F @acme/api test`.
6. Si una comprobación falla, sale con código 2 y envía los errores al agente
   para que los corrija.

El hook no ejecuta la suite completa (`pnpm test`). Esa suite es trabajo de la
CI. Codex solo ejecuta un hook del proyecto después de que usted lo aprueba con
`/hooks`.

### El subagente `auditor`

`.rulesync/subagents/auditor.md` define un subagente de solo lectura para
Claude Code y Codex. El subagente revisa el diff actual contra la tarea y las
reglas del proyecto. Ejecuta las comprobaciones que correspondan y devuelve un
veredicto (`APPROVED` o `CHANGES_REQUESTED`) con sus hallazgos. No edita
archivos.

- En Claude Code no tiene las herramientas de edición. Usa
  `permissionMode: bypassPermissions` para ejecutar comprobaciones sin pedir
  confirmación. Cambie ese campo si usted prefiere confirmar cada comando.
- En Codex usa `sandbox_mode = "read-only"`. El ejecutor falla si ese valor
  cambia.

### Los cuatro servidores MCP

| Servidor     | Tipo                                          | Uso                                                  |
| ------------ | --------------------------------------------- | ---------------------------------------------------- |
| `figma`      | HTTP, `https://mcp.figma.com/mcp`             | Leer y crear diseños durante la planificación.       |
| `higgsfield` | HTTP, `https://mcp.higgsfield.ai/mcp`         | Generar imágenes. Cada generación cuesta créditos.   |
| `mobile-mcp` | stdio, `npx -y @mobilenext/mobile-mcp@latest` | Controlar un emulador Android o un dispositivo real. |
| `rsc-brain`  | HTTP, `http://localhost:8090/mcp`             | Memoria local de los agentes entre sesiones.         |

La regla `.rulesync/rules/mcp.md` explica cuándo usar cada servidor.

## Inicio rápido para un proyecto nuevo

1. En GitHub, abra este repositorio y pulse **Use this template**. Clone el
   repositorio nuevo.
2. Instale las dependencias:

   ```sh
   pnpm install
   ```

3. Cambie el nombre y el alcance de paquetes de la plantilla:

   ```sh
   pnpm habena:init --name "Mi App" --scope "@miapp"
   ```

   El script reemplaza el nombre `Acme` y el alcance `@acme` en todo el
   repositorio: los paquetes, las importaciones, la configuración, las reglas y
   `pnpm-lock.yaml`. También reemplaza los identificadores en minúsculas, como
   `acme-app`, `acme_app`, el esquema `acme` de la aplicación móvil y
   `com.acme.app`. Un guion del alcance no pasa a `com.acme.app` ni a
   `acme_app`: `@mi-app` produce `com.miapp.app` y `mi_app_app`. Si el alcance
   empieza con un número, esos identificadores reciben el prefijo `app`,
   porque deben empezar con una letra: `@9vidas` produce el esquema
   `app9vidas`.

   El script ordena otra vez las dependencias de cada `package.json` y da
   formato a los archivos que cambió. Si el campo `name` del `package.json`
   raíz todavía es `habena`, lo cambia (por ejemplo, a `mi-app`). Después
   ejecuta el generador. Imprime cuántos archivos cambió en cada carpeta. Si
   lo ejecuta otra vez, no cambia nada.

   El script no lee ni cambia los archivos `.env`. Si usted ya creó uno,
   escriba en `POSTGRES_URL` el nombre nuevo de la base de datos.

   El script guarda los valores nuevos en `tooling/habena/placeholders.json`.
   Desde ese momento, `pnpm habena:test` omite sus pruebas, porque ya no hay
   marcadores que probar.

   En PowerShell, escriba el alcance entre comillas (`"@miapp"`). Sin comillas,
   PowerShell interpreta `@miapp` como otra cosa.

4. Instale otra vez. Este paso enlaza los paquetes con su nombre nuevo:

   ```sh
   pnpm install
   ```

5. Prepare el entorno local. Docker debe estar en ejecución:

   ```sh
   cp .env.example .env
   pnpm db:up
   pnpm db:push
   ```

   Escriba un valor en `AUTH_SECRET`, en `.env`. El archivo `.env.example`
   muestra el comando que lo genera. `pnpm db:push` escribe en la base de datos
   de `POSTGRES_URL`; compruebe ese valor antes de ejecutarlo.

6. Compruebe que todo funciona:

   ```sh
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm dev
   ```

   Las pruebas no necesitan la base de datos ni `.env`. Las pruebas de
   `packages/ui` usan Chromium; instálelo una vez con
   `pnpm -F @miapp/ui exec playwright install chromium`.

7. Complete el contexto del producto:
   - `.rulesync/rules/product.md`: reemplace cada sección de ejemplo.
   - `.rulesync/rules/project-guidance.md`: reemplace el párrafo de
     «Project context».
8. Regenere los archivos y compruebe que no hay deriva:

   ```sh
   pnpm rulesync:generate
   pnpm rulesync:check
   ```

9. Confirme los cambios en Git.

## Cómo añadir Habena a un proyecto existente

Esta sección es para un proyecto que solo quiere la configuración de los
agentes, sin el monorepo. El proyecto debe usar pnpm y tener un `package.json`
en la raíz.

1. Copie estos archivos y carpetas en la raíz del proyecto:

   ```
   rulesync.jsonc
   .rulesync/mcp.jsonc
   .rulesync/hooks.jsonc
   .rulesync/rules/            (los diez archivos)
   .rulesync/subagents/auditor.md
   tooling/rulesync/contract.json
   tooling/rulesync/runner.mjs
   tooling/rulesync/runner.test.mjs
   tooling/agent-hooks/verify.mjs
   tooling/agent-hooks/protect-generated.mjs
   tooling/agent-hooks/hooks.test.mjs
   tooling/habena/init.mjs
   tooling/habena/placeholders.json
   .claude/settings.json
   .nvmrc                      (si el proyecto no tiene uno)
   ```

   No copie los archivos generados. El generador los crea. No copie
   `tooling/habena/init.test.mjs`: solo prueba la plantilla. Si el proyecto ya
   tiene `.claude/settings.json`, combine los permisos a mano. Pase los hooks
   de ese archivo a `.rulesync/hooks.jsonc`, porque el generador reemplaza la
   clave `hooks`.

2. Combine estos scripts en el `package.json` raíz:

   ```json
   {
     "scripts": {
       "habena:init": "node tooling/habena/init.mjs",
       "hooks:test": "node --test tooling/agent-hooks/hooks.test.mjs",
       "rulesync:preview": "node tooling/rulesync/runner.mjs preview",
       "rulesync:generate": "node tooling/rulesync/runner.mjs generate",
       "rulesync:check": "node tooling/rulesync/runner.mjs check",
       "rulesync:test": "node --test tooling/rulesync/runner.test.mjs"
     }
   }
   ```

   Si el proyecto no tiene `format` ni `format:fix`, puede añadir
   `"format": "prettier --check ."` y `"format:fix": "prettier --write ."`.

3. Añada estas dependencias de desarrollo y ejecute `pnpm install`:

   ```json
   {
     "devDependencies": {
       "prettier": "^3.9.6",
       "rulesync": "16.10.0",
       "smol-toml": "1.8.0",
       "yaml": "2.9.0"
     }
   }
   ```

   Las pruebas de `runner.test.mjs` exigen que `rulesync` sea exactamente
   `"16.10.0"` en `package.json`. Si usa un catálogo de pnpm, cambie esa
   aserción.

4. Añada este fragmento a `.gitignore`:

   ```gitignore
   .claude/settings.local.json
   .orca/

   # Local RuleSync overrides
   /rulesync.local.jsonc
   /.rulesync/rules/*.local.md
   ```

5. Añada este fragmento a `.gitattributes`:

   ```gitattributes
   * text=auto eol=lf

   /rulesync.jsonc text eol=lf
   .rulesync/** text eol=lf
   tooling/rulesync/** text eol=lf

   /AGENTS.md text eol=lf linguist-generated=true
   /CLAUDE.md text eol=lf linguist-generated=true
   /.mcp.json text eol=lf linguist-generated=true
   .claude/rules/** text eol=lf linguist-generated=true
   .codex/config.toml text eol=lf linguist-generated=true
   .claude/agents/*.md text eol=lf linguist-generated=true
   .codex/agents/*.toml text eol=lf linguist-generated=true
   .codex/hooks.json text eol=lf linguist-generated=true
   ```

6. Añada este fragmento a `.prettierignore`:

   ```gitignore
   /AGENTS.md
   /CLAUDE.md
   /.mcp.json
   /.claude/rules/
   /.codex/config.toml
   /.codex/agents/*.toml
   /.claude/agents/*.md
   ```

7. Añada este trabajo a su flujo de CI. Ajuste los pasos de instalación si su
   CI ya los tiene:

   ```yaml
   rulesync:
     runs-on: ubuntu-latest
     steps:
       - uses: actions/checkout@v5
       - uses: pnpm/action-setup@v4
       - uses: actions/setup-node@v6
         with:
           node-version-file: ".nvmrc"
           cache: pnpm
       - run: pnpm install --frozen-lockfile
       - run: pnpm rulesync:test
       - run: pnpm rulesync:check
       - run: pnpm hooks:test
   ```

   La prueba `declares RuleSync checks in project automation` busca un trabajo
   llamado exactamente `rulesync` en `.github/workflows/ci.yml` y la línea
   `/rulesync.local.jsonc` en `.gitignore`.

8. Ejecute `pnpm habena:init --name "Mi App" --scope "@miapp"`. Escriba en
   `--scope` el alcance que ya usan los paquetes de su proyecto, porque las
   reglas nombran los paquetes con ese alcance. El script reconoce la
   plantilla por el campo `name` del `package.json` raíz (`habena`). En un
   proyecto existente, el script no cambia ese campo. Solo reemplaza los
   marcadores en `.rulesync/`, `.claude/settings.json`, `tooling/rulesync/` y
   `tooling/agent-hooks/`; no toca los otros archivos del proyecto.

   Hay una excepción. Si un paquete de `apps/`, `packages/` o `tooling/` usa
   el alcance `@acme` y usted pide un alcance diferente, el script cambia el
   nombre en todo el repositorio, porque las reglas y los paquetes deben usar
   el mismo alcance. Si su proyecto usa `@acme` y usted quiere conservarlo,
   escriba `--scope "@acme"`: en ese caso el script solo cambia la
   configuración de agentes.

   Complete `product.md` y el contexto del proyecto, y ejecute
   `pnpm rulesync:generate`. Si el proyecto ya tiene `AGENTS.md`,
   `CLAUDE.md`, `.mcp.json`, `.codex/config.toml` o `.codex/hooks.json`, el
   generador los reemplaza. Pase antes su contenido útil a las fuentes de
   `.rulesync/`. En `.codex/config.toml`, el generador conserva las tablas que
   no son `mcp_servers`. En `.claude/settings.json`, conserva todas las claves
   menos `hooks`.

   El generador no cambia ni borra otros subagentes que ya existan en
   `.claude/agents/` o `.codex/agents/`. Aun así, páselos a
   `.rulesync/subagents/`, para que Claude Code y Codex reciban el mismo
   subagente desde una sola fuente.

## Cómo añadir, cambiar o quitar una regla

Cada archivo de `.rulesync/rules/` que no es la regla raíz genera
`.claude/rules/<nombre>.md`. Ese archivo de salida debe estar en `managedFiles`
en dos lugares: `tooling/rulesync/contract.json` y el objeto `expectedContract`
de `tooling/rulesync/runner.mjs`. Las dos listas deben ser idénticas.

**Añadir una regla:**

1. Cree `.rulesync/rules/<nombre>.md` con el frontmatter de las otras reglas
   (`root: false`, `targets: ["claudecode"]`, `description` y, si hace falta,
   `globs`).
2. Añada `".claude/rules/<nombre>.md"` a `managedFiles` en `contract.json` y en
   `runner.mjs`.
3. Si la regla es para un área nueva, añádala a la tabla «Area rules» de
   `project-guidance.md`.
4. Ejecute `pnpm rulesync:generate` y `pnpm rulesync:check`.

Atención: si no añade la regla a `managedFiles`, el generador no crea
`.claude/rules/<nombre>.md` y no muestra ningún error. Si la añade solo a
`contract.json`, el generador falla con un error de contrato
(`$.managedFiles: expected exactly 17 entries`).

**Cambiar una regla:** edite el archivo en `.rulesync/rules/` y ejecute
`pnpm rulesync:generate`. No edite `.claude/rules/`, `AGENTS.md` ni `CLAUDE.md`.

**Quitar una regla:**

1. Borre `.rulesync/rules/<nombre>.md`.
2. Quite `".claude/rules/<nombre>.md"` de `managedFiles` en `contract.json` y en
   `runner.mjs`.
3. Borre a mano `.claude/rules/<nombre>.md`. El generador no borra este archivo
   cuando sale del contrato.
4. Quite las referencias a la regla en `project-guidance.md` y en otras reglas.
5. Ejecute `pnpm rulesync:generate` y `pnpm rulesync:check`.

Si borra la fuente pero deja la entrada en `managedFiles`, el generador falla.

## Cómo añadir un subagente

1. Cree `.rulesync/subagents/<nombre>.md`. Use el frontmatter de `auditor.md`:
   `targets`, `name`, `description` y los campos de cada herramienta bajo
   `claudecode:` y `codexcli:`.
2. Añada `".claude/agents/<nombre>.md"` y `".codex/agents/<nombre>.toml"` a
   `managedFiles` en `contract.json` y en `runner.mjs`.
3. Ejecute `pnpm rulesync:generate`, `pnpm rulesync:check` y
   `pnpm rulesync:test`.

El ejecutor comprueba dos campos de cada subagente de Codex. `approval_policy`
debe ser `never`. `sandbox_mode` debe ser `read-only` para `auditor` y
`danger-full-access` para los demás. Si un subagente nuevo necesita otro valor,
cambie esa comprobación en `validateTargetSubagents`, en `runner.mjs`. La
prueba `stages root guidance and MCP without the removed harness workflow`
espera solo el subagente `auditor`; actualícela también.

## Cómo añadir o cambiar un hook

1. Escriba el script en `tooling/agent-hooks/`, en Node.js.
2. Declare el hook en `.rulesync/hooks.jsonc`, bajo `claudecode.hooks` o
   `codexcli.hooks`. Los nombres de los eventos van en camelCase, por ejemplo
   `preToolUse` o `stop`. El campo `matcher` limita un hook a ciertas
   herramientas.
3. Ejecute `pnpm rulesync:generate` y `pnpm rulesync:check`.
4. Añada los casos del hook a `tooling/agent-hooks/hooks.test.mjs` y ejecute
   `pnpm hooks:test`.

No añada hooks a mano en `.claude/settings.json` ni en `.codex/hooks.json`. El
generador reemplaza esos hooks. La prueba de `runner.test.mjs` que revisa los
hooks espera los eventos `PreToolUse` y `Stop` en Claude Code y `Stop` en
Codex. Si añade o quita un evento, actualice esa prueba.

## Cómo añadir o quitar un servidor MCP

Un servidor MCP aparece en cinco lugares. Cambie todos:

1. `.rulesync/mcp.jsonc`: la definición del servidor. Use `"type": "http"` con
   `url`, o `"type": "stdio"` con `command` y `args`. No ponga tokens aquí.
2. `tooling/rulesync/contract.json`: `mcpServers`, con `url`, o con `command` y
   `args`.
3. `tooling/rulesync/runner.mjs`: `expectedContract.mcpServers`, con los mismos
   valores que `contract.json`.
4. `tooling/rulesync/runner.test.mjs`: la lista `approvedServers`. Si quita
   `rsc-brain` o `mobile-mcp`, cambie también las aserciones que comprueban sus
   valores.
5. `.rulesync/rules/mcp.md`: la lista de servidores y la sección de uso.

Después ejecute `pnpm rulesync:generate`, `pnpm rulesync:test` y
`pnpm rulesync:check`. El generador falla si `mcp.jsonc`, `contract.json` y
`runner.mjs` no coinciden.

## Requisitos y advertencias

- Node `^22.21.0 || ^24.0.0` y pnpm `10.19.0`. Docker, para la base de datos
  local.
- **Aplicación móvil:** necesita una compilación de desarrollo
  (`expo-dev-client`), no Expo Go. `pnpm android` y `pnpm ios` la crean.
- **Base de datos:** los cambios de esquema se aplican con `pnpm db:push`. No
  hay carpeta de migraciones.
- El generador trabaja en una carpeta temporal del sistema. Ejecuta RuleSync en
  un proceso aparte que no tiene acceso a la red.
- **Hook de parada:** `verify.mjs` solo ejecuta las comprobaciones que el
  proyecto define. Sin un script `typecheck` en el `package.json` raíz y sin un
  paquete `@acme/api` con script `test`, no hace nada. El hook necesita Git.
  Compara la rama con `origin/main` y, si esa referencia no existe, con `main`.
- **Un directorio por sesión:** el hook de parada revisa todo el directorio de
  trabajo, no solo los cambios de la sesión que termina. Si dos sesiones de
  agentes comparten el mismo directorio, una puede quedar bloqueada por los
  cambios a medias de la otra. Use un worktree de Git para cada sesión.
- **Hooks de Codex:** Codex no ejecuta los hooks del proyecto hasta que usted
  los aprueba con `/hooks`.
- **`rsc-brain`:** es un servidor de memoria local en
  `http://localhost:8090/mcp`. En una máquina que no lo tiene, Claude Code y
  Codex lo muestran como no disponible. Es normal y no es un error de
  configuración. Si no lo usa, quítelo con los pasos de la sección anterior.
- **Stack:** las reglas por área describen el monorepo de esta plantilla: Expo,
  Next.js, tRPC, Drizzle y Better Auth (estructura create-t3-turbo, con `apps/`
  y `packages/`). Si su proyecto usa otro stack, edite `api.md`,
  `code-style.md`, `forms.md`, `structure.md`, `tech.md` y `testing.md`, y sus
  campos `globs`.
- **Marcadores:** `Acme` y `@acme` son los marcadores de la plantilla. Este
  README los menciona para explicarlos; el script de inicio no cambia este
  README.
- `.claude/settings.json` niega la lectura de archivos `.env` y de
  `.orca/env-compilado/`. También pide confirmación antes de ejecutar
  `drizzle-kit push` y los comandos `db:push` y `db:reset`.

## Referencia de comandos

| Comando                                             | Qué hace                                                                            |
| --------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `pnpm install`                                      | Instala las dependencias y los hooks de Git.                                        |
| `pnpm habena:init --name "Mi App" --scope "@miapp"` | Cambia el nombre y el alcance de la plantilla y ejecuta el generador.               |
| `pnpm habena:test`                                  | Prueba el script de inicio en una copia temporal.                                   |
| `pnpm rulesync:preview`                             | Muestra qué archivos cambiarían, sin escribir nada.                                 |
| `pnpm rulesync:generate`                            | Genera los archivos a partir de las fuentes de `.rulesync/`.                        |
| `pnpm rulesync:check`                               | Falla si los archivos generados no coinciden con las fuentes.                       |
| `pnpm rulesync:test`                                | Ejecuta las pruebas del ejecutor y del contrato.                                    |
| `pnpm hooks:test`                                   | Ejecuta las pruebas de los dos hooks.                                               |
| `pnpm format`                                       | Comprueba el formato con Prettier.                                                  |
| `pnpm format:fix`                                   | Corrige el formato con Prettier.                                                    |
| `pnpm dev`                                          | Inicia todas las aplicaciones. `pnpm dev:next` inicia solo la web.                  |
| `pnpm dev:mobile`                                   | Inicia Metro para la compilación de desarrollo de la aplicación móvil.              |
| `pnpm android`, `pnpm ios`                          | Compila e instala la aplicación móvil en un emulador o dispositivo.                 |
| `pnpm db:up`, `pnpm db:down`                        | Inicia o detiene PostgreSQL local en Docker.                                        |
| `pnpm db:push`                                      | Aplica el esquema de `packages/db` a la base de datos de `POSTGRES_URL`.            |
| `pnpm db:studio`                                    | Abre Drizzle Studio.                                                                |
| `pnpm db:reset`                                     | Borra el volumen local de la base de datos y la inicia vacía.                       |
| `pnpm auth:generate`                                | Genera `packages/db/src/auth-schema.ts` desde la configuración de Better Auth.      |
| `pnpm api:docs`                                     | Genera el documento OpenAPI que muestra `/api-docs`.                                |
| `pnpm typecheck`                                    | Comprueba los tipos de todos los paquetes.                                          |
| `pnpm lint`                                         | Ejecuta ESLint en todos los paquetes. `pnpm lint:fix` corrige lo posible.           |
| `pnpm lint:ws`                                      | Comprueba la coherencia de los `package.json` del monorepo.                         |
| `pnpm test`                                         | Ejecuta todas las pruebas: iconos, API, autenticación, átomos web y átomos móviles. |
| `pnpm storybook:web`, `pnpm storybook:native`       | Abre Storybook de los átomos web o móviles.                                         |
| `pnpm icons:generate`, `pnpm icons:check`           | Genera los iconos nativos o comprueba que están al día.                             |

## Licencia

MIT. Consulte `LICENSE`.
