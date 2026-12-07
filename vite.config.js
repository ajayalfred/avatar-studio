import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const source = path => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: { alias: [
    { find: /^@omnitar\/pixel$/, replacement: source('./packages/pixel/src/index.js') },
    { find: /^@omnitar\/pixel\/generator$/, replacement: source('./packages/pixel/src/generator.js') },
    { find: /^@omnitar\/pixel\/export$/, replacement: source('./packages/pixel/src/export.js') },
    { find: /^@omnitar\/react$/, replacement: source('./packages/react/src/index.js') },
    { find: '@omnitar/react/styles.css', replacement: source('./packages/react/src/styles.css') },
    { find: /^@omnitar\/react\/avatars\/(.+)$/, replacement: `${source('./packages/react/src/avatars')}/$1.js` },
    { find: /^@omnitar\/scenes$/, replacement: source('./packages/scenes/src/index.ts') },
    { find: /^@omnitar\/scenes\/review$/, replacement: source('./packages/scenes/src/review/SceneReviewPage.tsx') },
  ] },
  server: { port: 5173, strictPort: true },
  base: './',
});
