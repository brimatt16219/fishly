import { FISH, type LateRules } from '@fishly/content';
import {
  type BagFish,
  type BagView,
  type LateProblem,
  mayLay,
  moonsToCome,
  tollOf,
} from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import type { Kept } from '../ui/GameWindow';
import { type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { CREAM, DARK, NAVY, PALETTE, SHADE } from '../ui/palette';
import { blank, fill, type Sprite } from '../ui/pixelArt';
import { countdown, doorNow, type LateState } from './state';

export const LATE_PROBLEMS: Readonly<Record<LateProblem, string>> = {
  away: 'You are too far off for that.',
  busy: 'Not with a line in the water.',
  trading: 'Finish your trade first.',
  fish: 'That is not the fish it named.',
  open: 'One door is down already. It does one at a time.',
  moon: 'There is a moon out tonight. Two would be talked about.',
  rests: 'It is only just asleep again. Leave it a while.',
};

const SIDE = 23;
/** Of a moon's width, how much is lit, from none round to the rind. */
const LIT = [0, 0.18, 0.5, 0.8, 1, 0.8, 0.5, 0.18] as const;

/** One of the eight moons, on a piece of night. */
export function moonPicture(phase: number): Sprite {
  const out = blank(SIDE, SIDE);
  const middle = (SIDE - 1) / 2;
  const lit = LIT[phase % LIT.length] ?? 0;
  for (let y = 0; y < SIDE; y++) {
    const half = Math.sqrt(Math.max(0, (middle + 0.4) ** 2 - (y - middle) ** 2));
    for (let x = 0; x < SIDE; x++) {
      // From -1 at one limb to 1 at the other; it grows from the right and goes to the left.
      const across = (x - middle) / Math.max(half, 0.5);
      if (Math.abs(x - middle) > half) continue;
      const from = phase <= 4 ? across : -across;
      const isLit = lit > 0 && from >= 1 - 2 * lit;
      const isRim = Math.abs(x - middle) > half - 1 || y === 0 || y === SIDE - 1;
      fill(out, x, y, 1, 1, isLit ? (isRim ? SHADE : CREAM) : isRim ? DARK : NAVY);
    }
  }
  if (lit >= 0.8) {
    for (const [x, y, wide] of [
      [12, 6, 3],
      [10, 13, 2],
      [14, 15, 2],
    ] as const) {
      fill(out, x, y, wide, wide - 1, SHADE);
    }
  }
  return out;
}

const speciesOf = (fishId: string | undefined) => FISH.find(({ id }) => id === fishId);

/** The board by the Moon Basin: tonight's moon, and in how many nights each of the others comes. */
export class MoonPanel extends ListPanel {
  constructor(
    private readonly rules: LateRules,
    private readonly state: LateState,
  ) {
    super('moons');
  }

  protected override get page(): string {
    return 'moons';
  }

  protected override get purse(): number {
    return 0;
  }

  open(): void {
    this.show();
  }

  /** Another day, or another hour. */
  turned(): void {
    this.refresh();
  }

  protected override draw(): ListPage {
    const { moon } = this.rules;
    const { day } = this.state;
    return {
      title: 'The eight nights',
      sides: 0,
      lines: 2,
      body: moonsToCome(this.rules, day).map(({ phase, nights }): Row => {
        const when = nights === 0 ? 'Tonight' : nights === 1 ? 'Tomorrow' : `In ${nights} nights`;
        const k = moon.phases.indexOf(phase);
        return {
          key: phase.id,
          name: phase.name,
          count: when,
          picture: this.iconPicture(moonPicture(k), PALETTE),
          details: [k === 0 ? 'The door is bare' : 'Its own fish'],
        };
      }),
      hint: `The water comes at ${moon.rises}:00 and goes at ${moon.sets}:00.`,
    };
  }
}

export interface TollOptions {
  rules: LateRules;
  state: LateState;
  seconds: () => number;
  pay: (door: string, fish: string) => void;
  picture: (fishId: string) => HTMLElement | undefined;
}

/** What the Toll Rock says: a fish for each of its five doors, another one each day. */
export class TollPanel extends ListPanel {
  private bag: BagView | undefined;

  constructor(private readonly options: TollOptions) {
    super('toll');
  }

  protected override get page(): string {
    return 'toll';
  }

  protected override get purse(): number {
    return 0;
  }

  protected override get kept(): Kept {
    return { line: true };
  }

  open(): void {
    this.show();
  }

  setBag(bag: BagView): void {
    this.bag = bag;
    this.refresh();
  }

  /** Another day has come, or a door has moved. */
  turned(): void {
    this.refresh();
  }

  /** The one it would take: the lightest that is no favourite, and nothing special. */
  private giving(fishId: string | undefined): BagFish | undefined {
    return (this.bag?.fish ?? [])
      .filter((fish) => fish.fishId === fishId && mayLay(fish))
      .sort((a, b) => a.value - b.value || a.grams - b.grams)[0];
  }

  protected override draw(): ListPage {
    const { rules, state, seconds, pay, picture } = this.options;
    const down = doorNow(state, seconds());
    const open = rules.toll.doors.find(({ id }) => id === down?.id);
    return {
      title: 'The Toll Rock',
      line: open && down ? `${open.name} is down: ${countdown(down.left)}` : 'A FISH. FOR A DOOR.',
      sides: 1,
      body: rules.toll.doors.map(({ id, name, behind }): Row => {
        const asked = tollOf(rules, state.day, id);
        const wants = speciesOf(asked)?.name ?? 'a fish';
        const mine = this.giving(asked);
        const give = this.button('Pay', () => {
          if (!mine) return;
          this.ask(
            `One ${wants} of ${formatWeight(mine.grams)}, gone for good, and ${name.toLowerCase()} is down for ten minutes?`,
            () => pay(id, mine.id),
          );
        });
        give.setAttribute('aria-label', `Pay for ${name.toLowerCase()} with a ${wants}`);
        give.disabled = !mine || down !== undefined;
        const drawn = asked ? picture(asked) : undefined;
        return {
          key: id,
          name,
          details: [{ words: `Wants: ${wants}`, as: mine ? 'taken' : 'todo' }, behind],
          buttons: [give],
          ...(drawn && { picture: drawn }),
        };
      }),
      hint: 'It names other fish each noon. Behind a door they bite sooner, and grow larger.',
    };
  }
}
