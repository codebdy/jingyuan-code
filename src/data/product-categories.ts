import { categories } from './home';
// Category names of src/content/product-categories.json; ?category= values match them case- and punctuation-
// insensitively. Unknown names resolve to nothing (the list then shows every product line).
const key = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function resolveProductCategory(value: string) {
  return categories.find(category => key(category) === key(value));
}
export function productCategoryPath(value: string) {
  return `/products/category/?category=${encodeURIComponent(resolveProductCategory(value) ?? value)}`;
}
