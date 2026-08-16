import type { IncomingMessage, ServerResponse } from 'http';
import * as crypto from 'crypto';
import { GEMINI_MODEL, LIMITS } from './config';
import { analyzeJobMatch, sanitizeResumeForAnalysis } from './jobMatchService';
import { rateLimiter, concurrencyGuard } from './security/rateLimiter';
import { jobMatchCache } from './security/cache';
import { circuitBreaker } from './security/circuitBreaker';
import { validateJobDescription, validateResumePayload } from './security/validator';
import { JobMatchResponse } from './types';

/**
 * Extracts client IP address safely from headers or socket.
 */
function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string') {
    return realIp.trim();
  }
  return req.socket.remoteAddress || '127.0.0.1';
}

/**
 * Generates a unique server-side request ID for tracing and logging.
 */
function generateRequestId(): string {
  return `req_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

/**
 * Applies security headers to API responses.
 */
function applySecurityHeaders(res: ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
}

/**
 * Reads request body stream safely with size limits.
 */
function readRequestBody(req: IncomingMessage, maxBytes = LIMITS.MAX_RESUME_PAYLOAD_BYTES + 32 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    let bytesReceived = 0;

    req.on('data', (chunk) => {
      bytesReceived += chunk.length;
      if (bytesReceived > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      body += chunk.toString('utf-8');
    });

    req.on('end', () => {
      resolve(body);
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

function sendJsonResponse(res: ServerResponse, statusCode: number, payload: JobMatchResponse, extraHeaders?: Record<string, string | number>) {
  applySecurityHeaders(res);
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

/**
 * Safe server-side diagnostic logger.
 * Never logs API keys, personal information, resume text, or job descriptions.
 */
function logJobMatchEvent(
  requestId: string,
  endpoint: string,
  ip: string,
  status: number,
  durationMs: number,
  detail: string
) {
  const timestamp = new Date().toISOString();
  console.log(
    `[${timestamp}] [JobMatch API] [${requestId}] ${endpoint} | ip: ${ip} | model: ${GEMINI_MODEL} | status: ${status} | duration: ${durationMs}ms | ${detail}`
  );
}

/**
 * Main HTTP handler for Job Match API routes.
 */
export async function handleJobMatchApiRequest(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const startTime = Date.now();
  const requestId = generateRequestId();
  const clientIp = getClientIp(req);
  const url = req.url || '';

  // 1. Diagnostic endpoint: GET /api/job-match/diagnostic
  if (req.method === 'GET' && (url === '/api/job-match/diagnostic' || url.startsWith('/api/job-match/diagnostic?'))) {
    applySecurityHeaders(res);
    logJobMatchEvent(requestId, 'GET /api/job-match/diagnostic', clientIp, 200, Date.now() - startTime, 'diagnostic health check');
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      JSON.stringify({
        status: 'ready',
        model: GEMINI_MODEL,
        provider: '@google/genai',
        circuitBreaker: circuitBreaker.isOpen() ? 'tripped' : 'closed',
        cacheEntries: jobMatchCache.size(),
      })
    );
    return;
  }

  // 2. Reject non-POST methods
  if (req.method !== 'POST') {
    logJobMatchEvent(requestId, `${req.method} ${url}`, clientIp, 405, Date.now() - startTime, 'method not allowed');
    sendJsonResponse(res, 405, {
      success: false,
      error: 'METHOD_NOT_ALLOWED',
      message: 'Method not allowed. Use POST /api/job-match.',
      requestId,
    });
    return;
  }

  // 3. Quota safety circuit breaker check
  if (circuitBreaker.isOpen()) {
    const remainingSeconds = circuitBreaker.getRemainingCooldownSeconds();
    logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 503, Date.now() - startTime, 'circuit breaker open (quota safety cooldown)');
    sendJsonResponse(
      res,
      503,
      {
        success: false,
        error: 'SERVICE_TEMPORARILY_UNAVAILABLE',
        message: 'Job Match is temporarily unavailable due to high AI service demand. Please try again shortly.',
        retryAfterSeconds: remainingSeconds,
        requestId,
      },
      { 'Retry-After': remainingSeconds }
    );
    return;
  }

  // 4. Concurrent request protection
  if (!concurrencyGuard.acquire(clientIp)) {
    logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 429, Date.now() - startTime, 'rejected concurrent request');
    sendJsonResponse(res, 429, {
      success: false,
      error: 'REQUEST_IN_PROGRESS',
      message: 'A Job Match analysis is already in progress. Please wait for it to complete.',
      requestId,
    });
    return;
  }

  try {
    // 5. IP-based rate limit check (10-min window and daily quota)
    const rateCheck = await rateLimiter.check(clientIp);
    if (!rateCheck.allowed) {
      logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 429, Date.now() - startTime, `rate limited: ${rateCheck.error}`);
      sendJsonResponse(
        res,
        429,
        {
          success: false,
          error: rateCheck.error || 'RATE_LIMITED',
          message: rateCheck.message || 'Too many Job Match requests. Please wait a few minutes before trying again.',
          retryAfterSeconds: rateCheck.retryAfterSeconds,
          requestId,
        },
        rateCheck.retryAfterSeconds ? { 'Retry-After': rateCheck.retryAfterSeconds } : undefined
      );
      return;
    }

    // 6. Read and parse request payload
    let rawBody: string;
    try {
      rawBody = await readRequestBody(req);
    } catch (err: any) {
      logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 413, Date.now() - startTime, 'payload too large');
      sendJsonResponse(res, 413, {
        success: false,
        error: 'PAYLOAD_TOO_LARGE',
        message: 'Payload too large. Please reduce the size of your resume or job description.',
        requestId,
      });
      return;
    }

    let parsedBody: any;
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 400, Date.now() - startTime, 'invalid json');
      sendJsonResponse(res, 400, {
        success: false,
        error: 'INVALID_JSON',
        message: 'Invalid JSON payload in request body.',
        requestId,
      });
      return;
    }

    const { resume, jobDescription } = parsedBody || {};

    // 7. Input validation: Job Description
    const jobValidation = validateJobDescription(jobDescription);
    if (!jobValidation.valid) {
      logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 400, Date.now() - startTime, `validation error: ${jobValidation.error}`);
      sendJsonResponse(res, 400, {
        success: false,
        error: 'VALIDATION_ERROR',
        message: jobValidation.error,
        requestId,
      });
      return;
    }

    // 8. Input validation: Resume Structure and Bounds
    const resumeValidation = validateResumePayload(resume);
    if (!resumeValidation.valid) {
      logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 400, Date.now() - startTime, `validation error: ${resumeValidation.error}`);
      sendJsonResponse(res, 400, {
        success: false,
        error: 'VALIDATION_ERROR',
        message: resumeValidation.error,
        requestId,
      });
      return;
    }

    const normalizedJobDesc = jobValidation.normalized!;
    const cleanResume = sanitizeResumeForAnalysis(resume);
    const cleanResumeJson = JSON.stringify(cleanResume);

    // 9. Duplicate Request Protection & In-Memory TTL Cache Check
    const cacheKey = jobMatchCache.generateKey(cleanResumeJson, normalizedJobDesc, GEMINI_MODEL);
    const cachedResult = jobMatchCache.get(cacheKey);

    if (cachedResult) {
      const duration = Date.now() - startTime;
      logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 200, duration, 'cache: hit (served cached analysis)');
      sendJsonResponse(res, 200, {
        success: true,
        data: cachedResult,
        cached: true,
        requestId,
      });
      return;
    }

    // 10. Call Gemini AI with pinned model and token bounds
    const result = await analyzeJobMatch(cleanResume, normalizedJobDesc);

    // Store in short-lived response cache
    jobMatchCache.set(cacheKey, result);

    // Record request timestamp for IP rate limiting
    await rateLimiter.record(clientIp);

    const duration = Date.now() - startTime;
    logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 200, duration, 'cache: miss (Gemini analysis completed)');

    sendJsonResponse(res, 200, {
      success: true,
      data: result,
      cached: false,
      requestId,
    });
  } catch (err: any) {
    const duration = Date.now() - startTime;
    const message = err?.message || '';

    if (message === 'MISSING_API_KEY') {
      logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 500, duration, 'missing gemini api key');
      sendJsonResponse(res, 500, {
        success: false,
        error: 'CONFIG_ERROR',
        message: 'Gemini API key is not configured on the server.',
        requestId,
      });
      return;
    }

    if (message === 'RATE_LIMIT_EXCEEDED') {
      logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 429, duration, 'gemini 429 rate limit exceeded');
      sendJsonResponse(res, 429, {
        success: false,
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'Job Match is temporarily unavailable because the AI service has reached its current limit. Please try again later.',
        retryAfterSeconds: 60,
        requestId,
      });
      return;
    }

    // Mask internal error safely
    logJobMatchEvent(requestId, 'POST /api/job-match', clientIp, 500, duration, `gemini service error: ${message.slice(0, 80)}`);
    sendJsonResponse(res, 500, {
      success: false,
      error: 'INTERNAL_ERROR',
      message: 'Job analysis service is temporarily unavailable. Please try again in a few moments.',
      requestId,
    });
  } finally {
    // Release concurrency lock
    concurrencyGuard.release(clientIp);
  }
}
