import crypto from 'node:crypto';

export interface DailyBoardRow {
  ref: string;
  name: string;
  n: number;
  ms: number;
  streak: number;
  helped: number;
  assisted: number;
  pal: string | null;
  rank: number;
}

export interface DailyMe extends DailyBoardRow {
  status: 'done' | 'quit';
  week: number;
  invite: string;
  firstMs?: number;
}

export interface DailyInviteInfo {
  id: string;
  day: string;
  kind: 'help' | 'race';
  mine: boolean;
  who: string;
  n: number;
  ms: number;
}

export interface DailyFriendItem {
  name: string;
  ms: number;
}

export interface DailyPlayerState {
  uid: string;
  ref: string;
  name: string;
  invite: string;
  streak: number;
  lastMoveDate: string | null;
  weekMask: number;
  lastWeekDate: string;
  day: string;
  settled: boolean;
  stars: number;
  ms: number;
  assisted: number;
  helped: number;
  pal: string | null;
  runs: Record<
    string,
    {
      official: boolean;
      maxStage: number;
      finished: boolean;
      code?: string;
    }
  >;
}

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Return Vietnam-time (UTC+7) date string `YYYY-MM-DD`, resetting at 00:00 GMT+7. */
export function getUtcDayId(nowMs = Date.now()): string {
  return new Date(nowMs + VN_OFFSET_MS).toISOString().slice(0, 10);
}

/** Shift `weekMask` when crossing UTC day boundaries; bit 0 is today, bit 6 is 6 days ago. */
export function rollWeekMask(weekMask: number, fromDay: string, toDay: string): number {
  if (!fromDay || fromDay === toDay) return weekMask & 127;
  const gap = Math.round((Date.parse(toDay) - Date.parse(fromDay)) / 86400000);
  if (!Number.isFinite(gap) || gap <= 0) return weekMask & 127;
  if (gap >= 7) return 0;
  return (weekMask << gap) & 127;
}

/** Advance a player's mutable daily state to `today` if the UTC day rolled over. */
export function syncPlayerDay(player: DailyPlayerState, nowMs = Date.now()): DailyPlayerState {
  const today = getUtcDayId(nowMs);
  if (player.day === today) return player;

  const rolledMask = rollWeekMask(player.weekMask, player.lastWeekDate || player.day, today);
  const yesterday = getUtcDayId(Date.parse(today) - 86400000);
  const keptStreak =
    player.lastMoveDate === today || player.lastMoveDate === yesterday ? player.streak : 0;

  player.day = today;
  player.weekMask = rolledMask;
  player.lastWeekDate = today;
  player.streak = keptStreak;
  player.settled = false;
  player.stars = 0;
  player.ms = 0;
  player.assisted = 0;
  player.helped = 0;
  player.pal = null;
  player.runs = {};
  return player;
}

export function createDailyPlayer(uid: string, nowMs = Date.now()): DailyPlayerState {
  const today = getUtcDayId(nowMs);
  return {
    uid,
    ref: crypto.createHash('sha1').update(`ref:${uid}`).digest('hex').slice(0, 18),
    name: 'Player',
    invite: crypto.createHash('sha1').update(`inv:${uid}:${today}`).digest('hex').slice(0, 18),
    streak: 0,
    lastMoveDate: null,
    weekMask: 0,
    lastWeekDate: today,
    day: today,
    settled: false,
    stars: 0,
    ms: 0,
    assisted: 0,
    helped: 0,
    pal: null,
    runs: {},
  };
}

/** Merge `me` (when settled) into seeded daily rows and compute sorted ranks. */
export function mergeDailyBoard(
  baseRows: DailyBoardRow[],
  me: DailyMe | null
): { rows: DailyBoardRow[]; rankedMe: DailyMe | null } {
  const cleaned = baseRows.map((r) => ({ ...r }));
  if (!me || me.status !== 'done') {
    return {
      rows: cleaned.slice(0, 100).map((r, i) => ({ ...r, rank: i + 1 })),
      rankedMe: null,
    };
  }

  const filtered = cleaned.filter((r) => r.ref !== me.ref);
  const entry: DailyBoardRow = {
    ref: me.ref,
    name: me.name,
    n: me.n,
    ms: me.ms,
    streak: me.streak,
    helped: me.helped,
    assisted: me.assisted,
    pal: me.pal,
    rank: 0,
  };
  filtered.push(entry);
  filtered.sort((a, b) => {
    if (b.n !== a.n) return b.n - a.n;
    if (a.ms !== b.ms) return a.ms - b.ms;
    if (a.ref === me.ref && b.ref !== me.ref) return -1;
    if (b.ref === me.ref && a.ref !== me.ref) return 1;
    return a.name.localeCompare(b.name);
  });

  const idx = filtered.findIndex((r) => r.ref === me.ref);
  const rank = idx >= 0 ? idx + 1 : filtered.length;
  const rows = filtered.slice(0, 100).map((r, i) => ({ ...r, rank: i + 1 }));
  return {
    rows,
    rankedMe: { ...me, rank },
  };
}

