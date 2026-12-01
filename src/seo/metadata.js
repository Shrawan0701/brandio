import { ICONS } from './icons.js';

export const SITE_URL = 'https://www.brandio.world';

export const PRIVATE_PATHS = [
  '/login',
  '/register',
  '/upgrade',
  '/forgot-password',
  '/reset-password',
  '/dashboard',
  '/deals',
  '/pricing',
  '/analytics',
  '/deliverables',
  '/deal-analyzer',
  '/rates',
  '/brands',
  '/money',
  '/inbound',
  '/portfolio',
  '/media-kit',
  '/contracts',
  '/intelligence',
  '/roi',
  '/profile',
  '/billing'
];

const CORE_KEYWORDS = [
  'Brandio',
  'brandio.world',
  'brand deal tracker',
  'brand deal management software',
  'creator CRM',
  'influencer CRM',
  'sponsorship management platform',
  'sponsorship tracker for creators',
  'UGC creator CRM',
  'creator business OS',
  'influencer payment tracker',
  'brand collaboration manager',
  'creator contract tracker',
  'creator media kit builder',
  'work with me page for creators',
  'sponsorship rate calculator',
  'creator deal ROI calculator',
  'brand deal pipeline',
  'YouTube sponsorship tracker',
  'Instagram brand deal tracker',
  'TikTok sponsorship manager',
  'creator deliverables tracker',
  'overdue brand payment alerts',
  'influencer invoice tracker',
  'creator cashflow ledger',
  'usage rights and exclusivity tracker',
  'Notion alternative for brand deals',
  'spreadsheet alternative for influencers',
  'talent manager deal tracker',
  'creator income tracker India',
  'creator business tool'
];

export const PUBLIC_PAGES = {
  '/': [
    'Brandio - Brand Deal Tracker, Creator CRM & Sponsorship Manager',
    'Track brand deals, deliverables, contracts, usage rights, and overdue payments in one creator CRM. Built for YouTubers, Instagram & UGC creators, with Media Kit and AI Deal Analyzer.',
    [
      ...CORE_KEYWORDS,
      'manage brand sponsorships',
      'track brand collabs',
      'creator sponsorship workspace',
      'never miss a brand payment'
    ].join(', '),
    'Brandio - Brand Deal Tracker, Creator CRM and Sponsorship Management Workspace'
  ],
  '/features': [
    'Creator Brand Deal Tracker, Media Kit & Sponsorship CRM Features | Brandio',
    'Explore Brandio features: brand deal pipeline, deliverable deadlines, AI contract & brief analyzer, overdue payment alerts, sponsorship rate calculator, deal ROI, creator media kit, and inbound brand inbox.',
    [
      'brand deal management features',
      'AI contract analyzer for creators',
      'influencer rate card calculator',
      'creator media kit generator',
      'work with me brief form',
      'brand deal deliverables tracker',
      'usage rights tracker',
      'creator deal ROI and hourly rate',
      'influencer brand CRM',
      'creator tax reserve and cashflow ledger',
      'creator portfolio showcase',
      'PDF analytics report for creators',
      'UGC workflow management tool',
      'Brandio features'
    ].join(', '),
    'Brandio features for brand deals, contracts, deliverables, rate intelligence, media kits and payments'
  ],
  '/payment': [
    'Brandio Pricing - Creator Brand Deal & Sponsorship Tracker Plans',
    'Compare Brandio Free and Pro monthly, quarterly, and yearly plans in INR and USD. Start free on your first brand deal with full access to Media Kit, Rate Intelligence, and AI Deal Analyzer.',
    [
      'Brandio pricing',
      'brand deal tracker pricing',
      'creator CRM pricing',
      'influencer management software plans',
      'affordable creator business tool',
      'UGC creator software India pricing',
      'sponsorship tracker free trial',
      'Brandio Pro monthly quarterly yearly'
    ].join(', '),
    'Brandio Pro pricing plans for creators, influencers and UGC specialists'
  ],
  '/faq': [
    'Brandio FAQ - Brand Deal Tracking, Creator CRM, Media Kit & Payments',
    'Get answers on Brandio free and Pro plans, AI Deal Analyzer, creator media kit links, inbound brand inquiries, CSV/PDF accountant exports, auto-renewals, and data privacy.',
    [
      'Brandio FAQ',
      'how to track brand deals',
      'creator sponsorship workflow help',
      'AI contract analyzer for influencers',
      'creator media kit link setup',
      'export brand deal reports for accountant',
      'Brandio subscription and cancellation',
      'creator payment tracking FAQ'
    ].join(', '),
    'Brandio FAQ - Answers about creator brand deals, plans, media kits and workflows'
  ],
  '/about': [
    'About Brandio - Sponsorship Management & Business OS for Creators',
    'Learn why we built Brandio to replace messy spreadsheets and scattered DMs for content creators, UGC specialists, influencers, and talent managers worldwide.',
    [
      'about Brandio',
      'creator economy business OS',
      'built for content creators',
      'sponsorship operations platform',
      'influencer workflow software',
      'UGC creator management platform',
      'creator finance and deal tracking'
    ].join(', '),
    'About Brandio - The Business OS built for modern creators and brand partnerships'
  ],
  '/contact': [
    'Contact Brandio - Creator Support, Billing & Partnership Help',
    'Reach the Brandio team at support@brandio.world for account help, billing questions, feature requests, creator onboarding, and partnership inquiries.',
    [
      'contact Brandio',
      'Brandio support',
      'support@brandio.world',
      'creator CRM customer support',
      'Brandio billing help'
    ].join(', '),
    'Contact Brandio creator support and product team'
  ],
  '/privacy': [
    'Privacy Policy | Brandio',
    'Read how Brandio collects, protects, and manages creator account data, contracts, brand deal records, and collaboration details.',
    'Brandio privacy policy, creator data protection, account deletion, GDPR',
    'Brandio Privacy Policy'
  ],
  '/terms': [
    'Terms and Conditions | Brandio',
    'Read the Brandio terms of service covering creator accounts, Pro subscriptions, billing, cancellations, and acceptable use.',
    'Brandio terms and conditions, terms of service, subscription policy',
    'Brandio Terms and Conditions'
  ]
};

