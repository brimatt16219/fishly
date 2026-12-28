import { FISH, type Joke, SEA_EVENTS } from '@fishly/content';
import { type BagFish, bakes, jokeOf, type SeaEventPay, type SeaEventsView } from '@fishly/shared';

/** What the page says of the things that a whole sea shares, apart from drawing them (`SeaEventsShow.ts`). */

const { night, cake, tiny, joke: jokes } = SEA_EVENTS;
/** An order of rarity to choose by, the plainest first. */
const PLAIN = ['common', 'uncommon', 'rare'];

/** The fish of a bag that goes into the cake: the plainest one of a kind that is not in it, and of those the last. */
export function forTheCake(
  bag: readonly BagFish[],
  inIt: readonly string[],
): { id: string; name: string } | undefined {
  const fits = [...bag].reverse().flatMap((one) => {
    const kind = FISH.find(({ id }) => id === one.fishId);
    return kind && bakes(cake, inIt, one, kind.rarity)
      ? [{ id: one.id, name: kind.name, rank: PLAIN.indexOf(kind.rarity) }]
      : [];
  });
  const least = Math.min(...fits.map(({ rank }) => rank));
  const found = fits.find(({ rank }) => rank === least);
  return found && { id: found.id, name: found.name };
}

const festivalOf = (id: string) => tiny.festivals.find((one) => one.id === id);

export const minutesTo = (ends: number, now: number): number =>
  Math.max(1, Math.ceil((ends - now) / 60_000));

const inMinutes = (minutes: number): string =>
  minutes === 1 ? 'in a minute' : `in ${minutes} minutes`;

const upper = (words: string): string => `${words.charAt(0).toUpperCase()}${words.slice(1)}`;

/** Something to tell the player once they are free to read it. `on`: whether it still holds. */
export interface News {
  words: string;
  on: (view: SeaEventsView) => boolean;
}

/** What is new since the last view. Without one, everything that is on is, for whoever has just come. */
export function newsSince(before: SeaEventsView | undefined, after: SeaEventsView): News[] {
  const news: News[] = [];
  const lights = after.night;
  if (lights) {
    const was = before?.night?.slot === lights.slot ? before.night : undefined;
    const on = ({ night: now }: SeaEventsView) =>
      now?.slot === lights.slot && now.step === lights.step;
    const isDone = lights.step >= night.steps;
    if (was ? lights.step > was.step : !isDone) {
      const step = was && !isDone ? night.words.steps[lights.step - 1] : undefined;
      news.push({ words: isDone ? night.words.done : (step ?? night.words.comes), on });
    }
  }
  const baking = after.cake;
  if (baking) {
    const was = before?.cake?.slot === baking.slot ? before.cake : undefined;
    const on = ({ cake: now }: SeaEventsView) =>
      now?.slot === baking.slot && now.done === baking.done;
    if (!was || was.done !== baking.done) {
      if (!baking.had) news.push({ words: baking.done ? cake.words.done : cake.words.comes, on });
    }
  }
  const fair = after.tiny;
  const festival = fair && festivalOf(fair.id);
  if (fair && festival) {
    const was = before?.tiny?.slot === fair.slot ? before.tiny : undefined;
    const isBroken = fair.parts !== undefined;
    const on = ({ tiny: now }: SeaEventsView) =>
      now?.slot === fair.slot && (now.parts !== undefined) === isBroken;
    const left = minutesTo(fair.ends, after.now);
    const where = `${upper(festival.where)}, for ${left === 1 ? 'a minute' : `${left} minutes`}.`;
    if (!was || (was.parts !== undefined) !== isBroken) {
      if (isBroken) news.push({ words: `${festival.broken?.finds} ${where}`, on });
      else if (was) news.push({ words: festival.broken?.mended ?? '', on });
      else news.push({ words: `${festival.name} has begun. ${festival.comes} ${where}`, on });
    }
  }
  const { joke } = after;
  if (joke && before?.joke?.id !== joke.id) {
    const words = jokeOf(jokes, joke.id)?.line;
    if (words) news.push({ words, on: ({ joke: now }) => now?.id === joke.id });
  }
  return news;
}

const PAID: Readonly<Record<SeaEventPay, string>> = {
  night: 'For your fish to the small lights',
  cake: 'Your share of the cake',
  slice: 'You had a slice, and found something in it',
  tiny: 'For keeping the festival',
};

export const paidWords = (of: SeaEventPay, coins: number, xp: number): string =>
  `${PAID[of]}: ${coins.toLocaleString('en-GB')} coins and ${xp.toLocaleString('en-GB')} XP.`;

/** The row over the game for a festival whose water the player is by. */
export function tinyGoal(view: NonNullable<SeaEventsView['tiny']>): string | undefined {
  const festival = festivalOf(view.id);
  if (!festival) return undefined;
  if (view.parts) {
    const home = view.parts.filter(({ x, by }) => x === undefined && by === undefined).length;
    return `Bring its parts to the pole: ${home} of ${view.parts.length}`;
  }
  if (!view.had) return `${upper(festival.asks)}: ${view.mine.length} of ${tiny.asks}`;
  return view.lit < tiny.lamps ? `Lamps lit: ${view.lit} of ${tiny.lamps}` : undefined;
}

export const nightGoal = ({ step, got, needs }: NonNullable<SeaEventsView['night']>) =>
  step >= night.steps
    ? undefined
    : `Small lights: step ${step + 1} of ${night.steps}, ${needs - got} more fish`;

/** The table read out, with the cake on it or without. */
export function readTable(view: SeaEventsView | undefined): string {
  const now = view?.cake;
  if (!now) {
    const { every, after } = cake.round;
    const gone = ((((view?.now ?? 0) / 1000 - after) % every) + every) % every;
    return `A long table with crumbs on it. The next cake is begun ${inMinutes(Math.ceil((every - gone) / 60))}.`;
  }
  if (now.done) return 'The cake of many fish. It is better than it sounds.';
  const names = now.kinds.map((kind) => FISH.find(({ id }) => id === kind)?.name ?? kind);
  const inIt = names.length > 0 ? ` In it: ${names.join(', ')}.` : '';
  return `${now.kinds.length} of ${cake.needs} different fish.${inIt}`;
}

/** What is on, as rows for What now? */
export function eventRows(view: SeaEventsView | undefined, now: number) {
  const rows: { name: string; words: string }[] = [];
  if (!view) return rows;
  const { night: lights, cake: baking, tiny: fair, joke } = view;
  if (lights) {
    rows.push({ name: night.name, words: nightGoal(lights) ?? 'Every light is up' });
  }
  if (baking) {
    const words = baking.done
      ? 'Done. There are slices'
      : `${baking.kinds.length} of ${cake.needs} different fish`;
    rows.push({
      name: cake.name,
      words: `${words}, west on Lanternquay, ${minutesTo(baking.ends, now)} min`,
    });
  }
  const festival = fair && festivalOf(fair.id);
  if (fair && festival) {
    rows.push({
      name: festival.name,
      words: `${upper(festival.where)}, ${minutesTo(fair.ends, now)} min`,
    });
  }
  const called: Joke | undefined = joke && jokeOf(jokes, joke.id);
  if (joke && called) {
    rows.push({ name: called.name, words: `${minutesTo(joke.ends, now)} min more` });
  }
  return rows;
}
