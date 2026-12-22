import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// The sandbox iframe runs with an opaque origin (sandbox="allow-scripts"), so its module
// scripts are fetched cross-origin. `cors: true` makes dev and preview send
// Access-Control-Allow-Origin: *. A production host must do the same for /assets and /sandbox.html.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { cors: true, host: '127.0.0.1' },
  preview: { cors: true, host: '127.0.0.1' },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        sandbox: resolve(import.meta.dirname, 'sandbox.html'),
      },
    },
  },
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
});
