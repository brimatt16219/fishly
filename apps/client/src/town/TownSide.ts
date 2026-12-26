import {
  CAMPS,
  FISH,
  INNS,
  type Inn,
  innOf,
  KNOWERS,
  type Knower,
  type Place,
  RARITIES,
  type Townsperson,
  VARIANTS,
} from '@fishly/content';
import {
  type BagFish,
  type FishVariant,
  fishName,
  isTime,
  type Noticed,
  type TownMessage,
  type TownRequest,
  variantOf,
} from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import type { TalkExtra, TalkPage } from '../quests/QuestTalk';
import { KEPT_SPACE } from '../ui/ListPanel';

const FACTS = { fish: FISH, rarities: RARITIES };
const DATA = { fish: FISH, variants: VARIANTS };
/** Dangers named at once, besides the first, and fish to choose one from: a thumb has to get past them. */
const MOST_DANGERS = 2;
const MOST_FISH = 10;
/** Seconds it is dark for whoever lies down. */
const SLEEPS = 1.9;

/** Every bed one may begin in. */
const BEDS: readonly Inn[] = [...INNS, ...CAMPS];

const BEGINS = 'Next time you come, this is where you begin.';

const PROBLEMS = {
  away: 'Step closer to the bed.',
  trading: 'Finish your trade first.',
  unknown: 'There is no bed there.',
} as const;

export interface TownSideOptions {
  /** What somebody pours, to be brought up with them. */
  drinks?: (person: string) => TalkExtra[];
  ask: (request: TownRequest) => void;
  /** What the page knows of the player and the hour, as people notice it. */
  noticed: () => Noticed;
  carried: () => readonly BagFish[];
  picture: (fishId: string, variant?: FishVariant) => HTMLElement | undefined;
  /** What the town of somebody who knows it all still has for the player, a line each. */
  left: (knower: Knower) => string[];
  /** Whether the player may lie down now; it stops their steps if so. */
  mayRest: () => boolean;
  /** Black over the picture for so many seconds. */
  dark: (seconds: number) => void;
  say: (words: string) => void;
}

/** The page's side of the large towns' inns, and of whoever knows it all there. */
export class TownSide {
  private readonly options: TownSideOptions;
  /** The inn or the camp the player's bed is in, as the room has it. */
  private bed: string | null = null;
  /** Where it was before the player asked for another, until the room has answered. */
  private bedBefore: string | null = null;
  /** They have lain down, and the room has yet to say so. */
  private isLying = false;

  constructor(options: TownSideOptions) {
    this.options = options;
  }

  /** Where the player's bed is, for tests. */
  get bedIn(): string | null {
    return this.bed;
  }

  /** The button by each bed. */
  get uses(): { label: string; places: readonly Place[]; use: () => void }[] {
    return BEDS.map(({ id: town, bed }) => ({
      label: 'Go to bed',
      places: [bed],
      use: () => {
        if (!this.options.mayRest()) return;
        this.isLying = true;
        this.bedBefore = this.bed;
        this.options.dark(SLEEPS);
        this.options.ask({ type: 'sleep', town });
      },
    }));
  }

  hear(message: TownMessage): void {
    const { say } = this.options;
    switch (message.type) {
      case 'bed':
        this.bed = message.town;
        break;
      case 'slept': {
        this.bed = message.town;
        // Whoever asked the keeper has heard it from them.
        if (!this.isLying) return;
        this.isLying = false;
        const inn = innOf(message.town);
        if (inn) say(message.isNew ? `${inn.name}. ${BEGINS}` : `You slept well. ${inn.name}.`);
        break;
      }
      case 'woke': {
        const inn = innOf(message.town);
        if (inn) say(`Good morning. ${inn.name}.`);
        break;
      }
      case 'refused':
        this.isLying = false;
        this.bed = this.bedBefore;
        say(PROBLEMS[message.problem]);
        break;
    }
  }

  /** What else there is to bring up with somebody of a town, besides quests and fish. */
  extras({ id }: Townsperson): TalkExtra[] {
    const drinks = this.options.drinks?.(id) ?? [];
    const inn = BEDS.find(({ person }) => person === id);
    if (inn) return [this.askForBed(inn), ...drinks];
    const knower = KNOWERS.find(({ person }) => person === id);
    if (!knower) return drinks;
    return [
      { label: 'What is dangerous here?', say: () => ({ lines: this.dangersOf(knower) }) },
      { label: 'What is left for me here?', say: () => ({ lines: this.leftIn(knower) }) },
      { label: 'What is my fish worth?', say: () => this.fishOf(knower) },
    ];
  }

  private askForBed({ id: town, gives, has }: Inn): TalkExtra {
    if (this.bed === town) return { label: 'Is my bed made?', say: () => ({ lines: [has] }) };
    return {
      label: 'A bed, please',
      say: () => {
        this.options.ask({ type: 'sleep', town });
        this.bedBefore = this.bed;
        this.bed = town;
        return { lines: [gives, BEGINS] };
      },
    };
  }

  /** The first always, and the next few that the player has still to hear of. */
  private dangersOf({ dangers: [first, ...rest] }: Knower): string[] {
    const now = this.options.noticed();
    const open = rest.filter(({ until }) => !until || !isTime(until, now, {}, FACTS));
    return [first, ...open.slice(0, MOST_DANGERS)].map(({ line }) => line);
  }

  private leftIn(knower: Knower): string[] {
    const lines = this.options.left(knower);
    return lines.length > 0 ? [knower.left.some, ...lines] : [knower.left.none];
  }

  /** The player's own fish, the dearest first, to have one priced. It stays in the bag. */
  private fishOf(knower: Knower): TalkPage {
    const fish = [...this.options.carried()].sort((a, b) => b.value - a.value).slice(0, MOST_FISH);
    if (fish.length === 0) return { lines: [knower.empty] };
    return {
      lines: ['Which one? Hold it up. No, higher.'],
      choices: fish.map((one) => {
        const icon = this.options.picture(one.fishId, variantOf(one));
        return {
          label: `${fishName(one, DATA)}, ${formatWeight(one.grams).replace(' ', KEPT_SPACE)}`,
          ...(icon && { icon }),
          say: () => ({ lines: [this.priceOf(knower, one)] }),
        };
      }),
      closeLabel: 'Never mind',
    };
  }

  private priceOf({ price }: Knower, one: BagFish): string {
    const coins = `${one.value.toLocaleString('en-GB')} ${one.value === 1 ? 'coin' : 'coins'}`;
    return price.replace('{fish}', fishName(one, DATA)).replace('{coins}', coins);
  }
}
