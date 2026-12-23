import { ARCHES, BOATS } from '@fishly/content';
import { type CourseMark, courseMark, courseTime } from '@fishly/shared';

/** The words of the course through the Whistling Arches: the goal line, the end of a run, and the slate. */

const WAYS = { '-1': 'north', '1': 'south' } as const;

/** What the goal line says while a run is on, with the seconds so far. */
export function gateLine(next: number, seconds: number): string {
  const gate = ARCHES.course[next];
  const arch = gate && ARCHES.arches[gate.arch];
  if (!gate || !arch) return '';
  return `${seconds.toFixed(1)}  ${WAYS[gate.way]} under the ${arch.name}`;
}

const MARK_WORDS: Readonly<Record<CourseMark, string>> = {
  fair: 'A fair time for this boat.',
  swift: 'A swift time for this boat.',
};

/** The lines of the banner at the end of a run. */
export function finishLines(
  boat: string,
  milliseconds: number,
  mark: CourseMark | undefined,
  before: number | undefined,
): string[] {
  const times = ARCHES.times[boat];
  const beats =
    before === undefined
      ? 'Your first time in this boat.'
      : milliseconds < before
        ? `Your best. It was ${courseTime(before)}.`
        : `Your best is ${courseTime(before)}.`;
  const next = mark === 'swift' || !times ? undefined : mark ? times.swift : times.fair;
  const word = mark === 'fair' ? 'Swift' : 'Fair';
  return [
    ...(mark ? [MARK_WORDS[mark]] : []),
    beats,
    ...(next === undefined ? [] : [`${word} is ${next.toFixed(1)} or less.`]),
  ];
}

/** What the slate says, a line for each boat the player owns or has sailed it in. */
export function slateLines(
  owned: readonly string[],
  bests: Readonly<Record<string, number>>,
): string[] {
  const rows = BOATS.filter(({ id }) => owned.includes(id) || bests[id] !== undefined).flatMap(
    ({ id, name }) => {
      const times = ARCHES.times[id];
      if (!times) return [];
      const best = bests[id];
      const mark = best === undefined ? undefined : courseMark(times, best / 1000);
      const yours = best === undefined ? 'no time yet' : `yours ${courseTime(best)}`;
      return `${name}: fair ${times.fair.toFixed(1)}, swift ${times.swift.toFixed(1)}, ${yours}${mark ? ` (${mark})` : ''}.`;
    },
  );
  return [
    'North under the small arch, south under the middle, north under the great one. Then turn, and home the same way.',
    ...(rows.length > 0
      ? rows
      : ['Any boat may try it. Hattie sells them at the boat dock on Lanternquay.']),
  ];
}
