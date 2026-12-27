import { Entry, repeated, show } from './entry.ts';
import { GUEST_NAMES } from './guests.ts';
import { POD } from './pod.ts';
import { isWonder } from './rarities.ts';
import { seaAnimalOf } from './seaAnimals.ts';
import { STRAYS } from './strays.ts';
import { TRAVEL_PAGE } from './travellers.ts';
import type { Content } from './types.ts';
import { checkShore } from './validateShore.ts';

/** Longest line in a talk, as `validate.ts` holds every other line to. */
const LONGEST_LINE = 110;
const DAYS = 7;

/** Fish on their way, those who have heard of them, and hunters and their prey. */
export function checkTravels(content: Content, problems: string[]): void {
  checkGuests(content, problems);
  checkOnce(content, problems);
  checkShore(content, problems);
  checkHands(content, problems);
  const { fish, areas, travels, travellerOdds, townsfolk, hunters, passers } = content;
  const list = new Entry('The travellers', problems);
  const waters = new Set(
    areas.flatMap(({ id, habitats }) => habitats.map((habitat) => `${id}/${habitat.id}`)),
  );
  for (const { fish: id, round } of travels.travellers) {
    const entry = new Entry(`Traveller ${show(id)}`, problems);
    const species = fish.find((one) => one.id === id);
    if (species?.area !== TRAVEL_PAGE) entry.fail('it is not on the page of the travellers.');
    if (species && !travellerOdds[species.rarity]) entry.fail('its rarity has no odds.');
    if (round.length !== DAYS) entry.fail(`its round has ${round.length} days, not ${DAYS}.`);
    const stops = round.map(({ area, habitat }) => `${area}/${habitat}`);
    for (const stop of stops) if (!waters.has(stop)) entry.fail(`there is no water ${show(stop)}.`);
    if (repeated(stops)) entry.fail('it goes to one water twice.');
    if (!travels.heard.some((one) => one.fish === id)) entry.fail('nobody has heard of it.');
  }
  for (let day = 0; day < DAYS; day++) {
    const there = travels.travellers.map(
      ({ round }) => `${round[day]?.area}/${round[day]?.habitat}`,
    );
    if (repeated(there)) list.fail(`two of them are in one water on day ${day + 1}.`);
  }
  const strays = [...STRAYS.weathers.flatMap(({ fish: own }) => own), ...POD.fish];
  for (const id of strays) {
    const species = fish.find((one) => one.id === id);
    if (species?.area !== TRAVEL_PAGE)
      list.fail(`${show(id)} of a stray weather or the whales is not on it.`);
    if (species && !content.strayOdds[species.rarity]) list.fail(`${show(id)} has no odds.`);
  }
  for (const { id, area } of fish) {
    if (strays.includes(id) || content.once.fish.some((one) => one.fish === id)) continue;
    if (seaAnimalOf(id)) continue;
    if (area === TRAVEL_PAGE && !travels.travellers.some((one) => one.fish === id)) {
      list.fail(`${show(id)} is on their page and goes nowhere.`);
    }
  }
  for (const { person, fish: id, line } of travels.heard) {
    const entry = new Entry(`What ${show(person)} has heard`, problems);
    if (!townsfolk.people.some((one) => one.id === person))
      entry.fail('there is nobody of that id.');
    const round = travels.travellers.find((one) => one.fish === id)?.round ?? [];
    if (round.length === 0) entry.fail(`${show(id)} does not travel.`);
    if (!/\{(where|next)\}/.test(line)) entry.fail('it says nothing of where.');
    round.forEach(({ where }, day) => {
      const next = round[(day + 1) % round.length]?.where ?? '';
      entry.text('the line', line.replace('{where}', where).replace('{next}', next), LONGEST_LINE);
    });
    const name = fish.find((one) => one.id === id)?.name;
    if (name && line.includes(name)) entry.fail('it names the fish, which is for the book to do.');
  }
  for (const [id, prey] of Object.entries(hunters.eats)) {
    const entry = new Entry(`Hunter ${show(id)}`, problems);
    const species = fish.find((one) => one.id === id);
    if (!species) entry.fail('there is no such fish.');
    else if (species.rarity === 'common' || isWonder(species.rarity)) {
      entry.fail(`a ${species.rarity} fish cannot hunt.`);
    }
    if (prey.length === 0) entry.fail('it eats nothing.');
    entry.choices(
      'eats',
      prey,
      passers.outlines.map((one) => one.id),
    );
  }
  list.range('hunters.likelier', hunters.likelier, 1.01, 2);
  list.range('hunters.comes', hunters.comes, 1, 4);
}

