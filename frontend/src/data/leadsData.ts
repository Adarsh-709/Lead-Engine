import { Lead, SectorInfo, SectorId, WorldLocation } from '@/types/lead';

export const SECTORS: SectorInfo[] = [
  {
    id: 'saas',
    label: 'B2B SaaS',
    description: 'Cloud workflow, DevOps, and enterprise productivity platforms',
    accentColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.35)',
    iconName: 'Cloud',
  },
  {
    id: 'fintech',
    label: 'FinTech',
    description: 'Payments infrastructure, treasury, and embedded finance',
    accentColor: '#34d399',
    glowColor: 'rgba(52, 211, 153, 0.35)',
    iconName: 'Landmark',
  },
  {
    id: 'healthcare',
    label: 'HealthTech',
    description: 'Clinical AI, digital therapeutics, and hospital operations',
    accentColor: '#f472b6',
    glowColor: 'rgba(244, 114, 182, 0.35)',
    iconName: 'HeartPulse',
  },
  {
    id: 'ai-robotics',
    label: 'AI & Robotics',
    description: 'Autonomous systems, foundation models, and industrial vision',
    accentColor: '#a78bfa',
    glowColor: 'rgba(167, 139, 250, 0.35)',
    iconName: 'Cpu',
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce',
    description: 'Headless commerce, fulfillment intelligence, and D2C brands',
    accentColor: '#fb923c',
    glowColor: 'rgba(251, 146, 60, 0.35)',
    iconName: 'ShoppingBag',
  },
  {
    id: 'real-estate',
    label: 'PropTech',
    description: 'Smart buildings, commercial leasing, and digital twins',
    accentColor: '#facc15',
    glowColor: 'rgba(250, 204, 21, 0.35)',
    iconName: 'Building2',
  },
  {
    id: 'hospitality',
    label: 'Hospitality',
    description: 'Boutique hotel groups, travel tech, and guest experience',
    accentColor: '#2dd4bf',
    glowColor: 'rgba(45, 212, 191, 0.35)',
    iconName: 'ConciergeBell',
  },
  {
    id: 'cleantech',
    label: 'CleanTech',
    description: 'Grid storage, carbon accounting, and renewable microgrids',
    accentColor: '#4ade80',
    glowColor: 'rgba(74, 222, 128, 0.35)',
    iconName: 'Leaf',
  },
];

