"""
Seconds (task 5.124.2): the long supper of the autumn on Lanternquay, at a table that is
longer than the lane it stands in, with an empty chair beside every full one. Where all of
it stands is in packages/content/src/festivalsSeconds.ts. The pack `festival-seconds` is
fetched only while it lasts.
"""

import math

from aquarium import decor
from bobbers import bobber
from character import TOP, back, hat
from kit import model
from townsfolk import FRONT, HEAD, HIP, SEAT, TORSO, arm, beard, body, eyes, hair_cap, legs, sitting, skull


def dress(name, variants=1, sits="ground"):
    return model(name, "festival-seconds", variants, sits)


def chair(m, x, z, colour, turn=0):
    """A plain chair. Whoever sits on it looks to +z."""
    with m.group() as one:
        m.box(0.46, 0.07, 0.44).at(0, SEAT - 0.07, 0).paint(colour)
        for sx in (-0.18, 0.18):
            m.box(0.08, 0.98, 0.08).at(sx, 0, -0.2).paint(colour)
        m.box(0.4, SEAT - 0.07, 0.06).at(0, 0, 0.17).paint(colour)
        m.box(0.36, 0.22, 0.05).at(0, 0.68, -0.2).paint(colour)
    one.turn(turn).at(x, 0, z)


@dress("seconds-table", 3)
def table(m, v):
    """
    Three and a half metres of the hundred, along x: a cloth, plates, candles, and what
    everybody brought. Chairs stand on both sides, every one of them empty: whoever sits
    is a model of their own beside them. The chairs of one side are `seconds-chairs`.
    """
    m.box(3.5, 0.08, 1.0).at(0, 0.72, 0).paint("woodPale")
    for x in (-1.45, 0, 1.45):
        m.box(0.1, 0.72, 0.8).at(x, 0, 0).paint("plankDark")
    runner = ("mapleOrange", "clothTeal", "maple")[v]
    m.box(3.54, 0.03, 0.44).at(0, 0.8, 0).paint("paintWhite")
    m.box(3.56, 0.03, 0.2).at(0, 0.82, 0).paint(runner)
    for i, x in enumerate((-1.3, -0.44, 0.44, 1.3)):
        for side in (-1, 1):
            m.box(0.27, 0.03, 0.24).at(x, 0.8, side * 0.36).paint("porcelain")
            if (i + (side > 0) + v) % 3:
                m.box(0.12, 0.07, 0.1).at(x, 0.83, side * 0.36).paint(("wheat", "coralOrange", "leavesLight")[(i + v) % 3])
    for x in (-0.86, 0.86):
        m.box(0.09, 0.2, 0.09).at(x, 0.85, 0).paint("ivoryLight")
        m.cone(0.05, 0.14, 4).at(x, 1.05, 0).paint("emberGold").use("flame")
    if v == 0:  # a loaf, and a bowl of apples
        m.ball(0.24, 1).scale(1.5, 0.7, 0.9).at(0, 0.82, 0).paint("wheat")
        for x, z in ((1.3, 0.0), (1.42, 0.08), (1.38, -0.08)):
            m.ball(0.09, 1).at(x, 0.84, z).paint("paintRed")
    elif v == 1:  # a gourd that was not asked, and a jug
        m.ball(0.24, 1).scale(1.1, 0.8, 1).at(0, 0.84, 0).paint("mapleOrange")
        m.cylinder(0.1, 0.26, 7, top=0.07).at(-1.32, 0.84, 0).paint("paintBlue")
    else:  # a fish as long as the dish, and longer
        m.box(0.8, 0.04, 0.32).at(0, 0.84, 0).paint("porcelain")
        m.ball(0.16, 1).scale(2.1, 0.7, 0.8).at(-0.05, 0.87, 0).paint("bronze")
        m.loft([[(0.24, y, 0), (0.48, y, 0.16), (0.48, y, -0.16)] for y in (0.92, 0.97)]).paint("bronzeDark")
    m.light(0, 1.1, 0)
    m.stands(3.6, 1.1)


