"""
Soundings, the town over the Godsdeep (task 5.27): ships planked together round a hole
in the sea. Whatever hangs here hangs straight down. Outlines are in
packages/content/src/places/godsdeep.json, and what stands where in `godsdeep/index.ts`
beside it. What lies below is in `place_godsdeep_ledges.py`.
"""

import math

from insides import boards, slab, within
from kit import grow, model
from near_kit import outline, shapes
from place_choir import suit
from place_frostspire import flat

SHAPE = shapes("godsdeep")
Y = SHAPE["levels"]
GROUP = "islet-godsdeep"
FLAGS = ("canvasRed", "sunGold", "paintWhite", "paneTeal")


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants, sits=sits)


def rope(m, x0, y0, z0, x1, y1, z1, thick=0.09, colour="rope"):
    """A length of rope or spar between two points."""
    w = thick / 2
    ring = lambda x, y, z: [(x - w, y, z - w), (x + w, y, z - w), (x + w, y, z + w), (x - w, y, z + w)]
    if abs(y1 - y0) < 0.02:
        long = math.hypot(x1 - x0, z1 - z0)
        return m.box(thick, thick, long).turn(math.degrees(math.atan2(x1 - x0, z1 - z0))).at((x0 + x1) / 2, y0, (z0 + z1) / 2).paint(colour)
    return m.loft([ring(x0, y0, z0), ring(x1, y1, z1)]).paint(colour)


@model("isle-godsdeep", GROUP, sits="water")
def ground(m, v):
    """The decks of many ships, laid through one another, round a hole with a brass sill."""
    deck, step, hole = outline(SHAPE["deck"]), outline(SHAPE["step"]), outline(SHAPE["hole"]["outline"])
    slab(m, deck, Y["deck"] - 0.03, 1.1, [hole]).paint("wreckHull")
    # The rubbing strake round the outside, and the dark under it.
    for (ax, az), (bx, bz) in zip(deck, deck[1:] + deck[:1]):
        long = math.hypot(bx - ax, bz - az)
        face = math.degrees(math.atan2(bx - ax, bz - az))
        x, z = (ax + bx) / 2, (az + bz) / 2
        m.box(0.4, 0.26, long + 0.2).turn(face).at(x, 0.5, z).paint("wreckHullTop")
        m.box(0.22, 0.12, long + 0.1).turn(face).at(x, 0.24, z).paint("brass")
    sill = grow(hole, 0.55)

    def free(x, z, low=True):
        return not within(sill, x, z) and not (low and within(step, x, z))

    # Four ships' decks, each with its boards its own way.
    kinds = (
        ((-24, -23, -7.5, 23), "z", ("wreckDeck", "wreckDeckDark", "plank")),
        ((7.5, -23, 24, 23), "z", ("plank", "wreckDeck", "crate")),
        ((-7.5, 8.5, 7.5, 23), "x", ("wreckDeckDark", "wreckDeck", "plank")),
        ((-7.5, -23, 7.5, 8.5), "x", ("plank", "crateDark", "wreckDeck")),
    )
    for (x0, z0, x1, z1), along, colours in kinds:
        inside = lambda x, z, b=(x0, z0, x1, z1): b[0] <= x <= b[2] and b[1] <= z <= b[3] and free(x, z)
        boards(colours, wide=0.86, along=along, gap=0.07)(m, None, deck, Y["deck"], inside)
    m.land(step, Y["step"] - 0.03, Y["deck"] - 0.1).paint("wreckHull")
    boards(("stormPlankPale", "wreckDeck", "stormPlank"), wide=0.8, along="x", gap=0.07)(m, None, step, Y["step"], lambda x, z: True)
    for (ax, az), (bx, bz) in zip(step, step[1:] + step[:1]):
        long = math.hypot(bx - ax, bz - az)
        m.box(0.2, 0.12, long).turn(math.degrees(math.atan2(bx - ax, bz - az))).at((ax + bx) / 2, Y["step"] - 0.1, (az + bz) / 2).paint("brass")
    # The sill of the hole, with a mark at every fathom, and its sides going down, bluer and bluer.
    for i, ((ax, az), (bx, bz)) in enumerate(zip(hole, hole[1:] + hole[:1])):
        (gx, gz), (hx, hz) = sill[i], sill[(i + 1) % len(sill)]
        m.loft([[(ax, Y["deck"] - 0.1, az), (gx, Y["deck"] - 0.1, gz), (gx, Y["deck"] + 0.1, gz), (ax, Y["deck"] + 0.1, az)], [(bx, Y["deck"] - 0.1, bz), (hx, Y["deck"] - 0.1, hz), (hx, Y["deck"] + 0.1, hz), (bx, Y["deck"] + 0.1, bz)]]).paint(("brass", "wetCopper")[i % 2])
        for y0, y1, colour in ((0.7, -0.9, "deepEdge"), (-0.9, -2.4, "deepStone")):
            m.loft([[(p * 0.985, y1, q * 0.985), (p * 0.985, y0, q * 0.985), (p * 1.02, y0, q * 1.02), (p * 1.02, y1, q * 1.02)] for p, q in ((ax, az), (bx, bz))]).paint(colour)
    flat(m, hole, -2.4).paint("deepInk")


