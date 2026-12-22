import { bodyOfSprite } from './body';
import { type Aura, AuraPainter, composeAura } from './painter';

/** An aura moves this many times a second, as the game's sparks do. */
export const AURA_STEPS = 12;
/** Pixels added round a portrait to make room for its aura. */
const ROOM_ACROSS = 16;
const ROOM_ABOVE = 20;
const ROOM_BELOW = 10;
const WIDTH = 128 + ROOM_ACROSS * 2;
const HEIGHT = 80 + ROOM_ABOVE + ROOM_BELOW;

/** A fish's portrait inside its aura, for the catch card and the book. */
export class AuraPicture {
  readonly width = WIDTH;
  readonly height = HEIGHT;
  private readonly painter = new AuraPainter(WIDTH, HEIGHT);
  private drawn = -1;
  private last: ImageData | undefined;

  constructor(private readonly aura: Aura) {}

  /** The picture at a moment, or the last one if nothing has moved since. */
  draw(portrait: ImageData, seconds: number, calm = false): ImageData | undefined {
    const step = Math.floor(seconds * AURA_STEPS);
    if (this.last && step === this.drawn) return this.last;
    const body = bodyOfSprite(portrait, WIDTH, ROOM_ACROSS, ROOM_ABOVE);
    if (!body) return undefined;
    this.drawn = step;
    this.painter.paint(this.aura, body, step, calm);
    this.last = new ImageData(
      composeAura(this.painter, portrait, ROOM_ACROSS, ROOM_ABOVE),
      WIDTH,
      HEIGHT,
    );
    return this.last;
  }
}
