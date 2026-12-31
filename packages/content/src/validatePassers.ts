import { Entry } from './entry.ts';
import { OUTLINE_IDS } from './passerTypes.ts';
import type { Content } from './types.ts';

const LONGEST_NAME = 40;
const LONGEST_WORDS = 60;
/** What the page can still draw of one school (`apps/client/src/passers`). */
const MOST_IN_A_SCHOOL = 15;

/** The checks of the fish one can see. `validate.ts` runs them with the rest. */
export function checkPassers(
  { passers, passerOdds: odds, areas, rules }: Content,
  problems: string[],
) {
  const entry = new Entry('Fish one can see', problems);
  if (passers.outlines.map(({ id }) => id).join() !== OUTLINE_IDS.join()) {
    entry.fail('it needs every outline once, in order.');
  }
  for (const { id, name, turns, length, speed, roam, spread, near } of passers.outlines) {
    const one = new Entry(`Outline "${id}"`, problems);
    one.text('its name', name, LONGEST_NAME);
    one.text('what is said as it turns', turns, LONGEST_WORDS);
    one.range('length', length, 0.4, 5);
    one.range('speed', speed, 0.1, 2);
    one.range('roam.least', roam.least, 0.6, roam.most);
    one.range('roam.most', roam.most, roam.least, 8);
    one.range('spread', spread, 0, 4);
    // Wide enough for a thumb, and no wider than a cast that means it.
    one.range('near', near, 1.5, 5);
  }
  const waters = new Set(areas.flatMap(({ habitats }) => habitats.map(({ id }) => id)));
  for (const [habitat, why] of Object.entries(odds.without)) {
    if (!waters.has(habitat)) entry.fail(`${habitat} is no water of any area.`);
    entry.text(`why ${habitat} has none`, why, 120);
  }
  const { about, stir, schools, lasts, rest, greatGives, greatFrom } = odds;
  entry.range('about.least', about.least, 0, about.most);
  entry.range('about.most', about.most, about.least, 5);
  entry.range('about.usual', about.usual, about.least, about.most);
  for (const [habitat, { about: some, draw }] of Object.entries(odds.clear)) {
    if (!waters.has(habitat)) entry.fail(`${habitat} is no water of any area.`);
    if (odds.without[habitat]) entry.fail(`${habitat} is clear, and has none.`);
    entry.range(`about.least in ${habitat}`, some.least, about.least, some.most);
    entry.range(`about.most in ${habitat}`, some.most, some.least, 7);
    entry.range(`about.usual in ${habitat}`, some.usual, some.least, some.most);
    entry.range(`draw in ${habitat}`, draw, odds.draw, 20);
  }
  for (const [when, times] of Object.values(stir).flatMap((one) => Object.entries(one))) {
    entry.range(`stir at ${when}`, times ?? 1, 0.2, 2);
  }
  entry.range('great', odds.great, 0, 0.25);
  for (const [id, school] of Object.entries(schools)) {
    if (!school) continue;
    entry.range(`schools of ${id}`, school.share, 0, 1);
    entry.whole(`the least ${id} in a school`, school.least, 4, school.most);
    entry.whole(`the most ${id} in a school`, school.most, school.least, MOST_IN_A_SCHOOL);
  }
  entry.range('lasts.least', lasts.least, 60, lasts.most);
  entry.range('rest.least', rest.least, 3, rest.most);
  // An extra, and not the way to fish: it draws a kind, and brings a bite only a little sooner.
  entry.range('draw', odds.draw, 1, 6);
  entry.range('wait', odds.wait, 0.75, 1);
  entry.range('the luck of a great one', greatGives.luck, 1, rules.mostTemporaryLuck);
  entry.range('the giants of a great one', greatGives.giants, 1, 12);
  entry.whole('the most great ones of a water', greatFrom.most, 2, 6);
}
