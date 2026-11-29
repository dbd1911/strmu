import react from '@vitejs/plugin-react';
import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// BASE_PATH lets the same build run at a domain root or under /strmu/ on GitHub Pages.
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    {
      // SPA fallback for static hosts (GitHub Pages serves 404.html for unknown routes).
      name: 'spa-404',
      closeBundle() {
        try {
          copyFileSync(resolve('dist/index.html'), resolve('dist/404.html'));
        } catch {
          /* dev */
        }
      },
    },
  ],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 700,
  },
});
