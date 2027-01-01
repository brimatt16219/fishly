import { placeNamed } from './districts.ts';
import { Entry, repeated, show } from './entry.ts';
import {
  DOOR_KINDS,
  type DoorSide,
  type InsideDoor,
  type InsideRoom,
  type Opens,
  type RoomLook,
} from './insideTypes.ts';
import type { Content } from './types.ts';
import { checkCaves } from './validateCaves.ts';

/**
 * The checks of insides (`insides/`) and of the cups of Coral Steps. Above all:
 * from every room there is a way out that nothing can shut, and nobody comes in
 * by a door only to walk straight back through it.
 */

const LONGEST_NAME = 24;
const LONGEST_LABEL = 24;
const LONGEST_LINE = 120;
/** The least that the lights of a room may come to: a phone is held in daylight. */
const LEAST_LIGHT = 0.42;
/** The most small things that are let go in a second, by one kind and by all of a room's. */
const MOST_MOTES = 6;

/** How bright a colour looks, from 0 to 1. */
const bright = (color: number): number =>
  (0.3 * ((color >> 16) & 255) + 0.59 * ((color >> 8) & 255) + 0.11 * (color & 255)) / 255;

const insideOutline = (outline: readonly (readonly [number, number])[], x: number, z: number) => {
  let within = false;
  outline.forEach(([ax, az], i) => {
    const [bx, bz] = outline[(i + 1) % outline.length] ?? [ax, az];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) within = !within;
  });
  return within;
};

export function checkInsides(content: Content, problems: string[]): void {
  const { insides, sea } = content;
  const ids = [
    ...insides.flatMap(({ rooms }) => rooms.map(({ id }) => id)),
    ...sea.places.map(({ id }) => id),
  ];
  const twice = repeated(ids);
  if (twice !== undefined) problems.push(`Insides: two places are called ${show(twice)}.`);
  const twiceDoor = repeated(insides.flatMap(({ doors }) => doors.map(({ id }) => id)));
  if (twiceDoor !== undefined) problems.push(`Insides: two doors are called ${show(twiceDoor)}.`);
  for (const inside of insides) {
    const entry = new Entry(`Inside ${show(inside.id)}`, problems);
    entry.id('id', inside.id);
    if (!placeNamed(sea, inside.of) && inside.noWayOut !== inside.of) {
      entry.fail(`${show(inside.of)} is no place in the sea.`);
    }
    for (const room of inside.rooms) checkRoom(content, room, problems);
    for (const door of inside.doors) {
      const one = new Entry(`Door ${show(door.id)}`, problems);
      one.id('id', door.id);
      one.oneOf('kind', door.kind, DOOR_KINDS);
      if (door.opens) {
        checkOpens(one, door.opens, content);
        if (door.shut === undefined) one.fail('it may be shut, but says nothing of it.');
        else one.text('shut', door.shut, LONGEST_LINE);
      }
      for (const side of [door.a, door.b]) checkSide(one, side, inside.rooms, door.kind);
    }
    // Outward from the world, back through doors that are never shut.
    const out = new Set<string | undefined>([undefined]);
    // Out of the Swallow one sneezes from the parlour at any time, and sails from the porch while she is up.
    if (inside.noWayOut === 'swallow') out.add(content.swallow.rooms.parlour);
    // Out of the hall under the Snow one goes by the boat in its pool, or by one of the yard's.
    if (inside.noWayOut === 'half-pint')
      for (const { room } of content.halfPint.halls) out.add(room);
    // Whoever is carried along a line gets off wherever they are.
    if (inside.noWayOut === 'line') for (const { id } of inside.rooms) out.add(id);
    // So does whoever is on one in a room that has doors beside.
    for (const { id, room } of content.lines.flatMap(({ legs }) => legs)) {
      if (id && room !== undefined && !inside.doors.some((one) => leadsTo(one, room)))
        out.add(room);
    }
    for (let grew = true; grew; ) {
      grew = false;
      for (const { a, b, oneWay, opens } of inside.doors) {
        const ways = [...(oneWay ? [] : [[b.room, a.room]]), ...(opens ? [] : [[a.room, b.room]])];
        for (const [from, to] of ways) {
          if (!out.has(to) || out.has(from)) continue;
          out.add(from);
          grew = true;
        }
      }
    }
    for (const { id } of inside.rooms) {
      if (!out.has(id)) entry.fail(`whoever is in ${show(id)} may never get out.`);
    }
  }
  checkCups(content, problems);
  checkCaves(content, problems);
  checkHomes(content, problems);
  checkDreams(content, problems);
}

const leadsTo = ({ a, b }: InsideDoor, room: string): boolean => a.room === room || b.room === room;

