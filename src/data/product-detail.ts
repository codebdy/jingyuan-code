import type { CatalogProduct } from '../lib/content';
import documents from './company-documents.json';
import { homeProcesses } from './home-editorial';

// Content of the product detail pages (/products/<slug>/, src/pages/products/[slug].astro), one per product line
// of the SEO product overview (L1-01). Every value comes from the product's Markdown entry
// (src/content/products/<slug>.md), which holds only facts from the client's brochure, certificates and
// confirmation records; unknown per-model values read "Confirmed per order" (client ask q009).

// Photo box inside the 967 x 632u main media panel, in percent. Lines that reuse an artboard cut-out keep its
// artboard placement (the power-cable crop runs past the panel's lower edge, the control-cable photo is flipped);
// the others are contained in the 620 x 522u product frame.
interface Box { left: number; top: number; width: number; height: number }
interface Photo { src: string; flip?: boolean; contain?: boolean; blend?: boolean; box: Box }
const productFrame: Box = { left: 17.99, top: 17.41, width: 64.12, height: 82.59 };
const mainPhotos: Record<string, Omit<Photo, 'blend'>> = {
  'lszh-cable': { src: '/retouched/8f08b36dbafe-6f2c7.webp', box: { left: 17.79, top: 17.72, width: 62.67, height: 104.75 } },
  'fire-resistant-cable': { src: '/retouched/67f07b40c282-865b8.webp', contain: true, box: productFrame },
  'control-cable': { src: '/retouched/d69670b32ed4-2dcd5.webp', contain: true, flip: true, box: productFrame },
};

// Card photo (product list and Related Products, 397 x 260u panel): the artboard crops for the reused cut-outs;
// every other line is contained in the panel (crop box 6% inset).
export interface CardPhoto { image: string; crop: Box; flip?: boolean; contain?: boolean; blend?: boolean }
const cardCrops: Record<string, Omit<CardPhoto, 'blend'>> = {
  'lszh-cable': { image: '/retouched/005cc2a16e06-6f2c7.webp', crop: { left: 18.83, top: 9.92, width: 68.3, height: 113.77 } },
  'fire-resistant-cable': { image: '/retouched/1bd45e000bda-865b8.webp', crop: { left: 17.39, top: 2.18, width: 72.69, height: 111 } },
  'control-cable': { image: '/retouched/aee515ab510f-2dcd5.webp', crop: { left: 11.59, top: 26.92, width: 76.07, height: 109.62 }, flip: true },
};
export const cardPhoto = (product: CatalogProduct): CardPhoto =>
  cardCrops[product.slug] ?? { image: product.image.src, crop: { left: 6, top: 6, width: 88, height: 88 }, contain: true, blend: product.whiteBackground };

// Shared section photographs (illustrations of the setting, not records of the product).
const applicationImages = {
  trays: { image: '/retouched/359d89991362-0933d.webp', alt: 'Cable trays with routed cables in an industrial hall' },
  trench: { image: '/retouched/f91bc15af7bc-dc366.webp', alt: 'Cable trench on a construction site' },
  facility: { image: '/retouched/207b84b311ac-861d1.webp', alt: 'Cabled electrical equipment in a plant room' },
  cabinet: { image: '/retouched/44dbdd362e94-be7fb.webp', alt: 'Coloured cables connected in a control cabinet' },
  pole: { image: '/retouched/1c74604ad31e-52076.webp', alt: 'Overhead line on a utility pole' },
  overhead: { image: '/retouched/11b2106135e5-d3086.webp', alt: 'Overhead lines on a utility pole' },
} as const;
const featureImages = ['337edb6b78d8-7a788', 'dc3911aedb6c-124d7', '72caca7620dd-a1218', '18d8f72e6b14-ee1fd'];
const stageImages = [
  { image: '/retouched/4e4128f09167-4040b.webp', alt: 'Cable drums' },
  { image: '/retouched/8c2900969a49-b1d74.webp', alt: 'Close-up of sheathed cables' },
  { image: '/retouched/1c74604ad31e-52076.webp', alt: 'Cables on a utility pole' },
  { image: '/retouched/11b2106135e5-d3086.webp', alt: 'Sheathed cables against the sky' },
  { image: '/retouched/4be3d909f685-18c0e.webp', alt: 'Coiled yellow and black cables' },
];

const documentByHref = new Map(documents.map(document => [document.href, document]));

export function productDetail(product: CatalogProduct) {
  const data = product.data;
  const main = mainPhotos[product.slug];
  const photo: Photo = main ?? { src: product.image.src, contain: true, blend: data.whiteBackground, box: productFrame };
  return {
    model: data.model,
    type: data.type,
    designations: data.designations,
    title: data.seoTitle,
    description: data.description,
    intro: data.intro,
    photo: { ...photo, alt: data.imageAlt },
    information: data.information,
    quickSpecs: data.specs as [string, string][],
    overview: data.overview,
    features: data.features.map((title, i) => ({ title, image: `/retouched/${featureImages[i]}.webp`, alt: `${title}: illustrative cable photograph` })),
    structureLabels: data.construction,
    structureImage: photo,
    specifications: data.specifications as [string, string][],
    types: data.types as string[][],
    sectors: data.sectors,
    applications: data.applications.map(item => ({ title: item.title, text: item.text, ...applicationImages[item.image] })),
    stages: homeProcesses.map((stage, i) => ({ title: stage.title, text: stage.description, ...stageImages[i] })),
    processNote: data.processNote,
    certificates: data.certificates.map(href => documentByHref.get(href)).filter(document => document !== undefined),
    certificateNote: data.certificateNote,
    related: data.related,
    // Inquiry form: the product line and, where the line has a single rating, its voltage.
    inquiry: { model: data.inquiry.model, voltage: data.inquiry.voltage, conductor: '', cores: '', size: '' },
  };
}
export type ProductDetail = ReturnType<typeof productDetail>;
