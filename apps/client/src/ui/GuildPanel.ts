import { AQUARIUM, GUILDS, type GuildJoining } from '@fishly/content';
import {
  bountyAt,
  type Crest,
  crestText,
  type GuildCard,
  type GuildMemberView,
  type GuildMessage,
  type GuildRequest,
  type GuildView,
  goalPart,
  guildNameFits,
  guildTagFits,
  mayDo,
  mayRemove,
  nextSize,
  tanksOpen,
} from '@fishly/shared';
import { crestOf } from '../guild/crests';
import { crestPicture } from './crestPicture';
import { coinCount, type Kept, type TabLook } from './GameWindow';
import {
  bountyName,
  clock,
  dayWords,
  GUILD_PROBLEMS,
  giftWords,
  JOINING_WORDS,
  monthWords,
  moreTime,
  newsWords,
  number,
  phrases,
  RANK_WORDS,
} from './guildWords';
import { coins, type Detail, type ListPage, ListPanel, type Row } from './ListPanel';
import type { GuildTab, PeopleTab } from './peopleTabs';

type Told = Extract<GuildMessage, { type: 'guild' }>;
/** What a page is made of: rows and what stands between them. */
type Body = (Row | HTMLElement)[];

/** What the panel shows: a player's guild in parts, or how to come to one. */
type Page =
  | GuildTab
  | 'crest'
  | 'name'
  | 'found'
  | 'clerk'
  | 'heir'
  | { member: string }
  | { guild: GuildCard };

export interface GuildPanelOptions {
  request: (request: GuildRequest) => void;
  /** The tabs, which the panel of People shares, and going to one of those there. */
  tabs: () => TabLook<PeopleTab>[];
  people: (tab: 'here' | 'friends') => void;
  level: () => number;
  coins: () => number;
  /** Whether a fish is in the player's book: the bounty of one that is not has no name. */
  isKnown: (fishId: string) => boolean;
  fishPicture: (fishId: string) => HTMLElement | undefined;
  /** Whether the player has something the clerk sells. */
  owns: (gearId: string) => boolean;
  chat: () => void;
}

/** The parts of the crest being made, by their places in the lists. */
interface Making {
  shape: number;
  symbol: number;
  field: number;
  mark: number;
}

/** What a player may pay toward the next size at a press. */
const PAYS = [1_000, 10_000, 100_000];
const DAY = 24 * 60 * 60_000;

/** A guild: its month, members, news and what its officers run; or the list to join one from. */
export class GuildPanel extends ListPanel {
  private at: Page = 'home';
  private told: Told | undefined;
  private found: readonly GuildCard[] | undefined;
  private making: Making = { shape: 0, symbol: 0, field: 9, mark: 0 };
  private joining: GuildJoining = 'request';
  private words: string[] = [];
  private readonly search = this.field('Name or tag', GUILDS.name.longest);
  private readonly name = this.field('Name of the guild', GUILDS.name.longest);
  private readonly tag = this.field('Tag', GUILDS.tag.longest);
  private readonly invited = this.field("A player's name", 24);
  /** What is wrong with the name and the tag, said while they are typed. */
  private readonly typed = this.text('', 'warning');

