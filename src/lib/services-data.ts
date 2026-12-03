import type { LucideIcon } from 'lucide-react';
import {
  Banknote,
  BadgeCheck,
  Boxes,
  Briefcase,
  Building2,
  Car,
  ClipboardCheck,
  Compass,
  FileText,
  HandCoins,
  Hotel,
  Landmark,
  Luggage,
  Mountain,
  Package,
  Plane,
  Route,
  Scale,
  Search,
  Ship,
  ShoppingBag,
  Stamp,
  Store,
  Sun,
  Target,
  Trees,
  Waves,
} from 'lucide-react';

export interface ServiceItem {
  title: string;
  description: string;
  icon: LucideIcon;
  /** Optional extra points shown in the dropdown, e.g. ['Documents checked', 'Appointment booking'] */
  details?: string[];
}

export interface ServiceCategory {
  id: string;
  eyebrow: string;
  title: string;
  intro: string;
  summary: string;
  services: ServiceItem[];
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'travel-immigration',
    eyebrow: 'Travel & Immigration',
    title: 'Seamless Travel & Immigration Support',
    summary: 'Visas, work permits, hotels, flights, airport transfers and travel packages.',
    intro:
      'Navigate visa requirements, secure accommodations, and arrange seamless travel logistics with our comprehensive immigration and travel support services.',
    services: [
      {
        title: 'Visa Services',
        description: 'Expert visa application support with complete documentation and guidance.',
        details: [
          'China visa processing fee: KSh 30,000 for new applicants, KSh 20,000 for returning applicants',
          'Embassy fees are separate and paid to the embassy',
          'The embassy makes the final decision. We do not issue visas or guarantee approval',
        ],
        icon: FileText,
      },
      {
        title: 'Visa Extension',
        description: 'Streamlined visa renewal and extension services to maintain your stay.',
        icon: Stamp,
      },
      {
        title: 'Work Visa',
        description: 'Navigate China work visas and long-term engagement requirements with expertise.',
        icon: Briefcase,
      },
      {
        title: 'Immigration Appointments',
        description: 'Coordinate and manage all immigration-related appointments and procedures.',
        icon: ClipboardCheck,
      },
      {
        title: 'Hotel Bookings',
        description: 'Curated accommodations aligned with your business needs and comfort preferences.',
        icon: Hotel,
      },
      {
        title: 'Airport Pick-up & Transfers',
        description: 'Seamless ground transportation with professional drivers and premium vehicles.',
        icon: Car,
      },
      {
        title: 'Air Tickets',
        description: 'Competitive airfare booking with flexible scheduling and travel support.',
        icon: Plane,
      },
      {
        title: 'Travel & Business Packages',
        description: 'Ready-made travel and business packages that bring flights, hotels and support together in one plan.',
        icon: Luggage,
      },
    ],
  },
  {
    id: 'supply-chain',
    eyebrow: 'Supply Chain & Logistics',
    title: 'Streamlined International Operations',
    summary: 'Sourcing, express and regular cargo, consolidation, delivery and imports of any size.',
    intro:
      'Optimize your supply chain from sourcing to delivery with our end-to-end logistics solutions, quality assurance, and international shipping expertise.',
    services: [
      {
        title: 'Sourcing',
        description: 'Find, vet and buy from reliable suppliers in China and other international markets.',
        details: [
          'About USD 100 per day. Three days costs USD 300',
          'The fee depends on the scope and length of the work',
          'You receive evidence of the work done and details of the suppliers we found',
        ],
        icon: Search,
      },
      {
        title: 'Express Delivery',
        description: 'Fast delivery for goods you have bought yourself. You buy, we transport.',
        icon: Plane,
        details: [
          'Usually about one week, depending on the shipment',
          'Works for goods you purchased independently',
          'Timelines are estimates and can change with customs and other circumstances',
        ],
      },
      {
        title: 'Sea Freight',
        description: 'Standard cargo by sea, coordinated from supplier to delivery.',
        icon: Ship,
        details: [
          'Usually 30 to 45 days, and up to 60 days in some cases',
          'Timelines are estimates and can change with customs and other circumstances',
        ],
      },
      {
        title: 'Shipping',
        description: 'Comprehensive freight solutions with transparent terms and reliable networks.',
        icon: Ship,
      },
      {
        title: 'Consolidation & Delivery',
        description: 'Goods from different suppliers combined into one shipment and delivered to you.',
        icon: Boxes,
      },
      {
        title: 'Small & Bulk Imports',
        description: 'Import small quantities as an individual or large orders as a business. No full container required.',
        icon: Package,
      },
      {
        title: 'Import & Export',
        description: "Strategic guidance on China's export landscape and optimal import channels.",
        icon: Route,
      },
      {
        title: 'Inspection Services',
        description: 'Rigorous quality assurance protocols protecting your brand and compliance.',
        icon: BadgeCheck,
      },
      {
        title: 'Procurement',
        description: 'On-ground procurement representation maximizing efficiency and reducing friction.',
        icon: Store,
      },
      {
        title: 'General Merchandise',
        description: 'Comprehensive handling of diverse product categories and specialized goods.',
        icon: ShoppingBag,
      },
    ],
  },
  {
    id: 'business-financial',
    eyebrow: 'Business & Financial Services',
    title: 'Strategic Business Solutions',
    summary: 'Consulting, contracts, supplier payments and international money transfers.',
    intro:
      'Establish secure business foundations with expert consulting, legal contract support, and transparent international payment solutions.',
    services: [
      {
        title: 'Business Consulting',
        description: 'Strategic advisory on market dynamics, regulatory landscape, and positioning.',
        icon: Target,
      },
      {
        title: 'Contracts',
        description: 'Legal clarity on business agreements ensuring protection and enforceability.',
        icon: Scale,
      },
      {
        title: 'Supplier Payments',
        description: 'We pay your suppliers on your behalf, so your orders move forward without payment delays.',
        icon: HandCoins,
      },
      {
        title: 'Money Transfers',
        description: 'Secure, transparent international payment solutions with competitive rates.',
        icon: Banknote,
      },
    ],
  },
  {
    id: 'experience-hospitality',
    eyebrow: 'Experience & Hospitality',
    title: 'Memorable Global Experiences',
    summary: 'Curated tours and site visits that build business relationships.',
    intro:
      'Create memorable business experiences through curated site visits, cultural immersion, and strategic networking opportunities.',
    services: [
      {
        title: 'Tours & Travel',
        description: 'Strategic site visits and curated experiences that strengthen relationships.',
        icon: Compass,
      },
    ],
  },
];

export interface GlobalRegion {
  name: string;
  note: string;
  icon: LucideIcon;
}

export const GLOBAL_REGIONS: GlobalRegion[] = [
  { name: 'Africa', note: 'Trade corridors and sourcing partners', icon: Sun },
  { name: 'Asia', note: 'Manufacturing hubs at the heart of supply', icon: Mountain },
  { name: 'Europe', note: 'Established markets and compliance expertise', icon: Landmark },
  { name: 'North America', note: 'Retail, distribution and import channels', icon: Building2 },
  { name: 'South America', note: 'Growing markets and regional logistics', icon: Trees },
  { name: 'Australia', note: 'Pacific trade routes and partnerships', icon: Waves },
];
