/** Numbers as short as a cell of the bag needs them: about five letters. */

const cut = (value: number): string =>
  value >= 100 ? `${Math.floor(value)}` : `${Math.floor(value * 10) / 10}`;

/** A number such as 950, 9,999, 12.3k or 1.2m. It is never rounded up: a price is not made to look payable. */
export function shortNumber(value: number): string {
  if (value < 10_000) return value.toLocaleString('en-GB');
  if (value < 1_000_000) return `${cut(value / 1_000)}k`;
  if (value < 1_000_000_000) return `${cut(value / 1_000_000)}m`;
  return `${cut(value / 1_000_000_000)}bn`;
}

/** A weight such as 850 g, 4.2 kg or 12.5 t. */
export function shortWeight(grams: number): string {
  if (grams < 1_000) return `${Math.round(grams)} g`;
  if (grams < 1_000_000) return `${cut(grams / 1_000)} kg`;
  return `${cut(grams / 1_000_000)} t`;
}

/** How far something has come, such as 13/17, or 41% where that would be too long for a cell. */
export function shareWords(have: number, need: number): string {
  const words = `${shortNumber(have)}/${shortNumber(need)}`;
  return words.length <= 6 ? words : `${Math.floor((have / need) * 100)}%`;
}

/**
 * The cell an arrow key leads to from another, or the same at an edge.
 * Undefined for any other key. Up and down go by where the cells lie: the
 * name of a group between two rows leaves the one above it short.
 */
export function stepTo(
  key: string,
  at: number,
  spots: readonly { x: number; y: number }[],
): number | undefined {
  const last = spots.length - 1;
  if (key === 'ArrowLeft') return Math.max(0, at - 1);
  if (key === 'ArrowRight') return Math.min(last, at + 1);
  if (key === 'Home') return 0;
  if (key === 'End') return last;
  if (key !== 'ArrowUp' && key !== 'ArrowDown') return undefined;
  const here = spots[at];
  if (!here) return Math.max(0, at);
  const by = key === 'ArrowDown' ? 1 : -1;
  const beyond = spots.filter(({ y }) => (y - here.y) * by > 0);
  if (beyond.length === 0) return at;
  const row = by * Math.min(...beyond.map(({ y }) => y * by));
  let best = at;
  let nearest = Number.POSITIVE_INFINITY;
  spots.forEach(({ x, y }, i) => {
    if (y !== row || Math.abs(x - here.x) >= nearest) return;
    nearest = Math.abs(x - here.x);
    best = i;
  });
  return best;
}

/** What stands, in red, on a thing for sale or to be made that the player has already. */
export const OWNED = 'Owned';
