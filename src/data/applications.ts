// Application areas (/applications/), built from the project types in the client brochure's domestic sales
// record (PAGE 10–11; SEO workspace HOME/en sources/raw/75a9fd4045a88bd8.md, facts c085–c087) and the
// domestic buyer statistics (213 buyers in 25 provincial-level regions, 国内销售客户结构统计-2026-11-25).
// Limits from the knowledge base: project types only (no customer names as endorsements), all in China (no
// overseas work), no quantities, years or "long-term partner" claims, no military names, and overhead
// insulated cable / ACSR are listed as supplied, not as made in-house.
import armouring from '../assets/retouched/client/heavy-cabling-armouring-line.webp';
import extrusion from '../assets/retouched/client/extrusion-line-blue-main.webp';
import drums from '../assets/retouched/client/finished-power-cable-steel-drum.webp';
import campus from '../assets/retouched/client/factory-campus-buildings.webp';
import factory from '../assets/retouched/client/factory-exterior-building-wide.webp';
import laboratory from '../assets/retouched/client/qc-lab-aging-oven-tensile-tester.webp';
import yjv22 from '../assets/products/yjv22-armoured-xlpe-power.jpg';

import { type Sector } from './application-sectors';
export { sectors, sectorPath, type Sector } from './application-sectors';

// Products named in the brochure list. A product line page is linked only where one matches the brochure
// wording; "power cable" (unspecified) has no product line page and stays plain text. "PVC power cable"
// (塑力缆, PVC-insulated PVC-sheathed) links to the NYY page, the same PVC/PVC construction quoted to order.
interface Product { label: string; slug?: string }
const xlpe: Product = { label: 'XLPE power cable', slug: 'armoured-power-cable' };
const control: Product = { label: 'Control cable', slug: 'control-cable' };
const wire: Product = { label: 'Building wire', slug: 'single-core-building-wire' };
const pvcPower: Product = { label: 'PVC power cable', slug: 'nyy-cable' };
const power: Product = { label: 'Power cable' };
const overhead: Product = { label: 'Overhead insulated cable', slug: 'aerial-bundled-cable' };
const acsr: Product = { label: 'ACSR', slug: 'acsr-conductor' };

// Card photos are Xin Jingyuan factory or product photos, never photos of the projects themselves.
const photos = {
  armouring: { image: armouring.src, alt: 'Cabling and armouring line in the Xin Jingyuan workshop, Xinhe (factory photo, not a project site)' },
  extrusion: { image: extrusion.src, alt: 'Cable extrusion line in the Xin Jingyuan workshop, Xinhe (factory photo, not a project site)' },
  drums: { image: drums.src, alt: 'Finished power cable on a steel drum at the Xin Jingyuan factory (factory photo, not a project site)' },
  campus: { image: campus.src, alt: 'Xin Jingyuan factory buildings in Xinhe County, Hebei (factory photo, not a project site)' },
  factory: { image: factory.src, alt: 'Xin Jingyuan production building and loading entrance in Xinhe, Hebei (factory photo, not a project site)' },
  laboratory: { image: laboratory.src, alt: 'Ageing oven and tensile tester in the Xin Jingyuan factory QC room (factory photo, not a project site)' },
  projector: { image: '/company/qc-lab-optical-profile-projector.webp', alt: 'Optical profile projector in the Xin Jingyuan factory QC room (factory photo, not a project site)' },
  yjv22: { image: yjv22.src, alt: 'Steel-tape armoured XLPE power cable (YJV22) made by Xin Jingyuan (product photo, not a project site)', fit: 'contain' as const },
};

export interface ApplicationArea {
  sector: Sector; title: string; description: string; tags: string[]; products: Product[];
  /** Main product line for the button; without one the button opens the quote form. */
  main?: string; image: string; alt: string; fit?: 'cover' | 'contain'; position?: string;
}

// One card per project line of the brochure list (PAGE 10–11).
export const applicationAreas: ApplicationArea[] = [
  { sector: 'Rail Transit', title: 'Metro Stations & Depots', ...photos.armouring, tags: ['Metro stations', 'Depots', 'Station retrofit'], products: [control, wire, pvcPower], main: 'control-cable',
    description: 'Our brochure project list includes metro stations, vehicle depots and a station retrofit in China, supplied mainly with control cable, building wire and PVC power cable.' },
  { sector: 'Rail Transit', title: 'Transport Hub Power Works', ...photos.extrusion, tags: ['Transport hub', 'Power works'], products: [xlpe, wire], main: 'armoured-power-cable',
    description: 'Supplied with XLPE power cable and building wire for the power works of a transport hub in China, as listed in our brochure project list.' },
  { sector: 'Power & Energy', title: 'Substations & Power Retrofits', ...photos.drums, tags: ['Substations', 'Power retrofits', 'Power companies'], products: [xlpe, control], main: 'armoured-power-cable',
    description: 'Supplied mainly with XLPE power cable and control cable for substation, power retrofit and power generation projects in China.' },
  { sector: 'Power & Energy', title: 'Power Plants', ...photos.yjv22, tags: ['Power plants', 'Power generation'], products: [xlpe, control, power], main: 'armoured-power-cable',
    description: 'Our brochure project list includes power plants in China supplied with XLPE power cable and control cable, and a power plant supplied with power cable.' },
  { sector: 'Power & Energy', title: 'New Energy Projects', ...photos.campus, tags: ['New energy'], products: [power, wire, pvcPower],
    description: 'Supplied mainly with power cable, building wire and PVC power cable to new-energy groups in China, as listed in our brochure project list.' },
  { sector: 'Petrochemical & Metallurgy', title: 'Oilfield & Petrochemical', ...photos.laboratory, tags: ['Oilfield', 'Petrochemical'], products: [control, pvcPower, wire], main: 'control-cable',
    description: 'Our brochure project list includes oilfield and petrochemical supply in China, mainly control cable, PVC power cable and building wire.' },
  { sector: 'Petrochemical & Metallurgy', title: 'Steel & Heavy Industry', ...photos.projector, tags: ['Steel', 'Heavy industry'], products: [xlpe], main: 'armoured-power-cable',
    description: 'Supplied with XLPE power cable for steel and heavy-industry groups in China, as listed in our brochure project list.' },
  { sector: 'Construction & Residential', title: 'Residential Developments', ...photos.factory, tags: ['Residential', 'Housing developments'], products: [power, pvcPower, xlpe, wire], main: 'single-core-building-wire',
    description: 'Supplied with power cable, PVC power cable, XLPE power cable and building wire for residential developments and housing projects in China.' },
  { sector: 'Grid Upgrade', title: 'Rural & Urban Grid Upgrade', ...photos.campus, position: '30% 50%', tags: ['Rural grid', 'Urban grid', 'Renovation'], products: [pvcPower, overhead, acsr],
    description: 'Supplied with PVC power cable, overhead insulated cable and ACSR for rural-grid and urban-grid renovation projects in Hebei, China.' },
];
