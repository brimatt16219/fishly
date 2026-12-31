import { DUSKQUILL_RULES, RARITIES } from '@fishly/content';
import type { LessonKind, SchoolProblem, StarTip } from '@fishly/shared';
import { HOURS, SKIES } from '../tackle/jobWords';
import { placeWords } from '../ui/gear';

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
  signs:
    'The enchanting table is open to you now, by day and by night. And you know a small spell: it is among your emotes.',
  kettle:
    'Bartholomew lets you brew at his kettles now. And you know a small spell: it is among your emotes.',
  stars:
    'The great telescope is open to you now, from dusk to dawn. And you know a small spell: it is among your emotes.',
  unwritten: 'The table takes an Unwritten Relic from you now. Here is one to begin with.',
  telescope: 'A good night. It has something for you, once a day.',
};
export const OVER = 'Three wrong. That is all it was. Take a breath, and begin again.';

/** What the stars know of a rare fish. They never say which one. */
export function tipWords({ area, rarity, time, weather }: StarTip): string {
  const when = [
    ...(time ? [time.map((one) => HOURS[one]).join(' or ')] : []),
    ...(weather ? [`in ${weather.map((one) => SKIES[one]).join(' or ')}`] : []),
  ].join(' and ');
  return `And the stars say: something ${RARITIES.find(({ id }) => id === rarity)?.name ?? rarity} bites best ${when}, ${placeWords(area)}.`;
}
