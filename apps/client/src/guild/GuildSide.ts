import { FISH, VARIANTS } from '@fishly/content';
import { fishName, type GuildMessage, type GuildRequest } from '@fishly/shared';
import type { ChatPanel } from '../ui/ChatPanel';
import { GuildPanel, type GuildPanelOptions } from '../ui/GuildPanel';
import { GUILD_PROBLEMS } from '../ui/guildWords';

/** What it needs of the page round it, besides what the panel does. */
export interface GuildWorld extends Omit<GuildPanelOptions, 'request' | 'chat'> {
  askGuild: (request: GuildRequest) => void;
  chat: ChatPanel;
  say: (words: string) => void;
  /** Says what the last fish brought the guild, beside the catch, such as "+40 for Reedfolk". */
  brought: (words: string) => void;
  /** The room said how things stand, so what shows of it outside the panel is drawn again. */
  changed: () => void;
}

/** Everything on the page about guilds: the panel, the guild's chat, and what a fish brings to it. */
export class GuildSide {
  readonly panel: GuildPanel;

  constructor(private readonly world: GuildWorld) {
    this.panel = new GuildPanel({
      ...world,
      request: world.askGuild,
      chat: () => world.chat.show('guild'),
    });
  }

  heard(message: GuildMessage): void {
    const { world, panel } = this;
    switch (message.type) {
      case 'line':
        world.chat.receiveGuild(message.line);
        break;
      case 'unsaid':
        world.chat.refuse(message.problem, 'guild');
        break;
      case 'points':
        world.brought(`+${message.points} for ${message.guild}`);
        break;
      case 'back': {
        const names = message.fish.map((fish) =>
          fishName(fish, { fish: FISH, variants: VARIANTS }),
        );
        const them = names.length === 1 ? names[0] : `${names.length} fish`;
        world.say(`Your ${them} came back from the guild's hall.`);
        break;
      }
      case 'putOut':
        world.say('You are no longer in your guild. You can join another now.');
        break;
      case 'refused':
        if (panel.isOpen) panel.heard(message);
        else world.say(GUILD_PROBLEMS[message.problem]);
        break;
      case 'done':
        if (message.what === 'reportLine') world.chat.reported('guild');
        else panel.heard(message);
        break;
      case 'guild':
        panel.heard(message);
        world.chat.setGuild(message.guild?.tag);
        world.changed();
        break;
      default:
        panel.heard(message);
        break;
    }
  }

  /** Whether the player may ask others to join their guild now. */
  get mayInvite(): boolean {
    const { guild } = this.panel;
    return guild !== undefined && guild.rank !== 'member' && guild.members < guild.places;
  }
}
