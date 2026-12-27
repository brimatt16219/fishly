import { randomUUID } from 'node:crypto';
import {
  type GuildHallView,
  type GuildProblem,
  type GuildRequest,
  type HallListing,
  type HallProblem,
  type HallView,
  type LentFish,
  mayDo,
  placesIn,
  tanksOpen,
} from '@fishly/shared';
import {
  arrange,
  buyForGuild,
  giveBack,
  lend,
  openGuildHalls,
  placed,
  readGuildHall,
  type SavedGuildHall,
  setHallDoors,
} from '../db/guildHall.ts';
import { lastWinners } from '../db/guildMonth.ts';
import { NotDone } from '../db/guilds.ts';
import type { PlayerStore } from '../db/PlayerStore.ts';
import type { Around } from './around.ts';
import type { Guilds } from './Guilds.ts';
import { Hall } from './Hall.ts';
import type { Inside } from './Halls.ts';
import type { Seat } from './IslandRoom.ts';

const NO_NAME = 'Unnamed player';

/** What is asked of a guild's hall. */
export type HallAsk = Extract<
  GuildRequest,
  { type: 'put' | 'giveBack' | 'habitat' | 'place' | 'buyDecor' | 'doors' }
>;

/** A guild's hall that somebody in this room is in. */
interface Loaded {
  inside: Inside;
  saved: SavedGuildHall;
  deaf: () => void;
}

/**
 * The halls of guilds: one for each guild, the same rooms and tanks as a
 * player's own, opened by the guild's size. A hall is read from the database
 * when somebody goes in, and again whenever a room anywhere changed it, so
 * that nothing here is ever the truth. It earns nothing.
 */
export class GuildHalls {
  private readonly room: Around;
  private readonly guilds: Guilds;
  private readonly loaded = new Map<string, Loaded>();

  constructor(room: Around, guilds: Guilds) {
    this.room = room;
    this.guilds = guilds;
  }

  private get rules() {
    return this.room.content.guilds;
  }

  /** The guild whose hall a player is in, if it is one's. */
  guildOf(seat: Seat): string | undefined {
    for (const [id, { inside }] of this.loaded) if (seat.inside === inside) return id;
    return undefined;
  }

  // ------------------------------------------------------------ at the doors

  /**
   * The first rows of the list at the aquarium's doors: the player's own
   * guild, then last month's winners that are open; or for a name, the open
   * halls of guilds whose name begins so.
   */
  async list(
    seat: Seat,
    store: PlayerStore,
    refOf: (guildId: string) => string,
    name: string | undefined,
  ): Promise<HallListing[]> {
    const own = this.guilds.guildOf(seat);
    const winners = name === undefined ? await lastWinners(store.db) : undefined;
    const first = (winners?.first ?? []).flatMap(({ guildId }) => (guildId ? [guildId] : []));
    const ids = [...new Set([...(own ? [own] : []), ...first])];
    const found = await openGuildHalls(store.db, name === undefined ? { ids } : { name });
    const place = (id: string): number => (ids.includes(id) ? ids.indexOf(id) : ids.length);
    return found
      .filter(({ id, open }) => open || id === own)
      .sort((a, b) => place(a.id) - place(b.id))
      .map(({ id, name: called, tag, crest, fish }) => ({
        ref: refOf(id),
        owner: called,
        fish,
        here: false,
        guild: { tag, crest },
      }));
  }

  /** Lets a player into a guild's hall, if they are a member or it is open to them. */
  async visit(seat: Seat, guildId: string): Promise<HallProblem | undefined> {
    const known = this.loaded.get(guildId) ?? (await this.load(guildId));
    // Much can have changed while it was being read.
    if (this.room.seat(seat.id) !== seat) return undefined;
    const problem = this.room.atDoors(seat);
    if (problem) {
      this.tidy();
      return problem;
    }
    if (!known || !(await this.mayLook(seat, known.saved))) {
      this.tidy();
      return 'shut';
    }
    this.room.enterHall(seat, known.inside);
    return undefined;
  }

  private async mayLook(seat: Seat, { guild, founderId }: SavedGuildHall): Promise<boolean> {
    if (this.guilds.guildOf(seat) === guild.id) return true;
    const { store } = this.room;
    if (!guild.open || !store || !seat.playerId || !founderId) return false;
    if (this.room.hasBlocked(seat, founderId)) return false;
    return !(await store.hasBlocked(founderId, seat.playerId));
  }

