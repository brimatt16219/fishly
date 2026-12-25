import type { TimeOfDay, Townsperson } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { GiverMark } from '../quests/QuestLog';
import { chooseInterfacePixel } from '../render/resolution';
import { GEAR_COLORS } from '../ui/gearIcons';
import { paint } from '../ui/pixelArt';
import { questMark } from '../ui/questMarks';
import { modelOfPerson, neckOf } from './folkModels';

/**
 * The townsfolk standing about the island. Each stands in one spot, as the
 * game data places them, and turns their head to look at the player when
 * they come near, with a greeting in a bubble over their head for a few
 * seconds. One with something for the player has a sign there too, seen from
 * as far off as they are. Talking to them is a place to use, like the notice
 * board, and what they say is in `quests/QuestTalk.ts`.
 */

/** How far a head turns from the way the body faces, either way, in radians. */
const MOST_TURN = (70 * Math.PI) / 180;
/** The same for somebody with their back to the player: a good look over the shoulder. */
const OVER_SHOULDER = (95 * Math.PI) / 180;
/** How far a head hangs, in radians: over what the hands are doing, and asleep. */
const OVER_WORK = 0.42;
const ASLEEP = 0.62;
/** A sleeper's breath and a worker's nod, in radians and in seconds. */
const BREATH = { by: 0.05, takes: 3.6 };
const NOD = { by: 0.06, takes: 1.5 };
/** Seconds somebody stays awake after a talk, and how long they call after somebody. */
const STAYS_AWAKE = 14;
const CALL_SECONDS = 6;
const SNORE = 'Zzz...';
/** How quickly a head turns: the share of the way it closes in a second. */
const TURN_RATE = 5;
/** Seconds a greeting stays over a townsperson's head. */
const GREETING_SECONDS = 8;
/** How high over the neck the name tag sits. */
const TAG_ABOVE_NECK = 0.85;
/** How far a sign bobs, in whole CSS pixels, and how often, in seconds: as the guide's marker does. */
const BOB = 3;
const BOB_SECONDS = 1.2;
/** With more about the player than this, as round a table, only the nearest has their name shown. */
const A_CROWD = 3;
/** Kept clear under a sign, in CSS pixels, so that it never bobs into the name tag. */
const SIGN_GAP = 4;

/** Shows something or hides it, leaving the page alone when that changes nothing. */
const show = (element: HTMLElement, on: boolean): void => {
  if (element.hidden === on) element.hidden = !on;
};

/** Somebody this near is there to be seen, and somebody this far off is not, in metres: past the edge of any picture. */
const STANDS_WITHIN = 80;
const GONE_BEYOND = 110;

interface Standing {
  person: Townsperson;
  /** Whether their models have come: those of a late area are in files of its own. */
  isMade: boolean;
  body: THREE.Group;
  head: THREE.Group;
  /** Where the tag hangs from, in the world. */
  tagAt: THREE.Vector3;
  tag: HTMLDivElement;
  bubble: HTMLDivElement;
  /** The fish they wait for, over their name, and what those were when it was made. */
  wants: HTMLElement | undefined;
  wanted: string;
  /** What the sign over their head says, if they have one. */
  mark: GiverMark | undefined;
  sign: HTMLCanvasElement;
  /** What the tag showed when it was last measured, and how high it was, in CSS pixels. */
  measured: string;
  tagHeight: number;
  /** Whether the player was near last frame, so a greeting starts on arrival only. */
  near: boolean;
  /** When the greeting goes, in page seconds. */
  greetUntil: number;
  /** Until when they are awake for a talk, though it is their hour to sleep. */
  awakeUntil: number;
}

/** What gives the townsfolk their words, and the hour they live by. */
export interface FolkVoice {
  greeting: (person: Townsperson) => string;
  time: () => TimeOfDay;
}

export class Townsfolk {
  readonly group = new THREE.Group();
  private readonly standing: Standing[] = [];
  private readonly point = new THREE.Vector3();
  /** Somebody whose name and greeting stay away for now, as other words stand in their place. */
  hushed: string | undefined;
  /** Where their greetings come from. Without it each has the one in the game data. */
  voice: FolkVoice | undefined;
  /** Somebody the player is talking to, who looks at them all the while. */
  talking: string | undefined;
  /** Whoever is not at their place for this player, such as a parrot who is on their shoulder. */
  readonly gone = new Set<string>();
  private now = 0;
  /** Screen pixels to a CSS pixel, as the signs were painted for. */
  private ratio = window.devicePixelRatio;