export const WORLD_LOCATIONS: WorldLocation[] = [
  {
    id: 'san-francisco',
    city: 'San Francisco',
    country: 'United States',
    region: 'North America',
    lat: 37.7749,
    lng: -122.4194,
    timezone: 'America/Los_Angeles',
  },
  {
    id: 'new-york',
    city: 'New York',
    country: 'United States',
    region: 'North America',
    lat: 40.7128,
    lng: -74.006,
    timezone: 'America/New_York',
  },
  {
    id: 'london',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    lat: 51.5074,
    lng: -0.1278,
    timezone: 'Europe/London',
  },
  {
    id: 'berlin',
    city: 'Berlin',
    country: 'Germany',
    region: 'Europe',
    lat: 52.52,
    lng: 13.405,
    timezone: 'Europe/Berlin',
  },
  {
    id: 'tokyo',
    city: 'Tokyo',
    country: 'Japan',
    region: 'Asia-Pacific',
    lat: 35.6762,
    lng: 139.6503,
    timezone: 'Asia/Tokyo',
  },
  {
    id: 'singapore',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia-Pacific',
    lat: 1.3521,
    lng: 103.8198,
    timezone: 'Asia/Singapore',
  },
  {
    id: 'dubai',
    city: 'Dubai',
    country: 'UAE',
    region: 'Middle East',
    lat: 25.2048,
    lng: 55.2708,
    timezone: 'Asia/Dubai',
  },
  {
    id: 'sydney',
    city: 'Sydney',
    country: 'Australia',
    region: 'Asia-Pacific',
    lat: -33.8688,
    lng: 151.2093,
    timezone: 'Australia/Sydney',
  },
  {
    id: 'bangalore',
    city: 'Bangalore',
    country: 'India',
    region: 'Asia-Pacific',
    lat: 12.9716,
    lng: 77.5946,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'toronto',
    city: 'Toronto',
    country: 'Canada',
    region: 'North America',
    lat: 43.6532,
    lng: -79.3832,
    timezone: 'America/Toronto',
  },
  {
    id: 'sao-paulo',
    city: 'Sao Paulo',
    country: 'Brazil',
    region: 'Latin America',
    lat: -23.5505,
    lng: -46.6333,
    timezone: 'America/Sao_Paulo',
  },
  {
    id: 'paris',
    city: 'Paris',
    country: 'France',
    region: 'Europe',
    lat: 48.8566,
    lng: 2.3522,
    timezone: 'Europe/Paris',
  },
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-sf-01',
    name: 'Veloce Cloud Systems',
    sector: 'saas',
    city: 'San Francisco',
    country: 'United States',
    lat: 37.7897,
    lng: -122.4014,
    website: 'https://velocecloud.io',
    email: 'growth@velocecloud.io',
    phone: '+1 (415) 555-0142',
    score: 94,
    tier: 'HOT',
    stage: 'AI Pitch',
    techStack: ['Next.js', 'Go', 'Kubernetes', 'Snowflake'],
    aiPitch:
      'Veloce recently expanded its enterprise DevOps team by 35%. Pitch an automated outbound pipeline synced directly to their Snowflake warehouse.',
    employeeCount: 185,
  },
  {
    id: 'lead-sf-02',
    name: 'Aether Robotics Lab',
    sector: 'ai-robotics',
    city: 'San Francisco',
    country: 'United States',
    lat: 37.7621,
    lng: -122.4352,
    website: 'https://aetherrobotics.ai',
    email: 'partnerships@aetherrobotics.ai',
    phone: '+1 (415) 555-0198',
    score: 91,
    tier: 'HOT',
    stage: 'Scoring',
    techStack: ['PyTorch', 'ROS2', 'CUDA', 'TypeScript'],
    aiPitch:
      'Following their Series B, Aether is targeting mid-market logistics hubs. Offer geo-targeted facility lead enrichment across North America.',
    employeeCount: 112,
  },
  {
    id: 'lead-ny-01',
    name: 'Meridian Treasury Corp',
    sector: 'fintech',
    city: 'New York',
    country: 'United States',
    lat: 40.7074,
    lng: -74.0113,
    website: 'https://meridiantreasury.com',
    email: 'bd@meridiantreasury.com',
    phone: '+1 (212) 555-0174',
    score: 89,
    tier: 'HOT',
    stage: 'AI Pitch',
    techStack: ['Java', 'Kafka', 'React', 'PostgreSQL'],
    aiPitch:
      'Meridian is onboarding CFOs at 50-500 person SaaS firms. Position real-time funding & hiring intent signals to double demo conversion.',
    employeeCount: 240,
  },
  {
    id: 'lead-ny-02',
    name: 'Skyline PropTech Partners',
    sector: 'real-estate',
    city: 'New York',
    country: 'United States',
    lat: 40.7549,
    lng: -73.984,
    website: 'https://skylineproptech.com',
    email: 'leasing@skylineproptech.com',
    phone: '+1 (212) 555-0119',
    score: 76,
    tier: 'WARM',
    stage: 'Enrichment',
    techStack: ['Python', 'Next.js', 'Mapbox', 'AWS'],
    aiPitch:
      'Skyline manages commercial smart-building retrofits in Manhattan. Propose automated building-owner contact discovery and ESG scoring.',
    employeeCount: 95,
  },
  {
    id: 'lead-ldn-01',
    name: 'Thames Ledger Technologies',
    sector: 'fintech',
    city: 'London',
    country: 'United Kingdom',
    lat: 51.5145,
    lng: -0.0912,
    website: 'https://thamesledger.co.uk',
    email: 'sales@thamesledger.co.uk',
    phone: '+44 20 7946 0821',
    score: 92,
    tier: 'HOT',
    stage: 'AI Pitch',
    techStack: ['Rust', 'TypeScript', 'GraphQL', 'GCP'],
    aiPitch:
      'Thames Ledger is expanding cross-border B2B settlement into EU corridors. Pitch localized DACH & Benelux CFO outreach sequences.',
    employeeCount: 160,
  },
  {
    id: 'lead-ldn-02',
    name: 'Albion Clinical AI',
    sector: 'healthcare',
    city: 'London',
    country: 'United Kingdom',
    lat: 51.5246,
    lng: -0.134,
    website: 'https://albionclinical.ai',
    email: 'hello@albionclinical.ai',
    phone: '+44 20 7946 0419',
    score: 81,
    tier: 'WARM',
    stage: 'Scoring',
    techStack: ['Python', 'FastAPI', 'FHIR', 'React'],
    aiPitch:
      'Albion integrates triage models with private clinics. Highlight automated clinic-director verification and compliance-ready outreach.',
    employeeCount: 74,
  },
  {
    id: 'lead-ber-01',
    name: 'Nordwind CleanGrid GmbH',
    sector: 'cleantech',
    city: 'Berlin',
    country: 'Germany',
    lat: 52.5316,
    lng: 13.3849,
    website: 'https://nordwind-grid.de',
    email: 'kontakt@nordwind-grid.de',
    phone: '+49 30 90182041',
    score: 88,
    tier: 'HOT',
    stage: 'AI Pitch',
    techStack: ['Go', 'TimescaleDB', 'Vue', 'Kubernetes'],
    aiPitch:
      'Nordwind deploys commercial battery storage across Brandenburg. Offer industrial park lead mapping with energy-tariff qualification.',
    employeeCount: 130,
  },
  {
    id: 'lead-ber-02',
    name: 'Kinetik Commerce Studio',
    sector: 'ecommerce',
    city: 'Berlin',
    country: 'Germany',
    lat: 52.5014,
    lng: 13.4197,
    website: 'https://kinetikcommerce.de',
    email: 'growth@kinetikcommerce.de',
    phone: '+49 30 90182199',
    score: 68,
    tier: 'WARM',
    stage: 'Discovery',
    techStack: ['Shopify Plus', 'Next.js', 'Node.js', 'Redis'],
    aiPitch:
      'Kinetik builds headless storefronts for EU D2C brands. Pitch tech-stack detection to spot legacy Magento merchants ready to migrate.',
    employeeCount: 58,
  },
  {
    id: 'lead-tok-01',
    name: 'Kuroda Precision Robotics',
    sector: 'ai-robotics',
    city: 'Tokyo',
    country: 'Japan',
    lat: 35.6895,
    lng: 139.6917,
    website: 'https://kuroda-robotics.jp',
    email: 'global@kuroda-robotics.jp',
    phone: '+81 3-5555-0183',
    score: 95,
    tier: 'HOT',
    stage: 'AI Pitch',
    techStack: ['C++', 'ROS2', 'NVIDIA Isaac', 'Python'],
    aiPitch:
      'Kuroda is launching warehouse cobots in APAC. Propose multilingual outreach targeting Tier-1 automotive and electronics fulfillment centers.',
    employeeCount: 310,
  },
  {
    id: 'lead-tok-02',
    name: 'Sakura Stay Hospitality',
    sector: 'hospitality',
    city: 'Tokyo',
    country: 'Japan',
    lat: 35.658,
    lng: 139.7016,
    website: 'https://sakurastay.jp',
    email: 'partners@sakurastay.jp',
    phone: '+81 3-5555-0127',
    score: 74,
    tier: 'WARM',
    stage: 'Enrichment',
    techStack: ['Ruby on Rails', 'React', 'Stripe', 'PostgreSQL'],
    aiPitch:
      'Sakura Stay is onboarding boutique ryokans ahead of peak tourism. Offer automated property-owner enrichment and booking-engine audits.',
    employeeCount: 88,
  },
  {
    id: 'lead-sgp-01',
    name: 'StraitsPay Infrastructure',
    sector: 'fintech',
    city: 'Singapore',
    country: 'Singapore',
    lat: 1.2834,
    lng: 103.8607,
    website: 'https://straitspay.sg',
    email: 'enterprise@straitspay.sg',
    phone: '+65 6789 4310',
    score: 90,
    tier: 'HOT',
    stage: 'Scoring',
    techStack: ['Go', 'Kafka', 'React', 'ClickHouse'],
    aiPitch:
      'StraitsPay powers instant QR & treasury rails in ASEAN. Pitch high-intent SaaS & marketplace merchants scaling across Singapore and Malaysia.',
    employeeCount: 195,
  },
  {
    id: 'lead-sgp-02',
    name: 'Helios Carbon Analytics',
    sector: 'cleantech',
    city: 'Singapore',
    country: 'Singapore',
    lat: 1.3048,
    lng: 103.8318,
    website: 'https://helioscarbon.sg',
    email: 'team@helioscarbon.sg',
    phone: '+65 6789 8821',
    score: 79,
    tier: 'WARM',
    stage: 'Enrichment',
    techStack: ['TypeScript', 'Python', 'BigQuery', 'Next.js'],
    aiPitch:
      'Helios helps maritime and logistics firms meet Scope 3 mandates. Deliver enriched sustainability-officer contacts across APAC ports.',
    employeeCount: 64,
  },
  {
    id: 'lead-dxb-01',
    name: 'Oasis Smart Estates',
    sector: 'real-estate',
    city: 'Dubai',
    country: 'UAE',
    lat: 25.1972,
    lng: 55.2744,
    website: 'https://oasissmartestates.ae',
    email: 'invest@oasissmartestates.ae',
    phone: '+971 4 555 0192',
    score: 87,
    tier: 'HOT',
    stage: 'AI Pitch',
    techStack: ['Next.js', 'Three.js', 'Node.js', 'MongoDB'],
    aiPitch:
      'Oasis builds 3D digital twins for luxury developments. Pitch international family-office & institutional buyer lead generation.',
    employeeCount: 145,
  },
  {
    id: 'lead-dxb-02',
    name: 'Mirage Luxury Resorts Tech',
    sector: 'hospitality',
    city: 'Dubai',
    country: 'UAE',
    lat: 25.1124,
    lng: 55.139,
    website: 'https://mirageresorts.ae',
    email: 'concierge-tech@mirageresorts.ae',
    phone: '+971 4 555 0148',
    score: 72,
    tier: 'WARM',
    stage: 'Discovery',
    techStack: ['Salesforce', 'React', 'AWS', 'Twilio'],
    aiPitch:
      'Mirage is modernizing VIP guest personalization. Pitch AI-driven corporate retreat & executive travel buyer discovery.',
    employeeCount: 210,
  },
  {
    id: 'lead-syd-01',
    name: 'Harbour BioHealth',
    sector: 'healthcare',
    city: 'Sydney',
    country: 'Australia',
    lat: -33.8651,
    lng: 151.2099,
    website: 'https://harbourbiohealth.com.au',
    email: 'clinical@harbourbiohealth.com.au',
    phone: '+61 2 8000 4120',
    score: 83,
    tier: 'WARM',
    stage: 'Scoring',
    techStack: ['Python', 'Django', 'React', 'PostgreSQL'],
    aiPitch:
      'Harbour BioHealth scales remote patient monitoring across ANZ. Offer enriched clinic-network decision-makers and telehealth readiness scores.',
    employeeCount: 92,
  },
  {
    id: 'lead-syd-02',
    name: 'Southern Cross Solar',
    sector: 'cleantech',
    city: 'Sydney',
    country: 'Australia',
    lat: -33.883,
    lng: 151.2005,
    website: 'https://southerncrosssolar.au',
    email: 'commercial@southerncrosssolar.au',
    phone: '+61 2 8000 9931',
    score: 59,
    tier: 'COLD',
    stage: 'Discovery',
    techStack: ['HubSpot', 'Next.js', 'Python', 'AWS'],
    aiPitch:
      'Southern Cross installs commercial rooftop microgrids. Recommend warehouse-roof satellite qualification paired with operations-director outreach.',
    employeeCount: 48,
  },
  {
    id: 'lead-blr-01',
    name: 'Deccan Stack SaaS',
    sector: 'saas',
    city: 'Bangalore',
    country: 'India',
    lat: 12.9784,
    lng: 77.6408,
    website: 'https://deccanstack.io',
    email: 'founders@deccanstack.io',
    phone: '+91 80 4112 7780',
    score: 93,
    tier: 'HOT',
    stage: 'AI Pitch',
    techStack: ['TypeScript', 'Next.js', 'NestJS', 'Postgres'],
    aiPitch:
      'Deccan Stack sells developer observability to US & EU teams. Pitch automated US-market VP Engineering intent tracking and warm sequences.',
    employeeCount: 175,
  },
  {
    id: 'lead-blr-02',
    name: 'Indus Cart Commerce',
    sector: 'ecommerce',
    city: 'Bangalore',
    country: 'India',
    lat: 12.9352,
    lng: 77.6245,
    website: 'https://induscart.in',
    email: 'growth@induscart.in',
    phone: '+91 80 4112 3390',
    score: 77,
    tier: 'WARM',
    stage: 'Enrichment',
    techStack: ['Node.js', 'React Native', 'Kafka', 'Redis'],
    aiPitch:
      'Indus Cart powers rapid D2C checkout. Offer automated D2C brand discovery filtered by monthly traffic and checkout-stack gaps.',
    employeeCount: 120,
  },
  {
    id: 'lead-tor-01',
    name: 'NorthStar Neural Labs',
    sector: 'ai-robotics',
    city: 'Toronto',
    country: 'Canada',
    lat: 43.6596,
    lng: -79.3977,
    website: 'https://northstarneural.ca',
    email: 'enterprise@northstarneural.ca',
    phone: '+1 (416) 555-0163',
    score: 86,
    tier: 'HOT',
    stage: 'Scoring',
    techStack: ['PyTorch', 'Ray', 'FastAPI', 'Next.js'],
    aiPitch:
      'NorthStar builds enterprise document-intelligence agents. Pitch Fortune 1000 legal & ops leader enrichment with AI readiness signals.',
    employeeCount: 105,
  },
  {
    id: 'lead-tor-02',
    name: 'MapleCare Diagnostics',
    sector: 'healthcare',
    city: 'Toronto',
    country: 'Canada',
    lat: 43.6426,
    lng: -79.3871,
    website: 'https://maplecare.ca',
    email: 'partners@maplecare.ca',
    phone: '+1 (416) 555-0124',
    score: 62,
    tier: 'COLD',
    stage: 'Discovery',
    techStack: ['Python', 'HL7', 'Vue', 'Azure'],
    aiPitch:
      'MapleCare is piloting AI pathology workflows. Start with low-friction educational outreach to regional hospital lab directors.',
    employeeCount: 54,
  },
  {
    id: 'lead-sao-01',
    name: 'Paulista Mercado Tech',
    sector: 'ecommerce',
    city: 'Sao Paulo',
    country: 'Brazil',
    lat: -23.5614,
    lng: -46.6559,
    website: 'https://paulistamercado.com.br',
    email: 'comercial@paulistamercado.com.br',
    phone: '+55 11 5555-0188',
    score: 84,
    tier: 'WARM',
    stage: 'AI Pitch',
    techStack: ['VTEX', 'TypeScript', 'Node.js', 'BigQuery'],
    aiPitch:
      'Paulista Mercado accelerates LATAM omnichannel retail. Pitch Portuguese-localized outreach to mid-market fashion and electronics chains.',
    employeeCount: 150,
  },
  {
    id: 'lead-sao-02',
    name: 'VerdeFin Brasil',
    sector: 'fintech',
    city: 'Sao Paulo',
    country: 'Brazil',
    lat: -23.5874,
    lng: -46.6805,
    website: 'https://verdefin.com.br',
    email: 'b2b@verdefin.com.br',
    phone: '+55 11 5555-0141',
    score: 78,
    tier: 'WARM',
    stage: 'Enrichment',
    techStack: ['Elixir', 'React', 'PostgreSQL', 'AWS'],
    aiPitch:
      'VerdeFin offers Pix-native B2B credit. Deliver enriched agribusiness & SaaS merchant lists with credit-expansion triggers.',
    employeeCount: 86,
  },
  {
    id: 'lead-par-01',
    name: 'Lumiere SaaS Collective',
    sector: 'saas',
    city: 'Paris',
    country: 'France',
    lat: 48.8698,
    lng: 2.3319,
    website: 'https://lumieresaas.fr',
    email: 'bonjour@lumieresaas.fr',
    phone: '+33 1 42 68 55 10',
    score: 85,
    tier: 'HOT',
    stage: 'Scoring',
    techStack: ['TypeScript', 'Next.js', 'Supabase', 'Stripe'],
    aiPitch:
      'Lumiere builds collaborative design-ops tools for European product teams. Pitch Series A/B product-leader discovery across France & UK.',
    employeeCount: 79,
  },
  {
    id: 'lead-par-02',
    name: 'Seine Atelier Hospitality',
    sector: 'hospitality',
    city: 'Paris',
    country: 'France',
    lat: 48.853,
    lng: 2.3499,
    website: 'https://seineatelier.fr',
    email: 'direction@seineatelier.fr',
    phone: '+33 1 42 68 55 88',
    score: 57,
    tier: 'COLD',
    stage: 'Discovery',
    techStack: ['Webflow', 'Mews', 'Stripe', 'HubSpot'],
    aiPitch:
      'Seine Atelier operates boutique urban hotels. Propose targeted corporate-event planner outreach ahead of Q3/Q4 conference seasons.',
    employeeCount: 42,
  },
];

