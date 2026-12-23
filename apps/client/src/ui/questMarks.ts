import type { GiverMark } from '../quests/QuestLog';
import { drawnWith } from './gearIcons';
import type { Sprite } from './pixelArt';

/**
 * The signs over the heads of townsfolk with something for the player, in the
 * letters of `gearIcons.ts`: a quest to offer, news they wait for, and a fish
 * they want that the player has.
 */
const PICTURES: Readonly<Record<GiverMark, readonly string[]>> = {
  offer: ['yyy', 'ywy', 'ywy', 'ywy', 'yyo', '.o.', '...', 'yyy', 'yyo'],
  tell: ['.yyyy.', 'ywyyyy', 'yy..yy', '...yyo', '..yyo.', '..yo..', '......', '..yy..', '..yo..'],
  wanted: ['..bbbb..b', '.baaaabbb', 'bakaaaab.', '.bwwwabbb', '..bbbb..b'],
};

/** A sign with a dark line round it, which shows over grass, sand and water alike. */
export function questMark(mark: GiverMark): Sprite {
  return drawnWith(PICTURES[mark], 'k');
}

/** A part of a step in the quest book, ticked off or still to do. */
const PARTS: Readonly<Record<'ticked' | 'open', readonly string[]>> = {
  ticked: ['......y', '.....yy', 'y...yy.', 'yy.yy..', '.yyy...', '..y....'],
  open: ['.bbbbb.', 'b.....b', 'b.....b', 'b.....b', 'b.....b', '.bbbbb.'],
};
export const partMark = (isTicked: boolean): Sprite =>
  drawnWith(PARTS[isTicked ? 'ticked' : 'open'], 'k');
