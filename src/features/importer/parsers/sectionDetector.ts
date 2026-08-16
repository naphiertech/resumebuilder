import { DetectedSectionType, ParsedSectionBlock } from '../types';
import { isKnownSkillOrTech, isKnownJobTitle, isKnownEducationTerm } from './contentClassifier';
import { extractDateRangeFromLine } from './dateParser';

interface SectionAliasPattern {
  type: DetectedSectionType;
  regex: RegExp;
  label: string;
}

const SECTION_ALIAS_PATTERNS: SectionAliasPattern[] = [
  {
    type: 'summary',
    regex: /^(?:summary|professional summary|executive summary|profile|career profile|professional profile|career objective|objective|about me|biography|bio|summary of qualifications)$/i,
    label: 'Summary / Profile',
  },
  {
    type: 'education',
    regex: /^(?:education|academic background|academic history|education & training|academic qualifications|qualifications|educational background|degrees & education|academics)$/i,
    label: 'Education',
  },
  {
    type: 'workExperience',
    regex: /^(?:work experience|professional experience|employment history|work history|career history|professional background|experience|relevant experience|internships?|previous employment|career progression|employment)$/i,
    label: 'Work Experience',
  },
  {
    type: 'skills',
    regex: /^(?:skills|technical skills|core skills|technical expertise|competencies|technologies|key skills|skills & (?:tools|technologies|proficiencies|abilities)|technical proficiencies|programming languages|frameworks & libraries|tools & (?:platforms|technologies)|areas of expertise|core competencies|professional skills|hard skills|technical stack|expertise)$/i,
    label: 'Skills',
  },
  {
    type: 'certifications',
    regex: /^(?:certifications?|certifications & training|licenses & certifications|professional certifications|credentials|accreditations|certificates|licenses)$/i,
    label: 'Certifications',
  },
  {
    type: 'projects',
    regex: /^(?:projects|selected projects|personal projects|academic projects|relevant projects|key projects|portfolio|open source projects|technical projects)$/i,
    label: 'Projects',
  },
  {
    type: 'activities',
    regex: /^(?:activities|leadership|leadership & activities|extracurricular activities|extracurriculars|community involvement|campus involvement|organizations|co-curricular activities)$/i,
    label: 'Activities',
  },
  {
    type: 'volunteer',
    regex: /^(?:volunteer experience|volunteering|community service|community outreach|volunteer work|volunteer)$/i,
    label: 'Volunteer Experience',
  },
  {
    type: 'publications',
    regex: /^(?:publications|research & publications|selected publications|papers|patents|research)$/i,
    label: 'Publications',
  },
  {
    type: 'awards',
    regex: /^(?:awards|honors|awards & honors|achievements|honors & awards|accolades|distinctions|recognitions?)$/i,
    label: 'Awards & Honors',
  },
  {
    type: 'languages',
    regex: /^(?:languages|language proficiencies|spoken languages|foreign languages)$/i,
    label: 'Languages',
  },
  {
    type: 'references',
    regex: /^(?:references|referees|character references|references available upon request)$/i,
    label: 'References',
  },
];

/**
 * Checks if a single line is a section heading using multiple signals and negative filters.
 */
