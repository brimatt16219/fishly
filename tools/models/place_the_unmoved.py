"""
The Unmoved (task 5.15): a formal garden on a low rock, clipped hedges round walks of pale
gravel, a long water, and twelve statues who are on their plinths by day. The page puts the
statues and the hedges that open where the room says (`smallPlaces/UnmovedShow.ts`).

The cells and hedges are game data in packages/content/src/places/theUnmoved.json, round
the place's own middle; what stands where is in theUnmoved.ts beside it.
"""

import json
import math
import os

from insides import slab
from kit import grow, model
from townsfolk import FRONT, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "theUnmoved.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-the-unmoved"
LAWN = 0.95


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def _square(box, by=0.0):
    (x0, x1), (z0, z1) = box["x"], box["z"]
    return [(x0 - by, z0 - by), (x1 + by, z0 - by), (x1 + by, z1 + by), (x0 - by, z1 + by)]


def _basin(m, box, bed):
    """A formal water: a kerb of pale stone, and a bed in bands."""
    slab(m, _square(box, 0.36), LAWN + 0.14, 0.5, [_square(box)]).paint("dustWhite")
    slab(m, _square(box, 0.2), LAWN + 0.2, 0.1, [_square(box, 0.04)]).paint("choirPale")
    slab(m, _square(box, 0.1), LAWN - 0.62, 0.2).paint(bed[0])
    slab(m, _square(box, -0.5), LAWN - 0.6, 0.1).paint(bed[1])


@here("isle-the-unmoved", sits="water")
def isle_the_unmoved(m, v):
    """The rock with the garden on it: turf at the edge, gravel in the walks, squares of lawn and two basins."""
    land = [tuple(c) for c in SHAPE["land"]]
    canal, pool = SHAPE["canal"], SHAPE["pool"]
    holes = [_square(canal), _square(pool)]
    m.land(m.uneven(grow(land, 4), 7, 0.8), -1.6, -6, 6).paint("seabedDeep")
    m.land(m.uneven(grow(land, 1.4), 5, 0.4), -0.2, -2.6, 1.6).paint("rock")
    slab(m, grow(land, 0.4), LAWN - 0.35, 1.6, [grow(h, 0.2) for h in holes]).paint("rockLight")
    slab(m, land, LAWN, 0.4, [grow(h, 0.1) for h in holes]).paint("springTurf")
    # Gravel in all of the walks, with lawns let into it.
    slab(m, [(-17.6, -21), (17.6, -21), (17.6, 9.2), (-17.6, 9.2)], LAWN + 0.03, 0.06, [grow(h, 0.1) for h in holes]).paint("dustWhite")
    slab(m, [(-2.2, 9), (2.2, 9), (2.6, 16.2), (-2.6, 16.2)], LAWN + 0.03, 0.06).paint("dustWhite")
    slab(m, [(-9, 10.4), (9, 10.4), (9, 12.6), (-9, 12.6)], LAWN + 0.035, 0.06).paint("dustWhite")
    cell, (ox, oz) = SHAPE["cell"], SHAPE["origin"]
    for r in range(SHAPE["rows"]):
        for c in range(SHAPE["columns"]):
            if 2 <= c <= 4 and r in (0, 4):
                continue
            x, z = ox + c * cell, oz + r * cell
            # In each cell a diamond of paler gravel or a round of thyme, to know them apart by.
            kind = (c * 3 + r * 5) % 4
            if kind == 0:
                m.land([(x, z - 0.9), (x + 0.9, z), (x, z + 0.9), (x - 0.9, z)], LAWN + 0.05, LAWN).paint("ivoryLight")
            elif kind == 1:
                ring = [(x + 1.1 * math.sin(i / 10 * math.tau), z + 1.1 * math.cos(i / 10 * math.tau)) for i in range(10)]
                m.land(ring, LAWN + 0.05, LAWN).paint("springTurfDark")
            elif kind == 2:
                m.box(1.5, 0.05, 1.5).at(x, LAWN, z).paint("ivoryShade")
                m.box(1.0, 0.06, 1.0).at(x, LAWN, z).paint("dustWhite")
            # What a rake has left.
            for k in range(3):
                m.box(0.05, 0.045, 1.4).turn(m.between(-14, 14)).at(x + m.between(-1.9, 1.9), LAWN, z + m.between(-1.6, 1.6)).paint("dustShade")
    _basin(m, canal, ("stormSlateDeep", "poolDeep"))
    _basin(m, pool, ("inkIndigo", "deepInk"))
    # Rocks round the foot, and thrift in the turf.
    for (ax, az), (bx, bz) in zip(land, land[1:] + land[:1]):
        for t in (0.25, 0.75):
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            if z > 14 and abs(x) < 6:
                continue
            m.rock(m.between(0.8, 1.4), 0.2).at(x * 1.05, -0.5, z * 1.05).paint(m.pick(("rock", "rockLight", "rockDark")))
            m.ball(0.14).at(x * 0.965, LAWN + 0.04, z * 0.965).paint(m.pick(("blossom", "blossomLight", "springPale")))


