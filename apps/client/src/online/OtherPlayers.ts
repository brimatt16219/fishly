import { type Behaviour, FISH, LOOKS } from '@fishly/content';
import { readLook, type Shown } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { buildBlobShadow } from '../character/BlobShadow';
import { Character, type PartLibrary } from '../character/Character';
import { FishingLine } from '../character/FishingLine';
import { designOf } from '../fish/design';
import { FishModel } from '../fish/FishModel';
import { bitePull, biteSplash, fightPull } from '../fishing/bobberMotion';
import { formatWeight } from '../fishing/format';
import type { PlayerView } from './Connection';
import { Glide, type Spot } from './Glide';

/** Seconds a landed fish is held up over its catcher's head. */
export const SHOW_SECONDS = 4;
/** How high over a player's feet the name sits, and the fish they hold up. */
const NAME_HEIGHT = 2.05;
const SHOWN_HEIGHT = 2.6;
/** The name's height over the feet while a fish is held up above it. */
const SHOWN_NAME_HEIGHT = 3.3;
/** A fish on the line is drawn at least this long, so a small one can be seen. */
const SMALLEST_SHOWN = 0.8;
/**
 * A fish held up is drawn at least this long, and larger than on the line: from
 * the camera's height a real-sized fish over a head is a few pixels.
 */
const SMALLEST_HELD = 1.4;
const HELD_GROWTH = 1.6;
/** A name tag's line height in CSS pixels, and how far apart two must be to sit side by side. */
const TAG_LINE = 15;
const TAG_WIDTH = 110;
/** How quickly feet settle onto the ground, as for the player's own character. */
const FOOTING_RATE = 12;
const BEND_HELD = 0.14;
const BEND_FIGHT = 0.3;

/** What the other players need from the world around them. */
export interface OthersWorld {
  ripple(x: number, z: number): void;
  splash(x: number, z: number, droplets: number, power: number): void;
  /** The ground's height under a spot near `feet`, or nothing. */
  groundAt(x: number, feet: number, z: number): number | undefined;
  /** Where characters' faces, hair, hats and back items come from. */
  parts: PartLibrary;
}

interface Held {
  model: FishModel;
  words: string;
  /** Seconds, on the game's clock, when it stops being shown. Unset while it comes in on the line. */
  until?: number;
  /** Whether it has been grown to its held-up size. */
  raised?: boolean;
}

/** One other player: their character, their line, their name, and a fish if they hold one up. */
class Other {
  readonly character: Character;
  readonly line: FishingLine;
  readonly shadow = buildBlobShadow();
  readonly tag = document.createElement('div');
  readonly glide = new Glide();
  name = '';
  private lookText = '';
  private sight: PlayerView['line'] = 'stowed';
  private casts = 0;
  private bobber = { x: 0, z: 0 };
  private motion: Behaviour = 'drifter';
  private biteAt = 0;
  /** Each player's fish thrashes to its own rhythm. */
  private readonly rhythm = Math.random() * 10;
  private bend = 0;
  private held: Held | undefined;
  private readonly spot: Spot = { x: 0, z: 0, facing: 0 };
  private readonly tip = new THREE.Vector3();
  private readonly head = new THREE.Vector3();
  private placed = false;

  constructor(
    private readonly group: THREE.Group,
    private readonly world: OthersWorld,
    flightSeconds: number,
  ) {
    this.character = new Character(LOOKS.starting, world.parts);
    this.line = new FishingLine(flightSeconds);
    this.character.root.add(this.shadow);
    group.add(this.character.root, this.line.object);
    this.tag.className = 'name-tag';
    this.character.onRelease = () => {
      this.character.rodTip(this.tip);
      this.line.cast(this.tip, this.bobber.x, this.bobber.z);
    };
    this.line.onLand = (x, z) => {
      world.ripple(x, z);
      world.splash(x, z, 7, 1);
    };
    this.line.onStowed = () => {
      this.character.finishFishing();
      if (this.held && this.held.until === undefined) this.held.until = this.seconds + SHOW_SECONDS;
    };
  }

  /** The game's clock, as of the last frame. */
  private seconds = 0;

  /** Takes the room's latest word on this player. */
  apply(view: PlayerView, now: number): void {
    this.name = view.name;
    this.glide.push(now, { x: view.x, z: view.z, facing: view.facing });
    if (view.look !== this.lookText) {
      this.lookText = view.look;
      let parsed: unknown;
      try {
        parsed = JSON.parse(view.look);
      } catch {
        parsed = undefined;
      }
      const look = readLook(parsed, LOOKS);
      if (look) this.character.setLook(look);
    }
    if (view.casts !== this.casts) {
      this.casts = view.casts;
      if (view.line !== 'stowed') this.throwTo(view.bobberX, view.bobberZ);
    }
    if (view.line !== this.sight) {
      this.sight = view.line;
      if (view.line === 'bite') this.bite(view);
      else if (view.line === 'fight') this.character.startReel();
      else if (view.line === 'stowed') this.pullIn();
    }
  }

