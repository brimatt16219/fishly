import { falloff, panFor, stepGain } from './mix';
import {
  cricket,
  type Effect,
  type EffectOptions,
  gull,
  type Kit,
  makeNoise,
  playEffect,
} from './recipes';

/** Volume steps, 0 to 10, as the Settings screen holds them. */
export interface Volumes {
  master: number;
  effects: number;
  ambience: number;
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

/** A sound that keeps going: a loop of noise through a filter, swelling slowly. */
interface Bed {
  gain: GainNode;
}

/**
 * Plays Fishly's sounds. Browsers let a page make sound only after the
 * player has pressed something, so nothing is built until `unlock`. Sounds
 * go through two channels, effects and ambience, and then the master.
 */
export class Sound {
  private context: AudioContext | undefined;
  private kit: Kit | undefined;
  private master: GainNode | undefined;
  private effects: GainNode | undefined;
  private ambience: GainNode | undefined;
  private volumes: Volumes;
  private readonly listener = { x: 0, z: 0, rightX: 1, rightZ: 0 };
  private reelMode: ReelSound = 'off';
  private nextClick = 0;
  private wind: Bed | undefined;
  private nextGull = 0;
  private nextCricket = 0;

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
    if (!this.kit || !this.effects || !this.running) return;
    playEffect(this.kit, this.effects, effect, this.kit.context.currentTime, options);
  }

  /** A sound at a spot on the island, quieter with distance and to the side it is on. */
  playAt(effect: Effect, x: number, z: number, options: EffectOptions = {}): void {
    if (!this.kit || !this.effects || !this.running) return;
    const { context } = this.kit;
    const near = falloff(Math.hypot(x - this.listener.x, z - this.listener.z));
    if (near <= 0) return;
    const gain = context.createGain();
    gain.gain.value = near;
    const pan = context.createStereoPanner();
    const { x: lx, z: lz, rightX, rightZ } = this.listener;
    pan.pan.value = panFor(lx, lz, x, z, rightX, rightZ);
    gain.connect(pan).connect(this.effects);
    const end = playEffect(this.kit, gain, effect, context.currentTime, options);
    // Let the nodes go once the sound is over.
    window.setTimeout(() => pan.disconnect(), (end - context.currentTime + 0.5) * 1000);
  }

  reel(mode: ReelSound): void {
    this.reelMode = mode;
  }

  /**
   * Each frame: keeps the reel clicking and the island's ambience going.
   * `hour` is the time of day and `wind` how hard it blows here, about 0 to 1.
   */
  update(hour: number, wind: number): void {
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

    // The wind in the trees follows its gusts.
    if (this.wind) {
      const strength = Math.max(0, Math.min(1.2, wind));
      this.wind.gain.gain.setTargetAtTime(0.04 + strength * 0.22, now, 0.4);
    }
    // Gulls by day, crickets by night.
    if (isDay(hour) && now >= this.nextGull) {
      if (this.nextGull > 0) gull(this.kit, this.panned(), now, 1);
      this.nextGull = now + 7 + Math.random() * 14;
    }
    if (isNight(hour) && now >= this.nextCricket) {
      if (this.nextCricket > 0) cricket(this.kit, this.panned(), now, 1);
      this.nextCricket = now + 0.5 + Math.random() * 1.1;
    }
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
    // The sea: a deep swell and the hiss of foam, rising and falling out of step.
    this.bed('lowpass', 380, 0.7, 0.6, 0.085, 0.3);
    this.bed('highpass', 2600, 0.5, 0.03, 0.13, 0.02);
    this.wind = this.bed('bandpass', 650, 0.6, 0.06, 0, 0);
  }

  private applyVolumes(): void {
    if (!this.master || !this.effects || !this.ambience || !this.context) return;
    const now = this.context.currentTime;
    this.master.gain.setTargetAtTime(stepGain(this.volumes.master) * HEADROOM, now, 0.05);
    this.effects.gain.setTargetAtTime(stepGain(this.volumes.effects), now, 0.05);
    this.ambience.gain.setTargetAtTime(stepGain(this.volumes.ambience), now, 0.05);
  }

  /** Noise looping through a filter into the ambience, its loudness swelling at `rate` hertz. */
  private bed(
    filterType: BiquadFilterType,
    frequency: number,
    q: number,
    level: number,
    rate: number,
    swell: number,
  ): Bed {
    const kit = this.kitOrThrow();
    const { context, noise } = kit;
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = context.createGain();
    gain.gain.value = level;
    source.connect(filter).connect(gain).connect(this.ambienceOrThrow());
    source.start(0, Math.random() * noise.duration);
    if (rate > 0) {
      const wave = context.createOscillator();
      wave.frequency.value = rate;
      const depth = context.createGain();
      depth.gain.value = swell;
      wave.connect(depth).connect(gain.gain);
      wave.start();
    }
    return { gain };
  }

  /** A gain and pan to one side or the other, for a creature somewhere about. */
  private panned(): AudioNode {
    const { context } = this.kitOrThrow();
    const pan = context.createStereoPanner();
    pan.pan.value = Math.random() * 1.2 - 0.6;
    pan.connect(this.ambienceOrThrow());
    window.setTimeout(() => pan.disconnect(), 2000);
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

/** Draws one effect offline and says how loud it is, to check it from a test page. */
export async function measureEffect(
  effect: Effect,
  options: EffectOptions = {},
): Promise<{ seconds: number; peak: number; rms: number }> {
  const context = new OfflineAudioContext(1, 44100 * 2, 44100);
  const kit = { context, noise: makeNoise(context) };
  const end = playEffect(kit, context.destination, effect, 0.01, options);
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
