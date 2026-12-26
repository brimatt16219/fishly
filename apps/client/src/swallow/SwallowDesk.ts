import { INSIDE_ROOMS, type PlacedRoom, SWALLOW, type SwallowSpot } from '@fishly/content';
import { atSpot, type SwallowMessage, type SwallowRequest } from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { SwallowRooms } from './SwallowRooms';
import type { SwallowShow } from './SwallowShow';
import { clockWords, SWALLOW_PROBLEMS, tileOf, wordsOf } from './state';

type SwallowSound = 'whaleGulp' | 'whaleSneeze' | 'whaleSong' | 'whaleBeat';

/** From how near her the rooms behind her mouth and her hatch are made ready. */
const READY_WITHIN = 50;
/** Seconds the screen is dark on the way in and out. */
const DARK = 0.45;

export interface SwallowDeskOptions {
  models: ModelLibrary;
  show: SwallowShow;
  ask: (request: SwallowRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: SwallowSound) => void;
  darken: (seconds: number) => void;
  shake: (pixels: number, lasts: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
}

export interface SwallowUse {
  label: string;
  away: number;
  use: () => void;
}

/**
 * The Swallow at this page: what there is to press in her and beside her, what the room says
 * of her, and what stands where the goal does. The room decides all of it
 * (`apps/server/src/room/Swallow.ts`); from outside she is drawn by `SwallowShow`.
 */
export class SwallowDesk {
  readonly rooms: SwallowRooms;
  /** What to know just now, where the goal's line stands. */
  goal: string | undefined;
  private seconds = 0;
  private place: PlacedRoom | undefined;
  private readonly player = { x: 0, z: 0 };
  /** When she sneezes, and until when a sea is in the pool. */
  private sneezesAt: number | undefined;
  private mouthful: { sea: number; until: number } | undefined;
  private mustSplash = false;

  constructor(private readonly options: SwallowDeskOptions) {
    this.rooms = new SwallowRooms(options.models, () => options.play('whaleBeat'));
  }

  /** Whether the player is in one of her rooms. */
  get isIn(): boolean {
    return this.place?.inside.pack === 'swallow';
  }

  /** What is in the pool, by its place among `seas` and one more, or 0. */
  get sea(): number {
    return this.mouthful && this.seconds < this.mouthful.until ? this.mouthful.sea + 1 : 0;
  }

  /** The files and rooms to have ready beside her, which no door out on the sea asks for. */
  get wanted(): { packs: string[]; near: string[] } {
    const { show } = this.options;
    const isNear = show.away(this.player.x, this.player.z) < READY_WITHIN;
    if (!isNear && !this.isIn) return { packs: [], near: [] };
    return { packs: ['inside-swallow'], near: [SWALLOW.rooms.porch, SWALLOW.rooms.hatch] };
  }

  /** Where on the sea somebody in her is, for whatever asks where the player is out of doors. */
  outside(at: { x: number; z: number }): { x: number; z: number } | undefined {
    const inHer = INSIDE_ROOMS.some(
      ({ inside, sea }) =>
        inside.pack === 'swallow' && Math.hypot(sea.x - at.x, sea.z - at.z) <= sea.radius,
    );
    const { x, z } = this.options.show.swims;
    return inHer ? { x, z } : undefined;
  }

  hear(message: SwallowMessage): void {
    const { say, play, darken, shake } = this.options;
    switch (message.type) {
      case 'refused': {
        const more = message.left ? ` ${clockWords(message.left)} yet.` : '';
        say(`${SWALLOW_PROBLEMS[message.problem]}${more}`, 4);
        return;
      }
      case 'warns':
        play('whaleSong');
        say(
          this.isIn
            ? 'She sings a note, very low. In a moment she goes under.'
            : 'She sings a note, very low, and begins to shut her mouth.',
          5,
        );
        return;
      case 'in':
        darken(DARK);
        this.sneezesAt = undefined;
        if (message.by === 'dive') {
          say('She has gone under, and you with her. It is quite dry.', 6);
        } else if (message.by === 'mouth') {
          play('whaleGulp');
          say('She has swallowed you. Nobody seems to mind.', 5);
        }
        return;
      case 'pepper':
        this.sneezesAt = this.seconds + message.left;
        say('One pinch. The whole room breathes in.', 4);
        return;
      case 'waits':
        say('She holds it in, as long as you have something on the line.', 5);
        return;
      case 'out':
        darken(DARK);
        this.sneezesAt = undefined;
        if (message.by !== 'sneeze') return;
        play('whaleSneeze');
        shake(4, 0.9);
        this.mustSplash = message.boat;
        say(
          message.boat
            ? 'She sneezed. Here you are, boat and all.'
            : 'She sneezed, and aimed. This is the nearest landing you know.',
          6,
        );
        return;
      case 'mouthful': {
        const { name } = SWALLOW.seas[message.sea] ?? {};
        this.mouthful = { sea: message.sea, until: this.seconds + message.left };
        this.rooms.pulled(this.seconds);
        play('whaleGulp');
        say(`The pool goes down, and comes up as another sea: ${name}.`, 5);
      }
    }
  }

