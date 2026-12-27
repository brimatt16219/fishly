import {
  BED_MARKS,
  BED_WAVES,
  type BedBoss,
  type Boss,
  type BossPhaseSecret,
  ICE_MARKS,
  ICE_WAVES,
  type IceBoss,
  NAVE_MARKS,
  NAVE_WAVES,
  type NaveBoss,
  RING_MARKS,
  type RingBoss,
  SEA_MARKS,
  SEA_WAVES,
  type SeaBoss,
  type SongRules,
  WAVES,
} from './bossTypes.ts';
import { GREAT_PAGE } from './hunts.ts';
import { type Content, PLAIN_BEHAVIOURS } from './types.ts';

/** Seconds to see a mark, choose a way and press, on a slow connection too. */
const TO_REACT = 0.8;
/** What a line does only if the boss says how much. */
const SAID: readonly string[] = ['rime', 'tine', 'beat', 'gust', 'charge', 'echo', 'hush'];
/** Metres somebody in the middle of a mark has to go to be out of it. */
const wayOut = (kind: string, size: number): number => {
  if (kind === 'circle' || kind === 'burst') return size + 0.25;
  // What is not to be stood in is walked out of; a grasp is run from to the nearest light.
  if (kind === 'grasp') return 9.3;
  if (kind === 'tail') return 5;
  return kind === 'band' || kind === 'plate' ? size : size / 2 + 0.25;
};

/** Each kind of mark a boss has, as a list. */
const marksOf = (boss: Boss): { kind: string; size: number; warning: number }[] =>
  boss.ground === 'ring'
    ? RING_MARKS.map((kind) => ({ kind, ...boss.marks[kind] }))
    : boss.ground === 'ice'
      ? ICE_MARKS.map((kind) => ({ kind, ...boss.marks[kind] }))
      : boss.ground === 'sea'
        ? SEA_MARKS.map((kind) => ({ kind, ...boss.marks[kind] }))
        : boss.ground === 'nave'
          ? NAVE_MARKS.map((kind) => ({ kind, ...boss.marks[kind] }))
          : BED_MARKS.map((kind) => ({ kind, ...boss.marks[kind] }));

function checkRing({ arena }: RingBoss, content: Content, fail: (words: string) => void): void {
  if (!content.maps.some(({ ways }) => ways?.some(({ id }) => id === arena.gate))) {
    fail(`no map has its gate, ${arena.gate}.`);
  }
  if (!(arena.inner < arena.outer)) fail('its ring has no width.');
}

function checkIce({ arena, hole, trees, thaw, eyes }: IceBoss, fail: (words: string) => void) {
  const { plates, radius, wakes } = arena;
  if (plates.length < 6) fail(`its floor has only ${plates.length} plates to stand on.`);
  if (Math.hypot(...(plates[0] ?? [1, 1])) > 0.01) fail('its first plate is not the middle one.');
  if (plates.some(([x, z]) => Math.hypot(x, z) > radius)) fail('a plate lies off its floor.');
  if (wakes.length === 0) fail('nobody who is knocked out wakes anywhere.');
  for (const [x, z] of wakes) {
    const away = Math.hypot(x - arena.x, z - arena.z);
    if (away < radius + 2 || away > radius + 14) {
      fail(
        `somebody would wake ${away.toFixed(1)} m from its middle: in the fight, or far off it.`,
      );
    }
  }
  if (hole.apart <= hole.radius * 2) fail('two holes could run into each other.');
  if (hole.reach + hole.holds < radius * 0.6) fail('its light can lie where no line gets to it.');
  if (trees.trunk >= trees.chills) fail('a hole could stay open inside one of its trees.');
  if (!(thaw.most > 0 && thaw.most <= 0.5)) fail('more than half of its floor may be under.');
  if (eyes < 1) fail(`it looks at somebody for only ${eyes} s before it runs.`);
}

/** Metres a second that the slowest boat makes, and the seconds it needs to be under way. */
const SLOWEST = { speed: 3.4, gathers: 1.4 };

