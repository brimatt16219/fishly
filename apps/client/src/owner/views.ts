import type { Case, Given, ReportView, SaleView } from '@fishly/shared/owner';
import type { WhyReason } from '@fishly/shared/word';
import { act, ask } from './ask';
import { type About, decide, KIND_WORDS, stepWords, whyWords } from './decide';
import { ago, button, el, moment, number, type Part, plural, tabs, twice } from './parts';

/** The pages behind the tabs. Each gives what stands on it; `Shell` puts it there. */

export interface Shell {
  /** Draws the page that is open afresh, saying what was done. */
  again: (said?: string) => void;
  go: (hash: string) => void;
}

const REPORT_WORDS: Record<ReportView['kind'], string> = {
  chat: 'Chat',
  name: 'Name',
  guild: 'Guild',
  trade: 'Trade',
  play: 'How they play',
};
const REASONS: Record<ReportView['why'], string> = {
  rude: 'Rude or hurtful',
  personal: 'Personal details',
  spam: 'Spam',
  cheating: 'Cheating',
  other: 'Something else',
};

const link = (shell: Shell, playerId: string, name: string): HTMLElement =>
  button(name, () => shell.go(`player/${playerId}`), 'name');

/** What was said, by whom, with the lines round it. */
function reportCard(shell: Shell, report: ReportView): HTMLElement {
  const { kind, why, at, by, byId, byNothing, said, shown, lines, about } = report;
  const chat = el(
    'div',
    'chat',
    ...lines.map((line) => {
      const reported = line.them && line.text === (shown ?? said);
      const row = el('p', reported ? 'reported' : line.them ? 'them' : '');
      row.append(el('b', '', `${line.name}: `), line.text);
      return row;
    }),
  );
  chat.tabIndex = lines.length > 4 ? 0 : -1;
  const words = kind === 'chat' ? 'Typed' : kind === 'guild' ? 'The guild' : 'About';
  return el(
    'div',
    'report',
    el('p', 'head', el('b', 'tag', REASONS[why]), `${REPORT_WORDS[kind]}, ${ago(at)}`),
    el('p', 'said', `${words}: "${said}"`),
    shown !== undefined && el('p', 'hint', `Others saw: "${shown}"`),
    lines.length > 0 && chat,
    el(
      'p',
      'hint',
      'Reported by ',
      byId ? link(shell, byId, by) : by,
      byNothing > 0 && ` (${plural(byNothing, 'report', 'reports')} of theirs came to nothing)`,
    ),
    kind === 'guild' &&
      about !== undefined &&
      report.status === 'open' &&
      button('Give the guild a plain name', async () => {
        await act({ do: 'guild', guildId: about, reports: [report.id] });
        shell.again('The guild has a plain name now.');
      }),
  );
}

const beforeWords = (given: readonly Given[]): string => {
  const counts = new Map<string, number>();
  for (const { kind } of given) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  return [...counts]
    .map(([kind, count]) => `${count} x ${KIND_WORDS[kind as Given['kind']].toLowerCase()}`)
    .join(', ');
};

function caseCard(shell: Shell, one: Case, appeals: string | undefined): HTMLElement {
  const { playerId, name, reporters, reports, before, next, playing } = one;
  const about: About = { playerId, name, reports: reports.map(({ id }) => id), appeals };
  const isName = reports.some(({ kind }) => kind === 'name');
  const why: WhyReason = next.kind === 'name' ? 'name' : (reports[0]?.why ?? 'other');
  const done = (): void => shell.again(`Done: ${name} has been told.`);
  return el(
    'section',
    'card',
    el(
      'div',
      'title',
      link(shell, playerId, name),
      el(
        'span',
        'hint',
        [
          plural(reporters, 'player reported them', 'players reported them'),
          ...(playing ? ['playing now'] : []),
        ].join(', '),
      ),
    ),
    before.length > 0 && el('p', 'notable', `Before: ${beforeWords(before)}`),
    ...reports.map((report) => reportCard(shell, report)),
    el(
      'div',
      'actions',
      button(`${stepWords(next)}...`, () => decide(about, next, why, done), 'go'),
      isName &&
        next.kind !== 'name' &&
        button('New name...', () => decide(about, { kind: 'name' }, 'name', done)),
      button('Something else...', () => decide(about, { kind: 'warning' }, why, done)),
      twice('Nothing wrong', async () => {
        await act({ do: 'close', reports: about.reports });
        shell.again('Put away.');
      }),
    ),
  );
}

