import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from './audit.ts';
import { type OpenDatabase, openDatabase } from './database.ts';
import { giveBack, type Mend, mendView, mendWords, readMend, wrongReason } from './mending.ts';
import { PlayerStore } from './PlayerStore.ts';
import { ledger, players } from './schema.ts';
import { checkSoundness } from './soundness.ts';

let database: OpenDatabase;
let store: PlayerStore;
beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
}, 60_000);
afterAll(() => database.close());

const person = async (name: string): Promise<string> => {
  const { id } = await store.devPlayer(`mend-${name}`, 'driftwood-rod');
  await database.db.update(players).set({ name }).where(eq(players.id, id));
  return id;
};
const mendOf = (...words: string[]): Mend => {
  const read = readMend(words);
  if ('wrong' in read) throw new Error(read.wrong);
  return read.mend;
};
const WHY = 'Lost as the server stopped';
const linesOf = async (playerId: string) =>
  (await database.db.select().from(ledger).where(eq(ledger.playerId, playerId))).map(
    ({ change, balance, reason }) => ({ change, balance, reason }),
  );

describe('reading what is to be given back', () => {
  it('knows coins, fish as they were, things and what is counted', () => {
    expect(mendOf('coins', '500')).toEqual({ give: 'coins', coins: 500 });
    expect(mendOf('fish', 'dock-sprat', '60', 'shiny', 'coat=mossback')).toMatchObject({
      grams: 60,
      size: 'normal',
      variant: { shiny: true, coat: 'mossback' },
    });
    expect(mendOf('fish', 'dock-sprat')).toMatchObject({ size: 'normal', variant: {} });
    expect(mendWords(mendOf('fish', 'dock-sprat', '60', 'shiny', 'coat=mossback'))).toBe(
      'Shiny Mossback Dock Sprat, 60 g',
    );
    expect(mendOf('rod', 'quayside-rod')).toMatchObject({ give: 'thing', kind: 'rod' });
    expect(mendOf('bait', 'lugworm', '20')).toMatchObject({ give: 'counted', count: 20 });
  });

  it('gives nothing for what does not exist or is too much', () => {
    for (const words of [
      [],
      ['coins'],
      ['coins', '-5'],
      ['coins', '0'],
      ['coins', '5.5'],
      ['coins', '99999999'],
      ['coins', '5', '6'],
      ['fish', 'no-such-fish'],
      ['fish', 'dock-sprat', '900000'],
      ['fish', 'dock-sprat', 'golden'],
      ['fish', 'dock-sprat', 'coat=none-such'],
      ['rod', 'no-such-rod'],
      ['bait', 'lugworm'],
      ['bait', 'lugworm', '9999'],
      ['toString', 'worm'],
      ['level', '5'],
    ]) {
      expect(readMend(words), words.join(' ')).toHaveProperty('wrong');
    }
    expect(wrongReason('')).toBeDefined();
    expect(wrongReason('x'.repeat(400))).toBeDefined();
    expect(wrongReason(WHY)).toBeUndefined();
  });
});

describe('giving back', () => {
  it('is there on the next visit, each with a line that says why, and the books balance', async () => {
    const id = await person('Mended');
    await store.changeCoins(id, 40, 'sold 2 fish');
    const given = [
      mendOf('coins', '500'),
      mendOf('fish', 'dock-sprat', '60', 'shiny'),
      mendOf('rod', 'quayside-rod'),
      mendOf('decor', 'red-fern'),
      mendOf('bait', 'lugworm', '20'),
      mendOf('part', 'tarred-twine', '3'),
    ];
    for (const mend of given) await giveBack(database.db, id, mend, WHY);
    const saved = await store.load(id);
    expect(saved.coins).toBe(540);
    expect(saved.fish).toMatchObject([{ fishId: 'dock-sprat', grams: 60, shiny: true }]);
    expect(saved.rods).toEqual(['quayside-rod']);
    expect(saved.baits).toEqual({ lugworm: 20 });
    expect(saved.stock['tarred-twine']?.count).toBe(3);
    // It was not caught: no XP, no page of the book, no count of the rod.
    expect(saved).toMatchObject({ xp: 0, book: [], landedWith: {} });
    const lines = await linesOf(id);
    expect(lines).toHaveLength(7);
    expect(lines[1]).toEqual({
      change: 500,
      balance: 540,
      reason: `mended: 500 coins. ${WHY}`,
    });
    expect(lines.slice(2).every(({ change, balance }) => change === 0 && balance === 540)).toBe(
      true,
    );
    await store.changeCoins(id, -40, 'bought lugworm');
    expect(await audit(database.db)).toEqual([]);
    expect((await checkSoundness(database.db)).problems).toEqual([]);
  });

  it('happens once for one reason, and again for another', async () => {
    const id = await person('Asked_Twice');
    const coins = mendOf('coins', '500');
    await giveBack(database.db, id, coins, WHY);
    await expect(giveBack(database.db, id, coins, ` ${WHY} `)).rejects.toThrow('just this');
    await giveBack(database.db, id, coins, 'And once more, in January');
    expect((await store.load(id)).coins).toBe(1000);
  });

  it('gives nobody a second of what one has once, and nothing past what can be held', async () => {
    const id = await person('Has_It');
    await giveBack(database.db, id, mendOf('rod', 'quayside-rod'), WHY);
    await expect(
      giveBack(database.db, id, mendOf('rod', 'quayside-rod'), 'Another reason'),
    ).rejects.toThrow('already');
    // Everybody has the first of them.
    await expect(giveBack(database.db, id, mendOf('rod', 'driftwood-rod'), WHY)).rejects.toThrow(
      'already',
    );
    await store.pay(id, { coins: 0, xp: 0, bait: { id: 'lugworm', count: 990 } }, 'test');
    await expect(giveBack(database.db, id, mendOf('bait', 'lugworm', '20'), WHY)).rejects.toThrow(
      'can hold',
    );
    expect(await linesOf(id)).toHaveLength(1);
    // And no line without a word that says why.
    await expect(giveBack(database.db, id, mendOf('coins', '5'), ' ')).rejects.toThrow('why');
  });

  it('leaves every other line of the ledger one that changes something', async () => {
    const id = await person('Plain_Line');
    await expect(
      database.db.insert(ledger).values({ playerId: id, change: 0, balance: 0, reason: 'sold' }),
    ).rejects.toThrow();
  });
});

describe('looking at a player', () => {
  it('shows what they have and the last of their ledger, whatever the capitals', async () => {
    const id = await person('Looked_At');
    await giveBack(database.db, id, mendOf('fish', 'dock-sprat', '60'), WHY);
    await giveBack(database.db, id, mendOf('bait', 'lugworm', '20'), WHY);
    const view = await mendView(database.db, 'looked_at');
    expect(view).toMatchObject({
      name: 'Looked_At',
      isPlaying: false,
      fish: [{ words: 'Dock Sprat, 60 g', where: 'in the bag' }],
      counted: [{ kind: 'bait', id: 'lugworm', count: 20 }],
    });
    expect(view?.ledger[0]?.reason).toContain('20 x');
    await store.claim(id);
    expect((await mendView(database.db, 'Looked_At'))?.isPlaying).toBe(true);
    expect(await mendView(database.db, 'Nobody_Here')).toBeUndefined();
  });
});
