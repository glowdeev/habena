import { expect, it } from "vitest";

import { imageUrl } from "./image";

it("returns a URL string unchanged", () => {
  expect(imageUrl("/assets/photo.png")).toBe("/assets/photo.png");
});

it("reads the URL from an image object", () => {
  expect(imageUrl({ src: "/_next/static/media/photo.png" })).toBe(
    "/_next/static/media/photo.png",
  );
});
