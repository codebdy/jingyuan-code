import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { readFile, writeFile } from 'node:fs/promises';

// Local dev/build read RXCMS_API_BASE and RXCMS_SITE_KEY from .env (gitignored); on Vercel they come from the
// project's environment variables. Server code reads process.env only, so the key is never inlined into output.
try { process.loadEnvFile('.env'); } catch {}

// Articles moved from /news/ to /posts/ (kingnod-v2 URL shape). As in kingnod-v2, permanent redirects are
// inserted at the front of Vercel's edge routes after the adapter writes config.json: one hop, no function,
// and with or without the trailing slash (Astro's own redirects only match the slash-less form on Vercel).
const legacyRoutes = [
  { src: '^/news/?$', headers: { Location: '/posts/' }, status: 301 },
  { src: '^/news/([^/]+?)/?$', headers: { Location: '/posts/$1/' }, status: 301 },
];
const legacyRedirects = {
  name: 'legacy-redirects',
  hooks: {
    'astro:build:done': async () => {
      const file = new URL('./.vercel/output/config.json', import.meta.url);
      const output = JSON.parse(await readFile(file, 'utf8'));
      output.routes = [...legacyRoutes, ...output.routes];
      await writeFile(file, JSON.stringify(output, null, 2));
    },
  },
};

// Every page stays prerendered; only src/pages/api/* (prerender = false) runs as a Vercel function.
export default defineConfig({
  site: 'https://www.xjycables.com',
  output: 'static',
  adapter: vercel({ imageService: false }),
  devToolbar: { enabled: false },
  integrations: [sitemap({ filter: page => !/\/thanks\/$/.test(page) }), legacyRedirects],
});
