"""
Little Muffling (task 5.124.2): Lanternquay under snow over the turn of the year, where
everybody has knitted for everybody and nothing fits. Where all of it stands is in
packages/content/src/festivalsMuffling.ts. The pack `festival-muffling` is fetched only
while it lasts.
"""

import math

from aquarium import decor
from bobbers import bobber
from character import TOP, back, hat
from kit import model
from townsfolk import FRONT, HEAD, HIP, TORSO, arm, body, eyes, legs, skull

WOOL = ("feltRed", "paintWhite", "sunGold", "poolTurquoise", "coralPink")


def dress(name, variants=1, sits="ground"):
    return model(name, "festival-muffling", variants, sits)


def snowed(m, wide, high, deep, y, turned=False):
    """Snow over a pitched roof made by `prism` with the same numbers, its lower edge uneven."""
    with m.group() as whole:
        for side in (-1, 1):
            for i, down in enumerate((0.72, 0.9, 0.62) if side > 0 else (0.86, 0.6, 0.78)):
                z0, z1 = (deep * (k / 3 - 0.5) for k in (i, i + 1))
                x, low = side * wide / 2 * down, high * (1 - down)
                m.loft([
                    [(0, high + up, z0), (x, low + up, z0), (x, low + up, z1), (0, high + up, z1)]
                    for up in (-0.05, 0.2)
                ]).paint("snow")
    whole.turn(90 if turned else 0).at(0, y, 0)


def wrapped(m, wide, y, colours, x=0.0, z=0.0, tail=0.7):
    """A scarf round something square, one end hanging down in front."""
    m.box(wide + 0.14, 0.26, wide + 0.14).at(x, y, z).paint(colours[0])
    m.box(wide + 0.17, 0.09, wide + 0.17).at(x, y + 0.08, z).paint(colours[1])
    out = wide / 2 + 0.1
    for i in range(3):
        m.box(0.2, tail / 3, 0.07).at(x + wide * 0.2, y + 0.05 - (i + 1) * tail / 3, z + out).paint(colours[i % 2])


@dress("muffling-roof", 14, "free")
def roof(m, v):
    """Snow for each roof of the town, laid where the house stands, and a scarf for every chimney."""
    if v == 0:  # tackle-shop
        snowed(m, 4.5, 1.7, 5.9, 3.05, True)
        wrapped(m, 0.6, 4.45, ("feltRed", "paintWhite"), 1.6, -0.5)
    elif v == 1:  # hut
        m.pyramid(3.3, 1.25, 2.76).at(0, 3.55, 0).paint("snow")
        wrapped(m, 0.5, 3.9, ("sunGold", "feltRed"), -1.2, -0.6, 0.3)
    elif v == 2:  # shack
        snowed(m, 3.5, 1.1, 2.9, 2.2)
    elif v == 3:  # house-tall
        snowed(m, 5.2, 2.2, 4.8, 4.6)
        wrapped(m, 0.6, 5.95, ("poolTurquoise", "paintWhite"), 1.4, -0.8)
    elif v == 4:  # house-narrow
        snowed(m, 3.7, 1.9, 4.3, 5.1, True)
    elif v == 5:  # cottage
        snowed(m, 4.9, 1.9, 3.9, 2.35, True)
        wrapped(m, 0.5, 3.8, ("coralPink", "paintWhite"), -1.3, -0.4)
    elif v == 6:  # warehouse
        snowed(m, 7.0, 2.0, 9.6, 3.8)
    elif v == 7:  # harbourmaster, below its lookout
        snowed(m, 3.8, 1.2, 4.2, 2.85, True)
    elif v == 8:  # aquarium-hall
        snowed(m, 7.8, 2.3, 9.8, 5.2, True)
        snowed(m, 1.4, 0.6, 3.4, 8.1, True)
    elif v == 9:  # market-stall
        with m.group() as top:
            for x, w, d in ((-0.75, 0.7, 1.35), (0.0, 0.8, 1.55), (0.76, 0.68, 1.25)):
                m.box(w, 0.13, d).at(x, 0, -0.06).paint("snow")
        top.tilt(x=12).at(0, 2.09, 0.05)
    elif v == 10:  # well
        snowed(m, 1.3, 0.55, 2.0, 2.0, True)
    elif v == 11:  # lie-down-shed
        snowed(m, 4.0, 1.5, 5.3, 2.2, True)
    elif v == 12:  # boutique, whose top floor leans, and whose hat has a hat
        with m.group() as top:
            snowed(m, 3.4, 2.2, 4.0, 1.7)
        top.tilt(z=-4.5).at(-0.14, 5.02, 0.06)
        with m.group() as crown:
            m.cylinder(0.6, 0.14, 10, top=0.5).at(0, 0.9, 0).paint("snow")
        crown.tilt(x=8, z=-13).at(0.12, 8.72, 0.5)
        m.box(3.1, 0.08, 0.7).tilt(x=24).at(0, 2.72, 2.06).paint("snow")
    else:  # spare-blanket
        with m.group() as over:
            snowed(m, 5.4, 2.5, 7.9, 4.85, True)
            m.box(6.6, 0.1, 1.0).tilt(x=16).at(0, 2.66, 2.38).paint("snow")
            for x in (-2.3, 0, 2.3):
                m.prism(1.2, 0.62, 1.5).at(x, 6.24, 1.4).paint("snow")
        over.at(0, 0, -0.1)
        wrapped(m, 0.7, 7.5, ("paintWhite", "clothTeal"), -3.0, -0.5)


