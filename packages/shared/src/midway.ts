import {
  BOOK_IDS,
  type BookId,
  type FruitId,
  type MothId,
  NOTES,
  type Note,
} from '@fishly/content';
import type { Hole, Near } from './bones.ts';
import type { CapMove } from './caps.ts';
import type { CopperHeard } from './copper.ts';
import type { DriftLights } from './drift.ts';
import type { HazeDid } from './enough.ts';
import type { Bowl, PlateState, WoodStage } from './fleeting.ts';
import type { FortHit } from './forts.ts';
import type { GeodeRun } from './geode.ts';
import type { HalfState } from './halfMade.ts';
import type { HearthState } from './hearth.ts';
import type { Lent, PoolHeard } from './lending.ts';
import type { MothSeen } from './moths.ts';
import type { SeaEventPay, SeaEventsView } from './seaEvents.ts';
import type { Voice } from './undertow.ts';
import type { GardenEvent, GardenState } from './unmoved.ts';

/** What the page and the room say to each other about the small places that have a rule of their own. */

/** From the browser. */
export type MidwayRequest =
  /** Shakes the tree the player stands by. */
  | { type: 'shake'; tree: string }
  /** Swings the keeper's net, facing this way. */
  | { type: 'swing'; facing: number }
  /** Takes an armful from the woodpile of the Rest of Winter, or puts it into the stove. */
  | { type: 'wood' }
  | { type: 'feed' }
  /** Taps the crystal the player stands by, inside Dullstone. */
  | { type: 'tap' }
  /** Chips at the seam in a cave's wall that the player stands by. */
  | { type: 'chip' }
  /** Rings the bell on the counter of the Cloakroom. */
  | { type: 'ring' }
  /** Picks up the giant's button that the player stands by. */
  | { type: 'button' }
  /** Digs where the player stands, in a pit of Old Daylight. */
  | { type: 'dig' }
  /** Lays the next piece of the old beast on the slab there. */
  | { type: 'lay' }
  /** Takes hold of the wheel by the slab that the player stands by, or lets go of it. */
  | { type: 'wheel'; on: boolean }
  /** Lets every fish of the Overnight Wood that is not too rare for it go, at its root. */
  | { type: 'let-go' }
  /** Puts the stopper into the rain bowl that the player stands by. */
  | { type: 'stopper' }
  /** Takes the hat back from the small one who has it, in the Overnight Wood by night. */
  | { type: 'hat' }
  /** Reads the answer on the plate of Doubtful Isle, or leaves a fish on it. */
  | { type: 'plate' }
  /** Lays something down for what everybody builds: `station` is where, and `item` the fish for the pot. */
  | { type: 'build'; station: string; item?: string }
  /** Looks under the chair of Skyglass Flats, or lays the five corners of the gold map on the table of Lashings. */
  | { type: 'gold-look' }
  | { type: 'gold-lay' }
  /** Takes a book of the Lending Rocks down, or brings back the one that is out. */
  | { type: 'borrow'; book: BookId }
  | { type: 'bring-back' }
  /** Steps on a stone of *Forty Tunes*, or says how many seconds lay between that flash and its bang. */
  | { type: 'step-on'; note: Note }
  | { type: 'count'; strike: number; said: number }
  /** Lays this fish on the scales of Enough. */
  | { type: 'weigh'; item: string }
  /** Sets a light down beside the raft of the Lantern Drift. */
  | { type: 'set-light' }
  /** Pulls the plug by its chain, or goes on down the drain where it was. */
  | { type: 'plug' }
  | { type: 'down' }
  /** Strikes the pipe of the Rehearsal that the player stands by. */
  | { type: 'strike'; note: Note }
  /** Hauls the ship at whose capstan the player stands on to its next window. */
  | { type: 'haul' }
  /** Puts an ear to the great tree of Copperwood that the player stands by, or says that it is struck next. */
  | { type: 'listen' }
  | { type: 'guess' }
  /** Fires the cannon of Fort Pretend that the player stands by, where its mark was at this time of the room's clock. */
  | { type: 'fire'; at: number }
  /** One stroke in the square of Brushwork Cove that the player stands by, or the next bone in the place of its table. */
  | { type: 'brush' }
  | { type: 'lay-bone' }
  /** Puts this fish into the cake of many fish, or has a slice of it once it is done (`seaEvents.ts`). */
  | { type: 'bake'; item: string }
  | { type: 'slice' }
  /** Picks up the part of the fallen fair that the player stands by, or puts the one in hand in its place. */
  | { type: 'mend' };

