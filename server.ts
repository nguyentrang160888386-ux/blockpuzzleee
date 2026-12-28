import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { DailyChallengeStore, type DailyBoardRow } from './src/lib/daily.ts';
import { verifyFirebaseBearerToken } from './src/lib/firebase-auth-server.ts';
import { LocalOuchApiStore, type LocalComment } from './src/lib/ouch-api.ts';
import {
  refreshRankingsSnapshot,
  refreshRatingsSnapshot,
  refreshTop100Snapshot,
  resolveOuchBlocksRoute,
  type RankingsSnapshot,
  type RatingsSnapshot,
  type Top100Snapshot,
} from './src/lib/ouchblocks.ts';

const ROOT_DIR = process.cwd();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';
const staticRoot = isProd ? path.join(ROOT_DIR, 'dist') : path.join(ROOT_DIR, 'public');
const WORKER_URL = (process.env.CLOUDFLARE_WORKER_URL || '').trim().replace(/\/+$/, '');

const dailyStore = new DailyChallengeStore();
const localApi = new LocalOuchApiStore();

function isValidWorkerBase(urlStr: string): boolean {
  if (!urlStr) return false;
  try {
    const parsed = new URL(urlStr);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function proxyToWorker(req: express.Request, res: express.Response): Promise<void> {
  try {
    const targetUrl = new URL(req.originalUrl, `${WORKER_URL}/`);
    const headers: Record<string, string> = {};
    for (const key of ['content-type', 'cookie', 'x-rczoxyv', 'authorization', 'origin']) {
      const val = req.headers[key];
      if (typeof val === 'string') headers[key] = val;
    }
    const init: RequestInit = { method: req.method, headers };
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      init.body = JSON.stringify(req.body ?? {});
      if (!headers['content-type']) headers['content-type'] = 'application/json';
    }
    const upstream = await fetch(targetUrl.toString(), init);
    res.status(upstream.status);
    for (const h of ['content-type', 'cache-control', 'x-rczoxyv', 'x-xoci']) {
      const val = upstream.headers.get(h);
      if (val) res.setHeader(h, val);
    }
    const getSetCookie = (upstream.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie;
    const setCookies = typeof getSetCookie === 'function' ? getSetCookie.call(upstream.headers) : [];
    if (setCookies.length > 0) {
      for (const c of setCookies) res.append('Set-Cookie', c);
    } else {
      const single = upstream.headers.get('set-cookie');
      if (single) res.append('Set-Cookie', single);
    }
    if (upstream.status === 204) {
      res.end();
      return;
    }
    res.send(await upstream.text());
  } catch {
    res.status(502).json({ error: 'worker_unreachable' });
  }
}

function readJsonFile<T>(relPath: string): T | null {
  try {
    const full = path.join(staticRoot, relPath);
    const fallback = path.join(ROOT_DIR, 'public', relPath);
    const target = fs.existsSync(full) ? full : fallback;
    return JSON.parse(fs.readFileSync(target, 'utf8')) as T;
  } catch {
    return null;
  }
}

function clearGuestCookies(req: express.Request, res: express.Response) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  for (const name of ['ob_player_id', 'ob_daily_uid']) {
    res.append(
      'Set-Cookie',
      secure
        ? `${name}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
        : `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`
    );
  }
}

function getDailyUid(req: express.Request, res: express.Response): string {
  const cookieHeader = String(req.headers.cookie || '');
  const match = cookieHeader.match(/(?:^|;\s*)ob_daily_uid=([a-f0-9-]{8,64})/i);
  if (match?.[1] && !localApi.isFirebaseId(match[1])) return match[1];
  const uid = crypto.randomUUID();
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.append(
    'Set-Cookie',
    secure
      ? `ob_daily_uid=${uid}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=None; Partitioned`
      : `ob_daily_uid=${uid}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax`
  );
  return uid;
}

function getPlayerId(req: express.Request, res: express.Response): string {
  const fromHeader = String(req.headers['x-rczoxyv'] || '').trim();
  const cookieHeader = String(req.headers.cookie || '');
  const match = cookieHeader.match(/(?:^|;\s*)ob_player_id=([a-f0-9-]{16,64})/i);
  const candidates = Array.from(
    new Set([fromHeader, match?.[1] || ''].filter((v) => /^[a-f0-9-]{16,64}$/i.test(v)))
  );
  for (const existing of candidates) {
    if (!localApi.isFirebaseId(existing)) {
      res.setHeader('x-rczoxyv', existing);
      return existing;
    }
  }
  const fresh = crypto.randomBytes(16).toString('hex');
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.setHeader('x-rczoxyv', fresh);
  res.append(
    'Set-Cookie',
    secure
      ? `ob_player_id=${fresh}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=None; Partitioned`
      : `ob_player_id=${fresh}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax`
  );
  return fresh;
}

async function resolvePlayerIdentity(
  req: express.Request,
  res: express.Response
): Promise<{ playerId: string; fbUser: Awaited<ReturnType<typeof verifyFirebaseBearerToken>> } | null> {
  const authHeader = req.headers.authorization;
  const hasBearer = Boolean(typeof authHeader === 'string' && authHeader.startsWith('Bearer '));
  const fbUser = hasBearer ? await verifyFirebaseBearerToken(authHeader) : null;
  if (fbUser) {
    const stableId = crypto.createHash('sha256').update(`fb:${fbUser.uid}`).digest('hex').slice(0, 32);
    localApi.markFirebaseId(stableId);
    // Never emit x-rczoxyv for Firebase users so er4.js preserves any guest token until claim runs
    return { playerId: stableId, fbUser };
  }
  if (hasBearer) {
    res.status(401).json({ error: 'token_expired' });
    return null;
  }
  return { playerId: getPlayerId(req, res), fbUser: null };
}

function sendHtmlWithFirebaseBridge(res: express.Response, filePath: string) {
  let html = fs.readFileSync(filePath, 'utf8');
  if (!html.includes('/r6lf/firebase-ouch-bridge.js') && html.includes('</body>')) {
    html = html.replace(
      '</body>',
      '<script type="module" src="/r6lf/firebase-ouch-bridge.js"></script></body>'
    );
  }
  if (!html.includes('id="obLangToggle"') && !html.includes('id="obLangToggleScript"') && !html.includes('/r6lf/ob-vi-pages.js') && html.includes('</body>')) {
    html = html.replace('</body>', '<script defer src="/r6lf/ob-vi-pages.js"></script></body>');
  }
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
}

function readDailyBaseRows(): DailyBoardRow[] {
  const snap = readJsonFile<{ rows?: DailyBoardRow[] }>('stats/daily-board.json');
  return Array.isArray(snap?.rows) ? snap.rows : [];
}

function buildBoardPayload(game: string, scope: string, limit: number, playerId: string) {
  const topRaw = readJsonFile<Top100Snapshot>('stats/top100.json');
  const topSnap = topRaw ? refreshTop100Snapshot(topRaw) : null;
  const key = game === 'ouchbin' ? 'rescue' : scope === 'all' ? 'global' : 'weekly';
  const baseRows = Array.isArray(topSnap?.boards?.[key]) ? topSnap.boards[key] : [];
  const merged = baseRows.map((r, idx) => ({ playerId: `base:${idx}`, name: r.name, score: r.score, at: 0, me: false }));
  const localRows = localApi.getBoardRows(game, scope);
  for (const r of localRows) {
    merged.push({ playerId: r.playerId, name: r.name, score: r.score, at: r.at || 0, me: r.playerId === playerId });
  }
  const mine = localApi.getPlayerScore(playerId, game, scope);
  merged.sort((a, b) => b.score - a.score || a.at - b.at || (a.playerId < b.playerId ? -1 : a.playerId > b.playerId ? 1 : 0));
  const entries = merged.slice(0, limit).map((r, i) => ({
    rank: i + 1,
    name: r.name,
    score: r.score,
    best: r.score,
    me: r.me,
  }));
  const rankRaw = readJsonFile<RankingsSnapshot>('stats/rankings.json');
  const rankKey = game === 'ouchbin' ? 'bin' : scope === 'all' ? 'main' : 'week';
  const boardCounts = rankRaw?.boards?.[rankKey] || {};
  const players =
    Object.values(boardCounts).reduce<number>((sum, n) => sum + (Number(n) || 0), 0) +
    localRows.length;
  const myRankIdx = merged.findIndex((r) => r.me);
  const me = mine
    ? { name: mine.name, score: mine.score, best: mine.score, rank: myRankIdx >= 0 ? myRankIdx + 1 : 0 }
    : null;
  return {
    game,
    scope,
    players: players || entries.length,
    entries,
    top: entries,
    me,
    me_unavailable: false,
  };
}

async function start() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use('/c3ir/ouchworld/save', express.json({ limit: '1536kb' }));
  app.use(express.json({ limit: '256kb' }));
  app.use(['/sw.js', '/registerSW.js', '/version.json'], (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    next();
  });
  app.use(['/r6lf', '/cef7'], (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    next();
  });

  // Same-origin check for browser state-changing API calls (CSRF protection)
  app.use(['/c3ir', '/t454', '/chi3', '/b1xc', '/api/daily/ouchblocks'], (req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      next();
      return;
    }
    const origin = req.headers.origin;
    if (typeof origin === 'string' && origin.length > 0) {
      const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
      try {
        const originHost = new URL(origin).host;
        if (expectedHost && originHost !== expectedHost) {
          res.status(403).json({ error: 'forbidden_origin' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'forbidden_origin' });
        return;
      }
    }
    next();
  });

  // Transparent proxy to deployed Cloudflare Worker + D1 when CLOUDFLARE_WORKER_URL is set
  if (isValidWorkerBase(WORKER_URL)) {
    app.use(['/c3ir', '/t454', '/chi3', '/b1xc', '/api/daily/ouchblocks', '/stats', '/b5j'], async (req, res, next) => {
      if (req.originalUrl.startsWith('/c3ir/er4.js')) {
        next();
        return;
      }
      await proxyToWorker(req, res);
    });
  }

  // Serve fresh timestamps on empty/live ratings, rankings, and top100 JSON endpoints
  app.get('/stats/ratings.json', (_req, res) => {
    const raw = readJsonFile<RatingsSnapshot>('stats/ratings.json');
    const live = localApi.getTally('', 'ouchstars', 'all', 'stars');
    let sum = 0;
    let count = 0;
    for (let v = 1; v <= 5; v++) {
      const c = Number(live.counts[String(v)] || 0);
      if (c > 0) {
        sum += v * c;
        count += c;
      }
    }
    res.setHeader('Cache-Control', 'no-store');
    if (count > 0) {
      res.json({ v: 1, at: Date.now(), sum, count });
      return;
    }
    if (!raw) {
      res.json({ v: 1, at: Date.now(), sum: 0, count: 0 });
      return;
    }
    res.json(refreshRatingsSnapshot(raw));
  });

  app.get('/stats/rankings.json', (_req, res) => {
    const raw = readJsonFile<RankingsSnapshot>('stats/rankings.json');
    if (!raw) {
      res.status(404).json({ error: 'rankings snapshot missing' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json(refreshRankingsSnapshot(raw));
  });

  app.get('/stats/top100.json', (_req, res) => {
    const raw = readJsonFile<Top100Snapshot>('stats/top100.json');
    if (!raw) {
      res.status(404).json({ error: 'top100 snapshot missing' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json(refreshTop100Snapshot(raw));
  });

  // OuchBlocks Player SDK (/c3ir/*) — matches Cloudflare Worker & original frontend contract
  app.get('/c3ir/geo', (_req, res) => res.json({ country: 'VN' }));
  app.get('/c3ir/me', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    res.setHeader('Cache-Control', 'no-store');
    res.json({ id: id.playerId, name: localApi.getName(id.playerId) });
  });
  app.post('/c3ir/me', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    const saved = localApi.setName(id.playerId, req.body?.name);
    if (!saved) {
      res.status(400).json({ error: 'invalid_name', message: 'Use 1-20 characters.' });
      return;
    }
    if (id.fbUser) {
      dailyStore.syncPlayerName(id.playerId, saved);
    } else {
      const cookieHeader = String(req.headers.cookie || '');
      const m = cookieHeader.match(/(?:^|;\s*)ob_daily_uid=([a-f0-9-]{8,64})/i);
      if (m?.[1] && !localApi.isFirebaseId(m[1])) {
        dailyStore.syncPlayerName(m[1], saved);
      }
    }
    res.json({ ok: true, id: id.playerId, name: saved });
  });

  // Email OTP login is disabled (Google Sign-In via Firebase Auth only)
  app.post('/c3ir/_fn/ob-auth', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ output: { ok: false, error: 'fn_off' } });
  });

  app.get('/c3ir/:game/save', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    res.setHeader('Cache-Control', 'no-store');
    res.json({ value: localApi.getSave(id.playerId, String(req.params.game || 'ouchmain')) });
  });
  app.post('/c3ir/:game/save', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    const val = req.body?.value && typeof req.body.value === 'object' ? req.body.value : {};
    res.json({ ok: true, value: localApi.setSave(id.playerId, String(req.params.game || 'ouchmain'), val) });
  });
  app.all('/c3ir/:game/claim', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    if (!id.fbUser) {
      res.json({ ok: true, conflict: null });
      return;
    }

    const fromHeader = String(req.headers['x-rczoxyv'] || '').trim();
    const cookieHeader = String(req.headers.cookie || '');
    const pm = cookieHeader.match(/(?:^|;\s*)ob_player_id=([a-f0-9-]{16,64})/i);
    const dm = cookieHeader.match(/(?:^|;\s*)ob_daily_uid=([a-f0-9-]{8,64})/i);
    const rawPlayer = fromHeader || pm?.[1] || '';
    const guestPlayerId =
      /^[a-f0-9-]{16,64}$/i.test(rawPlayer) && rawPlayer !== id.playerId && !localApi.isFirebaseId(rawPlayer)
        ? rawPlayer
        : '';
    const rawDaily = dm?.[1] || '';
    const guestDailyUid =
      /^[a-f0-9-]{8,64}$/i.test(rawDaily) && rawDaily !== id.playerId && !localApi.isFirebaseId(rawDaily)
        ? rawDaily
        : '';
    const game = String(req.params.game || 'ouchmain');

    if (req.method === 'GET') {
      const guestDaily = guestDailyUid ? dailyStore.getMergeSummary(guestDailyUid) : null;
      const guestHasData = localApi.hasSubstantiveData(guestPlayerId) || Boolean(guestDaily?.hasAnyData);
      if (!guestHasData) {
        res.setHeader('x-xoci', '1');
        clearGuestCookies(req, res);
        res.json({ ok: true, conflict: null });
        return;
      }

      const accDaily = dailyStore.getMergeSummary(id.playerId);
      const accountHasData = localApi.hasAnySaveOrScore(id.playerId) || Boolean(accDaily?.hasAnyData);
      if (!accountHasData) {
        const mergedName = localApi.mergeGuestPlayer(guestPlayerId, id.playerId, 'merge', id.fbUser.name || '');
        if (guestDailyUid) dailyStore.mergeGuestPlayer(guestDailyUid, id.playerId, mergedName || id.fbUser.name || '');
        res.setHeader('x-xoci', '1');
        clearGuestCookies(req, res);
        res.json({ ok: true, conflict: null, claimed: true });
        return;
      }

      res.json({
        ok: true,
        conflict: {
          device: { value: localApi.buildSaveSnapshot(guestPlayerId, game, guestDaily) },
          account: { value: localApi.buildSaveSnapshot(id.playerId, game, accDaily) },
        },
      });
      return;
    }

    const rawKeep = String(req.body?.keep || 'merge').toLowerCase();
    if (rawKeep === 'account') {
      if (guestPlayerId) localApi.deletePlayer(guestPlayerId);
      if (guestDailyUid) dailyStore.deletePlayer(guestDailyUid);
      res.setHeader('x-xoci', '1');
      clearGuestCookies(req, res);
      res.json({ ok: true, conflict: null, kept: 'account' });
      return;
    }

    const mode: 'merge' | 'device' = rawKeep === 'device' ? 'device' : 'merge';
    const forceReplace = mode === 'device' && req.body?.replace === true;
    const hasGuestAny = Boolean(guestPlayerId || guestDailyUid);
    if (hasGuestAny || forceReplace) {
      const mergedName = localApi.mergeGuestPlayer(guestPlayerId, id.playerId, mode, id.fbUser.name || '');
      if (mode === 'device') {
        dailyStore.mergeGuestPlayer(guestDailyUid, id.playerId, mergedName || id.fbUser.name || '', Date.now(), 'device');
      } else if (guestDailyUid) {
        dailyStore.mergeGuestPlayer(guestDailyUid, id.playerId, mergedName || id.fbUser.name || '', Date.now(), 'merge');
      }
    }
    res.setHeader('x-xoci', '1');
    clearGuestCookies(req, res);
    res.json({ ok: true, conflict: null, claimed: true, kept: mode });
  });
  app.post('/c3ir/:game/score', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    if (id.fbUser?.name && !localApi.getName(id.playerId)) {
      localApi.setName(id.playerId, id.fbUser.name);
    }
    const game = String(req.params.game || 'ouchmain');
    const scope = String(req.body?.scope || 'all');
    const result = localApi.submitScore(id.playerId, game, scope, Number(req.body?.score) || 0);
    const board = buildBoardPayload(game, scope, 100, id.playerId);
    res.json({ ...result, rank: board.me?.rank || 0, players: board.players });
  });
  app.post('/c3ir/:game/unscore', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    res.json(localApi.unscore(id.playerId, String(req.params.game || 'ouchmain'), String(req.body?.scope || 'all')));
  });
  app.get('/c3ir/:game/board', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    const game = String(req.params.game || 'ouchmain');
    const scope = String(req.query.scope || 'all');
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 100));
    res.setHeader('Cache-Control', 'no-store');
    res.json(buildBoardPayload(game, scope, limit, id.playerId));
  });
  app.get('/c3ir/:game/boards', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    const game = String(req.params.game || 'ouchmain');
    const scopes = String(req.query.scopes || 'all').split(',').map((s) => s.trim()).filter(Boolean);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 10));
    const boards: Record<string, unknown> = {};
    for (const scope of scopes) {
      boards[scope] = buildBoardPayload(game, scope, limit, id.playerId);
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({ game, boards });
  });
  app.post('/c3ir/:game/tally', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    const game = String(req.params.game || 'ouchmain');
    const scope = String(req.body?.scope || 'all');
    const field = String(req.body?.field || 'rating');
    const choice = String(req.body?.choice || '');
    if (!choice) {
      res.status(400).json({ error: 'bad_choice' });
      return;
    }
    res.json(localApi.pickTally(id.playerId, game, scope, field, choice));
  });
  app.get('/c3ir/:game/tally', async (req, res) => {
    const id = await resolvePlayerIdentity(req, res);
    if (!id) return;
    res.json(
      localApi.getTally(
        id.playerId,
        String(req.params.game || 'ouchmain'),
        String(req.query.scope || 'all'),
        String(req.query.field || 'rating')
      )
    );
  });

  // Telemetry / promo / membership (Firebase Auth Google Sign-In)
  app.get('/b5j/promo', (_req, res) => res.json({ ok: false }));
  app.post('/b5j/promo/*', (_req, res) => res.status(204).end());
  app.post('/b5j/err', (_req, res) => res.status(204).end());
  app.get('/t454/me', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const fbUser = await verifyFirebaseBearerToken(req.headers.authorization);
    if (!fbUser) {
      res.json({ logged_in: false, member: null, off: false });
      return;
    }
    res.json({
      logged_in: true,
      off: false,
      member: {
        id: fbUser.uid,
        sub: fbUser.uid,
        email: fbUser.email,
        name: fbUser.name || fbUser.email.split('@')[0] || 'Player',
        avatar: fbUser.avatar,
        guest: false,
      },
    });
  });
  app.post('/t454/logout', (req, res) => {
    res.setHeader('x-xoci', '1');
    clearGuestCookies(req, res);
    res.json({ ok: true });
  });
  app.post('/t454/delete', async (req, res) => {
    if (req.body?.confirm !== 'DELETE') {
      res.status(400).json({ ok: false, error: 'confirm_required' });
      return;
    }
    const fbUser = await verifyFirebaseBearerToken(req.headers.authorization);
    if (!fbUser) {
      res.status(401).json({ ok: false, error: 'unauthorized' });
      return;
    }
    const playerId = crypto.createHash('sha256').update(`fb:${fbUser.uid}`).digest('hex').slice(0, 32);
    localApi.deletePlayer(playerId);
    dailyStore.deletePlayer(playerId);
    res.setHeader('x-xoci', '1');
    clearGuestCookies(req, res);
    res.json({ ok: true });
  });

  // Daily Challenge backend APIs (/api/daily/ouchblocks/*)
  async function resolveDailyUid(req: express.Request, res: express.Response): Promise<string | null> {
    const authHeader = req.headers.authorization;
    const hasBearer = Boolean(typeof authHeader === 'string' && authHeader.startsWith('Bearer '));
    const fbUser = hasBearer ? await verifyFirebaseBearerToken(authHeader) : null;
    if (fbUser) {
      const uid = crypto.createHash('sha256').update(`fb:${fbUser.uid}`).digest('hex').slice(0, 32);
      localApi.markFirebaseId(uid);
      return uid;
    }
    if (hasBearer) {
      res.status(401).json({ ok: false, error: 'token_expired' });
      return null;
    }
    return getDailyUid(req, res);
  }
  app.get('/api/daily/ouchblocks/status', async (req, res) => {
    const uid = await resolveDailyUid(req, res);
    if (!uid) return;
    res.setHeader('Cache-Control', 'no-store');
    res.json(dailyStore.getStatus(uid, readDailyBaseRows()));
  });
  app.get('/api/daily/ouchblocks/board', async (req, res) => {
    const uid = await resolveDailyUid(req, res);
    if (!uid) return;
    res.setHeader('Cache-Control', 'no-store');
    res.json(dailyStore.getBoard(uid, readDailyBaseRows()));
  });
  app.post('/api/daily/ouchblocks/start', async (req, res) => {
    const uid = await resolveDailyUid(req, res);
    if (!uid) return;
    res.setHeader('Cache-Control', 'no-store');
    res.json(dailyStore.startRun(uid, req.body || {}));
  });
  app.post('/api/daily/ouchblocks/event', async (req, res) => {
    const uid = await resolveDailyUid(req, res);
    if (!uid) return;
    res.setHeader('Cache-Control', 'no-store');
    res.json(dailyStore.recordEvent(uid, req.body || {}, readDailyBaseRows()));
  });
  app.get('/api/daily/ouchblocks/invite', async (req, res) => {
    const uid = await resolveDailyUid(req, res);
    if (!uid) return;
    res.setHeader('Cache-Control', 'no-store');
    const result = dailyStore.getInvite(uid, String(req.query.code || ''), readDailyBaseRows());
    res.status(result.ok ? 200 : 404).json(result);
  });
  app.get('/api/daily/ouchblocks/friends', async (req, res) => {
    const uid = await resolveDailyUid(req, res);
    if (!uid) return;
    res.setHeader('Cache-Control', 'no-store');
    res.json(
      dailyStore.getFriends(
        uid,
        String(req.query.kind || 'received'),
        String(req.query.ref || ''),
        String(req.query.before || '')
      )
    );
  });
  app.post('/api/daily/ouchblocks/telemetry', (_req, res) => res.status(204).end());

  // Comments & likes (/chi3*)
  app.get('/chi3', (req, res) => {
    const pagePath = String(req.query.p || '/').slice(0, 200);
    const snapshot = readJsonFile<{ likes?: number; list?: LocalComment[] }>('stats/comments.json');
    const likes = localApi.getLikes(pagePath, Number(snapshot?.likes) || 0);
    const list = localApi.getComments(pagePath, Array.isArray(snapshot?.list) ? snapshot.list : []);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ likes, comments: list.length, mode: 'open', list });
  });
  app.post('/chi3/like', (req, res) => {
    const pagePath = String(req.body?.p || '/').slice(0, 200);
    const snapshot = readJsonFile<{ likes?: number }>('stats/comments.json');
    const likes = localApi.toggleLike(pagePath, Boolean(req.body?.on), Number(snapshot?.likes) || 0);
    res.json({ ok: true, likes });
  });
  app.post('/chi3/comment', (req, res) => {
    if (req.body?.website) {
      res.json({ ok: false, error: 'spam' });
      return;
    }
    const pagePath = String(req.body?.p || '/').slice(0, 200);
    const snapshot = readJsonFile<{ list?: LocalComment[] }>('stats/comments.json');
    const parentId = typeof req.body?.parent === 'string' ? req.body.parent : undefined;
    const result = localApi.addComment(
      pagePath,
      req.body?.name,
      req.body?.text,
      parentId,
      req.ip || '0.0.0.0',
      Array.isArray(snapshot?.list) ? snapshot.list : []
    );
    res.status(result.ok ? 200 : result.error === 'rate' ? 429 : 200).json(result);
  });

  // Two-way feedback tickets (/b1xc) — local fallback when CLOUDFLARE_WORKER_URL is unset
  app.get('/b1xc', async (req, res) => {
    const identity = await resolvePlayerIdentity(req, res);
    if (!identity) return;
    res.setHeader('Cache-Control', 'no-store');
    res.json(localApi.listTickets(identity.playerId, req.query.seen === '1'));
  });
  app.post('/b1xc', async (req, res) => {
    const identity = await resolvePlayerIdentity(req, res);
    if (!identity) return;
    const out = localApi.sendTicket(identity.playerId, req.body || {}, req.ip || '0.0.0.0');
    res.status(out.status).json(out.data);
  });

  // Hide outer leaderboard page (in-game leaderboard remains active)
  app.get(['/block-puzzle-torture-leaderboard', '/block-puzzle-torture-leaderboard/'], (_req, res) => {
    res.redirect(302, '/');
  });

  // Serve clean multi-page routes (/utopia, /friendly, walkthrough/level-*, bin/level-*, blog/*, guides, legal)
  app.get('*', (req, res, next) => {
    const route = resolveOuchBlocksRoute(req.path);
    if (!route) {
      next();
      return;
    }
    const candidate = path.join(staticRoot, route, 'index.html');
    const fallback = path.join(ROOT_DIR, 'public', route, 'index.html');
    const target = fs.existsSync(candidate) ? candidate : fallback;
    if (fs.existsSync(target)) {
      sendHtmlWithFirebaseBridge(res, target);
      return;
    }
    next();
  });

  if (isProd) {
    app.use(express.static(staticRoot));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(staticRoot, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa',
    });
    // Fallback unknown extensionless HTML navigations BEFORE vite.middlewares so MPA mode never returns a blank 404
    app.use((req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.path === '/' ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/src/') ||
        req.path.startsWith('/node_modules/') ||
        req.path.startsWith('/img/') ||
        req.path.startsWith('/cef7/') ||
        req.path.startsWith('/r6lf/') ||
        req.path.startsWith('/stats/') ||
        req.path.startsWith('/c3ir/') ||
        req.path.startsWith('/b5j/') ||
        req.path.startsWith('/api/') ||
        req.path.startsWith('/chi3') ||
        req.path.startsWith('/__') ||
        /\.[a-z0-9]{1,8}$/i.test(req.path) ||
        !req.accepts('html')
      ) {
        next();
        return;
      }
      const pubFile = path.join(ROOT_DIR, 'public', req.path, 'index.html');
      if (fs.existsSync(pubFile)) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.sendFile(pubFile);
        return;
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.sendFile(path.join(ROOT_DIR, 'index.html'));
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OuchBlocks server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
