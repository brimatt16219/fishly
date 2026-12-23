"""
The Room Below (task 3.8), where the long riddle ends: a ring of stone round a
pool with stairs going down into it, ten small lamps, and dark rock on every
side. Its numbers are those of packages/content/src/maps/roomBelow.ts.

The camera looks down on it from any side, so nothing near the ring is higher
than a lamp: the rock rises only farther out.
"""

import math

from kit import model
from mistmere_fen import circle, plate

GROUP = "islet-room-below"
FLOOR, POOL, WALL, FAR = 0.5, 8.4, 12.8, 58


@model("isle-room-below", GROUP, sits="water")
def isle_room_below(m, v):
    # Rock without end, nearly black, in rings that rise a little as they go out.
    plate(m, circle(0, 0, 20, 28), [circle(0, 0, WALL, 28)], FLOOR + 0.25, -0.6).paint("belowRock")
    plate(m, circle(0, 0, 31, 24), [circle(0, 0, 19.6, 28)], FLOOR + 0.8, -0.6).paint("belowRock")
    plate(m, circle(0, 0, FAR, 20), [circle(0, 0, 30, 24)], FLOOR + 1.4, -0.6).paint("belowRock")
    for i in range(34):
        a = m.between(0, math.tau)
        r = m.between(14.6, 27)
        size = 0.4 + (r - 14) * 0.09
        m.rock(size).scale(1.3, 0.7, 1.1).at(r * math.cos(a), FLOOR, r * math.sin(a)).paint(
            m.pick(("belowRock", "belowRock", "fenStoneWet"))
        )
    # The ring to walk on: slabs in two rows, an old kerb at the water, and joints between.
    plate(m, circle(0, 0, WALL + 0.2, 28), [circle(0, 0, POOL, 28)], FLOOR - 0.05, -1.2).paint("fenStoneWet")
    for r0, r1, count in ((POOL, POOL + 0.55, 36), (POOL + 0.62, 10.8, 26), (10.88, WALL + 0.1, 32)):
        for i in range(count):
            a0, a1 = (i + 0.03) / count * math.tau, (i + 0.97) / count * math.tau
            corners = [(r * math.cos(a), r * math.sin(a)) for r, a in ((r0, a0), (r1, a0), (r1, a1), (r0, a1))]
            kerb = r0 == POOL
            m.land(corners, FLOOR + (0.06 if kerb else m.between(-0.015, 0.02)), FLOOR - 0.3).paint(
                "moonWhite" if kerb and i % 9 == 0 else "fenStoneTop" if kerb or m.between(0, 1) < 0.35 else "fenStone"
            )
    # The stairs in the water, all the way round, pale at every edge until it is only dark.
    steps = ((8.5, 7.3, -0.35), (7.4, 6.2, -0.8), (6.3, 5.0, -1.35), (5.1, 3.7, -2.0), (3.8, 2.4, -2.8))
    for outer, inner, deep in steps:
        plate(m, circle(0, 0, outer, 28), [circle(0, 0, inner, 28)], deep, -5).paint("fenStone")
        plate(m, circle(0, 0, inner + 0.24, 28), [circle(0, 0, inner, 28)], deep + 0.05, deep - 0.3).paint("moonWhite")
    m.land(circle(0, 0, 2.6, 16), -4.6, -5).paint("belowRock")


@model("below-lamp", GROUP)
def below_lamp(m, v):
    """One of the ten: a tin lamp on a stone, lit."""
    m.box(0.5, 0.34, 0.5).bevel(0.05).paint("fenStone")
    m.box(0.58, 0.07, 0.58).at(0, 0.32, 0).paint("fenStoneTop")
    m.cylinder(0.15, 0.06, 8).at(0, 0.39, 0).paint("bronzeDark")
    m.cylinder(0.11, 0.22, 8).at(0, 0.45, 0).paint("lantern").use("flame")
    for i in range(4):
        a = (i + 0.5) / 4 * math.tau
        m.box(0.03, 0.24, 0.03).at(0.13 * math.cos(a), 0.44, 0.13 * math.sin(a)).paint("bronze")
    m.cone(0.18, 0.12, 8).at(0, 0.67, 0).paint("bronze")
    m.cylinder(0.05, 0.03, 6).at(0, 0.78, 0).paint("bronzeDark")
    m.light(0, 0.56, 0)


@model("below-stairs", GROUP)
def below_stairs(m, v):
    """The way up: six steps between two low walls, and evening light on the last of them."""
    for i in range(6):
        m.box(1.9, 0.24 * (i + 1), 0.42).at(0, 0, -0.9 + i * 0.4).paint(
            "moonWhite" if i > 3 else "fenStoneTop" if i % 2 else "fenStone"
        )
    for side in (-1, 1):
        m.box(0.3, 1.0, 2.5).at(side * 1.1, 0, 0.1).paint("fenStone")
        m.box(0.38, 0.09, 2.6).at(side * 1.1, 0.98, 0.1).paint("fenStoneTop")
    m.box(1.3, 0.03, 0.34).at(0, 1.44, 1.1).paint("windowLit").use("flame")
