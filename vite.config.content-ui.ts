/**
 * vite.config.content-ui.ts — Builds the content-script UI
 *
 * Outputs content-ui.js + content-ui.css to dist-extension/.
 * content-ui.js is a self-contained IIFE that mounts Tabby (FloatingBuddy)
 * into a shadow DOM on every page the user visits.
 *
 * Key config choices:
 *  - IIFE format: content scripts must be self-contained
 *  - assetsInlineLimit: 10MB forces all images (Tabby sprites) to be inlined
 *    as base64 data URLs — no separate asset files needed at runtime
 *  - emptyOutDir: false — preserves background.js, content.js etc. from prior builds
 */

import { defineConfig } from 'vite';
import path from 'path';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  define: {
    // Framer Motion expects this to be defined
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: 'dist-extension',
    emptyOutDir: false,
    // Inline all assets (Tabby sprite sheets) as base64 data URIs
    assetsInlineLimit: 10 * 1024 * 1024,
    lib: {
      entry: path.resolve(__dirname, 'src/content-ui.tsx'),
      formats: ['iife'],
      name: 'TabstackContentUI',
      fileName: () => 'content-ui.js',
    },
    rollupOptions: {
      output: {
        // Single file output — no chunks
        inlineDynamicImports: true,
      },
    },
  },
});
