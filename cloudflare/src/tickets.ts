import { allowRateLimit, getClientIp } from './security';
import type { Env, TicketItem, TicketStatus } from './types';

const DISCORD_API_BASE = 'https://discord.com/api/v10';
const TICKET_ID_RE = /^[a-f0-9-]{8,64}$/i;
const SNOWFLAKE_RE = /^\d{17,22}$/;
const HEX_RE = /^[0-9a-f]+$/i;
const MAX_TICKETS_PER_PLAYER = 30;
const MAX_MESSAGES_PER_TICKET = 40;
const MAX_TEXT_LENGTH = 4000;
const MAX_SUBJECT_LENGTH = 160;
const CLOSED_RETENTION_MS = 60 * 86_400_000;
const ANSWERED_RETENTION_MS = 90 * 86_400_000;
const OPEN_RETENTION_MS = 180 * 86_400_000;

let ticketSchemaReadyPromise: Promise<void> | null = null;

/** Lightweight cold-start schema ensure for ticket routes only (5 statements instead of 20). */
export function ensureTicketSchema(db: D1Database): Promise<void> {
  if (ticketSchemaReadyPromise) return ticketSchemaReadyPromise;
  ticketSchemaReadyPromise = db
    .batch(getTicketSchemaStatements(db))
    .then(() => undefined)
    .catch((err) => {
      ticketSchemaReadyPromise = null;
      throw err;
    });
  return ticketSchemaReadyPromise;
}

export function getTicketSchemaStatements(db: D1Database): D1PreparedStatement[] {
  return [
    db.prepare(`CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY,
      player_id TEXT NOT NULL,
      player_name TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'answered', 'closed')),
      unread_for_player INTEGER NOT NULL DEFAULT 0,
      discord_message_id TEXT,
      discord_channel_id TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )`),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_tickets_player ON tickets (player_id, updated_at DESC)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets (status, updated_at DESC)'),
    db.prepare(`CREATE TABLE IF NOT EXISTS ticket_messages (
      id TEXT PRIMARY KEY,
      ticket_id TEXT NOT NULL,
      sender TEXT NOT NULL CHECK (sender IN ('me', 'site')),
      author TEXT NOT NULL DEFAULT '',
      text TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
    )`),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_ticket_messages_ticket ON ticket_messages (ticket_id, created_at ASC)'),
  ];
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .trim()
    .slice(0, maxLen);
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  const s = hex.trim();
  if (!s || s.length % 2 !== 0 || !HEX_RE.test(s)) return null;
  const out = new Uint8Array(new ArrayBuffer(s.length / 2));
  for (let i = 0; i < s.length; i += 2) {
    out[i / 2] = parseInt(s.slice(i, i + 2), 16);
  }
  return out;
}

/**
 * Cryptographically verifies Discord HTTP Interaction Ed25519 signature.
 * Uses native Web Crypto Ed25519 (zero external dependencies).
 */
export async function verifyDiscordSignature(
  publicKeyHex: string,
  signatureHex: string,
  timestamp: string,
  rawBody: string
): Promise<boolean> {
  if (!publicKeyHex || !signatureHex || !timestamp) return false;
  if (!/^\d{9,13}$/.test(timestamp)) return false;
  const keyBytes = hexToBytes(publicKeyHex);
  const sigBytes = hexToBytes(signatureHex);
  if (!keyBytes || keyBytes.byteLength !== 32 || !sigBytes || sigBytes.byteLength !== 64) {
    return false;
  }
  try {
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'Ed25519' },
      false,
      ['verify']
    );
    const data = new TextEncoder().encode(timestamp + rawBody);
    return await crypto.subtle.verify({ name: 'Ed25519' }, cryptoKey, sigBytes, data);
  } catch {
    return false;
  }
}

function parseAdminUserIds(raw?: string): Set<string> {
  const out = new Set<string>();
  if (!raw) return out;
  for (const part of raw.split(',')) {
    const id = part.trim();
    if (SNOWFLAKE_RE.test(id)) out.add(id);
  }
  return out;
}

function isDiscordConfigured(env: Env): boolean {
  const token = (env.DISCORD_BOT_TOKEN || '').trim();
  const channel = (env.DISCORD_CHANNEL_ID || '').trim();
  return Boolean(token && SNOWFLAKE_RE.test(channel));
}

