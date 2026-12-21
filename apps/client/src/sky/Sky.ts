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
import type { PixelPipeline } from '../render/PixelPipeline';
import type { Sun } from '../render/Sun';
import type { Water } from '../water/Water';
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
/** How bright light shafts are at their best: a low sun through broken cloud. */
const SHAFT_STRENGTH = 0.5;

/** The share of sunlight that reaches the ground on average, with clouds passing. */
const SUN_UNDER_CLOUD = 0.85;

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

  /** Share of the ground under cloud shadow, 0 to 1. */
  readonly cloudCover = uniform(0.4).setGroup(renderGroup);

  private readonly ambient = new THREE.HemisphereLight();
  // Values read by a light's colour must be in the group shared by the whole
  // picture. Left in the default per-object group, only some surfaces see
  // them change.
  private readonly lightColor = uniform(new THREE.Color()).setGroup(renderGroup);
  private readonly seconds = uniform(0).setGroup(renderGroup);
  private readonly direction = new THREE.Vector3();
  private readonly scratch = new THREE.Color();
  private lastDirectionStep = Number.NaN;
  /** Where each lantern light's rings are centred, kept in step with the light. */
  private readonly centres: { lantern: THREE.PointLight; centre: { value: THREE.Vector3 } }[] = [];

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
    for (const { lantern, centre } of this.centres) centre.value.copy(lantern.position);
    if (!this.paused) {
      this.hour = wrapHour(
        this.hour + (deltaSeconds * this.speed * HOURS_PER_DAY) / DAY_LENGTH_SECONDS,
      );
    }
    this.apply();
  }

  private apply(): void {
    const sky = skyAt(this.hour);

    setColor(this.lightColor.value, sky.lightColor, sky.lightStrength);
    setColor(this.ambient.color, sky.skyColor);
    setColor(this.ambient.groundColor, sky.groundColor);
    this.ambient.intensity = sky.ambientStrength;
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
    this.pipeline.shaftStrength.value = SHAFT_STRENGTH * lowLight * 4 * cover * (1 - cover);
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

  /** Sunlight, dimmed in patches where clouds pass overhead. */
  private buildSunlight() {
    const drift = this.seconds.mul(vec2(0.22, 0.12));
    const place = positionWorld.xz.add(drift).mul(0.05);
    const cloud = mx_noise_float(vec3(place, this.seconds.mul(0.006))).add(
      mx_noise_float(vec3(place.mul(2.7), this.seconds.mul(0.01))).mul(0.35),
    );
    // More cover lowers the bar a patch of noise has to clear to count as cloud.
    const underCloud = step(mix(0.7, -0.7, this.cloudCover), cloud);
    return this.lightColor.mul(mix(1, 0.6, underCloud));
  }

  /** A lantern lights the ground in three hard-edged rings instead of a soft fade. */
  private setUpLantern(lantern: THREE.PointLight): void {
    // The built-in fade with distance is switched off; the rings replace it.
    lantern.decay = 0;
    lantern.distance = 0;
    const centre = uniform(lantern.getWorldPosition(new THREE.Vector3())).setGroup(renderGroup);
    // Lights move from lantern to lantern as the player walks, so the rings follow.
    this.centres.push({ lantern, centre });
    const distance = length(positionWorld.sub(centre));
    const rings = step(distance, 3.3)
      .mul(0.5)
      .add(step(distance, 4.7).mul(0.3))
      .add(step(distance, 6.2).mul(0.2));
    const color = new THREE.Color(LANTERN_COLOR).multiplyScalar(LANTERN_STRENGTH);
    (lantern as WithColorNode<THREE.PointLight>).colorNode = uniform(color)
      .setGroup(renderGroup)
      .mul(rings)
      .mul(this.lamps.level);
  }
}
