"""
Who's There (task 5.124.2): the end of October on Lanternquay, when doors stand in the
western wood with no houses to them, and whatever is behind them is very polite. Where
all of it stands is in packages/content/src/festivalsWhosThere.ts. The pack
`festival-whos-there` is fetched only while it lasts.
"""

import math

from aquarium import decor
from bobbers import bobber
from character import TOP, back, hat
from kit import model


def dress(name, variants=1, sits="ground"):
    return model(name, "festival-whos-there", variants, sits)


def gourd(m, size, x=0.0, y=0.0, z=0.0, face=0, turn=0):
    """A pumpkin with a face cut into it, by somebody who had seen one face before. Its light is inside."""
    with m.group() as whole:
        m.ball(0.5, 1).scale(1, 0.8, 0.9).at(0, 0.36, 0).paint("mapleOrange")
        m.ball(0.44, 1).scale(1.12, 0.8, 0.86).turn(36).at(0, 0.37, 0).paint("coralOrange")
        m.cylinder(0.07, 0.2, 5, top=0.05).tilt(z=14).at(0, 0.72, 0).paint("trunk")
        if face == 0:
            marks = ((-0.17, 0.42, 0.14, 0.14), (0.17, 0.42, 0.14, 0.14), (0, 0.2, 0.42, 0.09), (-0.2, 0.27, 0.08, 0.08), (0.2, 0.27, 0.08, 0.08))
        elif face == 1:  # surprised
            marks = ((-0.17, 0.44, 0.12, 0.18), (0.17, 0.44, 0.12, 0.18), (0, 0.17, 0.18, 0.18))
        else:  # asleep
            marks = ((-0.17, 0.46, 0.18, 0.06), (0.17, 0.46, 0.18, 0.06), (0.05, 0.22, 0.24, 0.07))
        for mx, my, w, h in marks:
            m.box(w, h, 0.1).at(mx, my, 0.41).paint("lampYellow").use("lamp")
    whole.scale(size).turn(turn).at(x, y, z)


@dress("hollow-gourd", 3)
def hollow_gourd(m, v):
    """One that grins, one that is surprised with a small one beside it, and one that has gone to sleep."""
    gourd(m, (0.95, 1.1, 0.85)[v], face=v)
    if v == 1:
        gourd(m, 0.55, 0.72, 0, 0.2, face=0, turn=18)
    m.light(0, 0.5, 0.7)
    m.stands()


HOUSE = (
    ("paintRed", "paintWhite"),
    ("clothTeal", "paintWhite"),
    ("clothPurple", "sunGold"),
    ("clothMustard", "plankDark"),
    ("moonWhite", "slateViolet"),
    ("mossBlueDark", "ghostCloth"),
)


@dress("hollow-door", 6)
def hollow_door(m, v):
    """A front door with its frame, a step, a mat and a lamp. There is nothing behind it but the wood. Faces +z."""
    leaf, frame = HOUSE[v]
    m.box(1.4, 0.14, 0.95).at(0, 0, 0.1).paint("rock")
    m.box(0.7, 0.04, 0.34).at(0, 0.14, 0.38).paint("rope")
    for x in (-0.55, 0.55):
        m.box(0.16, 2.1, 0.24).at(x, 0.12, 0).paint(frame)
    m.box(1.4, 0.2, 0.3).at(0, 2.2, 0).paint(frame)
    m.box(0.95, 2.08, 0.12).at(0, 0.14, 0).paint(leaf)
    # Two panels, or one with a round window that is lit from no room at all.
    if v % 2:
        m.box(0.62, 0.62, 0.05).at(0, 0.36, 0.07).paint(frame)
        m.cylinder(0.24, 0.05, 8).tilt(x=90).at(0, 1.62, 0.05).paint("lampYellow").use("lamp")
    else:
        for y, h in ((0.34, 0.6), (1.24, 0.72)):
            m.box(0.62, h, 0.05).at(0, y, 0.07).paint(frame)
            m.box(0.5, h - 0.12, 0.05).at(0, y + 0.06, 0.09).paint(leaf)
    # The knocker, and a handle that turns by itself when nobody looks.
    m.box(0.16, 0.16, 0.08).at(0, 1.1, 0.13).paint("brass")
    m.box(0.12, 0.05, 0.12).at(0.34, 1.02, 0.12).paint("brass")
    m.box(0.05, 0.05, 0.3).at(0.62, 1.98, 0.2).paint("iron")
    m.box(0.18, 0.24, 0.18).at(0.62, 1.7, 0.32).paint("lantern").use("lamp")
    if v in (0, 3):
        m.prism(0.8, 0.4, 1.6).turn(90).at(0, 2.4, 0.05).paint("roofDark" if v else "roof")
    elif v == 2:
        m.ball(0.13, 1).at(0, 2.5, 0).paint("sunGold")
    m.light(0.5, 1.7, 0.7)
    m.stands(1.4, 0.6)