function checkSea(boss: SeaBoss, content: Content, fail: (words: string) => void): void {
  const { arena, tow, foam, forks, marks } = boss;
  if (arena.wall.length < 3 || arena.wakes.length === 0)
    fail('its wall is no place to fight from.');
  if (Math.min(arena.wide, arena.deep) <= tow.reach) fail('it swims in too small a round.');
  if (tow.speeds.tows >= Math.max(...content.boats.map(({ speed }) => speed))) {
    fail('it is faster than every boat, so whoever lets go never gets back to it.');
  }
  if (forks.at.length === 0) fail('it has no forks on its wall.');
  if (!(foam.within >= 0.6 && foam.rung > foam.within)) fail('its waves ask for too true a bow.');
  // A boat leaves a round under sail, from the middle of it at worst.
  const { size, warning } = marks.bolt;
  if ((warning - TO_REACT - SLOWEST.gathers) * SLOWEST.speed < size) {
    fail(`a bolt takes ${size} m to leave, and in ${warning} s the slowest boat does not.`);
  }
}

function checkNave(boss: NaveBoss, content: Content, fail: (words: string) => void): void {
  const { arena, marks, toll, ropes, voices, bare, water } = boss;
  const { walkSpeed } = content.world;
  if (arena.wakes.length === 0) fail('nobody who is knocked out wakes anywhere.');
  if (!(arena.from < arena.aisle && arena.aisle < arena.bank && arena.bank < arena.wide)) {
    fail('its hall does not lie between two banks.');
  }
  if (ropes.needs.some((many) => many > ropes.ends.length || many > arena.piers.length)) {
    fail('more of its ropes have to be tied than there are ropes or piers.');
  }
  // From the end of a rope somebody has to get behind a pier before the ring is there.
  const walked = walkSpeed * (marks.toll.warning - TO_REACT);
  for (const [out, along] of ropes.ends) {
    const at = [arena.pool[0] + out, arena.pool[1] + along] as const;
    const away = Math.min(...arena.piers.map(([x, z]) => Math.hypot(x - at[0], z - at[1])));
    if (away > walked + 2) fail(`the end of a rope lies ${away.toFixed(1)} m from every pier.`);
  }
  if (toll.quiet.wide < 0.8) fail('hardly anybody finds the quiet behind a pier.');
  const far = Math.max(
    ...voices.staves.flatMap(([x, z]) => voices.staves.map(([a, b]) => Math.hypot(x - a, z - b))),
  );
  if ((voices.seconds - TO_REACT) * walkSpeed + voices.reach < far) {
    fail(`from one stand to another is ${far.toFixed(0)} m, more than a voice waits for.`);
  }
  if (!arena.piers[bare.pier]) fail('the rope of the new bell is at no pier.');
  if (!(water.knee < water.lifts && water.lifts < 1)) fail('its low water lifts people too.');
}

function checkBed(boss: BedBoss, content: Content, fail: (words: string) => void): void {
  const { arena, breath, depths, haul, hook, marks, quiet, phases } = boss;
  const { walkSpeed } = content.world;
  if (arena.wakes.length === 0) fail('nobody who is knocked out wakes anywhere.');
  const isThere = ([x, z]: readonly [number, number]): boolean =>
    Math.abs(x) <= arena.wide && z >= arena.from && z <= arena.to;
  if (![...haul.grips, hook.at].every(isThere)) fail('a hold on its line lies out of the fight.');
  if (haul.grips.length < 4) fail('its line has too few holds for a crowd.');
  if (breath.in.length !== phases.length || depths.at.length !== phases.length) {
    fail('a phase has no breath, or no depth.');
  }
  for (const at of depths.at.flat()) if (!depths.marks[at]) fail(`it has no mark ${at}.`);
  // One breath in has to be long enough to see it and press.
  const least = Math.min(...breath.in);
  if (least < TO_REACT + 0.4) fail(`one of its breaths takes only ${least} s.`);
  // The eye has closed again before the next breath, when all want to pull.
  if (marks.hush.warning + breath.looks > breath.out) fail('its eye is open into the next breath.');
  // Out of a round and back to the line, within one breath out.
  const away = (marks.circle.size + 0.25) / walkSpeed + TO_REACT;
  if (marks.circle.warning + away > breath.out) fail('nobody gets back to the line in a breath.');
  if (!(quiet.gives > 0 && quiet.gives <= 0.25)) fail('waking him takes too much, or nothing.');
  if (quiet.wrong >= 0.5) fail('two pulls out of time already wake him.');
}

