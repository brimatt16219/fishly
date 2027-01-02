import {
  type CastRules,
  LANTERN_DRIFT,
  type OutlineId,
  type RarityId,
  RODS,
  type RodKept,
} from '@fishly/content';
import {
  type Beside,
  type CaughtFish,
  type ClientMessage,
  calmOf,
  chargeAfter,
  type FightSign,
  hasSecond,
  isDrowsy,
  isHeld,
  isInTheAir,
  isStruck,
  pathStep,
  placeOf,
  type ReelSetup,
  type ReelState,
  restOf,
  type ServerMessage,
  type Standing,
  signOf,
  startReel,
  stepReel,
  type Tell,
  type TrialEnd,
  type TwoShadows,
} from '@fishly/shared';
import { beforeGifts, type FightGift, giftsAtWork } from './giftSigns';
import { beforeStep, type MomentEvent, momentEvents } from './momentEvents.ts';

const TOO_SLOW = 'Too slow. It took the bait and left.';
/** What got away here once is on the hook again. */
const KNOWN_PULL = 'You know this pull.';

/**
 * Where one cast has got to.
 *
 * idle       nothing in the water
 * charging   the button is held and the meter is filling
 * throwing   the rod is coming forward; the line has not left it yet
 * flying     the bobber is in the air
 * waiting    the bobber floats
 * bite       the bobber is under: press now
 * hooking    pressed in time; waiting for the fight to arrive, or for a mastered
 *            fish to be landed at once
 * fighting   the reel bar
 * finishing  the bar is done; waiting for the server to say how it ended
 * returning  the line is coming back, with or without a fish
 */

export type FishingStage =
  | 'idle'
  | 'charging'
  | 'throwing'
  | 'flying'
  | 'waiting'
  | 'bite'
  | 'hooking'
  | 'fighting'
  | 'finishing'
  | 'returning';

/** What the loop asks the scene to show. It never draws anything itself. */
export interface FishingEvents {
  /** True if a cast of this charge would land in open water. */
  canLand: (charge: number) => boolean;
  /** How full the meter is after holding for so long, where it does not simply fill. */
  chargeOf?: (seconds: number) => number | undefined;
  /** Times as long as usual that a bite waits, for the rod in hand (`GearGives.hook`). */
  hookOf?: () => number;
  /** Why a cast of this charge would be wasted though it lands in the open: words for the player, or nothing. */
  wouldBurn?: (charge: number) => string | undefined;
  /** Draw the rod back, ready to throw. */
  windUp: () => void;
  /** Lower the rod again: the cast was called off before the throw. */
  lower: () => void;
  /** Throw. The scene calls `lineLeft` when the line leaves the rod. */
  throwLine: () => void;
  nibble: () => void;
  /** `rarity` from Rare up, as the bite told it. */
  bite: (tell: Tell, rarity?: RarityId) => void;
  /** Two shadows are under the bobber, and one of them is to have the bait; or no longer. */
  two?: (both: TwoShadows | undefined) => void;
  /** The fight has begun. */
  hooked: () => void;
  /** Bring the line back with nothing on it. */
  pullIn: () => void;
  /** A trial at the reel begins, with no line out, and how it ended. By the id of its quest. */
  trying?: (quest: string) => void;
  tried?: (quest: string, as: TrialEnd) => void;
  /** The fish on the line got away. */
  escaped?: () => void;
  /** The rod pulled at the fish; `won`, with the bar on it, so that it came nearer. */
  struck?: (won: boolean) => void;
  /** Bring the line back with this fish on it. */
  land: (fish: CaughtFish, standing: Standing) => void;
  /** A few words for the player. */
  note: (text: string) => void;
  /** The bobber comes down beside a fish that swims by, and one turns to it. */
  beside?: (kind: OutlineId) => void;
  /** A step of one of the later ways to fight, and what the step before said. */
  sign?: (sign: FightSign, before: FightSign | undefined) => void;
  /** A Mythic's own move gave something to the catch. */
  given?: () => void;
  /** The cast was let go at just the right moment. */
  perfect?: () => void;
  /** The rod in hand remembers something else now. */
  kept?: (kept: RodKept) => void;
  /** The tank of the rod in hand is let go, and blows off for so many seconds. */
  steam?: (seconds: number) => void;
  /** The fish bit a piece out of the bar, or the bar is whole again. */
  bitten?: (isGone: boolean) => void;
  /** The rod in hand did what one can see (`momentEvents.ts`). */
  moment?: (event: MomentEvent) => void;
  /** What clean catches in a row call up is under the bobber. */
  ship?: () => void;
  /** The rod dreams: which of its dreams it is, for this cast. */
  dream?: (n: number) => void;
  /** Who fishes beside a rod that is one half of a pair, on this cast. */
  half?: (beside: Beside) => void;
  /** The bar fetched something bright, or the fish ran into the post. */
  gift?: (what: 'glint' | 'post') => void;
  /** The fish has grown calmer, and the bar wider. */
  settled?: () => void;
  /** The cast is good, and the line lies in the water: in a shoal, or not. */
  lies?: (shoal: boolean) => void;
  /** A quiet gift did its work in the fight, whoever gives it: the rod, a charm or an enchant. */
  works?: (gift: FightGift) => void;
  /** The line parted, and is spliced. */
  parted?: () => void;
  /** A bite was let go by. */
  missed?: () => void;
  /** A heart was spent, and the fish is still on. */
  saved?: (left: number) => void;
  /** The rod in hand or the player's standing changed. */
  standing: (rodId: string | undefined, standing: Standing | undefined) => void;
}

