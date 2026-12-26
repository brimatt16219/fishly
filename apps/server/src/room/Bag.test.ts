import { CONTENT } from '@fishly/content/secret';
import { type BookRecord, type CaughtFish, MOST_BAIT, saleValue } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { Bag } from './Bag.ts';

const sprat: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 500,
  size: 'normal',
  value: 0,
  xp: 5,
  clean: true,
  isNew: false,
};

/** An item id in the shape the room gives one. */
const id = (n: number): string => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const spratPrice = (): number => {
  const species = CONTENT.fish.find((fish) => fish.id === 'dock-sprat');
  if (!species) throw new Error('No sprat');
  return saleValue(species.pricePerKg, 500, CONTENT.rules);
};

describe('the fish bag', () => {
  it('holds the game data’s number of fish, and is full at that many', () => {
    const bag = new Bag(CONTENT);
    expect(bag.capacity).toBe(CONTENT.bags[0]?.holds);
    for (let n = 0; n < bag.capacity - 1; n++) bag.add(id(n), sprat);
    expect(bag.full).toBe(false);
    bag.add(id(999), sprat);
    expect(bag.full).toBe(true);
    expect(bag.release(id(0))).toEqual({ ok: true });
    expect(bag.full).toBe(false);
  });

  it('sells a fish for what the game data says it is worth, whatever the catch said', () => {
    const bag = new Bag(CONTENT, { coins: 10, fish: [], rods: [] });
    bag.add(id(1), { ...sprat, value: 99999 });
    expect(bag.view().fish[0]?.value).toBe(spratPrice());
    expect(bag.sell(id(1))).toMatchObject({ ok: true, itemIds: [id(1)], coins: spratPrice() });
    expect(bag.coins).toBe(10 + spratPrice());
    expect(bag.view().fish).toEqual([]);
    expect(bag.sell(id(1))).toEqual({ ok: false, problem: 'unknown' });
  });

  it('sells a mastered species for 5% more, and others for the same', () => {
    const catches = { 'dock-sprat': 199 };
    const bag = new Bag(CONTENT, undefined, (id) => (id === 'dock-sprat' ? catches[id] : 0));
    bag.add(id(1), { ...sprat, grams: 100_000 });
    bag.add(id(2), { ...sprat, fishId: 'pier-darter', grams: 100_000 });
    const [plain, other] = bag.view().fish.map((fish) => fish.value);
    // Fish already in the bag gain too, the moment the tier is reached.
    catches['dock-sprat'] = 200;
    const [more, same] = bag.view().fish.map((fish) => fish.value);
    expect(more).toBe(Math.round((plain ?? 0) * 1.05));
    expect(same).toBe(other);
    expect(bag.sell(id(1))).toMatchObject({ ok: true, coins: more });
  });

  it('pays more for a special fish, up to the limit, and says what is special in the view', () => {
    const bag = new Bag(CONTENT, undefined, () => 200);
    bag.add(id(1), { ...sprat, grams: 100_000 });
    bag.add(id(2), { ...sprat, grams: 100_000, shiny: true });
    bag.add(id(3), { ...sprat, grams: 100_000, shiny: true, blessed: true, coat: 'glass' });
    const [plain, shiny, all] = bag.view().fish;
    const species = CONTENT.fish.find((fish) => fish.id === 'dock-sprat');
    const price = (times: number[]) =>
      saleValue(species?.pricePerKg ?? 0, 100_000, CONTENT.rules, times);
    expect(plain?.value).toBe(price([1.05]));
    expect(shiny).toMatchObject({ value: price([5, 1.05]), shiny: true });
    // Mastery's 5% does not go past the limit either.
    expect(all).toMatchObject({ value: price([25]), shiny: true, blessed: true, coat: 'glass' });
    expect(plain).not.toHaveProperty('shiny');
    expect(bag.sell(id(2))).toMatchObject({ ok: true, coins: price([5, 1.05]) });
  });

  it('keeps favourites from being sold or let go, and leaves them out of Sell all', () => {
    const bag = new Bag(CONTENT);
    bag.add(id(1), sprat);
    bag.add(id(2), sprat);
    bag.add(id(3), sprat);
    expect(bag.favourite(id(2), true)).toEqual({ ok: true });
    expect(bag.sell(id(2))).toEqual({ ok: false, problem: 'favourite' });
    expect(bag.release(id(2))).toEqual({ ok: false, problem: 'favourite' });
    expect(bag.sellAll()).toMatchObject({
      ok: true,
      itemIds: [id(1), id(3)],
      coins: spratPrice() * 2,
    });
    expect(bag.view().fish.map((fish) => fish.id)).toEqual([id(2)]);
    expect(bag.sellAll()).toEqual({ ok: false, problem: 'empty' });
    bag.favourite(id(2), false);
    expect(bag.sell(id(2)).ok).toBe(true);
  });

  it('sells a rod for its price, once, and only one the shop sells', () => {
    const bag = new Bag(CONTENT, { coins: 600, fish: [], rods: [] });
    expect(bag.view().rods).toEqual(['driftwood-rod']);
    expect(bag.buy('driftwood-rod', 1)).toEqual({ ok: false, problem: 'owned' });
    expect(bag.buy('golden-rod', 1)).toEqual({ ok: false, problem: 'unknown' });
    expect(bag.buy('lamplighter-rod', 1)).toEqual({ ok: false, problem: 'level' });
    const deed = ['a-lamp-for-the-late'];
    expect(bag.buy('lamplighter-rod', 9)).toEqual({ ok: false, problem: 'deed' });
    expect(bag.buy('lamplighter-rod', 9, [], deed)).toEqual({ ok: false, problem: 'coins' });
    expect(bag.owns('quayside-rod')).toBe(false);
    expect(bag.buy('quayside-rod', 1)).toEqual({
      ok: true,
      id: 'quayside-rod',
      count: 1,
      price: 500,
    });
    expect(bag.coins).toBe(100);
    expect(bag.owns('quayside-rod')).toBe(true);
    expect(bag.buy('quayside-rod', 1)).toEqual({ ok: false, problem: 'owned' });
    expect(bag.view().rods).toEqual(['driftwood-rod', 'quayside-rod']);
  });

  it('asks for the rod’s level', () => {
    const levelled = {
      ...CONTENT,
      rods: CONTENT.rods.map((rod) => (rod.id === 'quayside-rod' ? { ...rod, level: 5 } : rod)),
    };
    const bag = new Bag(levelled, { coins: 600, fish: [], rods: [] });
    expect(bag.buy('quayside-rod', 4)).toEqual({ ok: false, problem: 'level' });
    expect(bag.coins).toBe(600);
    expect(bag.buy('quayside-rod', 5).ok).toBe(true);
  });

  it('sells the Reefheart only to someone who has caught half its page and done its deed', () => {
    const bag = new Bag(CONTENT, { coins: 30_000, fish: [], rods: [] });
    const book = CONTENT.fish
      .filter((fish) => fish.area === 'coral-steps')
      .slice(0, 9)
      .map((fish) => ({
        fishId: fish.id,
        catches: 1,
        heaviestGrams: 100,
        giant: false,
        tiny: false,
        shiny: false,
        blessed: false,
        coats: [],
        sinceShiny: 1,
      }));
    expect(bag.buy('reefheart-rod', 30)).toEqual({ ok: false, problem: 'needs' });
    expect(bag.buy('reefheart-rod', 30, book.slice(1))).toEqual({ ok: false, problem: 'needs' });
    expect(bag.buy('reefheart-rod', 30, book)).toEqual({ ok: false, problem: 'deed' });
    expect(bag.coins).toBe(30_000);
    const done = ['its-face-to-the-wall'];
    expect(bag.buy('reefheart-rod', 30, book, done)).toMatchObject({ ok: true, price: 30_000 });
    expect(bag.coins).toBe(0);
  });

  it('starts from what the player carried in', () => {
    const bag = new Bag(CONTENT, {
      coins: 42,
      fish: [
        {
          id: id(7),
          fishId: 'dock-sprat',
          grams: 500,
          size: 'normal',
          clean: true,
          favourite: true,
        },
      ],
      rods: ['lamplighter-rod'],
    });
    expect(bag.view()).toEqual({
      coins: 42,
      bagId: 'old-satchel',
      capacity: CONTENT.bags[0]?.holds,
      fish: [
        {
          id: id(7),
          fishId: 'dock-sprat',
          grams: 500,
          size: 'normal',
          value: spratPrice(),
          favourite: true,
        },
      ],
      rods: ['driftwood-rod', 'lamplighter-rod'],
      landedWith: {},
      baits: [],
      bait: null,
      bobbers: ['red-cap'],
      bobber: 'red-cap',
      charms: [],
      worn: [],
      boats: [],
      pouch: {},
      since: {},
      traps: [],
      nets: [],
      keys: [],
      recipe: null,
      net: null,
      enchants: {},
      candle: 0,
    });
  });
});

