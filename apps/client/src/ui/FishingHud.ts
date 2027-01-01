import { TIER_IDS, type TierId } from '@fishly/content';
import type { DeepGauge } from '../godsdeep/DeepCast';
import {
  drawAbout,
  drawFish,
  drawUnder,
  type FightPicture,
  pictureKey,
  rimOf,
  type Track,
} from './fightMarks';
import { FONTS } from './fonts';
import { drawMomentsOver, drawMomentsUnder, type MomentPicture } from './momentMarks';
import {
  BLUE,
  CREAM,
  DARK,
  GOLD,
  GREEN,
  LIFT,
  MUTED,
  NAVY,
  ORANGE,
  PALETTE,
  SHADE,
} from './palette';
import { blank, fill, overlay, paint, type Sprite, stamp } from './pixelArt';
import { drawText, measureText } from './pixelFont';
import { markOf, RAINBOW, RARITY_COLORS } from './rarity';
import { BarDress, dressed, inksOf, PLAIN_INKS, REEL_PALETTE, weaveOver } from './reelDress';
import {
  type BeatMark,
  drawBeat,
  drawOnTrack,
  type OnTrack,
  PIPS_TALL,
  type Pips,
  withPips,
} from './rodAbility';

// Sizes in interface pixels.
/** The reel bar is at most this wide, and never wider than the screen allows. */
const REEL_WIDEST = 120;
const SCREEN_MARGIN = 4;
const METER_HEIGHT = 5;
const TRACK_HEIGHT = 13;
const GAP = 2;
/** Seconds that a line under the bar stays after its cause, and that it has at the least before the next. */
const WORDS_STAY = 1.4;
const WORDS_LEAST = 0.5;
const CHARGE_WIDTH = 44;
const CHARGE_HEIGHT = 7;

/** Where a fish out of the water will come down: arrowheads from above and below. */
const LANDING = [
  '#####',
  '.###.',
  '..#..',
  '.....',
  '.....',
  '.....',
  '..#..',
  '.###.',
  '#####',
] as const;

/** Shown while the bobber is under: press now. */
const HOOK_NOW = [
  '.###.',
  '#####',
  '#####',
  '#####',
  '.###.',
  '.###.',
  '.###.',
  '..#..',
  '.....',
  '.###.',
  '#####',
  '.###.',
] as const;

function shape(rows: readonly string[], colour: number): Sprite {
  const width = Math.max(0, ...rows.map((row) => row.length));
  return stamp(blank(width, rows.length), rows, colour);
}

/** A box with a dark rim and a pale edge inside it. */
function frame(width: number, height: number, inside: number, edge = CREAM): Sprite {
  const sprite = blank(width, height);
  fill(sprite, 0, 0, width, height, DARK);
  fill(sprite, 1, 1, width - 2, height - 2, edge);
  fill(sprite, 2, 2, width - 4, height - 4, inside);
  return sprite;
}

/** What the reel bar shows at one moment. Positions are shares of the track. */
export interface ReelPicture {
  bar: number;
  barWidth: number;
  /** With a piece bitten out of the bar: how wide it was, and will be again. */
  whole?: number;
  fish: number;
  progress: number;
  inside: boolean;
  /** The fish is out of the water, and `fish` is where it will land. */
  inTheAir?: boolean;
  /** The rod is pulling it in: a frame round the marker for a moment. */
  struck?: boolean;
  /** Something holds it still: the marker is pale. */
  held?: boolean;
  /** With a rod that freezes: how much of the marker is under frost, from 0 to 1. */
  frost?: number;
  /** What creeps over it is light, and not frost. */
  frostIsLight?: boolean;
  /** With a rod that has a beat: the marks that close in on the fish. */
  beat?: BeatMark;
  /** With a rod that puts something on the track. */
  onTrack?: OnTrack;
  /** At a trial: the bar is not to be seen now, and where its right end may not go past. */
  hidden?: boolean;
  limit?: number;
  /** With a rod whose bar stays where it is let go: which way the next press takes it, 1 to the right. */
  next?: number;
  /** What the rod does that one can see. */
  moments?: MomentPicture;
  /** What the rod counts, in a row under the bar. */
  pips?: Pips;
  /** What one of the later ways to fight shows. */
  fight?: FightPicture | undefined;
}