export interface Reel {
  setup: ReelSetup;
  state: ReelState;
  /** Where the fish marker is, from 0 to 1 along the track. In the air, where it will land. */
  fish: number;
  /** What the step says of the later ways to fight. */
  sign?: FightSign;
  /** Whether the fish is out of the water. */
  inTheAir: boolean;
  /** Something holds the fish still. */
  held: boolean;
  /** The second button went down since the last step. */
  beaten?: boolean;
  /** The step on which the rod last pulled at the fish, if it has. */
  struckAt?: number;
}

/** What goes out through the link. */
type Send = (message: ClientMessage) => void;

/** The most steps of a fight played in one frame. A slow frame slows the fight; it never skips ahead. */
const MOST_STEPS_A_FRAME = 8;
/** If the server has not answered in this many seconds, the line is brought in. */
const ANSWER_SECONDS = 6;

/**
 * One player's fishing as the browser runs it: cast, wait, bite, fight and
 * landing. It decides nothing of value. It moves the reel bar the moment the
 * player presses, using the same rules the server replays, and sends each
 * change of input with its step number. The fish is known only when the
 * server's result arrives.
 *
 * It knows nothing about the scene or the screen, so it can be tested.
 */
export class FishingLoop {
  stage: FishingStage = 'idle';
  /** How full the cast meter is, from 0 to 1. */
  charge = 0;
  /** The hint the bite gave, from the bite until the line is back. */
  tell: Tell | undefined;
  /** The two shadows under the bobber, while one may say which is to have the bait. */
  two: TwoShadows | undefined;
  /** How rare the fish is, for as long, if the bite said so. */
  told: RarityId | undefined;
  /** Seconds in which a fish that got away may be taken up again, on a line that is spliced. */
  private spliced: number | undefined;
  /** The fight, while there is one. */
  reel: Reel | undefined;
  /** The quest whose trial the fight is, if it is one: no line is out then. */
  trial: string | undefined;
  /** The id of the water the bobber is in. */
  habitat: string | undefined;
  rodId: string | undefined;
  /** What the rod in hand remembers, if it is one that does. */
  kept: RodKept | undefined;
  /** Seconds spent in the current stage. */
  sinceStage = 0;

  private readonly send: Send;
  private readonly available: () => boolean;
  private readonly rules: CastRules;
  private readonly events: FishingEvents;
  private holding = false;
  private chargeSeconds = 0;
  private path: number[] = [];
  /** Time owed to the fight, in seconds. */
  private owed = 0;
  /** The input as the server last heard it. */
  private toldHeld = false;

  constructor(send: Send, available: () => boolean, rules: CastRules, events: FishingEvents) {
    this.send = send;
    this.available = available;
    this.rules = rules;
    this.events = events;
  }

  /** True from the bite to the result: the player cannot walk away from a fish. */
  get busy(): boolean {
    return (
      this.stage === 'bite' ||
      this.stage === 'hooking' ||
      this.stage === 'fighting' ||
      this.stage === 'finishing'
    );
  }

