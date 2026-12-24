import { Entry, repeated, show } from './entry.ts';
import type { Content } from './types.ts';

const LONGEST_BIRD_NAME = 12;

/** The checks of the diving bird. `validate.ts` runs them with the rest. */
export function checkBird(content: Content, problems: string[]): void {
  const { bird, birdOdds: odds, areas, fish, secrets, keyThings, quests, cast } = content;
  const entry = new Entry('The diving bird', problems);
  if (!keyThings.some(({ id }) => id === bird.id)) entry.fail(`${show(bird.id)} is no key thing.`);
  if (bird.names.length < 6) entry.fail('it needs six names or more to choose from.');
  for (const name of bird.names) entry.text('a name', name, LONGEST_BIRD_NAME);
  const again = repeated(bird.names) ?? repeated(bird.looks.map(({ id }) => id));
  if (again !== undefined) entry.fail(`${show(again)} is there twice.`);
  if (bird.looks[0]?.earn) entry.fail('its first plumage must need nothing.');
  const own = fish.filter(({ area }) => area === bird.only.area);
  for (const { id, name, earn } of bird.looks) {
    entry.id('the id of a plumage', id);
    entry.text('the name of a plumage', name, 20);
    if (!earn) continue;
    if ('page' in earn) entry.whole(`what ${id} asks of its page`, earn.page, 1, own.length);
    else entry.whole(`what ${id} asks`, earn.fish, 1, 1000);
  }
  entry.range('reach.least', bird.reach.least, 1, bird.reach.most);
  // Farther than a line goes, and still on a phone's screen.
  entry.range('reach.most', bird.reach.most, cast.distance.most, 16);
  entry.range('reach.speed', bird.reach.speed, 2, 12);
  entry.range('fall', bird.fall, 0.2, 1);
  entry.range('strike', bird.strike, 0.6, 2.5);
  // Long enough for a thumb that waits for it, and not for one that does not.
  entry.range('shines', bird.shines, 0.6, 2);
  entry.whole('dives', bird.dives, 2, 12);
  entry.range('rests', bird.rests, 60, 900);
  entry.range('carries', bird.carries, 0.5, 5);
  entry.range('xp', bird.xp, 0.1, 0.5);

  const page = areas.find(({ id }) => id === bird.only.area);
  for (const [area, water] of Object.entries(bird.only.waters)) {
    const where = `the water ${show(water)}`;
    if (!areas.some(({ id, habitats }) => id === area && habitats.length > 0)) {
      entry.fail(`${where} is for ${area}, which has no waters.`);
    }
    if (!page?.habitats.some(({ id }) => id === water)) entry.fail(`${where} is not on its page.`);
    // One alone would be named by being seen.
    const there = own.filter(({ id }) => secrets[id]?.habitats.includes(water ?? ''));
    if (there.length < 2) entry.fail(`${where} needs two kinds of fish or more.`);
  }
  for (const { id, weight } of own) {
    if (weight.max > bird.carries) entry.fail(`it cannot carry its own fish ${show(id)}.`);
  }
  const quest = quests.find(({ id }) => id === bird.tale.quest);
  if (quest?.prize.gear !== bird.id) entry.fail('the errand it is won by does not bring it.');
  const dives = quest?.steps.findIndex(({ task }) => task.by === 'dive') ?? -1;
  if (dives < bird.tale.from) entry.fail('it must have come along before it is asked to dive.');

  entry.range('under.least', odds.under.least, 0.4, odds.under.most);
  entry.range('under.most', odds.under.most, odds.under.least, 6);
  entry.range('late', odds.late, 0.2, 1);
  entry.whole('bears', odds.bears, 1, 6);
  entry.range('frightens', odds.frightens, 0, 4);
  const { every, ready, lasts, alone, several, off } = odds.skims;
  for (const [label, { least, most }] of Object.entries({ every, ready, lasts, off })) {
    entry.range(`skims.${label}`, least, 1, most);
  }
  entry.range('skims.alone', alone, 0, 1);
  // Fewer than three are no school, and go when one of them is gone.
  entry.whole('skims.several', several, 4, 8);
}
