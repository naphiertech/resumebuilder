/**
 * Centralized Security, Rate Limiting & Gemini Configuration Constants.
 */

// Model Configuration — strictly pinned to gemini-3.5-flash (with env override if configured)
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash';
export const GEMINI_MODEL = (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
export const SUPPORTED_MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'] as const;

// Token & AI Cost Bounds
export const GEMINI_MAX_OUTPUT_TOKENS = 4096;
export const GEMINI_TEMPERATURE = 0.2;

// Request Payload Size Limits
export const LIMITS = {
  MIN_JOB_DESCRIPTION_LENGTH: 20,
  MAX_JOB_DESCRIPTION_LENGTH: 12000,
  MAX_RESUME_PAYLOAD_BYTES: 100 * 1024, // 100 KB
  MAX_FIELD_LENGTH: 5000,
  MAX_BULLET_LENGTH: 2000,
  MAX_ENTRIES_PER_SECTION: 50,
  MAX_SECTIONS_COUNT: 20,
} as const;

// IP Rate Limiting Policy
export const RATE_LIMIT = {
  WINDOW_MS: 10 * 60 * 1000, // 10 minutes
  MAX_REQUESTS_PER_WINDOW: 3, // Max 3 requests per 10 minutes per IP
  DAILY_WINDOW_MS: 24 * 60 * 60 * 1000, // 24 hours
  MAX_REQUESTS_PER_DAY: 10, // Max 10 requests per 24 hours per IP
} as const;

// Duplicate Request & Response Caching Policy
export const CACHE = {
  TTL_MS: 5 * 60 * 1000, // 5 minutes
  MAX_ENTRIES: 500, // In-memory LRU boundary
} as const;

// Gemini Quota Safety Circuit Breaker Policy
export const CIRCUIT_BREAKER = {
  FAILURE_THRESHOLD: 3, // 3 consecutive 429 quota failures
  COOLDOWN_MS: 60 * 1000, // 1 minute cooldown
} as const;
