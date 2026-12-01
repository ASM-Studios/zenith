import react from '@vitejs/plugin-react';
import { defaultClientConditions, loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import { sitemapPlugin } from './src/seo/sitemap-plugin.ts';

const apiTarget = process.env.API_UPSTREAM ?? 'http://localhost:3000';

export default defineConfig(({ mode }) => ({
  plugins: [react(), sitemapPlugin(loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL || undefined)],
  resolve: { conditions: ['@zenith/source', ...defaultClientConditions] },
  server: {
    watch: { usePolling: process.env.WATCH_POLLING === 'true' },
    proxy: {
      '/api': apiTarget,
      '/ping': apiTarget,
    },
  },
  test: {
    name: 'web',
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
}));
