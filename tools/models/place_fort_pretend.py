"""
Fort Pretend (task 5.18): a horseshoe of rock and thin grass with a fort on either arm, made by
children from doors, planks, blankets and half a boat, and in the strait between them a kettle
on a raft and three rings to shoot at.

Its outlines are game data in packages/content/src/places/fortPretend.json, round the place's
own middle; what stands where is in fortPretend.ts beside it.
"""

import json
import math
import os

from insides import slab
from kit import grow, model
from townsfolk import FRONT, HEAD, arm, body, eyes, hair_cap, head_of, legs, sitting, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "fortPretend.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-fort-pretend"
LAWN = 0.95


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@here("isle-fort-pretend", sits="water")
def isle_fort_pretend(m, v):
    """The horseshoe: grey rock, a worn track all the way round from fort to fort, and grass that has been charged across."""
    land = [tuple(c) for c in SHAPE["land"]]
    m.land(m.uneven(grow(land, 3), 6, 0.6), -1.5, -6, 6).paint("seabedDeep")
    m.land(m.uneven(grow(land, 1.1), 4, 0.3), -0.2, -2.4, 1.4).paint("rockDark")
    slab(m, grow(land, 0.3), LAWN - 0.3, 1.6).paint("rock")
    slab(m, land, LAWN + 0.01, 0.4).paint("rockLight")
    slab(m, grow(land, -0.7), LAWN + 0.05, 0.1).paint("fenMoss")
    # The track, in flat stones of trodden earth from one gun to the other.
    way = [(-9.4, -5.6), (-11, -0.5), (-11.4, 4.4), (-9.6, 8.6), (-5.6, 11), (0, 11.8), (5.6, 11), (9.6, 8.6), (11.4, 4.4), (11, -0.5), (9.4, -5.6)]
    for (ax, az), (bx, bz) in zip(way, way[1:]):
        n = max(2, round(math.hypot(bx - ax, bz - az) / 1.1))
        for i in range(n):
            t = i / n
            x, z = ax + (bx - ax) * t + m.between(-0.2, 0.2), az + (bz - az) * t + m.between(-0.2, 0.2)
            m.cylinder(m.between(0.75, 1.0), 0.03, 7).turn(i * 40).at(x, LAWN + 0.05, z).paint("leafLitter")
    for z in (13.6, 14.6):
        m.cylinder(0.9, 0.03, 7).at(0, LAWN + 0.05, z - 0.7).paint("leafLitter")
    for x, z in ((-15.2, 1.6), (-14.8, 7.6), (-7.4, 12.6), (8.4, 12.8), (15, 7.2), (15.4, 0.6), (-10.4, -10), (10.2, -9.9), (-15, -7.4), (15, -7.2)):
        for k in range(3):
            m.pyramid(0.16, m.between(0.3, 0.5), 0.12).turn(k * 50).at(x + (k - 1) * 0.2, LAWN + 0.04, z + (k % 2) * 0.2).paint(m.pick(("ruinMoss", "fenMossSun", "leaves")))
    for (ax, az), (bx, bz) in zip(land, land[1:] + land[:1]):
        for t in (0.2, 0.7):
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            # Only along the strait: round its outside it has grown together with Simmerdown.
            if z > 9 or math.hypot(x, z * 0.8) > 11.4:
                continue
            m.rock(m.between(0.5, 0.95), 0.24).at(x * 1.02, -0.3, z * 1.02).paint(m.pick(("rock", "rockDark", "rockLight")))


