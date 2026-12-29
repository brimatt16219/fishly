import type { SeaPlace, SeaRules } from '@fishly/content';
import type { ChartMark } from '@fishly/shared';
import type { Known, Sign } from '../ui/seaChart';
import type { MarkChoice, MarkKind } from './choice';
import type { Service } from './services';
import type { MarkSign } from './signs';
import type { Spot } from './view';

/** A place that is never where it was, and where it is now. */
export interface Walker {
  id: string;
  name: string;
  at: () => (Spot & { facing: number }) | undefined;
}

/** Marks of the player's own, chosen from pictures. */
export interface OwnMarks {
  all: () => readonly (ChartMark | null)[];
  /** How many there may be now, and the level at which there may be one more. */
  open: () => { open: number; next: number | undefined };
  put: (at: number, mark: ChartMark) => void;
  take: (at: number) => void;
}

/** What the maps are told of the game. Nothing here is more than the page shows elsewhere. */
export interface MarkSources {
  sea: SeaRules;
  choice: Pick<MarkChoice, 'shows'>;
  services?: readonly Service[];
  /** People with a new quest for the player, where they stand. */
  people?: () => readonly (Spot & { name: string })[];
  /** Friends and crew, of those the room lets this page see. Nobody else is ever on a map. */
  friends?: () => readonly (Spot & { name: string })[];
  /** The Dawdler: on the map once the player has been on it. */
  walker?: Walker;
  /** The rafts that tie up somewhere else every day, which everybody may know. */
  rafts?: Walker;
  /** The Swallow, and where she breathes next: for whoever has been in her. */
  whale?: Walker;
  /** Great fish that are about, where they are now. */
  visitors?: () => readonly Spot[];
  /** What wanders over the sea: weathers, whales, and lights that come and go. */
  strays?: () => readonly (Spot & { name: string; sign: Sign })[];
  /** Gulls over a shoal, while the player is told of them. */
  gulls?: () => Spot | undefined;
  /** The player's own boat out on the water, and where the followed quest leads, with what it asks for. */
  boat?: () => Spot | undefined;
  quest?: () => (Spot & { words: string }) | undefined;
  /** What the player follows from the map. */
  followed?: () => (Spot & { id: string; name: string }) | undefined;
  own?: OwnMarks;
}

type Trap = Spot & { fish: number; holds: number };

/** Something on a map that can be pressed, and what is said of it. */
export interface MapMark extends Spot {
  /** The same for as long as it is there: several have one name, such as the mailboxes. */
  id: string;
  /** Switched on and off together. Without one it is always shown. */
  kind?: MarkKind;
  name: string;
  /** Metres from the player. */
  away: number;
  sign?: MarkSign;
  left?: boolean;
  /** Of two at one spot the higher is meant, and drawn over the other. */
  rank: number;
  /** The place of a mark of the player's own among them. */
  own?: number;
  /** Of a place in the sea itself. */
  place?: SeaPlace;
  /** Shown at the rim of the small map while it is out of its sight. */
  leads?: boolean;
}

type Put = (spot: Spot, name: string, rank: number, more?: Partial<MapMark>) => void;

/** Where everybody sets out from. */
const HOME = 'lanternquay';
/** Nearer than this to their boat a player is on it or beside it, and one mark does for both, in metres. */
const ABOARD = 14;
/** Signs of what wanders and is a place to land on, not weather or an animal. */
const PLACES: ReadonlySet<Sign> = new Set<Sign>(['drift', 'doubtful', 'haze']);

const chart = (sign: Sign): MarkSign => ({ of: 'chart', sign });
const distance = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.z - b.z);

/** What is on the maps: what the room has told, and all that can be marked. Both maps ask here. */
export class MapMarks {
  private visited: readonly string[] = [];
  private hidden: readonly string[] = [];
  private traps: readonly Trap[] = [];
  private readonly digs = new Map<string, Spot>();
  /** Goes up when what is known of a place has changed, and with it how the ground is drawn. */
  version = 0;

  constructor(readonly sources: MarkSources) {}

  /** The places landed on, as the room has them, and those the player has not heard of. */
  setVisited(visited: readonly string[], hidden: readonly string[] = []): void {
    this.visited = visited;
    this.hidden = hidden;
    this.version++;
  }

  /** Where a map of the player's says to dig, or nowhere without one. */
  setDig(name: string, spot: Spot | undefined): void {
    if (spot) this.digs.set(name, spot);
    else this.digs.delete(name);
  }

  /** The player's traps in the water, with the fish in each. */
  setTraps(traps: readonly Trap[]): void {
    this.traps = traps;
  }

  known = ({ id }: Pick<SeaPlace, 'id'>): Known => {
    if (this.hidden.includes(id)) return 'unheard';
    return this.visited.includes(id) ? 'landed' : 'seen';
  };

  /** How many places the player has heard of, and how many of them they have landed on. */
  get found(): { landed: number; heard: number } {
    const known = this.sources.sea.places.map(this.known);
    return {
      landed: known.filter((one) => one === 'landed').length,
      heard: known.filter((one) => one !== 'unheard').length,
    };
  }

