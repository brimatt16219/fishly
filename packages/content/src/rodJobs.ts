import type { AreaId, RarityId, TimeOfDay, Weather } from './types.ts';

/**
 * Three small jobs for every rod, each of a kind that suits it (task 5.31). They count what is
 * landed on that rod alone. Whoever has done all three may wear it gilded, which is a look and
 * nothing else. Goals are an evening's worth with the rod, and nothing asks for one named fish
 * or for one in a coat that luck alone brings.
 */
export interface RodJob {
  goal: number;
  time?: readonly TimeOfDay[];
  weather?: readonly Weather[];
  area?: AreaId;
  /** This rare, or rarer. */
  rarity?: RarityId;
  clean?: true;
  /** One after another: a fish that is not clean, or gets away, begins it again. */
  inARow?: true;
  /** In any coat. */
  coat?: true;
  size?: 'giant' | 'tiny';
  baited?: true;
  shoal?: true;
  /** Out of lava. */
  lava?: true;
  /** Counted in whole kilograms and not in fish. */
  kilos?: true;
}
export type RodJobs = readonly [RodJob, RodJob, RodJob];

const any = (goal: number): RodJob => ({ goal });
const by = (time: readonly TimeOfDay[], goal: number): RodJob => ({ goal, time });
const night = (goal: number): RodJob => by(['night'], goal);
const under = (weather: readonly Weather[], goal: number): RodJob => ({ goal, weather });
const at = (area: AreaId, goal: number): RodJob => ({ goal, area });
const clean = (goal: number): RodJob => ({ goal, clean: true });
const row = (goal: number): RodJob => ({ goal, clean: true, inARow: true });
const rare = (goal: number, rarity: RarityId = 'rare'): RodJob => ({ goal, rarity });
const coats = (goal: number): RodJob => ({ goal, coat: true });
const giants = (goal: number): RodJob => ({ goal, size: 'giant' });
const baited = (goal: number): RodJob => ({ goal, baited: true });
const shoal = (goal: number): RodJob => ({ goal, shoal: true });
const lava = (goal: number): RodJob => ({ goal, lava: true });
const kilos = (goal: number): RodJob => ({ goal, kilos: true });

