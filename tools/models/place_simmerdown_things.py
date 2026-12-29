"""
What stands on Simmerdown (task 5.133): bath houses of dark wood under deep roofs, paper
lamps, red maples, stairs of wet stone, and everybody who has nothing to do today. Its
lamps are pale paper in black frames, never the striped lanterns of Lanternquay.
"""

import math

from kit import model
from kit_growth import blade, limb, polar
from near_kit import moved, ring

DARK, WOOD, PALE = "bogWood", "wreckHull", "stormPlankPale"
SHARED = "islet-simmerdown"


def of(part, name, variants=1, sits="ground"):
    return model("simmer-" + name, SHARED + (("-" + part) if part else ""), variants=variants, sits=sits)


def paper(m, x, y, z, wide=0.42, high=0.6, deep=None):
    """A lamp of paper in a black frame."""
    deep = wide if deep is None else deep
    m.box(wide, high, deep).at(x, y, z).paint("lampPaper").use("lamp")
    for s in (-1, 1):
        for t in (-1, 1):
            m.box(0.06, high + 0.08, 0.06).at(x + s * wide / 2, y - 0.04, z + t * deep / 2).paint(DARK)
    m.box(wide + 0.16, 0.07, deep + 0.16).at(x, y + high, z).paint(DARK)
    m.box(wide + 0.1, 0.06, deep + 0.1).at(x, y - 0.06, z).paint(DARK)


def roof(m, x, y, z, wide, deep, high, colour="stormSlateDark", edge="stormSlateLight", over=0.9):
    """A deep roof that turns up at its corners, with a ridge along x."""
    w, d = wide / 2 + over, deep / 2 + over
    eave = lambda k, up: [(x - w * k, y + up, z - d * k), (x, y + up - 0.12, z - d * k), (x + w * k, y + up, z - d * k), (x + w * k, y + up, z + d * k), (x, y + up - 0.12, z + d * k), (x - w * k, y + up, z + d * k)]
    r = wide * 0.32
    ridge = [(x - r, y + high, z - 0.12), (x, y + high, z - 0.12), (x + r, y + high, z - 0.12), (x + r, y + high, z + 0.12), (x, y + high, z + 0.12), (x - r, y + high, z + 0.12)]
    middle = [(px * 0.62 + qx * 0.38, py * 0.7 + qy * 0.3, pz * 0.62 + qz * 0.38) for (px, py, pz), (qx, qy, qz) in zip(eave(1, 0), ridge)]
    m.loft([eave(1, -0.2), eave(1.02, 0.02)]).paint(edge)
    m.loft([eave(1, 0.0), middle, ridge]).paint(colour)
    m.box(r * 2 + 0.5, 0.26, 0.4).at(x, y + high - 0.08, z).paint(edge)
    for s in (-1, 1):
        m.box(0.3, 0.5, 0.5).at(x + s * (r + 0.25), y + high - 0.08, z).paint(edge)
        for t in (-1, 1):
            m.box(0.34, 0.34, 0.34).at(x + s * w, y - 0.04, z + t * d).paint(edge)


def wall(m, x, y, z, wide, high, deep, panels=4, lit=(1, 2)):
    """Pale plaster between dark posts, and windows of paper that light up at dusk. Its front is +z, and its right side is seen too."""
    m.box(wide, high, deep).at(x, y, z).paint("ivoryDark")
    m.box(wide + 0.08, 0.5, deep + 0.08).at(x, y, z).paint(WOOD)
    m.box(wide + 0.1, 0.16, deep + 0.1).at(x, y + high - 0.16, z).paint(DARK)
    for i in range(panels + 1):
        m.box(0.2, high, 0.2).at(x - wide / 2 + i * wide / panels, y, z + deep / 2).paint(DARK)
    for i in lit:
        cx = x - wide / 2 + (i + 0.5) * wide / panels
        w = wide / panels - 0.34
        m.box(w, high * 0.46, 0.08).at(cx, y + high * 0.34, z + deep / 2 + 0.02).paint("windowLit").use("window")
        for k in (-1, 0, 1):
            m.box(0.06, high * 0.46, 0.05).at(cx + k * w / 3, y + high * 0.34, z + deep / 2 + 0.08).paint(DARK)
        m.box(w, 0.06, 0.05).at(cx, y + high * 0.56, z + deep / 2 + 0.08).paint(DARK)
    n = max(1, round(deep / 2.4))
    for i in range(n + 1):
        m.box(0.2, high, 0.2).at(x + wide / 2, y, z - deep / 2 + i * deep / n).paint(DARK)
    for i in range(0, n, 2):
        cz = z - deep / 2 + (i + 0.5) * deep / n
        m.box(0.08, high * 0.42, deep / n - 0.4).at(x + wide / 2 + 0.02, y + high * 0.36, cz).paint("windowLit").use("window")
        m.box(0.05, high * 0.42, 0.07).at(x + wide / 2 + 0.08, y + high * 0.36, cz).paint(DARK)


