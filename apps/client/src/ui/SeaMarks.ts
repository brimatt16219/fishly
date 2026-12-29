import { DAWDLER, LANTERN_DRIFT, RAFTMARKET, type SeaRules, SWALLOW } from '@fishly/content';
import { bearings } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { Arrow, smallArrow, wayOf } from './arrows';
import { type Frame, toEdge, within } from './edge';

/** Places farther off than this are left to the chart. Home is always shown. */
const MOST_AWAY = 450;
/** With a shore this near the boat has arrived, and arrows would only hide the landing. */
const IN_VIEW = 15;
/** Something out at sea to be pointed to, and how far its edge is. */
export interface SeaMark {
  name: string;
  x: number;
  z: number;
  away: number;
  /** Said before all that is only near: something great, or where the player is being led. */
  first?: boolean;
}

/** What a small screen has room for: what matters first, then what is nearest. */
export const SMALL_SCREEN_MARKS = 3;
export const inOrder = (marks: readonly SeaMark[]): SeaMark[] =>
  [...marks].sort((a, b) => Number(b.first ?? false) - Number(a.first ?? false) || a.away - b.away);

/** A place needs no arrow once this much of it past its edge is in the picture, in metres. */
const SHOWS = 6;

/** The arrow's box, in CSS pixels, and the least gap left between two marks. */
const ARROW = 30;
const GAP = 4;

/**
 * The places a boat's crew are pointed to: the nearest `count` of them,
 * nearest first. Home is always among them, however far it is, and so is the
 * place the player's map leads to, by its id: of an island with several, that one
 * of them. Alongside a place there are none.
 */
export function placesAhead(
  sea: SeaRules,
  x: number,
  z: number,
  count: number,
  wanted?: string,
): SeaMark[] {
  const all = bearings(sea, x, z, Number.POSITIVE_INFINITY);
  // The place a boat is right at is left out of the bearings, so one fewer means arrived.
  if (all.length < sea.places.length || all.some(({ away }) => away <= IN_VIEW)) return [];
  const [home] = sea.places;
  const district = sea.districts.find(({ id }) => id === wanted);
  const led = district?.of ?? wanted;
  const musts = all.filter(({ place }) => place === home || place.id === led);
  const others = all.filter((entry) => !musts.includes(entry) && entry.away <= MOST_AWAY);
  const shown = [...musts, ...others.slice(0, Math.max(0, count - musts.length))];
  return shown
    .sort((a, b) => a.away - b.away)
    .map(({ place, away }) => ({
      ...(district && place.id === led
        ? {
            name: district.name,
            x: district.x,
            z: district.z,
            away: Math.hypot(district.x - x, district.z - z) - district.radius,
          }
        : { name: place.name, x: place.x, z: place.z, away }),
      ...(place.id === led && { first: true }),
    }));
}

/** The Dawdler is pointed to this far off by whoever has been on it; from farther only if a quest leads there. */
const WALKER_AWAY = 320;

/**
 * The place that walks, for a boat's crew: by its name once the player has
 * been on it, and before that by the gulls that go about with it, seen from
 * less far. With it in view there is nothing to point to.
 */
export function walkerAhead(
  middle: number,
  { x, z }: { x: number; z: number },
  isKnown: boolean,
  isWanted: boolean,
): SeaMark[] {
  const away = middle - DAWDLER.radius;
  if (away <= IN_VIEW) return [];
  if (isKnown && (isWanted || away <= WALKER_AWAY)) return [{ name: DAWDLER.name, x, z, away }];
  return !isKnown && away <= DAWDLER.gulls ? [{ name: 'Gulls', x, z, away }] : [];
}

/** Raftmarket is pointed to this far off by everybody: the notice board says where it is. */
const RAFTS_AWAY = 260;

/** The rafts, for a boat's crew, from farther off if a quest leads there. */
export function raftsAhead(
  middle: number,
  { x, z }: { x: number; z: number },
  isWanted: boolean,
): SeaMark[] {
  const away = middle - RAFTMARKET.radius;
  if (away <= IN_VIEW || (!isWanted && away > RAFTS_AWAY)) return [];
  return [{ name: RAFTMARKET.name, x, z, away }];
}

