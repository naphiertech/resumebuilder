# Architecture Decision Records (ADRs)

This document records the major architectural decisions made during the design and evolution of the Resume Builder application.

---

# Decision 001: Client-Side State Management & LocalStorage Persistence over Central Database

**Date**: 2026-08-14  
**Status**: Accepted  

### Context
Users require a fast, distraction-free resume drafting experience without being forced to create accounts, submit payment information, or wait on network roundtrips for every keystroke. Additionally, resumes contain sensitive personal contact information, employment history, and addresses.

### Decision
Implement state management entirely on the client side using **Zustand** with synchronous `localStorage` persistence and an in-memory 50-step undo/redo history stack.

### Reason
- Eliminates the need for backend database infrastructure, authentication systems, session management, and server hosting costs.
- Provides total privacy: personal data never leaves the user's browser during standard editing.
- Enables offline editing capabilities.

### Alternatives
- **Cloud Database (Supabase / Firebase / PostgreSQL)**: Requires authentication, introduces latency on keystrokes, increases hosting overhead, and creates data liability/privacy compliance concerns.

### Consequences
- **Pros**: Zero database latency, 100% privacy, zero hosting database costs, instant autosave.
- **Cons**: Data is tied to the specific browser and device unless exported to JSON/file.

---

# Decision 002: Dual Native Document Export (React-PDF & docx) over HTML-to-Canvas Conversion

**Date**: 2026-08-14  
**Status**: Accepted  

### Context
Users need to export their resumes to both PDF (for submission) and Microsoft Word (for recruiter editing). Common web approaches use `html2canvas` or `puppeteer` to snapshot the webpage into a PDF, which results in blurry raster images and unselectable text that fails ATS parser extraction.

### Decision
Build two distinct native document compilers:
1. **`@react-pdf/renderer`** to assemble true vector PDFs with embedded Garamond typography and selectable text.
2. **`docx`** to generate valid OpenXML Word documents with native tab stops, paragraph styles, and bullet indents.

### Reason
- Vector PDFs are crisp at any zoom level and preserve selectable text strings required by automated Applicant Tracking Systems (ATS).
- Native Word `.docx` output produces clean, editable Word paragraphs rather than corrupted converted tables.

### Alternatives
- **`html2canvas` / `jsPDF`**: Produces blurry raster images where text cannot be selected or parsed by ATS systems.
- **Headless Chrome / Puppeteer**: Requires a heavyweight backend rendering cluster with high latency and server costs.

### Consequences
- **Pros**: True vector quality, 100% ATS compliance, editable Word documents, zero server rendering costs.
- **Cons**: Template styling must be maintained across three targets (HTML/CSS, React-PDF, and `docx`).

---

# Decision 003: 10-Stage Deterministic Parser for Universal Importer over Cloud LLM Parsing

**Date**: 2026-08-15  
**Status**: Accepted  

### Context
Users wanted the ability to import existing resumes in PDF and Word DOCX formats. While sending raw PDF text to an LLM like Gemini or OpenAI is simple, it compromises user privacy, consumes API quota, introduces network latency, and produces non-deterministic hallucinations.

### Decision
Develop a **10-stage deterministic client-side parsing engine** combining `pdfjs-dist`, `mammoth`, spatial column layout analyzers, a 50+ alias semantic section registry, date normalizers, and a 4-factor confidence scoring engine.

### Reason
- Completely preserves user privacy (uploaded files never leave the browser).
- Operates offline and incurs zero API token costs.
- Provides consistent, reproducible parsing with objective confidence metrics.

### Alternatives
- **Cloud LLM Extraction (OpenAI / Claude / Gemini API)**: Incurs token costs per upload, sends full resume PII to external cloud servers, and has variable latency.
- **Simple Regex Extraction**: Too brittle for varied two-column, multi-column, and custom section layouts.

### Consequences
- **Pros**: 100% private, instant execution, zero API costs, resilient across varied layouts.
- **Cons**: Requires extensive rule-based heuristics and automated corpus regression testing.

---

# Decision 004: Server-Side Proxied AI Integration with Defensive Rate Limiting & Concurrency Locks

