import { AQUARIUM, BREATH, type Earn, type FishSpecies, HOLD_RULES, SOCIAL } from '@fishly/content';
import type {
  ActRequest,
  BagView,
  FishVariant,
  PeopleMessage,
  PeopleRequest,
  TradeMessage,
  TradeRequest,
} from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import { GuildSide, type GuildWorld } from '../guild/GuildSide';
import { AskCard } from '../ui/AskCard';
import type { ChatPanel } from '../ui/ChatPanel';
import { EmoteTray } from '../ui/EmoteTray';
import type { TabLook } from '../ui/GameWindow';
import {
  type Here,
  PEOPLE_PROBLEMS,
  PeoplePanel,
  type PlayerAct,
  STAYS_WORDS,
} from '../ui/PeoplePanel';
import { type PeopleTab, peopleTabs } from '../ui/peopleTabs';
import type { SettingsPanel } from '../ui/SettingsPanel';
import type { TopBar } from '../ui/TopBar';
import { TradePanel } from '../ui/TradePanel';
import { OVER_WORDS, TRADE_PROBLEMS } from '../ui/tradeWords';
import { takeLink } from './friendLink';
import './social.css';

/** Finding a friend ends this near them, in metres. */
const FOUND = 10;
/** How high the marker bobs over a friend, above their name. */
const OVER_FRIEND = 3.2;

/** What it needs of the page round it. */
export interface SocialWorld
  extends Pick<
    GuildWorld,
    'askGuild' | 'coins' | 'isKnown' | 'fishPicture' | 'owns' | 'brought' | 'changed'
  > {
  askPeople: (request: PeopleRequest) => void;
  act: (request: ActRequest) => void;
  askTrade: (request: TradeRequest) => void;
  /** Opens the window in which something is chosen for a friend. */
  gift: (friend: string) => void;
  /** Goes to a friend's sea with the room's ticket. */
  moveTo: (ticket: unknown) => void;
  say: (words: string) => void;
  sound: (name: 'questStep' | 'bell' | 'stamp') => void;
  /** Everybody else here, where they are and the hall they are in. */
  /** The door to take towards somebody on another floor of the sea's own map. */
  wayTo: (at: { x: number; z: number }) => { x: number; z: number } | undefined;
  others: () => { id: string; name: string; inside: string; at: THREE.Vector3 }[];
  player: THREE.Vector3;
  /** Whether the player has done what something asks for, such as an emote with a tool in it. */
  hasEarned: (earn: Earn) => boolean;
  /** Whether nothing is on the line and no other screen is open. */
  isFree: () => boolean;
  /** The small spells of the castle school that they know, and how one is said. */
  spells: () => readonly { id: string; name: string }[];
  saySpell: (id: string) => void;
  /** Calls off a cast and shuts the other panels, unless a fish is on. Says whether it could. */
  makeWay: () => boolean;
  /** Looks for the aquarium of a player, at its doors. */
  visit: (name: string) => void;
  isAtDoors: () => boolean;
  level: () => number;
  bag: () => BagView | undefined;
  /** Small pictures for the slots of a trade. */
  smallFish: (species: FishSpecies, variant: FishVariant) => Promise<ImageData | undefined>;
  bobberPicture: (id: string) => Promise<ImageData | undefined>;
  chat: ChatPanel;
  topBar: TopBar;
  settings: SettingsPanel;
}

/** A friend the marker leads to. */
interface Finding {
  playerId: string;
  name: string;
}

/**
 * Everything on the page about other people: the People panel, the cards on
 * which they ask for things, the emote tray, and the way to a friend. The
 * room decides all of it.
 */
export class SocialSide {
  readonly people: PeoplePanel;
  readonly emotes: EmoteTray;
  readonly card = new AskCard();
  readonly trade: TradePanel;
  readonly guild: GuildSide;
  private finding: Finding | undefined;

