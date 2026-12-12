import { solutions } from './home';
import extrusion from '../assets/retouched/client/extrusion-line-blue-main.webp';
import armouring from '../assets/retouched/client/heavy-cabling-armouring-line.webp';
import laboratory from '../assets/retouched/client/qc-lab-aging-oven-tensile-tester.webp';
import factory from '../assets/retouched/client/factory-exterior-building-wide.webp';
import campus from '../assets/retouched/client/factory-campus-buildings.webp';
import drums from '../assets/retouched/client/finished-power-cable-steel-drum.webp';

// Curated from the supplied Jingyuan dossier. Source mapping and conflicts:
// brief/home-content-review.md. Shared model routes remain unchanged.
export const homePhotos = { extrusion, armouring, laboratory, factory, campus, drums };
export const homeProof = [
  { title: 'China Production Licence', text: 'LV power: ≤3 kV, ≤400 mm². Control cables: ≤37 cores.', file: 'xin-jingyuan-industrial-production-licence.pdf' },
  { title: 'CCC Building Wire', text: 'BV/BVR models and sizes listed in certificate 2025010105767528.', file: 'xin-jingyuan-ccc-bv-bvr-building-wire.pdf' },
  { title: 'ISO 9001 Quality System', text: 'Production and sales within the licensed scope; annual surveillance applies.', file: 'xin-jingyuan-iso-9001-qms-certificate.pdf' },
];
export const categoryNotes = [
  'Chinese licence: LV power ≤3 kV',
  'Check the exact model and test report',
  'Specification enquiries; documents to confirm',
  'CCC covers listed BV/BVR sizes',
  'Catalogue range; feasibility to confirm',
  'Chinese licence: control cables ≤37 cores',
];
// Home-card wording for catalogue products (tag and spec label tweaks keyed by the product's legacy id).
export const homeProduct = <T extends { id: string; tag: string; specs: [string, string][] }>(product: T): T => ({
  ...product,
  tag: product.id === 'mi' ? 'Specification Enquiries' : product.id === 'kvv' ? 'Control Cables' : product.tag,
  specs: product.id === 'mi' ? product.specs.map(([key,value]) => key === 'Copper' ? ['Conductor:', 'Copper'] as [string, string] : [key,value] as [string, string]) : product.specs,
});
const applicationCopy = [
  'Review building wire, power and LSZH constructions against the voltage, installation method and fire-safety specification. Match documents to the exact cable requested.',
  'Review power and control connections for transport facilities. Confirm project-specific qualification and fire-performance requirements before selecting a construction.',
  'Compare power and control cables for plant equipment and production lines. Specify screening, mechanical protection and installation conditions in the enquiry.',
  'Review power-distribution connections against the circuit voltage and installation conditions. Medium-voltage and overhead lines require separate specification and document review.',
];
export const homeSolutions = solutions.map((solution,index) => ({ ...solution, description: applicationCopy[index], tags: index===3?['Distribution','Infrastructure','Project Review']:solution.tags }));
export const homeProcesses = [
  { title: 'Wire Drawing & Stranding', label: 'Conductor Processing', description: 'Copper or aluminium conductors pass through drawing and stranding equipment before the specified cable construction is assembled.', tags: '[ Drawing ] · [ Stranding ] · [ Conductors ]', node: '115:393' },
  { title: 'Insulation Processing', label: 'Insulation Extrusion', description: 'Insulation is extruded around the conductor, with inline spark testing in the documented low-voltage production sequence.', tags: '[ Extrusion ] · [ Insulation ] · [ Spark Test ]', node: '115:362' },
  { title: 'Cabling & Armouring', label: 'Cable Assembly', description: 'Insulated cores are cabled together. Screening, inner sheaths and armouring are applied where specified by the construction.', tags: '[ Assembly ] · [ Screening ] · [ Armouring ]', node: '115:383' },
  { title: 'Sheathing & Packing', label: 'Outer Protection', description: 'Outer sheathing is followed by inspection and packing. Power cables use drums; small building wires can be supplied in coils.', tags: '[ Sheathing ] · [ Drums ] · [ Coils ]', node: '115:400' },
  { title: 'Inspection & Testing', label: 'Factory Quality Control', description: 'Factory benches support resistance, tensile, ageing, flame and withstand checks as applicable. Independent reports have separate model limits.', tags: '[ Resistance ] · [ Ageing ] · [ Withstand ]', node: '115:433' },
];
export const factorySlides = [
  { title: 'Inside Our Hebei Factory', description: 'In-house production in Xinhe County, Xingtai, covers low-voltage cable processing and factory inspection. Review the process, then confirm the documents for your specification.', tags: ['Xinhe, Hebei', 'In-House Production', 'LV Cable Processes'], asset: extrusion, specs: ['Drawing, stranding, insulation and sheath extrusion', 'China production licence (冀)XK06-001-02243', 'LV power ≤3 kV; control cables ≤37 cores'] },
  { title: 'Cabling & Armouring', description: 'Workshop photographs show conductor bobbins and large-frame cabling equipment. Screening, armouring and sheath details are confirmed against the requested construction.', tags: ['Core Assembly', 'Armouring', 'Sheath Extrusion'], asset: armouring, specs: ['Multi-core assembly and specified protective layers', 'Client-owned workshop photographs and process records', 'Construction and model scope checked per enquiry'] },
  { title: 'Factory Inspection', description: 'The factory QC room supports incoming, in-process and finished-goods checks. It is an internal inspection facility, not a CNAS-accredited third-party laboratory.', tags: ['Factory QC', 'Ageing & Tensile', 'Pre-Dispatch Checks'], asset: laboratory, specs: ['Resistance, tensile, ageing and withstand checks', 'Internal QC records; model-specific third-party reports', 'Factory QC does not replace independent certification'] },
];
export const homeStatistics = [
  ['Established', '2021', 'Hebei Factory', 'Registered on 24 May 2021 in Xinhe County, Xingtai, Hebei, China.'],
  ['Domestic Supply', '213', 'Distinct Domestic Buyers', 'Customers in China across construction, power engineering, industry and distribution.'],
  ['China Coverage', '25', 'Provincial-Level Regions', 'Serving buyers across at least 25 provincial-level regions in China.'],
];
export const homeContact = [
  ['China Domestic Enquiries', '400-666-8003'],
  ['Factory Location', 'Xinhe, Xingtai, Hebei, China'],
  ['Quote Review', 'Model · voltage · cores · quantity'],
  ['MOQ & Lead Time', 'Confirmed for each specification'],
];
