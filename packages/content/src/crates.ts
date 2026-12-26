import type { Content, Crate, LookStyle } from './types.ts';

/**
 * Crates of looks, for coins and never for money (task 5.109). What is in one, how
 * likely each is and by which crate the best of it is certain stand here, in the open
 * half of the game data, because the page shows all of it before anybody pays.
 *
 * Nobody gets a thing twice: what a player has is out of the crate for them, and the
 * rest are likelier for it. An empty crate is not sold. Everything in one is sold by
 * itself too, at the wardrobe, for what `earn` in `lookTrails.ts` says.
 */
export const CRATES: readonly Crate[] = [
  {
    id: 'quayside',
    name: 'Quayside crate',
    tells: 'Left on the quay, with nobody to ask for it.',
    price: 2500,
    sure: 5,
    best: 'glow-blossom',
    holds: [
      { thing: 'wake-mint', weight: 18 },
      { thing: 'wake-rose', weight: 18 },
      { thing: 'wake-peach', weight: 18 },
      { thing: 'trail-petals', weight: 16 },
      { thing: 'trail-bubbles', weight: 16 },
      { thing: 'trail-tunes', weight: 6 },
      { thing: 'glow-fireflies', weight: 6 },
      { thing: 'glow-blossom', weight: 2 },
    ],
  },
  {
    id: 'deepwater',
    name: 'Deep-water crate',
    tells: 'Up from far below, and dry inside.',
    price: 20_000,
    sure: 5,
    best: 'trail-stardust',
    holds: [
      { thing: 'wake-violet', weight: 18 },
      { thing: 'wake-gilt', weight: 18 },
      { thing: 'wake-ink', weight: 18 },
      { thing: 'trail-frost', weight: 16 },
      { thing: 'trail-cinders', weight: 16 },
      { thing: 'glow-spindrift', weight: 6 },
      { thing: 'glow-moonlit', weight: 6 },
      { thing: 'trail-stardust', weight: 2 },
    ],
  },
];

/** The checks of crates: that each holds exactly the looks that say they are in it, and is no worse a bargain than buying them. */
export function checkCrates({ crates, looks }: Content, problems: string[]): void {
  const styles: LookStyle[] = Object.values(looks.styles).flat();
  for (const { id, name, price, sure, best, holds } of crates) {
    const fail = (what: string): void => {
      problems.push(`Crate "${id}": ${what}`);
    };
    if (name.length === 0 || name.length > 20) fail('its name must be 1 to 20 characters.');
    if (!Number.isInteger(price) || price < 1) fail('its price must be a whole number of coins.');
    const said = styles.flatMap(({ earn }) =>
      earn?.by === 'crate' && earn.crate === id ? [earn] : [],
    );
    const inside = holds.map(({ thing }) => thing);
    if (new Set(inside).size !== inside.length) fail('something is in it twice.');
    const apart = [
      ...inside.filter((thing) => !said.some((earn) => earn.thing === thing)),
      ...said.map(({ thing }) => thing).filter((thing) => !inside.includes(thing)),
    ];
    if (apart.length > 0) fail(`${apart.join(', ')} is not both in it and a look from it.`);
    if (holds.some(({ weight }) => !(weight > 0))) fail('every weight must be more than 0.');
    const least = Math.min(...holds.map(({ weight }) => weight));
    if (holds.find(({ thing }) => thing === best)?.weight !== least)
      fail('the best of it must be the least likely.');
    if (!Number.isInteger(sure) || sure < 2 || sure > holds.length)
      fail('the best of it must be certain before it is empty.');
    if (said.some((earn) => earn.price <= price)) fail('a look must cost more than the crate.');
  }
}
