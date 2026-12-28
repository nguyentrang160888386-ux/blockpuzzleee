import {
  cleanupDailyTables,
  deleteDailyPlayerData,
  getUtcDayId,
  handleDailyBoard,
  handleDailyEvent,
  handleDailyFriends,
  handleDailyInvite,
  handleDailyStart,
  handleDailyStatus,
  mergeDailyGuestIntoAccount,
  readDailyMergeSummary,
  syncDailyPlayerName,
  type DailyMergeSummary,
} from './daily';
import {
  allowRateLimit,
  buildCorsHeaders,
  decodeSaveJson,
  encodeSaveJson,
  getClientIp,
  getIsoWeekId,
  isOriginAllowed,
  makeClearCookie,
  makeSessionCookie,
  purgeEdgeKeys,
  randomHex,
  readCookie,
  readEdgeJson,
  resolveBoardScope,
  sanitizeNickname,
  sanitizeSlug,
  sha256Hex,
  verifyFirebaseBearerToken,
  writeEdgeJson,
} from './security';
import {
  cleanupOldTickets,
  deletePlayerTickets,
  ensureTicketSchema,
  getTicketSchemaStatements,
  handleDiscordInteraction,
  handleTicketGet,
  handleTicketPost,
} from './tickets';
import type { CommentItem, Env, VerifiedFirebaseUser } from './types';

let schemaReadyPromise: Promise<void> | null = null;

