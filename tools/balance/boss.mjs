// Plays whole fights with a great boss. Run: node tools/balance/boss.mjs
//
// The very fight the room runs, against stand-in players who reel, step out of
// the marks and run back from the shrine. They do not tire, panic or look
// away, so read the numbers as which group finds it harder than which: a real
// slow player on a phone must win alone before the fight is called done.
//
// `pnpm boss` plays Ithmere and `pnpm boss orrowen` the other. `pnpm boss orrowen 40` plays
// 40 fights for each small group, and `pnpm boss orrowen 40 '{"tempo":0.1,"pull":0.9}'` tries
// other numbers. The Weatherback is fought at sea: whoever's skill begins with `wall ` stands on
// the wall, and everybody else sails a boat. `pnpm boss all` sets all of them side by side. A rod can be named as well: `'{"rod":"shinbone-rod"}'`.

import { CONTENT } from '../../packages/content/src/secret.ts';
import { BOT_SKILLS, BossBot } from '../../packages/shared/src/boss/bot.ts';
import { BossFight } from '../../packages/shared/src/boss/fight.ts';
import { stream } from '../../packages/shared/src/random.ts';

const TICK = 0.05;
/** What a player of each one's levels has in hand: the least of the rods sold there. */
const RODS = {
  ithmere: { control: 14, calm: 14 },
  orrowen: { control: 18, calm: 16 },
  weatherback: { control: 26, calm: 24 },
  clamorne: { control: 32, calm: 32 },
  'still-on-line': { control: 33, calm: 33 },
};

/** Plays one fight. `who` names the skill of each player, and `lag` is a round trip in seconds. */
export function playBoss(
  who,
  seed,
  {
    id = 'ithmere',
    secret = CONTENT.bossSecrets[id],
    rod = RODS[id],
    lag = 0.1,
    boat = 'fishing-boat',
  } = {},
) {
  const boss = CONTENT.bosses.find((one) => one.id === id);
  const wakes =
    boss.ground !== 'ring' ? boss.arena.wakes.map(([x, z]) => ({ x, z })) : CONTENT.shrine.wakes;
  const fight = new BossFight({ boss, secret, moves: CONTENT.fight, seed, now: 0 });
  const bots = who.map((skill, i) => ({
    id: `bot ${i}`,
    bot: new BossBot(
      boss,
      BOT_SKILLS[skill.replace('wall ', '')],
      stream(seed, `bot ${i}`),
      CONTENT.world.walkSpeed,
      boss.ground === 'sea' && !skill.startsWith('wall ')
        ? { id: `bot ${i}`, boat: CONTENT.boats.find((one) => one.id === boat) }
        : undefined,
      `bot ${i}`,
    ),
    post: [],
    back: [],
  }));
  let now = 0;
  let snaps = 0;
  let falls = 0;
  const phases = [];
  let phase = 0;
  while (!fight.isOver) {
    now += TICK;
    for (const { id, bot, back } of bots) {
      while (back[0] && back[0].at <= now) {
        const { act } = back.shift();
        if (act.type === 'cast') fight.cast(id, now, act.out);
        else if (act.type === 'saw') fight.saw(id, act.facing, now);
        else if (act.type === 'work') fight.work(id, act.what, now);
        else fight.press(id, act.turn, act.step, act.held);
      }
      fight.put(id, bot.x, bot.z, rod, now, bot.aboard);
      fight.setLag(id, lag);
    }
    const said = fight.tick(now);
    for (const one of bots) {
      for (const { to, event } of said) {
        if (to !== undefined && to !== one.id) continue;
        if (event.type === 'struck' && event.by === 'snap') snaps++;
        if (event.type === 'wakes') {
          falls++;
          if (one.bot.aboard) continue;
          const { x, z } = wakes[0];
          one.bot.x = x;
          one.bot.z = z;
        }
        one.post.push({ at: now + lag / 2, event });
      }
      while (one.post[0] && one.post[0].at <= now) one.bot.hear(one.post.shift().event, now);
      if (fight.stage !== 'line') one.bot.loose();
      for (const act of one.bot.tick(now, TICK)) one.back.push({ at: now + lag / 2, act });
    }
    if (fight.phase !== phase) {
      phase = fight.phase;
      phases.push(now);
    }
  }
  const all = fight.everybody();
  const each = (of) => all.reduce((sum, one) => sum + of(one), 0) / all.length;
  return {
    won: fight.stage === 'won',
    seconds: now,
    phases,
    phase: fight.phase,
    hits: each((one) => one.hits),
    pulling: each((one) => one.pulled) / now,
    snaps: snaps / all.length,
    falls: falls / all.length,
    turns: fight.turn,
    helped: all.every(({ id }) => fight.helped(id)),
  };
}

export const GROUPS = [
  ['1 sharp', ['sharp']],
  ['1 steady', ['steady']],
  ['1 slow', ['slow']],
  ['1 careless', ['careless']],
  ['2 slow', ['slow', 'slow']],
  ['4 mixed', ['sharp', 'steady', 'slow', 'careless']],
  ['5 steady', Array(5).fill('steady')],
  ['5 slow', Array(5).fill('slow')],
  ['5 mixed', ['sharp', 'steady', 'steady', 'slow', 'careless']],
  [
    '20 mixed',
    Array.from({ length: 20 }, (_, i) => ['sharp', 'steady', 'steady', 'slow', 'careless'][i % 5]),
  ],
];

