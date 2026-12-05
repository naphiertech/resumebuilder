import * as crypto from 'crypto';
import { GEMINI_MODEL, LIMITS } from '../../server/config';
import { analyzeJobMatch, sanitizeResumeForAnalysis } from '../../server/jobMatchService';
import { rateLimiter, concurrencyGuard } from '../../server/security/rateLimiter';
import { jobMatchCache } from '../../server/security/cache';
import { circuitBreaker } from '../../server/security/circuitBreaker';
import { validateJobDescription, validateResumePayload } from '../../server/security/validator';
import { JobMatchResponse } from '../../server/types';

interface NetlifyEvent {
  httpMethod: string;
  path: string;
  headers: Record<string, string | undefined>;
  body: string | null;
  isBase64Encoded: boolean;
}

interface NetlifyResponse {
  statusCode: number;
  headers?: Record<string, string>;
  body: string;
}

function generateRequestId(): string {
  return `req_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

function getHeaderCaseInsensitive(
  headers: Record<string, string | undefined>,
  name: string
): string | undefined {
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers || {})) {
    if (k.toLowerCase() === lower && v) return v;
  }
  return undefined;
}

export function getNetlifyClientIp(headers: Record<string, string | undefined>): string {
  // Prefer Netlify platform-injected peer IP header (cannot be forged by external clients)
  const nfIp = getHeaderCaseInsensitive(headers, 'x-nf-client-connection-ip');
  if (nfIp) return nfIp.trim();
  const clientIp = getHeaderCaseInsensitive(headers, 'client-ip');
  if (clientIp) return clientIp.trim();
  const realIp = getHeaderCaseInsensitive(headers, 'x-real-ip');
  if (realIp) return realIp.trim();
  const forwarded = getHeaderCaseInsensitive(headers, 'x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return '127.0.0.1';
}

const SECURITY_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
};

export async function handler(event: NetlifyEvent): Promise<NetlifyResponse> {
  const requestId = generateRequestId();
  const clientIp = getNetlifyClientIp(event.headers);

  // 1. Health/Diagnostic GET check
  if (event.httpMethod === 'GET') {
    return {
      statusCode: 200,
      headers: SECURITY_HEADERS,
      body: JSON.stringify({
        status: 'ready',
        circuitBreaker: circuitBreaker.isOpen() ? 'tripped' : 'closed',
      }),
    };
  }

  // 2. Reject non-POST methods
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: SECURITY_HEADERS,
      body: JSON.stringify({
        success: false,
        error: 'METHOD_NOT_ALLOWED',
        message: 'Method not allowed. Use POST /api/job-match.',
        requestId,
      }),
    };
  }

  // 3. Quota safety circuit breaker check
  if (circuitBreaker.isOpen()) {
    const remainingSeconds = circuitBreaker.getRemainingCooldownSeconds();
    return {
      statusCode: 503,
      headers: {
        ...SECURITY_HEADERS,
        'Retry-After': String(remainingSeconds),
      },
      body: JSON.stringify({
        success: false,
        error: 'SERVICE_TEMPORARILY_UNAVAILABLE',
        message: 'Job Match is temporarily unavailable due to high AI service demand. Please try again shortly.',
        retryAfterSeconds: remainingSeconds,
        requestId,
      }),
    };
  }

  // 4. Concurrent request protection
  if (!concurrencyGuard.acquire(clientIp)) {
    return {
      statusCode: 429,
      headers: SECURITY_HEADERS,
      body: JSON.stringify({
        success: false,
        error: 'REQUEST_IN_PROGRESS',
        message: 'A Job Match analysis is already in progress. Please wait for it to complete.',
        requestId,
      }),
    };
  }

  try {
    // 5. IP rate limit check
    const rateCheck = await rateLimiter.check(clientIp);
    if (!rateCheck.allowed) {
      return {
        statusCode: 429,
        headers: {
          ...SECURITY_HEADERS,
          ...(rateCheck.retryAfterSeconds ? { 'Retry-After': String(rateCheck.retryAfterSeconds) } : {}),
        },
        body: JSON.stringify({
          success: false,
          error: rateCheck.error || 'RATE_LIMITED',
          message: rateCheck.message || 'Too many Job Match requests. Please wait a few minutes before trying again.',
          retryAfterSeconds: rateCheck.retryAfterSeconds,
          requestId,
        }),
      };
    }

    // 6. Parse body
    if (!event.body) {
      return {
        statusCode: 400,
        headers: SECURITY_HEADERS,
        body: JSON.stringify({
          success: false,
          error: 'EMPTY_BODY',
          message: 'Request body is empty.',
          requestId,
        }),
      };
    }

    let rawBody = event.body;
    if (event.isBase64Encoded) {
      rawBody = Buffer.from(event.body, 'base64').toString('utf-8');
    }

    const maxBodyBytes = LIMITS.MAX_RESUME_PAYLOAD_BYTES + 32 * 1024;
    if (Buffer.byteLength(rawBody, 'utf8') > maxBodyBytes) {
      return {
        statusCode: 413,
        headers: SECURITY_HEADERS,
        body: JSON.stringify({
          success: false,
          error: 'PAYLOAD_TOO_LARGE',
          message: 'Payload too large. Please reduce the size of your resume or job description.',
          requestId,
        }),
      };
    }

    let parsedBody: any;
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      return {
        statusCode: 400,
        headers: SECURITY_HEADERS,
        body: JSON.stringify({
          success: false,
          error: 'INVALID_JSON',
          message: 'Invalid JSON payload in request body.',
          requestId,
        }),
      };
    }

    const { resume, jobDescription } = parsedBody || {};

    // 7. Validate inputs
    const jobValidation = validateJobDescription(jobDescription);
    if (!jobValidation.valid) {
      return {
        statusCode: 400,
        headers: SECURITY_HEADERS,
        body: JSON.stringify({
          success: false,
          error: 'VALIDATION_ERROR',
          message: jobValidation.error,
          requestId,
        }),
      };
    }

    const resumeValidation = validateResumePayload(resume);
    if (!resumeValidation.valid) {
      return {
        statusCode: 400,
        headers: SECURITY_HEADERS,
        body: JSON.stringify({
          success: false,
          error: 'VALIDATION_ERROR',
          message: resumeValidation.error,
          requestId,
        }),
      };
    }

    // 8. Sanitize resume & check cache
    const normalizedJobDesc = jobValidation.normalized!;
    const cleanResume = sanitizeResumeForAnalysis(resume);
    const cleanResumeJson = JSON.stringify(cleanResume);

    const cacheKey = jobMatchCache.generateKey(cleanResumeJson, normalizedJobDesc, GEMINI_MODEL);
    const cachedResult = jobMatchCache.get(cacheKey);

    if (cachedResult) {
      const responsePayload: JobMatchResponse = {
        success: true,
        data: cachedResult,
        cached: true,
        requestId,
      };
      return {
        statusCode: 200,
        headers: SECURITY_HEADERS,
        body: JSON.stringify(responsePayload),
      };
    }

    // 9. Call Gemini AI service
    const analysis = await analyzeJobMatch(cleanResume, normalizedJobDesc);

    // 10. Cache result, record rate limit & respond
    jobMatchCache.set(cacheKey, analysis);
    await rateLimiter.record(clientIp);

    const responsePayload: JobMatchResponse = {
      success: true,
      data: analysis,
      cached: false,
      requestId,
    };

    return {
      statusCode: 200,
      headers: SECURITY_HEADERS,
      body: JSON.stringify(responsePayload),
    };
  } catch (err: any) {
    if (err?.message === 'RATE_LIMIT_EXCEEDED') {
      const remainingCooldown = circuitBreaker.getRemainingCooldownSeconds() || 60;
      return {
        statusCode: 429,
        headers: {
          ...SECURITY_HEADERS,
          'Retry-After': String(remainingCooldown),
        },
        body: JSON.stringify({
          success: false,
          error: 'RATE_LIMIT_EXCEEDED',
          message: 'Job Match is temporarily unavailable because the AI service has reached its current limit. Please try again later.',
          retryAfterSeconds: remainingCooldown,
          requestId,
        }),
      };
    }

    return {
      statusCode: 500,
      headers: SECURITY_HEADERS,
      body: JSON.stringify({
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred while analyzing the job match. Please try again.',
        requestId,
      }),
    };
  } finally {
    concurrencyGuard.release(clientIp);
  }
}