@dress("muffling-snow", 3)
def snow(m, v):
    """Snow that lies: a thin sheet with an uneven edge, for grass that nobody swept."""
    sides = 10
    reach = [m.between(0.72, 1.12) for _ in range(sides)]
    ring = lambda k, y: [
        (math.sin(math.tau * i / sides) * reach[i] * k * (1.9, 2.5, 3.1)[v], y,
         -math.cos(math.tau * i / sides) * reach[i] * k * (1.5, 1.9, 2.1)[v])
        for i in range(sides)
    ]
    m.loft([ring(1, 0.0), ring(0.96, 0.05)]).paint("snow")
    m.stands()


@dress("muffling-drift", 3)
def drift(m, v):
    """What was swept off the lanes. In the third somebody has left a shovel, and hope."""
    heaps = (
        ((0, 0, 0.62), (0.7, 0.12, 0.44)),
        ((0, 0, 0.5), (-0.6, -0.1, 0.66), (0.62, 0.1, 0.4)),
        ((0, 0, 0.74),),
    )[v]
    for x, z, s in heaps:
        m.ball(s, 1).scale(1.4, 0.75, 0.95).at(x, -s * 0.26, z).paint("snow")
    if v == 2:
        m.box(0.06, 1.0, 0.06).tilt(z=14).at(0.2, 0.25, 0.1).paint("woodPale")
        m.box(0.24, 0.06, 0.06).at(-0.05, 1.2, 0.1).paint("woodPale")
    m.stands()


@dress("muffling-cap", 3, "free")
def cap(m, v):
    """Snow on the top of a pine of the same version, which moves with it in the wind."""
    size = (1.0, 1.25, 0.8)[v]
    for wide, high, y in ((0.52, 1.0, 2.9), (0.8, 0.5, 2.35)):
        m.cone(wide * size, high * size, 7).at(0, y * size, 0).paint("snow").use("leaves")


@dress("muffling-scarf", 3, "free")
def scarf(m, v):
    """For a lantern post, knitted by somebody who thought that it looked cold."""
    pair = (("feltRed", "paintWhite"), ("sunGold", "poolTurquoise"), ("coralPink", "feltBlue"))[v]
    wrapped(m, 0.2, 1.95, pair, tail=0.75)


