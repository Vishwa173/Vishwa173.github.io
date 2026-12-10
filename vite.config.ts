import { defineConfig } from 'vite';
import { renderPage } from './src/render.ts';

export default defineConfig({
  base: '/',
  build: { target: 'es2022', chunkSizeWarningLimit: 1100 }, // three.js loads lazily, after the page is readable
  plugins: [
    {
      name: 'static-page',
      transformIndexHtml: (html) => html.replace('<!--page-->', renderPage()),
    },
  ],
});
