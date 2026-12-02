import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base: the same build works at https://mandacaru.app/ and at
  // https://<user>.github.io/mandacaru.app/ before the custom domain is live.
  base: './',
  build: {
    target: 'es2022',
    cssMinify: true,
    // three.js is lazy-loaded after first paint (~140 kB gzip); don't warn about it.
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      input: {
        en: resolve(import.meta.dirname, 'index.html'),
        pt: resolve(import.meta.dirname, 'pt/index.html'),
      },
    },
  },
});
