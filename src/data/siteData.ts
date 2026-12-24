import {
  ClientReview,
  CoreService,
  FaqItem,
  GrowthFramework,
  LeadRecord,
  MobilityItem,
  StackEntry,
  TopologyNode,
} from '../types';

export const SITE_BASE_URL = 'https://virtual-bridge-connect.vercel.app/';
export const TARGET_EMAIL = 'virtualbridgeconnect@gmail.com';
export const WHATSAPP_NUMBER = '923217452433';
export const WHATSAPP_DISPLAY = '+92 321 7452433';

export const SERVICE_OPTIONS = [
  'Website Design & Development',
  'Custom Software & SaaS Architecture',
  'Search Engine Optimization (SEO)',
  'Graphic Design & Branding',
  'Social Media & Growth',
] as const;

export const BUDGET_OPTIONS = [
  'Under $200',
  '$200–$500',
  '$500–$1,500',
  '$1,500–$3,500',
  '$3,500–$25,000',
  '$25,000+',
  'Multi-Business Bundle / Custom Enterprise Deal',
] as const;

export const LEAD_STATUS_OPTIONS = [
  'New',
  'Contacted',
  'Proposal Sent',
  'Closed',
] as const;

export const CORE_SERVICES: CoreService[] = [
  {
    id: 'web-design',
    title: 'Website Design & Development',
    summary:
      'High-converting business sites, custom React and Next.js storefronts, and fast CMS builds engineered for clear messaging and lead capture.',
    deliverables: [
      'Responsive desktop and mobile UI architecture',
      'Core Web Vitals speed tuning and clean semantic SEO markup',
      'Direct form routing to email, WhatsApp, and CRM pipelines',
      'WordPress, Shopify, Webflow, or custom React/Next.js builds',
    ],
    typicalTimeline: '2 to 5 weeks',
    startingScope: 'From single-page launches to multi-site portfolios',
    featured: true,
  },
  {
    id: 'custom-software',
    title: 'Custom Software & SaaS Architecture',
    summary:
      'Full-stack web applications, client portals, REST and GraphQL APIs, cloud databases, and practical AI-assisted internal workflows.',
    deliverables: [
      'Database schema design across PostgreSQL and Firestore',
      'Role-based authentication, billing hooks, and admin consoles',
      'Automated webhook orchestration and third-party API bridges',
      'Source repository handoff with setup documentation',
    ],
    typicalTimeline: '4 to 10 weeks',
    startingScope: 'MVPs, internal ops tools, and multi-tenant SaaS',
    featured: true,
  },
  {
    id: 'seo-growth',
    title: 'Search Engine Optimization (SEO) & Technical Growth',
    summary:
      'Structured technical SEO, local search positioning for service-area businesses, schema markup, and intent-led landing pages that bring qualified inquiries.',
    deliverables: [
      'Technical crawl audits, Core Web Vitals, and indexing cleanup',
      'Local Google Business Profile and service-area page architecture',
      'Keyword mapping tied directly to commercial buyer intent',
      'Monthly ranking and conversion reporting',
    ],
    typicalTimeline: 'Ongoing or 30-day sprint',
    startingScope: 'Audit, local SEO rollout, or monthly growth retainer',
  },
  {
    id: 'branding-media',
    title: 'Graphic Design, Branding & Promotional Media',
    summary:
      'Cohesive visual identity systems, pitch decks, print-ready marketing collateral, and sharp social graphics aligned with your sales funnel.',
    deliverables: [
      'Vector logo marks, color tokens, and typography guidelines',
      'Investor decks, rate cards, brochures, and proposal templates',
      'Ad creatives and promotional launch assets',
      'Editable source files delivered in Figma and print formats',
    ],
    typicalTimeline: '1 to 3 weeks',
    startingScope: 'Brand refreshes, launch kits, and monthly creative packs',
  },
  {
    id: 'social-campaigns',
    title: 'Social Media Management & Digital Campaigns',
    summary:
      'Consistent channel publishing, short-form promotional content, and paid B2B/local lead campaigns built to generate booked consultations rather than vanity reach.',
    deliverables: [
      'Content calendars tailored to LinkedIn, Instagram, and Facebook',
      'Conversion-focused ad copy and creative testing loops',
      'Landing page pairing for clean attribution tracking',
      'Bi-weekly performance review and budget adjustment',
    ],
    typicalTimeline: 'Monthly cycle',
    startingScope: 'Single-channel management or full campaign funnel',
  },
];

