import { type Behaviour, FISH, LOOKS, VARIANTS } from '@fishly/content';
import { fishName, isNews, readLook, type Shown, titleWords, variantOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { buildBlobShadow } from '../character/BlobShadow';
import { Character, type PartLibrary } from '../character/Character';
import { FishingLine } from '../character/FishingLine';
import { designOf } from '../fish/design';
import { FishModel } from '../fish/FishModel';
import { driftsLight, shineAt, sparkColors } from '../fish/variant';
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
/** Seconds between motes leaving a glowing fish held up. */
const MOTE_EVERY = 0.16;
/** Space left between two tags stacked one above the other, in CSS pixels. */
const TAG_GAP = 2;
/** Seconds a chat bubble stays over its speaker's head. */
export const BUBBLE_SECONDS = 6;
/** How high over a player's own feet their bubble sits. */
const OWN_BUBBLE_HEIGHT = 2.05;

/** A chat bubble: what was said, and when it goes, in page seconds. */
interface Bubble {
  text: string;
  until: number;
}

interface Tag {
  tag: HTMLDivElement;
  bubble: HTMLDivElement;
  name: HTMLDivElement;
  title: HTMLDivElement;
  held: HTMLDivElement;
}

/**
 * A name tag: a bubble above, when someone has spoken, the name, the title
 * they wear, and the fish they hold up.
 */
function buildTag(): Tag {
  const tag = document.createElement('div');
  tag.className = 'name-tag';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.hidden = true;
  const name = document.createElement('div');
  const title = document.createElement('div');
  title.className = 'worn-title';
  const held = document.createElement('div');
  tag.append(bubble, name, title, held);
  return { tag, bubble, name, title, held };
}

/** A tag's size on screen in CSS pixels, measured again only when its words change. */
class TagSize {
  private words: string | undefined;
  width = 0;
  height = 0;

  /** Call once the tag shows `words`. Reading the size costs a layout, so only on a change. */
  measure(tag: HTMLElement, words: string): void {
    if (words === this.words && this.height > 0) return;
    this.words = words;
    this.width = tag.offsetWidth;
    this.height = tag.offsetHeight;
  }
}

/** How quickly feet settle onto the ground, as for the player's own character. */
const FOOTING_RATE = 12;
const BEND_HELD = 0.14;
const BEND_FIGHT = 0.3;

/** What the other players need from the world around them. */
export interface OthersWorld {
  ripple(x: number, z: number): void;
  splash(x: number, z: number, droplets: number, power: number): void;
  /** Light bursting from a player who reached a new level; `x, y, z` is their feet. */
  levelUp?(x: number, y: number, z: number): void;
  /** The ground's height under a spot near `feet`, or nothing. */
  groundAt(x: number, feet: number, z: number): number | undefined;
  /** Where characters' faces, hair, hats and back items come from. */
  parts: PartLibrary;
  /** A sound of their fishing at a spot; the bite's and catch's `size` is 1 to 3. */
  sound?: (
    name: 'cast' | 'plunk' | 'bite' | 'landed' | 'coat' | 'special',
    x: number,
    z: number,
    size?: number,
  ) => void;
  /** They hold up a special fish: light in its colours, more of it for a `big` one. */
  special?(x: number, y: number, z: number, colors: readonly number[], big: boolean): void;
  /** One mote off a glowing fish held at this spot. */
  drift?(x: number, y: number, z: number, colors: readonly number[]): void;
  /** Called as they hold up a fish the whole island hears of. */
  news?(playerId: string, words: string): void;
}

interface Held {
  model: FishModel;
  shown: Shown;
  /** When the next mote leaves a glowing fish, in seconds on the game's clock. */
  nextMote?: number;
  words: string;
  /** Seconds, on the game's clock, when it stops being shown. Unset while it comes in on the line. */
  until?: number;
  /** The level the catch took them to, marked when it is held up. */
  level?: number;
  /** Whether it has been grown to its held-up size. */
  raised?: boolean;
}

/** One other player: their character, their line, their name, and a fish if they hold one up. */
class Other {
  readonly character: Character;
  readonly line: FishingLine;
  readonly shadow = buildBlobShadow();
  readonly tag: HTMLDivElement;
  readonly size = new TagSize();
  readonly bubbleTag: HTMLDivElement;
  readonly nameTag: HTMLDivElement;
  readonly titleTag: HTMLDivElement;
  readonly heldTag: HTMLDivElement;
  bubble: Bubble | undefined;
  readonly glide = new Glide();
  name = '';
  /** The title they wear, in words, or empty. */
  title = '';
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
    const built = buildTag();
    this.tag = built.tag;
    this.bubbleTag = built.bubble;
    this.nameTag = built.name;
    this.titleTag = built.title;
    this.heldTag = built.held;
    this.character.onRelease = () => {
      const at = this.character.root.position;
      world.sound?.('cast', at.x, at.z);
      this.character.rodTip(this.tip);
      this.line.cast(this.tip, this.bobber.x, this.bobber.z);
    };
    this.line.onLand = (x, z) => {
      world.sound?.('plunk', x, z);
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
    this.title = titleWords(view.title, FISH) ?? '';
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
    const model = new FishModel(design, variantOf(shown), true);
    model.root.scale.setScalar(Math.max(1, SMALLEST_SHOWN / design.length));
    model.root.rotation.order = 'YXZ';
    this.group.add(model.root);
    const size = shown.size === 'tiny' ? 'Tiny ' : shown.size === 'giant' ? 'Giant ' : '';
    const name = fishName(shown, { fish: FISH, variants: VARIANTS });
    this.held = { model, shown, words: `${size}${name}  ${formatWeight(shown.grams)}` };
    if (shown.level !== undefined) this.held.level = shown.level;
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
          // Their new level, as they hold up the fish that brought it.
          if (held.level !== undefined) {
            this.world.levelUp?.(root.position.x, root.position.y, root.position.z);
          }
          this.revealSpecial(held.shown);
        }
        fish.root.position.copy(root.position);
        fish.root.position.y += SHOWN_HEIGHT;
        fish.root.rotation.set(0, Math.atan2(right.x, right.z) + Math.sin(seconds * 2) * 0.25, 0);
        fish.setSwim(seconds * 6, 0.05);
        fish.setShine(shineAt(seconds));
        if (driftsLight(held.shown.fishId, held.shown) && seconds >= (held.nextMote ?? 0)) {
          held.nextMote = seconds + MOTE_EVERY;
          const { x, y, z } = fish.root.position;
          const colors = sparkColors(held.shown.fishId, held.shown);
          if (colors) this.world.drift?.(x, y, z, colors);
        }
      } else {
        this.dropHeld();
      }
    }
  }

  /** A special fish goes up: light in its colours, its sound, and word of it if it is news. */
  private revealSpecial(shown: Shown): void {
    const colors = sparkColors(shown.fishId, shown);
    if (!colors) return;
    const { x, y, z } = this.character.root.position;
    const big = isNews(shown, VARIANTS);
    this.world.special?.(x, y, z, colors, big);
    this.world.sound?.(big ? 'special' : 'coat', x, z);
    if (shown.news) {
      const fish = fishName(shown, { fish: FISH, variants: VARIANTS });
      this.world.news?.(shown.playerId, `${this.name} caught a ${fish}`);
    }
  }

  /** Where the name goes on the screen, and what is said of a fish held up. */
  label(): { at: THREE.Vector3; held: string } {
    const at = this.head.copy(this.character.root.position);
    at.y += this.held?.until !== undefined ? SHOWN_NAME_HEIGHT : NAME_HEIGHT;
    return { at, held: this.held?.until !== undefined ? this.held.words : '' };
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
    this.world.sound?.('bite', x, z, view.splash);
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
      this.world.sound?.('landed', x, z);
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
  /** The player's own bubble, over their own head. */
  private readonly own = buildTag();
  private readonly ownSize = new TagSize();
  private ownBubble: Bubble | undefined;
  private ownAt: THREE.Vector3 | undefined;
  private readonly ownPoint = new THREE.Vector3();
  /** Page seconds, as of the last frame. */
  private now = 0;
  private readonly point = new THREE.Vector3();
  /** Name tags placed so far this frame: bottom edge and height, in CSS pixels. */
  private readonly placedTags: { x: number; y: number; wide: number; tall: number }[] = [];
  private shadows = false;

  constructor(
    private readonly world: OthersWorld,
    private readonly flightSeconds: number,
    /** Things the water does not reflect: the round shadows go in here. */
    private readonly unreflected: THREE.Object3D[],
  ) {
    this.names.id = 'names';
    this.own.tag.classList.add('own');
    this.own.tag.hidden = true;
    this.names.append(this.own.tag);
  }

  /** Where the player's own feet are, for their own bubble. */
  followOwn(position: THREE.Vector3): void {
    this.ownAt = position;
  }

  /** Shows what someone said over their head: another player, or this one when `own`. */
  say(id: string, text: string, own: boolean): void {
    const bubble = { text, until: this.now + BUBBLE_SECONDS };
    if (own) this.ownBubble = bubble;
    else {
      const other = this.others.get(id);
      if (other) other.bubble = bubble;
    }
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
    this.now = now;
    const box = canvas.getBoundingClientRect();
    const placed = this.placedTags;
    placed.length = 0;
    // The player's own bubble goes first, so others' names make way for it.
    if (this.ownBubble && this.ownBubble.until < now) this.ownBubble = undefined;
    const ownTag = this.own.tag;
    if (this.ownBubble && this.ownAt) {
      this.ownPoint.copy(this.ownAt);
      this.ownPoint.y += OWN_BUBBLE_HEIGHT;
      this.ownPoint.project(camera);
      ownTag.hidden = false;
      if (this.own.bubble.textContent !== this.ownBubble.text) {
        this.own.bubble.textContent = this.ownBubble.text;
      }
      this.own.bubble.hidden = false;
      this.ownSize.measure(ownTag, this.ownBubble.text);
      const x = Math.round(box.left + (this.ownPoint.x * 0.5 + 0.5) * box.width);
      const y = Math.round(box.top + (0.5 - this.ownPoint.y * 0.5) * box.height);
      placed.push({ x, y, wide: this.ownSize.width, tall: this.ownSize.height });
      ownTag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    } else if (!ownTag.hidden) {
      ownTag.hidden = true;
    }
    for (const other of this.others.values()) {
      other.update(delta, seconds, now, right);
      const { at, held } = other.label();
      const { name, title } = other;
      if (other.nameTag.textContent !== name) other.nameTag.textContent = name;
      if (other.titleTag.textContent !== title) other.titleTag.textContent = title;
      if (other.heldTag.textContent !== held) other.heldTag.textContent = held;
      if (other.bubble && other.bubble.until < now) other.bubble = undefined;
      const said = other.bubble?.text;
      other.bubbleTag.hidden = said === undefined;
      if (said !== undefined && other.bubbleTag.textContent !== said) {
        other.bubbleTag.textContent = said;
      }
      this.point.copy(at).project(camera);
      const seen =
        Math.abs(this.point.x) < 1.05 && Math.abs(this.point.y) < 1.05 && this.point.z < 1;
      other.tag.hidden = !seen;
      if (!seen) continue;
      other.size.measure(other.tag, [said ?? '', name, title, held].join('\n'));
      const wide = other.size.width;
      const tall = other.size.height;
      const x = Math.round(box.left + (this.point.x * 0.5 + 0.5) * box.width);
      // Players on the same spot would print their names over each other: lift a
      // later tag above an earlier one it would cover.
      let y = Math.round(box.top + (0.5 - this.point.y * 0.5) * box.height);
      for (let moved = true; moved; ) {
        moved = false;
        for (const tag of placed) {
          const beside = Math.abs(tag.x - x) < (tag.wide + wide) / 2;
          if (beside && y > tag.y - tag.tall - TAG_GAP && y - tall < tag.y) {
            y = tag.y - tag.tall - TAG_GAP;
            moved = true;
          }
        }
      }
      placed.push({ x, y, wide, tall });
      other.tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    }
  }
}
