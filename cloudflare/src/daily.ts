import { purgeEdgeKeys, readEdgeJson, sha1Hex, VN_OFFSET_MS, writeEdgeJson } from './security';
import type { DailyBoardRow, DailyMe } from './types';

interface DailyPlayerRow {
  uid: string;
  ref: string;
  name: string;
  invite: string;
  streak: number;
  last_move_date: string | null;
  week_mask: number;
  last_week_date: string;
  day: string;
  settled: number;
  stars: number;
  ms: number;
  assisted: number;
  helped: number;
  pal: string | null;
}

const INVITE_CODE_RE = /^[0-9a-f]{18}$/;
const FRIENDS_PAGE_SIZE = 20;

async function ensureDailyHelpsTable(db: D1Database): Promise<void> {
  await db.batch([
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
  ]);
}

/** Return Vietnam-time (UTC+7) date string `YYYY-MM-DD` (resets 00:00 GMT+7 daily). */
export function getUtcDayId(nowMs = Date.now()): string {
  return new Date(nowMs + VN_OFFSET_MS).toISOString().slice(0, 10);
}

export function rollWeekMask(weekMask: number, fromDay: string, toDay: string): number {
  if (!fromDay || fromDay === toDay) return weekMask & 127;
  const gap = Math.round((Date.parse(toDay) - Date.parse(fromDay)) / 86_400_000);
  if (!Number.isFinite(gap) || gap <= 0) return weekMask & 127;
  if (gap >= 7) return 0;
  return (weekMask << gap) & 127;
}

function rollDailyRow(existing: DailyPlayerRow, today: string): DailyPlayerRow {
  if (existing.day === today) return existing;
  const rolledMask = rollWeekMask(existing.week_mask, existing.last_week_date || existing.day, today);
  const yesterday = getUtcDayId(Date.parse(today) - 86_400_000);
  const keptStreak =
    existing.last_move_date === today || existing.last_move_date === yesterday ? existing.streak : 0;
  return {
    ...existing,
    day: today,
    week_mask: rolledMask,
    last_week_date: today,
    streak: keptStreak,
    settled: 0,
    stars: 0,
    ms: 0,
    assisted: 0,
    helped: 0,
    pal: null,
  };
}

export async function readDailyPlayer(
  db: D1Database,
  uid: string,
  nowMs = Date.now()
): Promise<DailyPlayerRow | null> {
  const today = getUtcDayId(nowMs);
  const existing = await db
    .prepare('SELECT * FROM daily_players WHERE uid = ?')
    .bind(uid)
    .first<DailyPlayerRow>();
  if (!existing) return null;
  return rollDailyRow(existing, today);
}

export async function getOrCreateDailyPlayer(
  db: D1Database,
  uid: string,
  nowMs = Date.now()
): Promise<DailyPlayerRow> {
  const today = getUtcDayId(nowMs);
  const existing = await db
    .prepare('SELECT * FROM daily_players WHERE uid = ?')
    .bind(uid)
    .first<DailyPlayerRow>();

  if (!existing) {
    const ref = (await sha1Hex(`ref:${uid}`)).slice(0, 18);
    const invite = (await sha1Hex(`inv:${uid}:${today}`)).slice(0, 18);
    const row: DailyPlayerRow = {
      uid,
      ref,
      name: 'Player',
      invite,
      streak: 0,
      last_move_date: null,
      week_mask: 0,
      last_week_date: today,
      day: today,
      settled: 0,
      stars: 0,
      ms: 0,
      assisted: 0,
      helped: 0,
      pal: null,
    };
    await db
      .prepare(
        `INSERT INTO daily_players
         (uid, ref, name, invite, streak, last_move_date, week_mask, last_week_date, day, settled, stars, ms, assisted, helped, pal, updated_at)
         VALUES (?, ?, ?, ?, 0, NULL, 0, ?, ?, 0, 0, 0, 0, 0, NULL, ?)
         ON CONFLICT(uid) DO NOTHING`
      )
      .bind(uid, ref, row.name, invite, today, today, nowMs)
      .run();
    return row;
  }

  if (existing.day !== today) {
    const rolled = rollDailyRow(existing, today);
    const invite = (await sha1Hex(`inv:${uid}:${today}`)).slice(0, 18);

    await db
      .prepare(
        `UPDATE daily_players
         SET day = ?, week_mask = ?, last_week_date = ?, streak = ?, invite = ?,
             settled = 0, stars = 0, ms = 0, assisted = 0, helped = 0, pal = NULL, updated_at = ?
         WHERE uid = ?`
      )
      .bind(today, rolled.week_mask, today, rolled.streak, invite, nowMs, uid)
      .run();

    return { ...rolled, invite };
  }

  return existing;
}

const DAILY_BOARD_TTL_S = 180;

