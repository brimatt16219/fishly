"""
The Whistling Arches (task 4.4): three arches in a row, worn out of banded
stone, each with a line of holes through its top like the holes of a flute,
and a spit of the same stone at one foot where people land.

The outlines and the sizes of the arches are game data, in
packages/content/src/places/whistling-arches.json, round the place's own
middle; the room times a sailing course by the same numbers. A pier blocks
boats and a span does not, so they are models of their own. The spans are
named as land (`isle-`), since nobody ever bumps into one.
"""

import json
import math
import os

from kit import grow, model
from rods import grip, length, plate, reel, ring_on, rod, shaft

_DATA = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "..", "..", "packages", "content", "src", "places", "whistling-arches.json",
)
with open(_DATA, encoding="utf-8") as _file:
    SHAPE = json.load(_file)

GROUP = "islet-whistling-arches"
ROCK_TOP = 0.6
# The bands the stone lies in, the same through every pier and span: how high
# each ends, its colour, and how far the wind has worn it back.
BANDS = (
    (1.0, "ashDark", 0.0),
    (1.9, "ashWarm", 0.14),
    (3.2, "dawnAshLight", 0.02),
    (3.9, "ashDark", 0.2),
    (5.5, "ashWarm", 0.05),
    (6.3, "dawnAshLight", 0.22),
    (7.6, "ashDark", 0.08),
    (8.5, "ashWarm", 0.2),
    (9.8, "dawnAshLight", 0.04),
    (10.6, "ashDark", 0.18),
    (12.0, "ashWarm", 0.03),
    (12.9, "dawnAshLight", 0.16),
    (14.2, "ashDark", 0.04),
    (15.0, "ashWarm", 0.18),
    (16.2, "dawnAshLight", 0.05),
    (17.6, "ashDark", 0.12),
)


def _bands(low, high):
    """The bands between two heights, cut to them."""
    foot = -9.0
    for top, colour, worn in BANDS:
        a, b = max(low, foot), min(high, top)
        if b - a > 0.02:
            yield a, b, colour, worn
        foot = top


@model("isle-whistling-arches", GROUP, sits="water")
def isle_whistling_arches(m, v):
    rock = m.uneven([tuple(c) for c in SHAPE["land"]["rock"]], 2.2, 0.16)
    m.land(grow(rock, 0.45), 0.24, -1.4, 0.8).paint("rockDark")
    m.land(rock, ROCK_TOP, 0.1, 0.3).paint("ashDark")
    # Bands of paler stone, worn smooth across the spit as the sea left them.
    for y, wide, colour in (
        (-3.2, 0.5, "ashWarm"), (-1.0, 0.8, "dawnAshLight"), (0.9, 0.35, "ashWarm"), (3.1, 0.6, "ashWarm"),
        (6.3, 0.9, "dawnAshLight"), (8.3, 0.4, "ashWarm"), (10.6, 0.7, "ashWarm"),
    ):
        left = -9.7 - 2.3 * math.sin(max(0, min(1, (y + 4) / 12)) * math.pi * 0.62)
        right = -4.9 - (0.9 if y < -2 else 0) - (0.5 if y > 9 else 0)
        steps = 7
        upper = [(left + (right - left) * i / steps, y - 1.7 * i / steps + m.between(-0.16, 0.16)) for i in range(steps + 1)]
        lower = [(x, z + wide * m.between(0.6, 1.3)) for x, z in reversed(upper)]
        m.land(upper + lower, ROCK_TOP + 0.04, ROCK_TOP - 0.1).paint(colour)
    # A pool the tide leaves, with a green edge.
    m.land([(-7.4, 4.2), (-6.4, 3.9), (-5.9, 4.7), (-6.6, 5.4), (-7.5, 5.1)], ROCK_TOP + 0.08, 0.5, 0.1).paint("fenMoss")
    m.land([(-7.2, 4.4), (-6.5, 4.15), (-6.15, 4.7), (-6.7, 5.15), (-7.3, 4.95)], ROCK_TOP + 0.1, 0.5).paint("poolTurquoise")
    m.land(grow(rock, 1.9), -1.1, -2.4, 3.2).paint("seabed")
    m.land(grow(rock, 5.5), -2.4, -6, 6).paint("seabedDeep")
    # Every pier stands on a skirt of its own, so that the shallows show round its foot.
    for pier in SHAPE["piers"]:
        x = (pier["left"] + pier["right"]) / 2
        wide = (pier["right"] - pier["left"]) / 2
        ring = [
            (x + (wide + 0.7) * math.cos(k / 9 * math.tau), SHAPE["row"] + (pier["deep"] / 2 + 0.6) * math.sin(k / 9 * math.tau))
            for k in range(9)
        ]
        m.land(m.uneven(ring, 4, 0.25), -0.7, -2.2, 1.6).paint("seabed")
        m.land(grow(ring, 2.2), -2.2, -6, 4).paint("seabedDeep")