@here("fort-kettle", sits="water")
def fort_kettle(m, v):
    """The kettle that the war is about: copper, a metre high, on a raft of barrels with a stove of bricks under it."""
    for x in (-0.95, 0.95):
        for z in (-0.95, 0.95):
            m.cylinder(0.42, 0.7, 8).at(x, -0.45, z).paint("barrel")
    m.box(3.0, 0.16, 3.0).at(0, 0.22, 0).paint("plankDark")
    for i in range(6):
        m.box(0.44, 0.06, 3.0).at(-1.25 + i * 0.5, 0.38, 0).paint("plank" if i % 2 else "woodPale")
    m.cylinder(0.72, 0.36, 8).at(0, 0.44, 0).paint("kilnBrick")
    m.box(0.5, 0.2, 0.1).at(0, 0.48, 0.66).paint("emberGold").use("flame")
    m.lathe([(0.62, 0.8), (0.86, 1.05), (0.86, 1.35), (0.56, 1.75), (0.3, 1.84)], 10).paint("bronze")
    m.cylinder(0.88, 0.1, 10).at(0, 1.14, 0).paint("bronzeDark")
    m.cylinder(0.34, 0.08, 8).at(0, 1.84, 0).paint("bronzeDark")
    m.ball(0.1).at(0, 1.92, 0).paint("post")
    m.box(0.62, 0.16, 0.16).tilt(z=34).at(0.95, 1.2, 0).paint("bronze")
    m.box(0.26, 0.14, 0.2).at(1.22, 1.5, 0).paint("bronzeDark")
    for x in (-0.55, 0.55):
        m.box(0.08, 0.7, 0.08).at(x, 1.6, 0).paint("iron")
    m.box(1.18, 0.1, 0.12).at(0, 2.28, 0).paint("post")


def _patch(m, x, y, z, turn, colours):
    """A blanket hung over the edge of something, with squares sewn on it."""
    with m.group().turn(turn).at(x, y, z):
        m.box(1.5, 1.1, 0.07).at(0, -1.1, 0).paint(colours[0])
        for i, colour in enumerate(colours[1:]):
            m.box(0.34, 0.34, 0.05).at(-0.45 + i * 0.45, -0.5 - (i % 2) * 0.32, 0.04).paint(colour)


@here("fort-west")
def fort_west(m, v):
    """Admiral Marnie's: the bow of a boat stood on its end as a tower, a wall of old doors, and a flag with a saucepan on it."""
    m.stands(3.2, 2.2, 0, -0.4)
    # The bow, upright, open to the front like a sentry box.
    m.loft([
        [(-1.0, 0, -1.4), (1.0, 0, -1.4), (0.9, 0, 0.1), (-0.9, 0, 0.1)],
        [(-0.95, 2.0, -1.4), (0.95, 2.0, -1.4), (0.8, 2.0, -0.1), (-0.8, 2.0, -0.1)],
        [(-0.1, 3.5, -1.0), (0.1, 3.5, -1.0), (0.1, 3.5, -0.8), (-0.1, 3.5, -0.8)],
    ]).paint("paintBlue")
    m.box(1.1, 1.6, 0.1).at(0, 0.05, 0.06).paint("wreckTar")
    for y in (0.5, 1.2, 1.9):
        m.box(2.0 - y * 0.14, 0.1, 1.56).at(0, y, -0.68).paint("paintWhite")
    # Doors, side by side, none of them from the same house.
    for i, (x, tall, colour, turn) in enumerate(((-2.0, 1.7, "paintRed", 10), (-3.0, 1.5, "clothMustard", -6), (1.9, 1.6, "clothGreen", -8), (2.9, 1.8, "woodPale", 6))):
        with m.group().turn(turn).at(x, 0, 0.2):
            m.box(0.94, tall, 0.12).paint(colour)
            for y in (0.2, tall * 0.55):
                m.box(0.6, tall * 0.3, 0.05).at(0, y, 0.06).paint("plankDark" if i == 3 else "woodPale")
            m.ball(0.06).at(0.34, tall * 0.48, 0.1).paint("brass")
    _patch(m, -2.4, 1.72, 0.36, 4, ("clothTeal", "canvas", "clothMustard", "canvasRed"))
    # The flag: a pole, a cloth, and a saucepan in white.
    m.box(0.1, 2.3, 0.1).at(0, 3.2, -0.9).paint("post")
    with m.group().at(0.72, 4.6, -0.9):
        m.box(1.3, 0.85, 0.06).paint("paintRed").use("leaves")
        m.cylinder(0.24, 0.1, 9).tilt(x=90).at(-0.12, 0.42, 0).paint("paintWhite")
        m.box(0.42, 0.1, 0.1).at(0.3, 0.38, 0).paint("paintWhite")
    m.box(0.5, 0.5, 0.5).at(1.35, 0, 0.9).paint("crate")
    m.box(0.52, 0.08, 0.52).at(1.35, 0.42, 0.9).paint("crateDark")


