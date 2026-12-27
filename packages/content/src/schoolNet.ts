/**
 * A whole school in the net (task 5.121). Whoever owns a net may throw it by hand over a school
 * they see near them, from the shore or a boat that lies still, and has all of it: one kind,
 * Common or Uncommon, as many as swim there and the bag has room for. The room chooses the kind
 * as a cast beside them would, once the net is in. Then the net has to dry.
 */
export interface SchoolNetRules {
  /** How near the fish one stands, in metres. */
  reach: number;
  /** Fewer than this are no school. */
  least: number;
  /** Seconds until the net is dry. It dries on while its player is away. */
  dries: number;
  /** Seconds it is held up, full. */
  held: number;
}

export const SCHOOL_NET: SchoolNetRules = { reach: 6, least: 3, dries: 900, held: 5 };
