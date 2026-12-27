import { ISLES, type SeaPlace } from '@fishly/content';
import { humAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { IsleEvents, IsleShow, IslesFrame } from './IslesShow';

/** Seconds from one breath of the hum to the next, and between the rings that go out with it. */
const BREATH = 3.4;
const RING_EVERY = 0.55;
/** Rings come up round the podium, between these distances from it. */
const RINGS = { from: 3.6, to: 8.4 } as const;
/** Whoever is this near is told as it begins and ends. */
const TOLD_WITHIN = 34;

/** What hums under the Upbeat, for the last hour before the song of the Choir changes. */
export class Upbeat implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private was: boolean | undefined;
  private nextBreath = 0;
  private nextRing = 0;

  constructor(
    private readonly at: SeaPlace,
    private readonly events: IsleEvents,
  ) {
    this.place = at.id;
    this.group.name = 'upbeat';
  }

  update({ seconds, hour, player }: IslesFrame): void {
    const { x, z } = this.at;
    const { hums } = humAt(ISLES, hour);
    if (hums !== this.was) {
      const near = Math.hypot(player.x - x, player.z - z) < TOLD_WITHIN;
      if (near && this.was !== undefined) {
        this.events.say(
          hums
            ? 'Something begins to hum, down under the podium. Fish come up to listen.'
            : 'The hum stops, a little before the end.',
        );
      }
      this.was = hums;
    }
    if (!hums) return;
    if (seconds >= this.nextBreath) {
      this.nextBreath = seconds + BREATH;
      this.events.playAt('upbeatHum', x, z, 0, 2);
    }
    if (seconds >= this.nextRing) {
      this.nextRing = seconds + RING_EVERY;
      const angle = Math.random() * Math.PI * 2;
      const far = RINGS.from + Math.random() * (RINGS.to - RINGS.from);
      this.events.ripple(x + Math.sin(angle) * far, z + Math.cos(angle) * far);
    }
  }
}
