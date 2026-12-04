import { Redis } from "@upstash/redis";

/**
 * Tiny key-value layer.
 * - On Vercel: Upstash Redis (env injected by the Vercel Marketplace integration).
 * - Locally without env: in-memory store (resets on restart, single process only).
 */
export interface KV {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  hset<T>(key: string, field: string, value: T): Promise<void>;
  hget<T>(key: string, field: string): Promise<T | null>;
  hgetall<T>(key: string): Promise<Record<string, T>>;
  lpush<T>(key: string, value: T, maxLen: number): Promise<void>;
  lrange<T>(key: string, start: number, stop: number): Promise<T[]>;
  incrWindow(key: string, ttlSeconds: number): Promise<number>;
  hincr(key: string, field: string, by?: number): Promise<number>;
}

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

function redisKV(redis: Redis): KV {
  return {
    async get<T>(key: string) {
      return (await redis.get<T>(key)) ?? null;
    },
    async set<T>(key: string, value: T, ttl?: number) {
      if (ttl) await redis.set(key, value, { ex: ttl });
      else await redis.set(key, value);
    },
    async hset<T>(key: string, field: string, value: T) {
      await redis.hset(key, { [field]: value });
    },
    async hget<T>(key: string, field: string) {
      return (await redis.hget<T>(key, field)) ?? null;
    },
    async hgetall<T>(key: string) {
      return ((await redis.hgetall<Record<string, T>>(key)) ?? {}) as Record<string, T>;
    },
    async lpush<T>(key: string, value: T, maxLen: number) {
      await redis.lpush(key, value);
      await redis.ltrim(key, 0, maxLen - 1);
    },
    async lrange<T>(key: string, start: number, stop: number) {
      return (await redis.lrange<T>(key, start, stop)) ?? [];
    },
    async hincr(key: string, field: string, by = 1) {
      return redis.hincrby(key, field, by);
    },
    async incrWindow(key: string, ttl: number) {
      const n = await redis.incr(key);
      if (n === 1) await redis.expire(key, ttl);
      return n;
    },
  };
}

type MemState = {
  values: Map<string, { v: unknown; exp?: number }>;
  hashes: Map<string, Map<string, unknown>>;
  lists: Map<string, unknown[]>;
};

function memoryKV(): KV {
  const g = globalThis as unknown as { __museeKV?: MemState };
  g.__museeKV ??= { values: new Map(), hashes: new Map(), lists: new Map() };
  const s = g.__museeKV;
  const clone = <T>(x: T): T => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
  const alive = (key: string) => {
    const e = s.values.get(key);
    if (e?.exp && e.exp < Date.now()) {
      s.values.delete(key);
      return undefined;
    }
    return e;
  };
  return {
    async get<T>(key: string) {
      const e = alive(key);
      return e ? clone(e.v as T) : null;
    },
    async set<T>(key: string, value: T, ttl?: number) {
      s.values.set(key, { v: clone(value), exp: ttl ? Date.now() + ttl * 1000 : undefined });
    },
    async hset<T>(key: string, field: string, value: T) {
      if (!s.hashes.has(key)) s.hashes.set(key, new Map());
      s.hashes.get(key)!.set(field, clone(value));
    },
    async hget<T>(key: string, field: string) {
      const v = s.hashes.get(key)?.get(field);
      return v === undefined ? null : clone(v as T);
    },
    async hgetall<T>(key: string) {
      return Object.fromEntries([...(s.hashes.get(key) ?? new Map())].map(([k, v]) => [k, clone(v as T)]));
    },
    async lpush<T>(key: string, value: T, maxLen: number) {
      const l = s.lists.get(key) ?? [];
      l.unshift(clone(value));
      s.lists.set(key, l.slice(0, maxLen));
    },
    async lrange<T>(key: string, start: number, stop: number) {
      const l = s.lists.get(key) ?? [];
      return clone(l.slice(start, stop === -1 ? undefined : stop + 1) as T[]);
    },
    async hincr(key: string, field: string, by = 1) {
      if (!s.hashes.has(key)) s.hashes.set(key, new Map());
      const h = s.hashes.get(key)!;
      const n = ((h.get(field) as number) ?? 0) + by;
      h.set(field, n);
      return n;
    },
    async incrWindow(key: string, ttl: number) {
      const e = alive(key);
      const n = ((e?.v as number) ?? 0) + 1;
      s.values.set(key, { v: n, exp: e?.exp ?? Date.now() + ttl * 1000 });
      return n;
    },
  };
}

export const kvBackend: "upstash" | "memory" = url && token ? "upstash" : "memory";
export const kv: KV = url && token ? redisKV(new Redis({ url, token })) : memoryKV();