function statusLabelVi(status: TicketStatus): string {
  if (status === 'answered') return 'Đã trả lời';
  if (status === 'closed') return 'Đã đóng';
  return 'Chờ trả lời';
}

function statusColor(status: TicketStatus): number {
  if (status === 'answered') return 0x23816a;
  if (status === 'closed') return 0x6b7c87;
  return 0xf4a62a;
}

function shortTicketCode(ticketId: string): string {
  return ticketId.replace(/-/g, '').slice(0, 6).toUpperCase();
}

function truncateForDiscord(text: string, maxLen = 1900): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

function buildTicketComponents(ticketId: string, status: TicketStatus) {
  const toggleButton =
    status === 'closed'
      ? { type: 2, style: 2, label: 'Mở lại', custom_id: `ob_reopen:${ticketId}` }
      : { type: 2, style: 4, label: 'Đóng ticket', custom_id: `ob_close:${ticketId}` };
  return [
    {
      type: 1,
      components: [
        { type: 2, style: 1, label: 'Trả lời người chơi', custom_id: `ob_reply:${ticketId}` },
        toggleButton,
      ],
    },
  ];
}

function buildTicketEmbed(opts: {
  ticketId: string;
  subject: string;
  playerName: string;
  playerId: string;
  status: TicketStatus;
  text: string;
  isFollowUp?: boolean;
}) {
  const code = shortTicketCode(opts.ticketId);
  const who = opts.playerName ? `${opts.playerName} (${opts.playerId.slice(0, 8)})` : `Khách (${opts.playerId.slice(0, 8)})`;
  return {
    title: opts.isFollowUp
      ? `💬 Tin nhắn nối tiếp · #${code}`
      : `📩 Phản hồi mới · #${code}`,
    description: truncateForDiscord(opts.text, 3500),
    color: statusColor(opts.status),
    fields: [
      { name: 'Chủ đề', value: truncateForDiscord(opts.subject || 'Phản hồi', 200), inline: false },
      { name: 'Người chơi', value: truncateForDiscord(who, 120), inline: true },
      { name: 'Trạng thái', value: statusLabelVi(opts.status), inline: true },
    ],
    footer: { text: `Ticket ID: ${opts.ticketId}` },
    timestamp: new Date().toISOString(),
  };
}

