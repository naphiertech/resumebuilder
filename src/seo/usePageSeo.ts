import { useEffect } from 'react';
import { SITE_CONFIG } from './siteConfig';
import { getAllStructuredData } from './structuredData';

export type PageViewType = 'landing' | 'editor' | 'not-found';

/**
 * Hook to dynamically manage SEO tags, robots directives, Open Graph, and Structured Data.
 * Enforces strict 'noindex, nofollow' when viewing the private editor workspace.
 */
export function usePageSeo(view: PageViewType) {
  useEffect(() => {
    // 1. Update Title
    if (view === 'editor') {
      document.title = SITE_CONFIG.editorTitle;
    } else if (view === 'not-found') {
      document.title = SITE_CONFIG.notFoundTitle;
    } else {
      document.title = SITE_CONFIG.appTitle;
    }

    // Helper to set or create meta tags
    const setMetaTag = (name: string, content: string, isProperty = false) => {
      const attribute = isProperty ? 'property' : 'name';
      let tag = document.querySelector(`meta[${attribute}="${name}"]`) as HTMLMetaElement | null;
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, name);
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    // Helper to set or create link tags
    const setLinkTag = (rel: string, href: string) => {
      let tag = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!tag) {
        tag = document.createElement('link');
        tag.rel = rel;
        document.head.appendChild(tag);
      }
      tag.href = href;
    };

    // 2. Manage Robots Directive (Public Index vs Private Editor / 404)
    if (view === 'editor' || view === 'not-found') {
      // Strictly prevent indexing of private editor workspace and 404 routes
      setMetaTag('robots', 'noindex, nofollow, noarchive');
      setMetaTag('googlebot', 'noindex, nofollow, noarchive');
    } else {
      // Allow indexing of public landing page
      setMetaTag('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
      setMetaTag('googlebot', 'index, follow');
    }

    // 3. Set Canonical URL (Always point to canonical origin without private hashes)
    setLinkTag('canonical', `${SITE_CONFIG.siteUrl}/`);

    // 4. Update Meta Description
    setMetaTag('description', SITE_CONFIG.description);
    setMetaTag('keywords', SITE_CONFIG.keywords);
    setMetaTag('author', SITE_CONFIG.author);

    // 5. Open Graph Meta Tags
    setMetaTag('og:site_name', SITE_CONFIG.siteName, true);
    setMetaTag('og:type', 'website', true);
    setMetaTag('og:title', SITE_CONFIG.appTitle, true);
    setMetaTag('og:description', SITE_CONFIG.description, true);
    setMetaTag('og:url', `${SITE_CONFIG.siteUrl}/`, true);
    setMetaTag('og:image', `${SITE_CONFIG.siteUrl}${SITE_CONFIG.ogImage}`, true);
    setMetaTag('og:image:alt', SITE_CONFIG.ogImageAlt, true);
    setMetaTag('og:locale', SITE_CONFIG.locale, true);

    // 6. Twitter / X Card Meta Tags
    setMetaTag('twitter:card', SITE_CONFIG.twitterCard);
    setMetaTag('twitter:title', SITE_CONFIG.appTitle);
    setMetaTag('twitter:description', SITE_CONFIG.description);
    setMetaTag('twitter:image', `${SITE_CONFIG.siteUrl}${SITE_CONFIG.ogImage}`);
    setMetaTag('twitter:image:alt', SITE_CONFIG.ogImageAlt);

    // 7. Inject / Update Schema.org JSON-LD Structured Data for Landing Page
    const JSON_LD_ID = 'naphix-structured-data';
    let scriptTag = document.getElementById(JSON_LD_ID) as HTMLScriptElement | null;

    if (view === 'landing') {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = JSON_LD_ID;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(getAllStructuredData());
    } else {
      // Remove structured data when in editor to keep editor state clean
      if (scriptTag) {
        scriptTag.remove();
      }
    }
  }, [view]);
}
