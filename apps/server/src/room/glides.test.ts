import { CONTENT } from '@fishly/content/secret';
import { type GlideMessage, glidePaths, ROOM } from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';

const { glides: GLIDES } = CONTENT;
const paths = glidePaths(GLIDES);
const [first, second] = GLIDES.courses;
if (!first || !second) throw new Error('There are no ways down');

const game = new TestPages();
beforeAll(() => game.open(), 30_000);
afterAll(() => game.close());
let open: Page[] = [];
afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all(open.map((page) => page.leave()));
  open = [];
});

let made = 0;
async function come(): Promise<Page> {
  const key = `glides-${++made}`;
  await game.player(key, `Glider${made}`);
  const page = await game.join(key);
  open.push(page);
  return page;
}

const stateOf = (page: Page) => page.server.state.players.get(page.id);
const pose = (page: Page) => stateOf(page)?.pose;
const onBoard = (page: Page, course = first) => page.stand(course.from[0], course.from[2]);
const fly = (page: Page, course = first) => {
  page.room.send(ROOM.glide, { type: 'fly', course: course.id });
};
const refused = async (page: Page, course = first) =>
  (
    await page.ask<Extract<GlideMessage, { type: 'refused' }>>(
      ROOM.glide,
      { type: 'fly', course: course.id },
      'refused',
    )
  ).problem;

/** Has the room's clock for gliders jump on by so many seconds. */
function later(page: Page, seconds: number): void {
  const { glides } = page.server as unknown as { glides: { host: { now(): number } } };
  vi.spyOn(glides.host, 'now').mockImplementation(() => performance.now() + seconds * 1000);
}

describe('gliding', () => {
  it('goes from the board to the mat, is seen on the way, and is kept once', async () => {
    const page = await come();
    onBoard(page);
    fly(page);
    await until(() => pose(page) === `glide:${first.id}`);
    // For every rule they are down already; what is seen is on its way.
    expect(page.seat.placed).toMatchObject({ x: first.to[0], z: first.to[2] });
    const path = paths.get(first.id);
    if (!path) throw new Error('No path');
    later(page, path.seconds / 2);
    const half = path.at(path.seconds / 2);
    await until(
      () => Math.hypot((stateOf(page)?.x ?? 0) - half.x, (stateOf(page)?.z ?? 0) - half.z) < 4,
    );
    later(page, path.seconds);
    await until(() => pose(page) === '');
    expect(stateOf(page)?.x).toBeCloseTo(first.to[0], 1);
    await until(() => page.last<{ now?: string }>(ROOM.glide, 'been')?.now === first.id);
    expect(page.last<GlideMessage>(ROOM.glide, 'been')).toEqual({
      type: 'been',
      courses: [first.id],
      now: first.id,
    });
    await page.leave();
    open = [];
    const again = await game.join(`glides-${made}`);
    open.push(again);
    await until(() => again.count(ROOM.glide, 'been') > 0);
    expect(again.last<GlideMessage>(ROOM.glide, 'been')).toMatchObject({ courses: [first.id] });
  });

  it('is for those who stand at that board, with no line out and no trade on', async () => {
    const page = await come();
    expect(await refused(page)).toBe('away');
    onBoard(page);
    expect(await refused(page, second)).toBe('away');
    vi.spyOn(page.seat.host, 'busy', 'get').mockReturnValue(true);
    expect(await refused(page)).toBe('busy');
    vi.restoreAllMocks();
    const { trades, bosses } = page.server as unknown as {
      trades: { isTrading(): boolean };
      bosses: { isUp(): boolean; isHeld(): boolean };
    };
    vi.spyOn(trades, 'isTrading').mockReturnValue(true);
    expect(await refused(page)).toBe('busy');
    vi.restoreAllMocks();
    vi.spyOn(bosses, 'isUp').mockReturnValue(true);
    expect(await refused(page)).toBe('fight');
    vi.restoreAllMocks();
    vi.spyOn(bosses, 'isHeld').mockReturnValue(true);
    expect(await refused(page)).toBe('fight');
    expect(pose(page)).toBe('');
  });

  it('hears nothing from the air but talk, and no step', async () => {
    const page = await come();
    onBoard(page);
    fly(page);
    await until(() => pose(page) === `glide:${first.id}`);
    page.room.send(ROOM.act, { type: 'emote', id: 'wave' });
    page.room.send(ROOM.act, { type: 'stop' });
    page.room.send(ROOM.move, { x: first.from[0], z: first.from[2], facing: 0 });
    page.room.send(ROOM.fishing, { type: 'cast', x: 0, z: 0, facing: 0, power: 0.5 });
    // One that is heard, to know that the others were passed over.
    page.room.send(ROOM.clock, { glides: 2 });
    await until(() => page.last<{ courses: string[] }>(ROOM.glide, 'been')?.courses.length === 2);
    expect(pose(page)).toBe(`glide:${first.id}`);
    expect(page.seat.placed.x).toBe(first.to[0]);
    expect(page.seat.host.busy).toBe(false);
  });

  it('leaves whoever drops the connection standing on the mat, and does not count that ride', async () => {
    const page = await come();
    onBoard(page);
    fly(page);
    await until(() => pose(page) === `glide:${first.id}`);
    const { glides } = page.server as unknown as { glides: { dropped(seat: object): void } };
    glides.dropped(page.seat);
    expect(pose(page)).toBe('');
    expect(stateOf(page)).toMatchObject({ x: first.to[0], z: first.to[2] });
    expect(page.last<{ courses: string[] }>(ROOM.glide, 'been')?.courses).toEqual([]);
  });

  it('stops for whoever is put somewhere else', async () => {
    const page = await come();
    onBoard(page);
    fly(page);
    await until(() => pose(page) === `glide:${first.id}`);
    const room = page.server as unknown as {
      putAshore(seat: object, spot: { x: number; z: number }): void;
    };
    room.putAshore(page.seat, { x: 0, z: 0 });
    expect(pose(page)).toBe('');
    expect(stateOf(page)).toMatchObject({ x: 0, z: 0 });
  });

  it('brings the gliders that so many ways earn, and lets them be put on at a board', async () => {
    const page = await come();
    const look = { ...JSON.parse(stateOf(page)?.look ?? '{}'), glider: 'patchwork' };
    page.seat.standIn = false;
    const put = (part: object) => page.room.send(ROOM.look, { ...look, ...part });
    const worn = () => JSON.parse(stateOf(page)?.look ?? '{}').glider;
    onBoard(page);
    put({});
    page.room.send(ROOM.clock, { glides: GLIDES.courses.length });
    await until(() => page.last<{ courses: string[] }>(ROOM.glide, 'been')?.courses.length === 7);
    expect(worn()).toBe('sheet');
    put({});
    await until(() => worn() === 'patchwork');
    // Away from every board, and from a wardrobe, it stays as it is.
    page.stand(first.from[0] + 6, first.from[2]);
    put({ glider: 'sheet' });
    page.room.send(ROOM.clock, { glides: 1 });
    await until(() => page.last<{ courses: string[] }>(ROOM.glide, 'been')?.courses.length === 1);
    expect(worn()).toBe('patchwork');
  });
});