# --- Hedges and stone ----------------------------------------------------------------


def _hedge(m, high, long=5.0, dark=False):
    """Five metres of box: a dark foot, a clipped body in blocks, and a paler top that has caught the sun."""
    base, top = ("pineDark", "pine") if dark else ("pine", "leaves")
    m.box(long, 0.24, 0.8).paint("pineDark")
    m.box(long - 0.04, high - 0.4, 0.92).at(0, 0.2, 0).paint(base)
    m.box(long, 0.22, 1.0).at(0, high - 0.24, 0).paint(top)
    for i in range(9):
        x = -long / 2 + 0.35 + i * (long - 0.7) / 8
        for side in (-1, 1):
            m.box(0.3, 0.16, 0.05).at(x + m.between(-0.1, 0.1), m.between(0.35, high - 0.55), side * 0.47).paint(m.pick((top, "pineDark")))


@here("unmoved-hedge", variants=2)
def unmoved_hedge(m, v):
    """A hedge, low within the garden and at the front, and higher with small battlements round the outside."""
    _hedge(m, (1.45, 1.7)[v], dark=v == 1)
    if v == 1:
        for x in (-1.9, -0.65, 0.65, 1.9):
            m.box(0.62, 0.3, 0.92).at(x, 1.66, 0).paint("leaves")


@here("unmoved-gate")
def unmoved_gate(m, v):
    """A hedge that goes down into the ground at night: its top has a line of white flowers in it, for whoever counts."""
    _hedge(m, 1.45)
    for i in range(8):
        m.box(0.13, 0.12, 0.13).at(-2.1 + i * 0.6, 1.4, (-0.3, 0.12, 0.34)[i % 3]).paint("moonWhite" if i % 2 else "blossomLight")


@here("unmoved-pillar")
def unmoved_pillar(m, v):
    """A post of the garden gate, with a stone pine cone."""
    m.box(0.95, 0.25, 0.95).paint("choirShade")
    m.box(0.76, 1.7, 0.76).at(0, 0.25, 0).paint("choirPale")
    m.box(0.95, 0.18, 0.95).at(0, 1.95, 0).paint("dustWhite")
    m.lathe([(0.12, 0), (0.3, 0.2), (0.26, 0.42), (0.1, 0.62), (0, 0.66)], 8).at(0, 2.12, 0).paint("choirMid")


@here("unmoved-plinth", variants=2)
def unmoved_plinth(m, v):
    """A plinth with a name cut into it. The other is older, has moss on it, and nobody."""
    stone, cap = (("choirPale", "dustWhite"), ("choirMid", "choirPale"))[v]
    m.box(1.04, 0.14, 1.04).paint("choirShade")
    m.box(0.84, 0.4, 0.84).at(0, 0.12, 0).paint(stone)
    m.box(1.0, 0.12, 1.0).at(0, 0.5, 0).paint(cap)
    m.box(0.5, 0.18, 0.03).at(0, 0.24, 0.42).paint("choirShade")
    for i in range(3):
        m.box(0.1, 0.05, 0.03).at(-0.14 + i * 0.14, 0.3, 0.435).paint("choirDeep")
    if v == 1:
        m.box(0.5, 0.05, 0.4).at(-0.2, 0.6, -0.16).paint("fenMossSun")
        m.box(0.22, 0.3, 0.04).at(0.3, 0.14, 0.42).paint("fenMoss")