export const SITEMAP_META = {
  '/': { changefreq: 'weekly', priority: '1.0' },
  '/features': { changefreq: 'weekly', priority: '0.9' },
  '/payment': { changefreq: 'weekly', priority: '0.8' },
  '/faq': { changefreq: 'monthly', priority: '0.8' },
  '/about': { changefreq: 'monthly', priority: '0.7' },
  '/contact': { changefreq: 'monthly', priority: '0.6' },
  '/privacy': { changefreq: 'yearly', priority: '0.4' },
  '/terms': { changefreq: 'yearly', priority: '0.4' }
};

const FAQ_SCHEMA_ITEMS = [
  {
    q: 'Who is Brandio built for?',
    a: 'Brandio is built for creators, influencers, UGC specialists, and talent managers who collaborate with brands and want contracts, deliverables, invoices, and analytics in one precision workspace.'
  },
  {
    q: 'Can I use my account everywhere?',
    a: 'Yes. Your deals, deliverables, contracts, brands, media kit, and analytics stay live and synced whenever you sign in.'
  },
  {
    q: 'What is included in the free plan?',
    a: 'Start free on your first brand deal with access to Contract Analyzer, Rate Intelligence, PDF exports, and Media Kit. Upgrading removes deal limits when your pipeline scales.'
  },
  {
    q: 'How do Pro plans, auto-renew, and cancellations work?',
    a: 'Pro removes the deal limit and bills monthly, quarterly, or yearly in your local currency. You can toggle auto-renew off or cancel your subscription anytime from Billing while keeping Pro access until the end of your paid period.'
  },
  {
    q: 'How are payments secured?',
    a: 'All checkouts use encrypted payment processing. Brandio never stores your card or banking details.'
  },
  {
    q: 'How does AI Deal Analyzer work?',
    a: 'Paste brief text or upload a PDF or DOCX contract inside Deal Analyzer. Brandio extracts deliverables, payment windows, usage rights, exclusivity clauses, and potential risks before you sign.'
  },
  {
    q: 'Can I export reports for my accountant or manager?',
    a: 'Yes. Open Analytics anytime to download an executive multi-section PDF report or a full deals CSV spreadsheet.'
  },
  {
    q: 'How do brands send me inbound inquiries?',
    a: 'Enable your Public Media Kit to publish your custom brandio.world link. Brands submit their contact details and campaign scope directly into your Inbox with instant alerts.'
  },
  {
    q: 'Can I delete my account and data?',
    a: 'Yes. You can permanently delete your account and all associated deals, contracts, portfolio items, and inquiries anytime from Studio -> Delete Account.'
  },
  {
    q: 'How do I reach support?',
    a: 'Email support@brandio.world during our support hours (Mon - Sat, 09:00 - 18:00 UTC) and our team will assist you.'
  }
];

const FEATURE_LIST = [
  'Brand Deal Pipeline and Sponsorship CRM',
  'Deliverable Deadlines and Approval Tracking',
  'Payment Tracking and Overdue Invoice Alerts',
  'Contract Vault with Usage Rights and Exclusivity Tracking',
  'AI Deal and Contract Analyzer for PDF and DOCX Briefs',
  'Public Creator Media Kit Builder',
  'Work With Me Inbound Brand Brief Form and Inbox',
  'Sponsorship Rate Intelligence Calculator',
  'Deal ROI, Expenses and Effective Hourly Rate Tracking',
  'Creator Cashflow and Tax Reserve Ledger',
  'Proof-of-Work Creator Portfolio Showcase',
  'Executive PDF and CSV Reports for Accountants and Managers'
];

