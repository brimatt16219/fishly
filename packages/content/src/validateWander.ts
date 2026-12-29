import { placeNamed } from './districts.ts';
import type { Content } from './types.ts';

/** The checks of the Whistling Arches (`arches.ts`) and the Dawdler (`dawdler.ts`). */
export function checkWander(content: Content, problems: string[]): void {
  const { arches, dawdler, boats, areas, sea, townsfolk } = content;
  const fail = (what: string, why: string): void => {
    problems.push(`${what}: ${why}`);
  };
  const habitats = (id: string): string[] =>
    areas.find((area) => area.id === id)?.habitats.map((habitat) => habitat.id) ?? [];

  const course = 'The Whistling Arches';
  if (!placeNamed(sea, arches.place)) fail(course, 'their place is not there.');
  if (!townsfolk.people.some(({ id }) => id === arches.keeper)) fail(course, 'nobody keeps them.');
  if (!areas.some(({ id }) => habitats(id).includes(arches.humming))) {
    fail(course, `${arches.humming} is no water of any area.`);
  }
  if (!(arches.wait > 0.3 && arches.wait <= 1)) fail(course, 'wait must be from 0.3 to 1.');
  const known = (index: number): boolean => arches.arches[index] !== undefined;
  for (const [weather, { day, night }] of Object.entries(arches.hums)) {
    if (!known(day) || !known(night)) fail(course, `no such arch hums in ${weather}.`);
  }
  if (arches.course.length < 2 || !arches.course.every(({ arch }) => known(arch))) {
    fail(course, 'the course must go through two arches or more that are there.');
  }
  for (const { id, beam } of boats) {
    const times = arches.times[id];
    if (!times) fail(course, `there are no times for the ${id}. Run pnpm arches.`);
    else if (!(times.swift > 5 && times.fair > times.swift && times.fair < arches.most)) {
      fail(course, `the times for the ${id} must be a swift one and a longer, fair one.`);
    }
    if (arches.arches.some(({ left, right }) => right - left < beam + 4)) {
      fail(course, `an arch is too narrow for the ${id}.`);
    }
  }

  const { name, id, round, body, pond, hitches, people } = dawdler;
  if (!sea.wanderers.includes(id)) fail(name, 'it is not among the sea’s wanderers.');
  if (placeNamed(sea, id) !== undefined) fail(name, 'a place that stands still has its id.');
  if (boats.some((boat) => boat.id === id)) fail(name, 'a boat has its id.');
  for (const water of [dawdler.pondWater, dawdler.stirredWater]) {
    if (!habitats(dawdler.area).includes(water)) fail(name, `${water} is no water of its area.`);
  }
  if (round.length < 4 || pond.outline.length < 3)
    fail(name, 'its round or its pond is too short.');
  if (hitches.length === 0) fail(name, 'no boat can be tied up to it.');
  if (!(dawdler.surge >= 0 && dawdler.surge <= 0.9)) fail(name, 'surge must be from 0 to 0.9.');
  if (!body.deck.some((piece) => piece[4] <= dawdler.ledge)) fail(name, 'it has no ledge.');
  for (const person of people) {
    if (townsfolk.people.some((one) => one.id === person.id)) {
      fail(name, `${person.id} lives somewhere else as well.`);
    }
    if (person.lines.length === 0 || person.lines.length > 6) {
      fail(name, `${person.id} must have 1 to 6 lines.`);
    }
  }
}
