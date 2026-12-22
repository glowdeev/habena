// Vite (Storybook) resolves an image import to a URL string; Next resolves it to an object with `src`.
declare module "*.png" {
  const image: string | { src: string };
  export default image;
}

declare module "*.svg" {
  const image: string | { src: string };
  export default image;
}