async function fetchDailyBaseRows(db: D1Database, day: string): Promise<DailyBoardRow[]> {
  const cacheKey = `daily-board/${day}`;
  const cached = await readEdgeJson<DailyBoardRow[]>(cacheKey);
  if (cached) return cached;

  const res = await db
    .prepare(
      `SELECT ref, name, stars AS n, ms, streak, helped, assisted, pal
       FROM daily_players
       WHERE day = ? AND settled = 1
       ORDER BY stars DESC, ms ASC, updated_at ASC
       LIMIT 100`
    )
    .bind(day)
    .all<Omit<DailyBoardRow, 'rank'>>();

  const rows: DailyBoardRow[] = (res.results || []).map((r, i) => ({
    ref: r.ref,
    name: r.name,
    n: Number(r.n) || 0,
    ms: Number(r.ms) || 0,
    streak: Number(r.streak) || 0,
    helped: Number(r.helped) || 0,
    assisted: Number(r.assisted) || 0,
    pal: r.pal ?? null,
    rank: i + 1,
  }));

  await writeEdgeJson(cacheKey, rows, DAILY_BOARD_TTL_S);
  return rows;
}

async function buildRankedMe(
  db: D1Database,
  p: DailyPlayerRow | null,
  baseRows?: DailyBoardRow[]
): Promise<DailyMe | null> {
  if (!p || !p.settled) return null;

  let rank = 0;
  if (baseRows) {
    const match = baseRows.find((r) => r.ref === p.ref);
    if (match) rank = match.rank;
  }
  if (!rank) {
    const ahead = await db
      .prepare(
        `SELECT COUNT(*) AS cnt
         FROM daily_players
         WHERE day = ? AND settled = 1
           AND (stars > ? OR (stars = ? AND ms < ?))`
      )
      .bind(p.day, p.stars, p.stars, p.ms)
      .first<{ cnt: number }>();
    rank = (Number(ahead?.cnt) || 0) + 1;
  }

  return {
    ref: p.ref,
    name: p.name,
    n: p.stars,
    ms: p.ms,
    streak: p.streak,
    week: p.week_mask,
    helped: p.helped,
    assisted: p.assisted,
    pal: p.pal,
    invite: p.invite,
    rank,
    status: 'done',
    firstMs: p.ms,
  };
}

export async function handleDailyStatus(db: D1Database, uid: string) {
  const today = getUtcDayId();
  const p = await readDailyPlayer(db, uid);
  return {
    ok: true,
    day: p?.day || today,
    me: await buildRankedMe(db, p),
    streak: p?.streak || 0,
    week: p?.week_mask || 0,
  };
}

export async function handleDailyBoard(db: D1Database, uid: string) {
  const today = getUtcDayId();
  const [p, rows] = await Promise.all([
    readDailyPlayer(db, uid),
    fetchDailyBaseRows(db, today),
  ]);
  const me = await buildRankedMe(db, p, rows);
  return {
    ok: true,
    day: p?.day || today,
    me,
    streak: p?.streak || 0,
    week: p?.week_mask || 0,
    rows,
    expires: Date.now() + DAILY_BOARD_TTL_S * 1000,
    cached: false,
  };
}

export async function handleDailyStart(
  db: D1Database,
  uid: string,
  payload: { run?: unknown; name?: unknown; code?: unknown }
) {
  const nowMs = Date.now();
  const p = await getOrCreateDailyPlayer(db, uid, nowMs);

  const cleanName =
    typeof payload.name === 'string'
      ? payload.name.trim().replace(/[\u0000-\u001f<>]/g, '').slice(0, 20)
      : '';
  const runId =
    typeof payload.run === 'string' && /^[a-z0-9_-]{4,64}$/i.test(payload.run)
      ? payload.run
      : crypto.randomUUID();
  const official = p.settled ? 0 : 1;
  const rawCode = typeof payload.code === 'string' ? payload.code.trim().toLowerCase() : '';
  const code = INVITE_CODE_RE.test(rawCode) ? rawCode : null;

  const stmts: D1PreparedStatement[] = [];
  if (cleanName && cleanName !== p.name) {
    stmts.push(
      db
        .prepare('UPDATE daily_players SET name = ?, updated_at = ? WHERE uid = ?')
        .bind(cleanName, nowMs, uid)
    );
    p.name = cleanName;
  }
  stmts.push(
    db
      .prepare(
        `INSERT INTO daily_runs (run_id, uid, day, official, max_stage, finished, code, created_at, updated_at)
         VALUES (?, ?, ?, ?, 0, 0, ?, ?, ?)
         ON CONFLICT(run_id) DO NOTHING`
      )
      .bind(runId, uid, p.day, official, code, nowMs, nowMs)
  );
  await db.batch(stmts);

  return {
    ok: true,
    day: p.day,
    official: official === 1,
    invite: p.invite,
    stars: p.settled ? p.stars : 0,
    week: p.week_mask,
    streak: p.streak,
  };
}