const TO_THE_RIGHT = ['#...', '##..', '###.', '####', '###.', '##..', '#...'];
const TO_THE_LEFT = ['...#', '..##', '.###', '####', '.###', '..##', '...#'];
/** An arrow at the end of the bar towards which the next press takes it. */
function drawNext(
  sprite: Sprite,
  way: number,
  ink: number,
  { left, wide, top }: { left: number; wide: number; top: number },
): void {
  const arrow = shape(way > 0 ? TO_THE_RIGHT : TO_THE_LEFT, ink);
  const x = way > 0 ? left + wide - 3 - arrow.width : left + 3;
  overlay(sprite, arrow, x, top + Math.floor((TRACK_HEIGHT - arrow.height) / 2));
}

/** The ends of a bar that a fish has bitten into: marks of teeth in it, and a thin rail as far as it reached. */
function drawBitten(
  sprite: Sprite,
  { bar, whole = 0 }: ReelPicture,
  { left: from, top, room, tall }: Track,
  { left, wide }: { left: number; wide: number },
): void {
  const all = Math.round(whole * room);
  const start = Math.max(from, from + Math.round((bar - whole / 2) * room));
  const end = Math.min(from + room, start + all);
  for (const y of [top, top + tall - 1]) {
    fill(sprite, start, y, Math.max(0, left - start), 1, CREAM);
    fill(sprite, left + wide, y, Math.max(0, end - left - wide), 1, CREAM);
  }
  for (let y = 1; y < tall - 1; y += 4) {
    fill(sprite, left, top + y, 2, 2, DARK);
    fill(sprite, left + wide - 2, top + y, 2, 2, DARK);
  }
}

