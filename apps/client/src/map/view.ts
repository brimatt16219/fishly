/**
 * How a map lies on the sea: how near it is, and how far it is turned. Its pixels are counted from
 * the middle of the sea, so that whatever stands still keeps its pixels while the map moves by
 * whole ones. `x` runs to the right and `z` down, as it is seen from above.
 */

/** A turn goes in so many steps, a whole number of them to each of the eight ways the camera rests at. */
export const TURNS = 64;

export interface Spot {
  x: number;
  z: number;
}

export interface Pixel {
  x: number;
  y: number;
}

export interface MapView {
  /** The pixel at its top left, counted from the middle of the sea. */
  left: number;
  top: number;
  width: number;
  height: number;
  /** Pixels to a metre. */
  scale: number;
  /** Steps the camera has gone round, 0 with north at the top. */
  turn: number;
}

/** The step nearest to an angle of the camera, in radians. */
export const turnStep = (yaw: number): number =>
  ((Math.round((yaw / (2 * Math.PI)) * TURNS) % TURNS) + TURNS) % TURNS;

/** The sine and cosine of a step, whole where they should be. */
export function turnOf(step: number): { sin: number; cos: number } {
  const angle = (step / TURNS) * 2 * Math.PI;
  const clean = (value: number): number => (Math.abs(value) < 1e-9 ? 0 : value);
  return { sin: clean(Math.sin(angle)), cos: clean(Math.cos(angle)) };
}

/** Where a spot is, in pixels and parts of them, from the middle of the sea. */
export function turnedSpot({ x, z }: Spot, scale: number, turn: number): Pixel {
  const { sin, cos } = turnOf(turn);
  return { x: (x * cos - z * sin) * scale, y: (x * sin + z * cos) * scale };
}

/** The pixel of a view that a spot is on, which may be outside it. */
export function onMap(view: MapView, spot: Spot): Pixel {
  const { x, y } = turnedSpot(spot, view.scale, view.turn);
  return { x: Math.floor(x) - view.left, y: Math.floor(y) - view.top };
}

/** The spot in the middle of a pixel of a view. */
export function spotAt({ left, top, scale, turn }: MapView, { x, y }: Pixel): Spot {
  const { sin, cos } = turnOf(turn);
  const [across, down] = [(x + left + 0.5) / scale, (y + top + 0.5) / scale];
  return { x: across * cos + down * sin, z: down * cos - across * sin };
}

/** The view of a size with a spot in its middle. */
export function viewOn(
  spot: Spot,
  { width, height, scale, turn }: Pick<MapView, 'width' | 'height' | 'scale' | 'turn'>,
): MapView {
  const { x, y } = turnedSpot(spot, scale, turn);
  return {
    left: Math.floor(x) - Math.floor(width / 2),
    top: Math.floor(y) - Math.floor(height / 2),
    width,
    height,
    scale,
    turn,
  };
}

/**
 * Something outside a view brought to its rim, `inset` pixels in, on the straight way from the
 * middle. What is inside stays where it is.
 */
export function toRim(
  { width, height }: Pick<MapView, 'width' | 'height'>,
  { x, y }: Pixel,
  inset: number,
): Pixel & { isOut: boolean } {
  const [midX, midY] = [Math.floor(width / 2), Math.floor(height / 2)];
  const [across, down] = [x - midX, y - midY];
  const over = Math.max(Math.abs(across) / (midX - inset), Math.abs(down) / (midY - inset));
  if (over <= 1) return { x, y, isOut: false };
  return { x: midX + Math.round(across / over), y: midY + Math.round(down / over), isOut: true };
}

/** Where the N stands on the rim of a view: straight north of its middle. */
export function northOn(view: MapView, inset: number): Pixel {
  const { sin, cos } = turnOf(view.turn);
  const far = view.width + view.height;
  const [midX, midY] = [Math.floor(view.width / 2), Math.floor(view.height / 2)];
  const { x, y } = toRim(view, { x: midX + sin * far, y: midY - cos * far }, inset);
  return { x, y };
}

/** The way something faces as a map shows it, in steps from down the screen round by the right. 0 faces +z. */
export const facingOn = (facing: number, turn: number, ways: number): number =>
  ((Math.round((facing / (2 * Math.PI) - turn / TURNS) * ways) % ways) + ways) % ways;