export const TECH_STACKS: StackEntry[] = [
  {
    id: 'react-next',
    name: 'React & Next.js',
    category: 'Frontend',
    description:
      'Component-driven web applications engineered for fast navigation, strong SEO rendering, and maintainable TypeScript codebases.',
    strengths: ['App Router & SSR', 'TypeScript strictness', 'Edge caching ready'],
  },
  {
    id: 'vite-tailwind',
    name: 'Vite & Tailwind CSS',
    category: 'Frontend',
    description:
      'Lightweight modern build tooling paired with design-token styling for rapid landing pages, portals, and interactive dashboards.',
    strengths: ['Compact client bundles', 'Consistent design tokens', 'Fluid responsive grids'],
  },
  {
    id: 'threejs-motion',
    name: 'Three.js & WebGL Motion',
    category: 'Frontend',
    description:
      'Procedural 3D product showcases, architectural scenes, and scroll-linked parallax storytelling without fragile video assets.',
    strengths: ['Hardware-accelerated 3D', 'Zero external asset lag', 'Reduced-motion safe'],
  },
  {
    id: 'node-express',
    name: 'Node.js, Express & REST/GraphQL APIs',
    category: 'Backend & Cloud',
    description:
      'Dependable backend services linking web clients, mobile apps, payment providers, CRMs, and automated notification relays.',
    strengths: ['Clean middleware layers', 'Webhook resilience', 'Typed API contracts'],
  },
  {
    id: 'firebase-gcp',
    name: 'Firebase & Google Cloud',
    category: 'Backend & Cloud',
    description:
      'Real-time Firestore persistence, secure authentication rules, cloud functions, and global CDN hosting with predictable scaling.',
    strengths: ['Real-time client sync', 'Security rules governance', 'Fast deployment cycles'],
  },
  {
    id: 'postgres-prisma',
    name: 'PostgreSQL & Relational Data',
    category: 'Backend & Cloud',
    description:
      'Structured relational modeling for multi-tenant SaaS platforms, inventory ledgers, and high-volume reporting workloads.',
    strengths: ['ACID data integrity', 'Indexed reporting queries', 'ORM migrations'],
  },
  {
    id: 'wordpress-headless',
    name: 'WordPress & Decoupled CMS',
    category: 'CMS & Commerce',
    description:
      'Custom themes, clean page architecture, speed optimization, and headless WordPress setups for marketing teams that need easy edits.',
    strengths: ['Client-friendly editing', 'Technical SEO plugins', 'High-speed optimization'],
  },
  {
    id: 'shopify-stripe',
    name: 'Shopify & Stripe Commerce',
    category: 'CMS & Commerce',
    description:
      'Custom storefront builds, catalog migrations, subscription billing flows, and friction-free mobile checkouts.',
    strengths: ['Custom Liquid & Hydrogen', 'Global payment rails', 'Inventory automation'],
  },
  {
    id: 'webflow-wix',
    name: 'Webflow & Squarespace',
    category: 'CMS & Commerce',
    description:
      'Clean visual builds for service businesses and founders who want a sharp web presence with fast editing handoff.',
    strengths: ['Rapid turnaround', 'Responsive layouts', 'Built-in CMS collections'],
  },
  {
    id: 'ai-workflows',
    name: 'AI Agents & Workflow Automation',
    category: 'AI & Automation',
    description:
      'Practical LLM integrations, lead triage assistants, automated document summaries, and structured extraction pipelines.',
    strengths: ['Direct API integration', 'Human-in-the-loop guardrails', 'Zero copy-paste ops'],
  },
  {
    id: 'make-zapier',
    name: 'Make.com, Zapier & n8n Pipelines',
    category: 'AI & Automation',
    description:
      'Connected lead alerts, CRM syncing, invoicing triggers, and WhatsApp/email dispatch chains built with retry fallbacks.',
    strengths: ['Multi-channel routing', 'Error alert logging', 'Instant lead handoff'],
  },
  {
    id: 'recharts-bi',
    name: 'BI Dashboards & Attribution',
    category: 'AI & Automation',
    description:
      'Executive analytics portals tracking incoming leads, partner referral attribution, service demand, and conversion funnels.',
    strengths: ['Live Recharts graphs', 'CSV & PDF print reports', 'Partner source tagging'],
  },
];

