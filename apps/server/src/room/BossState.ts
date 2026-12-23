import { type SchemaType, schema, t } from '@colyseus/schema';
import type { BossStage } from '@fishly/shared';

/** Where a great boss is in its life: asleep, called and on its way up, or in the fight. */
export type BossMood = 'asleep' | 'called' | BossStage;

/** Somebody in the fight, as all see them. */
export const BossFighterState = schema(
  {
    /** The flames of their lantern: hits they can still take. */
    flames: t.uint8().default(0),
    /** They have a line on it. */
    line: t.boolean().default(false),
    /** They lie where they fell. */
    down: t.boolean().default(false),
  },
  'BossFighterState',
);
export type BossFighterState = SchemaType<typeof BossFighterState>;

/** A great boss, as every player in the room sees it alike. */
export const BossState = schema(
  {
    mood: t.string<BossMood>().default('asleep'),
    /** Whole seconds this has lasted, for a page that joins in the middle of it. */
    since: t.uint16().default(0),
    /** Whole seconds until it comes up, or in a fight until it sinks. */
    left: t.uint16().default(0),
    /** How full the meter is that wakes it, from 0 to 1. */
    stir: t.float32().default(0),
    /** Which of its faces is in front, and what is left of that one, from 1 to 0. */
    phase: t.uint8().default(0),
    strength: t.float32().default(1),
    /** The way it faces, and the turns on the line so far. */
    facing: t.float32().default(0),
    turn: t.uint16().default(0),
    /** Everybody in the fight, by their id in the room. */
    fighters: t.map(BossFighterState),
  },
  'BossState',
);
export type BossState = SchemaType<typeof BossState>;
