import { LEVEL } from './shape.ts';

/** Where the copper forks are set (`jar.ts`), round the middle of the isles, and the jar in the harbour. */
export const FORK_POSTS = [
  { id: 'wall', x: -48.2, z: 171, y: LEVEL.town },
  { id: 'low-step', x: -150.4, z: 116.4, y: LEVEL.one },
  { id: 'high-isle', x: -167.2, z: -5, y: LEVEL.three },
  { id: 'market-west', x: -122.6, z: -110.6, y: LEVEL.five },
  { id: 'market-east', x: -65.8, z: -111, y: LEVEL.three },
] as const;
export const GREAT_JAR = { x: -7, z: 139.4, y: LEVEL.town } as const;

type Row = [string, number, number, number, number];
/** The posts that stand on one part of the isles. */
export const postsOn = (...ids: readonly string[]): Row[] =>
  FORK_POSTS.filter(({ id }) => ids.includes(id)).map(({ x, y, z }) => ['fork-post', x, y, z, 0]);
