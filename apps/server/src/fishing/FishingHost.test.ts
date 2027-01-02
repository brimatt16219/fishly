import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { AREAS, CALLS, NOTHING_KEPT, type RodKept } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type Loadout,
  loadoutStats,
  type ReelSetup,
  rollCatch,
  rollVariant,
  type ServerMessage,
  saleValue,
  startFight,
  startReel,
  stepReel,
  weatherKind,
  xpToNext,
} from '@fishly/shared';
import { describe, expect, it, vi } from 'vitest';
import {
  BAG_FULL,
  CAST_REACH,
  type Change,
  dreamOf,
  FishingHost,
  type HostOptions,
  LATE_SECONDS,
  type Sight,
  type Water,
} from './FishingHost.ts';

const HARBOUR: Water = {
  area: 'lanternquay',
  habitat: 'harbour',
  time: 'day',
  weather: 'clear',
  season: 'summer',
};
const FLIGHT = CONTENT.cast.flightSeconds * 1000;
const HOOK = (CONTENT.cast.hookSeconds + CONTENT.rules.bite.lateSeconds) * 1000;

/** A host with a clock that only moves when the test moves it. */
function world(
  seed = 7,
  waterAt: HostOptions['waterAt'] = () => HARBOUR,
  more: Partial<HostOptions> = {},
) {
  let now = 0;
  let tasks: { at: number; run: () => void }[] = [];
  const sent: ServerMessage[] = [];
  /** What bystanders were shown. */
  const sights: Sight[] = [];
  /** Everything sent to the browser and shown to bystanders, in order, by type. */
  const order: string[] = [];
  const host = new FishingHost({
    content: CONTENT,
    send: (message) => {
      sent.push(message);
      order.push(`send ${message.type}`);
    },
    show: (sight) => {
      sights.push(sight);
      order.push(`show ${sight.type}`);
    },
    later: (run, ms) => {
      const task = { at: now + ms, run };
      tasks.push(task);
      return () => {
        tasks = tasks.filter((entry) => entry !== task);
      };
    },
    now: () => now,
    seed: () => seed,
    waterAt,
    ...more,
  });
  /** Moves the clock on, running whatever falls due, in order. */
  const advance = (ms: number): void => {
    const end = now + ms;
    for (;;) {
      const due = tasks.filter((task) => task.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      tasks = tasks.filter((task) => task !== due);
      now = due.at;
      due.run();
    }
    now = end;
  };
  const types = (): string[] => sent.map((message) => message.type);
  const last = (): ServerMessage => {
    const message = sent[sent.length - 1];
    if (!message) throw new Error('Nothing was sent');
    return message;
  };
  const cast = (): void => host.receive({ type: 'cast', x: 2, z: 12, facing: 0, power: 0.5 });
  return { host, sent, sights, order, advance, types, last, cast, timers: () => tasks.length };
}

/** A saved book with this many catches of each of these fish. */
const caught = (fishIds: string[], catches = 1) =>
  fishIds.map((fishId) => ({ fishId, catches, sinceShiny: 0 }));

/** The catch the host will roll for a seed, worked out the way the host does. */
function rolled(seed: number) {
  const rod = CONTENT.rods[0];
  if (!rod) throw new Error('No rods');
  const sky = weatherKind(CONTENT.weather, HARBOUR.weather);
  const stats = loadoutStats(rod.stats, { charms: [] }, HARBOUR.time, sky);
  const fish = rollCatch(CONTENT, { ...HARBOUR, rod: stats }, seed);
  if (!fish) throw new Error('Nothing hookable');
  return { fish, rod, stats };
}

/**
 * Plays a fight the way a browser would, with a stand-in player that steers
 * toward the fish, and hands each change of input to the host as it happens.
 */
function playFight(
  game: ReturnType<typeof world>,
  steer: (fish: number, bar: number) => boolean,
): number {
  const fight = game.sent.find((message) => message.type === 'fight');
  if (fight?.type !== 'fight') throw new Error('No fight was started');
  const setup: ReelSetup = fight.setup;
  const path = [...fight.path];
  const state = startReel(setup);
  let holding = false;
  while (state.outcome === 'fighting') {
    // A step takes a sixtieth of a second, and more of the path arrives as time passes.
    game.advance(1000 / setup.stepsPerSecond);
    for (const message of game.sent.splice(0)) {
      if (message.type === 'path') {
        expect(message.from).toBe(path.length);
        path.push(...message.path);
      } else {
        game.sent.push(message);
      }
    }
    const fish = path[state.step];
    if (fish === undefined) throw new Error(`The path ran out at step ${state.step}`);
    const want = steer(fish, state.bar);
    if (want !== holding) {
      holding = want;
      game.host.receive({ type: 'input', step: state.step });
    }
    stepReel(state, setup, fish, holding);
  }
  return state.step;
}

const chase = (fish: number, bar: number): boolean => fish > bar;

describe('a cast', () => {
  it('greets the browser with its rod and standing', () => {
    const game = world();
    game.host.start();
    expect(game.last()).toEqual({
      type: 'welcome',
      rodId: 'driftwood-rod',
      standing: { level: 1, into: 0, needed: expect.any(Number), species: 0 },
    });
  });

  it('says which water the bobber is in and nothing about the fish', () => {
    const game = world();
    game.cast();
    expect(game.sent).toEqual([{ type: 'fishing', habitat: 'harbour' }]);
  });

  it('brings a letter to its net as the line comes down, with no fish and also with a full bag', () => {
    const posted = vi.fn(() => 'It is in the net.');
    const posts = (_x: number, z: number) => (z > 14 ? posted : undefined);
    const game = world(7, undefined, { posts, bagFull: () => true });
    game.cast();
    expect(game.sent).toEqual([]);
    game.advance(FLIGHT);
    expect(posted).toHaveBeenCalledTimes(1);
    expect(game.sent).toEqual([{ type: 'refused', reason: 'It is in the net.' }]);
    // Pulled in before it lands, it brings nothing.
    game.cast();
    game.host.receive({ type: 'cancel' });
    game.advance(60_000);
    expect(posted).toHaveBeenCalledTimes(1);
  });

  it('asks what water a cast reaches from where it is thrown', () => {
    // A pool on a step above is water, but not to a player below it.
    const reaches = vi.fn<HostOptions['waterAt']>((_x, _z, from) =>
      from.z > 20 ? HARBOUR : undefined,
    );
    const game = world(7, reaches);
    game.cast();
    expect(reaches.mock.calls[0]?.[2]).toEqual({ x: 2, z: 12 });
    expect(game.last().type).toBe('refused');
  });

  it('is refused on land', () => {
    const game = world(7, () => undefined);
    game.cast();
    expect(game.last()).toEqual({ type: 'refused', reason: 'The bobber did not land in water.' });
    expect(game.timers()).toBe(0);
  });

  it('works out where the bobber landed itself, from the player and the charge', () => {
    const spots: [number, number][] = [];
    const game = world(7, (x, z) => {
      spots.push([x, z]);
      return HARBOUR;
    });
    game.host.receive({ type: 'cast', x: 2, z: 12, facing: 0, power: 999 });
    expect(spots[0]?.[0]).toBeCloseTo(2);
    // A made-up charge still lands no farther than the longest cast.
    expect(spots[0]?.[1]).toBeCloseTo(12 + CONTENT.cast.distance.most);
  });

  it('drops anything that is not a message it knows', () => {
    const game = world();
    for (const junk of [null, 'cast', 5, {}, { type: 'cast', x: 'far' }, { type: 'win' }]) {
      game.host.receive(junk);
    }
    game.host.receive({ type: 'input', step: 1.5 });
    game.host.receive({ type: 'cast', x: 1, z: 1, facing: Number.NaN, power: 1 });
    expect(game.sent).toEqual([]);
  });
});

describe('the wait', () => {
  it('bites after the flight and the rolled wait, to the millisecond', () => {
    const game = world(7);
    const { fish } = rolled(7);
    game.cast();
    game.advance(FLIGHT + fish.waitMs - 1);
    expect(game.types()).not.toContain('bite');
    game.advance(1);
    expect(game.last().type).toBe('bite');
  });

  it('is a tenth shorter for a perfect cast, which is said, and no longer for any other', () => {
    const [perfect, short, full] = [0.9, 0.5, 1].map((power) => {
      const { host, sent, advance, types } = world();
      host.receive({ type: 'cast', x: 2, z: 12, facing: 0, power });
      const said = sent.at(-1);
      let waited = 0;
      for (; waited < 60_000 && !types().includes('bite'); waited += 10) advance(10);
      return { said, waited: waited - FLIGHT };
    });
    expect(perfect?.said).toMatchObject({ type: 'fishing', perfect: true });
    expect(short?.said).not.toHaveProperty('perfect');
    expect(full?.said).not.toHaveProperty('perfect');
    expect(full?.waited).toBe(short?.waited);
    const share = (perfect?.waited ?? 0) / (short?.waited ?? 1);
    expect(share).toBeCloseTo(CONTENT.cast.perfect.wait, 1);
  });

  it('sends each nibble before the bite, and the same ones for the same seed', () => {
    const counts = new Set<number>();
    for (let seed = 1; seed <= 40; seed++) {
      const game = world(seed);
      game.cast();
      game.advance(FLIGHT + rolled(seed).fish.waitMs);
      const types = game.types();
      expect(types[0]).toBe('fishing');
      expect(types.at(-1)).toBe('bite');
      const between = types.slice(1, -1);
      expect(between.every((type) => type === 'nibble')).toBe(true);
      counts.add(between.length);
    }
    expect(counts.size).toBeGreaterThan(1);
  });

  it('tells only the splash and the motion at the bite', () => {
    const game = world(7);
    game.cast();
    game.advance(60_000);
    const bite = game.sent.find((message) => message.type === 'bite');
    expect(bite).toEqual({
      type: 'bite',
      tell: { splash: expect.any(Number), motion: expect.any(String) },
    });
  });

  it('ends quietly when the line is pulled in', () => {
    const game = world();
    game.cast();
    game.host.receive({ type: 'cancel' });
    expect(game.timers()).toBe(0);
    game.advance(120_000);
    expect(game.types()).toEqual(['fishing']);
  });

  it('starts over when a new cast arrives', () => {
    const game = world();
    game.cast();
    game.advance(2000);
    game.cast();
    game.advance(120_000);
    expect(game.types().filter((type) => type === 'bite')).toHaveLength(1);
  });
});

describe('the bite', () => {
  const toBite = (seed = 7) => {
    const game = world(seed);
    game.cast();
    game.advance(FLIGHT + rolled(seed).fish.waitMs);
    return game;
  };

  it('is missed if nobody presses in time', () => {
    const game = toBite();
    game.advance(HOOK - 1);
    expect(game.last().type).toBe('bite');
    game.advance(1);
    expect(game.last()).toEqual({ type: 'missed' });
    // The fish has gone: a late press does nothing.
    game.host.receive({ type: 'hook' });
    game.advance(10_000);
    expect(game.last()).toEqual({ type: 'missed' });
    expect(game.timers()).toBe(0);
  });

  it('cannot be hooked before it happens', () => {
    const game = world();
    game.cast();
    game.host.receive({ type: 'hook' });
    expect(game.types()).toEqual(['fishing']);
  });

  it('starts the fight with its numbers and the first second and a half of the path', () => {
    const game = toBite();
    game.host.receive({ type: 'hook' });
    const fight = game.last();
    if (fight.type !== 'fight') throw new Error('Expected a fight');
    expect(fight.path).toHaveLength(90);
    expect(fight.setup.stepsPerSecond).toBe(60);
    // Nothing in the message names the fish.
    expect(JSON.stringify(fight)).not.toMatch(/fishId|pier|sprat|bream|mullet|gar|wickfish/);
  });
});

describe('saved progress', () => {
  it('starts from where the player stood, with their rod in hand', () => {
    const rod = CONTENT.rods[1];
    if (!rod) throw new Error('Need a second rod');
    const changes: Change[] = [];
    const sent: ServerMessage[] = [];
    const host = new FishingHost({
      content: CONTENT,
      send: (message) => sent.push(message),
      later: () => () => {},
      now: () => 0,
      seed: () => 7,
      waterAt: () => HARBOUR,
      progress: { xp: 200, book: caught(['dock-sprat', 'pier-darter']), rodId: rod.id },
      save: (change) => changes.push(change),
    });
    host.start();
    expect(sent[0]).toMatchObject({ type: 'welcome', rodId: rod.id, standing: { species: 2 } });
    const welcome = sent[0];
    if (welcome?.type !== 'welcome') throw new Error('Expected a welcome');
    expect(welcome.standing.level).toBeGreaterThan(1);
    host.receive({ type: 'equip', rodId: 'driftwood-rod' });
    expect(changes).toEqual([{ type: 'rod', rodId: 'driftwood-rod' }]);
  });

  it('starts a player whose rod has left the game with the first rod', () => {
    const sent: ServerMessage[] = [];
    const host = new FishingHost({
      content: CONTENT,
      send: (message) => sent.push(message),
      later: () => () => {},
      now: () => 0,
      seed: () => 7,
      waterAt: () => HARBOUR,
      progress: { xp: 0, book: [], rodId: 'a-rod-no-longer-sold' },
    });
    host.start();
    expect(sent[0]).toMatchObject({ rodId: 'driftwood-rod' });
  });
});

describe('mastery', () => {
  const rarityOf = (fishId: string) => CONTENT.fish.find((fish) => fish.id === fishId)?.rarity;
  /** The first seed whose catch is of one of these rarities. */
  const seedOf = (rarities: string[]): number => {
    for (let seed = 1; seed < 5000; seed++) {
      if (rarities.includes(rarityOf(rolled(seed).fish.fishId) ?? '')) return seed;
    }
    throw new Error('No such catch');
  };
  /** Hooks the fish of a seed, for a player who has caught this many of it. */
  const hook = (seed: number, catches: number, more: Partial<HostOptions> = {}) => {
    const { fish, rod } = rolled(seed);
    const saved: Change[] = [];
    const game = world(seed, () => HARBOUR, {
      ...more,
      progress: { xp: 0, book: caught([fish.fishId], catches), rodId: rod.id },
      save: (change) => saved.push(change),
    });
    game.cast();
    game.advance(FLIGHT + fish.waitMs);
    const before = game.types();
    game.host.receive({ type: 'hook' });
    return { game, fish, saved, before };
  };

  it('lands a Common or Uncommon fish at once from 200 catches, as a clean catch', () => {
    for (const rarity of ['common', 'uncommon']) {
      const { game, fish, saved, before } = hook(seedOf([rarity]), 200);
      // Nothing said which fish it was before the press.
      expect(before).not.toContain('result');
      expect(game.types()).not.toContain('fight');
      expect(game.last()).toMatchObject({
        type: 'result',
        outcome: 'landed',
        fish: { fishId: fish.fishId, clean: true, quick: true, xp: fish.cleanXp, isNew: false },
      });
      expect(saved).toHaveLength(1);
      expect(game.sights.map((sight) => sight.type)).toEqual(['out', 'bite', 'stowed', 'landed']);
      expect(game.timers()).toBe(0);
      // One press, one fish.
      const sent = game.sent.length;
      game.host.receive({ type: 'hook' });
      game.host.receive({ type: 'done' });
      expect(game.sent).toHaveLength(sent);
    }
  });

  it('puts the coat a boss owes on the next fish, and says who owed it', () => {
    const owedCoat = () => ({ coat: 'moonmasked', boss: 'ithmere' });
    const { game, saved } = hook(seedOf(['common']), 200, { owedCoat });
    expect(game.last()).toMatchObject({ type: 'result', fish: { coat: 'moonmasked' } });
    expect(saved).toMatchObject([
      { type: 'catch', owedBy: 'ithmere', fish: { coat: 'moonmasked' } },
    ]);
  });

  it('still fights a fish caught 199 times, and a Rare or better however often caught', () => {
    expect(hook(seedOf(['common']), 199).game.last().type).toBe('fight');
    expect(hook(seedOf(['rare', 'epic', 'legendary']), 5000).game.last().type).toBe('fight');
  });

  it('gives nothing for a press before the bite', () => {
    const seed = seedOf(['common']);
    const { fish, rod } = rolled(seed);
    const game = world(seed, () => HARBOUR, {
      progress: { xp: 0, book: caught([fish.fishId], 200), rodId: rod.id },
    });
    game.cast();
    game.advance(FLIGHT + fish.waitMs - 1);
    game.host.receive({ type: 'hook' });
    expect(game.types()).not.toContain('result');
  });

  it('says when a catch raises the tier, and prices the fish by it', () => {
    const seed = seedOf(['common']);
    const land = (catches: number) => {
      const { game } = hook(seed, catches);
      if (game.last().type === 'fight') {
        playFight(game, chase);
        game.host.receive({ type: 'done' });
      }
      const result = game.last();
      if (result.type !== 'result' || result.outcome !== 'landed') throw new Error('Not landed');
      return result.fish;
    };
    const { fish } = rolled(seed);
    const price = CONTENT.fish.find((entry) => entry.id === fish.fishId)?.pricePerKg ?? 0;
    expect(land(8).tier).toBeUndefined();
    expect(land(9).tier).toBe(1);
    expect(land(10).tier).toBeUndefined();
    expect(land(198)).toMatchObject({ value: fish.value });
    // The 200th is still fought, and is the first to sell for more.
    const at200 = land(199);
    expect(at200.tier).toBe(3);
    expect(at200.quick).toBeUndefined();
    expect(at200.value).toBe(saleValue(price, fish.grams, CONTENT.rules, [1.05]));
    expect(land(2499).tier).toBe(5);
  });

  it('gives a Shiny on the 300th catch without one, prices it so, and counts afresh', () => {
    const seed = seedOf(['common']);
    const { fish, rod } = rolled(seed);
    const price = CONTENT.fish.find((entry) => entry.id === fish.fishId)?.pricePerKg ?? 0;
    const game = world(seed, () => HARBOUR, {
      progress: {
        xp: 0,
        book: [{ fishId: fish.fishId, catches: 298, sinceShiny: 298 }],
        rodId: rod.id,
      },
    });
    const land = () => {
      game.cast();
      game.advance(FLIGHT + fish.waitMs);
      expect(JSON.stringify(game.sent.slice(-3))).not.toContain('shiny');
      game.host.receive({ type: 'hook' });
      const result = game.last();
      if (result.type !== 'result' || result.outcome !== 'landed') throw new Error('Not landed');
      return result.fish;
    };
    // The same seed each time, one that is not Shiny by chance.
    expect(land().shiny).toBeUndefined();
    const sure = land();
    expect(sure).toMatchObject({ shiny: true });
    expect(sure.value).toBe(saleValue(price, fish.grams, CONTENT.rules, [5, 1.05]));
    expect(land().shiny).toBeUndefined();
  });
});

describe('the fight', () => {
  const toFight = (seed = 7) => {
    const game = world(seed);
    game.cast();
    game.advance(FLIGHT + rolled(seed).fish.waitMs);
    game.host.receive({ type: 'hook' });
    return game;
  };

  it('sends the path the seed gives, in order, staying ahead of the fight', () => {
    const game = toFight();
    const { fish, stats } = rolled(7);
    const expected = startFight(CONTENT, fish.fishId, stats, 7).path;
    game.advance(3000);
    const steps: number[] = [];
    for (const message of game.sent) {
      if (message.type === 'fight') steps.push(...message.path);
      if (message.type === 'path') {
        expect(message.from).toBe(steps.length);
        steps.push(...message.path);
      }
    }
    // Three seconds played, and a second and a half in hand.
    expect(steps).toHaveLength(270);
    for (const step of steps) expect(step).toBe(expected.next());
  });

  it('lands the fish for a player who keeps up, and reveals it only then', () => {
    const game = toFight();
    const { fish } = rolled(7);
    playFight(game, chase);
    expect(JSON.stringify(game.sent)).not.toContain(fish.fishId);
    game.host.receive({ type: 'done' });
    const result = game.last();
    if (result.type !== 'result' || result.outcome !== 'landed') throw new Error('Not landed');
    expect(result.fish.fishId).toBe(fish.fishId);
    expect(result.fish.grams).toBe(fish.grams);
    expect(result.fish.value).toBe(fish.value);
    expect(result.fish.xp).toBe(result.fish.clean ? fish.cleanXp : fish.xp);
    expect(result.fish.isNew).toBe(true);
    expect(result.standing.species).toBe(1);
    expect(result.standing.into).toBe(result.fish.xp);
    expect(game.timers()).toBe(0);
  });

  it('counts a species as new only the first time', () => {
    const game = toFight();
    playFight(game, chase);
    game.host.receive({ type: 'done' });
    game.sent.length = 0;
    game.cast();
    game.advance(FLIGHT + rolled(7).fish.waitMs);
    game.host.receive({ type: 'hook' });
    playFight(game, chase);
    game.host.receive({ type: 'done' });
    const result = game.last();
    if (result.type !== 'result' || result.outcome !== 'landed') throw new Error('Not landed');
    expect(result.fish.isNew).toBe(false);
    expect(result.standing.species).toBe(1);
    // The two of them reach level 2.
    expect(result.standing.level).toBe(2);
    expect(result.standing.into).toBe(result.fish.xp * 2 - xpToNext(1, CONTENT.levels));
  });

  it('shows bystanders the line, the bite and the fight, and the fish only after its catcher', () => {
    const game = toFight();
    playFight(game, chase);
    game.host.receive({ type: 'done' });
    expect(game.sights.map((sight) => sight.type)).toEqual([
      'out',
      'bite',
      'fight',
      'stowed',
      'landed',
    ]);
    const shown = game.order.filter((entry) => entry.startsWith('show') || entry === 'send result');
    expect(shown.indexOf('send result')).toBeLessThan(shown.indexOf('show landed'));
    // The bobber's spot, worked out by the host from the cast.
    const out = game.sights[0];
    if (out?.type !== 'out') throw new Error('Expected the line out');
    expect(out.z).toBeGreaterThan(12);
    // The bite shows only what the catcher saw: a splash and a motion.
    const bite = game.sights[1];
    if (bite?.type !== 'bite') throw new Error('Expected a bite');
    expect(Object.keys(bite.tell).sort()).toEqual(['motion', 'splash']);
    const landed = game.sights[4];
    if (landed?.type !== 'landed') throw new Error('Expected a landed fish');
    expect(landed.fish.fishId).toBe(rolled(7).fish.fishId);
    // One catch from nothing does not reach level 2.
    expect(landed.level).toBeUndefined();
  });

  it('tells bystanders the new level when a catch raises it', () => {
    const rod = CONTENT.rods[0];
    if (!rod) throw new Error('Need a rod');
    // One XP short of level 2.
    const xp = xpToNext(1, CONTENT.levels) - 1;
    const game = world(7, () => HARBOUR, { progress: { xp, book: [], rodId: rod.id } });
    game.cast();
    game.advance(FLIGHT + rolled(7).fish.waitMs);
    game.host.receive({ type: 'hook' });
    playFight(game, chase);
    game.host.receive({ type: 'done' });
    const result = game.last();
    if (result.type !== 'result' || result.outcome !== 'landed') throw new Error('Not landed');
    expect(result.standing.level).toBe(2);
    expect(game.sights.at(-1)).toMatchObject({ type: 'landed', level: 2 });
    // Something is called out over it, and the player and those near hear the same.
    const { call } = result.fish;
    expect(CALLS[call ?? -1]?.line).toBeTruthy();
    expect(game.sights.at(-1)).toMatchObject({ fish: { call } });
  });

  it('says when a new species finishes its page of the book, and only then', () => {
    const rod = CONTENT.rods[0];
    if (!rod) throw new Error('Need a rod');
    const landedId = rolled(7).fish.fishId;
    const others = CONTENT.fish.filter(
      (fish) => fish.area === 'lanternquay' && fish.id !== landedId,
    );
    const land = (species: string[]) => {
      const progress = { xp: 0, book: caught(species), rodId: rod.id };
      const game = world(7, () => HARBOUR, { progress });
      game.cast();
      game.advance(FLIGHT + rolled(7).fish.waitMs);
      game.host.receive({ type: 'hook' });
      playFight(game, chase);
      game.host.receive({ type: 'done' });
      const result = game.last();
      if (result.type !== 'result' || result.outcome !== 'landed') throw new Error('Not landed');
      return result.fish;
    };
    // Every other fish of the island is already in the book: this one finishes the page.
    expect(land(others.map((fish) => fish.id)).pageDone).toBe(true);
    // One still missing: not finished.
    expect(land(others.slice(1).map((fish) => fish.id)).pageDone).toBeUndefined();
    // Already caught: the page was finished before, not by this catch.
    expect(land([landedId, ...others.map((fish) => fish.id)]).pageDone).toBeUndefined();
  });

  it('shows bystanders only the line coming in when the fish gets away', () => {
    const game = toFight();
    playFight(game, () => false);
    game.host.receive({ type: 'done' });
    expect(game.sights.map((sight) => sight.type)).toEqual(['out', 'bite', 'fight', 'stowed']);
  });

  it('shows bystanders the line coming in when it is pulled in, and nothing when it was never out', () => {
    const game = world();
    game.host.receive({ type: 'cancel' });
    expect(game.sights).toEqual([]);
    game.cast();
    game.host.receive({ type: 'cancel' });
    expect(game.sights.map((sight) => sight.type)).toEqual(['out', 'stowed']);
  });

  it('takes a press that arrives late by less than the limit', () => {
    const game = toFight();
    // Step 60 was due one second in; it arrives at two and a half.
    game.advance(2500);
    game.host.receive({ type: 'input', step: 60 });
    expect(game.types()).not.toContain('result');
  });

  it('loses the fish to a press that arrives too long after it was due, and says why', () => {
    const game = toFight();
    // Step 30 was due half a second in; it arrives more than two seconds later.
    game.advance(500 + LATE_SECONDS * 1000 + 50);
    game.host.receive({ type: 'input', step: 30 });
    expect(game.last()).toEqual({ type: 'result', outcome: 'escaped', late: true });
    expect(game.sights.map((sight) => sight.type)).toContain('stowed');
    expect(game.timers()).toBe(0);
  });

  it('loses the fish when the end of a fight is reported too long after it came', () => {
    const game = toFight();
    playFight(game, chase);
    game.advance(LATE_SECONDS * 1000 + 100);
    game.host.receive({ type: 'done' });
    expect(game.last()).toEqual({ type: 'result', outcome: 'escaped', late: true });
  });

  it('still lands a fish whose end is reported a little late', () => {
    const game = toFight();
    playFight(game, chase);
    game.advance(LATE_SECONDS * 1000 - 300);
    game.host.receive({ type: 'done' });
    expect(game.last()).toMatchObject({ type: 'result', outcome: 'landed' });
  });

  it('ends the cast quietly when the connection drops, losing the fish', () => {
    const game = toFight();
    const before = game.sent.length;
    game.host.drop();
    // The browser is cut off and cannot be told; bystanders see the line come in.
    expect(game.sent.length).toBe(before);
    expect(game.sights[game.sights.length - 1]).toEqual({ type: 'stowed' });
    expect(game.timers()).toBe(0);
    // Whatever the browser says about the old fight afterwards counts for nothing.
    game.host.receive({ type: 'done' });
    expect(game.types()).not.toContain('result');
  });

  it('loses the fish for a player who never steers', () => {
    const game = toFight();
    playFight(game, () => false);
    game.host.receive({ type: 'done' });
    expect(game.last()).toEqual({ type: 'result', outcome: 'escaped' });
  });

  it('does not believe a browser that says it is done before the fish could be landed', () => {
    const game = toFight();
    // A perfect record, sent at once: the replay lands the fish, but no time has passed.
    const { fish, stats } = rolled(7);
    const { setup, path } = startFight(CONTENT, fish.fishId, stats, 7);
    const state = startReel(setup);
    let holding = false;
    const toggles: number[] = [];
    while (state.outcome === 'fighting') {
      const at = path.next();
      if (at > state.bar !== holding) {
        holding = !holding;
        toggles.push(state.step);
      }
      stepReel(state, setup, at, holding);
    }
    expect(state.outcome).toBe('landed');
    game.advance(1400);
    for (const step of toggles.filter((toggle) => toggle < 90)) {
      game.host.receive({ type: 'input', step });
    }
    game.host.receive({ type: 'done' });
    expect(game.last()).toEqual({ type: 'result', outcome: 'escaped' });
  });

  it('loses the fish on input out of order or from steps not yet sent', () => {
    const backwards = toFight();
    backwards.host.receive({ type: 'input', step: 20 });
    backwards.host.receive({ type: 'input', step: 10 });
    expect(backwards.last()).toEqual({ type: 'result', outcome: 'escaped' });

    const ahead = toFight();
    ahead.host.receive({ type: 'input', step: 5000 });
    expect(ahead.last()).toEqual({ type: 'result', outcome: 'escaped' });
  });

  it('gives the fish up if the browser never reports', () => {
    const game = toFight();
    game.advance(CONTENT.reel.mostSeconds * 1000 + 9_999);
    expect(game.types()).not.toContain('result');
    game.advance(1);
    expect(game.last()).toEqual({ type: 'result', outcome: 'escaped' });
    expect(game.timers()).toBe(0);
  });

  it('ignores a report when no fight is on', () => {
    const game = world();
    game.host.receive({ type: 'done' });
    game.host.receive({ type: 'input', step: 3 });
    expect(game.sent).toEqual([]);
  });
});

describe('the rod', () => {
  it('can be changed between casts, and changes the fight', () => {
    const game = world();
    game.host.receive({ type: 'equip', rodId: 'lamplighter-rod' });
    expect(game.last()).toEqual({ type: 'equipped', rodId: 'lamplighter-rod' });
    game.cast();
    while (game.last().type !== 'bite') game.advance(100);
    game.host.receive({ type: 'hook' });
    const fight = game.last();
    if (fight.type !== 'fight') throw new Error('Expected a fight');
    expect(fight.setup.barWidth).toBeCloseTo(0.33);
  });

  it('cannot be changed with a line in the water, or to a rod that does not exist', () => {
    const game = world();
    game.host.receive({ type: 'equip', rodId: 'golden-rod' });
    game.cast();
    game.host.receive({ type: 'equip', rodId: 'quayside-rod' });
    expect(game.types()).toEqual(['fishing']);
  });
});

describe('where a cast starts', () => {
  it('must be near where the room has the player standing', () => {
    let standing = { x: 8, z: 12 };
    const game = world(7, () => HARBOUR, { standing: () => standing });
    // The cast says 2, 12: six metres from where the player is.
    game.cast();
    expect(game.last()).toEqual({ type: 'refused', reason: 'Cast from where you are standing.' });
    expect(game.sights).toEqual([]);
    // A step behind, as the room hears of a walk a moment late, is fine.
    standing = { x: 2 + CAST_REACH - 0.1, z: 12 };
    game.cast();
    expect(game.last()).toMatchObject({ type: 'fishing' });
  });
});

describe('the bag and owned rods', () => {
  it('refuse a cast while the bag is full, and allow it once there is room', () => {
    let full = true;
    const game = world(7, () => HARBOUR, { bagFull: () => full });
    game.cast();
    expect(game.last()).toEqual({ type: 'refused', reason: BAG_FULL });
    expect(game.timers()).toBe(0);
    expect(game.sights).toEqual([]);
    full = false;
    game.cast();
    expect(game.last()).toMatchObject({ type: 'fishing' });
  });

  it('take up only a rod the player owns', () => {
    const game = world(7, () => HARBOUR, { owns: (rodId) => rodId === 'quayside-rod' });
    game.host.receive({ type: 'equip', rodId: 'lamplighter-rod' });
    expect(game.sent).toEqual([]);
    game.host.receive({ type: 'equip', rodId: 'quayside-rod' });
    expect(game.last()).toEqual({ type: 'equipped', rodId: 'quayside-rod' });
  });
});

describe('the server', () => {
  it('is never imported by the browser game', () => {
    const client = resolve(import.meta.dirname, '../../../client/src');
    const filesUnder = (folder: string): string[] =>
      readdirSync(folder).flatMap((name) => {
        const path = join(folder, name);
        return statSync(path).isDirectory() ? filesUnder(path) : [path];
      });
    const files = filesUnder(client);
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((file) => readFileSync(file, 'utf8').includes('@fishly/server'))).toEqual(
      [],
    );
  });
});

