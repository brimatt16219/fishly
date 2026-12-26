/**
 * Where crates of looks are shut by law. The host before us says which country a
 * request comes from; here it becomes a yes or a no at once, which lasts as long as the
 * page. The country itself is neither saved nor printed.
 */

/**
 * What a public server goes by until `FISHLY_NO_CRATES_IN` says otherwise: Belgium and
 * the Netherlands, which have acted against such boxes in games. A lawyer has the last word.
 */
export const CAREFUL = 'BE,NL';

/** "BE, NL" as a list. Anything that is not two letters is left out. */
export const readCountries = (value: string | undefined): string[] =>
  (value ?? '')
    .split(',')
    .map((one) => one.trim().toUpperCase())
    .filter((one) => /^[A-Z]{2}$/.test(one));

/** Whether crates are shut to whoever asks. With a list, a country nobody can tell counts as one on it. */
export function shutsCrates(list: readonly string[], headers: Pick<Headers, 'get'>): boolean {
  if (list.length === 0) return false;
  const country = headers.get('x-vercel-ip-country')?.trim().toUpperCase();
  return !country || list.includes(country);
}
