import * as crypto from 'crypto';
import { CACHE, GEMINI_MODEL } from '../config';
import { JobMatchAnalysisResult } from '../types';

interface CacheEntry {
  result: JobMatchAnalysisResult;
  expiresAt: number;
}

export class JobMatchCache {
  private cache = new Map<string, CacheEntry>();

  /**
   * Generates a deterministic SHA-256 fingerprint for the analysis request.
   * Does NOT expose or store raw text as the key.
   */
  generateKey(normalizedResumeJson: string, normalizedJobDescription: string, model: string = GEMINI_MODEL): string {
    const hash = crypto.createHash('sha256');
    hash.update(`model:${model}\n`);
    hash.update(`resume:${normalizedResumeJson}\n`);
    hash.update(`job:${normalizedJobDescription}\n`);
    return hash.digest('hex');
  }

  get(key: string): JobMatchAnalysisResult | null {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.result;
  }

  set(key: string, result: JobMatchAnalysisResult, ttlMs: number = CACHE.TTL_MS): void {
    // Evict oldest if limit reached
    if (this.cache.size >= CACHE.MAX_ENTRIES) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, {
      result,
      expiresAt: Date.now() + ttlMs,
    });
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    // Return count of non-expired entries
    const now = Date.now();
    let count = 0;
    this.cache.forEach((entry, key) => {
      if (now <= entry.expiresAt) {
        count++;
      } else {
        this.cache.delete(key);
      }
    });
    return count;
  }
}

export const jobMatchCache = new JobMatchCache();
