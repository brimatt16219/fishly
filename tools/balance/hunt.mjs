// Plays whole hunts with stand-in players. Run: node tools/balance/hunt.mjs
//
// The very visit the room runs. Its players do not tire, look away or come
// late, so read the numbers as which hunt is harder than which, and as what one
// brings beside an hour of fishing in the same waters.
//
// `node tools/balance/hunt.mjs yawnshell 40` plays one hunt 40 times for each
// small group, and `node tools/balance/hunt.mjs yawnshell 40 '{"seconds":60}'`
// tries other numbers of its pull. `node tools/balance/hunt.mjs night 30` plays the
// great fish of the Unquiet Night in the short forms they have there.

import { CONTENT, NIGHT_SECRETS } from '../../packages/content/src/secret.ts';
import { NIGHT, NIGHT_DREAMS } from '../../packages/content/src/unquietNight.ts';
import { BOT_SKILLS } from '../../packages/shared/src/boss/bot.ts';
import { HuntBot } from '../../packages/shared/src/hunt/bot.ts';
import { HuntRun } from '../../packages/shared/src/hunt/run.ts';
import {
  averageGrams,
  catchXp,
  headAt,
  raySpot,
  sideOf,
  startFight,
} from '../../packages/shared/src/index.ts';
import { stream } from '../../packages/shared/src/random.ts';
import { playReel } from '../../packages/shared/src/reelBot.ts';
import { averageWorth } from './play.mjs';
import { TARGETS as OF_AREAS } from './targets.mjs';

/** What an hour brings where no target is written: the large places beside the ladder, by the levels they are for. */
const TARGETS = {
  ...OF_AREAS,
  lashings: OF_AREAS['far-isles'],
  swelter: OF_AREAS['frostspire-reach'],
  // Beside the way to them lies the open sea, which brings as much.
  'near-isles': OF_AREAS['open-sea'],
};

/** The open sea is for all levels, and what comes up there far out is not. */
const BESIDE = {
  'the-quarrel': 'mistmere-fen',
  'one-outside': 'stormcrown-isles',
  'small-tug': 'sunken-choir',
};

const TICK = 0.05;
/** What a player of the hunt's level has in hand. */
const PLAIN = { lure: 0, luck: 0, control: 10, calm: 10, strength: 600 };
/** The rod in hand at each hunt's level: that of the ladder, and in lava the best that takes it. */
function statsFor(hunt) {
  if (hunt.level < 20) return PLAIN;
  const own = hunt.heat ? (rod) => rod.heatproof : (rod) => rod.path === 'main';
  const rods = CONTENT.rods.filter((rod) => own(rod) && rod.level <= hunt.level);
  const best = rods.sort((a, b) => b.level - a.level)[0];
  return { ...best.stats, heatproof: best.heatproof === true };
}
const REACH = CONTENT.cast.distance.most;

const { hunts: RULES, huntSecrets: SECRETS } = CONTENT;
const lightest = ({ fish }) => CONTENT.fish.find(({ id }) => id === fish).weight.min;

/**
 * Where a stand-in is: ashore in a ring round a spot, or in a boat that lies still
 * while the great fish is up and sails on ahead of it while it is not.
 */
