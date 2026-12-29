import type { AquariumRules, Placement, SeatRules } from '@fishly/content';
import { REASONS_FOR_PLAYERS, type ReportReason } from './chat.ts';
import { HALL_AT } from './hall.ts';

/**
 * What players do with each other: friends, joining and finding one, emotes,
 * sitting down and holding up a catch. The room decides and passes on; the
 * browser asks and shows. The page never gets a player's id in the database,
 * and is never told that somebody said no, blocked it or was never there.
 */

/** Who may ask a player for something. `here`: only somebody they can see. */
export type Reach = 'anyone' | 'here' | 'friends' | 'nobody';

/** A player's own choices, on the Settings screen. Kept with the player. */
export interface Privacy {
  /** Who may ask to be friends, ask to trade, and invite to a guild. */
  asks: 'anyone' | 'here' | 'nobody';
  trades: 'anyone' | 'friends' | 'nobody';
  guilds: 'anyone' | 'friends' | 'nobody';
  /** Who may come to the sea they are in, and be led to them there. */
  joins: 'friends' | 'nobody';
  /** Who may step aboard their boat. Whoever is aboard already stays. */
  boat: 'anyone' | 'friends' | 'nobody';
  /** Whether friends see that they are playing. */
  online: boolean;
  /** Whether their name may stand on boards. */
  boards: boolean;
  /** Whether others see the pennant where they landed a great one (`firsts.ts`). */
  pennants: boolean;
}

export const PRIVACY: Privacy = {
  asks: 'anyone',
  trades: 'anyone',
  guilds: 'anyone',
  joins: 'friends',
  boat: 'anyone',
  online: true,
  boards: true,
  pennants: true,
};

const CHOICES = {
  asks: ['anyone', 'here', 'nobody'],
  trades: ['anyone', 'friends', 'nobody'],
  guilds: ['anyone', 'friends', 'nobody'],
  joins: ['friends', 'nobody'],
  boat: ['anyone', 'friends', 'nobody'],
} as const;

/** What was saved or sent, with the usual choice for anything missing or not known. */
export function readPrivacy(value: unknown): Privacy {
  const given = (typeof value === 'object' && value !== null ? value : {}) as Record<
    string,
    unknown
  >;
  const choice = <K extends keyof typeof CHOICES>(key: K): Privacy[K] => {
    const list: readonly string[] = CHOICES[key];
    return (list.includes(String(given[key])) ? given[key] : PRIVACY[key]) as Privacy[K];
  };
  return {
    asks: choice('asks'),
    trades: choice('trades'),
    guilds: choice('guilds'),
    joins: choice('joins'),
    boat: choice('boat'),
    online: typeof given.online === 'boolean' ? given.online : PRIVACY.online,
    boards: typeof given.boards === 'boolean' ? given.boards : PRIVACY.boards,
    pennants: typeof given.pennants === 'boolean' ? given.pennants : PRIVACY.pennants,
  };
}

/** Whether a choice lets somebody through. A block is asked about first, and always wins. */
export function lets(choice: Reach, who: { here: boolean; friend: boolean }): boolean {
  return (
    choice === 'anyone' ||
    (choice === 'friends' && who.friend) ||
    (choice === 'here' && (who.here || who.friend))
  );
}

/** A place to sit: where the hips go, and which way it faces, in radians. */
export interface SeatSpot {
  id: string;
  x: number;
  y: number;
  z: number;
  facing: number;
}

/** Every seat among some placed models, then the edges. The same on the page and in the room. */
export function seatsOf(placed: readonly Placement[], rules: SeatRules): SeatSpot[] {
  const seats: SeatSpot[] = [];
  placed.forEach((entry, index) => {
    const turn = entry.turn ?? 0;
    (rules.models[entry.model] ?? []).forEach((seat, place) => {
      const x = entry.x + seat.x * Math.cos(turn) + seat.z * Math.sin(turn);
      const z = entry.z - seat.x * Math.sin(turn) + seat.z * Math.cos(turn);
      seats.push({
        id: `${entry.model}-${index}-${place}`,
        x,
        y: entry.y + seat.y,
        z,
        facing: turn,
      });
    });
  });
  for (const { id, x, y, z, turn } of rules.edges) {
    seats.push({ id, x, y, z, facing: (turn * Math.PI) / 180 });
  }
  return seats;
}

