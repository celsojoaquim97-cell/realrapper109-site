// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://realrapper109.netlify.app',
  integrations: [sitemap()],
  // Dev toolbar is disabled so E2E tests aren't polluted by its shadow DOM headings.
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
