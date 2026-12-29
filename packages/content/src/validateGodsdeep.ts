import { placeNamed } from './districts.ts';
import { Entry } from './entry.ts';
import type { Content } from './types.ts';
import { checkRing } from './validateStorm.ts';

/** The line that is let down, and the light that answers: every mark is somebody's water, and none is out of reach. */
export function checkGodsdeep(content: Content, problems: string[]): void {
  const { godsdeep, areas, sea, insides } = content;
  const list = new Entry('Godsdeep', problems);
  checkRing(content.rope, 'The round of Soundings', content, problems);
  checkLedges(content, list);
  const { line, answer } = godsdeep;
  if (!placeNamed(sea, godsdeep.place)) list.fail('there is no such place.');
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

/** The later rooms: a draught that is worth letting in and no more, and a row that can be walked. */
function checkLedges(
  { ledges, godsdeep, areas, quests, insides, world }: Content,
  list: Entry,
): void {
  const { draught, row } = ledges;
  const rooms = insides.flatMap((inside) => inside.rooms);
  for (const id of [draught.room, row.room]) {
    if (!rooms.some((room) => room.id === id)) list.fail(`${id} is no room.`);
  }
  const waters = areas.find(({ id }) => id === godsdeep.area)?.habitats ?? [];
  if (!waters.some(({ id }) => id === draught.habitat)) {
    list.fail(`${draught.habitat} is not a water of it.`);
  }
  const steps = quests.find(({ id }) => id === draught.calm.quest)?.steps.length ?? 0;
  if (draught.calm.step < 1 || draught.calm.step >= steps) list.fail('nothing calms the draught.');
  list.range('draught.wait', draught.wait, 0.6, 1);
  list.range('draught.luck', draught.luck, 1, 1.3);
  list.range('draught.longer', draught.longer, 0.02, 0.12);
  // It is all told by the hour, so a day has to end as it began.
  const turn = row.snores + row.hushes;
  const turns = world.dayLengthSeconds / turn;
  if (Math.abs(turns - Math.round(turns)) > 1e-6) list.fail('the seven lose count at midnight.');
  list.range('row.grace', row.grace, 0.5, 1.5);
  list.range('row.slack', row.slack, 0.3, 1.5);
  if (row.hushes <= row.grace) list.fail('nobody in the Dormitory ever listens.');
}