@here("unmoved-ball", variants=3)
def unmoved_ball(m, v):
    """Box in a tub, clipped into a ball, a cone of three plates, or a thing that may be a fish."""
    m.cylinder(0.44, 0.5, 8, top=0.5).paint("roof")
    m.cylinder(0.56, 0.1, 8).at(0, 0.46, 0).paint("roofDark")
    if v == 0:
        m.ball(0.66, 2).at(0, 1.1, 0).paint("pine")
        m.ball(0.3, 1).at(0, 1.84, 0).paint("leaves")
    elif v == 1:
        for y, r in ((0.6, 0.7), (1.05, 0.54), (1.45, 0.36)):
            m.cylinder(r, 0.3, 9, top=r * 0.82).at(0, y, 0).paint("pine")
            m.cylinder(r * 0.82, 0.07, 9).at(0, y + 0.29, 0).paint("leaves")
    else:
        m.box(0.14, 0.4, 0.14).at(0, 0.5, 0).paint("plankDark")
        m.ball(0.5, 2).scale(1.35, 0.8, 0.7).at(-0.1, 1.2, 0).paint("pine")
        m.box(0.3, 0.76, 0.2).tilt(z=-14).at(0.72, 0.86, 0).paint("leaves")
        m.box(0.09, 0.09, 0.05).at(-0.5, 1.32, 0.3).paint("eye")


@here("unmoved-shed")
def unmoved_shed(m, v):
    """The gardener's shed, very neat: spades by size, a rake, and a chart behind them."""
    m.box(2.6, 1.8, 1.6).paint("pineDark")
    for i in range(6):
        m.box(0.06, 1.8, 0.04).at(-1.1 + i * 0.44, 0, 0.81).paint("pine")
    m.prism(2.1, 0.7, 3.0).turn(90).at(0, 1.8, 0).paint("roofBlue")
    m.box(0.8, 1.5, 0.06).at(-0.7, 0, 0.82).paint("paintWhite")
    m.box(0.64, 1.36, 0.08).at(-0.7, 0.04, 0.82).paint("clothTeal")
    m.ball(0.05).at(-0.46, 0.7, 0.88).paint("brass")
    for i in range(3):
        x = 0.2 + i * 0.36
        m.box(0.06, 1.3 - i * 0.18, 0.06).at(x, 0.2, 0.92).paint("woodPale")
        m.box(0.24 - i * 0.03, 0.3, 0.05).at(x, 0.0, 0.92).paint("iron")


@here("unmoved-seat")
def unmoved_seat(m, v):
    """A bench of stone, with a dip in it on one side that no person has made."""
    for x in (-0.8, 0.8):
        m.box(0.3, 0.4, 0.5).at(x, 0, 0).paint("choirMid")
    m.box(2.2, 0.14, 0.62).at(0, 0.38, 0).paint("choirPale")
    m.box(2.2, 0.5, 0.14).at(0, 0.5, -0.28).paint("choirPale")
    m.box(0.8, 0.03, 0.44).at(0.5, 0.51, 0.04).paint("choirShade")


@here("unmoved-lamp")
def unmoved_lamp(m, v):
    """A low lamp on a stone post, by which one sees the gravel and not much more."""
    m.box(0.4, 0.16, 0.4).paint("choirShade")
    m.box(0.2, 0.9, 0.2).at(0, 0.16, 0).paint("choirPale")
    m.box(0.4, 0.08, 0.4).at(0, 1.04, 0).paint("iron")
    m.box(0.26, 0.3, 0.26).at(0, 1.12, 0).paint("lantern").use("lamp")
    m.pyramid(0.5, 0.22, 0.5).at(0, 1.42, 0).paint("iron")
    m.light(0, 1.3, 0)


@here("unmoved-shears")
def unmoved_shears(m, v):
    """A stool with a pair of shears on it, and what they have taken off."""
    m.cylinder(0.26, 0.4, 7).paint("woodPale")
    for side in (-1, 1):
        m.box(0.07, 0.05, 0.6).turn(side * 14).at(side * 0.06, 0.41, 0.05).paint("iron")
        m.box(0.09, 0.06, 0.2).turn(-side * 18).at(side * 0.13, 0.41, -0.28).paint("paintRed")
    for x, z in ((0.45, 0.2), (0.52, -0.1), (-0.44, 0.24)):
        m.ball(0.13).at(x, 0.03, z).paint("leaves")


# --- The twelve ------------------------------------------------------------------------

STONE, PALE, SHADE = "choirPale", "dustWhite", "choirMid"