/**
 * Why nothing came of it. `away`: too far off. `bare`: the tree has been
 * shaken, and has to bear again first. `net`: they have no net, and Eudora lends one.
 * `empty`: they carry no wood. `full`: there is no room for it in the stove.
 * `runs`: a light is still on its way through Dullstone. `lies`: somebody else fishes by one.
 * `pegs`: nothing of theirs hangs in the Cloakroom. `swims`: it is in the pool already.
 * `emptied`: the pit has given its bone today. `hole`: there is a hole here already. `few`: they
 * have not the bones for the next piece. `whole`: the beast is all there.
 * `dry`: there is no water in the bowl. `stopped`: its stopper is in. `spare`: they have no fish for it.
 * `short`: the chain is not up yet. `pulled`: the plug is out already. `suit`: they could not breathe
 * there. `busy`: they have a fish on. `landing`: somebody fishes at that ship. `dressed`: the ships
 * are level, and stay so for now.
 * `enough`: they have done a day's share of the building.
 * `lit`: they have set their light down for tonight.
 * `hums`: the lightning is on its way already.
 * `tea`: the kettle of Fort Pretend has boiled, and nobody shoots.
 * `settles`: a square of Brushwork Cove has just been emptied. `lone`: no other bone is found for that place.
 * `fished`: what lies there has only just come up, and somebody fishes by it.
 * `baked`, `unbaked`: the cake is done, or is not. `kind`: that fish is in it, or would not do.
 * `share`: they have to leave some for others for a while. `had`: they have had theirs. `mended`: the
 * fair stands. `rests`: they carried that part for too long, and somebody else may have it first.
 * `hammer`: they have none for gems. `chipped`: the seam has given its gem today.
 */
export type MidwayProblem =
  | 'away'
  | 'baked'
  | 'unbaked'
  | 'kind'
  | 'share'
  | 'had'
  | 'mended'
  | 'rests'
  | 'bare'
  | 'net'
  | 'empty'
  | 'full'
  | 'runs'
  | 'lies'
  | 'hammer'
  | 'chipped'
  | 'emptied'
  | 'hole'
  | 'few'
  | 'whole'
  | 'trading'
  | 'pegs'
  | 'swims'
  | 'dry'
  | 'stopped'
  | 'spare'
  | 'short'
  | 'pulled'
  | 'suit'
  | 'busy'
  | 'landing'
  | 'dressed'
  | 'enough'
  | 'lit'
  | 'hums'
  | 'tea'
  | 'settles'
  | 'lone'
  | 'fished'
  | 'out'
  | 'none-out'
  | 'early'
  | 'said';