  /**
   * Everything marked, seen from where the player is. Shops and people are only on a map of an
   * island from near by (`near`). Traps nearer than `apart` metres to one another are one mark.
   */
  list(at: Spot, { near, apart }: { near: boolean; apart: number }): MapMark[] {
    const { sources } = this;
    const { choice, sea } = sources;
    const marks: MapMark[] = [];
    const put: Put = ({ x, z }, name, rank, more = {}) => {
      if (more.kind && !choice.shows(more.kind)) return;
      marks.push({ id: name, x, z, name, rank, away: distance({ x, z }, at), ...more });
    };
    for (const place of sea.places) {
      const name = this.known(place) === 'unheard' ? 'A bank of mist' : place.name;
      const away = Math.max(0, distance(place, at) - place.radius);
      const isSigned = !near && place.id === HOME && choice.shows('places');
      // The name of a place is said whether or not its sign is wanted.
      put(place, name, 0, {
        id: place.id,
        place,
        away,
        ...(isSigned && { sign: chart('home'), rank: 1 }),
      });
    }
    // The names of the districts of an island, once one has been there.
    for (const district of near ? sea.districts : []) {
      if (this.known(district) === 'landed') put(district, district.name, 0, { place: district });
    }
    if (near) this.putNear(put);
    this.putCarriers(put);
    heapsOf(this.traps, apart).forEach((heap, i) => {
      const name = `Your traps: ${heap.fish} of ${heap.holds} fish`;
      const sign = chart(heap.fish > 0 ? 'full-trap' : 'trap');
      put(heap, name, 3, { id: `traps ${i}`, kind: 'traps', sign });
    });
    for (const { name, sign, ...spot } of sources.strays?.() ?? []) {
      put(spot, name, 2, { kind: PLACES.has(sign) ? 'places' : 'shoals', sign: chart(sign) });
    }
    (sources.own?.all() ?? []).forEach((one, i) => {
      if (!one) return;
      const name = `Your mark ${i + 1}: ${one.picture}`;
      put(one, name, 3, {
        id: `own ${i}`,
        kind: 'own',
        sign: chart(`mark-${one.picture}`),
        own: i,
      });
    });
    const gulls = sources.gulls?.();
    if (gulls) put(gulls, 'Gulls', 3, { kind: 'shoals', sign: { of: 'small', sign: 'shoal' } });
    (sources.visitors?.() ?? []).forEach((spot, i) => {
      const sign = chart('visitor');
      put(spot, 'Something great', 4, { id: `visitor ${i}`, kind: 'shoals', sign });
    });
    for (const { name, ...spot } of sources.friends?.() ?? []) {
      put(spot, name, 5, { kind: 'friends', sign: { of: 'small', sign: 'friend' } });
    }
    const lying = sources.boat?.();
    if (lying && distance(lying, at) > ABOARD) {
      put(lying, 'Your boat', 5, { sign: chart('boat'), leads: true });
    }
    for (const [name, spot] of this.digs) put(spot, name, 6, { sign: chart('cross') });
    const quest = sources.quest?.();
    if (quest) {
      const sign = chart('quest');
      put(quest, quest.words, 7, { id: 'quest', kind: 'quests', sign, leads: true });
    }
    const followed = sources.followed?.();
    if (followed) {
      const mark = marks.find(({ id }) => id === followed.id);
      // It leads the way also where its kind has been switched off since.
      if (mark) mark.leads = true;
      else put(followed, followed.name, 6, { id: followed.id, leads: true });
    }
    return marks;
  }

  /** The places that move about. */
  private putCarriers(put: Put): void {
    const { rafts, whale, walker } = this.sources;
    const lies = rafts?.at();
    if (rafts && lies) put(lies, rafts.name, 2, { kind: 'places', sign: chart('rafts') });
    const blows = whale && this.visited.includes(whale.id) ? whale.at() : undefined;
    if (whale && blows) put(blows, whale.name, 2, { kind: 'places', sign: chart('whale') });
    const walks = walker && this.visited.includes(walker.id) ? walker.at() : undefined;
    if (!walker || !walks) return;
    const left = Math.sin(walks.facing) < 0;
    put(walks, walker.name, 2, { kind: 'places', sign: chart('walker'), left });
  }

  private putNear(put: Put): void {
    const { services = [], people } = this.sources;
    for (const { sign, name, place, ...spot } of services) {
      // An island nobody has set foot on keeps its shops to itself.
      if (this.known(place) !== 'landed') continue;
      put(spot, name, 2, {
        id: `${sign} ${spot.x} ${spot.z}`,
        kind: 'services',
        sign: { of: 'shop', sign },
      });
    }
    for (const { name, ...spot } of people?.() ?? []) {
      put(spot, `${name}, with a quest`, 4, {
        kind: 'quests',
        sign: { of: 'small', sign: 'offer' },
      });
    }
  }
}

/** Traps in heaps. Those along one dock are one mark: a map is far smaller than the ways between them. */
export function heapsOf(traps: readonly Trap[], apart: number): Trap[] {
  const heaps: Trap[] = [];
  for (const trap of traps) {
    const near = heaps.find((heap) => distance(heap, trap) < apart);
    if (near) {
      near.fish += trap.fish;
      near.holds += trap.holds;
    } else heaps.push({ ...trap });
  }
  return heaps;
}