describe('bait and charms', () => {
  const bait = (id: string) => {
    const found = CONTENT.baits.find((entry) => entry.id === id);
    if (!found) throw new Error(`No bait ${id}`);
    return found;
  };
  const charm = (id: string) => {
    const found = CONTENT.charms.find((entry) => entry.id === id);
    if (!found) throw new Error(`No charm ${id}`);
    return found;
  };
  /** A host whose player fishes with this, and a list of the bait bites have taken. */
  const baited = (loadout: Loadout, seed = 7) => {
    const taken: string[] = [];
    const game = world(seed, () => HARBOUR, {
      loadout: () => loadout,
      baitTaken: (id) => taken.push(id),
    });
    return { game, taken };
  };
  const toBite = (game: ReturnType<typeof world>): void => {
    game.cast();
    for (let i = 0; i < 400 && !game.types().includes('bite'); i++) game.advance(100);
    expect(game.types()).toContain('bite');
  };

  it('lose the bait at the bite, once, whether or not the fish is hooked', () => {
    const { game, taken } = baited({ bait: bait('lugworm'), charms: [] });
    toBite(game);
    expect(taken).toEqual(['lugworm']);
    game.advance(HOOK + 1);
    expect(game.types()).toContain('missed');
    expect(taken).toEqual(['lugworm']);
  });

  it('keep the bait when the line is pulled in before the bite', () => {
    const { game, taken } = baited({ bait: bait('lugworm'), charms: [] });
    game.cast();
    game.advance(FLIGHT + 1000);
    game.host.receive({ type: 'cancel' });
    game.advance(60_000);
    expect(taken).toEqual([]);
  });

  it('keep the bait about a quarter of the time with the Bait Tin', () => {
    let kept = 0;
    const seeds = 400;
    for (let seed = 0; seed < seeds; seed++) {
      const { game, taken } = baited({ bait: bait('lugworm'), charms: [charm('bait-tin')] }, seed);
      toBite(game);
      if (taken.length === 0) kept++;
    }
    expect(kept / seeds).toBeGreaterThan(0.18);
    expect(kept / seeds).toBeLessThan(0.32);
  });

  it('change what is rolled just as the shared rules say', () => {
    const loadout: Loadout = { bait: bait('silver-minnow'), charms: [charm('harbour-knot')] };
    const { rod } = rolled(7);
    for (const seed of [1, 2, 3, 4, 5]) {
      const { game } = baited(loadout, seed);
      const stats = loadoutStats(rod.stats, loadout, HARBOUR.time);
      const fish = rollCatch(CONTENT, { ...HARBOUR, rod: stats, bait: 'silver-minnow' }, seed);
      if (!fish) throw new Error('Nothing hookable');
      game.cast();
      game.advance(FLIGHT + fish.waitMs - 1);
      expect(game.types()).not.toContain('bite');
      game.advance(1);
      expect(game.types()).toContain('bite');
    }
  });

  it('are those of the cast, whatever is put on while the bobber is out', () => {
    let loadout: Loadout = { bait: bait('peppered-prawn'), charms: [] };
    const taken: string[] = [];
    // A seed whose fish takes the prawn's own coat on a clean catch.
    const own = bait('peppered-prawn').coat;
    if (!own) throw new Error('No coat');
    const seedOf = (): number => {
      for (let seed = 0; seed < 5000; seed++) {
        const { area, time, weather, season } = HARBOUR;
        const at = { area, time, weather, season, clean: true, sinceShiny: 200 };
        const { fish } = rolled(seed);
        const common = CONTENT.fish.find((entry) => entry.id === fish.fishId)?.rarity === 'common';
        if (
          common &&
          rollVariant(CONTENT, { ...at, own: [{ from: 'bait', ...own }] }, seed).coat === own.id
        ) {
          return seed;
        }
      }
      throw new Error('No such seed');
    };
    // Every species mastered, so a common fish is landed at once and cleanly.
    const fishIds = CONTENT.fish.map((fish) => fish.id);
    const game = world(seedOf(), () => HARBOUR, {
      loadout: () => loadout,
      baitTaken: (id) => taken.push(id),
      progress: { xp: 0, book: caught(fishIds, 200), rodId: 'driftwood-rod' },
    });
    game.cast();
    loadout = { bait: bait('eel-strip'), charms: [] };
    for (let i = 0; i < 400 && !game.types().includes('bite'); i++) game.advance(100);
    expect(taken).toEqual(['peppered-prawn']);
    game.host.receive({ type: 'hook' });
    expect(game.last()).toMatchObject({ type: 'result', fish: { coat: 'peppered', quick: true } });
  });
});

