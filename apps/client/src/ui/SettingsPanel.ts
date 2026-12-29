import type { Privacy } from '@fishly/shared';
import { GameWindow, type Kept } from './GameWindow';
import {
  type Air,
  type ArrowKeys,
  type ChatNews,
  type FirstLandingChoice,
  type MinimapChoice,
  type OthersFireworks,
  type OthersSparks,
  type Reeling,
  type Settings,
  type SightingChoice,
  type StickSide,
  type TextSize,
  VOLUME_TOP,
  VOLUMES,
  type VolumeName,
} from './settings';

/** Quality as the Settings screen offers it: automatic, or a level the player picks. */
export type QualityChoice = 'auto' | 'low' | 'medium' | 'high';

export interface SettingsActions {
  /** A setting changed; the game applies it and keeps it. */
  changed: (settings: Settings) => void;
  quality: (choice: QualityChoice) => void;
  /** The player's aquarium opens to visitors, or shuts. The room keeps it. */
  doors: (open: boolean) => void;
  /** Who may ask the player things, join them and see them. The room keeps it. */
  privacy: (privacy: Privacy) => void;
  /** Writes a note to whoever makes the game. */
  note: () => void;
  rules: () => void;
  /** The list of what each key does, where each may be changed. */
  keys: () => void;
  /** "I am stuck": the room puts the player back at a landing. */
  stuck: () => void;
}

interface Choice<T> {
  value: T;
  label: string;
}

const TEXT_CHOICES: Choice<TextSize>[] = [
  { value: 1, label: 'Normal' },
  { value: 2, label: 'Large' },
  { value: 3, label: 'Largest' },
];
const QUALITY_CHOICES: Choice<QualityChoice>[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];
const REEL_CHOICES: Choice<Reeling>[] = [
  { value: 'hold', label: 'Hold' },
  { value: 'toggle', label: 'Tap on, tap off' },
];
const SPARK_CHOICES: Choice<OthersSparks>[] = [
  { value: 'all', label: 'All' },
  { value: 'few', label: 'Few' },
  { value: 'none', label: 'None' },
];
const AIR_CHOICES: Choice<Air>[] = [
  { value: 'all', label: 'All' },
  { value: 'few', label: 'Few' },
  { value: 'none', label: 'None' },
];
const FIREWORK_CHOICES: Choice<OthersFireworks>[] = [
  { value: 'all', label: 'All' },
  { value: 'dim', label: 'Dim' },
  { value: 'none', label: 'None' },
];
const BAR_CHOICES: Choice<boolean>[] = [
  { value: true, label: 'As the rod' },
  { value: false, label: 'Plain' },
];
const VOLUME_LABELS: Record<VolumeName, string> = {
  master: 'Volume',
  effects: 'Effects',
  ambience: 'Island',
  others: 'Others',
};

const FLASH_CHOICES: Choice<boolean>[] = [
  { value: false, label: 'All of it' },
  { value: true, label: 'Calm' },
];
/** What Calm does, under its row. Every use of `lessFlashing` has to be in it. */
const CALM_WORDS =
  'Calm: nothing flashes or shakes, not even lightning. Auras move slowly, the bite mark stays lit instead of blinking, and ornaments on the reel bar hold still.';

const CAPTION_WORDS =
  'Sounds in words: what a sound tells you stands at the edge of the picture as well, with an arrow to where it came from.';

const ARROW_CHOICES: Choice<ArrowKeys>[] = [
  { value: 'view', label: 'Turn the view' },
  { value: 'walk', label: 'Walk' },
];

const STICK_CHOICES: Choice<StickSide>[] = [
  { value: 'left', label: 'On the left' },
  { value: 'right', label: 'On the right' },
];

const HELM_CHOICES: Choice<boolean>[] = [
  { value: true, label: 'Wide' },
  { value: false, label: 'As ashore' },
];

const LANDING_CHOICES: Choice<FirstLandingChoice>[] = [
  { value: 'glide', label: 'Flies over' },
  { value: 'still', label: 'One look' },
  { value: 'name', label: 'Stays put' },
];