@dress("seconds-chairs", 2)
def chairs(m, v):
    """The four chairs of one side, no two from the same house, for a table whose middle is the origin. They look to +z."""
    wood = ("plank", "door", "woodPale")
    for i, x in enumerate((-1.3, -0.44, 0.44, 1.3)):
        chair(m, x, -0.82, wood[(i + v) % 3], (0, -7, 0, 6)[(i + v) % 4])
    m.stands()


GUESTS = (
    # clothes, belt, skin, hair, what is on the head
    ("poolTurquoise", "coralRed", "skinDark", "hairDark", "shell"),
    ("clothGreen", "fenDeck", "skinLight", "hairGrey", "hood"),
    ("clothMustard", "iron", "skinTan", "hairGinger", "goggles"),
    ("furPale", "tentOrange", "skinMid", "hairBrown", "fur"),
    ("clothNavy", "sunGold", "skinLight", "hairBlond", "cap"),
    ("clothPurple", "paintWhite", "skinDark", "hairGrey", "scarf"),
)


@dress("seconds-guest", 6)
def guest(m, v):
    """Somebody from another town, on a chair of the table, arms folded, looking past somebody. Faces +z."""
    top, belt, skin, hair, on = GUESTS[v]
    sitting(m, "clothGrey" if v % 2 else "clothNavy", "bootLeather")
    drop = HIP - SEAT - 0.02
    with m.group() as upper:
        body(m, top, width=0.52, depth=0.32, belt=belt)
        for side in (-1, 1):
            arm(m, side, top, skin, width=0.52, forward=34, bend=(84, 60, 96, 70, 88, 58)[v])
        with m.group() as head:
            skull(m, skin)
            eyes(m)
            hair_cap(m, hair)
            m.box(0.08, 0.09, 0.07).at(0, 0.14, FRONT + 0.03).paint(skin)
            for x in (-0.11, 0.11):  # brows, for not speaking to somebody with
                m.box(0.12, 0.04, 0.04).tilt(z=(12 if x < 0 else -12)).at(x, 0.32, FRONT + 0.01).paint(hair)
            if on == "shell":
                m.cone(0.16, 0.22, 6).tilt(z=20).at(0.1, HEAD + 0.02, 0).paint("coralPink")
            elif on == "hood":
                m.box(HEAD + 0.1, 0.2, 0.5).at(0, HEAD - 0.08, -0.03).paint("fenMoss")
                m.cone(0.2, 0.2, 5).at(0, HEAD + 0.12, -0.05).paint("fenMoss")
                beard(m, hair, 0.16)
            elif on == "goggles":
                for x in (-0.12, 0.12):
                    m.box(0.17, 0.12, 0.06).at(x, 0.38, FRONT + 0.03).paint("brass")
                    m.box(0.1, 0.07, 0.03).at(x, 0.405, FRONT + 0.06).paint("emberMid")
            elif on == "fur":
                m.box(HEAD + 0.12, 0.18, 0.52).at(0, HEAD - 0.06, 0).paint("furShade")
                for x in (-0.28, 0.28):
                    m.box(0.09, 0.3, 0.2).at(x, 0.12, 0).paint("furShade")
            elif on == "cap":
                m.cylinder(0.28, 0.12, 8).at(0, HEAD + 0.02, 0).paint("paintWhite")
                m.box(0.36, 0.05, 0.16).at(0, HEAD, 0.24).paint("eye")
            else:
                m.box(HEAD + 0.08, 0.16, 0.48).at(0, HEAD - 0.06, 0).paint("sunGold")
                m.box(0.14, 0.3, 0.1).at(0.18, 0.12, -0.24).paint("sunGold")
        head.at(0, HIP + TORSO, 0).turn((24, -26, 22, -20, 28, -24)[v])
    upper.at(0, -drop, -0.02)
    m.stands(0.6, 0.6)


