"""
What lies in the layers under the Half-Pint (tasks 5.71.1 and 5.71.2), seen from above
through one round window: the Green with its kelp and the table laid for eight, and the
Snow with its drifts, its bones and the grate. What stands where is data, in
packages/content/src/halfPint.ts. The page spreads what grows, and makes the bed.

Everything stands on the bed at y = 0. The shapes that swim are only shapes: which fish
one is, the page does not know. Version 0 is dark, and version 1 is what a light makes of it.
"""

import math

from kit import model
from kit_growth import limb

GROUP = "half-pint"


def deep(name, variants=1, sits="free"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The Green -----------------------------------------------------------------------------


@deep("deep-kelp", 3)
def kelp(m, v):
    """The top of a kelp, on a stalk that goes down and does not stop."""
    high = (2.2, 3.0, 1.5)[v]
    m.box(0.12, high, 0.12).paint("pineDark").use("leaves")
    for k in range(4 + v % 2):
        y = high * (0.35 + 0.17 * k)
        a = k * 2.2 + v
        x, z = math.cos(a), math.sin(a)
        m.loft([[(0.02 * z, y, -0.02 * x), (-0.02 * z, y, 0.02 * x), (0, y + 0.1, 0)],
                [(x * 0.5 - z * 0.17, y + 0.2, z * 0.5 + x * 0.17), (x * 0.5 + z * 0.17, y + 0.2, z * 0.5 - x * 0.17), (x * 0.5, y + 0.28, z * 0.5)],
                [(x * 1.05, y + 0.02, z * 1.05)] * 3]).paint(("steamGreen", "leaves", "steamBright", "leavesLight", "steamLime")[k]).use("leaves")
        m.ball(0.09, 1).at(x * 0.12, y, z * 0.12).paint("steamLime").use("leaves")


@deep("deep-coral", 2)
def coral(m, v):
    """Coral that glows: a fan, or a heap of cups."""
    if v == 0:
        for k in range(5):
            a = math.radians(-50 + k * 25)
            h = 1.2 - abs(k - 2) * 0.16
            limb(m, [(0, 0, 0, 0.12), (math.sin(a) * h * 0.55, math.cos(a) * h * 0.55, 0, 0.09), (math.sin(a) * h, math.cos(a) * h, 0.05, 0.03)], "coralRed", 5)
            m.ball(0.09, 1).at(math.sin(a) * h, math.cos(a) * h - 0.06, 0.05).paint("coralOrange").use("lamp")
        return
    for x, z, r, h in ((0, 0, 0.34, 0.5), (0.5, 0.2, 0.26, 0.34), (-0.36, 0.36, 0.24, 0.3), (0.1, -0.46, 0.22, 0.4)):
        m.lathe([(r * 0.5, 0), (r * 0.7, h * 0.5), (r, h)], 8).at(x, 0, z).paint("coralMagenta" if x else "coralRed")
        m.cylinder(r * 0.7, 0.05, 8).at(x, h - 0.02, z).paint("coralOrange").use("lamp")


@deep("deep-stone", 2)
def stone(m, v):
    m.rock(0.7 if v == 0 else 0.45, 0.25).scale(1.2, 0.7, 1).paint("deepStone")
    m.rock(0.34, 0.25).at(0.6, 0, 0.3).paint("deepStoneDark")


@deep("deep-chain")
def chain(m, v):
    """One link of the pale chain, along z. It is what one follows."""
    for s in (-1, 1):
        m.box(0.1, 0.12, 0.72).at(s * 0.17, 0, 0).paint("ivoryLight")
    for s in (-1, 1):
        m.box(0.44, 0.12, 0.12).at(0, 0, s * 0.36).paint("ivoryWarm")
    m.box(0.12, 0.2, 0.5).at(0, 0, 0.62).paint("ivory")


@deep("deep-wreck")
def wreck(m, v):
    """Half of a wreck, on its side, and open along the top. Its ribs stand up out of it."""
    rings = []
    for x, w, h in ((-5.2, 0.5, 1.5), (-3.6, 1.7, 1.3), (-1.0, 2.3, 1.1), (1.6, 2.3, 1.0), (3.4, 2.0, 0.6)):
        rings.append([(x, 0, -w), (x, 0, w), (x, h, w * 1.1), (x, h * 0.4, 0), (x, h * 1.1, -w * 1.1)])
    m.loft(rings).paint("wreckHull")
    for x, w, h in ((-3.4, 1.8, 2.4), (-2.0, 2.2, 2.6), (-0.6, 2.4, 2.2), (0.8, 2.4, 2.5), (2.2, 2.3, 1.7)):
        for s in (-1, 1):
            m.loft([[(x - 0.12, 0.3, s * w), (x + 0.12, 0.3, s * w), (x + 0.12, 0.3, s * (w + 0.24)), (x - 0.12, 0.3, s * (w + 0.24))],
                    [(x - 0.09, h, s * w * 0.86), (x + 0.09, h, s * w * 0.86), (x + 0.09, h, s * (w * 0.86 + 0.18)), (x - 0.09, h, s * (w * 0.86 + 0.18))]]).paint("wreckHullTop" if s > 0 else "wreckTar")
    for k in range(6):
        m.box(0.5, 0.1, 2.6 - abs(k - 3) * 0.3).turn(k * 5 - 12).at(-2.6 + k * 0.95, 0.9, 0).paint("wreckDeck" if k % 2 else "wreckDeckDark")
    m.box(0.3, 0.3, 5.4).tilt(x=0).turn(62).at(2.4, 0.9, 1.4).paint("wreckTar")
    # The gap that its table went out by, and a lamp somebody left on a hook.
    m.lathe([(0.12, 1.7), (0.2, 1.84), (0.12, 2.06)], 8).at(-0.6, 0, 2.2).paint("lantern").use("lamp")
    # Her wheel.
    for k in range(4):
        m.box(1.3, 0.1, 0.08).tilt(z=k * 45).at(-4.4, 2.0, 0.9).paint("woodPale")
    m.light(-0.6, 1.9, 2.3)


@deep("deep-table")
def table(m, v):
    """The long table, laid for eight: cloth, plates, glasses, candles, all lit, and one chair pulled back."""
    m.box(6.2, 0.16, 1.9).at(0, 0.9, 0).paint("paintWhite")
    m.loft([[(-3.2, 0.35, -1.05), (3.2, 0.35, -1.05), (3.2, 0.35, 1.05), (-3.2, 0.35, 1.05)], [(-3.1, 0.95, -0.95), (3.1, 0.95, -0.95), (3.1, 0.95, 0.95), (-3.1, 0.95, 0.95)]]).paint("ivoryLight")
    m.box(6.2, 0.02, 0.4).at(0, 1.06, 0).paint("canvasRed")
    for i in range(4):
        x = -2.3 + i * 1.53
        for s in (-1, 1):
            m.cylinder(0.24, 0.04, 9).at(x, 1.06, s * 0.62).paint("fishBlue")
            m.cylinder(0.15, 0.05, 8).at(x, 1.07, s * 0.62).paint("porcelain")
            m.box(0.1, 0.22, 0.1).at(x + 0.36, 1.06, s * 0.6).paint("spongeGlass")
            if (i, s) != (2, 1):
                chair(m, x, s * 1.45, s)
    chair(m, 0.9, 2.3, 1, 34)
    for x in (-1.55, 0, 1.55):
        m.cylinder(0.16, 0.06, 8).at(x, 1.06, 0).paint("brass")
        m.box(0.6, 0.06, 0.08).at(x, 1.36, 0).paint("brass")
        m.box(0.06, 0.4, 0.06).at(x, 1.06, 0).paint("brass")
        for k in (-0.26, 0, 0.26):
            m.box(0.09, 0.26, 0.09).at(x + k, 1.42, 0).paint("paintWhite")
            m.cone(0.09, 0.24, 5).at(x + k, 1.7, 0).paint("sunGold").use("flame")
    m.light(0, 1.9, 0)
    m.light(-2, 1.9, 0)
    m.light(2, 1.9, 0)


def chair(m, x, z, s, turn=0):
    with m.group() as one:
        m.box(0.56, 0.1, 0.5).at(0, 0.5, 0).paint("canvasRed")
        m.box(0.56, 0.8, 0.09).at(0, 0.55, s * 0.24).paint("wreckHullTop")
        m.box(0.5, 0.5, 0.44).paint("wreckTar")
    one.turn(turn).at(x, 0, z)


@deep("deep-arch")
def arch(m, v):
    """An arch of white rock with coral on it. The chain goes through."""
    for s in (-1, 1):
        m.loft([[(s * 2.6 + a, 0, b) for a, b in ((-0.9, -0.8), (0.9, -0.8), (0.9, 0.8), (-0.9, 0.8))],
                [(s * 2.2 + a, 2.2, b) for a, b in ((-0.6, -0.6), (0.6, -0.6), (0.6, 0.6), (-0.6, 0.6))],
                [(s * 1.0 + a, 3.5, b) for a, b in ((-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5))]]).paint("ivoryShade" if s < 0 else "ivory")
    m.box(3.0, 0.8, 1.2).at(0, 3.0, 0).paint("ivoryLight")
    for x, y in ((-1.6, 3.4), (1.2, 3.8), (2.6, 2.2)):
        m.cylinder(0.12, 0.4, 6, top=0.26).at(x, y - 0.1, 0.3).paint("coralRed")
        m.cylinder(0.18, 0.05, 6).at(x, y + 0.3, 0.3).paint("coralOrange").use("lamp")


@deep("deep-buoy")
def buoy(m, v):
    """A light buoy that has sunk, and burns on regardless."""
    m.lathe([(0.6, 0), (1.3, 0.4), (1.4, 1.1), (0.8, 1.7)], 11).tilt(z=14).paint("paintRed")
    m.lathe([(1.42, 0.6), (1.42, 0.9)], 11).tilt(z=14).paint("paintWhite")
    for s in (-1, 1):
        m.box(0.1, 1.5, 0.1).tilt(z=14 + s * 8).at(-0.4 - s * 0.4, 1.5, 0).paint("iron")
    m.lathe([(0.3, 2.8), (0.42, 3.0), (0.42, 3.3), (0.2, 3.5)], 9).at(-0.76, 0, 0).paint("lantern").use("lamp")
    m.light(-0.76, 3.1, 0)


@deep("deep-pipe")
def pipe(m, v):
    """The end of a pipe as wide as a door, out of a bank of stones, with soap bubbles in it. Its mouth is at +z."""
    ring = lambda z, r: [(r * math.cos(k / 11 * math.tau), 1.1 + r * math.sin(k / 11 * math.tau), z) for k in range(11)]
    m.loft([ring(-3.4, 1.3), ring(1.2, 1.3)]).paint("porcelainShade")
    m.loft([ring(1.0, 1.55), ring(1.5, 1.55)]).paint("porcelain")
    m.loft([ring(1.45, 1.2), ring(1.54, 1.2)]).paint("inkDark")
    for x, y, r in ((-0.4, 1.0, 0.3), (0.3, 1.5, 0.22), (0.5, 0.7, 0.26), (-0.1, 1.9, 0.18)):
        m.ball(r, 1).at(x, y - r, 1.6).paint("cloudWhite")
    for x, z, r in ((-1.8, -1.0, 1.0), (1.8, -1.4, 1.1), (0, -3.4, 1.4)):
        m.rock(r, 0.22).at(x, 0, z).paint("deepStone")


@deep("deep-anchor")
def anchor(m, v):
    """An anchor with a bow of ribbon round it: somebody gave it to somebody."""
    m.box(0.4, 0.36, 4.2).at(0, 0.1, 0).paint("iron")
    m.box(2.6, 0.36, 0.4).at(0, 0.1, -1.6).paint("iron")
    for s in (-1, 1):
        m.box(0.4, 0.36, 1.7).turn(s * 58).at(s * 0.8, 0.1, 1.7).paint("iron")
        m.pyramid(0.7, 0.6, 0.7).at(s * 1.6, 0.1, 1.2).paint("iron")
        m.box(0.8, 0.3, 0.5).turn(s * 24).at(s * 0.55, 0.4, 0.2).paint("coralPink")
    m.box(0.4, 0.4, 0.4).at(0, 0.36, 0.2).paint("coralRed")


@deep("deep-edge")
def edge(m, v):
    """Where the bed breaks off: a lip of rock over black water, with frost on it."""
    m.land([(-7, -3.4), (7, -3.0), (8.4, 2.4), (3, 3.6), (-4, 3.0), (-8, 1.0)], 0.06, -0.4).paint("inkDark")
    m.land([(-5.4, -2.2), (5.6, -1.8), (6.6, 1.4), (2.4, 2.4), (-3.4, 2.0), (-6.2, 0.4)], 0.1, -0.4).paint("voidBlack")
    for x, z, r in ((-7.4, -2, 1.1), (-5, 3.2, 0.9), (-1, 3.7, 1.1), (3.4, 4.2, 0.9), (7.4, 3, 1.2), (8, -1.2, 0.9), (-8, 1.4, 0.8)):
        m.rock(r, 0.2).at(x, 0, z).paint("deepStoneLight")
        m.rock(r * 0.55, 0.2).at(x + 0.2, r * 0.5, z).paint("snowShade")


# --- The Snow ------------------------------------------------------------------------------


@deep("deep-drift", 2)
def drift(m, v):
    """Snow that has come to rest."""
    for x, z, r in (((0, 0, 1.6), (1.5, 0.5, 1.0)) if v == 0 else ((0, 0, 1.0), (-0.9, 0.5, 0.7), (0.7, -0.6, 0.6))):
        m.lathe([(r, 0), (r * 0.8, 0.2), (r * 0.36, 0.38)], 9).scale(1.2, 1, 0.8).at(x, 0, z).paint("snow" if x == 0 else "snowShade")


@deep("deep-feather", 2)
def feather(m, v):
    """What grows where it snows: white pens, stuck in the bed by their quills."""
    n = 5 if v == 0 else 4
    for k in range(n):
        y = 0.4 + k * 0.28
        w = (0.34, 0.5, 0.44, 0.32, 0.18)[k]
        for s in (-1, 1):
            m.box(w, 0.09, 0.07).tilt(z=-s * 34).at(s * w * 0.44, y, 0).paint("ivoryCool" if (k + v) % 2 else "lampSky").use("leaves")
    m.box(0.07, 0.4 + n * 0.28, 0.07).paint("snowLilac").use("leaves")
    m.ball(0.08, 1).at(0, 0.44 + n * 0.28, 0).paint("cloudWhite").use("lamp")


@deep("deep-bones")
def bones(m, v):
    """The ribs of something that lay down here once: large, clean, and quite peaceful."""
    limb(m, [(-5, 0.3, 0, 0.36), (0, 0.4, 0.3, 0.42), (5, 0.2, -0.2, 0.2)], "boneOld", 6)
    for k in range(6):
        x = -3.6 + k * 1.3
        h = 2.4 - abs(k - 2.4) * 0.3
        for s in (-1, 1):
            limb(m, [(x, 0.4, s * 0.3, 0.17), (x, h, s * 1.5, 0.14), (x + 0.2, h * 0.92, s * 2.2, 0.04)], "ivoryLight" if s > 0 else "boneOldShade", 5)
    m.lathe([(0.4, 0), (0.9, 0.5), (0.7, 1.1), (0.2, 1.3)], 8).scale(1.5, 1, 1).at(-6.2, 0, 0).paint("ivory")
    m.box(0.3, 0.26, 0.1).at(-6.0, 0.7, 0.86).paint("inkDark")


@deep("deep-ear-stone")
def ear_stone(m, v):
    """A stone the shape of an ear, with frost in it. Whatever is said to it, it keeps."""
    m.loft([[(-1.4, 0, -0.5), (1.4, 0, -0.5), (1.4, 0, 0.5), (-1.4, 0, 0.5)], [(-1.8, 1.7, -0.5), (1.3, 1.7, -0.5), (1.3, 1.7, 0.4), (-1.8, 1.7, 0.4)], [(-0.9, 3.2, -0.4), (0.9, 3.0, -0.4), (0.9, 3.0, 0.2), (-0.9, 3.2, 0.2)]]).paint("inkStone")
    for x, y, w, h in ((-1.3, 0.9, 0.3, 1.6), (-0.3, 2.5, 1.7, 0.3), (0.7, 1.7, 0.3, 0.9), (0.0, 1.3, 1.0, 0.28), (-0.4, 0.6, 0.28, 0.8)):
        m.box(w, h, 0.26).at(x, y, 0.44).paint("snow")
    m.rock(0.7, 0.2).at(1.8, 0, 0.6).paint("inkLight")


@deep("deep-post")
def post(m, v):
    """A street lamp, of all things, up to its waist in snow, and lit."""
    m.lathe([(1.2, 0), (0.8, 0.3), (0.3, 0.5)], 9).paint("snow")
    m.cylinder(0.12, 3.0, 7).paint("bronzeDark")
    m.box(0.8, 0.09, 0.09).at(0, 2.5, 0).paint("bronzeDark")
    m.lathe([(0.2, 3.0), (0.36, 3.5), (0.1, 3.8)], 6).paint("lantern").use("lamp")
    m.lathe([(0.4, 3.5), (0.24, 3.74), (0.1, 3.9)], 8).paint("snow")
    m.light(0, 3.3, 0)


@deep("deep-coins")
def coins(m, v):
    """A trail of coins somebody let fall, and has long since written down."""
    for k in range(13):
        a = k * 2.4
        r = 0.3 + k * 0.12
        m.cylinder(0.2, 0.07, 8).tilt(x=(k * 37) % 24 - 12).at(math.cos(a) * r, 0.02, math.sin(a) * r * 0.7).paint(("crownGold", "crownGoldLight", "crownGoldDark")[k % 3])


@deep("deep-grate")
def grate(m, v):
    """A grate in a bank of snow and stone, with gold light behind the bars. It faces -z, towards the chain."""
    with m.group() as g:
        m.box(6.4, 3.2, 1.6).at(0, 0, -1.1).paint("inkStone")
        m.box(3.6, 2.5, 0.2).at(0, 0.1, -0.3).paint("sunGold").use("lamp")
        for k in range(6):
            m.box(0.16, 2.7, 0.18).at(-1.5 + k * 0.6, 0, -0.1).paint("iron")
        for y in (0.7, 1.8):
            m.box(3.7, 0.16, 0.2).at(0, y, -0.08).paint("iron")
        for s in (-1, 1):
            m.box(0.6, 3.0, 0.7).at(s * 2.1, 0, -0.1).paint("tableStone")
        m.box(5.2, 0.6, 0.9).at(0, 2.7, -0.1).paint("tableStone")
        # Over it a small brass plate, and a bell push at the height of a crab.
        m.box(1.0, 0.34, 0.08).at(0, 2.85, 0.38).paint("brass")
        m.cylinder(0.08, 0.1, 7).tilt(x=90).at(2.1, 0.2, 0.28).paint("coralRed")
        for x, z, r in ((-3.6, -0.6, 1.3), (3.6, -0.8, 1.4), (0, -2.4, 2.0)):
            m.rock(r, 0.2).at(x, 0, z).paint("inkLight")
            m.lathe([(r * 0.8, r * 0.7), (r * 0.4, r * 0.95)], 8).at(x, 0, z).paint("snow")
        for k in range(9):
            m.cylinder(0.2, 0.07, 8).at(-1.6 + (k * 53 % 33) / 10, 0.02 + (k % 2) * 0.05, 0.4 + (k * 31 % 13) / 10).paint(("crownGold", "crownGoldLight")[k % 2])
    g.turn(180)
    m.light(0, 1.4, -1)


# --- What is found ---------------------------------------------------------------------------


@deep("deep-find-lamp")
def find_lamp(m, v):
    m.lathe([(0.3, 0), (0.14, 0.12), (0.1, 0.5)], 9).tilt(z=24).paint("brass")
    m.lathe([(0.2, 0.5), (0.42, 0.7), (0.34, 1.1), (0.16, 1.24)], 9).tilt(z=24).paint("lantern").use("lamp")


@deep("deep-find-pane")
def find_pane(m, v):
    m.cylinder(0.85, 0.16, 14).tilt(x=56).at(0, 0.62, 0).paint("brass")
    m.cylinder(0.66, 0.2, 14).tilt(x=56).at(0, 0.62, 0.01).paint("spongeGlow").use("lamp")
    m.box(0.8, 0.5, 0.2).at(0, 0, -0.3).paint("deepStone")


@deep("deep-find-stove")
def find_stove(m, v):
    m.box(1.0, 0.8, 0.8).at(0, 0.24, 0).paint("wreckTar")
    for x in (-0.4, 0.4):
        for z in (-0.3, 0.3):
            m.box(0.12, 0.26, 0.12).at(x, 0, z).paint("iron")
    m.box(0.56, 0.4, 0.06).at(0, 0.4, 0.41).paint("emberMid").use("lamp")
    for x in (-0.14, 0.14):
        m.box(0.05, 0.4, 0.08).at(x, 0.4, 0.42).paint("iron")
    m.box(1.1, 0.1, 0.9).at(0, 1.04, 0).paint("iron")
    m.cylinder(0.14, 0.9, 8).at(-0.28, 1.1, -0.2).paint("iron")
    m.lathe([(0.2, 1.14), (0.24, 1.26), (0.12, 1.4)], 8).at(0.24, 0, 0.1).paint("canvasRed")


@deep("deep-find-tin")
def find_tin(m, v):
    m.box(0.8, 0.6, 0.56).tilt(z=10).turn(20).at(0, 0.02, 0).paint("copperGreen")
    m.box(0.84, 0.14, 0.6).tilt(z=10).turn(20).at(-0.1, 0.6, 0.03).paint("rustStoneTop")
    m.box(0.4, 0.26, 0.03).tilt(z=10).turn(20).at(0.02, 0.2, 0.3).paint("sunGold")


@deep("deep-find-hand")
def find_hand(m, v):
    m.box(0.2, 0.2, 1.2).at(0, 0.05, -0.8).paint("fishSilver")
    m.ball(0.2, 1).at(0, 0, -0.2).paint("brass")
    m.box(0.6, 0.6, 0.24).at(0, 0.3, 0).paint("lampYellow")
    for k in range(4):
        m.box(0.12, 0.5 - abs(k - 1.6) * 0.06, 0.16).tilt(z=(k - 1.5) * -9).at(-0.23 + k * 0.155, 0.86, 0).paint("sunGold")
    m.box(0.14, 0.4, 0.16).tilt(z=52).at(-0.32, 0.46, 0).paint("sunGold")


@deep("deep-find-ear")
def find_ear(m, v):
    m.lathe([(0.12, 0), (0.18, 0.4), (0.5, 0.86), (0.86, 1.0), (0.74, 0.9), (0.3, 0.5)], 12).tilt(x=34).at(0, 0.1, -0.2).paint("brass")
    m.cylinder(0.34, 0.06, 10).tilt(x=34).at(0, 0.66, 0.2).paint("coralPink")


# --- What swims ------------------------------------------------------------------------------


def body(m, long, wide, high, main, fin, back=None):
    """A fish seen from above, its nose at +z and its middle at y = 0."""
    rings = []
    for t, r in ((0.5, 0.1), (0.38, 0.62), (0.16, 1.0), (-0.12, 0.86), (-0.36, 0.34), (-0.42, 0.2)):
        rings.append([(wide / 2 * r * math.cos(k / 8 * math.tau), high / 2 * r * math.sin(k / 8 * math.tau), t * long) for k in range(8)])
    m.loft(rings).paint(main)
    m.loft([[(-0.04, -0.03, -0.4 * long), (0.04, -0.03, -0.4 * long), (0.04, 0.03, -0.4 * long), (-0.04, 0.03, -0.4 * long)],
            [(-wide * 0.55, -0.03, -0.62 * long), (wide * 0.55, -0.03, -0.62 * long), (wide * 0.55, 0.03, -0.62 * long), (-wide * 0.55, 0.03, -0.62 * long)]]).paint(fin)
    if back:
        m.box(wide * 0.24, 0.05, long * 0.56).at(0, high / 2 - 0.05, 0).paint(back)


def fins(m, x, z, long, wide, colour, y=0.0):
    for s in (-1, 1):
        m.loft([[(s * x, y - 0.03, z + wide / 2), (s * x, y - 0.03, z - wide / 2), (s * x, y + 0.03, z - wide / 2), (s * x, y + 0.03, z + wide / 2)],
                [(s * (x + long), y - 0.02, z - wide * 0.7), (s * (x + long), y - 0.02, z - wide * 0.9), (s * (x + long), y + 0.02, z - wide * 0.9), (s * (x + long), y + 0.02, z - wide * 0.7)]]).paint(colour)


def shades(v, main, fin, back):
    return ("deepInk", "deepInk", None) if v == 0 else (main, fin, back)


@deep("deep-swim-fry", 2)
def swim_fry(m, v):
    main, fin, back = shades(v, "fishSilver", "coralOrange", "paintWhite")
    body(m, 0.62, 0.24, 0.2, main, fin, back)


@deep("deep-swim-fish", 2)
def swim_fish(m, v):
    main, fin, back = shades(v, "fishSilver", "coralRed", "fishBlue")
    body(m, 1.5, 0.5, 0.42, main, fin, back)
    fins(m, 0.2, 0.24, 0.36, 0.26, fin)


@deep("deep-swim-ribbon", 2)
def swim_ribbon(m, v):
    main, fin, back = shades(v, "cloudBlue", "paintWhite", "paintWhite")
    body(m, 2.5, 0.24, 0.24, main, fin, back)


@deep("deep-swim-round", 2)
def swim_round(m, v):
    main, fin, back = shades(v, "blanketBlueLight", "paintWhite", "blanketBlue")
    body(m, 1.2, 0.9, 0.5, main, fin, back)
    fins(m, 0.4, 0.1, 0.5, 0.6, fin)


@deep("deep-swim-great", 2)
def swim_great(m, v):
    main, fin, back = shades(v, "blanketBlueDark", "coralRed", "paintWhite")
    body(m, 3.6, 1.1, 0.9, main, fin, back)
    fins(m, 0.45, 0.6, 0.9, 0.6, fin)
    m.pyramid(0.12, 0.5, 0.8).at(0, 0.36, 0).paint(fin)


@deep("deep-whale")
def whale(m, v):
    """One of those on the road, ten metres long before the page makes her larger or smaller. Nose at +z. Her flukes are hung on by the page."""
    rings, pale = [], []
    for t, r in ((0.5, 0.24), (0.46, 0.56), (0.34, 0.9), (0.14, 1.0), (-0.1, 0.84), (-0.3, 0.46), (-0.4, 0.24)):
        rings.append([(1.35 * r * math.cos(k / 12 * math.tau), 1.1 * r * math.sin(k / 12 * math.tau), t * 10) for k in range(12)])
    m.loft(rings).paint("slateViolet")
    # What lies along her back: two pale lines and the barnacles of a long road.
    for s in (-1, 1):
        m.loft([[(s * 0.5 - 0.09, 0.92, 3.2), (s * 0.5 + 0.09, 0.92, 3.2), (s * 0.5, 1.0, 3.2)], [(s * 0.62 - 0.1, 0.98, 1.2), (s * 0.62 + 0.1, 0.98, 1.2), (s * 0.62, 1.06, 1.2)], [(s * 0.3 - 0.07, 0.72, -2.2), (s * 0.3 + 0.07, 0.72, -2.2), (s * 0.3, 0.8, -2.2)]]).paint("snowLilac")
        m.ball(0.1, 1).at(s * 1.02, 0.2, 3.5).paint("moonWhite")
    for x, z in ((0.15, 4.0), (-0.2, 3.6), (0.3, 2.4), (-0.1, -0.6), (0.2, -1.4)):
        m.cylinder(0.1, 0.1, 6).at(x, 0.94 if z < 3 else 0.8, z).paint("ivoryCool")
    m.box(0.24, 0.08, 0.3).at(0, 1.06, 2.7).paint("inkDark")
    fins(m, 1.05, 2.0, 2.4, 1.1, "nightIce", -0.1)
    m.pyramid(0.16, 0.4, 0.9).at(0, 0.6, -1.7).paint("slateViolet")


@deep("deep-whale-tail", sits="joint")
def whale_tail(m, v):
    """Her flukes, round the joint they beat at."""
    m.loft([[(0.32 * math.cos(k / 8 * math.tau), 0.26 * math.sin(k / 8 * math.tau), 0.1) for k in range(8)], [(0.14 * math.cos(k / 8 * math.tau), 0.1 * math.sin(k / 8 * math.tau), -1.2) for k in range(8)]]).paint("slateViolet")
    for s in (-1, 1):
        m.loft([[(0, -0.05, -0.8), (0, -0.05, -1.5), (0, 0.07, -1.5), (0, 0.07, -0.8)], [(s * 1.0, -0.04, -1.1), (s * 1.0, -0.04, -1.9), (s * 1.0, 0.05, -1.9), (s * 1.0, 0.05, -1.1)], [(s * 1.8, -0.02, -1.9), (s * 1.8, -0.02, -2.1), (s * 1.8, 0.02, -2.1), (s * 1.8, 0.02, -1.9)]]).paint("nightIce")