/** From the room. */
export type MidwayMessage =
  /** Fruit came down so many seconds ago. Told to everybody, and on joining. */
  | { type: 'fell'; tree: string; fruit: FruitId; ago: number; by?: string }
  /** These caps of Toadstools have turned round, or, on joining, are not at rest. */
  | { type: 'caps'; caps: CapMove[] }
  /** So many fish have been landed at the Lowering since dawn: when that changes, and on joining. */
  | { type: 'quarry'; landed: number }
  /** The tubs of Ebb Street that have given the player their fish on this tide: when that changes, and on joining. */
  | { type: 'tubs'; taken: number[] }
  /** How the garden of the Unmoved stands, for whoever is there: twice a second, and what has just come of it. */
  | { type: 'unmoved'; garden: GardenState; events?: (GardenEvent | 'late')[] }
  /** The day of the maze that is this player's: when it changes, and as they come near (`maze.ts`). */
  | { type: 'maze'; day: number }
  /** On which plinths the Listeners of Gracefall stand, by their numbers: when one has gone, and as one comes near. */
  | { type: 'listeners'; stands: number[] }
  /**
   * The lightning of Copperwood, for whoever is there: as they come, before each strike and
   * at it. `struck`: the tree of the last strike, by its number. `next`: the one that hums
   * already. `guess`: the one the player has said. `called`: they said the last one rightly.
   * `right`: whether what they said has just come true. `midnight`: the order is a new one.
   */
  | {
      type: 'copper';
      struck: number;
      next?: number;
      guess?: number;
      called?: true;
      did?: 'hums' | 'strikes' | 'guess';
      right?: boolean;
      midnight?: true;
    }
  /** How the tree sounds that the player has an ear to. */
  | { type: 'copper-heard'; tree: number; how: CopperHeard }
  /**
   * How it lies at Brushwork Cove, for whoever is there. `now`: by the room's clock, in seconds.
   * `found`: how many bones there are for each place of the table, `laid`: whose bone lies in
   * each. `squares`: strokes so far, or -1 while it is empty. `beast`: what swims, as it was laid.
   */
  | {
      type: 'cove';
      now: number;
      found: number[];
      laid: number[];
      squares: number[];
      beast?: number[];
    }
  /** The player has helped to free a bone there; without `bone` there was one like it already. */
  | { type: 'cove-bone'; square: number; bone?: { slot: number; kind: number } }
  /**
   * Which stones of Everybody's Evening play, by their numbers, for whoever is there: those with
   * a player on them, and those that townsfolk have taken. `now`: by the room's clock, in seconds.
   */
  | { type: 'evening'; now: number; mine: number[]; folk: number[] }
  /**
   * How it stands at Fort Pretend, for whoever is there: as they come, and whenever it changes.
   * `now`: by the room's clock, in seconds. `dazed`: for each ring, where fish are dazed and
   * for how long yet. `tea`: for so many seconds yet. `hit`: a ball has just come down on a
   * ring, from a player or from one of the children. `over`: tea has just ended.
   */
  | {
      type: 'forts';
      now: number;
      heat: number;
      dazed: ({ x: number; z: number; left: number } | null)[];
      tea?: number;
      hit?: FortHit & { mine?: true };
      over?: true;
    }
  /** A cannon there has just been fired at this spot. `shot-missed`: the player's own ball hit nothing. */
  | { type: 'shot'; side: number; x: number; z: number }
  | { type: 'shot-missed' }
  /** The fire in the Rest of Winter: whenever somebody feeds it, and on joining. */
  | ({ type: 'hearth'; by?: string } & HearthState)
  /** The player has an armful of wood now, or has not. */
  | { type: 'wood'; carries: boolean }
  /**
   * How the crystals of Dullstone look now, and the light that was sent on its way so many
   * seconds ago, if there is one: whenever somebody taps one, and on joining.
   */
  | { type: 'geode'; ways: number[]; run?: GeodeRun; ago?: number }
  /** The seams that have given the player their gem today, by id. */
  | { type: 'seams'; bare: string[] }
  /** A gem is in the player's pouch, out of this seam. `first`: they never had one. */
  | { type: 'gem'; seam: string; gem: string; first?: true }
  /**
   * The giant's button lies at this spot, or nowhere: whenever that changes, and on joining.
   * `fell`: just now. `lasts`: for so many seconds more fish bite sooner in the whole sea, since
   * `by` found it. `over`: that has just ended.
   */
  | {
      type: 'button';
      spot?: string;
      fell?: true;
      lasts?: number;
      by?: string;
      over?: true;
      /** For whoever found it. */
      paid?: { coins: number; xp: number };
    }
  /** The holes that the player has dug today: on joining, on a new day, and after each. */
  | { type: 'holes'; holes: Hole[] }
  /** How near the last hole came, and how many bones of which kind came up. `first`: they never had any. */
  | { type: 'dug'; near: Near; bone?: string; bones?: number; first?: true }
  /** So many pieces of the old beast lie on the slab for the player. `piece`: laid just now. */
  | { type: 'beast'; laid: number; piece?: string; paid?: { coins: number; xp: number } }
  /**
   * The player's own old whispers in the Cloakroom, those of them that they met again, and
   * for how many seconds yet they swim, if they do.
   */
  | { type: 'cloaks'; hung: string[]; met: string[]; swim?: number }
  /** One came up with a fish: `first` if it had not before, with the keepsake that it may have brought. */
  | { type: 'whisper'; enchant: string; first?: true; decor?: string }
  /** Every moth in the wood: on joining. */
  | { type: 'moths'; moths: MothSeen[] }
  /** One has come, or those here before were startled and fly off to other lamps. */
  | { type: 'fly'; moths: MothSeen[] }
  /** They have gone: into somebody's net, or out of the wood. */
  | { type: 'gone'; ids: string[]; by?: string }
  /** Somebody else swung their net. */
  | { type: 'swung'; by: string }
  /** The player's own catch: the kinds, one for each moth, and how many pieces went into their box. */
  | { type: 'caught'; kinds: MothId[]; kept: number }
  /**
   * The slab of the Upturned Glass: how far up it is, from 0 to 1, by how many hands on how many
   * wheels, and for how many seconds it stays, once it is up. `mine`: the player's hand is on one.
   */
  | { type: 'slab'; up: number; wheels: number; stays?: number; mine?: true }
  /**
   * How full the player's own pool on the Kiln Isle is. `by`: what has just come of it, or
   * nothing on joining. `worn`: their fish has taken all of it.
   */
  | { type: 'charge'; charge: number; by?: 'fish' | 'strike' | 'worn' }
  /** How the Overnight Wood stands, over every sea: whenever that changes, and on joining. `now`: by the room's clock. */
  | { type: 'grove'; stage: WoodStage; now: number }
  /** So many of the player's fish have gone back into the wood, what they were worth, and `mine`, that in all. */
  | { type: 'given'; fish: number; points: number; mine: number; thanks?: number }
  /** How full the rain bowls are, and which are stopped up: whenever that is to be seen, and on joining. */
  | { type: 'bowls'; bowls: Bowl[] }
  /** The boat that the player is on has gone into the fog, or out of it; the isle will go, or has gone. */
  | { type: 'doubtful'; did: 'in' | 'out' | 'warns' | 'gone' }
  /** The rainbow is over, and has set the player down where it stood. */
  | { type: 'faded' }
  /**
   * How the plate of Doubtful Isle stands for the player. `took`: the answer, by its number, that
   * they have just read. `laid`: the fish they have just left there.
   */
  | { type: 'plate'; state: PlateState; took?: number; laid?: string }
  /**
   * How many links of the Plughole's chain are up, and for how many seconds its plug stays out, if
   * it is. `by`: who has just pulled it. `warns`: it goes back soon. `over`: it has just gone back.
   */
  | { type: 'chain'; up: number; stays?: number; by?: string; warns?: true; over?: true }
  /** The water has set the player down: on the landing, or in the Upright Fleet. */
  | { type: 'washed'; to: 'landing' | 'fleet' }
  /** The tune that the pool plays to the player, or what it makes of the note they struck. */
  | { type: 'tune'; notes: Note[]; heard: 'asks' | 'right' | 'wrong' | 'forgotten' }
  /** Somebody else in the Rehearsal struck a pipe. */
  | { type: 'struck'; note: Note }
  /** This voice is loud for the player, for so many seconds, or none is. */
  | { type: 'voice'; voice?: Voice; lasts?: number }
  /**
   * The deck that each ship of the Upright Fleet has at the water, and for how many seconds they
   * stay dressed, if they are. `hauled`: the ship that `by` has just moved.
   */
  | { type: 'fleet'; decks: number[]; stays?: number; hauled?: number; by?: string; over?: true }
  /**
   * How the building on the Half-Made Island stands, by the room's clock. With `mine`, `today` and
   * `ribbons`, on coming in: what the player has ever done there, and today, and the ribbons they cut.
   */
  | ({
      type: 'half';
      now: number;
      mine?: number;
      today?: number;
      ribbons?: string[];
    } & HalfState)
  /** The player's strokes went in. `bowl`: a day's share is done. `thanks`: which one they had for all of it. */
  | {
      type: 'built';
      station: string;
      strokes: number;
      mine: number;
      today: number;
      bowl?: true;
      thanks?: number;
    }
  /** The player has cut the ribbon of a finished work. */
  | { type: 'ribbon'; work: string }
  /**
   * How the player stands with the map in five corners (`enough.ts`): those they have, whether it
   * is laid, and what they put on the scales of Enough today.
   */
  | { type: 'gold'; corners: string[]; laid: boolean; weighed: number }
  | { type: 'gold-corner'; corner: string }
  /** What the whole sea shares just now (`seaEvents.ts`), and what the player had for their part. */
  | ({ type: 'sea-events' } & SeaEventsView)
  | { type: 'event-paid'; of: SeaEventPay; coins: number; xp: number }
  /** The player gets a little more XP beside this friend. */
  | { type: 'beside'; name: string }
  /** How the player stands with the Lending Rocks (`lending.ts`): on joining, and as it changes. */
  | ({ type: 'lending' } & Lent)
  /** Brought back, on the day or so many days late. */
  | { type: 'brought-back'; book: BookId; late: number }
  /** What the pool of *Forty Tunes* plays, and what it made of a note. `lasts`: it answers for so many seconds, or no more. */
  | { type: 'pool-tune'; notes: Note[]; heard: PoolHeard }
  | { type: 'pool-answers'; lasts: number }
  /** A flash in *A Short History of Bang*, and so many seconds until its bang. */
  | { type: 'strike'; strike: number; gap: number }
  | { type: 'counted'; right: boolean; gap: number }
  /** How full the player's own pool of strikes is, and what changed it. */
  | { type: 'strikes'; charge: number; by?: 'fish' | 'count' | 'worn' }
  | { type: 'gold-laid' }
  /** The haze took their boat in, let it out or turned it round. `guest`: the map is somebody else's. */
  | { type: 'haze'; did: HazeDid; guest?: true }
  /** Something plain went down on the scales. `drawer`: the pan is full, and so much bait was in it. */
  | { type: 'weighed'; today: number; xp: number; drawer?: number }
  /** The lights of the Lantern Drift, for whoever is near: on coming there, and when they change. */
  | ({ type: 'drift' } & DriftLights)
  /** It is day, and the player was put into their boat or on a dock. */
  | { type: 'drift-dawn'; into: 'boat' | 'shore' }
  | { type: 'refused'; problem: MidwayProblem };