/** The reel bar, in its own pixels: a progress meter over the track. `inks`: as the rod in hand colours it. */
export function drawReel(width: number, picture: ReelPicture, inks = PLAIN_INKS): Sprite {
  const { rim, track, rest, mark } = inks;
  const lit = inks.fill;
  const sprite = blank(width, METER_HEIGHT + GAP + TRACK_HEIGHT);

  // Progress: fills from the left. Landed when full, lost when empty.
  overlay(sprite, frame(width, METER_HEIGHT, track, rim), 0, 0);
  const room = width - 4;
  const filled = Math.round(Math.min(1, Math.max(0, picture.progress)) * room);
  fill(sprite, 2, 2, filled, METER_HEIGHT - 4, picture.inside ? lit : mark);

  // The track, the player's bar on it, and the fish.
  const top = METER_HEIGHT + GAP;
  const { fight } = picture;
  overlay(sprite, frame(width, TRACK_HEIGHT, track, (fight && rimOf(fight)) ?? rim), 0, top);
  const lies: Track = { left: 2, top: top + 2, room, tall: TRACK_HEIGHT - 4 };
  const barWide = Math.max(3, Math.round(picture.barWidth * room));
  const barLeft = 2 + Math.round((picture.bar - picture.barWidth / 2) * room);
  const left = Math.min(Math.max(barLeft, 2), 2 + room - barWide);
  const isOn = picture.inside && !picture.hidden;
  if (!picture.hidden) {
    fill(sprite, left, top + 2, barWide, TRACK_HEIGHT - 4, isOn ? lit : rest);
    if (isOn) weaveOver(sprite, inks, left, top + 2, barWide, TRACK_HEIGHT - 4);
    // Bright ends, so the bar's reach reads without colour.
    fill(sprite, left, top + 2, 1, TRACK_HEIGHT - 4, CREAM);
    fill(sprite, left + barWide - 1, top + 2, 1, TRACK_HEIGHT - 4, CREAM);
    if (picture.whole !== undefined) drawBitten(sprite, picture, lies, { left, wide: barWide });
    if (picture.next)
      drawNext(sprite, picture.next, isOn ? DARK : CREAM, { left, wide: barWide, top });
  }
  if (picture.limit !== undefined) {
    // A post that the bar's right end keeps to the left of.
    const post = 2 + Math.round(picture.limit * room);
    fill(sprite, post, top + 1, 3, TRACK_HEIGHT - 2, DARK);
    fill(sprite, post + 1, top + 1, 1, TRACK_HEIGHT - 2, GOLD);
  }

  if (picture.moments) drawMomentsUnder(sprite, picture.moments, lies);
  if (picture.onTrack) drawOnTrack(sprite, picture.onTrack, lies);
  if (fight) drawUnder(sprite, fight, lies, { middle: picture.bar, width: picture.barWidth });
  const plain = isOn ? DARK : mark;
  // On its back, while everything is.
  const rows = picture.moments?.upside === undefined ? inks.fish : [...inks.fish].reverse();
  const isDrawn = fight && drawFish(sprite, fight, lies, { share: picture.fish, ink: plain, rows });
  const fish = shape(picture.inTheAir ? LANDING : rows, picture.held ? CREAM : plain);
  const fishWide = fish.width;
  const centre = 2 + Math.round(Math.min(1, Math.max(0, picture.fish)) * (room - 1));
  const fishLeft = Math.min(Math.max(centre - Math.floor(fishWide / 2), 2), 2 + room - fishWide);
  const fishTop = top + Math.floor((TRACK_HEIGHT - fish.height) / 2);
  if (picture.beat) {
    const track = { left: 2, right: 2 + room, top: top + 2, height: TRACK_HEIGHT - 4 };
    drawBeat(sprite, picture.beat, { left: fishLeft, width: fishWide }, track);
  }
  if (picture.struck) {
    fill(sprite, fishLeft - 1, fishTop - 1, fishWide + 2, fish.height + 2, CREAM);
    fill(sprite, fishLeft, fishTop, fishWide, fish.height, picture.inside ? lit : track);
  }
  const over = (): Sprite => {
    const box = { left: fishLeft, top: fishTop, width: fishWide, height: fish.height };
    if (picture.moments) drawMomentsOver(sprite, picture.moments, lies, box);
    return sprite;
  };
  if (isDrawn) return over();
  if (picture.held) {
    // Pale and with a dark line round it, so that it shows on a pale bar as well. Not over it:
    // that row of the bar stays clear, however a rod dresses it.
    const edge = shape(picture.inTheAir ? LANDING : rows, DARK);
    for (const [x, y] of [
      [-1, 0],
      [1, 0],
      [0, 1],
    ] as const) {
      overlay(sprite, edge, fishLeft + x, fishTop + y);
    }
  }
  overlay(sprite, fish, fishLeft, fishTop);
  if (fight) {
    const box = { left: fishLeft, top: fishTop, width: fishWide, height: fish.height };
    drawAbout(sprite, fight, lies, { ...box, ink: plain });
  }
  const { frost = 0 } = picture;
  if (frost > 0) {
    // It climbs from below, a row at a time, and stands about the fish once it is whole.
    const rows = Math.ceil(frost * fish.height);
    for (let y = fish.height - rows; y < fish.height; y++) {
      for (let x = 0; x < fishWide; x++) {
        if (fish.cells[y * fishWide + x]) {
          fill(
            sprite,
            fishLeft + x,
            fishTop + y,
            1,
            1,
            (x + y) % 3 === 0 ? CREAM : picture.frostIsLight ? GREEN : BLUE,
          );
        }
      }
    }
    if (frost >= 1) {
      for (const [x, y] of [
        [-2, 0],
        [fishWide + 1, 0],
        [-2, fish.height - 1],
        [fishWide + 1, fish.height - 1],
      ] as const) {
        fill(sprite, fishLeft + x, fishTop + y, 1, 1, CREAM);
      }
    }
  }
  return over();
}

