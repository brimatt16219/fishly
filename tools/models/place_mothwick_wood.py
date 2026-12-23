"""
Mothwick Wood (task 4.3): pale birches with paper lamps hung among them, two
dark pools, and the moths that come to the lamps by night.

Its outlines are game data in packages/content/src/places/mothwick-wood.json,
round the place's own middle, and what stands where is in mothwick-wood.ts
beside it. Boats land on the +z side. The ground is two halves that meet along
a seam through both pools, so that the pools are cut into it.
"""

import json
import math
import os

from kit import grow, model

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "mothwick-wood.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-mothwick-wood"
SAND_TOP = 0.5
LAWN = 0.95
# In the order of the moths in moths.ts: the wing, its rim, its eye spot, the fur.
MOTHS = (
    ("paintWhite", "ivoryDark", "lampPaper", "ivoryLight"),
    ("sunGold", "crateDark", "sparkWhite", "wallYellow"),
    ("mothFern", "clothGreen", "birchLeafPale", "paintWhite"),
    ("mothDusk", "clothPurple", "lampSky", "coralLavender"),
    ("mothCinder", "hairDark", "windowLit", "roofDark"),
)


def _points(corners):
    return [tuple(corner) for corner in corners]


@model("isle-mothwick-wood", GROUP, sits="water")
def isle_mothwick_wood(m, v):
    sand = m.uneven(_points(SHAPE["land"]["sand"]), 2.6, 0.25)
    m.land(sand, SAND_TOP, -1.1, 2.2).paint("ivoryCool")
    m.land(grow(sand, 2.0), -1.1, -2.6, 4.5).paint("seabed")
    m.land(grow(sand, 8.0), -2.6, -6.5, 9).paint("seabedDeep")


@model("isle-mothwick-wood-green", GROUP, sits="water")
def isle_mothwick_wood_green(m, v):
    for half in ("north", "south"):
        m.land(_points(SHAPE["ground"][half]), LAWN, -0.2, 0.0).paint("mossBlue")
    # Darker moss where the trees stand thickest, and paler where light gets in.
    for x, z, rx, rz, colour in (
        (-14, -9, 5.5, 4.2, "mossBlueDark"), (-3, -14.6, 7, 3.0, "mossBlueDark"), (15, 7, 4.6, 5, "mossBlueDark"),
        (-14, 9, 4.6, 4, "mossBlueDark"),
    ):
        outline = [(x + rx * math.cos(i / 9 * math.tau) * m.between(0.85, 1.1), z + rz * math.sin(i / 9 * math.tau) * m.between(0.85, 1.1)) for i in range(9)]
        m.land(outline, LAWN + 0.012, LAWN - 0.1, 0).paint(colour)


@model("isle-mothwick-wood-pools", GROUP, sits="water")
def isle_mothwick_wood_pools(m, v):
    """The beds in bands of depth, dark at the middle. The page draws the light on the water."""
    for pool, bands in ((SHAPE["pools"]["big"], 5), (SHAPE["pools"]["small"], 4)):
        outline = _points(pool)
        for i, colour in enumerate(("peat", "emberDeep", "poolDeep", "deepWater", "deepWater")[:bands]):
            m.land(grow(outline, 0.02 - i * 0.62), 0.55 + i * 0.012, -0.2, 0).paint(colour)
        for i, (x, z) in enumerate(outline):
            if i % 3 == 0:
                m.rock(m.between(0.22, 0.42)).scale(1.2, 0.8, 1).at(x, 0.8, z).paint(m.pick(("fenStone", "rockLight", "fenStoneTop")))


# --- Trees and what grows -------------------------------------------------------


def _trunk(m, height, radius, lean, bend):
    """A white trunk with black bark-marks all the way up. Returns where its top is."""
    points = [(0, 0), (bend * 0.5, 0.3), (bend, 0.65), (lean, 1.0)]
    sides = 6
    rings = []
    for x, t in points:
        r = radius * (1 - 0.5 * t)
        rings.append([(x + r * math.cos((i + 0.5) / sides * math.tau), t * height, r * math.sin((i + 0.5) / sides * math.tau)) for i in range(sides)])
    m.loft(rings).paint("birchBark")
    for i in range(7):
        t = (i + 0.6) / 7.6
        x = bend * min(1, t / 0.65) if t < 0.65 else bend + (lean - bend) * (t - 0.65) / 0.35
        r = radius * (1 - 0.5 * t)
        a = i * 2.3 + 0.6
        m.box(r * 1.25, 0.08, 0.05).turn(90 - math.degrees(a)).at(x + math.cos(a) * r * 0.86, t * height, math.sin(a) * r * 0.86).paint("hairDark")
    # Black feet.
    m.cylinder(radius * 1.25, 0.16, 6, top=radius * 0.88).paint("clothGrey")
    return lean, height


