import { LayoutToken, LayoutLine } from '../types';

export interface DocumentValidationSignal {
  category: 'contact' | 'education' | 'experience' | 'skills' | 'projects' | 'structure' | 'negative';
  name: string;
  isPositive: boolean;
  scoreImpact: number;
  evidence?: string;
}

export type ResumeConfidenceTier = 'high' | 'likely' | 'uncertain' | 'low';

export interface ResumeDocumentValidationResult {
  isResume: boolean;
  confidence: number; // 0 to 100
  tier: ResumeConfidenceTier;
  signals: DocumentValidationSignal[];
  detectedPositiveSignals: string[];
  detectedNegativeSignals: string[];
  warnings: string[];
  recommendation: 'proceed' | 'warn' | 'prompt_anyway';
}

// ----------------------------------------------------
// Negative Signal Patterns (Invoices, Papers, Manuals)
// ----------------------------------------------------
const INVOICE_PATTERNS = [
  /\b(?:invoice\s*(?:number|no|#)|subtotal|tax\s+amount|total\s+due|amount\s+due|bill\s+to|ship\s+to|remit\s+payment|unit\s+price|qty\b|payment\s+terms)\b/i,
  /\b(?:purchase\s+order|sales\s+receipt|billing\s+address|payment\s+method|balance\s+due)\b/i,
];

const ACADEMIC_PAPER_PATTERNS = [
  /\b(?:abstract|literature\s+review|methodology|results\s+and\s+discussion|fig\.\s*\d+|table\s*\d+:|et\s+al\.|conclusions?\s+and\s+future\s+work|doi:\s*10\.\d+|issn:\s*\d+)\b/i,
  /\b(?:keywords:\s*[a-z0-9,\s]+|acknowledgments|author\s+contributions)\b/i,
];

const SYLLABUS_COURSE_PATTERNS = [
  /\b(?:course\s+(?:code|syllabus|overview|schedule)|learning\s+outcomes|office\s+hours|grading\s+(?:policy|rubric|scale)|required\s+textbook|lecture\s+\d+|final\s+exam\s+schedule)\b/i,
];

const CONTRACT_LEGAL_PATTERNS = [
  /\b(?:agreement|terms\s+and\s+conditions|party\s+of\s+the\s+first\s+part|whereas|in\s+witness\s+whereof|confidentiality\s+agreement|non-disclosure\s+agreement|indemnification)\b/i,
];

const MANUAL_DOCS_PATTERNS = [
  /\b(?:user\s+manual|quick\s+start\s+guide|table\s+of\s+contents|safety\s+warnings|troubleshooting\s+guide|installation\s+instructions|system\s+requirements)\b/i,
];

// ----------------------------------------------------
// Positive Signal Patterns
// ----------------------------------------------------
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/;
const URL_REGEX = /(?:https?:\/\/|www\.)?(?:linkedin\.com\/in|github\.com|behance\.net|dribbble\.com|[a-zA-Z0-9-]+\.(?:com|org|dev|io|me|app|tech|ph))\b/i;

const EDUCATION_KEYWORDS = [
  /\b(?:bachelor(?:'s)?|master(?:'s)?|doctor(?:ate| of)?|ph\.?d|b\.?s\.?c?|b\.?a|m\.?s\.?c?|m\.?a|associate(?:'s)?|diploma|gpa|gwa|dean's list|magna cum laude|summa cum laude|cum laude|valedictorian|bfa)\b/i,
  /\b(?:university|college|institute|polytechnic|school\s+of|academy|high\s+school|faculty\s+of|conservatory)\b/i,
];

const EXPERIENCE_KEYWORDS = [
  /\b(?:software\s+engineer|developer|frontend|backend|fullstack|full\s+stack|web\s+developer|designer|intern|internship|manager|specialist|lead|analyst|administrator|consultant|assistant|director|officer|coordinator|technician|representative|architect|professor|fellow)\b/i,
  /\b(?:worked\s+on|responsible\s+for|developed|designed|implemented|spearheaded|managed|collaborated|maintained|optimized|achieved|built|created|engineered|directed)\b/i,
  /\b(?:inc\b|corp\b|llc\b|ltd\b|technologies|solutions|services|company|co\.|studio|agency|enterprises|systems|labs)\b/i,
];

const PROJECT_KEYWORDS = [
  /\b(?:projects|selected\s+projects|academic\s+projects|featured\s+projects|personal\s+projects|things\s+i've\s+built|creative\s+works)\b/i,
  /\b(?:built|implemented|programmed|designed\s+and\s+developed|created\s+an?\s+app|open\s+source)\b/i,
];

const TECH_SKILLS_KEYWORDS = [
  /\b(?:javascript|typescript|python|java|c\+\+|c#|react|next\.?js|node\.?js|html5?|css3?|tailwind|php|laravel|sql|mysql|postgresql|mongodb|aws|docker|kubernetes|git|github|figma|linux|solidity|rust|go\b|three\.?js|webgl)\b/i,
  /\b(?:skills|technical\s+skills|core\s+competencies|technical\s+toolkit|what\s+i\s+know|technologies|expertise)\b/i,
];

const DATE_REGEX = /(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\b(?:19|20)\d{2}\b)/i;
const DATE_RANGE_REGEX = /(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\b(?:19|20)\d{2}\b)\s*(?:–|-|—|to)\s*(?:present|current|now|ongoing|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}|\b(?:19|20)\d{2}\b)/i;

/**
 * Evaluates whether a raw document and extracted layout/lines represent a resume or CV.
 * Returns confidence score 0-100 and diagnostic signals.
 */
export function validateResumeDocument(
  rawText: string,
  lines: string[] | LayoutLine[] = [],
  _tokens: LayoutToken[] = []
): ResumeDocumentValidationResult {
  const signals: DocumentValidationSignal[] = [];
  const warnings: string[] = [];
  
  const textStr = rawText || (lines && lines.length > 0 ? lines.map((l) => (typeof l === 'string' ? l : l.text)).join('\n') : '');
  
  const lineStrings: string[] = (lines && lines.length > 0)
    ? lines.map((l) => (typeof l === 'string' ? l : l.text))
    : (textStr || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  let score = 0;

  // 1. Check for empty or minimal document
  if (!textStr || textStr.trim().length < 40) {
    signals.push({
      category: 'negative',
      name: 'Empty or unreadable document',
      isPositive: false,
      scoreImpact: -50,
      evidence: 'Document contains virtually no extractable text.',
    });
    warnings.push('This document contains very little selectable text. It may be scanned or blank.');
  }

  // ----------------------------------------------------
  // Positive Signal 1: Personal Contact Information
  // ----------------------------------------------------
  let contactScore = 0;
  if (EMAIL_REGEX.test(textStr)) {
    contactScore += 10;
    signals.push({
      category: 'contact',
      name: 'Email address detected',
      isPositive: true,
      scoreImpact: 10,
      evidence: textStr.match(EMAIL_REGEX)?.[0],
    });
  }

  if (PHONE_REGEX.test(textStr)) {
    contactScore += 8;
    signals.push({
      category: 'contact',
      name: 'Phone number detected',
      isPositive: true,
      scoreImpact: 8,
      evidence: textStr.match(PHONE_REGEX)?.[0],
    });
  }

  if (URL_REGEX.test(textStr)) {
    contactScore += 7;
    signals.push({
      category: 'contact',
      name: 'Professional link / portfolio detected',
      isPositive: true,
      scoreImpact: 7,
      evidence: textStr.match(URL_REGEX)?.[0],
    });
  }

  // Candidate Name near top
  const headerLines = lineStrings.slice(0, 4);
  const hasProbableName = headerLines.some((l) => {
    const trimmed = l.trim();
    return (
      trimmed.length >= 3 &&
      trimmed.length <= 40 &&
      !EMAIL_REGEX.test(trimmed) &&
      !PHONE_REGEX.test(trimmed) &&
      !/^(curriculum\s+vitae|resume|cv|page\s+\d+|chapter\s+\d+)$/i.test(trimmed) &&
      /^[A-Z][a-zA-Z.,\s'-]+$/.test(trimmed)
    );
  });

  if (hasProbableName) {
    contactScore += 8;
    signals.push({
      category: 'contact',
      name: 'Candidate name in header',
      isPositive: true,
      scoreImpact: 8,
    });
  }

  score += Math.min(25, contactScore);

  // ----------------------------------------------------
  // Positive Signal 2: Education Information
  // ----------------------------------------------------
  let eduScore = 0;
  for (const pat of EDUCATION_KEYWORDS) {
    if (pat.test(textStr)) {
      eduScore += 10;
    }
  }
  if (eduScore > 0) {
    signals.push({
      category: 'education',
      name: 'Education / Academic credentials detected',
      isPositive: true,
      scoreImpact: Math.min(20, eduScore),
    });
    score += Math.min(20, eduScore);
  }

  // ----------------------------------------------------
  // Positive Signal 3: Work Experience History
  // ----------------------------------------------------
  let expScore = 0;
  for (const pat of EXPERIENCE_KEYWORDS) {
    if (pat.test(textStr)) {
      expScore += 10;
    }
  }
  if (expScore > 0) {
    signals.push({
      category: 'experience',
      name: 'Professional job title or employment history detected',
      isPositive: true,
      scoreImpact: Math.min(25, expScore),
    });
    score += Math.min(25, expScore);
  }

  // ----------------------------------------------------
  // Positive Signal 4: Technical Skills & Toolkits
  // ----------------------------------------------------
  let skillScore = 0;
  for (const pat of TECH_SKILLS_KEYWORDS) {
    if (pat.test(textStr)) {
      skillScore += 10;
    }
  }
  if (skillScore > 0) {
    signals.push({
      category: 'skills',
      name: 'Skills, technologies, or toolkits detected',
      isPositive: true,
      scoreImpact: Math.min(15, skillScore),
    });
    score += Math.min(15, skillScore);
  }

  // ----------------------------------------------------
  // Positive Signal 5: Projects
  // ----------------------------------------------------
  let projScore = 0;
  for (const pat of PROJECT_KEYWORDS) {
    if (pat.test(textStr)) {
      projScore += 10;
    }
  }
  if (projScore > 0) {
    signals.push({
      category: 'projects',
      name: 'Project portfolio or technical projects detected',
      isPositive: true,
      scoreImpact: Math.min(15, projScore),
    });
    score += Math.min(15, projScore);
  }

  // ----------------------------------------------------
  // Positive Signal 6: Section Structure & Headings
  // ----------------------------------------------------
  const headingKeywords = [
    /\b(?:work\s+experience|experience|employment|career\s+history|where\s+i've\s+worked)\b/i,
    /\b(?:education|academic\s+background|qualifications|where\s+i\s+studied)\b/i,
    /\b(?:technical\s+skills|skills|core\s+competencies|technologies|my\s+toolkit|tech\s+expertise)\b/i,
    /\b(?:projects|selected\s+projects|featured\s+projects|things\s+i've\s+built|creative\s+works)\b/i,
    /\b(?:certifications?|certificates?|training|background\s+&\s+training)\b/i,
    /\b(?:achievements?|awards?|honors?|competitions\s+&\s+honors)\b/i,
    /\b(?:summary|professional\s+summary|profile|about\s+me|career\s+objective)\b/i,
    /\b(?:volunteer|publications|performance\s+highlights|repertoire)\b/i,
  ];

  let detectedHeadingCount = 0;
  for (const hk of headingKeywords) {
    if (lineStrings.some((l) => hk.test(l.trim()))) {
      detectedHeadingCount++;
    }
  }

  if (detectedHeadingCount >= 1) {
    const structImpact = Math.min(25, detectedHeadingCount * 6);
    signals.push({
      category: 'structure',
      name: `${detectedHeadingCount} standard resume section heading${detectedHeadingCount > 1 ? 's' : ''} detected`,
      isPositive: true,
      scoreImpact: structImpact,
    });
    score += structImpact;
  }

  // ----------------------------------------------------
  // Positive Signal 7: Date Ranges & Bullet Points
  // ----------------------------------------------------
  if (DATE_RANGE_REGEX.test(textStr) || DATE_REGEX.test(textStr)) {
    signals.push({
      category: 'structure',
      name: 'Employment / Academic dates detected',
      isPositive: true,
      scoreImpact: 10,
    });
    score += 10;
  }

  const bulletCount = lineStrings.filter((l) => /^[•\-\*▪▫–—]\s+[A-Z0-9]/i.test(l.trim())).length;
  if (bulletCount >= 2) {
    signals.push({
      category: 'structure',
      name: 'Bullet-point responsibility items detected',
      isPositive: true,
      scoreImpact: 8,
    });
    score += 8;
  }

  // ----------------------------------------------------
  // Negative Signal Checks
  // ----------------------------------------------------
  let negativePenalties = 0;

  // 1. Invoice / Receipt
  for (const inv of INVOICE_PATTERNS) {
    if (inv.test(textStr)) {
      negativePenalties += 55;
      signals.push({
        category: 'negative',
        name: 'Financial / Invoice / Billing terminology detected',
        isPositive: false,
        scoreImpact: -55,
        evidence: textStr.match(inv)?.[0],
      });
      warnings.push('Document contains invoice or billing keywords (e.g. invoice, subtotal, tax).');
      break;
    }
  }

  // 2. Academic Paper / Research
  for (const paper of ACADEMIC_PAPER_PATTERNS) {
    if (paper.test(textStr)) {
      negativePenalties += 45;
      signals.push({
        category: 'negative',
        name: 'Academic paper / Thesis / Research journal structure detected',
        isPositive: false,
        scoreImpact: -45,
        evidence: textStr.match(paper)?.[0],
      });
      warnings.push('Document resembles a research paper or publication manuscript.');
      break;
    }
  }

  // 3. Syllabus / Course Guide
  for (const syl of SYLLABUS_COURSE_PATTERNS) {
    if (syl.test(textStr)) {
      negativePenalties += 45;
      signals.push({
        category: 'negative',
        name: 'Course syllabus / Lecture schedule detected',
        isPositive: false,
        scoreImpact: -45,
        evidence: textStr.match(syl)?.[0],
      });
      warnings.push('Document matches a course syllabus or lecture schedule format.');
      break;
    }
  }

  // 4. Contract / Legal
  for (const leg of CONTRACT_LEGAL_PATTERNS) {
    if (leg.test(textStr)) {
      negativePenalties += 40;
      signals.push({
        category: 'negative',
        name: 'Legal agreement / Contract clauses detected',
        isPositive: false,
        scoreImpact: -40,
        evidence: textStr.match(leg)?.[0],
      });
      warnings.push('Document contains legal contract clauses.');
      break;
    }
  }

  // 5. User Manual
  for (const man of MANUAL_DOCS_PATTERNS) {
    if (man.test(textStr)) {
      negativePenalties += 40;
      signals.push({
        category: 'negative',
        name: 'User manual / Product documentation detected',
        isPositive: false,
        scoreImpact: -40,
        evidence: textStr.match(man)?.[0],
      });
      warnings.push('Document matches technical manual formatting.');
      break;
    }
  }

  score -= negativePenalties;

  // Clamp confidence between 0 and 100
  const finalConfidence = Math.max(0, Math.min(100, Math.round(score)));

  // Determine confidence tier
  let tier: ResumeConfidenceTier;
  let recommendation: ResumeDocumentValidationResult['recommendation'];

  if (finalConfidence >= 80) {
    tier = 'high';
    recommendation = 'proceed';
  } else if (finalConfidence >= 60) {
    tier = 'likely';
    recommendation = 'proceed';
  } else if (finalConfidence >= 40) {
    tier = 'uncertain';
    recommendation = 'warn';
  } else {
    tier = 'low';
    recommendation = 'prompt_anyway';
  }

  const detectedPositiveSignals = signals.filter((s) => s.isPositive).map((s) => s.name);
  const detectedNegativeSignals = signals.filter((s) => !s.isPositive).map((s) => s.name);

  return {
    isResume: finalConfidence >= 60,
    confidence: finalConfidence,
    tier,
    signals,
    detectedPositiveSignals,
    detectedNegativeSignals,
    warnings,
    recommendation,
  };
}
