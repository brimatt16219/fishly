import * as THREE from 'three/webgpu';

/** How near a player hears somebody of the past, in metres, and how long a line stays, in seconds. */
const HEARD_WITHIN = 2.6;
const LINE_SECONDS = 4.5;
/** How high over the feet the words stand. */
const OVER = 2.1;

export interface Speaker {
  id: number;
  x: number;
  y: number;
  z: number;
  lines: readonly string[];
}

/** What somebody of the past says to a player who comes near: one line, and then the next. */
export class Voices {
  private readonly tag = document.createElement('div');
  private readonly bubble = document.createElement('div');
  private readonly spot = new THREE.Vector3();
  private speaker: number | undefined;
  private since = 0;

  /** `names` is the layer of name tags the page draws over the game. */
  constructor(names: HTMLElement) {
    this.tag.className = 'name-tag townsperson';
    this.tag.hidden = true;
    this.bubble.className = 'bubble';
    this.tag.append(this.bubble);
    names.append(this.tag);
  }

  update(
    speakers: readonly Speaker[],
    player: { x: number; z: number } | undefined,
    seconds: number,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
    const away = ({ x, z }: Speaker): number =>
      player ? Math.hypot(x - player.x, z - player.z) : Number.POSITIVE_INFINITY;
    const [near] = speakers
      .filter((one) => one.lines.length > 0 && away(one) <= HEARD_WITHIN)
      .sort((a, b) => away(a) - away(b));
    if (near?.id !== this.speaker) {
      this.speaker = near?.id;
      this.since = seconds;
    }
    const line = near?.lines[Math.floor((seconds - this.since) / LINE_SECONDS)];
    const hidden = !near || !line;
    if (this.tag.hidden !== hidden) this.tag.hidden = hidden;
    if (hidden) return;
    if (this.bubble.textContent !== line) this.bubble.textContent = line;
    const box = canvas.getBoundingClientRect();
    this.spot.set(near.x, near.y + OVER, near.z).project(camera);
    const x = box.left + (this.spot.x * 0.5 + 0.5) * box.width;
    const y = box.top + (0.5 - this.spot.y * 0.5) * box.height;
    this.tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
  }
}
