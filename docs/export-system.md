# Document Export Subsystem

This document provides technical documentation for the dual document export subsystem, detailing how the application generates **Vector PDFs** and **Native Microsoft Word (.docx)** files.

---

## 1. Overview & Export Philosophy

A central requirement of the Resume Builder is producing professional, single-page A4 documents with 1:1 visual correspondence between the live browser preview and the downloaded files.

### Design Principles
1. **True Vector PDF Output**: Generates crisp, selectable text using vector paths rather than rasterized canvas screenshots.
2. **Native Word OpenXML Architecture**: Builds valid `.docx` OpenXML elements rather than converted HTML or PDF approximations.
3. **Identical Section Ordering**: Both PDF and DOCX export pipelines dynamically consume `sectionOrder` and `customSections` from the Zustand store.
4. **Standardized ISO 216 A4 Geometry**: Both formats target exact A4 proportions ($210 \times 297\text{ mm}$).

---

## 2. Vector PDF Generation (`@react-pdf/renderer`)

### Module Reference
- [`src/templates/developer/pdf/DeveloperPdfDocument.tsx`](../src/templates/developer/pdf/DeveloperPdfDocument.tsx)

### Technical Details
- **Page Format**: `size="A4"` ($595.28 \times 841.89\text{ points}$).
- **Margins**: Controlled padding ($36\text{ pt}$ top/bottom, $40\text{ pt}$ left/right).
- **Typography & Font Registration**:
  - Registers **EB Garamond** font faces (Regular, SemiBold, Bold, Italic) directly with React-PDF.
  - Generates embedded TrueType font tables within the PDF stream.
- **ATS Machine Readability**:
  - Text strings are rendered as distinct `<Text>` elements in logical reading order.
  - Automated Applicant Tracking Systems (ATS) can parse contact details, headers, dates, and bullet points without OCR.
- **Layout Architecture**:
  - Uses CSS-like Flexbox layout primitives (`<View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>`).
  - Section dividers use solid $0.75\text{ pt}$ bottom borders.

---

## 3. Native Microsoft Word Generation (`docx`)

### Module Reference
- [`src/templates/developer/docx/generateDeveloperDocx.ts`](../src/templates/developer/docx/generateDeveloperDocx.ts)

### Technical Details
- **OpenXML Document Schema**: Uses the `docx` library to assemble valid Word OpenXML nodes (`Document`, `Paragraph`, `TextRun`, `TabStop`).
- **Right-Aligned Tab Stops**:
  - Rather than using unstable multi-column Word tables that confuse ATS parsers, headers place dates at the exact right margin ($10,500\text{ dxa}$) using a native `TabStopType.RIGHT`.
- **Native Bullet Points**:
  - Uses Word's native bullet styling with calibrated hanging indents to ensure bullets wrap cleanly without breaking left alignment.
- **Custom Section Support**:
  - Dynamically iterates over `sectionOrder` and inspects `customSections`.
  - For each custom entry, formats title, subtitle, date/location metadata, and bullet highlights with matching styling.

---

## 4. Format Comparison Matrix

| Capability | Live Web Preview | Vector PDF (`.pdf`) | Native Word (`.docx`) |
| :--- | :--- | :--- | :--- |
| **Engine** | React + Tailwind CSS | `@react-pdf/renderer` | `docx` OpenXML Builder |
| **Dimensions** | Responsive A4 Container | Exact A4 ($595.28 \times 841.89\text{ pt}$) | Exact A4 ($11,906 \times 16,838\text{ dxa}$) |
| **Typography** | EB Garamond / Times | Embedded EB Garamond | Garamond / Times New Roman |
| **ATS Readability** | DOM Text | Selectable Vector Text | Native Word Paragraphs |
| **Date Alignment** | CSS `justify-between` | React-PDF `justifyContent: 'space-between'` | Right-Aligned Tab Stop ($10,500\text{ dxa}$) |
| **Bullet Handling** | CSS `list-disc` | Unicode Bullet Point Glyphs | Word Native Bullet Indents |
| **Custom Sections** | Dynamic Component | `<View>` Generator | `Paragraph[]` Generator |
| **Client-Side** | Yes | Yes (Browser Blob) | Yes (Browser Blob via `file-saver`) |
