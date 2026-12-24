import {
  FISH,
  JOBS,
  type JobTag,
  POST,
  type Present,
  ROUND,
  TOWNS,
  TOWNSFOLK,
} from '@fishly/content';
import { type HungJob, type Job, type LetterView, newRound, parcelsOf } from '@fishly/shared';
import { PostSide } from '../post/PostSide';

/** The mailbox and a board of jobs for the tour of the windows, with the longest words there are. */

const longest = <T>(all: readonly T[], words: (one: T) => string): T | undefined =>
  [...all].sort((a, b) => words(b).length - words(a).length)[0];

function aboutOf({ ask }: JobTag): string | null {
  switch (ask.by) {
    case 'catch':
      if (ask.waters) return `${ask.area}/${longest(ask.waters, (one) => one)}`;
      return ask.fish ? (longest(ask.fish, (one) => one) ?? null) : null;
    case 'bring':
      return longest(ask.fish, (id) => FISH.find((one) => one.id === id)?.name ?? '') ?? null;
    case 'meet':
      return (
        longest(ask.people, (id) => TOWNSFOLK.people.find((one) => one.id === id)?.name ?? '') ??
        null
      );
    case 'carry':
      return 'frostspire-reach';
    default:
      return null;
  }
}

const jobOf = (town: Job['town'], tag: JobTag, slot: number): Job => ({
  day: 20_811,
  town,
  slot,
  tag: tag.id,
  about: aboutOf(tag),
  goal: 'count' in tag.ask ? tag.ask.count : 1,
  count: slot % 3 === 0 && 'count' in tag.ask ? tag.ask.count : 0,
  coins: 12_350,
  xp: 14_900,
});

const byLength = (tags: readonly JobTag[]): JobTag[] =>
  [...tags].sort((a, b) => b.words.length + b.note.length - a.words.length - a.note.length);

const PRESENTS: readonly Present[] = [
  { give: 'coins', coins: 100_000 },
  { give: 'bait', id: 'lugworm', count: 100 },
  { give: 'look', id: 'postcap' },
  { give: 'fish', id: 'dock-sprat', grams: 123_456, size: 'giant', shiny: true, coat: 'mossback' },
];

const LETTERS: readonly LetterView[] = [
  { id: 4, title: 'W'.repeat(POST.most.title), at: Date.now(), opened: false, until: Date.now() },
  {
    id: 3,
    title: 'Sorry about the storm',
    at: Date.now(),
    opened: true,
    taken: false,
    lines: [...POST.welcome.lines, `${'Long words. '.repeat(30)}`],
    presents: PRESENTS,
  },
  { id: 2, title: 'A word', at: Date.now(), opened: true, taken: true, lines: ['Hello.'] },
];

export function makePost(
  isFull: boolean,
  options: { level: number; coins: number; name: string; picture: () => HTMLElement },
): PostSide {
  const post: PostSide = new PostSide({
    askJobs: ({ type }) => {
      if (type !== 'look') return;
      const jobs = byLength(JOBS.tags['frostspire-reach'])
        .slice(0, 8)
        .map((tag, slot): HungJob => {
          const job = jobOf('frostspire-reach', tag, slot);
          if (slot === 5) return { ...job, state: 'taken' };
          return slot > 5 ? { ...job, lacks: { lacks: 'heatproof' } } : job;
        });
      post.hearJobs({ type: 'board', at: 'frostspire-reach', jobs });
    },
    askPost: ({ type }) => {
      if (type === 'look') post.hearPost({ type: 'letters', letters: isFull ? [...LETTERS] : [] });
    },
    askRound: ({ type }) => {
      if (type !== 'look') return;
      const week = 2_973;
      const [one, two] = parcelsOf({ round: ROUND, towns: TOWNS }, week);
      const here = one && { ...one, to: 'frostspire-reach' as const };
      const hands = isFull && here && two ? [here, two] : [];
      post.hearRound({ type: 'round', week, ...newRound(), hands });
    },
    visited: () => TOWNS.map(({ id }) => id),
    level: () => options.level,
    coins: () => options.coins,
    name: () => options.name,
    picture: options.picture,
    mayOpen: () => true,
    say: () => undefined,
    sound: () => undefined,
    waits: () => undefined,
    changed: () => undefined,
  });
  if (isFull) {
    post.hearJobs({
      type: 'mine',
      jobs: byLength(Object.values(JOBS.tags).flat())
        .slice(0, JOBS.hands)
        .map((tag, slot) => {
          const [town = 'lanternquay'] = Object.entries(JOBS.tags).flatMap(([id, tags]) =>
            tags.includes(tag) ? [id as keyof typeof JOBS.tags] : [],
          );
          return jobOf(town, tag, slot);
        }),
      favours: byLength(JOBS.asked)
        .slice(0, JOBS.favours.wait)
        .map((tag, slot) => jobOf('favour', tag, slot)),
    });
  }
  return post;
}
