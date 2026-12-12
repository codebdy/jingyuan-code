import productCategories from '../content/product-categories.json';
// Category names come from the product category list shared with the content collection (client-safe JSON).
export const categories: string[] = productCategories.map(category => category.name);
// Products moved to src/content/products/*.md (content collection); read them through src/lib/content.ts.
const buildingDescription = 'Provide reliable power connections for modern buildings.Offer cable products suitable for building power distribution, electrical installation and fire protection related lines in commercial buildings, residences, public facilities and infrastructure projects, meeting the power transmission and line connection requirements in different building environments.';
export const solutions = [
  { label: 'Building & Infrastructure', title: 'Powering Modern Buildings.', description: buildingDescription, tags: ['Commercial', 'Residential', 'Infrastructure'], offset: '-13.74%', node: '75:17' },
  { label: 'Transportation & Mobility', title: 'Transportation And Rail Transit', description: 'For projects related to rail transit, railways, urban transportation and transportation infrastructure, we provide cable products necessary for power transmission and control connections. According to the operating environment and electrical system requirements of different transportation facilities, we pay attention to the structural design, mechanical protection and corresponding safety performance of the cables.', tags: ['Railway', 'Metro', 'Tunnel'], offset: '-121.32%', node: '82:102' },
  { label: 'Industrial & Manufacturing', title: 'Industrial Manufacturing', description: 'Provide power and control connection solutions for industrial production lines, manufacturing plants and automation equipment. According to the operating environment, load requirements and control system requirements of different devices, reasonably configure cable specifications and structures to support stable and efficient electrical connections between industrial equipment.', tags: ['Factory', 'Automation', 'Machinery'], offset: '-229.46%', node: '82:127' },
  { label: 'Energy & Power', title: 'Energy And Power System', description: buildingDescription, tags: ['Power Grid', 'Solar', 'Wind'], offset: '-340.86%', node: '82:154' },
];
// Articles moved to src/content/posts/*.md (content collection).
