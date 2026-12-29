import { Entry, show } from './entry.ts';
import { NUMBERS, POSES, type Reply, type Say, type SomeFish, type When } from './talkTypes.ts';
import type { Content, Townsperson } from './types.ts';

/** Longest line over a head and in a talk, as `validate.ts` holds every other line to. */
const LONGEST_GREETING = 32;
const LONGEST_LINE = 110;
/** Longest answer, for a button on a phone held upright, and how many there may be. */
const LONGEST_REPLY = 34;
const REPLIES = [2, 3] as const;
/** The most a thing may be counted to for a line: past that nobody hears it. */
const MOST_COUNTED = 50_000;
/** The same for a purse. */
const MOST_COINS = 5_000_000;
/** The longest name there is, in letters. */
const LONGEST_OWN = 16;

/** Only pages this near a hunt are told which it is, in metres. */
const HUNT_HEARD = 110;

const everyone = ({ townsfolk, dawdler, raftmarket, drift, pastFolk }: Content): Townsperson[] => [
  ...townsfolk.people,
  ...dawdler.people,
  ...raftmarket.people,
  ...drift.people,
  ...pastFolk,
];

/** The answers under a line or an offer. */
export function checkReplies(entry: Entry, what: string, replies: readonly Reply[]): void {
  if (replies.length < REPLIES[0] || replies.length > REPLIES[1]) {
    entry.fail(`${what} must have ${REPLIES[0]} or ${REPLIES[1]} answers.`);
  }
  for (const { say, answer } of replies) {
    entry.text(`an answer to ${what}`, say, LONGEST_REPLY);
    entry.text(`what is said to an answer to ${what}`, answer, LONGEST_LINE);
  }
  if (new Set(replies.map(({ say }) => say)).size < replies.length) {
    entry.fail(`${what} has the same answer twice.`);
  }
}

/** A fish somebody means has to be one that there is. */
export function checkSomeFish(entry: Entry, what: string, some: SomeFish, content: Content): void {
  const { fish, coat, area, rarity, special } = some;
  if (Object.keys(some).length === 0) entry.fail(`${what} fits any fish at all.`);
  const species = content.fish.find(({ id }) => id === fish);
  if (fish !== undefined && !species) entry.fail(`${what}: ${show(fish)} is not a fish.`);
  if (species && (area !== undefined || rarity !== undefined)) {
    entry.fail(`${what} names a fish, so its area and rarity are known.`);
  }
  if (coat !== undefined && !content.variants.coats.some(({ id }) => id === coat)) {
    entry.fail(`${what}: ${show(coat)} is not a coat.`);
  }
  if (coat !== undefined && special !== undefined) entry.fail(`${what} names a coat twice over.`);
  if (area !== undefined && !content.fish.some((one) => one.area === area)) {
    entry.fail(`${what}: nothing is caught in ${show(area)}.`);
  }
}