@model("whistling-pier", GROUP, variants=4, sits="water")
def whistling_pier(m, v):
    """One of the four legs the arches stand on, round its own middle."""
    pier = SHAPE["piers"][v]
    wide, deep = (pier["right"] - pier["left"]) / 2, pier["deep"] / 2
    sides = [SHAPE["arches"][i] for i in (v - 1, v) if 0 <= i < 3]
    height = max(arch["springs"] for arch in sides) + (3.0 if len(sides) > 1 else 1.7)
    shape = [m.between(0.94, 1.04) for _ in range(9)]
    # Through the one by the spit goes a way: from the hanging bridge of Highlorn to the stair down.
    beds = [*_bands(-1.2, 8.5), *_bands(11.8, 13.4)] if v == 1 else _bands(-1.2, height)
    for i, (low, high, colour, worn) in enumerate(beds):
        # Broad at the foot, narrow at the waist, and out again to carry the arch.
        t = max(0.0, low) / height
        waist = 1.0 - 0.17 * math.sin(math.pi * min(1, t * 1.1))
        lean = 0.12 * math.sin(i * 1.7)
        ring = [
            (
                (wide * waist - worn) * shape[k] * math.cos((k + 0.5) / 9 * math.tau) * 1.06 + lean,
                (deep * waist - worn) * shape[(k + i) % 9] * math.sin((k + 0.5) / 9 * math.tau) * 1.06,
            )
            for k in range(9)
        ]
        m.land(ring, high, low, 0.1 if i % 3 else 0.02).paint("rockDark" if high < 0.4 else colour)
    if v == 1:
        for side in (-1, 1):
            for low, high, colour, worn in _bands(8.4, 11.9):
                m.box(0.55 - worn * 0.5, high - low + 0.02, deep * 1.5 - worn).at(side * 1.92, low, 0).paint(colour)
    # Weed and wet stone at the waterline.
    ring = [
        ((wide + 0.18) * math.cos(k / 9 * math.tau), (deep + 0.18) * math.sin(k / 9 * math.tau)) for k in range(9)
    ]
    m.land(ring, 0.28, -1.0, 0.25).paint("rockDark")
    for k in range(5):
        a = m.between(0, math.tau)
        m.box(0.5, 0.5, 0.2).turn(-math.degrees(a) + 90).at(
            (wide + 0.1) * math.cos(a), 0.0, (deep + 0.1) * math.sin(a)
        ).paint("fenMoss")
    # A lamp on a bracket each side, for whoever goes through by night.
    for side in (-1, 1):
        z = side * (deep * 0.9 + 0.1)
        m.box(0.08, 0.08, 0.7).at(0, 3.5, z + side * 0.2).paint("iron")
        m.box(0.26, 0.34, 0.26).at(0, 3.1, z + side * 0.48).paint("lantern").use("lamp")
        m.pyramid(0.38, 0.16, 0.38).at(0, 3.44, z + side * 0.48).paint("iron")
        m.light(0, 3.2, z + side * 0.62)
    if v in (0, 3):
        # The outer piers end in the open, with grass on their heads.
        top = [((wide - 0.5) * math.cos(k / 7 * math.tau), (deep - 0.6) * math.sin(k / 7 * math.tau)) for k in range(7)]
        m.land(top, height + 0.18, height - 0.1, 0.25).paint("stormMoss")