@dress("seconds-line")
def line(m, v):
    """Two poles four metres apart, with maple leaves and ears of wheat on the rope, and lamps."""
    reach, high, sag = 2.0, 3.0, 0.5
    for x in (-reach, reach):
        m.cylinder(0.08, high, 6).at(x, 0, 0).paint("birchBark")
        m.box(0.2, 0.34, 0.2).at(x, high - 0.62, 0).paint("wheat")
        m.box(0.23, 0.08, 0.23).at(x, high - 0.5, 0).paint("maple")
    hang = lambda x: high - 0.1 - sag * (1 - (x / reach) ** 2)
    half = 0.03
    m.loft([
        [(x, y - half, -half), (x, y + half, -half), (x, y + half, half), (x, y - half, half)]
        for x, y in ((-reach + reach * i / 3, hang(-reach + reach * i / 3)) for i in range(7))
    ]).paint("rope")
    for i in range(8):
        x = -1.72 + i * 0.49
        y = hang(x) - 0.02
        leaf = lambda z: [(x, y, z), (x + 0.2, y - 0.16, z), (x + 0.08, y - 0.22, z), (x, y - 0.44, z), (x - 0.08, y - 0.22, z), (x - 0.2, y - 0.16, z)]
        m.loft([leaf(-0.02), leaf(0.02)]).paint(("maple", "mapleGold", "mapleOrange")[i % 3])
    for x in (-1.0, 0, 1.0):
        y = hang(x)
        m.box(0.2, 0.05, 0.2).at(x, y - 0.42, 0.04).paint("iron")
        m.box(0.18, 0.2, 0.18).at(x, y - 0.61, 0.04).paint("lantern").use("lamp")
    m.light(0, high - sag - 0.6, 0)
    m.stands()


@dress("seconds-maple", 2)
def maple(m, v):
    """A maple in its best colours, that came for the evening in a barrel."""
    m.cylinder(0.5, 0.5, 8, top=0.56).paint("barrel")
    m.cylinder(0.58, 0.08, 8).at(0, 0.36, 0).paint("iron")
    m.cylinder(0.17, 1.6, 6, top=0.12).at(0, 0.42, 0).paint("trunk")
    pair = (("mapleGold", "mapleOrange"), ("maple", "mapleOrange"))[v]
    for x, y, z, s, c in ((0, 2.1, 0, 0.98, pair[0]), (0.5, 2.8, 0.2, 0.68, pair[1]), (-0.52, 2.65, -0.1, 0.62, pair[1])):
        m.ball(s, 1).at(x, y, z).paint(c).use("leaves")
    m.stands(1.0)


@dress("seconds-leaves", 3)
def leaves(m, v):
    """Leaves that were swept together, and have been jumped into since."""
    sides = 9
    reach = [m.between(0.7, 1.1) for _ in range(sides)]
    ring = lambda k, y: [
        (math.sin(math.tau * i / sides) * reach[i] * k * (1.0, 1.4, 0.8)[v], y, -math.cos(math.tau * i / sides) * reach[i] * k * (0.8, 0.9, 0.8)[v])
        for i in range(sides)
    ]
    m.loft([ring(1, 0.0), ring(0.62, (0.12, 0.05, 0.26)[v])]).paint(("mapleGold", "mapleOrange", "maple")[v])
    for i in range(7):
        a = math.tau * i / 7 + v
        r = m.between(0.5, 1.35)
        m.box(0.17, 0.04, 0.13).turn(m.between(0, 90)).at(math.sin(a) * r, 0.03, math.cos(a) * r).paint(("maple", "mapleGold", "mapleOrange")[(i + v) % 3])
    m.stands()