function placed(hunt, run, i, who, now) {
  const count = who.length;
  const angle = (i / count) * Math.PI * 2;
  const at = run.at();
  if (hunt.thing.kind === 'yawn') {
    const out = 7 + (i % 3);
    return { x: at.x + Math.sin(angle) * out, z: at.z + Math.cos(angle) * out, ready: true };
  }
  if (hunt.thing.kind === 'gulps') {
    // Along the bank, everybody at a place of their own, one of them by its mouth.
    const isPouring = count === 1 || who[i] === 'works';
    const spot = run.way.at(isPouring ? 6 : (run.way.length * i) / count);
    const side = i % 2 ? 1 : -1;
    return { x: spot.x + 6 * side, z: spot.z, ready: true };
  }
  if (hunt.thing.kind === 'crust') {
    // By an anvil while it is hard, and by the lava before it as it glows.
    const [x, z] = hunt.thing.anvils[i % 2];
    // To the edge it lies at is some ten metres' walk, and back again.
    if (run.mood === 'glows') {
      return { x: at.x + 6, z: at.z, ready: now - run.moodAt > 4 };
    }
    return { x, z, ready: true };
  }
  if (hunt.thing.kind === 'quarrel') {
    // In boats before the one they are at, or on their way round to the other.
    const head = headAt(hunt.thing, at, run.sides?.get(i)?.side ?? 0);
    const out = 7 + (i % 3);
    const turn = at.heading + ((i % 5) - 2) * 0.2;
    const x = head.x + Math.sin(turn) * out;
    const z = head.z + Math.cos(turn) * out;
    return { x, z, ready: now >= (run.sides?.get(i)?.from ?? 0) };
  }
  if (hunt.thing.kind === 'nibbles') {
    // At the end of the jetty, from where all the lines are as far. It takes a moment to turn round.
    const [a, , c] = hunt.way.corners;
    return { x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, ready: now - run.moodAt > 0.5 };
  }
  if (['strikes', 'sides', 'leads'].includes(hunt.thing.kind)) {
    // In boats that lie still, and follow a little now and then.
    const out = 9 + (i % 3);
    return { x: at.x + Math.sin(angle) * out, z: at.z + Math.cos(angle) * out, ready: true };
  }
  if (hunt.thing.kind === 'lamps') {
    // All go along with it on the quay, and one of them lights the nearest lamp in the dark.
    const [x, z] = hunt.thing.lamps[run.way.stopAt(run.along())];
    return { x, z: i === 0 ? z : at.z, ready: true };
  }
  if (hunt.thing.kind === 'climbs') {
    // Up the stairs beside it: some twelve seconds' run from the pool before.
    const isThere = run.mood === 'sits' && (now - run.moodAt > 9 || now < 60);
    return { x: at.x + 6, z: at.z, ready: isThere };
  }
  if (hunt.thing.kind === 'lure') {
    const out = 9 + (i % 3);
    // After it, if it has gone off.
    const ready = run.mood !== 'under';
    return { x: at.x + Math.sin(angle) * out, z: at.z + Math.cos(angle) * out, ready };
  }
  if (hunt.thing.kind === 'depths') {
    // Round the edge of the hole.
    return { x: at.x + Math.sin(angle) * 8, z: at.z + Math.cos(angle) * 8, ready: true };
  }
  if (hunt.thing.kind === 'ropes') {
    const [x, z] = hunt.thing.ropes[i % 4];
    return { x, z, ready: true };
  }
  return undefined;
}

/** Seconds to sail from before one of the two of them to before the other. */
const ROUND_TO_THE_OTHER = 5;

/** Which of the two of them a stand-in is at: it goes over once the other is well behind. */
function goesOver(hunt, run, who, i, now) {
  if (hunt.thing.kind !== 'quarrel') return false;
  run.sides ??= new Map(who.map((_, one) => [one, { side: one % 2, from: 0 }]));
  const mine = run.sides.get(i);
  const [own, other] = [mine.side, 1 - mine.side].map((side) => run.thing.sight.taken[side]);
  // Alone it can lag further, so it is sailed round less often.
  const lags = who.length === 1 ? 24 : 9;
  const goes = who.length === 1 || i % 4 < 2;
  if (!goes || now < mine.from + 4 || (own > 0 && other - own < lags)) return false;
  if (other <= 0) return false;
  run.sides.set(i, { side: 1 - mine.side, from: now + ROUND_TO_THE_OTHER });
  return true;
}

