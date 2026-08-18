# Application Features

This document provides technical documentation for all implemented features in the Resume Builder application.

---

## 1. Visual Split-Screen Editor with Live A4 Preview

### Purpose
Allows users to edit their resume while immediately viewing the exact typographic and layout output on a standard ISO 216 A4 sheet (210 × 297mm).

### How It Works
- The editor panel renders form accordions for each section.
- Form updates immediately dispatch mutations to the Zustand `resumeStore`.
- The live preview component (`src/components/preview/ResumePreviewContainer.tsx`) consumes the store reactively and renders the resume template inside a proportional A4 canvas container (`src/components/preview/A4Document.tsx`).
- Typography is standardized on **EB Garamond** with calibrated line heights, letter spacing, and divider rules.

### Main Workflow
1. User enters personal info, education, work experience, projects, skills, or custom sections.
2. Changes update the DOM canvas within the same animation frame.
3. User can adjust zoom level (Fit to Screen, 75%, 100%, 125%) or open the distraction-free **Focus Mode** preview overlay.

### Key Modules
- [`src/components/editor/EditorWorkspace.tsx`](../src/components/editor/EditorWorkspace.tsx): Main editor accordion list.
- [`src/components/preview/ResumePreviewContainer.tsx`](../src/components/preview/ResumePreviewContainer.tsx): Canvas wrapper and zoom manager.
- [`src/components/preview/A4Document.tsx`](../src/components/preview/A4Document.tsx): A4 dimension and scaling controller.
- [`src/templates/developer/DeveloperTemplate.tsx`](../src/templates/developer/DeveloperTemplate.tsx): Live HTML/CSS resume template renderer.

---

## 2. Universal Custom Sections & Drag-and-Drop Reordering

### Purpose
Enables users to customize section order and add non-standard resume sections (*Awards, Certifications, Publications, Volunteer Experience, Leadership, etc.*) without being constrained by rigid templates.

### How It Works
- Implements `@dnd-kit/core` and `@dnd-kit/sortable` across the section accordion list.
- `sectionOrder` in `resumeStore` acts as the single source of truth for the editor, live preview, PDF export, and Word DOCX export.
- Custom sections support both curated presets with pre-configured field schemas and user-defined schemas (title, subtitle, dates, location, bullet highlights).

### Main Workflow
1. User drags any section header using the grab handle (`GripVertical`).
2. Order recomputes via array moving algorithms and updates `sectionOrder`.
3. To add a custom section, user clicks "+ Add Section", chooses a preset or custom type, and defines the section name.
4. Custom sections can be edited, deleted, hidden, or reordered like native sections.

### Key Modules
- [`src/components/editor/custom/AddSectionModal.tsx`](../src/components/editor/custom/AddSectionModal.tsx): Preset selection and custom section creation modal.
- [`src/components/editor/custom/CustomSectionEditor.tsx`](../src/components/editor/custom/CustomSectionEditor.tsx): Dynamic form generator for custom section entries.
- [`src/features/resume/store/resumeStore.ts`](../src/features/resume/store/resumeStore.ts): `reorderSections`, `addCustomSection`, `removeCustomSection` actions.

---

## 3. Universal Resume Importer (Client-Side Parser)

### Purpose
Allows users to upload existing resumes in **PDF** or **Microsoft Word (.docx)** formats, automatically extracting their data and populating the editor with high accuracy and zero server uploads.

### How It Works
1. **File Ingestion**: Accepts `.pdf`, `.docx`, and `.doc` files via drag-and-drop or file picker.
2. **Text & XML Extraction**: 
   - `pdfjs-dist` extracts text items, X/Y coordinates, font sizes, and layout streams.
   - `mammoth` extracts DOCX raw text and structural paragraphs.
3. **10-Stage Deterministic Parsing Engine**:
   - Reconstructs reading order and multi-column layouts.
   - Validates document type and calculates a 4-factor confidence score (*Completeness, Density, Date Consistency, Section Structure*).
   - Classifies headers, contact details, work history, education, projects, skills, and custom sections.
4. **Staged Visual Review**: Presents an interactive comparison modal allowing the user to review, edit, or reject parsed fields before committing to the editor.

