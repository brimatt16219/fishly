import { Entry, show } from './entry.ts';
import { type Content, OWN_MOVES } from './types.ts';

/** Seconds in which somebody on a slow connection sees a sign, understands it and moves. */
const TO_READ = 0.4;

/**
 * Checks the later ways to fight and the Mythics' own moves: that each gives time to read it,
 * that none can hold the bar for good, and that each Mythic has one move that no other has.
 */
export function checkWays(
  { fight, fish, secrets }: Pick<Content, 'fight' | 'fish' | 'secrets'>,
  problems: string[],
): void {
  const entry = new Entry('Ways to fight', problems);
  const { ways, own, ownEvery } = fight;
  entry.range('frost.slow', ways.frost.slow, 0.3, 1);
  entry.range('frost.melts', ways.frost.melts, 0.5, 6);
  entry.range('burrow.digs', ways.burrow.digs, 0.3, 2);
  entry.range('burrow.most', ways.burrow.most, 0.1, 0.8);
  entry.range('bolt.blink.fast', ways.bolt.blink.fast * 3, 0.8, 5);
  entry.range('gust.warns', ways.gust.warns, TO_READ, 3);
  // Slower than the bar, or nobody could lean against it.
  entry.range('gust.speed', ways.gust.speed, 0.05, 0.6);
  entry.range('pair.most', ways.pair.most, ways.pair.least, 0.1);
  entry.range('swell.least', ways.swell.least, 0.3, 1);
  entry.range('swell.turns', ways.swell.turns, TO_READ, 3);
  entry.range('shoulder.rests', ways.shoulder.rests, 0.8, 5);
  entry.range('listen.most', ways.listen.most, 0.3, 2);
  entry.range('bow.warns', ways.bow.warns, TO_READ, 3);
  entry.range('bow.fill', ways.bow.fill, 1, 2);
  entry.range('shy.rests', ways.shy.rests, 1, 5);
  entry.range('ownEvery.least', ownEvery.least, 5, ownEvery.most);

  for (const id of OWN_MOVES) {
    const { warns, lasts, fill = 1, drain = 1, holds = 1, bar = 1, current = 0, gift } = own[id];
    const move = new Entry(`Own move ${show(id)}`, problems);
    move.range('warns', warns, 0.7, 2);
    move.range('lasts', lasts, 1, 4);
    move.range('fill', fill, 1, 2);
    move.range('drain', drain, 0, 2);
    move.range('holds', holds, 0.4, 1);
    move.range('bar', bar, 0.4, 1);
    move.range('current', Math.abs(current), 0, 0.5);
    if (gift) move.range('gift', gift.seconds * gift.parts, 0, 3);
  }

  const taken = new Map<string, string>();
  for (const { id, rarity } of fish) {
    const move = secrets[id]?.fight.own;
    if (rarity !== 'mythic' && move === undefined) continue;
    const one = new Entry(`Fish ${show(id)}`, problems);
    if (rarity !== 'mythic') one.fail('only a Mythic has a move of its own.');
    else if (move === undefined) one.fail('a Mythic needs a move of its own (fight.own).');
    else {
      const other = taken.get(move);
      if (other) one.fail(`${show(move)} is the move of ${show(other)} already.`);
      taken.set(move, id);
    }
  }
}