/** Whether a rule has work for one of them where they stand, and it is them who sees to it. */
function hasTurn(hunt, run, who, index) {
  // Whoever has no rod for it takes the work first.
  const order = who.map((_, i) => i).sort((a, b) => (who[b] === 'works') - (who[a] === 'works'));
  const i = order.indexOf(index);
  const { thing } = hunt;
  const { taken, count } = run.thing.sight;
  if (thing.kind === 'crust') return i < 4 && run.mood === 'cools' && taken[0] !== index % 2;
  if (thing.kind === 'gulps') return run.mood === 'drinks';
  // Only who has no rod for it listens.
  if (thing.kind === 'depths') return who[index] === 'works' && run.mood === 'lies';
  if (thing.kind === 'quarrel') return i === 0;
  if (thing.kind === 'sides') {
    // Whoever is on the fuller side throws one over to the other, if it is wanted there.
    const [left, right, onLeft, onRight] = taken;
    const at = run.at();
    const one = run.player(`bot ${index}`);
    const side = one ? sideOf(at, one.x, one.z) : 0;
    const [far, hasOne] = side === 0 ? [right, onRight] : [left, onLeft];
    return far < Math.max(1, count) && !hasOne;
  }
  if (thing.kind === 'leads') return taken[0] < Math.max(1, count) && !taken[2];
  // One of them lights a lamp in the dark, and nobody thinks of a second one.
  if (thing.kind === 'lamps') return i === 0 && run.mood === 'dark' && taken.length === 0;
  // The first few keep the ropes that are needed, each their own.
  if (thing.kind === 'ropes')
    return i < count && run.mood !== 'slips' && !taken.includes(index % 4);
  return false;
}

/** Plays one visit of a hunt where all pull together. `who`: the skill of each, or 'works' for no rod. */
export function playTogether(hunt, who, seed, { secret = SECRETS[hunt.id], lag = 0.1 } = {}) {
  const STATS = statsFor(hunt);
  const run = new HuntRun({
    hunt,
    secret,
    rules: RULES,
    moves: CONTENT.fight,
    seed,
    now: 0,
    players: who.length,
    kg: lightest(hunt),
  });
  const boatSpeed = 4;
  const bots = who.map((skill, i) => {
    const canHold = skill !== 'works';
    const bot = new HuntBot({
      hunt,
      rules: RULES,
      skill: BOT_SKILLS[canHold ? skill : 'steady'],
      random: stream(seed, `bot ${i}`),
      canHold,
    });
    const start = run.way.at(20 + (i % 5) * 4);
    return { id: `bot ${i}`, bot, post: [], back: [], x: start.x + 9, z: start.z, still: 0 };
  });
  let now = 0;
  let snaps = 0;
  let good = 0;
  while (!run.isOver) {
    now += TICK;
    for (const [i, one] of bots.entries()) {
      while (one.back[0] && one.back[0].at <= now) {
        const { act } = one.back.shift();
        if (act.type === 'cast') run.cast(one.id, now, act.out);
        else if (act.type === 'work') run.work(one.id, now);
        else if (act.type === 'letGo') run.drop(one.id);
        else run.press(one.id, act.turn, act.step, act.held);
      }
      if (goesOver(hunt, run, who, i, now)) {
        one.back.push(...one.bot.letsGo(now).map((act) => ({ at: now, act })));
      }
      const stands = placed(hunt, run, i, who, now);
      let ready = true;
      if (stands) Object.assign(one, stands);
      else if (run.mood !== 'up') {
        // On ahead to where it will come up, beside its way.
        const next = run.way.at((run.thing.sight.next || run.along() + 60) + 4);
        const side = i % 2 ? 1 : -1;
        const out = 8 + (i % 4);
        const to = {
          x: next.x + Math.cos(next.heading) * out * side,
          z: next.z - Math.sin(next.heading) * out * side,
        };
        const far = Math.hypot(to.x - one.x, to.z - one.z);
        const share = Math.min(1, (boatSpeed * TICK) / Math.max(0.001, far));
        one.x += (to.x - one.x) * share;
        one.z += (to.z - one.z) * share;
        ready = far < 0.5;
        one.still = 0;
      }
      run.put({ id: one.id, x: one.x, z: one.z, rod: STATS, casts: REACH, ready, near: true });
    }
    const said = run.tick(now);
    for (const one of bots) {
      for (const { to, event } of said) {
        if (to !== undefined && to !== one.id) continue;
        if (event.type === 'snapped') snaps++;
        if (event.type === 'worked' && event.good) good++;
        one.post.push({ at: now + lag / 2, event });
      }
      while (one.post[0] && one.post[0].at <= now) one.bot.hear(one.post.shift().event, now);
      const at = run.at();
      const reaches = run.away(one.x, one.z) <= REACH + hunt.reach;
      const away = Math.hypot(at.x - one.x, at.z - one.z);
      const sees = {
        mood: run.mood,
        since: now - run.moodAt - lag / 2,
        away,
        reaches,
        turn: hasTurn(hunt, run, who, bots.indexOf(one)),
        taken: run.thing.sight.taken,
      };
      for (const act of one.bot.tick(now, sees)) one.back.push({ at: now + lag / 2, act });
    }
  }
  const parts = bots.map(({ id }) => run.partOf(id));
  return {
    won: run.won,
    seconds: now,
    turns: run.pull.turn,
    snaps: snaps / who.length,
    pulled: run.everybody().reduce((sum, one) => sum + one.pulled, 0) / who.length,
    worked: good / who.length,
    lands: parts.filter((part) => part === 'lands').length,
    helped: parts.filter((part) => part === 'helped').length,
    none: parts.filter((part) => part === 'none').length,
  };
}