describe('what the gear and the water bring with a fish', () => {
  /** Lands the fish of a seed at once, as somebody who has mastered everything does. */
  function landed(seed: number, more: Partial<HostOptions>) {
    const changes: Change[] = [];
    const all = CONTENT.fish.map(({ id }) => id);
    const book = caught(all, 200);
    // Level 60: every part and three of the relics can come up.
    const progress = { xp: 5_000_000, book, rodId: 'driftwood-rod' };
    const save = (change: Change) => changes.push(change);
    const game = world(seed, () => HARBOUR, { progress, save, ...more });
    game.cast();
    for (let i = 0; i < 1000 && !game.types().includes('bite'); i++) game.advance(100);
    game.host.receive({ type: 'hook' });
    const result = game.sent.find((message) => message.type === 'result');
    const [change] = changes;
    if (result?.type !== 'result' || result.outcome !== 'landed' || change?.type !== 'catch') {
      return undefined;
    }
    return { fish: result.fish, change };
  }

  it('rolls parts only for a room that keeps them, and names only what was found', () => {
    expect(landed(7, {})?.change.drops).toEqual([]);
    const since = new Map([['sea-oak', 53]]);
    const { fish, change } = landed(7, { since: () => since }) ?? {};
    const oak = change?.drops?.find(({ id }) => id === 'sea-oak');
    expect(oak).toMatchObject({ found: true, now: 0 });
    expect(fish?.found).toContain('sea-oak');
    const found = change?.drops?.filter((drop) => drop.found).map(({ id }) => id);
    expect(fish?.found).toEqual(found);
  });

  it('brings a second fish only where both fit the bag', () => {
    const enchants = () => [{ gives: { second: 0.25 } }];
    let seconds = 0;
    for (let seed = 0; seed < 120; seed++) {
      const got = landed(seed, { enchants, bagRoom: () => 2 });
      if (got?.fish.second) {
        seconds++;
        expect(landed(seed, { enchants, bagRoom: () => 1 })?.fish.second).toBeUndefined();
        expect(landed(seed, { bagRoom: () => 2 })?.fish.second).toBeUndefined();
      }
    }
    expect(seconds).toBeGreaterThan(5);
  });

  it('lets an animal of the sea go again, alone and with nothing on it', () => {
    const enchants = () => [{ gives: { second: 1 } }];
    for (let seed = 0; seed < 40; seed++) {
      const changes: Change[] = [];
      const save = (change: Change) => changes.push(change);
      const { host } = world(seed, () => HARBOUR, { save, enchants, bagRoom: () => 9 });
      host.landGreat({ ...HARBOUR, comes: [{ fishId: 'drift-seal', chance: 1 }] });
      const [change] = changes;
      if (change?.type !== 'catch') throw new Error('Nothing was landed');
      const { fish } = change;
      expect(fish).toMatchObject({ fishId: 'drift-seal', value: 0 });
      expect(fish.letGo).toBeGreaterThan(0);
      expect(fish.coat).toBeUndefined();
      expect(fish.second).toBeUndefined();
      expect(change.drops).toEqual([]);
    }
  });

  it('has the second line in another water half of the time, of those its player knows', () => {
    const at = (area: string, habitat: string) => (id: string) =>
      CONTENT.fish.find((fish) => fish.id === id)?.area === area &&
      CONTENT.secrets[id]?.habitats.includes(habitat);
    const [here, there] = [at('lanternquay', 'harbour'), at('lanternquay', 'rocks')];
    const all = CONTENT.fish.map(({ id }) => id);
    const progress = { xp: 5_000_000, book: caught(all, 200), rodId: 'two-waters-rod' };
    const others = () => ['rocks'];
    let [away, count] = [0, 0];
    for (let seed = 0; seed < 120; seed++) {
      const got = landed(seed, { progress, others });
      if (!got) continue;
      count++;
      if (!here(got.fish.fishId)) {
        away++;
        expect(there(got.fish.fishId)).toBe(true);
      }
      // What it was cast into is what a quest is told.
      expect(got.change.water?.habitat).toBe('harbour');
    }
    expect(away).toBeGreaterThan(count * 0.1);
    // Nothing out of the rocks was ever theirs, so the line has nothing to say of them.
    const book = caught(
      all.filter((id) => here(id) || !there(id)),
      200,
    );
    for (let seed = 0; seed < 60; seed++) {
      const got = landed(seed, { progress: { ...progress, book }, others });
      if (got) expect(here(got.fish.fishId)).toBe(true);
    }
  });

  it('counts a clean catch twice on the bare hook', () => {
    const { working } = world(7, () => HARBOUR, {
      progress: { xp: 0, book: [], rodId: 'any-old-rod' },
      lent: () => 'bare-hook-rod',
    }).host;
    expect(working.gives?.mastery).toBe(2);
  });

  it('lands the very same fish once more on a rod that says it again, where both fit', () => {
    const progress = {
      xp: 5_000_000,
      book: caught(
        CONTENT.fish.map(({ id }) => id),
        200,
      ),
      rodId: 'say-again-rod',
    };
    let echoes = 0;
    for (let seed = 0; seed < 150; seed++) {
      const got = landed(seed, { progress, bagRoom: () => 2 });
      const twin = got?.fish.second;
      if (!twin) continue;
      echoes++;
      expect([twin.fishId, twin.grams, twin.size]).toEqual([
        got.fish.fishId,
        got.fish.grams,
        got.fish.size,
      ]);
      expect(landed(seed, { progress, bagRoom: () => 1 })?.fish.second).toBeUndefined();
    }
    expect(echoes / 150).toBeGreaterThan(0.1);
    expect(echoes / 150).toBeLessThan(0.3);
  });

  it('answers a second knock with more Giants, once for each bite let go by', () => {
    /** The size of a seed's fish, right after so many bites that nobody pressed at. */
    const sizeOf = (seed: number, rodId: string, missed: number): string | undefined => {
      const progress = {
        xp: 5_000_000,
        book: caught(
          CONTENT.fish.map(({ id }) => id),
          200,
        ),
        rodId,
      };
      let turn = 0;
      const sizes: string[] = [];
      const game = world(0, () => HARBOUR, {
        progress,
        seed: () => (turn < missed ? 5 : seed),
        save: (change) => {
          if (change.type === 'catch') sizes.push(change.fish.size);
        },
      });
      const bites = (): number => game.types().filter((type) => type === 'bite').length;
      for (; turn <= missed; turn++) {
        game.cast();
        for (let i = 0; i < 1000 && bites() <= turn; i++) game.advance(100);
        if (turn < missed) game.advance(HOOK + 100);
      }
      game.host.receive({ type: 'hook' });
      return sizes[0];
    };
    const giants = (rodId: string, missed: number): number =>
      Array.from({ length: 700 }, (_, seed) => sizeOf(seed + 10, rodId, missed)).filter(
        (size) => size === 'giant',
      ).length;
    const plain = giants('second-knock-rod', 0);
    expect(plain).toBeGreaterThan(0);
    expect(giants('second-knock-rod', 1)).toBeGreaterThan(plain * 1.8);
    // Any other rod only loses a fish by it.
    expect(giants('hundredheat-rod', 1)).toBe(giants('hundredheat-rod', 0));
  });

  it('finds coins in fish of the pool of Undersold, and in no other water', () => {
    const pool = { ...HARBOUR, area: 'undersold' as const, habitat: 'coin-pool' };
    const got = Array.from({ length: 80 }, (_, seed) => landed(seed, { waterAt: () => pool }));
    const paid = got.flatMap((one) => one?.fish.gold ?? []);
    expect(paid.length).toBeGreaterThan(7);
    for (const coins of paid) {
      expect(coins).toBeGreaterThanOrEqual(CONTENT.market.swallowed.coins.least);
      expect(coins).toBeLessThanOrEqual(CONTENT.market.swallowed.coins.most);
    }
    expect(landed(3, {})?.fish.gold).toBeUndefined();
  });

  it('brings gold only out of lava, the same on the card and in what is saved', () => {
    const waterAt = () => ({ ...HARBOUR, liquid: 'lava' as const });
    const progress = {
      xp: 5_000_000,
      book: caught(
        CONTENT.fish.map(({ id }) => id),
        200,
      ),
      rodId: 'pothook-rod',
    };
    let gilded = 0;
    for (let seed = 0; seed < 120; seed++) {
      const got = landed(seed, { waterAt, progress });
      if (got?.fish.gold) gilded++;
      if (got) expect(got.change.fish.gold).toBe(got.fish.gold);
      expect(landed(seed, { progress })?.fish.gold).toBeUndefined();
      // With a rod that would burn there is no catch at all.
      expect(landed(seed, { waterAt })).toBeUndefined();
    }
    expect(gilded).toBeGreaterThan(4);
  });
});

