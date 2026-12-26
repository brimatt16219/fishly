import { CAMERA_PITCH } from '../render/CameraRig';

/**
 * The rules of the photo mode, without a page: when a picture may be framed,
 * what ends it, how far the frame may be moved, and how large a file is.
 */

/** How things stand for the player at one moment. */
export interface Moment {
  /** In a room of the game server. */
  isConnected: boolean;
  /** Where the line is, as the fishing loop has it. */
  stage: string;
  /** What the room says of the cold, a storm or deep water, or 0. */
  ails: number;
  /** A great boss is up where they are, or a great fish is on their line. */
  isFighting: boolean;
  /** On the way somewhere: jumping aboard, in a flight over a place, in a whirlpool. */
  isGoing: boolean;
  /** Something else has the picture: the spyglass, the bird, a rough test. */
  isTaken: boolean;
  /** How many great bosses are awake anywhere in the sea. */
  awake: number;
  x: number;
  z: number;
}

/** With a line in one of these, there is something to do that will not wait. */
const PRESSING = ['charging', 'throwing', 'flying', 'bite', 'hooking', 'fighting', 'finishing'];

/** Why no picture can be framed now, in words for the player, or nothing. */
export function whyNot(now: Moment): string | undefined {
  if (!now.isConnected) return 'Pictures wait until you are connected again.';
  if (now.isFighting) return 'Not in the middle of a fight.';
  if (PRESSING.includes(now.stage)) return 'Your line comes first.';
  if (now.ails !== 0) return 'Get somewhere safe first.';
  if (now.isGoing || now.isTaken) return 'Not just now.';
  return undefined;
}

/** A player moved this far by the room while they framed has been taken somewhere, in metres. */
const MOVED = 1.5;

/**
 * What calls the player back from framing a picture, in words, or nothing.
 * The sea goes on meanwhile, and nobody is spared anything by looking away: as
 * soon as something is up with them, they have the game in their hands again.
 */
export function calledBack(began: Moment, now: Moment): string | undefined {
  if (!now.isConnected) return 'The connection is gone.';
  if (now.stage !== began.stage) {
    if (PRESSING.includes(now.stage)) return now.stage === 'bite' ? '' : 'Your line!';
  }
  if (now.isFighting || now.awake > began.awake) return 'Something great stirs.';
  if (now.ails !== 0) return 'You are not safe here.';
  if (now.isGoing || Math.hypot(now.x - began.x, now.z - began.z) > MOVED) return '';
  return undefined;
}

/** The longest a picture holds still, in seconds, before the sea moves on in it. */
export const STILL_MOST = 120;

/** How near the edge of the picture the player may come, as a share of it from the middle out. */
const KEPT_IN = 0.8;

/** How far the frame is moved off the player, on the screen, in metres. */
export interface Pan {
  x: number;
  y: number;
}

/** Moves the frame, no farther than keeps the player in the picture: it shows nobody what they could not see. */
export function panned(pan: Pan, by: Pan, seen: { width: number; height: number }): Pan {
  const most = { x: (seen.width / 2) * KEPT_IN, y: (seen.height / 2) * KEPT_IN };
  const within = (value: number, limit: number): number => Math.max(-limit, Math.min(limit, value));
  return { x: within(pan.x + by.x, most.x), y: within(pan.y + by.y, most.y) };
}

/** Metres along the ground for each metre up the screen, for a camera that looks down at a slant. */
export const GROUND_UP = 1 / Math.sin(CAMERA_PITCH);

/** The longer side a saved picture has at the least, in pixels. */
const LONG_SIDE = 1920;
const TIMES_MOST = 6;

/**
 * How the saved picture is made from the canvas: `width` and `height` of it
 * that are whole game pixels, and how many `times` larger they are saved. A
 * picture is only ever made larger by a whole number, so a pixel stays square.
 */
export function cutOf(
  width: number,
  height: number,
  scale: number,
): { width: number; height: number; times: number } {
  const whole = (side: number): number => Math.floor(side / scale) * scale;
  const cut = { width: whole(width), height: whole(height) };
  const longer = Math.max(cut.width, cut.height, 1);
  return { ...cut, times: Math.min(TIMES_MOST, Math.max(1, Math.ceil(LONG_SIDE / longer))) };
}

/**
 * How many pixels of the screen a game pixel has in the small picture of the
 * window: a whole number, and as large as fits. Below 1 it cannot go: a
 * picture too large even so is shown in part.
 */
export const previewTimes = (
  picture: { width: number; height: number },
  room: { width: number; height: number },
): number =>
  Math.max(1, Math.floor(Math.min(room.width / picture.width, room.height / picture.height)));

/** What the file is called: the day and the time, and nobody's name. */
export function fileName(at: Date): string {
  const two = (value: number): string => String(value).padStart(2, '0');
  const day = [at.getFullYear(), two(at.getMonth() + 1), two(at.getDate())].join('-');
  return `fishly-${day}-${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}.png`;
}