export const MOBILITY_SYSTEMS: MobilityItem[] = [
  {
    id: 'ios-android',
    title: 'Cross-Platform Mobile Apps',
    subtitle: 'Flutter & React Native',
    description:
      'Single shared codebases shipped cleanly to both iOS and Android stores for booking apps, field service crews, and customer portals.',
    capabilities: ['Offline-first data sync', 'Push notifications', 'Native camera & GPS hooks'],
  },
  {
    id: 'native-mobile',
    title: 'Native SwiftUI & Kotlin Builds',
    subtitle: 'Performance-critical apps',
    description:
      'Platform-native interfaces for teams that require deep hardware integration, complex media pipelines, or strict enterprise compliance.',
    capabilities: ['Smooth 120Hz gestures', 'Biometric authentication', 'Encrypted local storage'],
  },
  {
    id: 'erp-portals',
    title: 'Operations Portals & ERP Bridges',
    subtitle: 'Custom back-office tools',
    description:
      'Unified staff dashboards that replace scattered spreadsheets with role-based invoicing, dispatch tracking, and customer histories.',
    capabilities: ['Role-based permissions', 'Automated PDF quotes', 'QuickBooks & Stripe sync'],
  },
  {
    id: 'field-tracking',
    title: 'Dispatch & Field Service Systems',
    subtitle: 'Home-service & logistics',
    description:
      'Schedule jobs, track field technician check-ins, capture site photos, and send instant WhatsApp or SMS updates to customers.',
    capabilities: ['Live job status boards', 'Route & territory views', 'Instant review requests'],
  },
];

export const TOPOLOGY_NODES: TopologyNode[] = [
  {
    id: 'client-edge',
    label: 'Client & Partner Portals',
    layer: 'Presentation Layer',
    x: 110,
    y: 165,
    summary:
      'Direct agency pages and dynamic co-branded partner routes (/#steve, /#alex) load instantly on desktop and mobile with attribution attached automatically.',
    technologies: ['React 19', 'Hash Partner Routing', 'SEO Schema'],
    outcome: 'Higher trust and immediate mobile inquiry conversion.',
  },
  {
    id: 'gateway',
    label: 'Validation & Routing Layer',
    layer: 'API & Dispatch',
    x: 360,
    y: 95,
    summary:
      'Client submissions are validated cleanly without locking the button, enriched with referral metadata, and fanned out asynchronously to every channel.',
    technologies: ['EmailJS', 'FormSubmit Fallback', 'WhatsApp URI'],
    outcome: 'Zero dropped inquiries even when third-party APIs hiccup.',
  },
  {
    id: 'firestore',
    label: 'Firestore Cloud Database',
    layer: 'Persistence',
    x: 360,
    y: 235,
    summary:
      'Structured lead records and verified CSAT reviews persist in real time with offline localStorage recovery so nothing is lost on weak connections.',
    technologies: ['Cloud Firestore', 'Security Rules', 'Offline Sync'],
    outcome: 'Single source of truth across sales and engineering.',
  },
  {
    id: 'alerts',
    label: 'Instant Team Alerts',
    layer: 'Response Pipeline',
    x: 625,
    y: 95,
    summary:
      'Formatted briefs land directly in virtualbridgeconnect@gmail.com and launch ready-to-send WhatsApp summaries to +92 321 7452433.',
    technologies: ['Gmail Delivery', 'WhatsApp Business', 'Proposal Prep'],
    outcome: 'Faster response times to warm referrals and urgent quotes.',
  },
  {
    id: 'console',
    label: 'Operations Console',
    layer: 'Analytics & Governance',
    x: 625,
    y: 235,
    summary:
      'Passcode-protected control center featuring 30-day Recharts trends, referral source splits, service demand bars, review moderation, and PDF reporting.',
    technologies: ['Recharts BI', 'Partner Link Builder', 'Print CSS'],
    outcome: 'Clear visibility into channel ROI and delivery queue.',
  },
];

