import type { Season, Weather } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { Sparks } from '../effects/Sparks';
import { PALETTE, type Paint } from '../models/palette';
import { QuarterAir } from '../quarterholm/QuarterAir';
import { outsideIt } from '../quarterholm/seasons';
import { unsheltered } from '../swelter/shelter';
import { createRandom } from '../util/random';
import { Falling } from './Falling';
import { blendLooks, SEASON_LOOKS, WEATHER_LOOKS, type WeatherLook } from './looks';
import { Bolt } from './sights';

/** Seconds the picture takes to go from one weather to the next. */
const TURN_SECONDS = 7;
/** Metres a second rain falls, and how far a strong wind carries it. */
const RAIN_FALL = 15;
const RAIN_CARRIED = 5;
/** Streaks for every 400 square metres in the hardest rain, at full detail. */
const RAIN_DENSITY = 400;
/** However low the quality, this share of drops and leaves is drawn: they cost little. */
const LEAST_SHARE = 0.6;
/** Seconds between one stroke of lightning and the next. */
const STROKE = { least: 9, most: 24 } as const;
/** Seconds from the light to the sound: near strokes are louder and sooner. */
const THUNDER = { least: 0.5, most: 3 } as const;
/** The light of a stroke: two short steps with a dark one between, never more. */
const FLASH = [
  { until: 0.07, light: 1 },
  { until: 0.14, light: 0.15 },
  { until: 0.24, light: 0.6 },
] as const;
/** Seconds between falling stars, and how long one is on its way. */
const STAR = { least: 0.7, most: 2.4, flight: 0.65 } as const;
/** Metres between the sparks a falling star leaves. */
const STAR_TRAIL = 0.22;

const ramp = (...paints: Paint[]): THREE.Color[] =>
  paints.map((paint) => new THREE.Color(PALETTE[paint]));
const STAR_RAMPS = [
  ramp('sparkWhite', 'sparkWhite', 'lantern', 'brass'),
  ramp('sparkWhite', 'sparkAqua', 'fishBlue', 'paintBlue'),
];

export interface WeatherEvents {
  /** A stroke of lightning far off or near: `near` runs from 0 to 1. */
  thunder(near: number): void;
  /** A falling star has come down here. */
  starDown(x: number, z: number): void;
  /** Whether a spot is water, for lightning to strike there. */
  isWater(x: number, z: number): boolean;
}

/** What a frame of weather needs to know of the rest. */
export interface WeatherFrame {
  delta: number;
  seconds: number;
  camera: THREE.OrthographicCamera;
  /** The point the camera follows. */
  focus: THREE.Vector3;
  pixelsPerMetre: number;
  /** Which way the wind blows over the ground: x and z. */
  wind: THREE.Vector2;
  /** The light that falls on small things in the air. */
  light: THREE.Color;
  /** How dark the hour is, 0 by day to 1 by night. */
  dark: number;
}

/**
 * Everything seen of the weather and the season, besides the light: rain,
 * what drifts in the air, lightning and falling stars. A rainbow is in the
 * light shafts (`PixelPipeline`), and the northern lights in the sea (`Water`).
 * It turns slowly from one weather to the next. Only a picture: the room
 * decides the weather and what it does.
 */
export class WeatherShow {
  readonly group = new THREE.Group();
  /** The weather as it looks now, on its way from one to the next. */
  look: WeatherLook = WEATHER_LOOKS.clear;
  season = SEASON_LOOKS.spring;
  /** The light of a stroke of lightning now, 0 to 1. */
  flash = 0;
  /** The share of drops and leaves drawn. Lower quality draws fewer. */
  share = 1;
  /** How much of what falls and blows the player wishes to see, 0 to 1. */
  wanted = 1;
  /** No flash of light from a stroke of lightning. */
  calm = false;

