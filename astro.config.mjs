import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { markdownProse } from './src/lib/markdown-prose.mjs';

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
  integrations: [
    sitemap({ filter: page => !/\/thanks\/$/.test(page) }),
    // Long Markdown articles: heading anchors, figures with captions, scrolling tables, inquiry boxes. Added to the
    // default Sätteri processor's hast plugins (markdown.rehypePlugins would need the unified processor package).
    {
      name: 'xjy-markdown-prose',
      hooks: {
        'astro:config:setup': ({ config }) => {
          const processor = config.markdown?.processor;
          if (processor?.name !== 'satteri') throw new Error('xjy-markdown-prose expects the default Sätteri Markdown processor.');
          processor.options.hastPlugins.push(markdownProse);
        },
      },
    },
  ],
});
