import crypto from 'node:crypto';

export interface LocalComment {
  id: string;
  name: string;
  text: string;
  at: number;
  parent?: string;
  replies: LocalComment[];
}

export interface LocalTicketMessage {
  from: 'me' | 'site';
  text: string;
  at: number;
}

export interface LocalTicket {
  id: string;
  playerId: string;
  subject: string;
  status: 'open' | 'answered' | 'closed';
  unread: boolean;
  at: number;
  updatedAt: number;
  messages: LocalTicketMessage[];
}

export function sanitizeNickname(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/[\u0000-\u001f<>]/g, '');
  if (!cleaned || cleaned.length > 20) return null;
  return cleaned;
}

/**
 * In-memory fallback store backing the game REST routes (/c3ir/*, /chi3*)
 * alongside Firebase Auth + Firestore on the client.
 */
export class LocalOuchApiStore {
  private readonly firebaseIds = new Set<string>();
  private readonly names = new Map<string, string>();
  private readonly saves = new Map<string, Record<string, unknown>>();
  private readonly scores = new Map<string, Map<string, { name: string; score: number; at: number }>>();
  private readonly tallies = new Map<string, Map<string, string>>();
  private readonly rateHits = new Map<string, { hits: number; resetAt: number }>();
  private readonly likes = new Map<string, number>();
  private readonly comments = new Map<string, LocalComment[]>();
  private readonly tickets = new Map<string, LocalTicket>();

  markFirebaseId(playerId: string): void {
    if (playerId) this.firebaseIds.add(playerId);
  }

  isFirebaseId(playerId: string): boolean {
    return this.firebaseIds.has(playerId);
  }

  private allowRate(key: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    const cur = this.rateHits.get(key);
    if (!cur || cur.resetAt <= now) {
      this.rateHits.set(key, { hits: 1, resetAt: now + windowMs });
      return true;
    }
    if (cur.hits >= limit) return false;
    cur.hits += 1;
    return true;
  }

  getName(playerId: string): string {
    return this.names.get(playerId) || '';
  }

  setName(playerId: string, raw: unknown): string | null {
    const clean = sanitizeNickname(raw);
    if (!clean) return null;
    this.names.set(playerId, clean);
    for (const board of this.scores.values()) {
      const entry = board.get(playerId);
      if (entry) entry.name = clean;
    }
    return clean;
  }

  getSave(playerId: string, game: string): Record<string, unknown> | null {
    return this.saves.get(`${playerId}:${game}`) || null;
  }

  setSave(playerId: string, game: string, value: Record<string, unknown>): Record<string, unknown> {
    this.saves.set(`${playerId}:${game}`, value);
    return value;
  }

  private boardKey(game: string, rawScope: string): string {
    if (game === 'ouchbin') return `${game}:rescue`;
    const s = rawScope.trim();
    const lower = s.toLowerCase();
    if (!lower || lower === 'all' || lower === 'global' || lower === 'main') return `${game}:all`;
    if (lower === 'week' || lower === 'weekly') return `${game}:week`;
    if (/^\d{4}-w\d{2}$/i.test(s)) return `${game}:week:${s.toUpperCase()}`;
    return `${game}:${lower}`;
  }

  submitScore(playerId: string, game: string, rawScope: string, rawScore: number) {
    const score = Math.max(0, Math.min(100_000, Math.trunc(Number(rawScore) || 0)));
    const key = this.boardKey(game, rawScope);
    let board = this.scores.get(key);
    if (!board) {
      board = new Map();
      this.scores.set(key, board);
    }
    const prev = board.get(playerId);
    const best = Math.max(prev?.score ?? 0, score);
    const improved = best > (prev?.score ?? 0);
    board.set(playerId, {
      name: this.names.get(playerId) || 'Player',
      score: best,
      at: prev && !improved ? prev.at : Date.now(),
    });
    return { ok: true, game, scope: rawScope, score: best, best, improved };
  }

