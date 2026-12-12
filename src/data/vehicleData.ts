export interface FinishOption {
  id: string;
  name: string;
  hex: string;
  secondaryHex: string;
  description: string;
}

export interface SpecRow {
  parameter: string;
  imperial: string;
  metric: string;
  notes: string;
  estimated?: boolean;
}

export interface EngineeringSystem {
  number: string;
  title: string;
  metric: string;
  summary: string;
  detail: string;
  span: 'wide' | 'standard';
}

export interface OperatorTestimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
  testSite: string;
}

export const HERO_BENCHMARKS = [
  {
    label: 'Overall Length',
    value: '12.7 ft',
    detail: '3.86 m · Zero-overhang profile',
  },
  {
    label: 'Track Width (Est.)',
    value: '7.4 ft',
    detail: '2.25 m · Wide crawler stance',
  },
  {
    label: 'Roof Scoop Height',
    value: '5.9 ft',
    detail: '1.80 m · 5.5 ft (1.68 m) roofline',
  },
  {
    label: 'Tires & Axles',
    value: '44 in × 15 in',
    detail: '4 wheels · 2 axles · 18" beadlocks',
  },
];

export const FINISH_OPTIONS: FinishOption[] = [
  {
    id: 'champagne-bronze',
    name: 'Satin Champagne Bronze',
    hex: '#877355',
    secondaryHex: '#3B422E',
    description: 'Signature anodized bronze spine & V-sill frame paired with Dark Olive Drab upper panels.',
  },
  {
    id: 'alpine-olive',
    name: 'Alpine Olive Drab',
    hex: '#3B422E',
    secondaryHex: '#202224',
    description: 'Low-sheen tactical olive hull matched with matte charcoal armor and tan saddle trim.',
  },
  {
    id: 'matte-charcoal',
    name: 'Matte Slate Charcoal',
    hex: '#2E3236',
    secondaryHex: '#202224',
    description: 'Monochrome graphite finish engineered for glare-free high-altitude snowfields.',
  },
  {
    id: 'glacier-stone',
    name: 'Glacier Limestone',
    hex: '#B8B4AA',
    secondaryHex: '#3B422E',
    description: 'Warm pale mineral alloy coat built for cold-weather reconnaissance.',
  },
];

export const PALETTE_SWATCHES = [
  { name: 'Satin Champagne Bronze', hex: '#877355', role: 'Hood spine, V-sill frame, rear haunches' },
  { name: 'Dark Olive Drab', hex: '#3B422E', role: 'Roof canopy, rear sail panels, B-pillars' },
  { name: 'Matte Charcoal Grey', hex: '#202224', role: 'Vented rocker pods, roof intake scoop' },
  { name: 'Tire Rubber Black', hex: '#111214', role: '44" directional lug tires & wheel barrels' },
  { name: 'Saddle Tan Leather', hex: '#B3885B', role: 'Bucket seat bolsters & sill grab-bar pads' },
  { name: 'Brushed Steel', hex: '#B8BDB8', role: 'Double-wishbone A-arms & rear links' },
];

export const ENGINEERING_SYSTEMS: EngineeringSystem[] = [
  {
    number: '01',
    title: 'Zero-Overhang V-Sill Chassis',
    metric: '90°+ approach & departure geometry',
    summary:
      'The 44-inch front and rear tires project cleanly past the bronze hood lip and tapered tail, allowing steep rock ledges and snow banks to meet rubber before bodywork.',
    detail: 'Faceted open-door cockpit with integrated tubular sill grab bars',
    span: 'wide',
  },
  {
    number: '02',
    title: 'Independent 4-Wheel Articulation',
    metric: '±0.28 m vertical wheel travel',
    summary:
      'Brushed steel double-wishbone A-arms upfront and dual trailing links out back let each corner compress and rebound independently across moguls and boulder fields.',
    detail: 'Live spring-damper geometry modeled in the 3D simulator above',
    span: 'standard',
  },
  {
    number: '03',
    title: 'Vented Rocker Utility Pods',
    metric: 'Sealed IP67 flank storage & cooling',
    summary:
      'Matte charcoal flank pods sit flush below the V-sill beltline with triple louver vents, top access latches, and recessed red side markers.',
    detail: 'Shields low-mounted battery / auxiliary modules from trail strikes',
    span: 'standard',
  },
  {
    number: '04',
    title: 'Roof Intake & Sealed Thermal Deck',
    metric: '1.80 m clean-air intake elevation',
    summary:
      'A stepped charcoal roof scoop feeds cool dust-free air above tire spray into the rear thermal bay beneath the dark olive decklid.',
    detail: 'Pairs with flush corner white LED pods and rear fascia marker bar',
    span: 'wide',
  },
];