export async function handleDailyEvent(
  db: D1Database,
  uid: string,
  payload: { run?: unknown; op?: unknown; stage?: unknown; elapsed?: unknown }
) {
  const nowMs = Date.now();
  const op = String(payload.op || '');

  // Avoid unnecessary D1 reads/writes for pause/resume heartbeats
  if (op === 'pause' || op === 'resume') {
    return {
      ok: true,
      day: getUtcDayId(nowMs),
      saved: false,
    };
  }

  const runId =
    typeof payload.run === 'string' && payload.run ? payload.run.slice(0, 64) : crypto.randomUUID();

  const [p, existingRun] = await Promise.all([
    getOrCreateDailyPlayer(db, uid, nowMs),
    db
      .prepare('SELECT run_id, official, max_stage, finished, code FROM daily_runs WHERE run_id = ? AND uid = ?')
      .bind(runId, uid)
      .first<{ run_id: string; official: number; max_stage: number; finished: number; code: string | null }>(),
  ]);

  let run = existingRun;
  const stmts: D1PreparedStatement[] = [];
  if (!run) {
    run = { run_id: runId, official: p.settled ? 0 : 1, max_stage: 0, finished: 0, code: null };
    stmts.push(
      db
        .prepare(
          `INSERT INTO daily_runs (run_id, uid, day, official, max_stage, finished, code, created_at, updated_at)
           VALUES (?, ?, ?, ?, 0, 0, NULL, ?, ?)
           ON CONFLICT(run_id) DO NOTHING`
        )
        .bind(runId, uid, p.day, run.official, nowMs, nowMs)
    );
  }

  let saved = false;
  let movedChanged = false;
  let rescuedFriend = false;

  const markMovedToday = () => {
    const beforeMask = p.week_mask;
    const beforeDate = p.last_move_date;
    if (!(p.week_mask & 1)) {
      p.week_mask = (p.week_mask | 1) & 127;
      if (p.last_move_date !== p.day) {
        p.streak = Math.max(1, p.streak + 1);
        p.last_move_date = p.day;
      }
    }
    if (p.week_mask !== beforeMask || p.last_move_date !== beforeDate) {
      movedChanged = true;
    }
  };

  if (op === 'move') {
    markMovedToday();
    if (movedChanged) {
      stmts.push(
        db
          .prepare(
            'UPDATE daily_players SET week_mask = ?, streak = ?, last_move_date = ?, updated_at = ? WHERE uid = ?'
          )
          .bind(p.week_mask, p.streak, p.last_move_date, nowMs, uid)
      );
    }
  } else if (op === 'win') {
    markMovedToday();
    const stage = Math.max(1, Math.min(3, Math.trunc(Number(payload.stage) || 1)));
    const maxStage = Math.max(run.max_stage, stage);
    const finished = stage === 3 ? 1 : run.finished;

    if (maxStage !== run.max_stage || finished !== run.finished) {
      stmts.push(
        db
          .prepare('UPDATE daily_runs SET max_stage = ?, finished = ?, updated_at = ? WHERE run_id = ?')
          .bind(maxStage, finished, nowMs, runId)
      );
    }

    let selfSaved = false;
    if (stage === 3) {
      const rawMs = Number(payload.elapsed) || 60_000;
      const snappedMs = Math.max(1000, Math.min(180_000, Math.floor(rawMs / 1000) * 1000));
      if (run.official === 1 && !p.settled) {
        p.settled = 1;
        p.stars = 3;
        p.ms = snappedMs;
        selfSaved = true;
      } else if (p.settled && stage > p.stars) {
        p.stars = stage;
        selfSaved = true;
      }

      const inviteCode = typeof run.code === 'string' ? run.code.trim().toLowerCase() : '';
      if (INVITE_CODE_RE.test(inviteCode) && inviteCode !== p.invite) {
        const target = await db
          .prepare(
            'SELECT uid, ref, name, stars, ms, settled, assisted, pal FROM daily_players WHERE invite = ? AND day = ? LIMIT 1'
          )
          .bind(inviteCode, p.day)
          .first<{
            uid: string;
            ref: string;
            name: string;
            stars: number;
            ms: number;
            settled: number;
            assisted: number;
            pal: string | null;
          }>();

        if (target && target.uid !== uid) {
          const canHelpTarget = Number(target.stars) < 3 || Number(target.assisted) > 0;
          if (canHelpTarget) {
            const insertHelp = () =>
              db
                .prepare(
                  `INSERT INTO daily_helps
                   (day, target_uid, target_ref, target_name, helper_uid, helper_ref, helper_name, ms, created_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON CONFLICT(day, helper_uid, target_uid) DO NOTHING`
                )
                .bind(p.day, target.uid, target.ref, target.name, p.uid, p.ref, p.name, snappedMs, nowMs)
                .run();

            let helpRes: D1Result;
            try {
              helpRes = await insertHelp();
            } catch (err) {
              if (err instanceof Error && /no such table/i.test(err.message)) {
                await ensureDailyHelpsTable(db);
                helpRes = await insertHelp();
              } else {
                throw err;
              }
            }

            if ((helpRes.meta?.changes || 0) > 0) {
              rescuedFriend = true;
              p.helped = (Number(p.helped) || 0) + 1;
              stmts.push(
                db
                  .prepare(
                    `UPDATE daily_players
                     SET settled = 1,
                         stars = 3,
                         ms = CASE WHEN ms > 0 THEN ms ELSE ? END,
                         assisted = assisted + 1,
                         pal = CASE WHEN pal IS NULL OR pal = '' THEN ? ELSE pal END,
                         updated_at = ?
                     WHERE uid = ?`
                  )
                  .bind(snappedMs, p.name, nowMs, target.uid)
              );
            }
            // Keep saved=true on idempotent retries so the client stays on the rescued screen
            saved = true;
          } else {
            // Friend already earned 3 stars by themselves; client shows alreadyFull note
            saved = false;
          }
        } else {
          saved = selfSaved;
        }
      } else {
        saved = selfSaved;
      }
    }

    if (movedChanged || selfSaved || rescuedFriend) {
      stmts.push(
        db
          .prepare(
            `UPDATE daily_players
             SET week_mask = ?, streak = ?, last_move_date = ?, settled = ?, stars = ?, ms = ?, helped = ?, updated_at = ?
             WHERE uid = ?`
          )
          .bind(p.week_mask, p.streak, p.last_move_date, p.settled, p.stars, p.ms, p.helped, nowMs, uid)
      );
    }
  } else if (op === 'timeout') {
    if (!run.finished) {
      stmts.push(
        db
          .prepare('UPDATE daily_runs SET finished = 1, updated_at = ? WHERE run_id = ?')
          .bind(nowMs, runId)
      );
    }

    const reached = Math.max(0, Math.min(3, run.max_stage));
    if (run.official === 1 && !p.settled) {
      p.settled = 1;
      p.stars = reached;
      p.ms = 180_000;
      saved = true;
      stmts.push(
        db
          .prepare(
            'UPDATE daily_players SET settled = 1, stars = ?, ms = ?, updated_at = ? WHERE uid = ?'
          )
          .bind(p.stars, p.ms, nowMs, uid)
      );
    } else if (p.settled && reached > p.stars) {
      p.stars = reached;
      saved = true;
      stmts.push(
        db
          .prepare('UPDATE daily_players SET stars = ?, updated_at = ? WHERE uid = ?')
          .bind(p.stars, nowMs, uid)
      );
    }
  } else if (op === 'quit') {
    if (!run.finished) {
      stmts.push(
        db
          .prepare('UPDATE daily_runs SET finished = 1, updated_at = ? WHERE run_id = ?')
          .bind(nowMs, runId)
      );
    }
    if (stmts.length) await db.batch(stmts);

    if (!p.settled) {
      return {
        ok: true,
        day: p.day,
        me: {
          status: 'quit' as const,
          streak: p.streak,
          week: p.week_mask,
          helped: p.helped,
          assisted: p.assisted,
        },
        saved: false,
        week: p.week_mask,
        streak: p.streak,
      };
    }
    return {
      ok: true,
      day: p.day,
      me: await buildRankedMe(db, p),
      saved: false,
      week: p.week_mask,
      streak: p.streak,
    };
  }

  if (stmts.length) await db.batch(stmts);

  // Immediately refresh the board cache when a friend rescue changes another player's stars
  if (rescuedFriend) {
    await purgeEdgeKeys([`daily-board/${p.day}`]);
  }

  return {
    ok: true,
    day: p.day,
    me: await buildRankedMe(db, p),
    saved,
    week: p.week_mask,
    streak: p.streak,
  };
}

