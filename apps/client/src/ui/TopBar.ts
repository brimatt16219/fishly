import type { Season, Weather } from '@fishly/content';
import type { Standing } from '@fishly/shared';
import { PEOPLE, SMILE } from './emotePictures';
import { drawnWith, GEAR_COLORS } from './gearIcons';
import {
  BAG,
  BOOK,
  CHART,
  CHAT,
  coin,
  GEAR,
  type IconLook,
  iconButton,
  NOTE,
  xpBar,
} from './icons';
import { PALETTE } from './palette';
import { paint, type Sprite } from './pixelArt';
import { rateThing } from './rarity';
import { TAB_PICTURES } from './tabPictures';
import { seasonIcon, weatherIcon } from './weatherIcons';

interface IconEntry {
  /** Its name, with nothing new behind it. */
  label: string;
  button: HTMLButtonElement;
  canvas: HTMLCanvasElement;
  icon: readonly string[];
  look: IconLook;
}

type IconName = 'bag' | 'book' | 'quests' | 'chart' | 'people' | 'chat' | 'emotes' | 'settings';

/** Names a button that shows only a picture, for a mouse held over it and for a screen reader. */
function nameButton(button: HTMLButtonElement, name: string): void {
  button.setAttribute('aria-label', name);
  button.title = name;
}

export interface TopBarActions {
  bag: () => void;
  book: () => void;
  quests: () => void;
  chart: () => void;
  people: () => void;
  chat: () => void;
  emotes: () => void;
  settings: () => void;
}

/**
 * Along the top of the screen: the player panel on the left, with name,
 * level, XP, coins, the bag, the rod and the time of day, and the icon
 * buttons for the bag, the book, quests, the sea chart, chat and settings on
 * the right. It only shows what the room has said; it decides nothing.
 */
export class TopBar {
  readonly element = document.createElement('div');
  private readonly left = document.createElement('div');
  private readonly right = document.createElement('div');
  private readonly panel = document.createElement('div');
  private readonly nameText = document.createElement('b');
  private readonly clockText = document.createElement('span');
  private readonly weatherCanvas = document.createElement('canvas');
  private readonly seasonCanvas = document.createElement('canvas');
  private readonly skyIcons: HTMLElement;
  private sky: { weather: Weather; season: Season } | undefined;
  private readonly levelText = document.createElement('span');
  private readonly xpCanvas = document.createElement('canvas');
  private readonly xpText = document.createElement('span');
  private readonly coinCanvas = document.createElement('canvas');
  private readonly coinsText = document.createElement('span');
  private readonly bagText = document.createElement('span');
  private readonly rodText = document.createElement('span');
  private readonly baitText = document.createElement('span');
  private readonly statusText = document.createElement('p');
  private readonly postMark = document.createElement('span');
  private readonly icons: Record<IconName, IconEntry>;
  private pixel = 3;
  private devicePixelRatio = 1;
  private xpShare = 0;
  private coins: number | undefined;
  private panelBottom = 0;

