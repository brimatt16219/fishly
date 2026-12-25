import type { NaveBoss } from '@fishly/content';
import type { Random } from '../random.ts';
import type { BotFeet } from './botFeet.ts';
import type { Mark, Spot } from './marks.ts';
import type { BossWork } from './messages.ts';
import {
  bankOf,
  fromAisle,
  hearsToll,
  inHall,
  inNave,
  type NaveFloor,
  type NaveSide,
  onNaveFloor,
  quietAt,
  ropeEnd,
  staveAt,
  walkedTo,
} from './naveWay.ts';

/** How far behind a pier a stand-in stands while a ring goes by. */
const BEHIND = 1.7;

/** A stand-in in the Nave, with what it does there while Clamorne is loose. */
export interface NaveFeet extends BotFeet {
  /** What it does next where it stands, or where it goes to do it. */
  works(at: Spot, now: number): { act: BossWork } | { go: Spot } | undefined;
}

/**
 * In the Nave: down to the floor and up from it by the steps alone, behind a pier when it
 * rings, and to a rope, a stand or the new bell by itself. `heeds` is whether it minds the
 * strokes and keeps away when it should; whoever does not still pulls at whatever is near.
 */
export function naveFeet(boss: NaveBoss, random: Random, id: string, heeds: boolean): NaveFeet {
  let floor: NaveFloor | undefined;
  /** What a careless one takes for the voice it heard. */
  let guess = 0;
  const side = (): NaveSide => floor?.side ?? 1;
  const own = (spot: readonly [number, number]): Spot => inHall(boss, side(), spot);
  const away = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);
  const nearest = (from: Spot, spots: readonly Spot[]): Spot | undefined =>
    [...spots].sort((a, b) => away(from, a) - away(from, b))[0];
  const region = (spot: Spot): number => {
    const { out } = fromAisle(boss, side(), spot);
    return out <= boss.arena.aisle ? 0 : out < boss.arena.bank ? 1 : 2;
  };
  const start = (): Spot => own([9 + random() * 2, -7 + random() * 3]);
  /** Behind each pier, seen from where a ring begins. */
  const shelters = (from: Spot): Spot[] =>
    boss.arena.piers.map((one) => {
      const pier = own(one);
      const far = Math.max(0.1, away(pier, from));
      return {
        x: pier.x + ((pier.x - from.x) / far) * BEHIND,
        z: pier.z + ((pier.z - from.z) / far) * BEHIND,
      };
    });
  const isStruck = (spot: Spot, marks: readonly Mark[]): boolean =>
    marks.some((mark) =>
      mark.kind === 'toll'
        ? hearsToll(boss, side(), mark, spot)
        : away(mark, spot) <= mark.size + 0.1,
    );

  return {
    start: start(),
    back: () => [own([10, -7])],
    holds: (spot) => inNave(boss, spot),
    hear(event) {
      if (event.type !== 'nave') return;
      if (event.voices && !floor?.voices) guess = Math.floor(random() * 4);
      floor = event;
    },
    before(at) {
      return onNaveFloor(boss, side(), at) ? { go: bankOf(boss, side(), at) } : undefined;
    },
    wayOut(at, marks) {
      const tolls = marks.filter(({ kind }) => kind === 'toll');
      if (!isStruck(at, marks)) {
        // It stays where it is until the ring has gone by.
        return tolls.length > 0 && onNaveFloor(boss, side(), at) ? at : undefined;
      }
      const [toll] = tolls;
      const bell = boss.arena.piers[boss.bare.pier];
      if (toll && bell && floor?.bare && !floor.bare.by) {
        // Behind the pier with the rope of the new bell, if there is time to get to it.
        const spot = shelters(toll)[boss.bare.pier];
        if (spot && away(at, spot) < 8) return spot;
      }
      const spots: Spot[] = [];
      for (let i = 0; i < 16 && !toll; i++) {
        const angle = (i / 16) * Math.PI * 2;
        for (const out of [2.1, 3, 4]) {
          const spot = { x: at.x + Math.sin(angle) * out, z: at.z + Math.cos(angle) * out };
          if (region(spot) === region(at) && inNave(boss, spot)) spots.push(spot);
        }
      }
      const all = toll ? shelters(toll) : spots;
      return (
        nearest(
          at,
          all.filter((spot) => !isStruck(spot, marks)),
        ) ?? nearest(at, all)
      );
    },
    step(at, to, far) {
      const [here, there] = [region(at), region(to)];
      let aim = to;
      if (here !== there) {
        // By the steps: along its own level to where they are, and then across.
        const from = here === 1 ? there : here;
        const gates = boss.arena.steps.filter(([out]) => (from === 0 ? out < 25 : out > 25));
        const spots = gates.map(own);
        const gate = nearest(at, spots) ?? to;
        const onLine = Math.abs(at.z - gate.z) < 0.9;
        const { out } = fromAisle(boss, side(), at);
        const edge = from === 0 ? boss.arena.aisle : boss.arena.bank;
        const beside = here === 1 ? (from === 0 ? edge + 1.8 : edge - 1.8) : out;
        const over = here === 1 ? (from === 0 ? edge - 1 : edge + 1) : gate;
        aim = onLine
          ? typeof over === 'number'
            ? own([over, gate.z - boss.arena.z])
            : over
          : own([beside, gate.z - boss.arena.z]);
      }
      const away_ = away(at, aim);
      const share = away_ > far ? far / away_ : 1;
      return {
        at: { x: at.x + (aim.x - at.x) * share, z: at.z + (aim.z - at.z) * share },
        isThere: aim === to && share === 1,
      };
    },
    works(at, now) {
      if (!floor) return undefined;
      const { voices, bare, ropes, needs, walk } = floor;
      if (voices) {
        const open = voices.called.filter((voice) => !voices.answered.includes(voice));
        if (open.length === 0 || now > voices.until) return undefined;
        // Several share the voices out among themselves, each by its own number.
        const mine = Number(id.replace(/\D/g, '')) % voices.called.length || 0;
        const ours = voices.called[mine] ?? 0;
        const picks = !heeds ? [guess] : open.includes(ours) ? [ours] : open;
        const spots = picks.map((voice) => staveAt(boss, voice));
        const to = nearest(at, spots);
        if (!to) return undefined;
        if (away(at, to) > boss.voices.reach - 0.3) return { go: to };
        // Whoever does not count strokes answers wherever they have got to, once.
        if (!heeds && !open.includes(guess)) return undefined;
        return { act: 'answer' };
      }
      if (bare) {
        if (bare.by === id || bare.under) return undefined;
        if (bare.by !== undefined) {
          // Well out of its sight, or, if they do not think of it, where they stood.
          return heeds && onNaveFloor(boss, side(), at)
            ? { go: bankOf(boss, side(), at) }
            : undefined;
        }
        const pier = own(boss.arena.piers[boss.bare.pier] ?? boss.bare.ring);
        const spot = nearest(pier, shelters(own(boss.bare.old)));
        if (!spot) return undefined;
        return away(at, spot) > 0.6 ? { go: spot } : { act: 'hold' };
      }
      const held = ropes.find(({ by }) => by === id);
      if (held) {
        const free = boss.arena.piers.flatMap((one, i) =>
          ropes.some(({ pier }) => pier === i) ? [] : [own(one)],
        );
        const pier = nearest(at, free);
        return pier && { go: pier };
      }
      if (ropes.filter(({ pier }) => pier !== undefined).length >= needs) return undefined;
      const body = walkedTo(walk, now);
      const ends = ropes.flatMap((rope, i) =>
        rope.by === undefined && rope.pier === undefined ? [ropeEnd(boss, body, i)] : [],
      );
      const end = nearest(at, ends);
      if (!end) return undefined;
      return away(at, end) <= boss.ropes.reach ? { act: 'rope' } : { go: end };
    },
  };
}