@here("fort-east")
def fort_east(m, v):
    """General Bram's: barrels and planks stacked in steps, a tent of sheets on oars, and a pair of trousers for a flag."""
    m.stands(3.2, 2.2, 0, -0.4)
    for x, z in ((-2.6, 0.1), (-1.7, 0.2), (1.7, 0.2), (2.6, 0.1)):
        m.lathe([(0.34, 0), (0.43, 0.32), (0.43, 0.68), (0.34, 1.0)], 7).at(x, 0, z).paint("barrel")
        m.cylinder(0.45, 0.08, 7).at(x, 0.46, z).paint("iron")
    for x in (-2.15, 2.15):
        m.box(1.9, 0.12, 0.8).at(x, 1.0, 0.15).paint("plank")
        m.box(1.0, 0.5, 0.6).at(x, 1.12, 0.1).paint("crate")
        m.box(1.04, 0.08, 0.64).at(x, 1.32, 0.1).paint("crateDark")
    # The tent, striped, between two oars.
    m.prism(2.5, 2.3, 2.2).at(0, 0, -0.6).paint("canvasBlue")
    for z in (-1.2, -0.2):
        m.prism(2.54, 2.33, 0.4).at(0, 0, z).paint("canvas")
    m.prism(1.5, 1.6, 0.1).at(0, 0, 0.5).paint("inkIndigo")
    for x in (-0.12, 0.12):
        m.box(0.09, 3.1, 0.09).tilt(z=-x * 60).at(x * 6, 0, 0.56).paint("woodPale")
    _patch(m, 2.2, 1.7, 0.48, -4, ("clothPurple", "canvas", "clothMustard", "canvasBlue"))
    # The trousers, upside down in the wind.
    m.box(0.1, 4.4, 0.1).at(-0.1, 0, -1.6).paint("post")
    with m.group().at(0.55, 3.2, -1.6):
        m.box(1.0, 0.36, 0.1).at(0.05, 0.62, 0).paint("clothGrey").use("leaves")
        for y in (0.1, 0.74):
            m.box(1.2, 0.3, 0.1).at(0.4, y, 0).paint("clothGrey").use("leaves")
        m.box(0.16, 0.96, 0.12).at(-0.42, 0.1, 0).paint("bootLeather")
    m.ball(0.15).at(-0.1, 4.36, -1.6).paint("brass")


@here("fort-carriage", variants=2)
def fort_carriage(m, v):
    """What a splash cannon stands on: a cart with wheels that do not match."""
    m.stands(1.1, 1.0)
    colour = ("paintRed", "paintBlue")[v]
    m.box(0.8, 0.2, 1.3).at(0, 0.32, -0.1).paint("plank")
    for x in (-0.36, 0.36):
        m.box(0.14, 0.56, 0.8).at(x, 0.42, 0).paint(colour)
    for x, z, r in ((-0.52, 0.32, 0.36), (0.52, 0.32, 0.3), (-0.52, -0.5, 0.26), (0.52, -0.5, 0.32)):
        m.cylinder(r, 0.12, 9).tilt(z=90).at(x + (0.06 if x > 0 else 0.06), r, z).paint("plankDark")
        m.cylinder(r * 0.36, 0.16, 7).tilt(z=90).at(x + 0.08, r, z).paint("brass")


@here("fort-barrel", sits="free")
def fort_barrel(m, v):
    """The barrel of a splash cannon: a length of drainpipe with hoops, pointing up a little along +z."""
    with m.group().tilt(x=62).at(0, 0.82, -0.35):
        m.cylinder(0.27, 1.5, 9, top=0.22).paint("verdigris")
        for y in (0.05, 0.55, 1.05):
            m.cylinder(0.31, 0.12, 9).at(0, y, 0).paint("brass")
        m.cylinder(0.3, 0.14, 9).at(0, 1.4, 0).paint("brass")
        m.cylinder(0.17, 0.03, 9).at(0, 1.53, 0).paint("voidBlack")
    m.ball(0.16).at(0, 0.72, -0.5).paint("brass")


