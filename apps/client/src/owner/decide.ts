import type { NextStep, OwnerDeed } from '@fishly/shared/owner';
import { WHY_WORDS, type WhyReason, type WordKind, wordLines } from '@fishly/shared/word';
import { act, ask, Refusal } from './ask';
import { button, el, long, moment, number, tabs } from './parts';

/** Whom it is about, and what is dealt with by it. */
export interface About {
  playerId: string;
  name: string;
  reports: string[];
  appeals?: string | undefined;
}

export const KIND_WORDS: Record<WordKind, string> = {
  warning: 'Warning',
  name: 'New name',
  mute: 'Mute',
  boards: 'Off the boards',
  gains: 'Take gains back',
  suspension: 'Suspension',
  ban: 'Ban',
};

const HOURS: Partial<Record<WordKind, number[]>> = {
  mute: [1, 24, 3 * 24, 7 * 24, 30 * 24],
  suspension: [24, 3 * 24, 7 * 24, 14 * 24, 30 * 24],
};
const WHYS: readonly [WhyReason, string][] = [
  ['rude', 'Rude'],
  ['personal', 'Personal details'],
  ['spam', 'Spam'],
  ['name', 'Bad name'],
  ['cheating', 'Cheating'],
  ['other', 'Other'],
];
const DAY_MS = 24 * 60 * 60_000;
const SINCE_DAYS = [1, 3, 7, 14, 30];

/** What a step is called on a button: "Mute for 1 day". */
export const stepWords = ({ kind, hours }: NextStep): string =>
  hours === undefined ? KIND_WORDS[kind] : `${KIND_WORDS[kind]} for ${long(hours)}`;

/**
 * Deciding about a player: what, why and for how long, with the very words
 * they will read under it. What weighs heavily asks for their name to be
 * typed. `done` is called once the server has done it.
 */
export function decide(about: About, step: NextStep, first: WhyReason, done: () => void): void {
  // Made once: if an answer is lost and it is sent again, it still counts once.
  const id = crypto.randomUUID();
  let { kind } = step;
  let hours = step.hours;
  let why = first;
  let days = 7;
  let found: { coins: number; fish: number; since: number } | undefined;
  let problem = '';
  const said = el('textarea');
  said.rows = 2;
  said.maxLength = 300;
  said.placeholder = 'Anything to add in your own words? They will read it.';
  said.setAttribute('aria-label', 'Your own words');
  said.addEventListener('input', () => preview());
  const typed = el('input');
  typed.autocomplete = 'off';
  typed.setAttribute('aria-label', `Type ${about.name}`);
  typed.addEventListener('input', () => preview());
  const letter = el('div', 'letter');
  const send = button('', () => go(), 'go');
  const layer = el('div', 'layer');
  const panel = el('div', 'panel');
  panel.setAttribute('role', 'dialog');
  layer.append(panel);
  layer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') layer.remove();
  });
  document.body.append(layer);

  const isHeavy = (): boolean => kind === 'ban' || kind === 'gains';

  function preview(): void {
    const now = Date.now();
    const ends = hours !== undefined && HOURS[kind] !== undefined;
    const { title, lines } = wordLines(
      {
        id,
        kind,
        why: kind === 'gains' ? 'cheating' : kind === 'name' ? 'name' : why,
        said: said.value.replace(/\s+/g, ' ').trim(),
        at: now,
        ...(ends && { until: now + (hours ?? 0) * 60 * 60_000 }),
        ...(kind === 'gains' && found && { coins: found.coins, fish: found.fish }),
      },
      {
        name: kind === 'name' ? 'Angler_12345' : about.name,
        ...(about.appeals && { appeals: about.appeals }),
      },
      moment,
    );
    letter.replaceChildren(el('b', '', title), ...lines.map((line) => el('p', '', line)));
    send.textContent = `${stepWords({ kind, ...(ends && { hours: hours as number }) })}: ${about.name}`;
    send.disabled = isHeavy() && typed.value.trim().toLowerCase() !== about.name.toLowerCase();
  }

  function render(): void {
    const lengths = HOURS[kind];
    if (lengths && (hours === undefined || !lengths.includes(hours))) hours = lengths[1];
    const kinds = Object.entries(KIND_WORDS) as [WordKind, string][];
    panel.replaceChildren(
      el('h1', '', about.name),
      tabs('What', kinds, kind, (next) => {
        kind = next;
        if (kind === 'gains') void look();
        render();
      }),
      ...(kind === 'gains' || kind === 'name'
        ? []
        : [
            el('div', 'label', 'Why'),
            tabs('Why', WHYS, why, (next) => {
              why = next;
              render();
            }),
          ]),
      ...(lengths
        ? [
            el('div', 'label', 'For how long'),
            tabs(
              'For how long',
              lengths.map((one) => [one, long(one)] as const),
              hours ?? 0,
              (next) => {
                hours = next;
                render();
              },
            ),
          ]
        : []),
      ...(kind === 'gains' ? gains() : []),
      said,
      el('div', 'label', 'They will read'),
      letter,
      ...(isHeavy() ? [el('div', 'label', `To go on, type their name: ${about.name}`), typed] : []),
      ...(problem ? [el('p', 'warning', problem)] : []),
      el(
        'div',
        'actions',
        send,
        button('Back', () => layer.remove()),
      ),
    );
    preview();
  }

  function gains(): HTMLElement[] {
    const what = found
      ? `${number(found.coins)} coins got for fish, and ${found.fish} fish they caught, since ${moment(found.since)}.`
      : 'Looking...';
    return [
      el('div', 'label', 'Since when'),
      tabs(
        'Since when',
        SINCE_DAYS.map((one) => [one, long(one * 24)] as const),
        days,
        (next) => {
          days = next;
          void look();
          render();
        },
      ),
      el('p', 'notable', what),
      el(
        'p',
        'hint',
        'Only what they still have. Fish that were ever traded, what others got from them, XP, the book and things they bought are left alone. They also go off the boards; both can be undone.',
      ),
    ];
  }

  async function look(): Promise<void> {
    found = undefined;
    const wanted = days;
    try {
      const since = Date.now() - wanted * DAY_MS;
      const answer = await ask({ ask: 'gains', id: about.playerId, since });
      if (wanted === days) found = answer;
      problem = '';
    } catch (error) {
      problem = error instanceof Error ? error.message : String(error);
    }
    render();
  }

  function deed(): OwnerDeed {
    const { playerId, reports } = about;
    const same = { id, playerId, said: said.value, reports };
    if (kind === 'gains') {
      return { do: 'gains', ...same, since: found?.since ?? 0, typed: typed.value };
    }
    if (kind === 'name') return { do: 'name', ...same };
    return {
      do: 'give',
      ...same,
      kind,
      why,
      ...(HOURS[kind] && hours !== undefined && { hours }),
      ...(kind === 'ban' && { typed: typed.value }),
    };
  }

  async function go(): Promise<void> {
    if (kind === 'gains' && !found) return;
    try {
      await act(deed());
      layer.remove();
      done();
    } catch (error) {
      problem = error instanceof Refusal ? error.message : String(error);
      render();
    }
  }

  if (kind === 'gains') void look();
  render();
}

export const whyWords = (why: string): string => WHY_WORDS[why as WhyReason] ?? why;
