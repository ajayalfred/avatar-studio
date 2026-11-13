import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: [
    { find: /^@omnitar\/react$/, replacement: fileURLToPath(new URL('./packages/react/src/index.js', import.meta.url)) },
    { find: '@omnitar/react/styles.css', replacement: fileURLToPath(new URL('./packages/react/src/styles.css', import.meta.url)) },
  ] },
  base: './',
});