async function discordApiRequest(
  env: Env,
  path: string,
  method: 'POST' | 'PATCH',
  payload: unknown
): Promise<{ id?: string } | null> {
  const token = (env.DISCORD_BOT_TOKEN || '').trim().replace(/^Bot\s+/i, '');
  if (!token) return null;
  try {
    const res = await fetch(`${DISCORD_API_BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bot ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'DiscordBot (https://block-puzzle.onlinevn.workers.dev, 1.0)',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      console.error(`[discord] ${method} ${path} failed: HTTP ${res.status} ${errBody.slice(0, 240)}`);
      return null;
    }
    return (await res.json()) as { id?: string };
  } catch (err) {
    console.error(`[discord] ${method} ${path} exception:`, err instanceof Error ? err.message : String(err));
    return null;
  }
}

async function sendDiscordTicketMessage(
  db: D1Database,
  env: Env,
  opts: {
    ticketId: string;
    subject: string;
    playerName: string;
    playerId: string;
    status: TicketStatus;
    text: string;
    replyToMessageId?: string | null;
    isFollowUp?: boolean;
  }
): Promise<void> {
  if (!isDiscordConfigured(env)) {
    console.warn('[discord] skipped send: DISCORD_BOT_TOKEN or valid DISCORD_CHANNEL_ID missing');
    return;
  }
  const channelId = (env.DISCORD_CHANNEL_ID || '').trim();
  const payload: Record<string, unknown> = {
    embeds: [buildTicketEmbed(opts)],
    components: buildTicketComponents(opts.ticketId, opts.status),
    allowed_mentions: { parse: [] },
  };
  if (opts.replyToMessageId && SNOWFLAKE_RE.test(opts.replyToMessageId)) {
    payload.message_reference = {
      message_id: opts.replyToMessageId,
      channel_id: channelId,
      fail_if_not_exists: false,
    };
  }
  const sent = await discordApiRequest(env, `/channels/${channelId}/messages`, 'POST', payload);
  if (sent?.id && !opts.isFollowUp) {
    await db
      .prepare('UPDATE tickets SET discord_message_id = ?, discord_channel_id = ? WHERE id = ?')
      .bind(sent.id, channelId, opts.ticketId)
      .run()
      .catch(() => {});
  }
}

async function syncDiscordRootEmbed(
  env: Env,
  ticket: {
    id: string;
    subject: string;
    player_name: string;
    player_id: string;
    status: TicketStatus;
    discord_message_id: string | null;
    discord_channel_id: string | null;
  },
  initialText: string
): Promise<void> {
  if (!ticket.discord_message_id || !ticket.discord_channel_id) return;
  if (!SNOWFLAKE_RE.test(ticket.discord_message_id) || !SNOWFLAKE_RE.test(ticket.discord_channel_id)) return;
  if (!(env.DISCORD_BOT_TOKEN || '').trim()) return;
  await discordApiRequest(
    env,
    `/channels/${ticket.discord_channel_id}/messages/${ticket.discord_message_id}`,
    'PATCH',
    {
      embeds: [
        buildTicketEmbed({
          ticketId: ticket.id,
          subject: ticket.subject,
          playerName: ticket.player_name,
          playerId: ticket.player_id,
          status: ticket.status,
          text: initialText,
        }),
      ],
      components: buildTicketComponents(ticket.id, ticket.status),
      allowed_mentions: { parse: [] },
    }
  );
}

async function postDiscordReplyEcho(
  env: Env,
  channelId: string | null,
  replyToMessageId: string | null,
  ticketId: string,
  adminLabel: string,
  replyText: string
): Promise<void> {
  const targetChannel = (channelId && SNOWFLAKE_RE.test(channelId) ? channelId : (env.DISCORD_CHANNEL_ID || '').trim());
  if (!targetChannel || !SNOWFLAKE_RE.test(targetChannel) || !(env.DISCORD_BOT_TOKEN || '').trim()) return;
  const code = shortTicketCode(ticketId);
  const payload: Record<string, unknown> = {
    embeds: [
      {
        title: `✅ Đã trả lời #${code}`,
        description: truncateForDiscord(replyText, 3500),
        color: statusColor('answered'),
        footer: { text: `Bởi ${truncateForDiscord(adminLabel, 80)} · Đã đồng bộ về game` },
        timestamp: new Date().toISOString(),
      },
    ],
    allowed_mentions: { parse: [] },
  };
  if (replyToMessageId && SNOWFLAKE_RE.test(replyToMessageId)) {
    payload.message_reference = {
      message_id: replyToMessageId,
      channel_id: targetChannel,
      fail_if_not_exists: false,
    };
  }
  await discordApiRequest(env, `/channels/${targetChannel}/messages`, 'POST', payload);
}

interface TicketRow {
  id: string;
  player_id: string;
  player_name: string;
  subject: string;
  status: TicketStatus;
  unread_for_player: number;
  discord_message_id: string | null;
  discord_channel_id: string | null;
  created_at: number;
  updated_at: number;
}

interface TicketMessageRow {
  ticket_id: string;
  sender: 'me' | 'site';
  text: string;
  created_at: number;
}