@here("unmoved-statue", variants=12, sits="free")
def unmoved_statue(m, v):
    """
    One of the twelve, on its feet: she with the lantern, he with the snuffer, then an umbrella, a book, a harp, a
    basket, a mirror, a cat, a rake, a cake, a very small ship and a hand held out. All of one stone, all smiling a little.
    """
    is_he = v in (1, 3, 5, 8, 10)
    # The skirt or the coat, down to a square foot, so that none has legs to walk on.
    m.box(0.62, 0.1, 0.52).paint(SHADE)
    if is_he:
        m.loft([
            [(-0.26, 0.08, -0.2), (0.26, 0.08, -0.2), (0.26, 0.08, 0.2), (-0.26, 0.08, 0.2)],
            [(-0.22, 0.8, -0.17), (0.22, 0.8, -0.17), (0.22, 0.8, 0.17), (-0.22, 0.8, 0.17)],
            [(-0.29, 1.4, -0.17), (0.29, 1.4, -0.17), (0.29, 1.4, 0.17), (-0.29, 1.4, 0.17)],
        ]).paint(STONE)
        m.box(0.04, 0.72, 0.03).at(0, 0.1, 0.2).paint(SHADE)
        for y in (0.9, 1.05, 1.2):
            m.box(0.05, 0.05, 0.03).at(0.06, y, 0.18).paint(SHADE)
    else:
        m.lathe([(0.4, 0.06), (0.36, 0.3), (0.2, 0.92), (0.27, 1.22), (0.24, 1.42), (0.1, 1.46)], 9).paint(STONE)
        for i in range(5):
            a = math.radians(-60 + i * 30)
            m.box(0.05, 0.6, 0.04).at(0.34 * math.sin(a), 0.1, 0.34 * math.cos(a)).paint(SHADE)
    # The head: a nose, shut lids, hair or a hat.
    m.box(0.34, 0.38, 0.34).at(0, 1.5, 0).paint(PALE)
    m.box(0.07, 0.1, 0.06).at(0, 1.64, 0.19).paint(PALE)
    for x in (-0.09, 0.09):
        m.box(0.09, 0.03, 0.03).at(x, 1.72, 0.175).paint(SHADE)
    m.box(0.14, 0.03, 0.03).at(0, 1.57, 0.175).paint(SHADE)
    if v in (1, 8):
        m.cylinder(0.32, 0.05, 9).at(0, 1.88, 0).paint(STONE)
        m.cylinder(0.19, 0.3, 9).at(0, 1.9, 0).paint(STONE)
    elif is_he:
        m.box(0.38, 0.12, 0.38).at(0, 1.84, -0.02).paint(SHADE)
    else:
        m.box(0.38, 0.14, 0.38).at(0, 1.84, -0.02).paint(STONE)
        m.ball(0.14).at(0, 1.82, -0.24).paint(STONE)

    def reach(side, up=0.0, out=0.34):
        """An arm held before the body, and where its hand is."""
        x = side * 0.32
        m.box(0.13, 0.34, 0.15).at(x, 1.08 + up * 0.3, 0.02).paint(STONE)
        m.box(0.12, 0.12, out + 0.1).at(x, 1.04 + up, out / 2 + 0.02).paint(STONE)
        return x, 1.06 + up, out + 0.06

    if v == 0:
        x, y, z = reach(1, 0.2, 0.42)
        m.box(0.05, 0.12, 0.05).at(x, y - 0.12, z).paint("bronze")
        m.box(0.26, 0.06, 0.26).at(x, y - 0.18, z).paint("bronze")
        m.box(0.2, 0.28, 0.2).at(x, y - 0.46, z).paint("lampYellow").use("lamp")
        m.box(0.26, 0.06, 0.26).at(x, y - 0.5, z).paint("bronze")
        reach(-1, -0.1, 0.12)
    elif v == 1:
        x, y, z = reach(1, 0.1, 0.36)
        m.box(0.05, 1.3, 0.05).at(x, y - 0.3, z).paint("bronze")
        m.cone(0.13, 0.24, 7).at(x, y + 0.92, z).paint("bronze")
        reach(-1, 0, 0.2)
    elif v == 2:
        x, y, z = reach(1, 0.24, 0.2)
        m.box(0.05, 1.2, 0.05).at(x * 0.6, y - 0.1, z).paint(SHADE)
        m.cylinder(0.74, 0.3, 8, top=0.08).at(x * 0.6, y + 0.96, z - 0.1).paint(STONE)
        reach(-1, -0.1, 0.16)
    elif v == 3:
        for side in (-1, 1):
            reach(side, 0.06, 0.3)
            m.box(0.26, 0.05, 0.34).tilt(z=side * 16).at(side * 0.15, 1.2, 0.42).paint(PALE)
    elif v == 4:
        reach(-1, 0.06, 0.3)
        reach(1, 0.2, 0.3)
        m.box(0.1, 1.2, 0.1).at(-0.3, 0.5, 0.42).paint(PALE)
        m.box(0.76, 0.1, 0.1).tilt(z=24).at(0.04, 1.5, 0.42).paint(PALE)
        m.box(0.62, 0.1, 0.1).at(0.0, 0.5, 0.42).paint(PALE)
        for i in range(4):
            m.box(0.03, 0.8 + i * 0.08, 0.03).at(-0.16 + i * 0.13, 0.58, 0.42).paint(SHADE)
    elif v == 5:
        x, y, z = reach(1, 0, 0.3)
        m.cylinder(0.2, 0.24, 8, top=0.26).at(x, y - 0.32, z).paint(SHADE)
        for a, b in ((-0.1, 0.04), (0.1, 0.02), (0, -0.1)):
            m.ball(0.09).at(x + a, y - 0.04, z + b).paint(PALE)
        reach(-1, 0, 0.14)
    elif v == 6:
        x, y, z = reach(-1, 0.3, 0.3)
        m.cylinder(0.2, 0.04, 9).tilt(x=90).at(x, y + 0.24, z).paint("glassPale")
        m.box(0.05, 0.22, 0.05).at(x, y - 0.06, z).paint(SHADE)
        reach(1, -0.1, 0.16)
    elif v == 7:
        for side in (-1, 1):
            reach(side, -0.06, 0.26)
        m.box(0.42, 0.24, 0.22).at(0, 1.06, 0.34).paint(PALE)
        m.box(0.2, 0.2, 0.18).at(0.2, 1.24, 0.38).paint(PALE)
        for a in (0.14, 0.26):
            m.pyramid(0.07, 0.09, 0.06).at(a, 1.43, 0.38).paint(PALE)
        m.box(0.06, 0.36, 0.06).at(-0.24, 0.8, 0.36).paint(PALE)
    elif v == 8:
        x, y, z = reach(1, 0.08, 0.3)
        m.box(0.05, 1.7, 0.05).at(x, 0.06, z).paint(SHADE)
        m.box(0.44, 0.06, 0.06).at(x, 0.08, z).paint(SHADE)
        for i in range(4):
            m.box(0.04, 0.1, 0.04).at(x - 0.17 + i * 0.113, 0.0, z).paint(SHADE)
        reach(-1, 0, 0.12)
    elif v == 9:
        for side in (-1, 1):
            reach(side, 0.02, 0.3)
        m.cylinder(0.3, 0.05, 9).at(0, 1.14, 0.44).paint(SHADE)
        m.cylinder(0.24, 0.2, 9).at(0, 1.18, 0.44).paint(PALE)
        m.cylinder(0.14, 0.14, 8).at(0, 1.38, 0.44).paint(STONE)
        m.ball(0.06).at(0, 1.54, 0.44).paint(PALE)
    elif v == 10:
        for side in (-1, 1):
            reach(side, 0.04, 0.28)
        m.box(0.5, 0.12, 0.2).at(0, 1.18, 0.42).paint(SHADE)
        m.box(0.04, 0.5, 0.04).at(0, 1.28, 0.42).paint(SHADE)
        m.box(0.3, 0.32, 0.03).at(0.02, 1.38, 0.44).paint(PALE)
    else:
        x, y, z = reach(1, 0.16, 0.5)
        m.box(0.16, 0.05, 0.16).at(x, y, z + 0.06).paint(PALE)
        reach(-1, -0.12, 0.1)


