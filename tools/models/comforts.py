"""
The comforts (tasks 5.60 and 5.101): the star that comes down and what is left
of it under glass, the finds of a morning on the shore, and the board for the
day's heaviest fish. A find lies on open sand and is drawn at about sixteen
pixels a metre, so each is one plain shape, larger than it would be.
"""

import math

from aquarium import decor
from kit import model


def star(m, size, thick, color, edge, slot="flame"):
    """A star of five blunt points standing on its foot, facing +z."""
    outline = []
    for i in range(10):
        a = math.radians(i * 36)
        r = size if i % 2 == 0 else size * 0.5
        outline.append((math.sin(a) * r, math.cos(a) * r))
    ring = lambda k, z: [(x * k, y * k, z) for x, y in outline]
    with m.group() as g:
        m.loft([ring(1, -thick / 2), ring(1, thick / 2)]).paint(edge).use(slot)
        for side in (1, -1):
            m.loft([ring(0.72, side * thick / 2), ring(0.3, side * thick)]).paint(color).use(slot)
    return g


@model("fallen-star", "props")
def fallen_star(m, v):
    """Half in the ground it fell on, with sand thrown up about it. A piece is broken off by each who comes."""
    for i in range(9):
        a = i * math.tau / 9
        m.rock(0.17 + (i % 3) * 0.05, 0.25).at(math.sin(a) * 1.02, 0, math.cos(a) * 1.02).paint(
            "ashLight" if i % 3 == 0 else "ashWarm"
        )
    m.cylinder(0.92, 0.05, 10).at(0, 0, 0).paint("blackSandLight")
    star(m, 0.95, 0.34, "sparkWhite", "sunGold").tilt(z=-16, x=-14).at(0, 0.93, 0)
    for x, z, s in ((0.62, 0.5, 0.13), (-0.66, 0.42, 0.1), (0.2, 0.74, 0.08)):
        m.ball(s, 1).at(x, 0.05, z).paint("sunGold").use("flame")
    m.light(0, 0.9, 0.2)
    m.stands()


@decor("star-under-glass")
def star_under_glass(m, v):
    m.cylinder(0.3, 0.1, 10).at(0, 0, 0).paint("plankDark")
    m.cylinder(0.26, 0.05, 10).at(0, 0.1, 0).paint("brass")
    m.box(0.05, 0.16, 0.05).at(0, 0.15, 0).paint("brass")
    star(m, 0.19, 0.09, "sparkWhite", "sunGold").at(0, 0.46, 0)
    # The glass is ribs and a knob: a clear dome would be a smear at this size.
    for i in range(4):
        a = math.radians(45 + i * 90)
        x, z = math.sin(a) * 0.235, math.cos(a) * 0.235
        m.box(0.03, 0.5, 0.03).at(x, 0.15, z).paint("ice")
    m.lathe([(0.25, 0.64), (0.2, 0.74), (0.09, 0.8), (0, 0.82)], 8).paint("ice")
    m.ball(0.05, 1).at(0, 0.8, 0).paint("brass")
    m.light(0, 0.46, 0.1)


