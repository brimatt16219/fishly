"""
The ground of Rosewater (task 5.137), the water city: quays of pale stone with canals between
them, in seven parts, and the Mirror Square, which lies under the sea by a hand's breadth. The
canals are the sea itself. Its outlines come from `shape_rosewater.py`, and what stands where is
in packages/content/src/places/rosewater. The houses are in `place_rosewater_things.py`.
"""

import math

from big_ground import box_has
from kit import grow, model
from near_kit import outline, shapes
from place_frostspire import flat, inside
from place_old_daylight import floor, rim

SHAPE = shapes("rosewater")
Y = SHAPE["levels"]
QUAY, STEP, LOW = Y["quay"], Y["step"], Y["square"]
SQUARE, RING = outline(SHAPE["square"]), outline(SHAPE["step"])
#: Lawns on the garden islets, west, middle and east.
LAWNS = [
    [(-58.8, -89.8), (-54.8, -92.8), (-44, -92.8), (-43.4, -91), (-43.4, -86), (-59, -86)],
    [(-29, -98), (-27, -100), (-10, -100), (-9, -98), (-9, -86), (-29, -86)],
    [(5, -95), (6, -97), (12, -97), (14, -95), (14, -88), (5, -88)],
]
PALE, STONE, WARM, WET = "ivoryWarm", "ivoryDark", "ivoryLight", "ivoryWet"


def ground(name):
    return model("isle-rosewater-" + name, "islet-rosewater-" + name, sits="water")


def slabs(m, part, corners, avoid, every=2.6):
    """Paving in courses: most of it the floor's own colour, and one slab in four that is not."""
    box = SHAPE["boxes"][part]
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    z = min(zs) + 0.9
    row = 0
    while z < max(zs) - 0.8:
        x = min(xs) + (1.3 if row % 2 else 0.4)
        while x < max(xs) - 0.8:
            if m.rng.random() < 0.27:
                w, d = every / 2 - 0.12, every / 4 - 0.1
                ring = [(x - w, z - d), (x - w, z + d), (x + w, z + d), (x + w, z - d)]
                if all(inside(corners, *p) for p in ring) and not any(inside(hole, *p) for hole in avoid for p in ring) and box_has(box, x, z):
                    flat(m, ring, QUAY + 0.015).paint(m.pick((STONE, WARM, WARM, "ruinTop")))
            x += every
        z += every / 2
        row += 1


def edge(m, part, corners):
    """The coping of a quay, stone by stone, and the wall under it: dry, then green, then dark."""
    box = SHAPE["boxes"][part]
    cx, cz = sum(p[0] for p in corners) / len(corners), sum(p[1] for p in corners) / len(corners)
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        long = math.dist((ax, az), (bx, bz))
        count = max(1, round(long / 3.1))
        turn = -math.degrees(math.atan2(bz - az, bx - ax))
        nx, nz = -(bz - az) / long, (bx - ax) / long
        if (cx - ax) * nx + (cz - az) * nz < 0:
            nx, nz = -nx, -nz
        for i in range(count):
            t = (i + 0.5) / count
            x, z = ax + (bx - ax) * t + nx * 0.28, az + (bz - az) * t + nz * 0.28
            if box_has(box, x, z):
                m.box(long / count - 0.07, 0.14, 0.62).turn(turn).at(x, QUAY - 0.05, z).paint((WARM, "porcelain", STONE)[i % 3])


def quays(m, part, holes=()):
    for name, whole in SHAPE["quays"].items():
        whole = outline(whole)
        for corners in [outline(c) for key, c in SHAPE["parts"][part]["quay"].items() if key == name]:
            floor(m, corners, QUAY, [h for h in holes if all(inside(corners, *p) for p in h)]).paint(PALE)
            rim(m, corners, QUAY, 0.34, 0.0).paint(STONE)
            rim(m, corners, 0.34, -0.12, 0.05).paint("ivoryWet")
            rim(m, grow(corners, 0.05), -0.12, -2.8, 0.7).paint(WET)
            m.land(grow(corners, 1.0), -2.8, -5.5, 5).paint("seabedDeep")
            slabs(m, part, corners, holes)
        edge(m, part, whole)


