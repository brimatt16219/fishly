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


@past("ghost-bridge-half", sits="water")
def ghost_bridge_half(m, v):
    slabs(m, 2.5, 1.54)


@past("ghost-apron", sits="water")
def ghost_apron(m, v):
    """The paving along one foot of the tower: 7.8 m along z."""
    slabs(m, 2.2, 7.8)


@past("ghost-floor", sits="water")
def ghost_floor(m, v):
    """The floor of a room, 5.2 m by 4.4, with a rug on it."""
    slabs(m, 5.2, 4.4)
    m.box(4.9, 0.16, 0.14).at(0, -0.13, 2.13).paint("moonWhite")
    m.box(2.2, 0.02, 1.4).at(0.4, 0, 0).paint("ghostWall")
    m.box(1.9, 0.025, 1.1).at(0.4, 0, 0).paint("ghostCloth")


@past("old-paving", 3, sits="water")
def old_paving(m, v):
    """The same three as real old stone, for whoever has earned a way that stays: apron, bridge, half."""
    width, length = ((2.2, 7.8), (2.5, 3.04), (2.5, 1.54))[v]
    slabs(m, width, length, "fenStoneTop", "fenStone")
    for _ in range(max(1, round(length / 1.6))):
        m.box(m.between(0.3, 0.6), 0.04, m.between(0.3, 0.5)).turn(m.between(0, 80)).at(
            m.pick((-1, 1)) * (width / 2 - 0.4), 0, m.between(-length / 2 + 0.4, length / 2 - 0.4)
        ).paint("fenMoss")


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


def lantern(m, x, y, z):
    m.box(0.15, 0.2, 0.15).at(x, y, z).paint("windowLit").use("lamp")
    m.box(0.19, 0.04, 0.19).at(x, y + 0.2, z).paint("ghostCloth")
    m.box(0.02, 0.12, 0.02).at(x, y + 0.24, z).paint("ghostCloth")


@past("ghost-villager", 5)
def ghost_villager(m, v):
    """Somebody on their way with a lamp: a man, a woman, a child, an old one, one with a white face."""
    tall = (1.75, 1.64, 1.15, 1.45, 1.78)[v]
    figure(m, tall, v in (1, 3), ((-1, 166, 0), (1, 0, 118)))
    lantern(m, 0.2, tall * 0.7 - 0.62, 0.56)
    if v == 3:
        m.box(0.05, 1.0, 0.05).at(-0.32, 0, 0.16).paint("ghostPath")
        m.lathe([(0.27, tall * 0.56), (0.2, tall * 0.8)], 7).paint("ghostWall")
    if v == 4:
        m.lathe([(0.0, -0.17), (0.12, -0.06), (0.12, 0.08), (0.0, 0.17)], 7).scale(1, 1, 0.4).at(0, tall * 0.89, 0.14).paint("paintWhite")


@past("ghost-guest", 2, sits="water")
def ghost_guest(m, v):
    """The guest: a white face and a long wet hem, sitting alone; and dancing with the rest."""
    if v == 0:
        m.lathe([(0.24, 0), (0.2, 0.3), (0.22, 0.52), (0.1, 0.64)], 7).paint("ghostCloth")
        m.loft([[(-0.2, 0.0, 0.0), (0.2, 0.0, 0.0), (0.2, 0.2, 0.0), (-0.2, 0.2, 0.0)],
                [(-0.2, -0.04, 0.42), (0.2, -0.04, 0.42), (0.2, 0.14, 0.42), (-0.2, 0.14, 0.42)],
                [(-0.28, -0.75, 0.5), (0.28, -0.75, 0.5), (0.28, -0.75, 0.62), (-0.28, -0.75, 0.62)]]).paint("ghostWall")
        y = 0.62
        for side in (-1, 1):
            m.box(0.09, 0.09, 0.42).at(side * 0.2, 0.26, 0.18).paint("ghostCloth")
    else:
        m.lathe([(0.5, 0), (0.34, 0.4), (0.2, 0.84), (0.23, 1.2), (0.1, 1.34)], 8).paint("ghostCloth")
        m.lathe([(0.52, -0.02), (0.46, 0.14)], 8).paint("wisp")
        y = 1.32
        for side in (-1, 1):
            m.box(0.09, 0.66, 0.09).tilt(z=side * -74).at(side * 0.2, 1.16, 0).paint("ghostWall")
    m.ball(0.15).at(0, y, 0).paint("ghostCloth")
    m.lathe([(0.0, -0.19), (0.14, -0.07), (0.15, 0.08), (0.0, 0.19)], 8).scale(1, 1, 0.4).at(0, y + 0.16, 0.11).paint("paintWhite")
    for side in (-0.055, 0.055):
        m.box(0.05, 0.025, 0.03).at(side, y + 0.17, 0.175).paint("ghostCloth")