const SECTOR_PREFIXES: Record<SectorId, string[]> = {
  saas: ['Nimbus', 'Pulse', 'Strata', 'Vertex', 'CloudScale', 'Vanguard'],
  fintech: ['Aegis', 'Ledger', 'ClearPay', 'Vault', 'Novus', 'Crest'],
  healthcare: ['Vitalis', 'MedCore', 'BioSync', 'Cura', 'Synapse', 'Helix'],
  'ai-robotics': ['Cortex', 'Axiom', 'Automata', 'Tensor', 'Kinetix', 'OmniBot'],
  ecommerce: ['CartFlow', 'OmniShop', 'Bazaar', 'Velvet', 'SwiftShip', 'Moda'],
  'real-estate': ['Apex', 'Keystone', 'UrbanGrid', 'Vista', 'Terra', 'Foundry'],
  hospitality: ['Aura', 'Grandeur', 'Haven', 'Solstice', 'Voyage', 'Atelier'],
  cleantech: ['EcoGrid', 'Solaris', 'Verdant', 'Flux', 'TerraVolt', 'PureWatt'],
};

const SECTOR_STACKS: Record<SectorId, string[][]> = {
  saas: [
    ['Next.js', 'TypeScript', 'PostgreSQL', 'AWS'],
    ['React', 'Go', 'Kubernetes', 'Snowflake'],
  ],
  fintech: [
    ['Rust', 'Kafka', 'React', 'PostgreSQL'],
    ['Java', 'TypeScript', 'GraphQL', 'GCP'],
  ],
  healthcare: [
    ['Python', 'FastAPI', 'FHIR', 'React'],
    ['TypeScript', 'HL7', 'PostgreSQL', 'Azure'],
  ],
  'ai-robotics': [
    ['PyTorch', 'ROS2', 'CUDA', 'Python'],
    ['C++', 'NVIDIA Isaac', 'TypeScript', 'Ray'],
  ],
  ecommerce: [
    ['Shopify Plus', 'Next.js', 'Node.js', 'Redis'],
    ['VTEX', 'TypeScript', 'BigQuery', 'Stripe'],
  ],
  'real-estate': [
    ['Next.js', 'Three.js', 'Mapbox', 'AWS'],
    ['Python', 'React', 'PostgreSQL', 'HubSpot'],
  ],
  hospitality: [
    ['React', 'Mews', 'Stripe', 'Twilio'],
    ['Ruby on Rails', 'Salesforce', 'AWS', 'HubSpot'],
  ],
  cleantech: [
    ['Go', 'TimescaleDB', 'Kubernetes', 'React'],
    ['Python', 'BigQuery', 'Next.js', 'AWS'],
  ],
};

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function resolveSectorId(raw?: string | null): SectorId | null {
  if (!raw || raw === 'all') return null;
  const normalized = raw.trim().toLowerCase();
  const direct = SECTORS.find(
    (s) => s.id === normalized || s.label.toLowerCase() === normalized
  );
  if (direct) return direct.id;
  if (normalized.includes('ai') || normalized.includes('robot')) return 'ai-robotics';
  if (normalized.includes('fin') || normalized.includes('pay')) return 'fintech';
  if (normalized.includes('health') || normalized.includes('med')) return 'healthcare';
  if (normalized.includes('ecom') || normalized.includes('retail')) return 'ecommerce';
  if (normalized.includes('real') || normalized.includes('prop')) return 'real-estate';
  if (normalized.includes('hosp') || normalized.includes('hotel')) return 'hospitality';
  if (normalized.includes('clean') || normalized.includes('green') || normalized.includes('energy')) {
    return 'cleantech';
  }
  if (normalized.includes('saas') || normalized.includes('cloud') || normalized.includes('tech')) {
    return 'saas';
  }
  return null;
}

