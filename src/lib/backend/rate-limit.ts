import { LRUCache } from "lru-cache";

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new LRUCache<string, Bucket>({
  max: 1000,
  ttl: 60 * 60 * 1000,
});

export function rateLimit(key: string, limit: number, windowMs = 60 * 60 * 1000) {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0, retryAfter: bucket.resetAt - now };
  }

  bucket.count += 1;
  buckets.set(key, bucket);
  return { allowed: true, remaining: limit - bucket.count };
}
