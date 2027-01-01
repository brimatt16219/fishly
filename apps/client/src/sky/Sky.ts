import {
  length,
  mix,
  mx_noise_float,
  positionWorld,
  renderGroup,
  step,
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { PlaceLook } from '../fen/look';
import { upbeatShade } from '../isles/upbeatShade';
import { seasonLight } from '../quarterholm/seasons';
import type { PixelPipeline } from '../render/PixelPipeline';
import type { Sun } from '../render/Sun';
import type { Water } from '../water/Water';
import { SEASON_LOOKS, WEATHER_LOOKS, type WeatherLook } from '../weather/looks';
import {
  DAY_LENGTH_SECONDS,
  HOURS_PER_DAY,
  MIN_LIGHT_HEIGHT,
  type Rgb,
  skyAt,
  wrapHour,
} from './dayCycle';
import type { Lamps } from './lamps';

/** Lights accept a custom colour node, which the type definitions leave out. */
type WithColorNode<T> = T & { colorNode?: THREE.Node };

/**
 * The sun and moon move in small ticks rather than continuously. Each move
 * redraws every shadow edge, so many tiny moves would make shadows shimmer.
 */
const DIRECTION_STEPS_PER_HOUR = 20;

const LANTERN_COLOR = 0xffa040;
const LANTERN_STRENGTH = 7;
/** The same for light that comes off glowing water: softer, and there is more of it. */
const POOL_STRENGTH = 2.6;
/** How bright light shafts are at their best: a low sun through broken cloud. */
const SHAFT_STRENGTH = 0.5;
/** In a rainbow they are this bright at any hour of the day. */
const RAINBOW_STRENGTH = 0.6;
/**
 * Under the northern lights the soft light on the land turns slowly between
 * these colours, this far from its own, once in this many seconds.
 */
const AURORA_LIGHT = [new THREE.Color(0x3affa0), new THREE.Color(0xa070ff)] as const;
const AURORA_SHARE = 0.34;
const AURORA_SECONDS = 26;

/** The share of sunlight that reaches the ground on average, with clouds passing. */
const SUN_UNDER_CLOUD = 0.85;

/** The light of a stroke of lightning, laid over the soft light of the sky. */
const FLASH_COLOR = new THREE.Color(0xdce8ff);
const FLASH_STRENGTH = 3.4;
/** The light on fog and on small things in the air, by day and by night. */
const FOG_COLORS = { day: new THREE.Color(0xc4cfd4), night: new THREE.Color(0x2c3a52) } as const;
const AIR_LIGHT = { day: new THREE.Color(0xffffff), night: new THREE.Color(0x8494bc) } as const;
/** By day in an eclipse the sun shines through the leaves as crescents this many metres apart. */
const CRESCENT_SPACING = 1.2;
const CRESCENT_SHARE = 0.4;

/** How much of a place there must be about the camera for its lamps to throw a light of its own. */
const LAMPS_ARE_ITS_OWN = 0.25;

/** The light of a room with no sky, if it is not an aquarium hall's. */
export interface RoomLight {
  /** From overhead, and how strong. */
  light: number;
  strength: number;
  /** How brightly lamps burn, from 0 to 1, and the colour of their light if it is not a lantern's. */
  lamps: number;
  lampColor?: number;
  /** The soft light from above and below, and how strong it is. */
  above: number;
  below: number;
  ambient: number;
}

/** The light in an aquarium hall: lamps high overhead, and a soft warm light all round. */
const INDOORS = {
  light: 0xfff0dc,
  strength: 1.5,
  lamps: 0.2,
  from: [0.28, 1, 0.34],
  above: 0xd8ccc8,
  below: 0x74646a,
  ambient: 1.5,
} as const;

/** How high mist lies where a place has no word of its own, in metres. */
const MIST_TOP = 1.5;
/** A look that changes nothing. */
const NOWHERE: PlaceLook = {
  light: 1,
  ambient: 1,
  saturation: 1,
  tint: [1, 1, 1],
  sun: [1, 1, 1],
  sunShare: 0,
  sky: [1, 1, 1],
  skyShare: 0,
  shafts: 1,
  mist: 0,
  mistTop: MIST_TOP,
  mistColor: [1, 1, 1],
  glow: [1, 1, 1],
  glowShare: 0,
  lanterns: 0,
  houses: 0,
  bell: 0,
};

const blend = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const times = ([r, g, b]: Rgb, [x, y, z]: Rgb): Rgb => [r * x, g * y, b * z];

function setColor(target: THREE.Color, [r, g, b]: Rgb, strength = 1): void {
  target.setRGB(r, g, b, THREE.SRGBColorSpace).multiplyScalar(strength);
}

/**
 * Runs the day: moves the sun and moon, colours the light, drifts cloud
 * shadows across the ground, lights the lanterns at dusk, and sets the mist
 * and colour wash for the finished picture.
 */
export class Sky {
  /** Hour of the game day, 0 up to 24. */
  hour = 9;
  paused = false;
  /** 1 is the real pace: one game day in 24 minutes. */
  speed = 1;

  /** What the weather and the season do to the light. `WeatherShow` keeps them. */
  weather: WeatherLook = WEATHER_LOOKS.clear;
  season = SEASON_LOOKS.spring;
  /** The light of a stroke of lightning now, 0 to 1. */
  flash = 0;
  /** How dark the hour is, whatever the weather: 0 by day to 1 by night. */
  dark = 0;

  /** The hour the light is made from in a place where no sky is seen, whatever the clock says. */
  heldHour: number | undefined;
  /** The look of the place the player is in, where it has one of its own, and how much of it, 0 to 1. */
  place: { look: PlaceLook; share: number; lamps?: number; pool?: number } | undefined;

  /** The player is in a room with no windows: the same lamplight at every hour. */
  indoors = false;
  /** The light of the room they are in, where it has one of its own. */
  room: RoomLight | undefined;

  /** The light that falls on rain, petals, leaves and snow. */
  readonly airLight = new THREE.Color(1, 1, 1);

  /** Share of the ground under cloud shadow, 0 to 1. */
  readonly cloudCover = uniform(0.4).setGroup(renderGroup);

  private readonly ambient = new THREE.HemisphereLight();
  // Values read by a light's colour must be in the group shared by the whole
  // picture. Left in the default per-object group, only some surfaces see
  // them change.
  private readonly lightColor = uniform(new THREE.Color()).setGroup(renderGroup);
  private readonly seconds = uniform(0).setGroup(renderGroup);
  /** How far the sun is covered in an eclipse, 0 to 1. */
  private readonly eclipse = uniform(0).setGroup(renderGroup);
  private readonly direction = new THREE.Vector3();
  private readonly scratch = new THREE.Color();
  private lastDirectionStep = Number.NaN;
  /** Where each lantern light's rings are centred, kept in step with the light. */
  private readonly centres: {
    lantern: THREE.PointLight;
    centre: { value: THREE.Vector3 };
    color: { value: THREE.Color };
    pool: { value: number };
  }[] = [];

  constructor(
    scene: THREE.Scene,
    private readonly sun: Sun,
    private readonly pipeline: PixelPipeline,
    private readonly water: Water,
    private readonly lamps: Lamps,
  ) {
    scene.add(this.ambient);
    (sun.light as WithColorNode<THREE.DirectionalLight>).colorNode = this.buildSunlight();
    for (const lantern of lamps.lights) this.setUpLantern(lantern);
    this.apply();
  }

  setHour(hour: number): void {
    this.hour = wrapHour(hour);
    this.apply();
  }

  /** Advances the clock. `seconds` is the running game time, for drifting clouds. */
  update(deltaSeconds: number, seconds: number): void {
    this.seconds.value = seconds;
    const { place } = this;
    const placeLamps = place && place.share > LAMPS_ARE_ITS_OWN ? place.lamps : undefined;
    const usual = (this.indoors ? this.room?.lampColor : placeLamps) ?? LANTERN_COLOR;
    const pool = (!this.indoors && place && place.share > LAMPS_ARE_ITS_OWN && place.pool) || 1;
    for (const { lantern, centre, color, pool: wide } of this.centres) {
      wide.value = pool;
      centre.value.copy(lantern.position);
      const own = lantern.userData.color as number | undefined;
      color.value
        .set(own ?? usual)
        .multiplyScalar(own ? POOL_STRENGTH : LANTERN_STRENGTH * pool * pool);
    }
    if (!this.paused) {
      this.hour = wrapHour(
        this.hour + (deltaSeconds * this.speed * HOURS_PER_DAY) / DAY_LENGTH_SECONDS,
      );
    }
    this.apply();
  }

  private apply(): void {
    if (this.indoors) {
      this.applyIndoors();
      return;
    }
    const { weather, season } = this;
    const hour = skyAt(this.heldHour ?? this.hour);
    this.dark = hour.lanterns;
    const { look, share } = this.place ?? { look: NOWHERE, share: 0 };
    const part = (value: number): number => 1 + (value - 1) * share;
    const glow = look.glowShare * share;
    const sky = {
      ...hour,
      lightColor: blend(hour.lightColor, look.sun, look.sunShare * share),
      skyColor: blend(hour.skyColor, look.sky, look.skyShare * share),
      lightStrength: hour.lightStrength * weather.light * part(look.light),
      ambientStrength: hour.ambientStrength * weather.ambient * part(look.ambient),
      tint: times(
        times(times(hour.tint, weather.tint), season.tint),
        blend([1, 1, 1], look.tint, share),
      ),
      saturation: hour.saturation * weather.saturation * season.saturation * part(look.saturation),
      lanterns: Math.max(hour.lanterns, weather.lanterns, look.lanterns * share),
      mist: hour.mist + (look.mist * (1 - weather.fog * 0.5) - hour.mist) * share,
      mistColor: blend(hour.mistColor, look.mistColor, share),
      waterGlow: blend(hour.waterGlow, look.glow, glow),
    };
    this.pipeline.mistCeiling.value = MIST_TOP + (look.mistTop - MIST_TOP) * share;
    this.pipeline.mistLying.value = share;
    this.cloudCover.value = weather.cover;
    this.eclipse.value = weather.eclipse;
    this.airLight
      .lerpColors(AIR_LIGHT.day, AIR_LIGHT.night, this.dark)
      .multiplyScalar(Math.min(1, 0.4 + 0.6 * weather.light) + this.flash * 0.5);
    this.pipeline.fogAmount.value = weather.fog;
    this.pipeline.fogColor.value.lerpColors(FOG_COLORS.day, FOG_COLORS.night, this.dark);
    this.pipeline.rain.value = weather.rain;
    this.water.rain.value = weather.rain;
    this.water.aurora.value = weather.aurora * this.dark;

    setColor(this.lightColor.value, sky.lightColor, sky.lightStrength);
    setColor(this.ambient.color, sky.skyColor);
    setColor(this.ambient.groundColor, sky.groundColor);
    if (weather.aurora > 0) {
      const turn = 0.5 + 0.5 * Math.sin((this.seconds.value / AURORA_SECONDS) * Math.PI * 2);
      this.scratch.lerpColors(...AURORA_LIGHT, turn * 0.8);
      this.ambient.color.lerp(this.scratch, AURORA_SHARE * weather.aurora * this.dark);
    }
    this.ambient.color.lerp(FLASH_COLOR, this.flash);
    this.ambient.intensity = sky.ambientStrength + this.flash * FLASH_STRENGTH;
    this.lamps.level.value = sky.lanterns;

    const directionStep = Math.round(this.hour * DIRECTION_STEPS_PER_HOUR);
    if (directionStep !== this.lastDirectionStep) {
      this.lastDirectionStep = directionStep;
      const [x, y, z] = skyAt(directionStep / DIRECTION_STEPS_PER_HOUR).lightDirection;
      this.sun.setDirection(this.direction.set(x, y, z));
    }
    // Shadows move in ticks, but light shafts follow the light smoothly: a
    // long shaft swinging a few pixels at once is easy to see.
    this.pipeline.lightDirection.set(...sky.lightDirection).normalize();

    // Shafts are strongest when the light is low and the cloud is broken:
    // a clear sky and a full overcast both have no gaps for light to fall through.
    const height = (Math.asin(this.pipeline.lightDirection.y) * 180) / Math.PI;
    const lowLight = 1 - 0.85 * Math.min(1, Math.max(0, (height - MIN_LIGHT_HEIGHT) / 40));
    const cover = this.cloudCover.value;
    // Fog and rain have none: pale columns in a pale picture only hide it.
    const clear = (1 - weather.fog) * (1 - weather.rain);
    const usual = SHAFT_STRENGTH * lowLight * 4 * cover * (1 - cover) * clear * part(look.shafts);
    const bow = weather.rainbow * (1 - this.dark);
    this.pipeline.rainbow.value = bow;
    this.pipeline.shaftStrength.value = usual + (RAINBOW_STRENGTH - usual) * bow;
    setColor(this.pipeline.shaftColor.value, sky.lightColor, Math.min(1, sky.lightStrength / 2));

    setColor(this.pipeline.tint.value, sky.tint);
    this.pipeline.saturation.value = sky.saturation;
    this.pipeline.mistAmount.value = sky.mist;
    setColor(this.pipeline.mistColor.value, sky.mistColor);
    this.pipeline.seconds.value = this.seconds.value;
    setColor(this.water.skyGlow.value, sky.waterGlow);
    // The light that falls on the sea floor: the sun or moon, dimmed for
    // passing cloud, plus the sky. Water drawn without refraction uses it.
    const floorLight = this.water.bottomLight.value;
    setColor(this.scratch, sky.lightColor, (sky.lightStrength * SUN_UNDER_CLOUD) / Math.PI);
    setColor(floorLight, sky.skyColor, sky.ambientStrength / Math.PI);
    floorLight.add(this.scratch);
  }

  /** Lamplight from overhead, and nothing of the weather. The hour runs on outside. */
  private applyIndoors(): void {
    const { pipeline } = this;
    this.dark = skyAt(this.hour).lanterns;
    // Less than no cloud, so that none of its noise shows on the floor.
    this.cloudCover.value = -1;
    this.eclipse.value = 0;
    this.airLight.set(0xffffff);
    for (const none of [
      pipeline.fogAmount,
      pipeline.rain,
      pipeline.mistAmount,
      pipeline.shaftStrength,
      pipeline.rainbow,
    ]) {
      none.value = 0;
    }
    const room = this.room ?? INDOORS;
    this.lightColor.value.set(room.light).multiplyScalar(room.strength);
    this.ambient.color.set(room.above);
    this.ambient.groundColor.set(room.below);
    this.ambient.intensity = room.ambient;
    this.lamps.level.value = room.lamps;
    this.sun.setDirection(this.direction.set(...INDOORS.from));
    // Set afresh once outside again.
    this.lastDirectionStep = Number.NaN;
    pipeline.tint.value.set(0xffffff);
    pipeline.saturation.value = 1;
    pipeline.seconds.value = this.seconds.value;
  }

  /** Sunlight, dimmed in patches where clouds pass overhead. */
  private buildSunlight() {
    const drift = this.seconds.mul(vec2(0.22, 0.12));
    const place = positionWorld.xz.add(drift).mul(0.05);
    const cloud = mx_noise_float(vec3(place, this.seconds.mul(0.006))).add(
      mx_noise_float(vec3(place.mul(2.7), this.seconds.mul(0.01))).mul(0.35),
    );
    // More cover lowers the bar a patch of noise has to clear to count as cloud.
    const underCloud = step(mix(0.7, -0.7, this.cloudCover), cloud);
    // Gaps between leaves throw an image of the sun. In an eclipse each is a crescent.
    const cell = positionWorld.xz.div(CRESCENT_SPACING);
    const middle = cell.floor();
    const jitter = vec2(
      middle.x.mul(12.9898).add(middle.y.mul(78.233)).sin().mul(43758.5453).fract(),
      middle.x.mul(39.346).add(middle.y.mul(11.135)).sin().mul(43758.5453).fract(),
    );
    const at = cell.sub(middle).sub(jitter.mul(0.3).add(0.35));
    // Only some gaps have one, and none falls on the sea.
    const crescent = step(length(at), 0.24)
      .mul(step(0.21, length(at.sub(vec2(0.11, 0.07)))))
      .mul(step(jitter.x.add(jitter.y).fract(), CRESCENT_SHARE))
      .mul(step(0.15, positionWorld.y));
    const covered = mix(0.35, 1.9, crescent);
    // On Quarterholm each season has a light of its own, up to the line.
    return seasonLight(positionWorld.xz)
      .mul(this.lightColor)
      .mul(upbeatShade(positionWorld.xz, this.seconds))
      .mul(mix(1, 0.6, underCloud))
      .mul(mix(1, covered, this.eclipse));
  }

  /** A lantern lights the ground in three hard-edged rings instead of a soft fade. */
  private setUpLantern(lantern: THREE.PointLight): void {
    // The built-in fade with distance is switched off; the rings replace it.
    lantern.decay = 0;
    lantern.distance = 0;
    const centre = uniform(lantern.getWorldPosition(new THREE.Vector3())).setGroup(renderGroup);
    // Lights move from lantern to lantern as the player walks, so the rings follow.
    const color = uniform(new THREE.Color(LANTERN_COLOR)).setGroup(renderGroup);
    const pool = uniform(1).setGroup(renderGroup);
    this.centres.push({ lantern, centre, color, pool });
    const distance = length(positionWorld.sub(centre)).div(pool);
    const rings = step(distance, 3.3)
      .mul(0.5)
      .add(step(distance, 4.7).mul(0.3))
      .add(step(distance, 6.2).mul(0.2));
    (lantern as WithColorNode<THREE.PointLight>).colorNode = color.mul(rings).mul(this.lamps.level);
  }
}