@thing("sound-steps")
def steps(m, v):
    """Three steps up to the quarterdeck, 1.05 m, from +z to -z."""
    for k in range(3):
        deep = 1.35 - 0.45 * k
        z = -0.675 + deep / 2
        m.box(2.8, 0.35, deep).at(0, 0.35 * k, z).paint(("stormPlank", "wreckDeck", "stormPlankPale")[k])
        m.box(2.8, 0.07, 0.08).at(0, 0.35 * k + 0.28, z + deep / 2 - 0.03).paint("brass")


@thing("sound-spar", 4)
def spar(m, v):
    """One of the four masts that lean together over the hole."""
    sx, sz = ((1, 1), (-1, 1), (1, -1), (-1, -1))[v]
    dx, dz, high = sx * 9.1, sz * 7.6, 12.6
    m.lathe([(0.7, 0), (0.7, 0.34), (0.5, 0.5)], 8).paint("iron")
    # In lengths, each bound to the next.
    for k, colour in enumerate(("wreckHullTop", "plank", "wreckHullTop", "plank")):
        a, b = k / 4, (k + 1) / 4
        ring = lambda t: [(dx * t + r * math.cos(i / 6 * math.tau), 0.2 + high * t, dz * t + r * math.sin(i / 6 * math.tau)) for i in range(6) for r in (0.34 - 0.12 * t,)]
        m.loft([ring(a), ring(b)]).paint(colour)
        if k:
            m.lathe([(0.42 - 0.1 * a, 0), (0.42 - 0.1 * a, 0.4)], 6).at(dx * a, 0.1 + high * a, dz * a).paint("rope")
    # A plumb bob from the middle of it, and a small flag, to show which way the wind thinks that it goes.
    t = 0.62
    x, y, z = dx * t, 0.2 + high * t, dz * t
    rope(m, x, 3.2, z, x, y, z, 0.07)
    m.lathe([(0.02, 0), (0.24, 0.34), (0.2, 0.6), (0.06, 0.7)], 7).at(x, 2.6, z).paint("brass")
    m.box(0.8, 0.44, 0.06).at(dx * 0.4 + sx * 0.4, 0.4 + high * 0.4, dz * 0.4).paint(FLAGS[v])
    m.stands(1.3)


@thing("sound-crown", sits="free")
def crown(m, v):
    """Where the four meet: a ring, a great lamp, and forty lines that go straight down."""
    m.lathe([(1.7, 0), (1.9, 0.2), (1.9, 0.6), (1.5, 0.8)], 10).paint("wreckHullTop")
    m.lathe([(1.94, 0.28), (1.94, 0.5)], 10).paint("brass")
    m.lathe([(0.5, 0), (0.8, 0.3), (0.8, 0.9), (0.4, 1.3)], 8).at(0, -1.5, 0).paint("lampPaper").use("flame")
    m.lathe([(0.9, 0), (0.3, 0.4)], 8).at(0, -0.2, 0).paint("brass")
    m.lathe([(0.3, 0), (0.86, 0.16)], 8).at(0, -1.66, 0).paint("brass")
    for i in range(18):
        a = i / 18 * math.tau
        r = 1.75 if i % 2 else 1.1
        x, z = r * math.cos(a) * 1.5, r * math.sin(a) * 1.4
        # To just over the water, which is where the eye lets go of them.
        rope(m, x, -12.1, z, x, 0.1, z, 0.06, ("rope", "canvas", "crate")[i % 3])
    m.box(6.6, 0.2, 0.3).at(0, 0.1, 0).paint("plank")
    m.box(0.3, 0.2, 6.0).at(0, 0.14, 0).paint("plank")
    m.light(0, -1, 1.6)


