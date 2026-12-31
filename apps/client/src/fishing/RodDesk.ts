import { LEFT_AURAS, RODS } from '@fishly/content';
import type { LeftView, ParcelView, RodMessage, RodProblem } from '@fishly/shared';
import type { AuraHolder, GearAuras } from '../effects/auras/GearAuras';

const PROBLEMS: Record<RodProblem, string> = {
  away: 'You are too far from it.',
  rod: 'This rod does not eat.',
  fish: 'That fish is not one it eats.',
  kept: 'It would not take that one from you.',
  full: 'It wants no more.',
  busy: 'Bring the line in first.',
  trading: 'Finish your trade first.',
};

/** Metres over the water that a light left in it is drawn. */
const OVER = 0.3;

export interface RodDeskOptions {
  auras: GearAuras;
  /** Says something in the bag, which is open while a rod is fed. */
  say: (words: string) => void;
  /** And something over the game. */
  note: (words: string) => void;
  sound: (name: 'coin' | 'special') => void;
  /** Somebody else's rod did what one can see. */
  did: (message: Extract<RodMessage, { type: 'did' }>) => void;
  /** A door that asks for something says how it stands. */
  door: (message: Extract<RodMessage, { type: 'door' }>) => void;
  /** The rod has copied a fish that somebody near landed. */
  copied: (message: Extract<RodMessage, { type: 'copied' }>) => void;
  /** Somebody near has handed the player a fish, or the player has handed one round. */
  gifted: (message: Extract<RodMessage, { type: 'gifted' | 'gave' }>) => void;
  /** Small fish lie ready to be fired, or have been. */
  shots: (message: Extract<RodMessage, { type: 'loaded' | 'fired' }>) => void;
  /** Nothing in the bag is what the door by the player asks for. Whether there is such a door. */
  offered: (problem: RodProblem) => boolean;
  /** Small storms that hang over the water now. */
  storms: (all: readonly LeftView[]) => void;
  /** What lies on the shore for this player. */
  parcels: (all: readonly ParcelView[]) => void;
  /** How high the water stands at a spot. */
  heightAt: (x: number, z: number) => number;
}

/**
 * The page's side of what rods do besides catching fish (`apps/server/src/room/RodWorks.ts`):
 * a meal and what came of it, and the lights that lie in the water where a rod left them.
 */
const STORMS: ReadonlySet<string> = new Set(
  RODS.filter(({ gives }) => gives?.leaves?.of === 'storm').map(({ id }) => id),
);

export class RodDesk {
  private readonly lying = new Map<number, { holder: AuraHolder; until: number }>();

  constructor(private readonly options: RodDeskOptions) {}

  /** What lies in the water now, for tests. */
  get left(): number {
    return this.lying.size;
  }

  hear(message: RodMessage): void {
    const { say, sound } = this.options;
    switch (message.type) {
      case 'fed': {
        const name = RODS.find(({ id }) => id === message.rodId)?.name ?? 'rod';
        sound(message.grew || message.full ? 'special' : 'coin');
        if (message.full) say(`The ${name} is full. The next fish comes up heavy.`);
        else if (message.grew) say(`The ${name} has grown. ${message.grew}!`);
        else say(`The ${name} ate it whole.`);
        break;
      }
      case 'parcels':
        this.options.parcels(message.all);
        break;
      case 'refused':
        if (!this.options.offered(message.problem)) say(PROBLEMS[message.problem]);
        break;
      case 'did':
        this.options.did(message);
        break;
      case 'door':
        this.options.door(message);
        break;
      case 'copied':
        this.options.copied(message);
        break;
      case 'gifted':
      case 'gave':
        this.options.gifted(message);
        break;
      case 'loaded':
      case 'fired':
        this.options.shots(message);
        break;
      case 'left':
        this.lay(message.all);
        break;
    }
  }

  private lay(all: readonly LeftView[]): void {
    this.options.storms(all.filter(({ rodId }) => STORMS.has(rodId)));
    const { auras, heightAt } = this.options;
    for (const [id, { holder }] of this.lying) {
      if (all.some((one) => one.id === id)) continue;
      auras.letGo(holder);
      this.lying.delete(id);
    }
    for (const { id, rodId, x, z, left } of all) {
      if (this.lying.has(id)) continue;
      // So high that what goes round behind it is not under the water.
      const y = heightAt(x, z) + OVER;
      const holder = auras.hold('water', false, (_along, _side, _over, out) => {
        out.set(x, y, z);
      });
      holder.aura = LEFT_AURAS[rodId];
      this.lying.set(id, { holder, until: performance.now() + left });
    }
  }

  /** Call every frame: what has lain there long enough goes. */
  update(now = performance.now()): void {
    for (const [id, { holder, until }] of this.lying) {
      if (until > now) continue;
      this.options.auras.letGo(holder);
      this.lying.delete(id);
    }
  }
}
