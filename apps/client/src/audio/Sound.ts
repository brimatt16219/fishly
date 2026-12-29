import { falloff, panFor, stepGain } from './mix';
import {
  cricket,
  type Effect,
  type EffectOptions,
  gull,
  type Kit,
  makeNoise,
  playEffect,
  rainBed,
  thunder,
} from './recipes';
import { TitleTune } from './titleTune';

/** Volume steps, 0 to 10, as the Settings screen holds them. */
export interface Volumes {
  master: number;
  effects: number;
  ambience: number;
  others: number;
}

/** What the reel is doing: still, the fish pulling line out, or the player winding in. */
export type ReelSound = 'off' | 'slow' | 'fast';

/** Clicks a second of the reel's ratchet. */
const CLICKS = { slow: 7, fast: 17 } as const;
/** Seconds ahead that repeating sounds are scheduled, so a slow frame does not leave gaps. */
const AHEAD = 0.12;
/** The whole mix sits below full scale, leaving room for sounds that land together. */
const HEADROOM = 0.7;

function isDay(hour: number): boolean {
  return hour >= 6.5 && hour < 19.5;
}

function isNight(hour: number): boolean {
  return hour >= 20.5 || hour < 5;
}

/**
 * Plays Fishly's sounds. Browsers let a page make sound only after the
 * player has pressed something, so nothing is built until `unlock`. Sounds
 * go through two channels, effects and ambience, and then the master.
 */
export class Sound {
  /** Told of every sound there is to hear, with its side from -1 to 1, also with the volume at nothing. */
  told: ((effect: Effect | 'thunder', pan: number) => void) | undefined;
  private context: AudioContext | undefined;
  private kit: Kit | undefined;
  private heard = 1;
  private master: GainNode | undefined;
  private effects: GainNode | undefined;
  private ambience: GainNode | undefined;
  private volumes: Volumes;
  private readonly listener = { x: 0, z: 0, rightX: 1, rightZ: 0 };
  private reelMode: ReelSound = 'off';
  private nextClick = 0;
  private nextGull = 0;
  private nextCricket = 0;
  private tune: TitleTune | undefined;
  private rain: { level: GainNode; stop: () => void } | undefined;

  constructor(volumes: Volumes) {
    this.volumes = { ...volumes };
  }

  /** Whether sound has started. */
  get running(): boolean {
    return this.context?.state === 'running';
  }

  /** Call from a press: builds the sound on the first one and wakes it if the browser put it to sleep. */
  unlock(): void {
    if (!this.context) {
      const Context = window.AudioContext;
      if (!Context) return;
      this.build(new Context());
    }
    if (this.context?.state === 'suspended') void this.context.resume();
  }

  setVolumes(volumes: Volumes): void {
    this.volumes = { ...volumes };
    this.applyVolumes();
  }

  /** Where the player stands, and the camera's rightward direction, for sounds elsewhere. */
  setListener(x: number, z: number, rightX: number, rightZ: number): void {
    this.listener.x = x;
    this.listener.z = z;
    this.listener.rightX = rightX;
    this.listener.rightZ = rightZ;
  }

  /** One of the player's own sounds, heard as if close by. */
  play(effect: Effect, options: EffectOptions = {}): void {
    if (this.heard > 0) this.told?.(effect, 0);
    if (!this.kit || !this.effects || !this.running) return;
    playEffect(this.kit, this.effects, effect, this.kit.context.currentTime, options);
  }

  /** A sound at a spot on the island, quieter with distance and to the side it is on. */
  playAt(effect: Effect, x: number, z: number, options: EffectOptions = {}, loud = 1): void {
    const near = loud * falloff(Math.hypot(x - this.listener.x, z - this.listener.z));
    if (near <= 0) return;
    const { x: lx, z: lz, rightX, rightZ } = this.listener;
    const side = panFor(lx, lz, x, z, rightX, rightZ);
    // The faintest are heard by nobody who does not listen for them.
    if (this.heard > 0 && near > 0.1) this.told?.(effect, side);
    if (!this.kit || !this.effects || !this.running) return;
    const { context } = this.kit;
    const gain = context.createGain();
    gain.gain.value = near;
    const pan = context.createStereoPanner();
    pan.pan.value = side;
    gain.connect(pan).connect(this.effects);
    const end = playEffect(this.kit, gain, effect, context.currentTime, options);
    // Let the nodes go once the sound is over.
    window.setTimeout(() => pan.disconnect(), (end - context.currentTime + 0.5) * 1000);
  }

  /** A sound that another player made, as loud as "Others" in Settings has them. */
  playOthers(effect: Effect, x: number, z: number, options: EffectOptions = {}): void {
    this.playAt(effect, x, z, options, stepGain(this.volumes.others));
  }

  reel(mode: ReelSound): void {
    this.reelMode = mode;
  }

  /** Each frame while the title screen stands: its tune. `false` lets it die away. */
  title(isShown: boolean): void {
    if (!isShown) {
      this.tune?.stop();
      this.tune = undefined;
    } else if (this.kit && this.ambience && this.running) {
      this.tune ??= new TitleTune(this.kit, this.ambience);
      this.tune.update(0.4);
    }
  }