/** Beside the robes, a step to each stroke that falls in the next half second, and now and then out of step. */
function walkAlong({ drum }, run, players, rod, now, random) {
  const stroke = Math.ceil(now / drum.every) * drum.every;
  if (stroke >= now + 0.5) return;
  for (const { id, skill } of players) {
    const at = run.way.at(run.along(now));
    run.put({ id, x: at.x + 2, z: at.z, rod, casts: REACH, ready: true, near: true });
    if (random() < BOT_SKILLS[skill].misses) continue;
    run.work(id, stroke + (random() - 0.35) * BOT_SKILLS[skill].sees);
  }
}

/** Plays one visit of a hunt where everybody lands their own: throws from one spot on its way. */
export function playEach(hunt, who, seed) {
  const secret = SECRETS[hunt.id];
  const run = new HuntRun({
    hunt,
    secret,
    rules: RULES,
    moves: CONTENT.fight,
    seed,
    now: 0,
    players: who.length,
    kg: lightest(hunt),
    turn: seed,
  });
  const STATS = statsFor(hunt);
  const random = stream(seed, 'each');
  const reaction = { sharp: 9, steady: 15, slow: 24, careless: 15 };
  const players = who.map((skill, i) => {
    const on = run.way.at((run.way.length * (i + random())) / who.length);
    // At a house one throws from the bank, beside its windows; under ice through a hole of one's own.
    const out = hunt.thing.kind === 'windows' ? 1.9 * (random() < 0.5 ? 1 : -1) : 0;
    // At the guest's one stands where it is, or where it will be next.
    const { thing } = hunt;
    if (thing.kind === 'guest') {
      const stop = thing.stops[seed % thing.stops.length];
      const [x, z] = stop.spots[stop.as === 'mirror' ? 1 : i % stop.spots.length];
      return { id: `bot ${i}`, skill, spot: { x, z }, until: 0, tries: 0, landed: 0, clean: false };
    }
    if (thing.kind === 'flight') {
      const ray = (i * 3) % run.thing.sight.count;
      const spot = raySpot(thing, ray, run.thing.sight.count);
      return { id: `bot ${i}`, skill, spot, until: 0, tries: 0, landed: 0, clean: false };
    }
    const spot = {
      x: on.x + Math.cos(on.heading) * out,
      z: on.z - Math.sin(on.heading) * out,
    };
    return { id: `bot ${i}`, skill, spot, until: 0, tries: 0, landed: 0, clean: false };
  });
  run.holes = players.map(({ spot }, id) => ({ id, x: spot.x, z: spot.z }));
  let now = 0;
  for (; !run.isOver && players.some((one) => !one.landed); now += 0.5) {
    run.tick(now);
    if (hunt.thing.kind === 'robes') walkAlong(hunt.thing, run, players, STATS, now, random);
    if (hunt.thing.kind === 'guest' && run.mood === 'sleeps' && now - run.moodAt > 3) {
      const [{ id, spot }] = players;
      run.put({ id, ...spot, rod: STATS, casts: REACH, ready: true, near: true });
      run.work(id, now);
    }
    for (const one of players) {
      if (one.landed || now < one.until) continue;
      const light = run.thing.hold(one.spot.x, one.spot.z, now + 0.6, one.id);
      if (light === undefined) continue;
      one.tries++;
      const { setup, path } = startFight(CONTENT, hunt.fish, STATS, Math.floor(random() * 2 ** 32));
      const fight = playReel(setup, path, reaction[one.skill]);
      const took = 0.6 + 1.1 + 0.5 + fight.steps / setup.stepsPerSecond;
      one.until = now + took + 2;
      if (fight.outcome !== 'landed') continue;
      if (hunt.thing.kind === 'flight' && fight.steps / setup.stepsPerSecond > hunt.thing.cools) {
        // It is stone by now, and out of the flight all the same.
        one.stone = true;
      }
      run.thing.take(light);
      one.landed = now + took;
      one.clean = fight.clean;
    }
  }
  const lands = players.filter((one) => one.landed);
  const mean = (of) => lands.reduce((sum, one) => sum + of(one), 0) / Math.max(1, lands.length);
  return {
    won: lands.length > 0,
    seconds: mean((one) => one.landed),
    turns: players.reduce((sum, one) => sum + one.tries, 0) / players.length,
    clean: mean((one) => (one.clean ? 1 : 0)),
    lands: lands.filter((one) => !one.stone).length,
    // Theirs had cooled.
    helped: lands.filter((one) => one.stone).length,
    none: players.length - lands.length,
    snaps: 0,
    pulled: 0,
    worked: 0,
  };
}

