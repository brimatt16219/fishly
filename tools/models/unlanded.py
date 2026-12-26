"""
The Unlanded (task 5.72.2): an order of those who lost a great fish, in five
halls under the Weighhouse. The Gate, the Hall of Measures with its outlines
that grow, the Telling with one chair in the lamplight, the Snapped Lines, and
the Other Shore round its pale water. Out of doors: the crooked stone over the
way down, and the card. Its sign, two hands held apart, is somewhere on all.

Outlines are in packages/content/src/insides/unlandedInsides.json, and what
stands where in unlandedInsides.ts beside it. Its members, what they wear and
the bobber are at the end of this file.
"""

import math

from bobbers import bobber
from character import TOP, back, cloth, hat, second, straps
from insides import THICK, Room, boards, model, tiles
from townsfolk import FRONT, HEAD, arm, eyes, head_of, skull, townsperson

GROUP = "inside-unlanded"
FILE = "unlandedInsides.json"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def outside(name, variants=1, sits="ground"):
    return model(name, "props", variants=variants, sits=sits)


def hand(m, side, x, y, z, paint="brass", size=1.0, thick=0.06):
    """One flat hand on edge, its palm toward the other: `side` 1 is the one on the right."""
    s = size
    m.box(0.07 * s, 0.22 * s, thick).at(x, y, z).paint(paint)
    for i in range(3):
        m.box(0.055 * s, 0.13 * s, thick * 0.9).at(x + side * (0.012 - 0.02 * i) * s, y + 0.2 * s + 0.02 * (i % 2), z + (i - 1) * 0.012).paint(paint)
    m.box(0.11 * s, 0.05 * s, thick * 0.9).tilt(z=side * 24).at(x - side * 0.07 * s, y + 0.11 * s, z).paint(paint)
    m.box(0.13 * s, 0.1 * s, thick * 1.3).at(x + side * 0.01, y - 0.09 * s, z).paint("inkRed")


# --- The shells ----------------------------------------------------------------------


def hung_wall(cloths, beam, cap, foot, every=1.5):
    """Heavy cloth in folds between posts, over a foot of boards."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(cloths[0])
        count = max(1, round(long / every))
        each = long / count
        for i in range(count):
            x = -long / 2 + (i + 0.5) * each
            tone = cloths[(i + edge.way) % len(cloths)]
            m.box(each * 0.42, high - 1.0, 0.07).at(x, 0.9, 0.035).paint(tone)
            m.box(each * 0.14, high - 1.0, 0.11).at(x + each * 0.32, 0.9, 0.055).paint(cloths[1])
        m.box(long, 0.86, 0.1).at(0, 0, 0.05).paint(foot)
        m.box(long, 0.08, 0.16).at(0, 0.86, 0.08).paint(beam)
        m.box(wide, 0.16, THICK + 0.1).at(0, high, -THICK / 2).paint(cap)

    return face


def shelves_wall(m, long, high, edge):
    """Blue boards, and a rail to push a ladder along."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("blanketBlueDark")
    count = max(1, round(long / 0.9))
    each = long / count
    for i in range(count):
        m.box(each - 0.08, high - 0.2, 0.05).at(-long / 2 + (i + 0.5) * each, 0.1, 0.025).paint(("clothNavy", "blanketBlueDark", "clothNavy", "blanketBlue")[(i * 3 + edge.way) % 4])
    m.box(long, 0.09, 0.14).at(0, high - 1.1, 0.07).paint("brass")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("ivoryLight")