@dress("muffling-line")
def line(m, v):
    """Two poles four metres apart, and between them, drying, what was knitted: socks, mittens, and lamps."""
    reach, high, sag = 2.0, 3.0, 0.45
    for x in (-reach, reach):
        for i in range(3):
            m.cylinder(0.09, high / 3, 4).at(x, i * high / 3, 0).paint("feltRed" if i % 2 else "paintWhite")
        m.cone(0.17, 0.24, 5).at(x, high, 0).paint("snow")
    hang = lambda x: high - 0.1 - sag * (1 - (x / reach) ** 2)
    half = 0.035
    m.loft([
        [(x, y + half, 0), (x, y - half, half), (x, y - half, -half)]
        for x, y in ((-reach + reach * i / 2, hang(-reach + reach * i / 2)) for i in range(5))
    ]).paint("rope")
    knitted = (
        (-1.5, 0, "feltRed", "paintWhite"),
        (-0.62, 1, "poolTurquoise", "sunGold"),
        (0.55, 0, "sunGold", "feltRed"),
        (1.5, 1, "coralPink", "paintWhite"),
    )
    for x, kind, colour, trim in knitted:
        y = hang(x)
        m.box(0.26, 0.1, 0.1).at(x, y - 0.12, 0).paint(trim)
        if kind == 0:  # a sock, for one very long foot
            m.box(0.22, 0.42, 0.1).at(x, y - 0.52, 0).paint(colour)
            m.box(0.42, 0.18, 0.1).at(x + 0.12, y - 0.62, 0).paint(colour)
        else:  # a mitten with its thumb on the wrong side
            m.box(0.28, 0.34, 0.1).at(x, y - 0.44, 0).paint(colour)
            m.box(0.12, 0.17, 0.1).at(x - 0.19, y - 0.32, 0).paint(colour)
    for x in (-1.05, 0, 1.05):
        y = hang(x)
        m.cone(0.16, 0.08, 4).turn(45).at(x, y - 0.32, 0.04).paint("iron")
        m.box(0.18, 0.2, 0.18).at(x, y - 0.51, 0.04).paint("lantern").use("lamp")
    m.light(0, high - sag - 0.5, 0)
    m.stands()


@dress("muffling-fir", 2)
def fir(m, v):
    """A young fir in a tub, with snow, lamps, and on the second a hat that was meant for somebody's uncle."""
    m.cylinder(0.42, 0.45, 8, top=0.5).paint("barrel")
    m.cylinder(0.52, 0.08, 8).at(0, 0.36, 0).paint("iron")
    m.cylinder(0.12, 0.4, 5).at(0, 0.42, 0).paint("trunk")
    for i, (r, h, y) in enumerate(((1.0, 1.05, 0.7), (0.76, 0.95, 1.35), (0.5, 0.85, 1.95))):
        m.cone(r, h, 7).turn(i * 25).at(0, y, 0).paint("pine" if i % 2 else "pineDark")
        m.cone(r * 0.62, h * 0.62, 7).turn(i * 25).at(0, y + h * 0.42, 0).paint("snow")
        for k in range(3):
            a = math.radians(k * 120 + i * 40)
            colour = ("lantern", "coralPink")[v] if k % 2 else "lampYellow"
            m.box(0.12, 0.13, 0.12).at(math.sin(a) * r * 0.86, y + 0.08, math.cos(a) * r * 0.86).paint(colour).use("lamp")
    if v:
        m.cone(0.2, 0.34, 6).at(0, 2.72, 0).paint("feltRed")
        m.ball(0.1, 1).at(0, 3.06, 0).paint("paintWhite")
    else:
        m.box(0.2, 0.2, 0.08).tilt(z=45).at(0.1, 2.74, 0).paint("lampYellow").use("lamp")
    m.light(0, 1.6, 0.6)
    m.stands(0.9)


