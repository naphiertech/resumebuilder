import fs from 'fs';
import path from 'path';
import { initialResume } from '../src/features/resume/data/initialResume';
import { emptyResume } from '../src/features/resume/schema/resumeSchema';
import { resumeSchema } from '../src/features/resume/schema/resumeSchema';
import { generateDeveloperDocx } from '../src/templates/developer/docx/generateDeveloperDocx';
import { DeveloperPdfDocument } from '../src/templates/developer/pdf/DeveloperPdfDocument';
import { pdf } from '@react-pdf/renderer';
import React from 'react';
import { ResumeData, CustomSection } from '../src/features/resume/types/resume';

async function runVerification() {
  console.log('====================================================');
  console.log('  CUSTOM SECTION EXPORT VERIFICATION SUITE');
  console.log('====================================================\n');

  // Test 1: Schema Validation
  console.log('[1/4] Testing Zod Schema Validation on initialResume...');
  const schemaResult = resumeSchema.safeParse(initialResume);
  if (!schemaResult.success) {
    console.error('Schema validation failed for initialResume:', schemaResult.error);
    process.exit(1);
  }
  console.log(`✓ initialResume passed schema validation.`);

  // Test 2: Build a Resume Data with 2 Custom Sections (Awards + Volunteer)
  console.log('\n[2/4] Constructing Resume with Universal Custom Sections...');
  const awardsSection: CustomSection = {
    id: 'custom:awards-1',
    type: 'custom',
    title: 'Awards & Honors',
    fields: [
      { id: 'title', label: 'Award Title', type: 'text' },
      { id: 'issuer', label: 'Granting Org', type: 'text' },
      { id: 'date', label: 'Year', type: 'date' },
      { id: 'description', label: 'Summary', type: 'textarea' },
    ],
    entries: [
      {
        id: 'award-1',
        values: {
          title: 'Outstanding Collegiate Innovator Award',
          issuer: 'Pacific Technology Council',
          date: '2023',
          description: 'Recognized for pioneering decentralized peer-to-peer telemetry networking.',
        },
      },
    ],
  };

  const volunteerSection: CustomSection = {
    id: 'custom:volunteer-1',
    type: 'custom',
    title: 'Volunteer Experience',
    fields: [
      { id: 'organization', label: 'Organization', type: 'text' },
      { id: 'role', label: 'Role', type: 'text' },
      { id: 'location', label: 'Location', type: 'location' },
      { id: 'dateRange', label: 'Dates', type: 'dateRange' },
      { id: 'bullets', label: 'Impact Bullets', type: 'bullets' },
    ],
    entries: [
      {
        id: 'vol-1',
        values: {
          organization: 'Code Forward Initiative',
          role: 'Volunteer Systems Mentor',
          location: 'Aethelgard City',
          dateRange: 'Jan 2023 – Dec 2023',
          bullets: [
            'Conducted bi-weekly programming fundamentals clinics for 40+ secondary school students',
            'Organized open-source hardware coding workshops utilizing microcontrollers',
          ],
        },
      },
    ],
  };

  const resumeWithCustom: ResumeData = {
    ...initialResume,
    sectionOrder: [
      'personal',
      'education',
      'custom:awards-1',
      'workExperience',
      'projects',
      'custom:volunteer-1',
      'activities',
      'additional',
    ],
    customSections: {
      'custom:awards-1': awardsSection,
      'custom:volunteer-1': volunteerSection,
    },
  };

  const customSchemaResult = resumeSchema.safeParse(resumeWithCustom);
  if (!customSchemaResult.success) {
    console.error('Schema validation failed for resumeWithCustom:', customSchemaResult.error);
    process.exit(1);
  }
  console.log('✓ resumeWithCustom passed Zod schema validation successfully.');

  // Create test_output directory
  const outputDir = path.resolve(process.cwd(), 'test_output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Test 3: DOCX Generation with Custom Sections
  console.log('\n[3/4] Testing DOCX Generation with Universal Custom Sections...');
  const docxBlob = await generateDeveloperDocx(resumeWithCustom);
  const docxArrayBuffer = await docxBlob.arrayBuffer();
  const docxBuffer = Buffer.from(docxArrayBuffer);
  const docxPath = path.join(outputDir, 'custom_sections_resume.docx');
  fs.writeFileSync(docxPath, docxBuffer);
  console.log(`✓ Generated DOCX with custom sections (${docxBuffer.length} bytes) at ${docxPath}`);

  // Test 4: PDF Generation with Custom Sections
  console.log('\n[4/4] Testing PDF Generation with Universal Custom Sections...');
  const pdfElement = React.createElement(DeveloperPdfDocument, { data: resumeWithCustom });
  const pdfBlob = await pdf(pdfElement).toBlob();
  const pdfArrayBuffer = await pdfBlob.arrayBuffer();
  const pdfBuffer = Buffer.from(pdfArrayBuffer);
  const pdfPath = path.join(outputDir, 'custom_sections_resume.pdf');
  fs.writeFileSync(pdfPath, pdfBuffer);
  console.log(`✓ Generated PDF with custom sections (${pdfBuffer.length} bytes) at ${pdfPath}`);

  const pdfHeader = pdfBuffer.slice(0, 5).toString('utf-8');
  if (pdfHeader !== '%PDF-') {
    console.error(`Invalid PDF header: ${pdfHeader}`);
    process.exit(1);
  }
  console.log(`✓ Valid PDF binary format confirmed (header: ${pdfHeader})`);

  console.log('\n====================================================');
  console.log('  ALL CUSTOM SECTION EXPORT TESTS PASSED! ✨');
  console.log('====================================================\n');
}

runVerification().catch((err) => {
  console.error('Verification error:', err);
  process.exit(1);
});
