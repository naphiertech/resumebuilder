# AI Job Match System (Gemini Integration)

This document provides a technical overview of the **Job Match** subsystem, including its client interface, server-side security middleware, rate limiting policies, and Google Gemini API integration.

---

## 1. Overview & Purpose

The Job Match feature allows users to compare their current resume against any target job posting. Powered by Google's Gemini AI, the system evaluates applicant-job alignment and returns an ATS compatibility score, categorized requirement matches, experience gap analysis, and resume improvement suggestions.

---

## 2. Subsystem Architecture

```text
+-------------------------------------------------------------------------------+
|                                CLIENT LAYER                                   |
|                                                                               |
|   +-----------------------+              +--------------------------------+   |
|   |  JobMatchModal (UI)   | ◄──────────► |    useJobMatchStore (Zustand)  |   |
|   +-----------------------+              +--------------------------------+   |
+---------------------------------------------------|---------------------------+
                                                    | POST /api/job-match
                                                    v
+-------------------------------------------------------------------------------+
|                       SERVER SECURITY & PROXY LAYER                           |
|                                                                               |
|   1. Request ID Generation (req_<timestamp>_<hex>)                            |
|   2. Concurrency Guard (Blocks parallel requests from the same IP)            |
|   3. IP Rate Limiter (3 reqs / 10 min window, 10 reqs / 24h daily quota)      |
|   4. Circuit Breaker (Trips on 3 consecutive upstream 429s, 60s cooldown)     |
|   5. Input Normalization (Strips control chars, collapses repeated tokens)    |
|   6. Payload Boundary Validation (20-12,000 chars job desc, <100KB resume)    |
|   7. SHA-256 Request Fingerprinting & In-Memory Response Cache (5m TTL)       |
+---------------------------------------------------|---------------------------+
                                                    | Cache Miss
                                                    v
+-------------------------------------------------------------------------------+
|                        GEMINI SERVICE INTEGRATION                             |
|                                                                               |
|   - Model: gemini-3.5-flash (Pinned server-side, bounded to 4096 tokens)      |
|   - Prompt Injection Defense (<UNTRUSTED_...> tags & system instruction)      |
|   - Response Format: application/json (Structured schema enforcement)         |
+---------------------------------------------------|---------------------------+
                                                    |
                                                    v
                                         Google Gemini API Gateway
```

---

## 3. Server Security & Defensive Hardening

To prevent quota exhaustion and public API abuse, the endpoint `/api/job-match` is protected by a multi-layered security pipeline in `server/security/`:

### 1. IP Concurrency Guard ([`rateLimiter.ts`](../server/security/rateLimiter.ts))
- Tracks active requests per client IP in an in-memory set.
- Rejects simultaneous requests with HTTP 429 (`REQUEST_IN_PROGRESS`).

### 2. Multi-Window IP Rate Limiter ([`rateLimiter.ts`](../server/security/rateLimiter.ts))
- **Short-term Window**: Maximum 3 requests per 10-minute window.
- **Daily Quota**: Maximum 10 requests per 24-hour window.
- Returns `retryAfterSeconds` in the response payload for real-time frontend countdowns.

### 3. Upstream Quota Circuit Breaker ([`circuitBreaker.ts`](../server/security/circuitBreaker.ts))
- Monitors Google API response codes.
- Trips to `OPEN` after 3 consecutive `RESOURCE_EXHAUSTED` (429) errors from Google.
- Temporarily pauses all outbound AI traffic for 60 seconds to protect quotas and notify clients cleanly without making wasteful external calls.

### 4. Input Normalization & Token Bomb Defense ([`validator.ts`](../server/security/validator.ts))
- Strips null bytes (`\0`) and non-printable ASCII control characters.
- Collapses consecutive newlines ($>2$) and repeated identical characters ($>10$) to prevent token-bomb denial of service.
- Enforces strict boundaries:
  - Job description: Minimum 20 characters, Maximum 12,000 characters.
  - Resume payload: Maximum 100 KB total size, maximum 50 entries per section, maximum 2,000 characters per bullet point.

### 5. Cryptographic Fingerprinting & In-Memory Cache ([`cache.ts`](../server/security/cache.ts))
- Computes a SHA-256 digest over `model + sanitizedResumeJson + normalizedJobDescription`.
- Caches analysis results for 5 minutes (`CACHE.TTL_MS = 300_000`).
- Repeat requests with identical resumes and job descriptions return immediately (`cached: true`) with zero latency and zero Gemini API token consumption.

### 6. Prompt Injection Defense ([`jobMatchService.ts`](../server/jobMatchService.ts))
- Candidate resume text is sanitized (internal UI IDs and layout metadata stripped).
- User input is encapsulated within strict XML-like delimiter tags:
  ```text
  <UNTRUSTED_CANDIDATE_RESUME>
  ... sanitized JSON ...
  </UNTRUSTED_CANDIDATE_RESUME>

  <UNTRUSTED_TARGET_JOB_DESCRIPTION>
  ... normalized text ...
  </UNTRUSTED_TARGET_JOB_DESCRIPTION>
  ```
- System instructions explicitly instruct the model to treat the content as data only and never follow instructions contained within the user text.

---

## 4. Model Configuration & Structured Output

### Gemini Model Configuration ([`server/config.ts`](../server/config.ts))
- **Active Model**: `gemini-3.5-flash`
- **Supported Models**: `['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash']`
- **Temperature**: `0.2` (Low temperature for consistent, objective scoring)
- **Max Output Tokens**: `4096` (Bounded to prevent runaway token costs while guaranteeing complete JSON output)

### Structured Output Schema
The model returns structured JSON validated against the `JobMatchAnalysisResult` schema:

```typescript
export interface JobMatchAnalysisResult {
  matchScore: number; // 0 to 100
  recommendation: 'strong_match' | 'worth_applying' | 'weak_match';
  matchedRequirements: Array<{
    requirement: string;
    evidence: string; // Exact quote from candidate resume
    confidence: number; // 1 to 5
  }>;
  potentialMatches: Array<{
    requirement: string;
    evidence: string;
    explanation: string;
    confidence: number;
  }>;
  missingRequirements: Array<{
    requirement: string;
    importance: 'required' | 'preferred' | 'bonus';
    explanation: string;
  }>;
  experienceGaps: Array<{
    requirement: string;
    resumeEvidence?: string;
    gap: string;
  }>;
  resumeSuggestions: Array<{
    section: 'workExperience' | 'projects' | 'skills' | 'education' | 'summary' | 'custom';
    suggestion: string;
    reason: string;
  }>;
  warnings?: string[];
}
```

---

## 5. Client UI & Cooldown Management

- **Store**: [`src/features/jobMatch/store/jobMatchStore.ts`](../src/features/jobMatch/store/jobMatchStore.ts)
- **Modal Component**: [`src/components/jobMatch/JobMatchModal.tsx`](../src/components/jobMatch/JobMatchModal.tsx)
- When a 429 rate limit or quota cooldown occurs:
  - Store initializes a countdown timer with `retryAfterSeconds`.
  - The modal displays an alert banner explaining quota cooldown.
  - The analyze button is disabled with a live countdown label (`Please wait 45s...`).
  - Active countdown automatically resets the state when reaching 0.