@dress("muffling-stall")
def stall(m, v):
    """Wool, Mostly: a counter with wool in balls on it and round it, under a roof that is a blanket. Faces +z."""
    m.box(1.9, 0.85, 0.8).paint("plank")
    m.box(2.06, 0.08, 0.96).at(0, 0.85, 0).paint("woodPale")
    for x in (-0.95, 0.95):
        for z in (-0.4, 0.4):
            m.box(0.08, 2.15, 0.08).at(x, 0, z).paint("post")
    for i in range(6):
        x0, x1 = -1.14 + i * 0.38, -0.76 + i * 0.38
        m.loft([
            [(x0, 2.36 + up, -0.62), (x1, 2.36 + up, -0.62), (x1, 2.1 + up, 0.72), (x0, 2.1 + up, 0.72)]
            for up in (0, 0.07)
        ]).paint(WOOL[i % 5])
        m.box(0.12, 0.2, 0.05).at(x0 + 0.19, 1.93, 0.72).paint(WOOL[(i + 1) % 5])
    m.box(1.5, 0.12, 0.7).tilt(x=11).at(0.1, 2.34, -0.24).paint("snow")
    balls = (
        (-0.65, 1.0, 0.1, 0.19, "feltRed"),
        (-0.28, 0.99, 0.2, 0.16, "sunGold"),
        (-0.46, 1.24, 0.1, 0.15, "poolTurquoise"),
        (1.0, 0.16, 0.62, 0.22, "coralPink"),
        (-1.02, 0.14, 0.6, 0.19, "feltBlue"),
    )
    for x, y, z, s, c in balls:
        m.ball(s, 1).at(x, y, z).paint(c)
    # What it has: a small house, a cosy, a bobble.
    m.box(0.3, 0.2, 0.24).at(0.25, 0.93, 0.1).paint("wallYellow")
    m.prism(0.4, 0.2, 0.3).at(0.25, 1.13, 0.1).paint("snow")
    m.cylinder(0.17, 0.26, 7, top=0.1).at(0.68, 0.93, 0.1).paint("poolTurquoise")
    m.ball(0.07, 1).at(0.68, 1.22, 0.1).paint("feltRed")
    m.box(0.16, 0.2, 0.16).at(0, 1.86, 0.3).paint("lantern").use("lamp")
    m.light(0, 1.8, 0.5)
    m.stands(2.0, 0.9)


@dress("muffling-knitter")
def knitter(m, v):
    """She has on all that was given back: jumpers, scarves and two hats. The needles never stop."""
    legs(m, "clothGrey", "bootLeather", leg=0.2)
    body(m, "feltBlue", width=0.7, depth=0.5)
    m.box(0.76, 0.14, 0.56).at(0, HIP - 0.06, 0).paint("sunGold")
    m.box(0.74, 0.1, 0.54).at(0, HIP + 0.2, 0).paint("paintWhite")
    neck = HIP + TORSO
    for i, c in enumerate(("coralPink", "feltRed", "sunGold")):
        m.box(0.58 - i * 0.03, 0.11, 0.5 - i * 0.02).at(0, neck - 0.1 + i * 0.09, 0).paint(c)
    for side in (-1, 1):
        arm(m, side, "feltBlue", "poolTurquoise", width=0.7, thick=0.19, forward=26, bend=62)
        m.box(0.04, 0.5, 0.04).tilt(z=side * 38, x=18).at(side * 0.1, neck - 0.42, 0.52).paint("woodPale")
    # A sock is on the needles, and has been for some time.
    m.box(0.22, 0.4, 0.1).at(0, neck - 0.72, 0.5).paint("feltRed")
    m.box(0.36, 0.14, 0.1).at(0.08, neck - 0.8, 0.5).paint("paintWhite")
    with m.group() as head:
        skull(m, "skinTan")
        eyes(m, y=0.3, height=0.07)
        m.box(0.1, 0.09, 0.08).at(0, 0.18, FRONT + 0.03).paint("coralPink")
        for x in (-0.12, 0.12):
            m.box(0.17, 0.03, 0.03).at(x, 0.31, FRONT + 0.03).paint("brass")
        m.box(HEAD + 0.08, 0.2, 0.5).at(0, 0.39, 0).paint("feltRed")
        m.box(HEAD + 0.12, 0.08, 0.54).at(0, 0.37, 0).paint("paintWhite")
        m.cylinder(0.24, 0.24, 7, top=0.12).at(0, 0.57, 0).paint("poolTurquoise")
        m.ball(0.12, 1).at(0, 0.86, 0).paint("sunGold")
    head.at(0, neck + 0.12, 0)
    m.stands(0.7, 0.5)


