import { AQUARIUM, SOCIAL } from '@fishly/content';
import type { ActRequest, PeopleMessage, PeopleRequest } from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import { AskCard } from '../ui/AskCard';
import type { ChatPanel } from '../ui/ChatPanel';
import { EmoteTray } from '../ui/EmoteTray';
import { type Here, PEOPLE_PROBLEMS, PeoplePanel, type PlayerAct } from '../ui/PeoplePanel';
import type { SettingsPanel } from '../ui/SettingsPanel';
import type { TopBar } from '../ui/TopBar';
import './social.css';

/** Finding a friend ends this near them, in metres. */
const FOUND = 10;
/** How high the marker bobs over a friend, above their name. */
const OVER_FRIEND = 3.2;

/** What it needs of the page round it. */
export interface SocialWorld {
  askPeople: (request: PeopleRequest) => void;
  act: (request: ActRequest) => void;
  /** Goes to a friend's sea with the room's ticket. */
  moveTo: (ticket: unknown) => void;
  say: (words: string) => void;
  sound: (name: 'questStep' | 'bell') => void;
  /** Everybody else here, where they are and the hall they are in. */
  others: () => { id: string; name: string; inside: string; at: THREE.Vector3 }[];
  player: THREE.Vector3;
  /** Whether nothing is on the line and no other screen is open. */
  isFree: () => boolean;
  /** Calls off a cast and shuts the other panels, unless a fish is on. Says whether it could. */
  makeWay: () => boolean;
  /** Looks for the aquarium of a player, at its doors. */
  visit: (name: string) => void;
  isAtDoors: () => boolean;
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
  private finding: Finding | undefined;

  constructor(private readonly world: SocialWorld) {
    this.people = new PeoplePanel({
      request: world.askPeople,
      here: () => this.here(),
      acts: (player) => this.acts(player),
      finding: () => this.finding?.playerId,
      find: (friend) => this.find(friend),
    });
    this.emotes = new EmoteTray(
      SOCIAL.emotes,
      (id) => world.act({ type: 'emote', id }),
      world.isFree,
    );
  }

  /** Whether a panel of these is open, which holds the player still. */
  get isOpen(): boolean {
    return this.people.isOpen;
  }

  close(): void {
    this.people.close();
    this.emotes.close();
  }

  togglePeople(): void {
    if (this.people.isOpen) this.people.close();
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

  heardPeople(message: PeopleMessage): void {
    const { world, people } = this;
    switch (message.type) {
      case 'people':
        people.update(message);
        world.settings.setPrivacy(message.privacy);
        world.topBar.setLook('people', { alert: people.waiting > 0 });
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

  /** The connection is gone, or the player goes to another sea. */
  left(): void {
    this.finding = undefined;
    this.card.clear();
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
    if (friend.inside === '') out.copy(friend.at);
    else out.set(AQUARIUM.doors.x, 1, AQUARIUM.doors.z);
    const away = Math.hypot(out.x - this.world.player.x, out.z - this.world.player.z);
    if (away <= FOUND) {
      this.find(undefined);
      this.world.say(
        friend.inside === '' ? `Here is ${finding.name}.` : `${finding.name} is inside.`,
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
        label: 'Visit aquarium',
        ...(!world.isAtDoors() && { why: 'at the doors on the market lane' }),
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
