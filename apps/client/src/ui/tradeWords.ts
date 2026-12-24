import { BAITS, BOBBERS, FISH, PARTS, RARITIES, SOCIAL, VARIANTS } from '@fishly/content';
import {
  type BagFish,
  type FishVariant,
  fishName,
  type Told,
  type TradeMessage,
  type TradeProblem,
  variantWords,
} from '@fishly/shared';
import { formatWeight } from '../fishing/format';

const { trading } = SOCIAL;

/** Why the room turned something about a trade down. */
export const TRADE_PROBLEMS: Record<TradeProblem, string> = {
  stage: 'The trade has moved on.',
  slots: `A trade takes ${trading.slots} things from each side.`,
  missing: 'That is not in the trade any more.',
  changed: 'Something has just changed. Look again.',
  early: 'Look at what changed first.',
  nothing: 'Something has to go each way.',
  level: `You can trade from level ${trading.level}.`,
  account: `You can trade once your player is ${trading.accountDays} days old.`,
  theirs: 'They cannot trade now.',
  far: 'Come closer to trade.',
  busy: 'Not now: one of you is busy.',
  asks: 'They take no asks from you now. Try again later.',
  day: 'That is all the trades you can make today.',
  worth: `In the first ${trading.fresh.days} days of trading a player can give away ${trading.fresh.worth} coins' worth a day beyond what comes back.`,
  unknown: 'That cannot be traded.',
  favourite: 'That fish has your star. Take that off first.',
  placed: 'That fish lives in your aquarium.',
  fresh: 'A fish just traded rests a day before it can be traded on.',
  'in use': 'That bobber is on your line. Put on another first.',
  owned: 'They have one of those already.',
  bag: 'One of your bags would be too full.',
  'bait box': 'They can hold no more of that bait.',
  pouch: 'They can hold no more of that part.',
  limited: 'Trading is paused for you until somebody has looked at how your line is fished.',
  shut: 'Trading is closed just now.',
};

/** How a trade ended with nothing moved. */
export const OVER_WORDS: Record<Extract<TradeMessage, { type: 'over' }>['why'], string> = {
  no: 'No trade this time.',
  cancelled: 'The trade was called off. Nothing changed hands.',
  far: 'You are too far apart. Nothing changed hands.',
  left: 'They have gone. Nothing changed hands.',
  gone: 'Nothing changed hands. Something was no longer there.',
  fight: 'Ithmere rises. The trade is off, and nothing changed hands.',
  failed: 'Nothing changed hands. Try again.',
  day: 'Nothing changed hands. That is all for today.',
  worth: 'Nothing changed hands. That is more than a new trader can give away in a day.',
  shut: 'Trading has been closed for now. Nothing changed hands.',
  owned: 'Nothing changed hands. They have one already.',
};

/** A fish's whole name: "Giant Shiny Kelp Wrasse". */
export function wholeName(fish: { fishId: string; size: BagFish['size'] } & FishVariant): string {
  const size = fish.size === 'giant' ? 'Giant ' : fish.size === 'tiny' ? 'Tiny ' : '';
  return `${size}${fishName(fish, { fish: FISH, variants: VARIANTS })}`;
}

const rarityOf = (fishId: string): string => {
  const rarity = FISH.find(({ id }) => id === fishId)?.rarity;
  return RARITIES.find(({ id }) => id === rarity)?.name ?? '';
};

export const inCoins = (amount: number): string => amount.toLocaleString('en-GB');

/** Bait, a bobber or a part, and how many. */
export function thingName({ kind, id, count }: Told['things'][number]): string {
  const list = { bait: BAITS, bobber: BOBBERS, part: PARTS }[kind];
  const name = list.find((one) => one.id === id)?.name ?? id;
  return kind === 'bobber' ? `${name}, a bobber` : `${count} ${name}`;
}

/** Everything there is to know of a fish in a trade, line by line. */
export function fishLines(fish: BagFish): string[] {
  const special = variantWords(fish, VARIANTS).join(', ');
  return [
    `${rarityOf(fish.fishId)}${special ? `, ${special}` : ''}`,
    `${formatWeight(fish.grams)}, ${inCoins(fish.value)} coins at the fish stall`,
    ...(fish.catcher === undefined ? [] : [`Caught by ${fish.catcher}`]),
  ];
}

/** What one side of a past trade gave, in one line. */
export const toldWords = ({ fish, things }: Told): string =>
  [
    ...fish.map((one) => `${wholeName(one)} (${formatWeight(one.grams)})`),
    ...things.map(thingName),
  ].join(', ');