/** The Lantern Drift, for a boat's crew: its lights are seen from far off. */
export function driftAhead(
  middle: number,
  { x, z }: { x: number; z: number },
  isKnown: boolean,
  isWanted: boolean,
): SeaMark[] {
  const away = middle - LANTERN_DRIFT.radius;
  if (away <= IN_VIEW || (!isWanted && away > RAFTS_AWAY)) return [];
  return [{ name: isKnown ? LANTERN_DRIFT.name : LANTERN_DRIFT.rumour, x, z, away }];
}

/** From how far the Swallow is pointed to while she is up: by whoever has been in her, and by the breath of her alone. */
const WHALE_AWAY = 300;
const BLOWS_AWAY = 130;

/** The whale with the inn in her, for a boat's crew, while she shows. */
export function whaleAhead(
  middle: number,
  { x, z }: { x: number; z: number },
  isKnown: boolean,
): SeaMark[] {
  const away = middle - SWALLOW.radius;
  if (away <= IN_VIEW || away > (isKnown ? WHALE_AWAY : BLOWS_AWAY)) return [];
  return [{ name: isKnown ? SWALLOW.name : 'A whale blows', x, z, away }];
}

/** A distance as a mark says it, in tens of metres so that it does not flicker. */
export const metresAway = (away: number): string => `${Math.max(1, Math.round(away / 10)) * 10} m`;

interface Mark {
  element: HTMLElement;
  arrow: Arrow;
  name: HTMLElement;
  away: HTMLElement;
  width: number;
  height: number;
  text: string;
}

/**
 * Arrows at the edge of the screen while aboard a boat, each with the name of
 * a place out of view and how far its shore is.
 */
export class SeaMarks {
  readonly element = document.createElement('div');
  private readonly marks: Mark[] = [];
  private readonly point = new THREE.Vector3();

  constructor() {
    this.element.id = 'sea-marks';
    this.element.hidden = true;
  }

  /**
   * Shows the places given, kept inside `frame`, or none. One whose shore is
   * in view, seen `from` the player, has no arrow: it would only lie over it.
   * No more than `most` of them, and none over the player or what is `taken`: the guide's marker and the small map.
   */
  update(
    places: readonly SeaMark[],
    from: { x: number; z: number },
    camera: THREE.Camera,
    canvas: DOMRect,
    frame: Frame,
    most = Number.POSITIVE_INFINITY,
    taken: readonly Frame[] = [],
  ): void {
    const picture = {
      left: canvas.left,
      right: canvas.right,
      top: canvas.top,
      bottom: canvas.bottom,
    };
    this.element.hidden = places.length === 0;
    const middle = (canvas.left + canvas.right) / 2;
    const centre = (canvas.top + canvas.bottom) / 2;
    // The player's own boat counts as a mark that is there already.
    const player = roundPlayer(middle, centre);
    const placed: Frame[] = [player, ...taken];
    let used = 0;
    for (const { name, x: seaX, z: seaZ, away } of most < places.length
      ? inOrder(places)
      : places) {
      if (used >= most) break;
      const onScreen = (spotX: number, spotZ: number): { x: number; y: number } => {
        this.point.set(spotX, 0, spotZ).project(camera);
        return {
          x: canvas.left + (this.point.x * 0.5 + 0.5) * canvas.width,
          y: canvas.top + (0.5 - this.point.y * 0.5) * canvas.height,
        };
      };
      const shore = shoreOf(from, { x: seaX, z: seaZ, away });
      const seen = onScreen(shore.x, shore.z);
      const { x, y } = onScreen(seaX, seaZ);
      if (within(picture, x, y) || within(picture, seen.x, seen.y)) continue;
      const mark = this.markAt(used);
      used += 1;
      this.write(mark, name, metresAway(away));
      const edge = toEdge(frame, x, y);
      const box = boxAt(frame, edge.x, edge.y, mark.width, mark.height);
      const clear = besidePlayer(box, frame, middle, centre);
      const spot = clearOf(placed, clear, frame);
      if (used > 1 && overlaps(spot, player)) {
        // No room is left for it, and it matters less than those that have theirs.
        used -= 1;
        continue;
      }
      placed.push(spot);
      // The arrow stands on the side nearer the screen's edge.
      mark.element.classList.toggle('from-right', edge.x > middle);
      mark.element.style.transform = `translate(${Math.round(spot.left)}px, ${Math.round(spot.top)}px)`;
      mark.arrow.point(wayOf(x - edge.x, y - edge.y));
    }
    this.marks.forEach((mark, index) => {
      if (mark.element.hidden !== index >= used) mark.element.hidden = index >= used;
    });
  }