@here("fort-ring", variants=3, sits="water")
def fort_ring(m, v):
    """A ring to shoot at: hoops of cork in two colours, with a small flag in the middle of it."""
    colour = ("paintRed", "clothMustard", "paintBlue")[v]
    n = 14
    for i in range(n):
        a = (i + 0.5) / n * math.tau
        m.box(0.52, 0.26, 0.34).turn(math.degrees(a)).at(1.12 * math.sin(a), -0.06, 1.12 * math.cos(a)).paint(colour if (i // 2) % 2 else "paintWhite")
    m.box(2.2, 0.06, 0.08).at(0, 0.04, 0).paint("rope")
    m.box(0.08, 0.06, 2.2).at(0, 0.04, 0).paint("rope")
    m.cylinder(0.16, 0.16, 7).at(0, 0, 0).paint("woodPale")
    m.box(0.07, 1.1, 0.07).at(0, 0.1, 0).paint("post")
    m.box(0.46, 0.3, 0.05).at(0.26, 0.86, 0).paint(colour).use("leaves")


@here("fort-buckets", variants=2)
def fort_buckets(m, v):
    """Ammunition: buckets of sea water, and a ladle."""
    for x, z, s, colour in ((0, 0, 1.0, "canvasBlue"), (0.6, 0.2, 0.85, "paintRed" if v else "iron"), (0.2, 0.6, 0.75, "clothMustard")):
        m.cylinder(0.24 * s, 0.42 * s, 9, top=0.3 * s).at(x, 0, z).paint(colour)
        m.cylinder(0.26 * s, 0.03, 9).at(x, 0.4 * s, z).paint("poolTurquoise")
    m.box(0.06, 0.6, 0.06).tilt(z=24).at(0.1, 0.2, -0.05).paint("woodPale")


@here("fort-table")
def fort_table(m, v):
    """The war table of the west: a crate under a blanket that reaches the ground, with a model of the strait in shells, spoons and one biscuit."""
    m.box(1.8, 0.7, 1.1).paint("clothTeal")
    m.box(1.94, 0.08, 1.24).at(0, 0.68, 0).paint("canvas")
    for i in range(5):
        m.box(0.2, 0.5, 0.04).at(-0.76 + i * 0.38, 0.1, 0.56).paint("canvas" if i % 2 else "clothMustard")
    m.box(0.8, 0.02, 0.7).at(0, 0.76, 0).paint("poolTurquoise")
    for x in (-0.6, 0.6):
        m.rock(0.2, 0.2).at(x, 0.76, 0.1).paint("rockLight")
        m.box(0.05, 0.3, 0.05).at(x, 0.9, 0.1).paint("paintRed" if x < 0 else "paintBlue")
    m.cylinder(0.12, 0.14, 7).at(0, 0.78, 0).paint("bronze")
    m.cylinder(0.12, 0.05, 8).at(0.6, 0.77, -0.35).paint("wheat")
    m.box(0.07, 0.03, 0.42).turn(40).at(-0.5, 0.77, -0.34).paint("rockLight")


@here("fort-basket")
def fort_basket(m, v):
    """Hetty's knitting: a round basket with red wool, blue wool, needles, and a shine of copper right at the bottom."""
    m.cylinder(0.42, 0.44, 9, top=0.52).paint("wheat")
    m.cylinder(0.55, 0.08, 9).at(0, 0.4, 0).paint("thatch")
    m.ball(0.22).at(-0.16, 0.34, 0.06).paint("paintRed")
    m.ball(0.2).at(0.18, 0.36, -0.08).paint("paintBlue")
    m.ball(0.12).at(0.12, 0.38, 0.24).paint("bronze")
    for x in (-0.06, 0.1):
        m.box(0.05, 0.6, 0.05).tilt(z=x * 160, x=20).at(x, 0.4, 0).paint("woodPale")


@here("fort-chair")
def fort_chair(m, v):
    """The one real chair of the isle, half red and half blue, on a rug that is both as well."""
    m.box(2.0, 0.04, 0.8).at(0, 0.05, 0.5).paint("canvas")
    for x, colour in ((-0.5, "paintRed"), (0.5, "paintBlue")):
        m.box(0.96, 0.05, 0.7).at(x, 0.055, 0.5).paint(colour)
    for x, colour in ((-0.3, "paintRed"), (0.3, "paintBlue")):
        m.box(0.3, 0.1, 0.62).at(x / 2, 0.32, 0).paint(colour)
        m.box(0.09, 1.2, 0.09).at(x, 0, -0.3).paint(colour)
        m.box(0.09, 0.34, 0.09).at(x, 0, 0.24).paint(colour)
        m.box(0.3, 0.62, 0.08).at(x / 2, 0.56, -0.3).paint(colour)
    m.box(0.74, 0.1, 0.1).at(0, 1.16, -0.3).paint("woodPale")


@here("fort-fence", variants=2)
def fort_fence(m, v):
    """Low works between a gun and the camp: driftwood stuck in the ground, and pots on two of the sticks."""
    m.stands(2.2, 0.4)
    for i in range(7):
        m.box(0.24, m.between(0.6, 1.05), 0.16).tilt(z=m.between(-9, 9)).at(-1.05 + i * 0.35, 0, m.between(-0.08, 0.08)).paint(m.pick(("wreckHull", "wreckHullTop", "plankDark", "woodPale")))
    m.box(2.4, 0.12, 0.1).tilt(z=3).at(0, 0.44, 0.12).paint("plank" if v else "wreckDeck")
    for x, colour in ((-0.7, "iron"), (0.75, "bronze")):
        m.cylinder(0.2, 0.22, 8, top=0.16).at(x, 0.94, 0).paint(colour)


@here("fort-line")
def fort_line(m, v):
    """The uniforms of the east, drying: two poles, a line, three small shirts and one sock."""
    m.stands(0.2, 0.2)
    for x in (-1.6, 1.6):
        m.box(0.1, 1.9, 0.1).at(x, 0, 0).paint("post")
    m.box(3.2, 0.05, 0.05).at(0, 1.76, 0).paint("rope")
    for x, colour in ((-1.0, "paintBlue"), (-0.2, "canvas"), (0.6, "clothTeal")):
        m.box(0.44, 0.52, 0.07).at(x, 1.22, 0).paint(colour).use("leaves")
        m.box(0.74, 0.2, 0.07).at(x, 1.54, 0).paint(colour).use("leaves")
    m.box(0.14, 0.4, 0.07).at(1.2, 1.36, 0).paint("paintRed").use("leaves")
    m.box(0.26, 0.12, 0.07).at(1.26, 1.3, 0).paint("paintRed").use("leaves")


@here("fort-lamp")
def fort_lamp(m, v):
    """A jam jar with a light in it, on an oar."""
    m.rock(0.26, 0.2).paint("rock")
    m.box(0.1, 1.4, 0.1).at(0, 0, 0).paint("woodPale")
    m.box(0.26, 0.4, 0.06).at(0, 0.9, 0).paint("woodPale")
    m.cylinder(0.17, 0.32, 8).at(0, 1.4, 0).paint("lantern").use("lamp")
    m.cylinder(0.19, 0.09, 8).at(0, 1.72, 0).paint("paintRed")
    m.light(0, 1.56, 0)


# --- Its people --------------------------------------------------------------------------

HIP = 0.42
TORSO = 0.42


@townsperson("marnie-pinnock")
def marnie_pinnock(m, v):
    """Marnie Pinnock, nine: a grown man's red coat to her knees, rolled sleeves, a wooden spoon for a sabre, one boot of each kind."""
    legs(m, "clothNavy", "bootLeatherDark", hip=HIP, leg=0.15)
    m.box(0.17, 0.16, 0.25).at(0.105, 0, 0.04).paint("paintWhite")
    body(m, "canvasRed", width=0.42, depth=0.27, hip=HIP, height=TORSO, belt="rope")
    m.box(0.5, 0.26, 0.34).at(0, 0.24, 0).paint("canvasRed")
    for y in (0.5, 0.64):
        for x in (-0.09, 0.09):
            m.box(0.06, 0.06, 0.03).at(x, y, 0.145).paint("brass")
    neck = HIP + TORSO
    arm(m, -1, "canvasRed", "skinTan", width=0.42, thick=0.13, neck=neck, forward=4, out=26, bend=70, upper=0.2, lower=0.22)
    hand = arm(m, 1, "canvasRed", "skinTan", width=0.42, thick=0.13, neck=neck, forward=40, bend=50, upper=0.2, lower=0.22)
    with hand:
        m.box(0.06, 0.6, 0.06).at(0, -0.34, 0.06).tilt(x=70).paint("woodPale")
        m.box(0.16, 0.2, 0.08).tilt(x=70).at(0, -0.14, 0.62).paint("woodPale")


@head_of("marnie-pinnock")
def marnie_pinnock_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.12, y=0.24)
    for x in (-0.15, 0.15):
        m.box(0.08, 0.05, 0.03).at(x, 0.13, FRONT).paint("blush")
    hair_cap(m, "hairDark", back=0.2)
    for x in (-0.27, 0.27):
        m.ball(0.11).at(x, 0.06, -0.05).paint("hairDark")
    # The saucepan, with its handle behind.
    m.cylinder(0.33, 0.24, 9).at(0, 0.38, 0).paint("rockLight")
    m.cylinder(0.35, 0.05, 9).at(0, 0.37, 0).paint("iron")
    m.box(0.08, 0.07, 0.42).at(0, 0.48, -0.5).paint("iron")


@townsperson("bram-pinnock")
def bram_pinnock(m, v):
    """Bram Pinnock, eight: a blue jersey with a cushion under it for armour, short trousers, and the lid of a pot for a shield."""
    legs(m, "clothGrey", "canvasBlue", hip=HIP, leg=0.15)
    for x in (-0.105, 0.105):
        m.box(0.16, 0.18, 0.16).at(x, 0.1, 0).paint("skinLight")
    body(m, "paintBlue", width=0.46, depth=0.36, hip=HIP, height=TORSO, belt="bootLeather")
    m.box(0.3, 0.26, 0.04).at(0, 0.52, 0.185).paint("clothMustard")
    neck = HIP + TORSO
    arm(m, -1, "paintBlue", "skinLight", width=0.46, thick=0.13, neck=neck, forward=60, bend=60, upper=0.2, lower=0.22)
    hand = arm(m, 1, "paintBlue", "skinLight", width=0.46, thick=0.13, neck=neck, forward=20, bend=50, upper=0.2, lower=0.22)
    with hand:
        m.cylinder(0.32, 0.06, 10).tilt(x=90).at(0, -0.18, 0.1).paint("bronze")
        m.ball(0.07).at(0, -0.24, 0.16).paint("bronzeDark")


@head_of("bram-pinnock")
def bram_pinnock_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.12, y=0.24)
    for x in (-0.13, -0.06, 0.06, 0.13):
        m.box(0.03, 0.03, 0.03).at(x, 0.15, FRONT).paint("freckle")
    hair_cap(m, "hairGinger", back=0.18)
    # The colander, one handle to either side, with holes.
    m.lathe([(0.34, 0), (0.34, 0.06), (0.26, 0.24), (0.1, 0.3)], 9).at(0, 0.36, 0).paint("paintWhite")
    for x in (-0.4, 0.4):
        m.box(0.12, 0.05, 0.16).at(x, 0.38, 0).paint("paintWhite")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.05, 0.05, 0.05).at(0.3 * math.sin(a), 0.48, 0.3 * math.cos(a)).paint("inkIndigo")


