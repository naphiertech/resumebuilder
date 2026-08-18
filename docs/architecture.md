# System Architecture

This document provides a comprehensive technical breakdown of the architecture, subsystems, data flow, state management, and security boundaries of the Resume Builder application.

---

## 1. High-Level Architectural Overview

The application is built as a **hybrid client-first Single-Page Application (SPA)** with an integrated **server-side security proxy**:

1. **Client-Side Core (SPA)**: All resume drafting, form manipulation, live A4 preview rendering, drag-and-drop reordering, PDF/Word document generation, and resume importing execute entirely within the user's browser runtime.
2. **Server-Side Security Layer**: A dedicated backend pipeline handles external communication with the Google Gemini API for the Job Match feature, enforcing IP rate limiting, payload validation, token-bomb protection, cryptographic caching, and circuit breaking.
3. **Zero-Database Storage Model**: User resume data is never stored on a centralized database. Resumes are persisted locally in the browser's `localStorage`, providing privacy and offline capability.

```text
+-----------------------------------------------------------------------------------+
|                                  BROWSER CLIENT                                    |
|                                                                                   |
|  +--------------------------+  +------------------------+  +-------------------+  |
|  |     Landing & SEO        |  |    Resume Workspace    |  | Universal Importer|  |
|  | (Public Indexable Route) |  | (Private Editor Route) |  |  (PDF / DOCX)     |  |
|  +--------------------------+  +------------------------+  +-------------------+  |
|               |                             |                         |           |
|               |                             v                         v           |
|               |                +-----------------------------------------------+  |
|               |                |             Zustand State Store               |  |
|               |                |   - Resume Data & Custom Sections             |  |
|               |                |   - Drag & Drop Section Order                 |  |
|               |                |   - Undo / Redo History Stack                 |  |
|               |                |   - LocalStorage Sync Engine                  |  |
|               |                +-----------------------------------------------+  |
|               |                             |                         |           |
|               v                             v                         v           |
|  +--------------------------+  +------------------------+  +-------------------+  |
|  |     SEO Tag Syncer       |  |  Live A4 Canvas & Zoom |  | Export Engine     |  |
|  | (usePageSeo, JSON-LD)    |  |  (Garamond Proportions)|  | (PDF & Word DOCX) |  |
|  +--------------------------+  +------------------------+  +-------------------+  |
|                                             |                                     |
|                                             v                                     |
|                               +---------------------------+                       |
|                               |   Job Match Modal Client  |                       |
|                               +---------------------------+                       |
+---------------------------------------------|-------------------------------------+
                                              | POST /api/job-match
                                              v
+-----------------------------------------------------------------------------------+
|                        BACKEND API & SECURITY MIDDLEWARE                          |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  |                          HTTP Security Pipeline                             |  |
|  |  1. Request ID Generation & Diagnostic Safe Logging                         |  |
|  |  2. IP Concurrency Guard (Blocks parallel requests from same client)        |  |
|  |  3. IP Rate Limiter (3 reqs / 10 min window, 10 reqs / 24h daily quota)     |  |
|  |  4. Circuit Breaker (Auto-cooldown on upstream Google 429 quota exhaustion) |  |
|  |  5. Payload Boundary Validator & Token-Bomb Normalizer                     |  |
|  |  6. SHA-256 Request Fingerprinting & TTL Response Cache                     |  |
|  +-----------------------------------------------------------------------------+  |
|                                              | (Cache Miss)                       |
|                                              v                                    |
|  +-----------------------------------------------------------------------------+  |
|  |                         Gemini AI Service Client                            |  |
|  |  - Model: gemini-3.5-flash (Pinned server-side)                             |  |
|  |  - Prompt Injection Defense (<UNTRUSTED_CANDIDATE_RESUME> wrappers)         |  |
|  |  - Structured JSON Output Schema & Strict Response Validator                |  |
|  +-----------------------------------------------------------------------------+  |
|                                              |                                    |
+----------------------------------------------|------------------------------------+
                                               v
                                   Google Gemini API Gateway
```

---

## 2. Core Application Layers