  private async load(guildId: string): Promise<Loaded | undefined> {
    const saved = await this.read(guildId);
    if (!saved) return undefined;
    // Two may have come to the doors at once.
    const other = this.loaded.get(guildId);
    if (other) return other;
    const { content, social } = this.room;
    const inside: Inside = {
      hall: new Hall(content, saved.hall, () => 0, randomUUID()),
      owner: saved.guild.name,
      about: { title: null, species: 0, best: null },
    };
    const deaf = social.hearGuild(guildId, ({ kind }) => {
      if (kind !== 'line') this.room.run("reading a guild's hall", () => this.reread(guildId));
    });
    const made: Loaded = { inside, saved, deaf };
    this.loaded.set(guildId, made);
    return made;
  }

  private read(guildId: string): Promise<SavedGuildHall | undefined> {
    const { store, content } = this.room;
    if (!store) return Promise.resolve(undefined);
    return readGuildHall(
      store.db,
      guildId,
      (places) => tanksOpen(places, content.guilds),
      content.aquarium.habitats[0]?.id ?? '',
    );
  }

  /** Reads a hall again and shows it to everybody in it. Who may not look any more is put out. */
  private async reread(guildId: string): Promise<void> {
    const saved = await this.read(guildId);
    const known = this.loaded.get(guildId);
    if (!known) return;
    const { inside } = known;
    if (saved) {
      known.saved = saved;
      inside.hall = new Hall(this.room.content, saved.hall, () => 0, inside.hall.key);
      inside.owner = saved.guild.name;
    }
    for (const seat of [...this.room.seats()]) {
      if (seat.inside !== inside) continue;
      if (saved && (await this.mayLook(seat, saved))) this.room.showHallTo(seat);
      else if (seat.inside === inside) this.room.enterHall(seat, undefined);
    }
    this.tidy();
  }

  /** Lets go of the halls that nobody is in now. */
  tidy(): void {
    const occupied = new Set([...this.room.seats()].map(({ inside }) => inside));
    for (const [id, { inside, deaf }] of this.loaded) {
      if (occupied.has(inside)) continue;
      deaf();
      this.loaded.delete(id);
    }
  }

  // ------------------------------------------------------------ inside

  /** A guild's hall as one player in it sees it. */
  view(seat: Seat, guildId: string): Omit<HallView, 'about' | 'guests' | 'maySign'> | undefined {
    const known = this.loaded.get(guildId);
    if (!known) return undefined;
    const { inside, saved } = known;
    const { aquarium } = this.room.content;
    const rank = this.guilds.guildOf(seat) === guildId ? this.guilds.rankOf(seat) : undefined;
    const may: GuildHallView['may'] = !rank ? 'look' : mayDo(rank, 'arrange') ? 'arrange' : 'lend';
    const { tanks, ...view } = inside.hall.view(saved.guild.name, false, (fish) =>
      seat.bag.valueOf(fish),
    );
    const lent = (itemId: string): LentFish => {
      const lender = saved.lenders.get(itemId);
      const own = lender !== undefined && lender.playerId === seat.playerId;
      const hidden = lender !== undefined && this.room.hasBlocked(seat, lender.playerId);
      return {
        owner: hidden ? 'A member' : (lender?.name ?? NO_NAME),
        ...(own && { own: true as const }),
      };
    };
    const kept = [...saved.lenders.values()].filter(({ playerId }) => playerId === seat.playerId);
    const decor: Record<string, number> = {};
    for (const id of saved.hall.decor) decor[id] = (decor[id] ?? 0) + 1;
    const { name, tag, crest, open } = saved.guild;
    return {
      ...view,
      tanks: tanks.map((tank) => ({
        ...tank,
        fish: tank.fish.map((fish) => ({ ...fish, lent: lent(fish.id) })),
      })),
      ...(may !== 'look' && {
        habitats: aquarium.habitats
          .filter(({ id }, index) => index === 0 || saved.hall.habitats.includes(id))
          .map(({ id }) => id),
        decor,
      }),
      guild: {
        guild: { name, tag, crest, open },
        may,
        kept: kept.length,
        each: this.rules.fishEach,
      },
    };
  }