  /**
   * Each frame: keeps the reel clicking and the island's creatures calling.
   * `hour` is the time of day and `rain` how hard it rains, 0 to 1. There is
   * no constant sea or wind: the owner found them too much, so the island is
   * quiet between its sounds unless it rains. `grass` says whether there is
   * grass about for crickets to sit in, which there is not out at sea, and
   * `open` whether the player is out of doors at all.
   */
  update(hour: number, rain = 0, grass = true, open = true): void {
    if (!this.kit || !this.effects || !this.ambience || !this.running) return;
    const { context } = this.kit;
    const now = context.currentTime;

    if (this.reelMode === 'off') {
      this.nextClick = 0;
    } else {
      const every = 1 / CLICKS[this.reelMode];
      if (this.nextClick < now) this.nextClick = now;
      while (this.nextClick < now + AHEAD) {
        playEffect(
          this.kit,
          this.effects,
          this.reelMode === 'fast' ? 'click-fast' : 'click-slow',
          this.nextClick,
        );
        this.nextClick += every * (0.9 + Math.random() * 0.2);
      }
    }

    // The rain is only there while it falls, and nothing plays when it does not.
    if (rain > 0) {
      this.rain ??= rainBed(this.kit, this.ambience);
      this.rain.level.gain.setTargetAtTime(rain, now, 0.4);
    } else if (this.rain) {
      this.rain.stop();
      this.rain = undefined;
    }

    // Gulls by day, crickets by night. Both keep out of the rain.
    if (rain > 0.2 || !open) return;
    if (isDay(hour) && now >= this.nextGull) {
      if (this.nextGull > 0) gull(this.kit, this.panned(), now, 1);
      this.nextGull = now + 7 + Math.random() * 14;
    }
    if (grass && isNight(hour) && now >= this.nextCricket) {
      if (this.nextCricket > 0) cricket(this.kit, this.panned(), now, 1);
      this.nextCricket = now + 0.5 + Math.random() * 1.1;
    }
  }

  /** Thunder from somewhere about, from far off at 0 to close by at 1. */
  thunder(near: number): void {
    if (this.heard > 0) this.told?.('thunder', 0);
    if (!this.kit || !this.ambience || !this.running) return;
    thunder(this.kit, this.panned(6000), this.kit.context.currentTime, near);
  }

  private build(context: AudioContext): void {
    this.context = context;
    this.kit = { context, noise: makeNoise(context) };
    this.master = context.createGain();
    this.effects = context.createGain();
    this.ambience = context.createGain();
    this.effects.connect(this.master);
    this.ambience.connect(this.master);
    this.master.connect(context.destination);
    this.applyVolumes();
  }

  /** The share of all sound that is left: by Hush there is none (`late/LateDesk.ts`). */
  hush(share: number): void {
    if (share === this.heard) return;
    this.heard = share;
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.master || !this.effects || !this.ambience || !this.context) return;
    const now = this.context.currentTime;
    this.master.gain.setTargetAtTime(
      stepGain(this.volumes.master) * HEADROOM * this.heard,
      now,
      0.05,
    );
    this.effects.gain.setTargetAtTime(stepGain(this.volumes.effects), now, 0.05);
    this.ambience.gain.setTargetAtTime(stepGain(this.volumes.ambience), now, 0.05);
  }

  /** A pan to one side or the other, for a sound somewhere about that lasts up to `forMs`. */
  private panned(forMs = 2000): AudioNode {
    const { context } = this.kitOrThrow();
    const pan = context.createStereoPanner();
    pan.pan.value = Math.random() * 1.2 - 0.6;
    pan.connect(this.ambienceOrThrow());
    window.setTimeout(() => pan.disconnect(), forMs);
    return pan;
  }

  private kitOrThrow(): Kit {
    if (!this.kit) throw new Error('Sound is not running');
    return this.kit;
  }

  private ambienceOrThrow(): GainNode {
    if (!this.ambience) throw new Error('Sound is not running');
    return this.ambience;
  }
}

/** Draws one effect, or five seconds of the weather, offline and says how loud it is, to check it from a test page. */
export async function measureEffect(
  effect: Effect | 'rain' | 'thunder',
  options: EffectOptions = {},
): Promise<{ seconds: number; peak: number; rms: number }> {
  const long = effect === 'rain' || effect === 'thunder';
  const context = new OfflineAudioContext(1, 44100 * (long ? 5 : 2), 44100);
  const kit = { context, noise: makeNoise(context) };
  let end = 5;
  if (effect === 'rain') rainBed(kit, context.destination).level.gain.value = 1;
  else if (effect === 'thunder') end = thunder(kit, context.destination, 0.01, 1);
  else end = playEffect(kit, context.destination, effect, 0.01, options);
  const rendered = await context.startRendering();
  const data = rendered.getChannelData(0);
  let peak = 0;
  let sum = 0;
  for (const value of data) {
    peak = Math.max(peak, Math.abs(value));
    sum += value * value;
  }
  return { seconds: Math.round(end * 1000) / 1000, peak, rms: Math.sqrt(sum / data.length) };
}