export function resolveLocation(raw?: string | null): WorldLocation {
  const query = (raw || '').trim().toLowerCase();
  if (query) {
    const matched = WORLD_LOCATIONS.find(
      (loc) =>
        loc.id === query ||
        loc.city.toLowerCase().includes(query) ||
        loc.country.toLowerCase().includes(query) ||
        loc.region.toLowerCase().includes(query)
    );
    if (matched) return matched;
  }

  // Deterministic fallback coordinates for any custom world place searched by the user
  const seed = hashString(query || 'global');
  const lat = ((seed % 110) - 55) + ((seed % 97) / 100 - 0.5);
  const lng = (((seed >> 4) % 300) - 150) + ((seed % 89) / 100 - 0.5);
  const cleanCity = raw?.trim()
    ? raw
        .trim()
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    : 'Global Hub';

  return {
    id: cleanCity.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    city: cleanCity,
    country: 'International',
    region: 'Global',
    lat: Number(lat.toFixed(4)),
    lng: Number(lng.toFixed(4)),
    timezone: 'UTC',
  };
}

export function generateDynamicLeads(
  sectorParam?: string | null,
  locationParam?: string | null,
  count = 4
): Lead[] {
  const sectorId = resolveSectorId(sectorParam) ?? 'saas';
  const loc = resolveLocation(locationParam);
  const prefixes = SECTOR_PREFIXES[sectorId];
  const stacks = SECTOR_STACKS[sectorId];
  const sectorInfo = SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0];
  const seedBase = hashString(`${sectorId}:${loc.city}`);

  const stages: Lead['stage'][] = ['AI Pitch', 'Scoring', 'Enrichment', 'Discovery'];

  return Array.from({ length: count }, (_, idx) => {
    const seed = seedBase + idx * 137;
    const prefix = prefixes[(seed + idx) % prefixes.length];
    const cityShort = loc.city.split(' ')[0];
    const name = `${prefix} ${cityShort} ${sectorInfo.label.split(' ')[0]}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const score = 58 + ((seed * 7 + idx * 11) % 39); // 58..96
    const tier: Lead['tier'] = score >= 85 ? 'HOT' : score >= 70 ? 'WARM' : 'COLD';
    const stage = stages[idx % stages.length];
    const latOffset = (((seed % 40) - 20) / 1000) * (idx + 1);
    const lngOffset = ((((seed >> 3) % 40) - 20) / 1000) * (idx + 1);

    return {
      id: `dyn-${sectorId}-${loc.id}-${idx + 1}-${seed % 1000}`,
      name,
      sector: sectorId,
      city: loc.city,
      country: loc.country,
      lat: Number((loc.lat + latOffset).toFixed(4)),
      lng: Number((loc.lng + lngOffset).toFixed(4)),
      website: `https://${slug}.io`,
      email: `growth@${slug}.io`,
      phone: `+${(seed % 80) + 11} ${100 + (seed % 899)} 555 ${1000 + (seed % 8999)}`,
      score,
      tier,
      stage,
      techStack: stacks[idx % stacks.length],
      aiPitch: `${name} is scaling ${sectorInfo.label.toLowerCase()} operations in ${loc.city}. Engage decision-makers with hyper-local intent scoring and tailored ROI benchmarks.`,
      employeeCount: 35 + ((seed * 13) % 260),
    };
  });
}