@model("isle-arch-span", GROUP, variants=3, sits="air")
def arch_span(m, v):
    """The stone over one opening, round the opening's middle: bands of it, and a flute's holes."""
    arch = SHAPE["arches"][v]
    left, right = SHAPE["piers"][v], SHAPE["piers"][v + 1]
    half = (right["left"] - left["right"]) / 2
    reach = half + 1.5
    columns = 20

    def under(x):
        # Half a flattened ring, a little lopsided, as wind cuts and masons do not.
        t = min(1.0, abs(x) / half)
        return arch["springs"] + (arch["clear"] - arch["springs"]) * (1 - t ** 2.3) ** 0.5

    def over(x):
        t = abs(x - 0.6) / (reach + 0.6)
        return arch["top"] - (arch["top"] - arch["springs"] - 1.7) * t ** 2.4

    def deep(x):
        return (1.35 + 0.65 * (abs(x) / reach) ** 1.6) * (1 + 0.08 * v)

    edges = [-reach + 2 * reach * i / columns for i in range(columns + 1)]
    for i, (a, b) in enumerate(zip(edges, edges[1:])):
        middle = (a + b) / 2
        lows = (under(a), under(b))
        highs = (over(a), over(b))
        for low, high, colour, worn in _bands(min(lows), max(highs)):
            ya = (max(low, min(lows[0], high)), min(high, max(highs[0], low)))
            yb = (max(low, min(lows[1], high)), min(high, max(highs[1], low)))
            if max(ya[1] - ya[0], yb[1] - yb[0]) < 0.05:
                continue
            z = deep(middle) - worn + m.between(-0.05, 0.05)
            m.loft(
                [
                    [(a, ya[0], -z), (a, ya[1], -z), (a, ya[1], z), (a, ya[0], z)],
                    [(b, yb[0], -z), (b, yb[1], -z), (b, yb[1], z), (b, yb[0], z)],
                ]
            ).paint(colour)
    # The holes that whistle, right through, front and back, with worn lips.
    count = arch["holes"]
    for k in range(count):
        x = (k - (count - 1) / 2) * (2 * half * 0.62 / max(1, count - 1))
        y = (under(x) + over(x)) / 2 + 0.08
        size = 0.34 + 0.05 * v + (0.06 if k % 2 else 0)
        for side in (-1, 1):
            z = side * (deep(x) + 0.03)
            m.cylinder(size + 0.13, 0.08, 8).tilt(x=side * 90).at(x, y, z - side * 0.02).paint("ivoryLight")
            m.cylinder(size, 0.1, 8).tilt(x=side * 90).at(x, y, z).paint("bogWood")
    # Turf along the top, hanging over the edge here and there.
    for k in range(7 + 2 * v):
        x = m.between(-reach * 0.86, reach * 0.86)
        y = over(x)
        m.ball(m.between(0.45, 0.8)).scale(1.5, 0.45, 1.1).at(x, y - 0.12, m.between(-0.7, 0.7)).paint(
            m.pick(("stormMossLight", "weedGrey", "stormMoss"))
        )
    for k in range(4 + v):
        x = m.between(-reach * 0.7, reach * 0.7)
        side = m.pick((-1, 1))
        m.box(0.12, m.between(0.6, 1.3), 0.1).at(x, over(x) - 1.1, side * (deep(x) + 0.04)).paint(
            m.pick(("stormMoss", "weedGrey"))
        ).use("leaves")


@model("arch-vane", GROUP)
def arch_vane(m, v):
    """The post of a weather vane, and a rose of the winds on it. The page turns its arm."""
    m.rock(0.5).paint("kilnBrick")
    m.cylinder(0.09, 3.2, 6, top=0.06).paint("post")
    for turn in (0, 90):
        m.box(1.0, 0.06, 0.06).turn(turn).at(0, 2.5, 0).paint("iron")
    for x, z in ((0.5, 0), (-0.5, 0), (0, 0.5), (0, -0.5)):
        m.box(0.14, 0.14, 0.14).at(x, 2.46, z).paint("brass")