  constructor(private readonly world: SocialWorld) {
    this.people = new PeoplePanel({
      request: world.askPeople,
      here: () => this.here(),
      acts: (player) => this.acts(player),
      finding: () => this.finding?.playerId,
      find: (friend) => this.find(friend),
      gift: world.gift,
      tabs: () => this.tabs(),
      guild: (tab) => {
        this.people.close();
        this.guild.panel.open(tab === 'join' ? 'home' : tab);
      },
      askPast: () => world.askTrade({ type: 'past' }),
      reportTrade: (tradeId, reason) => world.askTrade({ type: 'report', tradeId, reason }),
    });
    this.trade = new TradePanel({
      request: world.askTrade,
      bag: world.bag,
      fish: world.smallFish,
      bobber: world.bobberPicture,
    });
    this.guild = new GuildSide({
      ...world,
      tabs: () => this.tabs(),
      people: (tab) => {
        this.guild.panel.close();
        this.people.open(tab);
      },
      changed: () => {
        this.showWaiting();
        world.changed();
      },
    });
    /** The heaviest fish in the bag is the one to hold up. */
    const heaviest = () =>
      world
        .bag()
        ?.fish.reduce<BagView['fish'][number] | undefined>(
          (best, one) => (best && best.grams >= one.grams ? best : one),
          undefined,
        );
    this.emotes = new EmoteTray({
      emotes: SOCIAL.emotes.filter(({ apart }) => !apart),
      fishPoses: SOCIAL.fishPoses,
      play: (id) => world.act({ type: 'emote', id }),
      holdUp: (pose) => {
        const fish = heaviest();
        if (fish) world.act({ type: 'show', itemId: fish.id, pose });
      },
      spells: world.spells,
      saySpell: world.saySpell,
      mayOpen: world.isFree,
      has: world.hasEarned,
      heaviest: () => heaviest()?.grams,
    });
  }

  /** Whether a panel of these is open, which holds the player still. */
  get isOpen(): boolean {
    return this.people.isOpen || this.trade.isOpen || this.guild.panel.isOpen;
  }

  close(): void {
    this.people.close();
    this.guild.panel.close();
    this.emotes.close();
  }

  /** The tabs of People, which two panels share. */
  private tabs(): TabLook<PeopleTab>[] {
    const { asks, gives, guild } = this.guild.panel;
    return peopleTabs({
      rank: guild?.rank,
      friendAsks: this.people.waiting,
      guildAsks: asks,
      gifts: gives,
    });
  }

  /** Something waits on the People button: an ask, an invitation, a prize. */
  private showWaiting(): void {
    const alert = this.people.waiting > 0 || this.guild.panel.waiting;
    this.world.topBar.setLook('people', { alert });
  }

  /** The guild clerk's books. */
  openClerk(): void {
    if (this.world.makeWay()) this.guild.panel.open('clerk');
  }

  togglePeople(): void {
    if (this.people.isOpen || this.guild.panel.isOpen) this.close();
    else if (this.world.makeWay()) this.people.open();
  }

  /** The page of a player whose line was chosen in chat. */
  openAt(id: string, name: string): void {
    const here = this.here().find((one) => one.id === id) ?? { id, name, away: 0 };
    if (this.world.makeWay()) this.people.openAt(here);
  }

  /** Escape, with no panel open to take it. */
  escape(): void {
    this.emotes.close();
    this.card.dismiss();
  }

  /** In a sea: a link that this page was opened by goes to the room, once. */
  followLink(): void {
    const token = takeLink();
    if (token) this.world.askPeople({ type: 'follow', token });
  }

  heardPeople(message: PeopleMessage): void {
    const { world, people } = this;
    switch (message.type) {
      case 'people':
        people.update(message);
        world.settings.setPrivacy(message.privacy);
        this.showWaiting();
        break;
      case 'sent':
        this.tell('Sent.');
        break;
      case 'asked':
        world.sound('bell');
        this.card.ask({
          words: `${message.name} wants to be friends.`,
          yes: 'Yes',
          no: 'Later',
          answer: (yes) => {
            if (yes) world.askPeople({ type: 'answer', id: message.id, yes });
          },
        });
        break;
      case 'friends':
        world.sound('questStep');
        this.tell(`You and ${message.name} are friends.`);
        break;
      case 'came':
        world.say(`${message.name} came to join you.`);
        break;
      case 'seat':
        people.close();
        world.say(`Off to ${message.name}...`);
        world.moveTo(message.reservation);
        break;
      case 'linked':
        this.tell(
          `You and ${message.name} are friends. ${STAYS_WORDS[message.stays] ?? 'Join them under People.'}`,
        );
        break;
      case 'reported':
        this.tell('Thanks. Your report was sent for review.');
        break;
      case 'refused':
        this.tell(PEOPLE_PROBLEMS[message.problem]);
        break;
      case 'paused':
        break;
    }
  }

