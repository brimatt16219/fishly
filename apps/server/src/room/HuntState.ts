import { type SchemaType, schema, t } from '@colyseus/schema';
import type { HuntMood } from '@fishly/shared';

/**
 * A great fish that has come by, or is about to, as every player in the room
 * sees it alike. It never says which one: pages near it are told
 * (`HuntMessage`), and what each player lands comes to them alone.
 */
export const HuntState = schema(
  {
    /** Its news, for the whole sea: where, and never what. */
    says: t.string().default(''),
    mood: t.string<HuntMood>().default('coming'),
    /** Whole seconds this has lasted, for a page that joins in the middle of it. */
    since: t.uint16().default(0),
    /** Whole seconds until it comes, or until it goes. */
    left: t.uint16().default(0),
    /** Where it is, now and then, for the chart and the arrows. */
    x: t.float32().default(0),
    z: t.float32().default(0),
    /** Metres along its way when this was written, and how fast it goes on from there. */
    along: t.float32().default(0),
    speed: t.float32().default(0),
    /** What is left of its strength, from 1 to 0. */
    strength: t.float32().default(1),
    /** Lines on it now. */
    lines: t.uint8().default(0),
    /** Lights at first, or bells that are off. */
    count: t.uint8().default(0),
    /** The lights off the chain, by their place in it. */
    taken: t.array('uint8'),
    /** Metres along its way of the next place where it comes up, or 0. */
    next: t.float32().default(0),
  },
  'HuntState',
);
export type HuntState = SchemaType<typeof HuntState>;
