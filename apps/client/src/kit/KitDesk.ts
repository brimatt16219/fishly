import { ARCHES, ASIDE, BAITS, BOATS, FISH, RACES, RODS, SEA } from '@fishly/content';
import {
  actOf,
  type KitMessage,
  type KitProblem,
  type KitRequest,
  type PlayMessage,
  type PlayProblem,
  type PlayRequest,
  type Pose,
  type RaceView,
  type Sails,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect, EffectOptions } from '../audio/recipes';
import { throwUp } from '../boats/acts';
import type { Sparks } from '../effects/Sparks';
import { KitPanel, type KitPanelOptions } from './KitPanel';

const KIT_WORDS: Readonly<Record<KitProblem, string>> = {
  unknown: 'That is not yours yet.',
  slots: 'Two pieces help at a time. Take one off first.',
  level: `You may prop up a rod from level ${ASIDE.rod.level}.`,
  inUse: 'That rod is in your hand. Take another first.',
  water: 'Stand at the edge of some water for that.',
  aboard: 'A deck rocks too much to prop a rod on.',
  indoors: 'Not in here.',
  trading: 'Finish the trade first.',
};

const PLAY_WORDS: Readonly<Record<PlayProblem, string>> = {
  helm: 'Take the helm of your own boat first.',
  rests: 'She needs a moment.',
  coat: 'No fish in your bag wears that coat.',
  away: 'The races start at the Whistling Arches.',
  racing: 'A race is on. Wait until they are home.',
  full: 'There is no room for one more in this race.',
  trading: 'Finish the trade first.',
  fishing: 'Somebody aboard has a fish on.',
  fight: 'This is no moment for it.',
  gust: 'One gust to a race, and that is blown.',
};

const PLACE = SEA.places.find(({ id }) => id === ARCHES.place) ?? { x: 0, z: 0, radius: 0 };
/** Nearer than this to the middle of the arches, the button for a race is there. */
const RACE_NEAR = 42;
const WHITE = new THREE.Color(0xffffff);

export interface KitWorld {
  sparks: Sparks;
  me: () => string;
  ask: (request: KitRequest) => void;
  play: (request: PlayRequest) => void;
  say: (words: string) => void;
  /** Says a thing that came by itself, where it is in nobody's way. */
  brought: (words: string) => void;
  sound: (effect: Effect, options?: EffectOptions) => void;
  soundAt: (effect: Effect, x: number, z: number, options?: EffectOptions) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  panel: Omit<KitPanelOptions, 'facts' | 'power' | 'prop' | 'coat'>;
  facts: () => Omit<ReturnType<KitPanelOptions['facts']>, 'on' | 'prop' | 'sails' | 'races'>;
  animal: () => string;
}

const nameOf = (id: string, list: readonly { id: string; name: string }[]): string =>
  list.find((one) => one.id === id)?.name ?? id;
const secondsText = (seconds: number): string => (Math.ceil(seconds * 10) / 10).toFixed(1);

/** What the page knows of clothes that help, of what comes by itself, and of boats with character. */
export class KitDesk {
  readonly panel: KitPanel;
  on: readonly string[] = [];
  private prop: { rodId: string; caught: number } | undefined;
  private sails: Sails = { known: [], worn: '' };
  private races = { sailed: 0, won: 0 };
  /** The race the player is in, and the moment of its call on the page's clock. */
  private race: { view: RaceView; call: number | undefined; gusted: boolean } | undefined;
  private gustUntil = 0;
  private restedAt = 0;
  private counted = Number.POSITIVE_INFINITY;
  private seconds = 0;
  private readonly target = new THREE.Vector3();

  constructor(private readonly world: KitWorld) {
    this.panel = new KitPanel({
      ...world.panel,
      facts: () => ({
        ...world.facts(),
        on: this.on,
        prop: this.prop,
        sails: this.sails,
        races: this.races,
      }),
      power: (key, on) => world.ask({ type: 'power', key, on }),
      prop: (rodId) => world.ask(rodId ? { type: 'prop', rodId } : { type: 'take' }),
      coat: (coat) => world.play({ type: 'coat', coat }),
    });
  }

  // ---------------------------------------------------------------- what the room says

