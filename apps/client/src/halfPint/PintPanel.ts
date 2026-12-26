import type { HalfPintRules, PintPieceId } from '@fishly/content';
import { isPintOpen, pintPieces } from '@fishly/shared';
import { type ListPage, ListPanel, type Row } from '../ui/ListPanel';
import { blank, fill, type Sprite } from '../ui/pixelArt';

/** Her parts, 14 by 14, in the letters of the interface's own colours. */
const PICTURES: Readonly<Record<PintPieceId, readonly string[]>> = {
  lamp: [
    '......nn......',
    '......nn......',
    '....yyyyyy....',
    '...yyyyyyyy...',
    '..yyyyyyyyyy..',
    '..nnnnnnnnnn..',
    '....wwwwww....',
    '.....wwww.....',
    '..y...ww...y..',
    '.y....yy....y.',
    '......yy......',
    '.....y..y.....',
  ],
  'second-pane': [
    '....yyyyyy....',
    '..yybbbbbbyy..',
    '..ybbwwbbbby..',
    '.ybbwwbbbbbby.',
    '.ybbwbbbbbbby.',
    '.ybbbbbbbbbby.',
    '.ybbbbbbbbbby.',
    '..ybbbbbbbby..',
    '..yybbbbbbyy..',
    '....yyyyyy....',
  ],
  stove: [
    '.........nn...',
    '.........nn...',
    '..nnnnnnnnnn..',
    '..nnnnnnnnnn..',
    '..nnyyyyyynn..',
    '..nyywyywyyn..',
    '..nyywwywyyn..',
    '..nnyyyyyynn..',
    '..nnnnnnnnnn..',
    '..nn......nn..',
    '..nn......nn..',
  ],
  bell: [
    '......nn......',
    '.....nyyn.....',
    '......yy......',
    '....yyyyyy....',
    '....ywyyyy....',
    '...yywyyyyy...',
    '...ywwyyyyy...',
    '...ywyyyyyy...',
    '..yywyyyyyyy..',
    '.yyyyyyyyyyyy.',
    '.nnnnnnnnnnnn.',
    '......yy......',
  ],
  nose: [
    '..yy..........',
    '..yybbb.......',
    '..yybbbbbb....',
    '..yybwwbbbb...',
    '..yybwbbbbbb..',
    '..yybbbbbbbbb.',
    '..yybbbbbbbbb.',
    '..yybbbbbbbb..',
    '..yybbbbbbb...',
    '..yybbbbbb....',
    '..yybbb.......',
    '..yy..........',
  ],
  hand: [
    '...y.y.y......',
    '...y.y.y.y....',
    '...y.y.y.y....',
    '...yyyyyyy....',
    '.y.yyyyyyy....',
    '.yyyyyyyyy....',
    '..yyyyyyyy....',
    '....yyyyy.....',
    '.....nnn......',
    '.....yyy......',
    '......yyy.....',
    '.......yyyy...',
  ],
  ear: [
    '....yyyyyy....',
    '..yyyyyyyyyy..',
    '.yyynnnnnnyyy.',
    '.yynnyyyynnyy.',
    '.yynyyyyyynyy.',
    '..ynnyynnnyy..',
    '...yynnnyyy...',
    '....yyyyyy....',
    '.....yyyy.....',
    '......yy......',
    '......yy......',
  ],
  'third-pane': [
    '...yyyyyyyy...',
    '.yybbbbbbbbyy.',
    '.ybbwwbbbbbby.',
    'ybbwwbbbbbbbby',
    'ybbwbbbbbbbbby',
    'ybbbbbbbbbbbby',
    'ybbbbbbbbbbbby',
    'ybbbbbbbbbwbby',
    'ybbbbbbbbwwbby',
    '.ybbbbbbbbbby.',
    '.yybbbbbbbbyy.',
    '...yyyyyyyy...',
  ],
};
const COLORS = ['', '#4a5a6c', '#e8c25a', '#fff8e2', '#6fb4d8'] as const;
const LETTERS = '.nywb';

function picture(rows: readonly string[]): Sprite {
  const out = blank(14, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) fill(out, x, y, 1, 1, LETTERS.indexOf(row[x] ?? '.'));
  });
  return out;
}

export interface PintPanelOptions {
  rules: HalfPintRules;
  state: () => {
    /** What this player has found, and the parts of the one they sit in. */
    found: readonly string[];
    has: readonly string[];
    /** The layer she is in, if she is down, and whether she can go down now under this hand. */
    layer: string | undefined;
    mayDive: boolean;
  };
  dive: (layer: string) => void;
}

/** Her parts, what each of them does, and how far down she can go. */
export class PintPanel extends ListPanel {
  constructor(private readonly options: PintPanelOptions) {
    super('half-pint');
  }

  protected override get page(): string {
    return 'half-pint';
  }

  protected override get purse(): number {
    return 0;
  }

  open(): void {
    this.show();
  }

  turned(): void {
    this.refresh();
  }

  protected override draw(): ListPage {
    const { rules, state, dive } = this.options;
    const { found, has, layer: under, mayDive } = state();
    const own = pintPieces(found);
    const down = rules.layers.map((layer): Row => {
      const isOpen = isPintOpen(layer, has);
      const go = this.button('Down', () => {
        this.close();
        dive(layer.id);
      });
      go.setAttribute('aria-label', `Down into ${layer.name}`);
      go.disabled = !isOpen || !mayDive;
      return {
        key: layer.id,
        name: layer.name,
        details: [
          `Meant for level ${layer.level}`,
          under === layer.id
            ? 'You are here'
            : isOpen
              ? 'She can go down there'
              : (layer.without ?? ''),
        ],
        buttons: [go],
        locked: !isOpen,
      };
    });
    const parts = rules.pieces.map((piece): Row => {
      const isOwn = own.includes(piece.id);
      const isHers = has.includes(piece.id);
      const drawn = isOwn || isHers ? PICTURES[piece.id] : undefined;
      const shown = drawn && this.iconPicture(picture(drawn), COLORS);
      return {
        key: piece.id,
        name: isOwn || isHers ? piece.name : 'A part not found yet',
        details: [
          isOwn ? piece.does : isHers ? `${piece.does} Not yours yet.` : 'It lies somewhere below',
        ],
        locked: !isOwn && !isHers,
        ...(shown && { picture: shown }),
      };
    });
    return {
      title: rules.name,
      sides: 1,
      body: [this.group('Down'), ...down, this.group('Her parts'), ...parts],
      hint: 'What you find is yours for good, in whose boat you ever sit.',
    };
  }
}