def curtain(m, x, y, z, wide, colour="clothNavy", mark="porcelain"):
    """The short curtain in the door of a bath house, in halves, with three wisps of steam on it."""
    m.box(wide + 0.3, 0.09, 0.09).at(x, y + 0.02, z).paint(DARK)
    for i in range(3):
        w = wide / 3
        m.box(w - 0.05, 0.85, 0.05).at(x + (i - 1) * w, y - 0.85, z + 0.02).paint(colour)
        m.box(0.1, 0.4, 0.03).tilt(z=(12, -12, 12)[i]).at(x + (i - 1) * w, y - 0.64, z + 0.06).paint(mark)


# --- All over the island -----------------------------------------------------------


@of("", "lamp", 3)
def lamp(m, v):
    """A paper lamp: on a post with an arm, low on a stone, and a tall one with two."""
    if v == 1:
        m.rock(0.42).paint("fenStone")
        m.box(0.5, 0.16, 0.5).at(0, 0.24, 0).paint("fenStoneTop")
        paper(m, 0, 0.46, 0, 0.44, 0.5)
        m.light(0, 0.8, 0)
        m.stands(0.6)
        return
    m.box(0.42, 0.2, 0.42).paint("fenStone")
    m.box(0.17, 2.5 + 0.5 * (v == 2), 0.17).at(0, 0.1, 0).paint(DARK)
    for s in (1,) if v == 0 else (-1, 1):
        y = 2.35 + 0.5 * (v == 2)
        m.box(0.8, 0.1, 0.1).at(s * 0.32, y, 0).paint(DARK)
        paper(m, s * 0.58, y - 0.78, 0, 0.4, 0.62)
        m.light(s * 0.58, y - 0.4, 0)
    m.stands(0.4)


@of("", "maple", 4)
def maple(m, v):
    """A red maple, its leaves in flat clouds one over the other, and some of them on the ground."""
    size = (1.0, 1.25, 0.8, 1.1)[v]
    lean = (0.5, -0.4, 0.3, 0.7)[v]
    s = size
    limb(m, [(0, 0, 0, 0.3 * s), (-lean * 0.5, 1.0 * s, 0.1, 0.22 * s), (lean * 0.4, 2.0 * s, 0, 0.16 * s), (lean, 3.0 * s, -0.1, 0.07)], "wreckHull", 6)
    limb(m, [(-lean * 0.3, 1.2 * s, 0, 0.13 * s), (-1.1 * s, 2.0 * s, 0.4 * s, 0.04)], "wreckHull", 4)
    limb(m, [(lean * 0.2, 1.6 * s, 0, 0.12 * s), (1.3 * s, 2.2 * s, 0.5 * s, 0.04)], "wreckHull", 4)
    mix = (("maple", "parasolRed", "mapleOrange"), ("maple", "mapleOrange", "parasolRed"), ("mapleOrange", "mapleGold", "maple"), ("parasolRed", "maple", "parasolDark"))[v]
    for i, (x, y, z, r) in enumerate(((lean, 3.0, -0.1, 1.15), (-1.2, 2.2, 0.4, 0.95), (1.45, 2.35, 0.5, 1.0), (0.2, 2.5, -1.1, 0.95), (0.2, 2.15, 1.2, 0.8), (lean * 0.8, 3.6, 0, 0.7))):
        m.ball(r * s, 1).scale(1.3, 0.55, 1.2).at(x * s, y * s - r * s * 0.5, z * s).turn(i * 47 + v * 20).roughen(0.05).paint(mix[(i * 2 + v) % 3]).use("leaves")
    for i in range(10):
        a, r = i * 0.67 + v, m.between(0.6, 2.4)
        m.box(0.22, 0.03, 0.17).turn(i * 53).at(math.cos(a) * r, 0.01, math.sin(a) * r).paint(mix[i % 3])
    m.stands(0.55 * s)


@of("", "bamboo", 3)
def bamboo(m, v):
    """A stand of bamboo, taller than a house and never quite still."""
    for i in range((9, 6, 4)[v]):
        x, _, z = polar(m.between(0.1, 1.0), m.between(0, 1))
        high, lean = m.between(3.4, 5.2), m.between(-0.5, 0.5)
        limb(m, [(x, 0, z, 0.1), (x + lean * 0.4, high * 0.6, z, 0.08), (x + lean, high, z + 0.1, 0.03)], ("palmLeaf", "leavesLight", "springTurfDark")[i % 3], 5)
        for k in range(4):
            y = high * (0.5 + k * 0.14)
            bx, _, bz = polar(0.9, k * 0.31 + i * 0.17)
            tx = x + lean * y / high
            blade(m, [(tx, y, z), (tx + bx * 0.6, y + 0.22, z + bz * 0.6), (tx + bx, y - 0.12, z + bz)], [0.1, 0.17, 0], ("leavesLight", "leaves", "palmLeaf")[(i + k) % 3], 0.2)
    m.stands(1.4)


