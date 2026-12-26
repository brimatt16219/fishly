/**
 * Two pages of the book about the player (task 5.62): the rods, and their own numbers. Neither
 * asks for anything new: the rods are what the bag says, and the numbers are the book's own
 * entries and what the room adds up of what it keeps.
 */

import { AREAS, FISH, RODS, type Rod } from '@fishly/content';
import type { BookEntry, BookNumbers, RodRecord } from '@fishly/shared';
import { formatWeight } from '../fishing/format';
import { landedWords } from './gear';
import { rodSource } from './rodBook';

export interface RodsHeld {
  owned: readonly string[];
  landedWith: Readonly<Record<string, RodRecord>>;
}

const line = (words: string, className?: string): HTMLParagraphElement => {
  const element = document.createElement('p');
  element.textContent = words;
  if (className) element.className = className;
  return element;
};

/** The rods worth a line: none that is sold where nobody has told of the place, unless owned. */
const shownRods = (held: RodsHeld, untold: readonly string[]): Rod[] =>
  RODS.filter(
    (rod) => held.owned.includes(rod.id) || !(rod.soldIn && untold.includes(rod.soldIn)),
  ).sort((a, b) => a.level - b.level || a.price - b.price);

/** Runs `draw` once the element is near enough to be seen: there are many rods. */
function whenSeen(element: HTMLElement, draw: () => void): void {
  if (typeof IntersectionObserver === 'undefined') {
    draw();
    return;
  }
  const watch = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    watch.disconnect();
    draw();
  });
  watch.observe(element);
}

export function rodRows(
  held: RodsHeld,
  untold: readonly string[],
  picture: (id: string) => HTMLElement,
): { line: string; rows: HTMLElement[] } {
  const rods = shownRods(held, untold);
  const rows = rods.map((rod) => {
    const owned = held.owned.includes(rod.id);
    const row = document.createElement('div');
    row.className = owned ? 'book-rod' : 'book-rod unowned';
    const art = document.createElement('div');
    art.className = 'art';
    whenSeen(art, () => art.append(picture(rod.id)));
    const words = document.createElement('div');
    words.className = 'words';
    const record = held.landedWith[rod.id];
    words.append(
      line(rod.name, 'name'),
      line(rodSource(rod), 'label'),
      ...(record ? [line(landedWords(record))] : owned ? [line('Nothing landed on it yet')] : []),
    );
    row.setAttribute('aria-label', `${rod.name}, ${owned ? 'yours' : 'not yet yours'}`);
    row.setAttribute('role', 'group');
    row.append(art, words);
    return row;
  });
  const have = rods.filter((rod) => held.owned.includes(rod.id)).length;
  return { line: `${have} of ${rods.length} rods`, rows };
}

/** Each number with its name, from the book's entries and from what the room counted. */
export function numberLines(
  entries: readonly BookEntry[],
  numbers: BookNumbers,
  rods: number,
): [name: string, value: string][] {
  const count = (value: number): string => value.toLocaleString('en-GB');
  const landed = entries.reduce((sum, entry) => sum + entry.catches, 0);
  const heaviest = [...entries].sort((a, b) => b.heaviestGrams - a.heaviestGrams)[0];
  const its = FISH.find(({ id }) => id === heaviest?.fishId);
  const where = AREAS.find(({ id }) => id === its?.area)?.name;
  const kinds = (of: (entry: BookEntry) => boolean): string => count(entries.filter(of).length);
  return [
    ['Fish landed', count(landed)],
    ['Got away', count(numbers.lost)],
    ['Longest run of clean catches', count(numbers.cleanRun)],
    ['Kinds of fish caught', count(entries.length)],
    [
      'The heaviest',
      heaviest && its
        ? `${its.name}, ${formatWeight(heaviest.heaviestGrams)}${where ? `, ${where}` : ''}`
        : 'Nothing yet',
    ],
    ['Kinds caught Giant', kinds((entry) => entry.giant)],
    ['Kinds caught Tiny', kinds((entry) => entry.tiny)],
    ['Kinds caught Shiny', kinds((entry) => entry.shiny)],
    ['Kinds caught Blessed', kinds((entry) => entry.blessed)],
    ['Different coats seen', count(new Set(entries.flatMap((entry) => entry.coats)).size)],
    ['Rods owned', count(rods)],
    ['Places landed on', count(numbers.places)],
    ['Quests finished', count(numbers.quests)],
    ['Chests dug up', count(numbers.chests)],
    ['Great fights won', count(numbers.bossWins)],
    ['Firsts', count(numbers.firsts)],
  ];
}

export function numberRows(
  entries: readonly BookEntry[],
  numbers: BookNumbers,
  rods: number,
): HTMLElement[] {
  return numberLines(entries, numbers, rods).map(([name, value]) => {
    const row = document.createElement('div');
    row.className = 'number';
    row.append(line(name, 'label'), line(value));
    return row;
  });
}
