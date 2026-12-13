// Content facade over the local collections (same role as kingnod-v2's lib/content.ts, without a CMS).
// Pages read articles and products only through these helpers, so ordering, drafts and URLs stay in one place.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Product = CollectionEntry<'products'>;

export const POSTS_PAGE_SIZE = 9;

export const postPath = (slug: string) => `/posts/${slug}/`;
export const postCategoryPath = (slug: string) => `/posts/categories/${slug}/`;
export const productPath = (slug: string) => `/products/${slug}/`;

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

// Published articles in display order (front-matter `order`, then newest first).
export async function getPosts(category?: string): Promise<Post[]> {
  const rows = await getCollection('posts', post => !post.data.draft && (!category || post.data.category.id === category));
  return rows.sort((a, b) => byOrder(a, b) || (b.data.publishedAt?.getTime() ?? 0) - (a.data.publishedAt?.getTime() ?? 0));
}

export async function getPostCategories() {
  return (await getCollection('postCategories')).sort(byOrder);
}

export async function getPostCategory(id: string) {
  return getEntry('postCategories', id);
}

export async function getProducts(): Promise<Product[]> {
  return (await getCollection('products', product => !product.data.draft)).sort(byOrder);
}

export async function getProductCategories() {
  return (await getCollection('productCategories')).sort(byOrder);
}

// Cover of a post: hand-written posts use cover/coverAlt, pipeline-delivered guides the first coverImages entry.
export function postCover(post: Post) {
  const delivered = post.data.coverImages?.[0];
  return delivered ? { src: delivered.src, alt: delivered.alt } : { src: post.data.cover!, alt: post.data.coverAlt ?? '' };
}

// Card/date helpers shared by list and detail pages.
export const displayDate = (date?: Date) =>
  date?.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const isoDate = (date?: Date) => date?.toISOString().slice(0, 10);

// Pages for /posts/ and /posts/categories/<slug>/ in kingnod-v2's [...page] shape: page 1 has no number.
export function paginate<T>(items: T[], pageSize = POSTS_PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  return Array.from({ length: totalPages }, (_, i) => ({
    page: i + 1,
    totalPages,
    items: items.slice(i * pageSize, (i + 1) * pageSize),
  }));
}

// Products in the flat shape the cards, the category filter and the client search use.
// `slug` is the entry id (= URL segment); the full entry (detail-page data) is in `data`.
export async function getCatalogProducts() {
  const categoryNames = new Map((await getProductCategories()).map(category => [category.id, category.data.name]));
  return (await getProducts()).map(product => ({
    slug: product.id,
    model: product.data.model,
    type: product.data.type,
    tag: product.data.tag,
    designations: product.data.designations,
    category: categoryNames.get(product.data.category.id) ?? '',
    image: product.data.image,
    imageAlt: product.data.imageAlt,
    whiteBackground: product.data.whiteBackground,
    keywords: product.data.keywords,
    specs: product.data.specs as [string, string][],
    data: product.data,
  }));
}
export type CatalogProduct = Awaited<ReturnType<typeof getCatalogProducts>>[number];
