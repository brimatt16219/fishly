import * as THREE from 'three/webgpu';

/**
 * The guided first catch on screen: a goal line at the top, with a button to
 * skip the guide for good, and a marker that bobs over the place to go next.
 * When that place is out of view the marker waits at the edge of the screen,
 * pointing towards it. The room decides the step; this only shows it.
 */

/** Space kept between the marker and the screen's edge, in CSS pixels. */
const EDGE = 28;
/** How far the marker bobs, in whole CSS pixels, and how often, in seconds. */
const BOB = 3;
const BOB_SECONDS = 1.2;

export class GuideBar {
  readonly element = document.createElement('div');
  readonly marker = document.createElement('div');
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
    this.skip.textContent = 'Skip';
    // Skipping ends the guide for good, so it asks once.
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.textContent = 'Skip';
    const no = document.createElement('button');
    no.type = 'button';
    no.textContent = 'Keep';
    this.sure.className = 'sure';
    this.sure.hidden = true;
    this.sure.append('Skip the guide for good?', yes, no);
    this.skip.addEventListener('click', () => this.asking(true));
    no.addEventListener('click', () => this.asking(false));
    yes.addEventListener('click', () => {
      this.asking(false);
      skipped();
    });
    this.element.append(this.text, this.skip, this.sure);
    this.marker.id = 'marker';
    this.marker.hidden = true;
    this.marker.setAttribute('aria-hidden', 'true');
  }

  private asking(on: boolean): void {
    this.sure.hidden = !on;
    this.text.hidden = on;
    this.skip.hidden = on;
  }

  /** Shows a goal, or nothing once the guide is over. */
  goal(line: string | undefined): void {
    if (line === this.shown) return;
    this.shown = line;
    if (line === undefined) {
      this.asking(false);
      if (performance.now() >= this.doneUntil) this.element.hidden = true;
      return;
    }
    this.doneUntil = 0;
    this.element.classList.remove('done');
    this.text.textContent = line;
    this.skip.hidden = !this.sure.hidden;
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
   * there is nowhere to go. `now` is in seconds, for the bob.
   */
  update(
    target: THREE.Vector3 | undefined,
    now: number,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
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
    const left = box.left + EDGE;
    const right = box.right - EDGE;
    const top = box.top + EDGE * 2;
    const bottom = box.bottom - EDGE;
    const inside = x >= left && x <= right && y >= top && y <= bottom;
    let placed: { x: number; y: number; turn: number };
    if (inside) {
      const bob = Math.round(Math.sin((now / BOB_SECONDS) * Math.PI * 2) * BOB);
      placed = { x, y: y + bob, turn: 0 };
    } else {
      // Out of view: on the edge, along the line from the middle of the screen.
      const midX = (box.left + box.right) / 2;
      const midY = (box.top + box.bottom) / 2;
      const dx = x - midX;
      const dy = y - midY;
      const scale = Math.min(
        dx === 0 ? Number.POSITIVE_INFINITY : (dx > 0 ? right - midX : left - midX) / dx,
        dy === 0 ? Number.POSITIVE_INFINITY : (dy > 0 ? bottom - midY : top - midY) / dy,
      );
      // The arrow points down when still; turn it towards the place.
      placed = { x: midX + dx * scale, y: midY + dy * scale, turn: Math.atan2(-dx, dy) };
    }
    this.marker.hidden = false;
    this.marker.classList.toggle('edge', !inside);
    // Over the place its tip touches it; at the edge its middle sits on the edge.
    const anchor = inside ? '-50%, -100%' : '-50%, -50%';
    this.marker.style.transform = `translate(${Math.round(placed.x)}px, ${Math.round(placed.y)}px) translate(${anchor}) rotate(${placed.turn.toFixed(3)}rad)`;
  }
}
