import { homePhotos } from './home-editorial';

// Short editorial summaries of L3-04, L3-08 and L3-09, not the full draft articles.
// No draft citations, example commercial terms or unverified regulatory promises.
export const cableGuides = [
  {
    slug: 'xlpe-vs-pvc-cable', title: 'XLPE vs PVC Cable', topic: 'Material Selection',
    description: 'Compare insulation, terminal limits and installation conditions before approving a cable specification.',
    image: homePhotos.extrusion, alt: 'Cable extrusion equipment in the Xinhe workshop',
    sections: [
      { title: 'Start with the circuit and installation', text: 'XLPE and PVC describe insulation materials. Compare them against the circuit voltage, installation method, ambient conditions and the complete cable construction, rather than choosing from the insulation name alone.' },
      { title: 'Check the connected equipment', text: 'The usable rating depends on connected equipment as well as the cable. Terminal limits, grouping, route length, voltage drop and fault requirements can determine the final conductor size. A higher insulation temperature rating does not automatically allow a smaller conductor.' },
      { title: 'Keep insulation and fire performance separate', text: 'XLPE insulation does not make an XLPE/PVC cable halogen-free. Specify insulation, sheath, smoke and flame-performance requirements separately and match the relevant report to the offered construction.' },
      { title: 'Prepare a comparable enquiry', text: 'Provide the designation, voltage, conductor material, core count, cross-section, installation conditions, length and destination market. Confirm the applicable product standard and document scope before ordering.' },
    ],
  },
  {
    slug: 'lszh-cable-meaning', title: 'What LSZH Cable Means', topic: 'Smoke & Halogen',
    description: 'Separate low smoke, halogen content and fire performance, and request evidence for the complete construction.',
    image: homePhotos.laboratory, alt: 'Ageing and tensile inspection equipment in the factory QC room',
    sections: [
      { title: 'Read beyond the abbreviation', text: 'LSZH means low smoke zero halogen. A product name alone does not establish performance. Review the materials used throughout the relevant cable construction and request the test evidence required by the project.' },
      { title: 'Verify each property', text: 'Smoke behaviour, halogen acid gas and the spread of flame describe different properties. A report for one property does not establish the others. Check the test method, sample designation and acceptance criteria against the offered cable.' },
      { title: 'Do not infer circuit integrity', text: 'LSZH is not a promise that a circuit will continue operating during fire. If circuit integrity is required, specify that requirement separately and request the corresponding construction and test evidence.' },
      { title: 'Match the market and document scope', text: 'Chinese GB 31247 Class B1 documents and destination-market requirements belong to different systems. Xinjingyuan’s documents on file are Chinese domestic credentials; they are not presented as overseas product approvals.' },
    ],
  },
  {
    slug: 'fire-resistant-vs-flame-retardant-cable', title: 'Fire Resistant vs Flame Retardant', topic: 'Fire Performance',
    description: 'Distinguish flame spread from circuit integrity and match the report to the model, test and intended circuit.',
    image: homePhotos.drums, alt: 'Finished power cable on a drum at the factory',
    sections: [
      { title: 'Two different performance questions', text: 'Flame-retardant performance concerns the spread of fire along a cable. Fire-resistant circuit-integrity performance concerns continued electrical operation under specified test conditions. These terms are not interchangeable.' },
      { title: 'Specify what the circuit must do', text: 'Define the circuit purpose and the required test conditions in the project specification. Low-smoke or halogen-free materials alone do not establish circuit integrity, and a cable test does not by itself qualify the entire installed support system.' },
      { title: 'Read reports at model level', text: 'Check the manufacturer, sample model, voltage, core count, size, test method and conclusion. The supplied SCFRI Class B1 documents concern specified tested models and reaction-to-fire performance; they are not blanket fire-resistance or overseas approvals.' },
      { title: 'Send the complete requirement', text: 'Include the destination market, circuit role, construction and required evidence with the enquiry. Mineral-insulated constructions can be reviewed at specification-enquiry stage; no production licence or third-party test report for that family is claimed in the current dossier.' },
    ],
  },
  {
    slug: 'armoured-cable-types', title: 'What Is an Armoured Cable? Choosing Between SWA, STA, and AWA', topic: 'Armour Selection',
    description: 'Compare armour construction for burial, pulling and single-core AC routes before sending a cable schedule.',
    image: homePhotos.armouring, alt: 'Cabling and armouring equipment inside the Xinhe workshop',
    sections: [
      { title: 'What armour does', text: 'An armoured cable has a metallic layer beneath its outer sheath to resist crushing, impact and pulling forces. Specify the armour separately from conductor, insulation, sheath and fire-performance requirements.' },
      { title: 'SWA, STA and AWA', text: 'Steel wire armour (SWA), steel tape armour (STA) and aluminium wire armour (AWA) serve different installation conditions. Match pulling and radial loads to the construction, and check the non-magnetic armour requirement for single-core AC circuits.' },
      { title: 'Check the complete installation', text: 'The armour name does not complete a circuit design. Review the route, cable glands, bending radius, earthing, conductor size, insulation rating and connected equipment against the destination requirements.' },
      { title: 'Send the specified construction', text: 'Xinjingyuan makes steel-wire and steel-tape armoured power cable to the requested schedule. Include the standard, voltage, cores, conductor size, armour, length and destination market with the enquiry; Chinese documents are not presented as destination-market approvals.' },
    ],
  },
];
export const guidePath = (slug: string) => `/posts/${slug}/`;
