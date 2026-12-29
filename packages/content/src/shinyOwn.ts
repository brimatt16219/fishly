import type { Companion, ShinyOwn, SkinPicture } from './skinTypes.ts';
import type { FishColors } from './types.ts';
import type { WornThing } from './wornTypes.ts';

/**
 * What a Shiny one has that no other of its kind has (task 5.47): one fish in ten answers its own
 * joke. The Doormat Sole says something, the Lone Mitten has found the other one. It is for looks
 * alone. Colours are written as they are to be seen: the page turns nothing of these round.
 */

const EYE = 0x1a2028;

// ---- Things it has with it
const rope = (from: number, to: number, turns: number): WornThing => ({
  thing: 'wound',
  from,
  to,
  turns,
  wide: 0.55,
  color: 0xd8b880,
  second: 0x9a7a48,
  slant: 0.05,
});
const ribbon = (color: number, second: number, from = 0.3, to = 0.7, turns = 3): WornThing => ({
  thing: 'wound',
  from,
  to,
  turns,
  wide: 0.5,
  color,
  second,
  slant: 0.08,
});
const CANDLE: WornThing = { thing: 'candle', color: 0xfff4dc, second: 0xffc040 };
const LANTERN: WornThing = { thing: 'lantern', color: 0xb8862e, second: 0xffe07a };
const KEY: WornThing = { thing: 'key', color: 0xf0c040 };
const CROWN: WornThing = { thing: 'hat', shape: 'crown', color: 0xffd040, second: 0xe04a4a };
const hung = (shape: 'bell' | 'lock' | 'weight', color = 0xf0c040): WornThing => ({
  thing: 'hung',
  shape,
  color,
  second: 0x8a6420,
});
const umbrella = (color: number, second: number): WornThing => ({
  thing: 'umbrella',
  color,
  second,
});
const TWIG: WornThing = { thing: 'twig', wood: 0x7a5434, leaf: 0x5aa84a, fruit: 0xe04a3a };

// ---- Pictures
const G = 0xffd040;
const W = 0xffffff;
const D = 0x28304a;
const R = 0xe04a4a;
const picture = (
  rows: readonly string[],
  inks: Readonly<Record<string, number>>,
  from = 0.34,
  to = 0.68,
  rest: Partial<SkinPicture> = {},
): SkinPicture => ({ rows, inks, from, to, ...rest });
const HEART = ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'];
const STAR = ['..g..', '.ggg.', 'ggggg', '.ggg.', '.g.g.'];
const NOTE = ['..nn', '..nn', '..n.', 'nnn.', 'nnn.'];
const TICK = ['....t', '...tt', 't.tt.', 'ttt..', '.t...'];
const ARROW = ['..a..', '.aaa.', 'a.a.a', '..a..', '..a..'];

// ---- Company
const colors = (back: number, side: number, belly: number, fin = back): FishColors => ({
  back,
  side,
  belly,
  fin,
  eye: EYE,
});
const pal = (
  size: number,
  at: number,
  up: number,
  paint: FishColors,
  rest: Partial<Companion> = {},
): Companion => ({ size, at, up, colors: paint, ...rest });
/** Another of the same kind, in the same colours. */
const twin = (size: number, at: number, up: number, rest: Partial<Companion> = {}): Companion => ({
  size,
  at,
  up,
  twin: true,
  ...rest,
});
const GOLDEN = colors(0xd89828, 0xffd860, 0xfff4c8);
const ROSY = colors(0xc05a78, 0xf49ab0, 0xffe4e8);
const _SEA = colors(0x2a7a8a, 0x5ac8c8, 0xe4fff4);
const SNOW = colors(0x9ab8d8, 0xe4f0fc, 0xffffff);

const own = (book: string, look: ShinyOwn['look']): ShinyOwn => ({ book, look });

