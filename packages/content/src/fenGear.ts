import type { Part } from './gearTypes.ts';

/**
 * READY, AND WAITING FOR MISTMERE FEN. Everything of the gear that needs the Fen's fish,
 * page or boss. It is written, and a test keeps it sound against stand-ins for them;
 * each list goes into the game's own list by one of the two switches here and nothing
 * else has to change.
 *
 * `FEN_OPEN` waits for the Fen's 17 fish under the ids in
 * `docs/research/mistmere-fen-plan.md`, section 3 (task 3.3). `BOSS_OPEN` waits for
 * Ithmere (tasks 3.6 and 3.7), who gives the Mask Shards.
 */
export const FEN_OPEN: boolean = false;
export const BOSS_OPEN: boolean = false;

export const BOSS_PARTS: readonly Part[] = [
  {
    id: 'mask-shard',
    name: 'Mask Shard',
    description: 'A piece of a painted face. The eye still follows you.',
    area: 'mistmere-fen',
    worth: 0,
    from: { by: 'boss', boss: 'ithmere', count: 2 },
  },
];

export const FEN_PARTS: readonly Part[] = [
  {
    id: 'singing-reed',
    name: 'Singing Reed',
    description: 'It hums one note, the same one, for ever.',
    area: 'mistmere-fen',
    worth: 320,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'lamp-paper',
    name: 'Lamp Paper',
    description: 'Wet for a hundred years and not yet torn.',
    area: 'mistmere-fen',
    worth: 320,
    from: { by: 'area', every: 18 },
  },
  {
    id: 'rusted-latch',
    name: 'Rusted Latch',
    description: 'From the door of a house that is under the water now.',
    area: 'mistmere-fen',
    worth: 200,
    from: { by: 'species', fish: ['latchkey-tadpole', 'knockernose', 'doormat-sole'], every: 4 },
  },
  {
    id: 'spirit-wax',
    name: 'Spirit Wax',
    description: 'It drips upward. Keep the lid on.',
    area: 'mistmere-fen',
    worth: 130,
    from: { by: 'species', fish: ['hushabye', 'bellpull-gourami', 'staybehind'], every: 2 },
  },
  {
    id: 'drowned-silver',
    name: 'Drowned Silver',
    description: 'Spoons, mostly. The spirits do not need them.',
    area: 'mistmere-fen',
    worth: 2_700,
    from: { by: 'area', every: 150 },
  },
  ...(BOSS_OPEN ? BOSS_PARTS : []),
];
