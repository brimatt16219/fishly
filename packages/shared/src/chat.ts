/**
 * Chat, as the room and the browser speak of it. The room checks and filters
 * every message (apps/server/src/chat); nothing here decides what is said.
 * Chat is not saved: only a report keeps a message (design bible, "Accounts,
 * chat and safety").
 */

/** The most characters in one message. */
export const CHAT_LONGEST = 120;

/** Why a message is reported. `personal`: asks for or shares personal details. */
export type ReportReason = 'rude' | 'personal' | 'spam' | 'cheating' | 'other';
export const REPORT_REASONS: readonly ReportReason[] = ['rude', 'personal', 'spam', 'other'];
/** The same for a player's name, how they play, or a trade with them. */
export const REASONS_FOR_PLAYERS: readonly ReportReason[] = ['rude', 'cheating', 'other'];

/** One line of chat as others see it, after the filter. */
export interface ChatLine {
  /** Counts up in each room, so a report can name the line. */
  id: number;
  /** The speaker's id in the room. */
  from: string;
  name: string;
  text: string;
}

/** A player this player has blocked. `id` names the block, to undo it. */
export interface BlockedPlayer {
  id: string;
  name: string;
}

export type ChatRequest =
  | { type: 'say'; text: string }
  | { type: 'report'; lineId: number; reason: ReportReason }
  /** `playerId`: the other player's id in the room. */
  | { type: 'block'; playerId: string }
  | { type: 'unblock'; blockId: string };

/**
 * Why a request was turned down.
 * - `fast`: too many messages too quickly. `repeated`: the same again too soon.
 * - `link`: a web address. `contact`: an email, phone number or street address.
 * - `gone`: the line is too old to report, or the player has left.
 * - `reported`: this line was reported already. `reports`: too many reports lately.
 * - `self`: a player cannot report or block themself.
 * - `unsaved`: a development stand-in that is not saved cannot report or block.
 * - `muted`: the owner has paused this player's chat (`word.ts`).
 */
export type ChatProblem =
  | 'fast'
  | 'repeated'
  | 'link'
  | 'contact'
  | 'gone'
  | 'reported'
  | 'reports'
  | 'self'
  | 'unsaved'
  | 'muted';

export type ChatMessage =
  | { type: 'line'; line: ChatLine }
  | { type: 'refused'; problem: ChatProblem }
  | { type: 'reported' }
  /** Everyone this player has blocked, sent on joining and after each change. */
  | { type: 'blocked'; list: BlockedPlayer[] };

/** Control characters and the like: nothing a player means to type. */
const UNSEEN = /[\p{Cc}\p{Cf}\p{Co}\p{Cs}\p{Zl}\p{Zp}]/gu;

/**
 * A message as it will be shown: unseen characters taken out, runs of
 * spaces made one, trimmed. Empty if nothing is left or it is too long.
 */
export function cleanChat(text: string): string {
  const clean = text.replace(/\s+/g, ' ').replace(UNSEEN, '').replace(/ {2,}/g, ' ').trim();
  return [...clean].length <= CHAT_LONGEST ? clean : '';
}

const BLOCK_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const ROOM_ID = /^[A-Za-z0-9_-]{1,40}$/;

/** A chat request from a browser, checked, or nothing if it is not one. */
export function readChatRequest(value: unknown): ChatRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const message = value as Record<string, unknown>;
  switch (message.type) {
    case 'say': {
      // Anything far too long is not cleaned at all.
      if (typeof message.text !== 'string' || message.text.length > CHAT_LONGEST * 4) {
        return undefined;
      }
      const text = cleanChat(message.text);
      return text ? { type: 'say', text } : undefined;
    }
    case 'report':
      return Number.isSafeInteger(message.lineId) &&
        (message.lineId as number) > 0 &&
        REPORT_REASONS.includes(message.reason as ReportReason)
        ? {
            type: 'report',
            lineId: message.lineId as number,
            reason: message.reason as ReportReason,
          }
        : undefined;
    case 'block':
      return typeof message.playerId === 'string' && ROOM_ID.test(message.playerId)
        ? { type: 'block', playerId: message.playerId }
        : undefined;
    case 'unblock':
      return typeof message.blockId === 'string' && BLOCK_ID.test(message.blockId)
        ? { type: 'unblock', blockId: message.blockId }
        : undefined;
    default:
      return undefined;
  }
}
