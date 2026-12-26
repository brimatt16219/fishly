import { UNLANDED } from '@fishly/content';
import type { LostView, UnlandedDeeds, UnlandedMessage, UnlandedRequest } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { CardPanel, TellingPanel } from './panels';
import { frameWords, outlineSize, UNLANDED_PROBLEMS } from './words';

export interface UnlandedDeskOptions {
  models: ModelLibrary;
  /** Milliseconds since 1970. */
  now: () => number;
  ask: (request: UnlandedRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: 'special' | 'stoneTurn') => void;
  /** Whether one can stand there, on the same ground as at this height. */
  isGround: (x: number, y: number, z: number) => boolean;
  /** Before one of its windows opens: whatever else is open shuts. Says whether it may. */
  beforePanel: () => boolean;
}

export interface UnlandedFrame {
  seconds: number;
  player: THREE.Vector3;
  /** Which room the player is in, by its id. */
  room: string | undefined;
  /** On their feet, on land, out of doors, with no line out and no window open. */
  isIdle: boolean;
}

const RADIANS = Math.PI / 180;
/** The card is there once its player has stood about for so long, in seconds. */
const LIES_AFTER = 1.2;
const CARD_REACH = 2;
/** Left behind by so far, it is found somewhere else. */
const CARD_LEFT = 30;
const FRAME_REACH = 1.8;
/** How high the middle of an outline is over its foot, as it was built. */
const OUTLINE_MIDDLE = 0.3;
/** For how long the hands stay up. */
const HANDS_UP = 6;
/** Where it may lie, toward whoever looks at the screen first. */
const BESIDE = [
  [0.6, 0.6],
  [0.8, 0],
  [0, 0.8],
  [-0.8, 0],
  [0, -0.8],
] as const;

/**
 * The Unlanded at this page: the card, the chair and its two windows, the player's own
 * outlines in the long hall, and those who hold up their hands. What was lost is the room's
 * to know (`apps/server/src/room/Unlanded.ts`): this page is told how rare it was and how it
 * splashed, and which fish it was only once it is landed.
 */
export class UnlandedDesk {
  readonly group = new THREE.Group();
  readonly card = new CardPanel();
  readonly telling: TellingPanel;
  private is: 'none' | 'lying' | 'taken' = 'none';
  private fish: readonly LostView[] = [];
  private hasList = false;
  private done = { told: 0, landed: 0 };
  private lies: THREE.Vector3 | undefined;
  private stoodAt = Number.POSITIVE_INFINITY;
  private cardModel: THREE.Object3D | undefined;
  private room: string | undefined;
  private outlines: THREE.Object3D[] = [];
  private areDrawn = false;
  private listeners: { down: THREE.Object3D; up: THREE.Object3D }[] = [];
  private seconds = 0;
  private handsUntil = 0;

  constructor(private readonly options: UnlandedDeskOptions) {
    this.telling = new TellingPanel({
      now: options.now,
      tell: (fish, said) => options.ask({ type: 'tell', fish, said }),
    });
    this.group.name = 'unlanded';
  }

  /** What to know just now, where the goal's line stands. */
  get goal(): string | undefined {
    if (this.room !== UNLANDED.pool) return undefined;
    return this.fish.some(({ said, landed }) => said.length > 0 && !landed)
      ? 'What you told is in here. Cast'
      : undefined;
  }

  /** What the player has ever done here, for the things it earns. */
  get deeds(): UnlandedDeeds {
    return { card: this.is === 'taken', ...this.done };
  }

  hear(message: UnlandedMessage): void {
    const { say, play } = this.options;
    switch (message.type) {
      case 'card':
        this.is = message.is;
        if (message.is === 'taken') this.pickUp();
        break;
      case 'lost': {
        const had = this.fish.filter(({ landed }) => !landed).length;
        const has = message.fish.filter(({ landed }) => !landed).length;
        if (this.hasList && this.is === 'taken' && has > had) {
          say('It got away. The Unlanded will want to hear of it.', 5);
        }
        this.fish = message.fish;
        this.done = { told: message.told, landed: message.landed };
        this.hasList = true;
        this.areDrawn = false;
        this.telling.setFish(message.fish);
        break;
      }
      case 'told':
        this.telling.close();
        this.handsUntil = this.seconds + HANDS_UP;
        play('special');
        say('"THAT big!" All the hands go up. It is in the pale water below, waiting for you.', 7);
        break;
      case 'about':
        say('Something great is still about. It may come back to where you lost it.', 6);
        break;
      case 'refused':
        if (this.telling.isOpen) this.telling.refused(message.problem);
        else say(UNLANDED_PROBLEMS[message.problem], 4);
    }
  }

  /** The player went to another room, or lost the connection: it is all sent again. */
  left(): void {
    this.is = 'none';
    this.fish = [];
    this.hasList = false;
    this.done = { told: 0, landed: 0 };
    this.areDrawn = false;
    this.pickUp();
  }

