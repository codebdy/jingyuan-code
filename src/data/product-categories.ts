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
// Classify supplied models explicitly rather than matching incidental words in
// their captions or search keywords. Missing categories keep an honest empty list.
export const productCategoryByModel: Record<string,string> = {
  'JY-YJV-3×25': categories[0],
  'JY-MI-3×10': categories[2],
  'JY-KVV-10×1.5': categories[5],
};