def night_wall(m, long, high, edge):
    """Black rock, wet to a line, with a pale thread through it."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("inkEdge")
    rows, count = 4, max(1, round(long / 1.7))
    each, tall = long / count, high / rows
    for j in range(rows):
        for i in range(count):
            tone = ("inkDark", "inkStone", "inkDark", "inkLight")[(i * 5 + j * 3 + edge.way) % 4]
            grow = 0.05 + 0.05 * ((i * 3 + j) % 3)
            m.box(each * 0.86, tall - 0.12, grow).at(-long / 2 + (i + 0.5) * each, j * tall + 0.06, grow / 2).paint(tone)
    m.box(long * 0.94, 0.05, 0.2).at(0, 0.62, 0.1).paint("ghostWall")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("moonWhite")


gate = Room(FILE, "unlanded-gate", GROUP)
gate.floor(tiles(("foundryBrickDark", "ivoryShade", "foundryBrickDark", "foundryBrick"), 1.1), stub="brass", under="belowRock", rim="brass")
gate.walls(hung_wall(("inkRed", "parasolDark", "canvasRed"), "brass", "brass", "coralDark"))

measures = Room(FILE, "hall-of-measures", GROUP)
measures.floor(boards(("bogWood", "coralDark", "bogWood", "fenRoot"), wide=0.6), stub="brass", under="belowRock")
measures.walls(hung_wall(("inkRed", "parasolDark"), "brass", "brass", "coralDark", every=2.4))

telling = Room(FILE, "the-telling", GROUP)
telling.floor(boards(("coralDark", "fenRoot", "coralDark", "bogWood"), wide=0.5), stub="coralLavender", under="belowRock")
telling.walls(hung_wall(("mothDusk", "clothPurple", "nightViolet"), "coralLavender", "coralLavender", "fenRoot", every=1.1))

lines = Room(FILE, "snapped-lines", GROUP)
lines.floor(boards(("crateDark", "crate", "crateDark", "trunk"), wide=0.46), stub="ivoryLight", under="belowRock")
lines.walls(shelves_wall)

shore = Room(FILE, "other-shore", GROUP)
shore.floor(tiles(("inkLight", "inkStone", "inkDark", "inkStone"), 1.3), stub="moonWhite", under="belowRock", rim="moonWhite")
shore.walls(night_wall)


# --- What stands in more than one hall ------------------------------------------------


@here("order-candles", variants=2)
def order_candles(m, v):
    """A stand of brass whose arms are held apart, with a candle in each hand; or five of them in a row."""
    m.lathe([(0.3, 0), (0.24, 0.1), (0.06, 0.18), (0.05, 1.3)], 7).paint("brass")
    if v == 0:
        spots = [(-0.42, 1.42), (0.42, 1.42)]
        for side in (-1, 1):
            m.box(0.42, 0.06, 0.06).at(side * 0.21, 1.28, 0).paint("brass")
            m.box(0.07, 0.18, 0.12).at(side * 0.42, 1.28, 0).paint("sunGold")
    else:
        m.box(1.1, 0.07, 0.09).at(0, 1.28, 0).paint("brass")
        spots = [(-0.5, 1.35), (-0.25, 1.35), (0, 1.35), (0.25, 1.35), (0.5, 1.35)]
    for i, (x, y) in enumerate(spots):
        tall = 0.34 - 0.05 * ((i * 3) % 4)
        m.cylinder(0.055, tall, 6).at(x, y, 0).paint("ivoryLight")
        m.box(0.06, 0.12, 0.06).at(x, y + tall, 0).paint("lantern").use("flame")
    m.light(0, 1.8, 0)


@here("order-curtain", variants=4, sits="wall")
def order_curtain(m, v):
    """A way on behind a curtain. Over it the sign of where it goes: a ruler, a drop, a lamp or a spool."""
    paint = ("inkRed", "serpentDeep", "clothPurple", "clothNavy")[v]
    m.box(1.7, 2.6, 0.06).at(0, 0, 0.04).paint("voidBlack")
    for x in (-0.95, 0.95):
        m.box(0.2, 2.75, 0.26).at(x, 0, 0.12).paint("brass" if v < 2 else "coralLavender")
    m.box(2.2, 0.16, 0.3).at(0, 2.66, 0.14).paint("brass" if v < 2 else "coralLavender")
    for i in range(5):
        x = -0.68 + i * 0.34
        m.box(0.3, 2.3 - 0.06 * (i % 2), 0.08 + 0.05 * (i % 2)).at(x, 0.2 + 0.06 * (i % 2), 0.12).paint(paint)
    m.box(1.6, 0.09, 0.16).at(0, 2.5, 0.14).paint("sunGold")
    y = 3.1
    m.cylinder(0.4, 0.08, 10).tilt(x=90).at(0, y + 0.1, 0.06).paint("voidBlack")
    if v == 0:
        m.box(0.62, 0.14, 0.06).tilt(z=20).at(0, y + 0.03, 0.14).paint("ivoryLight")
        for i in range(4):
            m.box(0.03, 0.07, 0.03).tilt(z=20).at(-0.2 + i * 0.13, y + 0.03 + (-0.2 + i * 0.13) * 0.36, 0.18).paint("inkRed")
    elif v == 1:
        m.lathe([(0.03, 0.42), (0.1, 0.24), (0.17, 0.08), (0.1, -0.06)], 7).scale(1, 1, 0.4).at(0, y - 0.04, 0.14).paint("moonWhite")
    elif v == 2:
        m.lathe([(0.2, 0), (0.09, 0.2)], 7).scale(1, 1, 0.5).at(0, y + 0.06, 0.14).paint("lampPaper").use("lamp")
        m.box(0.05, 0.16, 0.05).at(0, y - 0.12, 0.14).paint("brass")
    else:
        m.cylinder(0.12, 0.26, 7).at(0, y - 0.03, 0.14).paint("ivoryLight")
        for at in (-0.07, 0.22):
            m.box(0.32, 0.06, 0.1).at(0, y + at, 0.14).paint("crate")


# --- The Gate ---------------------------------------------------------------------------


@here("porter-desk")
def porter_desk(m, v):
    """A tall desk with a book as wide as somebody's arms, since the entries are."""
    m.box(1.7, 1.0, 0.7).paint("bogWood")
    for x in (-0.55, 0, 0.55):
        m.box(0.44, 0.72, 0.04).at(x, 0.12, 0.36).paint("coralDark")
    m.box(1.9, 0.09, 0.86).at(0, 1.0, 0).paint("inkRed")
    m.box(1.96, 0.05, 0.92).at(0, 0.97, 0).paint("brass")
    for side in (-1, 1):
        m.box(0.62, 0.06, 0.44).tilt(z=side * 5).at(side * 0.32, 1.1, 0.06).paint("ivoryLight")
    m.box(1.3, 0.035, 0.48).at(0, 1.09, 0.06).paint("parasolDark")
    m.box(0.14, 0.12, 0.14).at(0.8, 1.09, -0.2).paint("eye")
    m.box(0.03, 0.3, 0.03).tilt(z=-20).at(0.8, 1.2, -0.2).paint("snow")
    # A bell that nobody rings, because one does not make a noise about it.
    m.lathe([(0.12, 0), (0.1, 0.08), (0.03, 0.13)], 7).at(-0.8, 1.09, 0.1).paint("sunGold")
    hand(m, -1, -0.62, 0.42, 0.4, size=0.9)
    hand(m, 1, 0.62, 0.42, 0.4, size=0.9)


@here("order-carpet")
def order_carpet(m, v):
    m.box(5.4, 0.03, 4.0).paint("inkRed")
    m.box(5.0, 0.04, 3.6).paint("sunGold")
    m.box(4.8, 0.05, 3.4).paint("parasolDark")
    # A fish so long that it does not fit, going off both ends.
    m.box(4.8, 0.06, 0.5).paint("sunGold")
    m.box(3.4, 0.062, 0.9).paint("sunGold")
    m.box(0.9, 0.07, 0.24).paint("parasolDark")
    for x in (-1.6, 1.6):
        m.box(0.2, 0.07, 0.6).at(x, 0, 0).paint("parasolDark")