describe('a great fish', () => {
  const GREAT: Water = {
    ...HARBOUR,
    area: 'great-fish',
    habitat: 'yawnshell',
    hunt: {
      id: 'yawnshell',
      visit: 'clock-1',
      bites: { least: 700, most: 1500 },
      baseXp: 140,
      weak: 'Not with that.',
    },
  };

  it('comes to somebody who held it while their own line lies out, and uses up no bait', () => {
    const saved: Change[] = [];
    const game = world(3, () => HARBOUR, { save: (change) => saved.push(change) });
    game.cast();
    game.host.landGreat(GREAT);
    const told = game.sent.find((message) => message.type === 'great');
    if (told?.type !== 'great') throw new Error('Nothing came');
    expect(told.fish).toMatchObject({ fishId: 'yawnshell', clean: false });
    expect(told.fish.xp).toBe(840);
    expect(saved).toMatchObject([
      { type: 'catch', how: { baited: false }, hunt: { id: 'yawnshell', visit: 'clock-1' } },
    ]);
    // The cast that was out goes on to its bite.
    game.advance(FLIGHT + 90_000);
    expect(game.types()).toContain('bite');
  });

  it('is not hooked with a rod too weak for it, and its own words say so', () => {
    const game = world(3, () => GREAT);
    game.cast();
    game.advance(FLIGHT + 20_000);
    expect(game.types()).not.toContain('bite');
    expect(JSON.stringify(game.sent)).toContain('Not with that.');
  });
});