  unscore(playerId: string, game: string, rawScope: string) {
    const board = this.scores.get(this.boardKey(game, rawScope));
    if (board) board.delete(playerId);
    return { ok: true };
  }

  getPlayerScore(playerId: string, game: string, rawScope: string) {
    const board = this.scores.get(this.boardKey(game, rawScope));
    return board?.get(playerId) || null;
  }

  getBoardRows(game: string, rawScope: string): Array<{ playerId: string; name: string; score: number; at: number }> {
    const board = this.scores.get(this.boardKey(game, rawScope));
    if (!board) return [];
    const list: Array<{ playerId: string; name: string; score: number; at: number }> = [];
    for (const [playerId, row] of board.entries()) {
      list.push({ playerId, name: row.name, score: row.score, at: row.at });
    }
    list.sort((a, b) => b.score - a.score || a.at - b.at || (a.playerId < b.playerId ? -1 : a.playerId > b.playerId ? 1 : 0));
    return list;
  }

  hasAnySaveOrScore(playerId: string): boolean {
    for (const key of this.saves.keys()) {
      if (key.startsWith(`${playerId}:`)) return true;
    }
    for (const board of this.scores.values()) {
      if (board.has(playerId)) return true;
    }
    return false;
  }

  hasSubstantiveData(playerId: string): boolean {
    if (!playerId) return false;
    if (this.hasAnySaveOrScore(playerId)) return true;
    if (this.names.get(playerId)) return true;
    for (const map of this.tallies.values()) {
      if (map.has(playerId)) return true;
    }
    return false;
  }

  buildSaveSnapshot(
    playerId: string,
    game: string,
    daily?: {
      date: string;
      streak: number;
      week: number;
      last: string | null;
      used: boolean;
      stars: number;
      firstMs: number;
      hasAnyData: boolean;
    } | null
  ): Record<string, unknown> {
    const save = this.getSave(playerId, game);
    const base = save ? { ...save } : {};
    const rankObj: Record<string, unknown> =
      base.rank && typeof base.rank === 'object' && !Array.isArray(base.rank)
        ? { ...(base.rank as Record<string, unknown>) }
        : {};
    const classicObj: Record<string, unknown> =
      base.classic && typeof base.classic === 'object' && !Array.isArray(base.classic)
        ? { ...(base.classic as Record<string, unknown>) }
        : {};
    const binObj: Record<string, unknown> =
      base.bin && typeof base.bin === 'object' && !Array.isArray(base.bin)
        ? { ...(base.bin as Record<string, unknown>) }
        : {};

    const mainRow = this.getPlayerScore(playerId, 'ouchmain', 'all');
    const binRow = this.getPlayerScore(playerId, 'ouchbin', 'rescue');
    const weekRow = this.getPlayerScore(playerId, 'ouchmain', 'week');

    if (mainRow && mainRow.score > 0) {
      classicObj.frontier = Math.max(Number(classicObj.frontier) || 1, mainRow.score + 1);
      classicObj.clock = Math.max(Number(classicObj.clock) || 0, mainRow.score);
      rankObj.main = Math.max(Number(rankObj.main) || 0, mainRow.score);
    }
    if (binRow && binRow.score > 0) {
      binObj.cleared = Math.max(Number(binObj.cleared) || 0, binRow.score);
      rankObj.bin = Math.max(Number(rankObj.bin) || 0, binRow.score);
    }
    if (weekRow && weekRow.score > 0) {
      rankObj.week = Math.max(Number(rankObj.week) || 0, weekRow.score);
    }

    const out: Record<string, unknown> = {
      ...base,
      v: 1,
      classic: classicObj,
      bin: binObj,
      rank: rankObj,
    };
    const name = this.names.get(playerId) || '';
    if (name) {
      out.nick = { name, custom: true, at: Date.now() };
    }
    if (daily && daily.hasAnyData) {
      out.daily = {
        date: daily.date,
        streak: daily.streak,
        week: daily.week,
        last: daily.last,
        used: daily.used,
        stars: daily.stars,
        firstMs: daily.firstMs,
      };
    }
    return out;
  }

