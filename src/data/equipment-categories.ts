export interface EquipmentCard { image: string; title: string; badge?: string; tag?: string; date?: string; time?: string; }
export interface EquipmentCategory { id: string; label: string; description: string; cards: EquipmentCard[]; }
// Client-owned factory images; no line counts, output figures or overseas approvals inferred.
export const equipmentCategories: EquipmentCategory[] = [
  {
    "id": "low-voltage",
    "label": "Cable Production Equipment",
    "description": "Drawing, stranding, extrusion, cabling and armouring are coordinated against the agreed cable construction.",
    "cards": [
      {
        "image": "/company/extrusion-line-blue-main.webp",
        "title": "Insulation & Sheath Extrusion",
        "badge": "Cable Production",
        "tag": "Xinhe",
        "date": "In-House Equipment",
        "time": "Hebei, China"
      },
      {
        "image": "/company/heavy-cabling-armouring-line.webp",
        "title": "Cabling & Armouring",
        "badge": "Cable Production",
        "tag": "Xinhe",
        "date": "In-House Equipment",
        "time": "Hebei, China"
      },
      {
        "image": "/company/finished-power-cable-steel-drum.webp",
        "title": "Finished Cable On Drums",
        "badge": "Finished Cable",
        "tag": "Xinhe",
        "date": "In-House Equipment",
        "time": "Hebei, China"
      }
    ]
  },
  {
    "id": "inspection",
    "label": "Factory Inspection Equipment",
    "description": "Our QC laboratory contains resistance, tensile, ageing, torsion, profile measurement and vertical flame equipment. It performs factory checks; independent type tests are separate.",
    "cards": [
      {
        "image": "/company/qc-lab-aging-oven-tensile-tester.webp",
        "title": "Ageing & Tensile Checks",
        "badge": "Factory Inspection",
        "tag": "Xinhe",
        "date": "In-House QC",
        "time": "Hebei, China"
      },
      {
        "image": "/company/qc-lab-optical-profile-projector.webp",
        "title": "Optical Profile Measurement",
        "badge": "Factory Inspection",
        "tag": "Xinhe",
        "date": "In-House QC",
        "time": "Hebei, China"
      },
      {
        "image": "/company/finished-power-cable-steel-drum.webp",
        "title": "Pre-Dispatch Inspection",
        "badge": "Factory Inspection",
        "tag": "Xinhe",
        "date": "In-House QC",
        "time": "Hebei, China"
      }
    ]
  }
];
