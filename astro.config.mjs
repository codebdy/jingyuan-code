import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

// Local dev/build read RXCMS_API_BASE and RXCMS_SITE_KEY from .env (gitignored); on Vercel they come from the
// project's environment variables. Server code reads process.env only, so the key is never inlined into output.
try { process.loadEnvFile('.env'); } catch {}

// Every page stays prerendered; only src/pages/api/* (prerender = false) runs as a Vercel function.
export default defineConfig({
  site: 'https://www.xjycables.com',
  output: 'static',
  adapter: vercel({ imageService: false }),
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
  integrations: [sitemap({ filter: page => !/\/thanks\/$/.test(page) })],
});
