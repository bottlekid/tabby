/**
 * vite.config.extension.ts — Chrome Extension Build Config
 *
 * Builds Tabstack as a Chrome MV3 side panel extension.
 * Output structure (dist-extension/):
 *
 *   manifest.json        <- copied from public/manifest.json
 *   sidepanel.html       <- React app entry (Tabby lives here)
 *   assets/              <- JS/CSS bundles
 *   background.js        <- service worker (tab events, alarms, badge)
 *   content.js           <- media scraper for YouTube/Spotify/Netflix
 *   icons/               <- extension icons (you provide these)
 *
 * Usage:
 *   pnpm run build:extension
 *   Then load dist-extension/ as an unpacked extension in chrome://extensions
 *
 * ── Why not CRXJS or Plasmo? ────────────────────────────────────
 * Both are great for larger projects, but for a hackathon side-panel
 * extension with 3 entry points, vanilla Vite multi-build is simpler
 * and avoids framework lock-in. The trade-off is we run 3 builds
 * sequentially via the build:extension script.
 */

import { defineConfig } from 'vite';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

// ── Side Panel Build (React app → sidepanel.html) ──────────────
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist-extension',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        sidepanel: path.resolve(__dirname, 'sidepanel.html'),
        onboarding: path.resolve(__dirname, 'onboarding.html'),
      },
      output: {
        // Keep entry names clean (no hash for the HTML entry)
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  // In extension context, the base URL is relative
  base: './',
});