const SIGHTING_CHOICES: Choice<SightingChoice>[] = [
  { value: 'all', label: 'All of them' },
  { value: 'near', label: 'Near me' },
  { value: 'none', label: 'None' },
];

const CHAT_NEWS_CHOICES: Choice<ChatNews>[] = [
  { value: 'talk', label: 'In the talk' },
  { value: 'apart', label: 'Its own tab' },
];

const MINIMAP_CHOICES: Choice<MinimapChoice>[] = [
  { value: 'turns', label: 'Turns' },
  { value: 'north', label: 'North up' },
  { value: 'none', label: 'Hidden' },
];

const DOOR_CHOICES: Choice<boolean>[] = [
  { value: true, label: 'Open to visitors' },
  { value: false, label: 'Shut' },
];

const YES_NO: Choice<boolean>[] = [
  { value: true, label: 'Yes' },
  { value: false, label: 'No' },
];

const ASK_CHOICES: Choice<Privacy['asks']>[] = [
  { value: 'anyone', label: 'Anyone' },
  { value: 'here', label: 'Players here' },
  { value: 'nobody', label: 'Nobody' },
];

const TRADE_CHOICES: Choice<Privacy['trades']>[] = [
  { value: 'anyone', label: 'Anyone' },
  { value: 'friends', label: 'Friends' },
  { value: 'nobody', label: 'Nobody' },
];

const BOAT_CHOICES: Choice<Privacy['boat']>[] = [
  { value: 'anyone', label: 'Everybody' },
  { value: 'friends', label: 'Friends' },
  { value: 'nobody', label: 'Nobody' },
];

const JOIN_CHOICES: Choice<Privacy['joins']>[] = [
  { value: 'friends', label: 'Yes' },
  { value: 'nobody', label: 'No' },
];

/** Whether there is a mouse, and so a keyboard: a phone has no keys to change. */
const hasKeys = (): boolean => window.matchMedia?.('(any-pointer: fine)').matches ?? true;

/**
 * The Settings screen: text size, quality, how the reel is worked, how much
 * flashes, shakes and moves, and the account. Settings are kept in this browser;
 * the account part is the room's.
 */
export class SettingsPanel extends GameWindow {
  private said = '';
  private settings: Settings;
  private quality: QualityChoice = 'auto';
  private account: HTMLElement | undefined;
  /** Whether visitors may enter the player's aquarium, once the room has said. */
  private doorsOpen: boolean | undefined;
  /** Who may ask them things and find them, once the room has said. */
  private privacy: Privacy | undefined;
  /** Called when the panel opens or shuts. */
  shown: ((open: boolean) => void) | undefined;

  constructor(
    settings: Settings,
    private readonly actions: SettingsActions,
  ) {
    super('settings', 'tall');
    this.settings = { ...settings };
  }

  protected override get kept(): Kept {
    return { news: this.said ? 2 : 0 };
  }

  /** The account part, shown under the settings once the player is in. */
  setAccount(account: HTMLElement): void {
    this.account = account;
    if (this.isOpen) this.render();
  }

  /** Whether the player's aquarium takes visitors, as the room has it. */
  setDoors(open: boolean): void {
    this.doorsOpen = open;
    if (this.isOpen) this.render();
  }

  /** Who may ask the player things and find them, as the room has it. */
  setPrivacy(privacy: Privacy): void {
    if (JSON.stringify(privacy) === JSON.stringify(this.privacy)) return;
    this.privacy = privacy;
    if (this.isOpen) this.render();
  }

  /** The quality in use, so the screen shows it when it opens. */
  setQuality(choice: QualityChoice): void {
    this.quality = choice;
    if (this.isOpen) this.render();
  }

  /** What the room answered to "I am stuck", at the foot of the window. */
  say(words: string): void {
    this.said = words;
    if (this.isOpen) this.render();
  }

