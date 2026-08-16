import { 
  PersonalInfo, 
  EducationEntry, 
  WorkExperienceEntry, 
  ProjectEntry, 
  ActivityEntry, 
  AdditionalInfo,
  CustomSection,
  CustomSectionEntry,
  CustomFieldDefinition
} from '../../resume/types/resume';
import { generateId } from '../../resume/utils/idGenerator';
import { extractDateRangeFromLine } from './dateParser';
import { ParsedSectionBlock, ClassifiedContentItem } from '../types';
import { classifyLineContent } from './contentClassifier';
import {
  chunkSectionLinesIntoEntries,
  detectWorkExperienceEntry,
  detectEducationEntry,
  detectProjectEntry,
  extractCleanHighlights
} from './relationshipDetector';

/**
 * Extracts personal information from header lines.
 */
export function parsePersonalInfo(lines: string[]): {
  personalInfo: PersonalInfo;
  classified: ClassifiedContentItem[];
} {
  let fullName = '';
  let email = '';
  let phone = '';
  let location = '';
  let linkedin = '';
  let github = '';

  const remainingLocationParts: string[] = [];
  const classified: ClassifiedContentItem[] = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const item = classifyLineContent(rawLine, 'personal');
    classified.push(item);

    if (!fullName && i === 0 && !/@|\.com|\+?\d{5}|github|linkedin/i.test(rawLine)) {
      fullName = rawLine.trim();
      continue;
    }

    const tokens = rawLine.split(/[|•·\t]/).map((t) => t.trim()).filter(Boolean);

    for (const token of tokens) {
      // Email
      const emailMatch = token.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
      if (emailMatch && !email) {
        email = emailMatch[1];
        continue;
      }

      // LinkedIn
      const linkedinMatch = token.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([a-zA-Z0-9_\-]+)/i);
      if (linkedinMatch && !linkedin) {
        linkedin = `https://linkedin.com/in/${linkedinMatch[1]}`;
        continue;
      }

      // GitHub
      const githubMatch = token.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_\-]+)/i);
      if (githubMatch && !github) {
        github = `https://github.com/${githubMatch[1]}`;
        continue;
      }

      // Phone
      const phoneMatch = token.match(/(?:\+?\d{1,4}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?[\d-.\s]{7,15}/);
      if (phoneMatch && phoneMatch[0].replace(/\D/g, '').length >= 7 && !phone) {
        phone = phoneMatch[0].trim();
        continue;
      }

      // Location pattern
      if (!location && /^[a-zA-Z\s.-]+,\s*[a-zA-Z\s.-]+$/.test(token)) {
        location = token;
        continue;
      }

      if (!fullName && /^[a-zA-Z\s.'-]+$/.test(token) && token.length > 3 && token.length < 35) {
        fullName = token;
      } else if (!/@|\.com|\d{4}/.test(token)) {
        remainingLocationParts.push(token);
      }
    }
  }

  if (!location && remainingLocationParts.length > 0) {
    location = remainingLocationParts[0];
  }

  return {
    personalInfo: {
      fullName: fullName || '',
      email: email || '',
      phone: phone || '',
      location: location || '',
      linkedin: linkedin || '',
      github: github || '',
    },
    classified,
  };
}

/**
 * Parses Education entries with degree and institution association.
 */
export function parseEducationEntries(lines: string[]): {
  entries: EducationEntry[];
  classified: ClassifiedContentItem[];
} {
  const entries: EducationEntry[] = [];
  const classified: ClassifiedContentItem[] = [];

  const lineGroups: string[][] = [];
  let currentGroup: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      if (currentGroup.length > 0) {
        lineGroups.push(currentGroup);
        currentGroup = [];
      }
      continue;
    }

    const isBullet = /^[•\-\*■➢▪▫]\s+/.test(line);
    const hasDegreeOrInst = /bachelor|master|doctorate|b\.s|b\.a|m\.s|m\.a|phd|diploma|senior high|high school|university|college|school|institute|academy|track|secondary|studies/i.test(line);

    if (currentGroup.length > 0 && !isBullet && hasDegreeOrInst) {
      lineGroups.push(currentGroup);
      currentGroup = [line];
    } else {
      currentGroup.push(line);
    }
  }

  if (currentGroup.length > 0) {
    lineGroups.push(currentGroup);
  }

  for (const group of lineGroups) {
    for (const l of group) {
      classified.push(classifyLineContent(l, 'education'));
    }
    const entry = detectEducationEntry(group);
    if (entry) {
      entries.push(entry);
    }
  }

  return { entries, classified };
}

