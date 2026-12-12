// Full-detail FAQ cards shown before the footer on the four company pages (about, quality-manufacturing,
// certifications, support). Topics are Markdown files in src/content/company-details/ (frontmatter: page, order, module, title).
export type CompanyDetailsPage = 'about' | 'quality-manufacturing' | 'certifications' | 'support';

export const companyDetailLabels: Record<CompanyDetailsPage, { eyebrow: string; title: string; description: string }> = {
  about: { eyebrow: 'Company Information', title: 'Get to Know the Company\nBehind Xin Jingyuan.', description: 'Our company, factory organisation, customer sectors and registered milestones.' },
  'quality-manufacturing': { eyebrow: 'Company Information', title: 'Inside Our\nManufacturing.', description: 'Complete production routes, factory inspection equipment and specification requirements.' },
  certifications: { eyebrow: 'Licences & Test Documents', title: 'Document Scope.\nIn Detail.', description: 'Review the exact models, standards, validity and scope of our licences, certificates and test reports.' },
  support: { eyebrow: 'Company Information', title: 'Support for\nEvery Order.', description: 'Prepare your cable schedule, review available technical support and confirm the arrangements for your order.' },
};

const modules = Object.values(import.meta.glob('../content/company-details/*.md', { eager: true })) as any[];

export const companyDetailTopics = (page: CompanyDetailsPage) =>
  modules.filter(m => m.frontmatter.page === page).sort((a, b) => a.frontmatter.order - b.frontmatter.order);