/** The seats in an aquarium hall, on its benches. */
export function hallSeats({ furniture }: AquariumRules, rules: SeatRules): SeatSpot[] {
  const placed = furniture.map(({ model, x, z, turn = 0 }) => ({
    model,
    x: HALL_AT.x + x,
    y: 0,
    z: HALL_AT.z + z,
    turn: (turn * Math.PI) / 180,
  }));
  return seatsOf(placed, { ...rules, edges: [] });
}

/**
 * The nearest free seat in reach, or nothing: then they sit down where they
 * stand. `open` says whether nothing stands between, such as the face of a step.
 */
export function seatNear(
  seats: readonly SeatSpot[],
  at: { x: number; z: number },
  taken: ReadonlySet<string>,
  { reach }: SeatRules,
  open: (seat: SeatSpot) => boolean = () => true,
): SeatSpot | undefined {
  let best: SeatSpot | undefined;
  let nearest = reach;
  for (const seat of seats) {
    const far = Math.hypot(seat.x - at.x, seat.z - at.z);
    if (far <= nearest && !taken.has(seat.id) && open(seat)) {
      best = seat;
      nearest = far;
    }
  }
  return best;
}

/** How a player asks the room about other people. */
export type PeopleRequest =
  /** Opens the panel: the lists come now and again when they change, until 'close'. */
  | { type: 'look' }
  | { type: 'close' }
  | { type: 'ask'; playerId: string }
  | { type: 'askName'; name: string }
  | { type: 'answer'; id: string; yes: boolean }
  /** Ends a friendship, or takes back an ask. */
  | { type: 'end'; id: string }
  | { type: 'join'; id: string }
  | { type: 'privacy'; privacy: Privacy }
  /** Makes a link that brings a friend, or gives the one that still stands; and takes it back. */
  | { type: 'link' }
  | { type: 'unlink' }
  /** Their page was opened by somebody's link: a yes to being friends, and to going to their sea. */
  | { type: 'follow'; token: string }
  /** Reports a player by the name they carry, or how they play. Lines of chat have their own. */
  | { type: 'report'; playerId: string; kind: 'name' | 'play'; reason: ReportReason };

/**
 * - `most`: a hundred friends already. `waiting`: too many asks out. `day`: too many asked today.
 * - `left`: they have gone from this room, or are no longer playing.
 * - `shut`: they let nobody join them. `full`: their room has no place. `here`: they are in this one.
 * - `busy`: put the line, the trade or the boat away first. `wait`: moved a moment ago.
 * - `lapsed`: a link that is no good, for whatever reason: a block is never told apart from the rest.
 * - `own`: the player's own link. `links`: too many links opened or made lately.
 * - `reports`: too many reports lately. `unsaved`: a development stand-in that is not saved.
 */
export type PeopleProblem =
  | 'self'
  | 'most'
  | 'waiting'
  | 'day'
  | 'left'
  | 'shut'
  | 'full'
  | 'here'
  | 'busy'
  | 'wait'
  | 'lapsed'
  | 'own'
  | 'links'
  | 'reports'
  | 'unsaved';

export interface FriendView {
  id: string;
  name: string;
  tag?: string;
  where: 'here' | 'elsewhere' | 'away';
  /** For one who is here and lets friends join: their id in this room, for Find. */
  playerId?: string;
  /** For one who is elsewhere: whether Join would be tried. */
  joins: boolean;
}

/** A link that brings friends, as whoever made it sees it: until when it works, in milliseconds. */
export interface FriendLink {
  token: string;
  until: number;
}

