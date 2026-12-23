/** Lower-case words joined by hyphens, such as `pier-darter`. */
export const ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
/** The characters the pixel font can draw: letters, digits and keyboard marks. */
export const DRAWABLE = /^[ -~]+$/;
export const MOST_COLOR = 0xffffff;

/** Collects problems for one entry, so each message starts with its name. */
export class Entry {
  private readonly where: string;
  private readonly problems: string[];

  constructor(where: string, problems: string[]) {
    this.where = where;
    this.problems = problems;
  }

  fail(message: string): void {
    this.problems.push(`${this.where}: ${message}`);
  }

  /** A number from `least` to `most`, both allowed. */
  range(label: string, value: number, least: number, most: number): boolean {
    if (Number.isFinite(value) && value >= least && value <= most) return true;
    this.fail(`${label} is ${show(value)} but must be from ${least} to ${most}.`);
    return false;
  }

  whole(label: string, value: number, least: number, most: number): boolean {
    if (Number.isInteger(value) && value >= least && value <= most) return true;
    this.fail(`${label} is ${show(value)} but must be a whole number from ${least} to ${most}.`);
    return false;
  }

  oneOf(label: string, value: unknown, allowed: readonly string[]): boolean {
    if (typeof value === 'string' && allowed.includes(value)) return true;
    this.fail(`${label} is ${show(value)} but must be one of: ${allowed.join(', ')}.`);
    return false;
  }

  id(label: string, value: unknown): boolean {
    if (typeof value === 'string' && ID.test(value)) return true;
    this.fail(
      `${label} is ${show(value)} but must be lower-case words joined by hyphens, such as "pier-darter".`,
    );
    return false;
  }

  text(label: string, value: unknown, longest: number): boolean {
    if (typeof value !== 'string' || value.trim() === '') {
      this.fail(`${label} is empty.`);
      return false;
    }
    if (value !== value.trim()) {
      this.fail(`${label} starts or ends with a space.`);
      return false;
    }
    if (!DRAWABLE.test(value)) {
      this.fail(`${label} has a character the pixel font cannot draw: ${show(value)}.`);
      return false;
    }
    if (value.length > longest) {
      this.fail(`${label} is ${value.length} characters but the most is ${longest}.`);
      return false;
    }
    return true;
  }

  color(label: string, value: number): void {
    if (Number.isInteger(value) && value >= 0 && value <= MOST_COLOR) return;
    this.fail(`${label} is ${show(value)} but must be a colour from 0x000000 to 0xffffff.`);
  }

  /** A list with no entry twice, each from `allowed`. */
  choices(label: string, values: readonly string[], allowed: readonly string[]): boolean {
    let sound = true;
    for (const value of values) sound = this.oneOf(`${label} entry`, value, allowed) && sound;
    const twice = repeated(values);
    if (twice !== undefined) {
      this.fail(`${label} lists ${show(twice)} twice.`);
      sound = false;
    }
    return sound;
  }
}

export function show(value: unknown): string {
  return typeof value === 'string' ? `"${value}"` : String(value);
}

/** The first entry that appears more than once, if any. */
export function repeated<T>(values: readonly T[]): T | undefined {
  const seen = new Set<T>();
  for (const value of values) {
    if (seen.has(value)) return value;
    seen.add(value);
  }
  return undefined;
}
