import {
  BOATS,
  CREW_RULES,
  type Crew,
  type CrewGift,
  type CrewId,
  LOOKS,
  SOCIAL,
} from '@fishly/content';
import { crewRank } from '@fishly/shared';

/** What the page says about the crews of Lashings, apart from the scene and the screen. */

const named = (list: readonly { id: string; name: string }[], id: string): string =>
  list.find((one) => one.id === id)?.name ?? id;

/** What a rank gives beside its title, such as "A ship: Eleven Paces". */
export function giftWords(gift: CrewGift): string {
  switch (gift.is) {
    case 'look':
      return `To wear: ${named(LOOKS.styles.hat, gift.style)}`;
    case 'flag':
      return 'Their flag for your boats';
    case 'tool':
      return `In the emote tray: ${named(SOCIAL.emotes, gift.emote)}`;
    case 'boat':
      return `A ship: ${named(BOATS, gift.boat)}`;
  }
}

/** How somebody stands with a crew, in one line. */
export function trustLine(crew: Pick<Crew, 'ranks'>, trust: number): string {
  const rank = crewRank(crew, trust);
  const next = crew.ranks[rank];
  const title = crew.ranks[rank - 1]?.title;
  if (!next) return `${title}. Trust ${trust}`;
  // The next title is on the page of the ranks: both do not fit on a phone.
  return title
    ? `${title}. Trust ${trust} of ${next.trust}`
    : `Trust ${trust} of ${next.trust} for ${next.title}`;
}

export const crewName = (id: CrewId): string => named(CREW_RULES.crews, id);

/** The lines under a job that is done, or under a new rank with a crew. */
export function doneLines({
  coins,
  xp,
  trust,
}: {
  coins: number;
  xp: number;
  trust: number;
}): string[] {
  return [
    `${coins.toLocaleString('en-GB')} ${coins === 1 ? 'coin' : 'coins'}, ${xp.toLocaleString('en-GB')} XP`,
    `Trust: ${trust} more`,
  ];
}