@model("birch", GROUP, variants=4)
def birch(m, v):
    height, lean, bend = ((5.6, 0.4, 0.15), (6.4, -0.35, 0.2), (5.0, 0.2, -0.3), (7.0, 0.1, -0.12))[v]
    x, y = _trunk(m, height, 0.2, lean, bend)
    leaves = (
        ((0.1, -0.9, 0.2, 0.62), (0.55, -0.4, -0.2, 0.55), (-0.5, -0.25, 0.1, 0.58), (0.05, 0.35, 0, 0.6)),
        ((0.5, -1.2, 0.1, 0.5), (-0.45, -0.8, 0.2, 0.6), (0.3, -0.2, -0.1, 0.62), (0, 0.45, 0.1, 0.5)),
        ((-0.4, -0.7, 0, 0.6), (0.4, -0.5, 0.25, 0.55), (0, 0.15, 0, 0.62)),
        ((0.45, -1.6, 0.1, 0.48), (-0.5, -1.0, 0, 0.58), (0.4, -0.5, 0.1, 0.6), (-0.1, 0.1, 0, 0.62), (0.05, 0.75, 0, 0.42)),
    )[v]
    for i, (dx, dy, dz, r) in enumerate(leaves):
        m.ball(r).scale(1.15, 0.8, 1.1).turn(i * 50).at(x + dx, y + dy - r * 0.8, dz).paint(
            ("birchLeaf", "birchLeafPale", "birchLeaf", "leavesLight")[(i + v) % 4]
        ).use("leaves")
    # A thin branch or two showing under the leaves.
    for side, t in ((1, 0.62), (-1, 0.72)):
        m.box(0.07, 0.75, 0.07).tilt(z=-side * 52).at(bend + side * 0.05, height * t, 0).paint("clothGrey")


@model("birch-round", GROUP, variants=3)
def birch_round(m, v):
    """A slice of birch set into the moss: the paths here are made of them."""
    radius = (0.46, 0.38, 0.52)[v]
    m.cylinder(radius, 0.07, 9).at(0, -0.02, 0).paint("clothGrey")
    m.cylinder(radius * 0.92, 0.07, 9).at(0, -0.01, 0).paint("birchBark")
    m.cylinder(radius * 0.55, 0.07, 8).at(0.02, 0.0, 0.01).paint("ivoryDark")
    m.cylinder(radius * 0.25, 0.07, 6).at(0.03, 0.008, 0.02).paint("woodPale")


@model("birch-log", GROUP)
def birch_log(m, v):
    m.cylinder(0.26, 2.4, 7).tilt(z=90).at(1.2, 0.22, 0).paint("birchBark")
    for x in (-0.8, -0.2, 0.35, 0.9):
        m.box(0.09, 0.3, 0.22).at(x, 0.34, 0.12).turn(20).paint("hairDark")
    m.cylinder(0.22, 0.03, 7).tilt(z=90).at(1.24, 0.22, 0).paint("woodPale")
    m.box(0.8, 0.1, 0.36).at(-0.5, 0.42, -0.05).paint("mossBlueDark")
    for x, z in ((0.35, 0.18), (0.6, 0.16), (0.48, 0.28)):
        m.cylinder(0.035, 0.16, 5).at(x, 0.3, z).paint("ivoryLight")
        m.cone(0.1, 0.09, 6).at(x, 0.44, z).paint("reedGlow").use("glow")