export const GROWTH_FRAMEWORKS: GrowthFramework[] = [
  {
    id: 'local-seo',
    title: 'Local Service-Area SEO Engine',
    channel: 'Organic Search',
    description:
      'Structured city and service landing pages paired with clean schema markup and Google Business optimization for US home-service and SMB clients.',
    tactics: [
      'Service + city page templates built for speed',
      'LocalBusiness and FAQ structured data markup',
      'Citation consistency and internal link clustering',
      'Post-job review collection prompts tied to CSAT',
    ],
    outcome: 'Compounding inbound calls without rising ad bids',
  },
  {
    id: 'b2b-authority',
    title: 'B2B Search & LinkedIn Demand Loop',
    channel: 'B2B Growth',
    description:
      'Technical case breakdowns, comparison pages, and crisp landing funnels built to turn founders and operations leads into qualified discovery calls.',
    tactics: [
      'Intent-driven commercial keyword mapping',
      'Dedicated co-branded partner landing routes',
      'Clear pricing tiers and multi-site bundle offers',
      'Clean analytics attribution per referral source',
    ],
    outcome: 'Predictable pipeline with measurable source ROI',
  },
  {
    id: 'creative-identity',
    title: 'Brand Identity & Ad Creative Systems',
    channel: 'Design & Media',
    description:
      'Visual assets designed to look credible on first impression across web headers, WhatsApp previews, social feeds, and client quotation PDFs.',
    tactics: [
      'Open Graph link cards for WhatsApp & LinkedIn',
      'Modular social carousels and promo templates',
      'Executive proposal decks and service rate sheets',
      'Consistent typography and color tokens across channels',
    ],
    outcome: 'Stronger close rates when sharing links and quotes',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-process',
    question: 'How does working between Reston, VA and Lahore, Pakistan work?',
    answer:
      'Project scoping, client communication, and architectural review stay aligned with US business hours from our Reston, VA node, while full-stack implementation, QA, and design production run through our senior engineering team in Lahore. You get responsive overlapping hours, clear weekly milestones, and practical agency pricing without cutting engineering corners.',
  },
  {
    id: 'faq-timelines',
    question: 'What are your typical delivery timelines?',
    answer:
      'Focused business websites and landing portals usually launch in 2 to 4 weeks. E-commerce stores, custom SEO rollouts, and brand identity systems average 3 to 5 weeks. Full-stack SaaS applications, mobile apps, and custom internal portals run in 4 to 10 week milestone sprints with live preview links throughout.',
  },
  {
    id: 'faq-revisions',
    question: 'How do revisions and approvals work during a project?',
    answer:
      'Every project is delivered in structured checkpoints: wireframes and direction first, interactive staging build second, then QA and launch polish. You can review live staging links and request targeted refinements at each checkpoint so there are zero surprises on launch day.',
  },
  {
    id: 'faq-ownership',
    question: 'Do we own 100% of our code, domain, and design files after launch?',
    answer:
      'Yes. Once final deliverables are approved and settled, we transfer full ownership of the repository, cloud deployment access, domain settings, and editable design source files directly into your accounts with clean handoff documentation.',
  },
  {
    id: 'faq-bundles',
    question: 'Do you offer discounted bundles for multiple businesses or sites?',
    answer:
      'Yes. Many of our clients operate multiple local brands, real estate entities, or franchises. Selecting the multi-business bundle option in the inquiry form unlocks custom bulk pricing across web builds, unified SEO systems, branding, and ongoing technical support.',
  },
];