@model("washed-find", "props", 5)
def shore_find(m, v):
    """Washed up in the night, in the order of `shore.kinds`: a shell, sea glass, a float, a boot, a striped stone."""
    m.stands()
    if v == 0:
        # A fan, standing in the sand.
        for i in range(7):
            turn = -60 + i * 20
            with m.group() as rib:
                m.loft([
                    [(-0.03, 0, 0.05), (0.03, 0, 0.05), (0.03, 0, -0.05), (-0.03, 0, -0.05)],
                    [(-0.09, 0.4, 0.09), (0.09, 0.4, 0.09), (0.09, 0.4, -0.05), (-0.09, 0.4, -0.05)],
                    [(-0.05, 0.48, 0.04), (0.05, 0.48, 0.04), (0.05, 0.48, -0.04), (-0.05, 0.48, -0.04)],
                ]).paint("coralPink" if i % 2 else "blossomLight")
            rib.tilt(z=turn).at(0, 0.06, 0)
        m.box(0.26, 0.1, 0.16).at(0, 0, 0).paint("coralPink")
    elif v == 1:
        for x, z, s, c in ((0, 0, 0.24, "poolTurquoise"), (0.34, 0.14, 0.17, "glassPale"), (-0.27, 0.2, 0.16, "glassGreen")):
            m.rock(s, 0.12).at(x, 0, z).paint(c)
    elif v == 2:
        with m.group() as body:
            m.ball(0.28, 2).at(0, 0, 0).paint("paintRed")
            m.cylinder(0.29, 0.13, 10).at(0, 0.215, 0).paint("paintWhite")
            m.cylinder(0.05, 0.3, 6).at(0, 0.5, 0).paint("woodPale")
        body.tilt(z=-32).at(-0.08, 0.02, 0)
        m.lathe([(0.16, 0), (0.25, 0.04), (0.22, 0.09), (0.14, 0.07)], 8).at(0.36, 0, 0.16).paint("rope")
    elif v == 3:
        m.box(0.24, 0.09, 0.62).at(0, 0, 0.1).paint("hairDark")
        m.box(0.22, 0.17, 0.3).at(0, 0.09, 0.24).paint("clothMustard")
        m.cylinder(0.14, 0.46, 8, 0.16).at(0, 0.09, -0.06).paint("clothMustard")
        m.cylinder(0.175, 0.07, 8).at(0, 0.5, -0.06).paint("paintWhite")
    else:
        m.lathe([(0.2, 0), (0.33, 0.09), (0.35, 0.16)], 9).paint("rockDark")
        m.lathe([(0.355, 0.16), (0.35, 0.25)], 9).paint("paintWhite")
        m.lathe([(0.35, 0.25), (0.26, 0.36), (0, 0.4)], 9).paint("rockDark")


@model("heaviest-board", "props")
def heaviest_board(m, v):
    """The day's heaviest, chalked up: a slate under a hook, with a great plank fish over it, facing +z."""
    for x in (-0.8, 0.8):
        m.cylinder(0.08, 2.3, 6).at(x, 0, 0).paint("post")
    m.box(1.8, 1.2, 0.1).at(0, 0.7, 0).paint("plankDark")
    m.box(1.6, 1.0, 0.04).at(0, 0.8, 0.06).paint("blackSand")
    for i, w in enumerate((1.05, 0.8, 0.9, 0.6)):
        m.box(0.1, 0.07, 0.02).at(-0.66, 1.62 - i * 0.22, 0.09).paint("sunGold" if i == 0 else "paintWhite")
        m.box(w, 0.07, 0.02).at(-0.5 + w / 2, 1.62 - i * 0.22, 0.09).paint("sunGold" if i == 0 else "paintWhite")
    m.box(1.8, 0.07, 0.2).at(0, 0.64, 0.05).paint("woodPale")
    m.box(1.9, 0.1, 0.12).at(0, 2.06, 0).paint("post")
    # The fish.
    body = [(-0.62, 0), (-0.3, 0.22), (0.15, 0.27), (0.5, 0.12), (0.66, 0), (0.5, -0.12), (0.15, -0.27), (-0.3, -0.22)]
    face = lambda z: [(x, y + 2.42, z) for x, y in body]
    m.loft([face(-0.06), face(0.06)]).paint("fishBlue")
    tail = lambda z: [(-0.55, 2.42, z), (-0.95, 2.7, z), (-0.84, 2.42, z), (-0.95, 2.14, z)]
    m.loft([tail(-0.05), tail(0.05)]).paint("roofBlue")
    m.box(0.09, 0.09, 0.03).at(0.4, 2.44, 0.06).paint("eye")
    m.box(0.5, 0.1, 0.03).at(0.05, 2.24, 0.05).paint("fishSilver")
    m.stands(1.9, 0.4)
