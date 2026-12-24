import { CONTENT } from '@fishly/content/secret';
import { startFight } from '@fishly/shared';
import { delayOf, type Sign, takenOf, WATCH, type WatchNumbers } from './signs.ts';
import type { KeptFight } from './Watch.ts';

const middle = (list: readonly number[]): number =>
  Math.round([...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0);

/** A sign of a script, for the person who judges it. */
export function signInWords(sign: Sign, numbers: WatchNumbers): string {
  switch (sign) {
    case 'fast':
      return `strikes after ${middle(numbers.strikes)} ms, ${numbers.strikes.filter((ms) => ms < WATCH.tooFastMs).length} of ${numbers.strikes.length} faster than a person can`;
    case 'even':
      return `strikes always after the same time, ${middle(numbers.strikes)} ms`;
    case 'soon':
      return `steers the reel ${Math.round(delayOf(numbers) ?? 0)} ms behind the fish, where a person needs ${WATCH.personMs} or more`;
    case 'power':
      return `${numbers.same} casts in a row charged exactly alike`;
    case 'pause':
      return `waits ${middle(numbers.pauses)} ms before each cast, every time`;
    case 'choosy': {
      const { plain, rare } = takenOf(numbers);
      const percent = (share: number): string => `${Math.round(share * 100)}%`;
      return `takes ${percent(rare.share)} of the bites with a mark and ${percent(plain.share)} of the plain ones`;
    }
    case 'long':
      return `${WATCH.longHours} hours without five quiet minutes`;
  }
}

/** One kept fight in a line. */
export function fightInWords(fight: KeptFight): string {
  const species = CONTENT.fish.find(({ id }) => id === fight.fishId);
  const { toggles, strike, landed, at } = fight;
  const last = toggles[toggles.length - 1] ?? 0;
  const setup = species && startFight(CONTENT, fight.fishId, fight.rod, fight.seed).setup;
  const seconds = (last / (setup?.stepsPerSecond ?? 60)).toFixed(1);
  return `${new Date(at).toISOString().replace('T', ' ').slice(0, 16)}  ${(species?.name ?? fight.fishId).padEnd(24)} struck after ${String(strike).padStart(4)} ms, ${toggles.length} presses and releases in ${seconds} s, ${landed ? 'landed' : 'lost'}`;
}
