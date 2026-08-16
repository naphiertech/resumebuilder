import { ClassifiedContentItem, DetectedSectionType } from '../types';
import { extractDateRangeFromLine } from './dateParser';

// Comprehensive vocabulary of popular programming languages, frameworks, tools, platforms, & concepts
const KNOWN_TECH_AND_SKILLS = new Set([
  // Frontend
  'javascript', 'typescript', 'react', 'react.js', 'react js', 'next.js', 'nextjs', 'vue', 'vue.js', 'vuejs',
  'angular', 'angularjs', 'svelte', 'sveltekit', 'html', 'html5', 'css', 'css3', 'tailwind', 'tailwind css',
  'tailwindcss', 'bootstrap', 'sass', 'scss', 'less', 'redux', 'zustand', 'mobx', 'graphql', 'rest api',
  'rest apis', 'restful apis', 'webpack', 'vite', 'rollup', 'esbuild', 'babel', 'storybook', 'playwright',
  'cypress', 'jest', 'vitest', 'testing library', 'webgl', 'three.js', 'threejs', 'gsap', 'framer motion',

  // Backend & Languages
  'node.js', 'nodejs', 'express', 'express.js', 'nestjs', 'fastapi', 'flask', 'django', 'spring', 'spring boot',
  'python', 'java', 'c', 'c++', 'c#', '.net', 'asp.net', 'golang', 'go', 'rust', 'ruby', 'ruby on rails',
  'rails', 'php', 'laravel', 'scala', 'kotlin', 'swift', 'dart', 'flutter', 'elixir', 'clojure', 'r',

  // Databases & Storage
  'sql', 'postgresql', 'postgres', 'mysql', 'sqlite', 'mongodb', 'redis', 'elasticsearch', 'dynamodb',
  'cassandra', 'mariadb', 'supabase', 'firebase', 'prisma', 'typeorm', 'sequelize', 'hibernate', 'neo4j',

  // Cloud & DevOps & Infra
  'aws', 'amazon web services', 'azure', 'microsoft azure', 'gcp', 'google cloud', 'google cloud platform',
  'docker', 'kubernetes', 'k8s', 'terraform', 'ansible', 'helm', 'jenkins', 'github actions', 'gitlab ci',
  'ci/cd', 'linux', 'unix', 'bash', 'shell', 'nginx', 'apache', 'cloudflare', 'vercel', 'netlify',
  'prometheus', 'grafana', 'datadog', 'sentry', 'kafka', 'rabbitmq', 'zeromq', 'grpc',

  // Data / AI / ML
  'machine learning', 'deep learning', 'artificial intelligence', 'ai/ml', 'pytorch', 'tensorflow',
  'keras', 'scikit-learn', 'pandas', 'numpy', 'scipy', 'opencv', 'hugging face', 'langchain', 'llama-index',
  'openai', 'nlp', 'computer vision', 'data analysis', 'data visualization', 'tableau', 'power bi',

  // Tools & Design & Methodologies
  'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'trello', 'figma', 'sketch', 'adobe xd',
  'photoshop', 'illustrator', 'agile', 'scrum', 'kanban', 'microservices', 'distributed systems',
  'clean architecture', 'system design', 'oop', 'functional programming', 'tdd', 'bdd',
]);

const JOB_TITLE_KEYWORDS = [
  'engineer', 'developer', 'architect', 'lead', 'manager', 'specialist', 'consultant',
  'analyst', 'administrator', 'director', 'intern', 'associate', 'officer', 'coordinator',
  'scientist', 'designer', 'programmer', 'technician', 'supervisor', 'head', 'vice president',
  'founder', 'co-founder', 'executive', 'instructor', 'professor', 'lecturer', 'researcher',
];

const EDUCATION_DEGREE_KEYWORDS = [
  'bachelor', 'master', 'doctorate', 'ph.d', 'phd', 'b.s', 'bs', 'b.a', 'ba', 'b.tech', 'btech',
  'm.s', 'ms', 'm.a', 'ma', 'm.tech', 'mtech', 'm.b.a', 'mba', 'associate degree', 'diploma',
  'certificate', 'high school', 'secondary school', 'b.sc', 'm.sc', 'b.eng', 'm.eng',
];