/** The cast meter: fills as the button is held. Two ticks mark where to let go for a perfect one. */
export function drawCharge(charge: number, perfect?: { from: number; to: number }): Sprite {
  const sprite = frame(CHARGE_WIDTH, CHARGE_HEIGHT, NAVY);
  const room = CHARGE_WIDTH - 4;
  const filled = Math.round(Math.min(1, Math.max(0, charge)) * room);
  fill(sprite, 2, 2, filled, CHARGE_HEIGHT - 4, charge >= 1 ? GOLD : SHADE);
  if (perfect) {
    const isIn = charge >= perfect.from && charge <= perfect.to;
    const from = 2 + Math.round(perfect.from * room);
    const to = 2 + Math.round(perfect.to * room);
    fill(
      sprite,
      from,
      2,
      to - from,
      CHARGE_HEIGHT - 4,
      isIn ? CREAM : filled > to - 2 ? SHADE : LIFT,
    );
    for (const x of [from - 1, to]) fill(sprite, x, 0, 1, CHARGE_HEIGHT, GOLD);
  }
  return sprite;
}

/** One layer of the kite's gauge: a cloud, a bird, and the sun, from the bottom up. */
const LAYERS = [
  ['...####....', '.########..', '###########', '.#########.'],
  ['##.......##', '..##...##..', '....###....', '.....#.....'],
  ['...#.#.#...', '....###....', '..#######..', '....###....', '...#.#.#...'],
] as const;
const LAYER_WIDE = 19;
/** The whole of the string, in pixels, however many layers it goes through. */
const STRING_TALL = 57;

/**
 * How high a bait hangs from its kite: the layers of air one over another, the
 * one it is in lit, its name beside it, and a mark that climbs and comes down.
 * `ends`: where each layer ends, as shares of the string.
 */
export function drawKite(
  out: number,
  band: number,
  bands: readonly { name: string; end: number }[],
): Sprite {
  const [font] = FONTS;
  const wide = font ? Math.max(...bands.map(({ name }) => measureText(font, name))) : 0;
  const left = 8;
  const sprite = blank(left + LAYER_WIDE + 3 + wide + 4, STRING_TALL + 4);
  const y = (share: number): number => 2 + Math.round((1 - share) * STRING_TALL);
  let from = 0;
  bands.forEach(({ name, end }, i) => {
    const [top, foot] = [y(end), y(from)];
    const isIn = i === band;
    fill(sprite, left, top - 1, LAYER_WIDE, foot - top + 2, DARK);
    fill(sprite, left + 1, top, LAYER_WIDE - 2, foot - top, isIn ? GOLD : CREAM);
    fill(sprite, left + 2, top + 1, LAYER_WIDE - 4, foot - top - 2, isIn ? LIFT : NAVY);
    const picture = shape(LAYERS[i] ?? LAYERS[0], isIn ? GOLD : i === 0 ? CREAM : BLUE);
    const down = top + Math.floor((foot - top - picture.height) / 2);
    overlay(sprite, picture, left + 4, down);
    if (font && isIn) {
      const line = down - 2;
      fill(sprite, left + LAYER_WIDE + 1, line - 2, measureText(font, name) + 4, 12, DARK);
      drawText(sprite, font, name, left + LAYER_WIDE + 3, line, CREAM);
    }
    from = end;
  });
  // The mark, an arrowhead at its side.
  const at = y(Math.min(1, Math.max(0, out)));
  const mark = ['#...', '###.', '####', '###.', '#...'];
  for (const [dx, dy] of [
    [0, 1],
    [2, 1],
    [1, 0],
    [1, 2],
  ] as const) {
    overlay(sprite, shape(mark, DARK), dx + 1, Math.max(0, at - 3 + dy));
  }
  overlay(sprite, shape(mark, out >= 0.98 ? MUTED : GOLD), 2, Math.max(1, at - 2));
  return sprite;
}

const MARK_TALL = 19;

/**
 * How far down a line has run: the depths one under another, darker as they go, the one it
 * is at lit, with its name beside it and the metres under that, and a lead on a line that
 * sinks past them.
 */
