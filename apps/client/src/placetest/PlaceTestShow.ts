import { type PlaceMessage, type PlaceView, RoomClock } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { PlaytestHud } from '../playtest/PlaytestHud';
import { standIn } from '../playtest/shapes';
import { free } from './boxes';
import { IslesShow } from './IslesShow';
import { NeckShow } from './NeckShow';
import { PaneShow } from './PaneShow';
import type { PlaceFrame, PlaceShow, PlaceStage } from './show';
import { TrayShow } from './TrayShow';

/**
 * The page's side of four plain tests of places to come, for development
 * only: `main.ts` loads this file on a development server and never
 * otherwise. While one runs the player's figure is out at sea on this page
 * alone, and is back where it stood when it ends. What is worth keeping is in
 * `packages/shared/src/placetest`.
 */
export interface PlaceWorld extends Omit<PlaceStage, 'figure'> {
  hud: PlaytestHud;
  /** The page's clock at the frame being made. */
  page(): number;
  say(words: string): void;
  /** The player is taken out of the world, or put back where they stood. */
  away(isAway: boolean): void;
}

/** After so long without a word the room has gone, and the test with it. */
const SILENT = 4;
const COATS = [0x3f7fae, 0xa8553f, 0x6f8a45, 0x7a4f9a] as const;

export class PlaceTestShow {
  readonly group = new THREE.Group();
  private readonly world: PlaceWorld;
  private readonly clock = new RoomClock();
  private show: PlaceShow | undefined;
  private readonly figures = new Map<string, THREE.Group>();
  private heardAt = 0;
  private held = false;
  private frame: PlaceFrame = {
    ...{ t: 0, delta: 0, held: false, pressed: false, released: false },
    push: { x: 0, z: 0 },
  };

  constructor(world: PlaceWorld) {
    this.world = world;
    this.group.name = 'place tests';
  }

  get isOn(): boolean {
    return this.show !== undefined;
  }
  get wide(): boolean | undefined {
    return this.show?.wide ? true : undefined;
  }
  get zoom(): number {
    return this.show?.zoom ?? 1;
  }
  get hides(): boolean {
    return this.show?.hides === true;
  }

  private stage(): PlaceStage {
    return { ...this.world, figure: (id) => this.figure(id) };
  }

  private figure(id: string): THREE.Object3D {
    let figure = this.figures.get(id);
    if (!figure) {
      figure = standIn(COATS[this.figures.size % COATS.length] ?? COATS[0]);
      this.figures.set(id, figure);
      this.group.add(figure);
    }
    figure.visible = true;
    return figure;
  }

  hear(message: PlaceMessage): void {
    const page = this.world.page();
    if (message.type !== 'no') this.heardAt = page;
    this.clock.hear(message.now, page);
    const t = this.clock.at(page);
    switch (message.type) {
      case 'view':
        if (message.begins) this.begin(message.view);
        this.show?.tell(message.view, t);
        break;
      case 'people': {
        this.show?.people(message.people, t);
        const there = new Set(message.people.map(({ id }) => id));
        for (const [id, figure] of this.figures) if (!there.has(id)) figure.visible = false;
        break;
      }
      case 'news':
        if (message.news.type === 'put') this.show?.put?.(message.news.at);
        else this.show?.news(message.news);
        break;
      case 'no':
        this.world.say(message.words);
        break;
      case 'over':
        this.end();
        break;
    }
  }

  private begin(view: PlaceView): void {
    const isNew = !this.show;
    this.close();
    const stage = this.stage();
    this.show = (
      view.test === 'tray'
        ? new TrayShow(stage)
        : view.test === 'neck'
          ? new NeckShow(stage)
          : view.test === 'isles'
            ? new IslesShow(stage)
            : new PaneShow(stage)
    ) as PlaceShow;
    this.group.add(this.show.root);
    this.show.root.updateMatrixWorld();
    this.world.hud.pressed = () => this.show?.press?.();
    document.body.classList.add('in-playtest');
    if (isNew) this.world.away(true);
  }

  private close(): void {
    this.show?.close();
    this.show = undefined;
    for (const figure of this.figures.values()) free(figure);
    this.figures.clear();
  }

  private end(): void {
    if (!this.show) return;
    this.close();
    this.world.hud.show(undefined);
    this.world.hud.pressed = undefined;
    document.body.classList.remove('in-playtest');
    this.world.away(false);
  }

  /** The round window fills the picture, or everything is at one scale. Says which it is now. */
  nextSize(): string {
    PaneShow.fills = !PaneShow.fills;
    return PaneShow.fills
      ? 'The window always fills the picture, and is nearer the smaller it is.'
      : 'Everything is at one scale, and a larger window is a larger circle.';
  }

  /** The player's step, before anything is drawn. */
  walk(
    delta: number,
    push: { x: number; z: number },
    held: boolean,
  ): { moved: number; facing: number } | undefined {
    const page = this.world.page();
    if (this.show && page - this.heardAt > SILENT) this.end();
    if (!this.show) return undefined;
    this.frame = {
      ...{ t: this.clock.at(page), delta, held },
      ...{ pressed: held && !this.held, released: !held && this.held },
      push: { x: push.x, z: push.z },
    };
    this.held = held;
    return this.show.walk(this.frame);
  }

  focus(out: THREE.Vector3): void {
    this.show?.focus(out, this.frame.delta);
  }

  /** Draws what there is, once everybody stands where they are in this frame. */
  update(): void {
    if (this.show) this.world.hud.show(this.show.update(this.frame));
  }
}