const EDUCATION_INSTITUTE_KEYWORDS = [
  'university', 'college', 'institute', 'academy', 'polytechnic', 'school', 'faculty',
  'department of', 'campus', 'state university', 'national university',
];

/**
 * Checks if a string or token is a recognized technology or skill.
 */
export function isKnownSkillOrTech(text: string): boolean {
  if (!text) return false;
  const clean = text.toLowerCase().trim().replace(/^[•\-\*■,\s]+|[•\-\*■,\s]+$/g, '');
  if (KNOWN_TECH_AND_SKILLS.has(clean)) return true;

  // Check if string is a comma/bullet/pipe separated list of multiple recognized tech skills
  const tokens = clean.split(/[,|/•·\t]/).map((t) => t.trim()).filter(Boolean);
  if (tokens.length >= 2) {
    const knownCount = tokens.filter((t) => KNOWN_TECH_AND_SKILLS.has(t)).length;
    if (knownCount >= Math.ceil(tokens.length * 0.5)) return true;
  }

  // Check labeled prefixes (e.g. "Languages: Python, Go", "Tools: Docker, Git")
  if (/^(?:languages|frameworks|tools|technologies|databases|libraries|platforms|skills|backend|frontend|devops|cloud):\s*/i.test(clean)) {
    return true;
  }

  return false;
}

/**
 * Checks if a string is a job title.
 */
export function isKnownJobTitle(text: string): boolean {
  if (!text) return false;
  const clean = text.toLowerCase().trim();
  return JOB_TITLE_KEYWORDS.some((kw) => clean.includes(kw));
}

/**
 * Checks if a string contains educational terms (degree, institution, GPA/honors).
 */
export function isKnownEducationTerm(text: string): boolean {
  if (!text) return false;
  const clean = text.toLowerCase().trim();
  const hasDegree = EDUCATION_DEGREE_KEYWORDS.some((deg) => clean.includes(deg));
  const hasInstitute = EDUCATION_INSTITUTE_KEYWORDS.some((inst) => clean.includes(inst));
  const hasAcademicHonor = /cum laude|honor roll|deans? list|gpa|gwa|valedictorian|salutatorian|coursework/i.test(clean);
  return hasDegree || hasInstitute || hasAcademicHonor;
}

/**
 * Classifies a line of text into a semantic content type with confidence assessment.
 */