function ensureSchema(db: D1Database): Promise<void> {
  if (schemaReadyPromise) return schemaReadyPromise;
  schemaReadyPromise = (async () => {
    await db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS players (
        player_id TEXT PRIMARY KEY,
        firebase_uid TEXT UNIQUE,
        email TEXT,
        name TEXT NOT NULL DEFAULT '',
        avatar TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS game_saves (
        player_id TEXT NOT NULL,
        game TEXT NOT NULL,
        value_json TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (player_id, game)
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS scores (
        game TEXT NOT NULL,
        scope TEXT NOT NULL,
        week_id TEXT NOT NULL DEFAULT '',
        player_id TEXT NOT NULL,
        name TEXT NOT NULL DEFAULT 'Player',
        score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100000),
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (game, scope, week_id, player_id)
      )`),
      db.prepare('CREATE INDEX IF NOT EXISTS idx_scores_board ON scores (game, scope, week_id, score DESC, updated_at ASC)'),
      db.prepare('CREATE INDEX IF NOT EXISTS idx_scores_player ON scores (player_id)'),
      db.prepare(`CREATE TABLE IF NOT EXISTS ratings_votes (
        game TEXT NOT NULL,
        scope TEXT NOT NULL,
        field TEXT NOT NULL,
        player_id TEXT NOT NULL,
        choice TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (game, scope, field, player_id)
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS rating_aggregates (
        game TEXT NOT NULL,
        scope TEXT NOT NULL,
        field TEXT NOT NULL,
        choice TEXT NOT NULL,
        cnt INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (game, scope, field, choice)
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS daily_players (
        uid TEXT PRIMARY KEY,
        ref TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL DEFAULT 'Player',
        invite TEXT NOT NULL,
        streak INTEGER NOT NULL DEFAULT 0,
        last_move_date TEXT,
        week_mask INTEGER NOT NULL DEFAULT 0,
        last_week_date TEXT NOT NULL,
        day TEXT NOT NULL,
        settled INTEGER NOT NULL DEFAULT 0,
        stars INTEGER NOT NULL DEFAULT 0,
        ms INTEGER NOT NULL DEFAULT 0,
        assisted INTEGER NOT NULL DEFAULT 0,
        helped INTEGER NOT NULL DEFAULT 0,
        pal TEXT,
        updated_at INTEGER NOT NULL
      )`),
      db.prepare('CREATE INDEX IF NOT EXISTS idx_daily_board ON daily_players (day, settled, stars DESC, ms ASC, updated_at ASC)'),
      db.prepare('CREATE INDEX IF NOT EXISTS idx_daily_invite ON daily_players (invite)'),
      db.prepare(`CREATE TABLE IF NOT EXISTS daily_runs (
        run_id TEXT PRIMARY KEY,
        uid TEXT NOT NULL,
        day TEXT NOT NULL,
        official INTEGER NOT NULL DEFAULT 1,
        max_stage INTEGER NOT NULL DEFAULT 0,
        finished INTEGER NOT NULL DEFAULT 0,
        code TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`),
      db.prepare('CREATE INDEX IF NOT EXISTS idx_daily_runs_uid ON daily_runs (uid, day)'),
      db.prepare(`CREATE TABLE IF NOT EXISTS daily_helps (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        day         TEXT NOT NULL,
        target_uid  TEXT NOT NULL,
        target_ref  TEXT NOT NULL,
        target_name TEXT NOT NULL DEFAULT 'Player',
        helper_uid  TEXT NOT NULL,
        helper_ref  TEXT NOT NULL,
        helper_name TEXT NOT NULL DEFAULT 'Player',
        ms          INTEGER NOT NULL,
        created_at  INTEGER NOT NULL,
        UNIQUE (day, helper_uid, target_uid)
      )`),
      db.prepare('CREATE INDEX IF NOT EXISTS idx_daily_helps_target ON daily_helps (day, target_ref, id DESC)'),
      db.prepare('CREATE INDEX IF NOT EXISTS idx_daily_helps_helper ON daily_helps (day, helper_ref, id DESC)'),
      db.prepare(`CREATE TABLE IF NOT EXISTS comments (
        id TEXT PRIMARY KEY,
        page_path TEXT NOT NULL,
        parent_id TEXT,
        author TEXT NOT NULL,
        text TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )`),
      db.prepare('CREATE INDEX IF NOT EXISTS idx_comments_page ON comments (page_path, created_at DESC)'),
      db.prepare(`CREATE TABLE IF NOT EXISTS page_likes (
        page_path TEXT PRIMARY KEY,
        likes INTEGER NOT NULL DEFAULT 0
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS page_like_votes (
        page_path TEXT NOT NULL,
        voter_hash TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (page_path, voter_hash)
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS rate_limits (
        key TEXT PRIMARY KEY,
        hits INTEGER NOT NULL,
        reset_at INTEGER NOT NULL
      )`),
      db.prepare('CREATE INDEX IF NOT EXISTS idx_rate_limits_reset ON rate_limits (reset_at)'),
      ...getTicketSchemaStatements(db),
    ]);
  })().catch((err) => {
    schemaReadyPromise = null;
    throw err;
  });
  return schemaReadyPromise;
}

function json(
  data: unknown,
  req: Request,
  env: Env,
  init?: { status?: number; cacheControl?: string; extraHeaders?: Record<string, string>; setCookies?: string[] }
): Response {
  const headers = new Headers(buildCorsHeaders(req, env));
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', init?.cacheControl || 'no-store');
  if (init?.extraHeaders) {
    for (const [k, v] of Object.entries(init.extraHeaders)) headers.set(k, v);
  }
  if (init?.setCookies) {
    for (const c of init.setCookies) headers.append('Set-Cookie', c);
  }
  return new Response(JSON.stringify(data), { status: init?.status || 200, headers });
}

async function readJsonBody(req: Request, maxBytes = 262_144): Promise<Record<string, unknown>> {
  try {
    const text = await req.text();
    if (!text || text.length > maxBytes) return {};
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

interface PlayerIdentity {
  playerId: string;
  fbUser: VerifiedFirebaseUser | null;
  setCookies: string[];
  existingName?: string | null;
  tokenExpired?: boolean;
}

function getIdentityHeaders(identity: PlayerIdentity, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {};
  if (!identity.fbUser) {
    headers['x-rczoxyv'] = identity.playerId;
  }
  if (extra) {
    Object.assign(headers, extra);
  }
  return headers;
}

async function resolvePlayerIdentity(req: Request, env: Env): Promise<PlayerIdentity> {
  const authHeader = req.headers.get('authorization');
  const hasBearer = Boolean(authHeader && authHeader.startsWith('Bearer '));
  const fbUser = hasBearer ? await verifyFirebaseBearerToken(authHeader, env) : null;
  if (fbUser) {
    const playerId = (await sha256Hex(`fb:${fbUser.uid}`)).slice(0, 32);
    return { playerId, fbUser, setCookies: [] };
  }
  if (hasBearer) {
    return { playerId: '', fbUser: null, setCookies: [], tokenExpired: true };
  }

  const fromHeader = (req.headers.get('x-rczoxyv') || '').trim();
  const fromCookie = readCookie(req, 'ob_player_id');
  const candidates = Array.from(new Set([fromHeader, fromCookie].filter((v) => /^[a-f0-9-]{16,64}$/i.test(v))));
  for (const existing of candidates) {
    const row = await env.DB
      .prepare('SELECT name, firebase_uid FROM players WHERE player_id = ?')
      .bind(existing)
      .first<{ name: string; firebase_uid: string | null }>();
    // Never let an unauthenticated session reuse or overwrite a Firebase-authenticated player ID
    if (!row?.firebase_uid) {
      return {
        playerId: existing,
        fbUser: null,
        setCookies: [],
        existingName: row ? row.name || '' : null,
      };
    }
  }

  const fresh = randomHex(16);
  return {
    playerId: fresh,
    fbUser: null,
    setCookies: [makeSessionCookie('ob_player_id', fresh, req)],
    existingName: null,
  };
}

async function resolveDailyIdentity(
  req: Request,
  env: Env
): Promise<{ uid: string; setCookies: string[]; fbUser: VerifiedFirebaseUser | null; tokenExpired?: boolean }> {
  const authHeader = req.headers.get('authorization');
  const hasBearer = Boolean(authHeader && authHeader.startsWith('Bearer '));
  const fbUser = hasBearer ? await verifyFirebaseBearerToken(authHeader, env) : null;
  if (fbUser) {
    const uid = (await sha256Hex(`fb:${fbUser.uid}`)).slice(0, 32);
    return { uid, setCookies: [], fbUser };
  }
  if (hasBearer) {
    return { uid: '', setCookies: [], fbUser: null, tokenExpired: true };
  }

  const existing = readCookie(req, 'ob_daily_uid');
  if (/^[a-f0-9-]{8,64}$/i.test(existing)) {
    const owned = await env.DB
      .prepare('SELECT 1 AS ok FROM players WHERE player_id = ? AND firebase_uid IS NOT NULL')
      .bind(existing)
      .first();
    if (!owned) {
      return { uid: existing, setCookies: [], fbUser: null };
    }
  }
  const fresh = crypto.randomUUID();
  return { uid: fresh, setCookies: [makeSessionCookie('ob_daily_uid', fresh, req)], fbUser: null };
}

async function readPlayerName(db: D1Database, playerId: string): Promise<string | null> {
  const row = await db
    .prepare('SELECT name FROM players WHERE player_id = ?')
    .bind(playerId)
    .first<{ name: string }>();
  return row ? row.name || '' : null;
}

async function ensurePlayerRow(db: D1Database, identity: PlayerIdentity, fallbackToFbName = true): Promise<string> {
  const now = Date.now();
  const row = await db
    .prepare('SELECT name, firebase_uid FROM players WHERE player_id = ?')
    .bind(identity.playerId)
    .first<{ name: string; firebase_uid: string | null }>();

  if (!row) {
    const initName =
      fallbackToFbName && identity.fbUser ? sanitizeNickname(identity.fbUser.name) || '' : '';
    await db
      .prepare(
        `INSERT INTO players (player_id, firebase_uid, email, name, avatar, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(player_id) DO NOTHING`
      )
      .bind(
        identity.playerId,
        identity.fbUser?.uid || null,
        identity.fbUser?.email || null,
        initName,
        identity.fbUser?.avatar || null,
        now,
        now
      )
      .run();
    return initName;
  }

  if (identity.fbUser && !row.firebase_uid) {
    try {
      await db
        .prepare('UPDATE players SET firebase_uid = ?, email = ?, avatar = ?, updated_at = ? WHERE player_id = ? AND firebase_uid IS NULL')
        .bind(identity.fbUser.uid, identity.fbUser.email || null, identity.fbUser.avatar || null, now, identity.playerId)
        .run();
    } catch {
      // Ignore UNIQUE conflict if the same firebase_uid is already bound
    }
  }

  if (fallbackToFbName && identity.fbUser && !row.name) {
    const fbName = sanitizeNickname(identity.fbUser.name) || '';
    if (fbName) {
      await db
        .prepare('UPDATE players SET name = ?, updated_at = ? WHERE player_id = ?')
        .bind(fbName, now, identity.playerId)
        .run();
      return fbName;
    }
  }
  return row.name || '';
}

function clearGuestSessionCookies(req: Request): string[] {
  return [makeClearCookie('ob_player_id', req), makeClearCookie('ob_daily_uid', req)];
}

async function resolveGuestIdsForClaim(
  req: Request,
  db: D1Database,
  accountPlayerId: string
): Promise<{ guestPlayerId: string; guestDailyUid: string }> {
  const fromHeader = (req.headers.get('x-rczoxyv') || '').trim();
  const fromCookie = readCookie(req, 'ob_player_id');
  const rawPlayer = fromHeader || fromCookie;
  let guestPlayerId = '';
  if (/^[a-f0-9-]{16,64}$/i.test(rawPlayer) && rawPlayer !== accountPlayerId) {
    const row = await db
      .prepare('SELECT firebase_uid FROM players WHERE player_id = ?')
      .bind(rawPlayer)
      .first<{ firebase_uid: string | null }>();
    if (!row?.firebase_uid) guestPlayerId = rawPlayer;
  }

  const rawDaily = readCookie(req, 'ob_daily_uid');
  let guestDailyUid = '';
  if (/^[a-f0-9-]{8,64}$/i.test(rawDaily) && rawDaily !== accountPlayerId) {
    const row = await db
      .prepare('SELECT firebase_uid FROM players WHERE player_id = ?')
      .bind(rawDaily)
      .first<{ firebase_uid: string | null }>();
    if (!row?.firebase_uid) guestDailyUid = rawDaily;
  }

  return { guestPlayerId, guestDailyUid };
}

interface ScoreRowSummary {
  game: string;
  scope: string;
  week_id: string;
  name: string;
  score: number;
  updated_at: number;
}

function bestRankPeak(a: unknown, b: unknown): number {
  const va = Math.max(0, Math.trunc(Number(a) || 0));
  const vb = Math.max(0, Math.trunc(Number(b) || 0));
  return va > 0 && vb > 0 ? Math.min(va, vb) : va || vb || 0;
}

function asObj(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function mergeDailyObjects(accRaw: unknown, gstRaw: unknown): Record<string, unknown> {
  const a = asObj(accRaw);
  const b = asObj(gstRaw);
  const aDate = typeof a.date === 'string' ? a.date : '';
  const bDate = typeof b.date === 'string' ? b.date : '';
  const introSeen = Boolean(a.introSeen || b.introSeen);
  if (bDate && (!aDate || bDate > aDate)) {
    return { ...b, introSeen };
  }
  if (bDate && bDate === aDate) {
    const aFirst = Math.max(0, Math.trunc(Number(a.firstMs) || 0));
    const bFirst = Math.max(0, Math.trunc(Number(b.firstMs) || 0));
    const firstMs = aFirst > 0 && bFirst > 0 ? Math.min(aFirst, bFirst) : aFirst || bFirst || 0;
    const aLast = typeof a.last === 'string' ? a.last : '';
    const bLast = typeof b.last === 'string' ? b.last : '';
    return {
      date: aDate,
      streak: Math.max(Number(a.streak) || 0, Number(b.streak) || 0),
      week: (((Number(a.week) || 0) | (Number(b.week) || 0)) & 127),
      last: bLast > aLast ? bLast : aLast,
      used: Boolean(a.used || b.used),
      stars: Math.max(Number(a.stars) || 0, Number(b.stars) || 0),
      firstMs,
      introSeen,
    };
  }
  return { ...a, introSeen };
}

function mergeBinTiles(accTilesRaw: unknown, gstTilesRaw: unknown): Array<Record<string, unknown>> {
  const map = new Map<number, Record<string, unknown>>();
  const addList = (raw: unknown) => {
    if (!Array.isArray(raw)) return;
    for (const item of raw) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const t = item as Record<string, unknown>;
      const tNum = Math.trunc(Number(t.T) || 0);
      if (tNum <= 0 || t.syn) continue;
      map.set(tNum, { T: tNum, ld: Number(t.ld) || tNum, n: Number(t.n) || 0, g: typeof t.g === 'string' ? t.g : '' });
    }
  };
  addList(gstTilesRaw);
  addList(accTilesRaw);
  return Array.from(map.entries())
    .sort((x, y) => x[0] - y[0])
    .map((entry) => entry[1])
    .slice(-64);
}

function buildSaveSnapshot(
  rawSaveJson: string | null | undefined,
  scores: ScoreRowSummary[],
  playerName: string,
  daily: DailyMergeSummary | null
): Record<string, unknown> {
  let base: Record<string, unknown> = {};
  if (rawSaveJson) {
    try {
      const parsed = JSON.parse(rawSaveJson);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        base = { ...(parsed as Record<string, unknown>) };
      }
    } catch {
      base = {};
    }
  }

  const rankObj: Record<string, unknown> = { ...asObj(base.rank) };
  const curWeekId = getIsoWeekId();
  let mainScore = Math.max(0, Math.trunc(Number(rankObj.main) || 0));
  let binScore = Math.max(0, Math.trunc(Number(rankObj.bin) || 0));
  let weekScore = rankObj.weekId === curWeekId ? Math.max(0, Math.trunc(Number(rankObj.week) || 0)) : 0;

  for (const s of scores) {
    const sc = Math.max(0, Math.trunc(Number(s.score) || 0));
    if (s.game === 'ouchmain' && s.scope === 'all' && sc > mainScore) mainScore = sc;
    if (s.game === 'ouchbin' && s.scope === 'rescue' && sc > binScore) binScore = sc;
    if (s.game === 'ouchmain' && s.scope === 'week' && s.week_id === curWeekId && sc > weekScore) {
      weekScore = sc;
    }
  }

  const classicObj: Record<string, unknown> = { ...asObj(base.classic) };
  const utopiaObj: Record<string, unknown> = { ...asObj(base.utopia) };
  const binObj: Record<string, unknown> = { ...asObj(base.bin) };

  if (mainScore > 0) {
    classicObj.frontier = Math.max(Number(classicObj.frontier) || 1, mainScore + 1);
    classicObj.clock = Math.max(Number(classicObj.clock) || 0, mainScore);
    rankObj.main = mainScore;
  } else {
    classicObj.frontier = Math.max(1, Math.trunc(Number(classicObj.frontier) || 1));
    classicObj.clock = Math.max(0, Math.trunc(Number(classicObj.clock) || 0));
  }

  if (binScore > 0) {
    binObj.cleared = Math.max(Number(binObj.cleared) || 0, binScore);
    binObj.visited = true;
    rankObj.bin = binScore;
  }

  if (weekScore > 0) {
    rankObj.weekId = curWeekId;
    rankObj.week = weekScore;
  }

  if (Number(classicObj.frontier) >= 3 || Number(utopiaObj.frontier) > 1) {
    utopiaObj.unlocked = true;
  }

  const out: Record<string, unknown> = {
    ...base,
    v: 1,
    classic: classicObj,
    utopia: utopiaObj,
    bin: binObj,
    rank: rankObj,
  };

  if (daily && daily.hasAnyData) {
    out.daily = mergeDailyObjects(base.daily, {
      date: daily.date,
      streak: daily.streak,
      week: daily.week,
      last: daily.last,
      used: daily.used,
      stars: daily.stars,
      firstMs: daily.firstMs,
      introSeen: true,
    });
  }

  if (playerName && playerName !== 'Player') {
    const existingNick = asObj(base.nick);
    if (!existingNick.name) {
      out.nick = { ...existingNick, name: playerName, custom: true, at: Number(existingNick.at) || 1 };
    }
  }

  return out;
}

function mergeServerSaves(
  accountRaw: string | null | undefined,
  guestRaw: string | null | undefined,
  mode: 'merge' | 'device'
): Record<string, unknown> {
  const accObj = buildSaveSnapshot(accountRaw, [], '', null);
  const guestObj = buildSaveSnapshot(guestRaw, [], '', null);
  if (mode === 'device') return guestObj;

  const accClassic = asObj(accObj.classic);
  const gstClassic = asObj(guestObj.classic);
  const accUtopia = asObj(accObj.utopia);
  const gstUtopia = asObj(guestObj.utopia);
  const accBin = asObj(accObj.bin);
  const gstBin = asObj(guestObj.bin);
  const accRank = asObj(accObj.rank);
  const gstRank = asObj(guestObj.rank);
  const accPeak = asObj(accRank.peak);
  const gstPeak = asObj(gstRank.peak);
  const accFlags = asObj(accObj.flags);
  const gstFlags = asObj(guestObj.flags);
  const accPrefs = asObj(accObj.prefs);
  const gstPrefs = asObj(guestObj.prefs);
  const accNick = asObj(accObj.nick);
  const gstNick = asObj(guestObj.nick);

  const classicFrontier = Math.max(Number(accClassic.frontier) || 1, Number(gstClassic.frontier) || 1);
  const classicClock = Math.max(Number(accClassic.clock) || 0, Number(gstClassic.clock) || 0);
  const utopiaFrontier = Math.max(Number(accUtopia.frontier) || 1, Number(gstUtopia.frontier) || 1);
  const utopiaClock = Math.max(Number(accUtopia.clock) || 0, Number(gstUtopia.clock) || 0);
  const utopiaScrap = Math.max(Number(accUtopia.scrap) || 0, Number(gstUtopia.scrap) || 0);
  const utopiaUnlocked = Boolean(accUtopia.unlocked || gstUtopia.unlocked || classicFrontier >= 3 || utopiaFrontier > 1);

  const tiles = mergeBinTiles(accBin.tiles, gstBin.tiles);
  const maxTileT = tiles.length ? Number(tiles[tiles.length - 1].T) || 0 : 0;
  const binCleared = Math.max(Number(accBin.cleared) || 0, Number(gstBin.cleared) || 0, tiles.length, maxTileT);

  const aWid = typeof accRank.weekId === 'string' ? accRank.weekId : '';
  const bWid = typeof gstRank.weekId === 'string' ? gstRank.weekId : '';
  let weekId = aWid;
  let week = Number(accRank.week) || 0;
  if (bWid && (!aWid || bWid > aWid)) {
    weekId = bWid;
    week = Number(gstRank.week) || 0;
  } else if (bWid && bWid === aWid) {
    week = Math.max(Number(accRank.week) || 0, Number(gstRank.week) || 0);
  }

  let nick = accNick;
  if (typeof gstNick.name === 'string' && gstNick.name) {
    const aName = typeof accNick.name === 'string' ? accNick.name : '';
    const aCustom = Boolean(accNick.custom && aName);
    const bCustom = Boolean(gstNick.custom);
    const aAt = Number(accNick.at) || 0;
    const bAt = Number(gstNick.at) || 0;
    if (!aName || (bCustom && !aCustom) || (bCustom === aCustom && bAt > aAt)) {
      nick = gstNick;
    }
  }

  const pickPref = (key: string, tsKey: string) => {
    const vA = typeof accPrefs[key] === 'string' ? (accPrefs[key] as string) : '';
    const vB = typeof gstPrefs[key] === 'string' ? (gstPrefs[key] as string) : '';
    const tA = Number(accPrefs[tsKey]) || Number(accPrefs.at) || 0;
    const tB = Number(gstPrefs[tsKey]) || Number(gstPrefs.at) || 0;
    if (vA && vB) return tB > tA ? { v: vB, at: tB } : { v: vA, at: tA };
    if (vB) return { v: vB, at: tB };
    return { v: vA, at: vA ? tA : 0 };
  };
  const mLang = pickPref('lang', 'langAt');
  const mSound = pickPref('sound', 'soundAt');
  const mUSound = pickPref('utopiaSound', 'utopiaSoundAt');
  const mSplash = pickPref('splashStyle', 'splashAt');
  const prefsAt = Math.max(Number(accPrefs.at) || 0, Number(gstPrefs.at) || 0, mLang.at, mSound.at, mUSound.at, mSplash.at);

  const aPrefsBaseAt = Number(accPrefs.at) || 0;
  const bPrefsBaseAt = Number(gstPrefs.at) || 0;
  const aVote = Math.max(0, Math.trunc(Number(accFlags.ratingVote) || 0));
  const bVote = Math.max(0, Math.trunc(Number(gstFlags.ratingVote) || 0));

  return {
    ...guestObj,
    ...accObj,
    v: 1,
    classic: {
      frontier: classicFrontier,
      clock: classicClock,
    },
    utopia: {
      frontier: utopiaFrontier,
      clock: utopiaClock,
      unlocked: utopiaUnlocked,
      scrap: utopiaScrap,
    },
    bin: {
      cleared: binCleared,
      visited: Boolean(accBin.visited || gstBin.visited || binCleared > 0),
      filmSeen: Boolean(accBin.filmSeen || gstBin.filmSeen),
      tiles,
    },
    rank: {
      main: Math.max(Number(accRank.main) || 0, Number(gstRank.main) || 0, classicFrontier - 1),
      bin: Math.max(Number(accRank.bin) || 0, Number(gstRank.bin) || 0, binCleared),
      weekId,
      week,
      peak: {
        main: bestRankPeak(accPeak.main, gstPeak.main),
        week: bestRankPeak(accPeak.week, gstPeak.week),
        bin: bestRankPeak(accPeak.bin, gstPeak.bin),
      },
    },
    daily: mergeDailyObjects(accObj.daily, guestObj.daily),
    nick,
    prefs: {
      lang: mLang.v,
      sound: mSound.v,
      utopiaSound: mUSound.v,
      splashStyle: mSplash.v,
      langAt: mLang.at,
      soundAt: mSound.at,
      utopiaSoundAt: mUSound.at,
      splashAt: mSplash.at,
      at: prefsAt,
    },
    flags: {
      cutKnown: Boolean(accFlags.cutKnown || gstFlags.cutKnown),
      binCutKnown: Boolean(accFlags.binCutKnown || gstFlags.binCutKnown),
      utopiaCutKnown: Boolean(accFlags.utopiaCutKnown || gstFlags.utopiaCutKnown),
      wandSeen: Boolean(accFlags.wandSeen || gstFlags.wandSeen),
      utopiaCornerSeen: Boolean(accFlags.utopiaCornerSeen || gstFlags.utopiaCornerSeen),
      binPromptSeen: Boolean(accFlags.binPromptSeen || gstFlags.binPromptSeen),
      ratingInvited: Boolean(accFlags.ratingInvited || gstFlags.ratingInvited),
      ratingVote: bPrefsBaseAt > aPrefsBaseAt ? bVote || aVote : aVote || bVote,
    },
  };
}

function parseJsonObj(raw: string | null | undefined): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function arrLen(obj: unknown, key: string): number {
  const o = asObj(obj);
  return Array.isArray(o[key]) ? (o[key] as unknown[]).length : 0;
}

function hasBlob(v: unknown): boolean {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v as Record<string, unknown>).length > 0);
}

function pickBinSnapshot(a: unknown, b: unknown): unknown {
  if (!hasBlob(a)) return hasBlob(b) ? b : null;
  if (!hasBlob(b)) return a;
  const oa = asObj(a);
  const ob = asObj(b);
  const ca = Number(oa.clearClock) || 0;
  const cb = Number(ob.clearClock) || 0;
  if (cb !== ca) return cb > ca ? b : a;
  const ma = Number(oa.merged) || 0;
  const mb = Number(ob.merged) || 0;
  if (mb !== ma) return mb > ma ? b : a;
  const ia = arrLen(oa, 'items');
  const ib = arrLen(ob, 'items');
  if (ib !== ia) return ib > ia ? b : a;
  return a;
}

function pickListSnapshot(a: unknown, b: unknown, key: string): unknown {
  if (!hasBlob(a)) return hasBlob(b) ? b : null;
  if (!hasBlob(b)) return a;
  return arrLen(b, key) > arrLen(a, key) ? b : a;
}

function mergeWorldSaves(
  accountRaw: string | null | undefined,
  guestRaw: string | null | undefined,
  mode: 'merge' | 'device'
): Record<string, unknown> {
  const acc = parseJsonObj(accountRaw);
  const gst = parseJsonObj(guestRaw);
  if (mode === 'device') {
    return Object.keys(gst).length > 0 ? { ...gst, v: 1 } : { ...acc, v: 1 };
  }

  const accC = asObj(acc.classic);
  const gstC = asObj(gst.classic);
  const accU = asObj(acc.utopia);
  const gstU = asObj(gst.utopia);

  const cFrontA = Number(accC.frontier) || 1;
  const cFrontB = Number(gstC.frontier) || 1;
  const cClockA = Number(accC.clock) || 0;
  const cClockB = Number(gstC.clock) || 0;
  const cPreferB =
    cFrontB > cFrontA ||
    (cFrontB === cFrontA && cClockB > cClockA) ||
    (cFrontB === cFrontA && cClockB === cClockA && arrLen(gstC.tower, 'layers') > arrLen(accC.tower, 'layers'));

  const pickTower = (tA: unknown, tB: unknown, preferB: boolean) => {
    if (!hasBlob(tA)) return hasBlob(tB) ? tB : null;
    if (!hasBlob(tB)) return tA;
    const la = arrLen(tA, 'layers');
    const lb = arrLen(tB, 'layers');
    if (lb !== la) return lb > la ? tB : tA;
    return preferB ? tB : tA;
  };

  const classic: Record<string, unknown> = {
    frontier: Math.max(cFrontA, cFrontB),
    clock: Math.max(cClockA, cClockB),
  };
  const cTower = pickTower(accC.tower, gstC.tower, cPreferB);
  if (cTower) classic.tower = cTower;
  const cBin = pickBinSnapshot(accC.bin, gstC.bin);
  if (cBin) classic.bin = cBin;
  const cStains = cPreferB
    ? (hasBlob(gstC.stains) ? gstC.stains : accC.stains)
    : pickListSnapshot(accC.stains, gstC.stains, 's');
  if (hasBlob(cStains)) classic.stains = cStains;
  const cSci = cPreferB
    ? (hasBlob(gstC.sci) ? gstC.sci : accC.sci)
    : pickListSnapshot(accC.sci, gstC.sci, 's');
  if (hasBlob(cSci)) classic.sci = cSci;

  const uFrontA = Number(accU.frontier) || 1;
  const uFrontB = Number(gstU.frontier) || 1;
  const uClockA = Number(accU.clock) || 0;
  const uClockB = Number(gstU.clock) || 0;
  const uHeapLayersA = arrLen(accU.heap, 'layers');
  const uHeapLayersB = arrLen(gstU.heap, 'layers');
  const uPreferB =
    uFrontB > uFrontA ||
    (uFrontB === uFrontA && uClockB > uClockA) ||
    (uFrontB === uFrontA && uClockB === uClockA && uHeapLayersB > uHeapLayersA);

  const utopia: Record<string, unknown> = {
    frontier: Math.max(uFrontA, uFrontB),
    clock: Math.max(uClockA, uClockB),
  };
  const uHeap = pickTower(accU.heap, gstU.heap, uPreferB);
  if (uHeap) utopia.heap = uHeap;
  const uTower = pickTower(accU.tower, gstU.tower, uPreferB);
  if (uTower) utopia.tower = uTower;
  const uBin = pickBinSnapshot(accU.bin, gstU.bin);
  if (uBin) utopia.bin = uBin;
  const uMud = uPreferB
    ? (hasBlob(gstU.mud) ? gstU.mud : accU.mud)
    : pickListSnapshot(accU.mud, gstU.mud, 's');
  if (hasBlob(uMud)) utopia.mud = uMud;
  const uPrints = uPreferB
    ? (hasBlob(gstU.prints) ? gstU.prints : accU.prints)
    : pickListSnapshot(accU.prints, gstU.prints, 's');
  if (hasBlob(uPrints)) utopia.prints = uPrints;
  const uStains = uPreferB
    ? (hasBlob(gstU.stains) ? gstU.stains : accU.stains)
    : pickListSnapshot(accU.stains, gstU.stains, 's');
  if (hasBlob(uStains)) utopia.stains = uStains;
  const uSci = uPreferB
    ? (hasBlob(gstU.sci) ? gstU.sci : accU.sci)
    : pickListSnapshot(accU.sci, gstU.sci, 's');
  if (hasBlob(uSci)) utopia.sci = uSci;

  return {
    v: 1,
    at: Math.max(Number(acc.at) || 0, Number(gst.at) || 0, Date.now()),
    classic,
    utopia,
  };
}

async function discardGuestData(
  db: D1Database,
  guestPlayerId: string,
  guestDailyUid: string,
  ctx: ExecutionContext
): Promise<void> {
  const keysToPurge = new Set<string>(['stats/top100.json', 'stats/rankings.json']);

  if (guestPlayerId) {
    const [guestScoresRes, guestVotesRes] = await Promise.all([
      db
        .prepare('SELECT DISTINCT game, scope, week_id FROM scores WHERE player_id = ?')
        .bind(guestPlayerId)
        .all<{ game: string; scope: string; week_id: string }>(),
      db
        .prepare('SELECT game, scope, field, choice FROM ratings_votes WHERE player_id = ?')
        .bind(guestPlayerId)
        .all<{ game: string; scope: string; field: string; choice: string }>(),
    ]);

    const stmts: D1PreparedStatement[] = [];
    for (const s of guestScoresRes.results || []) {
      keysToPurge.add(`board/${s.game}/${s.scope}/${s.week_id || 'all'}/100`);
      keysToPurge.add(`board-total/${s.game}/${s.scope}/${s.week_id || 'all'}`);
    }
    for (const v of guestVotesRes.results || []) {
      stmts.push(
        db
          .prepare(
            `UPDATE rating_aggregates SET cnt = MAX(0, cnt - 1)
             WHERE game = ? AND scope = ? AND field = ? AND choice = ?`
          )
          .bind(v.game, v.scope, v.field, v.choice)
      );
      keysToPurge.add('stats/ratings.json');
      keysToPurge.add(`tally-agg/${v.game}/${v.scope}/${v.field}`);
    }

    stmts.push(
      db.prepare('DELETE FROM game_saves WHERE player_id = ?').bind(guestPlayerId),
      db.prepare('DELETE FROM scores WHERE player_id = ?').bind(guestPlayerId),
      db.prepare('DELETE FROM ratings_votes WHERE player_id = ?').bind(guestPlayerId),
      db.prepare('DELETE FROM players WHERE player_id = ? AND firebase_uid IS NULL').bind(guestPlayerId)
    );
    await db.batch(stmts);
  }

  if (guestDailyUid) {
    await deleteDailyPlayerData(db, guestDailyUid);
  }

  if (guestPlayerId) {
    await deletePlayerTickets(db, guestPlayerId).catch(() => {});
  }

  ctx.waitUntil(purgeEdgeKeys(Array.from(keysToPurge)));
}

async function mergeGuestIntoAccount(
  db: D1Database,
  identity: PlayerIdentity,
  guestPlayerId: string,
  guestDailyUid: string,
  mode: 'merge' | 'device',
  ctx: ExecutionContext,
  forceReplace = false
): Promise<void> {
  const accountId = identity.playerId;
  const now = Date.now();
  const keysToPurge = new Set<string>(['stats/top100.json', 'stats/rankings.json']);

  const hasGuestPlayer = Boolean(guestPlayerId && guestPlayerId !== accountId);
  const shouldWipeAccount = mode === 'device' && (hasGuestPlayer || Boolean(guestDailyUid) || forceReplace);

  if (hasGuestPlayer || shouldWipeAccount) {
    const [guestPlayer, accNameBefore, guestSavesRes, accSavesRes, guestScoresRes, accScoresRes, guestVotesRes, accVotesRes] =
      await Promise.all([
        hasGuestPlayer
          ? db
              .prepare('SELECT name FROM players WHERE player_id = ? AND firebase_uid IS NULL')
              .bind(guestPlayerId)
              .first<{ name: string }>()
          : Promise.resolve(null),
        ensurePlayerRow(db, identity, false),
        hasGuestPlayer
          ? db
              .prepare('SELECT game, value_json FROM game_saves WHERE player_id = ?')
              .bind(guestPlayerId)
              .all<{ game: string; value_json: string }>()
          : Promise.resolve({ results: [] }),
        db
          .prepare('SELECT game, value_json FROM game_saves WHERE player_id = ?')
          .bind(accountId)
          .all<{ game: string; value_json: string }>(),
        hasGuestPlayer
          ? db
              .prepare('SELECT game, scope, week_id, name, score, updated_at FROM scores WHERE player_id = ?')
              .bind(guestPlayerId)
              .all<ScoreRowSummary>()
          : Promise.resolve({ results: [] }),
        db
          .prepare('SELECT game, scope, week_id, name, score, updated_at FROM scores WHERE player_id = ?')
          .bind(accountId)
          .all<ScoreRowSummary>(),
        hasGuestPlayer
          ? db
              .prepare('SELECT game, scope, field, choice, updated_at FROM ratings_votes WHERE player_id = ?')
              .bind(guestPlayerId)
              .all<{ game: string; scope: string; field: string; choice: string; updated_at: number }>()
          : Promise.resolve({ results: [] }),
        db
          .prepare('SELECT game, scope, field, choice FROM ratings_votes WHERE player_id = ?')
          .bind(accountId)
          .all<{ game: string; scope: string; field: string; choice: string }>(),
      ]);

    const guestName = sanitizeNickname(guestPlayer?.name || '') || '';
    const canonicalName =
      mode === 'device'
        ? guestName || sanitizeNickname(identity.fbUser?.name) || 'Player'
        : accNameBefore || guestName || sanitizeNickname(identity.fbUser?.name) || 'Player';

    if (mode === 'device') {
      const nextName = guestName || sanitizeNickname(identity.fbUser?.name) || '';
      if (nextName !== accNameBefore) {
        await db
          .prepare('UPDATE players SET name = ?, updated_at = ? WHERE player_id = ?')
          .bind(nextName, now, accountId)
          .run();
      }
    } else if (canonicalName && canonicalName !== 'Player' && canonicalName !== accNameBefore) {
      await db
        .prepare('UPDATE players SET name = ?, updated_at = ? WHERE player_id = ?')
        .bind(canonicalName, now, accountId)
        .run();
    }

    const stmts: D1PreparedStatement[] = [];

    if (mode === 'device') {
      // Purge edge caches for every score row & rating tally previously owned by the account
      for (const s of accScoresRes.results || []) {
        keysToPurge.add(`board/${s.game}/${s.scope}/${s.week_id || 'all'}/100`);
        keysToPurge.add(`board-total/${s.game}/${s.scope}/${s.week_id || 'all'}`);
      }
      for (const v of accVotesRes.results || []) {
        stmts.push(
          db
            .prepare(
              `UPDATE rating_aggregates SET cnt = MAX(0, cnt - 1)
               WHERE game = ? AND scope = ? AND field = ? AND choice = ?`
            )
            .bind(v.game, v.scope, v.field, v.choice)
        );
        keysToPurge.add('stats/ratings.json');
        keysToPurge.add(`tally-agg/${v.game}/${v.scope}/${v.field}`);
      }

      // Completely delete old account saves, scores, and rating votes before transferring guest records
      stmts.push(
        db.prepare('DELETE FROM game_saves WHERE player_id = ?').bind(accountId),
        db.prepare('DELETE FROM scores WHERE player_id = ?').bind(accountId),
        db.prepare('DELETE FROM ratings_votes WHERE player_id = ?').bind(accountId)
      );

      for (const gs of guestSavesRes.results || []) {
        const guestDecoded = await decodeSaveJson(gs.value_json);
        const stored = await encodeSaveJson(guestDecoded || '{}');
        stmts.push(
          db
            .prepare(
              `INSERT INTO game_saves (player_id, game, value_json, updated_at)
               VALUES (?, ?, ?, ?)
               ON CONFLICT(player_id, game) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
            )
            .bind(accountId, gs.game, stored, now)
        );
      }

      for (const s of guestScoresRes.results || []) {
        const scoreVal = Number(s.score) || 0;
        const updatedVal = Number(s.updated_at) || now;
        stmts.push(
          db
            .prepare(
              `INSERT INTO scores (game, scope, week_id, player_id, name, score, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(game, scope, week_id, player_id)
               DO UPDATE SET name = excluded.name, score = excluded.score, updated_at = excluded.updated_at`
            )
            .bind(s.game, s.scope, s.week_id, accountId, canonicalName, scoreVal, updatedVal)
        );
        keysToPurge.add(`board/${s.game}/${s.scope}/${s.week_id || 'all'}/100`);
        keysToPurge.add(`board-total/${s.game}/${s.scope}/${s.week_id || 'all'}`);
      }

      for (const v of guestVotesRes.results || []) {
        stmts.push(
          db
            .prepare(
              `INSERT INTO ratings_votes (game, scope, field, player_id, choice, updated_at)
               VALUES (?, ?, ?, ?, ?, ?)
               ON CONFLICT(game, scope, field, player_id) DO NOTHING`
            )
            .bind(v.game, v.scope, v.field, accountId, v.choice, v.updated_at || now)
        );
        keysToPurge.add('stats/ratings.json');
        keysToPurge.add(`tally-agg/${v.game}/${v.scope}/${v.field}`);
      }
    } else {
      const accSavesByGame = new Map<string, string>();
      for (const r of accSavesRes.results || []) accSavesByGame.set(r.game, r.value_json);

      for (const gs of guestSavesRes.results || []) {
        const guestDecoded = await decodeSaveJson(gs.value_json);
        const accRaw = accSavesByGame.get(gs.game);
        if (!accRaw) {
          const stored = await encodeSaveJson(guestDecoded || '{}');
          stmts.push(
            db
              .prepare(
                `INSERT INTO game_saves (player_id, game, value_json, updated_at)
                 VALUES (?, ?, ?, ?)
                 ON CONFLICT(player_id, game) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
              )
              .bind(accountId, gs.game, stored, now)
          );
        } else {
          const accDecoded = await decodeSaveJson(accRaw);
          const mergedSave =
            gs.game === 'ouchworld'
              ? mergeWorldSaves(accDecoded, guestDecoded, 'merge')
              : mergeServerSaves(accDecoded, guestDecoded, 'merge');
          const stored = await encodeSaveJson(JSON.stringify(mergedSave));
          stmts.push(
            db
              .prepare('UPDATE game_saves SET value_json = ?, updated_at = ? WHERE player_id = ? AND game = ?')
              .bind(stored, now, accountId, gs.game)
          );
        }
      }

      for (const s of guestScoresRes.results || []) {
        const scoreVal = Number(s.score) || 0;
        const updatedVal = Number(s.updated_at) || now;
        stmts.push(
          db
            .prepare(
              `INSERT INTO scores (game, scope, week_id, player_id, name, score, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?)
               ON CONFLICT(game, scope, week_id, player_id)
               DO UPDATE SET
                 name = CASE WHEN excluded.name != '' AND excluded.name != 'Player' THEN excluded.name ELSE scores.name END,
                 score = MAX(scores.score, excluded.score),
                 updated_at = CASE WHEN excluded.score > scores.score THEN excluded.updated_at ELSE scores.updated_at END`
            )
            .bind(s.game, s.scope, s.week_id, accountId, canonicalName, scoreVal, updatedVal)
        );
        keysToPurge.add(`board/${s.game}/${s.scope}/${s.week_id || 'all'}/100`);
        keysToPurge.add(`board-total/${s.game}/${s.scope}/${s.week_id || 'all'}`);
      }

      for (const s of accScoresRes.results || []) {
        if (canonicalName && canonicalName !== 'Player' && s.name !== canonicalName) {
          stmts.push(
            db
              .prepare('UPDATE scores SET name = ? WHERE game = ? AND scope = ? AND week_id = ? AND player_id = ?')
              .bind(canonicalName, s.game, s.scope, s.week_id, accountId)
          );
        }
        keysToPurge.add(`board/${s.game}/${s.scope}/${s.week_id || 'all'}/100`);
        keysToPurge.add(`board-total/${s.game}/${s.scope}/${s.week_id || 'all'}`);
      }

      // Reconcile rating votes in one pass without double-counting aggregates
      const accVoteKeys = new Set(
        (accVotesRes.results || []).map((v) => `${v.game}\0${v.scope}\0${v.field}`)
      );
      for (const v of guestVotesRes.results || []) {
        const vk = `${v.game}\0${v.scope}\0${v.field}`;
        if (!accVoteKeys.has(vk)) {
          stmts.push(
            db
              .prepare(
                `INSERT INTO ratings_votes (game, scope, field, player_id, choice, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?)
                 ON CONFLICT(game, scope, field, player_id) DO NOTHING`
              )
              .bind(v.game, v.scope, v.field, accountId, v.choice, v.updated_at || now)
          );
          accVoteKeys.add(vk);
        } else {
          stmts.push(
            db
              .prepare(
                `UPDATE rating_aggregates SET cnt = MAX(0, cnt - 1)
                 WHERE game = ? AND scope = ? AND field = ? AND choice = ?`
              )
              .bind(v.game, v.scope, v.field, v.choice)
          );
          keysToPurge.add('stats/ratings.json');
          keysToPurge.add(`tally-agg/${v.game}/${v.scope}/${v.field}`);
        }
      }
    }

    if (hasGuestPlayer) {
      stmts.push(
        db.prepare('DELETE FROM game_saves WHERE player_id = ?').bind(guestPlayerId),
        db.prepare('DELETE FROM scores WHERE player_id = ?').bind(guestPlayerId),
        db.prepare('DELETE FROM ratings_votes WHERE player_id = ?').bind(guestPlayerId),
        db.prepare('DELETE FROM players WHERE player_id = ? AND firebase_uid IS NULL').bind(guestPlayerId)
      );
    }

    if (stmts.length > 0) await db.batch(stmts);
    if (hasGuestPlayer) {
      await db
        .prepare('UPDATE tickets SET player_id = ? WHERE player_id = ?')
        .bind(accountId, guestPlayerId)
        .run()
        .catch(() => {});
    }
  } else {
    await ensurePlayerRow(db, identity, false);
  }

  const accNameAfter = (await readPlayerName(db, accountId)) || sanitizeNickname(identity.fbUser?.name) || '';
  if (mode === 'device') {
    await mergeDailyGuestIntoAccount(
      db,
      guestDailyUid && guestDailyUid !== accountId ? guestDailyUid : '',
      accountId,
      accNameAfter,
      now,
      'device'
    );
  } else if (guestDailyUid && guestDailyUid !== accountId) {
    await mergeDailyGuestIntoAccount(db, guestDailyUid, accountId, accNameAfter, now, 'merge');
  }
  if (!accNameAfter) {
    const dailyRow = await db
      .prepare('SELECT name FROM daily_players WHERE uid = ?')
      .bind(accountId)
      .first<{ name: string }>();
    const dName = sanitizeNickname(dailyRow?.name || '') || '';
    if (dName && dName !== 'Player') {
      await db
        .prepare("UPDATE players SET name = ?, updated_at = ? WHERE player_id = ? AND (name = '' OR name IS NULL)")
        .bind(dName, now, accountId)
        .run()
        .catch(() => {});
    }
  }

  ctx.waitUntil(purgeEdgeKeys(Array.from(keysToPurge)));
}

const BOARD_ROWS_TTL_S = 120;
const BOARD_TOTAL_TTL_S = 300;
const STATS_TTL_S = 300;
const RATINGS_TTL_S = 60;
const CHI3_TTL_S = 600;

const CLEANUP_INTERVAL_MS = 6 * 60 * 60 * 1000;
let lastOpportunisticCleanupAt = 0;

/**
 * Safely purge expired transient rows and orphan empty guest records from D1.
 * Never removes active player progress, permanent leaderboards, comments, or likes.
 */
async function cleanupStaleData(db: D1Database, nowMs = Date.now()) {
  const staleCutoffMs = nowMs - 14 * 86_400_000;
  const oldWeekId = getIsoWeekId(nowMs - 8 * 7 * 86_400_000);

  const daily = await cleanupDailyTables(db, nowMs, 14);
  let rateLimitsDeleted = 0;
  let oldWeeksDeleted = 0;
  let emptySavesDeleted = 0;
  let orphanPlayersDeleted = 0;
  let oldTicketsDeleted = 0;

  try {
    const r = await db.prepare('DELETE FROM rate_limits WHERE reset_at < ?').bind(nowMs).run();
    rateLimitsDeleted = r.meta?.changes || 0;
  } catch {}

  try {
    const r = await db
      .prepare("DELETE FROM scores WHERE scope = 'week' AND week_id != '' AND week_id < ?")
      .bind(oldWeekId)
      .run();
    oldWeeksDeleted = r.meta?.changes || 0;
  } catch {}

  try {
    const r = await db
      .prepare("DELETE FROM game_saves WHERE (value_json = '' OR value_json = '{}') AND updated_at < ?")
      .bind(staleCutoffMs)
      .run();
    emptySavesDeleted = r.meta?.changes || 0;
  } catch {}

  try {
    oldTicketsDeleted = await cleanupOldTickets(db, nowMs);
  } catch {}

  try {
    const r = await db
      .prepare(
        `DELETE FROM players
         WHERE firebase_uid IS NULL AND updated_at < ?
           AND NOT EXISTS (SELECT 1 FROM game_saves gs WHERE gs.player_id = players.player_id)
           AND NOT EXISTS (SELECT 1 FROM scores sc WHERE sc.player_id = players.player_id)
           AND NOT EXISTS (SELECT 1 FROM ratings_votes rv WHERE rv.player_id = players.player_id)
           AND NOT EXISTS (SELECT 1 FROM tickets tk WHERE tk.player_id = players.player_id)`
      )
      .bind(staleCutoffMs)
      .run();
    orphanPlayersDeleted = r.meta?.changes || 0;
  } catch {}

  return {
    ...daily,
    rateLimitsDeleted,
    oldWeeksDeleted,
    emptySavesDeleted,
    orphanPlayersDeleted,
    oldTicketsDeleted,
  };
}

function maybeRunOpportunisticCleanup(db: D1Database, ctx: ExecutionContext) {
  const now = Date.now();
  if (now - lastOpportunisticCleanupAt < CLEANUP_INTERVAL_MS) return;
  lastOpportunisticCleanupAt = now;
  ctx.waitUntil(cleanupStaleData(db, now).catch(() => {}));
}

async function getBoardTopRows(
  db: D1Database,
  game: string,
  scope: string,
  weekId: string,
  limit: number
): Promise<Array<{ player_id: string; name: string; score: number; updated_at: number }>> {
  const cacheKey = `board/${game}/${scope}/${weekId || 'all'}/100`;
  const cached = await readEdgeJson<Array<{ player_id: string; name: string; score: number; updated_at?: number }>>(cacheKey);
  if (cached) {
    const normalized = cached.map((r) => ({
      player_id: r.player_id,
      name: r.name,
      score: Number(r.score) || 0,
      updated_at: Number(r.updated_at) || 0,
    }));
    return limit >= normalized.length ? normalized : normalized.slice(0, limit);
  }

  const listRes = await db
    .prepare(
      `SELECT player_id, name, score, updated_at
       FROM scores
       WHERE game = ? AND scope = ? AND week_id = ?
       ORDER BY score DESC, updated_at ASC, player_id ASC
       LIMIT 100`
    )
    .bind(game, scope, weekId)
    .all<{ player_id: string; name: string; score: number; updated_at: number }>();

  const rows = (listRes.results || []).map((r) => ({
    player_id: r.player_id,
    name: r.name,
    score: Number(r.score) || 0,
    updated_at: Number(r.updated_at) || 0,
  }));
  await writeEdgeJson(cacheKey, rows, BOARD_ROWS_TTL_S);
  return limit >= rows.length ? rows : rows.slice(0, limit);
}

async function getBoardTotal(
  db: D1Database,
  game: string,
  scope: string,
  weekId: string
): Promise<number> {
  const cacheKey = `board-total/${game}/${scope}/${weekId || 'all'}`;
  const cached = await readEdgeJson<{ total: number }>(cacheKey);
  if (cached) return cached.total;

  const countRow = await db
    .prepare('SELECT COUNT(*) AS cnt FROM scores WHERE game = ? AND scope = ? AND week_id = ?')
    .bind(game, scope, weekId)
    .first<{ cnt: number }>();
  const total = Number(countRow?.cnt) || 0;
  await writeEdgeJson(cacheKey, { total }, BOARD_TOTAL_TTL_S);
  return total;
}

async function buildBoardPayload(
  db: D1Database,
  game: string,
  rawScope: string,
  limit: number,
  playerId: string,
  prefetchedMine?: { name: string; score: number; updated_at: number } | null
) {
  const { scope, weekId } = resolveBoardScope(game, rawScope);
  const [rows, total, mine] = await Promise.all([
    getBoardTopRows(db, game, scope, weekId, Math.max(limit, 100)),
    getBoardTotal(db, game, scope, weekId),
    prefetchedMine !== undefined
      ? Promise.resolve(prefetchedMine)
      : db
          .prepare(
            'SELECT name, score, updated_at FROM scores WHERE game = ? AND scope = ? AND week_id = ? AND player_id = ?'
          )
          .bind(game, scope, weekId, playerId)
          .first<{ name: string; score: number; updated_at: number }>(),
  ]);

  const seen = new Set<string>([playerId]);
  const reconciled: Array<{ player_id: string; name: string; score: number; updated_at: number }> = [];
  for (const r of rows) {
    if (seen.has(r.player_id)) continue;
    seen.add(r.player_id);
    reconciled.push(r);
  }
  if (mine) {
    const myScore = Number(mine.score) || 0;
    const myAt = Number(mine.updated_at) || 0;
    if (rows.some((r) => r.player_id === playerId) || reconciled.length < limit || myScore >= (reconciled[reconciled.length - 1]?.score || 0)) {
      reconciled.push({ player_id: playerId, name: mine.name, score: myScore, updated_at: myAt });
      reconciled.sort((a, b) => b.score - a.score || (a.updated_at || 0) - (b.updated_at || 0) || (a.player_id < b.player_id ? -1 : a.player_id > b.player_id ? 1 : 0));
    }
  }

  const entries = reconciled.slice(0, limit).map((r, i) => ({
    rank: i + 1,
    name: r.name,
    score: r.score,
    best: r.score,
    me: r.player_id === playerId,
  }));

  let myRank = 0;
  if (mine) {
    const idx = reconciled.findIndex((r) => r.player_id === playerId);
    if (idx >= 0) {
      myRank = idx + 1;
    } else {
      const ahead = await db
        .prepare(
          `SELECT COUNT(*) AS cnt
           FROM scores
           WHERE game = ? AND scope = ? AND week_id = ?
             AND (score > ? OR (score = ? AND (updated_at < ? OR (updated_at = ? AND player_id < ?))))`
        )
        .bind(game, scope, weekId, mine.score, mine.score, mine.updated_at, mine.updated_at, playerId)
        .first<{ cnt: number }>();
      myRank = (Number(ahead?.cnt) || 0) + 1;
    }
  }

  return {
    game,
    scope: rawScope,
    players: total,
    entries,
    top: entries,
    me: mine
      ? { name: mine.name, score: Number(mine.score) || 0, best: Number(mine.score) || 0, rank: myRank }
      : null,
    me_unavailable: false,
  };
}

async function invalidateBoardCaches(game: string, scope: string, weekId: string) {
  const keys = [
    'stats/top100.json',
    `board/${game}/${scope}/${weekId || 'all'}/100`,
    `board-total/${game}/${scope}/${weekId || 'all'}`,
  ];
  await purgeEdgeKeys(keys);
}

async function handleStatsRatings(db: D1Database) {
  const cached = await readEdgeJson<Record<string, unknown>>('stats/ratings.json');
  if (cached) return cached;

  const res = await db
    .prepare(
      `SELECT choice, cnt FROM rating_aggregates
       WHERE game = 'ouchstars' AND scope = 'all' AND field = 'stars'`
    )
    .all<{ choice: string; cnt: number }>();

  let sum = 0;
  let count = 0;
  for (const row of res.results || []) {
    const star = Number(row.choice);
    const c = Number(row.cnt) || 0;
    if (star >= 1 && star <= 5 && c > 0) {
      sum += star * c;
      count += c;
    }
  }
  const payload = { v: 1, at: Date.now(), sum, count };
  await writeEdgeJson('stats/ratings.json', payload, RATINGS_TTL_S);
  return payload;
}

async function handleStatsRankings(db: D1Database) {
  const cached = await readEdgeJson<Record<string, unknown>>('stats/rankings.json');
  if (cached) return cached;

  const weekId = getIsoWeekId(Date.now());
  const [mainRes, weekRes, binRes] = await Promise.all([
    db
      .prepare(
        "SELECT score, COUNT(*) AS cnt FROM scores WHERE game = 'ouchmain' AND scope = 'all' AND week_id = '' GROUP BY score"
      )
      .all<{ score: number; cnt: number }>(),
    db
      .prepare(
        "SELECT score, COUNT(*) AS cnt FROM scores WHERE game = 'ouchmain' AND scope = 'week' AND week_id = ? GROUP BY score"
      )
      .bind(weekId)
      .all<{ score: number; cnt: number }>(),
    db
      .prepare(
        "SELECT score, COUNT(*) AS cnt FROM scores WHERE game = 'ouchbin' AND scope = 'rescue' AND week_id = '' GROUP BY score"
      )
      .all<{ score: number; cnt: number }>(),
  ]);

  const toMap = (rows?: Array<{ score: number; cnt: number }>) => {
    const out: Record<string, number> = {};
    for (const r of rows || []) out[String(r.score)] = Number(r.cnt) || 0;
    return out;
  };

  const payload = {
    v: 2,
    at: Date.now(),
    week: weekId,
    boards: {
      main: toMap(mainRes.results),
      week: toMap(weekRes.results),
      bin: toMap(binRes.results),
    },
  };
  await writeEdgeJson('stats/rankings.json', payload, STATS_TTL_S);
  return payload;
}

async function handleStatsTop100(db: D1Database) {
  const cached = await readEdgeJson<Record<string, unknown>>('stats/top100.json');
  if (cached) return cached;

  const weekId = getIsoWeekId(Date.now());
  const [global, weekly, rescue] = await Promise.all([
    getBoardTopRows(db, 'ouchmain', 'all', '', 100),
    getBoardTopRows(db, 'ouchmain', 'week', weekId, 100),
    getBoardTopRows(db, 'ouchbin', 'rescue', '', 100),
  ]);

  const fmt = (rows: Array<{ name: string; score: number }>) =>
    rows.map((r, i) => ({ rank: i + 1, name: r.name, score: r.score }));

  const payload = {
    v: 1,
    at: Date.now(),
    week: weekId,
    boards: {
      global: fmt(global),
      weekly: fmt(weekly),
      rescue: fmt(rescue),
    },
  };
  await writeEdgeJson('stats/top100.json', payload, STATS_TTL_S);
  return payload;
}

async function getTallyAggregates(db: D1Database, game: string, scope: string, field: string) {
  const cacheKey = `tally-agg/${game}/${scope}/${field}`;
  const cached = await readEdgeJson<{ total: number; counts: Record<string, number> }>(cacheKey);
  if (cached) return cached;

  const aggRes = await db
    .prepare(
      'SELECT choice, cnt FROM rating_aggregates WHERE game = ? AND scope = ? AND field = ?'
    )
    .bind(game, scope, field)
    .all<{ choice: string; cnt: number }>();

  const counts: Record<string, number> = {};
  let total = 0;
  for (const r of aggRes.results || []) {
    const c = Number(r.cnt) || 0;
    if (c > 0) {
      counts[r.choice] = c;
      total += c;
    }
  }
  const agg = { total, counts };
  await writeEdgeJson(cacheKey, agg, RATINGS_TTL_S);
  return agg;
}

async function getTallySnapshot(
  db: D1Database,
  game: string,
  scope: string,
  field: string,
  playerId: string,
  knownMine?: string | null
) {
  const [agg, mine] = await Promise.all([
    getTallyAggregates(db, game, scope, field),
    knownMine !== undefined
      ? Promise.resolve(knownMine)
      : db
          .prepare(
            'SELECT choice FROM ratings_votes WHERE game = ? AND scope = ? AND field = ? AND player_id = ?'
          )
          .bind(game, scope, field, playerId)
          .first<{ choice: string }>()
          .then((r) => r?.choice || null),
  ]);

  return { total: agg.total, counts: agg.counts, mine };
}

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    const { pathname } = url;

    if (pathname === '/block-puzzle-torture-leaderboard' || pathname === '/block-puzzle-torture-leaderboard/') {
      return Response.redirect(new URL('/', req.url).toString(), 302);
    }

    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: buildCorsHeaders(req, env) });
    }

    // Strict Origin check on browser state-changing routes (CSRF defense)
    // /api/discord/interactions is server-to-server and cryptographically verified via Ed25519 instead.
    if (
      pathname !== '/api/discord/interactions' &&
      req.method !== 'GET' &&
      req.method !== 'HEAD' &&
      !isOriginAllowed(req, env)
    ) {
      return json({ error: 'forbidden_origin' }, req, env, { status: 403 });
    }

    const db = env.DB;

    try {
      // Health check (only run schema ensure when explicitly requested)
      if (pathname === '/health') {
        if (url.searchParams.get('check') === 'schema') {
          await ensureSchema(db);
          const res = await db
            .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
            .all<{ name: string }>();
          const tables = (res.results || []).map((r) => r.name);
          return json(
            {
              ok: true,
              db: true,
              runtime: 'cloudflare-d1',
              auth: 'firebase-google',
              timezone: 'Asia/Ho_Chi_Minh (UTC+7)',
              saveCompression: 'gzip-conditional-512b',
              autoCleanup: 'cron-daily+opportunistic',
              tables,
            },
            req,
            env
          );
        }
        return json(
          {
            ok: true,
            db: true,
            runtime: 'cloudflare-d1',
            auth: 'firebase-google',
            timezone: 'Asia/Ho_Chi_Minh (UTC+7)',
            saveCompression: 'gzip-conditional-512b',
            autoCleanup: 'cron-daily+opportunistic',
          },
          req,
          env
        );
      }

      // Lightweight promo / error telemetry endpoints (0 D1 queries)
      if (pathname === '/b5j/promo') return json({ ok: false }, req, env);
      if (pathname.startsWith('/b5j/')) {
        return new Response(null, { status: 204, headers: buildCorsHeaders(req, env) });
      }

      // Cached stats snapshots (0 D1 reads on memory/edge cache HIT)
      if (pathname === '/stats/ratings.json' && req.method === 'GET') {
        return json(await handleStatsRatings(db), req, env, {
          cacheControl: 'public, max-age=15, s-maxage=60, must-revalidate',
        });
      }
      if (pathname === '/stats/rankings.json' && req.method === 'GET') {
        return json(await handleStatsRankings(db), req, env, {
          cacheControl: 'public, max-age=120, s-maxage=300',
        });
      }
      if (pathname === '/stats/top100.json' && req.method === 'GET') {
        return json(await handleStatsTop100(db), req, env, {
          cacheControl: 'public, max-age=120, s-maxage=300',
        });
      }

      // Firebase Auth membership endpoints (/t454/*)
      if (pathname === '/t454/me' && req.method === 'GET') {
        const fbUser = await verifyFirebaseBearerToken(req.headers.get('authorization'), env);
        if (!fbUser) return json({ logged_in: false, member: null, off: false }, req, env);
        return json(
          {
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
          },
          req,
          env
        );
      }
      if (pathname === '/t454/logout' && req.method === 'POST') {
        return json({ ok: true }, req, env, {
          extraHeaders: { 'x-xoci': '1' },
          setCookies: clearGuestSessionCookies(req),
        });
      }
      if (pathname === '/t454/delete' && req.method === 'POST') {
        const body = await readJsonBody(req);
        if (body.confirm !== 'DELETE') {
          return json({ ok: false, error: 'confirm_required' }, req, env, { status: 400 });
        }
        const fbUser = await verifyFirebaseBearerToken(req.headers.get('authorization'), env);
        if (!fbUser) {
          return json({ ok: false, error: 'unauthorized' }, req, env, { status: 401 });
        }
        const playerId = (await sha256Hex(`fb:${fbUser.uid}`)).slice(0, 32);
        const existingScores = await db
          .prepare('SELECT DISTINCT game, scope, week_id FROM scores WHERE player_id = ?')
          .bind(playerId)
          .all<{ game: string; scope: string; week_id: string }>();
        await db.batch([
          db.prepare('DELETE FROM game_saves WHERE player_id = ?').bind(playerId),
          db.prepare('DELETE FROM scores WHERE player_id = ?').bind(playerId),
          db.prepare('DELETE FROM ratings_votes WHERE player_id = ?').bind(playerId),
          db.prepare('DELETE FROM players WHERE player_id = ?').bind(playerId),
        ]);
        await deleteDailyPlayerData(db, playerId);
        await deletePlayerTickets(db, playerId).catch(() => {});
        const purgeKeys = new Set<string>([
          'stats/top100.json',
          'stats/rankings.json',
          'stats/ratings.json',
          `daily-board/${getUtcDayId()}`,
        ]);
        for (const s of existingScores.results || []) {
          purgeKeys.add(`board/${s.game}/${s.scope}/${s.week_id || 'all'}/100`);
          purgeKeys.add(`board-total/${s.game}/${s.scope}/${s.week_id || 'all'}`);
        }
        ctx.waitUntil(purgeEdgeKeys(Array.from(purgeKeys)));
        return json({ ok: true }, req, env, {
          extraHeaders: { 'x-xoci': '1' },
          setCookies: clearGuestSessionCookies(req),
        });
      }

      // Disabled legacy email OTP endpoint (Google Sign-In only)
      if (pathname === '/c3ir/_fn/ob-auth') {
        return json({ output: { ok: false, error: 'fn_off' } }, req, env);
      }

      // Player SDK endpoints (/c3ir/*)
      if (pathname === '/c3ir/geo' && req.method === 'GET') {
        const cf = (req as Request & { cf?: { country?: string } }).cf;
        return json({ country: cf?.country || 'VN' }, req, env, {
          cacheControl: 'public, max-age=3600',
        });
      }

      if (pathname === '/c3ir/me') {
        const identity = await resolvePlayerIdentity(req, env);
        if (identity.tokenExpired) {
          return json({ error: 'token_expired' }, req, env, { status: 401 });
        }
        if (req.method === 'GET') {
          const existingName =
            identity.existingName !== undefined
              ? identity.existingName
              : await readPlayerName(db, identity.playerId);
          return json({ id: identity.playerId, name: existingName || '' }, req, env, {
            extraHeaders: getIdentityHeaders(identity),
            setCookies: identity.setCookies,
          });
        }
        if (req.method === 'POST') {
          const body = await readJsonBody(req);
          const clean = sanitizeNickname(body.name);
          if (!clean) {
            return json(
              { error: 'invalid_name', message: 'Use 1-20 characters.' },
              req,
              env,
              { status: 400 }
            );
          }
          const now = Date.now();
          const currentName = await ensurePlayerRow(db, identity, false);
          if (currentName !== clean) {
            await db.batch([
              db
                .prepare('UPDATE players SET name = ?, updated_at = ? WHERE player_id = ?')
                .bind(clean, now, identity.playerId),
              db
                .prepare('UPDATE scores SET name = ? WHERE player_id = ?')
                .bind(clean, identity.playerId),
            ]);
          }
          // Sync nickname across Daily Challenge as well (signed-in UID or valid guest Daily cookie)
          let dailyUid = identity.fbUser ? identity.playerId : '';
          if (!dailyUid) {
            const rawDaily = readCookie(req, 'ob_daily_uid');
            if (/^[a-f0-9-]{8,64}$/i.test(rawDaily)) {
              const owned = await db
                .prepare('SELECT 1 AS ok FROM players WHERE player_id = ? AND firebase_uid IS NOT NULL')
                .bind(rawDaily)
                .first();
              if (!owned) dailyUid = rawDaily;
            }
          }
          if (dailyUid) {
            await syncDailyPlayerName(db, dailyUid, clean, now);
          }
          if (currentName !== clean) {
            const scoreBoards = await db
              .prepare('SELECT DISTINCT game, scope, week_id FROM scores WHERE player_id = ?')
              .bind(identity.playerId)
              .all<{ game: string; scope: string; week_id: string }>();
            const purgeKeys = new Set<string>(['stats/top100.json']);
            for (const s of scoreBoards.results || []) {
              purgeKeys.add(`board/${s.game}/${s.scope}/${s.week_id || 'all'}/100`);
            }
            ctx.waitUntil(purgeEdgeKeys(Array.from(purgeKeys)));
          }
          return json({ ok: true, id: identity.playerId, name: clean }, req, env, {
            extraHeaders: getIdentityHeaders(identity),
            setCookies: identity.setCookies,
          });
        }
      }

      const gameRoute = pathname.match(/^\/c3ir\/([a-z0-9_-]{1,24})\/(save|claim|score|unscore|board|boards|tally)$/i);
      if (gameRoute) {
        const game = sanitizeSlug(gameRoute[1], 'ouchmain');
        const action = gameRoute[2].toLowerCase();
        const identity = await resolvePlayerIdentity(req, env);
        if (identity.tokenExpired) {
          return json({ error: 'token_expired' }, req, env, { status: 401 });
        }
        const extraHeaders = getIdentityHeaders(identity);

        if (action === 'claim') {
          if (!identity.fbUser) {
            return json({ ok: true, conflict: null }, req, env, {
              extraHeaders,
              setCookies: identity.setCookies,
            });
          }

          const { guestPlayerId, guestDailyUid } = await resolveGuestIdsForClaim(req, db, identity.playerId);

          if (req.method === 'GET') {
            if (!guestPlayerId && !guestDailyUid) {
              return json({ ok: true, conflict: null }, req, env, {
                extraHeaders: { ...extraHeaders, 'x-xoci': '1' },
                setCookies: clearGuestSessionCookies(req),
              });
            }

            const [
              guestPlayer,
              guestSavesRes,
              guestScoresRes,
              guestVotesRow,
              guestDaily,
              accPlayer,
              accSavesRes,
              accScoresRes,
              accDaily,
            ] = await Promise.all([
              guestPlayerId
                ? db.prepare('SELECT name FROM players WHERE player_id = ?').bind(guestPlayerId).first<{ name: string }>()
                : Promise.resolve(null),
              guestPlayerId
                ? db.prepare('SELECT game, value_json FROM game_saves WHERE player_id = ?').bind(guestPlayerId).all<{ game: string; value_json: string }>()
                : Promise.resolve({ results: [] }),
              guestPlayerId
                ? db.prepare('SELECT game, scope, week_id, name, score, updated_at FROM scores WHERE player_id = ?').bind(guestPlayerId).all<ScoreRowSummary>()
                : Promise.resolve({ results: [] }),
              guestPlayerId
                ? db.prepare('SELECT 1 AS ok FROM ratings_votes WHERE player_id = ? LIMIT 1').bind(guestPlayerId).first()
                : Promise.resolve(null),
              guestDailyUid ? readDailyMergeSummary(db, guestDailyUid) : Promise.resolve(null),
              db.prepare('SELECT name FROM players WHERE player_id = ?').bind(identity.playerId).first<{ name: string }>(),
              db.prepare('SELECT game, value_json FROM game_saves WHERE player_id = ?').bind(identity.playerId).all<{ game: string; value_json: string }>(),
              db.prepare('SELECT game, scope, week_id, name, score, updated_at FROM scores WHERE player_id = ?').bind(identity.playerId).all<ScoreRowSummary>(),
              readDailyMergeSummary(db, identity.playerId),
            ]);

            const guestHasData = Boolean(
              (guestSavesRes.results || []).length > 0 ||
                (guestScoresRes.results || []).length > 0 ||
                guestVotesRow ||
                guestDaily?.hasAnyData ||
                (guestPlayer?.name && guestPlayer.name.trim())
            );

            if (!guestHasData) {
              if (guestPlayerId) {
                await db.prepare('DELETE FROM players WHERE player_id = ? AND firebase_uid IS NULL').bind(guestPlayerId).run().catch(() => {});
              }
              return json({ ok: true, conflict: null }, req, env, {
                extraHeaders: { ...extraHeaders, 'x-xoci': '1' },
                setCookies: clearGuestSessionCookies(req),
              });
            }

            const accountHasData = Boolean(
              (accSavesRes.results || []).length > 0 ||
                (accScoresRes.results || []).length > 0 ||
                accDaily?.hasAnyData
            );

            if (!accountHasData) {
              await mergeGuestIntoAccount(db, identity, guestPlayerId, guestDailyUid, 'merge', ctx);
              return json({ ok: true, conflict: null, claimed: true }, req, env, {
                extraHeaders: { ...extraHeaders, 'x-xoci': '1' },
                setCookies: clearGuestSessionCookies(req),
              });
            }

            const guestSaveRaw = (guestSavesRes.results || []).find((r) => r.game === game)?.value_json || null;
            const accSaveRaw = (accSavesRes.results || []).find((r) => r.game === game)?.value_json || null;
            const [guestSaveDecoded, accSaveDecoded] = await Promise.all([
              decodeSaveJson(guestSaveRaw),
              decodeSaveJson(accSaveRaw),
            ]);

            const deviceVal = buildSaveSnapshot(
              guestSaveDecoded,
              guestScoresRes.results || [],
              guestPlayer?.name || '',
              guestDaily
            );
            const accountVal = buildSaveSnapshot(
              accSaveDecoded,
              accScoresRes.results || [],
              accPlayer?.name || '',
              accDaily
            );

            return json(
              {
                ok: true,
                conflict: {
                  device: { value: deviceVal },
                  account: { value: accountVal },
                },
              },
              req,
              env,
              { extraHeaders, setCookies: identity.setCookies }
            );
          }

          if (req.method === 'POST') {
            const body = await readJsonBody(req);
            const rawKeep = String(body.keep || 'merge').toLowerCase();
            if (rawKeep === 'account') {
              if (guestPlayerId || guestDailyUid) {
                await discardGuestData(db, guestPlayerId, guestDailyUid, ctx);
              }
              return json({ ok: true, conflict: null, kept: 'account' }, req, env, {
                extraHeaders: { ...extraHeaders, 'x-xoci': '1' },
                setCookies: clearGuestSessionCookies(req),
              });
            }
            const mode: 'merge' | 'device' = rawKeep === 'device' ? 'device' : 'merge';
            const forceReplace = mode === 'device' && body.replace === true;
            if (guestPlayerId || guestDailyUid || forceReplace) {
              await mergeGuestIntoAccount(db, identity, guestPlayerId, guestDailyUid, mode, ctx, forceReplace);
            }
            return json({ ok: true, conflict: null, claimed: true, kept: mode }, req, env, {
              extraHeaders: { ...extraHeaders, 'x-xoci': '1' },
              setCookies: clearGuestSessionCookies(req),
            });
          }
        }

        if (action === 'save') {
          if (game === 'ouchworld') {
            if (req.method === 'GET') {
              const row = await db
                .prepare('SELECT value_json FROM game_saves WHERE player_id = ? AND game = ?')
                .bind(identity.playerId, game)
                .first<{ value_json: string }>();
              const decoded = row?.value_json ? await decodeSaveJson(row.value_json) : null;
              let value: Record<string, unknown> | null = null;
              if (decoded) {
                try {
                  const parsed = JSON.parse(decoded);
                  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
                    value = parsed as Record<string, unknown>;
                  }
                } catch {
                  value = null;
                }
              }
              return json({ value }, req, env, { extraHeaders, setCookies: identity.setCookies });
            }
            if (req.method === 'POST') {
              const body = await readJsonBody(req, 1_400_000);
              const val = body.value && typeof body.value === 'object' && !Array.isArray(body.value) ? body.value : null;
              if (!val) {
                return json({ error: 'invalid_save' }, req, env, { status: 400 });
              }
              const incomingSerialized = JSON.stringify(val);
              if (incomingSerialized.length > 1_200_000) {
                return json({ error: 'save_too_large' }, req, env, { status: 413 });
              }
              const existing = await db
                .prepare('SELECT value_json FROM game_saves WHERE player_id = ? AND game = ?')
                .bind(identity.playerId, game)
                .first<{ value_json: string }>();
              const existingDecoded = existing?.value_json ? await decodeSaveJson(existing.value_json) : null;
              const finalVal = existingDecoded
                ? mergeWorldSaves(existingDecoded, incomingSerialized, 'merge')
                : (val as Record<string, unknown>);
              const serialized = JSON.stringify(finalVal);
              if (serialized.length > 1_200_000) {
                return json({ error: 'save_too_large' }, req, env, { status: 413 });
              }
              if (existingDecoded === serialized) {
                return json({ ok: true }, req, env, { extraHeaders, setCookies: identity.setCookies });
              }
              if (!existing) await ensurePlayerRow(db, identity);
              const stored = await encodeSaveJson(serialized);
              await db
                .prepare(
                  `INSERT INTO game_saves (player_id, game, value_json, updated_at)
                   VALUES (?, ?, ?, ?)
                   ON CONFLICT(player_id, game) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
                )
                .bind(identity.playerId, game, stored, Date.now())
                .run();
              maybeRunOpportunisticCleanup(db, ctx);
              return json({ ok: true }, req, env, { extraHeaders, setCookies: identity.setCookies });
            }
          }
          if (req.method === 'GET') {
            const [row, scoresRes, playerRow, daily] = await Promise.all([
              db
                .prepare('SELECT value_json FROM game_saves WHERE player_id = ? AND game = ?')
                .bind(identity.playerId, game)
                .first<{ value_json: string }>(),
              db
                .prepare('SELECT game, scope, week_id, name, score, updated_at FROM scores WHERE player_id = ?')
                .bind(identity.playerId)
                .all<ScoreRowSummary>(),
              db
                .prepare('SELECT name FROM players WHERE player_id = ?')
                .bind(identity.playerId)
                .first<{ name: string }>(),
              readDailyMergeSummary(db, identity.playerId).catch(() => null),
            ]);
            const decoded = row?.value_json ? await decodeSaveJson(row.value_json) : null;
            const scoresList = scoresRes.results || [];
            const playerName = sanitizeNickname(playerRow?.name || '') || '';
            const hasAny = Boolean(decoded || scoresList.length > 0 || daily?.hasAnyData || playerName);
            const value = hasAny ? buildSaveSnapshot(decoded, scoresList, playerName, daily) : null;
            return json({ value }, req, env, { extraHeaders, setCookies: identity.setCookies });
          }
          if (req.method === 'POST') {
            const body = await readJsonBody(req, 400_000);
            const val = body.value && typeof body.value === 'object' && !Array.isArray(body.value) ? body.value : {};
            const incomingSerialized = JSON.stringify(val);
            if (incomingSerialized.length > 350_000) {
              return json({ error: 'save_too_large' }, req, env, { status: 413 });
            }
            const [existing, scoresRes] = await Promise.all([
              db
                .prepare('SELECT value_json FROM game_saves WHERE player_id = ? AND game = ?')
                .bind(identity.playerId, game)
                .first<{ value_json: string }>(),
              db
                .prepare('SELECT game, scope, week_id, name, score, updated_at FROM scores WHERE player_id = ?')
                .bind(identity.playerId)
                .all<ScoreRowSummary>(),
            ]);
            const existingDecoded = existing?.value_json ? await decodeSaveJson(existing.value_json) : null;
            const mergedRaw = existingDecoded
              ? mergeServerSaves(existingDecoded, incomingSerialized, 'merge')
              : (val as Record<string, unknown>);
            const finalVal = (scoresRes.results || []).length > 0
              ? buildSaveSnapshot(JSON.stringify(mergedRaw), scoresRes.results || [], '', null)
              : mergedRaw;
            const serialized = JSON.stringify(finalVal);
            if (serialized.length > 350_000) {
              return json({ error: 'save_too_large' }, req, env, { status: 413 });
            }
            if (existingDecoded === serialized) {
              return json({ ok: true, value: finalVal }, req, env, { extraHeaders, setCookies: identity.setCookies });
            }
            if (!existing) await ensurePlayerRow(db, identity);
            const stored = await encodeSaveJson(serialized);
            await db
              .prepare(
                `INSERT INTO game_saves (player_id, game, value_json, updated_at)
                 VALUES (?, ?, ?, ?)
                 ON CONFLICT(player_id, game) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
              )
              .bind(identity.playerId, game, stored, Date.now())
              .run();
            maybeRunOpportunisticCleanup(db, ctx);
            return json({ ok: true, value: finalVal }, req, env, { extraHeaders, setCookies: identity.setCookies });
          }
        }

        if (action === 'score' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const rawScope = String(body.scope || 'all');
          const { scope, weekId } = resolveBoardScope(game, rawScope);
          const score = Math.max(0, Math.min(100_000, Math.trunc(Number(body.score) || 0)));
          const now = Date.now();

          const prev = await db
            .prepare(
              'SELECT name, score, updated_at FROM scores WHERE game = ? AND scope = ? AND week_id = ? AND player_id = ?'
            )
            .bind(game, scope, weekId, identity.playerId)
            .first<{ name: string; score: number; updated_at: number }>();

          const playerName = prev && prev.name && prev.name !== 'Player'
            ? prev.name
            : (await ensurePlayerRow(db, identity)) || '';
          const name = playerName || prev?.name || 'Player';
          const prevScore = Number(prev?.score) || 0;
          const best = Math.max(prevScore, score);
          const improved = !prev || score > prevScore;
          const nameChanged = Boolean(prev && prev.name !== name && name !== 'Player');
          let savedMine = prev;

          if (!prev || score > prevScore || nameChanged) {
            await db
              .prepare(
                `INSERT INTO scores (game, scope, week_id, player_id, name, score, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?)
                 ON CONFLICT(game, scope, week_id, player_id)
                 DO UPDATE SET
                   name = excluded.name,
                   score = MAX(scores.score, excluded.score),
                   updated_at = CASE WHEN excluded.score > scores.score THEN excluded.updated_at ELSE scores.updated_at END`
              )
              .bind(game, scope, weekId, identity.playerId, name, best, now)
              .run();
            savedMine = {
              name,
              score: best,
              updated_at: !prev || score > prevScore ? now : prev.updated_at,
            };
            ctx.waitUntil(
              Promise.all([invalidateBoardCaches(game, scope, weekId), purgeEdgeKeys(['stats/rankings.json'])])
            );
            maybeRunOpportunisticCleanup(db, ctx);
          }

          const board = await buildBoardPayload(db, game, rawScope, 100, identity.playerId, savedMine);
          return json(
            {
              ok: true,
              game,
              scope: rawScope,
              score: best,
              best,
              improved,
              rank: board.me?.rank || 0,
              players: board.players,
            },
            req,
            env,
            { extraHeaders, setCookies: identity.setCookies }
          );
        }

        if (action === 'unscore' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const rawScope = String(body.scope || 'all');
          const { scope, weekId } = resolveBoardScope(game, rawScope);
          await db
            .prepare(
              'DELETE FROM scores WHERE game = ? AND scope = ? AND week_id = ? AND player_id = ?'
            )
            .bind(game, scope, weekId, identity.playerId)
            .run();
          ctx.waitUntil(invalidateBoardCaches(game, scope, weekId));
          return json({ ok: true }, req, env, { extraHeaders, setCookies: identity.setCookies });
        }

        if (action === 'board' && req.method === 'GET') {
          const rawScope = url.searchParams.get('scope') || 'all';
          const limit = Math.max(1, Math.min(100, Number(url.searchParams.get('limit')) || 100));
          const payload = await buildBoardPayload(db, game, rawScope, limit, identity.playerId);
          return json(payload, req, env, { extraHeaders, setCookies: identity.setCookies });
        }

        if (action === 'boards' && req.method === 'GET') {
          const scopes = (url.searchParams.get('scopes') || 'all')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 6);
          const limit = Math.max(1, Math.min(100, Number(url.searchParams.get('limit')) || 10));
          const boards: Record<string, unknown> = {};
          await Promise.all(
            scopes.map(async (s) => {
              boards[s] = await buildBoardPayload(db, game, s, limit, identity.playerId);
            })
          );
          return json({ game, boards }, req, env, { extraHeaders, setCookies: identity.setCookies });
        }

        if (action === 'tally') {
          if (req.method === 'GET') {
            const scope = sanitizeSlug(url.searchParams.get('scope') || 'all', 'all', 20);
            const field = sanitizeSlug(url.searchParams.get('field') || 'rating', 'rating', 20);
            const snap = await getTallySnapshot(db, game, scope, field, identity.playerId);
            return json(snap, req, env, { extraHeaders, setCookies: identity.setCookies });
          }
          if (req.method === 'POST') {
            const body = await readJsonBody(req);
            const scope = sanitizeSlug(String(body.scope || 'all'), 'all', 20);
            const field = sanitizeSlug(String(body.field || 'rating'), 'rating', 20);
            const choice = String(body.choice || '').trim().slice(0, 20);
            if (!choice || ((field === 'rating' || field === 'stars') && !/^[1-5]$/.test(choice))) {
              return json({ error: 'bad_choice' }, req, env, { status: 400 });
            }

            const prev = await db
              .prepare(
                'SELECT choice FROM ratings_votes WHERE game = ? AND scope = ? AND field = ? AND player_id = ?'
              )
              .bind(game, scope, field, identity.playerId)
              .first<{ choice: string }>();

            if (prev?.choice === choice) {
              const snap = await getTallySnapshot(db, game, scope, field, identity.playerId, choice);
              return json({ ...snap, counted: false }, req, env, {
                extraHeaders,
                setCookies: identity.setCookies,
              });
            }

            const stmts: D1PreparedStatement[] = [
              db
                .prepare(
                  `INSERT INTO ratings_votes (game, scope, field, player_id, choice, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?)
                   ON CONFLICT(game, scope, field, player_id)
                   DO UPDATE SET choice = excluded.choice, updated_at = excluded.updated_at`
                )
                .bind(game, scope, field, identity.playerId, choice, Date.now()),
            ];

            if (!prev) {
              stmts.push(
                db
                  .prepare(
                    `INSERT INTO rating_aggregates (game, scope, field, choice, cnt)
                     VALUES (?, ?, ?, ?, 1)
                     ON CONFLICT(game, scope, field, choice) DO UPDATE SET cnt = cnt + 1`
                  )
                  .bind(game, scope, field, choice)
              );
            } else {
              stmts.push(
                db
                  .prepare(
                    `UPDATE rating_aggregates SET cnt = MAX(0, cnt - 1)
                     WHERE game = ? AND scope = ? AND field = ? AND choice = ?`
                  )
                  .bind(game, scope, field, prev.choice),
                db
                  .prepare(
                    `INSERT INTO rating_aggregates (game, scope, field, choice, cnt)
                     VALUES (?, ?, ?, ?, 1)
                     ON CONFLICT(game, scope, field, choice) DO UPDATE SET cnt = cnt + 1`
                  )
                  .bind(game, scope, field, choice)
              );
            }

            await db.batch(stmts);
            await purgeEdgeKeys(['stats/ratings.json', `tally-agg/${game}/${scope}/${field}`]);
            const snap = await getTallySnapshot(db, game, scope, field, identity.playerId, choice);
            return json({ ...snap, counted: !prev }, req, env, {
              extraHeaders,
              setCookies: identity.setCookies,
            });
          }
        }
      }

      // Daily Challenge endpoints (/api/daily/ouchblocks/*)
      if (pathname.startsWith('/api/daily/ouchblocks/')) {
        const dailyCookie = await resolveDailyIdentity(req, env);
        if (dailyCookie.tokenExpired) {
          return json({ ok: false, error: 'token_expired' }, req, env, { status: 401 });
        }
        const sub = pathname.slice('/api/daily/ouchblocks/'.length);

        if (sub === 'telemetry') {
          return new Response(null, { status: 204, headers: buildCorsHeaders(req, env) });
        }
        if (sub === 'status' && req.method === 'GET') {
          return json(await handleDailyStatus(db, dailyCookie.uid), req, env, {
            setCookies: dailyCookie.setCookies,
          });
        }
        if (sub === 'board' && req.method === 'GET') {
          return json(await handleDailyBoard(db, dailyCookie.uid), req, env, {
            setCookies: dailyCookie.setCookies,
          });
        }
        if (sub === 'start' && req.method === 'POST') {
          return json(await handleDailyStart(db, dailyCookie.uid, await readJsonBody(req)), req, env, {
            setCookies: dailyCookie.setCookies,
          });
        }
        if (sub === 'event' && req.method === 'POST') {
          return json(await handleDailyEvent(db, dailyCookie.uid, await readJsonBody(req)), req, env, {
            setCookies: dailyCookie.setCookies,
          });
        }
        if (sub === 'invite' && req.method === 'GET') {
          const invRes = await handleDailyInvite(db, dailyCookie.uid, url.searchParams.get('code') || '');
          return json(invRes, req, env, {
            status: invRes.ok ? 200 : 404,
            setCookies: dailyCookie.setCookies,
          });
        }
        if (sub === 'friends' && req.method === 'GET') {
          return json(
            await handleDailyFriends(
              db,
              dailyCookie.uid,
              url.searchParams.get('kind') || 'received',
              url.searchParams.get('ref') || '',
              url.searchParams.get('before') || ''
            ),
            req,
            env,
            { setCookies: dailyCookie.setCookies }
          );
        }
      }

      // Comments & Likes (/chi3*)
      if (pathname === '/chi3' && req.method === 'GET') {
        const pagePath = (url.searchParams.get('p') || '/').slice(0, 200);
        const cacheKey = `chi3/${encodeURIComponent(pagePath)}`;
        const cached = await readEdgeJson<Record<string, unknown>>(cacheKey);
        if (cached) {
          return json(cached, req, env, { cacheControl: 'public, max-age=300, s-maxage=600' });
        }

        const [likeRow, rowsRes] = await Promise.all([
          db
            .prepare('SELECT likes FROM page_likes WHERE page_path = ?')
            .bind(pagePath)
            .first<{ likes: number }>(),
          db
            .prepare(
              `SELECT id, parent_id, author, text, created_at
               FROM comments
               WHERE page_path = ?
               ORDER BY created_at DESC
               LIMIT 200`
            )
            .bind(pagePath)
            .all<{ id: string; parent_id: string | null; author: string; text: string; created_at: number }>(),
        ]);

        const top: CommentItem[] = [];
        const byId = new Map<string, CommentItem>();
        const replies: Array<{ parent_id: string; item: CommentItem }> = [];

        for (const r of rowsRes.results || []) {
          const item: CommentItem = {
            id: r.id,
            name: r.author,
            text: r.text,
            at: Number(r.created_at) || 0,
            replies: [],
          };
          if (r.parent_id) {
            replies.push({ parent_id: r.parent_id, item });
          } else {
            top.push(item);
            byId.set(r.id, item);
          }
        }
        for (const rep of replies.reverse()) {
          const parent = byId.get(rep.parent_id);
          if (parent) parent.replies.push(rep.item);
        }

        const payload = {
          likes: Number(likeRow?.likes) || 0,
          comments: top.length,
          mode: 'open',
          list: top,
        };
        await writeEdgeJson(cacheKey, payload, CHI3_TTL_S);
        return json(payload, req, env, { cacheControl: 'public, max-age=300, s-maxage=600' });
      }

      if (pathname === '/chi3/like' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const pagePath = String(body.p || '/').slice(0, 200);
        const on = Boolean(body.on);
        const ip = getClientIp(req);
        const voterHash = (await sha256Hex(`like:${pagePath}:${ip}`)).slice(0, 32);

        const existing = await db
          .prepare('SELECT 1 AS ok FROM page_like_votes WHERE page_path = ? AND voter_hash = ?')
          .bind(pagePath, voterHash)
          .first();

        if (on && !existing) {
          await db.batch([
            db
              .prepare('INSERT INTO page_like_votes (page_path, voter_hash, created_at) VALUES (?, ?, ?)')
              .bind(pagePath, voterHash, Date.now()),
            db
              .prepare(
                `INSERT INTO page_likes (page_path, likes) VALUES (?, 1)
                 ON CONFLICT(page_path) DO UPDATE SET likes = likes + 1`
              )
              .bind(pagePath),
          ]);
        } else if (!on && existing) {
          await db.batch([
            db
              .prepare('DELETE FROM page_like_votes WHERE page_path = ? AND voter_hash = ?')
              .bind(pagePath, voterHash),
            db
              .prepare('UPDATE page_likes SET likes = MAX(0, likes - 1) WHERE page_path = ?')
              .bind(pagePath),
          ]);
        }

        const likeRow = await db
          .prepare('SELECT likes FROM page_likes WHERE page_path = ?')
          .bind(pagePath)
          .first<{ likes: number }>();

        ctx.waitUntil(purgeEdgeKeys([`chi3/${encodeURIComponent(pagePath)}`]));
        return json({ ok: true, likes: Number(likeRow?.likes) || 0 }, req, env);
      }

      if (pathname === '/chi3/comment' && req.method === 'POST') {
        const body = await readJsonBody(req);
        if (body.website) return json({ ok: false, error: 'spam' }, req, env);

        const ip = getClientIp(req);
        const allowed = await allowRateLimit(db, `cmt:${ip}`, 5, 5 * 60_000);
        if (!allowed) return json({ ok: false, error: 'rate' }, req, env, { status: 429 });

        const text = String(body.text || '').trim();
        if (!text) return json({ ok: false, error: 'empty' }, req, env);
        if (text.length > 500) return json({ ok: false, error: 'too_long' }, req, env);
        if (/https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|vn|xyz|ru|cc)\b/i.test(text)) {
          return json({ ok: false, error: 'link' }, req, env);
        }

        const pagePath = String(body.p || '/').slice(0, 200);
        const parentId = typeof body.parent === 'string' && body.parent ? body.parent.slice(0, 64) : null;
        if (parentId) {
          const parentExists = await db
            .prepare('SELECT 1 AS ok FROM comments WHERE id = ? AND page_path = ? AND parent_id IS NULL')
            .bind(parentId, pagePath)
            .first();
          if (!parentExists) return json({ ok: false, error: 'parent_gone' }, req, env);
        }

        const author = sanitizeNickname(body.name) || 'Player';
        const id = crypto.randomUUID();
        const at = Date.now();
        await db
          .prepare(
            'INSERT INTO comments (id, page_path, parent_id, author, text, created_at) VALUES (?, ?, ?, ?, ?, ?)'
          )
          .bind(id, pagePath, parentId, author, text, at)
          .run();

        ctx.waitUntil(purgeEdgeKeys([`chi3/${encodeURIComponent(pagePath)}`]));
        return json(
          { ok: true, status: 'live', comment: { id, name: author, text, at, replies: [] } },
          req,
          env
        );
      }

      // Two-way Discord HTTP Interactions endpoint (Ed25519 signature verified)
      if (pathname === '/api/discord/interactions') {
        if (req.method === 'GET' || req.method === 'HEAD') {
          return json(
            {
              ok: true,
              service: 'block-puzzle-discord-interactions',
              publicKeyConfigured: Boolean((env.DISCORD_PUBLIC_KEY || '').trim()),
              botTokenConfigured: Boolean((env.DISCORD_BOT_TOKEN || '').trim()),
              channelConfigured: /^\d{17,22}$/.test((env.DISCORD_CHANNEL_ID || '').trim()),
              note: 'Use this URL in Discord Developer Portal -> Interactions Endpoint URL (POST only).',
            },
            req,
            env
          );
        }
        if (req.method === 'POST') {
          await ensureTicketSchema(db);
          return handleDiscordInteraction(req, db, env, ctx);
        }
      }

      // Two-way feedback tickets endpoint (/b1xc) — matches original player SDK contract
      if (pathname === '/b1xc' && (req.method === 'GET' || req.method === 'POST')) {
        await ensureTicketSchema(db);
        const identity = await resolvePlayerIdentity(req, env);
        if (identity.tokenExpired) {
          return json({ error: 'token_expired' }, req, env, { status: 401 });
        }
        const playerName =
          identity.fbUser?.name ||
          (identity.existingName !== undefined
            ? identity.existingName
            : await readPlayerName(db, identity.playerId)) ||
          '';

        if (req.method === 'GET') {
          const seen = url.searchParams.get('seen') === '1';
          const result = await handleTicketGet(db, identity.playerId, seen);
          return json(result, req, env, {
            extraHeaders: getIdentityHeaders(identity),
            setCookies: identity.setCookies,
          });
        }

        const body = await readJsonBody(req);
        const out = await handleTicketPost(req, db, env, ctx, identity.playerId, playerName, body);
        return json(out.data, req, env, {
          status: out.status,
          extraHeaders: getIdentityHeaders(identity),
          setCookies: identity.setCookies,
        });
      }

      if (env.ASSETS && (req.method === 'GET' || req.method === 'HEAD')) {
        return env.ASSETS.fetch(req);
      }

      return json({ error: 'not_found' }, req, env, { status: 404 });
    } catch (err) {
      if (err instanceof Error && /no such table/i.test(err.message)) {
        try {
          await ensureSchema(db);
        } catch {}
      }
      return json({ error: 'internal_error' }, req, env, { status: 500 });
    }
  },

  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(cleanupStaleData(env.DB, Date.now()).catch(() => {}));
  },
};
