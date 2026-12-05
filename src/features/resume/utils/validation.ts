import { ResumeData, TemplateId } from '../types/resume';
import { normalizeExternalUrl } from './linkUtils';
import { validateDateRange } from './dateUtils';

export interface ResumeValidationIssue {
  sectionId: string;
  sectionTitle: string;
  entryId?: string;
  fieldId: string;
  fieldLabel: string;
  message: string;
  allowableWord?: string;
}

export interface TextValidationIssue {
  message: string;
  allowableWord?: string;
}

export interface ResumeValidationSummary {
  isValid: boolean;
  errorCount: number;
  sectionCounts: Record<string, number>;
  entryCounts: Record<string, number>;
  issues: ResumeValidationIssue[];
}

export interface TextValidationOptions {
  maxLength?: number;
  disallowPureNumbers?: boolean;
  allowedWords?: Iterable<string>;
}

const KNOWN_SAFE_TOKENS = new Set([
  'postgresql', 'mysql', 'mssql', 'nosql', 'graphql', 'typescript', 'javascript',
  'tailwind', 'tailwindcss', 'freecodecamp', 'hackathon', 'cyberpulse', 'aethelgard',
  'silverstone', 'infrastructure', 'microservices', 'cybersecurity', 'benchmark',
  'cryptography', 'asynchronous', 'bootstrap', 'webpack', 'nextjs', 'nestjs',
  'nuxtjs', 'reactjs', 'vuejs', 'angularjs', 'rxjs', 'ngrx', 'kubectl', 'docker',
  'kubernetes', 'terraform', 'jenkins', 'gitlab', 'github', 'bitbucket', 'vercel',
  'netlify', 'heroku', 'supabase', 'firebase', 'mongodb', 'dynamodb', 'redis',
  'kafka', 'rabbitmq', 'nginx', 'apache', 'tomcat', 'oauth', 'oauth2', 'openid',
  'saml', 'jwt', 'grpc', 'trpc', 'json', 'yaml', 'toml', 'html', 'css', 'scss',
  'sass', 'less', 'svg', 'wasm', 'webgl', 'threejs', 'playwright', 'puppeteer',
  'cypress', 'vitest', 'jest', 'pytest', 'rspec', 'junit', 'maven', 'gradle',
  'npm', 'pnpm', 'yarn', 'nvm', 'pip', 'rust', 'tokio', 'django', 'flask',
  'fastapi', 'laravel', 'symfony', 'spring', 'springboot', 'dotnet', 'aspnet',
  'blazor', 'xamarin', 'flutter', 'dart', 'kotlin', 'swift', 'swiftui', 'uikit',
  'xcode', 'android', 'ios', 'linux', 'ubuntu', 'debian', 'centos', 'fedora',
  'macos', 'windows', 'powershell', 'bash', 'zsh', 'vim', 'neovim', 'vscode',
  'figma', 'sketch', 'canva', 'jira', 'confluence', 'notion', 'slack', 'trello',
  'asana', 'linear', 'stripe', 'twilio', 'sendgrid', 'cloudinary', 'sentry',
  'datadog', 'grafana', 'prometheus', 'splunk', 'wireshark', 'burp', 'nmap',
  'owasp', 'nist', 'gdpr', 'hipaa', 'pci', 'dss', 'soc2', 'crud', 'rest',
  'restful', 'soap', 'mvc', 'mvvm', 'tdd', 'bdd', 'ddd', 'solid', 'dry', 'kiss',
  'yagni', 'agile', 'scrum', 'kanban', 'devops', 'devsecops', 'mlops', 'llm',
  'nlp', 'rag', 'ocr', 'pytorch', 'tensorflow', 'scikit', 'pandas', 'numpy',
  'scipy', 'keras', 'opencv', 'cuda', 'bachelor', 'magna', 'summa', 'laude',
  'bsit', 'bscs', 'bsis', 'bsee', 'bsce', 'bsme', 'bsba', 'lpt', 'cpa', 'engr',
  'atty', 'phd', 'msit', 'mscs', 'mba', 'mit', 'upd', 'uplb', 'upm', 'admu',
  'dlsu', 'ust', 'mapua', 'pup', 'feu', 'ue', 'ceu', 'msu', 'wmsu', 'bgc', 'ncr',
  'calabarzon', 'cebu', 'davao', 'iloilo', 'zamboanga', 'makati', 'taguig',
  'pasig', 'mandaluyong', 'quezon', 'manila', 'cawit', 'pampanga', 'bulacan',
  'cavite', 'laguna', 'batangas', 'rizal', 'full-stack', 'fullstack', 'algorithm',
  'algorithms', 'algorithmic', 'architecture', 'architectures', 'distributed',
  'multimodal', 'synchronized', 'murmur', 'tartar', 'bonbon', 'cancan', 'couscous',
  'philippines', 'filipino', 'english', 'spanish', 'french', 'conversational',
  'gdsc', 'acp', 'solaris', 'valiant', 'aurora', 'nexis', 'naphix', 'damian',
  'mercer', 'reyes', 'castro', 'juan', 'dela', 'cruz', 'https', 'xhtml',
  'pgsql', 'httpd', 'rsync', 'btrfs', 'tmpfs',
  'mngmt', 'mgmt', 'bldg', 'brgy', 'subd', 'dept', 'ctrl', 'sync', 'async',
  'tmux', 'zsh', 'rxjs', 'pyqt', 'lxml', 'svelte', 'sveltekit', 'framer',
  'tmdb', 'imdb', 'trpc', 'vite', 'prisma', 'drizzle', 'zod', 'zustand',
  'shadcn', 'lucide', 'eslint', 'prettier', 'tsconfig', 'pnpm', 'tsx', 'mjs',
  'cjs', 'yml', 'env', 'sqlite', 'postgres', 'psql', 'mtls', 'ebpf', 'curl',
  'grpc', 'k8s', 'saas', 'paas', 'iaas', 'baas', 'rbac', 'abac', 'cors',
  'sast', 'dast', 'bcrypt', 'argon2', 'hmac', 'sha256', 'ecdsa', 'quic',
  'webrtc', 'websocket', 'websockets', 'jsonb', 'uuid', 'nanoid', 'ulid',
  'regex', 'cron', 'orm', 'odm', 'etl', 'llms', 'genai', 'openai', 'gemini',
  'anthropic', 'langchain', 'pinecone', 'pgvector', 'strs', 'srcs', 'wcag',
  'aria', 'a11y', 'i18n', 'l10n', 'ttfb', 'hmac', 'txns', 'svc', 'impl',
  'mgr', 'assoc', 'exec', 'ops', 'sys', 'eng', 'arch', 'dist', 'pkg', 'cfg',
  'auth', 'acct', 'txn', 'qty', 'std', 'cnt', 'idx', 'ptr', 'refs', 'vals',
  'ctx', 'specs', 'repo', 'repos', 'prs', 'vms', 'dbs',
]);

