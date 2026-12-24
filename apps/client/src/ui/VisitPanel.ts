import { type AquariumRules, FISH, TITLES } from '@fishly/content';
import type { HallListing, HallProblem, HallRequest, HallView } from '@fishly/shared';
import { titleWords } from '@fishly/shared';
import { crestPicture } from './crestPicture';
import type { Kept } from './GameWindow';
import { dayWords, HALL_PROBLEMS } from './hallWords';
import { type ListPage, ListPanel, type Row } from './ListPanel';
import { stickerPicture } from './stickers';

/** As long as a player's name can be. */
const LONGEST_NAME = 20;

/**
 * Other players' aquariums, in two modes: at the doors, the halls open to
 * visitors; and at a hall's guest book, who has called there and, for a
 * visitor, the stickers to leave one from.
 */
export class VisitPanel extends ListPanel {
  private mode: 'halls' | 'book' = 'halls';
  private halls: readonly HallListing[] | undefined;
  /** The name last looked for, if any. */
  private searched: string | undefined;
  private hall: HallView | undefined;
  private readonly search = document.createElement('input');

  constructor(
    private readonly rules: AquariumRules,
    private readonly request: (request: HallRequest) => void,
  ) {
    super('visits');
    this.search.type = 'text';
    this.search.maxLength = LONGEST_NAME;
    this.search.placeholder = 'Name of a player or guild';
    this.search.setAttribute('aria-label', 'Name of a player or guild');
    this.search.autocomplete = 'off';
    this.search.spellcheck = false;
    this.search.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') this.look();
    });
  }

  protected override get page(): string {
    return this.mode;
  }

  protected override get purse(): number {
    return 0;
  }

  /** At the doors: asks the room which halls are open, or for one player's. */
  openHalls(name = ''): void {
    this.mode = 'halls';
    this.halls = undefined;
    this.search.value = name;
    this.show();
    this.look();
  }

  openBook(): void {
    this.mode = 'book';
    this.show();
  }

  /** The hall the player is in, as the room last gave it. Going in or out shuts the panel. */
  update(hall: HallView | undefined): void {
    const moved = hall?.key !== this.hall?.key;
    this.hall = hall;
    if (moved) this.close();
    else this.refresh();
  }

  list(halls: readonly HallListing[], name: string | undefined): void {
    this.halls = halls;
    this.searched = name;
    this.refresh();
  }

  refused(problem: HallProblem): void {
    this.say(HALL_PROBLEMS[problem]);
  }

  protected override render(): void {
    const typing = document.activeElement === this.search;
    super.render();
    if (typing && this.search.isConnected) this.search.focus({ preventScroll: true });
  }

  protected override get kept(): Kept {
    return { line: true, ...(this.mode === 'halls' && { pinned: 'max(52px, 2.4em)' }) };
  }

  protected override draw(): ListPage {
    return this.mode === 'book' ? this.drawBook() : this.drawHalls();
  }

  private look(): void {
    const name = this.search.value.trim();
    this.note = '';
    this.request(name ? { type: 'halls', name } : { type: 'halls' });
  }

  private drawHalls(): ListPage {
    const bar = document.createElement('div');
    bar.className = 'search';
    bar.append(
      this.search,
      this.button('Find', () => this.look()),
    );
    const { halls, searched } = this;
    const none =
      searched === undefined
        ? 'No aquarium is open just now.'
        : `No open aquarium of a player or guild whose name starts with "${searched}".`;
    return {
      title: 'Visit an aquarium',
      line: halls && `${halls.length} open`,
      pinned: bar,
      sides: 1,
      body: !halls
        ? [this.text('Looking...')]
        : halls.length === 0
          ? [this.text(none)]
          : halls.map(({ ref, owner, fish, here, guild }): Row => {
              const go = this.button('Visit', () => this.request({ type: 'visit', ref }));
              go.setAttribute('aria-label', `Visit ${owner}`);
              return {
                key: ref,
                picture: guild && crestPicture(guild.crest),
                name: guild ? `Hall of ${owner}` : owner,
                details: [
                  `${fish} fish${here ? ', here now' : ''}`,
                  ...(guild ? [`Of the guild [${guild.tag}]`] : []),
                ],
                buttons: [go],
              };
            }),
    };
  }

  private drawBook(): ListPage {
    const { hall } = this;
    if (!hall) return { title: 'Guest book', body: [] };
    const { title, species, best } = hall.about;
    const worn = title && titleWords(title, { fish: FISH, titles: TITLES });
    const rarest = FISH.find((entry) => entry.id === best)?.name;
    const body: (Row | HTMLElement)[] = [
      this.text(`${hall.owner}${worn ? `, ${worn}` : ''}${rarest ? `. Rarest: ${rarest}` : ''}`),
    ];
    if (hall.maySign) {
      const choices = document.createElement('div');
      choices.className = 'cells stickers';
      for (const { id, name } of this.rules.guestBook.stickers) {
        const button = this.button('', () => this.request({ type: 'sign', sticker: id }));
        button.className = 'sticker';
        button.append(this.iconPicture(stickerPicture(id)) ?? name);
        button.setAttribute('aria-label', `Leave the ${name} sticker`);
        choices.append(button);
      }
      body.push(this.group('Leave a sticker'), choices);
    }
    body.push(this.group('Visitors'));
    if (hall.guests.length === 0) {
      body.push(this.text(hall.mine ? 'Nobody has called yet.' : 'You are the first to call.'));
    }
    for (const [i, { name, sticker, day }] of hall.guests.entries()) {
      body.push({
        key: `${i}`,
        picture: this.iconPicture(stickerPicture(sticker)),
        name,
        details: [dayWords(day)],
      });
    }
    return {
      title: 'Guest book',
      lines: 2,
      line: `Book: ${species} of ${FISH.length} species`,
      body,
    };
  }
}