  /** What there is to do in her rooms where the player stands. */
  use(x: number, z: number): SwallowUse | undefined {
    if (!this.isIn) return undefined;
    const { show, ask } = this.options;
    const at = (
      spot: SwallowSpot,
      label: string,
      type: SwallowRequest['type'],
    ): SwallowUse | undefined => {
      if (this.place?.room.id !== spot.room || !atSpot(spot, { x, z })) return undefined;
      const away = Math.hypot(spot.x - x, spot.z - z);
      return { label, away, use: () => ask({ type }) };
    };
    const { curtain, ladder, pepper, rope } = SWALLOW;
    return (
      (show.isOpen
        ? (at(curtain, 'Sail out', 'out') ?? at(ladder, 'Up on her back', 'up'))
        : undefined) ??
      (this.sneezesAt === undefined ? at(pepper, 'Take the pepper', 'pepper') : undefined) ??
      at(rope, 'Pull the rope', 'ring')
    );
  }

  /** What there is to do on her back. */
  onBack(on: { x: number; z: number }): SwallowUse | undefined {
    const { hatch } = SWALLOW;
    const away = Math.hypot(hatch.x - on.x, hatch.z - on.z);
    if (!this.options.show.isOpen || away > hatch.reach) return undefined;
    return { label: 'Down the hatch', away, use: () => this.options.ask({ type: 'down' }) };
  }

  /** What there is to do from a boat before her mouth. */
  atMouth(isSailor: boolean): SwallowUse {
    return {
      label: isSailor ? 'Sail in at her mouth' : 'Climb in at her mouth',
      away: 0,
      use: () => this.options.ask({ type: 'in' }),
    };
  }

  update(seconds: number, player: THREE.Vector3, place: PlacedRoom | undefined): void {
    const { show, splash } = this.options;
    this.seconds = seconds;
    this.place = place;
    Object.assign(this.player, { x: player.x, z: player.z });
    if (this.mustSplash && !place) {
      this.mustSplash = false;
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        splash(player.x + Math.sin(angle) * 3, player.z + Math.cos(angle) * 3, 12, 2);
      }
    }
    const { swims } = show;
    this.rooms.update({
      seconds,
      place,
      isUnder: swims.phase === 'under' || swims.phase === 'sinking',
      isOpen: show.isOpen,
      passes: tileOf(swims),
      mouthful: this.sea,
    });
    this.goal = this.isIn ? this.goalNow() : undefined;
  }

  private goalNow(): string | undefined {
    const { seconds, mouthful } = this;
    if (this.sneezesAt !== undefined) {
      return `She sneezes in ${Math.max(0, Math.ceil(this.sneezesAt - seconds))}`;
    }
    if (this.place?.room.id === SWALLOW.rooms.belly && mouthful && this.sea > 0) {
      const { name } = SWALLOW.seas[mouthful.sea] ?? {};
      return `${name}, in the pool: ${clockWords(mouthful.until - seconds)}`;
    }
    const { show } = this.options;
    const { phase, left } = show.swims;
    if (!show.isKnown) return undefined;
    if (phase === 'up') return `She is up: ${clockWords(left)}`;
    const { breath, opens } = show.road.next(show.secondsNow);
    return `Under. Up ${wordsOf(breath).split(',')[0]} in ${clockWords(opens)}`;
  }

  /** The connection is gone. The room tells it all again. */
  left(): void {
    this.goal = undefined;
    this.sneezesAt = undefined;
    this.mouthful = undefined;
  }
}
