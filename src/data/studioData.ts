export type ProjectCategory = 'Cultural' | 'Workplace' | 'Civic';

export interface CapabilityItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  deliverable: string;
  metric: string;
  span: 'wide' | 'standard';
  image?: string;
  imageAlt?: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  category: ProjectCategory;
  location: string;
  year: string;
  areaSqm: number;
  image: string;
  imageAlt: string;
  headlineMetric: string;
  rt60Before: string;
  rt60After: string;
  nrcRating: string;
  summary: string;
  challenge: string;
  intervention: string;
  materials: string[];
}

export interface AcousticMaterial {
  id: string;
  name: string;
  composition: string;
  thicknessMm: number;
  nrc: number;
  costPerSqm: number;
  leadTimeWeeks: number;
  /** Absorption coefficients at 125, 250, 500, 1000, 2000, 4000 Hz */
  octaveAbsorption: [number, number, number, number, number, number];
}

export interface RoomPreset {
  id: string;
  label: string;
  defaultAreaSqm: number;
  ceilingHeightM: number;
  baselineAlpha: number;
  targetRt60: number;
  description: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
  projectRef: string;
}

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_acoustic_pavilion_1797098439881.jpg',
  alt: 'Civic timber and concrete pavilion fitted with vertical oak acoustic ceiling baffles in morning daylight',
};

export const STUDIO_BENCHMARKS = [
  {
    label: 'Measured Installations',
    value: '148',
    detail: 'Rooms commissioned since 2016',
  },
  {
    label: 'Median RT60 Reduction',
    value: '62%',
    detail: 'Across reverberant timber & stone halls',
  },
  {
    label: 'Fabrication Tolerance',
    value: '±0.4 mm',
    detail: '5-axis CNC & hand-rubbed oil finish',
  },
  {
    label: 'Acoustic Certification',
    value: 'ISO 3382',
    detail: 'Field impulse testing pre- & post-install',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'modeling',
    number: '01',
    title: 'Ray-Tracing & Room Acoustic Modeling',
    summary:
      'Before any timber is milled, we build full 3D acoustic simulations of your volume to locate flutter echoes, early reflection gaps, and speech-intelligibility drop zones.',
    deliverable: 'Impulse response maps & octave-band decay schedules',
    metric: '±0.08 s prediction accuracy',
    span: 'standard',
  },
  {
    id: 'timber',
    number: '02',
    title: 'Milled Timber Baffles & Helmholtz Resonators',
    summary:
      'Custom slotted oak, ash, and Douglas fir wall and ceiling assemblies tuned to specific frequency bands using rear mineral-wool plenums and concealed steel cleats.',
    deliverable: 'FSC-certified hardwood slats milled in our Portland & Aarhus shops',
    metric: '0.85–0.95 NRC across speech bands',
    span: 'wide',
    image: '/src/assets/images/studio_fabrication_workshop_1797098439283.jpg',
    imageAlt: 'Craftsman inspecting precision-milled ash acoustic timber slats beside impulse measurement gear in workshop',
  },
  {
    id: 'plaster',
    number: '03',
    title: 'Seamless Acoustic Plaster & Compressed Wool',
    summary:
      'Micro-perforated mineral plaster and high-density European wool felt liners for heritage vaults, galleries, and glazing-heavy concrete structures where visual quiet matters.',
    deliverable: 'Color-matched Class A fire-rated surface treatments',
    metric: '0.75–0.90 NRC monolithic finish',
    span: 'standard',
  },
  {
    id: 'commissioning',
    number: '04',
    title: 'On-Site Commissioning & STI Verification',
    summary:
      'Our acousticians return after installation with omnidirectional dodecahedron speakers and calibrated measurement rigs to certify Speech Transmission Index and NC targets.',
    deliverable: 'Signed ISO 3382-1 / 3382-2 compliance dossier',
    metric: 'STI ≥ 0.72 guaranteed',
    span: 'standard',
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'nordhavn-chamber',
    title: 'Nordhavn Chamber Recital Hall',
    category: 'Cultural',
    location: 'Copenhagen, Denmark',
    year: '2025',
    areaSqm: 640,
    image: '/src/assets/images/project_concert_hall_1797098440752.jpg',
    imageAlt: 'Chamber music hall with curved pale birch acoustic diffuser wall panels and overhead timber baffles',
    headlineMetric: 'RT60 tuned from 2.45 s to 1.15 s',
    rt60Before: '2.45 s',
    rt60After: '1.15 s',
    nrcRating: '0.88 NRC',
    summary:
      'Variable-depth curved birch quadratic residue diffusers eliminated slap-back echo across a 220-seat concrete shell while preserving natural string warmth.',
    challenge:
      'The poured-in-place concrete box suffered from severe mid-frequency standing waves (250–500 Hz) and a 2.45 s decay tail that blurred rapid chamber passages.',
    intervention:
      'Engineered 420 m² of CNC-sculpted Baltic birch diffusers backed by tuned membrane cavities along the side balconies, paired with suspended ceiling clouds.',
    materials: ['Quarter-sawn Baltic birch', '45 mm compressed stone wool plenum', 'Concealed anodized aluminum rails'],
  },
  {
    id: 'kronborg-atrium',
    title: 'Kestrel Maritime Headquarters Atrium',
    category: 'Workplace',
    location: 'Portland, Oregon',
    year: '2025',
    areaSqm: 1180,
    image: '/src/assets/images/project_corporate_atrium_1797098440670.jpg',
    imageAlt: 'Four-story office atrium with alternating charcoal wool acoustic baffles and white oak ceiling fins',
    headlineMetric: '-11.4 dBA ambient speech noise',
    rt60Before: '2.90 s',
    rt60After: '0.72 s',
    nrcRating: '0.94 NRC',
    summary:
      'Alternating charcoal wool felt and white oak ceiling fins absorbed open-staircase chatter across four glazed floors without blocking skylight daylight.',
    challenge:
      'Limestone floors and four stories of structural curtain-wall glass caused conversations on the ground floor to carry clearly up to third-floor focus desks.',
    intervention:
      'Suspended 310 vertical acoustic blades at 180 mm centers below the skylight grid, maintaining 84% vertical daylight transmission while cutting reverberation by 75%.',
    materials: ['Merino & recycled PET acoustic felt', 'Rift-cut white oak edge laminations', 'Galvanized aircraft cable suspension'],
  },
  {
    id: 'lund-sound-gallery',
    title: 'Lund Pavilion Sound & Listening Room',
    category: 'Civic',
    location: 'Malmö, Sweden',
    year: '2024',
    areaSqm: 380,
    image: '/src/assets/images/project_listening_gallery_1797098440678.jpg',
    imageAlt: 'Minimalist museum listening room with fluted pale grey acoustic plaster walls and sculpted oak bench',
    headlineMetric: 'NC-18 background noise floor achieved',
    rt60Before: '1.85 s',
    rt60After: '0.48 s',
    nrcRating: '0.91 NRC',
    summary:
      'Fluted mineral acoustic plaster walls concealed low-frequency corner bass traps for a permanent public spatial-audio installation.',
    challenge:
      'Clerestory glazing and monolithic terrazzo floors created harsh 1–4 kHz reflections that fatigued visitors using open-back spatial headphones.',
    intervention:
      'Installed a 65 mm perforated mineral plaster system shaped in custom fluted ribs, combined with isolated oak seating islands over damped sub-frames.',
    materials: ['Fluted porous marble plaster', 'Recycled glass-granule acoustic board', 'Kiln-dried European oak'],
  },
];