@dress("hollow-line")
def hollow_line(m, v):
    """Two crooked poles, and on the rope between them small sheets with eyes, and lamps."""
    reach, high, sag = 2.0, 3.0, 0.5
    for x in (-reach, reach):
        m.cylinder(0.09, high * 0.55, 5, top=0.07).tilt(z=3 if x > 0 else -4).at(x, 0, 0).paint("trunk")
        m.cylinder(0.07, high * 0.48, 5, top=0.05).tilt(z=-3 if x > 0 else 4).at(x - (0.08 if x > 0 else -0.11), high * 0.53, 0).paint("trunk")
    hang = lambda x: high - 0.1 - sag * (1 - (x / reach) ** 2)
    half = 0.03
    m.loft([
        [(x, y - half, -half), (x, y + half, -half), (x, y + half, half), (x, y - half, half)]
        for x, y in ((-reach + reach * i / 3, hang(-reach + reach * i / 3)) for i in range(7))
    ]).paint("eye")
    for i, x in enumerate((-1.5, -0.55, 0.55, 1.5)):
        y = hang(x)
        if i % 2:  # a flag with a bite out of it
            m.loft([[(x - 0.2, y, z), (x + 0.2, y, z), (x, y - 0.44, z)] for z in (-0.02, 0.02)]).paint("mapleOrange" if i == 1 else "clothPurple")
            continue
        m.lathe([(0.19, -0.5), (0.15, -0.16), (0.07, 0)], 6).at(x, y, 0).paint("moonWhite")
        for side in (-0.06, 0.06):
            m.box(0.06, 0.08, 0.05).at(x + side, y - 0.24, 0.15).paint("eye")
    for x in (-1.05, 0, 1.05):
        y = hang(x)
        m.box(0.2, 0.05, 0.2).at(x, y - 0.32, 0.04).paint("iron")
        m.box(0.18, 0.2, 0.18).at(x, y - 0.51, 0.04).paint("coralOrange").use("lamp")
    m.light(0, high - sag - 0.5, 0)
    m.stands()


@dress("hollow-eyes", 2)
def hollow_eyes(m, v):
    """Eyes in a bush, that are only there in the dark. The bush is not one of ours."""
    m.ball(0.5, 1).scale(1.3, 0.9, 1).at(0, -0.05, 0).paint("pineDark").use("leaves")
    m.ball(0.34, 1).at(0.5, -0.05, 0.15).paint("mossBlueDark").use("leaves")
    pairs = (((-0.1, 0.44, 0.1),), ((-0.24, 0.42, 0.09), (0.36, 0.3, 0.07)))[v]
    for x, y, s in pairs:
        for side in (-1, 1):
            m.box(s, s * 1.3, 0.08).at(x + side * s * 0.95, y, 0.46).paint("lampYellow").use("lamp")
    m.stands()


@dress("hollow-tree", 2)
def hollow_tree(m, v):
    """A bare tree that has put its arms up, as one does for fun."""
    m.cylinder(0.3, 1.5, 6, top=0.2).paint("bogWood")
    m.cylinder(0.2, 1.1, 5, top=0.12).tilt(z=10 if v else -12).at(0, 1.42, 0).paint("bogWood")
    for side, y, length, lean in ((1, 1.2, 1.3, 52), (-1, 1.5, 1.2, 46), (1, 2.0, 0.8, 34)):
        s = side if v == 0 else -side
        rad = math.radians(lean)
        m.cylinder(0.11, length, 5, top=0.06).tilt(z=-s * lean).at(0, y, 0).paint("bogWood")
        tip = (s * math.sin(rad) * length, y + math.cos(rad) * length)
        for k in (-26, 6, 38):
            m.cylinder(0.05, 0.42, 4, top=0.02).tilt(z=-s * k).at(tip[0], tip[1] - 0.04, 0).paint("trunk")
    # A face, by accident.
    for x in (-0.09, 0.09):
        m.box(0.08, 0.12, 0.05).at(x, 1.1, 0.23).paint("eye")
    m.box(0.12, 0.2, 0.05).at(0, 0.76, 0.25).paint("eye")
    m.stands(0.6)


