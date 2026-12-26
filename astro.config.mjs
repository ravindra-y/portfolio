import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

// To deploy serverless instead of standalone Node (e.g., Render):
// - Vercel: replace `@astrojs/node` with `@astrojs/vercel`
// - Cloudflare: replace `@astrojs/node` with `@astrojs/cloudflare`
export default defineConfig({
  site: 'https://ravindra.onrender.com',
  output: 'static',
  adapter: node({
    mode: 'standalone',
  }),
  vite: {
    plugins: [tailwindcss()],
  },
});
