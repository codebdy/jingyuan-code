import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { sectors } from './data/application-sectors';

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

// One entry per product line of the frozen SEO product overview (L1-01), filled only with facts from the
// client's brochure, certificates and confirmation records (brief/requirements.md, 2026-12-13). Values the
// client has not supplied stay as "Confirmed per order" (q009) instead of invented numbers.
const row = z.tuple([z.string(), z.string()]);
const products = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/products' }),
  schema: ({ image }) => z.object({
    // Product line name (detail h1, card title) and the short type line above it.
    model: z.string(),
    type: z.string(),
    category: reference('productCategories'),
    tag: z.string(),
    // Designations of the line, for the cards and the search.
    designations: z.string(),
    image: image(),
    imageAlt: z.string(),
    // White studio background: blended into the grey photo panels.
    whiteBackground: z.boolean().default(false),
    order: z.number(),
    keywords: z.string(),
    // Six spec rows shown on the cards and in the first screen: [label, value].
    specs: z.array(row),
    // Detail page (/products/<slug>/).
    seoTitle: z.string(),
    description: z.string(),
    intro: z.string(),
    information: z.array(z.string()),
    overview: z.object({ title: z.string(), text: z.string(), keyInformation: z.array(z.string()) }),
    features: z.array(z.string()).length(4),
    construction: z.array(z.string()),
    specifications: z.array(row),
    // [designation, description, rated voltage, standard]
    types: z.array(z.tuple([z.string(), z.string(), z.string(), z.string()])),
    sectors: z.array(z.enum(sectors)),
    applications: z.array(z.object({ title: z.string(), text: z.string(), image: z.enum(['trays', 'trench', 'facility', 'cabinet', 'pole', 'overhead']) })),
    processNote: z.string().optional(),
    // Supplied documents (company-documents.json hrefs) that cover this line, and the scope note.
    certificates: z.array(z.string()),
    certificateNote: z.string(),
    related: z.array(z.string()),
    inquiry: z.object({ model: z.string(), voltage: z.string().default('') }),
    draft: z.boolean().default(false),
  }),
});

export const collections = { postCategories, posts, productCategories, products };
