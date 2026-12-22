/**
 * The outline an aura is drawn round: for each column of pixels, the fish's
 * top and bottom rows. A column with nothing in it has its top below its
 * bottom. Rows count downward, as in a picture.
 */
export interface AuraBody {
  /** First and last columns with fish in them. */
  left: number;
  right: number;
  top: Int16Array;
  bottom: Int16Array;
  /** Which way it faces: -1 for left, 1 for right. */
  nose: -1 | 1;
}

export function insideBody(body: AuraBody, x: number, y: number): boolean {
  return y >= (body.top[x] ?? 1) && y <= (body.bottom[x] ?? 0);
}

function emptyBody(width: number, nose: -1 | 1): AuraBody {
  return {
    left: width,
    right: -1,
    top: new Int16Array(width).fill(1),
    bottom: new Int16Array(width),
    nose,
  };
}

/**
 * The outline of a finished portrait, moved by `dx, dy` into a picture
 * `width` across. Nothing if the portrait is empty. Portraits face left.
 */
export function bodyOfSprite(
  sprite: { data: ArrayLike<number>; width: number; height: number },
  width: number,
  dx: number,
  dy: number,
): AuraBody | undefined {
  const body = emptyBody(width, -1);
  for (let x = 0; x < sprite.width; x++) {
    let top = -1;
    let bottom = -1;
    for (let y = 0; y < sprite.height; y++) {
      if ((sprite.data[(y * sprite.width + x) * 4 + 3] ?? 0) === 0) continue;
      if (top < 0) top = y;
      bottom = y;
    }
    const column = x + dx;
    if (top < 0 || column < 0 || column >= width) continue;
    body.top[column] = top + dy;
    body.bottom[column] = bottom + dy;
    body.left = Math.min(body.left, column);
    body.right = Math.max(body.right, column);
  }
  return body.right >= body.left ? body : undefined;
}

/**
 * The outline of a fish held up in the world, seen from its side with its
 * middle at the picture's. `length` and the heights are in pixels;
 * `heightAt` gives the body's height above and below its centre line at a
 * share of its length, from 0 at the nose to 1 at the tip of the tail.
 */
export function bodyOfFish(
  width: number,
  height: number,
  length: number,
  heightAt: (t: number) => { top: number; bottom: number },
): AuraBody {
  const body = emptyBody(width, 1);
  const long = Math.min(width - 2, Math.max(3, Math.round(length)));
  body.left = Math.floor((width - long) / 2);
  body.right = body.left + long - 1;
  const middle = Math.floor(height / 2);
  for (let i = 0; i < long; i++) {
    const { top, bottom } = heightAt(1 - i / (long - 1));
    body.top[body.left + i] = middle - Math.round(top);
    body.bottom[body.left + i] = middle + Math.round(bottom);
  }
  return body;
}
