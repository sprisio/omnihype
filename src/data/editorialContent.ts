import type { PolaroidSlide } from '../utils/editorialLogic';

export interface NavItem {
  label: string;
  href: string;
}

export interface ServiceItem {
  id: string;
  label: string;
  title: string;
  tagline: string;
  paragraphs: [string, string];
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'HOME', href: '#home' },
  { label: 'ROSTER', href: '#roster' },
  { label: 'SERVICES', href: '#services' },
  { label: 'CONTACT', href: '#contact' },
];

export const HERO_POLAROID_SLIDES: readonly PolaroidSlide[] = [
  {
    id: 'creators-influencers',
    src: '/assets/aistudio/GET_SPONSERED_4ad73af2.jpg',
    alt: 'Get Sponsored — Omnihype Media creator and influencer representation',
    caption: 'CREATORS / INFLUENCERS',
    role: 'creator',
    frameBgClass: 'bg-[#000000]',
    imageClassName:
      'w-full h-full object-cover object-[48.5%_50%] [clip-path:inset(3.2%_23.5%_4.2%_21.8%)] -translate-x-[4%] scale-[1.12] select-none',
  },
  {
    id: 'brands',
    src: '/assets/aistudio/Gemini_Generated_Image_rm49p6rm49p6rm49_98419347.png',
    alt: 'Be the Brand they all notice in crowd — Omnihype Media brand partnerships',
    caption: 'BRANDS',
    role: 'brand',
    frameBgClass: 'bg-white',
    imageClassName: 'w-full h-full object-cover object-center select-none',
  },
];

export const MANIFESTO_LINES: readonly string[] = [
  'SCOUT.',
  'POSITION.',
  'NEGOTIATE.',
  'AMPLIFY.',
  'MONETIZE.',
  'BUILD LEGACY',
  'TALENT.',
];

export const SERVICES_LIST: readonly ServiceItem[] = [
  {
    id: 'talent-representation',
    label: 'Talent Representation',
    title: 'TALENT REPRESENTATION',
    tagline: 'Turning viral attention into long-term career equity.',
    paragraphs: [
      'We serve as dedicated career architects for a tightly curated roster of digital creators, hosts, and tastemakers—managing inbound deal flow, positioning, and long-horizon brand alignment.',
      'Every partnership, press placement, and category exclusivity clause is weighed against five-year career value rather than short-term posting volume.',
    ],
  },
  {
    id: 'brand-partnerships',
    label: 'Brand Partnerships',
    title: 'BRAND PARTNERSHIPS',
    tagline: 'Structuring flagship collaborations built for cultural weight and ROI.',
    paragraphs: [
      'We connect category-leading brands with voices their audiences genuinely trust, moving far past transactional one-off integrations into multi-quarter ambassadorships and global campaigns.',
      'From creative brief translation and usage licensing to executive reporting, our team oversees every stage from initial pitch to final delivery.',
    ],
  },
  {
    id: 'ip-merchandising',
    label: 'IP & Merchandising',
    title: 'IP & MERCHANDISING',
    tagline: 'Converting audience affinity into owned consumer products and equity.',
    paragraphs: [
      'True independence starts when creators own the shelf. We incubate limited-edition capsules, co-founded CPG ventures, licensing lines, and direct-to-consumer flagship launches.',
      'Our commercial partners handle supply chain vetting, cap-table advisory, and retail distribution so talent steps into founder seats with institutional backing.',
    ],
  },
  {
    id: 'content-strategy',
    label: 'Content Strategy',
    title: 'CONTENT STRATEGY',
    tagline: 'Engineering repeatable formats that compound reach without diluting voice.',
    paragraphs: [
      'We audit retention mechanics, cross-platform distribution cadences, and audience migration paths to transform breakout moments into durable media franchises.',
      'Whether launching a flagship video podcast, documentary series, or luxury editorial pivot, our strategists protect creative taste while scaling commercial inventory.',
    ],
  },
  {
    id: 'contract-legal',
    label: 'Contract & Legal',
    title: 'CONTRACT & LEGAL',
    tagline: 'Protecting usage rights, rate integrity, and creator leverage on every redline.',
    paragraphs: [
      'We handle every rate card benchmark, perpetual usage carve-out, AI-likeness protection, whitelisting fee, and category exclusivity boundary before talent ever signs.',
      'Alongside our specialized entertainment counsel, we ensure payment milestones, kill fees, and intellectual property ownership stay unmistakably in our roster’s favor.',
    ],
  },
];

export const PHILOSOPHY_PARAGRAPHS: readonly string[] = [
  "At Omnihype Media, we believe influence isn't a fleeting metric; it's modern leverage.",
  'We represent creators who command real cultural gravity—helping them move beyond one-off sponsorships into flagship brand partnerships, equity deals, and owned media empires.',
  'For brands, we cut through vanity numbers. We match ambitious companies with voices audiences actually trust, executing campaigns built for cultural resonance and measurable ROI.',
  'We handle the rate cards, redlines, logistics, and positioning—so our talent can focus entirely on creating work that moves the internet.',
  'Through sharp negotiation, relentless brand strategy, and hands-on career architecture, we turn standout creators into household names.',
];

export const FOOTER_NAV_LINKS: readonly NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Philosophy', href: '#philosophy' },
  { label: 'Talent & Services', href: '#services' },
  { label: 'Contact', href: '#contact' },
];

export const FOOTER_SOCIAL_LINKS: readonly NavItem[] = [
  { label: 'Instagram', href: 'https://www.instagram.com/omnihypemedia/' },
  { label: 'YouTube', href: 'https://youtube.com' },
  { label: 'LinkedIn', href: 'https://linkedin.com' },
  { label: 'X', href: 'https://x.com/Omnihype' },
];