const mixed = (count) =>
  Array.from({ length: count }, (_, i) => ['sharp', 'steady', 'steady', 'slow', 'careless'][i % 5]);
export const GROUPS = [
  ['1 sharp', ['sharp']],
  ['1 steady', ['steady']],
  ['1 slow', ['slow']],
  ['2 slow', ['slow', 'slow']],
  ['1 steady, 1 without', ['steady', 'works']],
  ['5 mixed', mixed(5)],
  ['20 mixed', mixed(20)],
  ['14 mixed, 6 without', [...mixed(14), ...Array(6).fill('works')]],
];

/** What one of its fish brings, in coins with its variants and in XP, plain and clean. */
function worth(hunt) {
  const species = CONTENT.fish.find(({ id }) => id === hunt.fish);
  const { rules, rarities } = CONTENT;
  const plain = (species.pricePerKg * averageGrams(species, rules)) / 1000;
  const more =
    ['dawn', 'day', 'dusk', 'night'].reduce(
      (sum, time) => sum + averageWorth('great-fish', time, false),
      0,
    ) / 4;
  const rarity = rarities.find(({ id }) => id === species.rarity);
  const { baseXp } = SECRETS[hunt.id];
  const xp = (clean) => catchXp(baseXp, rarity.xp, clean, rules);
  return {
    coins: Math.round(plain * more),
    plain: Math.round(plain),
    xp: xp(false),
    clean: xp(true),
  };
}