/** What the giant of Emberjaw dreams of (`dreams.ts`). */
function checkDreams({ dreams, areas, quests, insides }: Content, problems: string[]): void {
  const entry = new Entry('Dreams', problems);
  const waters = areas.find(({ id }) => id === dreams.area)?.habitats.map(({ id }) => id) ?? [];
  const room = insides.flatMap(({ rooms }) => rooms).find(({ id }) => id === dreams.room);
  if (!room) entry.fail(`${show(dreams.room)} is no room.`);
  entry.range('how long one lasts', dreams.lasts, 60, 900);
  entry.range('its deepest', dreams.deepest.last, 10, dreams.lasts - 30);
  entry.range('the wait', dreams.deepest.wait, 0.2, 1);
  const twice = repeated(dreams.words.flatMap(({ id, habitat }) => [id, habitat]));
  if (twice !== undefined) entry.fail(`two of them share ${show(twice)}.`);
  if (dreams.words[0]?.quest !== undefined) entry.fail('its first word must be open to all.');
  for (const { id, label, says, habitat, quest, look, glow } of dreams.words) {
    const one = new Entry(`Dream ${show(id)}`, problems);
    one.id('id', id);
    one.text('label', label, LONGEST_LABEL);
    one.text('what he says', says, LONGEST_LINE);
    if (!waters.includes(habitat)) one.fail(`${habitat} is not a water of ${dreams.area}.`);
    if (quest !== undefined && !quests.some((other) => other.id === quest)) {
      one.fail(`${show(quest)} is no quest.`);
    }
    if (bright(glow.rim) < 0.55) one.fail('its water is too dark to be the lamp of the room.');
    if (room) checkLook(one, { ...room.look, ...look });
  }
}

/** Those who are lost in Mistmere Fen while the bell rings (`homes.ts`). */
function checkHomes({ homes, areas, bell }: Content, problems: string[]): void {
  const entry = new Entry('Homes', problems);
  const { strays, houses, lit, least } = homes;
  const waters = areas.find(({ id }) => id === lit.area)?.habitats.map(({ id }) => id) ?? [];
  if (!waters.includes(lit.habitat)) entry.fail(`${lit.habitat} is not a water of ${lit.area}.`);
  entry.range('the wait', lit.wait, 0.2, 1);
  // The light of a house outlasts the rest of the bell, so that there is always one or the other.
  entry.range('the seconds of a light', lit.seconds, bell.rests, 600);
  entry.range('the least of a ring', least, 20, bell.rings - 20);
  const twice = repeated([...strays.map(({ id }) => id), ...houses.map(({ house }) => house)]);
  if (twice !== undefined) entry.fail(`two are called ${show(twice)}.`);
  if (strays.length < 3 || houses.length < 3) entry.fail('there are too few to choose from.');
  for (const { hints, thanks } of houses) {
    for (const line of [...hints, thanks])
      entry.text('what is said of a house', line, LONGEST_LINE);
    if (hints[0] === hints[1]) entry.fail('the second hint must say something new.');
  }
}

export function checkOpens(entry: Entry, opens: Opens, content: Content): void {
  const {
    quest,
    found,
    time,
    dreams,
    word,
    shows,
    ranks,
    rains,
    warm,
    wave,
    song,
    fought,
    moonless,
    slab,
    plug,
    book,
    weather,
  } = opens;
  if (
    shows &&
    !content.rods.some(
      ({ id, soldIn }) => shows.rods?.includes(id) || (soldIn !== null && soldIn === shows.soldIn),
    )
  ) {
    entry.fail('there is no rod it would take.');
  }
  if (warm && !content.hazards.gear.some(({ against }) => against === warm)) {
    entry.fail(`there is no gear against ${warm}.`);
  }
  if (
    !quest &&
    found === undefined &&
    !time &&
    !dreams &&
    !word &&
    !shows &&
    !warm &&
    !opens.thirteenth &&
    !opens.tune &&
    !opens.chain &&
    !wave &&
    !song &&
    !moonless &&
    !slab &&
    !plug &&
    !book &&
    !weather?.length &&
    fought === undefined &&
    !ranks &&
    !rains?.length
  )
    entry.fail('what opens it is nothing.');
  for (const [crew, least] of Object.entries(ranks ?? {})) {
    const known = content.crews.crews.find(({ id }) => id === crew);
    entry.whole(`the rank with ${crew}`, least, 1, known?.ranks.length ?? 0);
  }
  if (time?.length === 0) entry.fail('it opens at no hour.');
  if (fought !== undefined && !content.bosses.some(({ id }) => id === fought)) {
    entry.fail(`there is no boss ${show(fought)}.`);
  }
  if (found !== undefined && !content.hidden.some(({ id }) => id === found)) {
    entry.fail(`${show(found)} is no hidden place.`);
  }
  if (!quest) return;
  const steps = content.quests.find(({ id }) => id === quest.id)?.steps.length;
  if (steps === undefined) entry.fail(`${show(quest.id)} is no quest.`);
  else if (quest.from !== undefined) entry.whole('the step', quest.from, 0, steps - 1);
}

