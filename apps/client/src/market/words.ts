import {
  AQUARIUM,
  BAITS,
  BOBBERS,
  LOOK_STYLE_PARTS,
  LOOKS,
  type LookStylePart,
  MARKET,
  type MarketStall,
  type MarketWare,
  RELICS,
  RODS,
} from '@fishly/content';
import { type MarketProblem, turnOf, wallOf } from '@fishly/shared';

/** Why something at Undersold did not come off, as its window says it. */
export const MARKET_PROBLEMS: Readonly<Record<MarketProblem, string>> = {
  away: 'Stand closer.',
  day: 'Nobody answers by day.',
  wrong: 'Something under the boat shakes its head.',
  wait: 'It has stopped listening for a moment.',
  changed: 'It is another night now, and other things are out.',
  level: 'You are not at the level it asks for yet.',
  coins: 'You have not enough coins for that.',
  owned: 'You have one, and nobody needs two.',
  full: 'You have no room for more of those.',
  trading: 'Finish your trade first.',
  unknown: 'There is no such thing on the stall.',
};

/** How clothes are come by that lie on a stall, below the harbour or at a festival. */
const SOLD: readonly string[] = ['stall', 'festival'];

/** The part of a look that something from the clothes stall goes on. */
export const lookPartOf = (id: string): LookStylePart | undefined =>
  LOOK_STYLE_PARTS.find((part) =>
    LOOKS.styles[part].some((style) => style.id === id && SOLD.includes(style.earn?.by ?? '')),
  );

/** The name of a ware, whatever kind of thing it is. */
export function wareName({ kind, id }: Pick<MarketWare, 'kind' | 'id'>): string {
  if (kind === 'look') {
    const part = lookPartOf(id);
    return (part && LOOKS.styles[part].find((style) => style.id === id)?.name) ?? id;
  }
  const list: readonly { id: string; name: string }[] = {
    rod: RODS,
    relic: RELICS,
    bobber: BOBBERS,
    decor: AQUARIUM.decor,
    bait: BAITS,
  }[kind];
  return list.find((one) => one.id === id)?.name ?? id;
}

export const stallOf = (id: string): MarketStall | undefined =>
  MARKET.stalls.find((stall) => stall.id === id);

const inTurn = (words: readonly string[]): string =>
  words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;

/** What the notice board has of it: where tonight's word is, and two things that are out. In no other words than these. */
export function marketNews(night: number, isOpen: boolean): string {
  const here = MARKET.stalls.filter(({ town }) => !town);
  const out = here.flatMap(({ wares, round }) =>
    wares.filter((ware) => ware.night === turnOf(night, round) && ware.kind !== 'bait').slice(-1),
  );
  const when = isOpen ? 'Tonight' : 'After dusk';
  const some = inTurn(out.slice(1, 4).map(wareName));
  return `A slip, unsigned: "${when}, under the old boat on the market street: ${some}. The word is ${wallOf(MARKET, night).words}."`;
}
