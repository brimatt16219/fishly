import { randomUUID } from 'node:crypto';
import { seaAnimalOf, type UnlandedRules } from '@fishly/content';
import {
  type Catch,
  type ClockChange,
  castAfter,
  castsUntil,
  comesBack,
  forgotten,
  hasReached,
  isGreatLoss,
  keepLost,
  type LostFish,
  type LostHow,
  newQuest,
  nextInPool,
  type QuestRecord,
  RETURNING_RECORD,
  type Returning,
  ROOM,
  readReturning,
  readUnlanded,
  readUnlandedRequest,
  rollWeight,
  saidGrams,
  tellOf,
  UNLANDED_RECORD,
  type UnlandedDeeds,
  type UnlandedMessage,
  type UnlandedProblem,
  viewLost,
  whyNotTold,
  writeReturning,
  writeUnlanded,
} from '@fishly/shared';
import type { ToldLanded } from '../db/PlayerStore.ts';
import type { ToldFish, Water } from '../fishing/FishingHost.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from the chair, in metres. */
const REACH_SLACK = 0.6;

export interface UnlandedWorld {
  /** Milliseconds since 1970. */
  now(): number;
  /** Begins the quest of the card for a player, wherever they are. */
  begin(seat: Seat, quest: string): void;
  /** Something was done that may have earned the player a thing. */
  did(seat: Seat): void;
}

type PoolWater = Pick<Water, 'area' | 'habitat' | 'hunt' | 'seen' | 'comes'>;

interface Member {
  fish: LostFish[];
  /** Whether a card was ever owed to them, and what they have told and landed. */
  deeds: UnlandedDeeds;
  /** What they told last has just slipped again: the next cast is not for it. */
  sulks: boolean;
  /** What comes back by itself to where it was lost, and after how many casts there. */
  returning: Returning;
}

/**
 * The Unlanded as the room keeps it (`packages/shared/src/unlanded.ts`): what got away from
 * each player, whether their card lies there yet, and what waits in the pool for them. The
 * page asks for two things, to pick up the card and to tell a fish. Which fish was lost is
 * decided here, saved at once, and never sent before it is landed.
 */
export class Unlanded {
  private readonly members = new Map<string, Member>();

  private readonly room: Around;
  private readonly world: UnlandedWorld;

