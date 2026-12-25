import { GUILD_BOARDS, type GuildBoardId } from '@fishly/content';
import type { FishVariant } from './variants.ts';

/** The boards: what a page asks to see, and what it is sent of them. */

export type BoardsRequest =
  /** The heaviest of a species, for whoever has caught one. */
  | { type: 'fish'; fishId: string }
  /** The fullest books. */
  | { type: 'books' }
  /** The heaviest fish that anybody landed today, one for each player. */
  | { type: 'day' }
  /** `month`: one that has closed, such as '2027-01'. Left out for the one under way. */
  | { type: 'guilds'; board: GuildBoardId; month?: string };

export interface BoardRow {
  place: number;
  name: string;
  tag?: string;
  crest?: string;
  /** Grams, points or catches; for books the number of species. Left out for `rarest`, whose number tells the odds. */
  value?: number;
  /** For books: mastery tiers over all species. */
  tiers?: number;
  /** For a board of fish: which it was. On the day's board only if the reader has met that fish. */
  fish?: { fishId: string } & FishVariant;
  /** The reader's own row, or their guild's. */
  mine?: true;
}

export type BoardsMessage =
  | {
      type: 'board';
      asked: BoardsRequest;
      /** The first fifty, then the player's own place with the two on either side of it. */
      rows: BoardRow[];
      /** Beyond the ten thousandth no place is worked out. */
      beyond: boolean;
      /** For guilds: the last month that has closed, if any has, which can be asked for. */
      closed?: string;
      /** A month ended less than a day ago, and its results are being checked. */
      checking: boolean;
    }
  /** `unknown`: no such board, or a fish the player has yet to catch. `wait`: asked a moment ago. */
  | { type: 'refused'; problem: 'unknown' | 'wait' };

const CONTENT_ID = /^[a-z0-9-]{1,60}$/;
const MONTH = /^\d{4}-\d{2}$/;

/** A request from a browser, checked, or nothing if it is not one. */
export function readBoardsRequest(value: unknown): BoardsRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, fishId, board, month } = value as Record<string, unknown>;
  if (type === 'books' || type === 'day') return { type };
  if (type === 'fish') {
    return typeof fishId === 'string' && CONTENT_ID.test(fishId) ? { type, fishId } : undefined;
  }
  if (type !== 'guilds') return undefined;
  const known = GUILD_BOARDS.find((one) => one === board);
  if (!known) return undefined;
  if (month === undefined) return { type, board: known };
  return typeof month === 'string' && MONTH.test(month) ? { type, board: known, month } : undefined;
}
