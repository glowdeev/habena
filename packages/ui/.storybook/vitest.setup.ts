import { setProjectAnnotations } from "@storybook/react-vite";
import { beforeAll } from "vitest";

import preview from "./preview";

// Stories run through the same decorators and parameters they use in the
// Storybook UI, so a passing test means the real story works.
const project = setProjectAnnotations([preview]);

// Radix mounts overlays at zero opacity before the first animation frame.
// Browser tests should check the open state regardless of frame timing.
const style = document.createElement("style");
style.textContent = `
  :is([role="dialog"], [role="menu"], [role="listbox"])[data-state="open"] {
    animation: none !important;
  }
`;
document.head.append(style);

beforeAll(project.beforeAll);