  constructor(private readonly options: GuildPanelOptions) {
    super('guild');
    this.search.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') this.find();
    });
    this.invited.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') this.inviteByName();
    });
    this.tag.addEventListener('input', () => {
      this.tag.value = this.tag.value.toUpperCase();
    });
    for (const input of [this.name, this.tag]) {
      input.addEventListener('input', () => this.checkTyped());
    }
  }

  get guild(): GuildView | undefined {
    return this.told?.guild ?? undefined;
  }

  /** Whether something waits: an invitation, a request, a prize or a gift. */
  get waiting(): boolean {
    return this.asks > 0 || this.gives;
  }

  /** Who asks to join the guild, or for a player in none, the guilds that invite them. */
  get asks(): number {
    const { guild, told } = this;
    if (!guild) return told?.invites.length ?? 0;
    return guild.asks.filter(({ kind }) => kind === 'request').length;
  }

  /** Whether the guild has a prize or a gift for the player. */
  get gives(): boolean {
    const { guild } = this;
    return guild !== undefined && (guild.prizes > 0 || this.giftsToTake(guild).length > 0);
  }

  /** What the player has from guilds, and the points they have earned for them. */
  get things(): readonly string[] {
    return this.told?.things ?? [];
  }

  get earned(): number {
    return this.told?.earned ?? 0;
  }

  protected override get page(): string {
    if (typeof this.at === 'string') return `${this.at} ${this.guild ? 'in' : 'out'}`;
    return 'member' in this.at ? `member ${this.at.member}` : `guild ${this.at.guild.id}`;
  }

  protected override get purse(): number {
    return this.options.coins();
  }

  open(at: GuildTab | 'clerk' = 'home'): void {
    this.at = at;
    this.found = undefined;
    this.search.value = '';
    this.options.request({ type: 'look' });
    if (!this.guild) this.options.request({ type: 'find', words: '' });
    this.show();
  }

  override close(): void {
    if (this.isOpen) this.options.request({ type: 'close' });
    super.close();
  }

  heard(message: GuildMessage): void {
    switch (message.type) {
      case 'guild': {
        const had = this.told?.guild?.id;
        this.told = message;
        // In or out of one since: what was open belongs to the other.
        if (had !== message.guild?.id) {
          if (this.at !== 'clerk') this.at = 'home';
          this.note = message.guild ? `You are in ${message.guild.name}.` : '';
        }
        if (typeof this.at === 'object' && 'member' in this.at) {
          const { member } = this.at;
          if (!message.guild?.roll.some(({ ref }) => ref === member)) this.at = 'members';
        }
        this.refresh();
        break;
      }
      case 'list':
        this.found = message.guilds;
        this.refresh();
        break;
      case 'refused':
        this.say(GUILD_PROBLEMS[message.problem]);
        break;
      case 'done':
        this.isDone(message.what);
        break;
      default:
        break;
    }
  }

  private isDone(what: GuildRequest['type']): void {
    const words: Partial<Record<GuildRequest['type'], string>> = {
      found: 'Your guild is made.',
      // An open guild takes them in at once.
      ask: this.guild ? `You are in ${this.guild.name}.` : 'Asked.',
      invite: 'Sent.',
      inviteName: 'Sent.',
      rename: 'The guild has its new name.',
      crest: 'The guild has its new crest.',
      prize: `${GUILDS.points.goal} points for the guild, and bait for you.`,
      gift: 'It is yours.',
      buy: 'It is yours, for good.',
      pay: 'Paid in.',
      leave: 'You have left the guild.',
      report: 'Thanks. Your report was sent for review.',
    };
    if (what === 'rename' || what === 'crest') this.at = 'run';
    if (what === 'found') this.at = 'home';
    const said = words[what];
    if (said) this.say(said);
    else this.refresh();
  }

  protected override render(): void {
    // A field that is being typed in keeps the cursor when the room sends something.
    const typing = [this.search, this.name, this.tag, this.invited].find(
      (input) => input === document.activeElement,
    );
    super.render();
    if (typing?.isConnected) typing.focus({ preventScroll: true });
  }

  protected override get kept(): Kept {
    return { tabs: !this.isAtClerk };
  }

  /** With the clerk there are no tabs: it is about founding and buying. */
  private get isAtClerk(): boolean {
    return this.at === 'clerk' || this.at === 'found';
  }

  protected override draw(): ListPage {
    const { guild, at } = this;
    if (at === 'clerk') return this.drawClerk();
    if (at === 'found') return this.drawFound();
    const chosen: PeopleTab = !guild ? 'join' : typeof at !== 'string' ? 'members' : this.tabOf(at);
    const tabs = this.turns(this.options.tabs(), chosen, (tab) => {
      this.fromTop();
      if (tab === 'here' || tab === 'friends') this.options.people(tab);
      else this.at = tab === 'join' ? 'home' : tab;
    });
    return { ...this.pageOf(guild, at), tabs };
  }

  /** The tab a page is behind. */
  private tabOf(at: Extract<Page, string>): GuildTab {
    return at === 'home' || at === 'members' || at === 'news' ? at : 'run';
  }

  private pageOf(guild: GuildView | undefined, at: Page): ListPage {
    if (typeof at === 'object' && 'guild' in at) return this.drawOther(at.guild);
    if (!guild) return this.drawOut();
    if (typeof at === 'object') return this.drawMember(guild, at.member);
    if (at === 'crest') return this.drawCrest();
    if (at === 'name') return this.drawName(guild);
    if (at === 'heir') return this.drawHeir(guild);
    return this.drawIn(guild, this.tabOf(at));
  }

  // ------------------------------------------------------------ in no guild

  private drawOut(): ListPage {
    const { told, found, options } = this;
    const body: Body = [
      this.bar(
        this.search,
        this.button('Find', () => this.find()),
      ),
    ];
    const known = new Set<string>();
    for (const { id, guild, from } of told?.invites ?? []) {
      known.add(guild.id);
      body.push({
        ...this.card(guild, [`${from} invites you`]),
        buttons: [
          this.button('No', () => options.request({ type: 'answer', id, yes: false })),
          this.goButton('Join', () => options.request({ type: 'answer', id, yes: true })),
        ],
      });
    }
    for (const { id, guild } of told?.asked ?? []) {
      known.add(guild.id);
      const back = this.button('Undo', () => options.request({ type: 'withdraw', id }));
      back.setAttribute('aria-label', `Take back the ask to ${guild.name}`);
      body.push({ ...this.card(guild, ['Waiting for their answer']), buttons: [back] });
    }
    if (options.level() < GUILDS.joinLevel) {
      body.push(this.text(`You can join a guild from level ${GUILDS.joinLevel}.`));
    }
    const others = (found ?? []).filter(({ id }) => !known.has(id));
    if (found && others.length === 0) body.push(this.text('No guild found.'));
    for (const guild of others) {
      const more = this.button('Look', () => this.goTo({ guild }));
      more.setAttribute('aria-label', `Look at ${guild.name}`);
      body.push({ ...this.card(guild, []), buttons: [more] });
    }
    const { level, coins: price } = GUILDS.found;
    return {
      title: 'Guilds',
      of: 'People',
      body,
      sides: 2,
      hint: `Ida Fairlead, where the market street ends, founds guilds: from level ${level}, for ${coins(price)}.`,
    };
  }

  private find(): void {
    this.found = undefined;
    this.options.request({ type: 'find', words: this.search.value.trim() });
  }

  /** A guild one is not in, with what can be done about it. */
  private drawOther(guild: GuildCard): ListPage {
    const { options } = this;
    const { name, tag, crest, members, places, words, joining, rating } = guild;
    const ask = this.goButton(joining === 'open' ? 'Join' : 'Ask to join', () => {
      options.request({ type: 'ask', guildId: guild.id });
      this.goTo('home');
    });
    ask.disabled =
      this.guild !== undefined ||
      joining === 'closed' ||
      members >= places ||
      options.level() < GUILDS.joinLevel;
    const report = this.button('Report', () =>
      this.ask(`Report the name, tag or crest of ${name}? A person looks at it.`, () =>
        options.request({ type: 'report', guildId: guild.id, reason: 'rude' }),
      ),
    );
    const shown = document.createElement('div');
    shown.className = 'shown';
    shown.append(crestPicture(crest, 5));
    return {
      title: name,
      of: `[${tag}]`,
      body: [
        shown,
        this.text(phrases(words)),
        this.line('Members', `${members} of ${places}`),
        this.line('Who may join', JOINING_WORDS[joining]),
        this.line('Rating this month', number(rating)),
      ],
      foot: [this.back('home'), report, ask],
    };
  }

  // ------------------------------------------------------------ in one

  private drawIn(guild: GuildView, tab: GuildTab): ListPage {
    const chat = this.button('Chat', () => {
      this.close();
      this.options.chat();
    });
    const leave = this.button('Leave', () =>
      this.ask(this.leaveWords(guild), () => this.options.request({ type: 'leave' })),
    );
    const pages: Record<GuildTab, () => ListPage> = {
      home: () => ({
        title: guild.name,
        of: `[${guild.tag}]`,
        body: [...this.fillMonth(guild)],
        sides: 1,
      }),
      members: () => ({
        title: 'Members',
        of: guild.name,
        body: this.fillMembers(guild),
        sides: 1,
      }),
      news: () => ({ title: 'News', of: guild.name, body: this.fillNews(guild) }),
      run: () => ({ title: 'Run the guild', body: this.fillRun(guild), sides: 2 }),
    };
    const page = pages[mayDo(guild.rank, 'invite') || tab !== 'run' ? tab : 'home']();
    return { ...page, foot: [chat, leave, this.closing()] };
  }

  private leaveWords({ name, mine, members, rank, successor, heir }: GuildView): string {
    const parts = [`Leave ${name}?`];
    if (mine.points > 0) parts.push('Your points this month go with you.');
    parts.push('What you bought stays yours.');
    if (members === 1) return [...parts, 'It ends with you, its last member.'].join(' ');
    parts.push(`You can join another guild ${GUILDS.restHours} hours later.`);
    if (rank === 'founder' && successor) {
      parts.push(`${successor} will lead the guild.`);
      if (heir && heir.name !== successor) {
        parts.push(`${heir.name}, whom you chose, could from ${dayWords(heir.at)}.`);
      }
    }
    return parts.join(' ');
  }

  private fillMonth(guild: GuildView): Body {
    const { left, points } = guild.mine;
    const more = left > 0 ? `${number(left)} more can count this week` : 'The most for this week';
    return [
      this.card(guild, []),
      this.group(monthWords(guild.gifts[0]?.month ?? '')),
      { name: 'Rating', count: number(guild.rating), details: ['Of the whole guild, this month'] },
      { name: 'Your points', count: number(points), details: [more] },
      ...this.fillBounty(),
      ...this.fillGoal(guild),
      ...this.fillGifts(guild),
      ...this.fillSize(guild),
    ];
  }

  private fillBounty(): Body {
    const { options } = this;
    const now = Date.now();
    const { fish, points, open, left } = bountyAt(now, GUILDS);
    const tomorrow = bountyAt(now + DAY, GUILDS).fish;
    const until: Detail = {
      words: open ? `Open for ${moreTime(left)}` : `Opens at ${clock(now + left)}`,
      as: open ? 'taken' : 'todo',
    };
    return [
      this.group('Bounty'),
      {
        key: 'bounty',
        picture: options.fishPicture(fish),
        name: bountyName(fish, options.isKnown(fish)),
        details: [
          until,
          `${points} points more for each`,
          `Tomorrow: ${bountyName(tomorrow, options.isKnown(tomorrow))}`,
        ],
      },
    ];
  }

  private fillGoal(guild: GuildView): Body {
    const goal = GUILDS.goals.find(({ id }) => id === guild.goal.id);
    if (!goal) return [];
    const { target, done, mine } = guild.goal;
    const part = goalPart(goal, GUILDS);
    const take = this.goButton('Take', () => this.options.request({ type: 'prize' }));
    take.setAttribute('aria-label', 'Take the prize of the goal');
    const yours = mine >= part ? `Your part is done: ${mine}` : `Your part: ${mine} of ${part}`;
    return [
      this.group("This week's goal"),
      {
        key: 'goal',
        name: goal.words.replace('{n}', number(target)),
        count: `${number(Math.min(done, target))}`,
        details: [yours, `The guild: ${number(Math.min(done, target))} of ${number(target)}`],
        buttons: guild.prizes > 0 ? [take] : [],
      },
      this.meter(done / target),
    ];
  }

  /** Gifts of this month and the last that the player may take now. */
  private giftsToTake(guild: GuildView): { month: string; giftId: string }[] {
    if (Date.now() - guild.since < GUILDS.taking.days * DAY) return [];
    return guild.gifts.flatMap(({ month, rating, mine, taken }) =>
      mine < GUILDS.taking.points
        ? []
        : GUILDS.gifts
            .filter((gift) => rating >= gift.rating && !taken.includes(gift.id))
            .map((gift) => ({ month, giftId: gift.id })),
    );
  }

  private fillGifts(guild: GuildView): Body {
    const [now, before] = guild.gifts;
    const ready = this.giftsToTake(guild);
    const take = (month: string, giftId: string): HTMLButtonElement | undefined =>
      ready.some((one) => one.month === month && one.giftId === giftId)
        ? this.goButton('Take', () => this.options.request({ type: 'gift', giftId, month }))
        : undefined;
    const body: Body = [this.group('Gifts for each member')];
    for (const gift of GUILDS.gifts) {
      // What waits from last month, first.
      const late = before && take(before.month, gift.id);
      if (!late) continue;
      const details = [monthWords(before.month)];
      body.push({ key: `late ${gift.id}`, name: giftWords(gift), details, buttons: [late] });
    }
    for (const gift of GUILDS.gifts) {
      const mark = `At a rating of ${number(gift.rating)}`;
      const button = now && take(now.month, gift.id);
      const isTaken = now?.taken.includes(gift.id);
      body.push({
        key: gift.id,
        name: giftWords(gift),
        details: [isTaken ? 'Taken' : mark],
        ...(button ? { buttons: [button] } : { locked: true }),
      });
    }
    const { days, points } = GUILDS.taking;
    body.push(
      this.text(`They ask for ${days} days in the guild and ${points} points of your own.`),
    );
    return body;
  }

  private fillSize(guild: GuildView): Body {
    const next = nextSize(guild.places, GUILDS);
    const body: Body = [
      this.group('Size'),
      this.line(
        'Room for',
        `${guild.places} members, and ${this.fishRoom(guild)} fish in the hall`,
      ),
    ];
    if (!next) return body;
    if (guild.best < next.rating) {
      body.push(
        this.text(
          `Room for ${next.places} asks for a month with a rating of ${number(next.rating)}, and ${coins(next.coins)}. The best month so far: ${number(guild.best)}.`,
        ),
      );
      return body;
    }
    body.push(
      this.text(
        `Room for ${next.places}: ${number(guild.purse)} of ${coins(next.coins)} paid in. They never come out again.`,
      ),
      this.meter(guild.purse / next.coins),
    );
    const left = next.coins - guild.purse;
    const pays = [...new Set(PAYS.map((sum) => Math.min(sum, left)))].map((sum) => {
      const pay = this.button(number(sum), () =>
        this.ask(`Pay ${coins(sum)} into the guild for good?`, () =>
          this.options.request({ type: 'pay', coins: sum }),
        ),
      );
      pay.disabled = this.purse < sum;
      pay.setAttribute('aria-label', `Pay in ${coins(sum)}`);
      return pay;
    });
    body.push(this.pick(...pays));
    return body;
  }

  /** How many fish the guild's hall has room for, in the tanks that its size opens. */
  private fishRoom({ places }: GuildView): number {
    const open = tanksOpen(places, GUILDS);
    return AQUARIUM.tanks
      .filter(({ id }) => open.includes(id))
      .reduce((sum, { holds }) => sum + holds, 0);
  }

  private fillMembers(guild: GuildView): Body {
    const order = ['founder', 'officer', 'member'] as const;
    const roll = [...guild.roll].sort(
      (a, b) =>
        order.indexOf(a.rank) - order.indexOf(b.rank) || Number(b.online) - Number(a.online),
    );
    const rows = roll.map((member): Row => {
      const { ref, rank, name, here, online, points, mine } = member;
      const where = mine ? 'You' : here ? 'In this sea' : online ? 'Playing' : 'Offline';
      const more = this.button('More', () => this.goTo({ member: ref }));
      more.setAttribute('aria-label', `What to do about ${name}`);
      return {
        key: ref,
        name,
        count: points ? number(points) : undefined,
        details: [{ words: where, as: online ? 'taken' : 'todo' }, RANK_WORDS[rank]],
        buttons: this.acts(guild, member).length > 0 ? [more] : [],
      };
    });
    return [...rows, this.text('The ten with the most points this month show them.')];
  }

  /** What the player may do about another member. */
  private acts(guild: GuildView, { ref, name, rank, mine }: GuildMemberView): HTMLButtonElement[] {
    if (mine) return [];
    const { options } = this;
    const acts: HTMLButtonElement[] = [];
    if (mayDo(guild.rank, 'ranks') && rank !== 'founder') {
      const to = rank === 'officer' ? 'member' : 'officer';
      acts.push(
        this.button(to === 'officer' ? 'Make an officer' : 'Make a member again', () => {
          options.request({ type: 'rank', ref, rank: to });
          this.goTo('members');
        }),
      );
    }
    if (mayRemove(guild.rank, rank)) {
      acts.push(
        this.button('Put out of the guild', () =>
          this.ask(`Put ${name} out of the guild? They are not told who did it.`, () => {
            options.request({ type: 'remove', ref });
            this.at = 'members';
          }),
        ),
      );
    }
    return acts;
  }

  private drawMember(guild: GuildView, ref: string): ListPage {
    const member = guild.roll.find((one) => one.ref === ref);
    return {
      title: member?.name ?? 'Member',
      body: member
        ? [this.text(RANK_WORDS[member.rank]), this.choicesOf(...this.acts(guild, member))]
        : [],
      foot: [this.back('members'), this.closing()],
    };
  }

  private fillNews(guild: GuildView): Body {
    if (guild.news.length === 0) return [this.text('Nothing yet.')];
    return guild.news.map((news, i) => ({
      key: `${i}`,
      name: newsWords(news),
      details: [`${dayWords(news.at)}, ${clock(news.at)}`],
    }));
  }

  // ------------------------------------------------------------ running one

  private fillRun(guild: GuildView): Body {
    const { options } = this;
    const { joining, words } = guild;
    const asks = guild.asks.filter(({ kind }) => kind === 'request');
    const invited = guild.asks.filter(({ kind }) => kind === 'invite');
    const body: Body = [this.group('Who asks to join')];
    if (asks.length === 0) body.push(this.text('Nobody just now.'));
    for (const { id, name } of asks) {
      const answer = (yes: boolean) => (): void => options.request({ type: 'answer', id, yes });
      const [no, yes] = [this.button('No', answer(false)), this.goButton('Yes', answer(true))];
      no.setAttribute('aria-label', `No to ${name}`);
      yes.setAttribute('aria-label', `Yes to ${name}`);
      body.push({ key: id, name, buttons: [no, yes] });
    }
    body.push(
      this.group('Invite by name'),
      this.bar(
        this.invited,
        this.button('Invite', () => this.inviteByName()),
      ),
    );
    if (invited.length > 0) {
      const names = invited.map(({ name }) => name).join(', ');
      body.push(this.text(`Invited, and not answered: ${names}`));
    }
    body.push(
      this.group('Who may join'),
      this.joiningRow(joining, (chosen) =>
        options.request({ type: 'joining', joining: chosen, words }),
      ),
      this.group(`What it says of itself, up to ${GUILDS.mostWords}`),
      this.wordsRow(words, (chosen) =>
        options.request({ type: 'joining', joining, words: chosen }),
      ),
    );
    if (!mayDo(guild.rank, 'crest')) return body;
    body.push(
      this.group('For the founder'),
      this.choicesOf(
        this.button('Crest', () => {
          this.takeCrest(guild.crest);
          this.goTo('crest');
        }),
        this.button('Name and tag', () => {
          this.name.value = guild.name;
          this.tag.value = guild.tag;
          this.goTo('name');
        }),
        this.button('Hand over', () => this.goTo('heir')),
      ),
    );
    return body;
  }

  private inviteByName(): void {
    const name = this.invited.value.trim();
    if (!name) return;
    this.invited.value = '';
    this.options.request({ type: 'inviteName', name });
  }

  private drawCrest(): ListPage {
    const use = this.goButton('Use it', () =>
      this.options.request({ type: 'crest', crest: crestText(this.crest) }),
    );
    return { title: 'Crest', body: [this.maker()], foot: [this.back('run'), use] };
  }

  private drawName({ name, tag }: GuildView): ListPage {
    this.checkTyped();
    return {
      title: 'Name and tag',
      body: [
        this.text(`Now: ${name} [${tag}]. It can change once in ${GUILDS.renameDays} days.`),
        this.group('Name'),
        this.bar(this.name),
        this.group('Tag'),
        this.bar(this.tag),
        this.typed,
      ],
      foot: [
        this.back('run'),
        this.goButton('Change', () => this.options.request({ type: 'rename', ...this.typing })),
      ],
    };
  }

  private drawHeir({ heir, roll }: GuildView): ListPage {
    const { options } = this;
    const body: Body = [];
    if (heir) {
      const back = this.button('Undo', () => options.request({ type: 'handOver', ref: null }));
      back.setAttribute('aria-label', 'Take it back');
      const details = [`Leads the guild from ${dayWords(heir.at)}`];
      body.push({ key: 'heir', name: heir.name, details, buttons: [back] });
    }
    const days = GUILDS.handOverDays;
    body.push(
      this.text(
        `Whoever you choose leads the guild ${days} days later. Everybody can see it, and you can take it back until then.`,
      ),
    );
    for (const { ref, name, rank, mine } of roll) {
      if (mine || name === heir?.name) continue;
      const choose = this.button('Choose', () =>
        this.ask(`Hand the guild to ${name} in ${days} days?`, () =>
          options.request({ type: 'handOver', ref }),
        ),
      );
      choose.setAttribute('aria-label', `Choose ${name}`);
      body.push({ key: ref, name, details: [RANK_WORDS[rank]], buttons: [choose] });
    }
    return { title: 'Hand over', body, sides: 1, foot: [this.back('run'), this.closing()] };
  }

  // ------------------------------------------------------------ with the clerk

  private drawClerk(): ListPage {
    const { guild, options } = this;
    const { level, coins: price } = GUILDS.found;
    const found = this.goButton('Found a guild', () => this.goTo('found'));
    found.disabled = options.level() < level || this.purse < price;
    const wares = GUILDS.gear.map(({ id, kind, name, description, rating, price: asks }): Row => {
      // A look is named by the part it is for, and a flag is no thing of one's own.
      const thing =
        kind === 'flag' ? undefined : kind === 'look' ? { kind, id: `back/${id}` } : { kind, id };
      const about = { name, ...(thing && { thing }) };
      if (options.owns(id)) {
        return { ...about, count: 'Yours', details: [description], locked: true };
      }
      const count = coinCount(asks);
      if (!guild || guild.best < rating) {
        const words = `In a guild that had a month with a rating of ${number(rating)}`;
        return { ...about, count, details: [{ words, as: 'todo' }, description], locked: true };
      }
      const buy = this.buyButton('Buy', name, asks, () =>
        this.ask(`Buy the ${name} for ${coins(asks)}?`, () =>
          options.request({ type: 'buy', gearId: id }),
        ),
      );
      return { ...about, count, details: [description], buttons: [buy] };
    });
    return {
      title: 'Guild books',
      body: [
        ...(guild
          ? []
          : [
              this.text(
                `A guild of your own: a name, a tag, a crest, and room for ${GUILDS.sizes[0]?.places ?? 0}. It takes level ${level} and ${coins(price)}.`,
              ),
            ]),
        this.group('For members'),
        ...wares,
      ],
      sides: 1,
      hint: 'It stays yours, and wears the colours of the guild you are in.',
      foot: [...(guild ? [] : [found]), this.closing()],
    };
  }

  private drawFound(): ListPage {
    this.checkTyped();
    const { coins: price } = GUILDS.found;
    const found = this.goButton('Found it', () => {
      const { name, tag } = this.typing;
      const wrong = this.wrongWith(name, tag);
      if (wrong) {
        this.say(wrong);
        return;
      }
      this.ask(`Found ${name} [${tag}] for ${coins(price)}?`, () =>
        this.options.request({
          type: 'found',
          name,
          tag,
          crest: crestText(this.crest),
          words: this.words,
          joining: this.joining,
        }),
      );
    });
    return {
      title: 'A new guild',
      body: [
        this.group('Name'),
        this.bar(this.name),
        this.group('Tag, shown before each name'),
        this.bar(this.tag),
        this.typed,
        this.group('Crest'),
        this.maker(),
        this.group('Who may join'),
        this.joiningRow(this.joining, (joining) => {
          this.joining = joining;
          this.render();
        }),
        this.group(`What it says of itself, up to ${GUILDS.mostWords}`),
        this.wordsRow(this.words, (words) => {
          this.words = words;
          this.render();
        }),
      ],
      foot: [this.back('clerk'), found],
    };
  }

  private get typing(): { name: string; tag: string } {
    return { name: this.name.value.trim(), tag: this.tag.value.trim() };
  }

  private wrongWith(name: string, tag: string): string | undefined {
    if (!guildNameFits(name, GUILDS)) return GUILD_PROBLEMS.name;
    return guildTagFits(tag, GUILDS) ? undefined : GUILD_PROBLEMS.tag;
  }

  private checkTyped(): void {
    const { name, tag } = this.typing;
    // Nothing is wrong with what is not there yet: a fit example stands in for it.
    const wrong = this.wrongWith(name || 'Reedfolk', tag || 'REED');
    this.typed.textContent = wrong ?? '';
    this.typed.hidden = wrong === undefined;
  }

  // ------------------------------------------------------------ the crest maker

  private get crest(): Crest {
    const { shapes, symbols } = GUILDS.crest;
    const { shape, symbol, field, mark } = this.making;
    return {
      shape: shapes[shape]?.id ?? 'round',
      symbol: symbols[symbol]?.id ?? 'fish',
      field,
      mark,
    };
  }

  private takeCrest(text: string): void {
    const crest = crestOf(text);
    if (!crest) return;
    const { shapes, symbols } = GUILDS.crest;
    this.making = {
      shape: shapes.findIndex(({ id }) => id === crest.shape),
      symbol: symbols.findIndex(({ id }) => id === crest.symbol),
      field: crest.field,
      mark: crest.mark,
    };
  }

  /** The crest beside rows of arrows for its shape, its symbol and its two colours. */
  private maker(): HTMLElement {
    const { shapes, symbols, colors } = GUILDS.crest;
    const { shape, symbol, field, mark } = this.making;
    const text = crestText(this.crest);
    const maker = document.createElement('div');
    maker.className = 'maker';
    const shown = document.createElement('div');
    shown.className = 'shown';
    shown.append(crestPicture(text, 5), crestPicture(text));
    const rows = document.createElement('div');
    rows.className = 'rows';
    rows.append(
      this.step('shape', 'Shape', this.text(shapes[shape]?.name ?? ''), shapes.length),
      this.step('symbol', 'Symbol', this.text(symbols[symbol]?.name ?? ''), symbols.length),
      this.step('field', 'Ground', this.swatch(colors[field] ?? 0), colors.length),
      this.step('mark', 'Mark', this.swatch(colors[mark] ?? 0), colors.length),
    );
    maker.append(shown, rows);
    return maker;
  }

  /** One row of the maker: what is chosen, between an arrow to the one before and one to the next. */
  private step(key: keyof Making, label: string, shown: HTMLElement, count: number): HTMLElement {
    const row = this.stepper(
      '',
      { before: `${label}: the one before`, after: `${label}: the next` },
      (by) => {
        const { making } = this;
        // Two of the same colour make no crest.
        do making[key] = (making[key] + by + count) % count;
        while (making.field === making.mark);
        this.render();
      },
    );
    row.children[1]?.replaceWith(shown);
    return row;
  }

  private swatch(color: number): HTMLElement {
    const swatch = document.createElement('div');
    swatch.className = 'swatch';
    swatch.style.backgroundColor = `#${color.toString(16).padStart(6, '0')}`;
    return swatch;
  }

  // ------------------------------------------------------------ pieces

  private goTo(page: Page): void {
    this.at = page;
    this.note = '';
    this.fromTop();
    this.render();
  }

  private card({ id, crest, name, tag, members, places, words }: GuildCard, lines: string[]): Row {
    const said = phrases(words);
    return {
      key: `guild ${id}`,
      picture: crestPicture(crest),
      name: `${name} [${tag}]`,
      details: [...lines, `${members} of ${places} members`, ...(said ? [said] : [])],
    };
  }

  /** Buttons to choose one from, each as wide as the others. */
  private pick(...buttons: HTMLButtonElement[]): HTMLElement {
    const box = document.createElement('div');
    box.className = 'pick';
    box.append(...buttons);
    return box;
  }

  private joiningRow(chosen: GuildJoining, choose: (joining: GuildJoining) => void): HTMLElement {
    return this.pick(
      ...(['open', 'request', 'closed'] as const).map((joining) =>
        this.choice(JOINING_WORDS[joining], joining === chosen, () => choose(joining)),
      ),
    );
  }

  private wordsRow(chosen: readonly string[], choose: (words: string[]) => void): HTMLElement {
    const box = this.pick(
      ...GUILDS.words.map(({ id, words }) => {
        const on = chosen.includes(id);
        const button = this.choice(words, on, () =>
          choose(on ? chosen.filter((one) => one !== id) : [...chosen, id]),
        );
        button.disabled = !on && chosen.length >= GUILDS.mostWords;
        return button;
      }),
    );
    // There are many: two to a line.
    box.classList.add('in-twos');
    return box;
  }

  private choice(label: string, on: boolean, press: () => void): HTMLButtonElement {
    const button = this.button(label, press);
    button.setAttribute('aria-pressed', String(on));
    return button;
  }

  private line(label: string, value: string): HTMLElement {
    const name = document.createElement('b');
    name.textContent = `${label}: `;
    const row = this.text('');
    row.append(name, value);
    return row;
  }

  /** A bar that fills in steps of a fiftieth. */
  private meter(share: number): HTMLElement {
    const bar = document.createElement('div');
    bar.className = 'meter';
    const inside = document.createElement('div');
    inside.style.width = `${Math.floor(Math.min(1, Math.max(0, share)) * 50) * 2}%`;
    bar.append(inside);
    return bar;
  }

  private field(label: string, longest: number): HTMLInputElement {
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = longest;
    input.placeholder = label;
    input.setAttribute('aria-label', label);
    input.autocomplete = 'off';
    input.spellcheck = false;
    return input;
  }

  private bar(...pieces: HTMLElement[]): HTMLElement {
    const bar = document.createElement('div');
    bar.className = 'search';
    bar.append(...pieces);
    return bar;
  }

  private back(to: Page): HTMLButtonElement {
    return this.button('Back', () => this.goTo(to));
  }
}