# The doors: six across and four down, on the front of the cupboard. festivalsMuffling.ts has the same numbers.
ACROSS, DOWN, SPAN = 6, 4, 0.5


@dress("muffling-doors")
def doors(m, v):
    """The Twenty-Four Doors, for sixteen days. The joiner was paid by the door."""
    m.box(3.3, 0.24, 0.6).paint("plankDark")
    m.box(3.2, 2.12, 0.5).at(0, 0.24, 0).paint("plank")
    m.prism(0.86, 0.5, 3.5).turn(90).at(0, 2.36, 0).paint("roof")
    m.box(3.3, 0.14, 0.42).at(0, 2.74, 0).paint("snow")
    colours = ("feltRed", "poolTurquoise", "sunGold", "paintWhite", "feltBlue", "coralPink")
    for row in range(DOWN):
        for i in range(ACROSS):
            x, y = (i - (ACROSS - 1) / 2) * SPAN, 0.34 + row * SPAN
            m.box(SPAN - 0.1, SPAN - 0.1, 0.06).at(x, y, 0.26).paint(colours[(i + row * 2) % 6])
    for x in (-1.72, 1.72):
        m.box(0.18, 0.24, 0.18).at(x, 1.9, 0.16).paint("lantern").use("lamp")
        m.box(0.22, 0.05, 0.22).at(x, 2.14, 0.16).paint("iron")
    m.light(0, 1.9, 0.4)
    m.stands(3.3, 0.7)


@dress("muffling-hatch", 1, "wall")
def hatch(m, v):
    """One of them, open: a lit cupboard with nothing left in it, and the door standing out."""
    m.box(SPAN - 0.1, SPAN - 0.1, 0.02).paint("lampYellow").use("lamp")
    m.box(0.05, SPAN - 0.1, 0.34).at(-(SPAN - 0.1) / 2, 0, 0.17).paint("woodPale")


@dress("long-muffler", 6)
def muffler(m, v):
    """
    What everybody knits, on a needle as long as an oar: a needle and some hope, a first
    row, then more and more of it, and at last all of it, over the rack, down and along
    the ground. It fits nothing there is.
    """
    for x in (-1.45, 1.45):
        m.box(0.16, 2.0, 0.16).at(x, 0, 0).paint("post")
        m.box(0.5, 0.12, 0.9).at(x, 0, 0).paint("plankDark")
        m.ball(0.17, 1).at(x, 2.02, 0).paint("snow")
    m.cylinder(0.07, 3.3, 6).tilt(z=90).at(1.65, 1.8, 0).paint("woodPale")
    m.ball(0.14, 1).at(1.68, 1.8, 0).paint("feltRed")
    # Wool that waits.
    for i in range((4, 4, 3, 2, 1, 0)[v]):
        m.ball(0.26, 1).at(-0.75 + i * 0.52, 0.18, -0.62).paint(WOOL[i % 5])
    if v == 0:
        m.box(0.9, 0.5, 0.06).at(0, 0.95, 0.1).paint("paintWhite")
        m.box(0.6, 0.1, 0.03).at(0, 1.22, 0.14).paint("feltRed")
        m.box(0.4, 0.08, 0.03).at(0, 1.06, 0.14).paint("feltBlue")
        m.stands(3.2, 1.0)
        return
    for i in range((1, 3, 5, 7, 7)[v - 1]):
        m.box(2.3 + 0.12 * (i % 2), 0.24, 0.1).at(0, 1.66 - (i + 1) * 0.24, 0.1).paint(WOOL[i % 5])
    m.box(2.3, 0.2, 0.22).at(0, 1.66, 0.02).paint("feltRed")
    if v >= 4:
        for i in range(4 if v == 4 else 9):
            m.box(2.2 - 0.02 * i, 0.09, 0.26).at(0.05 * (i % 2), 0.02, 0.26 + i * 0.26).paint(WOOL[(i + 2) % 5])
    if v == 5:
        for i in range(7):
            m.box(0.1, 0.06, 0.24).at(-0.9 + i * 0.3, 0.02, 2.6).paint(WOOL[(i + 1) % 5])
        for x in (-1.45, 1.45):
            m.box(0.2, 0.22, 0.2).at(x, 2.12, 0).paint("lampYellow").use("lamp")
        m.light(0, 2.0, 0.6)
    m.stands(3.2, 1.0)