function checkSide(entry: Entry, side: DoorSide, rooms: readonly InsideRoom[], kind: string): void {
  entry.text('a label', side.label, LONGEST_LABEL);
  entry.range('a reach', side.reach, 0.4, 3);
  if (side.room === undefined) return;
  const room = rooms.find(({ id }) => id === side.room);
  if (!room) {
    entry.fail(`${show(side.room)} is no room of its inside.`);
    return;
  }
  const { stand } = side;
  if (!insideOutline(room.shape.shell, stand.x, stand.z)) {
    entry.fail(`whoever comes into ${show(room.id)} stands in its wall.`);
  }
  // One walks into these. Whoever has just come in must not stand in the way out.
  const away = Math.hypot(stand.x - side.x, stand.z - side.z);
  if ((kind === 'door' || kind === 'stairs') && away < side.reach + 0.3) {
    entry.fail(`whoever comes into ${show(room.id)} would go straight out again.`);
  }
}

function checkRoom({ areas, ...content }: Content, room: InsideRoom, problems: string[]): void {
  const entry = new Entry(`Room ${show(room.id)}`, problems);
  entry.id('id', room.id);
  entry.text('name', room.name, LONGEST_NAME + 4);
  const { shape, look, pools = [], turns = [] } = room;
  entry.range('floor', shape.floor, 0, 4);
  if (!shape.isles) entry.range('wall', shape.wall, 2, 26);
  for (const [name, { y }] of Object.entries(shape.raised ?? {})) {
    entry.range(`the height of ${name}`, y, shape.floor, shape.floor + 12);
  }
  checkLook(entry, look);
  for (const { once, look: later } of turns) {
    checkOpens(entry, once, { areas, ...content });
    checkLook(entry, { ...look, ...later });
  }
  if (room.past) checkLook(entry, { ...look, ...room.past.look });
  for (const { area, habitat, pool, glow } of pools) {
    const waters = areas.find(({ id }) => id === area)?.habitats.map(({ id }) => id) ?? [];
    if (!waters.includes(habitat)) entry.fail(`${show(habitat)} is not a water of ${area}.`);
    const water = shape.pools?.[pool];
    if (!water) entry.fail(`it has no outline of its pool ${show(pool)}.`);
    else if (
      !water.drains &&
      !water.song &&
      !shape.isles &&
      water.y >= (shape.raised?.[water.behind ?? '']?.y ?? shape.floor)
    )
      entry.fail('its water stands over its floor.');
    for (const name of ['rim', 'deep', 'light'] as const) entry.color(`glow.${name}`, glow[name]);
    // The water is the lamp: brighter at its rim than anything round it.
    if (bright(glow.rim) < 0.55) entry.fail('its water is too dark to be the lamp of the room.');
    // Whoever is there as it fills again has to have somewhere to be put.
    if (
      (water?.drains || water?.song) &&
      Object.values(shape.raised ?? {}).every(({ y }) => y <= water.y)
    ) {
      entry.fail('it fills to over its highest floor.');
    }
  }
}

function checkLook(entry: Entry, look: RoomLook): void {
  for (const color of [look.rules, look.breaks, look.dark, look.light.color]) {
    entry.color('a colour of its look', color);
  }
  if (look.rules === look.breaks) entry.fail('one colour cannot break itself.');
  entry.text('wears', look.wears, 60);
  const lit =
    (bright(look.light.color) * look.light.strength) / Math.PI +
    (((bright(look.soft.above) + bright(look.soft.below)) / 2) * look.soft.strength) / 1.2;
  if (lit < LEAST_LIGHT && !look.ownLamp)
    entry.fail(`it is too dark to walk about in: ${lit.toFixed(2)}.`);
  const all = (look.motes ?? []).reduce((sum, { every }) => sum + every, 0);
  entry.range('its motes a second', all, 0, MOST_MOTES);
  for (const { every } of look.sounds ?? []) {
    entry.range('the least rest of a sound', every[0], 2, every[1]);
  }
  entry.range('rain', look.rain ?? 0, 0, 1);
}

function checkCups({ cups, areas, quests, titles }: Content, problems: string[]): void {
  const entry = new Entry('Cups', problems);
  const waters = areas.find(({ id }) => id === cups.area)?.habitats.map(({ id }) => id) ?? [];
  if (!waters.includes(cups.habitat)) entry.fail(`${cups.habitat} is not a water of ${cups.area}.`);
  entry.range('speed', cups.speed, 0.2, 3);
  entry.range('within', cups.within, 1, 4);
  entry.range('wait', cups.wait, 0.2, 1);
  if (cups.courses[0]?.quest !== undefined) entry.fail('its first course must be open to all.');
  if (!titles.some(({ id }) => id === cups.title)) entry.fail(`${show(cups.title)} is no title.`);
  const counts = new Set(cups.courses.map(({ legs }) => legs.length));
  if (counts.size > 1) entry.fail('every course must go through as many waters.');
  for (const { id, label, quest, legs } of cups.courses) {
    entry.text('label', label, LONGEST_LABEL);
    if (quest !== undefined && !quests.some((one) => one.id === quest)) {
      entry.fail(`${show(quest)} is no quest.`);
    }
    for (const { path } of legs) if (path.length < 2) entry.fail(`a water of ${id} has no way.`);
  }
}
