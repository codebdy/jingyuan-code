import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Articles and products live as local Markdown (one file per entry); categories are small JSON lists.
// The file name is the URL slug: src/content/posts/<slug>.md → /posts/<slug>/, products/<slug>.md → /products/<slug>/.

const postCategories = defineCollection({
  loader: file('src/content/post-categories.json'),
  schema: z.object({ name: z.string(), order: z.number() }),
});

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/posts' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    category: reference('postCategories'),
    // Guides have no publication date in the source material; leave it out rather than invent one.
    publishedAt: z.coerce.date().optional(),
    topic: z.string().optional(),
    cover: image(),
    coverAlt: z.string(),
    order: z.number(),
    draft: z.boolean().default(false),
  }),
});

const productCategories = defineCollection({
  loader: file('src/content/product-categories.json'),
  schema: z.object({ name: z.string(), order: z.number() }),
});

const products = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/products' }),
  schema: ({ image }) => z.object({
    model: z.string(),
    type: z.string(),
    category: reference('productCategories'),
    tag: z.string(),
    image: image(),
    imageAlt: z.string(),
    order: z.number(),
    keywords: z.string(),
    // Spec rows exactly as shown on the cards: [label, value].
    specs: z.array(z.tuple([z.string(), z.string()])),
    // Ids that tie the entry to the original Figma home card and the existing detail-page variants.
    legacyId: z.string(),
    designNode: z.string(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { postCategories, posts, productCategories, products };
