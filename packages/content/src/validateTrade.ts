import type { Content } from './types.ts';

/** The checks of Stopclock, the Weighhouse and Raftmarket (`stopclock.ts`, `weighhouse.ts`, `raftmarket.ts`). */
export function checkTrade(content: Content, problems: string[]): void {
  const { stopclock, weighhouse, raftmarket, areas, sea, quests, townsfolk, boats } = content;
  const fail = (what: string, why: string): void => {
    problems.push(`${what}: ${why}`);
  };
  const hasWater = (area: string, water: string): boolean =>
    areas.find(({ id }) => id === area)?.habitats.some(({ id }) => id === water) ?? false;

  if (!sea.places.some(({ id }) => id === stopclock.place)) fail('Stopclock', 'it has no place.');
  if (!hasWater(stopclock.area, stopclock.water)) fail('Stopclock', 'its water is not there.');
  if (!quests.some(({ id }) => id === stopclock.quest)) {
    fail('Stopclock', `the quest ${stopclock.quest} that opens it is not there.`);
  }

  const { stone, within, most, lasts } = weighhouse;
  if (!sea.places.some(({ id }) => id === weighhouse.place)) {
    fail('The Weighhouse', 'it has no place.');
  }
  if (!hasWater(weighhouse.area, weighhouse.water)) {
    fail('The Weighhouse', 'its water is not there.');
  }
  if (!townsfolk.people.some(({ id }) => id === weighhouse.keeper)) {
    fail('The Weighhouse', 'nobody keeps it.');
  }
  if (!(stone.base > 0 && stone.per > 0)) fail('The Weighhouse', 'its stone weighs nothing.');
  if (!(within >= 0.01 && within <= 0.2)) fail('The Weighhouse', 'within must be 0.01 to 0.2.');
  if (!(Number.isInteger(most) && most >= 2 && most <= 30)) {
    fail('The Weighhouse', 'most must be from 2 to 30 fish.');
  }
  if (!(lasts >= 60 && lasts <= 3600)) fail('The Weighhouse', 'lasts must be 60 to 3600 s.');

  const { name, id, body, hitches, people, berths, swaps, staySeconds, warns } = raftmarket;
  if (!sea.wanderers.includes(id)) fail(name, 'it is not among the wanderers of the sea.');
  if (sea.places.some((place) => place.id === id))
    fail(name, 'a place that stands still has its id.');
  if (boats.some((boat) => boat.id === id)) fail(name, 'a boat has its id.');
  if (!hasWater(raftmarket.area, raftmarket.water)) fail(name, 'its water is not there.');
  if (hitches.length === 0) fail(name, 'no boat can be tied up to it.');
  if (!body.deck.some((piece) => piece[4] <= raftmarket.ledge)) fail(name, 'it has no ledge.');
  if (!(warns > 0 && warns < staySeconds / 2)) fail(name, 'warns must be a small part of a stay.');
  if (berths.length < 3) fail(name, 'it needs three berths or more.');
  // Somebody who comes at the same hour every day should meet every berth and every want.
  const stays = Math.round(86_400 / staySeconds);
  const meets = (count: number): boolean => count === 1 || common(stays, count) === 1;
  if (!meets(berths.length)) {
    fail(name, `with ${berths.length} berths, the same hour of the day never meets them all.`);
  }
  for (const berth of berths) {
    if (berths.filter((one) => one.id === berth.id).length > 1)
      fail(name, `two berths ${berth.id}.`);
  }
  for (const person of people) {
    if ([...townsfolk.people, ...content.dawdler.people].some((one) => one.id === person.id)) {
      fail(name, `${person.id} lives somewhere else as well.`);
    }
    if (person.lines.length === 0 || person.lines.length > 6) {
      fail(name, `${person.id} must have 1 to 6 lines.`);
    }
    for (const line of person.lines) {
      if (line.length > 110) fail(name, `a line of ${person.id} is over 110 letters: "${line}".`);
    }
  }
  const given = new Set<string>();
  for (const swap of swaps) {
    const what = `${name}, ${swap.id}`;
    const { kind, id: thing, count = 1 } = swap.gives;
    if (swaps.filter((one) => one.id === swap.id).length > 1) fail(what, 'its id is there twice.');
    if (!people.some((person) => person.id === swap.person)) fail(what, `no ${swap.person} here.`);
    if (!meets(swap.wants.length)) {
      fail(what, `with ${swap.wants.length} wants, the same hour of the day never meets them all.`);
    }
    for (const { fish, count: many } of swap.wants) {
      const species = content.fish.find((one) => one.id === fish);
      if (!species) fail(what, `it wants ${fish}, which is no fish.`);
      if (content.secrets[fish]?.only) fail(what, `it wants ${fish}, which only bites at times.`);
      if (!(Number.isInteger(many) && many >= 1 && many <= 12)) fail(what, 'it wants too many.');
    }
    if (kind === 'bait') {
      if (!content.baits.some((bait) => bait.id === thing)) fail(what, `${thing} is no bait.`);
      if (!(count >= 1 && count <= 30)) fail(what, 'it gives too much bait at once.');
      continue;
    }
    if (count !== 1) fail(what, 'it gives one thing, so its count is 1.');
    given.add(`${kind} ${thing}`);
    const earn =
      kind === 'bobber'
        ? content.bobbers.find((one) => one.id === thing)?.earn
        : content.aquarium.decor.find((one) => one.id === thing)?.earn;
    if (earn?.by !== 'swap') fail(what, `the ${kind} ${thing} is not marked as given for fish.`);
  }
  const marked = [
    ...content.bobbers.filter(({ earn }) => earn?.by === 'swap').map((one) => `bobber ${one.id}`),
    ...content.aquarium.decor
      .filter(({ earn }) => earn?.by === 'swap')
      .map((one) => `decor ${one.id}`),
  ];
  for (const thing of marked) if (!given.has(thing)) fail(name, `no stall gives the ${thing}.`);
}

function common(a: number, b: number): number {
  return b === 0 ? a : common(b, a % b);
}
