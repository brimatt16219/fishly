import { DAWDLER, RAFTMARKET, type SeaRules } from '@fishly/content';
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
}

/** The arrow's box, in CSS pixels, and the least gap left between two marks. */
const ARROW = 30;
const GAP = 4;

/**
 * The places a boat's crew are pointed to: the nearest `count` of them,
 * nearest first. Home is always among them, however far it is, and so is the
 * place the player's map leads to, by its id. Alongside a place there are none.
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
  const musts = all.filter(({ place }) => place === home || place.id === wanted);
  const others = all.filter((entry) => !musts.includes(entry) && entry.away <= MOST_AWAY);
  const shown = [...musts, ...others.slice(0, Math.max(0, count - musts.length))];
  return shown
    .sort((a, b) => a.away - b.away)
    .map(({ place, away }) => ({ name: place.name, x: place.x, z: place.z, away }));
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

  /** Shows the places given, kept inside `frame`, or none. One whose middle is in view has no arrow. */
  update(places: readonly SeaMark[], camera: THREE.Camera, canvas: DOMRect, frame: Frame): void {
    this.element.hidden = places.length === 0;
    const placed: Frame[] = [];
    let used = 0;
    for (const { name, x: seaX, z: seaZ, away } of places) {
      this.point.set(seaX, 0, seaZ).project(camera);
      const x = canvas.left + (this.point.x * 0.5 + 0.5) * canvas.width;
      const y = canvas.top + (0.5 - this.point.y * 0.5) * canvas.height;
      if (
        within(
          { left: canvas.left, right: canvas.right, top: canvas.top, bottom: canvas.bottom },
          x,
          y,
        )
      ) {
        continue;
      }
      const mark = this.markAt(used);
      used += 1;
      this.write(mark, name, metresAway(away));
      const edge = toEdge(frame, x, y);
      const middle = (canvas.left + canvas.right) / 2;
      const box = boxAt(frame, edge.x, edge.y, mark.width, mark.height);
      const seen = besidePlayer(box, frame, middle, (canvas.top + canvas.bottom) / 2);
      const spot = clearOf(placed, seen, frame);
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

/** A box of a size round a spot, moved so that it lies inside the frame. */
function boxAt(frame: Frame, x: number, y: number, width: number, height: number): Frame {
  const left = Math.max(frame.left, Math.min(frame.right - width, x - width / 2));
  const top = Math.max(frame.top, Math.min(frame.bottom - height, y - height / 2));
  return { left, right: left + width, top, bottom: top + height };
}

/** Room kept round the player, who is in the middle of the screen, for them and a small boat. */
const PLAYER = { aside: 56, above: 60, below: 48 };

/**
 * The box moved to the side of the frame it leans to if it would lie over the
 * player, as one below them can on a phone. The middle of the screen is `x, y`.
 */
export function besidePlayer(box: Frame, frame: Frame, x: number, y: number): Frame {
  const over =
    box.left < x + PLAYER.aside &&
    box.right > x - PLAYER.aside &&
    box.top < y + PLAYER.below &&
    box.bottom > y - PLAYER.above;
  if (!over) return box;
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