describe('gear', () => {
  const record = (fishId: string, change: Partial<BookRecord> = {}): BookRecord => ({
    fishId,
    catches: 1,
    heaviestGrams: 100,
    giant: false,
    tiny: false,
    shiny: false,
    blessed: false,
    coats: [],
    sinceShiny: 1,
    ...change,
  });
  const rich = { coins: 10_000, fish: [], rods: [] };

  it('sells bait by the piece, to players of its level, up to the most that can be held', () => {
    const bag = new Bag(CONTENT, rich);
    expect(bag.buyBait('lugworm', 10, 1)).toEqual({
      ok: true,
      id: 'lugworm',
      count: 10,
      price: 20,
    });
    expect(bag.coins).toBe(9980);
    expect(bag.view().baits).toEqual([{ id: 'lugworm', count: 10 }]);
    expect(bag.buyBait('bloodmoon-leech', 1, 17)).toEqual({ ok: false, problem: 'level' });
    expect(bag.buyBait('bloodmoon-leech', 1, 18)).toMatchObject({ ok: true, price: 25 });
    expect(bag.buyBait('moon-cheese', 1, 99)).toEqual({ ok: false, problem: 'unknown' });
    expect(new Bag(CONTENT).buyBait('lugworm', 1, 1)).toEqual({ ok: false, problem: 'coins' });
    const full = new Bag(CONTENT, { ...rich, baits: { lugworm: MOST_BAIT - 5 } });
    expect(full.buyBait('lugworm', 10, 1)).toEqual({ ok: false, problem: 'full' });
    expect(full.coins).toBe(rich.coins);
  });

  it('puts on the hook only bait the player has, and leaves it bare when the last is gone', () => {
    const bag = new Bag(CONTENT, { ...rich, baits: { lugworm: 2 } });
    expect(bag.useBait('eel-strip')).toEqual({ ok: false, problem: 'unknown' });
    expect(bag.useBait('lugworm')).toEqual({ ok: true });
    expect(bag.loadout.bait?.id).toBe('lugworm');
    expect(bag.spendBait('lugworm')).toEqual({ spent: true, bare: false });
    expect(bag.spendBait('lugworm')).toEqual({ spent: true, bare: true });
    expect(bag.spendBait('lugworm')).toEqual({ spent: false, bare: false });
    expect(bag.loadout.bait).toBeUndefined();
    expect(bag.view()).toMatchObject({ bait: null, baits: [] });
    expect(bag.useBait('lugworm')).toEqual({ ok: false, problem: 'unknown' });
  });

  it('sells bobbers once, and never an earned one', () => {
    const bag = new Bag(CONTENT, rich);
    expect(bag.view()).toMatchObject({ bobbers: ['red-cap'], bobber: 'red-cap' });
    expect(bag.useBobber('bath-duck')).toEqual({ ok: false, problem: 'unknown' });
    expect(bag.buyBobber('bath-duck')).toMatchObject({ ok: true, price: 250 });
    expect(bag.buyBobber('bath-duck')).toEqual({ ok: false, problem: 'owned' });
    expect(bag.buyBobber('red-cap')).toEqual({ ok: false, problem: 'owned' });
    expect(bag.buyBobber('golden-float')).toEqual({ ok: false, problem: 'unknown' });
    expect(bag.useBobber('bath-duck')).toEqual({ ok: true });
    expect(bag.gear.bobber).toBe('bath-duck');
  });

  it('wears as many charms as the level has slots for, and only earned ones', () => {
    const charms = ['worn-cork', 'moth-jar', 'smooth-stone', 'bait-tin'];
    const bag = new Bag(CONTENT, { ...rich, charms });
    expect(bag.wearCharm('worn-cork', true, 9)).toEqual({ ok: false, problem: 'slots' });
    expect(bag.wearCharm('worn-cork', true, 10)).toEqual({ ok: true });
    // Putting on what is worn changes nothing, and does not count twice.
    expect(bag.wearCharm('worn-cork', true, 10)).toEqual({ ok: true });
    expect(bag.wearCharm('moth-jar', true, 39)).toEqual({ ok: false, problem: 'slots' });
    expect(bag.wearCharm('moth-jar', true, 40)).toEqual({ ok: true });
    expect(bag.wearCharm('bright-scale', true, 300)).toEqual({ ok: false, problem: 'unknown' });
    expect(bag.view().worn).toEqual(['worn-cork', 'moth-jar']);
    expect(bag.loadout.charms.map((charm) => charm.id)).toEqual(['worn-cork', 'moth-jar']);
    expect(bag.wearCharm('worn-cork', false, 10)).toEqual({ ok: true });
    expect(bag.view().worn).toEqual(['moth-jar']);
  });

  it('gives what the book has earned, once', () => {
    const bag = new Bag(CONTENT, rich);
    expect(bag.earn([record('pier-darter')])).toEqual([]);
    const all = CONTENT.fish.map((fish) => record(fish.id));
    expect(bag.earn(all)).toEqual([
      { kind: 'charm', id: 'harbour-knot' },
      { kind: 'charm', id: 'worn-cork' },
      { kind: 'charm', id: 'moth-jar' },
      { kind: 'charm', id: 'salt-compass' },
      { kind: 'charm', id: 'keepers-pebble' },
      { kind: 'charm', id: 'thimble-bell' },
      { kind: 'charm', id: 'warm-penny' },
      { kind: 'charm', id: 'unmelting-pane' },
      { kind: 'bobber', id: 'quay-lantern' },
      { kind: 'bobber', id: 'little-whale' },
      { kind: 'bobber', id: 'dreaming-god' },
      { kind: 'bobber', id: 'swallowed-bell' },
      { kind: 'bobber', id: 'counted-sheep' },
      { kind: 'bobber', id: 'raised-hand' },
      { kind: 'bobber', id: 'odd-mitten' },
      { kind: 'bobber', id: 'moth-lamp' },
      // One of every fish there is comes to more than 500 catches.
      { kind: 'boat', id: 'barrel-raft' },
      { kind: 'boat', id: 'paper-ship' },
      { kind: 'boat', id: 'scallop' },
      { kind: 'boat', id: 'lily-pad' },
      { kind: 'boat', id: 'fire-basket' },
      { kind: 'boat', id: 'ice-floe' },
      { kind: 'boat', id: 'blown-umbrella' },
      { kind: 'boat', id: 'pipe-organ' },
      { kind: 'boat', id: 'night-barge' },
      { kind: 'boat', id: 'rib-boat' },
      { kind: 'boat', id: 'lost-cloud' },
    ]);
    expect(bag.earn(all)).toEqual([]);
    expect(bag.useBobber('quay-lantern')).toEqual({ ok: true });
    // Still theirs when the page is no longer finished, as when fish are added to it.
    expect(bag.earn(all.slice(1))).toEqual([]);
    expect(bag.view().charms).toEqual([
      'harbour-knot',
      'worn-cork',
      'moth-jar',
      'salt-compass',
      'keepers-pebble',
      'thimble-bell',
      'warm-penny',
      'unmelting-pane',
    ]);
  });

  it('comes back as it was, and drops what is not theirs', () => {
    const saved = {
      ...rich,
      baits: { lugworm: 3 },
      bobbers: ['bath-duck'],
      charms: ['worn-cork'],
      bait: 'lugworm',
      bobber: 'bath-duck',
      worn: ['worn-cork', 'moth-jar'],
    };
    expect(new Bag(CONTENT, saved).gear).toEqual({
      bait: 'lugworm',
      bobber: 'bath-duck',
      worn: ['worn-cork'],
    });
    const gone = { ...saved, bait: 'eel-strip', bobber: 'golden-float', worn: [] };
    expect(new Bag(CONTENT, gone).gear).toEqual({ bait: null, bobber: 'red-cap', worn: [] });
  });
});