/**
 * Parses Work Experience entries with accurate Position, Company, Date, and Highlights.
 */
export function parseWorkExperienceEntries(lines: string[]): {
  entries: WorkExperienceEntry[];
  classified: ClassifiedContentItem[];
} {
  const chunks = chunkSectionLinesIntoEntries(lines);
  const entries: WorkExperienceEntry[] = [];
  const classified: ClassifiedContentItem[] = [];

  for (const chunk of chunks) {
    for (const line of chunk) {
      classified.push(classifyLineContent(line, 'workExperience'));
    }
    const entry = detectWorkExperienceEntry(chunk);
    if (entry) {
      entries.push(entry);
    }
  }

  return { entries, classified };
}

/**
 * Parses Projects entries without merging multiple projects.
 */
export function parseProjectEntries(lines: string[]): {
  entries: ProjectEntry[];
  classified: ClassifiedContentItem[];
} {
  const chunks = chunkSectionLinesIntoEntries(lines);
  const entries: ProjectEntry[] = [];
  const classified: ClassifiedContentItem[] = [];

  for (const chunk of chunks) {
    for (const line of chunk) {
      classified.push(classifyLineContent(line, 'projects'));
    }
    const entry = detectProjectEntry(chunk);
    if (entry) {
      entries.push(entry);
    }
  }

  return { entries, classified };
}

/**
 * Parses Activities / Extracurricular entries.
 */
export function parseActivityEntries(lines: string[]): {
  entries: ActivityEntry[];
  classified: ClassifiedContentItem[];
} {
  const chunks = chunkSectionLinesIntoEntries(lines);
  const entries: ActivityEntry[] = [];
  const classified: ClassifiedContentItem[] = [];

  for (const chunk of chunks) {
    let organization = '';
    let role = '';
    let location = '';
    let startDate = '';
    let endDate = '';
    let isCurrent = false;

    const bulletLines = chunk.filter((l) => /^[•\-\*■➢▪▫]\s+/.test(l));
    const nonBulletLines = chunk.filter((l) => !/^[•\-\*■➢▪▫]\s+/.test(l));

    for (const line of chunk) {
      classified.push(classifyLineContent(line, 'activities'));
    }

    const fullHeader = nonBulletLines.join(' ');
    const dateRange = extractDateRangeFromLine(fullHeader);
    if (dateRange) {
      if (dateRange.startDate) startDate = dateRange.startDate;
      if (dateRange.endDate) endDate = dateRange.endDate;
      if (dateRange.isCurrent) isCurrent = true;
    }

    const cleanHeader = fullHeader.replace(dateRange?.rawMatchedText || '', '').trim();

    if (cleanHeader.includes('|') || cleanHeader.includes('—') || cleanHeader.includes('–') || cleanHeader.includes('\t')) {
      const parts = cleanHeader.split(/[|—–\t]/).map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        role = parts[0];
        organization = parts[1];
        if (parts[2]) location = parts[2];
      } else if (parts.length === 1) {
        organization = parts[0];
      }
    } else {
      organization = cleanHeader;
    }

    const highlights = extractCleanHighlights(bulletLines);

    if (organization || role) {
      entries.push({
        id: generateId('act'),
        organization: organization || 'Organization',
        role: role || 'Member / Contributor',
        location,
        startDate,
        endDate,
        isCurrent,
        highlights,
      });
    }
  }

  return { entries, classified };
}

/**
 * Parses Technical Skills as a Structured Universal CustomSection with Category / Skills fields.
 */
export function parseSkillsCustomSection(block: ParsedSectionBlock): {
  customSection: CustomSection;
  classified: ClassifiedContentItem[];
} {
  const customId = `custom:skills-${generateId('sec')}`;
  const title = block.originalHeading || 'TECHNICAL SKILLS';
  const classified: ClassifiedContentItem[] = [];

  const fields: CustomFieldDefinition[] = [
    { id: 'category', label: 'Category', type: 'text' },
    { id: 'skills', label: 'Skills & Technologies', type: 'textarea' },
  ];

  const entries: CustomSectionEntry[] = [];

  for (const line of block.lines) {
    const clean = line.trim();
    if (!clean) continue;

    classified.push(classifyLineContent(clean, 'skills'));

    const colonMatch = clean.match(/^([^:]+):\s*(.+)$/);
    if (colonMatch) {
      entries.push({
        id: generateId('centry'),
        values: {
          category: colonMatch[1].trim(),
          skills: colonMatch[2].trim(),
        },
      });
    } else {
      entries.push({
        id: generateId('centry'),
        values: {
          category: '',
          skills: clean,
        },
      });
    }
  }

  return {
    customSection: {
      id: customId,
      type: 'custom',
      title,
      fields,
      entries,
    },
    classified,
  };
}