@past("ghost-supper")
def ghost_supper(m, v):
    """A long table with lit plates and eight chairs, the eighth pulled out."""
    m.box(2.9, 0.08, 0.8).at(0, 0.7, 0).paint("ghostPath")
    for x in (-1.2, 1.2):
        m.box(0.1, 0.7, 0.6).at(x, 0, 0).paint("ghostWall")
    for i in range(4):
        x = -1.05 + i * 0.7
        for side in (-1, 1):
            out = 0.36 if (i == 3 and side > 0) else 0
            m.cylinder(0.12, 0.03, 7).at(x, 0.78, side * 0.24).paint("windowLit").use("lamp")
            m.box(0.34, 0.06, 0.32).at(x + out, 0.4, side * (0.62 + out)).paint("ghostCloth")
            m.box(0.34, 0.5, 0.05).at(x + out, 0.44, side * (0.78 + out)).paint("ghostCloth")
            m.box(0.26, 0.4, 0.24).at(x + out, 0, side * (0.62 + out)).paint("ghostWall")
    for x in (-0.7, 0.1, 0.8):
        m.box(0.05, 0.18, 0.05).at(x, 0.78, 0).paint("paintWhite")
        m.box(0.05, 0.08, 0.05).at(x, 0.96, 0).paint("windowLit").use("lamp")


@past("ghost-doorway", sits="water")
def ghost_doorway(m, v):
    """A front door with nothing round it: two posts, a lintel, a step, and a lit pane over it. It looks to -z."""
    m.box(1.7, 0.16, 0.9).at(0, -0.02, -0.4).paint("ghostPath")
    for x in (-0.7, 0.7):
        m.box(0.2, 2.3, 0.2).at(x, 0, 0).paint("ghostPath")
    m.box(1.9, 0.22, 0.3).at(0, 2.2, 0).paint("moonWhite")
    m.box(1.2, 1.7, 0.1).at(0, 0.05, 0.04).paint("ghostCloth")
    m.box(1.2, 0.4, 0.12).at(0, 1.78, 0.02).paint("windowLit").use("window")
    m.box(0.5, 0.5, 0.12).at(0, 1.0, 0.0).paint("windowLit").use("window")
    m.pyramid(2.2, 0.5, 0.9).at(0, 2.4, 0).paint("ghostWall")


@past("ghost-garlands", sits="air")
def ghost_garlands(m, v):
    """
    Four sagging strings of small lights from the tower's eaves, 3.9 m up, to
    four ridges. The tower's middle is the origin, and the island is turned 45
    degrees under it.
    """
    ends = ((15.56, 4.3, -10.44), (-3.96, 4.2, 13.86), (-10.6, 4.2, 1.5), (1.6, 4.2, -12.05))
    for ex, ey, ez in ends:
        # From the island's directions to the model's own, which is placed turned 45 degrees.
        c = math.sqrt(0.5)
        x1, z1 = ex * c - ez * c, ex * c + ez * c
        length = math.hypot(x1, z1)
        ux, uz = x1 / length, z1 / length
        x0, z0 = ux * 2.2, uz * 2.2
        count = max(5, round((length - 2.2) / 1.1))
        spots = []
        for i in range(count + 1):
            t = i / count
            sag = 0.6 * 4 * t * (1 - t)
            spots.append((x0 + (x1 - x0) * t, 3.9 + (ey - 3.9) * t - sag, z0 + (z1 - z0) * t))
        for i, (x, y, z) in enumerate(spots[1:-1]):
            m.lathe([(0.0, -0.1), (0.09, 0.0), (0.0, 0.1)], 4).at(x, y, z).paint("wisp" if i % 2 else "windowLit").use("lamp")
