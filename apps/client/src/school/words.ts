import { DUSKQUILL_RULES } from '@fishly/content';
import type { LessonKind, SchoolProblem } from '@fishly/shared';

/** What the page says about the lessons of the castle school. */
export const SCHOOL_PROBLEMS: Readonly<Record<SchoolProblem, string>> = {
  away: 'Stand closer.',
  level: 'You are not far enough for that lesson yet.',
  quest: 'That lesson is not open to you yet.',
  lesson: 'Pass the lesson in stars first.',
  asleep: 'By day it shows you only how bright the day is. Come back at dusk.',
  busy: 'Bring your line in first.',
  today: 'You have joined up tonight already.',
};

export const lessonName = (lesson: LessonKind): string =>
  lesson === 'telescope'
    ? 'The great telescope'
    : (DUSKQUILL_RULES.school.lessons.find(({ id }) => id === lesson)?.name ?? '');

export const lessonWords = (lesson: LessonKind): string =>
  lesson === 'telescope'
    ? 'Tonight has pictures of its own. Join them up as they stand in the book.'
    : (DUSKQUILL_RULES.school.lessons.find(({ id }) => id === lesson)?.words ?? '');

/** What a passed lesson opens, said once. */
export const OPENS: Readonly<Record<LessonKind, string>> = {
  signs: 'The enchanting table is open to you now, by day and by night.',
  kettle: 'You may brew in the Stillroom now.',
  stars: 'The great telescope is open to you now, from dusk to dawn.',
  unwritten: 'The table takes an Unwritten Relic from you now. Here is one to begin with.',
  telescope: 'A good night. It has something for you, once a day.',
};
export const OVER = 'Three wrong. That is all it was. Take a breath, and begin again.';