# Half as wide and half as deep as the ring of rails. festivalsMuffling.ts has the same numbers.
RING = (3.3, 1.95)


@dress("muffling-rails", 1, "free")
def rails(m, v):
    """A ring of rails for a train no higher than a boot."""
    count = 20
    for i in range(count):
        a = math.tau * i / count
        x, z = math.sin(a) * RING[0], math.cos(a) * RING[1]
        out = math.degrees(math.atan2(x / RING[0] ** 2, z / RING[1] ** 2))
        m.box(0.12, 0.05, 0.42).turn(out).at(x, 0.03, z).paint("plankDark")
    for off in (-0.13, 0.13):
        ring = [
            (math.sin(math.tau * i / count) * (RING[0] + off), math.cos(math.tau * i / count) * (RING[1] + off))
            for i in range(count + 1)
        ]
        m.loft([
            [(x * k, y, z * k) for k, y in ((0.99, 0.07), (1.01, 0.07), (1.01, 0.12), (0.99, 0.12))]
            for x, z in ring
        ]).paint("iron")
    m.stands()


@dress("muffling-train", 3, "free")
def train(m, v):
    """The engine, a truck of parcels, and one with somebody's teapot. Each goes towards +z."""
    for z in (-0.17, 0.17):
        for x in (-0.15, 0.15):
            m.cylinder(0.09, 0.05, 6).tilt(z=90).at(x + 0.025, 0.2, z).paint("eye")
    m.box(0.32, 0.07, 0.58).at(0, 0.22, 0).paint("iron")
    if v == 0:
        m.cylinder(0.14, 0.36, 7).tilt(x=90).at(0, 0.42, -0.08).paint("feltRed")
        m.box(0.34, 0.36, 0.22).at(0, 0.28, -0.18).paint("feltBlue")
        m.box(0.4, 0.05, 0.28).at(0, 0.64, -0.18).paint("snow")
        m.cylinder(0.05, 0.2, 6, top=0.08).at(0, 0.52, 0.16).paint("brass")
        m.box(0.12, 0.12, 0.05).at(0, 0.37, 0.29).paint("lampYellow").use("lamp")
    elif v == 1:
        m.box(0.36, 0.12, 0.56).at(0, 0.28, 0).paint("sunGold")
        for x, z, c, r in ((-0.06, -0.13, "coralPink", "paintWhite"), (0.05, 0.13, "poolTurquoise", "feltRed")):
            m.box(0.22, 0.2, 0.22).at(x, 0.36, z).paint(c)
            m.box(0.23, 0.21, 0.05).at(x, 0.36, z).paint(r)
    else:
        m.box(0.36, 0.12, 0.56).at(0, 0.28, 0).paint("feltRed")
        m.ball(0.17, 1).at(0, 0.5, 0).paint("porcelain")
        m.box(0.06, 0.06, 0.18).tilt(x=-30).at(0, 0.5, 0.2).paint("porcelain")
        m.box(0.12, 0.05, 0.12).at(0, 0.66, 0).paint("feltBlue")
    m.stands()


# ------------------------------------------------------------ what is kept


@bobber("woolly-bobble")
def bobber_bobble(m, v):
    """The best part of a hat, without the hat."""
    m.ball(0.2, 1).at(0, -0.14, 0).paint("feltRed")
    for i in range(6):
        a = math.radians(i * 60)
        m.box(0.08, 0.08, 0.08).at(math.sin(a) * 0.17, -0.02 + 0.08 * (i % 2), math.cos(a) * 0.17).paint("paintWhite")
    m.box(0.05, 0.1, 0.05).at(0, 0.22, 0).paint("sunGold")


