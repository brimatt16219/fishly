import './access.css';

/** How long an element is quiet before it is read out, in milliseconds: a card is filled in several steps. */
const SETTLES = 150;

/**
 * Reads out, for a screen reader, what comes up over the picture and goes
 * again by itself: notes, banners and the card of a catch. They are shown and
 * hidden, which a screen reader does not notice, so their words are copied
 * into one quiet region that it listens to. Nothing interrupts what it says.
 */
export class Announcer {
  readonly element = document.createElement('div');

  constructor(watched: readonly HTMLElement[]) {
    this.element.className = 'only-heard';
    this.element.setAttribute('role', 'status');
    this.element.setAttribute('aria-live', 'polite');
    for (const one of watched) this.watch(one);
  }

  private watch(one: HTMLElement): void {
    let said = '';
    let timer: ReturnType<typeof setTimeout> | undefined;
    const look = (): void => {
      const words = one.hidden ? '' : wordsIn(one);
      if (words === said) return;
      // A line that was added to a card is said alone.
      const added = said !== '' && words.startsWith(said) ? words.slice(said.length + 1) : words;
      said = words;
      if (added.trim() !== '') this.say(added.trim());
    };
    new MutationObserver(() => {
      // What was hidden and comes again with the same words is said again.
      if (one.hidden) said = '';
      clearTimeout(timer);
      timer = setTimeout(look, SETTLES);
    }).observe(one, {
      attributes: true,
      attributeFilter: ['hidden'],
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  private say(words: string): void {
    const line = document.createElement('p');
    line.textContent = words;
    this.element.append(line);
    while (this.element.childElementCount > 4) this.element.firstElementChild?.remove();
  }
}

/** The words of each part that shows, with a stop between them. */
function wordsIn(element: HTMLElement): string {
  const parts = element.childElementCount === 0 ? [element] : [...element.children];
  return parts
    .filter((part) => !(part instanceof HTMLElement && part.hidden))
    .map((part) =>
      (part.textContent ?? '')
        .replaceAll('✦', '')
        .replaceAll('\n', '. ')
        .trim()
        .replace(/(?<!\.)\.$/, ''),
    )
    .filter((words) => words !== '')
    .join('. ');
}
