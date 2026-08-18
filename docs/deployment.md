# Deployment & Hosting Guide

This document details the build pipeline, deployment architecture, and hosting configuration for the Resume Builder application.

---

## 1. Production Hosting & Architecture

The application is deployed on **Netlify** at [https://naphix-resume.netlify.app/](https://naphix-resume.netlify.app/).

```text
[ Git Push to Main ]
         │
         ▼
[ CI/CD Build Pipeline (Netlify / Node) ]
         │
         ├──► Runs Typecheck (`tsc`)
         ├──► Bundles SPA via Vite (`vite build`)
         └──► Copies Static Assets (robots.txt, sitemap.xml)
         │
         ▼
[ Production Distribution (`dist/`) ]
         │
         ├──► Static Assets on Global CDN (HTML, JS, CSS, Images, Robots, Sitemap)
         └──► Node.js / Serverless API Endpoint (`/api/job-match`)
```

---

## 2. Build Pipeline

The production build process is executed via:
```bash
npm run build
```

This command runs:
1. `tsc`: Validates TypeScript types across the entire project with strict checks.
2. `vite build`: Compiles, minifies, and tree-shakes client JavaScript and CSS into `dist/`.
3. Static assets in `public/` (`robots.txt`, `sitemap.xml`, showcase images) are copied directly to `dist/`.

### Production Output Structure (`dist/`)
```text
dist/
├── assets/
│   ├── index-[hash].js       # Minified React SPA bundle
│   └── index-[hash].css      # Compiled Tailwind CSS
├── landing/screenshots/      # Public showcase images for landing page & OG previews
├── index.html                # Pre-rendered HTML with full SEO metadata & JSON-LD
├── robots.txt                # Search crawler rules (Allow /, Disallow /api/ & /editor)
└── sitemap.xml               # Canonical XML sitemap
```

---

## 3. Environment Variables Configuration

Set the following environment variables in your hosting provider's dashboard:

| Variable | Description | Example / Default | Required in Production |
| :--- | :--- | :--- | :---: |
| `VITE_SITE_URL` | Canonical origin used for `<link rel="canonical">`, Open Graph URLs, and `sitemap.xml`. | `https://naphix-resume.netlify.app` | **Yes** |
| `GEMINI_API_KEY` | Google Gemini API secret key used server-side for the Job Match feature. | `AIzaSy...` | **Yes (for AI Job Match)** |
| `GEMINI_MODEL` | Pinned Gemini model identifier. | `gemini-3.5-flash` | No (Defaults to `gemini-3.5-flash`) |

> [!CAUTION]
> Never prefix `GEMINI_API_KEY` with `VITE_`! Vite automatically bundles any variable starting with `VITE_` into client-side JavaScript, which would expose your secret key to public visitors.

---

## 4. Production API Routing Configuration

- In development and preview modes (`npm run dev`, `npm run preview`), the `/api/job-match` endpoint is handled by Vite's Connect middleware plugin (`vite.config.ts`).
- In static hosting environments (e.g., Netlify, Vercel), route rewrites can direct `/api/job-match` to a serverless function wrapping `server/jobMatchApiHandler.ts` or a standalone Node proxy server.

### Single Page Application (SPA) Fallback
For client-side routing (`/` and `/editor`), configure your host to serve `index.html` on 404s.

For Netlify, a `_redirects` file in `public/`:
```text
/api/*  /.netlify/functions/:splat  200
/*      /index.html                 200
```

---

## 5. Pre-Deployment Verification Checklist

Before pushing changes to production:
- [ ] Run `npm run build` and ensure 0 TypeScript errors.
- [ ] Run `npx tsx scripts/test_seo.ts` to verify canonical URLs, meta tags, and structured data.
- [ ] Run `npx tsx scripts/test_job_match_security.ts` to ensure rate limiting and input sanitization policies are intact.
- [ ] Run `npx tsx scripts/test_universal_importer_comprehensive.ts` to confirm parser regression safety.
- [ ] Confirm no secrets or personal test data exist in public documentation or SEO metadata.