  constructor(
    private readonly models: ModelLibrary,
    people: readonly Townsperson[],
    private readonly greetReach: number,
    /** The layer of name tags, drawn by the page over the game. */
    names: HTMLElement,
  ) {
    this.group.name = 'townsfolk';
    for (const person of people) {
      const body = new THREE.Group();
      const head = new THREE.Group();
      const neck = neckOf(person);
      head.position.y = neck;
      // It turns, and then nods the way it has turned.
      head.rotation.order = 'YXZ';
      body.add(head);
      body.visible = false;
      body.position.set(person.x, person.y, person.z);
      body.rotation.y = (person.turn * Math.PI) / 180;
      this.group.add(body);
      const tag = document.createElement('div');
      tag.className = 'name-tag townsperson';
      tag.hidden = true;
      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.textContent = person.greeting;
      const name = document.createElement('div');
      name.textContent = person.name;
      tag.append(bubble, name);
      // Apart from the tag, which shows only near. The layer of names takes no presses.
      const sign = document.createElement('canvas');
      sign.className = 'quest-mark';
      sign.hidden = true;
      sign.setAttribute('aria-hidden', 'true');
      names.append(tag, sign);
      this.standing.push({
        person,
        isMade: false,
        body,
        head,
        tagAt: new THREE.Vector3(person.x, person.y + neck + TAG_ABOVE_NECK, person.z),
        tag,
        bubble,
        wants: undefined,
        wanted: '',
        mark: undefined,
        sign,
        measured: '',
        tagHeight: 0,
        near: false,
        greetUntil: 0,
        awakeUntil: 0,
      });
    }
  }

  /** Stands somebody where their game data has them now, turned some way in radians: for whoever is carried about. */
  stand(id: string, turn: number): void {
    const one = this.standing.find(({ person }) => person.id === id);
    if (!one) return;
    const { x, y, z } = one.person;
    one.body.position.set(x, y, z);
    one.body.rotation.y = turn;
    one.tagAt.set(x, y + neckOf(one.person) + TAG_ABOVE_NECK, z);
  }

  /** Has somebody stand there while a player is about, once their models are here, and not otherwise. */
  private attend(one: Standing, away: number): void {
    if (this.gone.has(one.person.id)) {
      one.body.visible = false;
      return;
    }
    if (one.body.visible ? away <= GONE_BEYOND : away > STANDS_WITHIN) return;
    if (one.body.visible) {
      one.body.visible = false;
      return;
    }
    if (!one.isMade) {
      const name = modelOfPerson(one.person);
      const pack = this.models.entry(name).group;
      if (!this.models.holds(pack)) {
        this.models.fetch(pack);
        return;
      }
      one.body.add(this.models.spawn(name));
      one.head.add(this.models.spawn(`${name}-head`));
      one.isMade = true;
    }
    one.body.visible = true;
  }

  /** Who the player stands near enough to be greeted by, for tests. */
  get nearby(): string[] {
    return this.standing.filter((one) => one.near).map((one) => one.person.id);
  }

  /** Which way each head looks, relative to its body, in degrees: for tests. */
  get looks(): Record<string, number> {
    return Object.fromEntries(
      this.standing.map((one) => [one.person.id, (one.head.rotation.y * 180) / Math.PI]),
    );
  }

  /** Has somebody call a few words after the player. */
  call(person: string, words: string): void {
    const one = this.standing.find((entry) => entry.person.id === person);
    if (!one) return;
    this.speak(one, words, CALL_SECONDS);
  }

  private speak(one: Standing, words: string, seconds: number): void {
    one.bubble.textContent = words;
    one.greetUntil = this.now + seconds;
    // Another width and perhaps another height: the sign over it is placed anew.
    one.measured = '';
  }

  /** Whether somebody sleeps now: it is their hour, and nobody has just talked to them. */
  private sleeps(one: Standing, isTalking: boolean): boolean {
    const { asleep } = one.person;
    const time = asleep && this.voice?.time();
    if (!time || !asleep.includes(time)) return false;
    if (isTalking) one.awakeUntil = this.now + STAYS_AWAKE;
    return this.now >= one.awakeUntil;
  }

  /** Shows what somebody waits for, over their name. `key` changes whenever the row would. */
  setWants(id: string, key: string, make: () => HTMLElement): void {
    const one = this.standing.find(({ person }) => person.id === id);
    if (!one || one.wanted === key) return;
    one.wanted = key;
    one.wants?.remove();
    one.wants = key ? make() : undefined;
    if (one.wants) one.bubble.after(one.wants);
    one.measured = '';
  }

  /** Puts a sign over somebody's head, or takes it off. */
  setMark(person: string, mark: GiverMark | undefined): void {
    const one = this.standing.find((entry) => entry.person.id === person);
    if (!one || one.mark === mark) return;
    one.mark = mark;
    this.paintSign(one);
  }