export async function inboxPage(shell: Shell): Promise<Part[]> {
  const { cases, flagged, held, notes, appeals } = await ask({ ask: 'inbox' });
  return [
    cases.length === 0 && el('p', 'quiet', 'No open reports. All is calm.'),
    ...cases.map((one) => caseCard(shell, one, appeals)),
    flagged.length > 0 && el('h2', '', 'May be fishing by script'),
    ...flagged.map(({ playerId, name, state, since, signs }) =>
      el(
        'section',
        'card',
        el(
          'div',
          'title',
          link(shell, playerId, name),
          el('span', 'hint', `${state === 'limited' ? 'limited' : 'watched'} since ${ago(since)}`),
        ),
        ...signs.map((sign) => el('p', '', sign)),
      ),
    ),
    held.length > 0 && el('h2', '', 'Kept out or quiet now'),
    held.length > 0 &&
      el(
        'section',
        'card',
        ...held.map(({ playerId, name, kind, until }) =>
          el(
            'div',
            'line',
            link(shell, playerId, name),
            `${KIND_WORDS[kind]}${until === undefined ? '' : ` until ${moment(until)}`}`,
          ),
        ),
      ),
    notes > 0 &&
      button(plural(notes, 'new note from a player', 'new notes from players'), () =>
        shell.go('notes'),
      ),
  ];
}

export async function findPage(shell: Shell): Promise<Part[]> {
  const field = el('input');
  field.placeholder = 'The beginning of a name';
  field.maxLength = 16;
  field.autocomplete = 'off';
  field.setAttribute('aria-label', 'Name');
  const list = el('div');
  const form = el(
    'form',
    'find',
    field,
    Object.assign(el('button', 'go', 'Find'), { type: 'submit' }),
  );
  const look = async (): Promise<void> => {
    const name = field.value.trim();
    if (!/^\w+$/.test(name)) {
      list.replaceChildren(el('p', 'quiet', 'Names have only letters, numbers and _.'));
      return;
    }
    const { players } = await ask({ ask: 'find', name });
    list.replaceChildren(
      ...(players.length === 0 ? [el('p', 'quiet', 'Nobody is called that.')] : []),
      ...players.map(({ playerId, name: called, level, seenAt }) =>
        el('div', 'line', link(shell, playerId, called), `Level ${level}, here ${ago(seenAt)}`),
      ),
    );
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    look().catch((error: Error) => list.replaceChildren(el('p', 'warning', error.message)));
  });
  return [form, list];
}

function givenLine(shell: Shell, given: Given, may: boolean): HTMLElement {
  const { kind, why, said, at, until, readAt, liftedAt, holds, coins, fish, was, id } = given;
  const facts = [
    `given ${moment(at)}`,
    ...(until === undefined
      ? []
      : [`${liftedAt !== undefined ? 'meant until' : holds ? 'until' : 'ended'} ${moment(until)}`]),
    ...(coins === undefined ? [] : [`${number(coins)} coins, ${fish ?? 0} fish`]),
    ...(was === undefined ? [] : [`was "${was}"`]),
    liftedAt === undefined
      ? readAt === undefined
        ? 'not read yet'
        : 'read'
      : `undone ${moment(liftedAt)}`,
  ];
  return el(
    'div',
    liftedAt === undefined ? 'given' : 'given undone',
    el('p', 'head', el('b', 'tag', KIND_WORDS[kind]), whyWords(why)),
    el('p', 'hint', facts.join(', ')),
    said !== '' && el('p', 'said', `"${said}"`),
    may &&
      liftedAt === undefined &&
      twice('Undo', async () => {
        await act({ do: 'lift', id });
        shell.again('Undone.');
      }),
  );
}

