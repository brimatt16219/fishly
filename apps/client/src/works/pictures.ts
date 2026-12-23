import { CREAM, DARK, GOLD, MUTED, NAVY, SHADE } from '../ui/palette';
import { blank, disc, fill, overlay, type Sprite } from '../ui/pixelArt';

/** A line of whole pixels from one place to another, `wide` across. */
function line(
  target: Sprite,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  colour: number,
  wide = 1,
): void {
  const steps = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
  const back = Math.floor((wide - 1) / 2);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    fill(target, x - back, y - back, wide, wide, colour);
  }
}

const DIAL = 45;

/** A clock's face with its hands at an hour of the day, minutes and all. */
export function dialPicture(hour: number): Sprite {
  const face = overlay(disc(DIAL, GOLD, DARK), disc(DIAL - 6, CREAM, DARK), 3, 3);
  const middle = (DIAL - 1) / 2;
  const at = (turn: number, far: number): [number, number] => [
    middle + Math.sin(turn * Math.PI * 2) * far,
    middle - Math.cos(turn * Math.PI * 2) * far,
  ];
  for (let i = 0; i < 12; i++) {
    const [x, y] = at(i / 12, 16);
    const wide = i % 3 === 0 ? 3 : 1;
    fill(
      face,
      Math.round(x) - (wide - 1) / 2,
      Math.round(y) - (wide - 1) / 2,
      wide,
      wide,
      i % 3 === 0 ? NAVY : MUTED,
    );
  }
  line(face, middle, middle, ...at((hour % 12) / 12, 9), NAVY, 3);
  line(face, middle, middle, ...at(hour % 1, 14), DARK, 1);
  return overlay(face, disc(5, GOLD, DARK), middle - 2, middle - 2);
}

const WIDE = 84;
const HIGH = 33;
const ARM = 32;

/** The scales as they lean, from -1 with the stone down to 1 with the fish down. Every place of the beam is drawn, never turned. */
export function scalesPicture(lean: number, hasFish: boolean): Sprite {
  const picture = blank(WIDE, HIGH);
  const middle = WIDE / 2;
  const drop = Math.round(lean * 6);
  const pivot = 9;
  // The post and its foot.
  fill(picture, middle - 1, pivot, 3, HIGH - pivot - 3, SHADE);
  fill(picture, middle - 9, HIGH - 3, 19, 3, SHADE);
  // The fish are at the left, as on the rock, and the stone at the right.
  for (const [side, down] of [
    [-1, drop],
    [1, -drop],
  ] as const) {
    const x = middle + side * ARM;
    const y = pivot + down;
    line(picture, middle, pivot, x, y, GOLD, 2);
    line(picture, x, y, x - 8, y + 14, MUTED);
    line(picture, x, y, x + 8, y + 14, MUTED);
    if (side > 0) overlay(picture, disc(11, MUTED, DARK), x - 5, y + 5);
    else if (hasFish) {
      overlay(picture, disc(7, CREAM, DARK), x - 6, y + 9);
      overlay(picture, disc(7, GOLD, DARK), x, y + 9);
      overlay(picture, disc(7, SHADE, DARK), x - 3, y + 6);
    }
    fill(picture, x - 10, y + 14, 21, 2, CREAM);
    fill(picture, x - 7, y + 16, 15, 1, SHADE);
  }
  // The tongue, straight up when all is level.
  line(picture, middle, pivot, middle + Math.round(lean * 5), 1, lean === 0 ? CREAM : GOLD, 2);
  return overlay(picture, disc(5, GOLD, DARK), middle - 2, pivot - 2);
}