  /** What there is to do where the player stands. */
  use(x: number, z: number): { label: string; away: number; use: () => void } | undefined {
    const { ask, beforePanel, say, now } = this.options;
    const { lies } = this;
    const card = lies ? Math.hypot(lies.x - x, lies.z - z) : Number.POSITIVE_INFINITY;
    if (card <= CARD_REACH) {
      const use = (): void => {
        if (!beforePanel()) return;
        ask({ type: 'take' });
        this.card.open();
      };
      return { label: 'Pick up the card', away: card, use };
    }
    const { chair, frames } = UNLANDED;
    const seat = Math.hypot(chair.x - x, chair.z - z);
    if (seat <= chair.reach) {
      const use = (): void => {
        if (beforePanel()) this.telling.open();
      };
      return { label: 'Take the chair', away: seat, use };
    }
    if (this.room !== 'hall-of-measures') return undefined;
    const shown = this.framed();
    let nearest: { away: number; fish: LostView | undefined } | undefined;
    frames.forEach((frame, i) => {
      const away = Math.hypot(frame.x - x, frame.z - z);
      if (away <= FRAME_REACH && away < (nearest?.away ?? Number.POSITIVE_INFINITY)) {
        nearest = { away, fish: shown[i] };
      }
    });
    if (!nearest) return undefined;
    const { away, fish } = nearest;
    return {
      label: 'Look at the frame',
      away,
      use: () =>
        say(
          fish ? frameWords(fish, now()) : 'An empty frame. It is waiting for you to be unlucky.',
          6,
        ),
    };
  }

  /** Those for whom there is a frame: what is still out there first, then what was landed last. */
  private framed(): readonly LostView[] {
    const waiting = this.fish.filter(({ landed }) => !landed);
    const landed = this.fish.filter((fish) => fish.landed).reverse();
    return [...waiting, ...landed].slice(0, UNLANDED.frames.length);
  }

  update({ seconds, player, room, isIdle }: UnlandedFrame): void {
    this.seconds = seconds;
    this.room = room;
    this.lay(seconds, player, isIdle && room === undefined);
    this.drawOutlines(room === 'hall-of-measures');
    this.drawListeners(room === 'the-telling');
  }

  private lay(seconds: number, player: THREE.Vector3, isIdle: boolean): void {
    const { models, say, isGround } = this.options;
    if (this.is !== 'lying') return;
    if (this.lies) {
      if (this.lies.distanceTo(player) > CARD_LEFT) this.pickUp();
      return;
    }
    if (!isIdle || !models.ready('unlanded-card')) {
      this.stoodAt = Number.POSITIVE_INFINITY;
      return;
    }
    this.stoodAt = Math.min(this.stoodAt, seconds);
    if (seconds - this.stoodAt < LIES_AFTER) return;
    const { x, y, z } = player;
    const [dx, dz] = BESIDE.find(([dx, dz]) => isGround(x + dx, y, z + dz)) ?? [0, 0];
    this.lies = new THREE.Vector3(x + dx, y, z + dz);
    this.cardModel ??= models.spawn('unlanded-card');
    this.cardModel.position.copy(this.lies);
    this.group.add(this.cardModel);
    say('A card lies at your feet. It was not there before.', 6);
  }

  private pickUp(): void {
    this.lies = undefined;
    this.stoodAt = Number.POSITIVE_INFINITY;
    this.cardModel?.removeFromParent();
  }

  private drawOutlines(isThere: boolean): void {
    const { models } = this.options;
    for (const one of this.outlines) one.visible = isThere;
    if (!isThere || this.areDrawn || !models.ready('own-outline')) return;
    this.areDrawn = true;
    for (const one of this.outlines) one.removeFromParent();
    this.outlines = this.framed().flatMap((fish, i) => {
      const at = UNLANDED.frames[i];
      if (!at) return [];
      const kind = fish.landed ? 2 : fish.said.length > 0 ? 1 : 0;
      const model = models.spawn('own-outline', kind);
      const size = outlineSize(fish) * 1.35;
      // Its middle is where the middle of the frame is.
      model.position.set(at.x, at.y - OUTLINE_MIDDLE * size, at.z);
      model.scale.setScalar(size);
      this.group.add(model);
      return [model];
    });
  }

  private drawListeners(isThere: boolean): void {
    const { models } = this.options;
    if (isThere && this.listeners.length === 0 && models.ready('listener')) {
      this.listeners = UNLANDED.listeners.map(({ x, y, z, turn }, i) => {
        const sits = (hands: 0 | 1): THREE.Object3D => {
          const model = models.spawn('listener', (i % 2) * 2 + hands);
          model.position.set(x, y, z);
          model.rotation.y = turn * RADIANS;
          this.group.add(model);
          return model;
        };
        return { down: sits(0), up: sits(1) };
      });
    }
    this.listeners.forEach(({ down, up }, i) => {
      // One after another, each a little behind the one before.
      const isUp =
        this.seconds < this.handsUntil && this.seconds > this.handsUntil - HANDS_UP + i * 0.25;
      down.visible = isThere && !isUp;
      up.visible = isThere && isUp;
    });
  }
}