@dress("hollow-stall")
def hollow_stall(m, v):
    """Not a Disguise: a table with a black cloth, a frame for sheets, and gourds that are for sale. Faces +z."""
    m.box(1.9, 0.86, 0.8).paint("clothNavy")
    m.box(2.04, 0.08, 0.92).at(0, 0.86, 0).paint("clothPurple")
    for i in range(6):
        x = -0.85 + i * 0.34
        m.loft([[(x - 0.17, 0.86, z), (x + 0.17, 0.86, z), (x, 0.6, z)] for z in (0.42, 0.47)]).paint("mapleOrange" if i % 2 else "clothPurple")
    for x in (-0.98, 0.98):
        m.cylinder(0.06, 2.4, 5).at(x, 0, -0.3).paint("trunk")
    # A roof of planks that no two people agreed on.
    for i, (lean, c) in enumerate(((3, "plankDark"), (-4, "plank"), (2, "plankDark"))):
        m.box(2.4 - i * 0.12, 0.08, 0.4).tilt(z=lean).at(0, 2.42 - i * 0.05, -0.42 + i * 0.36).paint(c)
    # Sheets on hangers, one with eyes, since it is not for sale.
    for x, eyed in ((-0.62, True), (0.1, False)):
        m.lathe([(0.3, 0), (0.24, 0.55), (0.1, 0.86)], 7).scale(1, 1, 0.5).at(x, 1.42, -0.34).paint("moonWhite")
        if eyed:
            for side in (-0.09, 0.09):
                m.box(0.08, 0.11, 0.05).at(x + side, 1.92, -0.2).paint("eye")
    gourd(m, 0.44, 0.66, 0.94, 0.08)
    gourd(m, 0.32, 0.24, 0.94, 0.16, face=2)
    # A door for somebody small.
    m.box(0.26, 0.4, 0.05).tilt(x=-8).at(-0.55, 0.94, 0.12).paint("paintRed")
    m.box(0.05, 0.05, 0.05).at(-0.47, 1.1, 0.15).paint("brass")
    m.box(0.18, 0.22, 0.18).at(0.74, 2.0, 0.1).paint("coralOrange").use("lamp")
    m.light(0.3, 1.9, 0.5)
    m.stands(2.0, 0.9)


@dress("hollow-keeper")
def hollow_keeper(m, v):
    """A ghost who has come as a ghost: a sheet with two holes, spectacles over it, and nothing at all below the hem."""
    m.lathe([(0.42, 0.24), (0.36, 0.5), (0.3, 1.1), (0.27, 1.5), (0.14, 1.74)], 9).paint("moonWhite")
    for i in range(5):
        a = math.tau * (i + 0.3) / 5
        m.box(0.2, 0.2, 0.08).turn(math.degrees(a)).at(math.sin(a) * 0.37, 0.12, math.cos(a) * 0.37).paint("ghostCloth")
    for side in (-1, 1):
        m.cone(0.17, 0.5, 6).tilt(z=side * 118, x=0).at(side * 0.62, 1.0, 0.1).paint("moonWhite")
    for x in (-0.1, 0.1):
        m.box(0.12, 0.16, 0.06).at(x, 1.38, 0.25).paint("eye")
        m.box(0.19, 0.03, 0.03).at(x, 1.55, 0.29).paint("brass")
        m.box(0.03, 0.2, 0.03).at(x * 2, 1.36, 0.28).paint("brass")
    # A bow tie, since it is an occasion.
    for side in (-1, 1):
        m.loft([[(0, 1.14, z), (side * 0.18, 1.24, z), (side * 0.18, 1.04, z)] for z in (0.3, 0.35)]).paint("paintRed")
    m.stands(0.6, 0.5)