@thing("sound-cage")
def cage(m, v):
    """The way down: a cage of brass hoops on its own beam, with a lamp under its lid and a bell to ring."""
    m.lathe([(1.5, 0), (1.5, 0.14)], 10).paint("wreckHullTop")
    m.lathe([(1.54, 0.04), (1.54, 0.12)], 10).paint("brass")
    for i in range(10):
        # Open on the side where one comes in.
        if i in (0, 9):
            continue
        a = (i + 0.5) / 10 * math.tau
        m.box(0.1, 2.5, 0.1).turn(-math.degrees(a)).at(1.4 * math.cos(a), 0.14, 1.4 * math.sin(a)).paint("brass")
    for y in (0.95, 1.8):
        for i in range(1, 9):
            a, b = (i + 0.5) / 10 * math.tau, (i + 1.5) / 10 * math.tau
            if i == 8:
                continue
            rope(m, 1.4 * math.cos(a), y, 1.4 * math.sin(a), 1.4 * math.cos(b), y, 1.4 * math.sin(b), 0.09, "wetCopper")
    m.lathe([(1.5, 0), (1.5, 0.2), (0.9, 0.6), (0.2, 0.8)], 10).at(0, 2.6, 0).paint("copperGreen")
    m.lathe([(1.54, 0.02), (1.54, 0.16)], 10).at(0, 2.6, 0).paint("brass")
    m.ball(0.24, 1).at(0, 2.1, 0).paint("lampPaper").use("flame")
    rope(m, 0, 3.4, 0, 0, 6.1, 0, 0.12)
    # Its beam, from a post behind it.
    m.box(0.44, 6.2, 0.44).at(0, 0, -2.0).paint("wreckHull")
    m.box(0.34, 0.34, 2.9).at(0, 6.0, -0.9).paint("wreckHullTop")
    m.box(0.24, 1.8, 0.24).tilt(x=44).at(0, 4.8, -1.8).paint("wreckHullTop")
    m.lathe([(0.24, 0), (0.18, 0.2), (0.06, 0.34)], 7).at(0.6, 2.0, -1.84).paint("choirGold")
    m.box(0.7, 0.08, 0.08).at(0.32, 2.34, -1.84).paint("iron")
    m.light(0, 2.0, 0.6)
    m.stands(2.8, 3.0, 0, -0.4)


@thing("sound-suits")
def suits(m, v):
    """Dorothea's bench: a suit with ribs like a barrel, half of another, and a jar with one rivet in it."""
    m.box(3.6, 0.2, 1.3).paint("wreckHull")
    m.box(3.6, 2.3, 0.14).at(0, 0.2, -0.56).paint("wreckHullTop")
    m.box(3.9, 0.14, 1.3).tilt(x=12).at(0, 2.5, -0.1).paint("canvasBlue")
    for x in (-1.2, 0, 1.2):
        m.box(0.6, 0.16, 1.32).tilt(x=12).at(x, 2.5, -0.1).paint("paintWhite")
    with m.group() as whole:
        suit(m, "canvasRed", "brass", "wetCopper", "lampSky")
        for k in range(3):
            m.lathe([(0.42, 0), (0.42, 0.07)], 6).scale(1, 1, 0.72).at(0, 0.78 + k * 0.16, 0).paint("brass")
        for s in (-1, 1):
            m.box(0.28, 0.06, 0.32).at(s * 0.16, 0.4, 0).paint("brass")
    whole.scale(1.1).at(-1.05, 0.2, 0.06)
    # The bench, a helmet on it with its lid off, and what is always left over.
    m.box(1.8, 0.12, 0.9).at(0.8, 0.9, 0).paint("plank")
    for x in (0.05, 1.55):
        m.box(0.14, 0.72, 0.7).at(x, 0.2, 0).paint("wreckHull")
    m.lathe([(0.24, 0), (0.34, 0.16), (0.3, 0.4), (0.16, 0.52)], 8).at(0.62, 1.02, 0).paint("wetCopper")
    m.cylinder(0.16, 0.1, 8).tilt(x=90).at(0.62, 1.26, 0.26).paint("lampSky")
    m.lathe([(0.14, 0), (0.14, 0.26), (0.1, 0.32)], 7).at(1.4, 1.02, 0.1).paint("lampSky")
    m.box(0.07, 0.07, 0.07).at(1.4, 1.08, 0.22).paint("canvasRed")
    m.box(0.5, 0.08, 0.1).turn(24).at(1.0, 1.02, 0.24).paint("iron")
    m.stands(3.6, 1.3)