export type PeopleMessage =
  | {
      type: 'people';
      friends: FriendView[];
      asks: { id: string; name: string }[];
      sent: { id: string; name: string }[];
      privacy: Privacy;
      /** The player's own link, while it works. */
      link?: FriendLink;
    }
  /** One word each, whatever became of the ask: it never says whether a name exists or said no before. */
  | { type: 'sent' }
  | { type: 'asked'; id: string; name: string }
  | { type: 'friends'; name: string }
  /** A friend came to this sea to join them. */
  | { type: 'came'; name: string }
  /** A place is held in a friend's room for a few seconds: take it with `consumeSeatReservation`. */
  | { type: 'seat'; name: string; reservation: unknown }
  /** By a link the two are friends now, but the player stays in the sea they are in, and why. */
  | { type: 'linked'; name: string; stays: PeopleProblem }
  | { type: 'reported' }
  /** Trading and the boards are paused until somebody has looked at how their line is fished, or no longer. */
  | { type: 'paused'; on: boolean }
  | { type: 'refused'; problem: PeopleProblem };

export type ActRequest =
  /** 'sit' takes the nearest free seat in reach, or the ground. */
  | { type: 'emote'; id: string }
  | { type: 'stop' }
  /** Holds up a fish from the bag, in one of the ways of `SOCIAL.fishPoses`, or as fish are held. */
  | { type: 'show'; itemId: string; pose?: string }
  /** Gives the fish they hold up a nudge, for whatever it does in the hand. */
  | { type: 'nudge' };

/** Room to whoever is near: somebody nudged the fish they hold up, and it did what it does. */
export interface Nudged {
  playerId: string;
  /** The act, by id (`HANDS`). */
  act: string;
  /** For the player alone: it helped, or it did a while ago and rests. */
  help?: 'given' | 'rests';
}

const ROOM_ID = /^[A-Za-z0-9_-]{1,40}$/;
const ROW_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const CONTENT_ID = /^[a-z0-9-]{1,40}$/;
const LINK_TOKEN = /^[A-Za-z0-9_-]{22}$/;
/** As long as a display name can be, with room for one typed wrong. */
const LONGEST_TYPED = 24;

/** Whether something has the shape of a link's token: 128 bits, as the server makes them. */
export const isLinkToken = (value: unknown): value is string =>
  typeof value === 'string' && LINK_TOKEN.test(value);

/** A request from a browser, checked, or nothing if it is not one. */
export function readPeopleRequest(value: unknown): PeopleRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, id, playerId, name, yes, privacy, kind, reason, token } = value as Record<
    string,
    unknown
  >;
  switch (type) {
    case 'look':
    case 'close':
    case 'link':
    case 'unlink':
      return { type };
    case 'ask':
      return typeof playerId === 'string' && ROOM_ID.test(playerId)
        ? { type, playerId }
        : undefined;
    case 'askName': {
      const typed = typeof name === 'string' ? name.trim() : '';
      return typed && typed.length <= LONGEST_TYPED ? { type, name: typed } : undefined;
    }
    case 'answer':
      return typeof id === 'string' && ROW_ID.test(id) && typeof yes === 'boolean'
        ? { type, id, yes }
        : undefined;
    case 'end':
    case 'join':
      return typeof id === 'string' && ROW_ID.test(id) ? { type, id } : undefined;
    case 'follow':
      return isLinkToken(token) ? { type, token } : undefined;
    case 'privacy':
      return typeof privacy === 'object' && privacy !== null
        ? { type, privacy: readPrivacy(privacy) }
        : undefined;
    case 'report': {
      const why = REASONS_FOR_PLAYERS.find((one) => one === reason);
      if (typeof playerId !== 'string' || !ROOM_ID.test(playerId) || !why) return undefined;
      return kind === 'name' || kind === 'play' ? { type, playerId, kind, reason: why } : undefined;
    }
    default:
      return undefined;
  }
}

export function readActRequest(value: unknown): ActRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, id, itemId, pose } = value as Record<string, unknown>;
  switch (type) {
    case 'emote':
      return typeof id === 'string' && CONTENT_ID.test(id) ? { type, id } : undefined;
    case 'stop':
    case 'nudge':
      return { type };
    case 'show':
      if (typeof itemId !== 'string' || !ROW_ID.test(itemId)) return undefined;
      return {
        type,
        itemId,
        ...(typeof pose === 'string' && CONTENT_ID.test(pose) && { pose }),
      };
    default:
      return undefined;
  }
}
