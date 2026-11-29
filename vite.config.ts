import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { seoPlugin } from './scripts/seo';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), seoPlugin(process.env.SITE_URL)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