/** By the rod's id. A test fails for a rod without them, and for two rods with the same three. */
export const ROD_JOBS: Readonly<Record<string, RodJobs>> = {
  // ---- Sold and given on the way to the Caldera
  'driftwood-rod': [any(25), at('lanternquay', 15), clean(5)],
  'quayside-rod': [at('lanternquay', 40), by(['day'], 20), clean(15)],
  'all-thumbs-rod': [any(40), clean(5), rare(2)],
  'lamplighter-rod': [night(30), by(['dusk'], 15), clean(20)],
  'latelight-rod': [night(25), clean(20), rare(3)],
  'buttress-rod': [kilos(300), at('coral-steps', 25), clean(20)],
  'derrick-rod': [at('midway-isles', 25), at('open-sea', 25), kilos(200)],
  'bollard-rod': [any(50), row(5), under(['wind', 'storm'], 15)],
  'stairwright-rod': [at('coral-steps', 40), clean(30), rare(5)],
  'mothwing-rod': [baited(50), night(25), at('midway-isles', 20)],
  'windpipe-rod': [under(['wind', 'storm'], 40), any(60), rare(4)],
  'slowcoach-rod': [clean(40), by(['dawn'], 15), rare(5)],
  'wishribbon-rod': [rare(10), coats(12), rare(2, 'epic')],
  'spillway-rod': [any(80), shoal(20), under(['rain'], 20)],
  'eighth-cup-rod': [kilos(250), at('coral-steps', 20), clean(24)],
  'long-dipper': [under(['rain', 'fog'], 20), at('near-isles', 35), clean(22)],
  'compromise-rod': [night(20), at('near-isles', 30), clean(22)],
  'last-round-rod': [under(['storm', 'wind'], 25), at('near-isles', 40), rare(6)],
  'nine-lanterns-rod': [night(30), at('near-isles', 40), row(9)],
  'old-hand-rod': [night(40), rare(12), row(12)],
  'kettle-lid-rod': [under(['rain', 'fog'], 35), kilos(1_500), row(10)],
  'pothook-rod': [lava(30), by(['dawn', 'dusk'], 20), clean(25)],
  'contrary-rod': [night(30), under(['rain', 'fog'], 25), rare(6)],
  'reefheart-rod': [coats(30), at('coral-steps', 50), clean(40)],
  'pendulum-rod': [night(30), by(['day'], 30), row(6)],
  'mosaic-rod': [coats(35), baited(30), any(70)],
  'bogoak-rod': [kilos(800), at('mistmere-fen', 30), row(8)],
  'gullwake-rod': [shoal(40), at('open-sea', 40), clean(32)],
  'reedwhistle-rod': [any(90), at('mistmere-fen', 40), under(['wind'], 20)],
  'strayfire-rod': [rare(14), night(30), rare(3, 'epic')],
  'ferrypole-rod': [at('mistmere-fen', 50), under(['fog'], 20), clean(40)],
  'manyhands-rod': [clean(50), rare(10), any(100)],
  'borrowed-reed-rod': [baited(60), at('mistmere-fen', 35), clean(35)],
  'highflier-rod': [row(8), at('ember-isles', 30), clean(45)],
  'toothpick-rod': [lava(40), kilos(1_200), clean(35)],
  'tenth-lamp-rod': [by(['dusk', 'night'], 50), rare(12), clean(40)],
  'ithmere-rod': [night(40), coats(15), row(8)],
  'quickmatch-rod': [any(100), at('emberjaw-caldera', 35), by(['dawn'], 15)],
  'nightjar-rod': [by(['dusk'], 20), night(45), clean(30)],
  'held-breath-rod': [row(7), rare(10), kilos(700)],
  'longstraw-rod': [rare(18), coats(20), rare(4, 'epic')],
  'one-for-each-rod': [at('midway-isles', 45), by(['dusk', 'night'], 45), any(100)],
  'finders-keepers-rod': [any(110), at('midway-isles', 50), clean(40)],
  'slow-waltz-rod': [night(50), row(13), rare(18)],
  'evening-gun-rod': [by(['dusk'], 40), giants(3), rare(16)],
  // ---- Burnishaw
  'on-the-dot-rod': [clean(50), at('midway-isles', 45), row(12)],
  'some-assembly-rod': [any(110), kilos(3_500), at('midway-isles', 50)],
  'head-of-steam-rod': [any(130), rare(18), giants(4)],
  'return-to-sender-rod': [by(['day'], 45), clean(45), rare(16)],
  // ---- Gracefall
  'cornerstone-rod': [kilos(5_200), clean(55), by(['day'], 60)],
  'pretender-rod': [any(120), row(14), by(['night'], 45)],
  'shall-we-rod': [by(['dusk'], 45), rare(24), giants(6)],
  'fine-point-rod': [row(16), rare(8, 'epic'), clean(80)],
  // ---- Thunderhearth
  'stand-back-rod': [kilos(4_000), any(115), giants(3)],
  'happy-medium-rod': [clean(60), by(['dawn', 'dusk'], 45), rare(18)],
  'touch-and-go-rod': [row(14), clean(65), rare(6, 'epic')],
  'twice-in-one-place-rod': [under(['storm', 'rain'], 60), rare(10, 'epic'), giants(8)],
  // ---- Nodaway
  'loose-ends-rod': [clean(70), rare(20), row(14)],
  'this-way-up-rod': [any(140), night(50), giants(8)],
  'some-of-each-rod': [coats(14), any(150), rare(20)],
  'heavy-hint-rod': [rare(10, 'epic'), giants(10), night(60)],
  // ---- Glowering
  'not-that-way-rod': [any(110), row(12), kilos(2_600)],
  'on-second-thoughts-rod': [any(120), rare(18), giants(4)],
  'for-better-or-worse-rod': [by(['dusk', 'night'], 45), rare(24), clean(55)],
  'up-all-night-rod': [by(['night'], 60), rare(10, 'epic'), giants(8)],
  // ---- Duskquill
  'eternal-student-rod': [any(130), row(12), clean(60)],
  'as-i-recall-rod': [rare(22), by(['dusk', 'night'], 60), clean(55)],
  'one-of-three-rod': [night(50), row(14), rare(20)],
  'wishful-thinking-rod': [night(60), rare(9, 'epic'), giants(8)],
  // ---- Longwhile
  'all-year-round-rod': [any(115), by(['dawn'], 25), kilos(3_000)],
  'left-with-a-neighbour-rod': [any(125), clean(45), rare(20)],
  'in-that-order-rod': [row(13), clean(60), by(['dusk'], 40)],
  'dark-at-noon-rod': [by(['day'], 70), rare(9, 'epic'), giants(7)],
  // ---- Highlorn
  'wide-awake-rod': [by(['day'], 35), by(['dawn'], 25), clean(38)],
  'far-answer-rod': [clean(48), by(['dusk'], 30), row(11)],
  'stones-throw-rod': [any(110), row(12), kilos(3_800)],
  'weather-permitting-rod': [under(['rain', 'storm'], 45), any(130), rare(20)],
  'sit-up-late-rod': [by(['dusk', 'night'], 40), at('midway-isles', 35), clean(35)],
  'last-straw-rod': [any(60), under(['fog', 'rain'], 25), giants(2)],
  'elbow-grease-rod': [by(['day'], 40), at('near-isles', 45), row(8)],
  'likewise-rod': [at('midway-isles', 50), any(120), rare(18)],
  'curtains-drawn-rod': [night(35), by(['dusk'], 25), clean(38)],
  'crumbs-rod': [by(['dawn', 'day'], 35), at('midway-isles', 40), row(7)],
  'lullaby-rod': [night(45), row(12), rare(15)],
  'second-pocket-rod': [night(50), kilos(4_000), rare(20)],
  'day-job-rod': [by(['day'], 45), night(60), row(14)],
  'softshoe-rod': [night(40), at('midway-isles', 40), clean(40)],
  'moonrake-rod': [night(50), coats(25), clean(45)],
  'fourwater-rod': [any(100), row(8), at('open-sea', 30)],
  'cradlerail-rod': [night(40), clean(50), lava(30)],
  // ---- Frostspire and Swelter
  'sledge-runner-rod': [at('frostspire-reach', 50), any(110), under(['wind'], 20)],
  'brolly-rod': [under(['rain'], 40), at('swelter', 40), clean(40)],
  'second-knock-rod': [giants(4), kilos(1_500), clean(35)],
  'snooze-rod': [night(45), clean(45), rare(12)],
  'shinbone-rod': [kilos(3_000), giants(2), row(9)],
  'clearpane-rod': [rare(20), coats(22), rare(5, 'epic')],
  'fortieth-step-rod': [giants(4), kilos(2_500), at('frostspire-reach', 35)],
  'sprig-rod': [by(['day'], 45), at('swelter', 35), any(110)],
  'cutting-rod': [at('ember-isles', 40), by(['dusk'], 20), rare(12)],
  'long-thaw-rod': [at('frostspire-reach', 60), by(['dawn'], 20), clean(45)],
  'grabble-rod': [kilos(2_500), at('lashings', 40), giants(6)],
  'long-splice-rod': [any(80), at('lashings', 30), clean(35)],
  'jury-rig-rod': [any(120), at('lashings', 60), coats(25)],
  'hundredheat-rod': [lava(50), row(10), at('emberjaw-caldera', 60)],
  'orrowen-rod': [clean(50), at('frostspire-reach', 45), coats(20)],
  'same-old-stick-rod': [at('lanternquay', 30), any(120), rare(10)],
  'pinhook-rod': [{ goal: 20, size: 'tiny' }, any(110), at('coral-steps', 20)],
  'magpie-shelf-rod': [any(120), coats(20), by(['day'], 50)],
  'errand-pole-rod': [any(100), baited(40), at('lanternquay', 25)],
  'slowfrost-rod': [at('frostspire-reach', 70), coats(35), clean(55)],
  'rainstick-rod': [under(['rain'], 50), at('swelter', 60), coats(35)],
  'say-again-rod': [any(120), clean(45), at('open-sea', 40)],
  // ---- Stormcrown
  'weatherwise-rod': [
    under(['rain', 'fog'], 40),
    under(['clear'], 40),
    under(['wind', 'storm'], 40),
  ],
  'count-of-seven-rod': [any(140), rare(14), row(7)],
  'mooring-rod': [kilos(5_000), giants(3), at('stormcrown-isles', 40)],
  'weatherback-rod': [under(['wind', 'rain', 'storm'], 60), at('open-sea', 45), clean(50)],
  'crown-prong-rod': [at('stormcrown-isles', 70), under(['storm'], 25), coats(40)],
  // ---- Old Daylight
  'stand-still-rod': [any(130), at('old-daylight', 45), clean(50)],
  'elder-rod': [clean(60), at('old-daylight', 45), rare(15)],
  'amberline-rod': [at('old-daylight', 70), by(['dusk'], 25), coats(40)],
  'good-company-rod': [any(130), shoal(40), clean(50)],
  // ---- The Dangles
  'counterweight-rod': [any(140), at('the-dangles', 45), kilos(8_000)],
  'second-bite-rod': [clean(60), at('the-dangles', 50), row(12)],
  'skyhook-rod': [at('the-dangles', 80), under(['rain'], 40), coats(45)],
  // ---- The Choir and the Godsdeep
  'spare-verse-rod': [clean(60), at('sunken-choir', 50), rare(15)],
  'pitch-pipe-rod': [any(140), at('sunken-choir', 45), by(['dawn'], 25)],
  'clamorne-rod': [night(50), coats(25), at('sunken-choir', 55)],
  'upbeat-rod': [row(10), at('sunken-choir', 40), clean(55)],
  'rose-window-rod': [at('sunken-choir', 80), by(['day'], 50), coats(45)],
  'two-waters-rod': [any(140), at('open-sea', 50), rare(15)],
  'whole-chord-rod': [clean(80), coats(20), row(12)],
  'not-today-rod': [at('godsdeep', 50), row(10), rare(16)],
  'dead-weight-rod': [kilos(8_000), at('godsdeep', 45), any(130)],
  'still-on-line-rod': [clean(60), night(50), at('godsdeep', 55)],
  'wick-rod': [night(55), at('godsdeep', 40), clean(50)],
  'night-light-rod': [at('godsdeep', 80), night(60), coats(45)],
  'any-old-rod': [any(150), baited(60), rare(25)],
  'bare-hook-rod': [clean(40), row(8), rare(10, 'epic')],
  // ---- Instruments, and what is warm
  'tin-banjo-rod': [any(110), at('swelter', 40), row(5)],
  'soup-drum-rod': [clean(60), at('stormcrown-isles', 45), night(45)],
  'squeezebox-rod': [any(150), at('sunken-choir', 45), rare(14)],
  'bed-warmer-rod': [at('frostspire-reach', 45), night(35), clean(35)],
  'toasting-fork-rod': [baited(70), at('frostspire-reach', 40), by(['dawn'], 20)],
  'stovepipe-rod': [clean(55), at('frostspire-reach', 50), rare(12)],
};
