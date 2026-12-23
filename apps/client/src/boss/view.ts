import type { BossStage } from '@fishly/shared';

/** What the serpent is about, for the page: asleep, on its way, or a stage of the fight. */
export type SerpentMood = 'asleep' | 'called' | BossStage;

/** A great boss in the room's shared state. */
export interface BossView {
  mood: SerpentMood;
  since: number;
  left: number;
  stir: number;
  phase: number;
  strength: number;
  facing: number;
  turn: number;
  fighters: Map<string, { flames: number; line: boolean; down: boolean }>;
}
