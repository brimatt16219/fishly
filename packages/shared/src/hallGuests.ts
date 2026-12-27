import {
  type AquariumRules,
  type FishSpecies,
  GREAT_PAGE,
  type HallGuest,
  type HallGuestTopic,
} from '@fishly/content';
import type { TankView } from './hall.ts';
import { stream, streamSeed } from './random.ts';

/**
 * Who comes to look at an aquarium today, and of which fish they speak
 * (`packages/content/src/hallGuests.ts`). The room says who and which; the page finds the
 * fish in its tank and gives them their words.
 */
export interface HallGuestView {
  person: string;
  /** The fish they came for, by its item id: it swims in this tank now. */
  fish: string;
  tank: string;
  topic: HallGuestTopic;
  /** Which of their lines for that. */
  line: number;
}

/** What counts as rare to them. */
const RARE = ['epic', 'legendary', 'mythic', 'exotic', 'prismatic', 'secret', 'divine'];

type SeenFish = TankView['fish'][number];

function topicsOf(fish: SeenFish, species: FishSpecies): HallGuestTopic[] {
  return [
    ...(fish.shiny ? (['shiny'] as const) : []),
    ...(fish.coat ? (['coat'] as const) : []),
    ...(species.area === GREAT_PAGE ? (['great'] as const) : []),
    ...(RARE.includes(species.rarity) ? (['rare'] as const) : []),
    ...(fish.size === 'giant' ? (['large'] as const) : []),
    ...(fish.size === 'tiny' ? (['tiny'] as const) : []),
    ...(fish.favourite ? (['kept'] as const) : []),
    'any',
  ];
}

/** `owner` and `day` choose who comes. Nobody does while no fish is in a tank. */
export function hallGuest(
  guests: readonly HallGuest[],
  species: readonly FishSpecies[],
  tanks: readonly TankView[],
  owner: string,
  day: string,
): HallGuestView | undefined {
  const random = stream(streamSeed(hash(owner), day), 'aquarium guest');
  const kindOf = (fishId: string) => species.find((entry) => entry.id === fishId);
  const waters = new Set(
    tanks.flatMap(({ fish }) => fish.map(({ fishId }) => kindOf(fishId)?.area as string)),
  );
  const may = guests.filter(({ from }) => from === undefined || waters.has(from));
  const guest = may[Math.floor(random() * may.length)];
  // Drawn whether they are used or not, so that a fish more or less changes as little as may be.
  const [byFish, byLine] = [random(), random()];
  if (!guest) return undefined;
  const seen = tanks.flatMap(({ id, fish }) =>
    fish.flatMap((one) => {
      const kind = kindOf(one.fishId);
      if (!kind) return [];
      const topic = topicsOf(one, kind).find((entry) => guest.lines[entry]) ?? 'any';
      return [{ tank: id, fish: one.id, topic }];
    }),
  );
  // One that they have something of their own to say of, if there is one.
  const special = seen.filter(({ topic }) => topic !== 'any');
  const from = (special.length > 0 ? special : seen).sort((a, b) => (a.fish < b.fish ? -1 : 1));
  const about = from[Math.floor(byFish * from.length)];
  if (!about) return undefined;
  const lines = guest.lines[about.topic] ?? guest.lines.any;
  return { person: guest.person, ...about, line: Math.floor(byLine * lines.length) };
}

function hash(text: string): number {
  let sum = 7;
  for (let i = 0; i < text.length; i++) sum = (Math.imul(sum, 31) + text.charCodeAt(i)) >>> 0;
  return sum;
}

/** Their words, with the fish called by its name. */
export function hallGuestWords(
  guests: readonly HallGuest[],
  { person, topic, line }: HallGuestView,
  fish: string,
): string {
  const lines = guests.find((one) => one.person === person)?.lines;
  const words = lines?.[topic]?.[line] ?? lines?.any[0] ?? '';
  return words.replaceAll('{fish}', fish);
}

/** What a player has of a choice between two prizes: nothing to take yet, one to take, or the other to buy. */
export type ChoiceState = 'waits' | 'choose' | 'taken';

export function choiceState(
  { decor }: Pick<AquariumRules, 'decor'>,
  quest: string,
  isDone: boolean,
  has: (id: string) => number,
): ChoiceState {
  if (!isDone) return 'waits';
  return decor.some((one) => one.choice === quest && has(one.id) > 0) ? 'taken' : 'choose';
}