@of("", "fern", 3)
def fern(m, v):
    """What grows where it is always warm and always wet: ferns, a cushion of moss, or a grass with red tips."""
    if v == 1:
        for x, z, r in ((0, 0, 0.42), (0.42, 0.16, 0.28), (-0.3, 0.3, 0.24)):
            m.ball(r, 1).scale(1.3, 0.55, 1.2).at(x, -r * 0.3, z).paint(m.pick(("ruinMossTop", "ruinMoss", "fenMossSun"))).use("leaves")
        m.stands()
        return
    for i in range((9, 0, 8)[v]):
        a = i / (9 if v == 0 else 8) + m.between(-0.03, 0.03)
        x, _, z = polar(1, a)
        long, high = (0.75, 0.42) if v == 0 else (0.35, 0.75)
        blade(m, [(x * 0.06, 0, z * 0.06), (x * long * 0.55, high, z * long * 0.55), (x * long, high * (0.5 if v == 0 else 1.25), z * long)], [0.1, 0.16 if v == 0 else 0.08, 0], ("dawnFrond", "leaves", "leavesLight") [i % 3] if v == 0 else ("ruinMoss", "maple", "mossBlue")[i % 3], 0.25)
    m.stands()


@of("", "stones", 3)
def stones(m, v):
    """Dark stones with moss on their north side, which on Simmerdown is every side."""
    for x, z, r in (((0, 0, 0.8), (0.9, 0.3, 0.45)), ((0, 0, 0.5), (-0.5, 0.3, 0.32), (0.4, 0.4, 0.26)), ((0, 0, 1.15),))[v]:
        m.rock(r, 0.2).at(x, 0, z).paint(m.pick(("fenStone", "rockDark", "ashDark")))
        m.rock(r * 0.72, 0.16).scale(1.05, 0.5, 1.05).at(x, r * 0.72, z).paint(m.pick(("ruinMoss", "ruinMossTop")))
    m.stands((1.6, 0.9, 1.9)[v], (1.3, 0.8, 1.7)[v])