def watersteps(m, part):
    """Stairs that go on down into clear water, for whoever comes by boat."""
    for x, z, turn in SHAPE["watersteps"]:
        ux, uz = round(math.sin(math.radians(turn))), round(math.cos(math.radians(turn)))
        if not box_has(SHAPE["boxes"][part], x - ux * 0.5, z - uz * 0.5):
            continue
        for i in range(5):
            top = QUAY - 0.24 * (i + 1)
            out = 0.24 + i * 0.46
            wide, deep = (0.48, 3.0) if ux else (3.0, 0.48)
            m.box(wide, top + 1.7, deep).at(x + ux * out, -1.7, z + uz * out).paint((WARM, "porcelain", "ivoryWarm", STONE, "ivoryWet")[i])


@ground("front")
def front(m, v):
    """The Lily Canal between its two banks, the landing, and a rose of stone before it."""
    quays(m, "front")
    watersteps(m, "front")
    rosette(m, -12.6, 77, QUAY + 0.03, 3.4)


def rosette(m, x, z, y, r):
    """A rose laid in the paving, in five faded colours."""
    def ring(size, count, off=0.0):
        return [(x + size * math.sin((i + off) / count * math.tau), z + size * math.cos((i + off) / count * math.tau)) for i in range(count)]

    flat(m, ring(r, 16), y).paint("ivoryShade")
    flat(m, ring(r * 0.93, 16), y + 0.006).paint("porcelain")
    for i in range(8):
        a = i / 8 * math.tau
        petal = [(0.2, -0.16), (0.62, -0.3), (0.84, 0), (0.62, 0.3), (0.2, 0.16)]
        flat(m, [(x + r * (u * math.sin(a) + w * math.cos(a)), z + r * (u * math.cos(a) - w * math.sin(a))) for u, w in petal], y + 0.012).paint(("lampRose", "wallPink")[i % 2])
    flat(m, ring(r * 0.24, 8), y + 0.02).paint("brass")


@ground("arcade")
def arcade(m, v):
    quays(m, "arcade")
    watersteps(m, "arcade")
    rosette(m, 24, 12, QUAY + 0.03, 2.8)


@ground("ebb")
def ebb(m, v):
    """No more than a strip of quay, before the wall of Ebb Street."""
    quays(m, "ebb")


@ground("square")
def square(m, v):
    """
    The Mirror Square. It lies a hand's breadth under the sea, one step down from its quays, and
    whatever stands round it stands in it once more, the other way up. Its paving is quiet, for that.
    """
    quays(m, "square", [RING])
    watersteps(m, "square")
    rim(m, RING, QUAY, STEP, inward=True).paint("ivoryShade")
    floor(m, RING, STEP, [SQUARE]).paint(WARM)
    rim(m, SQUARE, STEP, LOW, inward=True).paint("ivoryShade")
    floor(m, SQUARE, LOW).paint("ivoryWarm")
    (x0, z0), (x1, z1) = SQUARE[0], SQUARE[2]
    # Pale bands along the square and across it, as in the floor of a hall, and the rose about the fountain.
    for i in range(1, 6):
        for a, b, c, d in ((x0 + (x1 - x0) * i / 6 - 0.2, z0, 0.4, z1 - z0), (x0, z0 + (z1 - z0) * i / 6 - 0.2, x1 - x0, 0.4)):
            flat(m, [(a, b), (a, b + d), (a + c, b + d), (a + c, b)], LOW + 0.01).paint("porcelain")
    rosette(m, -13, -27, LOW + 0.02, 6.4)


@ground("legs")
def legs(m, v):
    """The bottom of the sea, seen through clear water under the stilts."""
    ring = [(-74 + 23 * math.sin(i / 14 * math.tau), 16 + 21 * math.cos(i / 14 * math.tau)) for i in range(14)]
    m.land(m.uneven(ring, 7, 1.2), -2.4, -5.5, 5).paint("seabedDeep")
    m.land(m.uneven(grow(ring, -8), 6, 1.0), -1.7, -2.6, 3).paint("seabed")


@ground("quarry")
def quarry(m, v):
    quays(m, "quarry")


@ground("gardens")
def gardens(m, v):
    """The garden islets: beds and lawns with a paved walk all round, down to the water."""
    quays(m, "gardens")
    watersteps(m, "gardens")
    for bed in LAWNS:
        floor(m, bed, QUAY + 0.09).paint("bluffGrass")
        rim(m, bed, QUAY + 0.09, QUAY - 0.02, 0.0).paint("porcelain")