@model("wood-fern", GROUP, variants=3)
def wood_fern(m, v):
    count = (7, 6, 8)[v]
    for i in range(count):
        a = 360 / count * i + v * 17
        with m.group() as frond:
            m.loft([[(-0.05, 0, 0), (0.05, 0, 0), (0.05, 0.03, 0), (-0.05, 0.03, 0)],
                    [(-0.15, 0.3, 0.3), (0.15, 0.3, 0.3), (0.15, 0.33, 0.3), (-0.15, 0.33, 0.3)],
                    [(-0.02, 0.24, 0.75), (0.02, 0.24, 0.75), (0.02, 0.27, 0.75), (-0.02, 0.27, 0.75)]]).paint(
                ("leavesLight", "leaves", "mothFern")[(i + v) % 3]).use("leaves")
        frond.turn(a).scale((1.0, 0.8, 1.15)[v])


@model("lamp-cap", GROUP, variants=3)
def lamp_cap(m, v):
    """Mushrooms that have learned from the lamps."""
    spots = (((0, 0, 0.3), (0.22, 0.1, 0.18), (-0.16, 0.2, 0.22)), ((0, 0, 0.24), (0.18, -0.12, 0.3)), ((0, 0, 0.4), (0.2, 0.12, 0.2), (-0.22, 0.05, 0.16), (0.05, -0.2, 0.22)))[v]
    for x, z, h in spots:
        m.cylinder(0.04, h, 5).at(x, 0, z).paint("ivoryLight")
        m.lathe([(0.13, 0), (0.1, 0.07), (0, 0.11)], 7).at(x, h - 0.01, z).paint(("reedGlow", "lampRose", "lampSky")[v]).use("glow")


@model("pool-lily", GROUP, variants=3, sits="water")
def pool_lily(m, v):
    for x, z, r in (((0, 0, 0.42), (0.7, 0.3, 0.3)), ((0, 0, 0.36), (-0.55, 0.4, 0.4), (0.3, 0.75, 0.26)), ((0, 0, 0.46),))[v]:
        m.land([(x + r * math.cos(i / 8 * math.tau), z + r * math.sin(i / 8 * math.tau)) for i in range(7)] + [(x, z)], 0.03, -0.03, 0).paint(
            ("leaves", "clothGreen")[int(r * 100) % 2])
    if v == 2:
        for i in range(5):
            m.box(0.13, 0.16, 0.05).tilt(x=28).turn(i * 72).at(math.sin(math.radians(i * 72)) * 0.09, 0.04, math.cos(math.radians(i * 72)) * 0.09).paint("lampRose")


# --- Lamps ----------------------------------------------------------------------


def _globe(m, x, y, z, r, colour, light=True):
    """A paper globe with its ribs, a dark cap and a tail of red paper."""
    m.lathe([(r * 0.45, 0), (r * 0.9, r * 0.4), (r, r * 0.95), (r * 0.9, r * 1.5), (r * 0.45, r * 1.9)], 9).at(x, y, z).paint(colour).use("lamp")
    m.cylinder(r * 0.46, 0.06, 7).at(x, y + r * 1.88, z).paint("hairDark")
    m.cylinder(r * 0.46, 0.05, 7).at(x, y - 0.03, z).paint("hairDark")
    m.box(0.07, 0.22, 0.03).at(x, y - 0.24, z).paint("canvasRed")
    if light:
        m.light(x, y + r, z)


@model("wood-lamp", GROUP, variants=3)
def wood_lamp(m, v):
    """What the moths come to: a tall birch pole with a big paper lamp hung out from it."""
    m.cylinder(0.09, 2.9, 6, top=0.07).paint("birchBark")
    for y in (0.5, 1.1, 1.75, 2.35):
        m.box(0.13, 0.07, 0.13).at(0.02, y, 0.03).paint("hairDark")
    m.box(0.8, 0.08, 0.08).at(0.3, 2.78, 0).paint("clothGrey")
    m.box(0.03, 0.22, 0.03).at(0.62, 2.58, 0).paint("rope")
    _globe(m, 0.62, 1.86, 0, 0.36, ("lampPaper", "lampRose", "lantern")[v])


@model("small-lamp", GROUP, variants=3, sits="air")
def small_lamp(m, v):
    """A string of three small lamps from tree to tree, along x."""
    for x, y in ((-2.4, 3.35), (-0.8, 3.2), (0.8, 3.35)):
        m.box(1.66, 0.05, 0.05).at(x + 0.8, y, 0).tilt(z=(-10.5 if x == -2.4 else 0 if x == -0.8 else 10.5)).paint("rope")
    for i, (x, y) in enumerate(((-1.5, 3.25), (0, 3.15), (1.5, 3.25))):
        _globe(m, x, y - 0.36, 0, 0.19, ("lampPaper", "lampSky", "lampRose")[(i + v) % 3], i == 1)


