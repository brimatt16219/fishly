import type { Content } from './types.ts';

/** The rules of the Unlanded (`unlanded.ts`) checked. */
export function checkUnlanded(
  { unlanded: rules, areas, fish, quests, insides }: Content,
  problems: string[],
): void {
  const fail = (words: string): void => {
    problems.push(`The Unlanded: ${words}`);
  };
  const waters = areas.find(({ id }) => id === rules.area)?.habitats ?? [];
  if (!waters.some(({ id }) => id === rules.pool)) fail(`${rules.pool} is no water of its page.`);
  if (!fish.some(({ area }) => area === rules.area)) fail('nothing lives in its pool.');
  const quest = quests.find(({ id }) => id === rules.quest);
  if (!quest) fail(`the quest ${rules.quest} does not exist.`);
  // The card begins it once and for all: given up, nobody would ever be asked again.
  else if (quest.kind !== 'main') fail('its quest can be given up.');
  if (!insides.some(({ doors }) => doors.some(({ opens }) => opens?.quest?.id === rules.quest))) {
    fail('no door is opened by its quest.');
  }
  // A page shows at most as many outlines as there are frames for them.
  if (rules.frames.length < rules.keeps) fail('it keeps more fish than it has frames.');
  if (rules.keeps < 3 || rules.landed < 1) fail('it must keep 3 fish or more.');
  const largest = 1 + rules.grows * rules.most;
  if (rules.grows <= 0 || largest > 1.5) fail('a story grows by half at most.');
  if (rules.phrases.length < rules.most * 2) fail('there must be something to choose from.');
  const ids = new Set(rules.phrases.map(({ id }) => id));
  if (ids.size !== rules.phrases.length) fail('two of its phrases have one id.');
  for (const { id, words } of rules.phrases) {
    if (!/^[a-z]{2,16}$/.test(id)) fail(`${id} is no id for a phrase.`);
    if (words.length > 28) fail(`"${words}" does not fit on a button.`);
  }
}
