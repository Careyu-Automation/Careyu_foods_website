import "server-only";
import { log } from "@/lib/logger";

type Bucket = { count: number; resetAt: number };

const memory = new Map<string, Bucket>();

async function upstashLimit(key: string, limit: number, windowMs: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const { Ratelimit } = await import("@upstash/ratelimit");
  const { Redis } = await import("@upstash/redis");
  const cache = globalThis as unknown as { careyuRatelimit?: InstanceType<typeof Ratelimit> };
  if (!cache.careyuRatelimit) {
    cache.careyuRatelimit = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(limit, `${windowMs} ms`),
      prefix: "careyu",
    });
  }
  const result = await cache.careyuRatelimit.limit(key);
  return result.success;
}

async function redisLimit(key: string, limit: number, windowMs: number) {
  if (!process.env.REDIS_URL) return null;
  try {
    const { default: Redis } = await import("ioredis");
    const cache = globalThis as unknown as { careyuRedis?: InstanceType<typeof Redis> };
    if (!cache.careyuRedis) {
      cache.careyuRedis = new Redis(process.env.REDIS_URL, {
        maxRetriesPerRequest: 1,
        connectTimeout: 500,
        enableOfflineQueue: false,
        lazyConnect: true,
      });
    }
    const redis = cache.careyuRedis;
    if (redis.status === "wait") await redis.connect().catch(() => undefined);
    const redisKey = `rl:${key}`;
    const count = await redis.incr(redisKey);
    if (count === 1) await redis.pexpire(redisKey, windowMs);
    return count <= limit;
  } catch (error) {
    log("warn", "redis.ratelimit_failed", { message: error instanceof Error ? error.message : "error" });
    return null;
  }
}

function memoryLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = memory.get(key);
  if (!bucket || bucket.resetAt < now) {
    memory.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}

export async function rateLimit(key: string, limit = 10, windowMs = 60_000) {
  const upstash = await upstashLimit(key, limit, windowMs).catch(() => null);
  if (upstash != null) return upstash;
  const redis = await redisLimit(key, limit, windowMs);
  if (redis != null) return redis;
  return memoryLimit(key, limit, windowMs);
}
