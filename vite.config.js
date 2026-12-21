import { defineConfig } from 'vite';

// Relative base so the built site works from any GitHub Pages project path.
export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
});
