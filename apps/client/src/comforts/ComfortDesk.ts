import { BAITS, type ComfortRules, FISH, PARTS, SEA } from '@fishly/content';
import {
  type BagFish,
  type ComfortMessage,
  type ComfortProblem,
  type ComfortRequest,
  type EverySeaView,
  mayLay,
  type ShoreFind,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { findBurst, glint } from '../effects/bursts';
import type { Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';

type ComfortSound = 'special' | 'pickUp' | 'haul' | 'page';

export interface ComfortDeskOptions {
  rules: ComfortRules;
  models: ModelLibrary;
  sparks: Sparks;
  ask: (request: ComfortRequest) => void;
  say: (words: string, lasts?: number) => void;
  play: (effect: ComfortSound) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  ground: (x: number, z: number) => number | undefined;
  /** Water before the player that a bucket reaches, if there is any. */
  water: () => { x: number; z: number } | undefined;
  /** Something the open window shows has changed. */
  changed: () => void;
}

const PROBLEMS: Readonly<Record<Exclude<ComfortProblem, 'rests'>, string>> = {
  away: 'You are too far off for that.',
  trading: 'Finish your trade first.',
  gone: 'There is nothing here any more.',
  had: 'You have your piece of this one.',
  enough: 'Three pieces is enough for one day. Leave some sky.',
  fish: 'The bucket wants three small ones of the same kind.',
  water: 'There is no water here to throw them in.',
  near: 'There is a shoal called here already.',
};

/** Seconds that a longer line stays. */
const LONG = 6;
/** Drawn from this near on, in metres. */
const NEAR = 90;
const GLINT_EVERY = 1.9;
/** The light over a star: how wide and how strong each of its flat steps is, and how high it goes, in metres. */
const BEAM = [
  { wide: 1.5, strength: 0.16 },
  { wide: 0.8, strength: 0.26 },
  { wide: 0.3, strength: 0.6 },
] as const;
const BEAM_HIGH = 16;
const BEAM_COLOR = 0xffe9a0;

const placeOf = (id: string) => SEA.places.find((place) => place.id === id);
const partName = (id: string): string => PARTS.find((part) => part.id === id)?.name ?? 'something';

/** Something to be used where the player stands. */
export interface ComfortUse {
  label: string;
  places: readonly [];
  use: () => void;
  away: number;
}

/**
 * The comforts at this page (task 5.60): the star that has come down, what
 * lies on the shores, the bucket, and how the goal of every sea stands. The
 * room decides all of it (`apps/server/src/room/Comforts.ts`).
 */
export class ComfortDesk {
  readonly group = new THREE.Group();
  /** The goal of every sea, as last heard. */
  everySea: EverySeaView | undefined;
  /** Clean catches in a row, and the best there has been. */
  run = { run: 0, best: 0 };
  private star: { x: number; z: number; place: string } | undefined;
  private hasPiece = false;
  private lies: readonly ShoreFind[] = [];
  private starModel: THREE.Object3D | undefined;
  private readonly finds = new Map<number, THREE.Object3D>();
  private nextGlint = 0;

  constructor(private readonly options: ComfortDeskOptions) {
    this.group.name = 'comforts';
  }

  /** The place a star lies on now, if one does. */
  get starOn(): string | undefined {
    return this.star && placeOf(this.star.place)?.name;
  }

  /** The names of the places where something has washed up, each once. */
  get washedOn(): string[] {
    const names = this.lies.map(({ spot }) => {
      const at = this.options.rules.shore.spots[spot];
      return (at && placeOf(at.place)?.name) ?? '';
    });
    return [...new Set(names.filter(Boolean))];
  }

  hear(message: ComfortMessage): void {
    const { say, play, announce, changed, rules } = this.options;
    switch (message.type) {
      case 'star':
        this.star = message.at ?? undefined;
        this.hasPiece = false;
        this.clearStar();
        if (message.falls && this.starOn) {
          play('special');
          say(`A star has come down on ${this.starOn}. There is a piece for everybody.`, LONG);
        }
        break;
      case 'piece':
        this.hasPiece = true;
        play('special');
        if (this.star) findBurst(this.options.sparks, this.star.x, this.starY, this.star.z);
        if (message.decor) {
          announce('Star Under Glass', `${message.pieces} pieces`, [
            'It waits in your aquarium hall',
          ]);
        } else say(`${partName(message.part)}. It is still warm.`, LONG);
        break;
      case 'shore':
        this.lies = message.lies;
        this.clearFinds();
        break;
      case 'washed': {
        const { coins, bait, kind } = message;
        const name = BAITS.find(({ id }) => id === bait.id)?.name;
        const under = bait.count > 0 && name ? ` and ${bait.count} ${name}` : '';
        play('haul');
        say(`${rules.shore.kinds[kind]?.says ?? ''} Under it: ${coins} coins${under}.`, LONG);
        break;
      }
      case 'called':
        play('pickUp');
        say(
          message.own
            ? 'In they go. Everybody they know is on the way.'
            : `${message.by} has called a shoal. Anybody may fish in it.`,
          LONG,
        );
        break;
      case 'everySea':
        this.everySea = message.now;
        break;
      case 'thanks':
        play('page');
        announce('Every sea', message.name, ['Done, all together', 'Your thanks are in your bag']);
        break;
      case 'run':
        this.run = { run: message.run, best: message.best };
        break;
      case 'refused':
        this.refused(message.problem, message.seconds ?? 0);
    }
    changed();
  }

  /** The connection is gone, and with it what the room had said. */
  left(): void {
    this.star = undefined;
    this.lies = [];
    this.clearStar();
    this.clearFinds();
  }

  private refused(problem: ComfortProblem, seconds: number): void {
    const { say } = this.options;
    if (problem === 'had' || problem === 'enough') this.hasPiece = true;
    if (problem === 'rests') {
      const minutes = Math.max(1, Math.ceil(seconds / 60));
      say(`The bucket is empty. Try in ${minutes} minute${minutes === 1 ? '' : 's'}.`);
    } else say(PROBLEMS[problem]);
  }

  // ------------------------------------------------------------ what there is to do

  /** What there is to do where the player stands. */
  use(x: number, z: number): ComfortUse | undefined {
    const { star, shore } = this.options.rules;
    if (this.star && !this.hasPiece) {
      const away = Math.hypot(this.star.x - x, this.star.z - z);
      if (away <= star.reach) {
        return this.useOf('Break off a piece', away, { type: 'star' });
      }
    }
    for (const { spot } of this.lies) {
      const at = this.spotAt(spot);
      const away = at ? Math.hypot(at.x - x, at.z - z) : Number.POSITIVE_INFINITY;
      if (away <= shore.reach) return this.useOf('Pick it up', away, { type: 'shore', spot });
    }
    return undefined;
  }

  private useOf(label: string, away: number, request: ComfortRequest): ComfortUse {
    return { label, places: [], away, use: () => this.options.ask(request) };
  }

  /** Arrows to the star, until the player has their piece of it. */
  marks(
    x: number,
    z: number,
    isAfloat: boolean,
  ): { name: string; x: number; z: number; away: number }[] {
    if (!this.star || this.hasPiece) return [];
    const away = Math.hypot(this.star.x - x, this.star.z - z);
    // On foot only what is on the same shore is worth an arrow.
    if (away < 12 || (!isAfloat && away > NEAR)) return [];
    return [{ name: 'Fallen star', x: this.star.x, z: this.star.z, away }];
  }

  /**
   * The fish that would go in the bucket with one of them, the lightest first:
   * itself and two more of its kind. Nothing for a fish that is not for the
   * bucket, and fewer than three where there are too few.
   */
  bucketWith(fish: BagFish, carried: readonly BagFish[]): BagFish[] | undefined {
    const { bucket } = this.options.rules;
    const rarity = FISH.find(({ id }) => id === fish.fishId)?.rarity ?? '';
    const isFor = (one: BagFish): boolean =>
      one.fishId === fish.fishId && one.grams <= bucket.mostGrams && mayLay(one);
    if (!bucket.rarities.includes(rarity) || !isFor(fish)) return undefined;
    const others = carried
      .filter((one) => one.id !== fish.id && isFor(one))
      .sort((a, b) => a.grams - b.grams);
    return [fish, ...others.slice(0, bucket.fish - 1)];
  }

  throwIn(fish: readonly BagFish[]): void {
    const at = this.options.water();
    if (!at) this.options.say(PROBLEMS.water);
    else this.options.ask({ type: 'bucket', fish: fish.map(({ id }) => id), ...at });
  }

  // ------------------------------------------------------------ what there is to see

  update(seconds: number, player: { x: number; z: number }): void {
    this.showStar(player);
    this.showFinds(player);
    if (seconds < this.nextGlint) return;
    this.nextGlint = seconds + GLINT_EVERY;
    const { sparks } = this.options;
    if (this.starModel && !this.hasPiece) {
      const { x, y, z } = this.starModel.position;
      glint(sparks, x + 0.4, y + 1.5, z + 0.3);
    }
    for (const { position } of this.finds.values()) {
      glint(sparks, position.x, position.y + 0.6, position.z);
    }
  }

  private get starY(): number {
    return (this.starModel?.position.y ?? 0) + 1;
  }

  private showStar(player: { x: number; z: number }): void {
    const { star } = this;
    if (!star || Math.hypot(star.x - player.x, star.z - player.z) > NEAR) {
      this.clearStar();
      return;
    }
    if (this.starModel) return;
    const { models, ground } = this.options;
    const y = ground(star.x, star.z);
    if (y === undefined || !models.ready('fallen-star')) return;
    const model = new THREE.Group();
    model.add(models.spawn('fallen-star'));
    for (const { wide, strength } of BEAM) model.add(beam(wide, strength));
    model.position.set(star.x, y, star.z);
    this.starModel = model;
    this.group.add(model);
  }

  private showFinds(player: { x: number; z: number }): void {
    const { models, ground, rules } = this.options;
    for (const { spot, kind } of this.lies) {
      const at = this.spotAt(spot);
      const isNear = at && Math.hypot(at.x - player.x, at.z - player.z) <= NEAR;
      const shown = this.finds.get(spot);
      if (!isNear) {
        if (shown) this.group.remove(shown);
        this.finds.delete(spot);
        continue;
      }
      if (shown || !models.ready('washed-find')) continue;
      const y = ground(at.x, at.z);
      if (y === undefined) continue;
      const model = models.spawn('washed-find', rules.shore.kinds[kind]?.variant ?? 0);
      model.position.set(at.x, y, at.z);
      model.rotation.y = (spot % 5) * 0.3 - 0.6;
      this.finds.set(spot, model);
      this.group.add(model);
    }
  }

  private spotAt(spot: number): { x: number; z: number } | undefined {
    const at = this.options.rules.shore.spots[spot];
    const place = at && placeOf(at.place);
    return place && { x: place.x + at.x, z: place.z + at.z };
  }

  private clearStar(): void {
    if (this.starModel) this.group.remove(this.starModel);
    this.starModel = undefined;
  }

  private clearFinds(): void {
    for (const model of this.finds.values()) this.group.remove(model);
    this.finds.clear();
  }
}

const beams = new Map<number, THREE.Material>();
/** One flat step of the light over a star. */
function beam(wide: number, strength: number): THREE.Mesh {
  const material =
    beams.get(strength) ??
    new THREE.MeshBasicMaterial({
      color: BEAM_COLOR,
      transparent: true,
      opacity: strength,
      depthWrite: false,
      fog: false,
    });
  beams.set(strength, material);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(wide, BEAM_HIGH, wide), material);
  mesh.position.y = BEAM_HIGH / 2 + 0.6;
  mesh.name = 'star light';
  return mesh;
}
