// Product detail links for the case-study page (/applications/project/, AppliedProductCard), which still shows
// the artboard's legacy sample models. Those samples point to the product line that now carries them
// (2026-12-13 rebuild by L1-01 product lines); anything else goes to the product list search.
const legacyModels: Record<string, string> = {
  'JY-YJV-3×25': 'armoured-power-cable',
  'JY-MI-3×10': 'mineral-insulated-cable',
  'JY-KVV-10×1.5': 'control-cable',
};
export const productPath = (model: string) => legacyModels[model]
  ? `/products/${legacyModels[model]}/`
  : `/products/category/?q=${encodeURIComponent(model)}`;
