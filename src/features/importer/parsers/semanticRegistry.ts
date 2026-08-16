import { DetectedSectionType } from '../types';

export interface SemanticSectionRule {
  type: DetectedSectionType;
  canonicalTitle: string;
  aliases: (string | RegExp)[];
  keywords: string[];
}

export const SEMANTIC_SECTION_REGISTRY: SemanticSectionRule[] = [
  {
    type: 'personal',
    canonicalTitle: 'PERSONAL INFORMATION',
    aliases: [
      /^personal\s*(info|information|details)?$/i,
      /^contact\s*(info|information|details)?$/i,
      /^about\s*me$/i,
      /^profile$/i,
      /^summary$/i,
      /^professional\s*summary$/i,
      /^executive\s*summary$/i,
      /^career\s*objective$/i,
      /^objective$/i,
    ],
    keywords: ['email', 'phone', 'location', 'linkedin', 'github', 'address'],
  },
  {
    type: 'workExperience',
    canonicalTitle: 'WORK EXPERIENCE',
    aliases: [
      /^work\s*experience$/i,
      /^experience$/i,
      /^employment\s*(history)?$/i,
      /^professional\s*experience$/i,
      /^executive\s*experience$/i,
      /^career\s*history$/i,
      /^work\s*history$/i,
      /^relevant\s*experience$/i,
      /^internships?\s*(experience)?$/i,
      /^work\s*immersion$/i,
      /^practicum(\s*experience)?$/i,
      /^job\s*history$/i,
      /^practical\s*experience$/i,
      /^industry\s*experience$/i,
    ],
    keywords: ['developed', 'managed', 'led', 'engineered', 'assisted', 'designed', 'built', 'responsibilities'],
  },
  {
    type: 'education',
    canonicalTitle: 'EDUCATION',
    aliases: [
      /^education(al)?\s*(background|history|credentials|qualifications)?$/i,
      /^academic\s*(background|history|qualifications|credentials|profile)?$/i,
      /^studies$/i,
      /^degrees?\s*(&\s*certifications)?$/i,
      /^university\s*education$/i,
    ],
    keywords: ['bachelor', 'master', 'phd', 'doctorate', 'degree', 'gpa', 'university', 'college', 'school', 'institute', 'polytechnic'],
  },
  {
    type: 'skills',
    canonicalTitle: 'TECHNICAL SKILLS',
    aliases: [
      /^technical\s*skills$/i,
      /^skills(\s*(&|and)\s*technologies)?$/i,
      /^skills\s*(&|and)\s*competencies$/i,
      /^core\s*skills$/i,
      /^key\s*skills$/i,
      /^technologies$/i,
      /^technical\s*expertise$/i,
      /^competencies(\s*(&|and)\s*tools)?$/i,
      /^skills\s*summary$/i,
      /^tech\s*stack$/i,
      /^programming\s*languages$/i,
      /^tools\s*(&|and)\s*technologies$/i,
    ],
    keywords: ['javascript', 'python', 'react', 'typescript', 'html', 'css', 'sql', 'node', 'java', 'c++', 'git', 'frameworks'],
  },
  {
    type: 'projects',
    canonicalTitle: 'PROJECTS',
    aliases: [
      /^projects$/i,
      /^personal\s*projects$/i,
      /^academic\s*projects$/i,
      /^key\s*projects$/i,
      /^notable\s*projects$/i,
      /^technical\s*projects$/i,
      /^development\s*projects$/i,
      /^portfolio$/i,
      /^selected\s*portfolio(\s*(&|and)\s*client\s*work)?$/i,
      /^open\s*source\s*contributions$/i,
      /^selected\s*projects$/i,
    ],
    keywords: ['built', 'developed', 'created', 'full-featured', 'mobile app', 'web app', 'platform', 'repo', 'github'],
  },
  {
    type: 'certifications',
    canonicalTitle: 'CERTIFICATIONS & TRAINING',
    aliases: [
      /^certifications?(\s*(&|and)\s*(training|licenses|credentials|courses))?$/i,
      /^training(\s*(&|and)\s*certifications)?$/i,
      /^licenses?(\s*(&|and)\s*certifications)?$/i,
      /^professional\s*certifications?$/i,
      /^credentials$/i,
      /^courses?\s*(&|and)\s*certificates?$/i,
      /^completed\s*trainings?$/i,
    ],
    keywords: ['certificate', 'certified', 'licensed', 'completion', 'attendance', 'participation', 'credential'],
  },
  {
    type: 'awards',
    canonicalTitle: 'ACHIEVEMENTS',
    aliases: [
      /^achievements?$/i,
      /^awards?(\s*(&|and)\s*(honors|achievements|recognition))?$/i,
      /^honors?(\s*(&|and)\s*awards?)?$/i,
      /^accomplishments?$/i,
      /^recognitions?$/i,
      /^key\s*achievements?$/i,
      /^honors\s*(&|and)\s*distinctions?$/i,
    ],
    keywords: ['winner', 'champion', '1st place', 'finalist', 'participant', 'competition', 'dean\'s list', 'scholar', 'medal'],
  },
  {
    type: 'activities',
    canonicalTitle: 'ACTIVITIES',
    aliases: [
      /^activities$/i,
      /^extracurricular(\s*(activities|involvement))?$/i,
      /^co-curricular(\s*activities)?$/i,
      /^organizations?(\s*(&|and)\s*activities)?$/i,
      /^affiliations?$/i,
      /^student\s*organizations?$/i,
      /^clubs?\s*(&|and)\s*societies$/i,
    ],
    keywords: ['member', 'officer', 'president', 'vice president', 'treasurer', 'committee', 'student council', 'society', 'club'],
  },
  {
    type: 'volunteer',
    canonicalTitle: 'VOLUNTEER EXPERIENCE',
    aliases: [
      /^volunteer(\s*(experience|work|service))?$/i,
      /^community\s*(service|involvement|engagement)?$/i,
      /^civic\s*involvement$/i,
      /^social\s*work$/i,
    ],
    keywords: ['volunteer', 'community', 'outreach', 'non-profit', 'charity', 'advocacy'],
  },
  {
    type: 'publications',
    canonicalTitle: 'PUBLICATIONS',
    aliases: [
      /^publications?(\s*(&|and)\s*research)?$/i,
      /^research\s*(&|and)\s*publications?$/i,
      /^research\s*experience$/i,
      /^papers?(\s*(&|and)\s*presentations?)?$/i,
      /^conference\s*proceedings$/i,
      /^patents?$/i,
    ],
    keywords: ['journal', 'conference', 'ieee', 'acm', 'proceedings', 'published', 'paper', 'co-author', 'doi'],
  },
  {
    type: 'languages',
    canonicalTitle: 'LANGUAGES',
    aliases: [
      /^languages?(\s*(proficiency|spoken|skills|&|and|dialects))*$/i,
      /^language\s*proficiency$/i,
      /^foreign\s*languages$/i,
    ],
    keywords: ['native', 'fluent', 'bilingual', 'intermediate', 'basic', 'english', 'filipino', 'tagalog', 'spanish', 'french', 'german'],
  },
  {
    type: 'references',
    canonicalTitle: 'REFERENCES',
    aliases: [
      /^references?$/i,
      /^professional\s*references?$/i,
      /^character\s*references?$/i,
    ],
    keywords: ['available upon request', 'reference', 'recommender', 'supervisor', 'contact information'],
  },
];

