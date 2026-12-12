import type { APIRoute } from 'astro';

// Googlebot is blocked for now; other crawlers may index the site.
const rules = `User-agent: Googlebot
Disallow: /

User-agent: *
Allow: /
`;

export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL('sitemap-index.xml', site);
  return new Response(`${rules}\nSitemap: ${sitemapURL.href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
