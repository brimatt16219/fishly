"""
Long Legs (task 4.3): a village of planks on tall crossed stilts, out where
nobody could build and somebody did. No ground at all: everything stands on
decks at two heights, and its houses are roofed with the hulls of old boats.

The decks are game data in packages/content/src/places/longLegs.json, round
the place's own middle, and what stands where is in longLegs.ts beside it.
Boats land on the +z side. A deck's origin is the middle of its top; its
stilts are models of their own, so that a deck covers no more than its planks.
"""

import json
import math
import os

from kit import grow, model

_MAP = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "longLegs.json",
)
with open(_MAP, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-long-legs"
MAIN, UPPER = SHAPE["main"], SHAPE["upper"]
#: What blooms in its boxes, as all over the city.
ROSES = ("coralPink", "leavesLight", "blossomLight")


def _ellipse(cx, cz, rx, rz, sides=16):
    return [
        (cx + rx * math.cos(i / sides * math.tau), cz + rz * math.sin(i / sides * math.tau))
        for i in range(sides)
    ]


@model("isle-long-legs", GROUP, sits="water")
def isle_long_legs(m, v):
    """The shoal it stands on: two bars of pale sand under the water, and weed between."""
    m.land(m.uneven(_ellipse(1, 3, 27, 20), 4, 0.9), -1.5, -3.2, 4.5).paint("seabed")
    m.land(m.uneven(_ellipse(0, 2, 34, 27), 5, 1.0), -3.2, -6.5, 9).paint("seabedDeep")
    m.land(m.uneven(_ellipse(-13, 13, 9, 5), 3, 0.5), -0.75, -1.6, 1.8).paint("lagoonSand")
    m.land(m.uneven(_ellipse(13, 11, 8, 4.4), 3, 0.5), -0.75, -1.6, 1.8).paint("lagoonSand")
    m.land(m.uneven(_ellipse(1, 20, 7, 3.4), 3, 0.4), -0.85, -1.6, 1.8).paint("sand")
    for i in range(16):
        a = i * 2.4
        x, z = 3 + math.cos(a) * (8 + i), 3 + math.sin(a) * (6 + i * 0.8)
        m.land(_ellipse(x, z, m.between(0.8, 1.7), m.between(0.5, 1.0), 7), -1.38, -1.7, 0.2).paint("fenMoss")
    for x, z, r in ((-20, 19, 1.0), (21, 14, 1.2), (24, -6, 0.8), (-24, -3, 1.1)):
        m.rock(r).at(x, -r * 0.62, z).paint(m.pick(("rock", "rockDark")))
    # What has gone over the side in a hundred years.
    for x, z in ((-11, 15), (11, 13), (4, 21), (-5, 18)):
        m.box(1.0, 0.5, 0.7).turn(m.between(0, 90)).at(x, -0.9, z).paint("crateDark")


# --- Decks ----------------------------------------------------------------------

PLANKS = ("plank", "plank", "crateDark", "plankDark", "plank", "crate", "plank")


def _deck(m, width, depth, seed):
    """Planks running along x, each a little off from the next, on two beams."""
    rows = max(3, round(depth / 0.62))
    step = depth / rows
    for i in range(rows):
        z = -depth / 2 + (i + 0.5) * step
        # Joints staggered from row to row.
        cut = (0.3, 0.62, 0.45, 0.75)[(i + seed) % 4] * width - width / 2
        for a, b in ((-width / 2, cut), (cut, width / 2)):
            m.box(b - a - 0.05, 0.13, step - 0.05).at((a + b) / 2, -0.13, z).paint(
                PLANKS[(i * 5 + seed + (1 if a > -width / 2 else 0)) % len(PLANKS)]
            )
    for x in (-width / 2 + 0.25, width / 2 - 0.25):
        m.box(0.5, 0.3, depth).at(x, -0.44, 0).paint("post")
    for z in (-depth / 2 + 0.2, depth / 2 - 0.2):
        m.box(width, 0.26, 0.4).at(0, -0.4, z).paint("trunk")


def _register(name, seed):
    spec = SHAPE["decks"][name]

    @model("legs-deck-" + name, GROUP)
    def build(m, v):
        _deck(m, spec["width"], spec["depth"], seed)

    return build


for _seed, _name in enumerate(SHAPE["decks"]):
    _register(_name, _seed)


@model("legs-stilts", GROUP, variants=4, sits="water")
def legs_stilts(m, v):
    """
    A pair of crossed poles 3 m apart at the foot, holding up a beam: versions 0
    and 1 for the lower decks, 2 and 3 for the upper.
    """
    top = (MAIN if v < 2 else UPPER) - 0.42
    foot = -2.4
    height = top - foot
    lean = math.degrees(math.atan2(2.3, height))
    long = math.hypot(2.3, height) + 0.25
    for side in (-1, 1):
        with m.group() as pole:
            m.cylinder(0.17, long, 6, top=0.13).paint("trunk" if side < 0 else "post")
            # Where the water has been.
            m.cylinder(0.185, 0.95, 6, top=0.18).at(0, 1.5, 0).paint("fenRoot")
            m.cylinder(0.2, 0.22, 6).at(0, 2.45, 0).paint("fenMoss")
        pole.tilt(z=side * lean).at(side * 1.55, foot, side * 0.13)
    # The rope where they cross, and a rail across.
    m.box(0.5, 0.34, 0.5).at(0, foot + height * 0.66, 0).paint("rope")
    m.box(2.7, 0.13, 0.13).at(0, top - 0.95 if v < 2 else top - 2.0, 0).tilt(z=(3, -3)[v % 2]).paint("plankDark")
    if v % 2:
        m.box(0.5, 0.12, 0.5).at(0.42, 0.55, 0.0).paint("rope")


@model("legs-stair", GROUP, variants=3)
def legs_stair(m, v):
    """
    A flight along z. Its origin is the middle of its top edge, at the height of
    its foot, and it comes down towards +z. From the landing to the lower decks,
    from those to the upper, and the long one by the lookout.
    """
    rise, run = ((MAIN - 0.8, 4.4), (UPPER - MAIN, 6.2), (UPPER - MAIN, 7.3))[v]
    steps = round(rise / 0.2)
    for i in range(steps):
        y = rise - (i + 1) * rise / steps + rise / steps
        z = (i + 0.5) * run / steps
        m.box(1.9, 0.1, run / steps + 0.06).at(0, y - 0.1, z).paint(PLANKS[(i * 2 + v) % len(PLANKS)])
    angle = math.degrees(math.atan2(rise, run))
    long = math.hypot(rise, run)
    for x in (-1.0, 1.0):
        with m.group() as side:
            m.box(0.12, 0.3, long).at(0, -0.36, long / 2).paint("post")
        side.tilt(x=angle).at(x, rise, 0)
        # What its top end stands on: without it the map would take the high half for air.
        m.box(0.16, rise, 0.16).at(x, -0.1, 0.09).paint("post")
        for t in (0.06, 0.5, 0.94):
            m.box(0.12, 1.0, 0.12).at(x, rise * (1 - t) - 0.1, run * t).paint("trunk")
        with m.group() as rail:
            m.box(0.09, 0.1, long * 0.9).at(0, 0, long / 2).paint("rope")
        rail.tilt(x=angle).at(x, rise + 0.84, 0)


@model("legs-bridge", GROUP)
def legs_bridge(m, v):
    """A bridge of slats on two ropes, along x, 4.4 m long, sagging a hand's breadth."""
    count = 11
    for i in range(count):
        t = (i + 0.5) / count * 2 - 1
        m.box(0.32, 0.1, 1.8).at(t * 2.2, -0.12 - 0.12 * (1 - t * t), 0).paint(("woodPale", "ivoryWarm")[i % 2])
    for z in (-0.92, 0.92):
        points = [(-2.2, 0), (-1.1, -0.09), (0, -0.12), (1.1, -0.09), (2.2, 0)]
        for (ax, ay), (bx, by) in zip(points, points[1:]):
            angle = math.degrees(math.atan2(by - ay, bx - ax))
            m.box(math.hypot(bx - ax, by - ay) + 0.04, 0.08, 0.08).at((ax + bx) / 2, (ay + by) / 2 + 0.82, z).tilt(z=-angle).paint("ivoryLight")
        for x, y in points[1:-1]:
            m.box(0.05, 0.85, 0.05).at(x, y - 0.05, z).paint("ivoryLight")
        for x in (-2.15, 2.15):
            m.box(0.16, 1.15, 0.16).at(x, -0.1, z).paint("porcelain")
    # Boxes of roses hung on it, two on each side.
    for z in (-1.06, 1.06):
        for x in (-1.1, 1.1):
            m.box(1.0, 0.2, 0.24).at(x, 0.42, z).paint("rustStone")
            for i in range(3):
                m.box(0.34, 0.3, 0.32).at(x - 0.33 + i * 0.33, 0.56, z).paint(ROSES[(i + (x > 0)) % 3]).use("leaves")


@model("legs-rail", GROUP, variants=2)
def legs_rail(m, v):
    """Two metres of railing along x: rope, and in the second version boards."""
    for x in (-0.95, 0.95):
        m.box(0.13, 0.95, 0.13).paint("trunk").at(x, 0, 0)
    if v == 0:
        m.box(1.95, 0.07, 0.07).at(0, 0.8, 0).paint("rope")
        m.box(1.95, 0.07, 0.07).at(0, 0.45, 0).paint("rope")
    else:
        m.box(1.95, 0.16, 0.07).at(0, 0.76, 0).paint("woodPale")
        m.box(1.95, 0.12, 0.07).at(0, 0.38, 0).tilt(z=2).paint("plank")


# --- Houses -----------------------------------------------------------------------


def _hull_roof(m, length, half, height, colours, y, stripe):
    """An old boat turned over: its keel is the ridge, its bow looks out over the door (+x)."""
    sections = []
    for t, wide, tall, up in ((-1.0, 0.78, 0.86, 0.0), (-0.5, 1.0, 1.0, 0.0), (0.2, 1.0, 1.0, 0.0),
                              (0.7, 0.72, 0.94, 0.04), (1.12, 0.1, 0.72, 0.18)):
        w, h, x = half * wide, height * tall, t * length / 2
        sections.append((x, w, h, up))
    # Bands of planking, from the gunwale up to the keel.
    bands = ((1.04, 0.0, 0.96, 0.4), (0.96, 0.38, 0.62, 0.8), (0.62, 0.78, 0.05, 1.0))
    for (w0, h0, w1, h1), colour in zip(bands, colours):
        for side in (-1, 1):
            m.loft([
                [(x, y + up + h * h0, side * w * w0), (x, y + up + h * h1, side * w * w1),
                 (x, y + up + h * h1 - 0.12, side * w * w1 * 0.9), (x, y + up + h * h0 - 0.05, side * w * w0 * 0.92)]
                for x, w, h, up in sections
            ]).paint(colour)
    x0, x1 = -length / 2 - 0.1, length / 2 + 0.22
    m.box(x1 - x0, 0.2, 0.16).at((x0 + x1) / 2, y + height - 0.04, 0).paint("post")
    # The rudder's irons, and a strip of its old paint.
    m.box(0.12, height * 0.8, 0.5).at(-length / 2 - 0.04, y + 0.2, 0).paint(stripe)


@model("legs-house", GROUP, variants=3)
def legs_house(m, v):
    """A cabin of planks under a boat, its door to +x and a window to +z."""
    walls = ("wallBlue", "wallYellow", "wallPink")[v]
    paint = ("rustStoneTop", "bronze", "canvasBlue")[v]
    trim = "porcelain"
    m.box(4.0, 0.16, 3.2).paint("post")
    m.box(3.7, 2.1, 2.9).at(0, 0.12, 0).paint(walls)
    for i in range(3):
        m.box(0.07, 2.1, 0.05).at(-1.5 + i * 1.45, 0.12, 1.46).paint("ivoryShade" if v == 1 else "rockLight")
    for x in (-1.85, 1.85):
        for z in (-1.45, 1.45):
            m.box(0.16, 2.2, 0.16).at(x, 0.1, z).paint("trunk")
    # The end walls up into the hull.
    for x in (-1.75, 1.72):
        m.box(0.1, 0.8, 2.0).at(x, 2.15, 0).paint(walls)
    _hull_roof(m, 4.8, 1.95, 1.7, (paint, trim, paint), 2.05, trim)
    # The door, half open to the deck, and a round window over it.
    m.box(0.1, 1.7, 0.95).at(1.88, 0.16, -0.2).paint("door")
    m.box(0.08, 1.5, 0.75).at(1.92, 0.2, -0.2).paint(("clothMustard", "canvasRed", "clothGreen")[v])
    m.cylinder(0.24, 0.08, 8).tilt(z=-90).at(1.8, 2.5, 0).paint("window").use("window")
    # The window to the front, with its shutters and a box.
    m.box(1.0, 0.75, 0.08).at(-0.35, 1.0, 1.48).paint("window").use("window")
    m.box(0.07, 0.75, 0.1).at(-0.35, 1.0, 1.5).paint(trim)
    for x in (-1.08, 0.38):
        m.box(0.4, 0.85, 0.07).at(x, 0.95, 1.5).paint(paint)
    m.box(1.15, 0.2, 0.26).at(-0.35, 0.74, 1.58).paint("crateDark")
    for x in (-0.7, -0.35, 0.0):
        m.ball(0.14).at(x, 0.88, 1.6).paint(ROSES[(v + int(x * 3)) % 3]).use("leaves")
    # A lantern by the door, and a stove pipe with a hat on.
    m.box(0.35, 0.07, 0.07).at(2.05, 1.95, 0.55).paint("bronzeDark")
    m.box(0.2, 0.27, 0.2).at(2.15, 1.62, 0.55).paint("lantern").use("lamp")
    m.light(2.3, 1.75, 0.55)
    m.cylinder(0.12, 1.3, 6).at(-1.0, 3.1, -0.7).paint("bronzeDark")
    m.cone(0.22, 0.18, 6).at(-1.0, 4.42, -0.7).paint("bronzeDark")


@model("legs-stall", GROUP)
def legs_stall(m, v):
    """Una's stall: a counter with ice and fish on it, rods in a rack, bait in jars, under a sail."""
    m.box(3.8, 0.12, 2.6).paint("plankDark")
    for x in (-1.75, 1.75):
        m.box(0.14, 2.75, 0.14).at(x, 0, -1.1).paint("trunk")
        m.box(0.14, 2.2, 0.14).at(x, 0, 1.05).paint("trunk")
    m.box(3.7, 1.7, 0.1).at(0, 0.1, -1.15).paint("wallPink")
    m.box(3.1, 0.85, 0.65).at(0.2, 0.1, 0.65).paint("crate")
    m.box(3.3, 0.09, 0.85).at(0.2, 0.95, 0.65).paint("woodPale")
    m.box(1.6, 0.1, 0.65).at(-0.4, 1.03, 0.65).paint("ice")
    for i, colour in enumerate(("fishSilver", "coralOrange", "fishBlue", "fishSilver")):
        m.ball(0.12).scale(0.8, 0.6, 2.1).at(-1.0 + i * 0.38, 1.08, 0.65).paint(colour)
    for i, colour in enumerate(("coralPink", "clothMustard", "leavesLight")):
        m.cylinder(0.11, 0.24, 7).at(0.85 + i * 0.32, 1.04, 0.6).paint(colour)
        m.cylinder(0.12, 0.05, 7).at(0.85 + i * 0.32, 1.28, 0.6).paint("canvas")
    # The awning, striped, hung a little off level.
    for i in range(6):
        m.box(0.68, 0.08, 2.9).tilt(x=13).at(-1.7 + i * 0.68, 2.36, 0).paint(("lampRose", "paintWhite")[i % 2])
    # Rods standing at the back.
    for i, colour in enumerate(("woodPale", "clothTeal", "trunk", "canvasRed")):
        m.box(0.08, 1.9, 0.08).tilt(x=-7, z=(i - 1.5) * 3).at(-1.2 + i * 0.35, 0.2, -0.85).paint(colour)
    m.box(0.22, 0.28, 0.22).at(1.75, 1.75, 1.25).paint("lantern").use("lamp")
    m.light(1.75, 1.9, 1.4)


def _pot(m, x, y, z, turn, kind):
    """A trap as big as a sheep, of wicker or of slats."""
    with m.group() as pot:
        if kind == 0:
            m.lathe([(0.36, 0), (0.44, 0.2), (0.36, 0.42), (0.16, 0.54)], 7).paint("crate")
            m.cylinder(0.45, 0.06, 7).at(0, 0.18, 0).paint("post")
            m.cylinder(0.17, 0.06, 7).at(0, 0.53, 0).paint("rope")
        else:
            m.box(0.8, 0.5, 0.56).paint("woodPale")
            for dx in (-0.25, 0.0, 0.25):
                m.box(0.08, 0.53, 0.59).at(dx, 0, 0).paint("plankDark")
            m.box(0.84, 0.07, 0.6).at(0, 0.5, 0).paint("post")
    pot.turn(turn).at(x, y, z)


@model("trap-stack", GROUP, variants=3)
def trap_stack(m, v):
    if v == 0:
        for i, (x, y, z) in enumerate(((-0.55, 0, 0), (0.45, 0, 0.1), (-0.05, 0.52, 0.05), (0.0, 0, -0.85), (0.5, 0.52, -0.5))):
            _pot(m, x, y, z, i * 37, 0)
    elif v == 1:
        for i, (x, y) in enumerate(((-0.45, 0), (0.45, 0), (-0.4, 0.57), (0.42, 0.57), (0.0, 1.14))):
            _pot(m, x, y, 0, (i % 3 - 1) * 6, 1)
    else:
        _pot(m, -0.45, 0, 0.1, 10, 1)
        _pot(m, 0.5, 0, 0, 0, 0)
        _pot(m, -0.4, 0.57, 0.1, -8, 0)
        m.ball(0.18).at(0.45, 0.5, 0.15).paint("coralOrange")
        m.ball(0.18).at(0.2, 0.0, 0.62).paint("paintBlue")


@model("trap-shed", GROUP)
def trap_shed(m, v):
    """Abel's shed: three walls, a bench with a pot half woven, and withies hung to dry."""
    m.box(5.4, 0.1, 2.7).paint("plankDark")
    m.box(5.2, 2.5, 0.12).at(0, 0.1, -1.25).paint("plank")
    for x in (-2.55, 2.55):
        m.box(0.12, 2.3, 2.3).at(x, 0.1, -0.1).paint("plankDark")
        m.box(0.18, 2.4, 0.18).at(x, 0.1, 1.15).paint("trunk")
    for i in range(6):
        m.box(1.0, 0.12, 3.1).tilt(x=10).at(-2.5 + i * 1.0, 2.55, 0).paint(("clothTeal", "bronze", "clothTeal", "bronzeDark")[i % 4])
    m.box(3.0, 0.12, 0.75).at(-0.6, 0.85, -0.65).paint("woodPale")
    for x in (-1.9, 0.7):
        m.box(0.14, 0.85, 0.6).at(x, 0, -0.65).paint("post")
    # Half a pot, its ribs still loose.
    m.lathe([(0.26, 0), (0.36, 0.16), (0.36, 0.24)], 8).at(-0.7, 0.97, -0.6).paint("crate")
    for i in range(8):
        a = i / 8 * math.tau
        m.box(0.05, 0.6, 0.05).at(-0.7 + math.cos(a) * 0.34, 1.05, -0.6 + math.sin(a) * 0.34).tilt(
            x=math.sin(a) * 22, z=-math.cos(a) * 22).paint("rope")
    # Bundles of withies on the back wall, each dyed another way.
    for i, colour in enumerate(("canvasRed", "clothMustard", "clothTeal", "woodPale")):
        m.cone(0.2, 0.95, 6).tilt(x=180).at(-1.9 + i * 0.75, 2.35, -1.02).paint(colour)
    m.cylinder(0.42, 0.55, 8).at(1.75, 0.1, 0.1).paint("barrel")
    for i in range(5):
        m.box(0.05, 1.2, 0.05).tilt(x=i * 5 - 10, z=(i % 3 - 1) * 9).at(1.7 + (i % 2) * 0.12, 0.4, 0.1).paint("woodPale")
    m.box(0.22, 0.28, 0.22).at(2.35, 1.9, 1.25).paint("lantern").use("lamp")
    m.light(2.2, 2.0, 1.4)


# --- Winches ------------------------------------------------------------------------


@model("legs-winch", GROUP)
def legs_winch(m, v):
    """
    The frame of a winch at the edge of a deck, its arm reaching 2.4 m out
    towards +z. The page hangs the drum, the rope and the baskets on it.
    """
    m.box(1.5, 0.18, 1.1).paint("post")
    for x in (-0.62, 0.62):
        m.box(0.2, 1.35, 0.24).at(x, 0.1, 0).paint("canvasRed")
        m.box(0.22, 0.14, 0.26).at(x, 1.3, 0).paint("paintWhite")
        m.box(0.13, 1.2, 0.13).tilt(x=-28).at(x, 0.1, 0.48).paint("trunk")
    # The arm: two beams that meet at a wheel, banded so that one sees it from the sea.
    for side in (-1, 1):
        with m.group() as beam:
            for i in range(5):
                m.box(0.19 - i * 0.012, 0.69, 0.2 - i * 0.012).at(0, i * 0.68, 0).paint(("canvasRed", "woodPale")[i % 2])
        beam.tilt(x=43.8, z=side * 8.5).at(side * 0.52, 0.7, 0.1)
    with m.group() as wheel:
        m.cylinder(0.33, 0.14, 10).at(0, -0.07, 0).paint("iron")
        m.cylinder(0.2, 0.18, 8).at(0, -0.09, 0).paint("brass")
    wheel.tilt(z=90).at(0, 3.1, 2.4)
    # The strut from behind, and a block of stone to sit on it.
    m.box(0.12, 2.1, 0.12).at(0, 0.6, -0.42).tilt(x=12).paint("trunk")
    m.box(0.9, 0.34, 0.4).at(0, 0.16, -0.4).paint("rock")
    # A board with three painted marks: how deep each hook hangs.
    m.box(0.12, 1.5, 0.12).at(1.05, 0, -0.14).paint("trunk")
    m.box(0.56, 1.0, 0.08).at(1.05, 0.58, -0.05).paint("woodPale")
    for y, colour in ((1.24, "poolTurquoise"), (0.96, "paintBlue"), (0.68, "clothNavy")):
        m.box(0.42, 0.18, 0.1).at(1.05, y, -0.03).paint(colour)


@model("legs-winch-drum", GROUP, sits="joint")
def legs_winch_drum(m, v):
    """What turns: the drum along x with its rope, and a crank at each end. Its origin is its axle."""
    with m.group() as drum:
        m.cylinder(0.25, 1.0, 9).at(0, -0.5, 0).paint("rope")
        for y in (-0.5, 0.42):
            m.cylinder(0.34, 0.08, 9).at(0, y, 0).paint("post")
        m.box(0.08, 1.6, 0.08).at(0, -0.8, 0).paint("iron")
    drum.tilt(z=90).scale(1.12)
    for x, side in ((-0.86, 1), (0.86, -1)):
        m.box(0.07, 0.42, 0.09).at(x, 0 if side > 0 else -0.42, 0).paint("iron")
        m.box(0.24, 0.09, 0.09).at(x + (0.1 if x > 0 else -0.1), side * 0.38 - 0.04, 0).paint("canvasRed")


# --- What makes it a village -----------------------------------------------------------


@model("legs-crane", GROUP)
def legs_crane(m, v):
    """The boat crane on the lookout, with somebody's rowboat asleep in its slings."""
    m.box(1.3, 0.2, 1.3).paint("post")
    m.box(0.34, 4.6, 0.34).at(0, 0.1, 0).paint("trunk")
    with m.group() as arm:
        m.box(0.22, 4.4, 0.22).paint("plankDark")
    arm.tilt(x=58).at(0, 2.4, 0.1)
    m.box(0.09, 2.7, 0.09).tilt(x=33).at(0, 2.9, -1.2).paint("rope")
    m.box(1.0, 0.7, 0.8).at(0, 0.2, -1.1).paint("rock")
    # The boat, along x, hanging under the arm's end at (0, 4.7, 3.8).
    for x in (-0.75, 0.75):
        with m.group() as sling:
            m.box(0.06, 1.75, 0.06).paint("rope")
        sling.tilt(z=x * 30).at(x, 3.0, 3.75)
    m.loft([
        [(-1.5, 2.55, 3.55), (-1.5, 2.55, 3.95), (-1.6, 3.05, 4.2), (-1.6, 3.05, 3.3)],
        [(0.6, 2.45, 3.4), (0.6, 2.45, 4.1), (0.7, 3.0, 4.4), (0.7, 3.0, 3.1)],
        [(1.6, 2.7, 3.72), (1.6, 2.7, 3.78), (1.85, 3.2, 3.8), (1.85, 3.2, 3.7)],
    ]).paint("canvasBlue")
    m.box(3.2, 0.1, 1.15).at(-0.1, 2.98, 3.75).paint("woodPale")
    m.box(2.6, 0.06, 0.85).at(-0.1, 3.05, 3.75).paint("door")


@model("legs-lantern", GROUP, variants=2)
def legs_lantern(m, v):
    """A crooked pole with two paper-shaded lamps of different heights."""
    m.box(0.13, 2.7, 0.13).tilt(z=(3, -3)[v]).paint("bronzeDark")
    for side, y in ((1, 2.35), (-1, 1.95)):
        side = side if v == 0 else -side
        m.box(0.6, 0.07, 0.07).at(side * 0.3, y, 0).paint("bronze")
        m.lathe([(0.1, 0), (0.18, 0.1), (0.18, 0.24), (0.1, 0.34)], 7).at(side * 0.56, y - 0.38, 0).paint(
            "lampRose" if side > 0 else "windowLit").use("lamp")
    m.light(0.4 if v == 0 else -0.4, 2.1, 0)


@model("legs-pennants", GROUP, sits="air")
def legs_pennants(m, v):
    """Nine metres of rope from pole to pole along x, hung with scraps of sail."""
    colours = ("lampRose", "wallYellow", "porcelain", "canvasBlue", "coralLavender")
    sag = lambda x: 3.0 + 0.55 * (x / 4.5) ** 2
    for i in range(10):
        a, b = -4.5 + i * 0.9, -3.6 + i * 0.9
        m.box(0.93, 0.05, 0.05).at((a + b) / 2, (sag(a) + sag(b)) / 2, 0).tilt(
            z=-math.degrees(math.atan2(sag(b) - sag(a), 0.9))).paint("rope")
        x = (a + b) / 2
        m.loft([[(x - 0.2, sag(x), -0.02), (x + 0.2, sag(x), -0.02), (x + 0.2, sag(x), 0.02), (x - 0.2, sag(x), 0.02)],
                [(x, sag(x) - 0.42, 0)] * 4]).paint(colours[i % 5]).use("leaves")


@model("legs-pole", GROUP)
def legs_pole(m, v):
    """What pennants are tied to."""
    m.cylinder(0.11, 3.7, 6, top=0.07).paint("trunk")
    m.ball(0.12).at(0, 3.65, 0).paint("brass")


@model("legs-garden", GROUP, variants=2)
def legs_garden(m, v):
    """The only earth in the village: an old dinghy, or tubs, full of beans and flowers."""
    if v == 0:
        ring = lambda y, w, l: [(-w, y, -l), (w, y, -l), (w * 1.1, y, l * 0.3), (0, y, l * 1.25), (-w * 1.1, y, l * 0.3)]
        m.loft([ring(0, 0.3, 0.8), ring(0.5, 0.52, 1.05)]).paint("paintBlue")
        m.loft([ring(0.44, 0.45, 0.95), ring(0.47, 0.45, 0.95)]).paint("peat")
        spots = [(-0.2, -0.65), (0.22, -0.4), (-0.18, -0.05), (0.2, 0.25), (0.0, 0.7)]
    else:
        for x, z, r in ((-0.35, 0, 0.36), (0.42, 0.15, 0.28), (0.15, -0.45, 0.24)):
            m.cylinder(r * 0.85, 0.4, 8, top=r).at(x, 0, z).paint(("rustStoneTop", "ivoryLight", "rustStone")[int(r * 10) % 3])
        spots = [(-0.35, 0), (0.42, 0.15), (0.15, -0.45)]
    for i, (x, z) in enumerate(spots):
        m.ball(0.24).at(x, 0.36, z).paint(("leavesLight", "leaves")[i % 2]).use("leaves")
        m.box(0.12, 0.12, 0.12).at(x + 0.06, 0.78, z).paint(("coralPink", "blossomLight", "coralLavender")[i % 3]).use("leaves")
    if v == 0:
        for z in (-0.5, 0.15):
            m.box(0.06, 1.4, 0.06).at(0.05, 0.4, z).paint("woodPale")
            m.ball(0.2).at(0.05, 1.3, z).paint("palmLeaf").use("leaves")


@model("legs-hammock", GROUP)
def legs_hammock(m, v):
    for x in (-1.3, 1.3):
        m.box(0.14, 1.5, 0.14).at(x, 0, 0).tilt(z=x * 5).paint("trunk")
    points = [(-1.35, 1.25), (-0.8, 0.72), (0, 0.55), (0.8, 0.72), (1.35, 1.25)]
    wide = (0.08, 0.34, 0.42, 0.34, 0.08)
    for ((ax, ay), wa), ((bx, by), wb), colour in zip(zip(points, wide), zip(points[1:], wide[1:]), ("canvasRed", "canvas", "canvasRed", "canvas")):
        m.loft([[(ax, ay, -wa), (ax, ay + 0.06, -wa), (ax, ay + 0.06, wa), (ax, ay, wa)],
                [(bx, by, -wb), (bx, by + 0.06, -wb), (bx, by + 0.06, wb), (bx, by, wb)]]).paint(colour)
    m.box(0.4, 0.16, 0.5).at(-0.62, 0.86, 0).tilt(z=-28).paint("clothMustard")


@model("legs-cat", GROUP)
def legs_cat(m, v):
    """It belongs to nobody, and it has been fed by everybody."""
    m.ball(0.22).scale(1.35, 0.85, 1).paint("coralOrange")
    m.ball(0.15).at(0.27, 0.2, 0.05).paint("coralOrange")
    for z in (-0.04, 0.13):
        m.pyramid(0.08, 0.1, 0.08).at(0.3, 0.47, z).paint("hairGinger")
    m.box(0.09, 0.08, 0.2).at(-0.05, 0.36, 0).paint("hairGinger")
    m.box(0.36, 0.08, 0.08).at(-0.28, 0.03, 0.2).turn(-25).paint("hairGinger")
    m.box(0.05, 0.08, 0.1).at(0.41, 0.24, 0.05).paint("paintWhite")


@model("legs-ladder", GROUP, sits="water")
def legs_ladder(m, v):
    """A ladder from the lower deck to the water, and the raft the children are not to use."""
    for x in (-0.32, 0.32):
        m.box(0.1, MAIN + 0.6, 0.1).at(x, -0.5, 0).paint("trunk")
    for i in range(9):
        m.box(0.64, 0.07, 0.09).at(0, -0.1 + i * 0.39, 0).paint("woodPale")
    for x in (-0.9, -0.45, 0.0, 0.45, 0.9):
        m.cylinder(0.2, 2.0, 6).tilt(x=90).at(x, 0.0, 0.4).paint("trunk" if int(x * 10) % 2 else "plankDark")
    m.box(2.2, 0.08, 0.18).at(0, 0.18, 0.85).paint("rope")
    m.box(2.2, 0.08, 0.18).at(0, 0.18, 1.95).paint("rope")


@model("legs-hole-rope", GROUP)
def legs_hole_rope(m, v):
    """Round the hole in the floor: four posts, a rope, and a lamp hung low to look down by."""
    half = SHAPE["hole"]["width"] / 2 + 0.02
    for x in (-half, half):
        for z in (-half, half):
            m.box(0.15, 0.8, 0.15).at(x, 0, z).paint("canvasRed")
            m.box(0.19, 0.12, 0.19).at(x, 0.56, z).paint("paintWhite")
    for i in range(2):
        for side in (-half, half):
            for a, b, ya, yb in ((-half, 0, 0.62, 0.42), (0, half, 0.42, 0.62)):
                angle = math.degrees(math.atan2(yb - ya, b - a))
                part = m.box(math.hypot(b - a, yb - ya), 0.07, 0.07).paint("rope")
                if i == 0:
                    part.at((a + b) / 2, (ya + yb) / 2, side).tilt(z=-angle)
                else:
                    part.at(side, (ya + yb) / 2, (a + b) / 2).tilt(z=-angle).turn(-90)
    m.box(0.09, 1.7, 0.09).at(-half, 0.4, -half).tilt(x=22, z=-22).paint("trunk")
    m.box(0.2, 0.28, 0.2).at(-half + 0.62, 1.55, -half + 0.62).paint("lantern").use("lamp")
    m.light(-half + 0.9, 1.4, -half + 0.9)


@model("legs-mural", GROUP)
def legs_mural(m, v):
    """A whale that the children painted on the floor. It is longer than the village's boat."""
    line = "paintWhite"
    outline = [(-2.6, 0.1), (-2.0, -0.7), (-0.8, -1.1), (0.6, -0.95), (1.6, -0.35), (2.3, -0.2), (2.9, -0.85), (3.0, -0.1),
               (3.0, 0.65), (2.3, 0.2), (1.4, 0.6), (0.2, 0.95), (-1.2, 0.95), (-2.3, 0.65)]
    for (ax, az), (bx, bz) in zip(outline, outline[1:] + outline[:1]):
        long = math.hypot(bx - ax, bz - az)
        m.box(long + 0.08, 0.025, 0.13).at((ax + bx) / 2, 0.0, (az + bz) / 2).turn(-math.degrees(math.atan2(bz - az, bx - ax))).paint(line)
    m.box(0.2, 0.025, 0.2).at(-1.8, 0, -0.15).paint("clothNavy")
    for i in range(4):
        m.box(0.09, 0.025, 0.55).at(-1.1 + i * 0.42, 0, 0.42).turn(12).paint("canvasBlue")
    for i, (x, z) in enumerate(((-0.9, -1.5), (-1.15, -1.9), (-0.6, -1.95), (-1.5, -2.05), (-0.25, -2.1))):
        m.box(0.12, 0.025, 0.3).at(x, 0, z).turn((-20, 0, 20, -40, 40)[i]).paint("canvasBlue")
    m.box(0.45, 0.025, 0.09).at(-2.1, 0, 0.35).turn(-20).paint(line)
