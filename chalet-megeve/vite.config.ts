import { defineConfig } from 'vite';

// relatieve paden: de build in dist/ werkt vanaf elke map of elke statische host
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 4000,
    assetsInlineLimit: 0,
  },
  server: { host: true },
});