export const SPEC_CATEGORIES: { id: string; label: string; rows: SpecRow[] }[] = [
  {
    id: 'dimensions',
    label: 'Dimensions & Stance',
    rows: [
      { parameter: 'Overall Length', imperial: '12.7 ft', metric: '3.86 m', notes: 'Leading front tire face to rear tail/tire edge' },
      { parameter: 'Wheelbase', imperial: '9.0 ft', metric: '2.74 m', notes: 'Front-to-rear hub centerline span' },
      { parameter: 'Overall Width', imperial: '7.4 ft', metric: '2.25 m', notes: 'Wide off-road track outside-to-outside tires', estimated: true },
      { parameter: 'Height (Roofline)', imperial: '5.5 ft', metric: '1.68 m', notes: 'Ground plane to main olive canopy roof' },
      { parameter: 'Height (Roof Scoop)', imperial: '5.9 ft', metric: '1.80 m', notes: 'Ground plane to top of matte charcoal intake' },
    ],
  },
  {
    id: 'running-gear',
    label: 'Wheels, Axles & Suspension',
    rows: [
      { parameter: 'Axles & Drive', imperial: '2 Axles · 4WD', metric: '2 Axles · 4WD', notes: '4-wheel stance confirmed by opposing rear tire tread', estimated: true },
      { parameter: 'Tire Dimensions', imperial: '44 × 15.0 in', metric: '1.12 × 0.38 m', notes: 'Deep chevron mud/snow lugs with shoulder teeth', estimated: true },
      { parameter: 'Wheel Rim Diameter', imperial: '18 in Beadlock', metric: '457 mm', notes: 'Deep-dish matte black barrel with 8-bolt hub cap', estimated: true },
      { parameter: 'Front Suspension', imperial: 'Double A-Arm', metric: 'Independent', notes: 'Exposed brushed-steel wishbones + angled coilovers' },
      { parameter: 'Rear Suspension', imperial: 'Multi-Link', metric: 'Independent', notes: 'Lower brushed trailing rods & upper control links' },
    ],
  },
  {
    id: 'body-equipment',
    label: 'Cab, Lighting & Equipment',
    rows: [
      { parameter: 'Cab Architecture', imperial: 'Open Wedge', metric: '2-Seat', notes: 'Steep raked windshield, open doors, V-sill frame', estimated: true },
      { parameter: 'Visible Lighting', imperial: 'Rear & Side LED', metric: 'IP68 Sealed', notes: 'White upper tail corner pods + red rocker dot' },
      { parameter: 'Hidden Lighting', imperial: 'Front & Rear Bar', metric: 'Recessed LED', notes: 'Tucked under front nose lip & flat rear fascia', estimated: true },
      { parameter: 'Bumpers & Protection', imperial: 'Zero Overhang', metric: 'Skid / Frame', notes: 'Tucked winch crossmember & armored rocker pods', estimated: true },
      { parameter: 'Racks & Antennas', imperial: 'Roof Air Scoop', metric: 'Internal Patch', notes: 'No external rack; comms antenna inside roof pod', estimated: true },
    ],
  },
];

export const FIELD_METRICS = [
  {
    label: 'Snow & Mogul Climb',
    value: '34°',
    detail: 'Sustained loose-pack grade at 44" tire pressure 9 psi',
  },
  {
    label: 'Suspension Absorption',
    value: '560 mm',
    detail: 'Combined independent wheel travel across all 4 corners',
  },
  {
    label: 'Governed Trail Top Speed',
    value: '55 mph',
    detail: '88 km/h electronic limit in high-range recon mode',
  },
];

export const TESTIMONIALS: OperatorTestimonial[] = [
  {
    id: 'op1',
    quote:
      'Before moving to the Kestrel Recon chassis, our glacier survey crews lost two days a month digging conventional side-by-sides out of wind-packed drifts. With 44-inch lugs and zero overhang, we climbed straight up 30-degree ridges without once bottoming the rockers.',
    author: 'Soren Lindqvist',
    role: 'Field Logistics Lead',
    organization: 'Nordic Cryosphere Survey, Tromsø',
    testSite: 'Lyngen Alps Winter Trials',
  },
  {
    id: 'op2',
    quote:
      'Independent suspension articulation makes the biggest difference on frozen washboard tracks. Every wheel tracks the ruts on its own while the cab stays level enough to read instruments at 40 mph.',
    author: 'Maya Alvarez',
    role: 'Chief Test Driver',
    organization: 'Cascade Off-Road Proving Grounds',
    testSite: 'Deschutes High-Desert & Snow Loop',
  },
];