/**
 * Classifies a candidate heading string into a canonical or custom section type.
 */
export function classifyHeading(
  headingText: string,
  metadata?: { fontSize?: number; isBold?: boolean }
): {
  type: DetectedSectionType;
  confidence: number;
  normalizedTitle: string;
  isCustom: boolean;
} {
  const trimmed = headingText.trim();

  // If line contains a colon followed by content (e.g. "Languages: HTML, CSS") or multiple commas,
  // it is key-value content or a list item, NOT a section heading!
  if (/:.+/.test(trimmed) || (trimmed.includes(',') && trimmed.split(',').length > 2)) {
    return {
      type: 'unknown',
      confidence: 0,
      normalizedTitle: trimmed,
      isCustom: true,
    };
  }

  const clean = trimmed.replace(/^[:#\-\*•\d\.\)]+\s*/, '').replace(/[:\s]+$/, '');
  if (!clean) {
    return {
      type: 'unknown',
      confidence: 0,
      normalizedTitle: '',
      isCustom: true,
    };
  }

  // 1. Check against registered semantic patterns
  for (const rule of SEMANTIC_SECTION_REGISTRY) {
    for (const alias of rule.aliases) {
      if (typeof alias === 'string') {
        if (clean.toLowerCase() === alias.toLowerCase()) {
          return {
            type: rule.type,
            confidence: 0.98,
            normalizedTitle: rule.canonicalTitle,
            isCustom: false,
          };
        }
      } else if (alias instanceof RegExp) {
        if (alias.test(clean)) {
          return {
            type: rule.type,
            confidence: 0.95,
            normalizedTitle: rule.canonicalTitle,
            isCustom: false,
          };
        }
      }
    }
  }

  // 2. Keyword fallback for exact short words (length < 20, no punctuation)
  if (clean.length < 20 && !clean.includes(':') && !clean.includes(',')) {
    for (const rule of SEMANTIC_SECTION_REGISTRY) {
      const matchedKeyword = rule.keywords.some((kw) => clean.toLowerCase() === kw.toLowerCase());
      if (matchedKeyword) {
        return {
          type: rule.type,
          confidence: 0.80,
          normalizedTitle: rule.canonicalTitle,
          isCustom: false,
        };
      }
    }
  }

  // 3. Custom Section Fallback (Preserves original title)
  return {
    type: 'custom',
    confidence: metadata?.isBold ? 0.85 : 0.65,
    normalizedTitle: clean.toUpperCase(),
    isCustom: true,
  };
}