const PLAN_OFFERS = [
  {
    '@type': 'Offer',
    name: 'Brandio Free Starter',
    price: '0',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    description: 'Start free with one lifetime brand deal and full access to Media Kit, Rate Intelligence, and AI Deal Analyzer.'
  },
  {
    '@type': 'Offer',
    name: 'Brandio Pro Monthly (USD)',
    price: '9',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/payment`
  },
  {
    '@type': 'Offer',
    name: 'Brandio Pro Quarterly (USD)',
    price: '25',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/payment`
  },
  {
    '@type': 'Offer',
    name: 'Brandio Pro Yearly (USD)',
    price: '89',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/payment`
  },
  {
    '@type': 'Offer',
    name: 'Brandio Pro Monthly (INR)',
    price: '499',
    priceCurrency: 'INR',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/payment`
  },
  {
    '@type': 'Offer',
    name: 'Brandio Pro Quarterly (INR)',
    price: '1199',
    priceCurrency: 'INR',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/payment`
  },
  {
    '@type': 'Offer',
    name: 'Brandio Pro Yearly (INR)',
    price: '4999',
    priceCurrency: 'INR',
    availability: 'https://schema.org/InStock',
    url: `${SITE_URL}/payment`
  }
];

export const normalizePath = value => value.split(/[?#]/)[0].replace(/\/+$/, '') || '/';

export function getPageSeo(pathname) {
  const path = normalizePath(pathname);
  const page = PUBLIC_PAGES[path];
  const profileCandidate = /^\/[^/]+$/.test(path) && !PRIVATE_PATHS.includes(path);
  const title = page?.[0] || 'Brandio - Creator Workspace';
  const description = page?.[1] || 'Manage your creator brand deals, deliverables, contracts, and payments in Brandio.';
  const keywords = page?.[2] || CORE_KEYWORDS.join(', ');
  const imageAlt = page?.[3] || 'Brandio - brand deal tracker, creator CRM, contracts, deliverables and payments';
  const canonical = SITE_URL + path;
  const graph = [];

  if (page) {
    graph.push(
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Brandio',
        alternateName: 'Brandio Business OS',
        url: `${SITE_URL}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}${ICONS['512']}`,
          width: 512,
          height: 512
        },
        description: 'Brand deal tracker, sponsorship management platform, and creator CRM built for content creators, influencers, and UGC specialists.',
        email: 'support@brandio.world',
        contactPoint: {
          '@type': 'ContactPoint',
          email: 'support@brandio.world',
          contactType: 'customer support',
          availableLanguage: ['English']
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: 'Brandio',
        alternateName: 'Brandio Creator CRM',
        url: `${SITE_URL}/`,
        description: 'Manage brand deals, sponsorships, deliverables, contracts, media kits, and creator payments in one workspace.',
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en'
      },
      {
        '@type':
          path === '/about'
            ? 'AboutPage'
            : path === '/contact'
              ? 'ContactPage'
              : path === '/faq'
                ? 'FAQPage'
                : 'WebPage',
        '@id': `${canonical}#webpage`,
        name: title,
        description,
        url: canonical,
        inLanguage: 'en',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#software` }
      }
    );

    if (path !== '/') {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Brandio', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: title.split(' - ')[0].split(' | ')[0], item: canonical }
        ]
      });
    }

    if (path === '/' || path === '/features' || path === '/payment') {
      graph.push({
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/#software`,
        name: 'Brandio',
        alternateName: 'Brandio Creator Brand Deal Tracker',
        url: `${SITE_URL}/`,
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Creator CRM & Brand Deal Management',
        operatingSystem: 'Web, iOS, Android',
        isAccessibleForFree: true,
        description,
        keywords,
        featureList: FEATURE_LIST,
        audience: {
          '@type': 'Audience',
          audienceType: 'Content Creators, YouTubers, Instagram Creators, TikTokers, UGC Creators, Influencers, Talent Managers'
        },
        offers: PLAN_OFFERS,
        publisher: { '@id': `${SITE_URL}/#organization` }
      });
    }

    if (path === '/features') {
      graph.push({
        '@type': 'ItemList',
        name: 'Brandio Creator Business Features',
        itemListElement: FEATURE_LIST.map((name, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name
        }))
      });
    }

    if (path === '/faq') {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: FAQ_SCHEMA_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a
          }
        }))
      });
    }
  }

  return {
    path,
    title,
    description,
    keywords,
    imageAlt,
    canonical,
    indexable: Boolean(page),
    robots: page || profileCandidate ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow',
    image: `${SITE_URL}/og-image.png`,
    structuredData: { '@context': 'https://schema.org', '@graph': graph }
  };
}
