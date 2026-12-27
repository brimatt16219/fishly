"""
The Rehearsal (task 5.26), one stair under the Nave of the Sunken Choir: a small room of
brick and brass with three pipes before a pool. Its outline is in
packages/content/src/insides/rehearsalInside.json, and what stands where in the file beside
it. It is loaded with the drowned city, so its models are in that group.
"""

import math

from insides import THICK, Room, boards, model
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

GROUP = "inside-choir"
#: Low, middle and high: the blue, the gold and the rose of the panes upstairs.
VOICES = ("paneBlue", "paneAmber", "paneRose")


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def panelled(m, long, high, edge):
    """Dark panels between brass ribs, and over them organ pipes that nobody is at."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("foundryBrickDark")
    m.box(wide, 0.16, THICK + 0.12).at(0, high, -THICK / 2).paint("bellGold")
    m.box(long, 0.14, 0.14).at(0, 1.9, 0.06).paint("bellGold")
    m.box(long, 0.3, 0.1).at(0, 0, 0.05).paint("bellBronzeDark")
    count = max(1, round(long / 1.9))
    each = long / count
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        m.box(each - 0.24, 1.4, 0.06).at(x, 0.4, 0.03).paint("foundryBrick")
        for k in range(3):
            tall = 1.6 + 0.5 * ((i * 2 + k + edge.way) % 4)
            m.box(each / 3 - 0.1, tall, 0.2).at(x + (k - 1) * each / 3, 2.1, 0.1).paint(("bellBronze", "brass")[(i + k) % 2])
            m.box(each / 3 - 0.24, 0.12, 0.04).at(x + (k - 1) * each / 3, 2.4, 0.21).paint("voidBlack")


room = Room("rehearsalInside.json", "choir-rehearsal", GROUP)
room.floor(boards(("bogWood", "fenWood", "plankDark"), 0.6), stub="bellBronzeDark", under="foundryBrickDark", rim="bellGold", deep=0.9)
room.walls(panelled)


@thing("reh-stair")
def stair(m, v):
    """In the aisle of the Nave: a round stair going down through the marble, inside a rail of brass."""
    m.lathe([(1.0, 0), (1.0, 0.16), (0.82, 0.18), (0.82, 0.02)], 14).at(0, 0, 0).paint("choirGold")
    m.cylinder(0.84, 0.04, 14).at(0, 0.0, 0).paint("voidBlack")
    for i in range(5):
        a = 0.5 + i * 0.62
        m.box(0.66, 0.05, 0.36).turn(math.degrees(a) + 90).at(0.42 * math.sin(a), 0.13 - i * 0.022, 0.42 * math.cos(a)).paint(("choirPale", "choirMid", "choirShade", "choirDeep", "choirDeep")[i])
    for i in range(6):
        a = math.pi * 0.85 + i * 0.72
        x, z = 0.92 * math.sin(a), 0.92 * math.cos(a)
        m.box(0.07, 0.9, 0.07).at(x, 0.1, z).paint("choirGold")
        if i < 5:
            b = a + 0.36
            m.box(0.7, 0.07, 0.07).turn(math.degrees(b)).at(0.88 * math.sin(b), 0.94, 0.88 * math.cos(b)).paint("choirGoldPale")
    m.stands(1.4)


@thing("reh-stair-foot")
def stair_foot(m, v):
    """The foot of it: a round newel, and steps winding up behind it."""
    m.cylinder(0.16, 3.0, 8).at(0, 0, -0.5).paint("bellGold")
    for i in range(9):
        a = -0.9 + i * 0.5
        m.box(1.0, 0.12, 0.5).turn(math.degrees(a) + 90).at(0.52 * math.sin(a), 0.06 + i * 0.3, -0.5 + 0.52 * math.cos(a)).paint(("choirPale", "choirMid")[i % 2])
    m.stands(1.2, 1.2, 0, -0.4)


@thing("reh-pipe", variants=3)
def pipe(m, v):
    """A pipe to strike, on a foot: the longest is the lowest. A padded hammer hangs at its side."""
    high, radius = ((1.9, 0.3), (1.45, 0.24), (1.0, 0.18))[v]
    m.cylinder(radius + 0.24, 0.14, 10).at(0, 0, 0).paint("bogWood")
    m.cylinder(radius + 0.12, 0.12, 10).at(0, 0.14, 0).paint(VOICES[v])
    m.cylinder(radius, high, 10).at(0, 0.26, 0).paint("bellGold")
    m.cylinder(radius + 0.05, 0.1, 10).at(0, 0.26 + high, 0).paint(VOICES[v])
    m.cylinder(radius - 0.06, 0.04, 10).at(0, 0.35 + high, 0).paint("voidBlack")
    m.box(radius * 1.3, 0.14, 0.06).at(0, 0.6, radius).paint("voidBlack")
    m.box(radius * 1.5, 0.05, 0.1).at(0, 0.76, radius).paint("brass")
    # As many strokes as it is deep, as upstairs.
    for i in range(3 - v):
        m.box(0.06, 0.05, 0.16).at((i - (2 - v) / 2) * 0.12, 0.15, radius + 0.16).paint("choirWhite")
    m.box(0.04, 0.5, 0.04).at(radius + 0.1, 0.5, 0).paint("woodPale")
    m.ball(0.09, 1).at(radius + 0.1, 0.5, 0).paint("canvasRed")
    m.stands(0.7)


@thing("reh-stand")
def stand(m, v):
    """A stand with a sheet on it, and on the sheet four notes."""
    for k in range(3):
        m.box(0.06, 0.06, 0.5).turn(k * 120).at(0.2 * math.sin(k * math.tau / 3), 0, 0.2 * math.cos(k * math.tau / 3)).paint("bellBronzeDark")
    m.box(0.07, 1.1, 0.07).at(0, 0, 0).paint("bellBronze")
    with m.group() as top:
        m.box(0.8, 0.56, 0.05).at(0, 0, 0).paint("bogWood")
        m.box(0.66, 0.44, 0.03).at(0, 0.06, 0.03).paint("paintWhite")
        for y in (0.16, 0.24, 0.32, 0.4):
            m.box(0.56, 0.02, 0.02).at(0, y, 0.05).paint("fishSilver")
        for i in range(4):
            m.box(0.07, 0.07, 0.02).at(-0.2 + i * 0.13, (0.16, 0.32, 0.24, 0.36)[i], 0.06).paint("voidBlack")
    top.tilt(x=-22).at(0, 1.05, 0.06)
    m.stands(0.6)


@thing("reh-chairs")
def chairs(m, v):
    """Two chairs of an audience of one."""
    for k, x in enumerate((-0.6, 0.6)):
        with m.group() as chair:
            for a in (-0.2, 0.2):
                for b in (-0.2, 0.2):
                    m.box(0.07, 0.5, 0.07).at(a, 0, b).paint("bellBronzeDark")
            m.box(0.52, 0.1, 0.52).at(0, 0.48, 0).paint(("paneRose", "clothPurple")[k])
            m.box(0.52, 0.66, 0.08).at(0, 0.56, -0.24).paint("bogWood")
            m.box(0.36, 0.4, 0.05).at(0, 0.7, -0.19).paint(("paneRose", "clothPurple")[k])
        chair.turn(-10 + 24 * k).at(x, 0, 0)
    m.box(0.3, 0.04, 0.22).turn(12).at(0.6, 0.6, 0.04).paint("paintWhite")
    m.stands(1.8, 0.8)


@thing("reh-lamp")
def lamp(m, v):
    """A lamp on a curl of brass, as high as a person."""
    m.cylinder(0.24, 0.1, 8).at(0, 0, 0).paint("bellBronzeDark")
    m.box(0.09, 1.8, 0.09).at(0, 0.1, 0).paint("bellGold")
    m.box(0.36, 0.08, 0.08).at(0.14, 1.86, 0).paint("bellGold")
    m.box(0.26, 0.32, 0.26).at(0.3, 1.5, 0).paint("lantern").use("lamp")
    m.box(0.32, 0.06, 0.32).at(0.3, 1.82, 0).paint("bellGold")
    m.light(0.3, 1.66, 0)
    m.stands(0.4)


@thing("reh-scratches", sits="water")
def scratches(m, v):
    """Five strokes in the panel, short and tall, as pipes are: high, low, high, middle, low."""
    m.box(1.7, 1.24, 0.04).at(0, -0.56, 0.12).paint("fenStoneTop")
    for i, note in enumerate((2, 0, 2, 1, 0)):
        tall = (0.92, 0.62, 0.34)[note]
        m.box(0.13, tall, 0.04).tilt(z=(i % 2) * 5 - 2).at(-0.6 + i * 0.3, -0.44, 0.15).paint("foundryBrickDark")


@thing("reh-glow", variants=3, sits="water")
def glow(m, v):
    """What stands over a pipe while its note is played: a flat ring of light. The page fades it by steps."""
    m.lathe([(0.62, -0.02), (0.62, 0.04), (0.44, 0.04), (0.44, -0.02)], 12).at(0, 0, 0).paint(VOICES[v])
    for k in range(4):
        a = k / 4 * math.tau + 0.4
        m.box(0.1, 0.1, 0.1).at(0.52 * math.sin(a), 0.3 + 0.12 * (k % 2), 0.52 * math.cos(a)).paint("choirGoldPale")


@townsperson("crispin-breve")
def crispin(m, v):
    """Crispin Breve, the understudy: a tailcoat a size too large, all four parts under one arm."""
    legs(m, "voidBlack", "bootLeatherDark")
    body(m, "clothPurple", 0.5, 0.3)
    m.box(0.2, 0.42, 0.04).at(0, HIP + 0.1, 0.16).paint("paintWhite")
    m.box(0.16, 0.08, 0.05).at(0, HIP + 0.46, 0.17).paint("paneRose")
    for x in (-0.16, 0.16):
        m.box(0.16, 0.5, 0.05).at(x, HIP - 0.42, -0.16).paint("clothPurple")
    hand = arm(m, 1, "clothPurple", "skinTan", 0.5, forward=20, bend=84)
    with hand:
        for i in range(4):
            m.box(0.36, 0.05, 0.28).turn(i * 7).at(-0.06, -0.3 + i * 0.055, 0.06).paint(("paintWhite", "paneBlue", "paneAmber", "paneRose")[i])
    arm(m, -1, "clothPurple", "skinTan", 0.5, forward=70, bend=40, out=14)


@head_of("crispin-breve")
def crispin_head(m, v):
    """A great deal of hair, combed for tonight, and eyes that are nearly always shut."""
    skull(m, "skinTan")
    eyes(m, height=0.04)
    hair_cap(m, "hairDark", 0.18, 0.32)
    m.box(0.3, 0.14, 0.2).tilt(z=-16).at(0.14, 0.52, 0.12).paint("hairDark")
    m.box(0.12, 0.05, 0.03).at(0, 0.09, FRONT).paint("inkRed")
    for x in (-0.15, 0.15):
        m.box(0.08, 0.04, 0.03).at(x, 0.13, FRONT).paint("blush")