  mergeGuestPlayer(
    guestPlayerId: string,
    accountPlayerId: string,
    mode: 'merge' | 'device',
    fallbackName = ''
  ): string {
    if (!accountPlayerId) return '';
    if (mode === 'device') {
      const hasGuest = Boolean(guestPlayerId && guestPlayerId !== accountPlayerId);
      const guestName = hasGuest ? this.names.get(guestPlayerId) || '' : '';
      const canonicalName = guestName || sanitizeNickname(fallbackName) || 'Player';

      // Fully clear old account saves, scores, tallies, and name before replacing with guest data
      this.deletePlayer(accountPlayerId);
      if (canonicalName && canonicalName !== 'Player') {
        this.names.set(accountPlayerId, canonicalName);
      }

      if (hasGuest) {
        const guestSaveKeys = Array.from(this.saves.keys()).filter((k) => k.startsWith(`${guestPlayerId}:`));
        for (const k of guestSaveKeys) {
          const g = k.slice(guestPlayerId.length + 1);
          const guestVal = this.saves.get(k);
          if (guestVal) this.saves.set(`${accountPlayerId}:${g}`, { ...guestVal });
          this.saves.delete(k);
        }
        for (const board of this.scores.values()) {
          const guestRow = board.get(guestPlayerId);
          if (guestRow) {
            board.set(accountPlayerId, {
              name: canonicalName,
              score: guestRow.score,
              at: guestRow.at,
            });
            board.delete(guestPlayerId);
          }
        }
        for (const map of this.tallies.values()) {
          const guestChoice = map.get(guestPlayerId);
          if (guestChoice) {
            map.set(accountPlayerId, guestChoice);
            map.delete(guestPlayerId);
          }
        }
        this.names.delete(guestPlayerId);
      }
      return canonicalName === 'Player' ? '' : canonicalName;
    }

    if (!guestPlayerId || guestPlayerId === accountPlayerId) {
      return this.names.get(accountPlayerId) || '';
    }
    const guestName = this.names.get(guestPlayerId) || '';
    const accName = this.names.get(accountPlayerId) || '';
    const canonicalName = accName || guestName || sanitizeNickname(fallbackName) || 'Player';
    if (canonicalName && canonicalName !== 'Player') {
      this.names.set(accountPlayerId, canonicalName);
    }

    const guestSaveKeys = Array.from(this.saves.keys()).filter((k) => k.startsWith(`${guestPlayerId}:`));
    for (const k of guestSaveKeys) {
      const g = k.slice(guestPlayerId.length + 1);
      const guestVal = this.saves.get(k);
      const accVal = this.saves.get(`${accountPlayerId}:${g}`);
      if (guestVal) {
        if (!accVal) {
          this.saves.set(`${accountPlayerId}:${g}`, { ...guestVal });
        } else {
          const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
          const accClassic = obj(accVal.classic);
          const gstClassic = obj(guestVal.classic);
          const accUtopia = obj(accVal.utopia);
          const gstUtopia = obj(guestVal.utopia);
          const accBin = obj(accVal.bin);
          const gstBin = obj(guestVal.bin);
          const accRank = obj(accVal.rank);
          const gstRank = obj(guestVal.rank);
          this.saves.set(`${accountPlayerId}:${g}`, {
            ...guestVal,
            ...accVal,
            v: 1,
            updatedAt: Date.now(),
            classic: {
              ...gstClassic,
              ...accClassic,
              frontier: Math.max(Number(accClassic.frontier) || 1, Number(gstClassic.frontier) || 1),
              clock: Math.max(Number(accClassic.clock) || 0, Number(gstClassic.clock) || 0),
            },
            utopia: {
              ...gstUtopia,
              ...accUtopia,
              frontier: Math.max(Number(accUtopia.frontier) || 1, Number(gstUtopia.frontier) || 1),
              clock: Math.max(Number(accUtopia.clock) || 0, Number(gstUtopia.clock) || 0),
              scrap: Math.max(Number(accUtopia.scrap) || 0, Number(gstUtopia.scrap) || 0),
            },
            bin: {
              ...gstBin,
              ...accBin,
              cleared: Math.max(Number(accBin.cleared) || 0, Number(gstBin.cleared) || 0),
            },
            rank: {
              ...gstRank,
              ...accRank,
              main: Math.max(Number(accRank.main) || 0, Number(gstRank.main) || 0),
              bin: Math.max(Number(accRank.bin) || 0, Number(gstRank.bin) || 0),
              week: Math.max(Number(accRank.week) || 0, Number(gstRank.week) || 0),
            },
          });
        }
      }
      this.saves.delete(k);
    }

    for (const board of this.scores.values()) {
      const guestRow = board.get(guestPlayerId);
      const accRow = board.get(accountPlayerId);
      if (guestRow) {
        if (!accRow) {
          board.set(accountPlayerId, {
            name: canonicalName,
            score: guestRow.score,
            at: guestRow.at,
          });
        } else {
          const best = Math.max(accRow.score, guestRow.score);
          const at = guestRow.score > accRow.score ? guestRow.at : accRow.at;
          board.set(accountPlayerId, { name: canonicalName, score: best, at });
        }
        board.delete(guestPlayerId);
      } else if (accRow && canonicalName && canonicalName !== 'Player') {
        accRow.name = canonicalName;
      }
    }

    for (const map of this.tallies.values()) {
      const guestChoice = map.get(guestPlayerId);
      if (guestChoice) {
        if (!map.has(accountPlayerId)) {
          map.set(accountPlayerId, guestChoice);
        }
        map.delete(guestPlayerId);
      }
    }

    this.names.delete(guestPlayerId);
    return canonicalName === 'Player' ? '' : canonicalName;
  }

