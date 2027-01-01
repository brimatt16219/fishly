import { GLOWERING_RULES } from '@fishly/content';
import type { GloweringMessage, QuestRecord } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Glowering } from './Glowering.ts';
import type { Seat } from './IslandRoom.ts';

const { chains, crystal } = GLOWERING_RULES;
const DAY = crystal.hours * 3_600_000;

function room(...ids: string[]) {
  const seats = ids.map(
    (id) =>
      ({ id, placed: { x: 0, z: 0 }, host: { busy: false } }) as unknown as Seat & {
        host: { busy: boolean };
      },
  );
  const heard: { to: string; message: GloweringMessage }[] = [];
  const did: string[] = [];
  const grew: string[] = [];
  const kept = new Map<string, QuestRecord>();
  const clock = { now: 1000, wall: 5_000_000 };
  const full = { is: false };
  const around = {
    seats: () => seats,
    isTrading: () => false,
    stands: ({ placed }: Seat, spot: { x: number; z: number }, reach: number) =>
      Math.hypot(placed.x - spot.x, placed.z - spot.z) <= reach,
    send: ({ id }: Seat, _: string, message: GloweringMessage) => heard.push({ to: id, message }),
    write: (
      { id }: Seat,
      save: (store: { setQuest(who: string, record: QuestRecord): void }, who: string) => void,
    ) => save({ setQuest: (who, record) => kept.set(who, record) }, id),
  } as unknown as Around;
  const caves = new Glowering(around, GLOWERING_RULES, {
    clock: () => clock.now,
    wall: () => clock.wall,
    did: (seat, act) => did.push(`${seat.id} ${act}`),
    grew: (seat, piece, paint, record) => {
      if (full.is) return false;
      grew.push(`${seat.id} ${piece} ${paint}`);
      kept.set(seat.id, record);
      return true;
    },
  });
  for (const seat of seats) caves.arrived(seat);
  const last = (to: string) => heard.filter((one) => one.to === to).at(-1)?.message;
  const stand = (seat: Seat | undefined, { x, z }: { x: number; z: number }) => {
    if (seat) Object.assign(seat.placed, { x, z });
  };
  return { caves, seats, clock, did, grew, kept, full, last, stand };
}

describe('the chains of light', () => {
  const [garden] = chains;
  if (!garden) throw new Error('No chain');
  /** One of its two ways. */
  const way = [0, 1, 2, 3, 4];

  it('are lit by several together, open for a while, and count for whoever closed them', () => {
    const { caves, seats, clock, did, last, stand } = room('ann', 'ben');
    way.forEach((stone, i) => {
      const seat = seats[i % 2] as Seat;
      stand(seat, garden.stones[stone] ?? { x: 0, z: 0 });
      caves.receive(seat, { type: 'touch' });
      clock.now += 1;
    });
    expect(caves.open).toEqual([garden.id]);
    expect(did).toEqual(['ann chain']);
    expect(last('ben')).toMatchObject({ type: 'chain', chain: garden.id, touched: 4 });
    clock.now += garden.opens;
    expect(caves.open).toEqual([]);
  });

  it('answer nobody who stands elsewhere, fishes, or touches faster than a hand can', () => {
    const { caves, seats, last, stand } = room('ann');
    const [ann] = seats as [Seat & { host: { busy: boolean } }];
    caves.receive(ann, { type: 'touch' });
    expect(last('ann')).toEqual({ type: 'refused', problem: 'away' });
    stand(ann, garden.stones[0] ?? { x: 0, z: 0 });
    ann.host.busy = true;
    caves.receive(ann, { type: 'touch' });
    expect(last('ann')).toEqual({ type: 'refused', problem: 'fishing' });
    ann.host.busy = false;
    caves.receive(ann, { type: 'touch' });
    stand(ann, garden.stones[1] ?? { x: 0, z: 0 });
    caves.receive(ann, { type: 'touch' });
    expect(last('ann')).toMatchObject({ touched: 0 });
  });
});

describe("a crystal of one's own", () => {
  it('takes one colour a day, by the clock of the room, and is handed over once', () => {
    const { caves, seats, clock, grew, kept, last, stand } = room('ann');
    const [ann] = seats as [Seat];
    stand(ann, crystal.bed);
    caves.receive(ann, { type: 'take' });
    expect(last('ann')).toEqual({ type: 'refused', problem: 'empty' });
    caves.receive(ann, { type: 'plant' });
    caves.receive(ann, { type: 'plant' });
    expect(last('ann')).toEqual({ type: 'refused', problem: 'had' });
    caves.receive(ann, { type: 'feed', colour: 'rose' });
    caves.receive(ann, { type: 'feed', colour: 'ice' });
    expect(last('ann')).toEqual({ type: 'refused', problem: 'fed' });
    clock.wall += DAY;
    caves.receive(ann, { type: 'feed', colour: 'ice' });
    caves.receive(ann, { type: 'take' });
    expect(last('ann')).toEqual({ type: 'refused', problem: 'young' });
    clock.wall += crystal.days * DAY;
    caves.receive(ann, { type: 'take' });
    caves.receive(ann, { type: 'take' });
    expect(grew).toHaveLength(1);
    expect(kept.get('ann')?.found).toEqual(['grown:1']);
  });

  it('stays in the bed when the owner can keep no more', () => {
    const { caves, seats, clock, grew, full, last, stand } = room('ann');
    const [ann] = seats as [Seat];
    stand(ann, crystal.bed);
    caves.receive(ann, { type: 'plant' });
    clock.wall += crystal.days * DAY;
    full.is = true;
    caves.receive(ann, { type: 'take' });
    expect(last('ann')).toEqual({ type: 'refused', problem: 'plenty' });
    full.is = false;
    caves.receive(ann, { type: 'take' });
    expect(grew).toHaveLength(1);
  });

  it('is there again after coming back, with the caverns one has seen', () => {
    const { caves, seats, kept, last, stand } = room('ann');
    const [ann] = seats as [Seat];
    caves.entered(ann, 'glow-nave');
    caves.entered(ann, 'glow-nave');
    caves.entered(ann, 'lantern-inn');
    stand(ann, crystal.bed);
    caves.receive(ann, { type: 'plant' });
    caves.left(ann);
    caves.arrived(ann, [kept.get('ann') as QuestRecord]);
    expect(last('ann')).toMatchObject({ type: 'own', crystal: { day: 0 }, seen: ['glow-nave'] });
  });
});
