import { OPENING } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { Arrow, largeArrow, stepOf, wayOf } from './arrows';
import { type Frame, toEdge, within } from './edge';

/**
 * The guided first catch on screen: a goal line at the top, with a button to
 * skip the guide for good, and a marker that bobs over the place to go next.
 * When that place is out of view the marker waits at the edge of the screen,
 * pointing towards it. The room decides the step; this only shows it.
 */

/** Space kept between the marker and the screen's edge, in CSS pixels. */
const EDGE = 28;
/** The marker hops back from where it points and down again, by whole pixels of its own. */
const HOP = [0, 0, 1, 2, 2, 1];
const HOP_SECONDS = 1.2;
const HOP_ROOM = Math.max(...HOP);

/** What skips it: also asked in so many words of whoever has another character. */
const KNOWS = OPENING.knows.skip;

export class GuideBar {
  readonly element = document.createElement('div');
  readonly marker: HTMLCanvasElement;
  /** Where the marker lies with room for its hops, for signs to keep clear of. */
  lies: Frame | undefined;
  private readonly arrow = new Arrow(largeArrow);
  private readonly text = document.createElement('span');
  private readonly skip = document.createElement('button');
  private readonly sure = document.createElement('span');
  private readonly point = new THREE.Vector3();
  private shown: string | undefined;
  private doneUntil = 0;

  constructor(skipped: () => void) {
    this.element.id = 'goal';
    this.element.hidden = true;
    this.text.className = 'text';
    this.skip.type = 'button';
    this.skip.className = 'skip';
    this.skip.textContent = KNOWS;
    // Skipping ends the guide for good, so it asks once.
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.textContent = 'Yes';
    const no = document.createElement('button');
    no.type = 'button';
    no.textContent = 'No';
    this.sure.className = 'sure';
    this.sure.hidden = true;
    this.sure.append('Do without the guide?', yes, no);
    this.skip.addEventListener('click', () => this.asking(true));
    no.addEventListener('click', () => this.asking(false));
    yes.addEventListener('click', () => {
      this.asking(false);
      skipped();
    });
    this.element.append(this.text, this.skip, this.sure);
    this.marker = this.arrow.canvas;
    this.marker.id = 'marker';
    this.marker.hidden = true;
  }

  private asking(on: boolean): void {
    this.sure.hidden = !on;
    this.text.hidden = on;
    this.skip.hidden = on;
  }

  /** Shows a goal, or nothing. Only the guide's own can be skipped. */
  goal(line: string | undefined, skippable = true): void {
    if (line === this.shown) return;
    this.shown = line;
    if (line === undefined) {
      this.asking(false);
      if (performance.now() >= this.doneUntil) this.element.hidden = true;
      return;
    }
    this.doneUntil = 0;
    // The question is about the guide's own line, and goes with it.
    if (!skippable) this.asking(false);
    this.element.classList.remove('done');
    this.text.textContent = line;
    this.skip.hidden = !skippable || !this.sure.hidden;
    this.element.classList.toggle('told', !skippable);
    this.element.hidden = false;
  }

  /** A line for a few seconds once the guide is finished, with nothing to skip. */
  finished(line: string, seconds: number): void {
    this.shown = undefined;
    this.asking(false);
    this.text.textContent = line;
    this.skip.hidden = true;
    this.element.classList.add('done');
    this.element.hidden = false;
    this.doneUntil = performance.now() + seconds * 1000;
  }

  /**
   * Places the marker over `target`, a point in the world, or hides it when
   * there is nowhere to go. `now` is in seconds, for the bob, and `under` is
   * how far down the screen the panel and the buttons at its top reach: the
   * marker keeps below them, and above `over`, where what is told low begins.
   */
  update(
    target: THREE.Vector3 | undefined,
    now: number,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
    under: number,
    over: number,
    /** The small map, which it keeps below. */
    taken?: Frame,
  ): void {
    this.lies = undefined;
    if (this.doneUntil > 0 && performance.now() >= this.doneUntil && this.shown === undefined) {
      this.doneUntil = 0;
      this.element.hidden = true;
    }
    if (!target) {
      if (!this.marker.hidden) this.marker.hidden = true;
      return;
    }
    const box = canvas.getBoundingClientRect();
    this.point.copy(target).project(camera);
    const x = box.left + (this.point.x * 0.5 + 0.5) * box.width;
    const y = box.top + (0.5 - this.point.y * 0.5) * box.height;
    // Told so much that it reaches high up, it may lie over the marker.
    const low = Math.max(over, box.top + box.height / 2);
    const frame = {
      left: box.left + EDGE,
      right: box.right - EDGE,
      top: Math.max(box.top, under) + EDGE,
      bottom: Math.min(box.bottom, low) - EDGE,
    };
    const inside = within(frame, x, y) && !(taken && within(taken, x, y));
    // Out of view: on the edge, along the line from the middle of the screen.
    const spot = inside ? { x, y } : toEdge(frame, x, y);
    if (
      !inside &&
      taken &&
      within({ ...taken, left: taken.left - EDGE, bottom: taken.bottom + EDGE }, spot.x, spot.y)
    ) {
      spot.y = taken.bottom + EDGE;
    }
    const way = inside ? 0 : wayOf(x - spot.x, y - spot.y);
    this.arrow.point(way);
    this.marker.hidden = false;
    const { pixel } = this.arrow;
    const hop = (HOP[Math.floor((now / HOP_SECONDS) * HOP.length) % HOP.length] ?? 0) * pixel;
    const { right, down } = stepOf(way);
    const { offsetWidth: width, offsetHeight: height } = this.marker;
    const left = spot.x - width / 2 - right * hop;
    // Over the place its tip touches it; at the edge its middle sits on the edge.
    const top = spot.y - (inside ? height : height / 2) - down * hop;
    this.marker.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    const room = HOP_ROOM * pixel;
    const rests = spot.y - (inside ? height : height / 2);
    this.lies = {
      left: spot.x - width / 2 - room,
      right: spot.x + width / 2 + room,
      top: rests - room,
      bottom: rests + height + room,
    };
  }
}
