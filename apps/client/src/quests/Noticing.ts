import {
  FISH,
  GUESTS,
  RARITIES,
  type Say,
  TOPICS,
  type Topics,
  type Townsperson,
  TRAVELS,
} from '@fishly/content';
import { inWords, isTime, type Known, type Noticed, type Spoken, whatToSay } from '@fishly/shared';

/** What somebody may say when the time is right, with the one line for after a quest and what they have heard of travellers and guests among them. */
export function saysOf({ id, after, says = [] }: Townsperson): readonly Say[] {
  const heard = [...TRAVELS.heard, ...GUESTS.heard].flatMap(({ person, fish, line }): Say[] =>
    person === id ? [{ when: { traveller: fish }, line }] : [],
  );
  const own = heard.length > 0 ? [...says, ...heard] : says;
  return after ? [{ when: { done: after.quest }, line: after.line }, ...own] : own;
}

export interface NoticingOptions {
  /** What there is to notice at this moment, by what the page has been told anyway. */
  now: () => Noticed;
  /** How long ago they last talked to the player. */
  known: (person: string) => Known;
  /** Which of the game's days it is, counted from any one of them. */
  day?: () => number;
}

/** A line as it is said, its numbers filled in, and the say it comes from. */
export interface Remark {
  words: string;
  say: Say;
}

/**
 * Picks what people say of what they notice, and remembers for this visit what
 * they have said, so that nobody says the same thing twice running.
 */
export class Noticing {
  private readonly said: Record<Spoken, Map<string, Say[]>> = { greet: new Map(), line: new Map() };
  /** The day on which each of those last spoke who do it once a day. */
  private readonly spoke = new Map<string, number>();
  private readonly facts = { fish: FISH, rarities: RARITIES };
  private readonly lists = new Map<string, readonly Say[]>();

  constructor(private readonly options: NoticingOptions) {}

  /** The one line that somebody says in a day, or how they look at one after it (`Townsperson.daily`). */
  today(person: Townsperson): string {
    const { id, lines, daily = '' } = person;
    const day = this.options.day?.() ?? 0;
    if (this.spoke.get(id) === day) return daily;
    this.spoke.set(id, day);
    return this.line(person)?.words ?? lines[day % lines.length] ?? daily;
  }

  /** What goes in the bubble over their head: a remark, or their usual greeting. */
  greeting(person: Townsperson): string {
    return this.remark(person, 'greet')?.words ?? person.greeting;
  }

  /**
   * What they begin a talk with, if there is anything to remark on. A question
   * waits for a talk with nothing else in it. A stranger is told who they are
   * first, and hears only what is meant for one.
   */
  line(person: Townsperson, mayAsk = true): Remark | undefined {
    const isKnown = this.isKnown(person);
    return this.remark(
      person,
      'line',
      ({ when, replies }) => (mayAsk || !replies) && (isKnown || when.met === 'first'),
    );
  }

  /** What they may be asked about now, if they are somebody to ask. */
  topics({ id }: Townsperson): Topics | undefined {
    const own = TOPICS.find(({ person }) => person === id);
    if (!own) return undefined;
    const now = this.options.now();
    const known = this.options.known(id);
    const topics = own.topics.filter(({ when }) => !when || isTime(when, now, known, this.facts));
    return { ...own, topics };
  }

  /** Whether they have talked before. */
  isKnown(person: Townsperson): boolean {
    return this.options.known(person.id).days !== undefined;
  }

  private remark(
    person: Townsperson,
    part: Spoken,
    fits: (say: Say) => boolean = () => true,
  ): Remark | undefined {
    let says = this.lists.get(person.id);
    if (!says) {
      says = saysOf(person);
      this.lists.set(person.id, says);
    }
    const open = says.filter(fits);
    if (open.length === 0) return undefined;
    const now = this.options.now();
    const said = this.said[part].get(person.id) ?? [];
    const say = whatToSay(open, part, now, this.options.known(person.id), this.facts, said);
    const words = say?.[part];
    if (!say || words === undefined) return undefined;
    // Said before, so all that hold have been: they begin again after this one.
    this.said[part].set(person.id, said.includes(say) ? [say] : [...said, say]);
    return { words: inWords(words, say.when, now), say };
  }
}