BREW = ("poolDeep", "copperGreen", "glimLight", "coralOrange", "clothPurple")


@dress("long-simmer", 6)
def simmer(m, v):
    """
    The pot, as it fills: empty, a puddle in it, then green, orange and purple in their
    turn, and at last it boils over with everybody's part in it, and has a spoon that stands.
    """
    for i in range(9):
        a = math.tau * i / 9
        m.box(0.3, 0.2, 0.24).turn(math.degrees(a)).at(math.sin(a) * 1.05, 0, math.cos(a) * 1.05).paint("rockDark" if i % 2 else "rock")
    for i in range(4 if v else 2):
        a = i * 45
        m.cylinder(0.1, 1.3, 5).tilt(z=90).at(0.65, 0.12 + 0.05 * (i % 2), 0).paint("trunk")
        m.cylinder(0.09, 1.2, 5).tilt(x=90).at(0, 0.16, -0.6 + a * 0.004).paint("post")
    if v:
        for x, z, s in ((0, 0.62, 0.3), (-0.4, 0.44, 0.24), (0.42, 0.46, 0.26)):
            m.cone(s * 0.6, s * 1.7, 5).at(x, 0.12, z).paint("emberGold").use("flame")
    m.lathe([(0.42, 0.42), (0.86, 0.66), (0.98, 1.06), (0.84, 1.5), (0.95, 1.62)], 10).paint("iron")
    for x in (-1.0, 1.0):
        m.box(0.12, 0.34, 0.34).at(x, 1.08, 0).paint("eye")
    level = (1.46, 1.5, 1.54, 1.58, 1.62, 1.66)[v]
    m.cylinder(0.86, 0.03, 10).at(0, level, 0).paint("eye" if v == 0 else BREW[v - 1])
    if v == 0:
        m.box(0.62, 0.36, 0.05).tilt(x=-12).at(0, 0.8, 1.02).paint("paintWhite")
        m.box(0.4, 0.08, 0.03).tilt(x=-12).at(0, 0.98, 1.05).paint("paintRed")
    for i in range((0, 2, 3, 4, 5, 7)[v]):
        a = math.tau * i / 7 + 0.4
        m.ball(0.11 + 0.04 * (i % 3), 1).at(math.sin(a) * 0.5, level, math.cos(a) * 0.5).paint(("glimLight", "coralOrange", "sparkAqua")[(i + v) % 3])
    if v >= 2:  # the spoon
        m.cylinder(0.05, 1.5, 5).tilt(z=-16).at(0.3, level - 0.4, -0.2).paint("woodPale")
    if v == 5:
        for i in range(5):
            a = math.tau * i / 5 + 0.2
            m.box(0.22, 0.5, 0.08).turn(math.degrees(a)).at(math.sin(a) * 0.92, 1.18, math.cos(a) * 0.92).paint("clothPurple")
        # Steam in the shape of nobody.
        for x, y, s in ((0, 2.15, 0.34), (0.1, 2.65, 0.26), (-0.04, 3.05, 0.16)):
            m.ball(s, 1).at(x, y, 0).paint("moonWhite")
        for x in (-0.02, 0.2):
            m.box(0.08, 0.1, 0.05).at(x, 2.68, 0.24).paint("eye")
    if v:
        m.light(0, 0.6, 1.1)
    m.stands(2.1)


# ------------------------------------------------------------ what is kept


@bobber("grinning-gourd")
def bobber_gourd(m, v):
    m.ball(0.21, 1).scale(1.1, 0.85, 1).at(0, 0.03, 0).paint("mapleOrange")
    m.cylinder(0.04, 0.12, 5).at(0, 0.18, 0).paint("trunk")
    for x in (-0.08, 0.08):
        m.box(0.06, 0.07, 0.05).at(x, 0.05, 0.18).paint("lampYellow").use("lamp")
    m.box(0.18, 0.045, 0.05).at(0, -0.04, 0.19).paint("lampYellow").use("lamp")


@bobber("last-inch-of-candle")
def bobber_candle(m, v):
    """It was a whole candle when the evening began. Water does not trouble it."""
    m.cylinder(0.17, 0.06, 8, top=0.2).at(0, -0.06, 0).paint("brass")
    m.cylinder(0.1, 0.24, 7, top=0.09).at(0, -0.01, 0).paint("ivoryLight")
    m.box(0.06, 0.12, 0.05).at(0.09, 0.06, 0).paint("ivory")
    m.cone(0.05, 0.16, 5).at(0, 0.24, 0).paint("emberGold").use("flame")