  /** The button went down. */
  press(): void {
    this.holding = true;
    if (this.stage === 'idle') {
      if (!this.available()) {
        this.events.note('Not connected to the game server. Trying again.');
        return;
      }
      this.chargeSeconds = 0;
      this.charge = 0;
      this.enter('charging');
      this.events.windUp();
    } else if (this.stage === 'waiting') {
      // Pressing on a nibble, or at any other time before the bite, brings the line in empty.
      this.pullIn();
    } else if (this.stage === 'bite') {
      this.send({ type: 'hook' });
      this.enter('hooking');
    }
  }

  /** The second button went down: with a rod that has a beat or a charge it counts, and with any other it is nothing. */
  beat(): void {
    if (this.stage === 'waiting' && this.two) {
      const chosen = this.two.chosen === 0 ? 1 : 0;
      this.two = { ...this.two, chosen };
      this.send({ type: 'choose', which: chosen });
      this.events.two?.(this.two);
      return;
    }
    if (this.stage === 'fighting' && this.reel && hasSecond(this.reel.setup)) {
      this.reel.beaten = true;
    }
  }

  /** The button came up. */
  release(): void {
    this.holding = false;
    if (this.stage !== 'charging') return;
    const { charge } = this;
    const wasted =
      this.events.wouldBurn?.(charge) ??
      (this.events.canLand(charge) ? undefined : 'Aim at open water to cast.');
    if (wasted !== undefined) {
      this.events.note(wasted);
      this.events.lower();
      this.enter('idle');
      return;
    }
    this.enter('throwing');
    this.events.throwLine();
  }

  /** The player tried to walk. That calls off a cast, but not a fish on the line. */
  walk(): void {
    if (this.stage === 'charging') {
      this.events.lower();
      this.enter('idle');
    } else if (this.stage === 'throwing' || this.stage === 'flying' || this.stage === 'waiting') {
      this.pullIn();
    }
  }

  /**
   * The connection to the game server dropped. The server has ended the cast,
   * and cannot say so, so the line comes in here. A charge carries on: letting
   * go says there is no connection, as it would before any cast.
   */
  connectionLost(): void {
    if (this.stage === 'idle' || this.stage === 'charging' || this.stage === 'returning') return;
    if (this.trial !== undefined) {
      this.endTrial('late');
      return;
    }
    const hooked =
      this.stage === 'hooking' || this.stage === 'fighting' || this.stage === 'finishing';
    this.events.note(
      hooked
        ? 'The connection dropped, and the fish got away.'
        : 'The connection dropped, and the line came in.',
    );
    this.bringBack();
  }

  /** The line has left the rod, from this spot and facing this way. */
  lineLeft(x: number, z: number, facing: number): void {
    if (this.stage !== 'throwing') return;
    this.send({ type: 'cast', x, z, facing, power: this.charge });
    this.enter('flying');
  }

  /** The bobber has hit the water. */
  lineLanded(): void {
    if (this.stage === 'flying') this.enter('waiting');
  }

  /** The line is back at the rod. */
  lineBack(): void {
    this.tell = undefined;
    this.told = undefined;
    this.habitat = undefined;
    this.enter('idle');
  }

  /** Asks for another rod. The server says if it is in hand. */
  private get isBorrowing(): boolean {
    return RODS.find(({ id }) => id === this.rodId)?.gives?.borrows === true;
  }

  equip(rodId: string): void {
    if (this.stage === 'idle') this.send({ type: 'equip', rodId });
  }