async function loadPlayerTickets(db: D1Database, playerId: string): Promise<{ tickets: TicketItem[]; unread: number }> {
  const tRes = await db
    .prepare(
      `SELECT id, subject, status, unread_for_player, created_at, updated_at
       FROM tickets
       WHERE player_id = ?
       ORDER BY updated_at DESC
       LIMIT ?`
    )
    .bind(playerId, MAX_TICKETS_PER_PLAYER)
    .all<Omit<TicketRow, 'player_id' | 'player_name' | 'discord_message_id' | 'discord_channel_id'>>();

  const rows = tRes.results || [];
  if (!rows.length) return { tickets: [], unread: 0 };

  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => '?').join(',');
  const mRes = await db
    .prepare(
      `SELECT ticket_id, sender, text, created_at
       FROM ticket_messages
       WHERE ticket_id IN (${placeholders})
       ORDER BY created_at ASC`
    )
    .bind(...ids)
    .all<TicketMessageRow>();

  const msgMap = new Map<string, Array<{ from: 'me' | 'site'; text: string; at: number }>>();
  for (const m of mRes.results || []) {
    const list = msgMap.get(m.ticket_id) || [];
    if (list.length < MAX_MESSAGES_PER_TICKET) {
      list.push({ from: m.sender === 'site' ? 'site' : 'me', text: m.text, at: Number(m.created_at) || 0 });
    }
    msgMap.set(m.ticket_id, list);
  }

  let unread = 0;
  const tickets: TicketItem[] = rows.map((r) => {
    const isUnread = Number(r.unread_for_player) > 0;
    if (isUnread) unread += 1;
    return {
      id: r.id,
      subject: r.subject,
      status: r.status === 'answered' || r.status === 'closed' ? r.status : 'open',
      unread: isUnread,
      at: Number(r.created_at) || 0,
      updatedAt: Number(r.updated_at) || 0,
      messages: msgMap.get(r.id) || [],
    };
  });

  return { tickets, unread };
}

export async function handleTicketGet(
  db: D1Database,
  playerId: string,
  seen: boolean
): Promise<{ tickets: TicketItem[]; unread: number }> {
  if (seen) {
    await db
      .prepare('UPDATE tickets SET unread_for_player = 0 WHERE player_id = ? AND unread_for_player != 0')
      .bind(playerId)
      .run();
  }
  return loadPlayerTickets(db, playerId);
}

