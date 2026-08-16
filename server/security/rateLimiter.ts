import { RATE_LIMIT } from '../config';

export interface RateLimitCheckResult {
  allowed: boolean;
  error?: 'RATE_LIMITED' | 'DAILY_LIMIT_EXCEEDED';
  message?: string;
  retryAfterSeconds?: number;
}

/**
 * Storage interface for rate-limiting data.
 * Can be swapped for Redis / Upstash in distributed environments.
 */
export interface RateLimiterStore {
  getTimestamps(key: string): Promise<number[]>;
  addTimestamp(key: string, timestamp: number): Promise<void>;
  resetKey(key: string): Promise<void>;
}

export class InMemoryRateLimiterStore implements RateLimiterStore {
  private store = new Map<string, number[]>();

  async getTimestamps(key: string): Promise<number[]> {
    return this.store.get(key) || [];
  }

  async addTimestamp(key: string, timestamp: number): Promise<void> {
    const list = this.store.get(key) || [];
    list.push(timestamp);
    this.store.set(key, list);
  }

  async resetKey(key: string): Promise<void> {
    this.store.delete(key);
  }

  // Periodic cleanup of stale records
  cleanup(maxAgeMs: number): void {
    const now = Date.now();
    this.store.forEach((timestamps: number[], key: string) => {
      const active = timestamps.filter((t: number) => now - t < maxAgeMs);
      if (active.length === 0) {
        this.store.delete(key);
      } else {
        this.store.set(key, active);
      }
    });
  }
}

export class JobMatchRateLimiter {
  constructor(private store: RateLimiterStore = new InMemoryRateLimiterStore()) {}

  async check(ip: string): Promise<RateLimitCheckResult> {
    const now = Date.now();
    const timestamps = await this.store.getTimestamps(ip);

    // 1. Check daily limit (24 hours)
    const dayTimestamps = timestamps.filter((t) => now - t < RATE_LIMIT.DAILY_WINDOW_MS);
    if (dayTimestamps.length >= RATE_LIMIT.MAX_REQUESTS_PER_DAY) {
      const oldestInDay = Math.min(...dayTimestamps);
      const retryAfter = Math.max(1, Math.ceil((oldestInDay + RATE_LIMIT.DAILY_WINDOW_MS - now) / 1000));
      return {
        allowed: false,
        error: 'DAILY_LIMIT_EXCEEDED',
        message: 'Daily Job Match limit reached (maximum 10 analyses per 24 hours). Please try again tomorrow.',
        retryAfterSeconds: retryAfter,
      };
    }

    // 2. Check window limit (10 minutes)
    const windowTimestamps = dayTimestamps.filter((t) => now - t < RATE_LIMIT.WINDOW_MS);
    if (windowTimestamps.length >= RATE_LIMIT.MAX_REQUESTS_PER_WINDOW) {
      const oldestInWindow = Math.min(...windowTimestamps);
      const retryAfter = Math.max(1, Math.ceil((oldestInWindow + RATE_LIMIT.WINDOW_MS - now) / 1000));
      return {
        allowed: false,
        error: 'RATE_LIMITED',
        message: 'Too many Job Match requests. Please wait a few minutes before trying again.',
        retryAfterSeconds: retryAfter,
      };
    }

    return { allowed: true };
  }

  async record(ip: string): Promise<void> {
    await this.store.addTimestamp(ip, Date.now());
  }

  async reset(ip: string): Promise<void> {
    await this.store.resetKey(ip);
  }
}

/**
 * Concurrency guard to prevent multiple simultaneous Gemini requests from the same IP.
 */
export class JobMatchConcurrencyGuard {
  private activeIps = new Set<string>();

  acquire(ip: string): boolean {
    if (this.activeIps.has(ip)) {
      return false;
    }
    this.activeIps.add(ip);
    return true;
  }

  release(ip: string): void {
    this.activeIps.delete(ip);
  }

  isActive(ip: string): boolean {
    return this.activeIps.has(ip);
  }

  reset(): void {
    this.activeIps.clear();
  }
}

export const rateLimiter = new JobMatchRateLimiter();
export const concurrencyGuard = new JobMatchConcurrencyGuard();