### Key Modules
- [`src/features/importer/resumeImporter.ts`](../src/features/importer/resumeImporter.ts): Master orchestration pipeline.
- [`src/features/importer/extractors/`](../src/features/importer/extractors/): PDF & DOCX text extractors.
- [`src/features/importer/parsers/`](../src/features/importer/parsers/): Layout analyzers, classifier, date parser, and confidence scorer.
- [`src/components/importer/ResumeImportModal.tsx`](../src/components/importer/ResumeImportModal.tsx): Interactive UI for upload, progress, confidence score, and staged review.

---

## 4. AI Job Match Analysis (Gemini Integration)

### Purpose
Evaluates how well a candidate's current resume aligns with a specific job description, calculating an ATS compatibility score and providing actionable suggestions.

### How It Works
1. User pastes a target job posting into the Job Match modal.
2. Frontend dispatches a `POST /api/job-match` request with the sanitized resume payload.
3. Server-side security layer validates input boundaries, checks IP rate limits (3 reqs / 10 min window, 10 reqs / 24h daily quota), checks in-memory SHA-256 cache, and checks circuit breaker state.
4. Server invokes Google's **`gemini-3.5-flash`** model with structured JSON schema constraints.
5. Modal displays match score (0-100%), recommendation badge, demonstrated matches with supporting resume quotes, potential matches, missing requirements, experience gaps, and tailored resume suggestions.

### Key Modules
- [`src/components/jobMatch/JobMatchModal.tsx`](../src/components/jobMatch/JobMatchModal.tsx): UI modal with score gauge, requirement checklists, and quota cooldown timers.
- [`src/features/jobMatch/store/jobMatchStore.ts`](../src/features/jobMatch/store/jobMatchStore.ts): Client state for analysis results, loading status, and cooldown timers.
- [`server/jobMatchApiHandler.ts`](../server/jobMatchApiHandler.ts): HTTP middleware with security filters.
- [`server/jobMatchService.ts`](../server/jobMatchService.ts): Server-side Gemini API client and response validator.

---

## 5. Dual Document Exporters (Vector PDF & Native Word DOCX)

### Purpose
Provides export options for job applications: ATS-compatible vector PDFs and editable Microsoft Word documents with 1:1 visual correspondence.

### How It Works
- **Vector PDF (`@react-pdf/renderer`)**:
  - Renders true vector text, paths, and borders onto exact A4 dimensions (595.28 × 841.89 pt).
  - Embeds authentic Garamond serif fonts.
  - Generates selectable, searchable ATS text.
- **Native Word DOCX (`docx`)**:
  - Compiles authentic Microsoft Word OpenXML structures (`w:p`, `w:r`, `w:tabs`).
  - Implements genuine right-aligned tab stops for date alignment and native bullet indentations.
  - Downloaded directly via `file-saver`.

### Key Modules
- [`src/components/export/ExportModal.tsx`](../src/components/export/ExportModal.tsx): Export format selection and download dialog.
- [`src/templates/developer/pdf/DeveloperPdfDocument.tsx`](../src/templates/developer/pdf/DeveloperPdfDocument.tsx): React-PDF document template.
- [`src/templates/developer/docx/generateDeveloperDocx.ts`](../src/templates/developer/docx/generateDeveloperDocx.ts): Native DOCX builder.

---

## 6. Search Engine Optimization (SEO) & Privacy Engine

### Purpose
Ensures public discoverability of the marketing landing page while keeping private editor routes and user resume data unindexed.

### How It Works
- Injects canonical links, Open Graph metadata, Twitter cards, and Schema.org JSON-LD (`WebApplication`, `WebSite`, `FAQPage`) on the landing page.
- `usePageSeo` hook monitors route state and dynamically switches robots meta tag to `noindex, nofollow, noarchive` when opening `/editor`.
- Static `public/robots.txt` and `public/sitemap.xml` restrict search crawlers from indexing private paths.

### Key Modules
- [`src/seo/siteConfig.ts`](../src/seo/siteConfig.ts): Production domain and metadata definitions.
- [`src/seo/usePageSeo.ts`](../src/seo/usePageSeo.ts): Dynamic route SEO synchronizer.
- [`src/seo/structuredData.ts`](../src/seo/structuredData.ts): Schema.org structured data generators.
