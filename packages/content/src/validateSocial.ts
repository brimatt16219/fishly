import type { Entry } from './entry.ts';
import type { Content } from './types.ts';

/** The longest name of an emote that fits under its picture in the tray. */
const LONGEST_EMOTE = 8;
/** Nearer than this, two people on two seats would sit in each other. */
const SEATS_APART = 0.5;

/** Emotes, seats, friends and trading. */
export function checkSocial(content: Content, entry: (where: string) => Entry): void {
  const { emotes, seats, friends, trading } = content.social;

  const names = entry('emotes');
  const inTray = emotes.filter(({ apart }) => !apart);
  names.whole('how many the tray holds', inTray.filter(({ earn }) => !earn).length, 1, 9);
  // Three rows under the nine, for whoever has earned them.
  names.whole('how many are earned', inTray.filter(({ earn }) => earn).length, 0, 9);
  const ids = emotes.map(({ id }) => id);
  if (new Set(ids).size < ids.length) names.fail('two have the same id.');
  for (const { id, name, seconds } of emotes) {
    const one = entry(`emote ${id}`);
    one.id('id', id);
    one.text('name', name, LONGEST_EMOTE);
    one.range('seconds', seconds, 0, 60);
  }

  const places = entry('seats');
  places.range('reach', seats.reach, 0.5, 3);
  const standing = new Set([
    ...content.maps.flatMap(({ obstacles }) => obstacles.map(({ model }) => model)),
    ...content.aquarium.furniture.map(({ model }) => model),
  ]);
  for (const model of Object.keys(seats.models)) {
    if (!standing.has(model)) places.fail(`no "${model}" stands anywhere.`);
  }
  seats.edges.forEach(({ id, x, z }, index) => {
    const one = entry(`seat ${id}`);
    one.id('id', id);
    for (const other of seats.edges.slice(index + 1)) {
      if (other.id === id) one.fail('is there twice.');
      if (Math.hypot(other.x - x, other.z - z) < SEATS_APART) one.fail(`is on top of ${other.id}.`);
    }
  });

  const people = entry('friends');
  for (const key of ['most', 'waiting', 'sent', 'aDay', 'lapseDays', 'restDays'] as const) {
    people.whole(key, friends[key], 1, 1000);
  }
  people.whole('strangers', friends.strangers, 1, 20);
  people.range('moveSeconds', friends.moveSeconds, 1, 600);
  for (const [label, value] of Object.entries({ ...friends.show, ...friends.emotes })) {
    people.whole(label, value, 1, 60);
  }

  const trade = entry('trading');
  trade.whole('level', trading.level, 1, content.levels.cap);
  for (const key of [
    'accountDays',
    'reach',
    'farthest',
    'slots',
    'askSeconds',
    'againSeconds',
    'restSeconds',
    'settleSeconds',
    'reviewSeconds',
    'aDay',
    'keepHours',
    'lopsided',
  ] as const) {
    trade.whole(key, trading[key], 1, 1000);
  }
  if (trading.farthest <= trading.reach) trade.fail('ends nearer than it may begin.');
  trade.whole('fresh days', trading.fresh.days, 1, 365);
  trade.whole('fresh worth', trading.fresh.worth, 1, 1_000_000);
  trade.whole('fresh trades', trading.fresh.trades, 1, trading.aDay);
}