/**
 * Parses list-based custom sections (e.g. Certifications, Achievements, Awards, Volunteer).
 */
export function parseListCustomSection(
  block: ParsedSectionBlock,
  defaultTitle: string
): {
  customSection: CustomSection;
  classified: ClassifiedContentItem[];
} {
  const customId = `custom:${generateId('sec')}`;
  const title = block.originalHeading || defaultTitle;
  const classified: ClassifiedContentItem[] = [];

  const fields: CustomFieldDefinition[] = [
    { id: 'title', label: 'Title / Description', type: 'text' },
    { id: 'date', label: 'Date', type: 'date' },
  ];

  const entries: CustomSectionEntry[] = [];

  for (const line of block.lines) {
    const clean = line.trim();
    if (!clean) continue;

    classified.push(classifyLineContent(clean, 'custom'));

    const bulletClean = clean.replace(/^[•\-\*■➢▪▫]\s+/, '').replace(/^\d+[\.\)]\s+/, '').trim();
    const dateRange = extractDateRangeFromLine(bulletClean);
    const date = dateRange?.rawMatchedText || '';
    const itemTitle = bulletClean.replace(new RegExp(`(?:[—–\\-\\t,\\s]+)?${date}$`), '').trim();

    entries.push({
      id: generateId('centry'),
      values: {
        title: itemTitle || bulletClean,
        date: date || '',
      },
    });
  }

  return {
    customSection: {
      id: customId,
      type: 'custom',
      title,
      fields,
      entries,
    },
    classified,
  };
}

/**
 * Universal Custom Section Parser (Universal Entry Model).
 */
export function parseCustomSection(block: ParsedSectionBlock): {
  customSection: CustomSection;
  classified: ClassifiedContentItem[];
} {
  const customId = `custom:${generateId('sec')}`;
  const title = block.suggestedCustomTitle || block.originalHeading;
  const chunks = chunkSectionLinesIntoEntries(block.lines);
  const classified: ClassifiedContentItem[] = [];

  const fields: CustomFieldDefinition[] = [
    { id: 'title', label: 'Title / Item', type: 'text' },
    { id: 'organization', label: 'Organization / Issuer', type: 'text' },
    { id: 'date', label: 'Date', type: 'date' },
    { id: 'description', label: 'Description', type: 'textarea' },
  ];

  const entries: CustomSectionEntry[] = [];

  for (const chunk of chunks) {
    let itemTitle = '';
    let organization = '';
    let date = '';
    const descLines: string[] = [];

    for (let i = 0; i < chunk.length; i++) {
      const line = chunk[i];
      classified.push(classifyLineContent(line, 'custom'));
      const dateRange = extractDateRangeFromLine(line);

      if (dateRange && !date) {
        date = dateRange.startDate || dateRange.rawMatchedText || '';
      }

      if (line.includes('\t')) {
        const parts = line.split('\t').map((p) => p.trim()).filter(Boolean);
        if (!itemTitle && i === 0) {
          itemTitle = parts[0];
          if (parts[1]) organization = parts[1];
          continue;
        }
      }

      if (!itemTitle && i === 0) {
        itemTitle = line.replace(dateRange?.rawMatchedText || '', '').trim();
      } else if (!organization && i === 1 && !dateRange && line.length < 80) {
        organization = line;
      } else {
        descLines.push(line.replace(/^[•\-\*■➢▪▫]\s+/, '').trim());
      }
    }

    if (itemTitle) {
      entries.push({
        id: generateId('centry'),
        values: {
          title: itemTitle,
          organization: organization || '',
          date: date || '',
          description: descLines.join(' · '),
        },
      });
    }
  }

  return {
    customSection: {
      id: customId,
      type: 'custom',
      title,
      fields,
      entries,
    },
    classified,
  };
}

/**
 * Parses Skills, Certifications, and Languages into AdditionalInfo.
 */
export function parseAdditionalInfo(
  skillsLines: string[] = [],
  certLines: string[] = [],
  langLines: string[] = []
): AdditionalInfo {
  return {
    technicalSkills: skillsLines.join('\n').trim(),
    certifications: certLines.join('\n').trim(),
    languages: langLines.join(', ').replace(/\n/g, ', ').trim(),
  };
}