@thing("sound-rods")
def rods(m, v):
    """Selwyn's rack. It is the only straight thing in the town, and a plumb line hangs on each side of it to say so."""
    m.box(3.6, 0.16, 1.1).paint("wreckHull")
    for s in (-1, 1):
        m.box(0.2, 2.6, 0.2).at(s * 1.7, 0.16, -0.3).paint("wreckHullTop")
        rope(m, s * 1.7, 0.9, 0.12, s * 1.7, 2.5, 0.12, 0.05)
        m.lathe([(0.02, 0), (0.12, 0.18), (0.1, 0.34), (0.03, 0.4)], 6).at(s * 1.7, 0.54, 0.12).paint("brass")
    m.box(3.9, 0.2, 0.7).at(0, 2.7, -0.1).paint("canvasRed")
    m.box(3.9, 0.08, 0.74).at(0, 2.62, -0.1).paint("paintWhite")
    for y in (0.7, 1.7):
        m.box(3.4, 0.14, 0.14).at(0, y, -0.28).paint("plank")
        m.box(3.4, 0.06, 0.05).at(0, y + 0.04, -0.2).paint("brass")
    for i in range(3):
        m.box(0.08, 1.9, 0.08).at(-0.4 + i * 0.4, 0.4, -0.16).paint(("wreckDeck", "copperGreen", "iron")[i])
    # A spirit level on the top, as long as a cat.
    m.box(1.0, 0.18, 0.18).at(0, 2.9, 0).paint("brass")
    m.box(0.34, 0.12, 0.2).at(0, 2.94, 0.02).paint("paneTeal").use("window")
    m.stands(3.6, 1.0)


@thing("sound-scales")
def scales(m, v):
    """Griselda's scales: a beam with two brass pans on one tall post, a tray of ice, and a cushion for the fish."""
    m.box(3.2, 0.8, 1.2).at(0, 0, 0).paint("wreckHullTop")
    m.box(3.4, 0.12, 1.4).at(0, 0.8, 0).paint("plank")
    for x in (-1.1, 0, 1.1):
        m.box(0.8, 0.44, 0.06).at(x, 0.2, 0.6).paint("wreckDeck")
    m.box(1.3, 0.12, 0.8).at(-0.85, 0.92, 0.1).paint("ice")
    m.box(0.9, 0.14, 0.3).turn(12).at(-0.85, 1.04, 0.1).paint("fishBlue")
    m.box(0.7, 0.12, 0.6).at(0.95, 0.92, 0.2).paint("wallPink")
    m.cylinder(0.08, 1.7, 6).at(0.2, 0.92, -0.3).paint("brass")
    m.box(1.8, 0.1, 0.1).at(0.2, 2.5, -0.3).paint("brass")
    for s in (-1, 1):
        rope(m, 0.2 + s * 0.84, 1.9, -0.3, 0.2 + s * 0.84, 2.5, -0.3, 0.05, "wetCopper")
        m.lathe([(0.12, 0), (0.32, 0.1), (0.32, 0.16)], 8).at(0.2 + s * 0.84, 1.8, -0.3).paint("choirGoldPale")
    m.box(3.5, 0.12, 1.8).tilt(x=10).at(0, 2.8, 0.1).paint("canvas")
    for x in (-1.2, 0, 1.2):
        m.box(0.6, 0.14, 1.82).tilt(x=10).at(x, 2.8, 0.1).paint("clothTeal")
    for s in (-1, 1):
        m.box(0.12, 2.0, 0.12).at(s * 1.6, 0.9, -0.5).paint("wreckHull")
    m.stands(3.3, 1.3)


