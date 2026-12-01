// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  // Set SITE_URL in Vercel once the domain is live.
  site: process.env.SITE_URL || 'https://valanoagro.com',
  trailingSlash: 'always',
  output: 'static',
  adapter: vercel(),
  build: { format: 'directory' },
});
