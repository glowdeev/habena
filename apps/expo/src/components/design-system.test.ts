import { existsSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const componentRoot = __dirname;
const levels = ["atoms", "molecules", "organisms", "templates"];

function findComponents(directory: string): string[] {
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return findComponents(path);
    return /^[A-Z].*\.tsx$/.test(entry.name) &&
      !/\.(stories|test)\.tsx$/.test(entry.name)
      ? [path]
      : [];
  });
}

it("gives every design-system component a sibling Storybook story", () => {
  const components = levels.flatMap((level) =>
    findComponents(join(componentRoot, level)),
  );
  const missingStories = components
    .filter(
      (component) =>
        !existsSync(component.replace(/\.tsx$/, ".stories.tsx")) &&
        !existsSync(component.replace(/\.tsx$/, ".stories.ts")),
    )
    .map((component) => relative(componentRoot, component));

  expect(components.length).toBeGreaterThan(0);
  expect(missingStories).toEqual([]);
});