@thing("sound-book")
def book(m, v):
    """The book of depths, as large as a door, open on its stand; every number in it crossed out in red."""
    m.box(1.4, 0.16, 1.0).paint("wreckHull")
    m.box(0.4, 0.9, 0.4).at(0, 0.16, 0).paint("wreckHullTop")
    with m.group() as leaves:
        m.box(2.3, 0.08, 1.4).paint("canvasRed")
        for s in (-1, 1):
            m.box(1.06, 0.12, 1.26).at(s * 0.55, 0.06, 0).paint("paintWhite")
            for k in range(5):
                if s > 0 and k == 4:
                    # The last one is not crossed out.
                    m.box(0.5, 0.02, 0.07).at(0.55, 0.18, 0.46).paint("clothNavy")
                    continue
                m.box(0.74, 0.02, 0.07).at(s * 0.55, 0.18, -0.46 + k * 0.23).paint("clothNavy")
                m.box(0.86, 0.03, 0.03).turn(s * 3).at(s * 0.55, 0.18, -0.45 + k * 0.23).paint("paintRed")
    leaves.tilt(x=26).at(0, 1.06, 0)
    m.box(0.04, 0.5, 0.04).tilt(z=-24).at(0.98, 1.2, 0.3).paint("sunGold")
    m.stands(1.7, 1.1)


@thing("sound-winch")
def winch(m, v):
    """A drum as thick as a cart, that is still running out by itself: slowly, and with great care."""
    m.box(2.6, 0.2, 1.8).paint("wreckHull")
    for s in (-1, 1):
        m.box(0.26, 1.7, 0.9).at(s * 1.1, 0.2, 0).paint("wreckHullTop")
        m.cylinder(0.95, 0.12, 10).tilt(z=90).at(s * 0.86 + 0.06, 1.2, 0).paint("wetCopper")
    m.cylinder(0.72, 1.6, 10).tilt(z=90).at(0.8, 1.2, 0).paint("rope")
    for k in range(4):
        m.cylinder(0.75, 0.1, 10).tilt(z=90).at(0.6 - k * 0.36, 1.2, 0).paint("canvas")
    m.box(0.1, 0.9, 0.1).at(1.34, 1.2, 0).paint("iron")
    m.box(0.4, 0.1, 0.1).at(1.52, 2.05, 0).paint("woodPale")
    rope(m, 0.2, 1.9, 0.1, 0.2, 2.0, 3.0, 0.1)
    m.box(0.5, 0.36, 0.06).at(0.2, 1.5, 2.0).paint("paintWhite")
    m.stands(2.7, 1.8)


@thing("sound-hut")
def hut(m, v):
    """The after-cabin of a ship, by itself, with its lit windows and a chimney that leans the other way."""
    m.box(4.6, 2.3, 3.0).paint("wreckHullTop")
    for k in range(3):
        m.box(4.66, 0.1, 3.06).at(0, 0.5 + k * 0.7, 0).paint("wreckHull")
    m.box(0.9, 1.7, 0.12).at(-1.3, 0, 1.5).paint("door")
    m.ball(0.06, 1).at(-1.0, 0.8, 1.58).paint("brass")
    for x in (0.2, 1.4):
        m.box(0.9, 0.9, 0.1).at(x, 0.9, 1.5).paint("brass")
        for a in (-0.2, 0.2):
            for b in (0, 0.4):
                m.box(0.34, 0.34, 0.12).at(x + a, 0.96 + b, 1.52).paint("windowLit").use("window")
    m.loft([[(-2.6, 2.3, -1.8), (-2.6, 2.3, 1.8), (-2.6, 3.0, 0.6), (-2.6, 3.0, -0.6)], [(2.6, 2.3, -1.8), (2.6, 2.3, 1.8), (2.6, 3.0, 0.6), (2.6, 3.0, -0.6)]]).paint("canvasBlue")
    m.box(5.3, 0.12, 0.2).at(0, 2.26, 1.78).paint("paintWhite")
    m.box(0.36, 1.2, 0.36).tilt(z=-10).at(1.6, 2.7, -0.3).paint("iron")
    m.box(0.52, 0.12, 0.52).tilt(z=-10).at(1.8, 3.86, -0.3).paint("iron")
    m.light(0.8, 1.3, 2.4)
    m.stands(4.6, 3.0)