  deletePlayer(playerId: string): void {
    if (!playerId) return;
    this.names.delete(playerId);
    for (const k of Array.from(this.saves.keys())) {
      if (k.startsWith(`${playerId}:`)) this.saves.delete(k);
    }
    for (const board of this.scores.values()) {
      board.delete(playerId);
    }
    for (const map of this.tallies.values()) {
      map.delete(playerId);
    }
  }

  pickTally(playerId: string, game: string, scope: string, field: string, choice: string) {
    const key = `${game}:${scope}:${field}`;
    let map = this.tallies.get(key);
    if (!map) {
      map = new Map();
      this.tallies.set(key, map);
    }
    const counted = !map.has(playerId);
    map.set(playerId, choice);
    const counts: Record<string, number> = {};
    for (const v of map.values()) counts[v] = (counts[v] || 0) + 1;
    return { mine: choice, total: map.size, counts, counted };
  }

  getTally(playerId: string, game: string, scope: string, field = 'rating') {
    const map = this.tallies.get(`${game}:${scope}:${field}`);
    const counts: Record<string, number> = {};
    if (map) {
      for (const v of map.values()) counts[v] = (counts[v] || 0) + 1;
    }
    return { total: map?.size || 0, counts, mine: map?.get(playerId) || null };
  }

  getLikes(pagePath: string, fallback: number): number {
    if (!this.likes.has(pagePath)) this.likes.set(pagePath, fallback);
    return this.likes.get(pagePath) || 0;
  }

  toggleLike(pagePath: string, on: boolean, fallback: number): number {
    const cur = this.getLikes(pagePath, fallback);
    const next = Math.max(0, cur + (on ? 1 : -1));
    this.likes.set(pagePath, next);
    return next;
  }

  getComments(pagePath: string, seed: LocalComment[] = []): LocalComment[] {
    if (!this.comments.has(pagePath)) this.comments.set(pagePath, seed.map((c) => ({ ...c, replies: c.replies || [] })));
    return this.comments.get(pagePath) || [];
  }

