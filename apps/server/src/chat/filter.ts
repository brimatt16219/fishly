import {
  englishDataset,
  englishRecommendedTransformers,
  fixedCharCensorStrategy,
  RegExpMatcher,
  TextCensor,
} from 'obscenity';

/**
 * The word filter for chat and display names: one list, so a name cannot
 * say what chat may not.
 */
export const wordFilter = new RegExpMatcher({
  ...englishDataset.build(),
  ...englishRecommendedTransformers,
});

const censor = new TextCensor().setStrategy(fixedCharCensorStrategy('#'));

/** What the filter makes of a message: the text to show, or why it is stopped. */
export type Screened = { text: string } | { problem: 'link' | 'contact' };

/** Web addresses, written out or with "dot" for the dot. */
const LINK = [
  /\b(?:https?|ftp):\/\//i,
  /\bwww\s*(?:\.|\bdot\b)/i,
  // A dot in a sentence has a space after it; a dot in an address does not.
  /\b[a-z0-9-]+(?:\.|\s*(?:\(dot\)|\[dot\]|\bdot\b)\s*)(?:com|net|org|gg|io|co|me|ly|tv|xyz|app|dev|link|info|biz|online|site|live|uk|us|ca|au|de|fr|ru|cn)\b/i,
];

/** Email addresses, phone numbers and street addresses. */
const CONTACT = [
  /[^\s@]+@[^\s@]+\.[a-z]{2,}/i,
  /\b\w+\s*(?:\(at\)|\[at\])\s*\w+\s*(?:\.|\(dot\)|\[dot\]|\bdot\b)\s*[a-z]{2,}/i,
  // Seven or more digits, however they are spaced or split.
  /(?:\d[\s\-.()/+]*){7,}/,
  // A house number, up to three words, and a kind of street.
  /\b\d{1,5}\s+(?:[a-z]+\s+){0,3}(?:street|st|avenue|ave|road|rd|lane|ln|drive|dr|boulevard|blvd|court|ct|crescent|terrace|highway|hwy)\b\.?/i,
];

/**
 * Checks a message before anyone sees it. A link or contact detail stops the
 * whole message; a rude word is shown as #, the rest is sent.
 */
export function screenChat(text: string): Screened {
  if (LINK.some((pattern) => pattern.test(text))) return { problem: 'link' };
  if (CONTACT.some((pattern) => pattern.test(text))) return { problem: 'contact' };
  return { text: censor.applyTo(text, wordFilter.getAllMatches(text)) };
}