  /** Something asked by a member who stands in their guild's hall. */
  async handle(seat: Seat, request: HallAsk): Promise<GuildProblem | undefined> {
    const guildId = this.guilds.guildOf(seat);
    const known = guildId === undefined ? undefined : this.loaded.get(guildId);
    if (!guildId || !known) return 'member';
    if (seat.inside !== known.inside) return 'away';
    const { aquarium } = this.room.content;
    const tankOf = (id: string) =>
      known.saved.hall.tanks.some((tank) => tank.id === id)
        ? aquarium.tanks.find((tank) => tank.id === id)
        : undefined;
    const mild = (error: unknown): boolean => error instanceof NotDone;
    switch (request.type) {
      case 'put': {
        if (this.room.isTrading(seat)) return 'trading';
        const { itemId, tankId } = request;
        const tank = tankOf(tankId);
        const fish = seat.bag.fishOf(itemId);
        if (!tank || !fish) return tank ? 'unknown' : 'size';
        const fits = known.inside.hall.accepts(tankId, fish);
        if (!fits.ok) return fits.problem === 'full' ? 'full' : 'long';
        seat.bag.moveOut(itemId);
        try {
          await this.room.writing(
            seat,
            ({ db }, who) =>
              lend(db, who, guildId, { itemId, tankId, holds: tank.holds }, this.rules.fishEach),
            mild,
          );
        } catch (error) {
          if (mild(error)) seat.bag.moveIn(fish);
          throw error;
        }
        this.room.bagChanged(seat);
        break;
      }
      case 'giveBack': {
        const { itemId } = request;
        const { owner } = await this.room.writing(
          seat,
          ({ db }, who) => giveBack(db, who, guildId, itemId),
          mild,
        );
        // Whichever room has them puts it into their bag, this one too.
        this.room.social.tell(owner, { kind: 'fish', ids: [itemId] });
        break;
      }
      case 'habitat': {
        const { tankId, habitatId } = request;
        const index = aquarium.habitats.findIndex(({ id }) => id === habitatId);
        if (!tankOf(tankId) || index < 0) return 'unknown';
        await this.arranged(seat, guildId, tankId, ({ tank, owned }) => {
          if (index > 0 && !owned.habitats.has(habitatId)) throw new NotDone('unknown');
          return { ...tank, habitat: habitatId };
        });
        break;
      }
      case 'place': {
        const { tankId, kind, place, decorId } = request;
        const tank = tankOf(tankId);
        const known = decorId === null || aquarium.decor.find(({ id }) => id === decorId);
        if (!tank || !known || place >= placesIn(tank)[kind]) return 'unknown';
        if (known !== true && known.kind !== kind) return 'unknown';
        await this.arranged(seat, guildId, tankId, (hall) => placed(hall, kind, place, decorId));
        break;
      }
      case 'buyDecor': {
        if (this.room.isTrading(seat)) return 'trading';
        const { kind, id } = request;
        const ware =
          kind === 'habitat'
            ? aquarium.habitats.find((one) => one.id === id)
            : aquarium.decor.find((one) => one.id === id && !one.earn && !one.choice);
        // The first habitat is every tank's from the start.
        if (!ware || ware.price === 0) return 'unknown';
        const { price } = ware;
        if (!seat.bag.spend(price)) return 'coins';
        try {
          await this.room.writing(
            seat,
            ({ db }, who) => buyForGuild(db, who, guildId, { kind, id, price }),
            mild,
          );
        } catch (error) {
          if (mild(error)) seat.bag.refund(price);
          throw error;
        }
        this.room.bagChanged(seat);
        break;
      }
      case 'doors':
        await this.room.writing(
          seat,
          ({ db }, who) => setHallDoors(db, who, guildId, request.open),
          mild,
        );
        break;
    }
    this.room.social.tellGuild(guildId, { kind: 'hall' });
    return undefined;
  }

  private arranged(
    seat: Seat,
    guildId: string,
    tankId: string,
    change: Parameters<typeof arrange>[5],
  ): Promise<void> {
    const plain = this.room.content.aquarium.habitats[0]?.id ?? '';
    return this.room.writing(
      seat,
      ({ db }, who) => arrange(db, who, guildId, tankId, plain, change),
      (error) => error instanceof NotDone,
    );
  }
}