  /** Another player landed a fish: it comes in on the line, then is held up. */
  show(shown: Shown): void {
    const species = FISH.find((entry) => entry.id === shown.fishId);
    if (!species) return;
    this.dropHeld();
    const design = designOf(species);
    const model = new FishModel(design, false, true);
    model.root.scale.setScalar(Math.max(1, SMALLEST_SHOWN / design.length));
    model.root.rotation.order = 'YXZ';
    this.group.add(model.root);
    const size = shown.size === 'tiny' ? 'Tiny ' : shown.size === 'giant' ? 'Giant ' : '';
    this.held = { model, words: `${size}${species.name}  ${formatWeight(shown.grams)}` };
    // The line may already be in, if the room's word on it came first.
    if (this.line.state === 'stowed') this.held.until = this.seconds + SHOW_SECONDS;
  }

  update(delta: number, seconds: number, now: number, right: THREE.Vector3): void {
    this.seconds = seconds;
    const root = this.character.root;
    let moved = 0;
    if (this.glide.at(now, this.spot)) {
      if (this.placed)
        moved = Math.hypot(this.spot.x - root.position.x, this.spot.z - root.position.z);
      root.position.x = this.spot.x;
      root.position.z = this.spot.z;
      root.rotation.y = this.spot.facing;
      const floor = this.world.groundAt(root.position.x, root.position.y, root.position.z);
      if (!this.placed) {
        root.position.y = floor ?? 0.8;
        this.placed = true;
      } else if (floor !== undefined) {
        root.position.y += (floor - root.position.y) * Math.min(1, delta * FOOTING_RATE);
      }
    }
    this.character.update(delta, seconds, moved);

    // The bobber shows what their fish is doing, as the player's own does.
    let pull = { sink: 0, side: 0 };
    if (this.sight === 'bite') pull = bitePull(this.motion, seconds - this.biteAt);
    else if (this.sight === 'fight') {
      pull = fightPull(0.5 + 0.35 * Math.sin(seconds * 2.3 + this.rhythm));
    }
    const line = this.line;
    line.taut = this.sight === 'bite' || this.sight === 'fight';
    line.sink += (pull.sink - line.sink) * Math.min(1, delta * 24);
    line.drag.x += (right.x * pull.side - line.drag.x) * Math.min(1, delta * 14);
    line.drag.y += (right.z * pull.side - line.drag.y) * Math.min(1, delta * 14);
    line.update(delta, seconds, this.character.rodTip(this.tip));
    const bendTo = this.sight === 'fight' ? BEND_FIGHT : this.sight === 'stowed' ? 0 : BEND_HELD;
    this.bend += (bendTo - this.bend) * Math.min(1, delta * 10);
    this.character.setRodBend(Math.round(this.bend * 100) / 100);

    const held = this.held;
    if (held) {
      const fish = held.model;
      if (held.until === undefined) {
        // Hanging nose up under the bobber as it comes in.
        const half = (fish.design.length * fish.root.scale.x) / 2;
        fish.root.position.copy(line.bobberPosition);
        fish.root.position.y -= half + 0.05;
        fish.root.rotation.set(-Math.PI / 2, seconds * 5, 0);
        fish.setSwim(seconds * 28, 0.12);
      } else if (seconds < held.until) {
        // Held up over their head, side on to the camera, swaying a little.
        const length = fish.design.length;
        if (!held.raised) {
          held.raised = true;
          fish.root.scale.setScalar(Math.max(HELD_GROWTH, SMALLEST_HELD / length));
        }
        fish.root.position.copy(root.position);
        fish.root.position.y += SHOWN_HEIGHT;
        fish.root.rotation.set(0, Math.atan2(right.x, right.z) + Math.sin(seconds * 2) * 0.25, 0);
        fish.setSwim(seconds * 6, 0.05);
      } else {
        this.dropHeld();
      }
    }
  }

  /** Where the name goes on the screen, and what it says. */
  label(): { at: THREE.Vector3; text: string } {
    const at = this.head.copy(this.character.root.position);
    at.y += this.held?.until !== undefined ? SHOWN_NAME_HEIGHT : NAME_HEIGHT;
    const words = this.held?.until !== undefined ? `${this.name}\n${this.held.words}` : this.name;
    return { at, text: words };
  }

  dispose(): void {
    this.dropHeld();
    this.group.remove(this.character.root, this.line.object);
    this.tag.remove();
  }

  private throwTo(x: number, z: number): void {
    this.bobber = { x, z };
    if (this.character.action !== 'free') this.character.finishFishing();
    // A line still out from before is wound in at once; the new cast replaces it.
    if (this.line.state !== 'stowed') {
      this.line.state = 'stowed';
      this.line.object.visible = false;
    }
    this.character.startCast();
  }