describe('a rod with something of its own', () => {
  /** A player with this rod in hand, and what it remembers. */
  function holding(
    rodId: string,
    start: Partial<RodKept> = {},
    more: Partial<HostOptions> = {},
    waterAt: HostOptions['waterAt'] = () => HARBOUR,
  ) {
    let kept: RodKept = { ...NOTHING_KEPT, ...start };
    const game = world(11, waterAt, {
      progress: { xp: 0, book: [], rodId },
      kept: () => kept,
      keep: (_rodId, next) => {
        kept = next;
      },
      ...more,
    });
    const bite = (): void => {
      game.sent.length = 0;
      game.cast();
      for (let i = 0; i < 20_000 && !game.types().includes('bite'); i++) game.advance(10);
      game.host.receive({ type: 'hook' });
    };
    /** Lands the fish of this seed, and gives it as the page is told of it. */
    const land = () => {
      bite();
      playFight(game, chase);
      game.host.receive({ type: 'done' });
      const result = game.sent.filter((message) => message.type === 'result').at(-1);
      if (result?.type !== 'result' || result.outcome !== 'landed') throw new Error('It got away');
      return result.fish;
    };
    return { game, bite, land, kept: () => kept };
  }

  it('tells the page what it remembers as it is taken up, and nothing of one that does not', () => {
    const able = holding('manyhands-rod', { hearts: 2 });
    able.game.host.start();
    expect(able.game.last()).toMatchObject({ type: 'kept', kept: { hearts: 2 } });
    const plain = holding('quayside-rod');
    plain.game.host.start();
    expect(plain.game.types()).toEqual(['welcome']);
  });

  it('has its helper bring a second fish with the catch that is due, and counts anew', () => {
    const one = holding('gullwake-rod', { turns: 7 });
    const fish = one.land();
    expect(fish.clean).toBe(true);
    expect(fish.helper).toBe('a gull');
    expect(fish.second).toBeDefined();
    expect(one.kept().turns).toBe(0);
    // With no room for two it waits, and nobody loses a fish by it.
    const full = holding('gullwake-rod', { turns: 7 }, { bagRoom: () => 1 });
    expect(full.land().second).toBeUndefined();
    expect(full.kept().turns).toBe(8);
  });

  it('has a hand that gives one of its fish with each catch, and keeps them while the bag is full', () => {
    const one = holding('old-hand-rod', { meals: 2 });
    const fish = one.land();
    expect(fish.helper).toBe('The Old Hand');
    expect(fish.second).toBeDefined();
    // It may have caught another in the same fight.
    expect([1, 2]).toContain(one.kept().meals);
    const full = holding('old-hand-rod', { meals: 2 }, { bagRoom: () => 1 });
    expect(full.land().second).toBeUndefined();
    expect(full.kept().meals).toBeGreaterThanOrEqual(2);
    expect(holding('old-hand-rod').land().second).toBeUndefined();
  });

  it('calls its ship up after three clean catches in a row, and once', () => {
    const shown: string[] = [];
    const one = holding('old-hand-rod', { turns: 2 }, { show: ({ type }) => shown.push(type) });
    one.land();
    expect(one.kept().turns).toBe(3);
    expect(shown).not.toContain('ship');
    one.bite();
    expect(shown).toContain('ship');
    expect(one.game.sent.find(({ type }) => type === 'fishing')).toMatchObject({ ship: true });
    // Which fish it is stays untold, here as everywhere.
    expect(JSON.stringify(one.game.sent)).not.toContain('fishId');
    playFight(one.game, chase);
    one.game.host.receive({ type: 'done' });
    expect(one.kept().turns).toBe(0);
    // One that gets away takes the count with it.
    const lost = holding('old-hand-rod', { turns: 2 });
    lost.bite();
    lost.game.host.receive({ type: 'cancel' });
    expect(lost.kept().turns).toBe(0);
  });

  it('brings the fish in its pocket with the other, and says nothing of either before', () => {
    const one = holding('second-pocket-rod');
    let seconds = 0;
    for (let i = 0; i < 6; i++) {
      one.bite();
      const fight = one.game.sent.find(({ type }) => type === 'fight');
      expect(JSON.stringify(fight)).toContain('"pair"');
      expect(JSON.stringify(one.game.sent)).not.toContain('fishId');
      playFight(one.game, chase);
      one.game.host.receive({ type: 'done' });
      const result = one.game.sent.filter(({ type }) => type === 'result').at(-1);
      if (result?.type !== 'result' || result.outcome !== 'landed') continue;
      if (result.fish.second) seconds++;
    }
    expect(seconds).toBeGreaterThan(2);
    // With room for one alone, one comes. And where a fish comes alone, none swims beside it.
    expect(holding('second-pocket-rod', {}, { bagRoom: () => 1 }).land().second).toBeUndefined();
    const lone = holding('second-pocket-rod', {}, {}, () => ({ ...HARBOUR, lone: true }));
    lone.bite();
    expect(JSON.stringify(lone.game.sent)).not.toContain('"pair"');
  });

  describe('two shadows, of which one is to have the bait', () => {
    const fishing = (seed: number, more: Partial<HostOptions> = {}, water: Partial<Water> = {}) => {
      let rolls = seed;
      const one = holding('shall-we-rod', {}, { seed: () => rolls++, ...more }, () => ({
        ...HARBOUR,
        ...water,
      }));
      /** As far as both of them are there. */
      const toBoth = () => {
        one.game.sent.length = 0;
        one.game.cast();
        for (let i = 0; i < 600 && one.game.sent.at(-1)?.type !== 'two'; i++) one.game.advance(100);
        const told = one.game.last();
        if (told.type !== 'two') throw new Error('no two shadows');
        return told.tells;
      };
      const toBite = () => {
        for (let i = 0; i < 200 && one.game.last().type !== 'bite'; i++) one.game.advance(50);
        const bite = one.game.last();
        if (bite.type !== 'bite') throw new Error('no bite');
        return bite.tell;
      };
      return { ...one, toBoth, toBite };
    };

    it('tells how big both are and how they move, and nothing else, some seconds before the bite', () => {
      const { game, toBoth, toBite } = fishing(3);
      for (let i = 0; i < 12; i++) {
        const tells = toBoth();
        expect(tells).toHaveLength(2);
        for (const tell of tells) expect(Object.keys(tell).sort()).toEqual(['motion', 'splash']);
        expect(Object.keys(game.last()).sort()).toEqual(['tells', 'type']);
        game.advance(2000);
        expect(game.types()).not.toContain('bite');
        toBite();
        expect(JSON.stringify(game.sent)).not.toContain('fishId');
        game.host.receive({ type: 'cancel' });
        game.advance(60_000);
      }
    });

    it('gives the bait to the first unless told, and to the other if so', () => {
      let differs = 0;
      for (let seed = 1; seed <= 30; seed++) {
        const [first] = fishing(seed).toBoth();
        const plain = fishing(seed);
        plain.toBoth();
        expect(plain.toBite()).toEqual(first);
        const other = fishing(seed);
        const [, second] = other.toBoth();
        // There and back and there again: the last word counts.
        for (const which of [1, 0, 1] as const) other.game.host.receive({ type: 'choose', which });
        expect(other.toBite()).toEqual(second);
        if (JSON.stringify(first) !== JSON.stringify(second)) differs++;
        // It is too late once it has bitten.
        const late = fishing(seed);
        late.toBoth();
        const tell = late.toBite();
        late.game.host.receive({ type: 'choose', which: 1 });
        expect(tell).toEqual(first);
      }
      expect(differs).toBeGreaterThan(8);
    });

    it('lets nobody look at one pair after another until they like one', () => {
      const untilBoth = ({ game }: ReturnType<typeof fishing>): number => {
        game.sent.length = 0;
        game.cast();
        let ms = 0;
        for (; !game.types().includes('two') && ms < 120_000; ms += 100) game.advance(100);
        return ms;
      };
      let [once, again] = [0, 0];
      for (let seed = 1; seed <= 20; seed++) {
        const looks = fishing(seed);
        once += untilBoth(looks);
        looks.game.host.receive({ type: 'cancel' });
        again += untilBoth(looks);
      }
      expect(again / 20).toBeGreaterThan(once / 20 + CONTENT.rules.bite.wary * 800);
    });

    it('is not there where a fish comes alone, nor with any other rod', () => {
      const alone = fishing(2, {}, { lone: true });
      alone.game.cast();
      alone.game.advance(120_000);
      expect(alone.game.types()).toContain('bite');
      expect(alone.game.types()).not.toContain('two');
      const plain = world(2);
      plain.cast();
      plain.advance(120_000);
      plain.host.receive({ type: 'choose', which: 1 });
      expect(plain.types()).not.toContain('two');
    });
  });

  it('dreams another dream from cast to cast, tells everybody which, and never of a fish', () => {
    const shown: number[] = [];
    const show: HostOptions['show'] = (sight) => sight.type === 'dream' && shown.push(sight.n);
    let rolls = 0;
    const one = holding('sit-up-late-rod', {}, { show, seed: () => ++rolls });
    const told: (number | undefined)[] = [];
    for (let i = 0; i < 30; i++) {
      one.game.sent.length = 0;
      one.game.cast();
      const line = one.game.sent.find(({ type }) => type === 'fishing');
      told.push(line?.type === 'fishing' ? line.dream : undefined);
    }
    expect(told).toEqual(shown);
    expect(new Set(told).size).toBeGreaterThan(3);
    expect(JSON.stringify(one.game.sent)).not.toContain('fishId');
    // The same roll gives the same dream, and each comes as often as the next.
    const rod = one.game.host.rodInHand;
    const often = Array.from({ length: 6 }, () => 0);
    for (let seed = 1; seed <= 6000; seed++) {
      const dream = dreamOf(rod, seed) ?? -1;
      expect(dreamOf(rod, seed)).toBe(dream);
      often[dream] = (often[dream] ?? 0) + 1;
    }
    for (const count of often) expect(Math.abs(count - 1000)).toBeLessThan(130);
  });

  it('leaves its light where the bobber lay, with the third clean catch', () => {
    const left: { x: number; z: number }[] = [];
    const leave: HostOptions['leave'] = (_rodId, _leaves, spot) => {
      left.push(spot);
      return true;
    };
    const one = holding('moonrake-rod', { turns: 1 }, { leave });
    one.land();
    expect(left).toEqual([]);
    one.land();
    expect(left).toHaveLength(1);
    expect(left[0]?.x).toBeCloseTo(2);
    expect(one.kept().turns).toBe(0);
  });

  it('saves a heart with a clean catch, and takes one from whoever drops a fish', () => {
    const one = holding('manyhands-rod');
    expect(one.land().clean).toBe(true);
    expect(one.kept().hearts).toBe(1);
    one.bite();
    one.game.host.receive({ type: 'cancel' });
    expect(one.kept().hearts).toBe(0);
  });

  it('is kinder after a loss, and forgets it with the next catch', () => {
    const one = holding('all-thumbs-rod');
    const start = (): number => {
      const fight = one.game.sent.find((message) => message.type === 'fight');
      return fight?.type === 'fight' ? fight.setup.start : 0;
    };
    one.bite();
    const first = start();
    one.game.host.receive({ type: 'cancel' });
    expect(one.kept().falls).toBe(1);
    one.land();
    expect(start()).toBeCloseTo(first + 0.1);
    expect(one.kept().falls).toBe(0);
  });

  it('is spliced once for each fish: the same one may be taken up again, with the reel fuller', () => {
    const lost: string[] = [];
    const one = holding('long-splice-rod', {}, { lost: ({ how }) => lost.push(how) });
    const fights = () => one.game.sent.flatMap((told) => (told.type === 'fight' ? [told] : []));
    const slip = () => one.game.host.receive({ type: 'input', step: 99_999, held: true } as never);
    one.bite();
    const drop = () => {
      one.game.host.receive({ type: 'toggle', step: 99_999 } as never);
      if (one.game.last()?.type !== 'result') slip();
    };
    drop();
    expect(one.game.last()).toEqual({ type: 'result', outcome: 'escaped', splice: 8 });
    expect(lost).toEqual([]);
    one.game.advance(5_000);
    one.game.host.receive({ type: 'hook' });
    const [first, second] = fights();
    expect(second?.setup.start).toBeCloseTo((first?.setup.start ?? 0) + 0.15);
    expect(second?.path).toEqual(first?.path);
    drop();
    expect(one.game.last()).toEqual({ type: 'result', outcome: 'escaped' });
    expect(lost).toEqual(['slipped']);
    // Whoever does not take it up has lost it.
    one.bite();
    drop();
    one.game.advance(9_500);
    expect(one.game.last()).toEqual({ type: 'missed' });
    expect(lost).toEqual(['slipped', 'slipped']);
  });

  it('hands on from piece to piece with each fish, clean or not', () => {
    const one = holding('jury-rig-rod', { turns: 5 });
    one.land();
    expect(one.kept().turns).toBe(6);
    one.land();
    expect(one.kept().turns).toBe(0);
  });

  it('takes presses on the beat with a rod that has one, and hears nothing of them with any other', () => {
    const one = holding('cradlerail-rod');
    one.bite();
    one.game.host.receive({ type: 'beat', step: 0 });
    expect(one.game.types()).not.toContain('result');
    // A step whose fish has not been sent yet is no record that this game makes.
    one.game.host.receive({ type: 'beat', step: 99_999 });
    expect(one.game.last()).toEqual({ type: 'result', outcome: 'escaped' });
    const plain = holding('quayside-rod');
    plain.bite();
    plain.game.host.receive({ type: 'beat', step: 99_999 });
    expect(plain.game.types()).not.toContain('result');
  });

  it('gives whoever fishes in what was left there its coat, and says so', () => {
    const lit: Water = { ...HARBOUR, wait: 0.9, gift: { id: 'bogwrapped', chance: 1 } };
    const one = holding('quayside-rod', {}, {}, () => lit);
    expect(one.land().coat).toBe('bogwrapped');
    const told = one.game.sent.find((message) => message.type === 'fishing');
    expect(told).toMatchObject({ left: true });
  });
});

