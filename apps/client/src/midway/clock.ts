/**
 * The true time, in seconds. What the room says happened so long ago is kept
 * by this and not by the time of the last frame: the room tells of it before
 * the first one and while the page is busy building. Kept by the frames, moths
 * were drawn seconds behind where the room has them, out of reach of any net.
 */
export const clock = (): number => performance.now() / 1000;