@dress("seconds-stall")
def stall(m, v):
    """The Sideboard: somebody's own, carried out of the house with everything still in it. Faces +z."""
    m.box(2.0, 0.84, 0.7).at(0, 0.08, 0).paint("door")
    for x in (-0.9, 0.9):
        m.box(0.12, 0.1, 0.6).at(x, 0, 0).paint("trunk")
    m.box(2.12, 0.08, 0.84).at(0, 0.92, 0).paint("woodPale")
    for x in (-0.66, 0, 0.66):
        m.box(0.56, 0.56, 0.04).at(x, 0.2, 0.35).paint("plank")
        m.box(0.08, 0.05, 0.06).at(x + 0.16, 0.5, 0.38).paint("brass")
    # Shelves behind, with plates that stand on their edges.
    for x in (-0.96, 0.96):
        m.box(0.08, 1.4, 0.3).at(x, 1.0, -0.22).paint("door")
    for y in (1.0, 1.52, 2.04):
        m.box(1.9, 0.06, 0.3).at(0, y + 0.34 if y < 1.1 else y + 0.3, -0.22).paint("woodPale")
    m.box(2.1, 0.12, 0.4).at(0, 2.38, -0.22).paint("door")
    for i in range(4):
        m.cylinder(0.17, 0.03, 6).tilt(x=78).at(-0.66 + i * 0.44, 2.03, -0.18).paint("porcelain")
        m.box(0.12, 0.12, 0.03).tilt(x=-12).at(-0.66 + i * 0.44, 2.04, -0.17).paint("paintBlue")
    for x, c in ((-0.6, "maple"), (-0.2, "sunGold"), (0.55, "leavesLight")):
        m.cylinder(0.1, 0.2, 7).at(x, 1.42, -0.2).paint(c)
        m.cylinder(0.11, 0.04, 7).at(x, 1.61, -0.2).paint("paintWhite")
    # A gravy boat, a sprout, and a very small table.
    m.box(0.3, 0.13, 0.16).at(-0.6, 1.04, 0.12).paint("porcelain")
    m.box(0.1, 0.06, 0.1).at(-0.4, 1.11, 0.12).paint("porcelain")
    m.box(0.22, 0.03, 0.1).at(-0.6, 1.15, 0.12).paint("plankDark")
    m.box(0.24, 0.02, 0.22).at(0.02, 1.0, 0.16).paint("porcelain")
    m.ball(0.08, 1).at(0.02, 1.08, 0.16).paint("leavesLight")
    m.box(0.34, 0.03, 0.24).at(0.6, 1.16, 0.14).paint("paintWhite")
    m.box(0.06, 0.16, 0.06).at(0.6, 1.0, 0.14).paint("trunk")
    m.box(0.16, 0.2, 0.16).at(0.94, 1.0, 0.24).paint("lantern").use("lamp")
    m.light(0.6, 1.3, 0.4)
    m.stands(2.1, 0.9)


@dress("seconds-cook")
def cook(m, v):
    """The cook, with a ladle that has never been put down, looking for an empty plate."""
    legs(m, "clothGrey", "eye", leg=0.22)
    body(m, "paintRed", width=0.66, depth=0.44)
    m.box(0.54, 0.86, 0.05).at(0, 0.34, 0.24).paint("paintWhite")
    m.box(0.68, 0.08, 0.46).at(0, HIP + 0.04, 0).paint("paintWhite")
    neck = HIP + TORSO
    fore = arm(m, 1, "paintRed", "skinDark", width=0.66, thick=0.18, forward=62, bend=44)
    with m.group() as ladle:
        m.box(0.05, 0.6, 0.05).at(0, 0, 0).paint("brass")
        m.cylinder(0.12, 0.1, 7, top=0.14).at(0, 0.58, 0.06).paint("brass")
    ladle.at(0.62, neck + 0.02, 0.46).tilt(x=12)
    arm(m, -1, "paintRed", "skinDark", width=0.66, thick=0.18, forward=8, out=26, bend=70)
    with m.group() as head:
        skull(m, "skinDark")
        eyes(m, height=0.08)
        m.box(0.12, 0.1, 0.09).at(0, 0.13, FRONT + 0.03).paint("blush")
        m.box(0.24, 0.04, 0.03).at(0, 0.08, FRONT + 0.01).paint("paintWhite")
        hair_cap(m, "hairDark")
        m.cylinder(0.26, 0.16, 8).at(0, HEAD + 0.02, 0).paint("paintWhite")
        m.cylinder(0.3, 0.26, 8, top=0.34).at(0, HEAD + 0.16, 0).paint("paintWhite")
    head.at(0, neck, 0)
    m.stands(0.7, 0.5)