@townsperson("hetty-pinnock")
def hetty_pinnock(m, v):
    """Hetty Pinnock: a plum dress, a shawl half red and half blue, and a sleeve on her needles that has reached the ground."""
    sitting(m, "clothPurple", "bootLeather")
    m.box(0.52, 0.16, 0.5).at(0, 0.4, 0.14).paint("clothPurple")
    body(m, "clothPurple", width=0.5, depth=0.32, hip=0.42)
    for x, colour in ((-0.14, "paintRed"), (0.14, "paintBlue")):
        m.box(0.3, 0.26, 0.38).at(x, 0.8, 0).paint(colour)
    arm(m, -1, "clothPurple", "skinLight", neck=1.02, forward=38, bend=60)
    arm(m, 1, "clothPurple", "skinLight", neck=1.02, forward=38, bend=60)
    for x in (-0.16, 0.16):
        m.box(0.04, 0.4, 0.04).tilt(z=x * 260, x=30).at(x * 0.8, 0.7, 0.48).paint("woodPale")
    m.box(0.22, 0.12, 0.3).at(0, 0.66, 0.42).paint("paintRed")
    for i in range(4):
        m.box(0.22, 0.2, 0.06).at(0, 0.48 - i * 0.16, 0.6 + i * 0.02).paint("paintBlue" if i % 2 else "paintRed")


@head_of("hetty-pinnock")
def hetty_pinnock_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.05)
    hair_cap(m, "hairGrey", height=0.14, back=0.34)
    m.ball(0.18).at(0, 0.52, -0.14).paint("hairGrey")
    m.box(0.05, 0.05, 0.44).turn(50).at(0, 0.58, -0.14).paint("woodPale")
    for x in (-0.11, 0.11):
        m.box(0.17, 0.03, 0.03).at(x, 0.19, FRONT + 0.02).paint("brass")
    m.box(HEAD * 0.3, 0.03, 0.03).at(0, 0.1, FRONT).paint("blush")