export function buildDailyMe(player: DailyPlayerState): DailyMe | null {
  if (!player.settled) return null;
  return {
    ref: player.ref,
    name: player.name,
    n: player.stars,
    ms: player.ms,
    streak: player.streak,
    week: player.weekMask,
    helped: player.helped,
    assisted: player.assisted,
    pal: player.pal,
    invite: player.invite,
    rank: 0,
    status: 'done',
    firstMs: player.ms,
  };
}

const INVITE_CODE_RE = /^[0-9a-f]{18}$/;
const FRIENDS_PAGE_SIZE = 20;

interface DailyHelpRecord {
  id: number;
  day: string;
  targetUid: string;
  targetRef: string;
  targetName: string;
  helperUid: string;
  helperRef: string;
  helperName: string;
  ms: number;
  createdAt: number;
}

export class DailyChallengeStore {
  private readonly players = new Map<string, DailyPlayerState>();
  private readonly helps: DailyHelpRecord[] = [];
  private nextHelpId = 1;

  getOrCreatePlayer(uid: string, nowMs = Date.now()): DailyPlayerState {
    let p = this.players.get(uid);
    if (!p) {
      p = createDailyPlayer(uid, nowMs);
      this.players.set(uid, p);
    } else {
      syncPlayerDay(p, nowMs);
      if (!p.invite) {
        p.invite = crypto.createHash('sha1').update(`inv:${uid}:${p.day}`).digest('hex').slice(0, 18);
      }
    }
    return p;
  }

  private findPlayerByInvite(code: string, day: string): DailyPlayerState | null {
    for (const player of this.players.values()) {
      if (player.day === day && player.invite === code) return player;
    }
    return null;
  }

  private withLocalSettledRows(baseRows: DailyBoardRow[], day: string): DailyBoardRow[] {
    const byRef = new Map<string, DailyBoardRow>();
    for (const r of baseRows) byRef.set(r.ref, { ...r });
    for (const player of this.players.values()) {
      if (player.day !== day || !player.settled) continue;
      byRef.set(player.ref, {
        ref: player.ref,
        name: player.name,
        n: player.stars,
        ms: player.ms,
        streak: player.streak,
        helped: player.helped,
        assisted: player.assisted,
        pal: player.pal,
        rank: 0,
      });
    }
    const merged = Array.from(byRef.values());
    merged.sort((a, b) => {
      if (b.n !== a.n) return b.n - a.n;
      if (a.ms !== b.ms) return a.ms - b.ms;
      return a.name.localeCompare(b.name);
    });
    return merged.slice(0, 100).map((r, i) => ({ ...r, rank: i + 1 }));
  }

  getStatus(uid: string, baseRows: DailyBoardRow[], nowMs = Date.now()) {
    const p = this.getOrCreatePlayer(uid, nowMs);
    const { rankedMe } = mergeDailyBoard(this.withLocalSettledRows(baseRows, p.day), buildDailyMe(p));
    return {
      ok: true,
      day: p.day,
      me: rankedMe,
      streak: p.streak,
      week: p.weekMask,
    };
  }

  getBoard(uid: string, baseRows: DailyBoardRow[], nowMs = Date.now()) {
    const p = this.getOrCreatePlayer(uid, nowMs);
    const { rows, rankedMe } = mergeDailyBoard(this.withLocalSettledRows(baseRows, p.day), buildDailyMe(p));
    return {
      ok: true,
      day: p.day,
      me: rankedMe,
      streak: p.streak,
      week: p.weekMask,
      rows,
      expires: nowMs + 15_000,
      cached: false,
    };
  }

  startRun(
    uid: string,
    payload: { day?: string; run?: string; name?: string; code?: string },
    nowMs = Date.now()
  ) {
    const p = this.getOrCreatePlayer(uid, nowMs);
    if (typeof payload.name === 'string' && payload.name.trim()) {
      p.name = payload.name.trim().slice(0, 40);
    }
    const runId = typeof payload.run === 'string' && payload.run ? payload.run : crypto.randomUUID();
    const official = !p.settled;
    const rawCode = typeof payload.code === 'string' ? payload.code.trim().toLowerCase() : '';
    p.runs[runId] = {
      official,
      maxStage: 0,
      finished: false,
      code: INVITE_CODE_RE.test(rawCode) ? rawCode : undefined,
    };
    return {
      ok: true,
      day: p.day,
      official,
      invite: p.invite,
      stars: p.settled ? p.stars : 0,
      week: p.weekMask,
      streak: p.streak,
    };
  }

