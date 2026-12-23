import { FISH, GUILDS, VARIANTS } from '@fishly/content';
import { fishName, type StatueView } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { formatWeight } from '../fishing/format';
import { number } from '../ui/guildWords';
import { crestPlate, dropCrest } from './crestThings';

/** The blank square on the front of a plinth, as `tools/models/guilds.py` leaves it: its middle, and its size. */
const PLATE = { y: 0.49, z: 0.575, size: 0.68, mark: 0.44 };
/** How high over the ground the line of a statue stands. */
const LINE_AT = 2.9;

/** What the plate of a statue says, such as "December: Reedfolk [REED], 18,204 fish". */
export function statueWords(view: StatueView): string {
  const { month, name, tag, value, fish } = view;
  const when = new Date(`${month}-15T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long' });
  const caught = fish && fishName(fish, { fish: FISH, variants: VARIANTS });
  const what =
    view.board === 'rating'
      ? `a rating of ${number(value ?? 0)}`
      : view.board === 'catches'
        ? `${number(value ?? 0)} fish`
        : view.board === 'heaviest'
          ? `${caught ?? 'a fish'}, ${formatWeight(value ?? 0)}`
          : (caught ?? 'a fish');
  return `${when}: ${name} [${tag}], ${what}`;
}

/** The four statues on the clerk's square: the crests of last month's first guilds on their plinths, and what each says. */
export class Statues {
  readonly group = new THREE.Group();
  private readonly plates = new Map<string, THREE.Group>();
  private views: readonly StatueView[] = [];
  private readonly tag = document.createElement('div');
  private readonly title = document.createElement('div');
  private readonly line = document.createElement('div');
  private readonly point = new THREE.Vector3();

  /** `names` is the layer of name tags, drawn by the page over the game. */
  constructor(names: HTMLElement) {
    this.group.name = 'statues';
    this.tag.className = 'name-tag townsperson statue';
    this.tag.hidden = true;
    this.tag.append(this.title, this.line);
    names.append(this.tag);
  }

  /** The room's word on who stands first. */
  set(views: readonly StatueView[]): void {
    this.views = views;
    for (const plate of this.plates.values()) dropCrest(plate);
    this.plates.clear();
    for (const { id, place } of GUILDS.boards) {
      const view = views.find(({ board }) => board === id);
      if (!view) continue;
      const plate = crestPlate(view.crest, PLATE.size, PLATE.size, PLATE.mark);
      const turned = new THREE.Group();
      plate.position.set(0, PLATE.y, PLATE.z);
      turned.position.set(place.x, place.y, place.z);
      turned.rotation.y = (place.turn * Math.PI) / 180;
      turned.add(plate);
      this.group.add(turned);
      this.plates.set(id, turned);
    }
  }

  /** Whether the line of a statue is up. */
  get reads(): boolean {
    return !this.tag.hidden;
  }

  /** The line over the statue the player stands near, unless something covers the world. */
  update(
    player: THREE.Vector3,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
    on: boolean,
  ): void {
    // The nearest, as its button is.
    const far = ({ x, z }: { x: number; z: number }) => Math.hypot(x - player.x, z - player.z);
    const near = on
      ? GUILDS.boards
          .filter(({ place }) => far(place) <= place.reach)
          .sort((a, b) => far(a.place) - far(b.place))[0]
      : undefined;
    this.tag.hidden = near === undefined;
    if (!near) return;
    const view = this.views.find(({ board }) => board === near.id);
    const words = view ? statueWords(view) : 'No guild stands here yet.';
    if (this.title.textContent !== near.name) this.title.textContent = near.name;
    if (this.line.textContent !== words) this.line.textContent = words;
    const { place } = near;
    this.point.set(place.x, place.y + LINE_AT, place.z).project(camera);
    const box = canvas.getBoundingClientRect();
    const x = Math.round(box.left + (this.point.x * 0.5 + 0.5) * box.width);
    const y = Math.round(box.top + (0.5 - this.point.y * 0.5) * box.height);
    this.tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }
}
