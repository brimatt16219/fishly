import { JOBS, ROUND, SEA, TOWNS, type TownId } from '@fishly/content';
import {
  newRound,
  parcelLacks,
  parcelPay,
  parcelsOf,
  type RoundMessage,
  type RoundParcel,
  type RoundPlayer,
  type RoundProblem,
  type RoundState,
  takenOf,
  thingOf,
} from '@fishly/shared';
import { coinCount } from '../ui/GameWindow';
import type { Row } from '../ui/ListPanel';
import { payWords } from './words';

/** What the page says of the parcel round, and its rows in the mailbox and in the quest book. */

const FACTS = { round: ROUND, towns: TOWNS, jobs: JOBS };

const townName = (id: string): string => SEA.places.find((one) => one.id === id)?.name ?? id;

const thingWords = (parcel: RoundParcel): string => thingOf(ROUND, parcel)?.what ?? 'A parcel';

const wayWords = ({ from, to }: RoundParcel): string => `From ${townName(from)} to ${townName(to)}`;

const xpWords = (parcel: RoundParcel): string =>
  `${parcelPay(FACTS, parcel).xp.toLocaleString('en-GB')} XP`;

export const ROUND_PROBLEMS: Readonly<Record<RoundProblem, string>> = {
  away: 'That is for another mailbox.',
  gone: 'That one does not lie here any more.',
  hands: `Three a week, and no more than ${ROUND.hands} in hand.`,
  level: `The round is for anglers of level ${ROUND.level}.`,
  place: 'You have never been where that one goes.',
  trading: 'Finish your trade first.',
};

/** The same in a row of the list, where a phone has room for two short lines. */
const SHORTLY: Readonly<Record<RoundProblem, string>> = {
  away: 'For another mailbox',
  gone: 'No longer here',
  hands: `${ROUND.hands} is all you carry`,
  level: `From level ${ROUND.level}`,
  place: 'You were never there',
  trading: 'After your trade',
};

export const deliveredWords = ({
  parcel,
  coins,
  xp,
}: Extract<RoundMessage, { type: 'done' }>): string =>
  `${thingWords(parcel)}, delivered: ${payWords({ coins, xp })}.`;

/** What the player has of the round, as the room last said it. */
export interface RoundView extends RoundState {
  week: number;
}

export const emptyRound = (): RoundView => ({ week: 0, ...newRound() });

const keyOf = ({ week, slot }: RoundParcel): string => `parcel ${week} ${slot}`;

const base = (parcel: RoundParcel) => ({
  key: keyOf(parcel),
  name: thingWords(parcel),
  count: coinCount(parcelPay(FACTS, parcel).coins),
});

/** One in hand, for the quest book, which can be read anywhere. */
export function rowInHand(parcel: RoundParcel): Row {
  return {
    ...base(parcel),
    details: [
      { words: `For the mailbox at ${townName(parcel.to)}, ${xpWords(parcel)}`, as: 'todo' },
      `"${thingOf(ROUND, parcel)?.note ?? ''}"`,
    ],
  };
}

export interface RoundPress {
  /** The mailbox one stands at. */
  at: TownId;
  who: RoundPlayer;
  button: (words: string, press: () => void) => HTMLButtonElement;
  take: (parcel: RoundParcel) => void;
  deliver: (parcel: RoundParcel) => void;
}

/** Those in hand, with the one for this mailbox first. */
export function handRows({ hands }: RoundView, { at, button, deliver }: RoundPress): Row[] {
  return [...hands]
    .sort((a, b) => Number(b.to === at) - Number(a.to === at))
    .map((parcel) => {
      const row = rowInHand(parcel);
      if (parcel.to !== at) return row;
      const hand = button('Put it in', () => deliver(parcel));
      hand.setAttribute('aria-label', `Put it in: ${row.name}`);
      return { ...row, buttons: [hand] };
    });
}

/** Those of the week that are not in hand: what lies here first, and what is done with last. */
export function weekRows(view: RoundView, { at, who, button, take }: RoundPress): Row[] {
  const taken = takenOf(view, view.week);
  const lies = parcelsOf(FACTS, view.week).filter(
    ({ week, slot }) => !view.hands.some((one) => one.week === week && one.slot === slot),
  );
  const rank = ({ slot, from }: RoundParcel): number =>
    taken.includes(slot) ? 2 : from === at ? 0 : 1;
  return lies
    .sort((a, b) => rank(a) - rank(b))
    .map((parcel): Row => {
      const row = base(parcel);
      const way = wayWords(parcel);
      if (taken.includes(parcel.slot)) {
        return { ...row, details: ['Delivered', way], locked: true };
      }
      const lacks = parcelLacks(ROUND, view, parcel, who);
      if (lacks)
        return { ...row, details: [`To ${townName(parcel.to)}`, SHORTLY[lacks]], locked: true };
      if (parcel.from !== at) {
        return {
          ...row,
          details: [`Lies at ${townName(parcel.from)}`, `For ${townName(parcel.to)}`],
        };
      }
      const press = button('Take', () => take(parcel));
      press.setAttribute('aria-label', `Take: ${row.name}`);
      return { ...row, details: [way, { words: xpWords(parcel), as: 'todo' }], buttons: [press] };
    });
}