export function drawDeep({ out, mark, names, metres, lies, not = [] }: DeepGauge): Sprite {
  const [font] = FONTS;
  const told = `${metres} m`;
  const wide = font ? Math.max(...[...names, '2000 m'].map((name) => measureText(font, name))) : 0;
  const left = 9;
  const tall = names.length * MARK_TALL;
  const sprite = blank(left + LAYER_WIDE + 3 + wide + 4, tall + 5);
  names.forEach((name, i) => {
    const top = 2 + i * MARK_TALL;
    const isAt = i === mark;
    fill(sprite, left, top - 1, LAYER_WIDE, MARK_TALL + 2, DARK);
    fill(sprite, left + 1, top, LAYER_WIDE - 2, MARK_TALL, isAt ? GOLD : CREAM);
    fill(sprite, left + 2, top + 1, LAYER_WIDE - 4, MARK_TALL - 2, isAt ? LIFT : NAVY);
    // As many waves as marks lie over it.
    for (let wave = 0; wave <= i; wave++) {
      const y = top + 5 + wave * 4;
      for (const x of [4, 5, 9, 10, 14]) fill(sprite, left + x, y, 1, 1, isAt ? GOLD : BLUE);
      for (const x of [3, 6, 8, 11, 13]) fill(sprite, left + x, y + 1, 1, 1, isAt ? GOLD : BLUE);
    }
    if (not.includes(i)) {
      // Nothing there: struck through.
      for (let x = 0; x < 9; x++) {
        fill(sprite, left + 4 + x, top + 5 + x, 2, 2, ORANGE);
        fill(sprite, left + 12 - x, top + 5 + x, 2, 2, ORANGE);
      }
    }
    if (lies === i) {
      // A fish lies here.
      const fish = ['..####...#', '.#.#####.#', '##########', '.#######.#', '..####...#'];
      overlay(sprite, shape(fish, DARK), left + 5, top + MARK_TALL - 7);
      overlay(sprite, shape(fish, GOLD), left + 4, top + MARK_TALL - 8);
    }
    if (font && isAt) {
      const width = Math.max(measureText(font, name), measureText(font, told));
      const line = Math.min(top, tall - 17);
      fill(sprite, left + LAYER_WIDE + 1, line - 1, width + 4, 22, DARK);
      drawText(sprite, font, name, left + LAYER_WIDE + 3, line, CREAM);
      drawText(sprite, font, told, left + LAYER_WIDE + 3, line + 10, GOLD);
    }
  });
  // The line down the side, and the lead at its end.
  const at = 2 + Math.round(Math.min(1, Math.max(0, out)) * (tall - 5));
  fill(sprite, 3, 0, 3, at + 1, DARK);
  fill(sprite, 4, 0, 1, at, CREAM);
  const lead = ['.##.', '####', '####', '.##.'];
  for (const [dx, dy] of [
    [0, 1],
    [2, 1],
    [1, 0],
    [1, 2],
  ] as const) {
    overlay(sprite, shape(lead, DARK), dx + 1, at - 1 + dy);
  }
  return overlay(sprite, shape(lead, out >= 1 ? MUTED : GOLD), 2, at);
}

/** The interface's colours, and after them those of the tiers and the rainbow of a Prismatic one. */
const TIER_INKS = PALETTE.length;
const RAINBOW_INKS = TIER_INKS + TIER_IDS.length;
const BITE_PALETTE = [...PALETTE, ...TIER_IDS.map((id) => RARITY_COLORS[id]), ...RAINBOW];

/** The same with how rare the fish is over it: the tier's own sign, and all of it in its colour. */
function drawTold(bright: boolean, rarity: TierId): Sprite {
  const ink = TIER_INKS + TIER_IDS.indexOf(rarity);
  const call = shape(HOOK_NOW, bright ? ink : CREAM);
  const sign = markOf(rarity) ?? blank(0, 0);
  const inks = rarity === 'prismatic' ? RAINBOW_INKS - 1 : ink - 1;
  const both = blank(Math.max(sign.width, call.width), sign.height + 2 + call.height);
  overlay(both, { ...sign, cells: sign.cells.map((cell) => (cell ? cell + inks : 0)) }, 0, 0);
  return overlay(both, call, Math.floor((both.width - call.width) / 2), sign.height + 2);
}

/** A sprite with a dark line all round it, so that it shows over bright water. */
function edged(mark: Sprite): Sprite {
  const sprite = blank(mark.width + 4, mark.height + 4);
  const dark = { ...mark, cells: mark.cells.map((cell) => (cell ? DARK : 0)) };
  for (const [dx, dy] of [
    [1, 2],
    [3, 2],
    [2, 1],
    [2, 3],
  ] as const) {
    overlay(sprite, dark, dx, dy);
  }
  return overlay(sprite, mark, 2, 2);
}

