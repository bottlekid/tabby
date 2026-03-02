/**
 * vite.config.content.ts — Builds the content script
 *
 * Outputs a single content.js file injected into YouTube/Spotify/Netflix.
 * Content scripts must be self-contained (no imports, no chunks).
 */

import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    outDir: 'dist-extension',
    emptyOutDir: false, // Don't wipe previous builds
    lib: {
      entry: path.resolve(__dirname, 'src/app/components/content.extension.ts'),
      formats: ['iife'], // Content scripts run in page context — IIFE wraps cleanly
      name: 'TabstackContent',
      fileName: () => 'content.js',
    },
  },
});