@decor("door-ajar")
def decor_door(m, v):
    """It was shut when it was bought."""
    m.box(0.62, 0.05, 0.36).paint("rock")
    for x in (-0.24, 0.24):
        m.box(0.07, 0.8, 0.1).at(x, 0.05, 0).paint("paintWhite")
    m.box(0.6, 0.09, 0.12).at(0, 0.84, 0).paint("paintWhite")
    m.box(0.4, 0.78, 0.03).at(0, 0.05, -0.02).paint("lampYellow").use("lamp")
    with m.group() as leaf:
        m.box(0.41, 0.77, 0.05).at(0.205, 0, 0).paint("clothPurple")
        m.box(0.27, 0.27, 0.03).at(0.205, 0.44, 0.03).paint("sunGold")
        m.box(0.05, 0.05, 0.05).at(0.35, 0.34, 0.04).paint("brass")
    leaf.turn(-52).at(-0.2, 0.05, 0.02)


@decor("little-cauldron")
def decor_cauldron(m, v):
    m.lathe([(0.14, 0.1), (0.31, 0.2), (0.34, 0.36), (0.28, 0.52), (0.33, 0.57)], 9).paint("iron")
    for i in range(3):
        a = math.tau * i / 3
        m.cylinder(0.05, 0.16, 4).at(math.sin(a) * 0.2, 0, math.cos(a) * 0.2).paint("eye")
    m.cylinder(0.29, 0.03, 9).at(0, 0.55, 0).paint("glimLight")
    for x, z, s in ((0.1, 0.05, 0.09), (-0.12, 0.08, 0.07), (0.0, -0.12, 0.08)):
        m.ball(s, 1).at(x, 0.58, z).paint("sparkAqua")
    m.cylinder(0.025, 0.55, 5).tilt(z=-20).at(0.1, 0.4, -0.06).paint("woodPale")


@hat("bedsheet")
def hat_bedsheet(m, v):
    """Two holes, where somebody guessed that the eyes would be."""
    m.box(0.56, 0.1, 0.52).at(0, TOP - 0.01, 0).paint("moonWhite").use("tint")
    m.box(0.42, 0.07, 0.4).at(0, TOP + 0.08, 0).paint("moonWhite").use("tint")
    m.box(0.56, 0.58, 0.05).at(0, TOP - 0.58, -0.25).paint("moonWhite").use("tint")
    for x in (-0.265, 0.265):
        m.box(0.05, 0.56, 0.5).at(x, TOP - 0.56, 0).paint("moonWhite").use("tint")
    # The front, in strips round the holes.
    m.box(0.56, 0.12, 0.05).at(0, TOP - 0.12, 0.25).paint("moonWhite").use("tint")
    m.box(0.56, 0.3, 0.05).at(0, TOP - 0.62, 0.25).paint("moonWhite").use("tint")
    for x, w in ((-0.23, 0.1), (0.0, 0.08), (0.23, 0.1)):
        m.box(w, 0.2, 0.05).at(x, TOP - 0.32, 0.25).paint("moonWhite").use("tint")
    m.box(0.6, 0.06, 0.56).at(0, TOP - 0.64, 0).paint("ghostCloth").use("trim")


@back("feltwings")
def back_feltwings(m, v):
    """Wings of felt, a bat's, cut out from memory. They flap if one runs, and do nothing else."""
    for side in (-1, 1):
        points = ((0.05, 0.42), (0.36, 0.62), (0.72, 0.5), (0.6, 0.28), (0.5, 0.34), (0.38, 0.14), (0.27, 0.24), (0.06, 0.06))
        m.loft([[(side * x, y, z) for x, y in points] for z in (-0.1, -0.06)]).paint("clothPurple").use("tint")
        m.box(0.06, 0.4, 0.05).tilt(z=-side * 58).at(side * 0.06, 0.4, -0.12).paint("eye").use("trim")
    for x in (-0.17, 0.17):
        m.box(0.05, 0.42, 0.04).at(x, 0.12, -0.02).paint("post")