export async function playerPage(shell: Shell, id: string): Promise<Part[]> {
  const file = await ask({ ask: 'player', id });
  const { name, level, coins, given, reports, made, trades, days, watch, next, guild } = file;
  const open = reports.filter(({ status }) => status === 'open').map((report) => report.id);
  const about: About = { playerId: id, name, reports: open, appeals: file.appeals };
  const done = (): void => shell.again(`Done: ${name} has been told.`);
  const judge = (state: 'cleared' | 'limited', said: string) => async (): Promise<void> => {
    await act({ do: 'watch', playerId: id, state });
    shell.again(said);
  };
  return [
    el('h1', '', name),
    el(
      'p',
      'hint',
      [
        `Level ${level}`,
        `${number(coins)} coins`,
        `since ${new Date(file.madeAt).toLocaleDateString('en-GB')}`,
        file.playing ? 'playing now' : `last here ${ago(file.seenAt)}`,
        ...(guild ? [`in ${guild.name} [${guild.tag}]`] : []),
      ].join(', '),
    ),
    file.others.length > 0 &&
      el(
        'p',
        'hint',
        'The same account has ',
        ...file.others.flatMap((other, i) => [
          i > 0 ? ' and ' : '',
          link(shell, other.playerId, other.name),
          ` (level ${other.level})`,
        ]),
        '. A ban, a suspension, a mute or a warning holds for all of them.',
      ),
    file.leavesAt !== undefined &&
      el(
        'p',
        'warning',
        `They have asked for their account to be deleted. It goes on ${new Date(file.leavesAt).toLocaleDateString('en-GB')}, and the reports about them with it. A ban, a suspension or a mute given before then stays in force.`,
      ),
    file.owner
      ? el('p', 'quiet', 'This is an owner. Nothing can be done to them here.')
      : el(
          'div',
          'actions',
          button(
            `Rules: ${stepWords(next.rules)}...`,
            () => decide(about, next.rules, 'rude', done),
            'go',
          ),
          button(`Cheating: ${stepWords(next.cheating)}...`, () =>
            decide(about, next.cheating, 'cheating', done),
          ),
        ),
    el('h2', '', 'What they were given'),
    given.length === 0
      ? el('p', 'quiet', 'Nothing yet.')
      : el('section', 'card', ...given.map((one) => givenLine(shell, one, !file.owner))),
    watch && el('h2', '', 'How they fish'),
    watch &&
      el(
        'section',
        'card',
        el('p', '', `The watch has them as "${watch.state}" since ${moment(watch.since)}.`),
        ...watch.signs.map((sign) => el('p', 'said', sign)),
        ...watch.fights.map((fight) => el('p', 'hint', fight)),
        !file.owner &&
          el(
            'div',
            'actions',
            button('It is a person', judge('cleared', 'Left alone for 90 days.')),
            button('It is a script', judge('limited', 'Limited until you say otherwise.')),
          ),
      ),
    el('h2', '', 'Reports about them'),
    reports.length === 0 && el('p', 'quiet', 'None.'),
    ...reports.map((report) =>
      el(
        'section',
        report.status === 'open' ? 'card' : 'card closed',
        report.status !== 'open' &&
          el('p', 'hint', report.status === 'acted' ? 'Dealt with' : 'Put away as nothing'),
        reportCard(shell, report),
      ),
    ),
    el(
      'p',
      'hint',
      `They made ${plural(made.all, 'report', 'reports')}; ${made.nothing} came to nothing.`,
    ),
    days.length > 0 && el('h2', '', 'Coins got for fish, by day'),
    days.length > 0 &&
      bars(
        days.map(({ day, coins: got, fish }) => ({
          name: day,
          count: got,
          words: `${number(got)}, for ${plural(fish, 'fish', 'fish')}`,
        })),
      ),
    trades.length > 0 && el('h2', '', 'Trades'),
    ...trades.map((trade) =>
      el(
        'section',
        'card',
        el(
          'div',
          'title',
          link(shell, trade.withId, trade.withName),
          el('span', 'hint', moment(trade.at)),
        ),
        el(
          'p',
          '',
          `Gave, worth about ${number(trade.gaveWorth)}: ${trade.gave.join('; ') || 'nothing'}`,
        ),
        el(
          'p',
          '',
          `Got, worth about ${number(trade.gotWorth)}: ${trade.got.join('; ') || 'nothing'}`,
        ),
      ),
    ),
  ];
}

