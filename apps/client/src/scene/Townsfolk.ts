import type { Townsperson } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/**
 * The townsfolk standing about the island. Each stands in one spot, as the
 * game data places them, and turns their head to look at the player when
 * they come near, with a greeting in a bubble over their head for a few
 * seconds. Talking to them is a place to use, like the notice board: the
 * page shows their lines, and the room is never asked, as nothing of value
 * is decided.
 */

/**
 * Height of the neck above the feet, where the head hangs, as
 * tools/models/townsfolk.py builds them: the players' own proportions, and
 * the child's shorter body.
 */
const NECK = 1.26;
const NECKS: Readonly<Record<string, number>> = { pip: 0.84 };
/** How far a head turns from the way the body faces, either way, in radians. */
const MOST_TURN = (70 * Math.PI) / 180;
/** How quickly a head turns: the share of the way it closes in a second. */
const TURN_RATE = 5;
/** Seconds a greeting stays over a townsperson's head. */
const GREETING_SECONDS = 8;
/** How high over the neck the name tag sits. */
const TAG_ABOVE_NECK = 0.85;

interface Standing {
  person: Townsperson;
  body: THREE.Group;
  head: THREE.Group;
  /** Where the tag hangs from, in the world. */
  tagAt: THREE.Vector3;
  tag: HTMLDivElement;
  bubble: HTMLDivElement;
  /** Whether the player was near last frame, so a greeting starts on arrival only. */
  near: boolean;
  /** When the greeting goes, in page seconds. */
  greetUntil: number;
}

export class Townsfolk {
  readonly group = new THREE.Group();
  private readonly standing: Standing[] = [];
  private readonly point = new THREE.Vector3();

  constructor(
    models: ModelLibrary,
    people: readonly Townsperson[],
    private readonly greetReach: number,
    /** The layer of name tags, drawn by the page over the game. */
    names: HTMLElement,
  ) {
    this.group.name = 'townsfolk';
    for (const person of people) {
      const body = models.spawn(`townsfolk-${person.id}`);
      const head = models.spawn(`townsfolk-${person.id}-head`);
      const neck = NECKS[person.id] ?? NECK;
      head.position.y = neck;
      body.add(head);
      body.position.set(person.x, person.y, person.z);
      body.rotation.y = (person.turn * Math.PI) / 180;
      this.group.add(body);
      const tag = document.createElement('div');
      tag.className = 'name-tag townsperson';
      tag.hidden = true;
      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.textContent = person.greeting;
      const name = document.createElement('div');
      name.textContent = person.name;
      tag.append(bubble, name);
      names.append(tag);
      this.standing.push({
        person,
        body,
        head,
        tagAt: new THREE.Vector3(person.x, person.y + neck + TAG_ABOVE_NECK, person.z),
        tag,
        bubble,
        near: false,
        greetUntil: 0,
      });
    }
  }

  /** Who the player stands near enough to be greeted by, for tests. */
  get nearby(): string[] {
    return this.standing.filter((one) => one.near).map((one) => one.person.id);
  }

  /** Which way each head looks, relative to its body, in degrees: for tests. */
  get looks(): Record<string, number> {
    return Object.fromEntries(
      this.standing.map((one) => [one.person.id, (one.head.rotation.y * 180) / Math.PI]),
    );
  }

  /**
   * Turns heads towards the player and shows greetings. `player` is where
   * the player stands, or undefined when they are not on this island.
   */
  update(
    delta: number,
    now: number,
    player: THREE.Vector3 | undefined,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
    const box = canvas.getBoundingClientRect();
    const ease = 1 - Math.exp(-TURN_RATE * delta);
    for (const one of this.standing) {
      const dx = player ? player.x - one.person.x : 0;
      const dz = player ? player.z - one.person.z : 0;
      const near = player !== undefined && Math.hypot(dx, dz) <= this.greetReach;
      if (near && !one.near) one.greetUntil = now + GREETING_SECONDS;
      one.near = near;

      // Look at the player, as far as a neck turns; otherwise straight ahead.
      let target = 0;
      if (near) {
        const away = Math.atan2(dx, dz) - one.body.rotation.y;
        const wrapped = Math.atan2(Math.sin(away), Math.cos(away));
        target = Math.max(-MOST_TURN, Math.min(MOST_TURN, wrapped));
      }
      one.head.rotation.y += (target - one.head.rotation.y) * ease;

      // The name and greeting, while near.
      const greeting = now < one.greetUntil;
      one.bubble.hidden = !greeting;
      if (!near) {
        if (!one.tag.hidden) one.tag.hidden = true;
        continue;
      }
      this.point.copy(one.tagAt).project(camera);
      const seen =
        Math.abs(this.point.x) < 1.05 && Math.abs(this.point.y) < 1.05 && this.point.z < 1;
      one.tag.hidden = !seen;
      if (!seen) continue;
      const x = Math.round(box.left + (this.point.x * 0.5 + 0.5) * box.width);
      const y = Math.round(box.top + (0.5 - this.point.y * 0.5) * box.height);
      one.tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    }
  }
}