@of("", "stair")
def stair(m, v):
    """A flight of eleven stone steps, 3.1 m up from its foot, worn in the middle. Its top is at the middle, and it comes down along +z."""
    steps, rise, run = 11, 3.1, 5.2
    for i in range(steps):
        high = rise * (steps - i) / steps
        z = run * (i + 0.5) / steps
        m.box(4.0, high, run / steps + 0.03).at(0, 0, z).paint(("fenStone", "fenStoneTop")[i % 2])
        m.box(1.5, 0.03, run / steps - 0.1).at(m.between(-0.2, 0.2), high, z).paint("ivoryCool")
        if i % 2 == 0:
            m.box(0.6, 0.05, 0.36).at((-1.5, 1.6)[i % 4 // 2], high, z).paint("ruinMoss")
    for s in (-1, 1):
        m.loft([
            [(s * 2.0, 0, -0.2), (s * 2.4, 0, -0.2), (s * 2.4, rise + 0.4, -0.2), (s * 2.0, rise + 0.4, -0.2)],
            [(s * 2.0, 0, run + 0.2), (s * 2.4, 0, run + 0.2), (s * 2.4, 0.4, run + 0.2), (s * 2.0, 0.4, run + 0.2)],
        ]).paint("fenStoneWet")
        m.box(0.6, 0.75, 0.6).at(s * 2.2, 0, run + 0.2).paint("fenStone")
    m.stands(4.0, run, 0, run / 2)


@of("", "gate", 2)
def gate(m, v):
    """A gate of two posts and a bar with a lamp in the middle of it. The second is the great one at the foot of the shrine."""
    k = (1.0, 1.3)[v]
    for s in (-1, 1):
        m.box(0.34 * k, 3.3 * k, 0.34 * k).at(s * 2.35, 0, 0).paint("parasolDark" if v else WOOD)
        m.box(0.6 * k, 0.5, 0.6 * k).at(s * 2.35, 0, 0).paint("fenStone")
    m.box(5.0 + 0.6 * k, 0.26 * k, 0.3 * k).at(0, 2.7 * k, 0).paint("parasolDark" if v else DARK)
    m.loft([[(-3.3 * k, 3.5 * k, d), (0, 3.25 * k, d), (3.3 * k, 3.5 * k, d), (3.3 * k, 3.78 * k, d), (0, 3.5 * k, d), (-3.3 * k, 3.78 * k, d)] for d in (-0.3 * k, 0.3 * k)]).paint(DARK)
    paper(m, 0, 1.95 * k, 0, 0.5 * k, 0.62 * k)
    m.light(0, 2.3 * k, 0)
    if v:
        # A rope of straw, with slips of paper that somebody wrote a wish on.
        for i in range(9):
            x = -2.0 + i * 0.5
            y = 2.62 * k - 0.35 * (1 - (x / 2.1) ** 2)
            m.box(0.52, 0.12, 0.12).at(x, y, 0.2).paint("rope")
            if i % 2:
                m.box(0.16, 0.4, 0.03).at(x, y - 0.4, 0.2).paint("porcelain")
    m.stands(0)


# --- Slipper Street -------------------------------------------------------------------


@of("street", "bathhouse")
def bathhouse(m, v):
    """The great bath house: two floors and a tower for the steam, a porch with a blue curtain, and slippers in a row before it."""
    m.box(13.4, 0.5, 8.6).at(0, 0, 0).paint("fenStone")
    wall(m, 0, 0.5, -0.4, 12, 3.0, 7.0, 6, (0, 1, 4, 5))
    roof(m, 0, 3.6, -0.4, 12, 7.0, 1.5, over=1.0)
    wall(m, -1.0, 4.3, -0.6, 7.4, 2.3, 4.2, 5, (0, 2, 4))
    roof(m, -1.0, 6.6, -0.6, 7.4, 4.2, 1.5, over=0.8)
    # The tower that the steam goes out by.
    m.box(1.9, 1.7, 1.7).at(-1.0, 7.4, -0.6).paint(WOOD)
    for i in range(4):
        m.box(2.0, 0.12, 1.8).at(-1.0, 7.75 + i * 0.32, -0.6).paint(DARK)
    roof(m, -1.0, 9.1, -0.6, 1.9, 1.7, 0.8, over=0.5)
    # The porch.
    m.box(4.4, 0.42, 2.4).at(0, 0, 4.4).paint(WOOD)
    m.box(3.2, 0.2, 0.7).at(0, 0, 5.9).paint("fenStoneTop")
    for s in (-1, 1):
        m.box(0.24, 2.6, 0.24).at(s * 2.0, 0.4, 5.3).paint(DARK)
        paper(m, s * 2.6, 1.7, 4.6, 0.5, 0.8)
        m.light(s * 2.6, 2.1, 4.8)
    roof(m, 0, 3.0, 4.5, 4.0, 1.8, 1.1, "kilnBrick", "wetCopperDark", 0.6)
    m.box(2.0, 2.2, 0.12).at(0, 0.5, 3.14).paint("eye")
    curtain(m, 0, 2.6, 3.3, 2.0)
    for i in range(5):
        for s in (-0.08, 0.08):
            m.box(0.11, 0.07, 0.26).at(-1.3 + i * 0.6 + s, 0.42, 5.2).paint(("canvasRed", "wheat", "canvasBlue", "wheat", "clothGreen")[i])
    m.stands(13.0, 7.6, 0, -0.4)


@of("street", "house", 3)
def house(m, v):
    """A house of the street: one room and a deep roof. The second has a loft, the third is an inn with a balcony full of washing."""
    wide, deep = ((5.4, 4.2), (4.8, 4.2), (7.2, 4.8))[v]
    m.box(wide + 0.6, 0.36, deep + 0.6).paint("fenStone")
    wall(m, 0, 0.36, 0, wide, 2.4, deep, (4, 3, 5)[v], ((0, 3), (0,), (0, 4))[v])
    m.box(1.0, 1.8, 0.1).at((0.6, 1.4, 0)[v], 0.36, deep / 2 + 0.1).paint("eye" if v == 2 else WOOD)
    if v == 2:
        curtain(m, 0, 2.2, deep / 2 + 0.24, 1.3, "parasolDark")
    else:
        for k in range(3):
            m.box(0.06, 1.7, 0.05).at((0.6, 1.4)[v] - 0.3 + k * 0.3, 0.4, deep / 2 + 0.17).paint(PALE)
    colour = ("stormSlateDark", "wetCopperDark", "stormSlateDark")[v]
    if v == 0:
        roof(m, 0, 2.8, 0, wide, deep, 1.9, colour)
    else:
        roof(m, 0, 2.8, 0, wide, deep, 1.1, colour, over=0.8)
        wall(m, 0, 3.4, -0.2, wide * 0.72, 1.9, deep * 0.66, 3, (0, 1, 2) if v == 2 else (1,))
        roof(m, 0, 5.3, -0.2, wide * 0.72, deep * 0.66, 1.4, colour, over=0.75)
        if v == 2:
            m.box(wide * 0.8, 0.12, 0.9).at(0, 3.5, deep * 0.33 + 0.4).paint(WOOD)
            m.box(wide * 0.8, 0.09, 0.09).at(0, 4.2, deep * 0.33 + 0.8).paint(DARK)
            for i in range(4):
                m.box(0.6, 0.7, 0.08).at(-1.8 + i * 1.2, 3.62, deep * 0.33 + 0.86).paint(("porcelain", "canvasBlue", "porcelain", "lampRose")[i])
    x = -wide / 2 - 0.1
    paper(m, x + 0.5, 1.3, deep / 2 + 0.4, 0.36, 0.56)
    m.light(x + 0.5, 1.6, deep / 2 + 0.5)
    m.stands(wide + 0.3, deep + 0.3)


@of("street", "shop")
def shop(m, v):
    """The shop: open at the front, robes on a rail, tubs, towels, and a cat that is not for sale."""
    m.box(6.2, 0.36, 4.8).paint("fenStone")
    m.box(5.6, 2.6, 2.6).at(0, 0.36, -0.9).paint("ivoryDark")
    m.box(5.0, 2.0, 0.1).at(0, 0.7, 0.44).paint("eye")
    for x in (-2.8, 0, 2.8):
        m.box(0.2, 2.7, 0.2).at(x, 0.36, 2.0 if x else 0.45).paint(DARK)
    roof(m, 0, 3.0, 0.3, 5.6, 4.0, 1.7, "wetCopperDark", "kilnBrick", 0.7)
    m.box(4.6, 0.8, 0.8).at(0, 0.36, 1.5).paint(WOOD)
    m.box(4.8, 0.1, 0.96).at(0, 1.16, 1.5).paint(PALE)
    for i, (x, colour) in enumerate(((-1.9, "porcelain"), (-1.4, "lampSky"), (-0.9, "lampRose"))):
        for k in range(3):
            m.box(0.44, 0.12, 0.4).at(x, 1.27 + k * 0.13, 1.5).paint(colour if k % 2 == 0 else "porcelain")
    for x, r in ((0.2, 0.2), (0.75, 0.24)):
        m.cylinder(r, 0.3, 8, top=r * 1.15).at(x, 1.26, 1.45).paint("woodPale")
        m.cylinder(r * 1.2, 0.06, 8).at(x, 1.34, 1.45).paint("wetCopper")
    # The cat.
    m.ball(0.2).scale(1.3, 0.9, 0.9).at(1.6, 1.26, 1.5).paint("mapleOrange")
    m.ball(0.13).at(1.85, 1.42, 1.56).paint("mapleOrange")
    for s in (-0.06, 0.06):
        m.pyramid(0.07, 0.09, 0.05).at(1.85 + s, 1.66, 1.56).paint("mapleOrange")
    # Robes on a rail.
    m.box(4.4, 0.07, 0.07).at(0, 2.75, 0.8).paint(DARK)
    for i, colour in enumerate(("clothNavy", "porcelain", "parasolDark", "clothTeal", "porcelain")):
        x = -1.8 + i * 0.9
        m.box(0.5, 1.0, 0.1).at(x, 1.7, 0.8).paint(colour)
        m.box(0.86, 0.3, 0.09).at(x, 2.4, 0.8).paint(colour)
    paper(m, 3.1, 1.9, 2.3, 0.4, 0.62)
    m.light(3.1, 2.2, 2.4)
    m.stands(6.0, 4.2, 0, 0)


@of("street", "footbath")
def footbath(m, v):
    """A trough of hot water with a bench down each side and a roof over it, for whoever has only come for their feet."""
    m.box(5.0, 0.34, 1.5).paint("fenStone")
    m.box(4.6, 0.02, 1.1).at(0, 0.34, 0).paint("poolMint")
    m.box(3.6, 0.02, 0.5).at(0, 0.355, 0).paint("poolFilm")
    for s in (-1, 1):
        m.box(5.0, 0.12, 0.6).at(0, 0.5, s * 1.15).paint("stormPlankPale")
        for x in (-2.1, 2.1):
            m.box(0.16, 0.5, 0.5).at(x, 0, s * 1.15).paint(WOOD)
            m.box(0.16, 2.6, 0.16).at(x * 1.1, 0, s * 1.5).paint(DARK)
    roof(m, 0, 2.6, 0, 5.0, 3.0, 0.9, over=0.4)
    paper(m, 0, 1.7, 0, 0.44, 0.56)
    m.light(0, 2.0, 0)
    m.stands(5.0, 2.6)


@of("street", "slippers", 2)
def slippers(m, v):
    """A rack of slippers, two of which were a pair once. Or a pair that has walked off by itself."""
    if v == 1:
        for x, z, turn in ((-0.12, 0, 6), (0.2, 0.34, 40)):
            m.box(0.15, 0.08, 0.34).at(x, 0, z).turn(turn).paint("canvasRed")
        m.stands()
        return
    for s in (-1, 1):
        m.box(0.1, 1.3, 0.5).at(s * 1.0, 0, 0).paint(DARK)
    for k in range(3):
        m.box(2.0, 0.07, 0.5).at(0, 0.2 + k * 0.42, 0).paint(WOOD)
        for i in range(4):
            for q in (-0.08, 0.08):
                m.box(0.12, 0.1, 0.32).at(-0.75 + i * 0.5 + q, 0.27 + k * 0.42, 0.02).paint(("canvasRed", "wheat", "canvasBlue", "clothGreen", "lampRose")[(i + k * 2) % 5])


# --- The baths ---------------------------------------------------------------------------


@of("", "bather", 4, "water")
def bather(m, v):
    """Somebody in the water to the shoulders, with a folded towel on their head. The fourth has a tray with tea on it."""
    skin = ("skinLight", "skinTan", "skinDark", "skinMid")[v]
    m.box(0.66, 0.2, 0.36).at(0, -0.12, 0).paint(skin)
    m.box(0.44, 0.44, 0.4).at(0, 0.08, 0).paint(skin)
    for x in (-0.1, 0.1):
        m.box(0.1, 0.035, 0.03).at(x, 0.32, 0.21).paint("eye")
    m.box(0.12, 0.03, 0.03).at(0, 0.18, 0.21).paint("canvasRed")
    m.box(0.47, 0.16, 0.42).at(0, 0.42, -0.02).paint(("hairGrey", "hairDark", "hairDark", "hairGinger")[v])
    m.box(0.4, 0.14, 0.32).at(0, 0.58, 0).paint("porcelain")
    m.box(0.41, 0.05, 0.33).at(0, 0.62, 0).paint(("canvasBlue", "coralPink", "clothTeal", "parasolRed")[v])
    if v == 3:
        m.box(0.7, 0.07, 0.46).at(0.2, 0.0, 0.75).paint("woodPale")
        m.lathe([(0.1, 0.07), (0.15, 0.14), (0.1, 0.24), (0.03, 0.27)], 8).at(0.1, 0, 0.72).paint("clothTeal")
        m.cylinder(0.06, 0.08, 6).at(0.38, 0.07, 0.8).paint("porcelain")
    m.stands()


@of("", "tub", 3)
def tub(m, v):
    """Pails and stools for washing before one gets in; a tub for one; and a sign that says so."""
    if v == 0:
        for x, z, r in ((-0.4, 0, 0.24), (0.1, 0.24, 0.2)):
            m.cylinder(r, 0.34, 8, top=r * 1.12).at(x, 0, z).paint("woodPale")
            m.cylinder(r * 1.16, 0.06, 8).at(x, 0.12, z).paint("wetCopper")
        m.box(0.5, 0.08, 0.34).at(0.55, 0.26, -0.1).paint("stormPlankPale")
        for s in (-0.2, 0.2):
            m.box(0.08, 0.26, 0.3).at(0.55 + s, 0, -0.1).paint("stormPlankPale")
        m.stands(1.2, 0.6)
    elif v == 1:
        m.cylinder(0.95, 0.9, 12, top=1.0).paint("woodPale")
        for y in (0.16, 0.62):
            m.cylinder(1.03, 0.08, 12).at(0, y, 0).paint("wetCopper")
        m.cylinder(0.86, 0.02, 12).at(0, 0.9, 0).paint("poolMint")
        m.box(1.0, 0.24, 0.4).at(0, 0, 1.2).paint("stormPlankPale")
        m.stands(1.9, 2.2, 0, 0.1)
    else:
        for s in (-1, 1):
            m.box(0.1, 1.5, 0.1).at(s * 0.6, 0, 0).paint(DARK)
        m.box(1.5, 0.8, 0.08).at(0, 0.7, 0).paint("woodPale")
        m.prism(1.8, 0.24, 0.5).at(0, 1.5, 0).paint("stormSlateDark")
        for k, w in enumerate((1.1, 0.8, 1.0)):
            m.box(w, 0.07, 0.03).at(-0.05, 1.28 - k * 0.2, 0.05).paint("eye")
        m.stands(1.4, 0.2)


@of("", "deckchair", 2)
def deckchair(m, v):
    """A long seat of slats with a towel over it. In the second somebody left a book, open, on the page where they fell asleep."""
    for s in (-0.34, 0.34):
        m.box(0.08, 0.34, 1.3).at(s, 0, 0.2).paint(WOOD)
    for i in range(5):
        m.box(0.76, 0.06, 0.2).at(0, 0.34, 0.75 - i * 0.26).paint(PALE)
    m.box(0.76, 0.08, 1.0).tilt(x=-52).at(0, 0.36, -0.45).paint(PALE)
    m.box(0.56, 0.05, 1.0).at(0, 0.4, 0.3).paint(("canvasBlue", "coralPink")[v])
    m.box(0.57, 0.052, 0.14).at(0, 0.4, 0.6).paint("porcelain")
    if v:
        for s in (-1, 1):
            m.box(0.2, 0.03, 0.26).tilt(z=s * 12).at(s * 0.1, 0.47, 0.2).paint("ivoryLight")
    m.stands(0.8, 1.7, 0, 0.0)


# --- The Sand Beds --------------------------------------------------------------------------


@of("sands", "buried", 3)
def buried(m, v):
    """Somebody in warm sand up to the chin, under a small umbrella. The third has been here since Tuesday."""
    m.ball(0.95, 1).scale(0.85, 0.42, 1.35).at(0, -0.42, 0.75).roughen(0.04).paint("ashLight")
    m.ball(0.6, 1).scale(0.8, 0.3, 1.1).at(0, 0.18, 0.9).roughen(0.04).paint("ashWarm")
    skin = ("skinTan", "skinLight", "skinMid")[v]
    m.box(0.44, 0.34, 0.42).at(0, 0.06, -0.6).paint(skin)
    for x in (-0.1, 0.1):
        m.box(0.1, 0.03, 0.12).at(x, 0.4, -0.5).paint("eye")
    m.box(0.12, 0.03, 0.04).at(0, 0.4, -0.36).paint("canvasRed")
    m.box(0.52, 0.18, 0.2).at(0, 0.02, -0.82).paint("porcelain")
    for i in range(2):
        m.box(0.15, 0.24, 0.12).at(-0.1 + i * 0.2, 0.06, 2.05).paint(skin)
    limb(m, [(0.55, 0, -0.9, 0.04), (0.35, 1.5, -0.8, 0.04)], "stormPlankPale", 4)
    m.cone(1.0, 0.42, 9).at(0.35, 1.35, -0.8).paint(("parasolRed", "clothTeal", "mapleGold")[v])
    if v == 2:
        m.box(0.22, 0.1, 0.12).at(0, 0.41, -0.62).paint("cloudWhite")
        for s in (-1, 1):
            m.box(0.2, 0.03, 0.12).tilt(z=s * 18).at(s * 0.12, 0.56, -0.62).paint("fishSilver")
    m.stands(1.3, 2.8, 0, 0.5)


@of("sands", "egg-steamer")
def egg_steamer(m, v):
    """A crate let into the hot sand, full of eggs, and a slate with a line for each minute."""
    m.box(1.8, 0.5, 1.3).paint(WOOD)
    m.box(1.6, 0.04, 1.1).at(0, 0.48, 0).paint("eye")
    for i in range(12):
        m.ball(0.13).scale(1, 1.25, 1).at(-0.6 + (i % 4) * 0.4, 0.42, -0.35 + (i // 4) * 0.35).paint(("porcelain", "ivoryWarm", "bootStitch")[i % 3])
    m.box(0.1, 1.5, 0.1).at(1.2, 0, -0.3).paint(DARK)
    m.box(0.9, 0.7, 0.07).at(1.2, 0.95, -0.24).paint("stormSlateDeep")
    for i in range(6):
        m.box(0.05, 0.32, 0.03).at(0.9 + i * 0.11, 1.14, -0.19).tilt(z=60 if i == 4 else 0).paint("porcelain")
    m.stands(2.2, 1.4, 0.2, 0)


@of("sands", "rake")
def rake(m, v):
    """The rake that keeps the beds in rows, stood up in the sand."""
    limb(m, [(0, 0, 0, 0.05), (0.1, 2.0, 0, 0.05)], "woodPale", 5)
    m.box(1.3, 0.1, 0.1).at(0.1, 2.0, 0).paint(WOOD)
    for i in range(6):
        m.box(0.07, 0.3, 0.07).at(-0.45 + i * 0.22, 2.08, 0).paint(WOOD)
    m.stands(0.3)


# --- The Drying Green and the Back Step --------------------------------------------------------


@of("drying", "robes", 3)
def robes(m, v):
    """A line of washing between two posts, five metres long: robes, towels, or one enormous sheet that nobody owns to."""
    for x in (-2.6, 2.6):
        m.box(0.15, 2.5, 0.15).at(x, 0, 0).paint(WOOD)
        m.box(0.12, 0.12, 0.9).at(x, 2.3, 0).paint(WOOD)
    m.box(5.2, 0.04, 0.04).at(0, 2.3, 0).paint("rope")
    if v == 0:
        for i, colour in enumerate(("clothNavy", "porcelain", "parasolDark", "porcelain", "clothTeal")):
            x = -2.0 + i * 1.0
            m.box(0.5, 1.2, 0.08).at(x, 0.98, 0).paint(colour).use("leaves")
            m.box(0.92, 0.34, 0.07).at(x, 1.86, 0).paint(colour).use("leaves")
            m.box(0.52, 0.12, 0.09).at(x, 1.46, 0).paint("wheat").use("leaves")
    elif v == 1:
        for i in range(6):
            m.box(0.66, 0.9 + 0.2 * (i % 2), 0.05).at(-2.05 + i * 0.82, 1.36 - 0.2 * (i % 2), 0).paint(("porcelain", "coralPink", "porcelain", "canvasBlue", "wheat", "porcelain")[i]).use("leaves")
    else:
        m.box(4.6, 1.8, 0.05).at(0, 0.46, 0).paint("porcelain").use("leaves")
        for i in range(4):
            m.box(0.12, 1.8, 0.06).at(-1.8 + i * 1.2, 0.46, 0).paint("lampSky").use("leaves")
    m.stands(5.2, 0.3)


@of("drying", "copper")
def wash_copper(m, v):
    """The great copper for the washing: a boiler on bricks, a stick to stir with, and suds."""
    m.cylinder(1.3, 0.8, 10).paint("kilnBrick")
    m.box(0.7, 0.4, 0.2).at(0, 0.12, 1.22).paint("emberGold").use("flame")
    m.lathe([(1.2, 0.8), (1.45, 1.3), (1.4, 1.75)], 12).paint("wetCopper")
    m.cylinder(1.3, 0.04, 12).at(0, 1.74, 0).paint("lampSky")
    for x, z, r in ((0.3, 0.3, 0.3), (-0.5, 0.2, 0.36), (0, -0.5, 0.32), (0.7, -0.2, 0.24)):
        m.ball(r).at(x, 1.5, z).paint("cloudWhite")
    limb(m, [(-0.2, 1.4, 0, 0.06), (0.9, 3.0, -0.4, 0.06)], "woodPale", 5)
    m.light(0, 0.5, 1.4)
    m.stands(2.8)


@of("drying", "basket", 2)
def basket(m, v):
    """A basket of wet towels; and one of dry ones, with somebody small and yellow asleep on top."""
    m.lathe([(0.5, 0), (0.66, 0.5)], 9).paint("wheat")
    m.lathe([(0.68, 0.44), (0.7, 0.54)], 9).paint("rope")
    for i in range(4):
        m.box(0.5, 0.18, 0.4).at(-0.2 + 0.4 * (i % 2), 0.42 + 0.05 * i, -0.18 + 0.36 * (i // 2)).turn(i * 40).paint(("porcelain", "lampSky", "coralPink", "porcelain")[i])
    if v:
        m.ball(0.22).scale(1.3, 0.8, 1).at(0, 0.7, 0).paint("coralYellow")
        m.ball(0.14).at(0.24, 0.84, 0).paint("coralYellow")
        m.box(0.12, 0.05, 0.12).at(0.4, 0.94, 0).paint("mapleOrange")
    m.stands(1.1)


@of("back", "cold-tub")
def cold_tub(m, v):
    """The Cold Step: a stone tub under a spout of water straight off the sea wind, and a bell to ring for having done it."""
    m.lathe([(1.7, 0), (1.8, 0.75)], 12).paint("fenStone")
    m.cylinder(1.5, 0.03, 12).at(0, 0.74, 0).paint("iceBlue")
    m.cylinder(1.0, 0.03, 10).at(0.1, 0.752, 0.1).paint("iceSheet")
    m.box(0.3, 2.4, 0.3).at(0, 0, -1.9).paint(DARK)
    m.box(0.26, 0.2, 1.5).tilt(x=12).at(0, 2.0, -1.3).paint("palmLeaf")
    m.box(0.12, 1.1, 0.1).at(0, 0.76, -0.55).paint("choirFoam")
    m.box(0.12, 1.9, 0.12).at(2.1, 0, 0.4).paint(DARK)
    m.box(0.6, 0.1, 0.1).at(1.9, 1.9, 0.4).paint(DARK)
    m.lathe([(0.2, 1.35), (0.16, 1.6), (0.05, 1.74)], 8).at(1.72, 0, 0.4).paint("brass")
    m.stands(3.5, 3.6, 0, -0.1)
