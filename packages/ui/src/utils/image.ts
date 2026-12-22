type ImageImport = string | { src: string };

// Vite (Storybook) resolves an image import to a URL string; Next resolves it to an object with `src`.
function imageUrl(image: ImageImport) {
  return typeof image === "string" ? image : image.src;
}

export { imageUrl };
export type { ImageImport };