describe('how rare the fish is', () => {
  /** The first seed whose fish is, or is not, told of at the bite. */
  const seedOf = (rare: boolean): number => {
    for (let seed = 1; seed < 5000; seed++) {
      const { rarity } = rolled(seed).fish;
      if ((rarity !== 'common' && rarity !== 'uncommon') === rare) return seed;
    }
    throw new Error('No such seed');
  };
  const biteOf = (seed: number) => {
    const game = world(seed);
    game.cast();
    game.advance(FLIGHT + rolled(seed).fish.waitMs - 1);
    // Up to the very last moment nothing that was sent says anything of it.
    const { fishId, rarity } = rolled(seed).fish;
    expect(JSON.stringify([game.sent, game.sights])).not.toMatch(new RegExp(`${rarity}|${fishId}`));
    game.advance(1);
    return game;
  };

  it('comes with the bite from Rare up, to its player alone, and never which fish it is', () => {
    const seed = seedOf(true);
    const game = biteOf(seed);
    const { fishId, rarity } = rolled(seed).fish;
    expect(game.last()).toEqual({ type: 'bite', tell: expect.anything(), rarity });
    expect(JSON.stringify(game.sent)).not.toContain(fishId);
    // Bystanders see a splash.
    expect(JSON.stringify(game.sights)).not.toContain(rarity);
    game.host.receive({ type: 'hook' });
    expect(JSON.stringify(game.sent)).not.toContain(fishId);
  });

  it('is left unsaid for a plain one', () => {
    const game = biteOf(seedOf(false));
    expect(game.last()).toEqual({ type: 'bite', tell: expect.anything() });
  });
});

