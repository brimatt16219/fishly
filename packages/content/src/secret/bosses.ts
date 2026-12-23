import type { BossSecret } from '../bossTypes.ts';

/**
 * How each boss fights, by its id. Server only. `pnpm boss` plays whole fights
 * by these with stand-in players. The tempo is by far the most touchy number:
 * 0.1 more is felt at once, and with 0.2 more a slow player alone never wins.
 */
export const BOSS_SECRETS: Readonly<Record<string, BossSecret>> = {
  ithmere: {
    phases: [
      {
        tempo: 0.6,
        behaviours: ['drifter', 'circler'],
        pullSeconds: 61,
        attacks: ['whirl'],
        gap: { least: 2.2, most: 3.6 },
        waves: ['wells', 'feet'],
        count: 4,
        every: 2.8,
        together: 1,
      },
      {
        tempo: 0.55,
        behaviours: ['darter', 'diver'],
        pullSeconds: 61,
        attacks: ['beam'],
        gap: { least: 2.6, most: 3.8 },
        waves: ['fan', 'star', 'march'],
        count: 5,
        every: 2.8,
        together: 1,
      },
      {
        tempo: 0.55,
        behaviours: ['feinter', 'thrasher'],
        pullSeconds: 61,
        attacks: ['hands'],
        gap: { least: 1.6, most: 2.6 },
        waves: ['reach', 'grasp'],
        count: 4,
        every: 3.4,
        together: 1,
      },
      {
        tempo: 0.65,
        behaviours: ['drifter', 'darter', 'circler', 'sulker'],
        pullSeconds: 70,
        attacks: ['whirl', 'beam', 'hands'],
        gap: { least: 1.8, most: 2.8 },
        waves: ['feet', 'fan', 'reach', 'grasp'],
        count: 5,
        every: 3.2,
        together: 2,
      },
    ],
    alone: 0.8,
    eachMore: 0.65,
    hookedSeconds: 45,
    firstStrike: 2.5,
    dazed: 3,
    helped: { pulling: 12, there: 60 },
    stir: { catches: 200, eachMore: 120, countedSeconds: 300 },
  },
};