let shelf = false;
export async function notesPage(shell: Shell): Promise<Part[]> {
  const { notes, more } = await ask({ ask: 'notes', read: shelf });
  return [
    tabs(
      'Which',
      [
        [false, 'New'],
        [true, 'Put away'],
      ] as const,
      shelf,
      (next) => {
        shelf = next;
        shell.again();
      },
    ),
    notes.length === 0 && el('p', 'quiet', shelf ? 'Nothing put away.' : 'No new notes.'),
    ...notes.map((note) =>
      el(
        'section',
        'card',
        ...note.text.split('\n').map((line) => el('p', 'said', line || '\u00a0')),
        el(
          'p',
          'hint',
          `${note.place} (${note.x}, ${note.z}), level ${note.level}, ${note.device}, ${ago(note.at)}`,
        ),
        button(note.read ? 'Take out again' : 'Put away', async () => {
          await act({ do: 'noted', noteId: note.id, read: !note.read });
          shell.again();
        }),
      ),
    ),
    more && el('p', 'hint', 'There are more. They come once these are put away.'),
  ];
}

/** The hour that the owner calls (`packages/content/src/seaEvents.ts`). */
export async function jokePage(shell: Shell): Promise<Part[]> {
  const { jokes, on } = await ask({ ask: 'joke' });
  return [
    el(
      'p',
      'hint',
      'One of these in every sea, for an hour. Each sea hears of it within half a minute. Its luck falls under the limit of 2 times that all luck of the moment shares.',
    ),
    ...jokes.map(({ id, name, line, luck }) =>
      el(
        'section',
        'card',
        el('h2', '', name),
        el('p', '', line),
        el('p', 'hint', `Luck: ${luck} times.`),
        on?.id === id && el('p', 'notable', `It is on, until ${moment(on.until)}.`),
        on?.id === id
          ? twice('End it now', async () => {
              await act({ do: 'joke', joke: undefined });
              shell.again(`Done: ${name} is over.`);
            })
          : !on &&
              twice('Call it', async () => {
                await act({ do: 'joke', joke: id });
                shell.again(`Done: ${name}, for an hour.`);
              }),
      ),
    ),
  ];
}

export async function recordPage(shell: Shell): Promise<Part[]> {
  const list = el('section', 'card');
  const more = button('Older', () => load());
  let before: number | undefined;
  const load = async (): Promise<void> => {
    const found = await ask({ ask: 'record', ...(before !== undefined && { before }) });
    for (const { id, at, playerId, name, words } of found.lines) {
      before = id;
      list.append(
        el(
          'div',
          'line',
          el('span', 'hint', moment(at)),
          playerId && name ? link(shell, playerId, name) : name,
          words,
        ),
      );
    }
    if (list.childElementCount === 0) list.append(el('p', 'quiet', 'Nothing was done yet.'));
    more.hidden = !found.more;
  };
  await load();
  return [
    el('p', 'hint', 'Everything done on this page. Nothing here can be changed.'),
    list,
    more,
  ];
}