@model("float-lamp", GROUP, variants=2, sits="water")
def float_lamp(m, v):
    """A folded lamp set out on the water."""
    m.box(0.62, 0.07, 0.62).at(0, -0.02, 0).turn(20).paint("hairDark")
    m.pyramid(0.52, 0.1, 0.52).at(0, 0.04, 0).turn(20).paint("canvasRed")
    m.box(0.36, 0.38, 0.36).at(0, 0.06, 0).turn(20).paint(("lampPaper", "lampRose")[v]).use("lamp")
    m.light(0, 0.4, 0)


@model("dark-lamp", GROUP, variants=2)
def dark_lamp(m, v):
    """The one that nobody lights: grey paper, a tear in it, webs. In its second version somebody has."""
    if v:
        # Laid over the other: new paper round the old, and what has come up at its foot.
        _globe(m, 0.2, 0.98, 0, 0.37, "lampSky")
        for i in range(7):
            a = i / 7 * math.tau
            m.cylinder(0.035, 0.2, 5).at(math.cos(a) * 0.6, 0, math.sin(a) * 0.6).paint("ivoryLight")
            m.cone(0.11, 0.1, 7).at(math.cos(a) * 0.6, 0.18, math.sin(a) * 0.6).paint("lampSky").use("glow")
    else:
        m.cylinder(0.09, 1.9, 6, top=0.07).tilt(z=9).paint("ivoryShade")
        m.box(0.6, 0.07, 0.07).at(0.0, 1.86, 0).paint("clothGrey")
        m.lathe([(0.15, 0), (0.29, 0.13), (0.32, 0.3), (0.29, 0.48), (0.15, 0.6)], 9).at(0.2, 1.05, 0).paint("ivoryShade")
        m.box(0.15, 0.3, 0.1).at(0.36, 1.2, 0.2).turn(35).paint("hairDark")
        m.box(0.5, 0.03, 0.03).tilt(z=38).at(-0.1, 1.5, 0.05).paint("paintWhite")


# --- The keeper's ----------------------------------------------------------------


@model("moth-house", GROUP)
def moth_house(m, v):
    """The keeper's house: a lamp as big as a room, on a drum of birch logs, its paper walls lit from inside."""
    sides = 8
    ring = lambda r, y: [(r * math.cos((i + 0.5) / sides * math.tau), y, r * math.sin((i + 0.5) / sides * math.tau)) for i in range(sides)]
    m.loft([ring(2.65, 0), ring(2.65, 0.45)]).paint("fenStone")
    m.loft([ring(2.75, 0.42), ring(2.75, 0.55)]).paint("birchBark")
    # The paper, bellied like a lamp.
    m.loft([ring(2.3, 0.5), ring(2.5, 1.2), ring(2.5, 2.0), ring(2.25, 2.7)]).paint("lampPaper").use("window")
    # Its ribs and the rings that hold them.
    for i in range(sides):
        a = (i + 0.5) / sides * math.tau
        rib = [(r * math.cos(a), y, r * math.sin(a)) for r, y in ((2.36, 0.5), (2.56, 1.6), (2.3, 2.7))]
        m.loft([[(x - 0.07, y, z - 0.07), (x + 0.07, y, z - 0.07), (x + 0.07, y, z + 0.07), (x - 0.07, y, z + 0.07)]
                for x, y, z in rib]).paint("hairDark")
    for r, y in ((2.62, 1.56), (2.42, 2.66)):
        m.loft([ring(r, y), ring(r, y + 0.09)]).paint("hairDark")
    # The roof: four moth wings of bark laid over each other, and a chimney of tin.
    for i, (r, y, colour) in enumerate(((3.25, 2.7, "clothPurple"), (2.5, 3.2, "mothDusk"), (1.65, 3.72, "clothPurple"), (0.8, 4.2, "mothDusk"))):
        m.loft([ring(r, y), ring(r * 0.62, y + 0.62)]).turn(22.5 * (i % 2)).paint(colour)
    m.ball(0.24).at(0, 4.75, 0).paint("lampRose").use("lamp")
    # The door, round-topped, with a moth on it.
    m.box(1.25, 1.85, 0.3).at(0, 0.45, 2.3).paint("clothNavy")
    m.box(1.0, 1.65, 0.3).at(0, 0.47, 2.36).paint("door")
    for side in (-1, 1):
        m.pyramid(0.3, 0.34, 0.06).tilt(z=side * 58).at(side * 0.05, 1.45, 2.55).paint("sunGold")
    m.box(1.6, 0.2, 0.7).at(0, 0, 2.75).paint("fenStoneTop")
    m.box(1.5, 0.24, 0.3).at(0, 0.2, 2.62).paint("fenStoneTop")
    m.box(0.3, 0.42, 0.3).at(1.4, 1.6, 2.75).paint("lampRose").use("lamp")
    m.light(1.4, 1.8, 2.9)
    m.box(0.5, 0.06, 0.06).at(1.25, 2.06, 2.6).turn(40).paint("hairDark")


