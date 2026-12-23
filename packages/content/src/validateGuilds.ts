import { GUILD_BOARDS } from './guildTypes.ts';
import type { Content } from './types.ts';
import type { Entry } from './validate.ts';

/** As for a quest's goal: it stands in the same narrow line on a phone. */
const LONGEST_GOAL = 46;
const LONGEST_NAME = 24;
const LONGEST_WORDS = 24;

/** Everything a guild gives, by id: what the clerk sells, the gifts' looks and the trophies. */
export function guildThings({ guilds }: Content): ReadonlySet<string> {
  return new Set([
    ...guilds.gear.map(({ id }) => id),
    ...guilds.gifts.flatMap(({ look }) => (look ? [look] : [])),
    ...guilds.boards.flatMap((board) =>
      guilds.trophies.map(({ finish }) => `trophy-${board.id}-${finish}`),
    ),
  ]);
}

/** Guilds: sizes, points, the bounty, goals, gear, gifts, boards and crests. */
export function checkGuilds(content: Content, entry: (where: string) => Entry): void {
  const { guilds, levels, baits, fish, rods, bobbers, looks, aquarium, townsfolk } = content;
  const all = entry('Guilds');
  const once = (what: string, ids: readonly string[]): void => {
    if (new Set(ids).size < ids.length) all.fail(`two ${what} have the same id.`);
  };
  const rising = (what: string, values: readonly number[]): void => {
    if (values.some((value, index) => index > 0 && value <= (values[index - 1] ?? 0))) {
      all.fail(`${what} must rise.`);
    }
  };

  all.whole('found.level', guilds.found.level, 1, levels.cap);
  all.whole('found.coins', guilds.found.coins, 1, 1_000_000_000);
  all.whole('joinLevel', guilds.joinLevel, 1, guilds.found.level);
  for (const level of [guilds.joinLevel, guilds.found.level]) {
    if (!levels.unlocks.some((unlock) => unlock.level === level)) {
      all.fail(`level ${level} does not tell the player what it opens.`);
    }
  }
  all.whole('name.longest', guilds.name.longest, guilds.name.shortest, LONGEST_NAME);
  all.whole('tag.longest', guilds.tag.longest, guilds.tag.shortest, 4);
  for (const key of [
    'restHours',
    'renameDays',
    'keepNameDays',
    'officers',
    'removals',
    'fishEach',
    'lapseDays',
    'handOverDays',
    'absentDays',
    'counted',
    'mostWords',
  ] as const) {
    all.whole(key, guilds[key], 1, 365);
  }
  if (!townsfolk.people.some(({ id }) => id === guilds.clerk)) {
    all.fail(`the clerk ${guilds.clerk} is not one of the townsfolk.`);
  }

  // Sizes, and the hall that grows with them.
  const { sizes } = guilds;
  if (sizes[0]?.coins !== 0 || sizes[0].rating !== 0) {
    all.fail('the first size must cost nothing.');
  }
  rising(
    'the places of its sizes',
    sizes.map(({ places }) => places),
  );
  rising(
    'the rating of its sizes',
    sizes.map(({ rating }) => rating),
  );
  rising(
    'the coins of its sizes',
    sizes.map(({ coins }) => coins),
  );
  const tanks = sizes.flatMap((size) => size.tanks);
  once('tanks of its sizes', tanks);
  for (const { id } of aquarium.tanks) {
    if (!tanks.includes(id)) all.fail(`no size of guild opens the tank ${id}.`);
  }
  const open = new Set<string>();
  let room = 0;
  for (const size of sizes) {
    for (const id of size.tanks) {
      const tank = aquarium.tanks.find((one) => one.id === id);
      if (!tank) {
        all.fail(`its size of ${size.places} opens the tank ${id}, which does not exist.`);
        continue;
      }
      open.add(tank.room);
      room += tank.holds;
    }
    for (const id of open) {
      const from = aquarium.rooms.find((one) => one.id === id)?.from?.room;
      if (from && !open.has(from)) {
        all.fail(`its size of ${size.places} opens ${id} before ${from}, which leads to it.`);
      }
    }
    if (room < size.places * 2) {
      all.fail(`its size of ${size.places} has room for ${room} fish: under two for each member.`);
    }
  }

  // Points, the bounty and the goals.
  all.whole('points.aWeek', guilds.points.aWeek, 1, 1_000_000);
  const { bounty, goals, goal } = guilds;
  if (!Number.isInteger(bounty.everyHours) || 24 % bounty.everyHours !== 0) {
    all.fail('bounty.everyHours must divide 24, or not every hour would have its turn.');
  }
  all.whole('bounty.minutes', bounty.minutes, 1, 60);
  once(
    'bounty fish',
    bounty.fish.map(({ id }) => id),
  );
  if (bounty.fish.length < bounty.restDays * 3) {
    all.fail('there must be three times as many bounty fish as its days of rest.');
  }
  for (const { id, points } of bounty.fish) {
    if (!fish.some((one) => one.id === id)) all.fail(`its bounty fish ${id} does not exist.`);
    all.whole(`the points of ${id}`, points, 1, guilds.points.aWeek);
  }
  once(
    'goals',
    goals.map(({ id }) => id),
  );
  if (goals.length < 3) all.fail('there must be three goals or more, to take turns.');
  const knowsBait = (id: string): boolean => baits.some((bait) => bait.id === id);
  for (const { id, name, words, each } of goals) {
    const one = entry(`Guild goal ${id}`);
    one.id('id', id);
    one.text('name', name, LONGEST_NAME);
    // The largest guild, all of it playing.
    const most = Math.ceil((each * (sizes.at(-1)?.places ?? 1) * goal.share) / 5) * 5;
    one.text('words', words.replace('{n}', most.toLocaleString('en-US')), LONGEST_GOAL);
    if (!words.includes('{n}')) one.fail('its words do not say how many: {n}.');
    one.whole('each', each, 1, 10_000);
  }
  if (!knowsBait(goal.bait.id)) all.fail(`its goal gives the bait ${goal.bait.id}, unknown.`);

  // What it sells and gives.
  once(
    'things sold',
    guilds.gear.map(({ id }) => id),
  );
  rising(
    'the rating its gear asks for',
    guilds.gear.map(({ rating }) => rating),
  );
  rising(
    'the prices of its gear',
    guilds.gear.map(({ price }) => price),
  );
  const isLook = (id: string): boolean => looks.styles.back.some((style) => style.id === id);
  for (const { id, kind, name, description } of guilds.gear) {
    const one = entry(`Guild gear ${id}`);
    one.text('name', name, LONGEST_NAME);
    one.text('description', description, 90);
    const known = {
      bobber: () => bobbers.some((bobber) => bobber.id === id),
      rod: () => rods.some((rod) => rod.id === id && rod.path === 'guild'),
      look: () => isLook(id),
      flag: () => true,
    }[kind];
    if (!known()) one.fail(`there is no such ${kind}.`);
  }
  for (const rod of rods) {
    if (rod.path === 'guild' && !guilds.gear.some(({ id }) => id === rod.id)) {
      all.fail(`the rod ${rod.id} is a guild's, but the clerk does not sell it.`);
    }
  }
  once(
    'gifts',
    guilds.gifts.map(({ id }) => id),
  );
  rising(
    'the rating its gifts ask for',
    guilds.gifts.map(({ rating }) => rating),
  );
  for (const { id, bait, look } of guilds.gifts) {
    if (!bait && !look) all.fail(`its gift ${id} is empty.`);
    if (bait && !knowsBait(bait.id)) all.fail(`its gift ${id} has the bait ${bait.id}, unknown.`);
    if (look && !isLook(look)) all.fail(`its gift ${id} has the look ${look}, unknown.`);
  }
  once(
    'titles',
    guilds.titles.map(({ id }) => id),
  );
  rising(
    'the points of its titles',
    guilds.titles.map(({ points }) => points),
  );
  for (const { id, words } of guilds.titles) {
    if (!id.startsWith('guild:')) all.fail(`its title ${id} must begin with "guild:".`);
    all.text(`the title ${id}`, words, LONGEST_WORDS);
  }

  // The statues.
  if (guilds.boards.map(({ id }) => id).join() !== GUILD_BOARDS.join()) {
    all.fail(`its boards must be ${GUILD_BOARDS.join(', ')}, in that order.`);
  }
  for (const { id, name, words } of guilds.boards) {
    all.text(`the name of the board ${id}`, name, LONGEST_NAME);
    all.text(`the words of the board ${id}`, words, LONGEST_WORDS);
  }
  rising(
    'the places of its trophies',
    guilds.trophies.map(({ to }) => to),
  );

  // Crests and phrases.
  const { shapes, symbols, colors } = guilds.crest;
  once(
    'crest shapes',
    shapes.map(({ id }) => id),
  );
  once(
    'crest symbols',
    symbols.map(({ id }) => id),
  );
  for (const color of colors) all.color('a crest colour', color);
  if (new Set(colors).size < colors.length) all.fail('two crest colours are the same.');
  once(
    'phrases',
    guilds.words.map(({ id }) => id),
  );
  for (const { id, words } of guilds.words) all.text(`the phrase ${id}`, words, LONGEST_WORDS);
}