@thing("sound-shrine")
def shrine(m, v):
    """A low stool, a lamp, and over them a plumb bob on a line. It has never swung."""
    m.box(2.0, 0.24, 1.4).paint("stormPlank")
    m.box(1.0, 0.5, 0.6).at(0, 0.24, 0.24).paint("wreckHullTop")
    m.box(1.06, 0.14, 0.66).at(0, 0.74, 0.24).paint("wallPink")
    for s in (-1, 1):
        m.box(0.18, 2.6, 0.18).tilt(z=s * 14).at(s * 0.86, 0.2, -0.4).paint("wreckHull")
    m.box(1.2, 0.2, 0.3).at(0, 2.7, -0.4).paint("brass")
    rope(m, 0, 1.76, -0.4, 0, 2.7, -0.4, 0.05)
    m.lathe([(0.02, 0), (0.26, 0.36), (0.22, 0.66), (0.06, 0.78)], 8).at(0, 1.0, -0.4).paint("choirGoldPale")
    m.lathe([(0.12, 0), (0.2, 0.16), (0.1, 0.36)], 6).at(0.74, 0.24, 0.36).paint("lampPaper").use("flame")
    m.light(0.7, 0.6, 0.6)
    m.stands(2.0, 1.4)


@thing("sound-lamp")
def lamp(m, v):
    """A ship's lamp on a hook, on a post. It hangs straight."""
    m.box(0.4, 0.14, 0.4).paint("iron")
    m.box(0.14, 2.7, 0.14).at(0, 0.1, 0).paint("wreckHullTop")
    m.box(0.7, 0.1, 0.1).at(0.28, 2.7, 0).paint("iron")
    rope(m, 0.5, 2.44, 0, 0.5, 2.74, 0, 0.05, "iron")
    m.lathe([(0.12, 0), (0.24, 0.1), (0.24, 0.44), (0.08, 0.6)], 6).at(0.5, 1.86, 0).paint("lampPaper").use("flame")
    m.lathe([(0.28, 0), (0.1, 0.18)], 6).at(0.5, 2.34, 0).paint("brass")
    m.lathe([(0.26, 0), (0.26, 0.08)], 6).at(0.5, 1.84, 0).paint("brass")
    m.light(0.5, 2.1, 0)
    m.stands(0.42)


@thing("sound-mast", 3, sits="free")
def mast(m, v):
    """A mast with its sail furled, and one with a sail that is full of nothing at all."""
    tall = (8.4, 9.6, 7.4)[v]
    m.lathe([(0.26, 0), (0.12, tall)], 6).paint("wreckHullTop")
    y = tall * 0.66
    m.box(4.6, 0.18, 0.18).at(0, y, 0.2).paint("plank")
    if v == 1:
        # Hangs as straight as everything else.
        m.box(4.0, tall * 0.42, 0.1).at(0, y - tall * 0.42, 0.24).paint("canvas")
        for k in range(3):
            m.box(4.04, 0.4, 0.12).at(0, y - 0.9 - k * 1.2, 0.24).paint("canvasRed")
    else:
        for k in range(5):
            m.box(0.86, 0.5 + 0.1 * (k % 2), 0.42).at(-1.72 + k * 0.86, y - 0.42, 0.22).paint(("canvas", "paintWhite")[k % 2])
            m.box(0.08, 0.66, 0.5).at(-2.1 + k * 0.86, y - 0.44, 0.22).paint("rope")
    m.box(0.8, 0.4, 0.05).at(0.4, tall - 0.5, 0).paint(FLAGS[v])
    for s in (-1, 1):
        rope(m, s * 1.9, 0.4, 0, s * 0.1, tall * 0.86, 0, 0.06)


@thing("sound-line", 4, sits="water")
def line(m, v):
    """One of the forty: a barrel, a stick with a flag for how deep it goes, and a line straight down from it."""
    m.lathe([(0.34, -0.3), (0.42, 0), (0.34, 0.3)], 7).paint(("barrel", "crateDark")[v % 2])
    m.lathe([(0.43, -0.04), (0.43, 0.06)], 7).paint("iron")
    tall = (1.7, 2.1, 1.5, 1.9)[v]
    m.box(0.08, tall, 0.08).at(0, 0.28, 0).paint("woodPale")
    m.box(0.62, 0.42, 0.05).at(0.32, tall - 0.18, 0).paint(FLAGS[v])
    m.box(0.62, 0.1, 0.06).at(0.32, tall - 0.02, 0).paint(("paintWhite", "clothNavy", "paneTeal", "paintWhite")[v])
    rope(m, 0, -4.0, 0, 0, -0.2, 0, 0.07)