describe('larger bags', () => {
  const rich = { coins: 10_000_000, fish: [], rods: [] };

  it('are bought in order, each once, from their level and for their price', () => {
    const bag = new Bag(CONTENT, { ...rich, coins: 1000 });
    expect(bag.buyBag('oilskin-pack', 300)).toEqual({ ok: false, problem: 'order' });
    expect(bag.buyBag('old-satchel', 300)).toEqual({ ok: false, problem: 'owned' });
    expect(bag.buyBag('magic-sack', 300)).toEqual({ ok: false, problem: 'unknown' });
    expect(bag.buyBag('wicker-creel', 1)).toEqual({
      ok: true,
      id: 'wicker-creel',
      count: 1,
      price: 200,
    });
    // A second press of the same button buys nothing more.
    expect(bag.buyBag('wicker-creel', 1)).toEqual({ ok: false, problem: 'owned' });
    expect(bag.buyBag('oilskin-pack', 7)).toEqual({ ok: false, problem: 'level' });
    expect(bag.buyBag('oilskin-pack', 8)).toEqual({ ok: false, problem: 'coins' });
    expect(bag.view()).toMatchObject({ coins: 800, bagId: 'wicker-creel', capacity: 40 });
  });

  it('make room at once in a full bag, up to the largest', () => {
    const bag = new Bag(CONTENT, rich);
    for (let n = 0; n < 30; n++) bag.add(id(n), sprat);
    expect(bag.full).toBe(true);
    for (const size of CONTENT.bags.slice(1)) {
      expect(bag.buyBag(size.id, 300).ok).toBe(true);
      expect(bag.capacity).toBe(size.holds);
      expect(bag.full).toBe(false);
    }
    expect(bag.capacity).toBe(150);
  });

  it('are the largest of those saved, whatever their order, and never less than the first', () => {
    const saved = { ...rich, bags: ['oilskin-pack', 'wicker-creel'] };
    expect(new Bag(CONTENT, saved).capacity).toBe(50);
    expect(new Bag(CONTENT, { ...rich, bags: ['long-gone'] }).capacity).toBe(30);
  });
});

describe('Sell all up to a rarity', () => {
  it('sells those and leaves the rest and the favourites', () => {
    const bag = new Bag(CONTENT);
    bag.add(id(1), sprat);
    bag.add(id(2), { ...sprat, fishId: 'kelp-wrasse' });
    bag.add(id(3), { ...sprat, fishId: 'wickfish', grams: 2000 });
    bag.add(id(4), sprat);
    bag.favourite(id(4), true);
    expect(bag.sellAll('priceless')).toEqual({ ok: false, problem: 'empty' });
    expect(bag.sellAll('common')).toMatchObject({
      ok: true,
      itemIds: [id(1)],
      coins: spratPrice(),
    });
    expect(bag.sellAll('common')).toEqual({ ok: false, problem: 'empty' });
    expect(bag.sellAll('rare')).toMatchObject({ itemIds: [id(2)] });
    expect(bag.view().fish.map((fish) => fish.id)).toEqual([id(3), id(4)]);
  });
});
