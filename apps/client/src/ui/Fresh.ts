/**
 * What has come to the player since they last looked, for a mark on it. It is
 * kept for the visit only: what there is on joining counts as seen.
 */
export class Fresh<Part extends string> {
  private readonly seen = new Map<Part, Set<string>>();

  /** What there is of one part now. The first time all of it is known already. */
  hear(part: Part, ids: readonly string[]): void {
    if (!this.seen.has(part)) this.seen.set(part, new Set(ids));
  }

  has(part: Part, id: string): boolean {
    return this.seen.get(part)?.has(id) === false;
  }

  /** The player has had a part before them, and has now turned from it. */
  looked(part: Part, ids: readonly string[]): void {
    this.seen.set(part, new Set(ids));
  }
}