/**
 * The mark that says a fish is on: press now. `plated` lays it on a dark plate, over lava as
 * bright as itself. `rarity` is what the bite told of the fish, from Rare up.
 */
export function drawHookNow(bright: boolean, plated = false, rarity?: TierId): Sprite {
  const mark = rarity ? drawTold(bright, rarity) : shape(HOOK_NOW, bright ? GOLD : CREAM);
  if (plated) {
    const plate = frame(mark.width + 8, mark.height + 8, DARK);
    return overlay(plate, mark, 4, 4);
  }
  return edged(mark);
}

/**
 * What the player watches while fishing, drawn as pixel art. The cast meter
 * and the reel bar share one place on the screen: lower centre on a
 * computer, and above the thumbs on a phone. The mark at the bite stands
 * over the bobber, where the player is already looking.
 */
export class FishingHud {
  readonly element = document.createElement('canvas');
  /** How the rod in hand dresses the reel bar. */
  readonly dress = new BarDress();
  /** The mark at the bite. */
  readonly mark = document.createElement('canvas');
  /** The words under the reel bar. */
  readonly words = document.createElement('div');
  private pixel = 3;
  private devicePixelRatio = 1;
  private screenWidth = 0;
  /** What is drawn now, so a frame that changes nothing costs nothing. */
  private drawn = '';
  private markBright: boolean | undefined;
  private markPlated = false;
  private markRarity: TierId | undefined;
  /** The bite mark stays lit instead of blinking, for players who want less flashing. */
  get steady(): boolean {
    return this.dress.calm;
  }

  set steady(calm: boolean) {
    this.dress.calm = calm;
  }

  constructor() {
    this.element.id = 'fishing';
    this.element.hidden = true;
    this.mark.id = 'hook-now';
    this.mark.hidden = true;
    this.words.id = 'fight-words';
    this.words.hidden = true;
  }

  setScreen(width: number, pixel: number, devicePixelRatio: number): void {
    this.screenWidth = width;
    this.pixel = pixel;
    this.devicePixelRatio = devicePixelRatio;
    this.drawn = '';
    this.markBright = undefined;
  }

  /** The reel bar's width in interface pixels on this screen. */
  get reelWidth(): number {
    const screenWide = Math.floor((this.screenWidth * this.devicePixelRatio) / this.pixel);
    return Math.max(40, Math.min(REEL_WIDEST, screenWide - SCREEN_MARGIN * 2));
  }

  showCharge(charge: number, perfect?: { from: number; to: number }): void {
    const filled = Math.round(charge * (CHARGE_WIDTH - 4));
    this.element.classList.remove('kite', 'deep');
    const isIn = perfect && charge >= perfect.from && charge <= perfect.to;
    this.show(`charge ${filled} ${charge >= 1} ${isIn}`, () => drawCharge(charge, perfect));
  }

  /** The gauge of a kite, in place of the cast meter. */
  showKite(out: number, band: number, bands: readonly { name: string; end: number }[]): void {
    const step = Math.round(out * STRING_TALL);
    // At the player's side, where neither thumb nor kite is.
    this.element.classList.remove('deep');
    this.element.classList.add('kite');
    this.show(`kite ${step} ${band}`, () => drawKite(step / STRING_TALL, band, bands));
  }

  /** The gauge of a line that is let down, in the same place. */
  showDeep(gauge: DeepGauge): void {
    const steps = gauge.names.length * MARK_TALL;
    const step = Math.round(gauge.out * steps);
    this.element.classList.add('kite', 'deep');
    const known = `${gauge.lies} ${gauge.not?.join()}`;
    this.show(`deep ${step} ${gauge.mark} ${steps} ${known}`, () => drawDeep(gauge));
  }