@bobber("lost-mitten")
def bobber_mitten(m, v):
    m.box(0.26, 0.3, 0.14).at(0, -0.06, 0).paint("poolTurquoise")
    m.box(0.1, 0.16, 0.13).at(-0.17, 0.0, 0).paint("poolTurquoise")
    m.box(0.3, 0.1, 0.18).at(0, 0.22, 0).paint("paintWhite")


@decor("house-probably")
def decor_snowed_in(m, v):
    """A cottage up to its windowsills. The light is on, so somebody has given up digging."""
    m.lathe([(0.48, 0), (0.4, 0.12)], 9).paint("snow")
    m.box(0.46, 0.32, 0.36).at(0, 0.08, 0).paint("wallYellow")
    m.prism(0.5, 0.26, 0.6).turn(90).at(0, 0.4, 0).paint("roof")
    m.prism(0.42, 0.24, 0.56).turn(90).at(0, 0.48, 0).paint("snow")
    m.box(0.09, 0.22, 0.09).at(0.15, 0.55, -0.05).paint("rock")
    m.box(0.13, 0.11, 0.03).at(-0.1, 0.2, 0.18).paint("lampYellow").use("lamp")
    m.box(0.12, 0.08, 0.03).at(0.11, 0.12, 0.18).paint("door")


@decor("knitted-snowman")
def decor_snowman(m, v):
    """It will not melt. It may shrink."""
    m.ball(0.26, 1).at(0, 0, 0).paint("ivoryLight")
    m.ball(0.18, 1).at(0, 0.44, 0).paint("ivoryLight")
    m.box(0.36, 0.07, 0.36).at(0, 0.4, 0).paint("feltRed")
    m.box(0.09, 0.2, 0.05).at(0.1, 0.22, 0.22).paint("feltRed")
    for x in (-0.07, 0.07):
        m.box(0.05, 0.05, 0.04).at(x, 0.58, 0.16).paint("eye")
    m.box(0.05, 0.05, 0.14).at(0, 0.52, 0.2).paint("coralOrange")
    m.cylinder(0.15, 0.13, 7, top=0.08).at(0, 0.7, 0).paint("poolTurquoise")
    m.ball(0.06, 1).at(0, 0.82, 0).paint("sunGold")


@hat("teacosy")
def hat_teacosy(m, v):
    """With a hole at each side, for the spout and for the handle."""
    m.cylinder(0.36, 0.2, 8, top=0.35).at(0, TOP - 0.12, 0).paint("poolTurquoise").use("tint")
    m.cylinder(0.35, 0.22, 8, top=0.16).at(0, TOP + 0.08, 0).paint("poolTurquoise").use("tint")
    m.cylinder(0.375, 0.07, 8).at(0, TOP - 0.13, 0).paint("sunGold").use("trim")
    m.cylinder(0.36, 0.06, 8, top=0.34).at(0, TOP + 0.05, 0).paint("sunGold").use("trim")
    for x in (-0.36, 0.36):
        m.box(0.05, 0.13, 0.15).at(x, TOP - 0.04, 0).paint("eye")
    m.ball(0.1, 1).at(0, TOP + 0.34, 0).paint("feltRed").use("trim")


@back("longestscarf")
def back_scarf(m, v):
    """Rolled up on the back, since otherwise one treads on it, and so does everybody behind."""
    m.cylinder(0.25, 0.42, 9).tilt(z=90).at(0.21, 0.24, -0.27).paint("feltRed").use("tint")
    for x in (0.0, 0.17):
        m.cylinder(0.257, 0.08, 9).tilt(z=90).at(x, 0.24, -0.27).paint("paintWhite").use("trim")
    for i in range(3):
        m.box(0.34, 0.15, 0.05).at(0.0, -0.06 - i * 0.15, -0.47).paint("feltRed").use("trim" if i % 2 else "tint")
    for x in (-0.17, 0.17):
        m.box(0.05, 0.42, 0.04).at(x, 0.12, -0.02).paint("post")
