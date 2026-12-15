// Per-instance sliding windows for account actions and article shares.
// Cold starts reset counters. Bound memory even for many distinct share IDs.
const MAX_BUCKETS = 10_000;
const SWEEP_INTERVAL_MS = 60_000;
let nextSweep = 0;
type Bucket = { hits: number[]; expiresAt: number };
const buckets = new Map<string, Bucket>();

export type RateLimitResult = { ok: true } | { ok: false; retryAfterMs: number };

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  if (now >= nextSweep) {
    for (const [id, entry] of buckets) {
      if (entry.expiresAt <= now) buckets.delete(id);
    }
    nextSweep = now + SWEEP_INTERVAL_MS;
  }
  const bucket = buckets.get(key) ?? { hits: [], expiresAt: 0 };
  bucket.hits = bucket.hits.filter((t) => t > cutoff);

  if (bucket.hits.length >= limit) {
    const oldest = bucket.hits[0];
    buckets.set(key, bucket);
    return { ok: false, retryAfterMs: Math.max(0, oldest + windowMs - now) };
  }

  if (!buckets.has(key) && buckets.size >= MAX_BUCKETS) {
    const oldest = buckets.keys().next();
    if (!oldest.done) buckets.delete(oldest.value);
  }
  bucket.hits.push(now);
  bucket.expiresAt = now + windowMs;
  buckets.set(key, bucket);
  return { ok: true };
}

/** Test-only: wipe all rate-limit state. */
export function _resetRateLimit(): void {
  buckets.clear();
  nextSweep = 0;
}