/** What players sold each other that is worth a look: nothing is decided by it. */
export async function salesPage(shell: Shell): Promise<Part[]> {
  const { days, sales, coins, fee, odd, pairs } = await ask({ ask: 'sales' });
  const who = ({ playerId, name }: SaleView['seller']): Part =>
    playerId ? link(shell, playerId, name) : name;
  const lines = (rows: Part[][], none: string): HTMLElement =>
    el(
      'section',
      'card',
      ...(rows.length > 0
        ? rows.map((row) => el('div', 'line', ...row))
        : [el('p', 'quiet', none)]),
    );
  return [
    el(
      'p',
      'hint',
      `Players’ stalls in the last ${days} days: ${plural(sales, 'sale', 'sales')} for ${number(coins)} coins, of which ${number(fee)} are gone from the game.`,
    ),
    el('h2', '', 'Prices far from what a thing counts as'),
    el(
      'p',
      'hint',
      'Much for little may be coins sold for real money, or one person with two accounts. Little for much may be a gift, or a mistake.',
    ),
    lines(
      odd.map(({ at, seller, buyer, what, price, worth, why }) => [
        el('span', 'hint', moment(at)),
        who(buyer),
        ' paid ',
        who(seller),
        el('b', '', ` ${number(price)} `),
        `for ${what}, which counts as ${number(worth)}. `,
        el('span', 'hint', why === 'dear' ? 'Far too much' : 'Far too little'),
      ]),
      'None.',
    ),
    el('h2', '', 'Two who deal with each other often'),
    lines(
      pairs.map(({ seller, buyer, sales, coins, beyond }) => [
        who(buyer),
        ' bought ',
        plural(sales, 'thing', 'things'),
        ' from ',
        who(seller),
        ` for ${number(coins)} coins, ${number(Math.abs(beyond))} ${beyond < 0 ? 'less' : 'more'} than they count as.`,
      ]),
      'None.',
    ),
  ];
}

/** Names, a bar for each, and what it stands for in words: every number can be read, whatever the bar. */
export function bars(
  rows: readonly { name: string; count: number; words?: string }[],
): HTMLElement {
  const most = Math.max(1, ...rows.map(({ count }) => count));
  return el(
    'div',
    'bars',
    ...rows.map(({ name, count, words }) => {
      const bar = el('div', 'bar');
      bar.style.setProperty('--share', String(count / most));
      return el(
        'div',
        'measure',
        el('span', '', name),
        el('span', 'amount', words ?? number(count)),
        el('div', 'track', bar),
      );
    }),
  );
}

let span = 7;
export async function numbersPage(shell: Shell): Promise<Part[]> {
  const of = await ask({ ask: 'numbers', days: span });
  const { players, missed } = of;
  const tile = (value: string, words: string): HTMLElement =>
    el('div', 'tile', el('b', '', value), el('span', 'hint', words));
  const part = (
    title: string,
    rows: readonly { name: string; count: number; words?: string }[],
    hint?: string,
  ): Part[] =>
    rows.some(({ count }) => count > 0)
      ? [el('h2', '', title), hint !== undefined && el('p', 'hint', hint), bars(rows)]
      : [];
  const minutes = of.minutes.reduce((sum, { count }) => sum + count, 0);
  const bites = missed.missed + missed.struck;
  return [
    tabs(
      'How far back',
      [
        [1, 'Today'],
        [7, '7 days'],
        [30, '30 days'],
      ] as const,
      span,
      (next) => {
        span = next;
        shell.again();
      },
    ),
    el(
      'div',
      'tiles',
      tile(number(players.played), 'players were here'),
      tile(number(players.fresh), 'of them new'),
      tile(number(players.all), 'players in all'),
      tile((minutes / 60).toFixed(1), 'hours played'),
    ),
    ...part(
      'Hours played by day',
      span === 1
        ? []
        : of.minutes.map(({ name, count }) => ({ name, count, words: (count / 60).toFixed(1) })),
    ),
    ...part('How long visits last', of.visits),
    ...part('Where new players stand in the guide', of.guide),
    ...part('Levels players are at', of.levels),
    ...part('Levels they left at', of.gone, 'Players who have not been here for three days.'),
    ...part('Time at each level', of.pace, 'Over everybody, and shared by those who got past it.'),
    ...part('Places', of.places, 'Time spent there in these days, and how many ever landed there.'),
    ...part(
      'Fish that get away',
      of.lost,
      'Of a hundred fights in the reel, how many are lost. From ten fights on.',
    ),
    bites > 0 &&
      el('p', '', `Of ${plural(bites, 'bite', 'bites')}, ${number(missed.missed)} were missed.`),
    ...part('Coins earned', of.earned),
    ...part('Coins spent', of.spent),
  ];
}
