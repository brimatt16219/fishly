/**
 * One thing after another. What a page asks for is often a look at the database
 * and then a change that goes by what was seen: asked for many times at
 * once, each would see how things stood before any of the others.
 */
export class Turns {
  private last: Promise<void> = Promise.resolve();

  /** Waits for those before it, and gives what to call when its own turn is over. */
  async next(): Promise<() => void> {
    const before = this.last;
    let over = (): void => {};
    this.last = new Promise((resolve) => {
      over = resolve;
    });
    await before;
    return over;
  }
}