  private weather: Weather | undefined;
  private seasonId: Season | undefined;
  private from: WeatherLook = WEATHER_LOOKS.clear;
  private turned = 1;
  private readonly rain = new Falling({
    most: 1100,
    opacity: 0.5,
    streaks: true,
    within: unsheltered,
  });
  /** The season's, everywhere but over Quarterholm, which has four of its own. */
  private readonly drift = new Falling({ most: 900, opacity: 1, within: outsideIt });
  private readonly quarters = new QuarterAir();
  private readonly bolt = new Bolt();
  /** Sparks of its own, so that falling stars never push out those of a catch. */
  private readonly stars = new Sparks();
  private readonly random = createRandom(271);
  private nextStroke = 0;
  private strokeAt = -1000;
  private thunderAt = 0;
  private near = 0;
  private nextStar = 0;
  private falling: { from: THREE.Vector3; to: THREE.Vector3; at: number; ramp: THREE.Color[] }[] =
    [];
  private readonly velocity = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly spot = new THREE.Vector3();

  constructor(private readonly events: WeatherEvents) {
    this.rain.size.value.set(1, 9);
    this.rain.setColors([0xd8ecf8, 0xb4d4e8, 0xf4fbff]);
    this.group.add(
      this.rain.mesh,
      this.drift.mesh,
      this.bolt.mesh,
      this.stars.mesh,
      this.quarters.group,
    );
  }

  /** What the reflection in the sea leaves out. */
  get meshes(): THREE.Object3D[] {
    return this.group.children;
  }

  setPictureSize(width: number, height: number): void {
    this.stars.setPictureSize(width, height);
  }

  /** The weather and season to show. A weather comes on slowly, unless it is to be there `atOnce`. */
  show(weather: Weather, season: Season, atOnce = false): void {
    if (weather !== this.weather) {
      this.from = this.look;
      this.turned = atOnce || this.weather === undefined ? 1 : 0;
      this.weather = weather;
    }
    if (season === this.seasonId) return;
    this.seasonId = season;
    this.season = SEASON_LOOKS[season];
    const { drift } = this.season;
    this.drift.setColors(drift.colors);
    this.drift.size.value.set(...drift.size);
    this.drift.sway.value = drift.sway;
    this.drift.turns.value = drift.turns ? 1 : 0;
  }

  update(frame: WeatherFrame): void {
    const { delta, seconds, camera, pixelsPerMetre } = frame;
    if (this.weather === undefined) return;
    this.turned = Math.min(1, this.turned + delta / TURN_SECONDS);
    this.look = blendLooks(this.from, WEATHER_LOOKS[this.weather], this.turned);
    const { look } = this;
    const distance = camera.position.distanceTo(frame.focus);
    const common = { camera, distance, pixelsPerMetre, light: frame.light };

    this.velocity.set(
      frame.wind.x * look.wind * RAIN_CARRIED,
      -RAIN_FALL,
      frame.wind.y * look.wind * RAIN_CARRIED,
    );
    this.rain.update(delta, seconds, {
      ...common,
      velocity: this.velocity,
      density: look.rain * RAIN_DENSITY * this.much,
    });

    const { fall, carried, count } = this.season.drift;
    // Hard wind carries the leaves off nearly flat.
    const blown = (0.3 + 1.7 * look.wind * look.wind) * carried;
    this.velocity.set(frame.wind.x * blown, -fall, frame.wind.y * blown);
    this.drift.update(delta, seconds, {
      ...common,
      velocity: this.velocity,
      density: count * look.drift * this.much,
    });

    this.quarters.update(delta, seconds, {
      ...common,
      focus: frame.focus,
      wind: frame.wind,
      blown: 0.3 + 1.7 * look.wind * look.wind,
      share: look.drift * this.much,
    });

    this.right.setFromMatrixColumn(camera.matrixWorld, 0);
    this.updateLightning(seconds, frame);
    this.updateStars(frame);
  }

  private get much(): number {
    return this.wanted * Math.max(LEAST_SHARE, this.share);
  }

  private between(least: number, most: number): number {
    return least + (most - least) * this.random();
  }

  private updateLightning(seconds: number, frame: WeatherFrame): void {
    const stormy = this.weather === 'storm' && this.turned >= 1;
    if (!stormy) this.nextStroke = seconds + this.between(2, 6);
    else if (seconds >= this.nextStroke) {
      this.nextStroke = seconds + this.between(STROKE.least, STROKE.most);
      this.strike(seconds, frame);
    }
    if (this.thunderAt > 0 && seconds >= this.thunderAt) {
      this.thunderAt = 0;
      this.events.thunder(this.near);
    }
    const age = seconds - this.strokeAt;
    const light = FLASH.find((part) => age < part.until)?.light ?? 0;
    this.flash = this.calm ? 0 : light * (0.45 + 0.55 * this.near);
    this.bolt.update(seconds, frame.camera, frame.camera.position.distanceTo(frame.focus));
  }

