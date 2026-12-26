import { randomUUID } from 'node:crypto';
import type { UnlandedRules } from '@fishly/content';
import {
  type Catch,
  type ClockChange,
  forgotten,
  hasReached,
  isGreatLoss,
  keepLost,
  type LostFish,
  type LostHow,
  nextInPool,
  type QuestRecord,
  ROOM,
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

interface Member {
  fish: LostFish[];
  /** Whether a card was ever owed to them, and what they have told and landed. */
  deeds: UnlandedDeeds;
  /** What they told last has just slipped again: the next cast is not for it. */
  sulks: boolean;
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
    this.members.set(seat.id, { fish: [...lost], deeds, sulks: false });
    this.greet(seat);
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
    if (water.told) {
      // It is in the pool still, and is no new loss.
      member.sulks = true;
      return;
    }
    // What nobody believes in cannot be lost either.
    if (water.area === rules.area || !isGreatLoss(rules, fish.rarity)) return;
    // Everybody has a part in a great fish of a hunt, and what comes once in a life comes again by itself.
    const { once } = this.room.content;
    if (water.hunt || once.fish.some((one) => one.fish === fish.fishId)) {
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
  water(seat: Seat | undefined, { habitat }: Pick<Water, 'habitat'>): Pick<Water, 'told' | 'lone'> {
    if (!seat || habitat !== this.rules.pool) return {};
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

  /** What they told is landed: how it is written down with the catch, which can happen once. */
  landed(seat: Seat, id: string): ToldLanded {
    const member = this.memberOf(seat);
    const at = this.world.now();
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
    this.tellLost(seat);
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
    if (!species || !habitat) return;
    const { id: fishId, rarity, area } = species;
    const weight = rollWeight(species, content.rules, 0.5, 0.5);
    this.keep(seat, { fishId, rarity, ...weight }, { area, habitat }, 'slipped');
  }

  private memberOf({ id }: Seat): Member {
    const known = this.members.get(id);
    if (known) return known;
    const fresh = { fish: [], deeds: readUnlanded(undefined), sulks: false };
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
