import { placeNamed } from './districts.ts';
import { Entry, repeated, show } from './entry.ts';
import { PINT_PIECES } from './halfPintTypes.ts';
import type { Content } from './types.ts';

/** The checks of the Half-Pint (`halfPint.ts`), the boat that dives, and of every layer under her. */
export function checkHalfPint(content: Content, problems: string[]): void {
  const { halfPint: pint, areas, sea, boats, quests, insides } = content;
  const entry = new Entry(pint.name, problems);
  if (boats.some(({ id }) => id === pint.id)) entry.fail('a boat has her id.');
  if (!quests.some(({ id }) => id === pint.errand)) entry.fail('nobody lends her.');
  if (!placeNamed(sea, pint.yard.place)) entry.fail('she has no yard.');
  if (pint.pieces.map(({ id }) => id).join() !== PINT_PIECES.join()) {
    entry.fail(`her parts must be, in order: ${PINT_PIECES.join(', ')}.`);
  }
  let wide = pint.wide;
  for (const piece of pint.pieces) {
    entry.text('the name of a part', piece.name, 24);
    entry.text('what a part does', piece.does, 60);
    if (piece.wide === undefined) continue;
    if (piece.wide <= wide) entry.fail(`${piece.name} shows no more than the pane before it.`);
    wide = piece.wide;
  }
  entry.range('how many there may be', pint.most, 1, 60);
  entry.range('her speed', pint.speed, 1, 8);
  entry.range('the wait beside a fish', pint.wait, 0.3, 1);
  for (const { id, x, z, words } of pint.entries) {
    entry.text('where she goes down', words, 40);
    if (Math.hypot(x, z) > sea.reach) entry.fail(`${show(id)} is past the edge of the sea.`);
  }
  const { halls } = pint;
  const isRoom = (id: string): boolean =>
    insides.some(({ rooms }) => rooms.some((room) => room.id === id));
  for (const { room, find } of halls) {
    if (!isRoom(room)) entry.fail(`${show(room)} is no room.`);
    if ((find.needs || find.after) && !find.without)
      entry.fail(`${find.id} does not say what it wants.`);
  }
  const finds = [
    ...pint.layers.flatMap(({ finds: all, lights }) => [...all, ...(lights?.buoys ?? [])]),
    ...halls.map(({ find }) => find),
  ];
  const twice = repeated([...finds.map(({ id }) => id), ...pint.layers.map(({ id }) => id)]);
  if (twice !== undefined) entry.fail(`two of its things are called ${show(twice)}.`);

  // Whatever is asked for has to lie where one gets to without it: nobody is ever stuck.
  const has = new Set<string>();
  pint.layers.forEach((layer, index) => {
    const one = new Entry(`Layer ${show(layer.id)}`, problems);
    one.id('id', layer.id);
    one.text('name', layer.name, 24);
    one.text('says', layer.says, 90);
    const area = areas.find(({ id }) => id === layer.area);
    if (!area?.habitats.some(({ id }) => id === layer.habitat)) {
      one.fail(`${layer.habitat} is no water of ${layer.area}.`);
    }
    if (Math.hypot(layer.x, layer.z) < sea.reach + layer.radius) one.fail('it lies in the sea.');
    if (index > 0 && (!layer.needs || !has.has(layer.needs))) {
      one.fail('the part that opens it must lie in a layer above.');
    }
    const isIn = ({ x, z }: { x: number; z: number }): boolean =>
      Math.hypot(x, z) <= layer.radius - 4;
    if (!layer.chain.every(([x, z]) => isIn({ x, z }))) one.fail('its chain leads out of it.');
    for (const { kind, wide: across, deep, seconds, ...at } of layer.swims) {
      if (!isIn(at)) one.fail(`a ${kind} swims out of it.`);
      one.range(`how fast a ${kind} is`, ((across + deep) * Math.PI) / seconds, 0.3, 2.6);
    }
    // A light is for whoever has the lamp, and a room beyond it for whoever gets that far.
    const { lights, miles } = layer;
    const beyond = layer.ways.flatMap(({ to, needs }) =>
      'room' in to
        ? halls.filter(({ room }) => room === to.room).map(({ find }) => ({ ...find, by: needs }))
        : [],
    );
    const ordered: { id: string; needs?: string; after?: readonly string[]; by?: string }[] = [
      ...layer.finds,
      ...(lights?.buoys ?? []).map(({ id }) => ({ id, needs: 'lamp' })),
      ...beyond,
    ];
    for (let grew = true; grew; ) {
      grew = false;
      for (const find of ordered) {
        const asks = [find.needs, find.by, ...(find.after ?? [])];
        if (has.has(find.id) || asks.some((id) => id !== undefined && !has.has(id))) continue;
        has.add(find.id);
        grew = true;
      }
    }
    for (const find of layer.finds) {
      one.text(`what is said of ${find.id}`, find.says, 120);
      one.range(`the XP of ${find.id}`, find.xp, 1, 20_000);
      if (find.needs && !find.without) one.fail(`${find.id} does not say what it wants.`);
      const { x, z } = find;
      if (x === undefined || z === undefined) {
        if (![layer.whales?.find, miles?.find, layer.corks?.find].includes(find.id))
          one.fail(`nothing gives ${find.id}.`);
      } else if (!isIn({ x, z })) one.fail(`${find.id} lies out of it.`);
    }
    for (const way of layer.ways) {
      one.text(`the button of ${way.id}`, way.label, 28);
      if (!isIn(way)) one.fail(`${way.id} lies out of it.`);
      if (way.needs && !way.without) one.fail(`${way.id} does not say what it wants.`);
      const { to } = way;
      if ('room' in to && !isRoom(to.room)) one.fail(`${show(to.room)} is no room.`);
      if ('layer' in to && !pint.layers.some(({ id }) => id === to.layer)) {
        one.fail(`${show(to.layer)} is no layer.`);
      }
    }
    if (lights) {
      one.range('how long a flame burns', lights.burns, 8, 60);
      one.range('the wait by a light', lights.wait, 0.3, 1);
      one.range('the XP of a light', lights.xp, 1, 20_000);
      // From one that burns to the nearest that does not, with a third of the time to spare.
      const lit = [{ x: lights.pilot.x, z: lights.pilot.z }];
      const dark = [...lights.buoys];
      while (dark.length > 0) {
        const far = (at: { x: number; z: number }): number =>
          Math.min(...lit.map((from) => Math.hypot(from.x - at.x, from.z - at.z)));
        dark.sort((a, b) => far(a) - far(b));
        const next = dark.shift();
        if (!next) break;
        if (!isIn(next)) one.fail(`${next.id} lies out of it.`);
        if (far(next) > (lights.burns * pint.speed * 2) / 3)
          one.fail(`no flame gets to ${next.id}.`);
        lit.push(next);
      }
    }
    if (miles) {
      if (!layer.finds.some(({ id }) => id === miles.find)) one.fail('its road leads to no find.');
      if (!layer.ways.some(({ id }) => id === miles.way)) one.fail('its road opens no way.');
      if (!miles.stones.every(isIn) || !isIn(miles.ends)) one.fail('a milestone lies out of it.');
      one.text('what is said for a short cut', miles.nothing, 120);
    }
    for (const { room, within } of layer.peeks ?? []) {
      if (!isRoom(room)) one.fail(`${show(room)} is no room.`);
      one.text('what is said in there', within, 120);
    }
    if (layer.corks) {
      const { spots, touch, runs, goes, ride, wait, find } = layer.corks;
      if (!layer.finds.some(({ id }) => id === find)) one.fail('its corks carry nobody to a find.');
      if (!spots.every(([x, z]) => isIn({ x, z }))) one.fail('a cork floats out of it.');
      one.range('how fast a bump goes', runs, pint.speed * 1.2, 20);
      one.range('how far a bump carries', ride, 5, goes - 5);
      one.range('how near a cork is nudged', touch, 0.5, 5);
      one.range('the wait after a bump', wait, 0.3, 1);
    }
    if (layer.whales) {
      one.range('how long whales take', layer.whales.takes, 10, layer.whales.every);
      one.range('the wait in their wake', layer.whales.wait, 0.3, 1);
    }
  });
  for (const { needs } of pint.layers.flatMap(({ finds: all, ways }) => [...all, ...ways])) {
    if (needs && !has.has(needs)) entry.fail(`nobody can ever have ${needs}.`);
  }
}
