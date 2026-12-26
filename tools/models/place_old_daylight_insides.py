"""
The Honey Mine of Old Daylight (task 5.69.4): the first gallery, the hall with the
amber pool, and the last wall, in which somebody lies. Outlines are in
packages/content/src/insides/daylightInsides.json, and what stands where in
daylightInsides.ts beside it. All of it is amber: what is painted for `flame` has the
light of an evening in it still.
"""

import math

from far_hunts import bar
from insides import Room, THICK, boards, model, tiles

FILE = "daylightInsides.json"
GROUP = "inside-old-daylight"


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The shells ---------------------------------------------------------------------


def amber_wall(main, dark, light, cap, seams=2):
    """A wall as the picks left it: long flat faces, each leaning its own way, and veins that shine."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(dark)
        count = max(2, round(long / 1.15))
        each = long / count
        for i in range(count):
            x = -long / 2 + (i + 0.5) * each
            k = (i * 5 + edge.way * 3) % 4
            tall = high * (0.42 + 0.14 * k)
            half = each / 2 - 0.03
            out = 0.1 + 0.07 * (k % 3)
            m.loft([
                [(x - half, 0, out + 0.08), (x + half, 0, out), (x + half, 0, 0), (x - half, 0, 0)],
                [(x - half, tall, out - 0.05), (x + half, tall * 0.92, out + 0.05), (x + half, tall * 0.92, 0), (x - half, tall, 0)],
            ]).paint(main if (i + edge.way) % 2 else dark)
            # The strokes of a pick, all from one hand.
            for j in range(2):
                m.box(0.05, 0.34, 0.04).tilt(z=28).at(x - 0.2 + j * 0.34, tall * (0.3 + 0.3 * j), out + 0.05).paint(light)
        for s in range(seams):
            y = high * (0.34 + 0.34 * s) + 0.1 * (edge.way % 2)
            m.box(long * 0.62, 0.1, 0.05).tilt(z=(6, -8)[s % 2]).at(long * (0.1, -0.12)[s % 2], y, 0.24).paint(light).use("flame")
        m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint(cap)

    return face


gallery = Room(FILE, "first-gallery", GROUP)
gallery.floor(
    boards(("dawnTrunkTop", "crate", "dawnTrunkTop"), wide=0.5, along="x"), stub="dawnRust", under="dawnTrunk",
)
gallery.walls(amber_wall("dawnRust", "dawnRustDark", "emberFilm", "dawnCone"))
pool = Room(FILE, "amber-pool", GROUP)
pool.floor(
    tiles(("crownGoldDark", "dawnRust", "crownGoldDark", "dawnTrunkTop"), size=1.3), stub="crownGoldDark", under="dawnTrunk", rim="crownGold",
)
pool.walls(amber_wall("crownGoldDark", "dawnRust", "oddGold", "crownGoldLight"))
last = Room(FILE, "last-wall", GROUP)
last.floor(
    tiles(("crownGold", "crownGoldPale", "crownGoldDark"), size=1.5), stub="crownGold", under="dawnRust",
)
last.walls(amber_wall("crownGold", "crownGoldDark", "emberWhite", "crownGoldLight", seams=1))


# --- What is in them ----------------------------------------------------------------


@thing("honey-drop")
def honey_drop(m, v):
    """The first drop: as tall as a person, run down from above and never arrived. A fly is in it."""
    m.lathe([(0.62, 0), (0.7, 0.16), (0.5, 0.3)], 10).paint("dawnRust")
    m.lathe([(0.3, 0.24), (0.62, 0.5), (0.74, 0.92), (0.6, 1.4), (0.3, 1.9), (0.1, 2.4), (0, 2.6)], 11).paint("paneAmber").use("flame")
    # It stands before the light of it, wings up.
    m.ball(0.13, 1).scale(1, 0.8, 1.5).at(0, 1.02, 0.7).paint("dawnTrunk")
    m.box(0.12, 0.1, 0.1).at(0, 1.02, 0.86).paint("wreckTar")
    for s in (-1, 1):
        m.box(0.26, 0.04, 0.13).tilt(z=s * 40).at(s * 0.16, 1.12, 0.7).paint("emberWhite")
        for k in range(3):
            m.box(0.2, 0.03, 0.03).tilt(z=s * -24).at(s * 0.16, 0.92, 0.6 + k * 0.1).paint("wreckTar")
    m.light(0, 1.2, 0.4)


@thing("honey-lump", 2)
def honey_lump(m, v):
    """Amber as it came out of the wall. In the second lies a cone that has not opened yet."""
    for x, z, r, colour, lit in (((0, 0, 0.6, "crownGold", True), (0.55, 0.25, 0.34, "dawnRust", False), (-0.45, 0.35, 0.26, "emberFilm", True))
                                 if v == 0 else ((0, 0, 0.66, "bellGold", True), (-0.55, 0.1, 0.36, "dawnRust", False), (0.35, 0.5, 0.22, "crownGoldDark", False))):
        rock = m.rock(r, 0.16).scale(1.1, 1.15, 0.95).turn(r * 90).at(x, 0, z).paint(colour)
        if lit:
            rock.use("flame")
    if v:
        for k in range(4):
            m.cylinder(0.16 - 0.03 * k, 0.09, 7).at(0.04, 0.42 + k * 0.09, 0.62).paint(("dawnTrunk", "dawnTrunkTop")[k % 2])


@thing("honey-jars")
def honey_jars(m, v):
    """A bench of planks with jars of it on, each with a cloth over it, and a small brush."""
    m.box(1.7, 0.09, 0.7).at(0, 0.62, 0).paint("woodPale")
    for x in (-0.7, 0.7):
        m.box(0.12, 0.62, 0.56).at(x, 0, 0).paint("dawnTrunkTop")
    for i, (x, z, cloth) in enumerate(((-0.6, -0.1, "canvasRed"), (-0.25, 0.12, "canvas"), (0.12, -0.12, "clothTeal"), (0.48, 0.08, "canvas"))):
        m.cylinder(0.15, 0.27, 8).at(x, 0.71, z).paint(("paneAmber", "bellGold")[i % 2]).use("flame")
        m.cylinder(0.17, 0.06, 8).at(x, 0.98, z).paint(cloth)
    m.box(0.3, 0.05, 0.05).turn(24).at(0.72, 0.71, 0.2).paint("woodPale")
    m.box(0.9, 0.34, 0.44).at(0.1, 0, 0.02).paint("crate")
    m.light(0, 0.95, 0.2)


@thing("honey-slab", 3, sits="wall")
def honey_slab(m, v):
    """A window rubbed into the wall, and what was found behind it: a leaf, a wing, a drop of rain."""
    m.box(1.7, 1.5, 0.12).at(0, 0, 0.2).paint("dawnRustDark")
    m.box(1.46, 1.26, 0.08).at(0, 0.12, 0.26).paint("paneAmber").use("flame")
    if v == 0:
        bar(m, (-0.5, 0.36, 0.34), (0.46, 1.08, 0.34), 0.06, "dawnFrondDark")
        for k in range(6):
            x, y = -0.38 + k * 0.15, 0.45 + k * 0.112
            long = 0.36 - abs(k - 2.4) * 0.05
            bar(m, (x, y, 0.34), (x - long * 0.5, y + long * 0.9, 0.34), 0.07, "dawnFrond", end=0.04)
            bar(m, (x, y, 0.34), (x + long, y - long * 0.35, 0.34), 0.07, "dawnFrond", end=0.04)
    elif v == 1:
        for k, (x, y) in enumerate(((0.5, 0.96), (0.56, 0.74), (0.42, 0.52), (0.12, 0.38), (-0.2, 0.36))):
            bar(m, (-0.52, 1.02, 0.34), (x, y, 0.34), 0.06, "dawnTrunk", end=0.04)
        for a, b in (((0.5, 0.96), (0.56, 0.74)), ((0.56, 0.74), (0.42, 0.52)), ((0.42, 0.52), (0.12, 0.38)), ((0.12, 0.38), (-0.2, 0.36))):
            bar(m, (*a, 0.34), (*b, 0.34), 0.05, "dawnTrunkTop")
    else:
        m.ball(0.24, 1).scale(1, 1.15, 0.4).at(0, 0.68, 0.32).paint("poolTurquoise").use("flame")
        m.pyramid(0.24, 0.26, 0.1).at(0, 0.88, 0.32).paint("poolTurquoise").use("flame")
        m.box(0.09, 0.12, 0.05).at(-0.09, 0.76, 0.42).paint("sparkWhite").use("flame")
    m.light(0, 0.8, 0.32)


@thing("honey-mouth", sits="wall")
def honey_mouth(m, v):
    """A way through: two posts, a beam, and the light of the next hall."""
    m.box(1.7, 2.3, 0.1).at(0, 0, 0.06).paint("dawnTrunk")
    for k, colour in enumerate(("dawnRust", "crownGold", "paneAmber")):
        m.box(1.3 - k * 0.3, 2.0 - k * 0.3, 0.05).at(0, 0, 0.12 + k * 0.04).paint(colour).use("flame" if k else "solid")
    for s in (-1, 1):
        m.box(0.22, 2.3, 0.26).at(s * 0.82, 0, 0.2).paint("dawnTrunkTop")
    m.box(2.1, 0.24, 0.32).at(0, 2.2, 0.2).paint("dawnTrunk")
    m.box(1.3, 0.04, 0.7).at(0, 0, 0.55).paint("oddGold").use("flame")
    m.light(0, 1.1, 0.7)


@thing("honey-steps")
def honey_steps(m, v):
    """Two steps cut for somebody who liked to sit by the pool, and the cushion."""
    m.box(1.6, 0.3, 1.0).bevel(0.05).paint("crownGoldDark")
    m.box(1.5, 0.3, 0.5).bevel(0.05).at(0, 0.3, -0.24).paint("crownGold").use("flame")
    m.box(0.6, 0.14, 0.42).bevel(0.04).turn(8).at(-0.3, 0.6, -0.22).paint("feltRed")
    m.cylinder(0.08, 0.13, 7).at(0.42, 0.6, -0.2).paint("canvas")
    m.box(0.03, 0.08, 0.06).at(0.52, 0.62, -0.2).paint("canvas")


@thing("bare-ground")
def bare_ground(m, v):
    """A square of ground that nobody has stood on: a cord round it, on four pegs."""
    m.box(1.7, 0.04, 1.7).paint("dawnCone")
    for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        m.box(0.09, 0.42, 0.09).at(x * 0.92, 0, z * 0.92).paint("woodPale")
    for s in (-1, 1):
        m.box(1.84, 0.04, 0.04).at(0, 0.32, s * 0.92).paint("canvasRed")
        m.box(0.04, 0.04, 1.84).at(s * 0.92, 0.32, 0).paint("canvasRed")
    # One small footprint, of three toes. It is not a person's.
    m.box(0.16, 0.02, 0.2).at(0.1, 0.04, 0.1).paint("dawnTrunkTop")
    for a in (-34, 0, 34):
        s, c = math.sin(math.radians(a)), math.cos(math.radians(a))
        m.box(0.06, 0.02, 0.17).turn(a).at(0.1 + s * 0.16, 0.04, 0.1 + c * 0.16 + 0.04).paint("dawnTrunkTop")


@thing("honey-thirteenth", sits="wall")
def honey_thirteenth(m, v):
    """She lies in the last wall with her neck laid round, as one does for a night, and something round is in the bend."""
    # The wall is lit from behind her.
    m.loft([[(-5.4, 0.2, z), (5.4, 0.2, z), (6.0, 2.4, z), (4.4, 4.9, z), (-4.2, 5.0, z), (-6.0, 2.6, z)] for z in (0.1, 0.24)]).paint("paneAmber").use("flame")
    m.loft([[(-3.9, 0.5, z), (3.9, 0.5, z), (4.5, 2.3, z), (3.2, 4.3, z), (-3.0, 4.4, z), (-4.5, 2.5, z)] for z in (0.24, 0.3)]).paint("oddGold").use("flame")
    dark, soft = "dawnTrunk", "dawnRustDark"
    z0, z1 = 0.3, 0.56
    flat = lambda points, colour, near=z0, far=z1: m.loft([[(x, y, z) for x, y in points] for z in (near, far)]).paint(colour)
    # Her back, high and round, and a leg drawn in under it.
    flat([(-2.9, 0.75), (1.5, 0.75), (2.3, 1.4), (2.0, 2.5), (0.9, 3.3), (-0.7, 3.4), (-2.1, 2.7), (-3.0, 1.6)], dark)
    flat([(-0.6, 0.75), (1.6, 0.75), (1.5, 1.2), (0.7, 1.9), (-0.5, 1.7)], soft, z1, z1 + 0.08)
    # The tail goes round behind her, the neck comes round in front.
    for points in ([(-2.7, 1.5), (-3.8, 1.3), (-4.6, 0.95), (-4.9, 0.8)], [(1.7, 2.3), (2.9, 2.75), (3.7, 2.3), (3.75, 1.5), (3.1, 1.0)]):
        thick = 0.8
        for a, b in zip(points, points[1:]):
            bar(m, (*a, 0.44), (*b, 0.44), thick, dark, end=thick * 0.74)
            thick *= 0.78
    flat([(3.35, 1.4), (2.7, 1.5), (2.15, 1.1), (2.2, 0.75), (3.3, 0.72)], dark, z0, z1 + 0.06)
    # Her eye is shut. And what she lies round has a light of its own.
    m.box(0.3, 0.06, 0.05).tilt(z=8).at(2.75, 1.12, z1 + 0.09).paint("emberWhite")
    m.ball(0.34, 1).scale(0.9, 1.15, 0.5).at(1.9, 1.15, z1 + 0.05).paint("emberWhite").use("flame")
    # Ferns that were lying about, and bubbles that stopped half way.
    for x, y, lean in ((-3.6, 3.6, 30), (3.4, 3.8, -40), (-1.6, 4.2, 12)):
        for k in range(3):
            m.box(0.5 - k * 0.12, 0.07, 0.05).tilt(z=lean + k * 34).at(x, y + k * 0.05, 0.34).paint("dawnFrondDark")
    for x, y, r in ((-4.2, 1.9, 0.12), (4.5, 3.0, 0.15), (0.4, 4.1, 0.1), (2.8, 3.6, 0.08)):
        m.ball(r, 1).at(x, y, 0.34).paint("sparkWhite").use("flame")
    m.light(0, 2.4, 0.8)
