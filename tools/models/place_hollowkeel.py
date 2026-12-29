"""
The ground of Hollowkeel (task 5.133), the shipwreck coast: grey sand and dark moor
round a cove, in seven parts, with a galleon as large as a hill broken across the
middle of it. Its outlines come from `shape_hollowkeel.py`, and what stands where is
in packages/content/src/places/hollowkeel. The ship is in `place_hollowkeel_ship.py`
and everything else that was made for the island in `place_hollowkeel_things.py`.
"""

import math

from big_ground import lay, lay_ways
from kit import grow, model
from near_kit import moved, outline, ring, shapes
from place_frostspire import blotches, flat, patch
from place_old_daylight import floor, rim

SHAPE = shapes("hollowkeel")
Y = SHAPE["levels"]
SAND = ("boneOldShade", ("bluffRock", "ivoryDark", "boneOldDark"))
MOOR = ("stormMoss", ("weedGrey", "mossBlueDark", "stormMossLight", "weedDark"))
WAYS = {"sand": ("ivoryDark", "bluffRock"), "lawn": ("thatch", "thatchWet")}
HILL = outline(SHAPE["hill"])


def ground(name):
    return model("isle-hollowkeel-" + name, "islet-hollowkeel-" + name, sits="water")


@ground("ship")
def ship(m, v):
    lay(m, SHAPE, "ship", SAND, MOOR, many=(34, 8))
    lay_ways(m, SHAPE, "ship", WAYS)
    # The floor of her hold: what is left of its boards, on the sand, with the sand coming in.
    y = Y["hold"]
    for x0, x1 in ((-31.4, -8.6), (9, 38)):
        m.box(x1 - x0, y - 0.3, 12.2).at((x0 + x1) / 2, 0.24, -12.2).paint("bogWood")
        for i in range(8):
            z = -17.5 + i * 1.5
            a, b = x0 + 0.2 + m.between(0, 1.2), x1 - 0.2 - m.between(0, 1.6)
            flat(m, [(a, z - 0.62), (a, z + 0.62), (b, z + 0.62), (b, z - 0.62)], y + 0.015).paint(
                ("stormPlankDark", "fenWood", "stormPlank")[i % 3]
            )
        # A bank of sand against her side, up to the boards.
        m.land([(x0 - 0.6, -6.4), (x1 + 0.6, -6.4), (x1, -5.7), (x0, -5.7)], y - 0.04, 0.4, 1.7).paint("ivoryDark")
    # Where the reef came through: the rocks that did it.
    for x, z, size, high in ((-4.2, -13.8, 1.9, 1.5), (2.4, -10.4, 1.5, 1.1), (-1.4, -3.6, 1.2, 0.6), (3.2, -1.4, 1.0, 0.4), (-3.4, 3.2, 1.2, 0.5)):
        for k, (grown, top, colour) in enumerate(((1.25, high * 0.45, "stormSlateDark"), (0.85, high, "stormSlate"))):
            m.land(m.uneven(moved(ring(size * grown, 8), x + k * 0.2, z), 9, 0.2), top, -2.4, 0.7).paint(colour)


@ground("row")
def row(m, v):
    lay(m, SHAPE, "row", SAND, MOOR, many=(22, 30))
    lay_ways(m, SHAPE, "row", WAYS)


@ground("drizzle")
def drizzle(m, v):
    """The corner where it always rains, so it is the only green one."""
    lay(m, SHAPE, "drizzle", SAND, MOOR, many=(8, 14))
    lay_ways(m, SHAPE, "drizzle", WAYS)
    x, z = SHAPE["spots"]["drizzle"]
    y = Y["lawn"]
    for across, deep, colour in ((13.4, 14.5, "stormMossLight"), (11.2, 12.0, "fenMoss")):
        flat(m, m.uneven([(x + px * across * (0.9 if px < 0 else 0.62), z + pz * deep) for px, pz in ring(1, 14)], 9, 0.5), y + 0.02).paint(colour)
    for px, pz, across, deep in ((5, -6, 2.6, 2.0), (-6.4, -2.6, 1.8, 2.6), (1, -7.4, 3.0, 1.3), (4, 5.4, 2.0, 1.4), (-5, 8, 2.6, 1.6)):
        patch(m, x + px, z + pz, across, deep, y + 0.02, "stormMoss", corners=8)
    puddle = outline(SHAPE["puddle"])
    for by, up, colour in ((0.28, 0.034, "fenRootTop"), (0, 0.04, "wallBlue"), (-0.5, 0.046, "fishBlue"), (-1.15, 0.052, "paintBlue")):
        flat(m, grow(puddle, by) if by else puddle, y + up).paint(colour)
    for px, pz, size in ((3.9, 3.5, 0.62), (-7.6, 2.5, 0.75), (4.9, -2.9, 0.55), (0.9, 3.6, 0.45), (-1.6, -5.2, 0.6), (-3.4, 6.5, 0.8), (0.9, 6.4, 0.5), (-8.4, -4.2, 0.6)):
        wet = m.uneven(moved(ring(1, 7, squash=0.72), x + px, z + pz, size), 9, 0.08)
        for by, up, colour in ((0.12, 0.036, "fenRootTop"), (0, 0.042, "wallBlue"), (-size * 0.42, 0.048, "fishBlue")):
            flat(m, grow(wet, by) if by else wet, y + up).paint(colour)


