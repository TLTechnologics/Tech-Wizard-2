interface Bucket {
  timestamps: number[];
}

const globalForRateLimit = globalThis as unknown as {
  __twRateLimitBuckets?: Map<string, Bucket>;
};

const buckets =
  globalForRateLimit.__twRateLimitBuckets ??
  (globalForRateLimit.__twRateLimitBuckets = new Map<string, Bucket>());

export function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - params.windowMs;

  if (buckets.size > 5000) {
    for (const [k, b] of buckets.entries()) {
      const recent = b.timestamps.filter((t) => t > windowStart);
      if (recent.length === 0) buckets.delete(k);
    }
  }

  const existing = buckets.get(params.key);
  const recentTimestamps = existing
    ? existing.timestamps.filter((t) => t > windowStart)
    : [];

  if (recentTimestamps.length >= params.limit) {
    const oldest = recentTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + params.windowMs - now) / 1000)
    );
    buckets.set(params.key, { timestamps: recentTimestamps });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recentTimestamps.push(now);
  buckets.set(params.key, { timestamps: recentTimestamps });

  return {
    allowed: true,
    remaining: Math.max(0, params.limit - recentTimestamps.length),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  return realIp || "local";
}
