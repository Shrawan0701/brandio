import { ICONS } from './icons.js';

export const SITE_URL = 'https://www.brandio.world';
export const PRIVATE_PATHS = ['/login', '/register', '/upgrade', '/forgot-password', '/reset-password', '/dashboard', '/deals', '/pricing', '/analytics', '/deliverables', '/deal-analyzer', '/rates', '/brands', '/money', '/inbound', '/portfolio', '/media-kit', '/contracts', '/intelligence', '/roi', '/profile', '/billing'];
export const PUBLIC_PAGES = {
  '/': ['Brandio - Brand Deals and Payments for Creators', 'Manage brand deals, contracts, deliverables, payments, and your creator portfolio in one Brandio workspace.'],
  '/features': ['Creator Brand Deal Management Features | Brandio', 'Explore Brandio tools for brand deals, deliverables, contracts, payment tracking, creator portfolios, media kits, and inbound opportunities.'],
  '/payment': ['Brandio Pricing - Plans for Creators & Influencers', 'Compare Brandio Pro monthly, quarterly, and yearly plans. Start with one lifetime free brand deal and access every feature.'],
  '/faq': ['Brandio FAQ - Creator Deals, Plans and Payments', 'Answers about Brandio plans, brand collaborations, payment processing, creator workflows, and customer support.'],
  '/about': ['About Brandio - The Business OS for Creators', 'Learn how Brandio helps creators, influencers, and freelancers organize brand collaborations, deliverables, contracts, and payments.'],
  '/contact': ['Contact Brandio - Creator Support and Product Help', 'Contact Brandio for account help, billing questions, product feedback, and creator workflow support at support@brandio.world.'],
  '/privacy': ['Privacy Policy | Brandio', 'Read how Brandio collects, uses, and protects account and collaboration information, and how to contact us about privacy.'],
  '/terms': ['Terms and Conditions | Brandio', 'Read the terms for using Brandio, including accounts, subscriptions, acceptable use, and creator collaboration services.'],
};

export const normalizePath = value => value.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
export function getPageSeo(pathname) {
  const path = normalizePath(pathname);
  const page = PUBLIC_PAGES[path];
  const profileCandidate = /^\/[^/]+$/.test(path) && !PRIVATE_PATHS.includes(path);
  const title = page?.[0] || 'Brandio - Creator Workspace';
  const description = page?.[1] || 'Manage your creator workspace in Brandio.';
  const canonical = SITE_URL + path;
  const graph = [];
  if (page) {
    graph.push(
      { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Brandio', url: `${SITE_URL}/`, logo: `${SITE_URL}${ICONS['512']}`, email: 'support@brandio.world' },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'Brandio', url: `${SITE_URL}/`, publisher: { '@id': `${SITE_URL}/#organization` }, inLanguage: 'en' },
      { '@type': path === '/about' ? 'AboutPage' : path === '/contact' ? 'ContactPage' : 'WebPage', '@id': `${canonical}#webpage`, name: title, description, url: canonical, isPartOf: { '@id': `${SITE_URL}/#website` } },
    );
    if (path !== '/') graph.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Brandio', item: `${SITE_URL}/` }, { '@type': 'ListItem', position: 2, name: title.split(' - ')[0].split(' | ')[0], item: canonical }] });
    if (path === '/') graph.push({ '@type': 'WebApplication', name: 'Brandio', url: `${SITE_URL}/`, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', isAccessibleForFree: true, description, publisher: { '@id': `${SITE_URL}/#organization` } });
  }
  return { path, title, description, canonical, indexable: Boolean(page), robots: page || profileCandidate ? 'index, follow, max-image-preview:large' : 'noindex, follow', image: `${SITE_URL}/og-image.png`, structuredData: { '@context': 'https://schema.org', '@graph': graph } };
}
