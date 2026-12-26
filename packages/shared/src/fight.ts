import type { RodStats } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { waySteps } from './fightCounts.ts';
import { createFishPath, type FishPath, type PathHelp } from './fishPath.ts';
import { NO_HELP, type ReelHelp, type ReelSetup, reelSetup } from './reel.ts';

/** What the server needs to run one fight: the numbers it plays by and the fish's path. */
export interface Fight {
  setup: ReelSetup;
  path: FishPath;
}

/**
 * The fight for a hooked fish, from the same seed that decided the catch.
 * Server only: it reads how the fish fights from the secret half of the data.
 * Calling it again with the same arguments gives the same path from its
 * start, which is how the server replays a fight to check it.
 */
export function startFight(
  content: Content,
  fishId: string,
  rod: RodStats,
  seed: number,
  help: { reel: ReelHelp; path: PathHelp } = { reel: NO_HELP, path: {} },
): Fight {
  const secret = content.secrets[fishId];
  if (!secret) throw new Error(`Fish ${fishId} has no fight written`);
  const setup = reelSetup(secret.fight.stamina, rod, content.reel, help.reel);
  const ways = waySteps(secret.fight, content.fight, content.reel.stepsPerSecond, setup.fill);
  return {
    setup: ways ? { ...setup, ways } : setup,
    path: createFishPath(
      seed,
      secret.fight,
      rod.calm,
      content.fight,
      content.reel.stepsPerSecond,
      help.path,
    ),
  };
}