  constructor(actions: TopBarActions) {
    this.element.id = 'top';
    this.panel.id = 'player';
    this.panel.setAttribute('aria-label', 'You');
    this.nameText.className = 'name';
    this.clockText.className = 'clock';
    this.levelText.className = 'level';
    this.xpText.className = 'xp';
    this.bagText.className = 'bag-count';
    this.rodText.className = 'rod';
    this.baitText.className = 'bait';
    this.statusText.className = 'status';
    this.statusText.setAttribute('role', 'status');
    this.statusText.hidden = true;
    this.postMark.className = 'mail';
    this.postMark.setAttribute('role', 'img');
    this.postMark.append(document.createElement('canvas'));
    this.postMark.hidden = true;
    const line = (className: string, ...parts: HTMLElement[]): HTMLElement => {
      const element = document.createElement('div');
      element.className = className;
      element.append(...parts);
      return element;
    };
    this.skyIcons = line('sky', this.weatherCanvas, this.seasonCanvas);
    this.skyIcons.setAttribute('role', 'img');
    this.skyIcons.hidden = true;
    const money = line('money', this.coinCanvas, this.coinsText);
    this.panel.append(
      line('who', this.nameText, line('when', this.skyIcons, this.clockText, this.postMark)),
      line('standing', this.levelText, this.xpCanvas, this.xpText),
      line('things', money, this.bagText),
      line('gear', this.rodText, this.baitText),
      this.statusText,
    );

    const row = document.createElement('div');
    row.className = 'icons';
    const make = (label: string, icon: readonly string[], press: () => void): IconEntry => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'icon';
      nameButton(button, label);
      const canvas = document.createElement('canvas');
      button.append(canvas);
      button.addEventListener('click', press);
      row.append(button);
      return { label, button, canvas, icon, look: {} };
    };
    this.icons = {
      bag: make('Bag', BAG, actions.bag),
      book: make('Book', BOOK, actions.book),
      quests: make('Quests', NOTE, actions.quests),
      chart: make('Sea chart', CHART, actions.chart),
      people: make('People', PEOPLE, actions.people),
      chat: make('Chat', CHAT, actions.chat),
      emotes: make('Emotes', SMILE, actions.emotes),
      settings: make('Settings', GEAR, actions.settings),
    };
    // A phone has a button for them by the thumb.
    this.icons.emotes.button.classList.add('for-keys');
    this.left.className = 'left';
    this.left.append(this.panel);
    this.right.className = 'right';
    this.right.append(row);
    this.element.append(this.left, this.right);
    this.name('');
    this.standing(undefined);
    this.bag(undefined);
    this.rod('');
    new ResizeObserver(() => {
      this.panelBottom = this.panel.getBoundingClientRect().bottom;
    }).observe(this.panel);
  }

  /** Where the player panel ends, in CSS pixels down the screen. Measured when its size may have changed. */
  get bottom(): number {
    return this.panelBottom;
  }

  /** Puts a development tool under the player panel, or under the buttons. */
  addUnder(side: 'panel' | 'buttons', element: HTMLElement): void {
    (side === 'panel' ? this.left : this.right).append(element);
  }

  /** Puts something between the panel and the buttons, such as the guide's goal line. */
  addBetween(element: HTMLElement): void {
    this.element.insertBefore(element, this.right);
  }

  /** Every interface pixel is `pixel` screen pixels. Repaints the pictures. */
  setPixel(pixel: number, devicePixelRatio: number): void {
    this.pixel = pixel;
    this.devicePixelRatio = devicePixelRatio;
    for (const entry of Object.values(this.icons)) this.paintIcon(entry);
    this.paint(this.coinCanvas, coin());
    this.paint(this.xpCanvas, xpBar(this.xpShare));
    this.paintSky();
    this.paintPost();
  }

  name(name: string): void {
    this.nameText.textContent = name || 'Fishly';
  }

  clock(text: string): void {
    this.clockText.textContent = text;
  }

  /** Pictures of the weather and the season beside the time, or none while not connected. */
  weather(sky: { weather: Weather; season: Season; words: string } | undefined): void {
    this.sky = sky;
    this.skyIcons.hidden = !sky;
    this.skyIcons.title = sky?.words ?? '';
    this.skyIcons.setAttribute('aria-label', sky?.words ?? '');
    this.paintSky();
  }

  standing(standing: Standing | undefined): void {
    const level = standing?.level ?? 1;
    this.levelText.textContent = `Lv ${level}`;
    if (!standing) {
      this.xpText.textContent = '';
      this.xpShare = 0;
    } else if (standing.needed > 0) {
      this.xpText.textContent = `${standing.into.toLocaleString('en-GB')}/${standing.needed.toLocaleString('en-GB')} XP`;
      this.xpShare = standing.into / standing.needed;
    } else {
      this.xpText.textContent = 'XP full';
      this.xpShare = 1;
    }
    this.paint(this.xpCanvas, xpBar(this.xpShare));
  }

  /** Coins and how full the bag is; nothing until the room has sent the bag. */
  bag(bag: { count: number; capacity: number; coins: number } | undefined): void {
    this.coinsText.textContent = bag ? bag.coins.toLocaleString('en-GB') : '-';
    // Coins that went up hop and show bright for a moment.
    if (bag && this.coins !== undefined && bag.coins > this.coins) {
      this.coinsText.classList.remove('gain');
      void this.coinsText.offsetWidth;
      this.coinsText.classList.add('gain');
    }
    this.coins = bag?.coins;
    this.bagText.textContent = bag ? `Bag ${bag.count}/${bag.capacity}` : '';
    const full = bag !== undefined && bag.count >= bag.capacity;
    this.bagText.classList.toggle('full', full);
    this.setLook('bag', { warn: full });
  }

  /** An envelope beside the bag while letters wait, and what that means in words. */
  post(words: string | undefined): void {
    this.postMark.hidden = words === undefined;
    this.postMark.title = words ?? '';
    this.postMark.setAttribute('aria-label', words ?? '');
  }

  private paintPost(): void {
    const canvas = this.postMark.querySelector('canvas');
    if (!canvas) return;
    // Its own colours, at two thirds of the icons' size at most.
    const pixel = Math.max(1, Math.round((this.pixel * 2) / 3));
    paint(canvas, drawnWith(TAB_PICTURES.post, 'k'), GEAR_COLORS, pixel, this.devicePixelRatio);
  }

  /** The rod in hand, in the colour of its tier. */
  rod(name: string, rodId = ''): void {
    this.rodText.textContent = name;
    rateThing(this.rodText, 'rod', rodId);
  }

  /** The bait on the hook and how much of it is left, or nothing. */
  bait(name: string, count: number): void {
    this.baitText.textContent = name ? `${name} ${count}` : '';
  }

  /** A line about the connection, or nothing when all is well. */
  status(text: string | undefined): void {
    this.statusText.hidden = !text;
    this.statusText.textContent = text ?? '';
  }

  /** Lights a button while its screen is open, or marks something new behind it. */
  setLook(which: IconName, change: IconLook): void {
    const entry = this.icons[which];
    const look = { ...entry.look, ...change };
    if (
      look.open === entry.look.open &&
      look.alert === entry.look.alert &&
      look.warn === entry.look.warn
    ) {
      return;
    }
    entry.look = look;
    entry.button.setAttribute('aria-expanded', String(Boolean(look.open)));
    // The mark for something new is told in words too. Chat's say how many lines.
    if (which !== 'chat') {
      nameButton(entry.button, look.alert ? `${entry.label}, new` : entry.label);
    }
    this.paintIcon(entry);
  }

  /** How many unread chat lines wait, shown as a mark and in the button's name. */
  unread(count: number): void {
    const { button, label } = this.icons.chat;
    nameButton(button, count > 0 ? `${label}, ${count} new` : label);
    this.setLook('chat', { alert: count > 0 });
  }

  private paintSky(): void {
    if (!this.sky) return;
    this.paint(this.weatherCanvas, weatherIcon(this.sky.weather));
    this.paint(this.seasonCanvas, seasonIcon(this.sky.season));
  }

  private paintIcon(entry: IconEntry): void {
    this.paint(entry.canvas, iconButton(entry.icon, entry.look));
  }

  private paint(canvas: HTMLCanvasElement, sprite: Sprite): void {
    paint(canvas, sprite, PALETTE, this.pixel, this.devicePixelRatio);
  }
}
