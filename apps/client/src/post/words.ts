import {
  AQUARIUM,
  AREAS,
  BAITS,
  BOBBERS,
  FISH,
  JOBS,
  LOOKS,
  PARTS,
  type Present,
  RELICS,
  SEA,
  TOWNS,
  TOWNSFOLK,
  VARIANTS,
} from '@fishly/content';
import {
  FAVOUR,
  type Job,
  type JobLack,
  type JobProblem,
  type LetterView,
  type PostProblem,
  tagOf,
} from '@fishly/shared';

/** What the page says of the boards of jobs, of favours and of letters. */

const number = (count: number): string => count.toLocaleString('en-GB');
const townName = (id: string): string => SEA.places.find((one) => one.id === id)?.name ?? id;
const personName = (id: string): string =>
  TOWNSFOLK.people.find((one) => one.id === id)?.name ?? id;

/** What the day drew for a job, in words. */
function aboutWords(job: Pick<Job, 'about' | 'goal'>): string {
  const { about } = job;
  if (about === null) return '';
  const [area, habitat] = about.split('/');
  if (habitat !== undefined) {
    const name = AREAS.find(({ id }) => id === area)?.habitats.find(({ id }) => id === habitat);
    const words = name?.name ?? habitat;
    return /^(the|under|a|beside|between) /i.test(words)
      ? words.charAt(0).toLowerCase() + words.slice(1)
      : `the ${words}`;
  }
  const fish = FISH.find(({ id }) => id === about);
  if (fish) return fish.name;
  return TOWNS.some(({ id }) => id === about) ? townName(about) : personName(about);
}

/** A tag that has left the game, which is only in an old hand. */
const GONE = 'A tag that nobody can read any more';

/** Such as "Land 10 fish from the Harbour". Away from its town, "here" is said by name. */
export function jobWords(job: Pick<Job, 'town' | 'tag' | 'about' | 'goal'>, at?: string): string {
  const tag = tagOf(JOBS, job);
  if (!tag) return GONE;
  const words = tag.words
    .replace('{n}', number(job.goal))
    .replace('{x}', aboutWords(job))
    // A water called "In the Lee" is fished in, not from.
    .replace(/from the (In|On|At|By) /, (_, word: string) => `${word.toLowerCase()} `);
  if (at === job.town || job.town === FAVOUR) return words;
  const town = townName(job.town);
  return words.replace(/ here\b/, ` at ${town}`).replace('of these waters', `of ${town}`);
}

/** What is scribbled under it, and by whom. A favour is signed by whoever asks. */
export function noteWords(job: Pick<Job, 'town' | 'tag'>): string {
  const tag = tagOf(JOBS, job);
  if (!tag) return '';
  const who = 'person' in tag ? personName(tag.person) : tag.who;
  return `"${tag.note}" ${who}`;
}

export const askerOf = (job: Pick<Job, 'town' | 'tag'>): string => {
  const tag = tagOf(JOBS, job);
  return tag && 'person' in tag ? personName(tag.person) : townName(job.town);
};

export const payWords = ({ coins, xp }: Pick<Job, 'coins' | 'xp'>): string =>
  `${number(coins)} coins, ${number(xp)} XP`;

/** Whether a job is one of those that only a board can say yes to: fish handed over or shown, and parcels. */
export function isHandedOver(job: Pick<Job, 'town' | 'tag'>): boolean {
  const by = tagOf(JOBS, job)?.ask.by;
  return by === 'bring' || by === 'show' || by === 'carry';
}

/** How far one in hand has come, or what is left to do with it. */
export function standWords(job: Job): string {
  const by = tagOf(JOBS, job)?.ask.by;
  if (by === 'carry') return `For the board at ${aboutWords(job)}`;
  if (by === 'bring' || by === 'show') return 'With the fish in your bag, at any board';
  if (job.count >= job.goal) return 'Done. Any board pays';
  return job.goal === 1 ? 'Not yet' : `${number(job.count)} of ${number(job.goal)}`;
}

/** What somebody has not got yet that a job asks for. */
export function lackWords(lack: JobLack): string {
  switch (lack.lacks) {
    case 'level':
      return `From level ${lack.level}`;
    case 'place':
      return `Once you have landed at ${townName(lack.town)}`;
    case 'boat':
      return 'For whoever has a boat';
    case 'trap':
      return 'For whoever has a trap';
    case 'net':
      return 'For whoever has a net for the stern';
    case 'moth-net':
      return 'For whoever has the net of Mothwick Wood';
    case 'warm':
      return 'For whoever has something warm on';
    case 'heatproof':
      return 'For whoever has a rod that lava does not burn';
    case 'oilskins':
      return 'For whoever has oilskins';
    case 'suit':
      return 'Down below: for whoever has a diving suit';
    case 'brass':
      return 'Down in the Streets: for whoever has a Brass Suit';
    case 'pressure':
      return 'Down on the ledges: for whoever has a Pressure Suit';
  }
}