describe('a fish let go', () => {
  const WARY = CONTENT.rules.bite.wary * 1000;
  const wait = rolled(7).fish.waitMs;
  /** Milliseconds from the next cast's landing to its bite. */
  const nextWait = (game: ReturnType<typeof world>): number => {
    game.sent.length = 0;
    game.cast();
    let ms = 0;
    while (!game.types().includes('bite')) {
      game.advance(10);
      ms += 10;
      if (ms > 200_000) throw new Error('No bite');
    }
    return ms - FLIGHT;
  };
  const toBite = () => {
    const game = world(7);
    game.cast();
    game.advance(FLIGHT + wait);
    return game;
  };

  it('makes the next one come later by what its fight would have taken, however it was let go', () => {
    const ways: [string, (game: ReturnType<typeof world>) => void, number][] = [
      ['missed', (game) => game.advance(HOOK), HOOK],
      ['walked off', (game) => game.host.receive({ type: 'cancel' }), 0],
      ['cast again', () => {}, 0],
      [
        'hooked and dropped',
        (game) => {
          game.host.receive({ type: 'hook' });
          game.advance(2000);
          game.host.receive({ type: 'cancel' });
        },
        2000,
      ],
    ];
    for (const [name, letGo, took] of ways) {
      const game = toBite();
      letGo(game);
      const later = nextWait(game) - wait;
      expect(later, name).toBeGreaterThanOrEqual(WARY - took - 10);
      expect(later, name).toBeLessThanOrEqual(WARY - took + 10);
      // And it is owed once: the one after that is as ever, if this one is fought.
      game.host.receive({ type: 'hook' });
      game.advance(WARY);
      game.host.receive({ type: 'cancel' });
      expect(nextWait(game), name).toBeLessThanOrEqual(wait + 10);
    }
  });

  it('is not forgotten by pulling the line in before the next bite', () => {
    const game = toBite();
    game.host.receive({ type: 'cancel' });
    for (let i = 0; i < 3; i++) {
      game.cast();
      game.advance(1000);
      game.host.receive({ type: 'cancel' });
    }
    expect(nextWait(game)).toBeGreaterThanOrEqual(wait + WARY - 10);
  });

  it('costs nobody anything who pulls in before a bite, or fights and loses', () => {
    const early = world(7);
    early.cast();
    early.advance(FLIGHT + 100);
    early.host.receive({ type: 'cancel' });
    expect(nextWait(early)).toBeLessThanOrEqual(wait + 10);
    const lost = toBite();
    lost.host.receive({ type: 'hook' });
    lost.advance(WARY + 1000);
    lost.host.receive({ type: 'done' });
    expect(nextWait(lost)).toBeLessThanOrEqual(wait + 10);
  });
});