@here("unmoved-eye", sits="free")
def unmoved_eye(m, v):
    """The eye over a statue that somebody looks at, cut from flat pieces, facing +z."""
    rows = ("..xxxxx..", ".x.....x.", "x..ooo..x", "x..ooo..x", ".x.....x.", "..xxxxx..")
    size = 0.085
    for j, row in enumerate(rows):
        # Each run of one colour is one piece.
        i = 0
        while i < len(row):
            run = len(row[i:]) - len(row[i:].lstrip(row[i]))
            is_white = row[i] == "." and 0 < i and i + run < len(row)
            if row[i] != "." or is_white:
                colour = {"x": "inkIndigo", "o": "paintBlue", ".": "moonWhite"}[row[i]]
                x, y = (i + run / 2 - 4.5) * size, (len(rows) / 2 - j) * size
                m.box(run * size, size, 0.05).at(x, y, 0).paint(colour).use("window")
            i += run


# --- Its people --------------------------------------------------------------------------


@townsperson("rosamund-box")
def rosamund_box(m, v):
    """Rosamund Box: tall and straight, a green apron with six pockets, gloves to the elbow, and shears held like a sceptre."""
    legs(m, "clothGrey", "clothGreen", leg=0.18)
    body(m, "wall", width=0.48, depth=0.3, belt="bootLeather")
    m.box(0.42, 0.72, 0.03).at(0, 0.34, 0.19).paint("pine")
    m.box(0.52, 0.34, 0.36).at(0, 0.42, 0).paint("pine")
    for x in (-0.12, 0.12):
        m.box(0.14, 0.14, 0.03).at(x, 0.62, 0.21).paint("pineDark")
        m.box(0.06, 0.4, 0.02).at(x, 0.98, 0.16).paint("pine")
    arm(m, -1, "wall", "bootLeatherLight", width=0.48, forward=10, bend=24)
    hand = arm(m, 1, "wall", "bootLeatherLight", width=0.48, forward=30, bend=70)
    with hand:
        m.box(0.05, 0.6, 0.06).at(0.03, -0.3, 0.06).paint("iron")
        m.box(0.05, 0.6, 0.06).tilt(z=10).at(-0.04, -0.3, 0.06).paint("iron")
        m.box(0.16, 0.12, 0.08).at(0, -0.42, 0.06).paint("paintRed")


