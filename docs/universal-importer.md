# Universal Resume Importer Engine

This document provides a deep technical specification of the **Universal Resume Importer**, a 10-stage deterministic parsing engine that operates 100% client-side in the browser.

---

## 1. Overview & Architectural Goals

The Universal Resume Importer enables users to bring their existing PDF or DOCX resume into the editor without manual re-typing.

### Core Principles
1. **100% Client-Side Privacy**: Uploaded documents never leave the browser runtime. Extraction and parsing occur in Web Workers and client JavaScript.
2. **Deterministic Multi-Stage Pipeline**: Rather than relying on unreliable regex heuristics or expensive external LLMs, the importer runs a 10-stage deterministic pipeline.
3. **Multi-Column Layout Awareness**: Corrects multi-column and sidebar PDF layouts to prevent cross-column text interleaving.
4. **4-Factor Confidence Scoring**: Calculates objective confidence metrics across completeness, density, dates, and structure.
5. **Staged Review Before Mutation**: Users inspect and edit parsed data in an interactive review modal before updating the editor store.

---

## 2. Importer Pipeline Stages

```text
[ File Input (.pdf / .docx) ]
             │
             ▼
  Stage 1: Document Text & Layout Extraction (pdfjs-dist / mammoth)
             │
             ▼
  Stage 2: Document Type Validation (Distinguishes resumes from invoices, certificates, etc.)
             │
             ▼
  Stage 3: Layout Reconstruction (Single-column, multi-column, sidebar detection)
             │
             ▼
  Stage 4: Semantic Section Header Detection (Alias mapping & synonym matching)
             │
             ▼
  Stage 5: Contact & Personal Info Extraction (Email, phone, location, links, name)
             │
             ▼
  Stage 6: Structured Entry Parser (Education, work history, projects, activities)
             │
             ▼
  Stage 7: Date Normalization & Role Status Detection (MM/YYYY ranges, isCurrent flags)
             │
             ▼
  Stage 8: Universal Custom Section Mapping (Unmatched headers -> custom field schemas)
             │
             ▼
  Stage 9: 4-Factor Confidence Scoring (High, Likely, Uncertain, Low classification)
             │
             ▼
  Stage 10: Staged Interactive Review Modal (Preview, edit, and confirm store merge)
```

---

## 3. Detailed Component Breakdown

### Stage 1: Document Extractors
- **PDF Extractor** ([`pdfExtractor.ts`](../src/features/importer/extractors/pdfExtractor.ts)):
  - Utilizes `pdfjs-dist` to parse PDF stream tokens.
  - Extracts text content alongside spatial coordinates (`x`, `y`, `width`, `height`), font families, and font sizes.
  - Preserves vertical line groupings and bounding boxes.
- **DOCX Extractor** ([`docxExtractor.ts`](../src/features/importer/extractors/docxExtractor.ts)):
  - Utilizes `mammoth` to extract structured HTML elements and raw text.
  - Preserves paragraph delimiters, heading tags, and bulleted lists.

### Stage 2: Resume Document Validation
- **Module**: [`resumeDocumentValidator.ts`](../src/features/importer/parsers/resumeDocumentValidator.ts)
- Distinguishes valid resumes from non-resume documents (*Invoices, receipts, research papers, transcripts, assignments, user manuals*).
- Evaluates keyword density against positive resume markers (*education, experience, skills, projects*) vs negative document markers (*invoice, subtotal, tax id, syllabus, homework*).

### Stage 3: Layout Analysis & Reading Order Reconstruction
- **Modules**: [`layoutAnalyzer.ts`](../src/features/importer/parsers/layoutAnalyzer.ts), [`readingOrderReconstructor.ts`](../src/features/importer/parsers/readingOrderReconstructor.ts)
- Calculates column boundaries based on horizontal coordinate histograms.
- Supports:
  - `single-column`: Top-to-bottom reading order.
  - `two-column`: Left-column then right-column flow.
  - `sidebar-left` / `sidebar-right`: Identifies narrow metadata columns and processes them independently to prevent cross-column text interleaving.

### Stage 4 & 5: Semantic Section & Contact Extraction
- **Modules**: [`sectionDetector.ts`](../src/features/importer/parsers/sectionDetector.ts), [`semanticRegistry.ts`](../src/features/importer/parsers/semanticRegistry.ts), [`contentClassifier.ts`](../src/features/importer/parsers/contentClassifier.ts)
- Evaluates headers against a semantic registry containing over 50 section aliases across languages and formats (*e.g., "Professional Experience", "Career History", "Work Background", "Employment"*).
- Extracts name, email, phone numbers, location, LinkedIn URLs, GitHub links, and portfolios.

### Stage 6 & 7: Structured Entities & Date Normalization
- **Modules**: [`fieldMapper.ts`](../src/features/importer/parsers/fieldMapper.ts), [`dateParser.ts`](../src/features/importer/parsers/dateParser.ts)
- Groups organization names, job titles, and bullet lists using typographic hierarchy and indentation.
- Converts fuzzy dates (*e.g., "Jan 2021", "2020 - Present", "05/2019 - 08/2022"*) into normalized formats with `isCurrent` boolean detection.

### Stage 8: Universal Custom Section Mapping
- Any detected section header not belonging to standard core sections (*e.g., "Awards", "Certifications", "Publications", "Volunteer Work", "Patents"*) is automatically converted into a dynamic custom section with tailored field schemas and appended to `customSections`.

### Stage 9: 4-Factor Confidence Scoring
- **Module**: [`confidenceScorer.ts`](../src/features/importer/parsers/confidenceScorer.ts)
- Evaluates four weighted pillars:
  1. **Section Completeness (35%)**: Presence of core sections (Experience, Education, Skills, Contact).
  2. **Entity Density (25%)**: Ratio of recognized entities to raw line count.
  3. **Date Consistency (20%)**: Valid chronologies and formatted date ranges.
  4. **Document Structure (20%)**: Clear hierarchy, lack of layout collision, and valid contact information.
- Tiers:
  - **High ($\ge$ 80%)**: Direct high-confidence import.
  - **Likely (60% – 79%)**: Good match with minor field uncertainty.
  - **Uncertain (40% – 59%)**: Non-standard format; prompts user to inspect fields carefully.
  - **Low (< 40%)**: Non-resume document or short text; warns user before proceeding.

### Stage 10: Staged Interactive Review Modal
- **Module**: [`ResumeImportModal.tsx`](../src/components/importer/ResumeImportModal.tsx)
- Provides an interactive staging interface where the user can:
  - View overall confidence score and tier badge.
  - Expand and edit parsed entries directly before committing.
  - Choose between replacing current resume data or merging into existing fields.

---

## 4. Automated Verification Suite

The importer is tested against a 35-scenario corpus ([`scripts/test_universal_importer_comprehensive.ts`](../scripts/test_universal_importer_comprehensive.ts)):
- **16 Valid Resume Types**: 1-column, 2-column, sidebar, academic CV, fresh graduate, experienced professional, project-heavy, custom sections.
- **12 Non-Resume Negative Controls**: Invoices, receipts, lecture notes, certificates, transcripts, research papers, financial statements.
- **7 Borderline Scenarios**: Minimal student profiles, unusual section names, image-based text, complex columns.