export async function handleDailyInvite(db: D1Database, uid: string, code: string) {
  const today = getUtcDayId();
  const cleanCode = code.trim().toLowerCase().slice(0, 40);
  if (!INVITE_CODE_RE.test(cleanCode)) {
    return { ok: false as const, error: 'expired' };
  }

  const p = await readDailyPlayer(db, uid);
  if (p && cleanCode === p.invite) {
    return {
      ok: true as const,
      day: p.day,
      invite: {
        id: cleanCode,
        day: p.day,
        kind: p.stars === 3 ? 'race' : 'help',
        mine: true,
        who: p.name,
        n: p.stars,
        ms: p.ms || 180_000,
      },
    };
  }

  const day = p?.day || today;
  const target = await db
    .prepare('SELECT name, stars, ms FROM daily_players WHERE invite = ? AND day = ? LIMIT 1')
    .bind(cleanCode, day)
    .first<{ name: string; stars: number; ms: number }>();

  if (!target) {
    return { ok: false as const, error: 'expired' };
  }

  return {
    ok: true as const,
    day,
    invite: {
      id: cleanCode,
      day,
      kind: target.stars === 3 ? 'race' : 'help',
      mine: false,
      who: target.name || 'Player',
      n: Number(target.stars) || 0,
      ms: Number(target.ms) || 0,
    },
  };
}