export function matchSectionHeading(
  line: string,
  isHeaderPhase = false
): { type: DetectedSectionType; heading: string; confidence: number } | null {
  const clean = line.trim();
  if (!clean || clean.length > 50) return null;

  // Multi-Signal Negative Filters:
  // 1. If line is a bullet point or numbered item -> NOT a section heading
  if (/^[•\-\*■➢▪▫]\s+/.test(clean) || /^\d+[\.\)]\s+/.test(clean)) {
    return null;
  }

  // 2. If line is a date range or single date -> NOT a section heading
  const dateRange = extractDateRangeFromLine(clean);
  if (dateRange && (dateRange.startDate || dateRange.isCurrent)) {
    return null;
  }

  // 3. If line contains email, website URL, phone -> NOT a section heading
  if (/@|\.com|\.org|\.net|\.io|\+?\d{5}|https?:/i.test(clean)) {
    return null;
  }

  // 4. Strip leading numbering or numbering bullets (e.g. "02. EDUCATION", "I. EDUCATION", "■ EDUCATION")
  const stripped = clean.replace(/^(?:[0-9]{1,2}[\.\)]|[IVXLCDM]+[\.\)]|[■•\-#*])\s*/i, '').trim();

  // 5. Test against recognized semantic section aliases
  for (const pattern of SECTION_ALIAS_PATTERNS) {
    if (pattern.regex.test(stripped)) {
      return {
        type: pattern.type,
        heading: clean,
        confidence: 0.95,
      };
    }
  }

  // 6. CRUCIAL FIX: If line is a known skill/technology (e.g., "Tailwind CSS", "React", "TypeScript", "Node.js")
  // -> It is NEVER a custom section heading!
  if (isKnownSkillOrTech(stripped)) {
    return null;
  }

  // 7. If line is a known job title (e.g., "Software Engineer", "Frontend Developer", "Junior Systems Developer")
  // -> It is NEVER a custom section heading!
  if (isKnownJobTitle(stripped) && !/experience|history|background/i.test(stripped)) {
    return null;
  }

  // 8. If line is a known education term (degree, university, GPA, honor roll)
  // -> It is NEVER a custom section heading!
  if (isKnownEducationTerm(stripped) && !/education|academic/i.test(stripped)) {
    return null;
  }

  // 9. If in header phase (candidate name, title, contact info), do NOT match all-caps as custom headings
  if (isHeaderPhase) {
    return null;
  }

  // 10. True Custom Section Fallback (e.g. "CONFERENCES", "INTERESTS", "AFFILIATIONS", "PATENTS", "RESEARCH PROJECTS")
  // Must be short, formatted like a title/heading, not a sentence or phrase with verbs
  if (
    stripped.length >= 3 &&
    stripped.length <= 40 &&
    (stripped === stripped.toUpperCase() || /^[A-Z][a-zA-Z\s&]+$/.test(stripped)) &&
    !/^(?:page \d+|curriculum vitae|resume|present|confidential|all rights reserved)$/i.test(stripped)
  ) {
    // Avoid false positives like city names or generic words
    const lower = stripped.toLowerCase();
    if (/university|college|institute|technopark|developer|engineer|technologies|frameworks|tools|languages/i.test(lower)) {
      return null;
    }

    return {
      type: 'custom',
      heading: clean,
      confidence: 0.75,
    };
  }

  return null;
}

/**
 * Segments raw document lines into logical section blocks.
 */
export function segmentDocumentLines(lines: string[]): ParsedSectionBlock[] {
  const blocks: ParsedSectionBlock[] = [];
  let currentBlock: ParsedSectionBlock = {
    id: 'block-personal',
    originalHeading: 'PERSONAL INFORMATION',
    type: 'personal',
    confidence: 1.0,
    lines: [],
  };

  let isHeaderPhase = true;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Check for section heading
    const detected = matchSectionHeading(line, isHeaderPhase);

    // If we encounter a recognized section heading
    if (detected) {
      // Save current block if it has content
      if (currentBlock.lines.length > 0) {
        blocks.push(currentBlock);
      }

      isHeaderPhase = false;
      currentBlock = {
        id: `block-${detected.type}-${blocks.length + 1}`,
        originalHeading: detected.heading,
        type: detected.type,
        confidence: detected.confidence,
        lines: [],
        suggestedCustomTitle: detected.type === 'custom' ? detected.heading : undefined,
      };
    } else {
      currentBlock.lines.push(line);
    }
  }

  if (currentBlock.lines.length > 0) {
    blocks.push(currentBlock);
  }

  return blocks;
}