@dress("long-pie", 6)
def deep_dish(m, v):
    """
    The pie: an empty dish, then filling and more of it, then a crust, and at last all of
    it with a chimney, lamps, and a door, since somebody has to go in and look for the cook.
    """
    m.cylinder(1.5, 0.16, 12).paint("plank")
    m.lathe([(1.12, 0.16), (1.36, 0.86)], 12).paint("porcelain")
    m.cylinder(1.39, 0.1, 12).at(0, 0.8, 0).paint("paintBlue")
    m.cylinder(1.22, 0.02, 12).at(0, 0.895, 0).paint("porcelainShade")
    if v == 0:
        m.box(0.9, 0.44, 0.06).tilt(x=-12).at(0, 0.3, 1.34).paint("paintWhite")
        m.box(0.6, 0.09, 0.03).tilt(x=-12).at(0, 0.52, 1.35).paint("paintRed")
        m.stands(2.8)
        return
    if v < 4:
        for i in range((4, 8, 11)[v - 1]):
            a = i * 2.4
            r = 0.3 + 0.075 * i
            m.ball(0.3, 1).scale(1, 0.7 + 0.12 * v, 1).at(math.sin(a) * r, 0.78 + 0.05 * v, math.cos(a) * r).paint(("coralOrange", "leavesLight", "fishSilver", "maple")[i % 4])
    if v == 3:  # the first strips of the crust
        for x in (-0.6, 0.1):
            m.box(0.3, 0.1, 2.3).at(x, 1.2, 0).paint("wheat")
    if v >= 4:
        m.lathe([(1.42, 0.88), (1.2, 1.2), (0.7, 1.46), (0.2, 1.54)], 12).paint("wheat")
        for i in range(12):
            a = math.tau * (i + 0.5) / 12
            m.box(0.38, 0.16, 0.26).turn(math.degrees(a)).at(math.sin(a) * 1.38, 0.86, math.cos(a) * 1.38).paint("mapleGold")
        # A fish in pastry on the lid.
        m.ball(0.26, 1).scale(1.5, 0.35, 0.8).at(-0.35, 1.36, 0.42).paint("plank")
        m.loft([[(-0.02, y, 0.42), (0.22, y - 0.03, 0.62), (0.22, y - 0.03, 0.24)] for y in (1.42, 1.48)]).paint("plank")
    if v == 5:
        m.cylinder(0.2, 0.62, 7).at(0.35, 1.36, -0.2).paint("kilnBrick")
        m.cylinder(0.25, 0.1, 7).at(0.35, 1.94, -0.2).paint("foundryBrickDark")
        for y, s, x in ((2.3, 0.2, 0.4), (2.62, 0.15, 0.52)):
            m.ball(s, 1).at(x, y, -0.2).paint("paintWhite")
        m.box(0.44, 0.6, 0.06).tilt(x=-14).at(0.2, 0.2, 1.24).paint("door")
        m.box(0.06, 0.06, 0.06).at(0.32, 0.46, 1.32).paint("brass")
        for x in (-0.62, 0.86):
            m.box(0.26, 0.26, 0.05).tilt(x=-20).at(x, 1.02, 1.14).paint("lampYellow").use("lamp")
        m.light(0, 1.2, 1.45)
    m.stands(2.8)


@dress("seconds-salt", 1, "free")
def salt(m, v):
    """The salt. It has been round this table before."""
    m.cylinder(0.12, 0.22, 7, top=0.09).paint("porcelain")
    m.ball(0.1, 1).at(0, 0.24, 0).paint("brass")


# ------------------------------------------------------------ what is kept


@bobber("last-sprout")
def bobber_sprout(m, v):
    """It has been offered to everybody twice."""
    m.ball(0.18, 1).at(0, -0.13, 0).paint("leavesLight")
    for i in range(4):
        a = math.radians(45 + i * 90)
        m.ball(0.1, 1).scale(1, 1.3, 1).at(math.sin(a) * 0.12, -0.12, math.cos(a) * 0.12).paint("leaves")
    m.cylinder(0.04, 0.08, 5).at(0, 0.18, 0).paint("paintWhite")