@here("broken-rods")
def rod_stand(m, v):
    """Where rods are left: each of them is broken, at a different place."""
    m.lathe([(0.34, 0), (0.3, 0.5), (0.34, 0.56)], 8).paint("bogWood")
    m.cylinder(0.3, 0.05, 8).at(0, 0.53, 0).paint("voidBlack")
    rods = ((-0.14, 1.6, 8, "crate"), (0.1, 1.1, -10, "clothTeal"), (0.0, 1.9, 2, "woodPale"), (0.18, 0.8, -20, "canvasRed"))
    for i, (x, tall, lean, paint) in enumerate(rods):
        z = -0.1 + 0.08 * i
        m.box(0.045, tall, 0.045).tilt(z=lean).at(x, 0.5, z).paint(paint)
        top = (x - math.sin(math.radians(lean)) * tall, 0.5 + math.cos(math.radians(lean)) * tall)
        m.box(0.04, 0.34, 0.04).tilt(z=lean + 120).at(top[0], top[1], z).paint(paint)


@here("order-hands", sits="wall")
def order_hands(m, v):
    """The sign: two hands of brass held apart, and between them only a good clean wall."""
    with m.group() as whole:
        for side in (-1, 1):
            x = side * 1.15
            m.box(0.62, 0.62, 0.1).at(x + side * 0.42, 0.02, 0.07).paint("inkRed")
            m.box(0.12, 0.74, 0.16).at(x + side * 0.16, -0.04, 0.1).paint("sunGold")
            m.box(0.2, 0.52, 0.2).at(x, 0.06, 0.14).paint("brass")
            for i in range(4):
                m.box(0.12, 0.44 - 0.05 * abs(i - 1), 0.1).at(x - side * 0.02, 0.54, 0.02 + 0.1 * i).paint("brass")
            m.box(0.34, 0.12, 0.12).tilt(z=side * 28).at(x - side * 0.2, 0.36, 0.3).paint("sunGold")
        m.box(1.5, 0.04, 0.04).at(0, 0.3, 0.05).paint("sunGold")
        for side in (-1, 1):
            m.box(0.2, 0.04, 0.04).tilt(z=side * 40).at(side * 0.68, 0.36, 0.05).paint("sunGold")
            m.box(0.2, 0.04, 0.04).tilt(z=-side * 40).at(side * 0.68, 0.24, 0.05).paint("sunGold")
    whole.at(0, 0.05, 0)


@here("order-ladder", sits="wall")
def order_ladder(m, v):
    """Up to the stone, whose foot lets in a little of the day."""
    for x in (-0.36, 0.36):
        m.box(0.09, 4.4, 0.09).at(x, 0, 0.24).paint("brass")
    for i in range(10):
        m.box(0.72, 0.07, 0.07).at(0, 0.3 + i * 0.43, 0.26).paint("bogWood")
    m.box(1.5, 0.14, 0.9).at(0, 4.3, 0.45).paint("rockDark")
    m.box(1.2, 0.07, 0.1).at(0, 4.28, 0.9).paint("moonWhite").use("lamp")


@here("true-size", sits="wall")
def true_size(m, v):
    """The one that Wilfred Inch lost, on a great board of honour, exactly as big as it is."""
    with m.group() as whole:
        m.box(1.5, 0.62, 0.05).at(0, -0.31, 0.03).paint("bogWood")
        for y in (-0.33, 0.27):
            m.box(1.62, 0.07, 0.09).at(0, y, 0.05).paint("sunGold")
        for x in (-0.78, 0.78):
            m.box(0.07, 0.66, 0.09).at(x, -0.33, 0.05).paint("sunGold")
        m.box(0.13, 0.05, 0.04).at(0, 0.0, 0.08).paint("moonWhite").use("lamp")
        m.box(0.04, 0.07, 0.035).at(-0.085, -0.01, 0.08).paint("fishBlue")
        m.box(0.4, 0.09, 0.03).at(0, -0.2, 0.07).paint("brass")
    whole.at(0, 0.34, 0)


# --- The Hall of Measures --------------------------------------------------------------


@here("long-carpet")
def long_carpet(m, v):
    """It is marked off in fathoms, and the fathoms get longer."""
    m.box(28.4, 0.03, 2.3).paint("sunGold")
    m.box(28.4, 0.04, 2.1).paint("inkRed")
    x = -13.4
    for i in range(9):
        m.box(0.1, 0.05, 1.7 if i % 2 else 1.2).at(x, 0, 0).paint("sunGold")
        x += 1.7 + i * 0.42


@here("far-light")
def far_light(m, v):
    """The one light at the end: a lamp as tall as a door, held between two hands."""
    m.lathe([(0.42, 0), (0.36, 0.14), (0.1, 0.24), (0.08, 1.5)], 8).paint("brass")
    m.lathe([(0.12, 1.5), (0.36, 1.75), (0.36, 2.3), (0.12, 2.5)], 8).paint("lampPaper").use("lamp")
    m.lathe([(0.42, 2.48), (0.06, 2.72)], 8).paint("brass")
    for side in (-1, 1):
        m.box(0.44, 0.07, 0.07).at(side * 0.3, 1.36, 0).paint("brass")
        m.box(0.09, 0.62, 0.3).at(side * 0.54, 1.36, 0).paint("sunGold")
        m.box(0.09, 0.16, 0.12).tilt(z=side * 30).at(side * 0.48, 1.62, 0.18).paint("sunGold")
    m.light(0, 2.1, 0)