@model("arch-vane-arm", GROUP, sits="joint")
def arch_vane_arm(m, v):
    """A brass fish swimming into the wind, its nose to +z, on the vane's post."""
    m.box(0.07, 0.07, 1.5).at(0, 0, 0).paint("brass")
    m.ball(0.3).scale(0.42, 0.72, 1.5).at(0, 0.02, 0.28).paint("brass")
    m.loft([[(-0.04, 0.05, -0.5), (0.04, 0.05, -0.5), (0.04, 0.35, -0.5), (-0.04, 0.35, -0.5)],
            [(-0.04, -0.12, -0.95), (0.04, -0.12, -0.95), (0.04, 0.6, -0.95), (-0.04, 0.6, -0.95)]]).paint("canvasRed")
    m.box(0.05, 0.2, 0.3).at(0, 0.4, 0.25).paint("canvasRed")
    m.box(0.3, 0.08, 0.08).at(0, 0.3, 0.55).paint("eye")


@model("course-slate", GROUP)
def course_slate(m, v):
    """A tall slate in a frame of driftwood, chalked with times, and a sand-glass on its shelf."""
    for x in (-0.72, 0.72):
        m.box(0.13, 2.1, 0.13).at(x, 0, 0).paint("woodPale")
    m.box(1.75, 0.13, 0.16).at(0, 2.02, 0).paint("woodPale")
    m.box(1.36, 1.25, 0.08).at(0, 0.74, 0).paint("dropRock")
    # Three small arches at the head of the slate, and the times under them.
    for i, x in enumerate((-0.4, 0, 0.4)):
        for side in (-1, 1):
            m.box(0.05, 0.17, 0.02).at(x + side * 0.1, 1.68, 0.05).paint("paintWhite")
        m.box(0.25, 0.05, 0.02).at(x, 1.84, 0.05).paint("paintWhite")
    for i, (wide, much) in enumerate(((0.5, 0.26), (0.38, 0.3), (0.56, 0.24), (0.42, 0.28))):
        y = 1.5 - i * 0.18
        m.box(wide, 0.06, 0.02).at(-0.5 + wide / 2, y, 0.05).paint("paintWhite")
        m.box(much, 0.06, 0.02).at(0.38, y, 0.05).paint("coralYellow" if i == 0 else "paintWhite")
    m.box(1.5, 0.08, 0.34).at(0, 0.62, 0.12).paint("plank")
    with m.group() as glass:
        for y in (0, 0.4):
            m.box(0.26, 0.05, 0.26).at(0, y, 0).paint("trunk")
        m.cylinder(0.1, 0.19, 6, top=0.02).at(0, 0.04, 0).paint("sand")
        m.cylinder(0.02, 0.18, 6, top=0.1).at(0, 0.22, 0).paint("ice")
    glass.at(0.46, 0.7, 0.14)
    m.box(0.1, 0.06, 0.06).at(-0.3, 0.7, 0.18).paint("paintWhite")