  open(): void {
    this.said = '';
    this.render();
    this.element.hidden = false;
    this.scroller.scrollTop = 0;
    this.shown?.(true);
  }

  close(): void {
    if (this.element.hidden) return;
    this.element.hidden = true;
    this.shown?.(false);
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  private privacyRows(privacy: Privacy): HTMLElement[] {
    const change = (next: Partial<Privacy>): void => {
      this.privacy = { ...privacy, ...next };
      this.actions.privacy(this.privacy);
      this.render();
    };
    return [
      group('Friends and others'),
      row('Friend asks from', ASK_CHOICES, privacy.asks, (asks) => change({ asks })),
      row('Trades with', TRADE_CHOICES, privacy.trades, (trades) => change({ trades })),
      row('Guild invites from', TRADE_CHOICES, privacy.guilds, (guilds) => change({ guilds })),
      row('Friends may join or find me', JOIN_CHOICES, privacy.joins, (joins) => change({ joins })),
      row('Who may board my boat', BOAT_CHOICES, privacy.boat, (boat) => change({ boat })),
      row('Friends see me online', YES_NO, privacy.online, (online) => change({ online })),
      row('My name on boards', YES_NO, privacy.boards, (boards) => change({ boards })),
      row('Others see my pennant', YES_NO, privacy.pennants, (pennants) => change({ pennants })),
    ];
  }

  private render(): void {
    const change = (next: Partial<Settings>): void => {
      this.settings = { ...this.settings, ...next };
      this.actions.changed(this.settings);
      this.render();
    };
    const tell = document.createElement('div');
    tell.className = 'pick tell';
    tell.append(
      plain('Send a note', () => this.actions.note()),
      plain('The rules', () => this.actions.rules()),
      ...(hasKeys() ? [plain('The keys', () => this.actions.keys())] : []),
      plain('I am stuck', () => this.actions.stuck()),
    );
    const motion = document.createElement('h2');
    motion.textContent = 'Motion and light';
    const calm = document.createElement('p');
    calm.className = 'hint';
    calm.textContent = CALM_WORDS;
    const rows = [
      tell,
      row('Text size', TEXT_CHOICES, this.settings.textSize, (textSize) => change({ textSize })),
      row('Quality', QUALITY_CHOICES, this.quality, (choice) => {
        this.quality = choice;
        this.actions.quality(choice);
        this.render();
      }),
      row('Reeling', REEL_CHOICES, this.settings.reeling, (reeling) => change({ reeling })),
      row('Arrow keys', ARROW_CHOICES, this.settings.arrows, (arrows) => change({ arrows })),
      row('Walking stick', STICK_CHOICES, this.settings.stick, (stick) => change({ stick })),
      row('Reel bar', BAR_CHOICES, this.settings.rodBar, (rodBar) => change({ rodBar })),
      row('News of great fish', SIGHTING_CHOICES, this.settings.sightings, (sightings) =>
        change({ sightings }),
      ),
      row('News in the chat', CHAT_NEWS_CHOICES, this.settings.chatNews, (chatNews) =>
        change({ chatNews }),
      ),
      row('Small map', MINIMAP_CHOICES, this.settings.minimap, (minimap) => change({ minimap })),
      motion,
      row('Flashing and shaking', FLASH_CHOICES, this.settings.lessFlashing, (lessFlashing) =>
        change({ lessFlashing }),
      ),
      calm,
      row('Rain, snow and leaves', AIR_CHOICES, this.settings.air, (air) => change({ air })),
      row("Other players' sparks", SPARK_CHOICES, this.settings.sparks, (sparks) =>
        change({ sparks }),
      ),
      row("Others' fireworks", FIREWORK_CHOICES, this.settings.fireworks, (fireworks) =>
        change({ fireworks }),
      ),
      row('View at the helm', HELM_CHOICES, this.settings.wideHelm, (wideHelm) =>
        change({ wideHelm }),
      ),
      row('Camera at a new place', LANDING_CHOICES, this.settings.firstLanding, (firstLanding) =>
        change({ firstLanding }),
      ),
    ];
    if (this.doorsOpen !== undefined) {
      rows.push(
        row('Your aquarium', DOOR_CHOICES, this.doorsOpen, (open) => this.actions.doors(open)),
      );
    }
    if (this.privacy) rows.push(...this.privacyRows(this.privacy));
    rows.push(group('Sound'));
    for (const name of VOLUMES) {
      rows.push(
        volumeRow(VOLUME_LABELS[name], this.settings[name], (value) => change({ [name]: value })),
      );
    }
    const captions = document.createElement('p');
    captions.className = 'hint';
    captions.textContent = CAPTION_WORDS;
    rows.push(
      row('Sounds in words', YES_NO, this.settings.captions, (on) => change({ captions: on })),
      captions,
    );
    if (this.account) {
      rows.push(group('Account'), this.account);
    }
    const { scrollTop } = this.scroller;
    this.put({ title: 'Settings', body: rows, news: this.said });
    this.scroller.scrollTop = scrollTop;
  }
}

/**
 * A volume in whole steps: a lower and a higher button either side of a bar
 * of steps, any of which can be pressed. The arrow keys work on the bar.
 */
function volumeRow(label: string, current: number, pick: (value: number) => void): HTMLElement {
  const element = document.createElement('div');
  element.className = 'row volume';
  const name = document.createElement('div');
  name.className = 'label';
  name.textContent = label;
  const set = (value: number): void => {
    const next = Math.max(0, Math.min(VOLUME_TOP, value));
    if (next !== current) pick(next);
  };
  const step = (text: string, words: string, by: number): HTMLButtonElement => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'step';
    button.textContent = text;
    button.setAttribute('aria-label', `${words} ${label.toLowerCase()}`);
    button.disabled = by < 0 ? current === 0 : current === VOLUME_TOP;
    button.addEventListener('click', () => set(current + by));
    return button;
  };
  const bar = document.createElement('div');
  bar.className = 'steps';
  bar.tabIndex = 0;
  bar.setAttribute('role', 'slider');
  bar.setAttribute('aria-label', label);
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', String(VOLUME_TOP));
  bar.setAttribute('aria-valuenow', String(current));
  bar.setAttribute('aria-valuetext', current === 0 ? 'Off' : `${current * 10}%`);
  bar.addEventListener('keydown', (event) => {
    const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
    if (by === undefined) return;
    event.preventDefault();
    set(current + by);
  });
  for (let value = 1; value <= VOLUME_TOP; value++) {
    const cell = document.createElement('span');
    if (value <= current) cell.className = 'on';
    // Pressing the step that is already the top one turns the sound off.
    cell.addEventListener('click', () => set(value === current ? 0 : value));
    bar.append(cell);
  }
  const shown = document.createElement('span');
  shown.className = 'amount';
  shown.textContent = current === 0 ? 'Off' : `${current * 10}%`;
  const group = document.createElement('div');
  group.className = 'meter';
  group.append(step('-', 'Lower', -1), bar, step('+', 'Raise', 1), shown);
  element.append(name, group);
  return element;
}

/** The name of a part of the settings. */
function group(words: string): HTMLElement {
  const heading = document.createElement('h2');
  heading.className = 'group';
  heading.textContent = words;
  return heading;
}

function plain(label: string, press: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', press);
  return button;
}

function row<T>(
  label: string,
  choices: readonly Choice<T>[],
  current: T,
  pick: (value: T) => void,
): HTMLElement {
  const element = document.createElement('div');
  element.className = 'row';
  const name = document.createElement('div');
  name.className = 'label';
  name.textContent = label;
  const group = document.createElement('div');
  group.className = 'pick';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  for (const choice of choices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice.label;
    button.setAttribute('aria-pressed', String(choice.value === current));
    button.addEventListener('click', () => {
      if (choice.value !== current) pick(choice.value);
    });
    group.append(button);
  }
  element.append(name, group);
  return element;
}
