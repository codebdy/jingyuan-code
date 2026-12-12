// First-page previews of the supplied certificate PDFs (public/documents/). `selectedCertificates` is the
// three-card rail used by the document library; `homeCertificates` is the complete homepage rail, which
// adds different supplied documents rather than visual repeats.
import licence from '../assets/client/production-licence-preview.png';
import ccc from '../assets/client/ccc-building-wire-preview.png';
import iso from '../assets/client/iso-9001-preview.png';
import flexible from '../assets/client/ccc-flexible-cord-preview.png';
import shielded from '../assets/client/ccc-shielded-cord-preview.png';
import environment from '../assets/client/iso-14001-preview.png';
import safety from '../assets/client/iso-45001-preview.png';

export const selectedCertificates = [
  {image: licence, title: 'China Production Licence', date: '2024.12.31 – 2029.12.30', description: 'Chinese domestic licence; check the listed cable scope.', file: 'xin-jingyuan-industrial-production-licence.pdf'},
  {image: ccc, title: 'CCC Building Wire', date: '2025.04.07 – 2030.04.06', description: 'BV / BVR models and sizes listed in the certificate.', file: 'xin-jingyuan-ccc-bv-bvr-building-wire.pdf'},
  {image: iso, title: 'ISO 9001 Quality System', date: '2025.06.25 – 2028.06.24', description: 'Management system certification; annual surveillance applies.', file: 'xin-jingyuan-iso-9001-qms-certificate.pdf'},
];

export const homeCertificates = [selectedCertificates[0], selectedCertificates[1],
  {image: flexible, title: 'CCC Flexible Cord', date: '2025.04.07 – 2030.04.06', description: 'RVV / RVS models, voltages and sizes listed in the certificate.', file: 'xin-jingyuan-ccc-rvv-rvs-flexible-cable.pdf'},
  {image: shielded, title: 'CCC Shielded Cord', date: '2025.06.12 – 2030.06.11', description: 'RVVP 300/300 V; listed core counts and sizes only.', file: 'xin-jingyuan-ccc-rvvp-shielded-flexible-cable.pdf'},
  selectedCertificates[2],
  {image: environment, title: 'ISO 14001 Environmental System', date: '2025.06.25 – 2028.06.24', description: 'Environmental management system certification; annual surveillance applies.', file: 'xin-jingyuan-iso-14001-ems-certificate.pdf'},
  {image: safety, title: 'ISO 45001 Health & Safety System', date: '2025.06.25 – 2028.06.24', description: 'Occupational health and safety management system; annual surveillance applies.', file: 'xin-jingyuan-iso-45001-ohsms-certificate.pdf'},
];