const ID = /^[a-z0-9-]{1,40}$/;

/** A request from a browser, or nothing if it is not one. */
export function readMidwayRequest(value: unknown): MidwayRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, tree, facing, on, at, note, station, item, book, strike, said } = value as Record<
    string,
    unknown
  >;
  if (type === 'fire')
    return typeof at === 'number' && Number.isFinite(at) ? { type, at } : undefined;
  if (type === 'wheel') return typeof on === 'boolean' ? { type, on } : undefined;
  if (type === 'shake' && typeof tree === 'string' && ID.test(tree)) return { type, tree };
  if (type === 'swing' && typeof facing === 'number' && Number.isFinite(facing)) {
    return { type, facing };
  }
  if (type === 'wood' || type === 'feed' || type === 'tap' || type === 'chip' || type === 'ring')
    return { type };
  if (type === 'button' || type === 'dig' || type === 'lay') return { type };
  if (type === 'build') {
    if (typeof station !== 'string' || !ID.test(station)) return undefined;
    if (item === undefined) return { type, station };
    return typeof item === 'string' && ID.test(item) ? { type, station, item } : undefined;
  }
  if (type === 'bake')
    return typeof item === 'string' && ID.test(item) ? { type, item } : undefined;
  if (type === 'slice' || type === 'mend') return { type };
  if (type === 'plug' || type === 'down' || type === 'haul') return { type };
  if (type === 'strike') {
    const struck = NOTES.find((one) => one === note);
    return struck && { type, note: struck };
  }
  if (type === 'set-light' || type === 'gold-look' || type === 'gold-lay') return { type };
  if (type === 'bring-back') return { type };
  if (type === 'borrow') {
    const asked = BOOK_IDS.find((one) => one === book);
    return asked && { type, book: asked };
  }
  if (type === 'step-on') {
    const stone = NOTES.find((one) => one === note);
    return stone && { type, note: stone };
  }
  if (type === 'count') {
    return Number.isSafeInteger(strike) && Number.isSafeInteger(said)
      ? { type, strike: strike as number, said: said as number }
      : undefined;
  }
  if (type === 'weigh') {
    return typeof item === 'string' && ID.test(item) ? { type, item } : undefined;
  }
  if (type === 'let-go' || type === 'hat' || type === 'stopper' || type === 'plate')
    return { type };
  if (type === 'listen' || type === 'guess' || type === 'brush' || type === 'lay-bone')
    return { type };
  return undefined;
}
