// Plays whole fights with a great boss. Run: node tools/balance/boss.mjs
//
// The very fight the room runs, against stand-in players who reel, step out of
// the marks and run back from the shrine. They do not tire, panic or look
// away, so read the numbers as which group finds it harder than which: a real
// slow player on a phone must win alone before the fight is called done.
//
// `node tools/balance/boss.mjs 40` plays 40 fights for each small group, and
// `node tools/balance/boss.mjs 40 '{"tempo":0.1,"pull":0.9}'` tries other numbers.

import { ITHMERE } from '../../packages/content/src/index.ts';
import { CONTENT } from '../../packages/content/src/secret.ts';
import { BOT_SKILLS, BossBot } from '../../packages/shared/src/boss/bot.ts';
import { BossFight } from '../../packages/shared/src/boss/fight.ts';
import { stream } from '../../packages/shared/src/random.ts';

const TICK = 0.05;
const ROD = { control: 14, calm: 14 };

/** Plays one fight. `who` names the skill of each player, and `lag` is a round trip in seconds. */
export function playBoss(
  who,
  seed,
  { secret = CONTENT.bossSecrets.ithmere, rod = ROD, lag = 0.1 } = {},
) {
  const boss = ITHMERE;
  const fight = new BossFight({ boss, secret, moves: CONTENT.fight, seed, now: 0 });
  const bots = who.map((skill, i) => ({
    id: `bot ${i}`,
    bot: new BossBot(boss, BOT_SKILLS[skill], stream(seed, `bot ${i}`), CONTENT.world.walkSpeed),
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
        if (act.type === 'cast') fight.cast(id, now);
        else fight.press(id, act.turn, act.step, act.held);
      }
      fight.put(id, bot.x, bot.z, rod, now);
      fight.setLag(id, lag);
    }
    const said = fight.tick(now);
    for (const one of bots) {
      for (const { to, event } of said) {
        if (to !== undefined && to !== one.id) continue;
        if (event.type === 'struck' && event.by === 'snap') snaps++;
        if (event.type === 'wakes') {
          falls++;
          const { x, z } = CONTENT.shrine.wakes[0];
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
  ['5 steady', Array(5).fill('steady')],
  ['5 slow', Array(5).fill('slow')],
  ['5 mixed', ['sharp', 'steady', 'steady', 'slow', 'careless']],
  [
    '20 mixed',
    Array.from({ length: 20 }, (_, i) => ['sharp', 'steady', 'steady', 'slow', 'careless'][i % 5]),
  ],
];

/** The same fight with some numbers changed: `tempo` added to each face's, `pull` times its strength. */
function changed({ tempo = 0, pull = 1, waves = 0, ...more }) {
  const secret = CONTENT.bossSecrets.ithmere;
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

if (import.meta.main) {
  const fights = Number(process.argv[2] ?? 30);
  const secret = changed(JSON.parse(process.argv[3] ?? '{}'));
  const rows = GROUPS.map(([group, who]) => {
    const count = who.length > 5 ? Math.max(3, Math.round(fights / 8)) : fights;
    const all = Array.from({ length: count }, (_, seed) => playBoss(who, seed + 1, { secret }));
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
      unhurt: `${Math.round(mean((one) => (one.hits <= ITHMERE.prizes.unhurt ? 100 : 0)))}%`,
    };
  });
  console.table(rows);
  console.log(
    'Hits, snaps of the line and falls are for each player. Pulling is the share of the fight with the mark in the bar.',
  );
}