export const SHINY_OWN: Readonly<Record<string, ShinyOwn>> = {
  // ---- Lanternquay
  'pier-darter': own('It stopped once, for a moment, and somebody tied it up.', {
    carries: [rope(0.34, 0.5, 3)],
  }),
  'dock-sprat': own('The rest of the cloud has come along to look.', {
    company: [
      pal(0.62, -0.1, 0.34, GOLDEN, { out: 0.1 }),
      pal(0.56, 0.7, 0.42, GOLDEN, { out: -0.1 }),
      pal(0.58, 0.44, -0.4, GOLDEN, { out: 0.12 }),
    ],
  }),
  'pebble-perch': own('It has a favourite stone, and has had it painted on.', {
    picture: picture(
      ['.sss.', 'sslss', 'sllss', 'sssss', '.sss.'],
      { s: 0x707a88, l: 0xb0bac4 },
      0.36,
      0.62,
    ),
  }),
  'kelp-wrasse': own('Some of the green has come with it.', {
    carries: [{ thing: 'garland', colors: [0x3a8a4a, 0x5ab05a, 0x2a6a4a] }],
  }),
  'rain-mullet': own('It has seen the forecast.', { carries: [umbrella(0xe04a4a, 0xfff4e4)] }),
  'reed-lancer': own('A reed after all. It is in flower.', {
    carries: [{ thing: 'posy', count: 4, colors: [0xffffff, 0xf4b8d8], second: G }],
  }),
  // ---- Coral Steps
  stepskipper: own('It has found a quicker way up.', {
    carries: [{ thing: 'stilts', color: 0xc89858, second: 0xe04a4a }],
  }),
  newelnose: own('Somebody has put the knob back on.', {
    carries: [{ thing: 'hat', shape: 'lid', color: 0xe8b840, second: 0xfff0a8 }],
  }),
  templebanner: own('This one flies the sun.', {
    picture: picture(['g..g..g', '..ggg..', 'ggggggg', '..ggg..', 'g..g..g'], { g: G }, 0.3, 0.68, {
      glows: true,
    }),
  }),
  'serenade-goby': own('Tonight it has brought its own music.', {
    picture: picture(NOTE, { n: D }, 0.4, 0.62),
    company: [pal(0.5, 0.2, 0.5, ROSY, { tilt: 20 })],
  }),
  'bootscrape-sole': own('One footprint. Whoever it was takes small shoes.', {
    picture: picture(['.dd.', 'dddd', 'dddd', '.dd.', '....', '.dd.'], { d: D }, 0.42, 0.62),
  }),
  // ---- Mistmere Fen
  eavesdropper: own('It has written it all down.', {
    picture: picture(
      ['wwwww', 'wdddw', 'wwwww', 'wddww', 'wwwww'],
      { w: W, d: 0x6a7488 },
      0.36,
      0.62,
    ),
  }),
  'doormat-sole': own('It says HI. There was no room for the rest.', {
    picture: picture(['h.h.i', 'h.h..', 'hhh.i', 'h.h.i', 'h.h.i'], { h: D, i: R }, 0.3, 0.7),
  }),
  'latchkey-tadpole': own('It has a key of its own.', { carries: [KEY] }),
  potlid: own('This one IS a lid.', {
    carries: [{ thing: 'hat', shape: 'lid', color: 0xc8d0d8, second: 0xffffff }],
  }),
  lingerling: own('It is a very old supper bell, and it was never given back.', {
    carries: [hung('bell')],
  }),
  // ---- Emberjaw Caldera
  bathplug: own('It still has its chain.', {
    carries: [{ thing: 'streamer', colors: [0xe8eef4, 0xa8b4c0] }],
  }),
  toastfork: own('No toast yet. But there is butter.', {
    carries: [{ thing: 'block', from: 0.72, color: 0xffe060, second: 0xfff8c0 }],
  }),
  footwarmer: own('It has a cover now, with a bobble.', {
    carries: [{ thing: 'sock', from: 0.52, color: 0xe04a4a, second: 0xffffff }],
  }),
  'farrier-eel': own('Seven nails, and all the luck still in it.', {
    picture: picture(['g.g.g.g'], { g: G }, 0.2, 0.8, { top: 0.4, bottom: 0.54, glows: true }),
  }),
  kippertie: own('It has been told about the tie, and has added a pin.', {
    picture: picture(['..w..', '.www.', 'wwgww', '.www.', '..w..'], { w: W, g: G }, 0.42, 0.62),
  }),
  // ---- Frostspire Reach
  'lone-mitten': own('It has found the other one.', {
    company: [twin(0.94, 0.62, -0.7, { back: true })],
  }),
  'hobnail-herring': own('One of the handful has come loose, and follows it.', {
    company: [twin(0.4, 1.3, -0.3)],
  }),
  'breath-char': own('Even slower. It has put on a scarf and is not going to be hurried.', {
    carries: [{ thing: 'scarf', color: 0x3a8ab0, second: 0xffffff }],
  }),
  skateblade: own('It can do an eight. It has had it done.', {
    picture: picture(['.ww.', 'w..w', '.ww.', 'w..w', '.ww.'], { w: W }, 0.4, 0.6),
  }),
  // ---- Swelter
  litterleaf: own('It has grown back.', { carries: [TWIG] }),
  padling: own('For emergencies.', {
    carries: [{ thing: 'hat', shape: 'straw', color: 0xf0d080, second: 0xe04a4a }],
  }),
  lampspitter: own('It has kept one of the lamps.', { carries: [LANTERN] }),
  skydrip: own('It has thought about the landing.', { carries: [umbrella(0x5a4ac0, 0xffe07a)] }),
  // ---- Old Daylight
  'not-home-yet': own('It is home. The light is on.', {
    carries: [{ thing: 'hut', wall: 0xf4e4c4, roof: 0xd85a4a, light: 0xffe07a }],
  }),
  wicklight: own('This is the one that the other ten thousand were lit from.', {
    carries: [CANDLE],
  }),
  cobblet: own('It is not worried any more. It has flowers.', {
    carries: [{ thing: 'posy', count: 5, colors: [0xffffff, 0xffd860, 0xf49ab0], second: G }],
  }),
  'inkwell-curl': own('It looks at you, and there is an eye on its side that does as well.', {
    picture: picture(
      ['.www.', 'wwdww', 'wdddw', 'wwdww', '.www.'],
      { w: W, d: 0x5a2a8a },
      0.4,
      0.64,
    ),
  }),
  // ---- The Dangles
  plumpdrop: own('It has been warned about itself.', { carries: [umbrella(0x3a8ab0, 0xffffff)] }),
  parasole: own('It has taken a second one, for a friend.', {
    company: [pal(0.4, 0.3, -0.5, SNOW, { out: 0.1 })],
  }),
  'mares-tail': own('A small horse was at the other end.', {
    carries: [{ thing: 'bow', at: 0.8, color: 0xe04a4a }],
  }),
  slantwise: own('An arrow says which way is up. It is wrong.', {
    picture: picture(ARROW, { a: R }, 0.4, 0.62),
  }),
  // ---- Stormcrown Isles
  'chain-bream': own('The next one is still holding on.', { company: [twin(0.86, 1.62, 0)] }),
  'bollard-blenny': own('A compliment from a very large boat.', { carries: [rope(0.3, 0.62, 4)] }),
  'oilskin-mullet': own('Not even now. Look at the umbrella: dry as well.', {
    carries: [umbrella(0xf0c040, 0x4a5a6a)],
  }),
  'compass-ray': own('Its tail points north, and flies the flags for it.', {
    carries: [{ thing: 'streamer', colors: [0xe04a4a, 0xffffff] }],
  }),
  'no-hurry-lump': own('Something has gone to sleep on it.', {
    company: [
      pal(0.4, 0.45, 0.42, GOLDEN, { look: { eyesAt: { along: 0.18, up: 0.2, shut: true } } }),
    ],
  }),
  // ---- The Sunken Choir
  'tenor-drum': own('The note that it comes in on. It is still early.', {
    picture: picture(NOTE, { n: W }, 0.42, 0.62),
  }),
  'candle-shrimp': own('Somebody lit it twice.', {
    company: [pal(0.3, -0.24, 0.34, GOLDEN, { tilt: 15 })],
  }),
  'plaster-parrot': own('It wears what is left of the cornice.', {
    carries: [{ thing: 'shards', shape: 'cube', count: 5, color: 0xfff8ec, second: 0xd8c8a8 }],
  }),
  'washday-jelly': own('One of them is its own after all. There is a heart on it.', {
    picture: picture(HEART, { r: R }, 0.3, 0.62),
  }),
  'kettle-crab': own('It has stopped the draught with a scarf.', {
    carries: [{ thing: 'scarf', color: 0xe04a4a, second: 0xffe0b0 }],
  }),
  // ---- The Godsdeep
  'inkwell-herring': own('It has blotted itself.', {
    picture: picture(['.dd..', 'dddd.', 'ddddd', '.ddd.', '...d.'], { d: 0x2a2a6a }, 0.36, 0.64),
  }),
  'crumb-worm': own('The whole biscuit.', {
    picture: picture(
      ['.bbb.', 'bdbbb', 'bbbdb', 'bdbbb', '.bbb.'],
      { b: 0xe0a860, d: 0x6a3a1a },
      0.3,
      0.5,
    ),
  }),
  'bowline-hagfish': own('Prouder still. It has done a second, with a bow in it.', {
    carries: [{ thing: 'bow', at: 0.4, color: 0xffd040 }],
  }),
  'sorry-fangtooth': own('It has brought flowers.', {
    carries: [{ thing: 'garland', colors: [0xf49ab0, 0xffffff, 0xffd860] }],
  }),
  'vain-angler': own('It has crowned itself.', { carries: [CROWN] }),
  'windowpane-catfish': own('What it had rather not discuss is a heart, and it is quite red.', {
    picture: picture(HEART, { r: R }, 0.3, 0.5),
  }),
  // ---- Small places, near and far
  'brush-dabbler': own('Three colours at once, and it calls that a picture.', {
    picture: picture(['rrggbb', 'rrggbb', '.rggb.'], { r: R, g: G, b: 0x3a8ae0 }, 0.34, 0.66),
  }),
  pouter: own('A friend asked. It does feel better.', {
    company: [pal(0.42, -0.16, 0.22, ROSY, { back: true })],
  }),
  sopling: own('It found the butter as well.', {
    picture: picture(['yyyy', 'yyyy', '.yy.'], { y: 0xffe860 }, 0.42, 0.62),
  }),
  stairperch: own('It has got to the top, and there is a flag.', {
    carries: [{ thing: 'streamer', colors: [0xe04a4a, 0xffffff, 0x3a8ae0] }],
  }),
  earworm: own('It has a chorus now.', {
    picture: picture(['n...n', 'n.n.n', 'n.n.n'], { n: G }, 0.24, 0.6, { glows: true }),
  }),
  purlfish: own('Mind the tail: this one is finished off, in a stripe.', {
    carries: [{ thing: 'sock', from: 0.66, color: 0xffd040, second: 0x3a8ab0 }],
  }),
  nodfin: own('It has gone to bed properly, with a candle for the stairs.', { carries: [CANDLE] }),
  'clasp-goby': own('It is locked. You may look.', { carries: [hung('lock')] }),
  'slipper-sole': own('There it is. It was under something.', {
    company: [twin(0.94, 0.62, -0.5)],
  }),
  'gravy-boat': own('Somebody has put it down, for the first time, on a doily.', {
    carries: [{ thing: 'garland', colors: [0xffffff, 0xf4e8d8] }],
  }),
  tinselback: own('The star was on the same shelf.', {
    picture: picture(STAR, { g: G }, 0.4, 0.62, { glows: true }),
  }),
  'since-tuesday': own('By Friday it had a crown.', { carries: [CROWN] }),
  'bung-goby': own('It found a bottle.', {
    carries: [{ thing: 'bottle', from: 0.36, color: 0x9ad8b8, second: 0xe4fff4, cork: 0xc89858 }],
  }),
  'matchstick-minnow': own('It has lit its one light.', { carries: [CANDLE] }),
  'pothole-puffer': own('Reported a twelfth time. Somebody has put up a lamp.', {
    carries: [LANTERN],
  }),
  snuffback: own('It was the first fish of somebody rather grand.', {
    picture: picture(['1.ss.', '1.s..', '1.ss.', '1..s.', '1.ss.'], { '1': G, s: W }, 0.36, 0.6),
  }),
  leftover: own('For whom it was being kept: there is a ribbon on it.', {
    carries: [
      ribbon(0xe04a4a, 0xffffff, 0.38, 0.52, 1),
      { thing: 'bow', at: 0.45, color: 0xe04a4a },
    ],
  }),
  'wake-herring': own('The boat came back for it.', { carries: [rope(0.18, 0.28, 2)] }),
  'ropeback-mackerel': own('They look like coiled line because they are.', {
    carries: [rope(0.3, 0.72, 6)],
  }),
  'needle-in-haste': own('It has met its thread.', {
    carries: [{ thing: 'streamer', colors: [0xe04a4a, 0xf49ab0] }],
  }),
  stalkling: own('You took it for a twig, and you were right.', { carries: [TWIG] }),
  leafturn: own('It has thought about it.', {
    carries: [{ thing: 'garland', colors: [0xe07a2a, 0xffc040, 0xc04a2a] }],
  }),
  afteryou: own('They have shaken hands on it, and there is a bow.', {
    carries: [{ thing: 'bow', at: 0.24, color: 0xffd040 }],
  }),
  'hermit-sprat': own('A shoal of two. It says that this is quite enough.', {
    company: [twin(0.8, 0.62, 0.42)],
  }),
  letterskate: own('The address was right, and it was a present.', {
    carries: [
      ribbon(0xe04a4a, 0xffb0b0, 0.4, 0.56, 1),
      { thing: 'bow', at: 0.48, color: 0xe04a4a },
    ],
  }),
  'plumb-bob': own('Quite straight, and now it can prove it.', { carries: [hung('weight')] }),
  'sealing-sprat': own('You may open it. It was for you.', {
    picture: picture(HEART, { r: 0xc82a3a }, 0.42, 0.64),
  }),
  'royal-jelly': own('For her.', { carries: [CROWN] }),
  'ticket-dab': own('Good for the way back too.', {
    picture: picture(TICK, { t: D }, 0.4, 0.62),
  }),
  'mossback-chub': own('It has come into flower.', {
    carries: [{ thing: 'posy', count: 6, colors: [0xffffff, 0xf49ab0, 0xffd860], second: G }],
  }),
  siftfin: own('This is the best that it has kept.', {
    carries: [
      {
        thing: 'shards',
        shape: 'sharp',
        count: 5,
        color: 0x8ae4ff,
        second: 0xffffff,
        glows: true,
      },
    ],
  }),
  'penny-roach': own('Tuppence.', {
    picture: picture(['222.', '..2.', '222.', '2...', '222.'], { '2': D }, 0.4, 0.6),
  }),
  'second-fiddler': own('First.', {
    picture: picture(['.1.', '11.', '.1.', '.1.', '111'], { '1': G }, 0.42, 0.6, { glows: true }),
  }),
  'greengage-minnow': own('Ripe.', { carries: [TWIG] }),
  'lost-glove': own('It has stopped looking, and there the other is.', {
    company: [twin(0.94, 0.66, 0.66, { back: true })],
  }),
  'odd-sock': own('A pair, though not of the same two.', {
    carries: [{ thing: 'sock', from: 0.5, color: 0x3aa05a, second: 0xffd040 }],
  }),
  'dotted-line': own('Somebody dared to. It has been tied together again.', {
    carries: [ribbon(0xffffff, 0xe04a4a, 0.44, 0.56, 1)],
  }),
  'damp-squib': own('Everything that it was going to be.', {
    carries: [
      {
        thing: 'shards',
        shape: 'sharp',
        count: 6,
        color: 0xffa030,
        second: 0xfff0a0,
        glows: true,
      },
    ],
  }),
  'workaday-roach': own('It has Wednesday off.', {
    carries: [{ thing: 'hat', shape: 'straw', color: 0xf0d080, second: 0x3a8ab0 }],
  }),
  wellyfish: own('Somebody has landed the other one.', { company: [twin(0.94, 1.5, 0)] }),
  tickfin: own('Sixty-one.', { company: [twin(0.6, 1.1, 0.34)] }),
  makeweight: own('With this, it is even.', { carries: [hung('weight', 0xc8d0d8)] }),
  'who-goes-there': own('Friend.', { picture: picture(HEART, { r: 0xf46a8a }, 0.4, 0.6) }),
};