export async function handleDailyFriends(
  db: D1Database,
  _uid: string,
  kind: string,
  ref: string,
  before: string
) {
  const day = getUtcDayId();
  const cleanKind = kind === 'given' ? 'given' : 'received';
  const cleanRef = ref.trim().toLowerCase().slice(0, 40);
  if (!INVITE_CODE_RE.test(cleanRef)) {
    return { ok: true, day, items: [] as Array<{ name: string; ms: number }>, next: null as string | null };
  }

  const cursor = /^\d{1,16}$/.test(before.trim()) ? Number(before.trim()) : 0;
  const limit = FRIENDS_PAGE_SIZE + 1;

  const query = async () => {
    if (cleanKind === 'given') {
      return cursor > 0
        ? db
            .prepare(
              `SELECT id, target_name AS name, ms
               FROM daily_helps
               WHERE day = ? AND helper_ref = ? AND id < ?
               ORDER BY id DESC
               LIMIT ?`
            )
            .bind(day, cleanRef, cursor, limit)
            .all<{ id: number; name: string; ms: number }>()
        : db
            .prepare(
              `SELECT id, target_name AS name, ms
               FROM daily_helps
               WHERE day = ? AND helper_ref = ?
               ORDER BY id DESC
               LIMIT ?`
            )
            .bind(day, cleanRef, limit)
            .all<{ id: number; name: string; ms: number }>();
    }
    return cursor > 0
      ? db
          .prepare(
            `SELECT id, helper_name AS name, ms
             FROM daily_helps
             WHERE day = ? AND target_ref = ? AND id < ?
             ORDER BY id DESC
             LIMIT ?`
          )
          .bind(day, cleanRef, cursor, limit)
          .all<{ id: number; name: string; ms: number }>()
      : db
          .prepare(
            `SELECT id, helper_name AS name, ms
             FROM daily_helps
             WHERE day = ? AND target_ref = ?
             ORDER BY id DESC
             LIMIT ?`
          )
          .bind(day, cleanRef, limit)
          .all<{ id: number; name: string; ms: number }>();
  };

  let res: D1Result<{ id: number; name: string; ms: number }>;
  try {
    res = await query();
  } catch (err) {
    if (err instanceof Error && /no such table/i.test(err.message)) {
      await ensureDailyHelpsTable(db);
      res = await query();
    } else {
      throw err;
    }
  }

  const all = res.results || [];
  const hasMore = all.length > FRIENDS_PAGE_SIZE;
  const page = hasMore ? all.slice(0, FRIENDS_PAGE_SIZE) : all;
  const items = page.map((r) => ({ name: r.name || 'Player', ms: Number(r.ms) || 0 }));
  const next = hasMore && page.length > 0 ? String(page[page.length - 1].id) : null;

  return { ok: true, day, items, next };
}

export async function syncDailyPlayerName(
  db: D1Database,
  uid: string,
  cleanName: string,
  nowMs = Date.now()
): Promise<boolean> {
  if (!uid || !cleanName) return false;
  const res = await db
    .prepare('UPDATE daily_players SET name = ?, updated_at = ? WHERE uid = ?')
    .bind(cleanName, nowMs, uid)
    .run();
  const changed = (res.meta?.changes || 0) > 0;
  if (changed) {
    const today = getUtcDayId(nowMs);
    await db
      .batch([
        db
          .prepare('UPDATE daily_helps SET target_name = ? WHERE day = ? AND target_uid = ?')
          .bind(cleanName, today, uid),
        db
          .prepare('UPDATE daily_helps SET helper_name = ? WHERE day = ? AND helper_uid = ?')
          .bind(cleanName, today, uid),
      ])
      .catch(() => {});
    await purgeEdgeKeys([`daily-board/${today}`]);
  }
  return changed;
}

