"""
Drizzle End (task 4.2): a soggy green islet under one small grey cloud that
never leaves. Its outlines are in packages/content/src/places/drizzleEnd.json
and where everything stands is in drizzleEnd.ts beside it. The cloud is stood
over it by the page (apps/client/src/isles/Cloud.ts).
"""

import math

from kit import grow, model
from near_kit import moved, outline, ring, sea_floor, shapes

_SHAPE = shapes("drizzleEnd")
GROUP = "islet-drizzle-end"
BANK = 0.5
LAWN = 0.95


def drizzle(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@drizzle("isle-drizzle-end", sits="water")
def isle_drizzle_end(m, v):
    bank = m.uneven(outline(_SHAPE["land"]["bank"]), 2.2, 0.22)
    m.land(grow(bank, 0.35), 0.24, -1.2, 1.6).paint("peat")
    m.land(bank, BANK, 0.1, 0.35).paint("thatch")
    lawn = m.uneven(outline(_SHAPE["land"]["lawn"]), 2.0, 0.2)
    m.land(grow(lawn, 0.12), LAWN - 0.12, BANK - 0.1, 0.3).paint("fenRoot")
    m.land(lawn, LAWN, LAWN - 0.14, 0.12).paint("grassDark")
    # Brighter grass where the water has not lain so long.
    for x, z, across, deep in ((6.6, -1.6, 2.6, 2.2), (-7.2, -1.6, 1.8, 2.8), (2.4, -5.8, 3.0, 1.3), (6.2, 2.6, 2.2, 1.2)):
        patch = m.uneven([(x + px * across, z + pz * deep) for px, pz in ring(1, 8)], 9, 0.18)
        m.land(patch, LAWN + 0.012, LAWN - 0.05, 0.05).paint("grass")
    # The big puddle: a wet rim, and bands of depth the page's glints play over.
    puddle = outline(_SHAPE["puddle"])
    m.land(grow(puddle, 0.28), LAWN + 0.014, LAWN - 0.05, 0.04).paint("fenRootTop")
    m.land(puddle, LAWN + 0.018, LAWN - 0.04, 0.02).paint("wallBlue")
    m.land(grow(puddle, -0.5), LAWN + 0.021, LAWN - 0.04, 0.02).paint("fishBlue")
    m.land(grow(puddle, -1.15), LAWN + 0.024, LAWN - 0.04, 0.02).paint("paintBlue")
    # And the little ones, on grass and mud alike.
    for x, z, size, top in (
        (4.9, 3.5, 0.62, LAWN), (-7.6, 2.5, 0.75, LAWN), (8.9, -2.9, 0.55, LAWN), (0.9, 3.6, 0.45, LAWN),
        (-1.6, -5.2, 0.6, LAWN), (-3.4, 6.5, 0.8, BANK), (9.4, 5.0, 0.6, BANK), (-11.9, -1.2, 0.5, BANK),
        (0.9, 6.4, 0.5, BANK), (12.1, -2.4, 0.5, BANK),
    ):
        wet = m.uneven(moved(ring(1, 7, squash=0.72), x, z, size), 9, 0.08)
        m.land(grow(wet, 0.12), top + 0.014, top - 0.04, 0.03).paint("fenRootTop")
        m.land(wet, top + 0.02, top - 0.04, 0.02).paint("wallBlue")
        m.land(grow(wet, -size * 0.42), top + 0.024, top - 0.04, 0.02).paint("fishBlue")
    sea_floor(m, bank)


@drizzle("drizzle-cloud", sits="air")
def drizzle_cloud(m, v):
    """The cloud itself, three metres over its origin, as what hangs in the air is: flat below, heaped above."""
    with m.group() as whole:
        for x, y, z, size, colour in (
            (0.0, 0.0, 0.0, 2.3, "moonWhite"), (-2.4, -0.1, 0.5, 1.8, "moonWhite"), (2.5, -0.1, -0.3, 1.9, "moonWhite"),
            (-4.2, -0.05, 0.1, 1.2, "moonWhite"), (4.4, -0.05, 0.3, 1.25, "moonWhite"),
            (0.9, 1.5, -0.4, 1.7, "moonlight"), (-1.5, 1.3, -0.5, 1.45, "moonlight"), (2.9, 1.2, -0.7, 1.15, "moonlight"),
            (0.2, 2.6, -0.9, 1.1, "moonlight"), (-0.6, -0.2, 1.3, 1.5, "moonWhite"), (1.7, -0.2, 1.2, 1.4, "moonWhite"),
        ):
            m.ball(size, 2 if size > 2 else 1).scale(1.18, 0.86, 0.95).at(x, y - size * 0.5, z).turn(m.between(0, 60)).paint(
                colour
            ).cut_below(size * 0.62)
        # Its dark flat belly, where the rain is kept.
        m.land(m.uneven(ring(4.7, 12, squash=0.42), 9, 0.25), 0.34, 0.0, -0.7).paint("fishSilver")
        m.land(m.uneven(ring(3.5, 10, squash=0.4), 9, 0.2), 0.05, -0.16, -0.5).paint("rockLight")
    whole.at(0, 3, 0)


@drizzle("drizzle-shed")
def drizzle_shed(m, v):
    """An open-fronted shed of tarred boards, with everything dry in the parish hung up in it."""
    m.box(4.6, 0.16, 2.8).paint("plankDark")
    m.box(4.5, 2.5, 0.14).at(0, 0.1, -1.3).paint("fenWood")
    for x in (-2.2, 2.2):
        m.box(0.14, 2.4, 2.5).at(x, 0.1, -0.1).paint("plankDark")
        m.box(0.2, 2.45, 0.2).at(x, 0.1, 1.2).paint("post")
    for x in (-0.95, 0.35):
        m.box(0.07, 2.2, 0.05).at(x, 0.2, -1.21).paint("bogWood")
    # The roof runs back to front, so that the front is where it all comes down.
    with m.group() as roof:
        for i in range(5):
            m.box(1.04, 0.12, 3.5).at(-2.08 + i * 1.04, 0.02 * (i % 2), 0).paint("roofBlue" if i % 3 else "paintBlue")
        m.box(1.0, 0.09, 1.0).at(0.7, 0.12, 0.5).turn(8).paint("canvasRed")
    roof.at(0, 2.7, 0.1).tilt(x=11)
    # A gutter with a spout, and the barrel under it that has never been empty.
    m.box(5.2, 0.12, 0.18).at(0, 2.22, 1.88).paint("iron")
    m.box(0.12, 0.9, 0.12).at(2.62, 1.5, 1.88).paint("iron")
    m.lathe([(0.36, 0), (0.45, 0.35), (0.45, 0.7), (0.38, 1.02)], 9).at(2.62, 0, 1.9).paint("barrel")
    m.cylinder(0.47, 0.07, 9).at(2.62, 0.28, 1.9).paint("iron")
    m.cylinder(0.36, 0.04, 9).at(2.62, 1.0, 1.9).paint("wallBlue")
    # Wellingtons in a row, no two of them a pair.
    for i, colour in enumerate(("clothMustard", "canvasRed", "leaves", "clothMustard")):
        x = -1.75 + i * 0.36
        m.box(0.16, 0.34, 0.18).at(x, 0.16, 0.7).paint(colour)
        m.box(0.16, 0.13, 0.32).at(x, 0.16, 0.8).paint(colour)
    # Coats on pegs, a shelf of jars, and a lamp.
    for x, colour, long in ((-1.6, "clothMustard", 1.0), (-0.5, "roofBlue", 1.15)):
        m.box(0.44, long, 0.16).at(x, 1.95 - long, -1.1).paint(colour)
    m.box(1.7, 0.08, 0.36).at(1.2, 1.3, -1.02).paint("woodPale")
    for i, colour in enumerate(("poolMint", "sunGold", "wallPink", "poolMint")):
        m.cylinder(0.12, 0.28, 6).at(0.6 + i * 0.4, 1.38, -1.0).paint(colour)
    m.box(1.5, 0.5, 0.5).at(1.2, 0.16, -0.9).paint("crate")
    m.box(0.26, 0.34, 0.26).at(-2.2, 1.72, 1.46).paint("lantern").use("lamp")
    m.box(0.32, 0.06, 0.32).at(-2.2, 2.06, 1.46).paint("iron")
    m.light(-2.2, 1.9, 1.5)


@drizzle("great-brolly")
def great_brolly(m, v):
    """An umbrella four metres across over the table where it is argued about."""
    m.cylinder(0.1, 3.0, 6, top=0.08).paint("trunk")
    panels = 8
    colours = ("canvasRed", "canvas")
    for i in range(panels):
        a, b = i / panels * math.tau, (i + 1) / panels * math.tau
        mid = (a + b) / 2
        edge = lambda angle, r, y: (r * math.cos(angle), y, r * math.sin(angle))
        for low, high in (((2.05, 2.28), (1.25, 2.78)), ((1.25, 2.78), (0.0, 3.1))):
            rim = [edge(a, *low), edge(b, *low)]
            top = [edge(a, *high), edge(b, *high)]
            under = lambda p: (p[0], p[1] - 0.07, p[2])
            part = m.loft([[rim[0], rim[1], under(rim[1]), under(rim[0])], [top[0], top[1], under(top[1]), under(top[0])]])
            part.paint("clothMustard" if i == 2 else colours[i % 2])
        m.box(0.07, 0.12, 0.07).at(*edge(a, 2.05, 2.12)).paint("iron")
    m.cylinder(0.12, 0.2, 6, top=0.03).at(0, 3.06, 0).paint("brass")
    # The table: a cable drum, with two mugs, a lamp and a game nobody has won.
    m.cylinder(0.32, 0.62, 8).paint("crateDark")
    m.cylinder(0.92, 0.1, 8).at(0, 0.62, 0).paint("crate")
    m.cylinder(0.7, 0.07, 8).paint("crate")
    m.box(0.52, 0.04, 0.52).at(0.3, 0.72, 0.36).turn(20).paint("ivoryLight")
    for i, (x, z) in enumerate(((0.16, 0.3), (0.34, 0.46), (0.42, 0.22))):
        m.cylinder(0.055, 0.05, 6).at(x, 0.76, z).paint("canvasRed" if i % 2 else "eye")
    for x, z, colour in ((-0.45, 0.5, "canvasBlue"), (0.6, -0.4, "clothMustard")):
        m.cylinder(0.09, 0.17, 7).at(x, 0.72, z).paint(colour)
        m.box(0.04, 0.09, 0.09).at(x + 0.11, 0.76, z).paint(colour)
    m.box(0.2, 0.27, 0.2).at(0, 1.95, 0.24).paint("lantern").use("lamp")
    m.box(0.26, 0.06, 0.26).at(0, 2.22, 0.24).paint("iron")
    m.light(0, 2.0, 0.5)
    # Two stools, each turned a little away from the other.
    for x, z in ((-1.35, 0.5), (0.6, -1.35)):
        m.cylinder(0.27, 0.4, 7, top=0.24).at(x, 0, z).paint("barrel")


@drizzle("tally-board")
def tally_board(m, v):
    """A slate on legs: days of rain, in fives. The top line has been painted over once, in hope."""
    for x in (-0.6, 0.6):
        m.box(0.1, 1.9, 0.1).at(x, 0, 0).paint("post")
    m.box(1.5, 1.1, 0.1).at(0, 0.72, 0.02).paint("woodPale")
    m.box(1.36, 0.96, 0.06).at(0, 0.79, 0.06).paint("clothNavy")
    for row in range(3):
        for block in range(3 if row else 2):
            x = -0.52 + block * 0.42
            y = 0.86 + row * 0.29
            for i in range(4):
                m.box(0.035, 0.19, 0.02).at(x + i * 0.075, y, 0.095).paint("paintWhite")
            m.box(0.04, 0.34, 0.02).tilt(z=64).at(x + 0.27, y + 0.02, 0.1).paint("paintWhite")
    m.prism(0.5, 0.2, 1.7).turn(90).at(0, 1.82, 0).paint("roofBlue")


@drizzle("wet-washing")
def wet_washing(m, v):
    """A line of washing, hung out on the first day and not dry yet."""
    for x in (-2.3, 2.3):
        m.box(0.12, 2.0, 0.12).at(x, 0, 0).tilt(z=-4 if x < 0 else 4).paint("post")
        m.box(0.5, 0.08, 0.08).at(x, 1.86, 0).paint("post")
    m.box(4.6, 0.04, 0.04).at(0, 1.84, 0).paint("rope")
    for x, wide, long, colour in (
        (-1.75, 0.62, 0.95, "paintWhite"), (-0.95, 0.5, 0.7, "canvasRed"), (-0.2, 0.75, 1.1, "wallBlue"),
        (0.72, 0.3, 0.55, "clothMustard"), (1.15, 0.3, 0.55, "clothMustard"), (1.75, 0.5, 0.8, "paintWhite"),
    ):
        m.box(wide, long, 0.06).at(x, 1.84 - long, 0).paint(colour)
        m.box(wide * 0.86, 0.07, 0.07).at(x, 1.84 - long - 0.05, 0).paint("fishSilver")
        m.box(0.05, 0.12, 0.08).at(x - wide * 0.3, 1.8, 0).paint("woodPale")
    m.box(0.7, 0.3, 0.5).at(-2.0, 0, 0.7).paint("crate")
    m.box(0.56, 0.05, 0.38).at(-2.0, 0.27, 0.7).paint("wallBlue")


@drizzle("rain-gauge")
def rain_gauge(m, v):
    """A glass that measures the rain. It has been full since it was put up."""
    m.box(0.16, 1.0, 0.16).paint("post")
    m.box(0.44, 0.08, 0.44).at(0, 0.95, 0).paint("woodPale")
    m.cylinder(0.14, 0.7, 7).at(0, 1.03, 0).paint("poolTurquoise")
    m.cylinder(0.2, 0.08, 7).at(0, 1.72, 0).paint("moonlight")
    for i in range(4):
        m.box(0.1, 0.03, 0.03).at(0.05, 1.16 + i * 0.15, 0.13).paint("clothNavy")
    m.box(0.34, 0.24, 0.04).at(0, 0.52, 0.1).paint("paintWhite")
    m.box(0.2, 0.04, 0.02).at(0, 0.66, 0.13).paint("canvasRed")
    m.box(0.24, 0.04, 0.02).at(0, 0.58, 0.13).paint("clothNavy")


@drizzle("drip-willow", 2)
def drip_willow(m, v):
    """A small willow, hanging because it is wet through."""
    tall = (2.6, 2.1)[v]
    m.cylinder(0.26, tall, 6, top=0.16).tilt(z=6 if v else -5).paint("fenRoot")
    m.ball(1.25).scale(1.1, 0.66, 1.1).at(0, tall - 0.4, 0).paint("leaves").use("leaves")
    m.ball(0.8).scale(1.1, 0.6, 1.1).at(0.25, tall + 0.35, -0.15).paint("palmLeaf").use("leaves")
    count = 11
    for i in range(count):
        a = i / count * math.tau
        long = m.between(1.0, 1.75) * (tall / 2.6)
        r = m.between(1.15, 1.45)
        m.box(0.3, long, 0.12).at(r * math.cos(a), tall + 0.22 - long, r * math.sin(a)).turn(-math.degrees(a) + 90).paint(
            ("leaves", "palmLeaf", "leavesLight")[i % 3]
        ).use("leaves")


@drizzle("stuck-brolly", 4)
def stuck_brolly(m, v):
    """Somebody's umbrella, stuck in the grass by its point or left standing open."""
    main, other = (("coralYellow", "clothMustard"), ("canvasBlue", "wallBlue"), ("coralMagenta", "blossom"), ("leaves", "leavesLight"))[v]
    with m.group() as whole:
        m.cylinder(0.035, 1.55, 5).paint("trunk")
        for i in range(8):
            a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
            corner = lambda angle, r, y: (r * math.cos(angle), y, r * math.sin(angle))
            m.loft(
                [
                    [corner(a, 0.82, 1.18), corner(b, 0.82, 1.18), corner(b, 0.8, 1.13), corner(a, 0.8, 1.13)],
                    [corner(a, 0.42, 1.46), corner(b, 0.42, 1.46), corner(b, 0.42, 1.41), corner(a, 0.42, 1.41)],
                ]
            ).paint(main if i % 2 else other)
            m.loft(
                [
                    [corner(a, 0.42, 1.46), corner(b, 0.42, 1.46), corner(b, 0.42, 1.41), corner(a, 0.42, 1.41)],
                    [(0, 1.58, 0)] * 4,
                ]
            ).paint(main if i % 2 else other)
        m.cylinder(0.04, 0.14, 5, top=0.01).at(0, 1.54, 0).paint("brass")
    whole.tilt(x=(12, -9, 14, 8)[v], z=(-10, 13, 6, -14)[v])


@drizzle("puddle-frog", 3)
def puddle_frog(m, v):
    """A frog in excellent spirits. The third is on a leaf of its own."""
    skin, light = (("palmLeaf", "leavesLight"), ("fenMossSun", "clothMustard"), ("leaves", "palmLeaf"))[v]
    lift = 0.0
    if v == 2:
        leaf = [(0.42 * math.sin(math.radians(20 + 40 * i)), 0.42 * math.cos(math.radians(20 + 40 * i))) for i in range(9)] + [(0, 0.06)]
        m.land(leaf, 0.07, 0).paint("leavesLight")
        lift = 0.06
    m.ball(0.17, 1).scale(1.05, 0.9, 1.15).at(0, lift, -0.03).paint(skin)
    m.box(0.24, 0.1, 0.08).at(0, lift + 0.07, 0.13).paint(light)
    for x in (-0.1, 0.1):
        m.ball(0.075, 1).at(x, lift + 0.24, 0.05).paint(skin)
        m.box(0.06, 0.06, 0.03).at(x, lift + 0.3, 0.12).paint("eye")
        m.box(0.1, 0.07, 0.24).turn(x * 200).at(x * 1.8, lift, -0.02).paint(skin)
        m.box(0.07, 0.05, 0.12).at(x * 1.3, lift, 0.18).paint(light)


@drizzle("duckboard")
def duckboard(m, v):
    """Slats to keep one's feet out of it."""
    for x in (-0.4, 0.4):
        m.box(0.1, 0.05, 1.9).at(x, 0, 0).paint("plankDark")
    for i in range(6):
        m.box(1.1, 0.05, 0.22).at(0.02 * (i % 2), 0.05, -0.8 + i * 0.32).turn((i % 3 - 1) * 3).paint(
            "plank" if i % 2 else "woodPale"
        )