export const DEFAULT_REVIEWS: ClientReview[] = [
  {
    id: 'rev-seed-1',
    clientName: 'Marcus Holloway',
    company: 'Chesapeake Home Services, VA',
    email: 'marcus@chesapeakehome.example',
    serviceType: 'Website Design & Development',
    rating: 5,
    feedback:
      'Replaced our slow template site with a fast custom build and wired lead alerts straight to our phone and Gmail. Inbound quote requests doubled inside six weeks.',
    status: 'Approved',
    createdAt: '2026-11-18T14:20:00.000Z',
  },
  {
    id: 'rev-seed-2',
    clientName: 'Elena Rostova',
    company: 'Northline Freight Systems',
    email: 'elena@northlinefreight.example',
    serviceType: 'Custom Software & SaaS Architecture',
    rating: 5,
    feedback:
      'Clear communication across time zones, clean repository handoff, and zero fluff. Their dispatch portal cut hours of daily spreadsheet work for our coordinators.',
    status: 'Approved',
    createdAt: '2026-11-09T09:45:00.000Z',
  },
  {
    id: 'rev-seed-3',
    clientName: 'Devon Carter',
    company: 'Apex Roofing & Exteriors',
    email: 'devon@apexroofing.example',
    serviceType: 'Search Engine Optimization (SEO)',
    rating: 5,
    feedback:
      'We needed local search visibility across three neighboring counties and a clean brand refresh. They delivered both ahead of schedule and bundled all three locations fairly.',
    status: 'Approved',
    createdAt: '2026-10-28T16:10:00.000Z',
  },
  {
    id: 'rev-seed-4',
    clientName: 'Tariq Mahmood',
    company: 'Indus Retail Group',
    email: 'tariq@indusretail.example',
    serviceType: 'Graphic Design & Branding',
    rating: 4,
    feedback:
      'Sharp presentation decks, consistent brand guidelines, and quick turnarounds on promotional launch assets. Solid engineering mindset behind the design work.',
    status: 'Approved',
    createdAt: '2026-10-14T11:30:00.000Z',
  },
];

// Realistic baseline leads spanning the last 30 days for immediate dashboard clarity
// when a fresh local browser or empty Firestore collection is opened.
function daysAgoIso(days: number, hourOffset = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hourOffset, 15, 0, 0);
  return d.toISOString();
}

