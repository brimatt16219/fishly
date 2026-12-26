import { CONTENT } from '@fishly/content/secret';
import { catchXp, type ServerMessage, saleValue, startReel, stepReel } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import {
  type Change,
  FishingHost,
  type HostOptions,
  type ToldFish,
  type Water,
} from './FishingHost.ts';

/** What got away, and what bites in the pool of the Unlanded (`room/Unlanded.ts`). */
const HARBOUR: Water = {
  area: 'lanternquay',
  habitat: 'harbour',
  time: 'day',
  weather: 'clear',
  season: 'summer',
};
const rare = CONTENT.fish.find(({ rarity, area }) => rarity === 'rare' && area === 'lanternquay');
if (!rare) throw new Error('No rare fish');
const TOLD: ToldFish = {
  id: 'the-one',
  fishId: rare.id,
  grams: Math.round(rare.weight.min * 1100),
  size: 'normal',
  area: 'lanternquay',
  said: 99_999,
};
const POOL: Water = {
  ...HARBOUR,
  area: 'hearsay',
  habitat: 'other-shore',
  lone: true,
  told: TOLD,
};

function world(water: Water, more: Partial<HostOptions> = {}) {
  let now = 0;
  let tasks: { at: number; run: () => void }[] = [];
  const sent: ServerMessage[] = [];
  const saved: Change[] = [];
  const lost: { fishId: string; how: string }[] = [];
  const host = new FishingHost({
    content: CONTENT,
    send: (message) => {
      sent.push(message);
    },
    later: (run, ms) => {
      const task = { at: now + ms, run };
      tasks.push(task);
      return () => {
        tasks = tasks.filter((one) => one !== task);
      };
    },
    now: () => now,
    seed: () => 11,
    waterAt: () => water,
    save: (change) => {
      saved.push(change);
    },
    lost: ({ fish, how }) => {
      lost.push({ fishId: fish.fishId, how });
    },
    ...more,
  });
  const advance = (ms: number): void => {
    const end = now + ms;
    for (;;) {
      const [due] = tasks.filter(({ at }) => at <= end).sort((a, b) => a.at - b.at);
      if (!due) break;
      tasks = tasks.filter((task) => task !== due);
      now = due.at;
      due.run();
    }
    now = end;
  };
  const heard = <T extends ServerMessage['type']>(type: T) =>
    sent.find((one): one is Extract<ServerMessage, { type: T }> => one.type === type);
  const until = (type: ServerMessage['type']): void => {
    for (let i = 0; i < 4000 && !heard(type); i++) advance(50);
    if (!heard(type)) throw new Error(`Never heard ${type}: ${sent.map((one) => one.type)}`);
  };
  const cast = (): void => host.receive({ type: 'cast', x: 2, z: 12, facing: 0, power: 0.5 });
  const hook = (): void => {
    cast();
    until('bite');
    host.receive({ type: 'hook' });
    until('fight');
  };
  /** Plays the fight as a page would: after the fish, or with no hand on the reel. */
  const play = (tries: boolean): void => {
    const setup = heard('fight')?.setup;
    if (!setup) throw new Error('No fight');
    const state = startReel(setup);
    let holding = false;
    while (state.outcome === 'fighting') {
      advance(1000 / setup.stepsPerSecond);
      const path = sent.flatMap((one) =>
        one.type === 'fight' || one.type === 'path' ? one.path : [],
      );
      const at = path[state.step] ?? 0;
      const want = tries && at > state.bar;
      if (want !== holding) {
        holding = want;
        host.receive({ type: 'input', step: state.step });
      }
      stepReel(state, setup, at, holding);
    }
    host.receive({ type: 'done' });
    advance(5000);
  };
  return { host, sent, saved, lost, heard, until, cast, hook, play, advance };
}

describe('a fish that gets away', () => {
  it('is told of when it slips the hook, and by nothing else on the page', () => {
    const game = world(HARBOUR);
    game.hook();
    game.play(false);
    expect(game.lost).toHaveLength(1);
    expect(game.lost[0]?.how).toBe('slipped');
    expect(JSON.stringify(game.sent)).not.toContain(game.lost[0]?.fishId);
    expect(game.saved.filter(({ type }) => type === 'catch')).toEqual([]);
  });

  it('is told of when nobody strikes in time, once', () => {
    const game = world(HARBOUR);
    game.cast();
    game.until('missed');
    game.advance(60_000);
    expect(game.lost.map(({ how }) => how)).toEqual(['missed']);
  });

  it('is told of when the page itself brings the line in, once the time to strike is over', () => {
    const game = world(HARBOUR);
    game.cast();
    game.until('bite');
    game.advance(CONTENT.cast.hookSeconds * 1000 + 40);
    game.host.receive({ type: 'cancel' });
    game.advance(60_000);
    expect(game.lost.map(({ how }) => how)).toEqual(['missed']);
  });

  it('is nobody’s loss when it is let go, or when the page goes away', () => {
    const ends = [
      (game: ReturnType<typeof world>) => game.host.receive({ type: 'cancel' }),
      (game: ReturnType<typeof world>) => game.host.drop(),
    ];
    for (const end of ends) {
      const game = world(HARBOUR);
      game.cast();
      game.until('bite');
      end(game);
      game.advance(60_000);
      expect(game.lost).toEqual([]);
    }
  });
});

describe('a fish that was told', () => {
  it('comes back as it was, as plain as can be, with what was said of it', () => {
    // Every coat, and every find, would come if they could.
    const game = world(POOL, {
      owedCoat: () => ({ variant: { shiny: true }, by: 'festival' }) as never,
    });
    game.hook();
    expect(JSON.stringify(game.sent)).not.toContain(rare.id);
    game.play(true);
    const landed = game.heard('result');
    if (landed?.outcome !== 'landed') throw new Error('It got away again');
    const { areas, rarities, rules } = CONTENT;
    const baseXp = areas.find(({ id }) => id === 'lanternquay')?.baseXp ?? 0;
    const xp = rarities.find(({ id }) => id === 'rare')?.xp ?? 0;
    expect(landed?.fish).toMatchObject({
      fishId: rare.id,
      grams: TOLD.grams,
      value: saleValue(rare.pricePerKg, TOLD.grams, rules),
      said: 99_999,
    });
    const either = [false, true].map((clean) => catchXp(baseXp, xp, clean, rules));
    expect(either).toContain(landed?.fish.xp);
    expect(landed?.fish.shiny).toBeUndefined();
    expect(landed?.fish.second).toBeUndefined();
    expect(game.saved.find(({ type }) => type === 'catch')).toMatchObject({
      told: 'the-one',
      drops: [],
    });
  });

  it('is refused in words by a rod that could not hold it', () => {
    const giant = CONTENT.fish.find(({ weight }) => weight.min > 100);
    const game = world({ ...POOL, told: { ...TOLD, fishId: giant?.id ?? '' } });
    game.cast();
    expect(game.sent.map(({ type }) => type)).toEqual(['refused']);
    expect(JSON.stringify(game.sent)).not.toContain(giant?.id);
  });
});