  hear(message: KitMessage): void {
    const { world } = this;
    switch (message.type) {
      case 'clothes':
        this.on = message.on;
        break;
      case 'prop': {
        const { rodId, caught, why } = message;
        const was = this.prop;
        this.prop = rodId ? { rodId, caught } : undefined;
        if (rodId && was?.rodId !== rodId) {
          world.sound('plunk', { size: 1 });
          world.say(`Your ${nameOf(rodId, RODS)} stands by itself now.`);
          this.panel.close();
        } else if (!rodId && why === 'left') {
          world.brought('You left your second rod behind, and somebody brought it after you.');
        }
        break;
      }
      case 'brought':
        this.brought(message);
        break;
      case 'refused':
        world.say(KIT_WORDS[message.problem]);
        break;
    }
    if (this.panel.isOpen) this.panel.refresh();
  }

  private brought(message: Extract<KitMessage, { type: 'brought' }>): void {
    const { world } = this;
    const what =
      'fish' in message
        ? `a ${nameOf(message.fish.fishId, FISH)}, ${(message.fish.grams / 1000).toFixed(2)} kg`
        : `a piece of bait: ${nameOf(message.bait, BAITS)}`;
    world.brought(
      message.by === 'rod'
        ? `Your second rod has ${what}.`
        : `${world.animal()} brings you ${what}.`,
    );
    world.sound('pickUp');
  }

  hearPlay(message: PlayMessage): void {
    const { world } = this;
    switch (message.type) {
      case 'sails':
        this.sails = { known: message.known, worn: message.worn };
        break;
      case 'races':
        this.races = { sailed: message.sailed, won: message.won };
        break;
      case 'did':
        this.restedAt = this.seconds + message.rests;
        if (message.helps) world.say('Fish near here will bite a little sooner for a minute.');
        break;
      case 'race':
        this.heardRace(message.race);
        break;
      case 'early':
        world.sound('bowlWrong');
        world.say(`Too soon by ${secondsText(message.left)} s. Go round again.`);
        break;
      case 'gust':
        this.gustUntil = this.seconds + message.seconds;
        if (this.race) this.race.gusted = true;
        world.sound('whistle', { size: 2 });
        break;
      case 'raced':
        this.raced(message);
        break;
      case 'refused':
        world.say(PLAY_WORDS[message.problem]);
        break;
    }
    if (this.panel.isOpen) this.panel.refresh();
  }

  private heardRace(view: RaceView | null): void {
    const { race, world } = this;
    if (!view) {
      this.race = undefined;
      return;
    }
    if (view.state === 'runs' && race?.view.state !== 'runs') {
      world.sound('bell');
      this.counted = 4;
    }
    const call = view.call === undefined ? undefined : this.seconds + view.call / 1000;
    this.race = { view, call, gusted: view.state === 'runs' && race?.gusted === true };
  }

  private raced({ home, place, sailed, won }: Extract<PlayMessage, { type: 'raced' }>): void {
    this.race = undefined;
    this.gustUntil = 0;
    this.races = { sailed, won };
    const lines = home.map(
      ({ name, boat, seconds }, i) =>
        `${i + 1}. ${name}, ${nameOf(boat, BOATS)}, ${secondsText(seconds)} s`,
    );
    const title =
      home.length < 2
        ? 'Nobody to beat'
        : place === 1
          ? 'You were home first'
          : place
            ? `You came home number ${place}`
            : 'They are home without you';
    this.world.announce('A race through the arches', title, lines);
    this.world.sound(place === 1 && home.length > 1 ? 'courseDone' : 'bell');
  }

  forget(): void {
    this.race = undefined;
    this.prop = undefined;
    this.gustUntil = 0;
  }

  // ---------------------------------------------------------------- boats

  /** A boat has done its act, its own or somebody else's. */
  acted(boatId: string, beam: number, at: Pose): void {
    const act = actOf(boatId);
    if (!act) return;
    throwUp(act, this.world.sparks, at, beam);
    const { sound, note, size } = act;
    this.world.soundAt(sound, at.x, at.z, {
      ...(note !== undefined && { note }),
      ...(size !== undefined && { size }),
    });
  }

