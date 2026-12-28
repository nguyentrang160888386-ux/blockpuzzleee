import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { Env, VerifiedFirebaseUser } from './types';

const FIREBASE_JWKS_URL = new URL(
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'
);
const jwks = createRemoteJWKSet(FIREBASE_JWKS_URL);

const DEFAULT_PROJECT_ID = 'block-puzzle01';

export function getFirebaseProjectId(env: Env): string {
  return (env.FIREBASE_PROJECT_ID || DEFAULT_PROJECT_ID).trim();
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function sha1Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-1', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function randomHex(byteLength: number): string {
  const buf = new Uint8Array(byteLength);
  crypto.getRandomValues(buf);
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function sanitizeNickname(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/[\u0000-\u001f<>]/g, '');
  if (!cleaned || cleaned.length > 20) return null;
  return cleaned;
}

export function sanitizeSlug(raw: string, fallback: string, maxLen = 24): string {
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, maxLen);
  return cleaned || fallback;
}

export const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Compute Vietnam-time (UTC+7) ISO week ID in `YYYY-Www` format (resets Monday 00:00 GMT+7). */
export function getIsoWeekId(timestampMs = Date.now()): string {
  const vnDate = new Date(timestampMs + VN_OFFSET_MS);
  const utc = new Date(Date.UTC(vnDate.getUTCFullYear(), vnDate.getUTCMonth(), vnDate.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

export function resolveBoardScope(
  game: string,
  rawScope: string,
  nowMs = Date.now()
): { scope: string; weekId: string } {
  if (game === 'ouchbin') return { scope: 'rescue', weekId: '' };
  const s = rawScope.trim();
  const lower = s.toLowerCase();
  if (!lower || lower === 'all' || lower === 'global' || lower === 'main') {
    return { scope: 'all', weekId: '' };
  }
  if (lower === 'week' || lower === 'weekly') {
    return { scope: 'week', weekId: getIsoWeekId(nowMs) };
  }
  if (/^\d{4}-w\d{2}$/i.test(s)) {
    return { scope: 'week', weekId: s.toUpperCase() };
  }
  return { scope: sanitizeSlug(lower, 'all', 20), weekId: '' };
}

export function normalizeScope(game: string, rawScope: string): string {
  return resolveBoardScope(game, rawScope).scope;
}

/**
 * Cryptographically verifies Firebase Auth ID token (RS256) against Google's public JWKS.
 * Requires zero IAM permissions or private service account keys.
 */
export async function verifyFirebaseBearerToken(
  authHeader: string | null,
  env: Env
): Promise<VerifiedFirebaseUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token.length < 40) return null;

  const projectId = getFirebaseProjectId(env);
  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ['RS256'],
    });
    const uid = typeof payload.sub === 'string' && payload.sub.length > 0 ? payload.sub : '';
    if (!uid) return null;
    return {
      uid,
      email: typeof payload.email === 'string' ? payload.email : '',
      name: typeof payload.name === 'string' ? payload.name : '',
      avatar: typeof payload.picture === 'string' ? payload.picture : '',
    };
  } catch {
    return null;
  }
}

export function getAllowedOrigins(env: Env): Set<string> {
  const list = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  return new Set(list);
}

export function isOriginAllowed(req: Request, env: Env): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  const reqOrigin = new URL(req.url).origin;
  if (origin === reqOrigin) return true;
  return getAllowedOrigins(env).has(origin);
}

export function buildCorsHeaders(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get('origin');
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,x-rczoxyv',
    'Access-Control-Expose-Headers': 'x-rczoxyv, x-xoci',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (origin && isOriginAllowed(req, env)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Credentials'] = 'true';
  }
  return headers;
}

export function readCookie(req: Request, name: string): string {
  const header = req.headers.get('cookie') || '';
  const match = header.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match?.[1] ? decodeURIComponent(match[1]) : '';
}

export function makeSessionCookie(name: string, value: string, req: Request): string {
  const isHttps = new URL(req.url).protocol === 'https:';
  return isHttps
    ? `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=None; Partitioned`
    : `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax`;
}