  /** A stroke now: its light, a bolt if there is sea for it to strike, and thunder to come. */
  strike(seconds: number, frame: Pick<WeatherFrame, 'camera' | 'focus'>): void {
    this.near = this.random();
    this.strokeAt = seconds;
    this.thunderAt = seconds + THUNDER.most - (THUNDER.most - THUNDER.least) * this.near;
    if (this.calm) return;
    const half = (frame.camera.right - frame.camera.left) / 2;
    const across = this.between(-0.8, 0.8) * half;
    this.right.setFromMatrixColumn(frame.camera.matrixWorld, 0);
    // Seven metres beyond the player, where the bolt's sheet stands.
    this.spot.crossVectors(this.right, frame.camera.up).normalize().multiplyScalar(-7);
    this.spot.add(frame.focus).addScaledVector(this.right, across);
    if (this.events.isWater(this.spot.x, this.spot.z)) {
      this.bolt.strike(seconds, across, this.random());
      this.near = Math.max(this.near, 0.7);
      this.thunderAt = seconds + THUNDER.least;
    }
  }

  private updateStars(frame: WeatherFrame): void {
    const { delta, seconds, camera } = frame;
    if (this.weather === 'stars' && frame.dark > 0.5 && seconds >= this.nextStar) {
      this.nextStar = seconds + this.between(STAR.least, STAR.most);
      const halfWidth = (camera.right - camera.left) / 2;
      const halfDepth = (camera.top - camera.bottom) / 2;
      const to = new THREE.Vector3()
        .setFromMatrixColumn(camera.matrixWorld, 2)
        .setY(0)
        .normalize()
        .multiplyScalar(this.between(-1.3, 1) * halfDepth)
        .add(frame.focus)
        .addScaledVector(this.right, this.between(-1.1, 0.7) * halfWidth)
        .setY(0.05);
      const from = to.clone().addScaledVector(this.right, 7).setY(12);
      const colors = STAR_RAMPS[this.random() < 0.7 ? 0 : 1] ?? [];
      this.falling.push({ from, to, at: 0, ramp: colors });
    }
    for (const star of this.falling) {
      const length = star.from.distanceTo(star.to);
      const steps = length / STAR_TRAIL;
      const before = star.at;
      star.at = Math.min(1, star.at + delta / STAR.flight);
      for (let i = Math.ceil(before * steps); i < star.at * steps; i++) {
        this.spot.lerpVectors(star.from, star.to, i / steps);
        this.stars.add({
          x: this.spot.x,
          y: this.spot.y,
          z: this.spot.z,
          vx: this.between(-0.2, 0.2),
          vy: this.between(-0.4, 0.1),
          life: this.between(0.25, 0.7),
          ramp: star.ramp,
          shapes: ['star', 'plus', 'dot', 'dot'],
        });
      }
      if (star.at >= 1) this.starDown(star.to, star.ramp);
    }
    this.falling = this.falling.filter((star) => star.at < 1);
    this.stars.mesh.visible = this.stars.alive > 0;
    this.stars.update(delta, camera, frame.pixelsPerMetre);
  }

  private starDown(at: THREE.Vector3, colors: THREE.Color[]): void {
    this.events.starDown(at.x, at.z);
    this.stars.add({
      x: at.x,
      y: at.y + 0.3,
      z: at.z,
      life: 0.6,
      ramp: colors,
      shapes: ['burst', 'star', 'ring'],
    });
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      this.stars.add({
        x: at.x,
        y: at.y + 0.2,
        z: at.z,
        vx: Math.cos(angle) * 1.6,
        vy: this.between(1.2, 2.6),
        vz: Math.sin(angle) * 1.6,
        gravity: 5,
        life: this.between(0.5, 0.9),
        ramp: colors,
        shapes: ['plus', 'dot'],
      });
    }
  }
}