def outline(m, long, y, x, paint, z=0.05, line=0.055, filled=None):
    """A fish as chalk draws it round the thing itself: eight strokes, an eye, and no name."""
    h = long * 0.2
    nose, tail = x - long / 2, x + long * 0.3
    points = [(nose, y), (x - long * 0.22, y + h), (x + long * 0.08, y + h * 0.86), (tail, y + h * 0.24), (x + long / 2, y + h * 0.95),
              (x + long * 0.42, y), (x + long / 2, y - h * 0.95), (tail, y - h * 0.24), (x + long * 0.08, y - h * 0.86), (x - long * 0.22, y - h)]
    if filled:
        m.box(long * 0.5, h * 1.5, 0.02).at(x - long * 0.1, y - h * 0.75, z - 0.02).paint(filled)
        m.box(long * 0.24, h * 0.8, 0.02).at(x - long * 0.34, y - h * 0.4, z - 0.02).paint(filled)
        m.box(long * 0.2, h * 0.5, 0.02).at(x + long * 0.24, y - h * 0.25, z - 0.02).paint(filled)
        m.box(long * 0.08, h * 1.3, 0.02).at(x + long * 0.44, y - h * 0.65, z - 0.02).paint(filled)
    for i, (ax, ay) in enumerate(points):
        bx, by = points[(i + 1) % len(points)]
        far = math.hypot(bx - ax, by - ay)
        turn = math.degrees(math.atan2(by - ay, bx - ax))
        with m.group() as stroke:
            m.box(far + line * 0.7, line, 0.03).at(far / 2, -line / 2, 0).paint(paint)
        stroke.tilt(z=turn).at(ax, ay, z)
    m.box(line * 1.3, line * 1.3, 0.03).at(x - long * 0.32, y + h * 0.28, z).paint(paint)


@here("told-outlines", variants=2, sits="wall")
def told_outlines(m, v):
    """What the members lost, side by side: the same fish, each time it was told. The last one has no room for its tail."""
    if v == 0:
        x = -5.6
        for i, long in enumerate((0.7, 1.5, 2.7, 4.2)):
            outline(m, long, 1.4, x + long / 2, ("ivoryLight", "lampPaper")[i % 2], z=0.14, line=0.1)
            x += long + 0.6
    else:
        outline(m, 4.6, 1.4, -3.6, "lampPaper", z=0.14, line=0.12)
        outline(m, 6.6, 1.4, 3.1, "ivoryLight", z=0.14, line=0.13)
        m.box(1.0, 0.06, 0.04).tilt(z=-14).at(-0.75, 2.4, 0.15).paint("sunGold")


@here("empty-frame", sits="wall")
def empty_frame(m, v):
    with m.group() as whole:
        m.box(1.84, 0.98, 0.13).at(0, -0.49, 0.065).paint("coralDark")
        for y in (-0.52, 0.45):
            m.box(1.96, 0.1, 0.2).at(0, y, 0.1).paint("brass")
        for x in (-0.94, 0.94):
            m.box(0.1, 1.0, 0.2).at(x, -0.5, 0.1).paint("brass")
    whole.at(0, 0.53, 0)


@here("own-outline", variants=3, sits="wall")
def own_outline(m, v):
    """One's own, in one of those frames: in thin chalk; in gold once it was told; and filled in, when it was landed after all."""
    paint = ("ivoryLight", "sunGold", "ivoryLight")[v]
    outline(m, 1.26, 0.3, 0, paint, z=0.16, line=0.08, filled=(None, None, "clothTeal")[v])


# --- The Telling ----------------------------------------------------------------------


@here("telling-chair")
def telling_chair(m, v):
    """A great chair of red leather. Its arms are a very long way apart."""
    m.box(1.5, 0.4, 0.8).at(0, 0.08, 0).paint("inkRed")
    m.box(1.1, 0.14, 0.72).at(0, 0.44, 0.04).paint("canvasRed")
    m.box(1.5, 1.1, 0.2).at(0, 0.44, -0.36).paint("inkRed")
    for x in (-0.36, 0, 0.36):
        for y in (0.86, 1.2):
            m.box(0.07, 0.07, 0.03).at(x, y, -0.25).paint("sunGold")
    m.box(1.2, 0.16, 0.22).at(0, 1.5, -0.36).paint("brass")
    for side in (-1, 1):
        m.box(0.2, 0.36, 0.86).at(side * 0.72, 0.44, 0.02).paint("inkRed")
        m.box(0.24, 0.07, 0.9).at(side * 0.72, 0.8, 0.03).paint("brass")
        m.box(0.12, 0.1, 0.12).at(side * 0.62, 0, 0.3).paint("brass")
        # A ruler is let into each, but they do not agree.
        for i in range(3 if side < 0 else 5):
            m.box(0.16, 0.02, 0.025).at(side * 0.72, 0.87, -0.3 + i * (0.27 if side < 0 else 0.15)).paint("eye")


@here("telling-lamp")
def telling_lamp(m, v):
    """It leans over the chair to hear."""
    m.lathe([(0.32, 0), (0.28, 0.08), (0.05, 0.14)], 8).paint("brass")
    m.box(0.07, 2.2, 0.07).at(0, 0.1, 0).paint("brass")
    m.box(0.9, 0.06, 0.06).tilt(z=-14).at(-0.42, 2.32, 0).paint("brass")
    m.lathe([(0.42, 1.94), (0.14, 2.28)], 8).at(-0.86, 0, 0).paint("canvasRed")
    m.lathe([(0.34, 1.93), (0.1, 1.98)], 8).at(-0.86, 0, 0).paint("lampPaper").use("lamp")
    m.light(-0.86, 1.8, 0)


@here("lamp-pool")
def lamp_pool(m, v):
    """The round of light on the boards, in three rings of carpet."""
    for i, (r, paint) in enumerate(((2.5, "clothPurple"), (2.1, "clothMustard"), (1.7, "sunGold"))):
        m.cylinder(r, 0.02 + 0.012 * i, 14).paint(paint)


@here("order-stool")
def order_stool(m, v):
    m.cylinder(0.32, 0.1, 8).at(0, 0.38, 0).paint("clothPurple")
    for i in range(3):
        a = math.radians(90 + i * 120)
        m.box(0.08, 0.4, 0.08).at(math.cos(a) * 0.2, 0, math.sin(a) * 0.2).paint("bogWood")