export function makeClearCookie(name: string, req: Request): string {
  const isHttps = new URL(req.url).protocol === 'https:';
  return isHttps
    ? `${name}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
    : `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`;
}

export async function allowRateLimit(
  db: D1Database,
  key: string,
  limit: number,
  windowMs: number
): Promise<boolean> {
  const now = Date.now();
  const row = await db
    .prepare('SELECT hits, reset_at FROM rate_limits WHERE key = ?')
    .bind(key)
    .first<{ hits: number; reset_at: number }>();

  if (!row || row.reset_at <= now) {
    await db
      .prepare(
        'INSERT INTO rate_limits (key, hits, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET hits = 1, reset_at = excluded.reset_at'
      )
      .bind(key, now + windowMs)
      .run();
    return true;
  }

  if (row.hits >= limit) return false;

  await db
    .prepare('UPDATE rate_limits SET hits = hits + 1 WHERE key = ?')
    .bind(key)
    .run();
  return true;
}

export function getClientIp(req: Request): string {
  return (
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '0.0.0.0'
  );
}

function getEdgeCache(): Cache | null {
  try {
    return (caches as unknown as { default?: Cache }).default || null;
  } catch {
    return null;
  }
}

const MEM_CACHE_MAX = 128;
const memCache = new Map<string, { exp: number; data: unknown }>();

function pruneMemCache(now: number) {
  if (memCache.size < MEM_CACHE_MAX) return;
  for (const [k, v] of memCache) {
    if (v.exp <= now) memCache.delete(k);
  }
  while (memCache.size >= MEM_CACHE_MAX) {
    const oldest = memCache.keys().next().value;
    if (oldest === undefined) break;
    memCache.delete(oldest);
  }
}

export async function readEdgeJson<T>(cacheKey: string): Promise<T | null> {
  const now = Date.now();
  const hitMem = memCache.get(cacheKey);
  if (hitMem) {
    if (hitMem.exp > now) return hitMem.data as T;
    memCache.delete(cacheKey);
  }
  const cache = getEdgeCache();
  if (!cache) return null;
  try {
    const req = new Request(`https://ob-edge-cache.internal/${cacheKey}`, { method: 'GET' });
    const hit = await cache.match(req);
    if (!hit) return null;
    const data = (await hit.json()) as T;
    pruneMemCache(now);
    const maxAgeMatch = /max-age=(\d+)/i.exec(hit.headers.get('Cache-Control') || '');
    const ttlMs = maxAgeMatch ? Math.max(5_000, Math.min(60_000, Number(maxAgeMatch[1]) * 1000)) : 30_000;
    memCache.set(cacheKey, { exp: now + ttlMs, data });
    return data;
  } catch {
    return null;
  }
}

export async function writeEdgeJson(cacheKey: string, data: unknown, ttlSeconds: number): Promise<void> {
  const now = Date.now();
  pruneMemCache(now);
  memCache.set(cacheKey, { exp: now + Math.max(5, Math.min(ttlSeconds, 120)) * 1000, data });
  const cache = getEdgeCache();
  if (!cache) return;
  try {
    const req = new Request(`https://ob-edge-cache.internal/${cacheKey}`, { method: 'GET' });
    const res = new Response(JSON.stringify(data), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': `public, max-age=${ttlSeconds}`,
      },
    });
    await cache.put(req, res);
  } catch {
    // Non-fatal if cache API is unavailable in local dev
  }
}

export async function purgeEdgeKeys(keys: string[]): Promise<void> {
  for (const k of keys) memCache.delete(k);
  const cache = getEdgeCache();
  if (!cache) return;
  await Promise.all(
    keys.map((k) =>
      cache.delete(new Request(`https://ob-edge-cache.internal/${k}`, { method: 'GET' })).catch(() => false)
    )
  );
}

export const SAVE_GZIP_PREFIX = 'gz:';
const SAVE_GZIP_MIN_LENGTH = 512;
const MAX_DECOMPRESSED_SAVE_BYTES = 1_572_864;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

/**
 * Conditionally gzip-compress a serialized JSON save into `gz:<base64>`.
 * Only stores the compressed form when payload >= 512 chars AND strictly smaller.
 * Safe and 100% backward-compatible with plain JSON rows.
 */
export async function encodeSaveJson(serialized: string): Promise<string> {
  if (!serialized || serialized.length < SAVE_GZIP_MIN_LENGTH) return serialized;
  if (typeof CompressionStream !== 'function') return serialized;
  try {
    const input = new Blob([serialized]).stream().pipeThrough(new CompressionStream('gzip'));
    const compressed = new Uint8Array(await new Response(input).arrayBuffer());
    const encoded = SAVE_GZIP_PREFIX + bytesToBase64(compressed);
    return encoded.length < serialized.length ? encoded : serialized;
  } catch {
    return serialized;
  }
}

/**
 * Decode a stored `game_saves.value_json` cell (supports both `gz:<base64>` and legacy plain JSON).
 * Enforces a strict byte cap during streaming decompression to protect Worker memory.
 */
export async function decodeSaveJson(stored: string | null | undefined): Promise<string | null> {
  if (typeof stored !== 'string' || !stored) return null;
  if (!stored.startsWith(SAVE_GZIP_PREFIX)) return stored;
  if (typeof DecompressionStream !== 'function') return null;
  try {
    const b64 = stored.slice(SAVE_GZIP_PREFIX.length);
    const bytes = base64ToBytes(b64);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const reader = stream.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > MAX_DECOMPRESSED_SAVE_BYTES) {
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return new TextDecoder().decode(merged);
  } catch {
    return null;
  }
}