  /** The button for the act at the helm: what it says, or nothing while the boat rests or races. */
  actOf(boatId: string | undefined): string | undefined {
    // Nothing more over the boat than there has to be while it races: a phone has little room.
    if (this.race?.view.state === 'runs') return undefined;
    const act = boatId === undefined ? undefined : actOf(boatId);
    return act && this.seconds >= this.restedAt ? act.name : undefined;
  }

  act(): void {
    if (this.seconds >= this.restedAt) this.world.play({ type: 'act' });
  }

  /** Metres a second more that the player's own boat makes now. */
  get gust(): number {
    return this.seconds < this.gustUntil ? RACES.gust.more : 0;
  }

  /** What there is to do about a race for somebody at their helm. */
  use(at: { x: number; z: number }): { label: string; use: () => void; away: number } | undefined {
    const { race, world } = this;
    const away = Math.hypot(at.x - PLACE.x, at.z - PLACE.z);
    if (race?.view.state === 'runs') {
      const own = race.view.racers.find(({ id }) => id === world.me());
      if (race.gusted || !own || own.gate === 0 || own.home !== undefined) return undefined;
      return { label: 'Take your gust', away: 0, use: () => world.play({ type: 'gust' }) };
    }
    if (race) {
      const use = (): void => world.play({ type: 'race', ready: false });
      return { label: 'Rather not race', away: 30, use };
    }
    if (away > RACE_NEAR) return undefined;
    const use = (): void => world.play({ type: 'race', ready: true });
    return { label: 'Race somebody', away: 30, use };
  }

  /** The line at the top while a race is on. */
  get goal(): string | undefined {
    const { race, seconds, world } = this;
    if (!race) return undefined;
    const { view, call } = race;
    if (view.state === 'gathers') {
      if (call === undefined) return 'Ready to race. Waiting for a second boat';
      return `${view.racers.length} boats ready. The call in ${Math.max(0, Math.ceil(call - seconds))}`;
    }
    const own = view.racers.find(({ id }) => id === world.me());
    if (!own || call === undefined) return undefined;
    const others = view.racers.filter(({ id }) => id !== own.id);
    if (own.home !== undefined) return `Home in ${secondsText(own.home)} s. Waiting for the others`;
    const left = call + own.after - seconds;
    if (left > 0) return `Behind the first arch. You may go in ${Math.ceil(left)}`;
    const ahead = others.filter(({ gate, home }) => home !== undefined || gate > own.gate).length;
    const where = ahead === 0 ? 'nobody ahead' : `${ahead} ahead`;
    const arches = ARCHES.course.length;
    return own.gate === 0
      ? 'Go! Under the first arch'
      : `Arch ${Math.min(arches, own.gate + 1)} of ${arches}, ${where}`;
  }

  /** Where the marker stands: in the arch the player goes under next. */
  get next(): THREE.Vector3 | undefined {
    const { race } = this;
    if (race?.view.state !== 'runs') return undefined;
    const own = race.view.racers.find(({ id }) => id === this.world.me());
    const gate = own && own.home === undefined ? ARCHES.course[own.gate] : undefined;
    const arch = gate && ARCHES.arches[gate.arch];
    return arch && this.target.set((arch.left + arch.right) / 2, 3, arch.z);
  }

  /** `own`: the player's boat while they are at its helm. */
  update(seconds: number, own: Pose | undefined): void {
    this.seconds = seconds;
    const { race } = this;
    if (race?.view.state === 'runs' && race.call !== undefined) {
      const mine = race.view.racers.find(({ id }) => id === this.world.me());
      const left = Math.ceil(race.call + (mine?.after ?? 0) - seconds);
      if (left < this.counted && left >= 0 && left < 4) {
        this.counted = left;
        this.world.sound(left === 0 ? 'bell' : 'stoneTurn');
      }
    }
    if (own && this.gust > 0 && Math.random() < 0.5) {
      const back = own.facing + Math.PI;
      this.world.sparks.add({
        x: own.x + (Math.random() - 0.5) * 3,
        y: 0.8 + Math.random() * 2,
        z: own.z + (Math.random() - 0.5) * 3,
        vx: Math.sin(back) * 5,
        vz: Math.cos(back) * 5,
        life: 0.6,
        ramp: [WHITE],
        shapes: ['pair', 'dot'],
      });
    }
  }
}