def robe(m, paint, hem, wide=0.34, high=1.16, trim="sunGold"):
    """The robe of the order down to the floor, with the sign on its chest."""
    m.lathe([(wide, 0), (wide * 0.92, 0.3), (wide * 0.72, 0.78), (wide * 0.62, high)], 8).scale(1, 1, 0.82).paint(paint)
    m.lathe([(wide + 0.015, 0), (wide * 0.985, 0.1)], 8).scale(1, 1, 0.84).paint(hem)
    z = wide * 0.62
    for side in (-1, 1):
        m.box(0.04, 0.13, 0.03).at(side * 0.1, high - 0.32, z).paint(trim)


def hood(m, paint, inside="voidBlack", y=0.0):
    """Over a head: open in front, and a little point behind."""
    m.box(HEAD + 0.14, 0.12, 0.54).at(0, HEAD + 0.03 + y, -0.02).paint(paint)
    m.box(HEAD + 0.14, HEAD + 0.1, 0.1).at(0, -0.03 + y, -0.25).paint(paint)
    for side in (-1, 1):
        m.box(0.08, HEAD + 0.1, 0.52).at(side * (HEAD / 2 + 0.045), -0.03 + y, -0.02).paint(paint)
    m.box(0.22, 0.16, 0.16).tilt(x=-24).at(0, HEAD + 0.02 + y, -0.26).paint(paint)


@here("listener", variants=4)
def listener(m, v):
    """A member on a stool, listening; and the same with both hands held apart. There are two of each."""
    apart, who = v % 2, v // 2
    paint, hem, skin = (("clothPurple", "coralLavender", "skinTan"), ("inkRed", "brass", "skinLight"))[who]
    m.lathe([(0.36, 0.0), (0.33, 0.4), (0.27, 0.62), (0.2, 1.02)], 8).scale(1, 1, 0.9).paint(paint)
    m.lathe([(0.375, 0.0), (0.365, 0.12)], 8).scale(1, 1, 0.92).paint(hem)
    m.box(0.46, 0.18, 0.4).at(0, 0.44, 0.22).paint(paint)
    for side in (-1, 1):
        if apart:
            arm(m, side, paint, skin, width=0.4, neck=1.02, forward=58, out=34, bend=34, thick=0.13)
        else:
            arm(m, side, paint, skin, width=0.4, neck=1.02, forward=26, bend=62, thick=0.13)
    with m.group() as head:
        m.box(HEAD, HEAD, 0.42).at(0, 0.02, 0).paint(skin)
        eyes(m, height=0.1 if apart else 0.06)
        if apart:
            m.box(0.1, 0.1, 0.03).at(0, 0.07, FRONT).paint("eye")
        hood(m, paint)
    head.at(0, 1.04, 0)


# --- The Snapped Lines ------------------------------------------------------------------


@here("spool-shelf", variants=3)
def spool_shelf(m, v):
    """Every line that ever broke, wound up again, and on each spool a label."""
    m.box(2.9, 3.3, 0.08).at(0, 0, -0.3).paint("fenRoot")
    for x in (-1.45, 1.45):
        m.box(0.1, 3.4, 0.62).at(x, 0, 0).paint("crate")
    for y in (0.1, 1.0, 1.95, 2.9):
        m.box(2.9, 0.08, 0.6).at(0, y, 0).paint("crate")
    m.box(3.1, 0.12, 0.7).at(0, 3.36, 0).paint("ivoryLight")
    paints = ("canvasRed", "clothMustard", "clothTeal", "moonWhite", "coralOrange", "reedGlow", "wallPink")
    for j, y in enumerate((0.18, 1.08, 2.03)):
        for i in range(5):
            if (i * 2 + j * 3 + v) % 7 == 0:
                continue
            x = -1.12 + i * 0.56
            tall = 0.5 + 0.1 * ((i + j + v) % 3)
            m.cylinder(0.17, tall, 6).at(x, y, 0.02).paint(paints[(i * 3 + j * 2 + v) % 7])
            m.box(0.2, 0.15, 0.03).at(x, y + 0.14, 0.2).paint("ivoryLight")
    if v == 1:
        # One got loose, and is on its way to the floor.
        m.box(0.03, 1.8, 0.03).at(0.72, 0.1, 0.34).paint("canvasRed")
        m.box(0.5, 0.03, 0.03).at(0.92, 0.02, 0.4).paint("canvasRed")


@here("thin-spool")
def thin_spool(m, v):
    """A great stand, a cushion, a bell of glass, and under it a line that one can hardly see."""
    m.box(0.9, 0.16, 0.9).paint("brass")
    m.box(0.66, 0.7, 0.66).at(0, 0.16, 0).paint("bogWood")
    m.box(0.84, 0.1, 0.84).at(0, 0.86, 0).paint("brass")
    m.box(0.6, 0.1, 0.6).at(0, 0.96, 0).paint("inkRed")
    m.cylinder(0.06, 0.2, 7).at(0, 1.08, 0).paint("woodPale")
    for y in (1.06, 1.27):
        m.cylinder(0.12, 0.03, 7).at(0, y, 0).paint("woodPale")
    m.box(0.015, 0.02, 0.3).at(0.07, 1.16, 0.12).paint("sparkWhite").use("lamp")
    for x in (-0.27, 0.27):
        for z in (-0.27, 0.27):
            m.box(0.03, 0.56, 0.03).at(x, 1.06, z).paint("glassWhite")
    m.box(0.6, 0.04, 0.6).at(0, 1.62, 0).paint("glassWhite")
    m.box(0.5, 0.2, 0.04).at(0, 0.44, 0.35).paint("ivoryLight")
    m.box(0.36, 0.03, 0.02).at(0, 0.55, 0.375).paint("eye")


