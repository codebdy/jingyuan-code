import type { APIRoute } from 'astro';

// Site not yet launched: block all crawlers. On launch, change Disallow to Allow.
const rules = `User-agent: *
Disallow: /
`;

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL('sitemap-index.xml', site);
  return new Response(`${rules}\nSitemap: ${sitemapURL.href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