### Layer 1: Presentation & Routing Layer
- **Entry Points**: `src/main.tsx` $\rightarrow$ `src/App.tsx`.
- **Client Routing**: A lightweight popstate router manages transition between:
  - `route === 'landing'`: Public marketing and discovery landing page (`src/landing/LandingPage.tsx`).
  - `route === 'editor'`: Private interactive resume editor workspace (`src/components/editor/`).
- **Responsive Workspace**:
  - **Desktop ($\ge$ 1024px)**: Split-screen interface with accordion form editor on the left and live A4 document canvas on the right.
  - **Mobile / Tablet (< 1024px)**: Viewport-aware tab switcher toggling between full-screen editor forms and auto-scaled A4 preview canvas.

### Layer 2: State Management & Persistence Layer
- **Store Architecture**: Built on [Zustand](https://github.com/pmndrs/zustand) (`src/features/resume/store/resumeStore.ts`).
- **Data Model**: Strictly typed data structures (`src/features/resume/types/resume.ts`) encompassing:
  - `personalInfo`: Full name, title, contact details, links.
  - `education`: Institutions, degrees, GPA, date ranges, coursework.
  - `workExperience`: Companies, positions, dates, bullet highlights.
  - `projects`: Project names, roles, technologies, links, bullet points.
  - `activities`: Extracurriculars, leadership roles, contributions.
  - `additional`: Technical skills, languages, certifications.
  - `customSections`: Dynamic dictionary of user-defined sections with custom field schemas.
  - `sectionOrder`: Array of section IDs dictating the global document order.
- **Persistence Engine**: Automatic synchronization with `localStorage` (`localStorage.setItem('resume_data_v1', ...)`).
- **Undo / Redo Stack**: State history tracking with 50-step depth and automated debounce.

### Layer 3: Feature Engines Layer
1. **Universal Resume Importer** (`src/features/importer/`):
   - Client-side extraction via `pdfjs-dist` (PDF text/layout streams) and `mammoth` (DOCX raw XML/HTML).
   - 10-stage deterministic parsing engine featuring layout reconstruction, semantic classification, date normalization, 4-factor confidence scoring, and staged import review before store commit.
2. **Document Exporters** (`src/templates/developer/`):
   - **Vector PDF Exporter** (`pdf/DeveloperPdfDocument.tsx`): Generated via `@react-pdf/renderer` with real font metrics, selectable text, and exact ISO 216 A4 page boundaries.
   - **Native Word DOCX Exporter** (`docx/generateDeveloperDocx.ts`): Generated via `docx` utilizing genuine Word XML paragraph structures, tab-stops, and native bullet levels.
3. **AI Job Match System** (`src/features/jobMatch/` & `server/`):
   - Form for pasting job postings.
   - Server-proxied evaluation against candidate resume with structured recommendations.

### Layer 4: Backend API & Security Layer
- **Server Middleware** (`server/jobMatchApiHandler.ts`):
  - Integrates with Vite dev server and preview server via `server.middlewares` in `vite.config.ts`.
  - Implements defensive security filters before forwarding sanitized payloads to Gemini.
- **Security Utilities** (`server/security/`):
  - `rateLimiter.ts`: In-memory sliding window limiter & concurrent lock guard.
  - `cache.ts`: SHA-256 request digest caching with 5-minute TTL.
  - `circuitBreaker.ts`: Tracks upstream Google 429 quota exhaustion to protect API quotas.
  - `validator.ts`: Strips control characters, normalizes token-bombs, and validates byte boundaries.

### Layer 5: Search Engine Optimization (SEO) Subsystem
- **Central Configuration** (`src/seo/siteConfig.ts`): Centralized production URL, metadata strings, and Open Graph constants.
- **Dynamic Route SEO Hook** (`src/seo/usePageSeo.ts`):
  - Injects `index, follow` and Schema.org JSON-LD (`WebApplication`, `WebSite`, `FAQPage`) on the landing page.
  - Dynamically forces `noindex, nofollow, noarchive` when navigating to the `/editor` workspace to protect user confidentiality.
- **Static Crawling Artifacts**:
  - `public/robots.txt`: Rules for search bots.
  - `public/sitemap.xml`: Canonical homepage sitemap.

---

## 3. Data Flow Diagrams

### Resume Editing & Live Preview Sync Flow

```text
User Keystroke / Action in Editor
               │
               ▼
   Zustand Store Action Dispatch
               │
               ├───► Updates State in Memory
               ├───► Saves to LocalStorage
               └───► Pushes Snapshot to Undo Stack
               │
               ▼
   Reactive State Subscription Triggered
               │
               ▼
   <DeveloperTemplate /> Re-renders
               │
               ▼
   Live A4 Document Canvas Updates in DOM (<A4Document />)
```

### Resume Importer Pipeline Flow

```text
User Drops PDF or DOCX File
               │
               ▼
   Extract Raw Text & Layout Tokens (pdfjs-dist / mammoth)
               │
               ▼
   Resume Document Validation (Rejects invoices, receipts, non-resumes)
               │
               ▼
   Layout & Column Reconstructor (Eliminates multi-column interleaving)
               │
               ▼
   Semantic Section Detector & Content Classifier
               │
               ▼
   Field Mapper & Entity Extractor (Dates, bullets, custom schemas)
               │
               ▼
   4-Factor Confidence Scorer (Completeness, Density, Date, Section)
               │
               ▼
   Staged Importer Review Modal (User reviews & confirms parsed fields)
               │
               ▼
   Zustand Store Commit & Transition to Workspace Editor
```

### AI Job Match Security & Analysis Flow

```text
User Pastes Job Description in JobMatchModal
               │
               ▼
   Client Calls POST /api/job-match
               │
               ▼
   Backend HTTP Pipeline:
     1. Concurrency Guard Check (Rejects simultaneous requests per IP)
     2. Rate Limiter Check (3 / 10m window, 10 / 24h daily quota)
     3. Circuit Breaker Check (Verifies upstream quota health)
     4. Input Normalization & Payload Boundary Validation
     5. SHA-256 Request Fingerprinting
               │
      [Cache Hit?] ───► YES ───► Return Cached Result Instantly (0 AI Tokens)
               │ (NO)
               ▼
   Sanitize Resume (Strip IDs & UI Layout Metadata)
               │
               ▼
   Wrap in <UNTRUSTED_CANDIDATE_RESUME> Prompt Wrapper
               │
               ▼
   Call Google Gemini API (gemini-3.5-flash with JSON Schema)
               │
               ▼
   Validate Output JSON Schema & Cache Result
               │
               ▼
   Return HTTP 200 with Analysis Result to Client Modal
```

---

## 4. Security Boundaries & Privacy Guarantees

| Boundary | Mechanism | Guarantee |
| :--- | :--- | :--- |
| **Resume Data Privacy** | Client-Side Storage | Resume contents never touch a database or cloud backend during editing. |
| **Document Exporting** | Client-Side Generation | PDF and Word files are compiled locally in the browser runtime. |
| **Resume Importing** | In-Browser Parsers | Uploaded PDF/DOCX files are processed in-memory and never uploaded to remote servers. |
| **Job Match Evaluation** | Sanitized Proxy | Only sanitized resume text and job descriptions are sent to Gemini. Internal IDs and layout metadata are stripped. |
| **Prompt Injection** | Prompt Tag Isolation | User content is enclosed within strict untrusted delimiter tags in system instructions. |
| **API Quota Protection** | Multi-Tier Rate Limiting | IP concurrency locks, sliding window limits, daily quotas, caching, and circuit breakers prevent API abuse. |
| **Search Engine Privacy** | Dynamic Robots Directives | The editor workspace enforces `noindex, nofollow` to prevent private user data indexing. |

---

## 5. Technology Stack Mapping

```text
Frontend Framework:   React 18 (TypeScript 5.6)
Build & Bundler:      Vite 6
Styling & CSS:        Tailwind CSS 3.4 + Autoprefixer + PostCSS
State Management:     Zustand 5
Drag and Drop:        @dnd-kit (core, sortable, utilities)
PDF Generation:       @react-pdf/renderer 4
DOCX Generation:      docx 9
Document Parsing:     pdfjs-dist 6 + mammoth 1
AI Integration:       @google/genai (Google Gemini API)
Icons:                lucide-react
Type Validation:      zod 3 + @hookform/resolvers
```
