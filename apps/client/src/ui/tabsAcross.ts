/** How many to a row, so that the rows are as even as can be. */
export function tabsAcross(count: number, most: number): number {
  return Math.ceil(count / Math.ceil(count / most));
}