  addComment(pagePath: string, authorRaw: unknown, textRaw: unknown, parentId: string | undefined, ip: string, seed: LocalComment[] = []) {
    if (!this.allowRate(`cmt:${ip}`, 5, 5 * 60_000)) {
      return { ok: false, error: 'rate' as const };
    }
    const text = String(textRaw || '').trim();
    if (!text) return { ok: false, error: 'empty' as const };
    if (text.length > 500) return { ok: false, error: 'too_long' as const };
    if (/https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|vn|xyz|ru|cc)\b/i.test(text)) {
      return { ok: false, error: 'link' as const };
    }
    const name = sanitizeNickname(authorRaw) || 'Player';
    const list = this.getComments(pagePath, seed);
    const comment: LocalComment = { id: crypto.randomUUID(), name, text, at: Date.now(), replies: [] };
    if (parentId) {
      const parent = list.find((c) => c.id === parentId);
      if (!parent) return { ok: false, error: 'parent_gone' as const };
      parent.replies.push(comment);
    } else {
      list.unshift(comment);
    }
    return { ok: true, status: 'live' as const, comment };
  }

  private serializeTicket(t: LocalTicket) {
    return {
      id: t.id,
      subject: t.subject,
      status: t.status,
      unread: t.unread,
      at: t.at,
      updatedAt: t.updatedAt,
      messages: t.messages.map((m) => ({ from: m.from, text: m.text, at: m.at })),
    };
  }

  listTickets(playerId: string, seen = false) {
    const owned: LocalTicket[] = [];
    for (const t of this.tickets.values()) {
      if (t.playerId !== playerId) continue;
      if (seen) t.unread = false;
      owned.push(t);
    }
    owned.sort((a, b) => b.updatedAt - a.updatedAt);
    const unread = owned.reduce((acc, t) => acc + (t.unread ? 1 : 0), 0);
    return { tickets: owned.slice(0, 30).map((t) => this.serializeTicket(t)), unread };
  }

  sendTicket(
    playerId: string,
    payload: { subject?: unknown; text?: unknown; thread?: unknown; website?: unknown },
    ip = '0.0.0.0'
  ) {
    if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
      return { status: 400, data: { error: 'spam' } };
    }
    const text = String(payload.text || '')
      .replace(/\r\n/g, '\n')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
      .trim()
      .slice(0, 4000);
    if (text.length < 2) return { status: 400, data: { error: 'empty' } };
    if (!this.allowRate(`ticket:ip:${ip}`, 8, 10 * 60_000)) {
      return { status: 429, data: { error: 'rate' } };
    }
    const now = Date.now();
    const thread = typeof payload.thread === 'string' ? payload.thread.trim() : '';
    if (thread) {
      const existing = this.tickets.get(thread);
      if (!existing || existing.playerId !== playerId) {
        return { status: 404, data: { error: 'not_found' } };
      }
      if (existing.messages.length >= 40) {
        return { status: 429, data: { error: 'rate' } };
      }
      existing.messages.push({ from: 'me', text, at: now });
      existing.status = 'open';
      existing.unread = false;
      existing.updatedAt = now;
      return { status: 200, data: { ok: true, ticket: this.serializeTicket(existing) } };
    }
    const id = crypto.randomUUID();
    const subject = String(payload.subject || '')
      .replace(/[\u0000-\u001f]/g, '')
      .trim()
      .slice(0, 160) || 'Block Puzzle · Phản hồi';
    const created: LocalTicket = {
      id,
      playerId,
      subject,
      status: 'open',
      unread: false,
      at: now,
      updatedAt: now,
      messages: [{ from: 'me', text, at: now }],
    };
    this.tickets.set(id, created);
    return { status: 200, data: { ok: true, ticket: this.serializeTicket(created) } };
  }

  addSiteTicketReply(ticketId: string, rawText: string) {
    const existing = this.tickets.get(ticketId);
    const text = String(rawText || '').trim().slice(0, 2000);
    if (!existing || !text) return null;
    const now = Date.now();
    existing.messages.push({ from: 'site', text, at: now });
    existing.status = 'answered';
    existing.unread = true;
    existing.updatedAt = now;
    return this.serializeTicket(existing);
  }
}
