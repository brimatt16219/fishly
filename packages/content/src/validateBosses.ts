import { MARK_KINDS } from './bossTypes.ts';
import type { Content } from './types.ts';

/** Seconds to see a mark, choose a way and press, on a slow connection too. */
const TO_REACT = 0.8;
/** Metres somebody in the middle of a mark has to go to be out of it. */
const wayOut = (kind: string, size: number): number =>
  kind === 'circle' ? size + 0.25 : kind === 'band' ? size : size / 2 + 0.25;

/** Checks the great bosses, above all that every strike can be walked out of in time. */
export function checkBosses(content: Content, problems: string[]): void {
  const { bosses, bossSecrets, areas, variants, rods, fight, maps, world, parts, recipes } =
    content;
  for (const boss of bosses) {
    const fail = (words: string): void => {
      problems.push(`Boss "${boss.id}": ${words}`);
    };
    if (!areas.some(({ id }) => id === boss.area)) fail(`its area ${boss.area} does not exist.`);
    if (!variants.coats.some(({ id }) => id === boss.coat)) {
      fail(`its coat ${boss.coat} does not exist.`);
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
    const { arena, marks, seconds, prizes } = boss;
    if (!maps.some(({ ways }) => ways?.some(({ id }) => id === arena.gate))) {
      fail(`no map has its gate, ${arena.gate}.`);
    }
    if (!(arena.inner < arena.outer)) fail('its ring has no width.');
    for (const kind of MARK_KINDS) {
      const { size, warning } = marks[kind];
      // What is not to be stood in is walked out of; a grasp is run from to the nearest light.
      const far = kind === 'grasp' ? 9.3 : kind === 'tail' ? 5 : wayOut(kind, size);
      const reach = world.walkSpeed * (warning - TO_REACT);
      if (warning < 1.2) fail(`a ${kind} shows for ${warning} s, under the least of 1.2 s.`);
      if (reach + 1e-9 < far) {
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
      if (face.behaviours.some((behaviour) => !fight.moves[behaviour] || behaviour === 'leaper')) {
        fail(`${name} moves in a way that is not built for a boss.`);
      }
      if (face.waves.length === 0 || face.attacks.length === 0) fail(`${name} never attacks.`);
      if (face.gap.least < 1 || face.gap.most < face.gap.least) {
        fail(`${name} leaves less than a second between two attacks on the bar.`);
      }
    });
  }
  for (const id of Object.keys(bossSecrets)) {
    if (!bosses.some((boss) => boss.id === id)) problems.push(`Boss secret "${id}": no such boss.`);
  }
}