export const ROOM_PRESETS: RoomPreset[] = [
  {
    id: 'atrium',
    label: 'Glazed Atrium',
    defaultAreaSqm: 420,
    ceilingHeightM: 6.5,
    baselineAlpha: 0.09,
    targetRt60: 0.8,
    description: 'Hard concrete, stone, and curtain-wall glass volume prone to high vocal buildup.',
  },
  {
    id: 'boardroom',
    label: 'Boardroom & Studio',
    defaultAreaSqm: 85,
    ceilingHeightM: 3.4,
    baselineAlpha: 0.14,
    targetRt60: 0.5,
    description: 'Video-conferencing and focused collaboration room requiring crisp speech clarity.',
  },
  {
    id: 'auditorium',
    label: 'Chamber Hall',
    defaultAreaSqm: 560,
    ceilingHeightM: 8.0,
    baselineAlpha: 0.12,
    targetRt60: 1.15,
    description: 'Performance and lecture space balancing acoustic warmth with clear articulation.',
  },
  {
    id: 'gallery',
    label: 'Museum Gallery',
    defaultAreaSqm: 240,
    ceilingHeightM: 4.8,
    baselineAlpha: 0.1,
    targetRt60: 0.65,
    description: 'Quiet exhibition volume needing low background reverberation without visual clutter.',
  },
];

export const ACOUSTIC_MATERIALS: AcousticMaterial[] = [
  {
    id: 'slotted-oak',
    name: 'Slotted White Oak + 50mm Mineral Plenum',
    composition: '22% open-area CNC-slotted oak over black acoustic fleece & stone wool',
    thicknessMm: 68,
    nrc: 0.85,
    costPerSqm: 245,
    leadTimeWeeks: 5,
    octaveAbsorption: [0.38, 0.72, 0.94, 0.96, 0.84, 0.76],
  },
  {
    id: 'wool-baffles',
    name: 'Suspended Compressed Wool Ceiling Baffles',
    composition: '40mm high-density European wool felt blades on 180mm centers',
    thicknessMm: 40,
    nrc: 0.92,
    costPerSqm: 190,
    leadTimeWeeks: 3,
    octaveAbsorption: [0.34, 0.68, 0.92, 0.99, 0.98, 0.95],
  },
  {
    id: 'fluted-plaster',
    name: 'Seamless Fluted Acoustic Mineral Plaster',
    composition: 'Micro-porous crushed marble plaster over recycled glass acoustic base',
    thicknessMm: 55,
    nrc: 0.8,
    costPerSqm: 280,
    leadTimeWeeks: 6,
    octaveAbsorption: [0.28, 0.58, 0.84, 0.91, 0.86, 0.82],
  },
];

export const OCTAVE_BANDS = ['125 Hz', '250 Hz', '500 Hz', '1 kHz', '2 kHz', '4 kHz'] as const;

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'Before Alder & Form stepped in, our four-story limestone atrium carried every phone call up to the executive studios. After installing 310 suspended oak and felt fins, ambient noise dropped by 11.4 dBA while keeping the skylight glow completely intact.',
    author: 'Henrik Lindholm',
    role: 'Principal Architect',
    organization: 'Nordic Civic Partners, Copenhagen',
    projectRef: 'Kestrel Maritime Headquarters Atrium',
  },
  {
    id: 't2',
    quote:
      'Their pre-fabrication ray-tracing model predicted a 1.15 s decay time within three hundredths of a second of what we measured on opening night. String quartets hear each other effortlessly across the stage without amplification.',
    author: 'Dr. Claire Takahashi',
    role: 'Director of Artistic Operations',
    organization: 'Nordhavn Chamber Society',
    projectRef: 'Nordhavn Chamber Recital Hall',
  },
];