  /**
   * Turns heads towards the player, and shows greetings and signs. `player`
   * is where the player stands, or undefined when they are not on this island.
   */
  update(
    delta: number,
    now: number,
    player: THREE.Vector3 | undefined,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
    const box = canvas.getBoundingClientRect();
    const ease = 1 - Math.exp(-TURN_RATE * delta);
    this.now = now;
    if (this.ratio !== window.devicePixelRatio) {
      this.ratio = window.devicePixelRatio;
      for (const one of this.standing) this.paintSign(one);
    }
    const about = player
      ? this.standing
          .map(({ person }) => ({
            id: person.id,
            away: Math.hypot(player.x - person.x, player.z - person.z),
          }))
          .filter(({ away }) => away <= this.greetReach)
          .sort((a, b) => a.away - b.away)
      : [];
    const only = about.length > A_CROWD ? about[0]?.id : undefined;
    for (const one of this.standing) {
      const dx = player ? player.x - one.person.x : 0;
      const dz = player ? player.z - one.person.z : 0;
      const away = player ? Math.hypot(dx, dz) : Number.POSITIVE_INFINITY;
      this.attend(one, away);
      const near = away <= this.greetReach && !this.gone.has(one.person.id);
      const { person } = one;
      const isTalking = person.id === this.talking;
      const isAsleep = this.sleeps(one, isTalking);
      if (near && !one.near) {
        const words = isAsleep ? SNORE : (this.voice?.greeting(person) ?? person.greeting);
        this.speak(one, words, GREETING_SECONDS);
      }
      one.near = near;

      // Look at the player, as far as a neck turns; otherwise straight ahead. Whoever has
      // their back to one, or their hands full, looks up for a word and then away again.
      const { pose } = person;
      const isBusy = pose === 'works' || pose === 'away';
      const looks = near && !isAsleep && (!isBusy || isTalking || now < one.greetUntil);
      let target = 0;
      if (looks) {
        const aside = Math.atan2(dx, dz) - one.body.rotation.y;
        const wrapped = Math.atan2(Math.sin(aside), Math.cos(aside));
        const most = pose === 'away' ? OVER_SHOULDER : MOST_TURN;
        target = Math.max(-most, Math.min(most, wrapped));
      }
      one.head.rotation.y += (target - one.head.rotation.y) * ease;
      let hangs = 0;
      const sway = ({ by, takes }: typeof BREATH): number =>
        Math.sin((now / takes) * Math.PI * 2) * by;
      if (isAsleep) hangs = ASLEEP + sway(BREATH);
      else if (pose === 'works' && !looks) hangs = OVER_WORK + sway(NOD);
      one.head.rotation.x += (hangs - one.head.rotation.x) * ease;

      // The name and greeting while near, and the sign from as far off as they are seen.
      const greeting = now < one.greetUntil;
      one.bubble.hidden = !greeting;
      const seen = (near || one.mark !== undefined) && this.inView(one.tagAt, camera);
      const isLost = only !== undefined && only !== person.id;
      const named = near && seen && person.id !== this.hushed && !isLost;
      const signed = one.mark !== undefined && seen;
      show(one.tag, named);
      show(one.sign, signed);
      if (!seen) continue;
      const x = box.left + (this.point.x * 0.5 + 0.5) * box.width;
      const y = box.top + (0.5 - this.point.y * 0.5) * box.height;
      if (named) {
        one.tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
      }
      if (signed) {
        const shows = !named ? '' : greeting ? 'greeting' : 'name';
        this.placeSign(one.sign, x, y - this.tagHeight(one, shows), now);
      }
    }
  }

  /** Works out where on the screen a spot in the world is, into `point`, and whether it is in view. */
  private inView(spot: THREE.Vector3, camera: THREE.Camera): boolean {
    const { x, y, z } = this.point.copy(spot).project(camera);
    return Math.abs(x) < 1.05 && Math.abs(y) < 1.05 && z < 1;
  }

  /** How high a tag is with what it shows now. Reading that costs a layout, so only on a change. */
  private tagHeight(one: Standing, shows: string): number {
    if (shows !== one.measured) {
      one.measured = shows;
      one.tagHeight = shows ? one.tag.offsetHeight : 0;
    }
    return one.tagHeight;
  }

  private paintSign({ mark, sign }: Standing): void {
    if (!mark) return;
    const pixel = chooseInterfacePixel(this.ratio);
    paint(sign, questMark(mark), GEAR_COLORS, pixel, this.ratio);
  }

  /** Stands a sign over a point on the screen, on whole screen pixels so that its own stay square. */
  private placeSign(sign: HTMLCanvasElement, x: number, y: number, now: number): void {
    const { ratio } = this;
    const bob = Math.round(Math.sin((now / BOB_SECONDS) * Math.PI * 2) * BOB);
    const left = Math.round(x * ratio - sign.width / 2) / ratio;
    const top = Math.round((y - SIGN_GAP + bob) * ratio - sign.height) / ratio;
    sign.style.transform = `translate(${left}px, ${top}px)`;
  }
}
