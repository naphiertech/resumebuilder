import { SITE_CONFIG } from './siteConfig';
import { FAQ_DATA } from '../landing/data/landingContent';

/**
 * Generates Schema.org WebApplication JSON-LD.
 */
export function getWebApplicationStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'CraftCV Resume Builder',
    url: SITE_CONFIG.siteUrl,
    description: SITE_CONFIG.description,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript. Requires HTML5.',
    image: `${SITE_CONFIG.siteUrl}${SITE_CONFIG.ogImage}`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
    featureList: [
      'Real-time synchronized A4 resume live preview',
      'Drag-and-drop resume section reordering',
      'Universal custom sections with custom field schemas',
      'High-resolution ATS-compliant vector PDF export',
      'Native editable Microsoft Word (.docx) export',
      'Client-side universal PDF and DOCX resume importer',
      'AI-powered Job Match analysis with Google Gemini',
      '100% Client-side local privacy with browser storage persistence',
    ],
  };
}

/**
 * Generates Schema.org WebSite JSON-LD.
 */
export function getWebSiteStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.siteName,
    url: SITE_CONFIG.siteUrl,
    description: SITE_CONFIG.description,
    inLanguage: 'en-US',
  };
}

/**
 * Generates Schema.org FAQPage JSON-LD strictly conforming to Google Search guidelines.
 */
export function getFAQStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_DATA.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

/**
 * Combines all structured data for the landing page.
 */
export function getAllStructuredData() {
  return [
    getWebSiteStructuredData(),
    getWebApplicationStructuredData(),
    getFAQStructuredData(),
  ];
}
