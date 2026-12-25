import { INSIDE_ROOMS, NIGHT, type Place } from '@fishly/content';
import type { NightMessage, NightProblem, NightRequest } from '@fishly/shared';
import { drawFlames } from '../boss/drawLine';
import { chooseInterfacePixel } from '../render/resolution';
import { PALETTE } from '../ui/palette';
import { paint } from '../ui/pixelArt';

/** Seconds it is dark for whoever lies down, and gets up. */
const SLEEPS = 1.6;
/** The room's file is sent for this near the pillow, in metres. */
const SENT_WITHIN = 30;
export const NIGHT_PACK = 'inside-night';

const PROBLEMS: Readonly<Record<NightProblem, string>> = {
  away: 'Step closer to the pillow.',
  trading: 'Finish your trade first.',
  level: `You lie down, and it is only stone. Come back at level ${NIGHT.level}.`,
  few: `You have too little to dream of. Land ${NIGHT.different} different great fish or bosses first.`,
  full: 'Somebody dreams in every corner of it. Come back in a few minutes.',
  off: 'It is only stone today.',
};

type State = Extract<NightMessage, { type: 'state' }>;

/** What the night says of how it stands. `left`: seconds until the clock moves it on. */
export function nightWords({ phase, watch, fish }: State, left: number): string {
  const seconds = Math.max(0, Math.ceil(left));
  switch (phase) {
    case 'gathers':
      return `You fall asleep. Others may still lie down: ${seconds}`;
    case 'between':
      return fish === 0 ? `Watch ${watch + 1} begins...` : 'Something else is coming...';
    case 'fights':
      return '';
    case 'rests':
      return `The window is lit. Wake up there, or sleep on: ${seconds}`;
    case 'ends':
      return 'It is nearly morning.';
  }
}

/** Where in the night one is. */
export const nightCount = ({ watch, fish }: State): string =>
  `Watch ${watch + 1}: ${fish} of ${NIGHT.watch}`;

export interface NightSideOptions {
  ask: (request: NightRequest) => void;
  /** Whether the player may lie down now; it stops their steps if so. */
  mayRest: () => boolean;
  /** Black over the picture for so many seconds. */
  dark: (seconds: number) => void;
  say: (words: string, seconds: number) => void;
  announce: (heading: string, title: string, lines: readonly string[]) => void;
  play: (sound: 'special' | 'bossSnap' | 'page') => void;
  /** Sends for the models of its room. */
  fetch: (pack: string) => void;
  me: () => string | undefined;
  nameOf: (id: string) => string | undefined;
}

/**
 * The page's side of the Unquiet Night: the button by the pillow, and what is over the
 * picture while one dreams. The great fish themselves are drawn as those out in the world.
 */
export class NightSide {
  readonly top = document.createElement('div');
  private readonly count = document.createElement('b');
  private readonly flames = document.createElement('canvas');
  private readonly others = document.createElement('span');
  private readonly says = document.createElement('span');
  private state: State | undefined;
  /** When it was heard, by the page's clock. */
  private at = 0;
  private now = 0;
  private drawn = '';

  constructor(private readonly options: NightSideOptions) {
    this.top.id = 'night-top';
    this.top.className = 'fight-top hunt-top';
    this.top.hidden = true;
    this.top.setAttribute('role', 'status');
    this.others.className = 'says';
    this.says.className = 'says';
    this.top.append(this.flames, this.count, this.others, this.says);
  }

  /** How the night stands, for tests. */
  get stands(): State | undefined {
    return this.state;
  }

  static isIn(room: string | undefined): boolean {
    return room !== undefined && NIGHT.rooms.includes(room);
  }

  get uses(): { label: string; places: readonly Place[]; use: () => void }[] {
    return [
      {
        label: 'Lie down on the pillow',
        places: [NIGHT.pillow],
        use: () => {
          if (this.options.mayRest()) this.options.ask({ type: 'lie' });
        },
      },
    ];
  }

  hear(message: NightMessage): void {
    const { say, announce, dark, play } = this.options;
    switch (message.type) {
      case 'state': {
        const isNew = this.state === undefined;
        this.state = message;
        this.at = this.now;
        if (!isNew) return;
        dark(SLEEPS);
        play('special');
        announce('You dream', 'The Unquiet Night', [
          `${NIGHT.watch} great fish are a watch. You have ${NIGHT.flames} flames.`,
          'One that gets away costs a flame, and so does sleeping through one.',
        ]);
        break;
      }
      case 'fish':
        if (message.slept) say('It was landed without you. That costs you a flame.', 5);
        else if (message.lost) say('It got away, and took a flame with it. It comes again!', 5);
        if (message.lost) play('bossSnap');
        break;
      case 'watch': {
        const { watch, coins, xp } = message;
        const pay = `${coins.toLocaleString('en-GB')} coins, ${xp.toLocaleString('en-GB')} XP`;
        announce('You slept through', `Watch ${watch + 1}`, [
          coins > 0 ? pay : 'It has paid you this week already.',
        ]);
        break;
      }
      case 'woke':
        this.clear();
        dark(SLEEPS);
        if (message.why === 'flames') say('Your last flame is out. You are wide awake.', 7);
        else if (message.why === 'over') say('It is morning, at whatever hour it is.', 6);
        else say('You wake up. What you slept through is yours.', 6);
        break;
      case 'refused':
        say(PROBLEMS[message.problem], 6);
        break;
    }
  }

  /** The connection is gone. */
  clear(): void {
    this.state = undefined;
    this.top.hidden = true;
  }

  /** Call every frame. Gives how much of the top of the picture it takes, in CSS pixels. */
  update(now: number, at: { x: number; z: number }, top: number, covered: boolean): number {
    this.now = now;
    const { state } = this;
    const { pillow } = NIGHT;
    if (Math.hypot(at.x - pillow.x, at.z - pillow.z) < SENT_WITHIN) this.options.fetch(NIGHT_PACK);
    const isShown = state !== undefined && !covered && isInNight(at);
    if (this.top.hidden === isShown) this.top.hidden = !isShown;
    if (!state || !isShown) return 0;
    const place = `${Math.round(top)}px`;
    if (this.top.style.top !== place) this.top.style.top = place;
    const me = this.options.me();
    const own = state.sleepers.find(({ id }) => id === me)?.flames ?? 0;
    const ratio = window.devicePixelRatio;
    if (this.drawn !== `${own} ${ratio}`) {
      this.drawn = `${own} ${ratio}`;
      const pixel = chooseInterfacePixel(ratio);
      paint(this.flames, drawFlames(own, NIGHT.flames), PALETTE, pixel, ratio);
    }
    const others = state.sleepers
      .filter(({ id }) => id !== me)
      .map(({ id, flames }) => `${this.options.nameOf(id) ?? 'Somebody'} ${flames}`)
      .join(', ');
    this.write(this.count, nightCount(state));
    this.write(this.others, others);
    this.write(this.says, nightWords(state, state.left - (now - this.at)));
    return this.top.offsetHeight + 4;
  }

  private write(element: HTMLElement, words: string): void {
    if (element.textContent !== words) element.textContent = words;
    if (element.hidden !== (words === '')) element.hidden = words === '';
  }
}

const ROOMS = INSIDE_ROOMS.filter(({ room }) => NIGHT.rooms.includes(room.id));
const isInNight = ({ x, z }: { x: number; z: number }): boolean =>
  ROOMS.some(({ sea }) => Math.hypot(sea.x - x, sea.z - z) < sea.radius);
