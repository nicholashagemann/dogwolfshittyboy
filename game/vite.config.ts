import { defineConfig } from 'vite';

// The art engine lives next door, so the test pages and the game draw the same animals.
// eslint-disable-next-line import/no-default-export -- vite only reads a default export
export default defineConfig({
  base: './', // it may be served from a folder, as on GitHub Pages
  server: { fs: { allow: ['..'] } },
});
