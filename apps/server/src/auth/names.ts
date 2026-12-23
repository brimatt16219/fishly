import { wordFilter } from '../chat/filter.ts';
import { BARRED_TAGS } from './tags.ts';

/** Display names: letters, numbers and underscores. */
export const NAME_SHORTEST = 3;
export const NAME_LONGEST = 16;
/** After the one free change, how long between changes. */
export const NAME_CHANGE_DAYS = 30;

/** Why a name was refused, for the page to explain. */
export type NameProblem = 'length' | 'characters' | 'rude' | 'reserved' | 'taken';

/** Words a name may not contain, so nobody passes for staff or the game. */
const RESERVED = ['admin', 'moderator', 'fishly', 'staff', 'official', 'support', 'system'];

/**
 * Whether a display name may be used, before asking if it is free. Names pass
 * the word filter chat uses, and may not pass
 * for staff.
 */
export function checkName(name: string): NameProblem | undefined {
  if (name.length < NAME_SHORTEST || name.length > NAME_LONGEST) return 'length';
  if (!/^[A-Za-z0-9_]+$/.test(name)) return 'characters';
  // Underscores may split words, or hide one ("sh_it"): try both readings.
  const readings = [name, name.replaceAll('_', ' '), name.replaceAll('_', '')];
  if (readings.some((reading) => wordFilter.hasMatch(reading))) return 'rude';
  const plain = name.toLowerCase().replaceAll('_', '');
  if (RESERVED.some((word) => plain.includes(word))) return 'reserved';
  return undefined;
}

/**
 * When a player may next change their name: straight away while the free
 * change is unused, else NAME_CHANGE_DAYS after the last change.
 */
export function nextNameChange(lastChangedAt: Date | null): Date | undefined {
  if (lastChangedAt === null) return undefined;
  return new Date(lastChangedAt.getTime() + NAME_CHANGE_DAYS * 24 * 60 * 60 * 1000);
}

/** The youngest a player may be. */
export const YOUNGEST = 13;

/**
 * Whole years between a birth date and a day, both as YYYY-MM-DD. Gives
 * undefined for a date that is not a real one, or is after the day.
 */
export function ageOn(birthDate: string, today: string): number | undefined {
  const born = readDate(birthDate);
  const now = readDate(today);
  if (!born || !now) return undefined;
  if (born.year < 1900) return undefined;
  let age = now.year - born.year;
  if (now.month < born.month || (now.month === born.month && now.day < born.day)) age -= 1;
  return age < 0 ? undefined : age;
}

function readDate(text: string): { year: number; month: number; day: number } | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return undefined;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return undefined;
  }
  return { year, month, day };
}

/**
 * Whether a guild may have a name of the right shape: the words in it go
 * through the same filter as a player's name, as they stand and with the
 * spaces taken out, so that one word cannot be hidden in two.
 */
export function checkGuildName(name: string): 'rude' | 'reserved' | undefined {
  const joined = name.replaceAll(' ', '');
  if ([name, joined].some((reading) => wordFilter.hasMatch(reading))) return 'rude';
  const plain = joined.toLowerCase();
  if (RESERVED.some((word) => plain.includes(word))) return 'reserved';
  // Each word that is on the list of tags is rude by itself, too.
  return name.split(' ').some((word) => word.length > 2 && BARRED_TAGS.has(word.toUpperCase()))
    ? 'rude'
    : undefined;
}

/** Whether a guild may have a tag of the right shape. */
export function checkTag(tag: string): 'rude' | undefined {
  return BARRED_TAGS.has(tag) || wordFilter.hasMatch(tag) ? 'rude' : undefined;
}