  recordEvent(
    uid: string,
    payload: { day?: string; run?: string; op?: string; stage?: number; elapsed?: number },
    baseRows: DailyBoardRow[],
    nowMs = Date.now()
  ) {
    const op = payload.op;
    if (op === 'pause' || op === 'resume') {
      return {
        ok: true,
        day: getUtcDayId(nowMs),
        saved: false,
      };
    }

    const p = this.getOrCreatePlayer(uid, nowMs);
    const runId = typeof payload.run === 'string' ? payload.run : '';
    const run = p.runs[runId] || { official: !p.settled, maxStage: 0, finished: false };
    p.runs[runId] = run;

    let saved = false;

    const markMovedToday = () => {
      if (!(p.weekMask & 1)) {
        p.weekMask = (p.weekMask | 1) & 127;
        if (p.lastMoveDate !== p.day) {
          p.streak = Math.max(1, p.streak + 1);
          p.lastMoveDate = p.day;
        }
      }
    };

    if (op === 'move') {
      markMovedToday();
    } else if (op === 'win') {
      markMovedToday();
      const stage = Math.max(1, Math.min(3, Math.trunc(Number(payload.stage) || 1)));
      run.maxStage = Math.max(run.maxStage, stage);
      if (stage === 3) {
        const rawMs = Number(payload.elapsed) || 60_000;
        const snappedMs = Math.max(1000, Math.min(180_000, Math.floor(rawMs / 1000) * 1000));
        run.finished = true;

        let selfSaved = false;
        if (run.official && !p.settled) {
          p.settled = true;
          p.stars = 3;
          p.ms = snappedMs;
          selfSaved = true;
        } else if (p.settled && stage > p.stars) {
          p.stars = stage;
          selfSaved = true;
        }

        const inviteCode = typeof run.code === 'string' ? run.code.trim().toLowerCase() : '';
        if (INVITE_CODE_RE.test(inviteCode) && inviteCode !== p.invite) {
          const target = this.findPlayerByInvite(inviteCode, p.day);
          if (target && target.uid !== p.uid) {
            const canHelpTarget = target.stars < 3 || target.assisted > 0;
            if (canHelpTarget) {
              const alreadyHelped = this.helps.some(
                (h) => h.day === p.day && h.helperUid === p.uid && h.targetUid === target.uid
              );
              if (!alreadyHelped) {
                this.helps.push({
                  id: this.nextHelpId++,
                  day: p.day,
                  targetUid: target.uid,
                  targetRef: target.ref,
                  targetName: target.name,
                  helperUid: p.uid,
                  helperRef: p.ref,
                  helperName: p.name,
                  ms: snappedMs,
                  createdAt: nowMs,
                });
                target.settled = true;
                target.stars = 3;
                if (target.ms <= 0) target.ms = snappedMs;
                target.assisted += 1;
                if (!target.pal) target.pal = p.name;
                p.helped += 1;
              }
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
    } else if (op === 'timeout') {
      run.finished = true;
      const reached = Math.max(0, Math.min(3, run.maxStage));
      if (run.official && !p.settled) {
        p.settled = true;
        p.stars = reached;
        p.ms = 180_000;
        saved = true;
      } else if (p.settled && reached > p.stars) {
        p.stars = reached;
        saved = true;
      }
    } else if (op === 'quit') {
      run.finished = true;
      if (!p.settled) {
        return {
          ok: true,
          day: p.day,
          me: {
            status: 'quit' as const,
            streak: p.streak,
            week: p.weekMask,
            helped: p.helped,
            assisted: p.assisted,
          },
          saved: false,
          week: p.weekMask,
          streak: p.streak,
        };
      }
    }

    const { rankedMe } = mergeDailyBoard(this.withLocalSettledRows(baseRows, p.day), buildDailyMe(p));
    return {
      ok: true,
      day: p.day,
      me: rankedMe,
      saved,
      week: p.weekMask,
      streak: p.streak,
    };
  }

  getInvite(
    uid: string,
    code: string,
    _baseRows: DailyBoardRow[],
    nowMs = Date.now()
  ): { ok: true; day: string; invite: DailyInviteInfo } | { ok: false; error: 'expired' } {
    const cleanCode = code.trim().toLowerCase().slice(0, 40);
    if (!INVITE_CODE_RE.test(cleanCode)) {
      return { ok: false, error: 'expired' };
    }

    const p = this.getOrCreatePlayer(uid, nowMs);
    if (cleanCode === p.invite) {
      return {
        ok: true,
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

    const partner = this.findPlayerByInvite(cleanCode, p.day);
    if (!partner) {
      return { ok: false, error: 'expired' };
    }

    return {
      ok: true,
      day: p.day,
      invite: {
        id: cleanCode,
        day: p.day,
        kind: partner.stars === 3 ? 'race' : 'help',
        mine: false,
        who: partner.name || 'Player',
        n: partner.stars,
        ms: partner.ms,
      },
    };
  }

  getFriends(uid: string, kind: string, ref: string, before = '', nowMs = Date.now()) {
    const p = this.getOrCreatePlayer(uid, nowMs);
    const cleanKind = kind === 'given' ? 'given' : 'received';
    const cleanRef = ref.trim().toLowerCase().slice(0, 40);
    if (!INVITE_CODE_RE.test(cleanRef)) {
      return {
        ok: true,
        day: p.day,
        items: [] as DailyFriendItem[],
        next: null as string | null,
      };
    }

    const cursor = /^\d{1,16}$/.test(before.trim()) ? Number(before.trim()) : 0;
    const filtered = this.helps
      .filter((h) => {
        if (h.day !== p.day) return false;
        if (cursor > 0 && h.id >= cursor) return false;
        return cleanKind === 'given' ? h.helperRef === cleanRef : h.targetRef === cleanRef;
      })
      .sort((a, b) => b.id - a.id);

    const hasMore = filtered.length > FRIENDS_PAGE_SIZE;
    const page = hasMore ? filtered.slice(0, FRIENDS_PAGE_SIZE) : filtered;
    const items: DailyFriendItem[] = page.map((h) => ({
      name: (cleanKind === 'given' ? h.targetName : h.helperName) || 'Player',
      ms: h.ms,
    }));
    const next = hasMore && page.length > 0 ? String(page[page.length - 1].id) : null;

    return { ok: true, day: p.day, items, next };
  }

  syncPlayerName(uid: string, cleanName: string, nowMs = Date.now()): boolean {
    const p = this.players.get(uid);
    if (!p || !cleanName) return false;
    p.name = cleanName;
    const today = getUtcDayId(nowMs);
    for (const h of this.helps) {
      if (h.day !== today) continue;
      if (h.targetUid === uid) h.targetName = cleanName;
      if (h.helperUid === uid) h.helperName = cleanName;
    }
    return true;
  }

  deletePlayer(uid: string): void {
    this.players.delete(uid);
    for (let i = this.helps.length - 1; i >= 0; i--) {
      if (this.helps[i].targetUid === uid || this.helps[i].helperUid === uid) {
        this.helps.splice(i, 1);
      }
    }
  }

  getMergeSummary(uid: string, nowMs = Date.now()) {
    const existing = this.players.get(uid);
    if (!existing) return null;
    syncPlayerDay(existing, nowMs);
    const hasAnyData = Boolean(
      existing.settled ||
        existing.stars > 0 ||
        existing.streak > 0 ||
        existing.weekMask > 0 ||
        existing.helped > 0 ||
        existing.assisted > 0
    );
    return {
      date: existing.day,
      streak: existing.streak,
      week: existing.weekMask & 127,
      last: existing.lastMoveDate,
      used: existing.settled,
      stars: existing.stars,
      firstMs: existing.ms,
      hasAnyData,
    };
  }

  mergeGuestPlayer(
    guestUid: string,
    accountUid: string,
    preferredName = '',
    nowMs = Date.now(),
    mode: 'merge' | 'device' = 'merge'
  ): boolean {
    if (!accountUid) return false;
    if (mode === 'device') {
      this.deletePlayer(accountUid);
      if (!guestUid || guestUid === accountUid) return true;
      const guest = this.players.get(guestUid);
      if (!guest) return true;
      const guestOriginalDay = guest.day;
      const guestOriginalInvite = guest.invite;
      syncPlayerDay(guest, nowMs);
      const accRef = crypto.createHash('sha1').update(`ref:${accountUid}`).digest('hex').slice(0, 18);
      const pickName =
        (guest.name && guest.name !== 'Player' ? guest.name : '') ||
        (preferredName && preferredName !== 'Player' ? preferredName : '') ||
        'Player';
      guest.uid = accountUid;
      guest.ref = accRef;
      guest.name = pickName;
      guest.invite =
        guestOriginalDay === guest.day && guestOriginalInvite
          ? guestOriginalInvite
          : crypto.createHash('sha1').update(`inv:${accountUid}:${guest.day}`).digest('hex').slice(0, 18);
      this.players.set(accountUid, guest);
      this.players.delete(guestUid);
      for (const h of this.helps) {
        if (h.targetUid === guestUid) {
          h.targetUid = accountUid;
          h.targetRef = accRef;
          h.targetName = pickName;
        }
        if (h.helperUid === guestUid) {
          h.helperUid = accountUid;
          h.helperRef = accRef;
          h.helperName = pickName;
        }
      }
      return true;
    }

    if (!guestUid || guestUid === accountUid) return false;
    const guest = this.players.get(guestUid);
    if (!guest) return false;
    const guestOriginalDay = guest.day;
    const guestOriginalInvite = guest.invite;
    syncPlayerDay(guest, nowMs);

    const existingAcc = this.players.get(accountUid);
    if (existingAcc) syncPlayerDay(existingAcc, nowMs);

    const pickName =
      (existingAcc?.name && existingAcc.name !== 'Player' ? existingAcc.name : '') ||
      (preferredName && preferredName !== 'Player' ? preferredName : '') ||
      (guest.name && guest.name !== 'Player' ? guest.name : '') ||
      'Player';

    if (!existingAcc) {
      guest.uid = accountUid;
      guest.ref = crypto.createHash('sha1').update(`ref:${accountUid}`).digest('hex').slice(0, 18);
      guest.name = pickName;
      guest.invite =
        guestOriginalDay === guest.day && guestOriginalInvite
          ? guestOriginalInvite
          : crypto.createHash('sha1').update(`inv:${accountUid}:${guest.day}`).digest('hex').slice(0, 18);
      this.players.set(accountUid, guest);
      this.players.delete(guestUid);
    } else {
      const mergedStars = Math.max(existingAcc.stars, guest.stars);
      let mergedMs = existingAcc.ms;
      if (guest.settled && (!existingAcc.settled || guest.stars > existingAcc.stars)) {
        mergedMs = guest.ms;
      } else if (guest.settled && existingAcc.settled && guest.stars === existingAcc.stars) {
        if (guest.ms > 0 && (existingAcc.ms <= 0 || guest.ms < existingAcc.ms)) mergedMs = guest.ms;
      } else if (!mergedMs && guest.ms > 0) {
        mergedMs = guest.ms;
      }

      existingAcc.name = pickName;
      existingAcc.settled = existingAcc.settled || guest.settled;
      existingAcc.stars = mergedStars;
      existingAcc.ms = mergedMs;
      existingAcc.weekMask = (existingAcc.weekMask | guest.weekMask) & 127;
      existingAcc.streak = Math.max(existingAcc.streak, guest.streak);
      existingAcc.lastMoveDate =
        existingAcc.lastMoveDate && guest.lastMoveDate
          ? existingAcc.lastMoveDate > guest.lastMoveDate
            ? existingAcc.lastMoveDate
            : guest.lastMoveDate
          : existingAcc.lastMoveDate || guest.lastMoveDate;
      existingAcc.assisted += guest.assisted;
      existingAcc.helped += guest.helped;
      existingAcc.pal = existingAcc.pal || guest.pal;
      if (!existingAcc.settled && guest.settled && guestOriginalDay === existingAcc.day && guestOriginalInvite) {
        existingAcc.invite = guestOriginalInvite;
      }
      Object.assign(existingAcc.runs, guest.runs);
      this.players.delete(guestUid);
    }

    const acc = this.players.get(accountUid)!;
    for (let i = this.helps.length - 1; i >= 0; i--) {
      const h = this.helps[i];
      if (h.targetUid === guestUid) {
        if (h.helperUid === accountUid || this.helps.some((o) => o !== h && o.day === h.day && o.helperUid === h.helperUid && o.targetUid === accountUid)) {
          this.helps.splice(i, 1);
          continue;
        }
        h.targetUid = accountUid;
        h.targetRef = acc.ref;
        h.targetName = pickName;
      }
      if (h.helperUid === guestUid) {
        if (h.targetUid === accountUid || this.helps.some((o) => o !== h && o.day === h.day && o.targetUid === h.targetUid && o.helperUid === accountUid)) {
          this.helps.splice(i, 1);
          continue;
        }
        h.helperUid = accountUid;
        h.helperRef = acc.ref;
        h.helperName = pickName;
      }
    }
    acc.assisted = this.helps.filter((h) => h.day === acc.day && h.targetUid === accountUid).length;
    acc.helped = this.helps.filter((h) => h.day === acc.day && h.helperUid === accountUid).length;
    return true;
  }
}
