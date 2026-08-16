import { CIRCUIT_BREAKER } from '../config';

export class GeminiCircuitBreaker {
  private failureCount = 0;
  private trippedUntil = 0;

  isOpen(): boolean {
    if (this.trippedUntil === 0) {
      return false;
    }

    if (Date.now() > this.trippedUntil) {
      // Cooldown expired, half-open
      this.trippedUntil = 0;
      this.failureCount = 0;
      return false;
    }

    return true;
  }

  recordFailure(): void {
    this.failureCount++;
    if (this.failureCount >= CIRCUIT_BREAKER.FAILURE_THRESHOLD) {
      this.trippedUntil = Date.now() + CIRCUIT_BREAKER.COOLDOWN_MS;
    }
  }

  recordSuccess(): void {
    this.failureCount = 0;
    this.trippedUntil = 0;
  }

  getRemainingCooldownSeconds(): number {
    if (!this.isOpen()) return 0;
    return Math.max(1, Math.ceil((this.trippedUntil - Date.now()) / 1000));
  }

  reset(): void {
    this.failureCount = 0;
    this.trippedUntil = 0;
  }
}

export const circuitBreaker = new GeminiCircuitBreaker();