@ground("graves")
def graves(m, v):
    lay(m, SHAPE, "graves", SAND, MOOR, many=(18, 30))
    lay_ways(m, SHAPE, "graves", WAYS, only=("round",))
    # Sexton's Hill, on a wall of old stone, with one ramp up to it.
    top = Y["hill"]
    floor(m, HILL, top).paint("weedGrey")
    rim(m, HILL, top, top - 0.5, 0.12).paint("weedDark")
    rim(m, HILL, top - 0.5, Y["lawn"] - 0.1, 0.7).paint("stormSlate")
    for i, ((ax, az), (bx, bz)) in enumerate(zip(HILL, HILL[1:] + HILL[:1])):
        for y, k in ((1.2, 0.3), (2.0, 0.65), (2.7, 0.45)):
            if (i + int(y * 10)) % 3 == 0:
                continue
            x, z = ax + (bx - ax) * k, az + (bz - az) * k
            m.box(m.between(1.4, 2.4), 0.6, 0.5).at(x, y - 0.3, z).turn(math.degrees(math.atan2(-(bz - az), bx - ax))).paint(
                ("stormSlateLight", "stormSlateDark")[i % 2]
            )
    blotches(m, HILL, top, ("stormMoss", "stormMossLight", "thatchWet"), 26, (0.9, 2.6))
    ramp = SHAPE["ramp"]
    x, half, z0, z1 = ramp["x"], ramp["half"], ramp["top"], ramp["foot"]
    low = Y["lawn"]
    m.loft([
        [(x - half - 0.4, low - 0.2, z), (x + half + 0.4, low - 0.2, z), (x + half, y, z), (x - half, y, z)]
        for z, y in ((z0 - 0.6, top + 0.01), (z0 + 0.6, top + 0.01), (z1, low + 0.02))
    ]).paint("bluffRockDark")
    steps = 13
    for i in range(steps):
        t = (i + 0.5) / steps
        m.box(half * 1.9, 0.2, 0.5).at(x + m.between(-0.1, 0.1), top + (low - top) * t - 0.1, z0 + 0.6 + (z1 - z0 - 0.6) * t).paint(
            "bluffRock" if i % 2 else "stormSlateLight"
        )


@ground("light")
def light(m, v):
    lay(m, SHAPE, "light", SAND, MOOR, many=(20, 34))
    lay_ways(m, SHAPE, "light", WAYS)


@ground("sands")
def sands(m, v):
    """Everybody has been told there is a chest here, and everybody has dug."""
    lay(m, SHAPE, "sands", SAND, MOOR, many=(26, 6))
    lay_ways(m, SHAPE, "sands", WAYS)
    for x, z, size in ((70, -6, 1.6), (76, 4, 1.2), (66, 4, 1.0), (90, -8, 1.4), (92, 8, 1.1), (88, 18, 1.3), (62, -8, 0.9), (73, 17, 1.2)):
        pit = m.uneven(moved(ring(size, 9), x, z), 9, 0.12)
        m.land(m.uneven(moved(ring(size * 0.8, 8, squash=0.7), x + size * 1.35, z - size * 0.7), 9, 0.1), 0.86, 0.45, 0.5).paint("ivoryDark")
        flat(m, pit, Y["sand"] + 0.03).paint("boneOldDark")
        flat(m, [(x + (px - x) * 0.72 + 0.12, z + (pz - z) * 0.72 + 0.12) for px, pz in pit], Y["sand"] + 0.04).paint("riverTeaDeep")


@ground("bar")
def bar(m, v):
    lay(m, SHAPE, "bar", SAND, MOOR, many=(44, 0))
    lay_ways(m, SHAPE, "bar", WAYS)
