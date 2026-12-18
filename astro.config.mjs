// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Dev toolbar is disabled so E2E tests aren't polluted by its shadow DOM headings.
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