  heardTrade(message: TradeMessage): void {
    const { world, people, trade } = this;
    switch (message.type) {
      case 'asked':
        world.sound('bell');
        this.card.ask({
          words: `${message.name} wants to trade.`,
          yes: 'Trade',
          no: 'No thanks',
          seconds: message.seconds,
          answer: (yes) => {
            if (!yes || world.makeWay()) world.askTrade({ type: 'answer', yes });
            else world.say(TRADE_PROBLEMS.busy);
          },
        });
        break;
      case 'waiting':
        this.tell(`Asked ${message.name}. They have ${message.seconds} seconds to answer.`);
        break;
      case 'trade':
        if (!trade.isOpen) {
          world.makeWay();
          world.sound('questStep');
        }
        trade.update(message);
        break;
      case 'made':
        trade.end();
        world.sound('stamp');
        world.say('Trade made.');
        break;
      case 'over':
        trade.end();
        this.tell(OVER_WORDS[message.why]);
        break;
      case 'past':
        people.showPast(message.trades);
        break;
      case 'reported':
        this.tell('Thanks. Your report was sent for review.');
        break;
      case 'refused':
        if (trade.isOpen) trade.say(TRADE_PROBLEMS[message.problem]);
        else this.tell(TRADE_PROBLEMS[message.problem]);
        break;
    }
  }

  /** The bag changed: the trade window lists it. */
  bagChanged(): void {
    this.trade.refresh();
  }

  /** The connection is gone, or the player goes to another sea. */
  left(): void {
    this.finding = undefined;
    this.card.clear();
    this.trade.end();
    this.close();
  }

  /**
   * Where a friend is that the player looks for, for the marker, and the line
   * that says so. Ends when they are near or gone. Somebody indoors is at the
   * doors they went in by.
   */
  lead(out: THREE.Vector3): string | undefined {
    const { finding } = this;
    if (!finding) return undefined;
    const friend = this.world.others().find(({ id }) => id === finding.playerId);
    if (!friend) {
      this.find(undefined);
      this.world.say(`${finding.name} has left this sea.`);
      return undefined;
    }
    const way = friend.inside === '' ? this.world.wayTo(friend.at) : undefined;
    if (way) out.set(way.x, 1, way.z);
    else if (friend.inside === '') out.copy(friend.at);
    else {
      const deep = friend.inside === 'hold' ? HOLD_RULES.out : undefined;
      const { x, z } = friend.inside === 'bellows' ? BREATH.out : (deep ?? AQUARIUM.doors);
      out.set(x, 1, z);
    }
    const away = Math.hypot(out.x - this.world.player.x, out.z - this.world.player.z);
    if (away <= FOUND) {
      this.find(undefined);
      this.world.say(
        friend.inside === '' && !way ? `Here is ${finding.name}.` : `${finding.name} is inside.`,
      );
      return undefined;
    }
    out.y += OVER_FRIEND;
    return `To ${finding.name}, ${Math.round(away / 10) * 10} m`;
  }

  private find(friend: Finding | undefined): void {
    this.finding = friend;
  }

  /** Says something in the open panel, or in a line of its own. */
  private tell(words: string): void {
    if (this.people.isOpen) this.people.say(words);
    else this.world.say(words);
  }

  private here(): Here[] {
    const { x, z } = this.world.player;
    return this.world.others().map(({ id, name, at }) => ({
      id,
      name,
      away: Math.hypot(at.x - x, at.z - z),
    }));
  }

  /** What can be done about a player here. */
  private acts(player: Here): PlayerAct[] {
    const { world, people } = this;
    const { id, name } = player;
    const muted = world.chat.isMuted(id);
    return [
      {
        label: 'Add friend',
        ...(people.isFriend(id) && { why: 'you are friends' }),
        press: () => world.askPeople({ type: 'ask', playerId: id }),
      },
      {
        label: 'Trade',
        why:
          world.level() < SOCIAL.trading.level
            ? `from level ${SOCIAL.trading.level}`
            : player.away > SOCIAL.trading.reach
              ? 'come closer'
              : undefined,
        press: () => world.askTrade({ type: 'ask', playerId: id }),
      },
      ...(this.guild.mayInvite
        ? [
            {
              label: 'Invite to guild',
              press: () => {
                world.askGuild({ type: 'invite', playerId: id });
                people.say('Sent.');
              },
            },
          ]
        : []),
      {
        label: 'Visit aquarium',
        ...(!world.isAtDoors() && { why: 'at the doors at the end of the market street' }),
        press: () => {
          people.close();
          world.visit(name);
        },
      },
      {
        label: muted ? 'Unmute' : 'Mute',
        press: () => {
          world.chat.setMuted(id, name, !muted);
          people.say(muted ? `${name} is no longer muted.` : `${name} is muted for this visit.`);
        },
      },
      {
        label: 'Block',
        sure: `Block ${name}? Neither of you will see the other's chat, and you are no longer friends.`,
        press: () => {
          world.chat.block(id, name);
          people.say(`${name} is blocked. Chat has the list, to undo it.`);
        },
      },
    ];
  }
}