@model("jar-shelf", GROUP)
def jar_shelf(m, v):
    """Shelves of jars, each with a little light in it that is not a candle."""
    for x in (-0.95, 0.95):
        m.box(0.1, 1.55, 0.45).at(x, 0, 0).paint("plankDark")
    for y in (0.2, 0.75, 1.3):
        m.box(2.0, 0.08, 0.5).at(0, y, 0).paint("woodPale")
    m.light(0, 1.0, 0.24)
    for i, (x, y) in enumerate(((-0.68, 0.28), (-0.2, 0.28), (0.35, 0.28), (0.72, 0.28), (-0.6, 0.83), (-0.1, 0.83), (0.5, 0.83), (-0.35, 1.38), (0.3, 1.38))):
        m.cylinder(0.13, 0.26, 7).at(x, y, 0.04).paint(MOTHS[i % 5][0] if i % 5 != 4 else "windowLit").use("lamp")
        m.cylinder(0.11, 0.06, 7).at(x, y + 0.26, 0.04).paint("crateDark")


@model("net-stand", GROUP)
def net_stand(m, v):
    """Hand nets leaning in a barrel, for whoever asks."""
    m.lathe([(0.3, 0), (0.38, 0.3), (0.32, 0.62)], 8).paint("birchBark")
    for y in (0.12, 0.45):
        m.cylinder(0.385, 0.06, 8).at(0, y, 0).paint("hairDark")
    for i, (tx, tz, colour) in enumerate(((10, 8, "canvasRed"), (-9, 14, "clothTeal"), (4, -15, "sunGold"))):
        with m.group() as net:
            m.box(0.06, 1.5, 0.06).paint("woodPale")
            m.cylinder(0.25, 0.05, 9).tilt(x=90).at(0, 1.72, 0).paint(colour)
            m.cylinder(0.2, 0.07, 9).tilt(x=90).at(0, 1.72, -0.01).paint("paintWhite")
        net.tilt(x=tx, z=tz).at(tz * 0.008, 0.2, tx * 0.008)


@model("cocoons", GROUP, variants=2)
def cocoons(m, v):
    """A bent bough by the path with things asleep on it."""
    height = 2.5
    for (x0, y0), (x1, y1) in (((0, 0), (0.1, 1.5)), ((0.1, 1.5), (0.55, 2.35)), ((0.55, 2.35), (1.5, height))):
        long = math.hypot(x1 - x0, y1 - y0)
        m.box(0.11, long + 0.05, 0.11).tilt(z=-math.degrees(math.atan2(x1 - x0, y1 - y0))).at(x0, y0, 0).paint("clothGrey")
    for i, x in enumerate((0.75, 1.05, 1.36)[: 3 - v]):
        long = (0.5, 0.66, 0.42)[i]
        m.box(0.025, 0.2, 0.025).at(x, 2.22, 0).paint("rope")
        m.lathe([(0.03, 0), (0.13, long * 0.35), (0.11, long * 0.75), (0.03, long)], 7).at(x, 2.24 - long, 0).paint(
            ("ivoryLight", "lampRose", "birchLeafPale")[i])


# --- Moths and the net --------------------------------------------------------------