@model("wind-shelter", GROUP)
def wind_shelter(m, v):
    """Half a boat stood on its end out of the wind: a seat in it, a lamp, and pipes that chime."""
    # The hull, stood on its transom with its keel to the back.
    rings = []
    for y, wide, deep in ((0.0, 1.05, 0.95), (0.9, 1.12, 1.0), (1.9, 0.98, 0.9), (2.7, 0.62, 0.62), (3.25, 0.12, 0.2)):
        rings.append((y, wide, deep))
    for inner, colour in ((0.0, "canvasBlue"), (0.09, "woodPale")):
        for (y0, w0, d0), (y1, w1, d1) in zip(rings, rings[1:]):
            for side in (-1, 1):
                a0, a1 = (w0 - inner) * side, (w1 - inner) * side
                m.loft(
                    [
                        [(a0, y0, 0.35 - inner * 0.2), (a0 * 0.94, y0, 0.35 - inner * 0.2), (side * 0.02, y0, -d0 + inner + 0.06), (side * 0.02, y0, -d0 + inner)],
                        [(a1, y1, 0.35 - inner * 0.2), (a1 * 0.94, y1, 0.35 - inner * 0.2), (side * 0.02, y1, -d1 + inner + 0.06), (side * 0.02, y1, -d1 + inner)],
                    ]
                ).paint(colour)
    m.box(0.1, 3.1, 0.12).at(0, 0, -0.98).paint("plankDark")
    m.box(1.7, 0.1, 0.5).at(0, 0.44, -0.22).paint("plank")
    m.box(1.3, 0.08, 0.4).at(0, 0.54, -0.22).paint("canvasRed")
    # The lamp in its peak.
    m.box(0.2, 0.26, 0.2).at(0, 2.1, 0.1).paint("lantern").use("lamp")
    m.box(0.04, 0.4, 0.04).at(0, 2.36, 0.1).paint("iron")
    m.light(0, 2.1, 0.3)
    # Five pipes on a bar out to one side, each a different length.
    m.box(0.1, 2.6, 0.1).at(2.0, 0, 0).paint("woodPale")
    m.box(1.2, 0.09, 0.09).at(1.5, 2.45, 0).paint("woodPale")
    for i, long in enumerate((0.55, 0.7, 0.9, 1.1, 1.35)):
        m.cylinder(0.055, long, 5).at(1.2 + i * 0.17, 2.4 - long, 0.0).paint("bronze" if i % 2 else "brass")


# --- What the arches are remembered by ------------------------------------------------------------


@model("bobber-weathercock", "bobbers", sits="water")
def weathercock(m, v):
    """A brass cock on a cork, turning to whatever wind there is."""
    m.cylinder(0.17, 0.16, 8, top=0.14).at(0, -0.06, 0).paint("woodPale")
    m.cylinder(0.175, 0.05, 8).at(0, 0.0, 0).paint("canvasRed")
    m.box(0.04, 0.22, 0.04).at(0, 0.1, 0).paint("iron")
    m.box(0.36, 0.035, 0.035).at(0, 0.15, 0).paint("iron")
    m.ball(0.1).scale(0.5, 0.9, 1.35).at(0, 0.27, 0).paint("brass")
    m.box(0.05, 0.16, 0.07).at(0, 0.36, 0.1).paint("brass")
    m.box(0.04, 0.07, 0.1).at(0, 0.5, 0.11).paint("coralRed")
    m.box(0.035, 0.04, 0.06).at(0, 0.43, 0.17).paint("sunGold")
    for i, tip in enumerate((20, 45, 70)):
        m.box(0.04, 0.2, 0.05).tilt(x=-tip).at(0, 0.34, -0.1).paint("sunGold" if i % 2 else "canvasRed")


@rod("windpipe-rod")
def windpipe(m, v):
    """A pipe of bronze and bone, the rest of the pipes hung under it from long to short, and a scarf that always blows."""
    shaft(m, 0.06, 0.044, ["bronze", "ivoryLight"], pieces=7, sides=5)
    grip(m, "clothPurple", 0.06)
    ring_on(m, -0.28, "brass", 0.08, 0.06)
    reel(m, "bronzeDark", "coralYellow", 0.09)
    for i in range(3):
        m.box(0.06, 0.03, 0.06).at(0, 0.04, 0.6 + i * 0.26).paint("bogWood")
    # The pipes, the longest nearest the hand.
    for i in range(6):
        long = 0.42 - i * 0.055
        m.box(0.09, long, 0.09).at(0, -0.04 - long, 0.5 + i * 0.13).paint("brass" if i % 2 else "bronze")
    m.box(0.13, 0.07, 0.8).at(0, -0.15, 0.82).paint("coralYellow")
    # The scarf, tied near the tip.
    ring_on(m, 1.66, "canvasRed", 0.075, 0.09, 5)
    wave = [((1.68, 0.02), (1.58, 0.02)), ((1.58, 0.24), (1.46, 0.16)), ((1.32, 0.3), (1.3, 0.17)), ((1.08, 0.38), (1.02, 0.26)), ((0.8, 0.36), (0.84, 0.22))]
    for i, ((a, b), (c, d)) in enumerate(zip(wave, wave[1:])):
        plate(m, [a, c, d, b], "canvasRed" if i % 2 else "coralYellow", 0.07)
