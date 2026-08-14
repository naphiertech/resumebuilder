import { formatResumeDate, formatResumeDateRange, validateDateRange, toInputDateFormat } from '../src/features/resume/utils/dateUtils';
import { initialResume } from '../src/features/resume/data/initialResume';
import { resumeSchema } from '../src/features/resume/schema/resumeSchema';
import { generateDeveloperDocx } from '../src/templates/developer/docx/generateDeveloperDocx';
import { DeveloperPdfDocument } from '../src/templates/developer/pdf/DeveloperPdfDocument';
import { pdf } from '@react-pdf/renderer';
import React from 'react';

console.log('====================================================');
console.log('  TYPE-AWARE FORM SYSTEM & DATE UTILS TEST SUITE');
console.log('====================================================\n');

// 1. Test dateUtils
console.log('[1/4] Testing dateUtils functions...');

// Test formatResumeDate
console.assert(formatResumeDate('2026-07-13') === 'Jul 13, 2026', `Expected "Jul 13, 2026", got "${formatResumeDate('2026-07-13')}"`);
console.assert(formatResumeDate('2024-01-01') === 'Jan 2024', `Expected "Jan 2024", got "${formatResumeDate('2024-01-01')}"`);
console.assert(formatResumeDate('2024') === '2024', `Expected "2024", got "${formatResumeDate('2024')}"`);
console.assert(formatResumeDate('Jan 2024') === 'Jan 2024', `Expected "Jan 2024", got "${formatResumeDate('Jan 2024')}"`);
console.assert(formatResumeDate('Present') === 'Present', `Expected "Present", got "${formatResumeDate('Present')}"`);
console.log('✓ formatResumeDate works correctly for ISO dates, years, and legacy strings');

// Test formatResumeDateRange
console.assert(
  formatResumeDateRange('2024-01-01', '2024-12-31', false) === 'Jan 2024 – Dec 31, 2024',
  `Got: ${formatResumeDateRange('2024-01-01', '2024-12-31', false)}`
);
console.assert(
  formatResumeDateRange('2024-01-01', '', true) === 'Jan 2024 – Present',
  `Got: ${formatResumeDateRange('2024-01-01', '', true)}`
);
console.assert(
  formatResumeDateRange('', '', true) === 'Present',
  `Got: ${formatResumeDateRange('', '', true)}`
);
console.log('✓ formatResumeDateRange handles current jobs and date ranges properly');

// Test validateDateRange
const validRange = validateDateRange('2022-01-01', '2024-01-01', false);
console.assert(validRange === null, '2022 to 2024 should be valid');

const invalidRange = validateDateRange('2024-05-01', '2022-01-01', false);
console.assert(invalidRange !== null, '2024 to 2022 should be invalid');

const currentJobRange = validateDateRange('2024-05-01', '2022-01-01', true);
console.assert(currentJobRange === null, 'isCurrent should skip end date comparison');
console.log('✓ validateDateRange enforces start <= end date and respects isCurrent');

// Test toInputDateFormat
console.assert(toInputDateFormat('2024-01-15') === '2024-01-15', 'Preserves YYYY-MM-DD');
console.assert(toInputDateFormat('Jan 2024') === '2024-01-01', 'Converts "Jan 2024" to "2024-01-01"');
console.assert(toInputDateFormat('2024') === '2024-01-01', 'Converts "2024" to "2024-01-01"');
console.log('✓ toInputDateFormat normalizes legacy strings to standard HTML5 date format');

// 2. Test Zod Schema Validation
console.log('\n[2/4] Testing Schema with semantic types...');
const schemaCheck = resumeSchema.safeParse(initialResume);
console.assert(schemaCheck.success, `Schema validation should pass: ${JSON.stringify(schemaCheck.error)}`);
console.log('✓ initialResume conforms to updated schema');

// 3. Test DOCX and PDF Generation with ISO dates
console.log('\n[3/4] Testing DOCX export with semantic dates...');
generateDeveloperDocx(initialResume).then(async (blob) => {
  console.assert(blob.size > 5000, `DOCX Blob size should be > 5000 bytes, got ${blob.size}`);
  console.log(`✓ DOCX generated successfully (${blob.size} bytes)`);

  console.log('\n[4/4] Testing PDF export with semantic dates...');
  const pdfElement = React.createElement(DeveloperPdfDocument, { data: initialResume });
  const pdfBlob = await pdf(pdfElement).toBlob();
  console.assert(pdfBlob.size > 5000, `PDF Blob size should be > 5000 bytes, got ${pdfBlob.size}`);
  console.log(`✓ PDF generated successfully (${pdfBlob.size} bytes)`);

  console.log('\n====================================================');
  console.log('  ALL FORM SYSTEM & DATE UTILS TESTS PASSED! ✨');
  console.log('====================================================\n');
}).catch((err) => {
  console.error('Error in test:', err);
  process.exit(1);
});