  receive(message: ServerMessage): void {
    switch (message.type) {
      case 'welcome':
        this.rodId = message.rodId;
        this.events.standing(message.rodId, message.standing);
        break;
      case 'kept':
        // One that borrows the gift of another remembers what the other would.
        if (message.rodId !== this.rodId && !this.isBorrowing) break;
        this.kept = message.kept;
        this.events.kept?.(message.kept);
        break;
      case 'steam':
        this.events.steam?.(message.left);
        break;
      case 'equipped':
        this.rodId = message.rodId;
        this.kept = undefined;
        this.events.standing(message.rodId, undefined);
        break;
      case 'standing':
        this.events.standing(undefined, message.standing);
        break;
      case 'fishing':
        if (message.perfect) this.events.perfect?.();
        this.habitat = message.habitat;
        if (message.shoal) this.events.note('You cast into the shoal. Fish bite sooner here.');
        if (message.light) this.events.note('You cast into the light. Fish bite sooner here.');
        if (message.habitat === LANTERN_DRIFT.lights || message.habitat === LANTERN_DRIFT.set) {
          this.events.note('Right on a light.');
        }
        if (message.left) {
          this.events.note('You cast into what somebody left here. Fish bite sooner.');
        }
        if (message.ship) this.events.ship?.();
        this.events.lies?.(message.shoal === true);
        if (message.dream !== undefined) this.events.dream?.(message.dream);
        if (message.beside) this.events.half?.(message.beside);
        if (message.seen) this.events.beside?.(message.seen);
        break;
      case 'refused':
        if (this.stage === 'flying' || this.stage === 'waiting' || this.stage === 'throwing') {
          this.events.note(message.reason);
          this.bringBack();
        }
        break;
      case 'two':
        if (this.stage !== 'waiting' && this.stage !== 'flying') break;
        this.two = { tells: message.tells, chosen: 0 };
        this.events.two?.(this.two);
        break;
      case 'nibble':
        if (this.stage === 'waiting') this.events.nibble();
        break;
      case 'bite':
        if (this.stage === 'waiting' || this.stage === 'flying') {
          this.tell = message.tell;
          this.told = message.rarity;
          this.spliced = undefined;
          this.enter('bite');
          this.events.bite(message.tell, message.rarity);
          if (message.back) this.events.note(KNOWN_PULL);
        }
        break;
      case 'missed':
        if (this.stage === 'bite' || this.stage === 'hooking') {
          this.events.note(TOO_SLOW);
          this.events.missed?.();
          this.bringBack();
        }
        break;
      case 'fight':
        if (message.trial === undefined ? this.stage !== 'hooking' : this.stage !== 'idle') break;
        this.trial = message.trial;
        this.path = [...message.path];
        this.reel = {
          setup: message.setup,
          state: startReel(message.setup),
          fish: 0.5,
          inTheAir: false,
          held: false,
        };
        this.owed = 0;
        this.toldHeld = false;
        this.enter('fighting');
        if (message.trial === undefined) this.events.hooked();
        else this.events.trying?.(message.trial);
        break;
      case 'trial':
        if (this.trial === message.quest) this.endTrial(message.as);
        break;
      case 'path':
        // Pieces arrive in order; one that does not join on is not from this fight.
        if (this.stage === 'fighting' && message.from === this.path.length) {
          this.path.push(...message.path);
        }
        break;
      case 'result':
        // Straight from the hook, with no fight, is a fish the player has mastered.
        if (!['hooking', 'fighting', 'finishing'].includes(this.stage)) break;
        this.reel = undefined;
        if (message.outcome === 'landed') {
          this.enter('returning');
          this.events.standing(undefined, message.standing);
          this.events.land(message.fish, message.standing);
        } else if (message.splice) {
          // The fish is off, and the line is whole again: it waits for the hand once more.
          this.spliced = message.splice;
          this.enter('bite');
          this.events.parted?.();
          if (this.tell) this.events.bite(this.tell, this.told);
          this.events.note('The line parts, and is spliced. Take it up again!');
        } else {
          this.events.escaped?.();
          this.events.note(
            message.late
              ? 'Your connection fell too far behind, and the fish got away.'
              : 'It got away.',
          );
          this.bringBack();
        }
        break;
    }
  }

  /** A fish is the player's that never took a hook of theirs. Whatever they were doing, it is shown to them. */
  given(fish: CaughtFish, standing: Standing): void {
    this.reel = undefined;
    this.enter('returning');
    this.events.standing(undefined, standing);
    this.events.land(fish, standing);
  }

  private get hookSeconds(): number {
    return this.spliced ?? this.rules.hookSeconds * (this.events.hookOf?.() ?? 1);
  }

  update(deltaSeconds: number): void {
    this.sinceStage += deltaSeconds;
    if (this.stage === 'charging') {
      this.chargeSeconds += deltaSeconds;
      this.charge =
        this.events.chargeOf?.(this.chargeSeconds) ?? chargeAfter(this.chargeSeconds, this.rules);
    } else if (this.stage === 'fighting') {
      this.fight(deltaSeconds);
    } else if (this.stage === 'bite' && this.sinceStage > this.hookSeconds) {
      // The window is kept on the player's own screen, so it is the same on
      // every connection. The server allows longer, for the press to travel.
      this.send({ type: 'cancel' });
      this.events.note(TOO_SLOW);
      this.bringBack();
    } else if (
      (this.stage === 'hooking' || this.stage === 'finishing') &&
      this.sinceStage > ANSWER_SECONDS
    ) {
      this.reel = undefined;
      this.send({ type: 'cancel' });
      if (this.trial !== undefined) {
        this.endTrial('late');
        return;
      }
      this.events.note('The line went slack.');
      this.bringBack();
    }
  }