export const DEFAULT_LEADS: LeadRecord[] = [
  {
    id: 'vbc-seed-101',
    name: 'Hannah Lindqvist · Harbor HVAC',
    email: 'hannah@harborhvac.example',
    phone: '+1 (703) 555-0148',
    services: ['Website Design & Development', 'Search Engine Optimization (SEO)'],
    budget: '$3,500–$25,000',
    multiBusiness: true,
    brief:
      'Operating two HVAC branches in Northern Virginia. Looking for a unified high-speed site with separate service-area pages and automated quote routing.',
    referralSource: 'Steve',
    status: 'Proposal Sent',
    createdAt: daysAgoIso(1, 14),
  },
  {
    id: 'vbc-seed-102',
    name: 'Omar Farooq · Crescent Logistics',
    email: 'omar@crescentlog.example',
    phone: '+1 (571) 555-0182',
    services: ['Custom Software & SaaS Architecture'],
    budget: '$25,000+',
    multiBusiness: false,
    brief:
      'Need a browser-based shipment portal with customer tracking logins, automated invoice PDFs, and clean REST webhooks into our existing accounting setup.',
    referralSource: 'Direct',
    status: 'Contacted',
    createdAt: daysAgoIso(3, 11),
  },
  {
    id: 'vbc-seed-103',
    name: 'Rachel Kim · Meridian Dental Studio',
    email: 'rachel@meridiandental.example',
    phone: '+1 (202) 555-0194',
    services: ['Website Design & Development', 'Graphic Design & Branding'],
    budget: '$1,500–$3,500',
    multiBusiness: false,
    brief:
      'Redesigning our clinic website with sharper visual branding, mobile booking intake, and better local map rankings across downtown DC.',
    referralSource: 'Alex',
    status: 'Closed',
    createdAt: daysAgoIso(5, 16),
  },
  {
    id: 'vbc-seed-104',
    name: 'Daniel Brooks · RidgeLine Contracting',
    email: 'dbrooks@ridgelinebuild.example',
    phone: '+1 (410) 555-0117',
    services: ['Search Engine Optimization (SEO)', 'Social Media & Growth'],
    budget: '$500–$1,500',
    multiBusiness: false,
    brief:
      'Looking to grow organic inquiries for residential remodeling and run steady before-and-after social campaigns in Maryland.',
    referralSource: 'Steve',
    status: 'New',
    createdAt: daysAgoIso(8, 9),
  },
  {
    id: 'vbc-seed-105',
    name: 'Priya Nair · Solace Wellness Collective',
    email: 'priya@solacewellness.example',
    phone: '+1 (301) 555-0166',
    services: ['Website Design & Development', 'Social Media & Growth'],
    budget: '$1,500–$3,500',
    multiBusiness: true,
    brief:
      'Need a bulk package covering two studio sites, booking links, and consistent monthly Instagram graphics.',
    referralSource: 'Direct',
    status: 'Closed',
    createdAt: daysAgoIso(12, 13),
  },
  {
    id: 'vbc-seed-106',
    name: 'Jason Miller · BluePeak SaaS',
    email: 'jason@bluepeaksaas.example',
    phone: '+1 (617) 555-0123',
    services: ['Custom Software & SaaS Architecture', 'Graphic Design & Branding'],
    budget: '$3,500–$25,000',
    multiBusiness: false,
    brief:
      'Building an MVP analytics dashboard for commercial property managers with Firebase auth, Stripe subscriptions, and pitch deck visuals.',
    referralSource: 'Alex',
    status: 'Proposal Sent',
    createdAt: daysAgoIso(16, 15),
  },
  {
    id: 'vbc-seed-107',
    name: 'Nadia Al-Mansoor · Verve Interiors',
    email: 'nadia@verveinteriors.example',
    phone: '+44 20 7946 0192',
    services: ['Graphic Design & Branding', 'Website Design & Development'],
    budget: '$1,500–$3,500',
    multiBusiness: false,
    brief:
      'Portfolio website showcase with custom typography, interactive project gallery, and downloadable client lookbook.',
    referralSource: 'Direct',
    status: 'Closed',
    createdAt: daysAgoIso(21, 10),
  },
  {
    id: 'vbc-seed-108',
    name: 'Kevin Patel · Metro Auto Detailing',
    email: 'kevin@metrodetail.example',
    phone: '+1 (703) 555-0171',
    services: ['Search Engine Optimization (SEO)', 'Social Media & Growth'],
    budget: '$500–$1,500',
    multiBusiness: false,
    brief:
      'Want to rank higher for ceramic coating searches in Fairfax and set up direct WhatsApp quote buttons.',
    referralSource: 'Steve',
    status: 'Contacted',
    createdAt: daysAgoIso(25, 12),
  },
];
