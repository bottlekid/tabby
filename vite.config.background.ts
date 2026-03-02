/**
 * vite.config.background.ts — Builds the background service worker
 *
 * Outputs a single background.js file (no chunks, no CSS).
 * Chrome MV3 service workers must be a single self-contained script.
 */

import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    outDir: 'dist-extension',
    emptyOutDir: false, // Don't wipe the sidepanel build
    lib: {
      entry: path.resolve(__dirname, 'src/app/components/background.extension.ts'),
      formats: ['es'],
      fileName: () => 'background.js',
    },
    rollupOptions: {
      output: {
        // No code splitting — service worker must be one file
        inlineDynamicImports: true,
      },
    },
  },
});