export async function deleteDailyPlayerData(
  db: D1Database,
  uid: string,
  nowMs = Date.now()
): Promise<void> {
  if (!uid) return;
  const today = getUtcDayId(nowMs);
  await db
    .batch([
      db.prepare('DELETE FROM daily_runs WHERE uid = ?').bind(uid),
      db.prepare('DELETE FROM daily_players WHERE uid = ?').bind(uid),
    ])
    .catch(() => {});
  await db
    .prepare('DELETE FROM daily_helps WHERE target_uid = ? OR helper_uid = ?')
    .bind(uid, uid)
    .run()
    .catch(() => {});
  await purgeEdgeKeys([`daily-board/${today}`]);
}

export interface DailyMergeSummary {
  date: string;
  streak: number;
  week: number;
  last: string | null;
  used: boolean;
  stars: number;
  firstMs: number;
  name: string;
  hasAnyData: boolean;
}

export async function readDailyMergeSummary(
  db: D1Database,
  uid: string,
  nowMs = Date.now()
): Promise<DailyMergeSummary | null> {
  if (!uid) return null;
  const today = getUtcDayId(nowMs);
  const row = await db
    .prepare('SELECT * FROM daily_players WHERE uid = ?')
    .bind(uid)
    .first<DailyPlayerRow>();
  if (!row) return null;
  const rolled = rollDailyRow(row, today);
  const hasAnyData = Boolean(
    rolled.settled || rolled.stars > 0 || rolled.streak > 0 || rolled.week_mask > 0 || rolled.helped > 0 || rolled.assisted > 0
  );
  return {
    date: rolled.day,
    streak: Number(rolled.streak) || 0,
    week: Number(rolled.week_mask) & 127,
    last: rolled.last_move_date || null,
    used: Boolean(rolled.settled),
    stars: Number(rolled.stars) || 0,
    firstMs: Number(rolled.ms) || 0,
    name: rolled.name || 'Player',
    hasAnyData,
  };
}