const KNOWN_KEYBOARD_SMASH_RE =
  /(asdf|sdfg|dfgh|fghj|ghjk|hjkl|fdsa|gfds|hgfd|kjhg|lkjh|qwer|ewqr|rewq|zxcv|xcvb|cvbn|vbnm|vcxz|bvcx|nbvc|asda|sdas|gsdg|sdgs|dfgs|sdff|fgsd|qazwsx)/i;

const KEYBOARD_UPPER_SMASH = new Set([
  'ASDF', 'QWER', 'ZXCV', 'HJKL', 'DFGH', 'FGHJ', 'GHJK', 'GSDF', 'SDFF', 'AAAA', 'SSSS', 'ZZZZ',
]);

const WEIRD_MASH_BIGRAM_RE =
  /(jq|qj|qx|xq|vx|xv|zx|xz|kx|xk|kz|zk|qd|dq|qz|zq|jf|fj|jg|gj|jh|hj|jk|kj|kd|dk|kf|fk|kg|gk|fg|gf|vb|bv|sz|zs)/g;

const SAFE_CONSONANT_CLUSTER_SUFFIX_RE = /(ngths?|ghts?|tchph|nchpr)$/i;

const URL_OR_EMAIL_TOKEN_RE = /^(https?:\/\/|mailto:|www\.|[^\s@]+@[^\s@]+\.[^\s@]+$)/i;
const BARE_DOMAIN_TOKEN_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|org|net|io|dev|app|edu|ph|ai|co|xyz)(?:\/.*)?$/i;

const MONTH_OR_CURRENT_WORD_RE =
  /^(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december|present|current|ongoing|expected|spring|summer|fall|autumn|winter)$/i;

/**
 * Strips disallowed characters from Phone inputs cleanly (keeps digits & standard phone punctuation).
 */
export function filterPhoneInput(raw: string): string {
  return raw.replace(/[^0-9+\-()\s.]/g, '').slice(0, 28);
}

/**
 * Strips non-numeric characters for pure number inputs (keeps digits, optional decimal point and leading minus).
 */
export function filterNumberInput(
  raw: string,
  options: { allowNegative?: boolean; allowDecimal?: boolean } = {}
): string {
  const { allowNegative = true, allowDecimal = true } = options;
  let cleaned = '';
  let hasDecimal = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch >= '0' && ch <= '9') {
      cleaned += ch;
    } else if (allowNegative && ch === '-' && cleaned.length === 0) {
      cleaned += ch;
    } else if (allowDecimal && ch === '.' && !hasDecimal) {
      hasDecimal = true;
      cleaned += ch;
    }
  }
  return cleaned;
}

function normalizeAlphaToken(token: string): string {
  return token
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z]/g, '');
}