/** The great fish of the Unquiet Night, for one to four, and what a watch of five of them takes and brings. */
function playNight(visits) {
  const groups = [
    ['1 sharp', ['sharp']],
    ['1 steady', ['steady']],
    ['1 slow', ['slow']],
    ['2 steady', ['steady', 'steady']],
    ['4 mixed', ['sharp', 'steady', 'slow', 'careless']],
  ];
  const sums = Object.fromEntries(groups.map(([group]) => [group, 0]));
  const rows = NIGHT_DREAMS[0].map((hunt) => {
    const row = { dream: hunt.id, level: hunt.level };
    for (const [group, who] of groups) {
      const all = Array.from({ length: visits }, (_, seed) =>
        playTogether(hunt, who, seed + 1, { secret: NIGHT_SECRETS[hunt.id] }),
      );
      const won = all.filter((one) => one.won);
      const seconds = all.reduce((sum, one) => sum + one.seconds, 0) / visits;
      sums[group] += seconds;
      const none = all.reduce((sum, one) => sum + one.none, 0);
      row[group] =
        `${Math.round(seconds)} s, ${Math.round((won.length / visits) * 100)}%${none ? `, ${none} did nothing` : ''}`;
    }
    return row;
  });
  console.table(rows);
  const fish = NIGHT_DREAMS[0].length;
  for (const [group] of groups) {
    const watch = ((sums[group] / fish + NIGHT.between) * NIGHT.watch) / 60;
    const [, , , early] = NIGHT.pays;
    console.log(
      `A watch for ${group}: ${watch.toFixed(1)} min. ${early.coins} coins at level ${early.level}.`,
    );
  }
}

if (import.meta.main && process.argv[2] === 'night') playNight(Number(process.argv[3] ?? 20));
else if (import.meta.main) {
  const [only, count = '30', change = '{}'] = process.argv.slice(2);
  const visits = Number(count);
  const prices = [];
  for (const hunt of RULES.hunts) {
    if (only && only !== 'all' && hunt.id !== only) continue;
    const pull = SECRETS[hunt.id].pull;
    const secret = {
      ...SECRETS[hunt.id],
      ...(pull && { pull: { ...pull, ...JSON.parse(change) } }),
    };
    const groups =
      hunt.form === 'each' ? GROUPS.filter(([, who]) => !who.includes('works')) : GROUPS;
    const rows = groups.map(([group, who]) => {
      const times = who.length > 5 ? Math.max(3, Math.round(visits / 6)) : visits;
      const all = Array.from({ length: times }, (_, seed) =>
        hunt.form === 'each'
          ? playEach(hunt, who, seed + 1)
          : playTogether(hunt, who, seed + 1, { secret }),
      );
      const mean = (of) => all.reduce((sum, one) => sum + of(one), 0) / times;
      return {
        group,
        landed: `${Math.round(mean((one) => (one.won ? 100 : 0)))}%`,
        minutes: (mean((one) => one.seconds) / 60).toFixed(1),
        [hunt.form === 'each' ? 'throws' : 'turns']: mean((one) => one.turns).toFixed(1),
        snaps: mean((one) => one.snaps).toFixed(1),
        pulled: `${Math.round(mean((one) => one.pulled))} s`,
        worked: mean((one) => one.worked).toFixed(1),
        'lands one': `${Math.round((mean((one) => one.lands) / who.length) * 100)}%`,
        'helped only': `${Math.round((mean((one) => one.helped) / who.length) * 100)}%`,
        nothing: `${Math.round((mean((one) => one.none) / who.length) * 100)}%`,
      };
    });
    console.log(`\n${hunt.name}, ${hunt.stays / 60} min, for level ${hunt.level}`);
    console.table(rows);
    const { coins, plain, xp, clean } = worth(hunt);
    const { catchesPerHour, xpPerCatch, coinsPerCatch } = TARGETS[BESIDE[hunt.id] ?? hunt.area];
    const minutes = (value, each) => ((value / (each * catchesPerHour)) * 60).toFixed(1);
    prices.push({
      hunt: hunt.id,
      plain,
      coins,
      'min. of coins': minutes(coins, coinsPerCatch),
      xp: hunt.form === 'each' ? `${xp} or ${clean}` : `${xp}`,
      'min. of XP': minutes(hunt.form === 'each' ? (xp + clean) / 2 : xp, xpPerCatch),
      helped: `${hunt.pays.helped.coins} / ${hunt.pays.helped.xp}`,
    });
  }
  console.log('\nWhat one brings, beside the target of an hour of fishing in the same area:');
  console.table(prices);
  console.log(
    'Coins count the variants. Times are from the moment it comes up. Snaps, seconds pulled and work are for each player.',
  );
}
