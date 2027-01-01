import { readFileSync } from 'node:fs';
import { BAITS, BOBBERS, CHARMS, QUESTS, RODS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { blownModel } from '../character/blownGlass';
import { slotWords } from './BagPanel';
import {
  baitWords,
  charmWords,
  earnWords,
  landedWords,
  prizeWords,
  rodCoatWords,
  thingWords,
} from './gear';
import { GEAR_COLORS, gearIcon } from './gearIcons';

const bait = (id: string) => baitWords(BAITS.find((entry) => entry.id === id) ?? never(id));
const charm = (id: string) => charmWords(CHARMS.find((entry) => entry.id === id) ?? never(id));
const never = (id: string): never => {
  throw new Error(`No ${id}`);
};

describe('gear on the page', () => {
  it('says what a rod has landed, and of special ones only if there are any', () => {
    const record = { landed: 1214, special: 0, grams: 4200, fishId: 'dock-sprat' };
    expect(landedWords(record)).toBe('1,214 landed. The heaviest: Dock Sprat, 4.20 kg');
    expect(landedWords({ ...record, special: 3 })).toBe(
      '1,214 landed, 3 of them special. The heaviest: Dock Sprat, 4.20 kg',
    );
  });

  it('has a picture for every bait and charm, in known colours', () => {
    for (const { id } of [...BAITS, ...CHARMS]) {
      const icon = gearIcon(id);
      if (!icon) throw new Error(`${id} has no picture`);
      expect(icon.width, id).toBe(12);
      expect(icon.height, id).toBe(12);
      for (const cell of icon.cells) expect(cell).toBeLessThan(GEAR_COLORS.length);
    }
  });

  it('has a model for every rod and bobber', () => {
    const file = new URL('../../public/models/catalog.json', import.meta.url);
    const catalog = JSON.parse(readFileSync(file, 'utf8')) as { models: { name: string }[] };
    const names = new Set(catalog.models.map((model) => model.name));
    for (const { id, blown } of BOBBERS) {
      expect(names, id).toContain(blown ? blownModel(blown) : `bobber-${id}`);
    }
    for (const { id } of RODS) expect(names, id).toContain(id);
  });

  it('says what each does', () => {
    expect(bait('lugworm')).toBe('Fish that like it bite 60% more');
    expect(bait('eel-strip')).toBe('Fish that like it bite twice as often. Calm -8');
    expect(bait('peppered-prawn')).toMatch(/chance of Peppered$/);
    expect(charm('moth-jar')).toContain('at dusk and night');
    expect(charm('salt-compass')).toBe('Lure +12 in the Open Sea');
    expect(charm('keepers-pebble')).toBe('Luck +20 at Coral Steps');
    expect(charm('thimble-bell')).toBe('Lure +6, Luck +14 in Mistmere Fen');
    expect(RODS.filter(({ path }) => path !== 'crafted').flatMap(rodCoatWords)).toEqual([
      'Casts go 50% farther',
      'Turns 20% of plain fish Reefgrown, wherever you fish',
      'Feed it Reefgrown fish and it grows',
      'An instrument: XP +3% for each other one played within 10 m, up to 9%',
      'Turns 16% of plain fish Bogwrapped, wherever you fish',
      'Every 3 clean catches it leaves its light in the water for 90 s',
      'In it fish bite sooner for all, and some are Bogwrapped',
      'A fight all but lost takes a heart and goes on',
      'Each clean catch saves a heart, up to 3',
      '30% of your bait comes back',
      'Bait works 30% better',
      'Each kind of bait brings out another gift',
      'Coat bait: Coats 15% more often',
      'Lucky bait: Fish come heavier',
      'Quick bait: XP +10%',
      'Calm bait: Every fight starts with the reel 10% fuller',
      'Any other: 30% of your bait comes back',
      'Lure +22, Luck +45 in wind and storm',
      'An instrument: XP +3% for each other one played within 10 m, up to 9%',
      "25% of a fish's moves come 0.5 s late",
      'Fish lie still for the first 2 s of a fight',
      'Each fish lost in a row starts the next reel 10% fuller, up to 30%',
      'Heat-proof: lava does not burn it',
      'Every 3 s a dumpling drops near the fish',
      'Catch it with the bar, and it is worth 0.8 s on it',
      'A lantern lights for each 0.6 s on a fish',
      'All 9 burst: worth 3 s on it, and the fish stops for 1.2 s',
      'Each clean catch leaves its light in the water for 45 s',
      'In it fish bite sooner for all',
      '5 s on a fish without a slip, and a great lid slams down',
      'The blow is worth 3.1 s on it, and the fish stops for 2 s',
      'Press or let go with the bar on the fish: worth 0.15 s on it',
      'One tap in 0.4 s counts. Quicker wins nothing',
      'Every 12th wrings the fish out: it stops for 0.8 s',
      'Every 4 s a wave crosses the track, from each side in turn',
      'Hold the fish as it passes: worth 0.9 s on it',
      'Off your bar, the wave carries the fish towards it',
      '3.5 s on a fish load it. The second key fires: worth 2.1 s on it',
      'The fish smoulders, and swims at half its speed for 3 s',
      '3 s on a fish, and a hand snatches it: worth 1.2 s on it',
      'The Old Hand catches one too, 10% of the time. It holds 3',
      'Each later catch brings you one of them',
      '3 clean catches in a row call its ship, and a rarer fish',
      '14% of catches come with a silly drink, good for 3 minutes',
      'One at a time: a new one takes the place of the last',
      'From 67% of the catch on you go on tiptoe',
      'The fish hears nothing, and stands still while you hold it',
      'A second fish swims on the same track, with a meter of its own',
      'Fill it, and both come up. The first counts alone if you like',
      'The cane, at dawn and day',
      'The cane: Control +6, Calm +4',
      'The cane: Fish tire 20% faster',
      'The cane: Let go, and the bar stands still for 0.12 s before it falls',
      'The cane: Fish come heavier',
      'The grapnel, at dusk and night',
      'The grapnel: Fish come heavier',
      'The grapnel: Turns 20% of plain fish Nightsilver',
      'The grapnel: 3.2 s on a fish, and the grapnel flies: worth 1.8 s on it',
      'The grapnel: The fish hangs on it for 0.8 s',
      'Clean at dusk and night: Luck +12, Control -5, fish 8% heavier',
      'Up to 5 times. One slip or one lost fish, and all of it is gone',
      'After 5 catches it copies the next fish landed within 25 m',
      'In the same water, up to rare. They keep theirs',
      'A copy is plain, and counts for the bag alone',
      'Each cast it dreams another dream, seen over the bobber',
      'Of falling, and never landing: Lure +26',
      'Of a fish as big as a street: Fish come heavier',
      'Of a bed with no edges: Control +12',
      'Of a pond with the moon in it: Calm +18',
      'Of a field of clover, all of it with four: Luck of the moment x1.45',
      'Of school, in a nightshirt: XP +50%',
      'Every 2.8 s a crumb of light drops near the fish',
      'Catch it with the bar, and it is worth 1.5 s on it',
      'Every 4.6 s a conker comes down near the fish',
      'Be out from under it with the bar, or lose 0.9 s of the catch',
      'Notes run to the fish. Press the second key as one is there',
      'Each hit is worth 0.45 s on it, and makes it sleepier',
      'After 9 it sleeps for as long as you hold it',
      'A note that is missed costs nothing',
      '3.4 s on a fish, and two curtains shut on it: worth 1.3 s on it',
      'It takes it for night, and stops for 1.2 s',
      'One half of a pair: the night',
      'Within 15 m of anybody fishing: Lure +4, Luck +8',
      'Beside its other half: Lure +12, Luck +36, Control +6',
      'After 6 catches the next fish is for everybody who fishes near',
      'Up to 4 others within 25 m, in the same water, up to rare',
      'They get a plain one for the bag. You keep yours',
      'After 8 catches something else comes up as well',
      'A crate, a bottle with a map (20%) or a chest (10%)',
      'It counts towards the finds of the hour',
      '25% of catches bring a second fish',
      '3.6 s on a fish, and the water under your bar starts to turn',
      'For 3.2 s it draws the fish to that spot, from anywhere on the track',
      'Hold the fish as it closes: worth 1.7 s on it',
      'Loads up to 3 small, plain fish out of your bag',
      '1.6 s on a fish, and the second key fires one: worth 1.8 s on it',
      'The big one stops for 0.8 s. The small one is gone for good',
      'Never a favourite, a Rare fish, or one that somebody asked you for',
      'Every 1.7 s a ring closes round the fish',
      'Press the second key as they meet: worth 0.15 s on it',
      'Hits in a row are worth more, up to 7 times as much',
      'A miss costs you the row, and no more',
      'Fish come heavier',
      '2.6 s on a fish, and a great blow falls: worth 2.3 s on it',
      'After 3 blows the rod is in 4 pieces',
      'They lie on the track, one after another. Gather them with the bar',
      'With the last of them it is whole, and strikes again',
      'Fish come heavier',
      'With a full tank the second key lets go, for 60 s',
      'Every second on a fish then counts 2.2 times',
      'Every fish you land fills its tank. After 10 it is full, and keeps',
      'While it blows off, bites take 50% less time and fish are 35% heavier',
      'Fish come heavier',
      'Every 3 s something flies at a mark near the fish',
      'Have the bar there and press the second key: worth 1.85 s on it',
      'If it hits your bar you lose 0.25 s. Off the mark it goes by',
      '3.4 s on a fish, and two curtains open on it: worth 1.3 s on it',
      'It blinks at the daylight, and stops for 1.2 s',
      'One half of a pair: the day',
      'Within 15 m of anybody fishing: Lure +4, Luck +8',
      'Beside its other half: Lure +12, Luck +36, Control +6',
      'After a perfect cast: Lure +26, Luck +74',
      'After a perfect cast: Fish come heavier',
      'Fish come heavier',
      'A round stone comes down near the fish every 1.5 s',
      'Have your bar under it and it bounces: worth 0.16 s on it',
      'Each time in a row is worth more, up to 6 times as much',
      'Let it fall, and you only wait for the next',
      'Fish come heavier',
      'Every 6 clean catches a small storm stands over the water for 90 s',
      'Under it fish bite sooner for all, with 25% more luck',
      'A small storm drifts after the fish',
      '2.6 s on a fish under it, and lightning strikes: worth 2.08 s on it',
      'The fish stops for 0.8 s, and the cloud starts and has to come back',
      'Heat-proof: lava does not burn it',
      'Off the fish, the reel empties 40% slower',
      'The bar is 30% wider, and narrows in 1.5 s on a fish',
      'It swells again while the fish is off it',
      'Lure +3.5 for each clean catch in a row, up to +28',
      'Heat-proof: lava does not burn it',
      'Shiny 50% more often',
      'Blessed 50% more often',
      'Turns 12% of plain fish Quenched, wherever you fish',
      'Heat-proof: lava does not burn it',
      'Fish lie still for the first 1.5 s of a fight',
      'Press the second key as it rocks, on a fish, and it comes nearer',
      'Turns 20% of plain fish Quenched, wherever you fish',
      'Heat-proof: lava does not burn it',
      'Fish come heavier',
      'Stay on a fish and it tires up to 20% faster, till you slip',
      'No hole in the ice skins over under it',
      'Fish lie still for the first 3 s of a fight',
      'Shiny 60% more often',
      'Blessed 60% more often',
      'Fish out of their hour or season bite 100% more often',
      'Turns 10% of plain fish Rimeclad, wherever you fish',
      'In Frostspire Reach frost creeps over what you hold',
      '7 s on a fish and it is Rimeclad for certain',
      'Landed without a fight, 25% of the time',
      'Fish come heavier',
      'Every fight starts with the reel 12% fuller',
      'Fish come heavier',
      'Giants 120% more often',
      'The bar is 35% wider',
      'And as slow as a building stone: 38% slower to start and to stop',
      'Fish come heavier',
      '4 s on a fish without a slip, and a great stone comes down',
      'The blow is worth 2.4 s on it, and the fish stops for 1 s',
      'Fish come heavier',
      'A dark fish swims round the light one, and is not real',
      '1.4 s on the light one, clear of the dark one: worth 1.4 s on it',
      '1.1 s over the dark one, and you lose 0.7 s of the catch',
      'Two shadows come up 5 s before the bite',
      'The second key says which of them is to have the bait',
      'You see how big each is and how it moves. What it is, you find out',
      'Fish come heavier',
      '10% of catches bring a second fish',
      'After 2.6 s on a fish the point lunges 3 times, quick as you like',
      'Each that finds the fish on your bar is worth 0.72 s on it',
      'The last one pins it for 1.2 s',
      'Another rod in each season',
      'Spring: Lure +34',
      'Spring: Every 3.4 s a blossom drops near the fish',
      'Spring: Catch it with the bar, and it is worth 1.3 s on it',
      'Summer: Fish come heavier',
      'Summer: 3.4 s on a fish, and two curtains open on it: worth 1.5 s on it',
      'Summer: It blinks at the daylight, and stops for 0.8 s',
      'Autumn: Luck +48',
      'Autumn: Every 4 s a gust of leaves crosses the track, from each side in turn',
      'Autumn: Hold the fish as it passes: worth 1.3 s on it',
      'Autumn: Off your bar, the gust carries the fish towards it',
      'Winter: Control +5, Calm +9',
      'Winter: From 62% of the catch on you go on tiptoe, over ice',
      'Winter: The fish hears nothing, and stands still while you hold it',
      'Every 4.6 s a parcel drops near the fish',
      'Catch it with the bar, and it is worth 1.8 s on it',
      'After 9 catches a parcel comes down on the shore. Walk over for it',
      'Coins (260 to 700) and bait. It waits for a few minutes',
      'It counts towards the finds of the hour',
      'Fish come heavier',
      'Every 2.2 s 3 lamps light up, with one, two and three marks',
      'Touch them in that order: worth 2.2 s on it. The fish stops for 1.2 s',
      'One out of its turn, and they all go dark. It costs no more than that',
      'Fish come heavier',
      '8% of catches bring a second fish',
      '2.2 s on a fish, and the moon goes before the sun',
      'For 3.4 s every second on it counts 2.0 times',
      'In an eclipse, wished for or not: Lure +45, Control -14',
      'And then: Fish come heavier',
      'And then: Turns 12% of plain fish Solar',
      'And then: 15% of catches bring a second fish',
      'Fish come heavier',
      'The second key lays a bomb where your bar is',
      'It goes off after 1.1 s. With the fish near it is worth 1.6 s on it',
      'The fish stops for 0.7 s. One that hits nothing costs nothing',
      'Fish come heavier',
      "Only the bar's golden middle wins. Beside it the fish is only held",
      'Kept in there, the gold grows from 30% of the bar to 92%',
      'Every second in it counts 1.6 times',
      'Turns 7% of plain fish Struckglass, wherever you fish',
      'Fish come heavier',
      '10% of catches bring a second fish',
      'Every 3.2 s the fish kicks and is off to one side',
      'Hold it through that: worth 1.7 s on it',
      'Fish come heavier',
      '13% of catches bring a second fish',
      'Every 1.5 s on it lightning strikes, with one fork more each time',
      'Each fork is worth 0.37 s on it. With 4 the fish stops for 0.9 s',
      'Off the fish for 0.7 s, and it begins with one again',
      'In storm, wished for or not: Luck +40',
      'And then: Fish come heavier',
      'And then: 15% of catches bring a second fish',
      'And then: Every 1 s on it lightning strikes, with one fork more each time',
      'And then: Each fork is worth 0.24 s on it. With 4 the fish stops for 0.9 s',
      'And then: Off the fish for 0.7 s, and it begins with one again',
      'Fish come heavier',
      '3.4 s on a fish, and two gates shut on either side of it',
      'It cannot get out for 2 s, and that is worth 1 s on it',
      'Fish come heavier',
      'Let the fish slip, and this rod is cross for 4 s',
      'The bar is 25% narrower then, and each slip begins it anew',
      'Every second on the fish counts 1.75 times meanwhile',
      'Turns 5% of plain fish Geodine, wherever you fish',
      'Every 2.6 s a spell lies on the track, and it may be cursed',
      'Touch a round one: worth 1 s on it. The fish stops for 0.5 s',
      'Touch a thorny one, and it costs 0.8 s. Let it go by',
      'Fish come heavier',
      '24% of catches bring a second fish',
      'Every 1.6 s on it one more northern light hangs over the reel',
      'Each has every second count for 0.25 s more. A slip puts one out',
      'With all 3 the fish stops for 1 s, and none goes out for 4 s',
      'Fish come lighter',
      'XP +90%. With enchants, double at most',
      'Every 0.9 s on a fish write one more line on a page',
      '4 lines fill it: worth 1.5 s on it, and the fish stops for 0.8 s',
      'Off the fish for 0.8 s, and the last line is wiped away',
      'Fish come heavier',
      '12% of the time a rare fish you have caught there before comes back',
      'A pale fish swims where the real one was 0.8 s ago',
      'With your bar over both, every second counts 1.4 times',
      'Fish come heavier',
      'Every 4.4 s three places light up. Two strike, and one is safe',
      'Hold the fish on that one: worth 2 s on it, and it stops for 0.9 s',
      'On one of the others you lose 0.4 s',
      'Fish come heavier',
      '12% of catches bring a second fish',
      'Relics 50% more often',
      'Every 1.4 s on a fish a star falls. Bar over it: worth 0.65 s on it',
      'Star 3 brings the rest: twice that, and the fish stops for 0.9 s',
      'Let go, and the bar stands still for 0.6 s before it falls',
      'Turns 5% of plain fish Overcast, wherever you fish',
      'In wind, rain and storm fish swim to you for 2 s at first',
      'Turns 5% of plain fish Bellcast, wherever you fish',
      '12% of catches come up twice, the same fish again',
      'Turns 5% of plain fish Lampless, wherever you fish',
      "35% of a fish's moves come 1.5 s late",
      'Fish come heavier',
      'Fish come heavier',
      'Giants 50% more often',
      'Luck +30 in the sun',
      'Lure +24 in wind',
      'Lure +14, Luck +14 in rain',
      'Luck +10, Calm +10 in fog',
      'Luck +24, Control +8 in storm',
      'XP +5%',
      'Every 7th fish landed counts as a clean catch',
      'Turns 5% of plain fish Thunderlit, wherever you fish',
      '25% of its moves pull a fish in, if you are on it',
      'Fish come heavier',
      '36% of fish are Thunderlit at Stormcrown Isles',
      'A bite waits 40% longer for your hand',
      'An instrument: XP +3% for each other one played within 10 m, up to 9%',
      'Every fight starts with the reel 12% fuller',
      'XP +6%',
      'A fight all but lost takes a heart and goes on',
      'Each clean catch saves a heart, up to 3',
      'Turns 5% of plain fish Choirglass, wherever you fish',
      'Fish come heavier',
      '25% of catches bring a second fish',
      '36% of fish are Choirglass at The Sunken Choir',
      'A bite waits 30% longer for your hand',
      'Let down over an edge, depth costs 50% less',
      'Fish lie still for the first 1 s of a fight',
      'Fish of the night bite at any hour',
      'XP +6%',
      'A fight all but lost takes a heart and goes on',
      'Each clean catch saves a heart, up to 1',
      'Turns 5% of plain fish Nightlit, wherever you fish',
      'Every fight starts with the reel 10% fuller',
      'Fish come heavier',
      '25% of catches bring a second fish',
      '31% of fish are Nightlit at The Godsdeep',
      'A bite waits 60% longer for your hand',
      'A leaf and Lure +7 for each new kind you land, up to 6',
      'A kind that it has just seen takes them all off again',
      'Turns 12% of plain fish Pitcherlit, wherever you fish',
      'In Swelter what you hold fills with light, as a jug does',
      '5 s on a fish and it is Pitcherlit for certain',
      'Landed without a fight, 40% of the time',
      'Fish come heavier',
      'Fish that wait for rain bite without it',
      'An instrument: XP +3% for each other one played within 10 m, up to 9%',
      'Fish come heavier',
      'At the grabs of Lashings all but corners and chests counts twice',
      'Once for each fish: lost it? Press within 8 s and it is on again',
      'The reel then starts 15% fuller',
      'Turns 20% of plain fish Barnacled, wherever you fish',
      'Fish come heavier',
      'Tied together out of 7 things. Each fish hands on to the next of them',
      'The pump handle: Fish come heavier',
      'The pointing stick: Luck +40',
      'The soup ladle: 25% of catches bring a second fish',
      'The spare leg: Control +4',
      'The oar: Lure +24',
      'The bell rope: XP +25%',
      'The spyglass: Coats twice as often, A bite waits 50% longer for your hand',
      'It takes a flower of Cinderbloom, and is another rod with each',
      'Sootpoppy: Lure +14, Fish lie still for the first 1.5 s of a fight',
      'Wickbell: Control +4, Fish of the night bite at any hour',
      'Cinderposy: Calm +4, 6% of catches bring a second fish',
      'Kindlecrown: Luck +22, Fish come heavier',
      'Let go, and the bar stays there for 3 s',
      'Each press takes it the other way than the last',
      'The first slip of a fight costs nothing for 2 s',
      'Turns 5% of plain fish Ambered, wherever you fish',
      "25% of a fish's moves come 0.6 s late",
      'Fish come heavier',
      '50% of fish are Ambered at Old Daylight',
      'Near either end of the track, a slip costs 60% less',
      '20% of clean catches bring a second fish',
      'Turns 5% of plain fish Cloudlit, wherever you fish',
      'Fish come heavier',
      '25% of catches come up twice, the same fish again',
      '27% of fish are Cloudlit at The Dangles',
      'Fish out of their hour or season bite 100% more often',
      'Fish out of their hour or season bite 50% more often',
      'Lure +11 at dusk, night and dawn',
      'Let a bite go by, and the next fish is a Giant 3 times as often',
      '20% of catches come up twice, the same fish again',
      'Turns 5% of plain fish Moonmasked, wherever you fish',
      'Each minute out in the cold: Lure +8, Luck +16, Calm +1, up to 5 times',
      'Indoors it forgets at once',
      'A ring for each of 8 areas with 50% of its page in your book',
      'Each ring: Lure +7, Luck +28, Control +2, Calm +2, Strength x1.9',
      'Tiny ones 8 times as often',
      'Every 3 s something bright lies on the track',
      'Fetch it with the bar, and it is worth 0.6 s on the fish',
      'Parts twice as often',
      'Fish that somebody has asked you for bite twice as often',
      'Bites come 4% sooner for each angler within 8 m, up to 16%',
      'And for them as well',
      '50% of the time a fish of the next water of the same place bites',
      'Each clean catch adds a voice. With 8 the next fish is Bellcast',
      'An instrument: XP +3% for each other one played within 10 m, up to 9%',
      'It does what any one of your other rods does. You choose which',
      'A clean catch counts twice towards mastery',
      'An instrument: XP +3% for each other one played within 10 m, up to 9%',
      'The kind you landed last comes up to 3 times as often, its peers less',
      'An instrument: XP +3% for each other one played within 10 m, up to 9%',
      'After 4 clean catches the next bite takes 20% of the time',
      'In the cold: Lure +14',
      'It is cold in Frostspire Reach, and everywhere in winter',
      'In the cold: bites come 8% sooner for everybody within 7 m',
      'In the cold: Off the fish, the reel empties 28% slower',
      'In the cold: A clean catch forgives 50% more',
      'It is cold in Frostspire Reach, and everywhere in winter',
      'Each clean catch leaves its light in the water for 60 s',
      'In it fish bite sooner for all',
      'Feed it 8 plain fish, and the next one comes up heavy',
      'Each kind of bait brings out another gift',
      'Coat bait: Coats 15% more often',
      'Lucky bait: Strength x4',
      'Lucky bait: Fish come heavier',
      'Quick bait: Lure +24',
      'Calm bait: Control +5, Calm +5',
      'Any other: 30% of your bait comes back',
      'Heat-proof: lava does not burn it',
      'Once in a fight a hammer comes down. Press the second key as it strikes, and the fish sleeps for 2.5 s',
    ]);
    expect(charm('brass-thimble')).toBe('Every fight starts with the reel 5% fuller');
    expect(charm('pocket-barometer')).toBe('Lure +10 in rain, fog, wind and storm');
    expect(charm('bait-tin')).toBe('Keeps the bait 25% of the time');
    expect(charm('owl-feather')).toBe('Control +3, Calm +6 at night');
    for (const entry of BAITS) expect(baitWords(entry), entry.id).not.toBe('');
    for (const entry of CHARMS) expect(charmWords(entry), entry.id).not.toBe('');
  });

  it('says how each is earned', () => {
    expect(earnWords({ by: 'catches', catches: 300 })).toBe('Land 300 fish');
    expect(earnWords({ by: 'page', area: 'lanternquay' })).toBe(
      'Catch every fish on the Lanternquay page of the book',
    );
    expect(earnWords({ by: 'page', area: 'coral-steps', share: 0.5 })).toBe(
      'Catch 9 of the 17 fish on the Coral Steps page of the book',
    );
    expect(earnWords({ by: 'mastery', tier: 5, species: 1 })).toBe('Catch one species 2,500 times');
    expect(earnWords({ by: 'quest', quest: 'the-shy-pond' })).toBe(
      'Finish the quest "The Shy Pond"',
    );
    expect(thingWords({ kind: 'charm', id: 'moth-jar' })).toBe('Moth Jar charm');
    expect(thingWords({ kind: 'boat', id: 'paper-ship' })).toBe('Paper Ship');
    expect(thingWords({ kind: 'rod', id: 'same-old-stick-rod' })).toBe('Same Old Stick');
  });

  it('names the things quests give, and the quest each comes from', () => {
    expect(thingWords({ kind: 'charm', id: 'owl-feather' })).toBe('Owl Feather charm');
    expect(thingWords({ kind: 'bobber', id: 'folded-fish' })).toBe('Folded Fish bobber');
    for (const { id, earn } of [...CHARMS, ...BOBBERS]) {
      if (earn?.by !== 'quest') continue;
      const quest = QUESTS.find((entry) => entry.id === earn.quest) ?? never(earn.quest);
      expect(earnWords(earn), id).toContain(`"${quest.name}"`);
    }
  });

  it('says what a quest or a delivery pays, a thing at a time', () => {
    const bait = { id: 'shore-shrimp', count: 15 };
    expect(prizeWords({ coins: 120, xp: 150, bait })).toEqual([
      '120 coins',
      '150 XP',
      '15 Shore Shrimp',
    ]);
    expect(prizeWords({ coins: 2500, xp: 1600 })).toEqual(['2,500 coins', '1,600 XP']);
    expect(prizeWords({ coins: 1, xp: 0, bait: undefined })).toEqual(['1 coin']);
    for (const { id, prize } of QUESTS) {
      expect(prizeWords(prize), id).toHaveLength(prize.bait ? 3 : 2);
    }
  });

  it('counts charm slots', () => {
    expect(slotWords(0, 1)).toBe('First slot at level 10');
    expect(slotWords(1, 12)).toBe('Worn 1 of 1   Next slot at level 40');
    expect(slotWords(2, 100)).toBe('Worn 2 of 3');
  });
});