@here("reading-table")
def reading_table(m, v):
    m.box(2.4, 0.1, 1.1).at(0, 0.78, 0).paint("crate")
    for x in (-1.0, 1.0):
        m.box(0.14, 0.78, 0.8).at(x, 0, 0).paint("crateDark")
    m.box(1.9, 0.1, 0.1).at(0, 0.3, 0).paint("crateDark")
    m.box(0.5, 0.05, 0.36).turn(12).at(-0.6, 0.88, 0.1).paint("ivoryLight")
    m.box(0.34, 0.03, 0.44).turn(-8).at(0.0, 0.88, 0.2).paint("ivoryWarm")
    # Mr Rind's lunch, under a book.
    m.box(0.36, 0.16, 0.3).turn(20).at(0.5, 0.88, -0.1).paint("clothMustard")
    m.box(0.5, 0.06, 0.38).turn(26).at(0.5, 1.04, -0.1).paint("clothNavy")
    m.lathe([(0.14, 0.88), (0.04, 0.94), (0.04, 1.2)], 7).at(0.95, 0, -0.25).paint("brass")
    m.lathe([(0.2, 1.18), (0.1, 1.38)], 7).at(0.95, 0, -0.25).paint("glassGreen").use("lamp")
    m.light(0.95, 1.2, -0.2)
    for x in (-0.5, 0.6):
        m.cylinder(0.24, 0.46, 7).at(x, 0, 0.92).paint("blanketBlue")


# --- The Other Shore ----------------------------------------------------------------------


@here("shore-stones", variants=2)
def shore_stones(m, v):
    """Pale stones worn round, one on another, with a cast line still caught between them."""
    heaps = (((0.7, -0.4, 0.0, 0.0), (0.5, 0.5, 0.0, 0.3), (0.42, -0.1, 0.62, 0.05), (0.26, 0.05, 1.15, 0.05)),
             ((0.8, 0.1, 0.0, 0.0), (0.44, -0.8, 0.0, 0.35), (0.36, 0.7, 0.0, 0.5), (0.3, 0.2, 0.72, 0.0)))[v]
    paints = ("ghostWall", "inkLight", "moonWhite", "ghostCloth")
    for i, (r, x, y, z) in enumerate(heaps):
        m.rock(r, rough=0.16).scale(1, 0.62, 1).at(x, y - 0.05, z).paint(paints[(i + v) % 4])
    m.box(0.025, 1.0, 0.025).tilt(z=38).at(0.6, 0.3, 0.55).paint("sparkWhite")
    m.box(0.12, 0.12, 0.12).at(-0.02, 1.02, 0.55).paint("canvasRed")


# --- Out of doors --------------------------------------------------------------------------


@outside("crooked-stone")
def crooked_stone(m, v):
    """It leans, and two hands are cut into it, held apart. At its foot something was moved, often."""
    m.box(1.3, 0.05, 1.2).at(0.1, 0.0, 0.5).paint("voidBlack")
    for i, (x, z, w, d) in enumerate(((-0.65, 0.5, 0.2, 1.3), (0.8, 0.5, 0.2, 1.3), (0.08, 1.1, 1.5, 0.2))):
        m.box(w, 0.13 + 0.02 * i, d).at(x, 0, z).paint(("rockDark", "rock", "rockLight")[i])
    with m.group() as stone:
        m.loft([[(-0.6, 0, -0.2), (0.6, 0, -0.2), (0.6, 0, 0.18), (-0.6, 0, 0.18)],
                [(-0.56, 1.1, -0.18), (0.58, 1.05, -0.18), (0.58, 1.05, 0.16), (-0.56, 1.1, 0.16)],
                [(-0.4, 1.86, -0.13), (0.3, 1.98, -0.13), (0.3, 1.98, 0.1), (-0.4, 1.86, 0.1)]]).paint("rockLight")
        for side in (-1, 1):
            m.box(0.1, 0.3, 0.05).at(side * 0.33, 1.0, 0.17).paint("rockDark")
            for i in range(3):
                m.box(0.035, 0.17, 0.05).at(side * (0.33 - 0.035 + 0.035 * i), 1.28, 0.165).paint("rockDark")
            m.box(0.12, 0.05, 0.05).tilt(z=side * 26).at(side * 0.23, 1.1, 0.17).paint("rockDark")
        m.box(0.42, 0.14, 0.42).at(-0.2, 0.0, 0.1).paint("fenMoss")
        m.box(0.3, 0.06, 0.2).at(-0.06, 1.9, -0.02).paint("fenMossSun")
    stone.tilt(z=11, x=-5).at(0, 0, -0.2)


@outside("unlanded-card")
def unlanded_card(m, v):
    """A card on the ground, larger than any card needs to be: two hands, and between them nothing at all."""
    with m.group() as card:
        m.box(0.62, 0.03, 0.42).paint("sunGold")
        m.box(0.56, 0.04, 0.36).paint("ivoryLight").use("lamp")
        for side in (-1, 1):
            m.box(0.07, 0.05, 0.16).at(side * 0.19, 0, 0.02).paint("inkRed")
            m.box(0.05, 0.05, 0.08).at(side * 0.19, 0, -0.1).paint("inkRed")
            m.box(0.07, 0.05, 0.04).at(side * 0.14, 0, 0.02).paint("inkRed")
    card.tilt(x=14).turn(18).at(0, 0.05, 0)
    m.light(0, 0.1, 0)


# --- Its members ------------------------------------------------------------------------------


@townsperson("hodge")
def hodge(m, v):
    """Hodge Wicket, the porter: broad, in the red robe, with a great key and one hand already half raised."""
    robe(m, "inkRed", "brass", wide=0.4)
    m.box(0.5, 0.09, 0.42).at(0, 0.62, 0).paint("brass")
    arm(m, 1, "inkRed", "skinMid", width=0.48, thick=0.15, forward=40, out=20, bend=46)
    arm(m, -1, "inkRed", "skinMid", width=0.48, thick=0.15, forward=10, bend=20)
    m.box(0.06, 0.5, 0.06).at(-0.36, 0.3, 0.14).paint("sunGold")
    m.box(0.18, 0.12, 0.05).at(-0.32, 0.3, 0.14).paint("sunGold")