export function classifyLineContent(
  line: string,
  contextSection?: DetectedSectionType
): ClassifiedContentItem {
  const clean = line.trim();
  const id = `item-${Math.random().toString(36).substring(2, 9)}`;

  // 1. Contact Information
  if (/@|\.com\b|\.org\b|\.net\b|\.io\b|\.edu\b/i.test(clean)) {
    if (clean.includes('@')) {
      return {
        id,
        text: clean,
        type: 'email',
        confidenceLevel: 'high',
        confidenceScore: 98,
        suggestedDestination: 'Personal Information',
        contextSection,
      };
    }
    if (/linkedin\.com|github\.com|portfolio|http/i.test(clean)) {
      return {
        id,
        text: clean,
        type: 'url',
        confidenceLevel: 'high',
        confidenceScore: 95,
        suggestedDestination: 'Personal Information',
        contextSection,
      };
    }
  }

  // Phone number
  if (/^(?:\+?\d{1,4}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?[\d-.\s]{7,15}$/.test(clean)) {
    return {
      id,
      text: clean,
      type: 'phone',
      confidenceLevel: 'high',
      confidenceScore: 95,
      suggestedDestination: 'Personal Information',
      contextSection,
    };
  }

  // 2. Date Range / Dates
  const dateRange = extractDateRangeFromLine(clean);
  if (dateRange && (dateRange.startDate || dateRange.isCurrent)) {
    // If the line consists almost entirely of the date
    if (clean.replace(dateRange.rawMatchedText || '', '').trim().length < 5) {
      return {
        id,
        text: clean,
        type: 'dateRange',
        confidenceLevel: 'high',
        confidenceScore: 95,
        suggestedDestination: contextSection ? `${contextSection} Date` : 'Date Field',
        contextSection,
      };
    }
  }

  // 3. Bullet Point / Responsibility / Achievement
  if (/^[•\-\*■➢▪▫]\s+/.test(clean) || /^\d+\.\s+/.test(clean)) {
    return {
      id,
      text: clean,
      type: 'responsibility',
      confidenceLevel: 'high',
      confidenceScore: 90,
      suggestedDestination: contextSection === 'projects' ? 'Project Highlights' : 'Work Highlights',
      contextSection,
    };
  }

  // 4. Skills & Technologies (Crucial: identifies individual skills like "Tailwind CSS")
  if (isKnownSkillOrTech(clean)) {
    return {
      id,
      text: clean,
      type: 'skill',
      confidenceLevel: 'high',
      confidenceScore: 95,
      suggestedDestination: 'Skills & Additional Information',
      contextSection,
    };
  }

  // 5. Job Title / Role
  if (isKnownJobTitle(clean) && clean.length < 60) {
    const isHigh = contextSection === 'workExperience';
    return {
      id,
      text: clean,
      type: 'jobTitle',
      confidenceLevel: isHigh ? 'high' : 'medium',
      confidenceScore: isHigh ? 90 : 75,
      suggestedDestination: 'Work Experience (Position)',
      contextSection,
    };
  }

  // 6. Educational Degree / Institution
  if (isKnownEducationTerm(clean) && clean.length < 90) {
    const isDegree = EDUCATION_DEGREE_KEYWORDS.some((deg) => clean.toLowerCase().includes(deg));
    return {
      id,
      text: clean,
      type: isDegree ? 'degree' : 'school',
      confidenceLevel: 'high',
      confidenceScore: 90,
      suggestedDestination: 'Education',
      contextSection,
    };
  }

  // 7. Context-Aware fallback
  if (contextSection === 'skills') {
    return {
      id,
      text: clean,
      type: 'skill',
      confidenceLevel: 'high',
      confidenceScore: 85,
      suggestedDestination: 'Skills & Additional Information',
      contextSection,
    };
  }

  if (contextSection === 'certifications') {
    return {
      id,
      text: clean,
      type: 'certification',
      confidenceLevel: 'high',
      confidenceScore: 85,
      suggestedDestination: 'Certifications',
      contextSection,
    };
  }

  if (contextSection === 'activities' || contextSection === 'volunteer') {
    return {
      id,
      text: clean,
      type: 'activity',
      confidenceLevel: 'medium',
      confidenceScore: 75,
      suggestedDestination: 'Activities & Involvement',
      contextSection,
    };
  }

  // 8. Unclassified Content (to be flagged for review if standalone)
  return {
    id,
    text: clean,
    type: 'unclassified',
    confidenceLevel: 'low',
    confidenceScore: 40,
    suggestedDestination: 'Needs Review',
    contextSection,
  };
}

/**
 * Groups extracted skill lines, tokens, and classified items into a coherent Skills text string.
 */
export function groupExtractedSkills(
  classifiedItems: ClassifiedContentItem[],
  explicitSkillsLines: string[] = []
): string {
  const skillTokens: string[] = [];

  // Add explicit skills section lines
  for (const line of explicitSkillsLines) {
    if (line.trim()) {
      skillTokens.push(line.trim());
    }
  }

  // Add any standalone classified skill items that weren't inside the explicit skills section
  for (const item of classifiedItems) {
    if (item.type === 'skill' && item.contextSection !== 'skills') {
      const clean = item.text.trim();
      if (clean && !skillTokens.includes(clean)) {
        skillTokens.push(clean);
      }
    }
  }

  return skillTokens.join('\n').trim();
}
