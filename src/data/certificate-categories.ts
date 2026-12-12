// The five certificate category tabs of the company pages (Licences & Certificates, and the design-canvas galleries
// on About and Quality & Manufacturing). Documents are the 22 supplied originals in company-documents.json; each
// category lists only its own group, so CCC is never shown as an ISO certificate and B1 records stay test reports.
import documents from './company-documents.json';

export type CompanyDocument = (typeof documents)[number];
export interface CertificateCategory { id: string; label: string; documents: CompanyDocument[] }

const group = (name: string) => documents.filter(document => document.group === name);

export const certificateCategories: CertificateCategory[] = [
  { id: 'all', label: `All Documents (${documents.length})`, documents },
  { id: 'company', label: 'Company & Production Licence', documents: group('company') },
  { id: 'management', label: 'ISO Management Systems', documents: group('management') },
  { id: 'product', label: 'CCC Product Certificates', documents: group('product') },
  { id: 'inspection', label: 'Test Reports & B1 Records', documents: group('inspection') },
];

// Cards per gallery page (4 x 3 on desktop).
export const certificatesPerPage = 12;