export async function handleTicketPost(
  req: Request,
  db: D1Database,
  env: Env,
  ctx: ExecutionContext,
  playerId: string,
  playerName: string,
  body: Record<string, unknown>
): Promise<{ status: number; data: Record<string, unknown> }> {
  // Honeypot anti-bot field
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return { status: 400, data: { error: 'spam' } };
  }

  const text = cleanText(body.text, MAX_TEXT_LENGTH);
  if (text.length < 2) return { status: 400, data: { error: 'empty' } };

  const ip = getClientIp(req);
  const ipOk = await allowRateLimit(db, `ticket:ip:${ip}`, 8, 10 * 60_000);
  if (!ipOk) return { status: 429, data: { error: 'rate' } };
  const pOk = await allowRateLimit(db, `ticket:pl:${playerId}`, 6, 10 * 60_000);
  if (!pOk) return { status: 429, data: { error: 'rate' } };

  const now = Date.now();
  const threadId = typeof body.thread === 'string' ? body.thread.trim() : '';

  if (threadId) {
    if (!TICKET_ID_RE.test(threadId)) {
      return { status: 404, data: { error: 'not_found' } };
    }
    const existing = await db
      .prepare(
        `SELECT id, player_id, player_name, subject, status, unread_for_player, discord_message_id, discord_channel_id, created_at, updated_at
         FROM tickets
         WHERE id = ? AND player_id = ?`
      )
      .bind(threadId, playerId)
      .first<TicketRow>();
    if (!existing) {
      return { status: 404, data: { error: 'not_found' } };
    }
    const countRow = await db
      .prepare('SELECT COUNT(*) AS cnt FROM ticket_messages WHERE ticket_id = ?')
      .bind(threadId)
      .first<{ cnt: number }>();
    if ((Number(countRow?.cnt) || 0) >= MAX_MESSAGES_PER_TICKET) {
      return { status: 429, data: { error: 'rate' } };
    }

    const msgId = crypto.randomUUID();
    await db.batch([
      db
        .prepare(
          'INSERT INTO ticket_messages (id, ticket_id, sender, author, text, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .bind(msgId, threadId, 'me', playerName || 'Player', text, now),
      db
        .prepare("UPDATE tickets SET status = 'open', unread_for_player = 0, updated_at = ? WHERE id = ? AND player_id = ?")
        .bind(now, threadId, playerId),
    ]);

    ctx.waitUntil(
      sendDiscordTicketMessage(db, env, {
        ticketId: threadId,
        subject: existing.subject,
        playerName: playerName || existing.player_name,
        playerId,
        status: 'open',
        text,
        replyToMessageId: existing.discord_message_id,
        isFollowUp: true,
      })
    );

    // Fetch only this ticket's messages instead of reloading all 30 tickets (saves D1 rows read).
    const mRes = await db
      .prepare(
        `SELECT sender, text, created_at
         FROM ticket_messages
         WHERE ticket_id = ?
         ORDER BY created_at ASC
         LIMIT ?`
      )
      .bind(threadId, MAX_MESSAGES_PER_TICKET)
      .all<Omit<TicketMessageRow, 'ticket_id'>>();
    const updated: TicketItem = {
      id: existing.id,
      subject: existing.subject,
      status: 'open',
      unread: false,
      at: Number(existing.created_at) || 0,
      updatedAt: now,
      messages: (mRes.results || []).map((m) => ({
        from: m.sender === 'site' ? 'site' : 'me',
        text: m.text,
        at: Number(m.created_at) || 0,
      })),
    };
    return { status: 200, data: { ok: true, ticket: updated } };
  }

  // Create new ticket
  const ticketId = crypto.randomUUID();
  const msgId = crypto.randomUUID();
  const subject = cleanText(body.subject, MAX_SUBJECT_LENGTH) || 'Block Puzzle · Phản hồi';

  await db.batch([
    db
      .prepare(
        `INSERT INTO tickets (id, player_id, player_name, subject, status, unread_for_player, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'open', 0, ?, ?)`
      )
      .bind(ticketId, playerId, playerName || '', subject, now, now),
    db
      .prepare(
        'INSERT INTO ticket_messages (id, ticket_id, sender, author, text, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      )
      .bind(msgId, ticketId, 'me', playerName || 'Player', text, now),
  ]);

  ctx.waitUntil(
    Promise.all([
      sendDiscordTicketMessage(db, env, {
        ticketId,
        subject,
        playerName,
        playerId,
        status: 'open',
        text,
        isFollowUp: false,
      }),
      prunePlayerTicketsOverCap(db, playerId),
    ])
  );

  const ticket: TicketItem = {
    id: ticketId,
    subject,
    status: 'open',
    unread: false,
    at: now,
    updatedAt: now,
    messages: [{ from: 'me', text, at: now }],
  };
  return { status: 200, data: { ok: true, ticket } };
}

interface DiscordInteractionBody {
  type?: number;
  channel_id?: string;
  user?: { id?: string; username?: string; global_name?: string };
  member?: { user?: { id?: string; username?: string; global_name?: string } };
  data?: {
    custom_id?: string;
    components?: Array<{
      components?: Array<{ custom_id?: string; value?: string }>;
    }>;
  };
}

function discordJson(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function ephemeral(content: string): Response {
  return discordJson({ type: 4, data: { content, flags: 64, allowed_mentions: { parse: [] } } });
}

function isInteractionAuthorized(body: DiscordInteractionBody, env: Env): boolean {
  const allowedChannel = (env.DISCORD_CHANNEL_ID || '').trim();
  if (allowedChannel && SNOWFLAKE_RE.test(allowedChannel)) {
    if (body.channel_id !== allowedChannel) return false;
  }
  const admins = parseAdminUserIds(env.DISCORD_ADMIN_USER_IDS);
  if (admins.size > 0) {
    const actorId = body.member?.user?.id || body.user?.id || '';
    if (!admins.has(actorId)) return false;
  }
  return true;
}

export async function handleDiscordInteraction(
  req: Request,
  db: D1Database,
  env: Env,
  ctx: ExecutionContext
): Promise<Response> {
  const publicKey = (env.DISCORD_PUBLIC_KEY || '').trim();
  if (!publicKey) {
    return discordJson({ error: 'discord_not_configured' }, 503);
  }

  const signature = req.headers.get('x-signature-ed25519') || '';
  const timestamp = req.headers.get('x-signature-timestamp') || '';
  const rawBody = await req.text();
  if (rawBody.length > 65_536) {
    return discordJson({ error: 'payload_too_large' }, 413);
  }

  const valid = await verifyDiscordSignature(publicKey, signature, timestamp, rawBody);
  if (!valid) {
    return discordJson({ error: 'invalid_signature' }, 401);
  }

  let body: DiscordInteractionBody;
  try {
    body = JSON.parse(rawBody) as DiscordInteractionBody;
  } catch {
    return discordJson({ error: 'invalid_json' }, 400);
  }

  // Type 1: PING verification required by Discord Developer Portal
  if (body.type === 1) {
    return discordJson({ type: 1 });
  }

  if (!isInteractionAuthorized(body, env)) {
    return ephemeral('⛔ Bạn không có quyền xử lý ticket trong kênh này.');
  }

  const customId = String(body.data?.custom_id || '');
  const actorUser = body.member?.user || body.user;
  const actorName = cleanText(actorUser?.global_name || actorUser?.username || 'Admin', 60) || 'Admin';

  // Type 3: Button clicks (Reply / Close / Reopen)
  if (body.type === 3) {
    if (customId.startsWith('ob_reply:')) {
      const ticketId = customId.slice('ob_reply:'.length);
      if (!TICKET_ID_RE.test(ticketId)) return ephemeral('Không tìm thấy ticket hợp lệ.');
      const row = await db
        .prepare('SELECT id FROM tickets WHERE id = ?')
        .bind(ticketId)
        .first<{ id: string }>();
      if (!row) return ephemeral('Ticket này không còn tồn tại trong hệ thống.');

      const code = shortTicketCode(ticketId);
      return discordJson({
        type: 9,
        data: {
          custom_id: `ob_reply_modal:${ticketId}`,
          title: `Trả lời ticket #${code}`,
          components: [
            {
              type: 1,
              components: [
                {
                  type: 4,
                  custom_id: 'reply_text',
                  label: 'Nội dung trả lời gửi về game',
                  style: 2,
                  min_length: 1,
                  max_length: 2000,
                  required: true,
                  placeholder: 'Nhập phản hồi cho người chơi…',
                },
              ],
            },
          ],
        },
      });
    }

    if (customId.startsWith('ob_close:') || customId.startsWith('ob_reopen:')) {
      const isClose = customId.startsWith('ob_close:');
      const ticketId = customId.slice(isClose ? 'ob_close:'.length : 'ob_reopen:'.length);
      if (!TICKET_ID_RE.test(ticketId)) return ephemeral('Không tìm thấy ticket hợp lệ.');
      const ticket = await db
        .prepare(
          'SELECT id, player_id, player_name, subject, status, discord_message_id, discord_channel_id FROM tickets WHERE id = ?'
        )
        .bind(ticketId)
        .first<{
          id: string;
          player_id: string;
          player_name: string;
          subject: string;
          status: TicketStatus;
          discord_message_id: string | null;
          discord_channel_id: string | null;
        }>();
      if (!ticket) return ephemeral('Ticket này không còn tồn tại.');

      const nextStatus: TicketStatus = isClose ? 'closed' : 'open';
      await db
        .prepare('UPDATE tickets SET status = ?, updated_at = ? WHERE id = ?')
        .bind(nextStatus, Date.now(), ticketId)
        .run();

      const firstMsg = await db
        .prepare('SELECT text FROM ticket_messages WHERE ticket_id = ? ORDER BY created_at ASC LIMIT 1')
        .bind(ticketId)
        .first<{ text: string }>();

      ctx.waitUntil(
        syncDiscordRootEmbed(env, { ...ticket, status: nextStatus }, firstMsg?.text || '')
      );
      const code = shortTicketCode(ticketId);
      return ephemeral(isClose ? `🔒 Đã đóng ticket #${code}.` : `🔓 Đã mở lại ticket #${code}.`);
    }

    return ephemeral('Thao tác không được hỗ trợ.');
  }

  // Type 5: Modal submit (send reply back to game)
  if (body.type === 5 && customId.startsWith('ob_reply_modal:')) {
    const ticketId = customId.slice('ob_reply_modal:'.length);
    if (!TICKET_ID_RE.test(ticketId)) return ephemeral('Ticket ID không hợp lệ.');

    let rawReply = '';
    for (const row of body.data?.components || []) {
      for (const comp of row.components || []) {
        if (comp.custom_id === 'reply_text' && typeof comp.value === 'string') {
          rawReply = comp.value;
          break;
        }
      }
    }
    const replyText = cleanText(rawReply, 2000);
    if (!replyText) return ephemeral('Nội dung trả lời đang trống.');

    const ticket = await db
      .prepare(
        'SELECT id, player_id, player_name, subject, status, discord_message_id, discord_channel_id FROM tickets WHERE id = ?'
      )
      .bind(ticketId)
      .first<{
        id: string;
        player_id: string;
        player_name: string;
        subject: string;
        status: TicketStatus;
        discord_message_id: string | null;
        discord_channel_id: string | null;
      }>();
    if (!ticket) return ephemeral('Ticket này không còn tồn tại trong hệ thống.');

    const now = Date.now();
    const msgId = crypto.randomUUID();
    await db.batch([
      db
        .prepare(
          'INSERT INTO ticket_messages (id, ticket_id, sender, author, text, created_at) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .bind(msgId, ticketId, 'site', actorName, replyText, now),
      db
        .prepare("UPDATE tickets SET status = 'answered', unread_for_player = 1, updated_at = ? WHERE id = ?")
        .bind(now, ticketId),
    ]);

    const firstMsg = await db
      .prepare('SELECT text FROM ticket_messages WHERE ticket_id = ? ORDER BY created_at ASC LIMIT 1')
      .bind(ticketId)
      .first<{ text: string }>();

    ctx.waitUntil(
      Promise.all([
        syncDiscordRootEmbed(env, { ...ticket, status: 'answered' }, firstMsg?.text || ''),
        postDiscordReplyEcho(
          env,
          ticket.discord_channel_id,
          ticket.discord_message_id,
          ticketId,
          actorName,
          replyText
        ),
      ])
    );

    const code = shortTicketCode(ticketId);
    return ephemeral(`✅ Đã gửi trả lời cho ticket #${code}! Người chơi mở "Tin nhắn của tôi" sẽ thấy ngay.`);
  }

  return ephemeral('Loại tương tác chưa được hỗ trợ.');
}

export async function deletePlayerTickets(db: D1Database, playerId: string): Promise<void> {
  await db
    .prepare('DELETE FROM ticket_messages WHERE ticket_id IN (SELECT id FROM tickets WHERE player_id = ?)')
    .bind(playerId)
    .run();
  await db.prepare('DELETE FROM tickets WHERE player_id = ?').bind(playerId).run();
}

async function prunePlayerTicketsOverCap(db: D1Database, playerId: string): Promise<void> {
  try {
    const excess = await db
      .prepare(
        `SELECT id FROM tickets
         WHERE player_id = ?
         ORDER BY updated_at DESC
         LIMIT 50 OFFSET ?`
      )
      .bind(playerId, MAX_TICKETS_PER_PLAYER)
      .all<{ id: string }>();
    const ids = (excess.results || []).map((r) => r.id);
    if (!ids.length) return;
    const placeholders = ids.map(() => '?').join(',');
    await db.batch([
      db.prepare(`DELETE FROM ticket_messages WHERE ticket_id IN (${placeholders})`).bind(...ids),
      db.prepare(`DELETE FROM tickets WHERE id IN (${placeholders})`).bind(...ids),
    ]);
  } catch {}
}

export async function cleanupOldTickets(db: D1Database, nowMs = Date.now()): Promise<number> {
  const closedCutoff = nowMs - CLOSED_RETENTION_MS;
  const answeredCutoff = nowMs - ANSWERED_RETENTION_MS;
  const openCutoff = nowMs - OPEN_RETENTION_MS;
  await db
    .prepare(
      `DELETE FROM ticket_messages
       WHERE ticket_id IN (
         SELECT id FROM tickets
         WHERE (status = 'closed' AND updated_at < ?)
            OR (status = 'answered' AND updated_at < ?)
            OR (status = 'open' AND updated_at < ?)
       )`
    )
    .bind(closedCutoff, answeredCutoff, openCutoff)
    .run();
  const r = await db
    .prepare(
      `DELETE FROM tickets
       WHERE (status = 'closed' AND updated_at < ?)
          OR (status = 'answered' AND updated_at < ?)
          OR (status = 'open' AND updated_at < ?)`
    )
    .bind(closedCutoff, answeredCutoff, openCutoff)
    .run();
  // Remove any orphan messages left behind when foreign_keys pragma is disabled in SQLite/D1.
  await db
    .prepare('DELETE FROM ticket_messages WHERE NOT EXISTS (SELECT 1 FROM tickets t WHERE t.id = ticket_messages.ticket_id)')
    .run()
    .catch(() => {});
  return r.meta?.changes || 0;
}