function toAllowedSet(allowedWords?: Iterable<string>): Set<string> | undefined {
  if (!allowedWords) return undefined;
  const set = new Set<string>();
  for (const w of allowedWords) {
    const cleaned = normalizeAlphaToken(String(w || '')).toLowerCase();
    if (cleaned) set.add(cleaned);
    const rawLower = String(w || '').trim().toLowerCase();
    if (rawLower) set.add(rawLower);
  }
  return set.size > 0 ? set : undefined;
}

function isKeyboardSmashAcronym(upperText: string): boolean {
  return (
    KEYBOARD_UPPER_SMASH.has(upperText) ||
    KNOWN_KEYBOARD_SMASH_RE.test(upperText) ||
    /([A-Z])\1{3,}/.test(upperText)
  );
}

function analyzeSingleWord(
  word: string,
  allowedSet?: Set<string>
): TextValidationIssue | null {
  const trimmedPunct = word.replace(/^[.'!?@#]+|[.'!?]+$/g, '');
  const trimmed = trimmedPunct.replace(/['’]s$/i, '').replace(/^['’]+|['’]+$/g, '');
  if (!trimmed || trimmed.length <= 2) return null;

  // Allow numeric tokens (years, counts, percentages, GPAs, e.g., 50,000+ or 99.5%)
  if (/^[\d.,+%–\-/]+$/.test(trimmed)) return null;

  const lowerFull = normalizeAlphaToken(trimmed).toLowerCase();
  if (!lowerFull) return null;
  if (
    KNOWN_SAFE_TOKENS.has(trimmed.toLowerCase()) ||
    KNOWN_SAFE_TOKENS.has(lowerFull) ||
    allowedSet?.has(trimmed.toLowerCase()) ||
    allowedSet?.has(lowerFull)
  ) {
    return null;
  }

  const fullAlpha = normalizeAlphaToken(trimmed);
  // Exempt standard uppercase acronyms & plural acronyms (TMDB, TMDBs, APIs, JWTs, SDKs, SaaS)
  if (/^[A-Z]{2,8}s?$/.test(fullAlpha)) {
    const upperBase = fullAlpha.endsWith('s') ? fullAlpha.slice(0, -1) : fullAlpha;
    if (isKeyboardSmashAcronym(upperBase)) {
      return { message: `Looks like gibberish ("${trimmed}"). Enter a valid term or acronym.` };
    }
    return null;
  }

  // Exempt prefixed mixed-case tech acronyms (gRPC, cURL, mTLS, eBPF, tRPC, iOS, macOS, xAPI)
  if (/^[a-z]{1,3}[A-Z]{2,6}s?$/.test(fullAlpha)) {
    const lowerPart = fullAlpha.toLowerCase();
    if (KNOWN_KEYBOARD_SMASH_RE.test(lowerPart)) {
      return { message: `Looks like random keyboard input ("${trimmed}").` };
    }
    return null;
  }

  // Split CamelCase parts so e.g. "TypeScript", "CyberPulse", "MovieStream" are analyzed per word part
  const camelParts = trimmed
    .replace(/([a-z\u00e0-\u00ff])([A-Z\u00c0-\u00de])/g, '$1 $2')
    .split(/\s+/)
    .filter(Boolean);

  for (const part of camelParts) {
    const alpha = normalizeAlphaToken(part);
    if (!alpha || alpha.length <= 2) continue;

    const lower = alpha.toLowerCase();
    if (KNOWN_SAFE_TOKENS.has(lower) || allowedSet?.has(lower)) continue;

    // 1. All-uppercase acronyms or pluralized acronyms up to 8 chars inside compounds
    if (/^[A-Z]{2,8}s?$/.test(alpha)) {
      const upperBase = alpha.endsWith('s') ? alpha.slice(0, -1) : alpha;
      if (isKeyboardSmashAcronym(upperBase)) {
        return { message: `Looks like gibberish ("${trimmed}"). Enter a valid term or acronym.` };
      }
      continue;
    }

    // 2. Repeated identical letter >= 4 times (e.g., aaaa, zzzz, ssss) - non-overrideable
    if (/([a-z])\1{3,}/.test(lower)) {
      return { message: `Contains repeated nonsense characters ("${trimmed}").` };
    }

    // 3. Explicit keyboard row smash patterns (asdf, qwer, gsdf, asda, zxcv) - non-overrideable
    if (KNOWN_KEYBOARD_SMASH_RE.test(lower)) {
      return { message: `Looks like random keyboard input ("${trimmed}").` };
    }

    // 4. Home-row / bottom-row gibberish runs ("asdashasgas", "gsdfgsdg", "zxcvb") - non-overrideable
    if (lower.length >= 7 && /^[asdfghjkl]+$/.test(lower)) {
      return { message: `Looks like gibberish text ("${trimmed}").` };
    }
    if (lower.length >= 5 && /^[zxcvbnm]+$/.test(lower)) {
      return { message: `Looks like gibberish text ("${trimmed}").` };
    }

    // 5. Repeating 2-4 char chunks ("ababab", "asdasd", "hahaha") - non-overrideable
    if (
      (lower.length >= 6 && /^([a-z]{2,4})\1+$/.test(lower)) ||
      /([a-z]{2})\1{2,}/.test(lower)
    ) {
      return { message: `Contains repetitive nonsense pattern ("${trimmed}").` };
    }

    // 6. Impossible consonant clusters >= 5 consecutive non-y consonants (overrideable for rare brands/names)
    if (
      /[bcdfghjklmnpqrstvwxz]{5,}/.test(lower) &&
      !SAFE_CONSONANT_CLUSTER_SUFFIX_RE.test(lower)
    ) {
      return {
        message: `Unreadable consonant sequence ("${trimmed}"). Check spelling.`,
        allowableWord: trimmed,
      };
    }

    // 7. Zero-vowel letter run >= 5 chars or extreme low-vowel run >= 10 chars (overrideable)
    const vowelMatches = lower.match(/[aeiouy]/g);
    const vowelCount = vowelMatches ? vowelMatches.length : 0;
    if ((lower.length >= 5 && vowelCount === 0) || (lower.length >= 10 && vowelCount <= 1)) {
      return {
        message: `Looks like unpronounceable gibberish ("${trimmed}").`,
        allowableWord: trimmed,
      };
    }

    // 8. Dense improbable keyboard bigrams inside a >= 6 char token (overrideable)
    const weirdMatches = lower.match(WEIRD_MASH_BIGRAM_RE);
    if (lower.length >= 6 && weirdMatches && weirdMatches.length >= 2) {
      return {
        message: `Looks like gibberish text ("${trimmed}").`,
        allowableWord: trimmed,
      };
    }
  }

  return null;
}

/**
 * Detailed gibberish scan returning both user-facing error message and optional
 * safe word override target for legitimate uncommon product names/surnames.
 */
export function detectGibberishDetailed(
  value?: string,
  allowedWords?: Iterable<string>
): TextValidationIssue | null {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Reject junk symbol runs outside normal technical punctuation
  if (/([!?*$^~`]{3,}|<script\b|<\/?iframe\b)/i.test(trimmed)) {
    return { message: 'Contains invalid symbol sequences or markup.' };
  }

  // Global repeated identical character guard (>= 5 identical letters anywhere)
  if (/([a-zA-Z])\1{4,}/.test(trimmed)) {
    return { message: 'Contains excessive repeated characters.' };
  }

  const allowedSet = toAllowedSet(allowedWords);
  const rawChunks = trimmed.split(/\s+/).filter(Boolean);
  for (const chunk of rawChunks) {
    if (URL_OR_EMAIL_TOKEN_RE.test(chunk) || BARE_DOMAIN_TOKEN_RE.test(chunk.replace(/[.,;:!?)]+$/, ''))) {
      continue;
    }

    // Split hyphenated, slash-separated, dotted package names (Next.js), or punctuated sub-tokens
    const subTokens = /^[\d.,+%–\-/]+$/.test(chunk)
      ? []
      : chunk.split(/[,.;:|•()[\]{}"“”‘’/\\&+—–-]+/).filter(Boolean);
    for (const token of subTokens) {
      const err = analyzeSingleWord(token, allowedSet);
      if (err) return err;
    }
  }

  return null;
}

/**
 * Scans free-text input for gibberish, keyboard smashes, repeated nonsense chars,
 * and excessive symbol noise while allowing normal names, places, and tech stacks.
 */
export function detectGibberish(
  value?: string,
  allowedWords?: Iterable<string>
): string | null {
  return detectGibberishDetailed(value, allowedWords)?.message ?? null;
}

export function validateTextFieldDetailed(
  value?: string,
  options: TextValidationOptions = {}
): TextValidationIssue | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();
  if (options.maxLength && value.length > options.maxLength) {
    return {
      message: `Exceeds maximum length (${options.maxLength.toLocaleString()} characters).`,
    };
  }
  if (options.disallowPureNumbers && /^\d+([.,\s/-]\d+)*$/.test(trimmed)) {
    return { message: 'Enter descriptive text rather than numbers only.' };
  }
  return detectGibberishDetailed(value, options.allowedWords);
}

export function validateTextField(
  value?: string,
  options: TextValidationOptions = {}
): string | null {
  return validateTextFieldDetailed(value, options)?.message ?? null;
}

export function validateEmailField(value?: string): string | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();
  if (/\s/.test(trimmed)) {
    return 'Email address cannot contain spaces.';
  }
  const clean = trimmed.replace(/^mailto:/i, '');
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(clean)) {
    return 'Enter a valid email address (e.g. name@example.com).';
  }
  return null;
}

export function validatePhoneField(value?: string): string | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();
  if (/[^0-9+\-()\s.]/.test(trimmed)) {
    return 'Phone numbers may only contain digits and + - ( ) characters.';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7) {
    return 'Phone number must include at least 7 digits.';
  }
  if (digits.length > 20) {
    return 'Phone number is too long (max 20 digits).';
  }
  if (/(\d)\1{7,}/.test(digits)) {
    return 'Phone number cannot be the same digit repeated.';
  }
  return null;
}

export function validateUrlField(value?: string): string | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();
  const normalized = normalizeExternalUrl(trimmed);
  if (!normalized) {
    return 'Enter a valid URL (e.g. https://github.com/username).';
  }
  try {
    const parsed = new URL(normalized);
    if (
      parsed.hostname !== 'localhost' &&
      !/\.[a-zA-Z]{2,}$/.test(parsed.hostname)
    ) {
      return 'URL must include a valid domain (e.g. .com, .org, .dev).';
    }
  } catch {
    return 'Enter a valid web address.';
  }
  return null;
}

export function validateNumberField(
  value: unknown,
  options: { min?: number; max?: number } = {}
): string | null {
  if (value === undefined || value === null || value === '') return null;
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(num)) {
    return 'Enter a valid number.';
  }
  if (options.min !== undefined && num < options.min) {
    return `Value must be at least ${options.min}.`;
  }
  if (options.max !== undefined && num > options.max) {
    return `Value must be at most ${options.max}.`;
  }
  return null;
}

export function validateYearField(value?: string): string | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();

  // Check gibberish first
  const gib = detectGibberish(trimmed);
  if (gib) return 'Enter a valid year or date (e.g. 2024 or May 2024).';

  // Exact 4-digit year (e.g. "2024")
  if (/^\d{4}$/.test(trimmed)) {
    const y = Number(trimmed);
    if (y < 1950 || y > 2035) {
      return 'Year must be between 1950 and 2035.';
    }
    return null;
  }

  // ISO date formats (YYYY-MM or YYYY-MM-DD)
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    if (y < 1950 || y > 2035 || m < 1 || m > 12) {
      return 'Enter a valid date (e.g. 2024 or 2024-05).';
    }
    return null;
  }

  // Year or Month-Year range (e.g. "2020 - 2024", "2021–Present", "Jan 2023 – Present")
  const dashSplit = trimmed.split(/\s*[-–—]\s*/);
  if (dashSplit.length === 2 && dashSplit[0] && dashSplit[1]) {
    const isSingleDateToken = (part: string): boolean => {
      if (/^\d{4}$/.test(part)) {
        const y = Number(part);
        return y >= 1950 && y <= 2035;
      }
      if (/^\d{4}-\d{2}(?:-\d{2})?$/.test(part)) {
        const y = Number(part.slice(0, 4));
        return y >= 1950 && y <= 2035;
      }
      const w = part.split(/\s+/).filter(Boolean);
      if (w.length === 1 && MONTH_OR_CURRENT_WORD_RE.test(w[0])) return true;
      if (w.length === 2 && MONTH_OR_CURRENT_WORD_RE.test(w[0].replace(/\.$/, '')) && /^\d{4}$/.test(w[1])) {
        const y = Number(w[1]);
        return y >= 1950 && y <= 2035;
      }
      return false;
    };
    if (isSingleDateToken(dashSplit[0]) && isSingleDateToken(dashSplit[1])) {
      if (/^\d{4}$/.test(dashSplit[0]) && /^\d{4}$/.test(dashSplit[1])) {
        if (Number(dashSplit[1]) < Number(dashSplit[0])) {
          return 'End year must be greater than or equal to start year.';
        }
      }
      return null;
    }
  }

  // Month/Season + Year or Present ("May 2024", "Expected 2026", "Present")
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length === 1 && MONTH_OR_CURRENT_WORD_RE.test(words[0])) {
    return null;
  }
  if (
    words.length === 2 &&
    MONTH_OR_CURRENT_WORD_RE.test(words[0].replace(/\.$/, '')) &&
    /^\d{4}$/.test(words[1])
  ) {
    const y = Number(words[1]);
    if (y >= 1950 && y <= 2035) return null;
  }

  return 'Enter a valid year or date (e.g. 2024 or May 2024).';
}

export function validateGwaField(
  value?: string,
  allowedWords?: Iterable<string>
): string | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();
  const gib = detectGibberish(trimmed, allowedWords);
  if (gib) return gib;

  // Reject standalone garbage symbols or negative GWA values
  if (/^[^\da-zA-Z]+$/.test(trimmed)) {
    return 'Enter a valid GWA/GPA or honor (e.g. 1.50 / 1.00 Cum Laude).';
  }

  return null;
}

/**
 * Helper used on paste events to prevent multi-character gibberish pastes from corrupting clean inputs.
 */
export function isBlockedGibberishPaste(
  pastedText: string,
  allowedWords?: Iterable<string>
): string | null {
  if (!pastedText || pastedText.trim().length < 4) return null;
  return detectGibberish(pastedText, allowedWords);
}

/**
 * Validates the entire active resume state across visible sections so Export & Section indicators
 * stay completely consistent with inline field checks.
 */
export function validateResumeData(
  resume: ResumeData,
  activeTemplateId: TemplateId,
  allowedWords?: Iterable<string>
): ResumeValidationSummary {
  const issues: ResumeValidationIssue[] = [];
  const sectionCounts: Record<string, number> = {};
  const entryCounts: Record<string, number> = {};

  const recordIssue = (issue: ResumeValidationIssue) => {
    issues.push(issue);
    sectionCounts[issue.sectionId] = (sectionCounts[issue.sectionId] || 0) + 1;
    if (issue.entryId) {
      entryCounts[issue.entryId] = (entryCounts[issue.entryId] || 0) + 1;
    }
  };

  // 1. Personal Info
  const p = resume.personalInfo;
  const personalChecks: Array<[string, string, TextValidationIssue | null]> = [
    ['fullName', 'Full Name', validateTextFieldDetailed(p.fullName, { maxLength: 120, disallowPureNumbers: true, allowedWords })],
    ['location', 'Location', validateTextFieldDetailed(p.location, { maxLength: 150, disallowPureNumbers: true, allowedWords })],
    ['phone', 'Phone Number', (() => { const m = validatePhoneField(p.phone); return m ? { message: m } : null; })()],
    ['email', 'Email Address', (() => { const m = validateEmailField(p.email); return m ? { message: m } : null; })()],
    ['linkedin', 'LinkedIn Profile', (() => { const m = validateUrlField(p.linkedin); return m ? { message: m } : null; })()],
    ['github', 'GitHub / Portfolio Link', (() => { const m = validateUrlField(p.github); return m ? { message: m } : null; })()],
  ];
  for (const [fieldId, fieldLabel, err] of personalChecks) {
    if (err) {
      recordIssue({
        sectionId: 'personal',
        sectionTitle: 'Personal Information',
        fieldId,
        fieldLabel,
        message: err.message,
        allowableWord: err.allowableWord,
      });
    }
  }
  if (activeTemplateId === 'professional-standard' && Array.isArray(p.headerBullets)) {
    p.headerBullets.forEach((bullet, idx) => {
      const err = validateTextFieldDetailed(bullet, { maxLength: 200, allowedWords });
      if (err) {
        recordIssue({
          sectionId: 'personal',
          sectionTitle: 'Personal Information',
          fieldId: `headerBullet-${idx}`,
          fieldLabel: `Header Highlight #${idx + 1}`,
          message: err.message,
          allowableWord: err.allowableWord,
        });
      }
    });
  }

  const visibleBodySections = (resume.sectionOrder || []).filter(
    (id) => id !== 'personal' && (activeTemplateId === 'professional-standard' || id !== 'characterReferences')
  );
  const visibleSet = new Set(visibleBodySections);

  const wrapMsg = (msg: string | null): TextValidationIssue | null =>
    msg ? { message: msg } : null;

  // 2. Education
  if (visibleSet.has('education')) {
    (resume.education || []).forEach((edu) => {
      const checks: Array<[string, string, TextValidationIssue | null]> = [
        ['institution', 'Institution / University', validateTextFieldDetailed(edu.institution, { maxLength: 200, disallowPureNumbers: true, allowedWords })],
        ['location', 'Location', validateTextFieldDetailed(edu.location, { maxLength: 150, disallowPureNumbers: true, allowedWords })],
        ['degree', 'Degree / Program', validateTextFieldDetailed(edu.degree, { maxLength: 200, disallowPureNumbers: true, allowedWords })],
        ['year', 'Graduation Year / Date', wrapMsg(validateYearField(edu.year))],
        ['major', 'Major', validateTextFieldDetailed(edu.major, { maxLength: 150, disallowPureNumbers: true, allowedWords })],
        ['minor', 'Minor', validateTextFieldDetailed(edu.minor, { maxLength: 150, disallowPureNumbers: true, allowedWords })],
        ['gwa', 'GWA & Academic Distinctions', validateGwaField(edu.gwa, allowedWords) ? detectGibberishDetailed(edu.gwa, allowedWords) || wrapMsg(validateGwaField(edu.gwa, allowedWords)) : null],
        ['coursework', 'Relevant Coursework', validateTextFieldDetailed(edu.coursework, { maxLength: 800, allowedWords })],
        ['description', 'Additional Description', validateTextFieldDetailed(edu.description, { maxLength: 800, allowedWords })],
      ];
      for (const [fieldId, fieldLabel, err] of checks) {
        if (err) {
          recordIssue({
            sectionId: 'education',
            sectionTitle: 'Education',
            entryId: edu.id,
            fieldId,
            fieldLabel,
            message: err.message,
            allowableWord: err.allowableWord,
          });
        }
      }
    });
  }

  // 3. Work Experience
  if (visibleSet.has('workExperience')) {
    (resume.workExperience || []).forEach((work) => {
      const dateErr = validateDateRange(work.startDate, work.endDate, work.isCurrent);
      const checks: Array<[string, string, TextValidationIssue | null]> = [
        ['position', 'Position / Title', validateTextFieldDetailed(work.position, { maxLength: 200, disallowPureNumbers: true, allowedWords })],
        ['company', 'Company Name', validateTextFieldDetailed(work.company, { maxLength: 200, disallowPureNumbers: true, allowedWords })],
        ['companyDescription', 'Company Description', validateTextFieldDetailed(work.companyDescription, { maxLength: 400, allowedWords })],
        ['location', 'Location', validateTextFieldDetailed(work.location, { maxLength: 150, disallowPureNumbers: true, allowedWords })],
        ['endDate', 'Employment Dates', wrapMsg(dateErr)],
      ];
      for (const [fieldId, fieldLabel, err] of checks) {
        if (err) {
          recordIssue({
            sectionId: 'workExperience',
            sectionTitle: 'Work Experience',
            entryId: work.id,
            fieldId,
            fieldLabel,
            message: err.message,
            allowableWord: err.allowableWord,
          });
        }
      }
      (work.highlights || []).forEach((bullet, idx) => {
        const err = validateTextFieldDetailed(bullet, { maxLength: 2000, allowedWords });
        if (err) {
          recordIssue({
            sectionId: 'workExperience',
            sectionTitle: 'Work Experience',
            entryId: work.id,
            fieldId: `highlight-${idx}`,
            fieldLabel: `Bullet #${idx + 1}`,
            message: err.message,
            allowableWord: err.allowableWord,
          });
        }
      });
    });
  }

  // 4. Projects
  if (visibleSet.has('projects')) {
    (resume.projects || []).forEach((proj) => {
      const checks: Array<[string, string, TextValidationIssue | null]> = [
        ['name', 'Project Name', validateTextFieldDetailed(proj.name, { maxLength: 200, allowedWords })],
        ['type', 'Project Type / Tech Stack', validateTextFieldDetailed(proj.type, { maxLength: 200, allowedWords })],
        ['year', 'Year / Date', wrapMsg(validateYearField(proj.year))],
      ];
      for (const [fieldId, fieldLabel, err] of checks) {
        if (err) {
          recordIssue({
            sectionId: 'projects',
            sectionTitle: 'Projects',
            entryId: proj.id,
            fieldId,
            fieldLabel,
            message: err.message,
            allowableWord: err.allowableWord,
          });
        }
      }
      (proj.highlights || []).forEach((bullet, idx) => {
        const err = validateTextFieldDetailed(bullet, { maxLength: 2000, allowedWords });
        if (err) {
          recordIssue({
            sectionId: 'projects',
            sectionTitle: 'Projects',
            entryId: proj.id,
            fieldId: `highlight-${idx}`,
            fieldLabel: `Bullet #${idx + 1}`,
            message: err.message,
            allowableWord: err.allowableWord,
          });
        }
      });
    });
  }

  // 5. Activities
  if (visibleSet.has('activities')) {
    (resume.activities || []).forEach((act) => {
      const dateErr = validateDateRange(act.startDate, act.endDate, act.isCurrent);
      const checks: Array<[string, string, TextValidationIssue | null]> = [
        ['organization', 'Organization / Club', validateTextFieldDetailed(act.organization, { maxLength: 200, disallowPureNumbers: true, allowedWords })],
        ['role', 'Role / Title', validateTextFieldDetailed(act.role, { maxLength: 200, disallowPureNumbers: true, allowedWords })],
        ['location', 'Location', validateTextFieldDetailed(act.location, { maxLength: 150, disallowPureNumbers: true, allowedWords })],
        ['endDate', 'Activity Dates', wrapMsg(dateErr)],
      ];
      for (const [fieldId, fieldLabel, err] of checks) {
        if (err) {
          recordIssue({
            sectionId: 'activities',
            sectionTitle: 'Activities',
            entryId: act.id,
            fieldId,
            fieldLabel,
            message: err.message,
            allowableWord: err.allowableWord,
          });
        }
      }
      (act.highlights || []).forEach((bullet, idx) => {
        const err = validateTextFieldDetailed(bullet, { maxLength: 2000, allowedWords });
        if (err) {
          recordIssue({
            sectionId: 'activities',
            sectionTitle: 'Activities',
            entryId: act.id,
            fieldId: `highlight-${idx}`,
            fieldLabel: `Bullet #${idx + 1}`,
            message: err.message,
            allowableWord: err.allowableWord,
          });
        }
      });
    });
  }

  // 6. Additional Info
  if (visibleSet.has('additional')) {
    const addChecks: Array<[string, string, TextValidationIssue | null]> = [
      ['technicalSkills', 'Technical Skills', validateTextFieldDetailed(resume.additional.technicalSkills, { maxLength: 2000, allowedWords })],
      ['certifications', 'Certifications', validateTextFieldDetailed(resume.additional.certifications, { maxLength: 2000, allowedWords })],
      ['languages', 'Languages', validateTextFieldDetailed(resume.additional.languages, { maxLength: 500, disallowPureNumbers: true, allowedWords })],
    ];
    for (const [fieldId, fieldLabel, err] of addChecks) {
      if (err) {
        recordIssue({
          sectionId: 'additional',
          sectionTitle: 'Additional',
          fieldId,
          fieldLabel,
          message: err.message,
          allowableWord: err.allowableWord,
        });
      }
    }
  }

  // 7. Character References (Professional Standard only)
  if (visibleSet.has('characterReferences')) {
    (resume.characterReferences || []).forEach((ref) => {
      const checks: Array<[string, string, TextValidationIssue | null]> = [
        ['fullName', 'Full Name', validateTextFieldDetailed(ref.fullName, { maxLength: 150, disallowPureNumbers: true, allowedWords })],
        ['relationship', 'Relationship', validateTextFieldDetailed(ref.relationship, { maxLength: 120, disallowPureNumbers: true, allowedWords })],
        ['position', 'Position / Title', validateTextFieldDetailed(ref.position, { maxLength: 150, disallowPureNumbers: true, allowedWords })],
        ['company', 'Company / Organization', validateTextFieldDetailed(ref.company, { maxLength: 150, disallowPureNumbers: true, allowedWords })],
        ['phone', 'Phone Number', wrapMsg(validatePhoneField(ref.phone))],
        ['email', 'Email Address', wrapMsg(validateEmailField(ref.email))],
      ];
      for (const [fieldId, fieldLabel, err] of checks) {
        if (err) {
          recordIssue({
            sectionId: 'characterReferences',
            sectionTitle: 'Character References',
            entryId: ref.id,
            fieldId,
            fieldLabel,
            message: err.message,
            allowableWord: err.allowableWord,
          });
        }
      }
    });
  }

  // 8. Custom Sections
  for (const sectionId of visibleBodySections) {
    const sec = resume.customSections?.[sectionId];
    if (!sec) continue;
    const titleErr = validateTextFieldDetailed(sec.title, { maxLength: 120, disallowPureNumbers: true, allowedWords });
    if (titleErr) {
      recordIssue({
        sectionId: sec.id,
        sectionTitle: sec.title,
        fieldId: 'title',
        fieldLabel: 'Section Title',
        message: titleErr.message,
        allowableWord: titleErr.allowableWord,
      });
    }

    (sec.entries || []).forEach((entry) => {
      (sec.fields || []).forEach((field) => {
        const val = entry.values?.[field.id];
        if (field.type === 'bullets' && Array.isArray(val)) {
          val.forEach((b, idx) => {
            const err = validateTextFieldDetailed(String(b), { maxLength: 2000, allowedWords });
            if (err) {
              recordIssue({
                sectionId: sec.id,
                sectionTitle: sec.title,
                entryId: entry.id,
                fieldId: `${field.id}-${idx}`,
                fieldLabel: `${field.label} #${idx + 1}`,
                message: err.message,
                allowableWord: err.allowableWord,
              });
            }
          });
          return;
        }

        let err: TextValidationIssue | null = null;
        if (field.type === 'email') err = wrapMsg(validateEmailField(String(val ?? '')));
        else if (field.type === 'tel') err = wrapMsg(validatePhoneField(String(val ?? '')));
        else if (field.type === 'url') err = wrapMsg(validateUrlField(String(val ?? '')));
        else if (field.type === 'number') {
          err = wrapMsg(validateNumberField(val, { min: field.min, max: field.max }));
        } else if (field.type === 'dateRange') {
          err = wrapMsg(validateYearField(String(val ?? '')));
        } else if (typeof val === 'string') {
          err = validateTextFieldDetailed(val, { maxLength: 2000, allowedWords });
        }

        if (err) {
          recordIssue({
            sectionId: sec.id,
            sectionTitle: sec.title,
            entryId: entry.id,
            fieldId: field.id,
            fieldLabel: field.label,
            message: err.message,
            allowableWord: err.allowableWord,
          });
        }
      });
    });
  }

  return {
    isValid: issues.length === 0,
    errorCount: issues.length,
    sectionCounts,
    entryCounts,
    issues,
  };
}