  constructor(room: Around, world: UnlandedWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules(): UnlandedRules {
    return this.room.content.unlanded;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = [], lost: readonly LostFish[] = []): void {
    const deeds = readUnlanded(quests.find(({ quest }) => quest === UNLANDED_RECORD));
    const known = quests.find(({ quest }) => quest === RETURNING_RECORD);
    const returning = known ? readReturning(known) : this.fromBefore(lost);
    this.members.set(seat.id, { fish: [...lost], deeds, sulks: false, returning });
    this.greet(seat);
  }

  /** What got away before anything came back by itself does so too. */
  private fromBefore(lost: readonly LostFish[]): Returning {
    const waits = lost.filter(
      ({ toldAt, landedAt, rarity }) =>
        toldAt === undefined && landedAt === undefined && comesBack(this.rules.back, rarity),
    );
    return new Map(waits.map(({ id }) => [id, castsUntil(this.rules.back, Math.random())]));
  }

  gone({ id }: Seat): void {
    this.members.delete(id);
  }

  /** Tells a page all of it, on joining and after a dropped connection. Nothing to whoever lost nothing. */
  greet(seat: Seat): void {
    const { deeds, fish } = this.memberOf(seat);
    if (!deeds.card) return;
    this.tell(seat, { type: 'card', is: this.hasCard(seat) ? 'taken' : 'lying' });
    if (fish.length > 0 || deeds.told > 0) this.tellLost(seat);
  }

  /** What they have done here, for the things that are earned by it. */
  deeds(seat: Seat): UnlandedDeeds {
    return { ...this.memberOf(seat).deeds, card: this.hasCard(seat) };
  }

  /** A fish got away in the fight, or because nobody struck in time. */
  lost(
    seat: Seat,
    {
      fish,
      water,
      how,
    }: { fish: Catch; water: Pick<Water, 'area' | 'habitat' | 'hunt' | 'told'>; how: LostHow },
  ): void {
    const { rules } = this;
    const member = this.memberOf(seat);
    if (water.told && water.told.said === undefined) {
      // It had its second chance. From here on only the Unlanded have it.
      this.returns(seat, water.told.id, undefined);
      return;
    }
    if (water.told) {
      // It is in the pool still, and is no new loss.
      member.sulks = true;
      return;
    }
    // What nobody believes in cannot be lost either.
    if (water.area === rules.area || !isGreatLoss(rules, fish.rarity)) return;
    // Everybody has a part in a great fish of a hunt, what comes once in a life comes again by itself,
    // and an animal that swam off was never anybody's.
    const { once } = this.room.content;
    if (
      water.hunt ||
      seaAnimalOf(fish.fishId) ||
      once.fish.some((one) => one.fish === fish.fishId)
    ) {
      this.oweCard(seat);
      return;
    }
    this.keep(seat, fish, water, how);
  }

  /** Something great went before they had their part of it: the fish of a hunt, or a boss. */
  wentFree(seat: Seat): void {
    this.oweCard(seat);
  }

  /** What waits for a player in the pool, for their cast into it. */
  water(seat: Seat | undefined, water: PoolWater): Pick<Water, 'told' | 'lone'> {
    if (!seat) return {};
    if (water.habitat !== this.rules.pool) return this.back(seat, water);
    const member = this.memberOf(seat);
    // A fish since taken out of the game cannot bite; the one told before it does.
    const known = member.fish.filter(({ fishId }) => this.room.content.secrets[fishId]);
    const next = nextInPool(known, member.sulks);
    member.sulks = false;
    if (!next) return {};
    const { id, fishId, grams, size, area } = next;
    const told: ToldFish = { id, fishId, grams, size, area, said: saidGrams(this.rules, next) };
    return { told, lone: true };
  }

  /** One cast in open water: whether a fish that got away there comes back to it. */
  private back(seat: Seat, water: PoolWater): Pick<Water, 'told' | 'lone'> {
    const member = this.memberOf(seat);
    // What comes for certain, or was seen to turn, is what bites.
    const { hunt, seen, comes = [] } = water;
    if (member.returning.size === 0 || hunt || seen) return {};
    if (comes.some(({ chance }) => chance >= 1)) return {};
    const { content } = this.room;
    const { returning, bites } = castAfter(
      member.returning,
      member.fish,
      water,
      seat.host.rodInHand.stats.strength,
      (fishId) => content.fish.find(({ id }) => id === fishId)?.weight.min,
    );
    if (returning === member.returning) return {};
    member.returning = returning;
    this.saveReturning(seat);
    if (!bites) return {};
    const { id, fishId, grams, size, area } = bites;
    return { told: { id, fishId, grams, size, area }, lone: true };
  }

  /** So many casts until one comes back, or that it does no more. */
  private returns(seat: Seat, id: string, casts: number | undefined): void {
    const member = this.memberOf(seat);
    if (casts === undefined && !member.returning.has(id)) return;
    const returning = new Map(member.returning);
    if (casts === undefined) returning.delete(id);
    else returning.set(id, casts);
    member.returning = returning;
    this.saveReturning(seat);
  }

  private returningOf(seat: Seat): QuestRecord {
    const { returning } = this.memberOf(seat);
    return { ...newQuest(RETURNING_RECORD), found: writeReturning(returning) };
  }

  private saveReturning(seat: Seat): void {
    const record = this.returningOf(seat);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
  }

  /** What they told is landed: how it is written down with the catch, which can happen once. */
  landed(seat: Seat, id: string): ToldLanded {
    const member = this.memberOf(seat);
    const at = this.world.now();
    if (member.fish.some((one) => one.id === id && one.toldAt === undefined)) {
      member.fish = member.fish.filter((one) => one.id !== id);
      member.returning = new Map([...member.returning].filter(([one]) => one !== id));
      queueMicrotask(() => {
        if (this.members.has(seat.id)) this.tellLost(seat);
      });
      return { id, at, drops: [], record: this.returningOf(seat), back: true };
    }
    member.fish = member.fish.map((one) => (one.id === id ? { ...one, landedAt: at } : one));
    const drops = forgotten(this.rules, member.fish);
    member.fish = member.fish.filter((one) => !drops.includes(one.id));
    member.deeds.landed++;
    // Which fish it was is the catch's own to show, and that is sent when this is written down.
    queueMicrotask(() => {
      if (this.members.has(seat.id)) this.tellLost(seat);
    });
    return { id, at, drops, record: writeUnlanded(member.deeds) };
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readUnlandedRequest(raw);
    if (!request) return;
    const problem =
      request.type === 'take' ? this.take(seat) : this.say(seat, request.fish, request.said);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  /** The card is picked up. It lies wherever its player is, so no spot is asked for. */
  private take(seat: Seat): UnlandedProblem | undefined {
    if (!this.memberOf(seat).deeds.card || this.hasCard(seat)) return 'none';
    this.world.begin(seat, this.rules.quest);
    this.tell(seat, { type: 'card', is: 'taken' });
    this.world.did(seat);
    return undefined;
  }

  private say(seat: Seat, id: string, said: readonly string[]): UnlandedProblem | undefined {
    const { rules, room } = this;
    if (room.isTrading(seat)) return 'trading';
    if (seat.host.busy || room.isHeld(seat)) return 'busy';
    if (!room.stands(seat, rules.chair, rules.chair.reach + REACH_SLACK)) return 'away';
    const member = this.memberOf(seat);
    const problem = whyNotTold(
      rules,
      member.fish.find((one) => one.id === id),
      said,
    );
    if (problem) return problem;
    const at = this.world.now();
    member.fish = member.fish.map((one) => (one.id === id ? { ...one, said, toldAt: at } : one));
    member.deeds.told++;
    member.sulks = false;
    const record = writeUnlanded(member.deeds);
    room.write(seat, (store, who) => store.tellFish(who, { id, said, at }, record));
    this.returns(seat, id, undefined);
    this.tellLost(seat);
    this.tell(seat, { type: 'told', fish: id });
    this.world.did(seat);
    return undefined;
  }

  private keep(
    seat: Seat,
    { fishId, grams, size, rarity }: Pick<Catch, 'fishId' | 'grams' | 'size' | 'rarity'>,
    { area, habitat }: Pick<Water, 'area' | 'habitat'>,
    how: LostHow,
  ): void {
    const { content } = this.room;
    const member = this.memberOf(seat);
    const behaviours = content.secrets[fishId]?.fight.behaviours ?? [];
    const { splash } = tellOf(grams, behaviours, content.rules);
    const fresh: LostFish = {
      id: randomUUID(),
      fishId,
      grams,
      size,
      rarity,
      splash,
      area,
      habitat,
      how,
      at: this.world.now(),
      said: [],
    };
    this.oweCard(seat);
    const { keeps, drops } = keepLost(this.rules, member.fish, fresh);
    if (!keeps) return;
    member.fish = [...member.fish.filter(({ id }) => id !== drops), fresh];
    this.room.write(seat, (store, who) => store.loseFish(who, fresh, drops ? [drops] : []));
    if (drops) this.returns(seat, drops, undefined);
    this.tellLost(seat);
    if (!comesBack(this.rules.back, rarity)) return;
    this.returns(seat, fresh.id, castsUntil(this.rules.back, Math.random()));
    this.tell(seat, { type: 'about' });
  }

  /** The first time only. It lies there until it is picked up, however often they come back. */
  private oweCard(seat: Seat): void {
    const { deeds } = this.memberOf(seat);
    if (deeds.card) return;
    deeds.card = true;
    const record = writeUnlanded(deeds);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tell(seat, { type: 'card', is: 'lying' });
  }

  private hasCard(seat: Seat): boolean {
    return hasReached(seat.quests.taken, this.rules.quest, 0);
  }

  /** Development tools: a fish as if it had slipped the hook just now, or the card alone. */
  choose(seat: Seat | undefined, change: NonNullable<ClockChange['unlanded']>): void {
    if (!seat) return;
    const { content } = this.room;
    if (change.card === true) this.oweCard(seat);
    const species = content.fish.find(({ id }) => id === change.lose);
    const habitat = species && content.secrets[species.id]?.habitats[0];
    if (species && habitat) {
      const { id: fishId, rarity, area } = species;
      const weight = rollWeight(species, content.rules, 0.5, 0.5);
      this.keep(seat, { fishId, rarity, ...weight }, { area, habitat }, 'slipped');
    }
    if (change.due !== true) return;
    const member = this.memberOf(seat);
    member.returning = new Map([...member.returning.keys()].map((id) => [id, 0]));
    this.saveReturning(seat);
  }

  private memberOf({ id }: Seat): Member {
    const known = this.members.get(id);
    if (known) return known;
    const deeds = readUnlanded(undefined);
    const fresh: Member = { fish: [], deeds, sulks: false, returning: new Map() };
    this.members.set(id, fresh);
    return fresh;
  }

  private tellLost(seat: Seat): void {
    const { fish, deeds } = this.memberOf(seat);
    const { told, landed } = deeds;
    this.tell(seat, { type: 'lost', fish: fish.map(viewLost), told, landed });
  }

  private tell(seat: Seat, message: UnlandedMessage): void {
    this.room.send(seat, ROOM.unlanded, message);
  }
}
