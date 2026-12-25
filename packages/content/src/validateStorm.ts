import { Entry } from './entry.ts';
import type { Content } from './types.ts';

/** The seventh wave: a whole number of sets makes a day, and whatever it changes is there to be changed. */
export function checkStorm(content: Content, problems: string[]): void {
  const { storm, areas, sea, hazards, jar } = content;
  const list = new Entry('Storm', problems);
  const { clock, basins, brights, reaches, to, bell, trees, splinters } = storm;
  if (!sea.places.some(({ id }) => id === storm.place)) list.fail('there is no such place.');
  const waters = areas.find(({ id }) => id === storm.area)?.habitats.map(({ id }) => id) ?? [];
  const changes = ['slate-basin', 'seventh-basin', 'bright-basin', 'great-basin'];
  list.choices('waters', [...changes, 'glass-pool', 'woken-pool'], waters);
  const sets = 24 / clock.every;
  if (Math.abs(sets - Math.round(sets)) > 1e-9) list.fail('its sets do not fill a day.');
  list.whole('the waves of a set', clock.count, 2, 12);
  list.range('holds', clock.holds, 0.2, clock.every);
  list.range('strikes', clock.strikes, 0.1, 0.9);
  list.range('wakes', clock.wakes, 0.2, clock.every);
  const low = basins.filter(({ high }) => !high).length;
  list.whole('brights', brights, 1, Math.floor(low / 2));
  if (!hazards.gear.some(({ id }) => id === storm.gear)) list.fail(`no gear is ${storm.gear}.`);
  list.range('bell.within', bell.within, 1, 6);
  list.range('dry', storm.dry, 2, 12);
  if (!waters.includes(jar.habitat)) list.fail(`the jar shines on no water: ${jar.habitat}.`);
  if (jar.runs.some((hour, i) => hour < 0 || hour >= 24 || hour <= (jar.runs[i - 1] ?? -1))) {
    list.fail('the runs of the lightning must be hours of the day, one after another.');
  }
  list.range('the wait by one fork', jar.wait.one, jar.wait.all, 1);
  list.range('the wait by all forks', jar.wait.all, 0.7, 1);
  list.range('near', storm.near, 2, 12);
  list.range('reach', storm.reach, 1, 4);
  for (const [name, some] of Object.entries({ reaches, to, trees, splinters })) {
    if (some.length === 0) list.fail(`it has no ${name}.`);
  }
}
