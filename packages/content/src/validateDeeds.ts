import type { Content } from './secret.ts';

/**
 * The climb through the rods: every main rod but the first two has a deed, every
 * rod but those two and the gifts a level, and the level is asked where the rod
 * is come by, so that nobody is ever handed a rod they may not use.
 */

/** The first rods of the main path, which a new player is not to wait for. */
const FREE_OF_DEEDS = 2;
/** No deed may lead anywhere for longer than this: a wait is for once, not for a week. */
const LONGEST_WAIT = 2;

export function checkDeeds(content: Content, problems: string[]): void {
  const { rods, quests, recipes, levels, titles } = content;
  const main = rods.filter(({ path }) => path === 'main');
  for (const [at, rod] of main.entries()) {
    const deeds = quests.filter(({ opens }) => opens === rod.id);
    const wanted = at < FREE_OF_DEEDS ? 0 : 1;
    if (deeds.length !== wanted) {
      problems.push(
        `Rod "${rod.id}": a main rod like it must have ${wanted} deeds, not ${deeds.length}.`,
      );
    }
    const before = main[at - 1];
    if (before && rod.level < before.level) {
      problems.push(`Rod "${rod.id}": it asks for a lower level than the main rod before it.`);
    }
  }
  // A twin stands on the same rung as its main rod, and asks as much of whoever climbs by it.
  const twins = rods.filter(({ twin }) => twin !== undefined);
  for (const rod of twins) {
    const other = main.find(({ id }) => id === rod.twin);
    if (!other) problems.push(`Rod "${rod.id}": its twin "${rod.twin}" is no main rod.`);
    else if (rod.price !== other.price || rod.level !== other.level) {
      problems.push(`Rod "${rod.id}": it must cost what its twin does, and ask for its level.`);
    }
    if (quests.filter(({ opens }) => opens === rod.id).length !== 1) {
      problems.push(`Rod "${rod.id}": a twin of a main rod must have a deed.`);
    }
  }
  for (const { id, kind, opens, stands, needs, steps } of quests) {
    const fail = (what: string): number => problems.push(`Quest "${id}": ${what}`);
    if ((kind === 'deed') !== (opens !== undefined)) fail('a deed, and only a deed, opens a rod.');
    if (opens === undefined) continue;
    const rod = [...main, ...twins].find((one) => one.id === opens);
    if (!rod) fail(`it opens "${opens}", which is no main rod and no twin of one.`);
    else if (needs?.level !== rod.level) {
      fail(`it must ask for level ${rod.level}, as its rod does.`);
    }
    if (!stands) fail('its rod must be seen somewhere before anybody has it.');
    for (const { task } of steps) {
      if (task.by === 'wait' && task.days > LONGEST_WAIT)
        fail('nobody may wait so long for a rod.');
      if (task.by === 'catch' && task.count > 1) fail('a deed is not a list of fish.');
      if (task.by === 'show' && task.wants.special) fail('a deed may not hang on luck.');
    }
  }
  // Whoever gets to the end of a quest gets its rod, so the level is asked at its beginning.
  const levelOf = (id: string): number => {
    const quest = quests.find((one) => one.id === id);
    return Math.max(quest?.needs?.level ?? 1, ...(quest?.needs?.quests ?? []).map(levelOf));
  };
  for (const { id, prize } of quests) {
    const rod = rods.find((one) => one.id === prize.rod);
    if (rod && levelOf(id) !== rod.level) {
      problems.push(
        `Quest "${id}": it is taken from level ${levelOf(id)}, but its rod asks for ${rod.level}.`,
      );
    }
  }
  for (const { id, level, makes } of recipes) {
    const rod = makes.kind === 'rod' ? rods.find((one) => one.id === makes.id) : undefined;
    if (rod && rod.level !== level) {
      problems.push(
        `Recipe "${id}": it is made from level ${level}, but its rod asks for ${rod.level}.`,
      );
    }
  }
  const byLevel = titles.flatMap(({ earn }) => (earn.by === 'level' ? earn.level : []));
  if (byLevel.some((level, at) => level <= (byLevel[at - 1] ?? 1))) {
    problems.push('Titles: those for a level must rise.');
  }
  const { place, rod, page } = levels.found;
  const numbers = [
    place.least,
    place.perMetre,
    place.wanders,
    rod.least,
    rod.perLevel,
    page.perFish,
  ];
  if (numbers.some((one) => !(one >= 0 && one <= 1000))) {
    problems.push('Levels: a number in `found` is not from 0 to 1,000.');
  }
}
