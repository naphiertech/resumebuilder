/**
 * Centralized SEO & Site Configuration.
 * Configured via VITE_SITE_URL with sensible production fallback.
 */

const rawSiteUrl = 
  (typeof process !== 'undefined' && process.env?.VITE_SITE_URL) ||
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SITE_URL) ||
  'https://naphix-resume.netlify.app';

export const SITE_CONFIG = {
  // Base Canonical URL (Can be overridden via VITE_SITE_URL in production environment)
  siteUrl: rawSiteUrl.replace(/\/+$/, ''),
  
  siteName: 'Naphix Resume',
  appTitle: 'Free Resume Builder with Live Preview | Naphix Resume',
  editorTitle: 'Resume Editor | Naphix Resume',
  notFoundTitle: '404 — Page Not Found | Naphix Resume',
  
  description:
    'Create professional, ATS-friendly resumes with a real-time live preview. Import existing PDF or DOCX resumes, customize sections with drag-and-drop ordering, export to vector PDF or native Word, and analyze job match with AI.',
  
  keywords: [
    'free resume builder',
    'online resume maker',
    'resume builder with live preview',
    'ATS friendly resume builder',
    'resume builder PDF',
    'resume builder DOCX',
    'create a professional resume',
    'resume builder for students',
    'resume builder for job seekers',
    'import existing resume',
    'resume builder with AI job matching',
    'custom resume sections',
    'client-side resume editor',
  ].join(', '),

  author: 'Naphier Awalie',
  locale: 'en_US',
  themeColor: '#0a0a0a',
  
  // Open Graph & Social Sharing
  ogImage: '/landing/screenshots/desktop_100_percent_zoom.png',
  ogImageAlt: 'Naphix Resume Builder split-screen editor workspace with synchronized live A4 preview',
  twitterCard: 'summary_large_image',
  
  // Public Indexable Navigation Routes
  publicRoutes: [
    { path: '/', name: 'Home' },
    { path: '/#features', name: 'Features' },
    { path: '/#how-it-works', name: 'How It Works' },
    { path: '/#custom-sections', name: 'Custom Sections' },
    { path: '/#templates', name: 'Templates' },
    { path: '/#pricing', name: 'Pricing' },
    { path: '/#faq', name: 'FAQ' },
  ],
} as const;
