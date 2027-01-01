import { Entry } from './entry.ts';
import type { Content } from './types.ts';

/** The most metres a glider's points may be past the edge of its place: its near water. */
const NEAR_WATER = 25;

/** The checks of the ways down by glider, and of what two do together. */
export function checkGliders(
  { glides, together, sea, areas, boats, titles }: Content,
  problems: string[],
) {
  const names = new Set<string>();
  for (const course of [...glides.courses, ...glides.carries]) {
    const goesUp = 'kind' in course && course.kind === 'wind';
    const entry = new Entry(`Glide ${course.id}`, problems);
    entry.id('id', course.id);
    if (names.has(course.id)) entry.fail('is there twice.');
    names.add(course.id);
    entry.text('name', course.name, 18);
    entry.text('words', course.words, 90);
    if (!areas.some(({ id }) => id === course.area)) entry.fail('its area does not exist.');
    entry.range('pace', course.pace, 4, 14);
    const { from, to, through } = course;
    const past = (x: number, z: number, place: { x: number; z: number; radius: number }): number =>
      Math.hypot(place.x - x, place.z - z) - place.radius;
    const [island] = [...sea.places].sort(
      (a, b) => past(from[0], from[2], a) - past(from[0], from[2], b),
    );
    for (const [x, , z] of [from, ...through, to]) {
      if (island && past(x, z, island) > NEAR_WATER) {
        entry.fail(`${x}, ${z} is not over ${island.name}.`);
      }
    }
    // A leap may go up, down or level, but never without getting off the ground.
    if ('kind' in course && course.kind === 'leap') {
      if (Math.max(...through.map(([, y]) => y)) < Math.max(from[1], to[1]) + 1) {
        entry.fail('it never leaves the ground.');
      }
    } else if (goesUp ? to[1] <= from[1] + 2 : to[1] >= from[1] - 2) {
      entry.fail(goesUp ? 'it does not go up.' : 'it does not go down.');
    }
  }

  const entry = new Entry('Together', problems);
  const { bench, raft, errands, ball, castle } = together;
  const boat = boats.find(({ id }) => id === raft.boat)?.earn;
  if (boat?.by !== 'together' || boat.did !== 'raft') entry.fail('its raft is not earned by it.');
  const title = titles.find(({ id }) => id === bench.title)?.earn;
  if (title?.by !== 'together' || title.did !== 'bench') entry.fail('the bench gives no title.');
  entry.whole('raft.people', raft.people, 2, 10);
  for (const { ends, name, words } of Object.values(errands)) {
    entry.text('errand', name, 18);
    entry.text('errand', words, 90);
    const [a, b] = ends;
    if (Math.hypot(a.x - b.x, a.z - b.z) < 5) entry.fail(`one could do "${name}" alone.`);
  }
  entry.range('ball.least', ball.least, ball.early + ball.late, ball.flight);
  entry.whole('castle.towers', castle.towers, 3, 7);
  entry.whole('castle.highest', castle.highest, 2, 5);
}