export const JOB_PROBLEMS: Readonly<Record<JobProblem, string>> = {
  away: 'You are too far from the board.',
  level: `The boards are for anglers of level ${JOBS.level}.`,
  hands: `You have ${JOBS.hands} in hand. Do one, or give one back.`,
  gone: 'That one does not hang there any more.',
  lacks: 'You have not got what that takes.',
  yet: 'That one is not done yet.',
  fish: 'The fish for it are not in your bag. Favourites and special ones stay with you.',
  town: 'That is for the board of another town.',
  trading: 'Finish your trade first.',
  unknown: 'That did not work. Try again.',
};

/** Said the moment a job is paid, and a favour with a word of thanks. */
export function doneWords(job: Job): string {
  const tag = tagOf(JOBS, job);
  if (tag && 'thanks' in tag) return `${personName(tag.person)}: "${tag.thanks}" ${payWords(job)}.`;
  return `${jobWords(job)}: ${payWords(job)}.`;
}

export const readyWords = (job: Job): string => `Done: ${jobWords(job)}. Any board pays.`;

// ---------------------------------------------------------------- letters

export const POST_PROBLEMS: Readonly<Record<PostProblem, string>> = {
  away: 'You are too far from the mailbox.',
  full: 'It does not all fit. Make room, and it waits here until then.',
  gone: 'That letter is not here any more.',
  trading: 'Finish your trade first.',
  unknown: 'That did not work. Try again.',
};

const MONTHS =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

/** Such as "24 December 2026", the same for everybody. */
export function dayWords(at: number): string {
  const day = new Date(at);
  return `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]} ${day.getUTCFullYear()}`;
}

/** The line under a letter's title. */
export function letterState({ opened, presents = [], taken, until }: LetterView): string {
  if (!opened) return until === undefined ? 'Not opened yet' : `Here until ${dayWords(until)}`;
  if (presents.length === 0) return 'Read';
  return taken ? 'Read, and emptied' : 'Something is still in it';
}

const nameIn = (list: readonly { id: string; name: string }[], id: string): string =>
  list.find((one) => one.id === id)?.name ?? id;

/** A present by its name, and what it is. */
export function presentWords(present: Present): { name: string; detail: string } {
  switch (present.give) {
    case 'coins':
      return { name: `${number(present.coins)} coins`, detail: 'For your purse' };
    case 'bait':
      return { name: `${present.count} ${nameIn(BAITS, present.id)}`, detail: 'Bait' };
    case 'part':
      return {
        name: `${present.count} ${nameIn([...PARTS, ...RELICS], present.id)}`,
        detail: 'For the workbench or the altar',
      };
    case 'bobber':
      return { name: nameIn(BOBBERS, present.id), detail: 'A bobber' };
    case 'decor':
      return { name: nameIn(AQUARIUM.decor, present.id), detail: 'For your aquarium' };
    case 'look': {
      const style = Object.values(LOOKS.styles)
        .flat()
        .find(({ earn }) => earn?.by === 'post' && earn.thing === present.id);
      return { name: style?.name ?? present.id, detail: 'To put on at the Last Peg' };
    }
    case 'fish': {
      const { shiny, blessed, coat, id, grams } = present;
      const words = [
        shiny && 'Shiny',
        blessed && 'Blessed',
        coat && nameIn(VARIANTS.coats, coat),
        nameIn(FISH, id),
      ];
      return {
        name: words.filter(Boolean).join(' '),
        detail: `A fish of ${number(grams)} g, for your bag`,
      };
    }
  }
}

/** Said as what came with a letter is taken out. */
export function takenWords(got: readonly Present[], had: readonly Present[]): string {
  const names = got.map((one) => presentWords(one).name).join(', ');
  const own = had.map((one) => presentWords(one).name).join(', ');
  return [...(names ? [`${names}.`] : []), ...(own ? [`You had ${own} already.`] : [])].join(' ');
}

export const waitingWords = (count: number): string =>
  count === 1 ? 'A letter waits for you, at any mailbox' : `${count} letters wait, at any mailbox`;
