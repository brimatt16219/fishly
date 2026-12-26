import { CRATES, LOOKS, STALLS } from '../../packages/content/src/index.ts';
import { oddsOf, stallFee } from '../../packages/shared/src/index.ts';

/** What crates of looks and players' stalls take out of the game: beside what an hour brings. */

/** How likely each number of crates is to be the one with the best in it. */
function bestBy(crate) {
  const comes = Array(crate.sure).fill(0);
  const open = (has, opened, chance) => {
    for (const { thing, share } of oddsOf(crate, (one) => has.includes(one), opened)) {
      if (share === 0) continue;
      if (thing === crate.best) comes[opened] += chance * share;
      else open([...has, thing], opened + 1, chance * share);
    }
  };
  open([], 0, 1);
  return comes;
}

/** `coinsAnHour`: by the name of a stage, what a player keeps there. */
export function tellLooks(coinsAnHour) {
  const hours = (coins) =>
    Object.fromEntries(
      Object.entries(coinsAnHour).map(([name, rate]) => [name, (coins / rate).toFixed(1)]),
    );
  console.log('\nCrates of looks. How many hours of play they take, by the area one plays in.');
  console.table(
    CRATES.flatMap((crate) => {
      const comes = bestBy(crate);
      const mean = comes.reduce((sum, chance, i) => sum + chance * (i + 1), 0);
      const all = crate.price * crate.holds.length;
      return [
        { crate: crate.name, for: 'one', coins: crate.price, ...hours(crate.price) },
        {
          crate: crate.name,
          for: `the best, after ${mean.toFixed(1)}`,
          coins: Math.round(crate.price * mean),
          ...hours(crate.price * mean),
        },
        { crate: crate.name, for: 'all of it', coins: all, ...hours(all) },
      ];
    }),
  );
  for (const crate of CRATES) {
    const singly = Object.values(LOOKS.styles)
      .flat()
      .filter(({ earn }) => earn?.by === 'crate' && earn.crate === crate.id)
      .reduce((sum, { earn }) => sum + earn.price, 0);
    const comes = bestBy(crate).map((chance) => `${(chance * 100).toFixed(0)}%`);
    console.log(
      `${crate.name}: the best comes in crate 1 to ${crate.sure} with ${comes.join(', ')}. Bought one by one its looks cost ${singly.toLocaleString('en-GB')} coins.`,
    );
  }
  console.log(
    `\nPlayers' stalls make no coins: a sale moves them and takes ${STALLS.fee * 100}% away.`,
  );
  console.table(
    [100, 1000, 10_000, 100_000].map((price) => ({
      price,
      seller: price - stallFee(price, STALLS),
      gone: stallFee(price, STALLS),
    })),
  );
}
