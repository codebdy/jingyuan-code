// Application sectors (/applications/ filters), from the project types of the client brochure's domestic
// sales record. Kept free of asset imports so the content schema (src/content.config.ts) can use it.
// Every ?sector= link on the site is built with sectorPath, so it always selects one of these filters.
export const sectors = ['Rail Transit', 'Power & Energy', 'Petrochemical & Metallurgy', 'Construction & Residential', 'Grid Upgrade'] as const;
export type Sector = typeof sectors[number];
export const sectorPath = (sector: Sector) => `/applications/?sector=${encodeURIComponent(sector)}`;