**Date**: 2026-08-16  
**Status**: Accepted  

### Context
The AI Job Match feature requires calling Google's Gemini API. Directly calling Google's API from the browser would expose the developer's `GEMINI_API_KEY` to public extraction and allow abusive users to rapidly exhaust API quotas.

### Decision
Route all Job Match requests through a server-side proxy middleware (`/api/job-match`) equipped with:
- Strict IP concurrency guards.
- Sliding window and daily rate limiters (3 reqs / 10 min, 10 reqs / 24h).
- Input boundary validation and token-bomb normalizers.
- SHA-256 cryptographic request fingerprinting with a 5-minute in-memory cache.
- Upstream quota circuit breaker with automatic cooldowns.

### Reason
- Completely isolates the API key on the server.
- Prevents quota exhaustion from script-based scraping or accidental spamming.
- Serves repeat analyses instantly from cache without consuming AI tokens.

### Alternatives
- **Client-Side Direct API Calls**: Leaks secret API keys in the browser bundle.
- **Third-Party Rate Limiting Services (Cloudflare / Kong)**: Adds external infrastructure complexity; in-memory middleware is self-contained and zero-cost.

### Consequences
- **Pros**: Secure key isolation, robust quota defense, zero-latency cache hits, user-friendly 429 countdowns.
- **Cons**: Requires server runtime (Vite middleware / serverless function) rather than pure static file hosting.

---

# Decision 005: Model Selection: Pinned `gemini-3.5-flash` with Token & Circuit-Breaker Bounds

**Date**: 2026-08-16  
**Status**: Accepted  

### Context
Earlier experimental setups queried `gemini-2.5-flash`, which Google AI Studio deprecated for new API keys with HTTP 404 errors. Additionally, unbounded token responses risk high quota consumption or mid-JSON truncations.

### Decision
Explicitly pin the server-side model configuration to **`gemini-3.5-flash`** with support for `gemini-3.5-flash-lite`, set `temperature: 0.2`, bound `maxOutputTokens: 4096`, and enforce structured JSON response schemas.

### Reason
- `gemini-3.5-flash` is currently the active, high-throughput flash model on Google AI Studio with native support for structured JSON schemas and low latency.
- 4096 tokens provide sufficient space for detailed resume gap analyses without truncation while preventing runaway costs.

### Alternatives
- **`gemini-3.7-flash`**: Preview / higher-tier model with stricter rate limits on free-tier quotas.
- **`gemini-flash-latest` (dynamic alias)**: Unpredictable upstream model switching can introduce breaking schema changes.

### Consequences
- **Pros**: High performance, strict deterministic schema output, stable upstream availability.
- **Cons**: Must be monitored if Google introduces future model generations.

---

# Decision 006: Centralized Route-Based SEO Architecture with Editor Noindex Protection

**Date**: 2026-08-16  
**Status**: Accepted  

### Context
The marketing landing page must be discoverable on Google Search for keywords like "free resume builder", "live preview resume", and "ATS friendly resume", while the interactive editor workspace containing private user resume data must never be indexed.

### Decision
Implement a centralized SEO configuration (`src/seo/siteConfig.ts`) combined with a dynamic React hook (`usePageSeo`):
- Landing page receives `index, follow`, canonical links, Open Graph tags, and Schema.org JSON-LD (`WebApplication`, `WebSite`, `FAQPage`).
- Editor workspace dynamically receives `noindex, nofollow, noarchive`.
- Static `robots.txt` and `sitemap.xml` are generated at build time.

### Reason
- Prevents search engines from scraping or caching private user resume content.
- Maximizes public search visibility without keyword stuffing or manual meta tag scattering.

### Alternatives
- **Global `noindex`**: Makes the entire product undiscoverable on search engines.
- **Static Meta Tags Only**: Fails to apply `noindex` when users transition from landing page to editor in a single-page app.

### Consequences
- **Pros**: Public discoverability for landing page, complete privacy protection for the editor workspace, valid structured data.
- **Cons**: Canonical domain must be updated if the production URL changes (handled via `VITE_SITE_URL`).