describe('a bobber that does not stay where it came down', () => {
  /** Another water of the same area, with fish of its own. */
  const other = AREAS.find(({ id }) => id === HARBOUR.area)?.habitats.find(
    ({ id }) => id !== HARBOUR.habitat,
  )?.id;
  if (!other) throw new Error('Need a second water');

  it('brings a fish of the water it has come to, after the same wait, and tells nobody', () => {
    const slides = vi.fn(() => ({ spot: { x: 5, z: 5 }, habitat: other }));
    const game = world(7, undefined, { slides });
    game.cast();
    expect(game.sent).toEqual([{ type: 'fishing', habitat: HARBOUR.habitat }]);
    const { waitMs } = rolled(7).fish;
    expect(slides).toHaveBeenCalledWith(
      expect.objectContaining({ habitat: HARBOUR.habitat }),
      expect.anything(),
      waitMs / 1000,
    );
    game.advance(FLIGHT + waitMs);
    game.host.receive({ type: 'hook' });
    playFight(game, chase);
    game.host.receive({ type: 'done' });
    const result = game.last();
    if (result.type !== 'result' || result.outcome !== 'landed') throw new Error('Not landed');
    const { stats } = rolled(7);
    const passed = rollCatch(CONTENT, { ...HARBOUR, habitat: other, rod: stats }, 7);
    expect(result.fish.fishId).toBe(passed?.fishId);
    expect(result.fish.fishId).not.toBe(rolled(7).fish.fishId);
  });

  it('changes nothing for one that stays in the water it is in', () => {
    const slides = () => ({ spot: { x: 5, z: 5 }, habitat: HARBOUR.habitat });
    const [still, moved] = [world(7), world(7, undefined, { slides })];
    for (const game of [still, moved]) {
      game.cast();
      game.advance(FLIGHT + rolled(7).fish.waitMs);
      game.host.receive({ type: 'hook' });
    }
    expect(moved.sent).toEqual(still.sent);
  });
});