@head_of("hodge")
def hodge_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    m.box(0.34, 0.09, 0.07).at(0, 0.1, FRONT).paint("hairGrey")
    m.box(0.09, 0.1, 0.08).at(0, 0.17, FRONT + 0.02).paint("skinMid")
    hood(m, "inkRed")


@townsperson("nil")
def nil(m, v):
    """Constance Nil, the treasurer: narrow and upright, with a cash box under her arm, open, and empty."""
    robe(m, "clothTeal", "sunGold", wide=0.32)
    arm(m, 1, "clothTeal", "skinDark", width=0.4, thick=0.13, forward=16, bend=84)
    arm(m, -1, "clothTeal", "skinDark", width=0.4, thick=0.13, forward=16, bend=84)
    m.box(0.42, 0.22, 0.3).at(0, 0.72, 0.42).paint("iron")
    m.box(0.34, 0.02, 0.22).at(0, 0.935, 0.42).paint("voidBlack")
    m.box(0.42, 0.24, 0.04).tilt(x=-16).at(0, 0.93, 0.27).paint("iron")


@head_of("nil")
def nil_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.08)
    m.box(0.36, 0.03, 0.03).at(0, 0.3, FRONT + 0.02).paint("sunGold")
    m.box(0.12, 0.03, 0.02).at(0, 0.09, FRONT).paint("blush")
    hood(m, "clothTeal")


@townsperson("overlong")
def overlong(m, v):
    """Basil Overlong, the Grand Exaggerator: very tall, both arms flung as wide as they go, a sash and a chain."""
    robe(m, "clothPurple", "sunGold", wide=0.38, high=1.18)
    m.box(0.13, 0.78, 0.04).tilt(x=-9, z=22).at(0.15, 0.36, 0.27).paint("sunGold")
    m.lathe([(0.26, 1.02), (0.3, 1.1), (0.24, 1.16)], 8).paint("sunGold")
    for side in (-1, 1):
        arm(m, side, "clothPurple", "skinTan", width=0.46, thick=0.16, forward=34, out=64, bend=14, upper=0.34, lower=0.34)


@head_of("overlong")
def overlong_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.12)
    m.box(0.2, 0.12, 0.03).at(0, 0.06, FRONT).paint("eye")
    for side in (-1, 1):
        m.box(0.2, 0.06, 0.05).tilt(z=-side * 18).at(side * 0.14, 0.16, FRONT).paint("hairDark")
    hood(m, "clothPurple")
    m.box(HEAD + 0.18, 0.07, 0.06).at(0, HEAD + 0.05, 0.26).paint("sunGold")


@townsperson("inch")
def inch(m, v):
    """Wilfred Inch, the oldest: small and bent, his two hands before him, and by now they are rather close."""
    robe(m, "ivoryDark", "ivoryShade", wide=0.32, high=1.02, trim="inkRed")
    for side in (-1, 1):
        arm(m, side, "ivoryDark", "skinLight", width=0.36, thick=0.12, neck=1.0, forward=62, out=2, bend=36, upper=0.26, lower=0.26)


@head_of("inch")
def inch_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.06)
    m.box(0.36, 0.26, 0.08).at(0, -0.1, FRONT - 0.01).paint("snow")
    m.box(0.2, 0.2, 0.07).at(0, -0.28, FRONT - 0.02).paint("snow")
    for side in (-1, 1):
        m.box(0.14, 0.05, 0.06).at(side * 0.11, 0.31, FRONT).paint("snow")
    m.box(0.1, 0.1, 0.1).at(0, 0.15, FRONT + 0.03).paint("blush")
    hood(m, "ivoryDark")


@townsperson("rind")
def rind(m, v):
    """Mr Rind: round, in a robe that he made at home, and a wedge of something yellow in his sleeve."""
    m.lathe([(0.44, 0), (0.46, 0.4), (0.36, 0.86), (0.22, 1.14)], 9).scale(1, 1, 0.88).paint("clothMustard")
    m.lathe([(0.455, 0), (0.46, 0.12)], 9).scale(1, 1, 0.9).paint("coralOrange")
    for x, y in ((-0.2, 0.3), (0.16, 0.5), (0.02, 0.22)):
        m.cylinder(0.06, 0.03, 7).tilt(x=90).at(x, y, 0.385).paint("dawnRust")
    arm(m, 1, "clothMustard", "skinLight", width=0.5, thick=0.15, forward=30, bend=70)
    arm(m, -1, "clothMustard", "skinLight", width=0.5, thick=0.15, forward=24, out=14, bend=50)
    m.prism(0.24, 0.16, 0.14).at(0.24, 0.84, 0.42).paint("coralYellow")


@head_of("rind")
def rind_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.09, apart=0.09)
    m.box(0.13, 0.12, 0.1).at(0, 0.13, FRONT + 0.03).paint("blush")
    m.box(0.3, 0.05, 0.06).at(0, 0.09, FRONT + 0.01).paint("hairGinger")
    hood(m, "clothMustard")


