// How long each quest takes, with its catches played through the real rules.
//
// The game data says how long a quest is by what everybody may know (`questWorth.ts`): that
// is what prizes go by. Here the secret half is at hand, so a catch takes as long as it does
// for somebody with the rod of the quest's level, in the water it is asked from. All else is
// as the game data has it: what is talked about, looked for, waited for and sailed.

import {
  AREAS,
  QUESTS,
  questMinutes,
  RODS,
  taskMinutes,
} from '../../packages/content/src/index.ts';
import { CONTENT } from '../../packages/content/src/secret.ts';
import { playKept } from './kept.mjs';
import { PLACES } from './places.mjs';
import { rodsAt } from './targets.mjs';

const RANKS = CONTENT.rarities.map(({ id }) => id);
const speciesOf = new Map(CONTENT.fish.map((fish) => [fish.id, fish]));
/** Nobody tries for longer than this at one go: past it the water is not where one would look. */
const MOST = 240;

/** The catches of a quest, one by one, with the share of its time each is. */
const catchesOf = ({ steps }) =>
  steps
    .flatMap(({ task }) => (task.by === 'gather' ? task.parts.map((part) => part.task) : [task]))
    .filter(({ by }) => by === 'catch' || by === 'bring' || by === 'show')
    .map((task) => ({
      task,
      wants: task.by === 'show' ? task.wants : task,
      count: task.by === 'show' ? 0.5 : task.count,
    }));

/** The waters where somebody would try for what is wanted, each played by itself. */
function watersFor(wants, level) {
  const species = speciesOf.get(wants.fish);
  const areaId = species?.area ?? wants.area;
  const only = wants.habitat ? [wants.habitat] : CONTENT.secrets[wants.fish]?.habitats;
  const places = PLACES.filter(({ area, levels }) =>
    areaId ? area === areaId : levels[0] <= level && level <= levels[1] && CLIMB.has(area),
  );
  // A water that is no place of its own is fished as its area is.
  const has = ({ area: id, waters }) =>
    AREAS.find((one) => one.id === id).habitats.some(
      (one) => (!waters || waters[one.id]) && (!only || only.includes(one.id)),
    );
  const near = places.some(has) ? places : areaId ? [{ area: areaId }] : [];
  return near.flatMap(({ area: id, waters }) => {
    const area = AREAS.find((one) => one.id === id);
    const own = area.habitats.filter(
      (one) => (!waters || waters[one.id]) && (!only || only.includes(one.id)),
    );
    const habitats = own.map((one) => ({ ...one, ...waters?.[one.id] }));
    // A fish that lives in several waters is sought in the best of them.
    if (wants.fish) return habitats.map((one) => ({ area, habitats: [one] }));
    return habitats.length > 0 ? [{ area, habitats }] : [];
  });
}
const CLIMB = new Set(AREAS.filter(({ levels }) => levels).map(({ id }) => id));

/** Every quest with its minutes: `fishing`, which brings its fish besides, `other`, and `guessed`, what the game data says of the fishing. */
export async function questTimes(levelOf) {
  const asked = QUESTS.flatMap((quest) =>
    catchesOf(quest).flatMap((one) => {
      const level = levelOf(quest);
      const rods = one.task.rod ? RODS.filter(({ id }) => id === one.task.rod) : rodsAt(level);
      const waters = one.wants.special ? [] : watersFor(one.wants, level);
      return {
        quest,
        level,
        ...one,
        plays: waters.flatMap((w) => rods.map((rod) => ({ ...w, rod }))),
      };
    }),
  );
  const played = await playKept(
    asked.flatMap(({ plays }) => plays),
    0.05,
  );
  let next = 0;
  const minutes = new Map();
  for (const { quest, level, task, wants, count, plays } of asked) {
    const isIt = (id) => {
      const fish = speciesOf.get(id);
      if (wants.fish && id !== wants.fish) return false;
      return !wants.rarity || RANKS.indexOf(fish.rarity) >= RANKS.indexOf(wants.rarity);
    };
    const each = plays.map(() => {
      const one = played[next++];
      if (!one) return Number.POSITIVE_INFINITY;
      const share = [...one.chances].reduce((sum, [id, c]) => sum + (isIt(id) ? c : 0), 0);
      const { castsPerHour, landed, clean } = one.fresh;
      return 60 / (castsPerHour * (wants.clean ? clean : landed) * share);
    });
    const best = Math.min(...each) * count;
    const guess = taskMinutes(task, level).fishing;
    const took = Number.isFinite(best) ? Math.min(MOST, best) : guess;
    const all = minutes.get(quest.id) ?? [];
    all.push({ task, took, guess, isPlayed: Number.isFinite(best) });
    minutes.set(quest.id, all);
  }
  return new Map(
    QUESTS.map((quest) => {
      const said = questMinutes(quest, levelOf(quest));
      const catches = minutes.get(quest.id) ?? [];
      const fishing = catches.reduce((sum, { took }) => sum + took, 0);
      return [quest.id, { fishing, other: said.other, guessed: said.fishing, catches }];
    }),
  );
}