export async function mergeDailyGuestIntoAccount(
  db: D1Database,
  guestUid: string,
  accountUid: string,
  preferredName = '',
  nowMs = Date.now(),
  mode: 'merge' | 'device' = 'merge'
): Promise<{ merged: boolean; day: string }> {
  const today = getUtcDayId(nowMs);
  if (!accountUid) {
    return { merged: false, day: today };
  }

  if (mode === 'device') {
    if (!guestUid || guestUid === accountUid) {
      await deleteDailyPlayerData(db, accountUid, nowMs);
      return { merged: true, day: today };
    }
    const guestRaw = await db
      .prepare('SELECT * FROM daily_players WHERE uid = ?')
      .bind(guestUid)
      .first<DailyPlayerRow>();
    // Clear old account daily records completely before transferring guest daily data
    await deleteDailyPlayerData(db, accountUid, nowMs);
    await db
      .prepare('UPDATE daily_runs SET uid = ? WHERE uid = ?')
      .bind(accountUid, guestUid)
      .run()
      .catch(() => {});
    if (!guestRaw) {
      return { merged: true, day: today };
    }
    const guest = rollDailyRow(guestRaw, today);
    const accRef = (await sha1Hex(`ref:${accountUid}`)).slice(0, 18);
    const pickName =
      (guest.name && guest.name !== 'Player' ? guest.name : '') ||
      (preferredName && preferredName !== 'Player' ? preferredName : '') ||
      'Player';
    const keepInvite =
      guestRaw.day === today && guestRaw.invite
        ? guestRaw.invite
        : (await sha1Hex(`inv:${accountUid}:${today}`)).slice(0, 18);
    await db.batch([
      db.prepare('DELETE FROM daily_players WHERE uid = ?').bind(guestUid),
      db
        .prepare(
          `INSERT INTO daily_players
           (uid, ref, name, invite, streak, last_move_date, week_mask, last_week_date, day, settled, stars, ms, assisted, helped, pal, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          accountUid,
          accRef,
          pickName,
          keepInvite,
          guest.streak,
          guest.last_move_date,
          guest.week_mask,
          today,
          today,
          guest.settled,
          guest.stars,
          guest.ms,
          guest.assisted,
          guest.helped,
          guest.pal,
          nowMs
        ),
    ]);
    try {
      await db.batch([
        db
          .prepare('UPDATE daily_helps SET target_uid = ?, target_ref = ?, target_name = ? WHERE target_uid = ?')
          .bind(accountUid, accRef, pickName, guestUid),
        db
          .prepare('UPDATE daily_helps SET helper_uid = ?, helper_ref = ?, helper_name = ? WHERE helper_uid = ?')
          .bind(accountUid, accRef, pickName, guestUid),
      ]);
      const [assistedRow, helpedRow] = await Promise.all([
        db
          .prepare('SELECT COUNT(*) AS cnt FROM daily_helps WHERE day = ? AND target_uid = ?')
          .bind(today, accountUid)
          .first<{ cnt: number }>(),
        db
          .prepare('SELECT COUNT(*) AS cnt FROM daily_helps WHERE day = ? AND helper_uid = ?')
          .bind(today, accountUid)
          .first<{ cnt: number }>(),
      ]);
      await db
        .prepare('UPDATE daily_players SET assisted = ?, helped = ? WHERE uid = ? AND day = ?')
        .bind(Number(assistedRow?.cnt) || 0, Number(helpedRow?.cnt) || 0, accountUid, today)
        .run();
    } catch {}
    await purgeEdgeKeys([`daily-board/${today}`]);
    return { merged: true, day: today };
  }

  if (!guestUid || guestUid === accountUid) {
    return { merged: false, day: today };
  }

  const [guestRaw, accRaw] = await Promise.all([
    db.prepare('SELECT * FROM daily_players WHERE uid = ?').bind(guestUid).first<DailyPlayerRow>(),
    db.prepare('SELECT * FROM daily_players WHERE uid = ?').bind(accountUid).first<DailyPlayerRow>(),
  ]);

  // Always reassign any orphan guest runs even if guest row is absent
  await db
    .prepare('UPDATE daily_runs SET uid = ? WHERE uid = ?')
    .bind(accountUid, guestUid)
    .run()
    .catch(() => {});

  if (!guestRaw) {
    return { merged: false, day: today };
  }

  const guest = rollDailyRow(guestRaw, today);
  const acc = accRaw ? rollDailyRow(accRaw, today) : null;
  const accRef = acc ? acc.ref : (await sha1Hex(`ref:${accountUid}`)).slice(0, 18);

  const pickName = (acc?.name && acc.name !== 'Player' ? acc.name : '') ||
    (preferredName && preferredName !== 'Player' ? preferredName : '') ||
    (guest.name && guest.name !== 'Player' ? guest.name : '') ||
    'Player';

  if (!acc) {
    const keepInvite =
      guestRaw.day === today && guestRaw.invite
        ? guestRaw.invite
        : (await sha1Hex(`inv:${accountUid}:${today}`)).slice(0, 18);

    await db.batch([
      db.prepare('DELETE FROM daily_players WHERE uid = ?').bind(guestUid),
      db
        .prepare(
          `INSERT INTO daily_players
           (uid, ref, name, invite, streak, last_move_date, week_mask, last_week_date, day, settled, stars, ms, assisted, helped, pal, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          accountUid,
          accRef,
          pickName,
          keepInvite,
          guest.streak,
          guest.last_move_date,
          guest.week_mask,
          today,
          today,
          guest.settled,
          guest.stars,
          guest.ms,
          guest.assisted,
          guest.helped,
          guest.pal,
          nowMs
        ),
    ]);
  } else {
    const mergedSettled = acc.settled || guest.settled ? 1 : 0;
    const mergedStars = Math.max(Number(acc.stars) || 0, Number(guest.stars) || 0);
    let mergedMs = Number(acc.ms) || 0;
    const accMs = Number(acc.ms) || 0;
    const guestMs = Number(guest.ms) || 0;
    if (guest.settled && (!acc.settled || Number(guest.stars) > Number(acc.stars))) {
      mergedMs = guestMs;
    } else if (guest.settled && acc.settled && Number(guest.stars) === Number(acc.stars)) {
      if (guestMs > 0 && (accMs <= 0 || guestMs < accMs)) mergedMs = guestMs;
    } else if (!mergedMs && guestMs > 0) {
      mergedMs = guestMs;
    }

    const mergedWeek = (Number(acc.week_mask) | Number(guest.week_mask)) & 127;
    const mergedStreak = Math.max(Number(acc.streak) || 0, Number(guest.streak) || 0);
    const mergedLastMove =
      acc.last_move_date && guest.last_move_date
        ? acc.last_move_date > guest.last_move_date
          ? acc.last_move_date
          : guest.last_move_date
        : acc.last_move_date || guest.last_move_date;
    const mergedAssisted = (Number(acc.assisted) || 0) + (Number(guest.assisted) || 0);
    const mergedHelped = (Number(acc.helped) || 0) + (Number(guest.helped) || 0);
    const mergedPal = acc.pal || guest.pal || null;
    // Preserve guest invite link when guest had an active today card so shared friend links keep resolving
    const keepInvite =
      !acc.settled && guest.settled && guestRaw.day === today && guestRaw.invite
        ? guestRaw.invite
        : accRaw!.day === today && accRaw!.invite
        ? accRaw!.invite
        : (await sha1Hex(`inv:${accountUid}:${today}`)).slice(0, 18);

    await db.batch([
      db
        .prepare(
          `UPDATE daily_players
           SET name = ?, invite = ?, streak = ?, last_move_date = ?, week_mask = ?, last_week_date = ?,
               day = ?, settled = ?, stars = ?, ms = ?, assisted = ?, helped = ?, pal = ?, updated_at = ?
           WHERE uid = ?`
        )
        .bind(
          pickName,
          keepInvite,
          mergedStreak,
          mergedLastMove,
          mergedWeek,
          today,
          today,
          mergedSettled,
          mergedStars,
          mergedMs,
          mergedAssisted,
          mergedHelped,
          mergedPal,
          nowMs,
          accountUid
        ),
      db.prepare('DELETE FROM daily_players WHERE uid = ?').bind(guestUid),
    ]);
  }

  // Reassign daily_helps rows safely without triggering UNIQUE(day, helper_uid, target_uid) or self-help
  try {
    await db.batch([
      db
        .prepare(
          `DELETE FROM daily_helps
           WHERE (target_uid = ? AND helper_uid = ?)
              OR (helper_uid = ? AND target_uid = ?)`
        )
        .bind(guestUid, accountUid, guestUid, accountUid),
      db
        .prepare(
          `DELETE FROM daily_helps
           WHERE target_uid = ?
             AND EXISTS (
               SELECT 1 FROM daily_helps h2
               WHERE h2.day = daily_helps.day AND h2.helper_uid = daily_helps.helper_uid AND h2.target_uid = ?
             )`
        )
        .bind(guestUid, accountUid),
      db
        .prepare(
          `DELETE FROM daily_helps
           WHERE helper_uid = ?
             AND EXISTS (
               SELECT 1 FROM daily_helps h2
               WHERE h2.day = daily_helps.day AND h2.target_uid = daily_helps.target_uid AND h2.helper_uid = ?
             )`
        )
        .bind(guestUid, accountUid),
      db
        .prepare('UPDATE daily_helps SET target_uid = ?, target_ref = ?, target_name = ? WHERE target_uid = ?')
        .bind(accountUid, accRef, pickName, guestUid),
      db
        .prepare('UPDATE daily_helps SET helper_uid = ?, helper_ref = ?, helper_name = ? WHERE helper_uid = ?')
        .bind(accountUid, accRef, pickName, guestUid),
    ]);

    // Recount distinct help counts for today so deduplicated merges never double-count
    const [assistedRow, helpedRow] = await Promise.all([
      db
        .prepare('SELECT COUNT(*) AS cnt FROM daily_helps WHERE day = ? AND target_uid = ?')
        .bind(today, accountUid)
        .first<{ cnt: number }>(),
      db
        .prepare('SELECT COUNT(*) AS cnt FROM daily_helps WHERE day = ? AND helper_uid = ?')
        .bind(today, accountUid)
        .first<{ cnt: number }>(),
    ]);
    const exactAssisted = Number(assistedRow?.cnt) || 0;
    const exactHelped = Number(helpedRow?.cnt) || 0;
    await db
      .prepare('UPDATE daily_players SET assisted = ?, helped = ? WHERE uid = ? AND day = ?')
      .bind(exactAssisted, exactHelped, accountUid, today)
      .run();
  } catch {
    // Ignore if daily_helps table does not exist yet
  }

  await purgeEdgeKeys([`daily-board/${today}`]);
  return { merged: true, day: today };
}

/**
 * Safely prune old Daily Challenge transient rows (runs, helps, and empty abandoned players)
 * while preserving every player with streaks, progress, or today's settled board entry.
 */
export async function cleanupDailyTables(
  db: D1Database,
  nowMs = Date.now(),
  keepDays = 14
): Promise<{ runsDeleted: number; helpsDeleted: number; emptyPlayersDeleted: number }> {
  const cutoffDay = getUtcDayId(nowMs - keepDays * 86_400_000);
  let runsDeleted = 0;
  let helpsDeleted = 0;
  let emptyPlayersDeleted = 0;

  try {
    const res = await db
      .prepare('DELETE FROM daily_runs WHERE day < ?')
      .bind(cutoffDay)
      .run();
    runsDeleted = res.meta?.changes || 0;
  } catch {}

  try {
    const res = await db
      .prepare('DELETE FROM daily_helps WHERE day < ?')
      .bind(cutoffDay)
      .run();
    helpsDeleted = res.meta?.changes || 0;
  } catch {}

  try {
    const res = await db
      .prepare(
        `DELETE FROM daily_players
         WHERE day < ? AND settled = 0 AND streak = 0 AND week_mask = 0 AND helped = 0 AND assisted = 0
           AND NOT EXISTS (SELECT 1 FROM daily_runs r WHERE r.uid = daily_players.uid)`
      )
      .bind(cutoffDay)
      .run();
    emptyPlayersDeleted = res.meta?.changes || 0;
  } catch {}

  return { runsDeleted, helpsDeleted, emptyPlayersDeleted };
}
