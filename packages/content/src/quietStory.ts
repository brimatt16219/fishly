import { inRoom } from './insides/index.ts';
import { onCrown } from './places/stormcrown/at.ts';
import { CAP, MARKS, VERSE } from './quietThings.ts';
import type { Say } from './talkTypes.ts';
import type { AreaId, HiddenPlace, Title, Townsperson } from './types.ts';

/**
 * The quiet story (task 5.29): eight of them were out fishing one evening, and nodded
 * off. One stayed up to see the others to bed, and nobody said good night to that one.
 * In each area one thing tells of it, and one person has a line about that thing once a
 * player has seen it. It opens nothing and asks for nothing. The last page of the quest
 * book keeps what was found, in whatever order that was.
 */

export const QUIET_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'on-his-toes',
    island: 'stormcrown-isles',
    name: 'On his toes',
    hint: 'Where it is calm, eight were measured, and one cheated.',
    ...onCrown(MARKS.x, MARKS.z + 1.3),
    y: MARKS.y,
    reach: 2,
    lines: [
      'Eight scratches in the stone, one over the other, as on a door frame. The lowest is higher than a mast.',
      'By the sixth stands FULGERE, and it has been scratched twice. The upper one is crooked. He stood on his toes.',
      'By the top one somebody has written, very neatly: "He did. I saw it. I let him."',
    ],
    prize: { coins: 9_000, xp: 9_000 },
  },
  {
    id: 'seven-worn-smooth',
    island: 'sunken-choir',
    name: 'Seven worn smooth',
    hint: 'Under the song lie its verses. One was hardly used.',
    ...inRoom('choir-crypt', VERSE.x, VERSE.z + 1.3),
    y: VERSE.y,
    reach: 1.6,
    lines: [
      'A song in eight verses, one for each bed. Seven are worn as smooth as a doorstep. They were sung a great deal.',
      'The seventh ends in the middle of a word. CANERE, it says beside it: asleep before her own was over.',
      'The eighth is as sharp as on the day it was cut. There was nobody left awake to sing it.',
    ],
    prize: { coins: 10_000, xp: 10_000 },
  },
  {
    id: 'the-last-one-up',
    island: 'godsdeep',
    name: 'The last one up',
    hint: 'Eight caps were knitted. One still hangs on its peg.',
    ...inRoom('deep-bed', CAP.x, CAP.z + 1.8),
    y: CAP.y,
    reach: 2.2,
    lines: [
      'A nightcap on a peg, as large as a mainsail. It has never been worn. The knitting is done, but for one stitch.',
      'A name is sewn into it: MANERE. It is the only time that you have seen it. Nobody up there says it at all.',
      'He counted seven, and put out seven lamps, and then he only wanted to sit for a moment. He still has the rod.',
    ],
    prize: { coins: 14_000, xp: 14_000 },
  },
];

/** One of the eight: where they are, what tells of them, and what the book says once that is found. */
export interface Sleeper {
  /** The area, in the order in which players come to them. */
  area: AreaId;
  name: string;
  /** The hidden place that tells of them. */
  place: string;
  /** What was found, in the book's own words. */
  line: string;
  /** Who has something to say about it afterwards. */
  tells: string;
  says: string;
}

export const THE_EIGHT: readonly Sleeper[] = [
  {
    area: 'lanternquay',
    name: 'Lucere',
    place: 'keep-it-burning',
    line: 'Asked for a light to be left on. It still is.',
    tells: 'morwen',
    says: 'You have seen the beam. "Keep it burning." It never says until when. I think somebody is not home yet.',
  },
  {
    area: 'coral-steps',
    name: 'Lavere',
    place: 'eight-rings',
    line: 'Had washed up after supper. Eight cups, and one was used again.',
    tells: 'clemency',
    says: 'Eight rings on that board, you say? I throw cups in sevens. The eighth always turns out as if for somebody.',
  },
  {
    area: 'mistmere-fen',
    name: 'Silere',
    place: 'the-count',
    line: 'Fell asleep to somebody counting beds. It came out one short.',
    tells: 'philomena',
    says: 'You heard it count? It stops at seven. I have many relatives, I know that voice. It is the one who locks up.',
  },
  {
    area: 'emberjaw-caldera',
    name: 'Ardere',
    place: 'the-eighth-bed',
    line: 'Dreams of a room with eight beds. One is turned down, and empty.',
    tells: 'ysolt',
    says: 'He has a bed over in his dream that nobody lies in? Then he has left it free. One does that for a brother.',
  },
  {
    area: 'frostspire-reach',
    name: 'Algere',
    place: 'name-in-the-cuff',
    line: 'Wore a coat with the name sewn in, and supper stands under a plate.',
    tells: 'signe',
    says: 'A name in the cuff! Then somebody sat up one evening, and sewed it in by lamplight. It was not himself.',
  },
  {
    area: 'stormcrown-isles',
    name: 'Fulgere',
    place: 'on-his-toes',
    line: 'Was measured against the others, and stood on his toes.',
    tells: 'hepzibah',
    says: 'On his TOES? And I have been counting his storm for forty years as if he were a grown man. Bless him.',
  },
  {
    area: 'sunken-choir',
    name: 'Canere',
    place: 'seven-worn-smooth',
    line: 'Was sung to, and did not hear the end of it.',
    tells: 'compline',
    says: 'The eighth verse is still sharp? We do not know that one. We always stop there. It feels as if one ought to.',
  },
  {
    area: 'godsdeep',
    name: 'Manere',
    place: 'the-last-one-up',
    line: 'Saw the seven of them to bed. Nobody said good night to him.',
    tells: 'weir',
    says: 'You read the name? Then keep it down there. He might think that somebody had called him, and get UP.',
  },
];

export const QUIET_STORY = {
  title: 'The Eight',
  /** Over the list, before anything is found, and while something is. */
  none: 'Some things lie about in this sea that belong together. This page is for them.',
  some: 'They were eight, and they were out fishing. It got late.',
  /** Where nothing is found yet: the book does not say where to look, only that there is something. */
  blank: 'Somebody sleeps here. Nothing is known of them yet.',
  /** Under it, once all eight are found. */
  all: 'Good night, Manere.',
} as const;

export const QUIET_TITLES: readonly Title[] = [
  {
    id: 'the-last-one-up',
    name: 'The Last One Up',
    earn: { by: 'places', ids: THE_EIGHT.map(({ place }) => place) },
  },
];

/** Somebody with what they say of the eight after their own lines. */
export function withQuietWord(person: Townsperson): Townsperson {
  const own = THE_EIGHT.filter(({ tells }) => tells === person.id).map(
    ({ place, says }): Say => ({ when: { been: place }, line: says }),
  );
  return own.length > 0 ? { ...person, says: [...(person.says ?? []), ...own] } : person;
}
