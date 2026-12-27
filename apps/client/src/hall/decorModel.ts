import { GUILDS } from '@fishly/content';

const FINISHES = GUILDS.trophies.map(({ finish }) => finish as string);

export interface DecorModel {
  model: string;
  variant: number;
  /** For one that is small, of something that stands about the island. */
  scale?: number;
}

/** The prizes that are chosen after a quest (`packages/content/src/hallGuests.ts`): things of the island, made small. */
const SMALL: Readonly<Record<string, DecorModel>> = {
  'small-port-mark': { model: 'harbour-mark', variant: 0, scale: 0.32 },
  'small-starboard-mark': { model: 'harbour-mark', variant: 1, scale: 0.32 },
  'ball-that-sank': { model: 'beach-ball', variant: 0, scale: 0.95 },
  'castle-that-stayed': { model: 'sand-tower', variant: 2, scale: 0.8 },
  'small-lamp-post': { model: 'lantern-post', variant: 0, scale: 0.36 },
  'small-lamp-line': { model: 'lantern-line', variant: 0, scale: 0.34 },
};

/**
 * The model of a decoration, and which version of it. A trophy such as
 * `trophy-rating-gold` is one model for its statue, with a version for each finish.
 */
export function decorModel(id: string): DecorModel {
  const small = SMALL[id];
  if (small) return small;
  const [kind, board, finish = ''] = id.split('-');
  const variant = FINISHES.indexOf(finish);
  return kind === 'trophy' && variant >= 0
    ? { model: `decor-trophy-${board}`, variant }
    : { model: `decor-${id}`, variant: 0 };
}