/** At sea, the same for whoever has no boat, and both together. */
const AT_SEA = [
  ['1 steady, wall', ['wall steady']],
  ['1 slow, wall', ['wall slow']],
  ['4 on the wall', ['wall sharp', 'wall steady', 'wall slow', 'wall careless']],
  ['3 and 2 on the wall', ['steady', 'slow', 'steady', 'wall steady', 'wall slow']],
];

/** The same fight with some numbers changed: `tempo` added to each face's, `pull` times its strength. */
function changed(id, { tempo = 0, pull = 1, waves = 0, rod: _, boat: _boat, ...more }) {
  const secret = CONTENT.bossSecrets[id];
  return {
    ...secret,
    ...more,
    phases: secret.phases.map((face) => ({
      ...face,
      tempo: face.tempo + tempo,
      pullSeconds: face.pullSeconds * pull,
      count: face.count + waves,
    })),
  };
}

/**
 * About how often one wakes that light calls: by the catches of an hour on the Reach, the
 * lantern that the same catches fill, and a window in ten of the seconds that may count.
 */
function wakesIn(boss, { catches, eachMore, lantern }) {
  const PER_HOUR = 133;
  const { fills, burns } = CONTENT.frost.lantern;
  return [1, 2, 5, 10, 20].map((players) => {
    const caught = PER_HOUR * players;
    const oil = Math.min(fills.most, fills.least + fills.each * (players - 1));
    const lit = 3600 / ((oil / caught) * 3600 + burns + 90);
    const needed = catches + eachMore * (players - 1);
    const an = (caught + 18 * players) / needed + lit * lantern;
    const fight = (boss.seconds.called + 420) / 3600;
    return {
      players,
      'lantern lit an hour': lit.toFixed(1),
      minutes: Math.round((1 / an + fight) * 60),
    };
  });
}

/** One table of how hard each of them is, for a few groups that all of them have. */
function sideBySide(fights) {
  const groups = GROUPS.filter(([name]) => /^(1|2|5 mixed)/.test(name));
  const rows = groups.map(([group, who]) => {
    const row = { group };
    for (const { id } of CONTENT.bosses) {
      const all = Array.from({ length: fights }, (_, seed) => playBoss(who, seed + 1, { id }));
      const won = all.filter((one) => one.won).length / fights;
      const minutes = all.reduce((sum, one) => sum + one.seconds, 0) / fights / 60;
      const hits = all.reduce((sum, one) => sum + one.hits, 0) / fights;
      row[id] = `${Math.round(won * 100)}%  ${minutes.toFixed(1)} min  ${hits.toFixed(1)} hits`;
    }
    return row;
  });
  console.table(rows);
}

if (import.meta.main && process.argv[2] === 'all') {
  sideBySide(Number(process.argv[3] ?? 30));
} else if (import.meta.main) {
  const args = process.argv.slice(2);
  const id = CONTENT.bosses.some((one) => one.id === args[0]) ? args.shift() : 'ithmere';
  const boss = CONTENT.bosses.find((one) => one.id === id);
  const groups = boss.ground === 'sea' ? [...GROUPS, ...AT_SEA] : GROUPS;
  const fights = Number(args[0] ?? 30);
  const other = JSON.parse(args[1] ?? '{}');
  const secret = changed(id, other);
  const rod = CONTENT.rods.find((one) => one.id === other.rod)?.stats ?? RODS[id];
  const { catches, eachMore, lantern } = secret.stir;
  const { control, calm } = rod;
  console.log(`${boss.title}, with Control ${control} and Calm ${calm}`);
  const rows = groups.map(([group, who]) => {
    const count = who.length > 5 ? Math.max(3, Math.round(fights / 8)) : fights;
    const all = Array.from({ length: count }, (_, seed) =>
      playBoss(who, seed + 1, { id, secret, rod, boat: other.boat ?? 'fishing-boat' }),
    );
    const mean = (of) => all.reduce((sum, one) => sum + of(one), 0) / count;
    return {
      group,
      won: `${Math.round(mean((one) => (one.won ? 100 : 0)))}%`,
      minutes: (mean((one) => one.seconds) / 60).toFixed(1),
      hits: mean((one) => one.hits).toFixed(1),
      snaps: mean((one) => one.snaps).toFixed(1),
      falls: mean((one) => one.falls).toFixed(1),
      pulling: `${Math.round(mean((one) => one.pulling) * 100)}%`,
      turns: mean((one) => one.turns).toFixed(1),
      phases: boss.phases
        .slice(1)
        .map((_, i) => (mean((one) => one.phases[i] ?? one.seconds) / 60).toFixed(1))
        .join(' '),
      unhurt: `${Math.round(mean((one) => (one.hits <= boss.prizes.unhurt ? 100 : 0)))}%`,
    };
  });
  console.table(rows);
  if (lantern) console.table(wakesIn(boss, { catches, eachMore, lantern }));
  console.log(
    'Hits, snaps of the line and falls are for each player. Pulling is the share of the fight with the mark in the bar.',
  );
}
