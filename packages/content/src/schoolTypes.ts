/** The lessons of the castle school of Duskquill (task 5.143). The rules are in `packages/shared/src/school.ts`. */
export const LESSONS = ['signs', 'kettle', 'stars', 'unwritten'] as const;
export type LessonId = (typeof LESSONS)[number];

export interface Lesson {
  /** Saved with the player. Never change one. */
  id: LessonId;
  name: string;
  /** What the professor says it is about, over its board. */
  words: string;
  /** Who teaches it. */
  person: string;
  /** Where it begins, round the middle of its room: at a board a few steps from whoever teaches it. */
  at: { room: string; x: number; z: number; reach: number };
  /** What must have been passed or finished before it. */
  needs?: { level?: number; quest?: { id: string; from?: number } };
  rounds: number;
  /** So many wrong ones end it. It costs nothing, and begins again as often as one likes. */
  misses: number;
}

export interface SchoolRules {
  lessons: readonly Lesson[];
  signs: {
    /** Points of each sign, round by round, and seconds that it is shown for each point. */
    points: readonly number[];
    shows: number;
  };
  unwritten: { points: readonly number[]; shows: number };
  kettle: {
    pours: readonly {
      /** The colour it has to come to: from and to, of the way from cold to boiled over. */
      band: readonly [number, number];
      /** How much hotter it gets in the first second on the fire, and how much more in each one after. */
      rate: number;
      quickens: number;
      /** How much hotter it still gets once it is off. */
      coasts: number;
    }[];
  };
  stars: {
    /** Stars of each picture, round by round, and others about them. */
    points: readonly number[];
    others: number;
  };
  /** The enchanting table: where it stands in its room, and the lesson that comes first. */
  table: { room: string; x: number; z: number; reach: number; lesson: LessonId; high: LessonId };
  /** The great telescope: a picture each night, for whoever has passed the lesson in stars. */
  telescope: {
    room: string;
    x: number;
    z: number;
    reach: number;
    lesson: LessonId;
    awake: { from: number; to: number };
    rounds: number;
    /** Paid once a day: so many minutes' worth of fishing at the player's level. */
    minutes: number;
  };
  /** What comes with a lesson, the first time it is passed. */
  gift: { lesson: LessonId; relic: string };
}