@bobber("dropped-fork")
def bobber_fork(m, v):
    """It went under the table in the first hour, and has not stopped going down since."""
    m.ball(0.14, 1).at(0, -0.14, 0).paint("birchBark")
    m.box(0.07, 0.24, 0.05).at(0, 0.06, 0).paint("fishSilver")
    m.box(0.23, 0.06, 0.05).at(0, 0.28, 0).paint("fishSilver")
    for x in (-0.09, 0, 0.09):
        m.box(0.045, 0.16, 0.05).at(x, 0.33, 0).paint("fishSilver")


@decor("table-for-one")
def decor_table(m, v):
    """Laid for one fish. The other chair is for whoever is late."""
    m.box(0.56, 0.04, 0.4).at(0, 0.34, 0).paint("paintWhite")
    for x in (-0.22, 0.22):
        m.box(0.05, 0.34, 0.3).at(x, 0, 0).paint("plankDark")
    m.cylinder(0.09, 0.02, 7).at(-0.1, 0.38, 0).paint("porcelain")
    m.box(0.09, 0.03, 0.05).at(-0.1, 0.4, 0).paint("fishBlue")
    m.box(0.05, 0.1, 0.05).at(0.13, 0.38, 0).paint("ivoryLight")
    m.cone(0.03, 0.08, 4).at(0.13, 0.48, 0).paint("emberGold").use("flame")
    for x, s in ((-0.42, 1), (0.42, -1)):
        m.box(0.2, 0.04, 0.22).at(x, 0.2, 0).paint("door")
        m.box(0.04, 0.5, 0.2).at(x - s * 0.09, 0, 0).paint("door")


@decor("small-pie")
def decor_pie(m, v):
    m.lathe([(0.3, 0), (0.42, 0.24)], 10).paint("porcelain")
    m.cylinder(0.43, 0.05, 10).at(0, 0.21, 0).paint("paintBlue")
    m.lathe([(0.44, 0.26), (0.32, 0.4), (0.06, 0.48)], 10).paint("wheat")
    m.ball(0.12, 1).scale(1.5, 0.4, 0.8).at(-0.08, 0.42, 0.1).paint("plank")
    m.cylinder(0.06, 0.18, 6).at(0.1, 0.4, -0.08).paint("kilnBrick")
    m.ball(0.07, 1).at(0.12, 0.66, -0.08).paint("paintWhite")


@hat("gravyboat")
def hat_gravyboat(m, v):
    """It sails well enough. It pours when one bows."""
    ring = lambda k, y: [(x * k, y, z * k) for x, z in ((-0.24, -0.2), (0, -0.27), (0.24, -0.2), (0.26, 0.12), (0.08, 0.42), (-0.08, 0.42), (-0.26, 0.12))]
    m.cylinder(0.22, 0.06, 8, top=0.18).at(0, TOP, 0).paint("porcelain").use("tint")
    m.loft([ring(0.66, TOP + 0.05), ring(1.0, TOP + 0.27)]).paint("porcelain").use("tint")
    m.loft([ring(1.03, TOP + 0.22), ring(1.05, TOP + 0.27)]).paint("paintBlue").use("trim")
    m.loft([ring(0.86, TOP + 0.265), ring(0.84, TOP + 0.285)]).paint("plankDark")
    m.box(0.06, 0.2, 0.05).at(0, TOP + 0.1, -0.33).paint("porcelain").use("tint")
    m.box(0.06, 0.05, 0.12).at(0, TOP + 0.28, -0.3).paint("porcelain").use("tint")


@back("sparechair")
def back_chair(m, v):
    """For whoever is late. One might always meet them."""
    with m.group() as one:
        m.box(0.42, 0.06, 0.36).at(0, 0.02, -0.2).paint("plank").use("tint")
        for x in (-0.17, 0.17):
            m.box(0.06, 0.92, 0.06).at(x, -0.32, -0.05).paint("plank").use("tint")
            m.box(0.06, 0.36, 0.06).at(x, -0.32, -0.35).paint("plank").use("tint")
        for y in (0.26, 0.46):
            m.box(0.34, 0.08, 0.05).at(0, y, -0.05).paint("paintWhite").use("trim")
    one.at(0, 0.08, -0.03)
