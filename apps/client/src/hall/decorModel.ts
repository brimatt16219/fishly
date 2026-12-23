import { GUILDS } from '@fishly/content';

const FINISHES = GUILDS.trophies.map(({ finish }) => finish as string);

/**
 * The model of a decoration, and which version of it. A trophy such as
 * `trophy-rating-gold` is one model for its statue, with a version for each finish.
 */
export function decorModel(id: string): { model: string; variant: number } {
  const [kind, board, finish = ''] = id.split('-');
  const variant = FINISHES.indexOf(finish);
  return kind === 'trophy' && variant >= 0
    ? { model: `decor-trophy-${board}`, variant }
    : { model: `decor-${id}`, variant: 0 };
}