@head_of("rosamund-box")
def rosamund_box_head(m, v):
    skull(m, "skinLight")
    eyes(m, height=0.1)
    hair_cap(m, "hairDark", height=0.13, back=0.3)
    m.cylinder(0.44, 0.05, 11).at(0, 0.42, 0).paint("wheat")
    m.cylinder(0.24, 0.2, 10, top=0.2).at(0, 0.45, 0).paint("wheat")
    m.cylinder(0.25, 0.06, 10).at(0, 0.46, 0).paint("pine")
    m.box(0.14, 0.03, 0.03).at(0, 0.1, FRONT).paint("skinMid")
    m.box(0.3, 0.03, 0.03).at(0, 0.38, FRONT).paint("hairDark")


@townsperson("edgar-nodd")
def edgar_nodd(m, v):
    """Edgar Nodd: a long dark coat, a scarf wound three times, a lantern that he keeps turned to the wall."""
    legs(m, "clothNavy", "bootLeatherDark", leg=0.18)
    body(m, "inkIndigo", width=0.52, depth=0.34, belt="bootLeatherDark")
    m.box(0.56, 0.4, 0.38).at(0, 0.36, 0).paint("inkIndigo")
    for y in (0.82, 1.0):
        for x in (-0.09, 0.09):
            m.box(0.06, 0.06, 0.03).at(x, y, 0.18).paint("brass")
    for i, y in enumerate((1.1, 1.18, 1.26)):
        m.box(0.42 - i * 0.03, 0.09, 0.4 - i * 0.03).at(0, y, 0.01).paint("clothMustard" if i % 2 else "parasolRed")
    m.box(0.12, 0.42, 0.05).at(0.12, 0.74, 0.2).paint("parasolRed")
    arm(m, -1, "inkIndigo", "skinDark", width=0.52, forward=8, bend=16)
    hand = arm(m, 1, "inkIndigo", "skinDark", width=0.52, forward=22, bend=30)
    with hand:
        m.box(0.2, 0.05, 0.2).at(0, -0.36, 0.04).paint("iron")
        m.box(0.16, 0.22, 0.16).at(0, -0.58, 0.04).paint("lantern").use("lamp")
        m.box(0.2, 0.05, 0.2).at(0, -0.62, 0.04).paint("iron")


@head_of("edgar-nodd")
def edgar_nodd_head(m, v):
    skull(m, "skinDark")
    eyes(m, height=0.05)
    beard(m, "hairGrey", 0.14)
    hair_cap(m, "hairGrey", height=0.08, back=0.3)
    m.box(0.36, 0.08, 0.06).at(0, 0.13, FRONT + 0.01).paint("hairGrey")
    m.cylinder(0.27, 0.18, 9, top=0.22).at(0, 0.42, 0).paint("clothNavy")
    m.box(0.3, 0.04, 0.16).at(0, 0.42, 0.27).paint("bootLeatherDark")
