import { matchMaker, type ServerOptions } from '@colyseus/core';
import type { Database, Listen } from '../db/database.ts';
import { sayFault } from '../edge/faults.ts';
import { countTogether } from '../social/everywhere.ts';
import { RoomList } from './RoomList.ts';
import { BEAT_MS, type Load, Roster, type ServerRow, SILENT_SECONDS } from './Roster.ts';
import { SharedPresence } from './SharedPresence.ts';

/** What is over is cleared away once in so many beats, and the others are tried. */
const TIDY_BEATS = 30;
const REACH_BEATS = 5;
const REACH_MS = 3_000;

export interface TogetherOptions {
  db: Database;
  listen: Listen;
  /** Which deploy this server belongs to. */
  version: string;
  load: () => Load;
  /** The path that says whether a server is up. */
  healthPath: string;
}

/**
 * One of several game servers over one database (task 5.37): it says that it is
 * there, sees the rooms of all, opens each new room where fewest play, and
 * hears what the others tell. `docs/architecture.md` has the whole of it.
 */
export class Together {
  readonly roster: Roster;
  private readonly rooms: RoomList;
  private readonly presence: SharedPresence;
  private readonly options: TogetherOptions;
  private beating: NodeJS.Timeout | undefined;
  private beats = 0;
  private isBeating = false;
  private isSilent = false;
  private stopCounting: (() => void) | undefined;
  /** The other servers, and whether this one reached them when it last tried. */
  private readonly reached = new Map<string, boolean>();

  constructor(options: TogetherOptions) {
    this.options = options;
    this.roster = new Roster(options.db, options.load);
    this.rooms = new RoomList(options.db, this.roster);
    this.presence = new SharedPresence(options.db, options.listen);
  }

  /** What Colyseus is started with. */
  get settings(): Pick<ServerOptions, 'presence' | 'driver' | 'selectProcessIdToCreateRoom'> {
    return {
      presence: this.presence,
      driver: this.rooms,
      selectProcessIdToCreateRoom: async () =>
        (await this.roster.forNextRoom()) ?? matchMaker.processId,
    };
  }

  /** Before the first player: hears the other servers from now on. */
  async open(): Promise<void> {
    await this.presence.open();
    this.stopCounting = countTogether(this.presence, matchMaker.processId);
  }

  /** Once the others can reach it at this address: players may be sent here. */
  async join(address: string): Promise<void> {
    const { version } = this.options;
    await this.roster.join({ id: matchMaker.processId, address, version });
    this.beating = setInterval(() => void this.beat(), BEAT_MS);
    void this.beat();
  }

  /** From now on nobody new is sent here; whoever is here still plays. */
  async leave(): Promise<void> {
    await this.roster.leave().catch((error: unknown) => this.failed(error));
  }

  /** After the last player and the last room. */
  async close(): Promise<void> {
    clearInterval(this.beating);
    this.stopCounting?.();
    try {
      await this.roster.gone();
      await this.presence.close();
    } catch (error) {
      // The others see that it is silent.
      this.failed(error);
    }
  }

  /** All servers with how full each is, and the one that answers. */
  async view(): Promise<{ row: ServerRow; isMe: boolean; reached: boolean | undefined }[]> {
    return (await this.roster.all()).map((row) => ({
      row,
      isMe: row.id === matchMaker.processId,
      reached: this.reached.get(row.id),
    }));
  }

  private async beat(): Promise<void> {
    if (this.isBeating) return;
    this.isBeating = true;
    const nth = this.beats++;
    try {
      // The others took this server for gone, while it was only stuck.
      if (await this.roster.beat()) await this.rooms.renew();
      await this.rooms.retry();
      if (nth % TIDY_BEATS === 0) {
        await this.roster.tidy();
        await this.presence.tidy();
      }
      if (nth % REACH_BEATS === 0) await this.reach();
      this.isSilent = false;
    } catch (error) {
      this.failed(error);
    } finally {
      this.isBeating = false;
    }
  }

  /** Says it once, not every two seconds for as long as the database is away. */
  private failed(error: unknown): void {
    if (!this.isSilent) sayFault('Telling the other servers that this one is here failed:', error);
    this.isSilent = true;
  }

  /** Whether the others answer at the address they gave: live connections are passed on there. */
  private async reach(): Promise<void> {
    const all = (await this.roster.all()).filter(
      // One that is stopping may well not answer any more, and gets nobody.
      ({ id, leaving }) => id !== matchMaker.processId && !leaving,
    );
    for (const id of this.reached.keys()) {
      if (!all.some((one) => one.id === id)) this.reached.delete(id);
    }
    for (const { id, address } of all) {
      // Beside the beat, which must not wait for one that is silent.
      void this.answers(address).then(async (is) => {
        if (this.reached.get(id) === is) return;
        // It may have fallen over a moment ago: this is news only of one that goes on saying it is there.
        if (!is) await new Promise((later) => setTimeout(later, SILENT_SECONDS * 1500).unref());
        if (!is && !(await this.roster.addressOf(id).catch(() => undefined))) return;
        this.reached.set(id, is);
        const words = is ? 'can be reached' : 'CANNOT be reached: pages that land here for it fail';
        console.log(`Game server ${id.slice(0, 4)} at ${address} ${words}`);
      });
    }
  }

  private answers(address: string): Promise<boolean> {
    return fetch(`http://${address}${this.options.healthPath}`, {
      signal: AbortSignal.timeout(REACH_MS),
    }).then(
      async (answer) => {
        await answer.arrayBuffer().catch(() => undefined);
        return answer.ok;
      },
      () => false,
    );
  }
}