  private markAt(index: number): Mark {
    const made = this.marks[index];
    if (made) {
      made.element.hidden = false;
      return made;
    }
    const element = document.createElement('div');
    const arrow = new Arrow(smallArrow);
    // Before the mark is measured: it is as large whichever way it points.
    arrow.point(0);
    arrow.canvas.className = 'arrow';
    const words = document.createElement('span');
    const name = document.createElement('b');
    const away = document.createElement('span');
    words.append(name, away);
    element.append(arrow.canvas, words);
    this.element.append(element);
    const mark: Mark = { element, arrow, name, away, width: 0, height: 0, text: '' };
    this.marks.push(mark);
    return mark;
  }

  /** Measured only when the words change, as measuring makes the browser lay the page out. */
  private write(mark: Mark, name: string, away: string): void {
    const text = `${name} ${away}`;
    if (mark.text === text && mark.width > 0) return;
    mark.text = text;
    mark.name.textContent = name;
    mark.away.textContent = away;
    mark.width = mark.element.offsetWidth;
    mark.height = mark.element.offsetHeight || ARROW;
  }
}

/** Where a place begins to show, on the straight way to its middle. */
export function shoreOf(
  from: { x: number; z: number },
  { x, z, away }: Pick<SeaMark, 'x' | 'z' | 'away'>,
): { x: number; z: number } {
  const far = Math.hypot(x - from.x, z - from.z);
  const share = far > 0 ? Math.min(1, (away + SHOWS) / far) : 1;
  return { x: from.x + (x - from.x) * share, z: from.z + (z - from.z) * share };
}

/** A box of a size round a spot, moved so that it lies inside the frame. */
function boxAt(frame: Frame, x: number, y: number, width: number, height: number): Frame {
  const left = Math.max(frame.left, Math.min(frame.right - width, x - width / 2));
  const top = Math.max(frame.top, Math.min(frame.bottom - height, y - height / 2));
  return { left, right: left + width, top, bottom: top + height };
}

/** Room kept round the player, who is in the middle of the screen, for them and a small boat. */
const PLAYER = { aside: 56, above: 60, below: 48 };

const roundPlayer = (x: number, y: number): Frame => ({
  left: x - PLAYER.aside,
  right: x + PLAYER.aside,
  top: y - PLAYER.above,
  bottom: y + PLAYER.below,
});
const overlaps = (box: Frame, other: Frame): boolean =>
  box.left < other.right &&
  box.right > other.left &&
  box.top < other.bottom &&
  box.bottom > other.top;

/**
 * The box moved to the side of the frame it leans to if it would lie over the
 * player, as one below them can on a phone. The middle of the screen is `x, y`.
 */
export function besidePlayer(box: Frame, frame: Frame, x: number, y: number): Frame {
  if (!overlaps(box, roundPlayer(x, y))) return box;
  const width = box.right - box.left;
  const left = box.left + width / 2 < x ? frame.left : frame.right - width;
  return { ...box, left, right: left + width };
}

/** The box moved up or down, whichever has room, until it lies over none of those placed. */
export function clearOf(placed: readonly Frame[], box: Frame, frame: Frame): Frame {
  const height = box.bottom - box.top;
  const over = (top: number): Frame | undefined =>
    placed.find(
      (other) =>
        box.left < other.right &&
        box.right > other.left &&
        top < other.bottom + GAP &&
        top + height > other.top - GAP,
    );
  const slide = (step: 1 | -1): number | undefined => {
    let { top } = box;
    for (let other = over(top); other; other = over(top)) {
      top = step > 0 ? other.bottom + GAP : other.top - GAP - height;
    }
    return top >= frame.top && top + height <= frame.bottom ? top : undefined;
  };
  const tops = [slide(1), slide(-1)].filter((top) => top !== undefined);
  const [top = box.top] = tops.sort((a, b) => Math.abs(a - box.top) - Math.abs(b - box.top));
  return { ...box, top, bottom: top + height };
}
