export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  FIREBASE_PROJECT_ID?: string;
  ALLOWED_ORIGINS?: string;
  DISCORD_BOT_TOKEN?: string;
  DISCORD_PUBLIC_KEY?: string;
  DISCORD_CHANNEL_ID?: string;
  DISCORD_ADMIN_USER_IDS?: string;
}

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  name: string;
  avatar: string;
}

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

export interface CommentItem {
  id: string;
  name: string;
  text: string;
  at: number;
  replies: CommentItem[];
}

export type TicketStatus = 'open' | 'answered' | 'closed';

export interface TicketMessageItem {
  from: 'me' | 'site';
  text: string;
  at: number;
}

export interface TicketItem {
  id: string;
  subject: string;
  status: TicketStatus;
  unread: boolean;
  at: number;
  updatedAt: number;
  messages: TicketMessageItem[];
}