/** Whether a condition can ever hold, so that somebody hears the line one day. */
export function checkWhen(
  entry: Entry,
  { id: person, x, z }: Townsperson,
  when: When,
  content: Content,
): void {
  const { quests, sea, hidden, hunts, rods, bobbers, boats, charms, titles } = content;
  const has = (list: readonly { id: string }[], id: string): boolean =>
    list.some((one) => one.id === id);
  if (Object.keys(when).length === 0) entry.fail('a line has no condition: it goes in `lines`.');
  for (const key of ['time', 'weather', 'season'] as const) {
    if (when[key]?.length === 0) entry.fail(`${key} is empty, so the line is never said.`);
  }
  if (when.rod !== undefined && !has(rods, when.rod)) entry.fail(`${show(when.rod)} is no rod.`);
  if (when.bobber !== undefined && !has(bobbers, when.bobber)) {
    entry.fail(`${show(when.bobber)} is no bobber.`);
  }
  if (
    when.owns !== undefined &&
    ![rods, bobbers, boats, charms].some((l) => has(l, when.owns ?? ''))
  )
    entry.fail(`${show(when.owns)} is nothing one can own.`);
  if (when.holding) checkSomeFish(entry, 'the fish held up', when.holding, content);
  if (when.carrying) checkSomeFish(entry, 'the fish carried', when.carrying, content);
  if (when.page) {
    entry.range('page.share', when.page.share, 0.05, 1);
    if (!content.fish.some(({ area }) => area === when.page?.area)) {
      entry.fail(`${show(when.page.area)} has no page.`);
    }
  }
  const done = when.done === undefined ? [] : [when.done].flat();
  for (const id of [...done, ...(when.doing === undefined ? [] : [when.doing])]) {
    if (!has(quests, id)) entry.fail(`${show(id)} is not a quest.`);
  }
  if (when.doing !== undefined && done.includes(when.doing)) {
    entry.fail(`${show(when.doing)} cannot be done and under way at once.`);
  }
  if (when.days !== undefined) {
    entry.whole('days', when.days, 1, 60);
    if (done.length === 0) entry.fail('`days` are counted from a quest, and none is named.');
  }
  if (when.been !== undefined) {
    const places = [...sea.places, ...sea.districts, ...hidden].map(({ id }) => id);
    if (![...places, ...sea.wanderers].includes(when.been)) {
      entry.fail(`${show(when.been)} is neither an island nor a hidden place.`);
    }
  }
  if (when.number) {
    const { of, least, most } = when.number;
    entry.oneOf('number.of', of, NUMBERS);
    entry.whole('number.least', least, 0, of === 'coins' ? MOST_COINS : MOST_COUNTED);
    if (most !== undefined && most < least) entry.fail('number.most is less than number.least.');
    const can: Partial<Record<typeof of, number>> = {
      kinds: content.fish.length,
      places: sea.places.length + sea.districts.length + sea.wanderers.length,
      quests: quests.length,
      level: content.levels.cap,
      rods: rods.length,
    };
    const top = can[of];
    if (top !== undefined && least > top) entry.fail(`nobody can ever have ${least} ${of}.`);
  }
  if (when.title !== undefined && when.title !== 'any' && !has(titles, when.title)) {
    entry.fail(`${show(when.title)} is no title.`);
  }
  if (when.boat !== undefined && !has(boats, when.boat)) {
    entry.fail(`${show(when.boat)} is no boat.`);
  }
  if (when.name) {
    entry.whole('name.least', when.name.least, 1, LONGEST_OWN);
    if (when.name.most !== undefined && when.name.most < when.name.least) {
      entry.fail('name.most is less than name.least.');
    }
  }
  if (when.which !== undefined) {
    if (!when.hunt) entry.fail('`which` names a hunt, but `hunt` does not say when.');
    if (!has(hunts.hunts, when.which)) entry.fail(`${show(when.which)} is not a hunt.`);
  }
  if (when.hunt) {
    const heard = hunts.hunts.some(
      ({ id, way }) =>
        (when.which === undefined || when.which === id) &&
        way.corners.some((corner) => Math.hypot(corner[0] - x, corner[1] - z) <= HUNT_HEARD),
    );
    if (!heard) entry.fail('no such hunt ever comes near where they stand.');
  }
  if (when.rank) {
    const { crew, least } = when.rank;
    const ranks = content.crews.crews.find(({ id }) => id === crew)?.ranks.length ?? 0;
    entry.whole('rank.least', least, 1, ranks);
  }
  if (when.met === 'first') {
    // Whoever has done something for them has met them.
    const own = [...done, when.doing].some((id) =>
      quests.some((quest) => quest.id === id && quest.giver === person),
    );
    if (own) entry.fail('nobody meets them for the first time after a quest of theirs.');
  }
}

/** The names of fish in a line, of which people say nothing to whoever has not met them. */
function checkSecrets(entry: Entry, say: Say, content: Content): void {
  const { holding, carrying, done, doing } = say.when;
  const met = [holding?.fish, carrying?.fish];
  const quests = [done ?? [], doing ?? []].flat();
  const inQuest = (id: string): boolean =>
    content.quests.some(
      (quest) => quests.includes(quest.id) && JSON.stringify(quest.steps).includes(`"${id}"`),
    );
  const words = [
    say.greet,
    say.line,
    ...(say.replies ?? []).flatMap((one) => [one.say, one.answer]),
  ];
  for (const { id, name } of content.fish) {
    if (!words.some((line) => line?.includes(name)) || met.includes(id) || inQuest(id)) continue;
    entry.fail(`a line names the ${name} to somebody who may never have seen one.`);
  }
}

/** Checks what people say of what they notice, and how they hold themselves. */
export function checkSays(content: Content, problems: string[]): void {
  for (const person of everyone(content)) {
    const entry = new Entry(`Townsfolk ${person.id}`, problems);
    if (person.pose) entry.oneOf('pose', person.pose, POSES);
    if (person.neck !== undefined) entry.range('neck', person.neck, 0.25, 1.8);
    if (person.asleep && (person.asleep.length === 0 || person.asleep.length > 3)) {
      entry.fail('whoever sleeps at all is awake at some hour.');
    }
    const lines = new Set<string>(person.lines);
    for (const say of person.says ?? []) {
      const { when, greet, line, replies, off } = say;
      checkWhen(entry, person, when, content);
      checkSecrets(entry, say, content);
      if (greet === undefined && line === undefined) entry.fail('a say has nothing to say.');
      if (greet !== undefined) entry.text('a greeting', greet, LONGEST_GREETING);
      if (greet !== undefined && when.time?.every((time) => person.asleep?.includes(time))) {
        entry.fail(`nobody hears "${greet}": they are asleep then, and only snore.`);
      }
      if (line !== undefined) entry.text('a line', line, LONGEST_LINE);
      if (off !== undefined) entry.text('what is called after them', off, LONGEST_GREETING);
      if (replies) {
        if (line === undefined) entry.fail('there are answers, but to no line.');
        checkReplies(entry, 'a line', replies);
      } else if (off !== undefined) entry.fail('nobody can walk off where nothing is asked.');
      for (const words of [greet, line]) {
        if (words === undefined) continue;
        if (lines.has(words)) entry.fail(`the same words twice: "${words}".`);
        lines.add(words);
        if (words.includes('{n}') && !when.number)
          entry.fail(`{n} stands for no number: "${words}".`);
        if (words.includes('{name}') && !when.name)
          entry.fail(`{name} is for a line that asks for a name: "${words}".`);
      }
    }
  }
}