  private bite(view: PlayerView): void {
    this.biteAt = this.seconds;
    this.motion = view.motion as Behaviour;
    if (this.line.state !== 'floating') return;
    const { x, z } = this.line.bobberPosition;
    const { droplets, power, rings } = biteSplash(
      Math.min(3, Math.max(1, view.splash)) as 1 | 2 | 3,
    );
    this.world.splash(x, z, droplets, power);
    for (let i = 0; i < rings; i++) this.world.ripple(x, z);
  }

  private pullIn(): void {
    this.character.startReel();
    if (this.line.state === 'stowed') {
      this.character.finishFishing();
      return;
    }
    if (this.line.state === 'floating' && this.held) {
      const { x, z } = this.line.bobberPosition;
      this.world.ripple(x, z);
      this.world.splash(x, z, 16, 1.5);
    }
    this.line.reel(this.held !== undefined);
  }

  private dropHeld(): void {
    if (!this.held) return;
    this.group.remove(this.held.model.root);
    this.held.model.dispose();
    this.held = undefined;
  }
}

/**
 * Everyone else in the room, drawn as the room describes them: walking
 * smoothly a fifth of a second behind, casting, fighting and holding up what
 * they land. Nothing here decides anything; it only draws.
 */
export class OtherPlayers {
  /** Everything drawn for other players, so the game can leave it out when it looks for ground. */
  readonly group = new THREE.Group();
  /** Name tags, drawn by the page over the game. */
  readonly names = document.createElement('div');
  private readonly others = new Map<string, Other>();
  private readonly point = new THREE.Vector3();
  /** Name tags placed so far this frame: bottom edge and height, in CSS pixels. */
  private readonly placedTags: { x: number; y: number; tall: number }[] = [];
  private shadows = false;

  constructor(
    private readonly world: OthersWorld,
    private readonly flightSeconds: number,
    /** Things the water does not reflect: the round shadows go in here. */
    private readonly unreflected: THREE.Object3D[],
  ) {
    this.names.id = 'names';
  }

  get count(): number {
    return this.others.size;
  }

  /** The names of everyone else, for tests and the readout. */
  get list(): string[] {
    return [...this.others.values()].map((other) => other.name);
  }

  arrive(id: string, view: PlayerView, now: number): void {
    this.depart(id);
    const other = new Other(this.group, this.world, this.flightSeconds);
    other.shadow.visible = this.shadows;
    this.unreflected.push(other.shadow);
    this.names.append(other.tag);
    this.others.set(id, other);
    other.apply(view, now);
  }

  change(id: string, view: PlayerView, now: number): void {
    this.others.get(id)?.apply(view, now);
  }

  depart(id: string): void {
    const other = this.others.get(id);
    if (other) {
      const at = this.unreflected.indexOf(other.shadow);
      if (at >= 0) this.unreflected.splice(at, 1);
    }
    other?.dispose();
    this.others.delete(id);
  }

  show(shown: Shown): void {
    this.others.get(shown.playerId)?.show(shown);
  }

  /** Everyone leaves at once, when the connection drops. */
  clear(): void {
    for (const id of [...this.others.keys()]) this.depart(id);
  }

  /** Round shadows under their feet, on low quality, as under the player's own. */
  setBlobShadows(visible: boolean): void {
    this.shadows = visible;
    for (const other of this.others.values()) other.shadow.visible = visible;
  }

  update(
    delta: number,
    seconds: number,
    now: number,
    right: THREE.Vector3,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
    const box = canvas.getBoundingClientRect();
    const placed = this.placedTags;
    placed.length = 0;
    for (const other of this.others.values()) {
      other.update(delta, seconds, now, right);
      const { at, text } = other.label();
      if (other.tag.textContent !== text) other.tag.textContent = text;
      this.point.copy(at).project(camera);
      const seen =
        Math.abs(this.point.x) < 1.05 && Math.abs(this.point.y) < 1.05 && this.point.z < 1;
      other.tag.hidden = !seen;
      if (!seen) continue;
      const x = Math.round(box.left + (this.point.x * 0.5 + 0.5) * box.width);
      const lines = text.split('\n').length;
      const tall = lines * TAG_LINE;
      // Players on the same spot would print their names over each other: lift a
      // later name above an earlier one it would cover.
      let y = Math.round(box.top + (0.5 - this.point.y * 0.5) * box.height);
      for (let moved = true; moved; ) {
        moved = false;
        for (const tag of placed) {
          if (Math.abs(tag.x - x) < TAG_WIDTH && y > tag.y - tag.tall && y - tall < tag.y) {
            y = tag.y - tag.tall;
            moved = true;
          }
        }
      }
      placed.push({ x, y, tall });
      other.tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    }
  }
}
