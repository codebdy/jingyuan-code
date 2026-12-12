import { categories } from './home';
const key = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const aliases: Record<string,string> = {
  'lszh cables': categories[1],
  'mineral insulated cables': categories[2],
};
export function resolveProductCategory(value: string) {
  return categories.find(category => key(category) === key(value)) ?? aliases[key(value)];
}
export function productCategoryPath(value: string) {
  return `/products/category/?category=${encodeURIComponent(resolveProductCategory(value) ?? value)}`;
}