/** Checks the great bosses, above all that every strike can be walked out of in time. */
export function checkBosses(content: Content, problems: string[]): void {
  const { bosses, bossSecrets, areas, variants, rods, fight, world, parts, recipes, fish } =
    content;
  for (const boss of bosses) {
    const fail = (words: string): void => {
      problems.push(`Boss "${boss.id}": ${words}`);
    };
    if (!areas.some(({ id }) => id === boss.area)) fail(`its area ${boss.area} does not exist.`);
    const { coat, fish: own } = boss;
    if (coat !== undefined && !variants.coats.some(({ id }) => id === coat)) {
      fail(`its coat ${coat} does not exist.`);
    }
    if (coat === undefined && (boss.prizes.won.coated > 0 || boss.prizes.lost.coated > 0)) {
      fail('it owes fish in a coat that it does not have.');
    }
    // It comes up with the win and never takes a hook, so its water is the boss.
    if (own !== undefined) {
      if (fish.find(({ id }) => id === own)?.area !== GREAT_PAGE) {
        fail(`its fish ${own} is not on the page of the great ones.`);
      }
      if (!content.secrets[own]?.habitats.includes(boss.id))
        fail(`its fish ${own} is not its own.`);
    }
    if (rods.find(({ id }) => id === boss.rod.id)?.path !== 'boss') {
      fail(`its rod ${boss.rod.id} is not a boss's rod.`);
    }
    const wins = boss.rod.shards / boss.prizes.won.shards;
    if (!(wins >= 1 && wins <= 6)) {
      fail(`its rod takes ${wins} wins but may take at most 6.`);
    }
    const from = parts.find(({ id }) => id === boss.shard.id)?.from;
    if (from?.by !== 'boss' || from.boss !== boss.id || from.count !== boss.prizes.won.shards) {
      fail(`its shard ${boss.shard.id} is no part that a win over it gives as many of.`);
    }
    const asked = recipes
      .find(({ makes }) => makes.kind === 'rod' && makes.id === boss.rod.id)
      ?.parts.find(({ id }) => id === boss.shard.id);
    if (asked?.count !== boss.rod.shards) {
      fail(
        `its rod takes ${boss.rod.shards} shards, but its recipe asks for ${asked?.count ?? 0}.`,
      );
    }
    const { seconds, prizes } = boss;
    if (boss.ground === 'ring') checkRing(boss, content, fail);
    else if (boss.ground === 'ice') checkIce(boss, fail);
    else if (boss.ground === 'sea') checkSea(boss, content, fail);
    else if (boss.ground === 'nave') checkNave(boss, content, fail);
    else checkBed(boss, content, fail);
    // A great boss comes again, so what players read of it must not call it an end.
    const read = [...Object.values(boss.news), boss.book.unmet, ...boss.book.met].join(' ');
    if (/\b(last|final) (boss|fight)\b|\bthe end (of|has)\b/i.test(read))
      fail('its words call it an end.');
    for (const { kind, size, warning } of marksOf(boss)) {
      const far = wayOut(kind, size);
      const reach = world.walkSpeed * (warning - TO_REACT);
      if (warning < 1.2) fail(`a ${kind} shows for ${warning} s, under the least of 1.2 s.`);
      const isWalked =
        kind === 'circle' || (boss.ground !== 'sea' && kind !== 'toll' && kind !== 'hush');
      if (isWalked && reach + 1e-9 < far) {
        fail(`a ${kind} takes ${far} m to leave, and in ${warning} s a player gets ${reach} m.`);
      }
    }
    if (seconds.stays < 300 || seconds.stays > 600) {
      fail(`it stays ${seconds.stays} s but a fight takes 5 to 8 minutes, and 10 at most.`);
    }
    if (prizes.lost.shards !== 0) fail('a fight that is lost gives shards.');
    if (prizes.lost.coins >= prizes.won.coins || prizes.lost.xp >= prizes.won.xp) {
      fail('a fight that is lost pays as much as one that is won.');
    }
    const secret = bossSecrets[boss.id];
    if (!secret) {
      fail('it has no secret half.');
      continue;
    }
    if (secret.phases.length !== boss.phases.length) {
      fail(`it has ${boss.phases.length} faces but fights with ${secret.phases.length}.`);
    }
    secret.phases.forEach((face, i) => {
      const name = boss.phases[i]?.id ?? i;
      if (!(face.tempo > 0 && face.tempo <= 0.8)) {
        fail(`${name} has a tempo of ${face.tempo}: over 0.8 every line snaps.`);
      }
      if (
        face.behaviours.some(
          (behaviour) => !PLAIN_BEHAVIOURS.includes(behaviour) || behaviour === 'leaper',
        )
      ) {
        fail(`${name} moves in a way that is not built for a boss.`);
      }
      if (face.waves.length === 0) fail(`${name} never attacks.`);
      if ((face.attacks.length === 0) !== (face.song !== undefined)) {
        fail(`${name} needs either attacks on the bar or a song.`);
      }
      if ((face.song !== undefined) !== (boss.line.song !== undefined)) {
        fail(`${name} and its line do not agree on whether it sings.`);
      }
      if (face.song && boss.line.song) checkSong(face.song, boss.line.song, `${name}`, fail);
      const waves: readonly string[] = {
        ring: WAVES,
        ice: ICE_WAVES,
        sea: SEA_WAVES,
        nave: NAVE_WAVES,
        bed: BED_WAVES,
      }[boss.ground];
      for (const wave of face.waves) {
        if (!waves.includes(wave)) fail(`${name} has ${wave}, which its ground does not know.`);
      }
      for (const attack of face.attacks) {
        if (SAID.includes(attack) && !boss.line[attack as keyof typeof boss.line]) {
          fail(`${name} attacks with ${attack}, and its line does not say what that does.`);
        }
      }
      if (face.gap.least < 1 || face.gap.most < face.gap.least) {
        fail(`${name} leaves less than a second between two attacks on the bar.`);
      }
    });
  }
  for (const id of Object.keys(bossSecrets)) {
    if (!bosses.some((boss) => boss.id === id)) problems.push(`Boss secret "${id}": no such boss.`);
  }
}

/** A song has to be playable with one thumb: never two things at once, and time between them. */
function checkSong(
  { eighth, phrases }: NonNullable<BossPhaseSecret['song']>,
  { window }: SongRules,
  name: string,
  fail: (problem: string) => void,
): void {
  if (phrases.length < 2) fail(`${name} has only one line to sing.`);
  if (window.widest * 2 > eighth)
    fail(`${name} sings so fast that two notes are in reach at once.`);
  for (const { id, eighths, notes, echo = 0 } of phrases) {
    const own = notes.map(([at, long, high]) => ({ at, long, high }));
    const back = own.filter(({ at }) => at < echo).map((one) => ({ ...one, at: one.at + echo }));
    const all = [...own, ...back.map((one) => ({ ...one, long: 0 }))].sort((a, b) => a.at - b.at);
    all.forEach(({ at, long, high }, i) => {
      if (at + long + 1 > (all[i + 1]?.at ?? eighths)) {
        fail(`${name}, line "${id}": the note at ${at} runs into the next.`);
      }
      if (high < 0 || high > 6 || !Number.isInteger(high)) {
        fail(`${name}, line "${id}": no note is ${high} high.`);
      }
    });
  }
}
