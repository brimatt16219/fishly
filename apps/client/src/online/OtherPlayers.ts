import {
  type Behaviour,
  BOBBERS,
  type CharacterLook,
  FISH,
  type GearEffect,
  HANDS,
  type HandAct,
  KITE,
  LOOKS,
  ROD_AURAS,
  ROD_GLOWS,
  seaAnimalOf,
  TITLES,
  type TimeOfDay,
  VARIANTS,
} from '@fishly/content';
import {
  fishName,
  glideIn,
  hangsAt,
  isNews,
  readAiling,
  readLook,
  type Shown,
  titleShimmers,
  titleWords,
  variantOf,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { toldNote } from '../audio/rarityRecipes';
import type { WorldAuras } from '../aura/WorldAuras';
import { Hop } from '../boats/Hop';
import { buildBlobShadow } from '../character/BlobShadow';
import type { Bobbers } from '../character/Bobbers';
import { Character, type PartLibrary, type RodSky } from '../character/Character';
import { FishingLine, type Flown } from '../character/FishingLine';
import type { AuraHolder, GearAuras } from '../effects/auras/GearAuras';
import { Following } from '../effects/auras/trails';
import { clothesAura, rodAura } from '../effects/auras/wearing';
import { GearSparks, ROD_SPARKS_FROM, rodEffectOf } from '../effects/GearEffects';
import type { Sparks } from '../effects/Sparks';
import { designOf } from '../fish/design';
import { FishModel } from '../fish/FishModel';
import { HeldFish, hangFrom, holdSeconds, shownScale } from '../fish/HeldFish';
import { sparkColors } from '../fish/variant';
import { wonderOf } from '../fish/wonder';
import { bitePull, biteSplash, fightPull } from '../fishing/bobberMotion';
import { formatWeight } from '../fishing/format';
import { GLIDE_PATHS, Ride, type RideWorld } from '../glide/Ride';
import { Breath } from '../hazard/Breath';
import type { KiteRig } from '../kitehook/KiteRig';
import type { PetKeeper } from '../pets/PetShow';
import { Actor } from '../social/Actor';
import type { Named } from '../ui/ChatPanel';
import { caughtA, rarityOfFish, rate } from '../ui/rarity';
import type { PlayerView } from './Connection';
import { Glide, type Spot } from './Glide';

/** How high over a player's feet the name sits. */
const NAME_HEIGHT = 2.05;
/** How much lower the name is over somebody who sits. */
const SITTING_LOWER = 0.45;
/** The name's height over the feet while a fish is held up above it. */
export const SHOWN_NAME_HEIGHT = 3.3;
/** A fish on the line is drawn at least this long, so a small one can be seen. */
const SMALLEST_SHOWN = 0.8;
/** Space left between two tags stacked one above the other, in CSS pixels. */
const TAG_GAP = 2;
/** Seconds a chat bubble stays over its speaker's head. */
export const BUBBLE_SECONDS = 6;
/** How high over a player's own feet their bubble sits. */
const OWN_BUBBLE_HEIGHT = 2.05;

/** A chat bubble: what was said, and when it goes, in page seconds. */
interface Bubble {
  text: string;
  until: number;
  /** Metres over their feet, for the player's own. */
  over?: number;
}

interface Tag {
  tag: HTMLDivElement;
  bubble: HTMLDivElement;
  name: HTMLElement;
  guild: HTMLElement;
  title: HTMLDivElement;
  held: HTMLDivElement;
}

/**
 * A name tag: a bubble above, when someone has spoken, the name, the title
 * they wear, and the fish they hold up.
 */
function buildTag(): Tag {
  const tag = document.createElement('div');
  tag.className = 'name-tag';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.hidden = true;
  const name = document.createElement('div');
  // The guild's tag before the name, in gold.
  const guild = document.createElement('b');
  const called = document.createElement('span');
  name.append(guild, called);
  const title = document.createElement('div');
  title.className = 'worn-title';
  const held = document.createElement('div');
  tag.append(bubble, name, title, held);
  return { tag, bubble, name: called, guild, title, held };
}

/** A tag's size on screen in CSS pixels, measured again only when its words change. */
class TagSize {
  private words: string | undefined;
  width = 0;
  height = 0;

  /** Call once the tag shows `words`. Reading the size costs a layout, so only on a change. */
  measure(tag: HTMLElement, words: string): void {
    if (words === this.words && this.height > 0) return;
    this.words = words;
    this.width = tag.offsetWidth;
    this.height = tag.offsetHeight;
  }
}

/** How quickly feet settle onto the ground, as for the player's own character. */
const FOOTING_RATE = 12;
/** About how high docks and beaches are, to look for the ground from. */
const SHORE_HEIGHT = 0.8;
const BEND_HELD = 0.14;
const BEND_FIGHT = 0.3;

/** What the other players need from the world around them. */
export interface OthersWorld {
  ripple(x: number, z: number): void;
  splash(x: number, z: number, droplets: number, power: number): void;
  /** The time of day: some fish look otherwise at some hours. */
  time?(): TimeOfDay;
  /** An animal of the sea that had hold of their float comes up beside it. Takes the model over. */
  letGo?(model: FishModel, at: THREE.Vector3, person: THREE.Vector3): void;
  /** Light bursting from a player who reached a new level; `x, y, z` is their feet. */
  levelUp?(x: number, y: number, z: number): void;
  /** The ground's height under a spot near `feet`, or nothing. */
  groundAt(x: number, feet: number, z: number): number | undefined;
  /** The ground or deck there however high it is, for someone whose height is not known. */
  highestAt(x: number, feet: number, z: number): number | undefined;
  /**
   * Where a spot on a player's boat is, put into `out`, and which way someone
   * facing `facing` on it faces. Nothing if that boat is not here.
   */
  deckAt(
    ownerId: string,
    x: number,
    z: number,
    facing: number,
    out: THREE.Vector3,
  ): number | undefined;
  /** Where the bobber lies of somebody aboard a boat: over the sea, whatever ground the room gave it on. */
  bobberAt?: (aboard: string, spot: { x: number; z: number }) => { x: number; z: number };
  /** Whether whoever is aboard this sits inside it, out of sight. */
  hides?: (aboard: string) => boolean;
  /** Where characters' faces, hair, hats and back items come from. */
  parts: PartLibrary;
  /** What rides by glider are drawn with. */
  rides?: () => RideWorld;
  /** A sound of their fishing at a spot; the bite's and catch's `size` is 1 to 3. */
  sound?: (
    name:
      | 'cast'
      | 'plunk'
      | 'bite'
      | 'landed'
      | 'coat'
      | 'special'
      | 'wonder'
      | 'clap'
      | 'cheer'
      | 'laugh',
    x: number,
    z: number,
    size?: number,
    /** Which rarity it is of (`toldNote`). */
    note?: number,
  ) => void;
  /** They hold up a special fish: light in its colours, more of it for a `big` one. */
  special?(x: number, y: number, z: number, colors: readonly number[], big: boolean): void;
  bobbers: Bobbers;
  /** Makes a kite for whoever fishes the cloud under Kitehook Bluff. */
  makeKite?: () => KiteRig;
  /** What their rods and bobbers give off is thrown in here. */
  sparks: Sparks;
  /** Whether the lights about other players are drawn at all. */
  lights?: () => boolean;
  /** Their fish is up: what they call out over it, and the scene a daft bait makes of it. */
  called?(playerId: string, shown: Shown, at: THREE.Vector3): void;
  /** What the fish in their hands does, over where they stand. */
  acted?(playerId: string, act: HandAct, at: THREE.Vector3): void;
  /** Where the light round special fish is drawn. */
  auras: WorldAuras;
  /** And what goes about their rods and clothes. */
  gearAuras: GearAuras;
  /** Whether a player inside this hall, or out in the world if empty, can be seen from where this one is. */
  sees(inside: string, x: number, z: number): boolean;
  /** Called as they hold up a fish the whole island hears of, which the words end in the name of. */
  news?(playerId: string, words: string, about: Named): void;
  /** And for one of the very rarest a banner: the rarity's name, the fish's and whose it is. */
  wonder?(playerId: string, rarity: string, name: string, whose: string): void;
}

interface Held {
  model: FishModel;
  shown: Shown;
  words: string;
  /** Seconds it is still held up for, counted as drawn. Unset while it comes in on the line. */
  left?: number;
  /** The level the catch took them to, marked when it is held up. */
  level?: number;
  /** The fish over their head, once it is held up. It owns `model` from then on. */
  raised?: HeldFish;
}

/** A kite as the room writes it (`PlayerState.kite`): how high its bait hangs, and whose it is. */
function flownOf(kite: number): Flown | undefined {
  if (!kite) return undefined;
  const own = kite > 101;
  return { own, over: hangsAt(KITE, (kite - (own ? 102 : 1)) / 100) };
}

/** One other player: their character, their line, their name, and a fish if they hold one up. */
class Other {
  readonly character: Character;
  readonly line: FishingLine;
  readonly shadow = buildBlobShadow();
  readonly tag: HTMLDivElement;
  readonly size = new TagSize();
  readonly bubbleTag: HTMLDivElement;
  readonly nameTag: HTMLElement;
  readonly guildTag: HTMLElement;
  readonly titleTag: HTMLDivElement;
  readonly heldTag: HTMLDivElement;
  bubble: Bubble | undefined;
  private glide = new Glide();
  /** Who sits on their other shoulder, or empty. */
  rider = '';
  /** The plumage of the bird that is with them, or empty. */
  bird = '';
  /** The animal at their heel, and those aboard their boat, as the room writes them. */
  pet = '';
  pets = '';
  /** Whose boat they are aboard, or empty. Their places are then places on it. */
  aboard = '';
  /** The aquarium hall they are in, or empty. */
  inside = '';
  private readonly hop = new Hop();
  private readonly breath: Breath;
  /** Where they were last frame, on the island or on the boat. */
  private readonly last = { x: 0, z: 0 };
  name = '';
  /** The tag of their guild, or empty. */
  guild = '';
  /** The title they wear, in words, or empty. */
  title = '';
  private lookText = '';
  private rod = '';
  private rodEffect: GearEffect | undefined;
  private bobberEffect: GearEffect | undefined;
  private readonly rodSparks: GearSparks;
  private readonly bobberSparks: GearSparks;
  private readonly rodAura: AuraHolder;
  private readonly clothesAura: AuraHolder;
  private readonly following: Following;
  /** What they wear, as last heard. */
  look: CharacterLook | undefined;
  private sight: PlayerView['line'] = 'stowed';
  private casts = 0;
  private bobber = { x: 0, z: 0 };
  /** Their bait hangs from a kite, so high. */
  private flown: Flown | undefined;
  private motion: Behaviour = 'drifter';
  private biteAt = 0;
  /** Each player's fish thrashes to its own rhythm. */
  private readonly rhythm = Math.random() * 10;
  private bend = 0;
  private held: Held | undefined;
  private readonly spot: Spot = { x: 0, z: 0, facing: 0 };
  private readonly tip = new THREE.Vector3();
  private readonly head = new THREE.Vector3();
  /** Where their body is: on a seat, not where they stood. */
  private readonly body = new THREE.Vector3();
  private readonly actor: Actor;
  private ride: Ride | undefined;
  private placed = false;
  /** Whether ground was found under them last time. */
  private grounded = false;
  /** Just stepped aboard or ashore, so their height is found afresh. */
  private landing = false;

  constructor(
    private readonly group: THREE.Group,
    private readonly world: OthersWorld,
    flightSeconds: number,
  ) {
    this.character = new Character(LOOKS.starting, world.parts);
    this.actor = new Actor(this.character);
    this.breath = new Breath(world.sparks);
    this.line = new FishingLine(flightSeconds, world.bobbers, world.makeKite);
    this.rodSparks = new GearSparks(world.sparks);
    this.bobberSparks = new GearSparks(world.sparks);
    this.rodAura = rodAura(world.gearAuras, this.character, false);
    this.clothesAura = clothesAura(world.gearAuras, this.character, false);
    this.following = new Following(world.gearAuras, false);
    this.character.root.add(this.shadow);
    group.add(this.character.root, this.line.object);
    const built = buildTag();
    this.tag = built.tag;
    this.bubbleTag = built.bubble;
    this.nameTag = built.name;
    this.guildTag = built.guild;
    this.titleTag = built.title;
    this.heldTag = built.held;
    this.character.onRelease = () => {
      const at = this.character.root.position;
      world.sound?.('cast', at.x, at.z);
      this.character.rodTip(this.tip);
      // On the Dawdler it lies where that has got to.
      const { x, z } = world.bobberAt?.(this.aboard, this.bobber) ?? this.bobber;
      this.line.cast(this.tip, x, z, this.flown);
      if (!this.flown) this.flourish('cast', this.tip, this.head.set(x, 0, z));
    };
    this.line.onLand = (x, z) => {
      world.sound?.('plunk', x, z);
      world.ripple(x, z);
      world.splash(x, z, 7, 1);
    };
    this.line.onSpout = (x, z) => world.splash(x, z, 5, 0.8);
    this.line.onStowed = () => {
      this.character.finishFishing();
      this.raiseHeld();
    };
  }

  /** The game's clock, as of the last frame. */
  private seconds = 0;

  /** Takes the room's latest word on this player. */
  get atTheReel(): { bobber: THREE.Vector3; tip: THREE.Vector3 } | undefined {
    const { line, character } = this;
    if (line.state !== 'floating' || !character.root.visible) return undefined;
    return { bobber: line.bobberPosition, tip: character.rodTip(this.tip) };
  }

  apply(view: PlayerView, now: number): void {
    this.name = view.name;
    this.bird = view.bird;
    this.pet = view.pet;
    this.pets = view.pets;
    this.rider = view.rider;
    this.guild = view.tag;
    this.title = titleWords(view.title, { fish: FISH, titles: TITLES }) ?? '';
    const shimmers = titleShimmers(view.title, { fish: FISH, titles: TITLES });
    this.titleTag.classList.toggle('shimmers', shimmers);
    this.line.setBobber(view.bobber, view.crest);
    this.character.setCrest(view.crest);
    this.character.setSuit(view.suit);
    this.character.ailment = readAiling(view.ails);
    this.bobberEffect = BOBBERS.find((bobber) => bobber.id === view.bobber)?.effect;
    this.character.setRod(view.rod, view.gilt, view.head);
    this.character.setPole(view.flame);
    this.rod = view.rod;
    this.rodEffect = rodEffectOf(view.rod, [view.glow]);
    if (view.aboard !== this.aboard) {
      this.aboard = view.aboard;
      // Places on a boat and places on the island are not to be mixed.
      this.glide = new Glide();
      if (this.placed) this.hop.start(this.character.root.position);
      this.landing = true;
    }
    if (view.inside !== this.inside) {
      // Through a door they are simply somewhere else.
      this.inside = view.inside;
      this.glide = new Glide();
      this.placed = false;
      this.grounded = false;
    }
    this.glide.push(now, { x: view.x, z: view.z, facing: view.facing });
    if (view.look !== this.lookText) {
      this.lookText = view.look;
      let parsed: unknown;
      try {
        parsed = JSON.parse(view.look);
      } catch {
        parsed = undefined;
      }
      const look = readLook(parsed, LOOKS);
      if (look) {
        this.look = look;
        this.character.setLook(look);
      }
    }
    this.takeRide(view);
    const begun = this.actor.take(view.pose, view.poses);
    if (begun === 'clap' || begun === 'cheer' || begun === 'laugh') {
      const at = this.character.root.position;
      if (this.character.root.visible) this.world.sound?.(begun, at.x, at.z);
    }
    if (view.casts !== this.casts) {
      this.casts = view.casts;
      this.flown = flownOf(view.kite);
      if (view.line !== 'stowed') this.throwTo(view.bobberX, view.bobberZ);
    }
    if (view.line !== this.sight) {
      this.sight = view.line;
      if (view.line === 'bite') this.bite(view);
      else if (view.line === 'fight') this.character.startReel();
      else if (view.line === 'stowed') this.pullIn();
    }
  }

  /** They set off by glider, or are down. Whoever is seen in the middle of it goes on from there. */
  private takeRide({ pose, x, z }: PlayerView): void {
    const path = GLIDE_PATHS.get(glideIn(pose) ?? '');
    if (!path) this.ride?.over();
    else if (!this.ride) {
      const rides = this.world.rides?.();
      const into = this.placed ? 0 : path.secondsAt(x, z);
      if (rides) {
        this.ride = new Ride(path, this.character, this.look?.glider ?? 'sheet', rides, into);
      }
    }
  }

  /** Them, as their animals know them. */
  petKeeper(id: string): PetKeeper {
    const { root } = this.character;
    const { pet, pets, aboard, inside, sight: line } = this;
    const floats = this.line.state === 'floating';
    return {
      ...{ id, pet, pets, aboard, inside, line },
      at: root.position,
      facing: root.rotation.y,
      visible: root.visible,
      bobber: floats ? this.line.bobberPosition : undefined,
    };
  }

  /** Another player landed a fish: it comes in on the line, then is held up. */
  show(shown: Shown): void {
    const species = FISH.find((entry) => entry.id === shown.fishId);
    if (!species) return;
    this.dropHeld();
    const design = designOf(species, this.world.time?.());
    const model = new FishModel(design, variantOf(shown), true);
    model.root.scale.setScalar(shownScale(model, 1, SMALLEST_SHOWN));
    model.root.rotation.order = 'YXZ';
    if (seaAnimalOf(shown.fishId) && this.world.letGo) {
      this.world.letGo(model, this.line.bobberPosition, this.character.root.position);
      return;
    }
    this.group.add(model.root);
    const size = shown.size === 'tiny' ? 'Tiny ' : shown.size === 'giant' ? 'Giant ' : '';
    const name = fishName(shown, { fish: FISH, variants: VARIANTS });
    const caught = shown.net
      ? `\nAnd the whole school, ${shown.net} in all`
      : shown.catcher === undefined
        ? ''
        : `\nCaught by ${shown.catcher}`;
    this.held = { model, shown, words: `${size}${name}  ${formatWeight(shown.grams)}${caught}` };
    if (shown.level !== undefined) this.held.level = shown.level;
    // The line may already be in, if the room's word on it came first.
    if (this.line.state === 'stowed') this.raiseHeld();
  }

  /** The fish in their hands does what it does. */
  nudged(act: HandAct): void {
    const held = this.held;
    if (!held?.raised || !this.character.root.visible) return;
    held.left = Math.max(held.left ?? 0, HANDS.seconds);
    held.raised.does(act.move);
    this.world.acted?.(held.shown.playerId, act, this.character.root.position);
  }

  /** The line is in: from now their fish is held up, for its time. */
  private raiseHeld(): void {
    const held = this.held;
    if (held && held.left === undefined) {
      held.left = held.shown.seconds ?? holdSeconds(held.shown.fishId, held.shown);
      this.world.called?.(held.shown.playerId, held.shown, this.character.root.position);
    }
  }

  update(delta: number, seconds: number, now: number, right: THREE.Vector3): void {
    this.seconds = seconds;
    const root = this.character.root;
    let moved = 0;
    if (this.ride) {
      this.ride.step(delta);
      this.glide.at(now, this.spot);
      Object.assign(this.last, { x: this.spot.x, z: this.spot.z });
      this.placed = true;
      if (this.ride.isOver) this.ride = undefined;
    } else if (this.glide.at(now, this.spot)) {
      const { x, z, facing } = this.spot;
      if (this.placed && !this.landing) moved = Math.hypot(x - this.last.x, z - this.last.z);
      this.last.x = x;
      this.last.z = z;
      if (this.aboard) {
        root.rotation.y =
          this.world.deckAt(this.aboard, x, z, facing, root.position) ?? root.rotation.y;
        this.placed = true;
      } else {
        root.position.x = x;
        root.position.z = z;
        root.rotation.y = facing;
        // From a deck, the ground may be a long way below the feet.
        if (this.landing || this.hop.going) root.position.y = SHORE_HEIGHT;
        // First seen, or while their island was not yet built, their feet may be
        // far below where they stand, so all the land there is looked at.
        const near = this.grounded ? this.world.groundAt(x, root.position.y, z) : undefined;
        const floor = near ?? this.world.highestAt(x, SHORE_HEIGHT, z);
        this.grounded = floor !== undefined;
        if (!this.placed || this.hop.going) {
          root.position.y = floor ?? SHORE_HEIGHT;
          this.placed = true;
        } else if (floor !== undefined) {
          root.position.y += (floor - root.position.y) * Math.min(1, delta * FOOTING_RATE);
        }
      }
      this.landing = false;
      this.hop.apply(root.position, delta);
    }
    const isHidden = this.world.hides?.(this.aboard) === true;
    root.visible = !isHidden && this.world.sees(this.inside, root.position.x, root.position.z);
    if (isHidden) this.line.object.visible = false;
    this.character.update(delta, seconds, moved);
    const lit = this.world.lights?.() ?? true;
    this.rodAura.shown = lit && root.visible && this.character.hasRod;
    this.rodAura.aura = ROD_GLOWS[this.look?.rodGlow ?? ''] ?? ROD_AURAS[this.rod];
    this.following.update(this.look?.trail ?? '', root.position, root.visible && !this.aboard);
    this.clothesAura.shown = (this.world.lights?.() ?? true) && root.visible;
    this.clothesAura.aura = this.character.aura;
    if (root.visible) {
      this.breath.update(this.character.ailment, seconds, root.position, root.rotation.y);
    }

    // The bobber shows what their fish is doing, as the player's own does.
    let pull = { sink: 0, side: 0 };
    if (this.sight === 'bite') pull = bitePull(this.motion, seconds - this.biteAt);
    else if (this.sight === 'fight') {
      pull = fightPull(0.5 + 0.35 * Math.sin(seconds * 2.3 + this.rhythm));
    }
    const line = this.line;
    line.taut = this.sight === 'bite' || this.sight === 'fight';
    line.sink += (pull.sink - line.sink) * Math.min(1, delta * 24);
    line.drag.x += (right.x * pull.side - line.drag.x) * Math.min(1, delta * 14);
    line.drag.y += (right.z * pull.side - line.drag.y) * Math.min(1, delta * 14);
    line.update(delta, seconds, this.character.rodTip(this.tip));
    const bendTo = this.sight === 'fight' ? BEND_FIGHT : this.sight === 'stowed' ? 0 : BEND_HELD;
    this.bend += (bendTo - this.bend) * Math.min(1, delta * 10);
    this.character.setRodBend(Math.round(this.bend * 100) / 100);
    // Only for someone on the screen, as of the last frame.
    if (!this.tag.hidden) {
      this.rodSparks.update(delta, this.rodEffect, (chosen, out) =>
        this.character.rodPoint(ROD_SPARKS_FROM + (1 - ROD_SPARKS_FROM) * chosen, out),
      );
      if (line.state === 'floating') {
        this.bobberSparks.update(delta, this.bobberEffect, (chosen, out) =>
          line.aroundBobber(chosen, out),
        );
      }
    }

    const held = this.held;
    if (held) {
      const fish = held.model;
      if (held.left === undefined) {
        hangFrom(fish, line.bobberPosition, seconds);
      } else if (held.left > 0) {
        held.left -= delta;
        // Held up over their head, side on to the camera, swaying a little.
        if (!held.raised) {
          held.raised = new HeldFish(fish, this.world.auras, held.shown.pose);
          this.character.holdUp(held.shown.pose);
          // Their new level, as they hold up the fish that brought it.
          if (held.level !== undefined) {
            this.world.levelUp?.(root.position.x, root.position.y, root.position.z);
          }
          this.revealSpecial(held.shown);
        }
        held.raised.update(this.character.bodyAt(this.body), right, seconds, root.rotation.y);
      } else {
        this.dropHeld();
      }
    }
  }

  /** A special fish goes up: light in its colours, its sound, and word of it if it is news. */
  private revealSpecial(shown: Shown): void {
    const rarest = wonderOf(shown.fishId);
    const colors = sparkColors(shown, rarest?.wonder);
    if (!colors) return;
    const { x, y, z } = this.character.root.position;
    const big = isNews(shown, VARIANTS, rarest?.rarity);
    this.world.special?.(x, y, z, colors, big);
    const note = toldNote(rarest?.rarity);
    if (note === undefined) this.world.sound?.(big ? 'special' : 'coat', x, z);
    else this.world.sound?.('wonder', x, z, undefined, note);
    if (shown.news) {
      const fish = fishName(shown, { fish: FISH, variants: VARIANTS });
      const about = { name: fish, tier: rarityOfFish(shown.fishId) };
      this.world.news?.(shown.playerId, `${this.name} caught${caughtA(fish, shown.coat)}`, about);
      if (rarest?.wonder.banner) {
        this.world.wonder?.(shown.playerId, rarest.name, fish, `${this.name} has it.`);
      }
    }
  }

  /** Where the name goes on the screen, and what is said of a fish held up. */
  label(): { at: THREE.Vector3; held: string; fishId: string | undefined } {
    const at = this.character.bodyAt(this.head);
    // A mask or a pie over the head never covers whose head it is.
    const name = Math.max(NAME_HEIGHT, this.character.overTop);
    at.y += this.held?.left !== undefined ? SHOWN_NAME_HEIGHT : name;
    if (this.character.isLow) at.y -= SITTING_LOWER;
    const up = this.held?.left === undefined ? undefined : this.held;
    return { at, held: up?.words ?? '', fishId: up?.shown.fishId };
  }

  dispose(): void {
    this.dropHeld();
    this.ride?.end();
    this.world.gearAuras.letGo(this.rodAura);
    this.world.gearAuras.letGo(this.clothesAura);
    this.group.remove(this.character.root, this.line.object);
    this.character.dispose();
    this.tag.remove();
  }

  /** Takes a bobber along that floats and has no fish on, where it does not stay put. */
  slideLine(move: (x: number, z: number) => { x: number; z: number }): void {
    if (this.line.state === 'floating' && !this.line.taut) this.line.carry(move);
  }

  /** Takes their line along with what carries them. */
  carryLine(move: (x: number, z: number) => { x: number; z: number }): void {
    this.line.carry(move);
  }

  /** What the rod's aura throws at a cast, and as a fish comes up. */
  private flourish(kind: 'cast' | 'rise', from: THREE.Vector3, to: THREE.Vector3): void {
    if (this.tag.hidden || !this.character.root.visible) return;
    this.world.gearAuras.flourish(this.rodAura.aura, kind, from, to, false);
  }

  private throwTo(x: number, z: number): void {
    this.bobber = { x, z };
    // Nobody casts with a fish still over their head.
    if (this.held?.left !== undefined) this.dropHeld();
    if (this.character.action !== 'free') this.character.finishFishing();
    // A line still out from before is wound in at once; the new cast replaces it.
    if (this.line.state !== 'stowed') {
      this.line.state = 'stowed';
      this.line.object.visible = false;
    }
    this.character.startCast();
  }

  private bite(view: PlayerView): void {
    this.biteAt = this.seconds;
    this.motion = view.motion as Behaviour;
    if (this.line.state !== 'floating') return;
    const { x, z } = this.line.bobberPosition;
    const { droplets, power, rings } = biteSplash(
      Math.min(3, Math.max(1, view.splash)) as 1 | 2 | 3,
    );
    this.world.splash(x, z, droplets, power);
    for (let i = 0; i < rings; i++) this.world.ripple(x, z);
    this.world.sound?.('bite', x, z, view.splash);
    if (this.tag.hidden) return;
    this.rodSparks.burst(this.rodEffect, this.character.rodTip(this.tip));
    this.bobberSparks.burst(this.bobberEffect, this.line.bobberPosition);
  }

  private pullIn(): void {
    this.character.startReel();
    if (this.line.state === 'stowed') {
      this.character.finishFishing();
      return;
    }
    if (this.line.state === 'floating' && this.held) {
      const { x, z } = this.line.bobberPosition;
      this.world.ripple(x, z);
      this.world.splash(x, z, 16, 1.5);
      this.world.sound?.('landed', x, z);
      this.flourish('rise', this.line.bobberPosition, this.line.bobberPosition);
    }
    this.line.reel(this.held !== undefined);
  }

  private dropHeld(): void {
    if (!this.held) return;
    this.character.holdUp(undefined);
    if (this.held.raised) this.held.raised.dispose();
    else {
      this.group.remove(this.held.model.root);
      this.held.model.dispose();
    }
    this.held = undefined;
  }
}

/**
 * Everyone else in the room, drawn as the room describes them: walking
 * smoothly a fifth of a second behind, casting, fighting and holding up what
 * they land. Nothing here decides anything; it only draws.
 */
export class OtherPlayers {
  /** Everything drawn for other players, so the game can leave it out when it looks for ground. */
  readonly group = new THREE.Group();
  /** Name tags, drawn by the page over the game. */
  readonly names = document.createElement('div');
  private readonly others = new Map<string, Other>();
  /** The player's own bubble, over their own head. */
  private readonly own = buildTag();
  private readonly ownSize = new TagSize();
  private ownBubble: Bubble | undefined;
  private ownAt: THREE.Vector3 | undefined;
  private readonly ownPoint = new THREE.Vector3();
  /** Page seconds, as of the last frame. */
  private now = 0;
  private readonly point = new THREE.Vector3();
  /** Name tags placed so far this frame: bottom edge and height, in CSS pixels. */
  private readonly placedTags: { x: number; y: number; wide: number; tall: number }[] = [];
  private shadows = false;

  constructor(
    private readonly world: OthersWorld,
    private readonly flightSeconds: number,
    /** Things the water does not reflect: the round shadows go in here. */
    private readonly unreflected: THREE.Object3D[],
  ) {
    this.names.id = 'names';
    this.own.tag.classList.add('own');
    this.own.tag.hidden = true;
    this.names.append(this.own.tag);
  }

  /** The time of day, the season and the weather, for rods that are another in some of them. */
  setSky(sky: RodSky): void {
    for (const { character } of this.others.values()) character.setSky(sky);
  }

  /** Where the player's own feet are, for their own bubble. */
  followOwn(position: THREE.Vector3): void {
    this.ownAt = position;
  }

  /** Where everybody is who can be seen now. */
  standing(): THREE.Vector3[] {
    return [...this.others.values()].flatMap(({ character }) =>
      character.root.visible ? [character.root.position] : [],
    );
  }

  /** Shows what someone said over their head: another player, or this one when `own`. */
  say(id: string, text: string, own: boolean, over?: number): void {
    const bubble = { text, until: this.now + BUBBLE_SECONDS, over };
    if (own) this.ownBubble = bubble;
    else {
      const other = this.others.get(id);
      if (other) other.bubble = bubble;
    }
  }

  get count(): number {
    return this.others.size;
  }

  /** Moves every bobber of theirs that floats and has no fish on. */
  slideLines(move: (x: number, z: number) => { x: number; z: number }): void {
    for (const one of this.others.values()) one.slideLine(move);
  }

  /** Where the bobbers of others lie now, for what lies round one to show it. */
  floating(): { id: string; x: number; z: number }[] {
    return [...this.others].flatMap(([id, { line }]) => {
      const { x, z } = line.bobberPosition;
      return line.state === 'floating' ? [{ id, x, z }] : [];
    });
  }

  /** The tag of another player's guild, or empty. */
  tagOf(id: string): string {
    return this.others.get(id)?.guild ?? '';
  }

  /** Another player's name, or nothing if they are not here. */
  /** The look of the water behind their boat, if they chose one. */
  wakeOf(id: string): string | undefined {
    return this.others.get(id)?.look?.wake;
  }

  nameOf(id: string): string | undefined {
    return this.others.get(id)?.name;
  }

  /** Another player swings a net. */
  swingNet(id: string): void {
    this.others.get(id)?.character.swingNet();
  }

  /** Where another player is drawn now, or nothing if they are not here. */
  whereIs(id: string): THREE.Vector3 | undefined {
    return this.others.get(id)?.character.root.position;
  }

  /** Where another player's bobber lies and the tip of their rod is, while their line is in the water. */
  atTheReel(id: string): { bobber: THREE.Vector3; tip: THREE.Vector3 } | undefined {
    return this.others.get(id)?.atTheReel;
  }

  /** Whoever has a diving bird with them. */
  get keepers(): { id: string; plumage: string; character: Character; aboard: string }[] {
    return [...this.others].flatMap(([id, { bird, character, aboard }]) =>
      bird ? [{ id, plumage: bird, character, aboard }] : [],
    );
  }

  /** Whoever has an animal with them or aboard, for `PetShow`. */
  get petKeepers(): PetKeeper[] {
    return [...this.others].flatMap(([id, other]) =>
      other.pet || other.pets ? [other.petKeeper(id)] : [],
    );
  }

  /** Those with the Purser of Lashings on their shoulder. */
  get ridden(): { id: string; rider: string; character: Character }[] {
    return [...this.others].flatMap(([id, { rider, character }]) =>
      rider ? [{ id, rider, character }] : [],
    );
  }

  /** Everybody else, with where they are, and the hall they are in, if any. */
  get all(): {
    id: string;
    name: string;
    inside: string;
    /** Whose boat they are aboard, or empty. */
    aboard: string;
    at: THREE.Vector3;
    facing: number;
  }[] {
    return [...this.others].map(([id, { name, inside, aboard, character }]) => ({
      id,
      name,
      inside,
      aboard,
      at: character.root.position,
      facing: character.root.rotation.y,
    }));
  }

  /** Draws everybody this large, for the hour that the owner calls. */
  setSize(size: number): void {
    for (const { character } of this.others.values()) character.root.scale.setScalar(size);
  }

  /** Takes along the lines of everybody whom something carries. */
  carryLines(
    isCarried: (aboard: string) => boolean,
    move: (x: number, z: number) => { x: number; z: number },
  ): void {
    for (const other of this.others.values()) {
      if (other.aboard && isCarried(other.aboard)) other.carryLine(move);
    }
  }

  /** How many others are aboard a player's boat. */
  aboard(ownerId: string): number {
    return [...this.others.values()].filter((other) => other.aboard === ownerId).length;
  }

  /** Where everyone ashore stands. */
  *ashore(): Generator<{ x: number; z: number; facing: number }> {
    for (const { aboard, character } of this.others.values()) {
      if (aboard || !character.root.visible) continue;
      const { position, rotation } = character.root;
      yield { x: position.x, z: position.z, facing: rotation.y };
    }
  }

  /** The names of everyone else, for tests and the readout. */
  get list(): string[] {
    return [...this.others.values()].map((other) => other.name);
  }

  arrive(id: string, view: PlayerView, now: number): void {
    this.depart(id);
    const other = new Other(this.group, this.world, this.flightSeconds);
    other.shadow.visible = this.shadows;
    this.unreflected.push(other.shadow);
    this.names.append(other.tag);
    this.others.set(id, other);
    other.apply(view, now);
  }

  change(id: string, view: PlayerView, now: number): void {
    this.others.get(id)?.apply(view, now);
  }

  depart(id: string): void {
    const other = this.others.get(id);
    if (other) {
      const at = this.unreflected.indexOf(other.shadow);
      if (at >= 0) this.unreflected.splice(at, 1);
    }
    other?.dispose();
    this.others.delete(id);
  }

  nudged(playerId: string, act: HandAct): void {
    this.others.get(playerId)?.nudged(act);
  }

  show(shown: Shown): void {
    this.others.get(shown.playerId)?.show(shown);
  }

  /** Everyone leaves at once, when the connection drops. */
  clear(): void {
    for (const id of [...this.others.keys()]) this.depart(id);
  }

  /** Round shadows under their feet, on low quality, as under the player's own. */
  setBlobShadows(visible: boolean): void {
    this.shadows = visible;
    for (const other of this.others.values()) other.shadow.visible = visible;
  }

  update(
    delta: number,
    seconds: number,
    now: number,
    right: THREE.Vector3,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
    this.now = now;
    const box = canvas.getBoundingClientRect();
    const placed = this.placedTags;
    placed.length = 0;
    // The player's own bubble goes first, so others' names make way for it.
    if (this.ownBubble && this.ownBubble.until < now) this.ownBubble = undefined;
    const ownTag = this.own.tag;
    if (this.ownBubble && this.ownAt) {
      this.ownPoint.copy(this.ownAt);
      this.ownPoint.y += this.ownBubble.over ?? OWN_BUBBLE_HEIGHT;
      this.ownPoint.project(camera);
      ownTag.hidden = false;
      if (this.own.bubble.textContent !== this.ownBubble.text) {
        this.own.bubble.textContent = this.ownBubble.text;
      }
      this.own.bubble.hidden = false;
      this.ownSize.measure(ownTag, this.ownBubble.text);
      const x = Math.round(box.left + (this.ownPoint.x * 0.5 + 0.5) * box.width);
      const y = Math.round(box.top + (0.5 - this.ownPoint.y * 0.5) * box.height);
      placed.push({ x, y, wide: this.ownSize.width, tall: this.ownSize.height });
      ownTag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    } else if (!ownTag.hidden) {
      ownTag.hidden = true;
    }
    for (const other of this.others.values()) {
      other.update(delta, seconds, now, right);
      const { at, held, fishId } = other.label();
      const { name, title } = other;
      if (other.nameTag.textContent !== name) other.nameTag.textContent = name;
      const tag = other.guild ? `[${other.guild}] ` : '';
      if (other.guildTag.textContent !== tag) other.guildTag.textContent = tag;
      if (other.titleTag.textContent !== title) other.titleTag.textContent = title;
      if (other.heldTag.textContent !== held) {
        other.heldTag.textContent = held;
        rate(other.heldTag, fishId && rarityOfFish(fishId));
      }
      if (other.bubble && other.bubble.until < now) other.bubble = undefined;
      const said = other.bubble?.text;
      other.bubbleTag.hidden = said === undefined;
      if (said !== undefined && other.bubbleTag.textContent !== said) {
        other.bubbleTag.textContent = said;
      }
      this.point.copy(at).project(camera);
      const seen =
        other.character.root.visible &&
        Math.abs(this.point.x) < 1.05 &&
        Math.abs(this.point.y) < 1.05 &&
        this.point.z < 1;
      other.tag.hidden = !seen;
      if (!seen) continue;
      other.size.measure(other.tag, [said ?? '', tag, name, title, held].join('\n'));
      const wide = other.size.width;
      const tall = other.size.height;
      const x = Math.round(box.left + (this.point.x * 0.5 + 0.5) * box.width);
      // Players on the same spot would print their names over each other: lift a
      // later tag above an earlier one it would cover.
      let y = Math.round(box.top + (0.5 - this.point.y * 0.5) * box.height);
      for (let moved = true; moved; ) {
        moved = false;
        for (const tag of placed) {
          const beside = Math.abs(tag.x - x) < (tag.wide + wide) / 2;
          if (beside && y > tag.y - tag.tall - TAG_GAP && y - tall < tag.y) {
            y = tag.y - tag.tall - TAG_GAP;
            moved = true;
          }
        }
      }
      placed.push({ x, y, wide, tall });
      other.tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    }
  }
}
