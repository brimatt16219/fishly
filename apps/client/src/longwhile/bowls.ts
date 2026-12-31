/** Seconds in which the highest bowl of the great water clock fills. Each one below it takes two of the one above. */
export const FILLS = 9;
/** Seconds that a bowl takes to tip and come back, and from one bowl to the next. */
const TIPS = 1.8;
const LATER = 1.3;
/** Seconds in which a bowl takes up what is poured into it. */
const TAKES = 0.8;

export interface BowlNow {
  /** From 0 to 1. */
  full: number;
  /** How far it is tipped, from 0 to 1. */
  leans: number;
  pours: boolean;
}

const step = (from: number, to: number, at: number): number =>
  Math.min(1, Math.max(0, (at - from) / (to - from)));

/** How a bowl stands, by the room's clock: the highest is number 0 and fills by itself, each other in two halves. */
export function bowlAt(clock: number, bowl: number): BowlNow {
  const takes = FILLS * 2 ** bowl;
  const since = (((clock - bowl * LATER) % takes) + takes) % takes;
  if (since < TIPS) {
    const leans = Math.sin((since / TIPS) * Math.PI);
    return {
      full: 1 - step(0.2, TIPS / 2, since),
      leans,
      pours: since > 0.35 && since < TIPS * 0.7,
    };
  }
  if (bowl === 0) return { full: step(TIPS, takes, since), leans: 0, pours: false };
  const halves =
    step(takes / 2 - TAKES, takes / 2, since) + step(takes - TAKES, takes - 0.05, since);
  return { full: halves / 2, leans: 0, pours: false };
}