/** Fish of one water that spend a week in another. */
function checkGuests(
  { guests, fish, areas, travellerOdds, townsfolk }: Content,
  problems: string[],
) {
  const list = new Entry('The guests', problems);
  list.whole('guests.atOnce', guests.atOnce, 1, GUEST_NAMES.length);
  if (guests.visits.length % guests.atOnce !== 0) list.fail('the last week is short of one.');
  guests.visits.forEach(({ fish: id, area, habitat, where }, i) => {
    const entry = new Entry(`Guest ${show(id)}`, problems);
    const species = fish.find((one) => one.id === id);
    if (!species) entry.fail('there is no such fish.');
    else if (!travellerOdds[species.rarity]) entry.fail('its rarity has no odds.');
    else if (species.area === area) entry.fail('it is at home there.');
    const waters = areas.find((one) => one.id === area)?.habitats ?? [];
    if (!waters.some((one) => one.id === habitat)) entry.fail('there is no such water.');
    const others = guests.visits.slice(i - (i % guests.atOnce), i);
    if (others.some((one) => one.area === area && one.habitat === habitat)) {
      entry.fail('two are guests of one water in one week.');
    }
    for (const { line } of guests.heard) {
      entry.text('the line', line.replace('{where}', where), LONGEST_LINE);
      if (species && line.includes(species.name)) entry.fail('a line names it.');
    }
  });
  for (const { person, fish: name, line } of guests.heard) {
    const entry = new Entry(`What ${show(person)} says of a guest`, problems);
    if (!townsfolk.people.some((one) => one.id === person))
      entry.fail('there is nobody of that id.');
    entry.oneOf('fish', name, GUEST_NAMES);
    if (!line.includes('{where}')) entry.fail('it says nothing of where.');
  }
}

/** Those that come once in a life: light enough for any rod that has come so far. */
function checkOnce({ once, onceChance, fish, areas }: Content, problems: string[]) {
  const list = new Entry('Fish that come once', problems);
  list.whole('once.by', once.by, 50, 1000);
  list.range('onceChance', onceChance, 0.0001, 0.05);
  if (repeated(once.fish.map(({ area }) => area))) list.fail('two of them are of one area.');
  for (const { fish: id, area } of once.fish) {
    const entry = new Entry(`Once ${show(id)}`, problems);
    const species = fish.find((one) => one.id === id);
    if (species?.area !== TRAVEL_PAGE) entry.fail('it is not on the page of the travellers.');
    if (!areas.some((one) => one.id === area)) entry.fail('there is no such area.');
    if (species && species.weight.min > 20) entry.fail('it is too heavy to be certain.');
  }
}

/** What fish do in the hand. */
function checkHands({ hands, fish, secrets }: Content, problems: string[]) {
  const list = new Entry('What fish do in the hand', problems);
  if (repeated(hands.acts.map(({ id }) => id))) list.fail('two acts have one id.');
  if (repeated(hands.acts.flatMap((act) => act.fish))) list.fail('a fish does two things.');
  for (const act of hands.acts) {
    const entry = new Entry(`Act ${show(act.id)}`, problems);
    entry.text('label', act.label, 20);
    entry.text('words', act.words, 60);
    entry.text('book', act.book, 100);
    entry.choices(
      'fish',
      act.fish,
      fish.map((one) => one.id),
    );
    entry.whole('sparks.many', act.sparks.many, 1, 30);
  }
  list.range('hands.hurry', hands.hurry, 0.4, 1);
  list.range('hands.luck.times', hands.luck.times, 1, 1.5);
  list.range('hands.giant', hands.giant, 1, 3);
  list.range('hands.fetch', hands.fetch, 0.01, 0.5);
  for (const act of hands.acts.filter(({ help }) => help === 'fetch')) {
    for (const id of act.fish) {
      const other = hands.fetches[id];
      const greater = fish.find((one) => one.id === other);
      const itself = fish.find((one) => one.id === id);
      const shares = secrets[id]?.habitats.some((one) =>
        other === undefined ? false : secrets[other]?.habitats.includes(one),
      );
      if (!greater) list.fail(`${show(id)} has nobody to fetch.`);
      else if (greater.area !== itself?.area || !shares) {
        list.fail(`${show(id)} never meets ${show(greater.id)}.`);
      } else if (!['rare', 'epic'].includes(greater.rarity)) {
        list.fail(`${show(greater.id)} is too rare to be fetched, or not rare enough.`);
      }
    }
  }
}
