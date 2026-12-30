import { at as onPlace } from './maps/quayPlaces.ts';
import joints from './petJoints.json' with { type: 'json' };
import type { PetJoints, PetRules, PetSpot } from './petTypes.ts';
import { onBluff } from './places/kitehookBluff.ts';
import { MOTHWICK_AT } from './places/mothwickWood.ts';
import { POSTHASTE_QUEST } from './posthaste.ts';

/** By an animal's id. The Blender script reads them too. */
export const PET_JOINTS = joints as unknown as Readonly<Record<string, PetJoints>>;

const at = (x: number, z: number, turn: number): PetSpot => ({ x, z, turn });
const onKitehook = (x: number, z: number, turn: number): PetSpot => ({ ...onBluff(x, z), turn });
const inMothwick = (x: number, z: number, turn: number): PetSpot =>
  at(MOTHWICK_AT.x + x, MOTHWICK_AT.z + z, turn);

/**
 * Animals won by kindness (task 5.48). Each is met at one place, wants one small
 * thing of whoever comes, and then something to eat on several visits. None is
 * bought, none depends on luck, and none ever goes hungry or leaves: a meal is a
 * treat, not a duty. The one that goes along gives a little and never luck, no more
 * than a cheap charm at its best, so that the dearest can be kept.
 *
 * To add one: its row here, its models in `tools/models/pets.py`, and where its
 * head and hat sit in `petJoints.json`.
 */
