import { Entry, repeated, show } from './entry.ts';
import { isWonder } from './rarities.ts';
import { STRAYS } from './strays.ts';
import { TRAVEL_PAGE } from './travellers.ts';
import type { Content } from './types.ts';

/** Longest line in a talk, as `validate.ts` holds every other line to. */
const LONGEST_LINE = 110;
const DAYS = 7;

/** Fish on their way, those who have heard of them, and hunters and their prey. */
export function checkTravels(content: Content, problems: string[]): void {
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
  const strays = STRAYS.weathers.flatMap(({ fish: own }) => own);
  for (const id of strays) {
    const species = fish.find((one) => one.id === id);
    if (species?.area !== TRAVEL_PAGE) list.fail(`${show(id)} of a stray weather is not on it.`);
    if (species && !content.strayOdds[species.rarity]) list.fail(`${show(id)} has no odds.`);
  }
  for (const { id, area } of fish) {
    if (strays.includes(id)) continue;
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