  /**
   * Shows the mark at the bite with its foot at a point on the screen, in
   * screen points. It blinks, so `seconds` counts from the bite. `plated`: it lies over lava.
   * `rarity`: what the bite told of the fish.
   */
  showHookNow(seconds: number, x: number, y: number, plated = false, rarity?: TierId): void {
    const bright = this.steady || Math.floor(seconds * 6) % 2 === 0;
    const isNew = plated !== this.markPlated || rarity !== this.markRarity;
    if (bright !== this.markBright || isNew) {
      this.markBright = bright;
      this.markPlated = plated;
      this.markRarity = rarity;
      const mark = drawHookNow(bright, plated, rarity);
      paint(this.mark, mark, BITE_PALETTE, this.pixel, this.devicePixelRatio);
    }
    // On whole screen pixels, so the mark's own pixels stay square.
    const snap = (points: number): number =>
      Math.round(points * this.devicePixelRatio) / this.devicePixelRatio;
    const wide = this.mark.width / this.devicePixelRatio;
    const tall = this.mark.height / this.devicePixelRatio;
    this.mark.style.transform = `translate(${snap(x - wide / 2)}px, ${snap(y - tall)}px)`;
    this.mark.hidden = false;
  }

  hideHookNow(): void {
    this.mark.hidden = true;
  }

  /** `seconds` runs on, for an ornament that moves. */
  showReel(picture: ReelPicture, seconds = 0): void {
    const { bar } = this.dress;
    const crest = this.dress.picture(seconds);
    const width = this.reelWidth;
    this.element.classList.remove('kite', 'deep');
    const room = width - 4;
    const key = [
      'reel',
      this.dress.key(seconds),
      width,
      Math.round(picture.bar * room),
      Math.round(picture.barWidth * room),
      picture.whole ?? '',
      Math.round(picture.fish * room),
      Math.round(picture.progress * room),
      picture.inside,
      picture.inTheAir === true,
      picture.struck === true,
      picture.held === true,
      picture.hidden === true,
      picture.limit,
      Math.ceil((picture.frost ?? 0) * TRACK_HEIGHT),
      picture.beat ? `${picture.beat.apart}${picture.beat.isNow}` : '',
      picture.next ?? '',
      picture.onTrack ? JSON.stringify(picture.onTrack) : '',
      picture.moments ? JSON.stringify(picture.moments) : '',
      picture.pips ? `${picture.pips.lit}/${picture.pips.of}` : '',
      pictureKey(picture.fight, room),
    ].join(' ');
    this.show(key, () => {
      const core = drawReel(width, picture, inksOf(bar));
      const whole = bar ? dressed(core, bar, crest) : core;
      return picture.pips ? withPips(whole, picture.pips) : whole;
    });
    // The row lies under where the bar ends, so that the bar stays in its place.
    const under = picture.pips ? PIPS_TALL : 0;
    this.dress.hang(this.element, this.pixel, this.devicePixelRatio, under);
  }

  /** A line under the bar: what the fish is up to, and what slows the bar. It stays a moment, to be read. */
  say(words: string | undefined, seconds: number): void {
    if (words !== undefined) {
      // Never faster than it can be read, unless it is of something else than a moment ago.
      if (words !== this.said && seconds < this.saidUntil - WORDS_STAY + WORDS_LEAST) return;
      this.saidUntil = seconds + WORDS_STAY;
    } else if (seconds < this.saidUntil) return;
    if (words === this.said) return;
    this.said = words;
    this.words.textContent = words ?? '';
    this.words.hidden = words === undefined;
  }

  private said: string | undefined;
  private saidUntil = 0;

  hide(): void {
    if (this.said !== undefined) {
      this.said = undefined;
      this.saidUntil = 0;
      this.words.hidden = true;
    }
    if (this.element.hidden) return;
    this.element.hidden = true;
    this.drawn = '';
  }

  private show(key: string, draw: () => Sprite): void {
    this.element.hidden = false;
    if (key === this.drawn) return;
    this.drawn = key;
    // The cast meter and the kite's gauge, which share the canvas, wear nothing.
    this.element.style.marginBottom = '';
    this.element.classList.remove('dressed');
    paint(this.element, draw(), REEL_PALETTE, this.pixel, this.devicePixelRatio);
  }
}