@townsperson("luce")
def luce(m, v):
    """Brother Luce, a pike: upright on his tail in a dark hood, and his fins are held apart like anybody's hands."""
    m.lathe([(0.2, 0.08), (0.27, 0.34), (0.25, 0.8), (0.19, 1.04)], 8).scale(1, 1, 0.86).paint("fenMoss")
    m.lathe([(0.29, 0.3), (0.31, 0.5), (0.27, 0.84), (0.23, 1.06)], 8).scale(1, 1, 0.9).at(0, 0, -0.04).paint("inkIndigo")
    m.box(0.2, 0.66, 0.05).at(0, 0.3, 0.23).paint("ivoryLight")
    for x, y in ((-0.13, 0.4), (0.13, 0.55), (-0.13, 0.72)):
        m.box(0.06, 0.08, 0.04).at(x, y, 0.235).paint("reedGlow")
    m.box(0.62, 0.07, 0.24).at(0, 0, 0.12).paint("fenMossSun")
    m.box(0.3, 0.12, 0.2).at(0, 0.05, 0.02).paint("fenMoss")
    for side in (-1, 1):
        m.loft([[(side * 0.2, 0.72, 0.04), (side * 0.2, 0.88, 0.04), (side * 0.2, 0.88, 0.1), (side * 0.2, 0.72, 0.1)],
                [(side * 0.44, 0.76, 0.26), (side * 0.44, 1.06, 0.26), (side * 0.44, 1.06, 0.3), (side * 0.44, 0.76, 0.3)]]).paint("maple")
        m.box(0.04, 0.13, 0.03).at(side * 0.07, 0.86, 0.255).paint("brass")


@head_of("luce")
def luce_head(m, v):
    m.box(0.34, 0.3, 0.4).at(0, 0.04, -0.02).paint("fenMoss")
    m.box(0.26, 0.1, 0.34).at(0, 0.12, 0.32).paint("fenMoss")
    m.box(0.28, 0.07, 0.36).at(0, 0.04, 0.32).paint("ivoryLight")
    m.box(0.27, 0.025, 0.35).at(0, 0.105, 0.33).paint("eye")
    for side in (-1, 1):
        m.box(0.03, 0.11, 0.11).at(side * 0.175, 0.2, 0.12).paint("sunGold")
        m.box(0.035, 0.06, 0.05).at(side * 0.18, 0.22, 0.13).paint("eye")
        m.box(0.07, 0.44, 0.42).at(side * 0.22, 0.0, -0.08).paint("inkIndigo")
    m.box(0.5, 0.1, 0.44).at(0, 0.4, -0.08).paint("inkIndigo")
    m.box(0.5, 0.44, 0.08).at(0, 0, -0.26).paint("inkIndigo")
    m.box(0.2, 0.15, 0.14).tilt(x=-24).at(0, 0.38, -0.28).paint("inkIndigo")
    # The hook that he still has, and is rather proud of.
    m.box(0.03, 0.14, 0.03).at(0.12, -0.04, 0.48).paint("sunGold")
    m.box(0.03, 0.03, 0.09).at(0.12, -0.05, 0.45).paint("sunGold")


# --- What a member wears, and the bobber --------------------------------------------------------


@hat("hoodhat")
def hat_hoodhat(m, v):
    """The hood of the order. It rained on the way home, so there is a hat on it."""
    cloth(m.box(0.56, 0.13, 0.56).at(0, TOP - 0.06, -0.02), "inkRed")
    cloth(m.box(0.56, 0.5, 0.1).at(0, TOP - 0.5, -0.27), "inkRed")
    for side in (-1, 1):
        cloth(m.box(0.08, 0.5, 0.46).at(side * 0.26, TOP - 0.5, -0.05), "inkRed")
    second(m.cylinder(0.33, 0.04, 9).tilt(z=-6).at(0, TOP + 0.08, 0), "bogWood")
    second(m.cylinder(0.2, 0.18, 9, top=0.17).tilt(z=-6).at(0, TOP + 0.1, 0), "bogWood")
    m.cylinder(0.205, 0.05, 9).tilt(z=-6).at(0, TOP + 0.12, 0).paint("sunGold")


@back("orderrobe")
def back_orderrobe(m, v):
    """The robe of the order, worn over the shoulders, with its two hands and nothing between them."""
    m.loft([[(-0.27, 0.52, -0.1), (0.27, 0.52, -0.1), (0.27, 0.52, -0.05), (-0.27, 0.52, -0.05)],
            [(-0.33, 0.0, -0.17), (0.33, 0.0, -0.17), (0.33, 0.0, -0.12), (-0.33, 0.0, -0.12)],
            [(-0.4, -0.56, -0.24), (0.4, -0.56, -0.24), (0.4, -0.56, -0.18), (-0.4, -0.56, -0.18)]]).paint("inkRed").use("tint")
    m.box(0.84, 0.07, 0.07).at(0, -0.59, -0.21).paint("sunGold").use("trim")
    m.box(0.58, 0.09, 0.1).at(0, 0.48, -0.08).paint("sunGold").use("trim")
    for side in (-1, 1):
        m.box(0.07, 0.2, 0.03).tilt(x=8).at(side * 0.16, 0.02, -0.185).paint("sunGold").use("trim")
        m.box(0.09, 0.045, 0.03).tilt(x=8).at(side * 0.1, 0.08, -0.185).paint("sunGold").use("trim")
    straps(m)


@bobber("held-apart")
def held_apart(m, v):
    """Two small hands that float, a little way apart. What is between them is up to whoever tells it."""
    m.lathe([(0.24, -0.04), (0.28, 0.02), (0.2, 0.07)], 9).paint("inkRed")
    m.cylinder(0.15, 0.03, 8).at(0, 0.06, 0).paint("sunGold")
    for side in (-1, 1):
        m.box(0.07, 0.1, 0.12).at(side * 0.17, 0.05, 0).paint("inkRed")
        m.box(0.05, 0.13, 0.13).at(side * 0.17, 0.14, 0).paint("skinLight")
        m.box(0.04, 0.08, 0.1).at(side * 0.17, 0.26, 0).paint("skinLight")
        m.box(0.08, 0.04, 0.045).tilt(z=side * 24).at(side * 0.12, 0.2, 0.05).paint("skinLight")
    m.box(0.03, 0.26, 0.03).at(0, 0.07, -0.1).paint("sunGold")