  /** Where the marker will be in so many steps, as far as its path is here and it is not in the air then. */
  fishIn(steps: number): number | undefined {
    const { reel } = this;
    const lies = reel && this.path[pathStep(reel.state) + steps];
    return reel && lies !== undefined && !isInTheAir(lies) ? placeOf(reel.state, lies) : undefined;
  }

  /** Plays the fight forward by the time that has passed, one fixed step at a time. */
  private fight(deltaSeconds: number): void {
    const reel = this.reel;
    if (!reel) return;
    const stepSeconds = 1 / reel.setup.stepsPerSecond;
    this.owed += deltaSeconds;
    let played = 0;
    while (this.owed >= stepSeconds && played < MOST_STEPS_A_FRAME) {
      // Asleep, it stays where it was.
      const lies = this.path[pathStep(reel.state)];
      const isAsleep = reel.state.asleep > 0;
      const fish = isAsleep && lies !== undefined ? restOf(lies) : lies;
      // The next piece of the path has not arrived: the fight waits for it.
      if (fish === undefined) break;
      if (this.holding !== this.toldHeld) {
        this.toldHeld = this.holding;
        this.send({ type: 'input', step: reel.state.step });
      }
      const { beaten = false } = reel;
      reel.beaten = false;
      if (beaten) this.send({ type: 'beat', step: reel.state.step });
      const { hearts, step, bitten } = reel.state;
      const waited = reel.state.asleep;
      const moments = beforeStep(reel.state.moments);
      const before = reel.sign;
      const calm = calmOf(reel.state, reel.setup);
      const gifts = beforeGifts(reel.state, reel.held);
      const given = reel.state.ways?.givenAt;
      reel.fish = placeOf(reel.state, fish);
      reel.sign = signOf(fish);
      stepReel(reel.state, reel.setup, fish, this.holding, beaten);
      if (reel.state.pulledAt === step) {
        reel.struckAt = reel.state.step;
        this.events.struck?.(true);
      }
      for (const event of momentEvents(reel.setup.moments, moments, reel.state.moments, step)) {
        this.events.moment?.(event);
      }
      if (reel.state.gifts?.tookAt === step) this.events.gift?.('glint');
      if (reel.state.gifts?.bumpedAt === step) this.events.gift?.('post');
      if (reel.state.bitten !== bitten) this.events.bitten?.(reel.state.bitten > bitten);
      if (calmOf(reel.state, reel.setup) > calm) this.events.settled?.();
      if (reel.state.hearts < hearts) this.events.saved?.(reel.state.hearts);
      if (reel.sign.id !== 'none') this.events.sign?.(reel.sign, before);
      if (reel.state.ways && reel.state.ways.givenAt !== given) this.events.given?.();
      reel.inTheAir = isInTheAir(fish);
      // One that smoulders or nods waits every other step, and is not held still.
      const isSlow = waited <= 1 && isDrowsy(reel.setup.moments, reel.state.moments, step);
      reel.held = (isAsleep && !isSlow && !reel.state.listening) || isHeld(fish);
      if (isStruck(fish)) {
        reel.struckAt = reel.state.step;
        this.events.struck?.(reel.state.inside);
      }
      for (const gift of giftsAtWork(gifts, reel.state, reel.setup, fish))
        this.events.works?.(gift);
      this.owed -= stepSeconds;
      played++;
      if (reel.state.outcome !== 'fighting') {
        this.send({ type: 'done' });
        this.enter('finishing');
        return;
      }
    }
    // Time that could not be played is dropped, not saved up.
    if (this.owed > stepSeconds) this.owed = stepSeconds;
  }

  /** The trial is over: there is no line to bring in. */
  private endTrial(as: TrialEnd): void {
    const { trial } = this;
    this.trial = undefined;
    this.reel = undefined;
    this.enter('idle');
    if (trial !== undefined) this.events.tried?.(trial, as);
  }

  private pullIn(): void {
    this.send({ type: 'cancel' });
    this.bringBack();
  }

  private bringBack(): void {
    this.reel = undefined;
    this.enter('returning');
    this.events.pullIn();
  }

  private enter(stage: FishingStage): void {
    this.stage = stage;
    this.sinceStage = 0;
    if (stage !== 'waiting' && this.two) {
      this.two = undefined;
      this.events.two?.(undefined);
    }
  }
}
