import type { HazardRules } from '@fishly/content';
import {
  type HazardMessage,
  type HazardProblem,
  type HazardRequest,
  lineWords,
  readAiling,
} from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import type { Character } from '../character/Character';
import type { Sparks } from '../effects/Sparks';
import { Breath } from './Breath';
import { Edges } from './Edges';

/** Where the browser keeps what the player has on wherever they are. */
const WORN_STORE = 'fishly.weather-gear';

const PROBLEMS: Record<HazardProblem, string> = {
  away: 'Stand closer to the stall.',
  coins: 'Not enough coins.',
  owned: 'You already have that.',
  unknown: 'That is not here any more.',
  trading: 'Finish your trade first.',
  shut: 'It is shut up tight. It opens after dark.',
};

export interface HazardWorld {
  rules: HazardRules;
  character: Character;
  sparks: Sparks;
  ask: (request: HazardRequest) => void;
  say: (words: string) => void;
  /** Says something on the bag, which the stall is a page of. */
  sayAtStall: (words: string) => void;
  /** The gear stall opens or is drawn again. */
  changed: () => void;
  placeName: (id: string) => string | undefined;
  play: (effect: 'coin' | 'escape' | 'spiritToll') => void;
  /** The picture goes dark, and opens where the room has put the player. */
  wakes: () => void;
  read: (key: string) => string | null;
  write: (key: string, value: string) => void;
}

/**
 * Cold, storm and depth as this player meets them: what is said at the line,
 * the edge of the picture closing in, how their own figure bears it, and what
 * they have on. The room decides all of it and writes it beside everybody's
 * place; nothing here keeps count of the seconds.
 */
export class HazardDesk {
  readonly edges = new Edges();
  private readonly breath: Breath;
  /** The room's id for the player when their choice was last told to it. */
  private toldAs: string | undefined;
  private step = 0;

  constructor(private readonly world: HazardWorld) {
    this.breath = new Breath(world.sparks);
  }

  /** What the player has on wherever they are, by its id, or nothing. */
  get worn(): string | null {
    return this.world.read(WORN_STORE) || null;
  }

  /** Has gear worn everywhere, or only where it is needed. */
  wear(id: string | null): void {
    this.world.write(WORN_STORE, id ?? '');
    this.world.ask({ type: 'wear', gear: id });
    this.world.changed();
  }

  receive(message: HazardMessage): void {
    const { rules, say, sayAtStall, play, wakes, placeName } = this.world;
    if (message.type === 'line') say(lineWords(rules, message, placeName));
    else if (message.type === 'out') {
      wakes();
      play('spiritToll');
      say(rules.kinds[message.kind].out);
    } else if (message.type === 'bought') {
      play('coin');
      const gear = rules.gear.find(({ id }) => id === message.gear);
      sayAtStall(`Bought the ${gear?.name ?? 'gear'}. It goes on by itself where it is needed.`);
    } else if (message.type === 'picked') {
      play('coin');
      say('A sprig of sweet-nod, behind your ear. The trees take you for family until dawn.');
    } else if (message.type === 'wilted') {
      say('The sweet-nod behind your ear has wilted.');
    } else if (message.problem === 'shut') say(PROBLEMS.shut);
    else sayAtStall(PROBLEMS[message.problem]);
  }

  /** Each frame, with what the room writes of the player, if they are in one. */
  frame(
    own: { id: string; suit: string; ails: number } | undefined,
    seconds: number,
    position: THREE.Vector3,
  ): void {
    if (own && own.id !== this.toldAs) {
      // A new room knows nothing of the choice, which the page keeps.
      this.toldAs = own.id;
      if (this.worn) this.world.ask({ type: 'wear', gear: this.worn });
    }
    const { character } = this.world;
    const ailment = own ? readAiling(own.ails) : undefined;
    character.setSuit(own?.suit ?? '');
    character.ailment = ailment;
    this.edges.show(ailment);
    this.breath.update(ailment, seconds, position, character.root.rotation.y);
    // Each step on is felt as well as seen.
    const step = ailment?.step ?? 0;
    if (step > this.step && step > 1) this.world.play('escape');
    this.step = step;
  }
}
