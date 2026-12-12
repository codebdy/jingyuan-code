import type { CatalogProduct } from '../lib/content';

// Content of the product detail pages (/products/<slug>/, src/pages/products/[slug].astro).
// The supplied detail artboard was drawn for JY-YJV-3×25; the other models reuse its modules and fill in
// only what the products collection knows (type, voltage, cores, size, insulation, sheath). Unknown
// dimensions, resistance, standards and other unprovided data stay as the artboard's pending notes.

// Photos as rendered from the artboard (retouched copies). Models without an entry use the collection image.
// box: photo box inside the 967 x 632u main media panel, in percent (the YJV artboard crop is cut off by the
// panel's lower edge; the other models are contained in the 620 x 522u product frame).
interface Photo { src: string; flip?: boolean; contain?: boolean; box: { left: number; top: number; width: number; height: number } }
const productFrame = { left: 17.99, top: 17.41, width: 64.12, height: 82.59 };
const photos: Record<string, Photo> = {
  'jy-yjv-3x25': { src: '/retouched/8f08b36dbafe-6f2c7.webp', box: { left: 17.79, top: 17.72, width: 62.67, height: 104.75 } },
  'jy-mi-3x10': { src: '/retouched/67f07b40c282-865b8.webp', contain: true, box: productFrame },
  'jy-kvv-10x1-5': { src: '/retouched/d69670b32ed4-2dcd5.webp', contain: true, flip: true, box: productFrame },
};

// Related products: the artboard's four cards (KVV, YJV, MI, KVV), each with its photo and crop
// (percent of the 397 x 260u photo panel), on every model page.
export const relatedOrder = ['jy-kvv-10x1-5', 'jy-yjv-3x25', 'jy-mi-3x10', 'jy-kvv-10x1-5'];
export const relatedPhotos: Record<string, { image: string; crop: { left: number; top: number; width: number; height: number } }> = {
  'jy-yjv-3x25': { image: '/retouched/511f934299d5-6f2c7.webp', crop: { left: 18.89, top: 10, width: 68.26, height: 113.85 } },
  'jy-mi-3x10': { image: '/retouched/67f07b40c282-865b8.webp', crop: { left: 17.38, top: 2.31, width: 72.8, height: 111.15 } },
  'jy-kvv-10x1-5': { image: '/retouched/d69670b32ed4-2dcd5.webp', crop: { left: 11.59, top: 26.92, width: 76.07, height: 109.62 } },
};

export function productDetail(product: CatalogProduct) {
  const original = product.id === 'yJV';
  const spec = (index: number) => product.specs[index]?.[1] ?? '';
  const voltage = spec(0), conductor = 'Copper', cores = spec(2), size = spec(3), insulation = spec(4), sheath = spec(5);
  const purpose = product.id === 'mi'
    ? 'Specialized cable solutions for applications requiring defined fire-resistant performance.'
    : 'Designed for control circuits, signal transmission, and industrial systems.';
  const summary = `${product.type}: ${voltage}, ${cores}, ${size} copper conductors. Insulation: ${insulation}. Outer sheath: ${sheath}.`;
  const intro = original
    ? "Designed for power transmission and distribution in low-voltage electrical systems, Xinjingyuan Cable's power cable range offers different conductor, insulation, and sheathing configurations to meet project requirements."
    : `${purpose} ${summary}`;
  const usage = original ? 'Designed for power transmission and distribution in low-voltage electrical systems' : purpose;
  const photo = photos[product.slug] ?? { src: product.image.src, contain: true, box: productFrame };
  return {
    model: product.model,
    type: product.type,
    title: product.model,
    description: original
      ? `${product.model} low voltage power cable — 0.6/1kV, 3-Core copper conductors, 25 mm², XLPE insulation and PVC outer sheath.`
      : `${product.model} — ${summary}`,
    intro,
    photo: { ...photo, alt: `${product.model} ${product.type}` },
    information: [`Conductor: ${conductor};`, `Core configuration: ${cores};`, `Insulation: ${insulation};`, `Outer sheath: ${sheath};`],
    quickSpecs: [
      ['Rated Voltage:', voltage], ['Conductor:', conductor], ['Core Configuration:', cores],
      ['Conductor Size:', size], ['Insulation:', insulation], ['Outer Sheath:', sheath],
    ] as [string, string][],
    overview: {
      title: original ? 'Reliable Power Transmission.' : product.type,
      text: original
        ? "Xinjingyuan Cable's XLPE insulated power cables are designed for electrical power transmission and distribution. Available in different conductor materials, core configurations, insulation structures, and sheathing options, they can be selected according to installation conditions and project requirements."
        : intro,
      keyInformation: original
        ? ['Product Category: Power Cables', 'Insulation Type: XLPE', 'Conductor Material: Copper / Aluminum', 'Rated Voltage: Refer to individual product specifications']
        : [`Product Category: ${product.type}`, `Insulation Type: ${insulation}`, `Conductor Material: ${conductor}`, 'Rated Voltage: Refer to individual product specifications'],
    },
    features: {
      keyInformation: ['Conductor Design', original ? 'XLPE Insulation' : insulation, 'Protective Sheathing', original ? 'Armored Structure (Applicable Models)' : cores],
      cards: [
        { title: 'Conductor Design', image: '/retouched/337edb6b78d8-7a788.webp' },
        { title: 'Insulation', image: '/retouched/dc3911aedb6c-124d7.webp' },
        { title: 'Protective Sheath', image: '/retouched/72caca7620dd-a1218.webp' },
        { title: original ? 'Armored Protection' : 'Core Configuration', image: '/retouched/18d8f72e6b14-ee1fd.webp' },
      ],
    },
    structureLabels: [
      'Conductor', 'Conductor Screen (Applicable Models)', original ? 'XLPE Insulation' : insulation,
      'Insulation Screen (Applicable Models)', 'Metallic Screen (Applicable Models)', 'Filler',
      'Separating Sheath', 'Armor (Applicable Models)', 'Outer Sheath',
    ],
    // The YJV artboard shows its labelled cross-section drawing; the other models show their product photo.
    structureImage: original ? null : photo,
    specifications: [
      ['Rated Voltage', voltage], ['Number of Cores', cores], ['Conductor Material', conductor],
      ['Conductor Cross-Section', size], ['Insulation Material', insulation], ['Sheath Material', sheath],
      ['Cable Outer Diameter', 'Refer to technical table'], ['Cable Weight', 'Refer to technical table'], ['DC Resistance', 'Refer to technical table'],
    ] as [string, string][],
    types: [
      [original ? 'YJV / YJLV' : product.model.replace(/^JY-/, ''), original ? 'XLPE insulated power cable' : product.type, voltage, 'According to the corresponding standard'],
      ['YJV22 / YJLV22', 'power cable with flat steel wire armouring', '0.6/1kV', 'Number of Cores'],
      ['WDZ-YJY', 'Low smoke and halogen-free related cables', '0.6/1kV', 'Conductor Material'],
      ['KVV / KYVP', 'controlling cable', '0.6/1kV', 'Conductor Cross-Section'],
    ],
    usage,
    // Inquiry form fields filled in for this model.
    inquiry: { model: product.model, voltage, conductor, cores, size },
  };
}
export type ProductDetail = ReturnType<typeof productDetail>;