export const PETS: PetRules = {
  restHours: 8,
  // Each level costs about 1.8 times the last: some 25 hours of fishing for all ten.
  levels: [0, 8, 22, 48, 95, 179, 330, 602, 1092, 1974],
  grows: { fish: 1, meal: 12 },
  longestName: 12,
  strokeReach: 4.5,
  kinds: [
    {
      id: 'cat',
      name: 'Quay Cat',
      tells: 'Has never caught a fish in its life, and has opinions on how you do it.',
      clue: 'It has four favourite places in Lanternquay, one for each part of the day.',
      meets: {
        spots: [
          { ...onPlace.pier(0, 1.2), turn: 20 },
          at(3.6, 24, 40),
          at(12, 3.4, 20),
          at(6.8, -19.2, 60),
        ],
        reach: 3.2,
        asks: { by: 'still', seconds: 4 },
        shy: 'A cat. It looks past you, as if waiting for somebody who can stand still.',
        met: 'The cat has decided that you may stay.',
      },
      eats: {
        words: 'a fish from Lanternquay, up to 600 g',
        fish: { area: 'lanternquay', most: 600 },
      },
      visits: 3,
      won: 'The cat walks to your boat ahead of you. It seems you have been taken on.',
      gives: { first: { stats: { lure: 1 } }, last: { stats: { lure: 4 } } },
    },
    {
      id: 'duck',
      name: 'Rain Duck',
      tells: 'It is fond of water, but feels that this can be overdone.',
      clue: 'It lives on an islet where it always rains, and nobody has ever sat down with it.',
      meets: {
        spots: [at(-278, 155, 60)],
        reach: 3.2,
        asks: { by: 'sits' },
        shy: 'A very wet duck. It would like some company, sitting down.',
        met: 'The duck sits closer. You are both quite wet now.',
      },
      eats: {
        words: 'Bread Crust, a Dancing Midge or a Sugared Fly',
        bait: ['bread-crust', 'dancing-midge', 'sugared-fly'],
      },
      visits: 3,
      won: 'The duck follows you out of the rain, and does not look back once.',
      gives: {
        first: { when: { weather: ['rain', 'storm'], stats: { calm: 2 } } },
        last: { when: { weather: ['rain', 'storm'], stats: { calm: 8 } } },
      },
    },
    {
      id: 'seal',
      name: 'Barnacle Pup',
      tells: 'A seal that swims beside boats in no hurry. It has waited long for one of those.',
      clue: 'It puts its head up off Gullwing Bar, beside boats that lie still.',
      meets: {
        spots: [at(-174, 236, 180)],
        reach: 11,
        asks: { by: 'boat' },
        shy: 'A round grey head in the water. It would come closer to a boat that lies still.',
        met: 'The pup puts its chin on the side of your boat and breathes fish at you.',
      },
      eats: { words: 'a fish of the Open Sea, up to 3 kg', fish: { area: 'open-sea', most: 3000 } },
      visits: 4,
      won: 'The pup comes over the side, all at once, with a good deal of sea.',
      gives: { first: { parts: 1.02 }, last: { parts: 1.08 } },
    },
    {
      id: 'tortoise',
      name: 'Stair Tortoise',
      tells: 'On its way up since before there was a village. It has no doubts about the top.',
      clue: 'It climbs the four steps of Coral Steps every day, one for each part of it.',
      meets: {
        spots: [at(118, 397.5, 150), at(116, 389, 150), at(126.3, 379.6, 150), at(121.8, 360, 150)],
        reach: 3.2,
        asks: { by: 'back', seconds: 4 },
        shy: 'A tortoise, gone into its shell. It might come out if you turned your back.',
        met: 'Something bumps your heel. The tortoise pretends that it was going this way.',
      },
      eats: {
        words: 'a fish of Coral Steps, up to 500 g',
        fish: { area: 'coral-steps', most: 500 },
      },
      visits: 4,
      won: 'The tortoise is at your boat before you are. Nobody saw how.',
      gives: { first: { nap: 0.1 }, last: { nap: 0.4 } },
    },
    {
      id: 'fox',
      name: 'Moth Fox',
      tells: 'Its ears can hear a moth land. It is too polite to say what else they hear.',
      clue: 'It shows itself in Mothwick Wood from dusk to dawn, and likes to be followed.',
      meets: {
        spots: [inMothwick(-11.5, 6, 200), inMothwick(12, 12, 250), inMothwick(17, -13, 300)],
        time: ['dusk', 'night', 'dawn'],
        reach: 3,
        asks: { by: 'leads' },
        shy: 'Two very large ears. The fox runs a little way off, and looks round for you.',
        met: 'The fox sits down and lets you catch up. It wanted to see whether you would.',
      },
      eats: {
        words: 'a fish of the Midway Isles, up to 1 kg',
        fish: { area: 'midway-isles', most: 1000 },
      },
      visits: 4,
      won: 'The fox trots down to the water behind you, one ear for the wood and one for you.',
      gives: { first: { outOfHours: 1.05 }, last: { outOfHours: 1.2 } },
    },
    {
      id: 'dog',
      name: 'Ferry Dog',
      tells: 'It waited for a boat for a very long time. Yours, it has decided, was the one.',
      clue: 'It sits by the water in Mistmere Fen after dark, waiting for a ferry.',
      meets: {
        spots: [at(-288, -220.5, 200)],
        time: ['dusk', 'night'],
        reach: 3.2,
        asks: { by: 'sits' },
        shy: 'A pale old dog, looking out over the water. There is room to sit down beside it.',
        met: 'You wait together for a while. Nothing comes. It is better with two.',
      },
      eats: {
        words: 'a fish of Mistmere Fen, up to 3 kg',
        fish: { area: 'mistmere-fen', most: 3000 },
      },
      visits: 4,
      won: 'The dog looks at the water, and at your boat, and gets up. It has been long enough.',
      gives: { first: { xp: 1.01 }, last: { xp: 1.03 } },
    },
    {
      id: 'goat',
      name: 'Bluff Goat',
      tells: 'It has eaten two kites, a ladder, and a letter of complaint about the ladder.',
      clue: 'It keeps to Kitehook Bluff, and goes higher whenever somebody comes near.',
      meets: {
        spots: [onKitehook(0, -24, 0), onKitehook(14, -16, 200), onKitehook(-7, 4, 90)],
        reach: 3.2,
        asks: { by: 'leads' },
        shy: 'A goat, chewing part of a kite. It goes on up, and looks back to see if you can.',
        met: 'This is as far as it goes. The goat allows that you climb quite well.',
      },
      eats: { words: 'a Peppered Prawn', bait: ['peppered-prawn'] },
      visits: 4,
      won: 'The goat steps aboard and sits down on the bait tin. That is where bait is safest.',
      gives: {
        first: { bait: { kept: 0.02, stronger: 1 } },
        last: { bait: { kept: 0.08, stronger: 1 } },
      },
    },
    {
      id: 'salamander',
      name: 'Hearth Newt',
      tells: 'It is always warm, and always a little surprised that others are not.',
      clue: 'It creeps out of the forge at Emberjaw Caldera when the day is over.',
      meets: {
        spots: [at(529.5, -464, 45)],
        time: ['dusk', 'night', 'dawn'],
        reach: 3.2,
        asks: { by: 'still', seconds: 6 },
        shy: 'A newt, looking for a warm place to sit. Your boots would do, if they kept still.',
        met: 'It is sitting on your boots. They have never been so warm.',
      },
      eats: {
        words: 'a fish of Emberjaw Caldera, up to 2 kg',
        fish: { area: 'emberjaw-caldera', most: 2000 },
      },
      visits: 5,
      won: 'The newt moves into the stove of your boat. You did not know it had a stove.',
      gives: { first: { reel: { start: 0.01 } }, last: { reel: { start: 0.04 } } },
    },
    {
      id: 'penguin',
      name: 'Usher Penguin',
      tells: 'It shows people to their places. Until now it has had no people, and no places.',
      clue: 'It stands about in the boot of Frostspire Reach, and sets store by manners.',
      meets: {
        spots: [at(58, -898, 30)],
        reach: 3.6,
        asks: { by: 'emote', emote: 'bow' },
        shy: 'A penguin. It bows. It waits. It seems that something is expected of you.',
        met: 'The penguin bows again, a little lower than you did. It has won.',
      },
      eats: {
        words: 'a fish of Frostspire Reach, up to 2.5 kg',
        fish: { area: 'frostspire-reach', most: 2500 },
      },
      visits: 5,
      won: 'The penguin shows you to your own boat, and takes up its post beside you.',
      gives: { first: { stats: { control: 1 } }, last: { stats: { control: 3 } } },
    },
    {
      id: 'sloth',
      name: 'Tray Sloth',
      tells: 'It is not asleep. It is thinking it over. It goes about on a tea tray with wheels.',
      clue: 'It is on its way through the town in Swelter, and has been since spring.',
      meets: {
        spots: [at(492, -848, 90)],
        reach: 3.2,
        asks: { by: 'still', seconds: 12 },
        shy: 'A sloth. It has begun to turn its head. This may take a moment: stand still.',
        met: 'The sloth has finished turning its head. It is delighted to see you.',
      },
      eats: { words: 'a fish of Swelter, up to 1.5 kg', fish: { area: 'swelter', most: 1500 } },
      visits: 5,
      won: 'The sloth holds out an arm. You are to pull the tray.',
      gives: { first: { reel: { slack: 1.05 } }, last: { reel: { slack: 1.2 } } },
    },
    {
      id: 'snail',
      name: 'Hero, Retired',
      tells: 'Posthaste, explorer. He travels by boat now, and is always at home when you call.',
      clue: 'He is by the well of Lanternquay, at full speed, and means to cross the sea.',
      meets: {
        spots: [],
        reach: 2.2,
        asks: { by: 'tale', quest: POSTHASTE_QUEST },
        shy: 'A snail. He has a tale of his own first.',
        met: 'Posthaste has looked over your boat, and found it slow enough.',
      },
      eats: {
        words: 'Bread Crust, or a Lanternquay fish up to 600 g',
        bait: ['bread-crust'],
        fish: { area: 'lanternquay', most: 600 },
      },
      visits: 3,
      won: 'Posthaste has moved in. It took no time at all: he had everything with him.',
      gives: { first: { stats: { calm: 1 } }, last: { stats: { calm: 3 } } },
    },
  ],
  hats: [
    { id: 'paper', name: 'Paper Hat' },
    { id: 'souwester', name: "Sou'wester", earn: { by: 'page', area: 'lanternquay', share: 0.5 } },
    { id: 'shell', name: 'Shell Cap', earn: { by: 'page', area: 'coral-steps', share: 0.5 } },
    { id: 'candle', name: 'Candle Stub', earn: { by: 'page', area: 'mistmere-fen', share: 0.5 } },
    { id: 'tricorne', name: 'Tricorne', earn: { by: 'page', area: 'lashings', share: 0.5 } },
    { id: 'pot', name: 'Forge Pot', earn: { by: 'page', area: 'emberjaw-caldera', share: 0.5 } },
    {
      id: 'bobble',
      name: 'Bobble Hat',
      earn: { by: 'page', area: 'frostspire-reach', share: 0.5 },
    },
    { id: 'bloom', name: 'Great Bloom', earn: { by: 'page', area: 'swelter', share: 0.5 } },
    { id: 'crown', name: 'Small Crown', earn: { by: 'giant', species: 10 } },
  ],
};
