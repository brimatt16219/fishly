import { Entry } from './entry.ts';
import type { Content } from './types.ts';

/** The line that is let down, and the light that answers: every mark is somebody's water, and none is out of reach. */
export function checkGodsdeep(
  { godsdeep, areas, sea, insides }: Content,
  problems: string[],
): void {
  const list = new Entry('Godsdeep', problems);
  const { line, answer } = godsdeep;
  if (!sea.places.some(({ id }) => id === godsdeep.place)) list.fail('there is no such place.');
  const waters = areas.find(({ id }) => id === godsdeep.area)?.habitats.map(({ id }) => id) ?? [];
  let metres = 0;
  line.marks.forEach((mark, i) => {
    if (!waters.includes(mark.habitat)) list.fail(`${mark.habitat} is not a water of it.`);
    list.text('a mark', mark.name, 8);
    if (mark.metres <= metres) list.fail(`${mark.name} is no deeper than the mark before it.`);
    metres = mark.metres;
    if (!line.lips.some(({ first, last }) => first <= i && i <= last)) {
      list.fail(`no line ever comes to ${mark.name}.`);
    }
  });
  for (const { id, first, last, outline } of line.lips) {
    if (first < 0 || last >= line.marks.length || last <= first) {
      list.fail(`the edge ${id} has no two marks to choose from.`);
    }
    if (outline.length < 3) list.fail(`the edge ${id} goes round nothing.`);
  }
  list.range('line.reach', line.reach, 1, 6);
  list.range('line.over', line.over, 0.5, 3);
  list.range('line.runs', line.runs, 0.5, 3);
  // Deeper is to be slower and harder, and never a line that nobody would let down.
  list.range('line.slower', line.slower, 0, 0.3);
  list.range('line.longer', line.longer, 0, 0.08);
  if (!waters.includes(answer.habitat)) list.fail(`${answer.habitat} is not a water of it.`);
  if (!insides.some(({ rooms }) => rooms.some(({ id }) => id === answer.room))) {
    list.fail(`${answer.room} is no room.`);
  }
  if (answer.spots.length < 2) list.fail('its light never moves.');
  list.range('answer.wait', answer.wait, 0.5, 1);
  list.range('answer.stays', answer.stays, 0.25, 4);
  list.range('answer.within', answer.within, 1, 8);
}
