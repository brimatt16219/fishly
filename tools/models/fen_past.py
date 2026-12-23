"""
The village as it was (task 3.4): what stands up out of the water of Mistmere
Fen while the bell rings. A file of its own, fetched after the island's.

Streets are solid, with a line of light along both sides, so they hold whoever
walks on them. Everything else is drawn so that it can be seen through, and
does not.
"""

import math

from kit import model

GROUP = "islet-mistmere-fen-past"


def past(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def slabs(m, width, length, colour="ghostPath", edge="moonWhite"):
    rows = round(length / 0.76)
    deep = length / rows
    for i in range(rows):
        z = -length / 2 + (i + 0.5) * deep
        cut = m.between(-0.35, 0.35)
        for x0, x1 in ((-width / 2 + 0.16, cut), (cut, width / 2 - 0.16)):
            m.box(x1 - x0 - 0.05, 0.1, deep - 0.05).at((x0 + x1) / 2, -0.1, z).paint(colour)
    m.box(width - 0.1, 0.12, length).at(0, -0.22, 0).paint("ghostWall")
    for side in (-1, 1):
        m.box(0.14, 0.16, length).at(side * (width / 2 - 0.07), -0.13, 0).paint(edge)


@past("ghost-bridge", sits="water")
def ghost_bridge(m, v):
    slabs(m, 2.5, 3.04)


def figure(m, tall, skirt, arms):
    """Somebody of the past, a little over two metres to the hat: a long coat or a skirt, and a pale head."""
    m.lathe([(0.36 if skirt else 0.24, 0), (0.2, tall * 0.5), (0.23, tall * 0.74), (0.1, tall * 0.82)], 7).paint(
        "ghostCloth"
    )
    m.lathe([(0.21, tall * 0.5), (0.2, tall * 0.55)], 7).paint("ghostWall")
    m.ball(0.15).at(0, tall * 0.8, 0).paint("ghostPath")
    if skirt:
        m.ball(0.1).at(0, tall * 0.92, -0.1).paint("ghostCloth")
    else:
        m.cylinder(0.2, 0.05, 7).at(0, tall * 0.95, 0).paint("ghostCloth")
        m.cylinder(0.13, 0.12, 7).at(0, tall * 0.97, 0).paint("ghostCloth")
    for side, up, out in arms:
        m.box(0.09, 0.62, 0.09).tilt(x=out, z=up).at(side * 0.2, tall * 0.7, 0).paint("ghostWall")


@past("ghost-dancers", 2)
def ghost_dancers(m, v):
    """Two people turning together, one hand on a shoulder and one held out."""
    with m.group() as one:
        figure(m, 1.75, False, ((-1, 80, 12), (1, -60, 40)))
    one.at(0, 0, -0.32)
    with m.group() as other:
        figure(m, 1.62, True, ((-1, 78, 12), (1, -52, 44)))
    other.at(0, 0, 0.34).turn(180)
    if v:
        # The skirt flies out as they turn.
        m.lathe([(0.62, 0.06), (0.4, 0.5), (0.2, 0.8)], 8).at(0.04, 0, 0.4).paint("ghostWall")
