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
import { crestColors, crestOf, crestSprite, paletteOf } from '../guild/crests';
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
import { coins, ListPanel } from './ListPanel';
import { paint } from './pixelArt';

type Told = Extract<GuildMessage, { type: 'guild' }>;
type Tab = 'home' | 'members' | 'news' | 'run';

/** What the panel shows: a player's guild in parts, or how to come to one. */
type Page =
  Tab | 'crest' | 'name' | 'found' | 'clerk' | 'heir' | { member: string } | { guild: GuildCard };

export interface GuildPanelOptions {
  request: (request: GuildRequest) => void;
  /** Goes to another tab of People. */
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
    const { guild, told } = this;
    if (!guild) return (told?.invites.length ?? 0) > 0;
    const asks = guild.asks.some(({ kind }) => kind === 'request');
    return guild.prizes > 0 || asks || this.giftsToTake(guild).length > 0;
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

  open(at: 'home' | 'clerk' = 'home'): void {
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
        if (had !== message.guild?.id && this.at !== 'clerk') this.at = 'home';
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
      ask: 'Asked.',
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

  protected override draw(): void {
    const { guild, at } = this;
    if (at === 'clerk') this.drawClerk();
    else if (at === 'found') this.drawFound();
    else if (typeof at === 'object' && 'guild' in at) this.drawOther(at.guild);
    else if (!guild) this.drawOut();
    else if (typeof at === 'object') this.drawMember(guild, at.member);
    else if (at === 'crest') this.drawCrest();
    else if (at === 'name') this.drawName(guild);
    else if (at === 'heir') this.drawHeir(guild);
    else this.drawIn(guild, at);
  }

  /** Whether a question waits for its answer; it is drawn, and nothing else. */
  private drawsQuestion(): boolean {
    if (!this.asking) return false;
    this.drawAsking(this.asking);
    return true;
  }

  // ------------------------------------------------------------ in no guild

  private drawOut(): void {
    this.drawTop();
    const list = this.addList();
    const { told, found, options } = this;
    const known = new Set<string>();
    for (const { id, guild, from } of told?.invites ?? []) {
      known.add(guild.id);
      list.append(
        this.card(
          guild,
          [`${from} invites you`],
          this.button('No', () => options.request({ type: 'answer', id, yes: false })),
          this.go('Join', () => options.request({ type: 'answer', id, yes: true })),
        ),
      );
    }
    for (const { id, guild } of told?.asked ?? []) {
      known.add(guild.id);
      const back = this.button('Take back', () => options.request({ type: 'withdraw', id }));
      list.append(this.card(guild, ['Waiting for their answer'], back));
    }
    if (options.level() < GUILDS.joinLevel) {
      list.append(this.text(`You can join a guild from level ${GUILDS.joinLevel}.`));
    }
    const others = (found ?? []).filter(({ id }) => !known.has(id));
    if (found && others.length === 0) list.append(this.text('No guild found.'));
    for (const guild of others) {
      const more = this.button('Look', () => this.goTo({ guild }));
      more.setAttribute('aria-label', `Look at ${guild.name}`);
      list.append(this.card(guild, [], more));
    }
    const { level, coins: price } = GUILDS.found;
    list.append(
      this.text(
        `Ida Fairlead, on her square by the harbour lane, founds guilds: from level ${level}, for ${coins(price)}.`,
      ),
    );
    this.panel.append(
      this.bar(
        this.search,
        this.button('Find', () => this.find()),
      ),
    );
    this.drawFoot(this.closing());
  }

  private find(): void {
    this.found = undefined;
    this.options.request({ type: 'find', words: this.search.value.trim() });
  }

  /** A guild one is not in, with what can be done about it. */
  private drawOther(guild: GuildCard): void {
    this.panel.append(this.heading(guild.name));
    if (this.drawsQuestion()) return;
    const { options } = this;
    const list = this.addList();
    list.append(
      this.card(guild, [JOINING_WORDS[guild.joining]]),
      this.text(`Rating this month: ${number(guild.rating)}`),
    );
    const ask = this.go(guild.joining === 'open' ? 'Join' : 'Ask to join', () => {
      options.request({ type: 'ask', guildId: guild.id });
      this.goTo('home');
    });
    ask.disabled =
      this.guild !== undefined ||
      guild.joining === 'closed' ||
      guild.members >= guild.places ||
      options.level() < GUILDS.joinLevel;
    const report = this.button('Report', () =>
      this.ask(`Report the name, tag or crest of ${guild.name}? A person looks at it.`, () =>
        options.request({ type: 'report', guildId: guild.id, reason: 'rude' }),
      ),
    );
    this.drawFoot(this.back('home'), report, ask);
  }

  // ------------------------------------------------------------ in one

  private drawIn(guild: GuildView, at: Tab): void {
    this.drawTop();
    this.panel.append(this.card(guild, []));
    if (this.drawsQuestion()) return;
    const runs = mayDo(guild.rank, 'invite');
    const asks = guild.asks.filter(({ kind }) => kind === 'request').length;
    const tabs: Tab[] = ['home', 'members', 'news', ...(runs ? (['run'] as const) : [])];
    const tab = tabs.includes(at) ? at : 'home';
    const names = {
      home: 'Month',
      members: 'Members',
      news: 'News',
      run: asks > 0 ? `Run (${asks})` : 'Run',
    };
    this.panel.append(
      this.tabs(tabs, names, tab, (chosen) => {
        this.at = chosen;
        this.fromTop();
      }),
    );
    const list = this.addList();
    if (tab === 'members') this.fillMembers(list, guild);
    else if (tab === 'news') this.fillNews(list, guild);
    else if (tab === 'run') this.fillRun(list, guild);
    else this.fillMonth(list, guild);
    this.drawFoot(
      this.button('Chat', () => {
        this.close();
        this.options.chat();
      }),
      this.button('Leave', () =>
        this.ask(this.leaveWords(guild), () => this.options.request({ type: 'leave' })),
      ),
      this.closing(),
    );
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

  private fillMonth(list: HTMLElement, guild: GuildView): void {
    const { left, points } = guild.mine;
    const more = left > 0 ? `${number(left)} more can count this week` : 'the most for this week';
    list.append(
      this.text(monthWords(guild.gifts[0]?.month ?? ''), 'label'),
      this.line('Rating', number(guild.rating)),
      this.line('Your points', `${number(points)}, ${more}`),
    );
    this.fillBounty(list);
    this.fillGoal(list, guild);
    this.fillGifts(list, guild);
    this.fillSize(list, guild);
  }

  private fillBounty(list: HTMLElement): void {
    const { options } = this;
    const now = Date.now();
    const { fish, points, open, left } = bountyAt(now, GUILDS);
    const tomorrow = bountyAt(now + DAY, GUILDS).fish;
    const row = this.row(options.fishPicture(fish), bountyName(fish, options.isKnown(fish)), [
      `${points} points more for each`,
      open ? `Open for ${moreTime(left)}` : `Opens at ${clock(now + left)}`,
      `Tomorrow: ${bountyName(tomorrow, options.isKnown(tomorrow))}`,
    ]);
    if (open) row.classList.add('lit');
    list.append(this.text('Bounty', 'label'), row);
  }

  private fillGoal(list: HTMLElement, guild: GuildView): void {
    const goal = GUILDS.goals.find(({ id }) => id === guild.goal.id);
    if (!goal) return;
    const { target, done, mine } = guild.goal;
    const part = goalPart(goal, GUILDS);
    const take = this.go('Take', () => this.options.request({ type: 'prize' }));
    take.setAttribute('aria-label', 'Take the prize of the goal');
    const yours = mine >= part ? `Your part is done: ${mine}` : `Your part: ${mine} of ${part}`;
    list.append(
      this.text("This week's goal", 'label'),
      this.row(
        undefined,
        goal.words.replace('{n}', number(target)),
        [`${number(Math.min(done, target))} of ${number(target)}`, yours],
        ...(guild.prizes > 0 ? [take] : []),
      ),
      this.meter(done / target),
    );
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

  private fillGifts(list: HTMLElement, guild: GuildView): void {
    const [now, before] = guild.gifts;
    const ready = this.giftsToTake(guild);
    const take = (month: string, giftId: string): HTMLButtonElement | undefined =>
      ready.some((one) => one.month === month && one.giftId === giftId)
        ? this.go('Take', () => this.options.request({ type: 'gift', giftId, month }))
        : undefined;
    list.append(this.text('Gifts for each member', 'label'));
    for (const gift of GUILDS.gifts) {
      // What waits from last month, first.
      const late = before && take(before.month, gift.id);
      if (late) list.append(this.row(undefined, giftWords(gift), [monthWords(before.month)], late));
    }
    for (const gift of GUILDS.gifts) {
      const mark = `At a rating of ${number(gift.rating)}`;
      const button = now && take(now.month, gift.id);
      if (button) list.append(this.row(undefined, giftWords(gift), [mark], button));
      else {
        const taken = now?.taken.includes(gift.id);
        list.append(this.lockedRow(undefined, giftWords(gift), [taken ? 'Taken' : mark]));
      }
    }
    const { days, points } = GUILDS.taking;
    list.append(
      this.text(`They ask for ${days} days in the guild and ${points} points of your own.`),
    );
  }

  private fillSize(list: HTMLElement, guild: GuildView): void {
    const next = nextSize(guild.places, GUILDS);
    list.append(
      this.text('Size', 'label'),
      this.line(
        'Room for',
        `${guild.places} members, and ${this.fishRoom(guild)} fish in the hall`,
      ),
    );
    if (!next) return;
    if (guild.best < next.rating) {
      list.append(
        this.text(
          `Room for ${next.places} asks for a month with a rating of ${number(next.rating)}, and ${coins(next.coins)}. The best month so far: ${number(guild.best)}.`,
        ),
      );
      return;
    }
    list.append(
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
    list.append(this.packs(...pays));
  }

  /** How many fish the guild's hall has room for, in the tanks that its size opens. */
  private fishRoom({ places }: GuildView): number {
    const open = tanksOpen(places, GUILDS);
    return AQUARIUM.tanks
      .filter(({ id }) => open.includes(id))
      .reduce((sum, { holds }) => sum + holds, 0);
  }

  private fillMembers(list: HTMLElement, guild: GuildView): void {
    const order = ['founder', 'officer', 'member'] as const;
    const roll = [...guild.roll].sort(
      (a, b) =>
        order.indexOf(a.rank) - order.indexOf(b.rank) || Number(b.online) - Number(a.online),
    );
    for (const member of roll) {
      const { ref, rank, name, here, online, points, mine } = member;
      const where = mine ? 'You' : here ? 'In this sea' : online ? 'Playing' : 'Offline';
      const words = [RANK_WORDS[rank], where, ...(points ? [`${number(points)} points`] : [])];
      const row = this.row(undefined, name, [words.join(', ')]);
      if (online) row.classList.add('online');
      if (this.acts(guild, member).length > 0) {
        const more = this.button('More', () => this.goTo({ member: ref }));
        more.setAttribute('aria-label', `What to do about ${name}`);
        row.append(more);
      }
      list.append(row);
    }
    list.append(this.text('The ten with the most points this month show them.'));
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

  private drawMember(guild: GuildView, ref: string): void {
    const member = guild.roll.find((one) => one.ref === ref);
    this.panel.append(this.heading(member?.name ?? 'Member'));
    if (this.drawsQuestion()) return;
    const list = this.addList();
    list.classList.add('choices');
    if (member) list.append(this.text(RANK_WORDS[member.rank]), ...this.acts(guild, member));
    this.drawFoot(this.back('members'), this.closing());
  }

  private fillNews(list: HTMLElement, guild: GuildView): void {
    if (guild.news.length === 0) list.append(this.text('Nothing yet.'));
    for (const news of guild.news) {
      list.append(
        this.row(undefined, newsWords(news), [`${dayWords(news.at)}, ${clock(news.at)}`]),
      );
    }
  }

  // ------------------------------------------------------------ running one

  private fillRun(list: HTMLElement, guild: GuildView): void {
    const { options } = this;
    const { joining, words } = guild;
    const asks = guild.asks.filter(({ kind }) => kind === 'request');
    const invited = guild.asks.filter(({ kind }) => kind === 'invite');
    list.append(this.text('Who asks to join', 'label'));
    if (asks.length === 0) list.append(this.text('Nobody just now.'));
    for (const { id, name } of asks) {
      const answer = (yes: boolean) => (): void => options.request({ type: 'answer', id, yes });
      const [no, yes] = [this.button('No', answer(false)), this.go('Yes', answer(true))];
      no.setAttribute('aria-label', `No to ${name}`);
      yes.setAttribute('aria-label', `Yes to ${name}`);
      list.append(this.row(undefined, name, [], no, yes));
    }
    list.append(
      this.text('Invite by name', 'label'),
      this.bar(
        this.invited,
        this.button('Invite', () => this.inviteByName()),
      ),
    );
    if (invited.length > 0) {
      const names = invited.map(({ name }) => name).join(', ');
      list.append(this.text(`Invited, and not answered: ${names}`));
    }
    list.append(
      this.text('Who may join', 'label'),
      this.joiningRow(joining, (chosen) =>
        options.request({ type: 'joining', joining: chosen, words }),
      ),
      this.text(`What it says of itself, up to ${GUILDS.mostWords}`, 'label'),
      this.wordsRow(words, (chosen) =>
        options.request({ type: 'joining', joining, words: chosen }),
      ),
    );
    if (!mayDo(guild.rank, 'crest')) return;
    list.append(
      this.text('For the founder', 'label'),
      this.packs(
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
  }

  private inviteByName(): void {
    const name = this.invited.value.trim();
    if (!name) return;
    this.invited.value = '';
    this.options.request({ type: 'inviteName', name });
  }

  private drawCrest(): void {
    this.panel.append(this.heading('Crest'));
    this.fillMaker(this.addList());
    this.drawFoot(
      this.back('run'),
      this.go('Use it', () =>
        this.options.request({ type: 'crest', crest: crestText(this.crest) }),
      ),
    );
  }

  private drawName({ name, tag }: GuildView): void {
    this.panel.append(this.heading('Name and tag'));
    this.addList().append(
      this.text(`Now: ${name} [${tag}]. It can change once in ${GUILDS.renameDays} days.`),
      this.text('Name', 'label'),
      this.bar(this.name),
      this.text('Tag', 'label'),
      this.bar(this.tag),
      this.typed,
    );
    this.checkTyped();
    this.drawFoot(
      this.back('run'),
      this.go('Change', () => this.options.request({ type: 'rename', ...this.typing })),
    );
  }

  private drawHeir({ heir, roll }: GuildView): void {
    this.panel.append(this.heading('Hand over'));
    if (this.drawsQuestion()) return;
    const { options } = this;
    const list = this.addList();
    if (heir) {
      const back = this.button('Take it back', () =>
        options.request({ type: 'handOver', ref: null }),
      );
      list.append(
        this.row(undefined, heir.name, [`Leads the guild from ${dayWords(heir.at)}`], back),
      );
    }
    const days = GUILDS.handOverDays;
    list.append(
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
      list.append(this.row(undefined, name, [RANK_WORDS[rank]], choose));
    }
    this.drawFoot(this.back('run'), this.closing());
  }

  // ------------------------------------------------------------ with the clerk

  private drawClerk(): void {
    this.panel.append(this.heading('Guild books'));
    if (this.drawsQuestion()) return;
    const { guild, options } = this;
    const list = this.addList();
    if (!guild) {
      const { level, coins: price } = GUILDS.found;
      const found = this.go('Found a guild', () => this.goTo('found'));
      found.disabled = options.level() < level || this.purse < price;
      list.append(
        this.text(
          `A guild of your own: a name, a tag, a crest, and room for ${GUILDS.sizes[0]?.places ?? 0}. It takes level ${level} and ${coins(price)}.`,
        ),
        this.actions(found),
      );
    }
    list.append(this.text('For members', 'label'));
    for (const { id, name, description, rating, price } of GUILDS.gear) {
      if (options.owns(id)) {
        list.append(this.lockedRow(undefined, name, [description, 'Yours']));
      } else if (!guild || guild.best < rating) {
        const needs = `${coins(price)}, in a guild that had a month with a rating of ${number(rating)}`;
        list.append(this.lockedRow(undefined, name, [description, needs]));
      } else {
        const buy = this.buyButton('Buy', name, price, () =>
          this.ask(`Buy the ${name} for ${coins(price)}?`, () =>
            options.request({ type: 'buy', gearId: id }),
          ),
        );
        list.append(this.row(undefined, `${name}   ${coins(price)}`, [description], buy));
      }
    }
    list.append(
      this.text('What you buy stays yours, and wears the colours of whichever guild you are in.'),
    );
    this.drawFoot(this.closing());
  }

  private drawFound(): void {
    this.panel.append(this.heading('A new guild'));
    if (this.drawsQuestion()) return;
    const list = this.addList();
    list.append(
      this.text('Name', 'label'),
      this.bar(this.name),
      this.text('Tag, shown before each name', 'label'),
      this.bar(this.tag),
      this.typed,
      this.text('Crest', 'label'),
    );
    this.fillMaker(list);
    list.append(
      this.text('Who may join', 'label'),
      this.joiningRow(this.joining, (joining) => {
        this.joining = joining;
        this.render();
      }),
      this.text(`What it says of itself, up to ${GUILDS.mostWords}`, 'label'),
      this.wordsRow(this.words, (words) => {
        this.words = words;
        this.render();
      }),
    );
    this.checkTyped();
    const { coins: price } = GUILDS.found;
    this.drawFoot(
      this.back('clerk'),
      this.go('Found it', () => {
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
      }),
    );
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
  private fillMaker(list: HTMLElement): void {
    const { shapes, symbols, colors } = GUILDS.crest;
    const { shape, symbol, field, mark } = this.making;
    const text = crestText(this.crest);
    const maker = document.createElement('div');
    maker.className = 'maker';
    const shown = document.createElement('div');
    shown.className = 'shown';
    shown.append(this.crestPicture(text, 5), this.crestPicture(text));
    const rows = document.createElement('div');
    rows.className = 'rows';
    rows.append(
      this.step('shape', 'Shape', this.text(shapes[shape]?.name ?? ''), shapes.length),
      this.step('symbol', 'Symbol', this.text(symbols[symbol]?.name ?? ''), symbols.length),
      this.step('field', 'Ground', this.swatch(colors[field] ?? 0), colors.length),
      this.step('mark', 'Mark', this.swatch(colors[mark] ?? 0), colors.length),
    );
    maker.append(shown, rows);
    list.append(maker);
  }

  /** One row of the maker: what is chosen, between an arrow to the one before and one to the next. */
  private step(key: keyof Making, label: string, shown: HTMLElement, count: number): HTMLElement {
    const turn = (by: number) => (): void => {
      const { making } = this;
      // Two of the same colour make no crest.
      do making[key] = (making[key] + by + count) % count;
      while (making.field === making.mark);
      this.render();
    };
    const row = document.createElement('div');
    row.className = 'step';
    const [before, after] = [this.button('<', turn(-1)), this.button('>', turn(1))];
    before.setAttribute('aria-label', `${label}: the one before`);
    after.setAttribute('aria-label', `${label}: the next`);
    row.append(before, shown, after);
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

  /** The tabs of People, of which this is one. */
  private drawTop(): void {
    this.panel.append(
      this.heading('People'),
      this.tabs(
        ['here', 'friends', 'guild'],
        { here: 'Here', friends: 'Friends', guild: 'Guild' },
        'guild',
        (tab) => {
          if (tab !== 'guild') this.options.people(tab);
        },
      ),
    );
  }

  private crestPicture(text: string, scale = 2): HTMLCanvasElement {
    const crest = crestOf(text);
    const canvas = document.createElement('canvas');
    canvas.className = 'crest';
    canvas.setAttribute('aria-hidden', 'true');
    const ratio = window.devicePixelRatio;
    const pixel = Math.max(1, Math.round(scale * ratio));
    if (crest) paint(canvas, crestSprite(crest), paletteOf(crestColors(text)), pixel, ratio);
    return canvas;
  }

  private card(
    { crest, name, tag, members, places, words }: GuildCard,
    lines: string[],
    ...buttons: HTMLElement[]
  ): HTMLElement {
    const said = phrases(words);
    return this.row(
      this.crestPicture(crest),
      `${name} [${tag}]`,
      [`${members} of ${places} members`, ...(said ? [said] : []), ...lines],
      ...buttons,
    );
  }

  /** Buttons side by side, as many to a line as fit. */
  private packs(...buttons: HTMLButtonElement[]): HTMLElement {
    const box = document.createElement('div');
    box.className = 'packs';
    box.append(...buttons);
    return box;
  }

  private joiningRow(chosen: GuildJoining, choose: (joining: GuildJoining) => void): HTMLElement {
    return this.packs(
      ...(['open', 'request', 'closed'] as const).map((joining) =>
        this.choice(JOINING_WORDS[joining], joining === chosen, () => choose(joining)),
      ),
    );
  }

  private wordsRow(chosen: readonly string[], choose: (words: string[]) => void): HTMLElement {
    return this.packs(
      ...GUILDS.words.map(({ id, words }) => {
        const on = chosen.includes(id);
        const button = this.choice(words, on, () =>
          choose(on ? chosen.filter((one) => one !== id) : [...chosen, id]),
        );
        button.disabled = !on && chosen.length >= GUILDS.mostWords;
        return button;
      }),
    );
  }

  private choice(label: string, on: boolean, press: () => void): HTMLButtonElement {
    const button = on ? this.go(label, press) : this.button(label, press);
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

  private addList(): HTMLElement {
    const list = this.listBox();
    this.panel.append(list);
    return list;
  }

  private go(label: string, press: () => void): HTMLButtonElement {
    const button = this.button(label, press);
    button.className = 'go';
    return button;
  }

  private back(to: Page): HTMLButtonElement {
    return this.button('Back', () => this.goTo(to));
  }

  private closing(): HTMLButtonElement {
    return this.button('Close', () => this.close());
  }

  private drawFoot(...buttons: HTMLButtonElement[]): void {
    if (this.note) this.panel.append(this.text(this.note, 'warning'));
    this.panel.append(this.actions(...buttons));
  }
}