@model("moth-body", GROUP, variants=5, sits="joint")
def moth_body(m, v):
    """Its head to +z. The wings are models of their own, hinged at its sides."""
    wing, rim, eye, fur = MOTHS[v]
    m.ball(0.11).scale(0.9, 0.85, 1.25).at(0, -0.1, 0.04).paint(fur)
    m.ball(0.085).scale(0.85, 0.8, 1.9).at(0, -0.08, -0.2).paint(rim)
    m.ball(0.075).at(0, -0.06, 0.19).paint(fur)
    for side in (-1, 1):
        m.box(0.035, 0.035, 0.2).turn(side * 32).tilt(x=-28).at(side * 0.09, 0.07, 0.3).paint(rim)
        m.box(0.04, 0.04, 0.04).at(side * 0.05, 0.02, 0.25).paint("eye")


@model("moth-wing", GROUP, variants=5, sits="joint")
def moth_wing(m, v):
    """The left pair of wings, +x, hinged along z at the origin. The right pair is its mirror image."""
    wing, rim, eye, fur = MOTHS[v]
    flat = lambda corners, low, high, colour: m.loft([[(x, low, z) for x, z in corners], [(x, high, z) for x, z in corners]]).paint(colour)
    fore = [(0.02, 0.12), (0.3, 0.34), (0.58, 0.3), (0.5, 0.05), (0.24, -0.06), (0.02, -0.02)]
    hind = [(0.02, 0.0), (0.3, -0.04), (0.44, -0.2), (0.32, -0.42), (0.14, -0.3), (0.02, -0.12)]
    if v == 2:
        # The fern moth's have tails.
        hind = [(0.02, 0.0), (0.3, -0.04), (0.42, -0.2), (0.36, -0.36), (0.44, -0.66), (0.26, -0.44), (0.12, -0.28), (0.02, -0.12)]
    flat(hind, -0.02, 0.0, rim)
    # The middle of each wing keeps its colour in the dark.
    flat([(x * 0.84 + 0.01, z * 0.84) for x, z in hind], -0.024, 0.006, wing).use("flame")
    flat(fore, 0.0, 0.022, rim)
    flat([(x * 0.87 + 0.02, z * 0.8 + 0.02) for x, z in fore], -0.004, 0.028, wing).use("flame")
    m.box(0.12, 0.012, 0.12).at(0.36, 0.026, 0.15).paint(rim)
    m.box(0.065, 0.014, 0.065).at(0.36, 0.028, 0.15).paint(eye)
    m.box(0.08, 0.012, 0.08).at(0.26, 0.004, -0.2).paint(eye)


@model("hand-net", GROUP, sits="joint")
def hand_net(m, v):
    """The keeper's net, held as a rod is: its origin is the hand and it reaches along +z."""
    m.cylinder(0.04, 0.8, 5).tilt(x=90).at(0, 0, -0.15).paint("woodPale")
    m.cylinder(0.05, 0.2, 5).tilt(x=90).at(0, 0, -0.12).paint("canvasRed")
    # The hoop, upright across the way it is swung, and the bag behind it.
    for i in range(9):
        a, b = i / 9 * math.tau, (i + 1) / 9 * math.tau
        x0, z0, x1, z1 = 0.27 * math.cos(a), 0.27 * math.sin(a), 0.27 * math.cos(b), 0.27 * math.sin(b)
        m.loft([[(x0, -0.03, z0 + 0.88), (x0, 0.03, z0 + 0.88), (x0 * 1.14, 0.03, z0 * 1.14 + 0.88), (x0 * 1.14, -0.03, z0 * 1.14 + 0.88)],
                [(x1, -0.03, z1 + 0.88), (x1, 0.03, z1 + 0.88), (x1 * 1.14, 0.03, z1 * 1.14 + 0.88), (x1 * 1.14, -0.03, z1 * 1.14 + 0.88)]]).paint("canvasRed")
    ring = lambda r, y, dz: [(r * math.cos(i / 8 * math.tau), y, 0.88 + dz + r * math.sin(i / 8 * math.tau)) for i in range(8)]
    m.loft([ring(0.26, -0.01, 0), ring(0.2, -0.24, -0.04), ring(0.07, -0.46, -0.12)]).paint("paintWhite")
