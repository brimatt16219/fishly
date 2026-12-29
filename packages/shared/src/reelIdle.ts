import type { Rod } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { startFight } from './fight.ts';
import { playWithoutSteering } from './reelBot.ts';
import { canHook } from './weight.ts';

const FIGHTS = 120;
/** In how many test files the rods are shared out: they run side by side, and all of them take long. */
const PARTS = 4;

/** Every fourth rod, beginning at one of the first four. */
export const idleRods = (content: Content, part: number): readonly Rod[] =>
  content.rods.filter((_, index) => index % PARTS === part);

export interface IdleCatch {
  fish: string;
  holding: boolean;
  /** The share of fights landed, and the most it may be. */
  landed: number;
  most: number;
}

/** What a player who does not steer lands too often on a rod: nothing, if all is well. Only for tests. */
export function landedIdle(content: Content, { stats }: Rod): IdleCatch[] {
  // A steadier rod's wider bar catches an easy fish by luck a little more often. The
  // steadiest, for the heaviest fish, do so with one Common fish in five or so, and with
  // what is worth steering for hardly ever. A little more than at first of each, since the
  // reel fills a fifth faster (2026-12-29).
  const easy = stats.control > 20 ? 0.32 : stats.control > 10 ? 0.18 : 0.1;
  const tooOften: IdleCatch[] = [];
  for (const species of content.fish) {
    // What only the bird brings up is never on a line.
    if (!canHook(species, stats.strength) || species.area === content.bird.only.area) continue;
    const isEasy = species.rarity === 'common' || species.rarity === 'uncommon';
    const most = isEasy ? easy : Math.min(easy, 0.18);
    for (const holding of [false, true]) {
      let count = 0;
      for (let seed = 0; seed < FIGHTS; seed++) {
        const { setup, path } = startFight(content, species.id, stats, seed);
        if (playWithoutSteering(setup, path, holding).outcome === 'landed') count++;
      }
      const landed = count / FIGHTS;
      if (landed > most) tooOften.push({ fish: species.id, holding, landed, most });
    }
  }
  return tooOften;
}
