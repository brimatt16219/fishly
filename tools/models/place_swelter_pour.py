"""
What tasks 5.66.2 and 5.123.1 added to Swelter: the great jugs that are tipped
one into the next, the Basin they end in (which is part of the ground of the
Tangle, `place_swelter.py`), and the Huff, the grove that is offended, with the
herb that has it take one for family.
"""

import math

from kit import model
from kit_growth import blade, frond, heart, limb, plate, polar, star
from kit_ruins import block, moss
from place_frostspire import blotches, flat, patch
from place_frostspire import plate as slab
from place_swelter import GROUP, SHAPE, WATER, WAYS, Y, ground, outline, sea_floor, shaped, smooth, way
from weather_gear import piece


def thing(name, part, variants=1, sits="ground"):
    return model(name, GROUP + "-" + part, variants=variants, sits=sits)


# --- The jugs -----------------------------------------------------------------

# How high its lip is, and how wide its mouth: the page lays the water there.
TALL, WIDE = 3.2, 0.98


@thing("pour-jug", "jugs")
def pour_jug(m, v):
    """
    A jug as tall as a cottage's door and then some, with a lip on either side to
    pour over and a lid that never shuts. The page leans it over by its foot.
    """
    body = [(0.3, 0), (0.86, 0.5), (1.16, 1.15), (1.08, 1.75), (0.72, 2.4), (0.8, 2.8), (WIDE, TALL - 0.1)]
    m.lathe(body, 9).paint("steamLime").use("leaves")
    # A darker foot, and veins up it.
    m.lathe([(0.34, 0), (0.9, 0.5), (1.09, 0.86)], 9).paint("steamGreen").use("leaves")
    for i in range(4):
        a = i / 4 + 0.05
        limb(m, [(*polar(1.02, a, 0.7), 0.07), (*polar(1.17, a, 1.3), 0.08), (*polar(0.8, a, 2.3), 0.05)], "steamBright", 3, "leaves")
    # The rim, turned out, and drawn down into a spout to the left and to the right.
    m.lathe([(WIDE - 0.02, TALL - 0.14), (WIDE + 0.24, TALL - 0.05), (WIDE + 0.22, TALL + 0.08), (WIDE - 0.05, TALL + 0.02)], 10).paint("jugLip").use("leaves")
    for s in (-1, 1):
        blade(m, [(s * (WIDE - 0.1), TALL + 0.02, 0.24), (s * (WIDE + 0.34), TALL + 0.04, 0.34), (s * (WIDE + 0.72), TALL - 0.26, 0.46)], (0.44, 0.36, 0.1), "jugLip", -0.3)
        for k in (-1, 1):
            m.cone(0.1, 0.16, 5).at(s * (WIDE + 0.26), TALL + 0.04, 0.3 + k * 0.4).paint("steamBloom").use("leaves")
    # The lid on its stalk, at the back.
    limb(m, [(0, TALL - 0.5, -0.86, 0.13), (0, TALL + 0.3, -1.16, 0.11), (0, TALL + 0.84, -0.82, 0.08)], "steamLime", 5, "leaves")
    with m.group() as lid:
        plate(m, heart(1.12, count=10, long=1.0), 0.08, 0.2, "steamGreen")
        plate(m, heart(0.6, count=8, long=1.0), 0.02, 0.26, "steamBright")
    lid.tilt(x=-30).at(0, TALL + 0.88, -0.42)
    for i in range(6):
        frond(m, i / 6 + 0.08, 2.0, 0.4, "steamGreen" if i % 2 else "steamBright", 0.55, 0.5, start=0.4, segments=3)
    m.stands(1.6)


# --- The Basin ----------------------------------------------------------------

BASIN = [tuple(corner) for corner in SHAPE["basin"]]
# What each road into it is, from the left: a glazed tile on the kerb before it, and one in the wall over it.
GLAZES = ("sunGold", "poolMint", "lampRose", "paintWhite", "nightViolet", "inkIndigo")
LIPS = [jug[1] for jug in SHAPE["jugs"] if jug[0] == "one"]


def round_basin(land):
    """The ground of the Tangle with the Basin taken out of its north edge, at the foot of the shelves."""
    left = next(i for i, p in enumerate(land) if p == (-41.5, -8))
    notch = [(x, max(z, -8.0)) for x, z in BASIN]
    return land[: left + 1] + notch + land[left + 1 :]


def basin(m):
    """A trough of old stone like a stage, six lengths of it, with a kerb to lean on."""
    low, water = Y["low"], WATER["basin"]
    middle = (6.75, -5.4)
    inward = lambda k: [(middle[0] + (x - middle[0]) * (1 - k * 0.1), middle[1] + (z - middle[1]) * (1 - k * 0.22)) for x, z in BASIN]
    for k, colour in enumerate(("rustStoneDark", "bronze", "poolDeep")):
        m.land(inward(k), water - 0.24 + k * 0.02, water - 1.0, 0).paint(colour)
    # The kerb, all round but for the wall behind it.
    for (ax, az), (bx, bz) in zip(BASIN, BASIN[1:]):
        long = math.hypot(bx - ax, bz - az)
        face = math.degrees(math.atan2(bx - ax, bz - az)) - 90
        count = max(1, round(long / 1.5))
        for i in range(count):
            t = (i + 0.5) / count
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            out = 0.24
            nx, nz = -(bz - az) / long, (bx - ax) / long
            high = 0.42 + m.between(-0.05, 0.05)
            block(m, long / count - 0.05, high, 0.56, x + nx * out, low - 0.02, z + nz * out, face, "rustStone" if i % 2 else "rustStoneDark", "rustStoneTop")
            if m.between(0, 1) < 0.3:
                moss(m, x + nx * out, low + high - 0.02, z + nz * out, 0.8, 0.5, 0.1)
    # Wet paving before it, worn in the middle.
    for i in range(34):
        t = m.between(0, 1)
        x, z = -5 + 23.5 * t, m.between(1.4, 3.8) - 6 * abs(t - 0.5) ** 2 * 1.6
        w, d = m.between(0.5, 0.95), m.between(0.35, 0.6)
        flat(m, [(x - w, z - d), (x + w, z - d), (x + w, z + d), (x - w, z + d)], low + 0.05 + (i % 4) * 0.004).paint(("rustStoneTop", "rustStone", "leafLitterDark")[i % 3])
    # Under each jug: a tile on the kerb, a glazed spout-stone in the wall, and a rib on the floor between two stretches.
    for i, (x, glaze) in enumerate(zip(LIPS, GLAZES)):
        rim = _south(x)
        m.box(1.0, 0.1, 0.34).at(x, low + 0.4, rim + 0.22).paint(glaze).use("glow")
        m.box(1.5, 0.8, 0.3).at(x, low + 0.55, -7.86).paint("rustStoneTop")
        m.box(0.9, 0.5, 0.2).at(x, low + 0.7, -7.7).paint(glaze)
        if i:
            mid = (x + LIPS[i - 1]) / 2
            m.box(0.3, 0.16, _south(mid) + 7.4).at(mid, water - 0.22, (_south(mid) - 7.6) / 2).paint("rustStoneDark")


def _south(x):
    """Where the south rim of the Basin is at an x."""
    for (ax, az), (bx, bz) in zip(BASIN[1:], BASIN[2:]):
        if ax <= x <= bx and bx > ax:
            return az + (bz - az) * (x - ax) / (bx - ax)
    return -4.0


# --- The Huff -----------------------------------------------------------------


def neck(m):
    """The way on from the Night Bed, which is of that part's ground."""
    m.land(shaped("nightNeckSand"), Y["sand"], -1.1, 0.6).paint("leafLitterDark")
    m.land(shaped("nightNeck"), Y["low"] - 0.012, -0.4, 0.3).paint("glimMoss")
    way(m, smooth([(x, z) for x, z in WAYS["night"][1]]), 1.1, Y["low"], "glimMossTop", "inkIndigo")


@ground("huff")
def huff(m, v):
    """Ground as dark as a plum, with a pool in it that has nothing to say."""
    land, pool, low, water = shaped("huff"), shaped("huffPool"), Y["low"], WATER["huff"]
    sand = shaped("huffSand")
    m.land(sand, Y["sand"], -1.1, 0.9).paint("leafLitterDark")
    sea_floor(m, sand, shallow="riverTeaLight", deep="riverTea")
    m.land(land, 1.2, -0.4, 0.6).paint("nightDeep")
    slab(m, land, pool, low, 1.1).paint("glimCapDark")
    cx, cz = (sum(p[i] for p in pool) / len(pool) for i in (0, 1))
    for k, colour in ((0.0, "nightDeep"), (0.1, "finViolet"), (0.3, "nightViolet")):
        m.land([(cx + (x - cx) * (1.02 - k), cz + (z - cz) * (1.02 - k)) for x, z in pool], water - 0.24 + k * 0.06, water - 0.9, 0).paint(colour)
    blotches(m, land, low, ("nightDeep", "inkIndigo", "finViolet"), 26, (1.0, 3.2), avoid=[pool])
    for points in WAYS["huff"]:
        way(m, smooth(points), 1.05, low, "slateViolet", "nightDeep")
    patch(m, -59.4, -36.4, 2.6, 2.2, low + 0.02, "slateViolet", corners=10, rough=0.1)
    patch(m, -59, -51.4, 3.6, 2.6, low + 0.02, "nightDeep", corners=10, rough=0.1)
    # The rim of the pool: roots that hold it shut.
    for i, ((ax, az), (bx, bz)) in enumerate(zip(pool, pool[1:] + pool[:1])):
        limb(m, [(ax, low - 0.1, az, 0.2), ((ax + bx) / 2, low + 0.16, (az + bz) / 2, 0.24), (bx, low - 0.1, bz, 0.18)], "steamRoot" if i % 2 else "nightViolet", 5)


@thing("huff-tree", "huff", variants=3)
def huff_tree(m, v):
    """
    A tree that has turned its back. It looks along +z: from there it has a mouth
    shut tight and two folded boughs; from behind only shoulders and a bent neck.
    """
    tall, thick, wide = ((4.6, 0.52, 1.9), (5.6, 0.62, 2.3), (6.6, 0.74, 2.8))[v]
    bark, shade = "slateViolet", "finViolet"
    for i in range(4):
        x, _, z = polar(thick * 2.3, i / 4 + 0.1)
        limb(m, [(x * 0.3, 0.6, z * 0.3, thick * 0.5), (x, 0, z, 0.05)], shade if i % 2 else bark, 4)
    # Hunched: out at the back, and the head drawn in to the front.
    limb(m, [(0, 0, 0, thick * 1.1), (0, tall * 0.26, -thick * 0.5, thick * 1.0), (0, tall * 0.5, -thick * 0.9, thick * 1.24), (0, tall * 0.64, -thick * 0.2, thick * 0.8), (0, tall * 0.78, thick * 0.7, thick * 0.6)], bark, 7)
    # The boughs, folded over its front.
    for s in (-1, 1):
        y = tall * (0.46 + 0.03 * s)
        limb(m, [(s * thick * 0.9, tall * 0.54, -thick * 0.6, thick * 0.5), (s * thick * 1.75, y, thick * 0.1, thick * 0.36), (s * thick * 0.7, y - 0.12, thick * 1.05, thick * 0.3), (-s * thick * 0.7, y + 0.02, thick * 0.98, thick * 0.2), (-s * thick * 1.2, y + 0.12, thick * 0.6, 0.05)], shade if s > 0 else bark, 5)
    # The mouth, two knots drawn down in a frown, and under them what can be seen of its eyes after dark.
    m.box(thick * 0.8, 0.08, 0.14).at(0, tall * 0.655, thick * 0.94).paint("nightDeep")
    for s in (-1, 1):
        m.box(thick * 0.46, 0.09, 0.16).tilt(z=-s * 26).at(s * thick * 0.32, tall * 0.735, thick * 1.12).paint("nightDeep")
        m.box(thick * 0.3, 0.09, 0.1).at(s * thick * 0.34, tall * 0.7, thick * 1.12).paint("sunGold").use("glow")
    # Its crown, in heaps, drawn down at the back like a collar.
    for i, (x, y, z, r, colour) in enumerate((
        (0, 0.98, 0.1, 0.74, "nightViolet"), (0.62, 0.86, -0.2, 0.6, "glimCap"), (-0.62, 0.84, -0.16, 0.62, "nightViolet"),
        (0.1, 0.76, -0.62, 0.66, "glimCapDark"), (-0.14, 0.9, 0.55, 0.42, "glimCap"),
    )[:4]):
        plate(m, star(r * wide, 6, 0.8, m, 0.1, i * 0.09), 0.3 * r * wide, 0.42 * r * wide, colour, inner=0.66).at(x * wide * 0.8, y * tall, z * wide * 0.8)
    m.stands(thick * 2.4)


@thing("huff-stump", "huff", variants=2)
def huff_stump(m, v):
    """What is left of a cousin that became a temple. Its rings are easily counted, and somebody has."""
    r, high = ((0.8, 0.62), (0.56, 0.42))[v]
    m.lathe([(r * 1.34, 0), (r * 1.04, high * 0.4), (r, high)], 9).paint("slateViolet")
    for k, colour in ((0.92, "woodPale"), (0.66, "slateViolet"), (0.58, "woodPale"), (0.3, "slateViolet"), (0.22, "woodPale")):
        m.cylinder(r * k, 0.02, 9).at(0, high - 0.005 + (1 - k) * 0.03, 0).paint(colour)
    if v == 0:
        # A little bunch of flowers, quite dry.
        for i in range(3):
            limb(m, [(0.1 * i, high, 0.1, 0.03), (0.16 * i - 0.1, high + 0.36, 0.12, 0.02)], "steamGreen", 3, "leaves")
            m.ball(0.08).at(0.16 * i - 0.1, high + 0.38, 0.12).paint("glimGill").use("leaves")
    m.stands(r * 1.8)


# --- Sweet-nod ----------------------------------------------------------------


def nodding(m, x, y, z, long, turn, size=1.0):
    """One stalk that hangs its head: three bells in a row down it, asleep."""
    dx, dz = math.sin(turn) * long, math.cos(turn) * long
    limb(m, [(x, y, z, 0.035 * size), (x + dx * 0.3, y + long * 0.86, z + dz * 0.3, 0.03 * size), (x + dx * 0.72, y + long * 0.92, z + dz * 0.72, 0.026 * size), (x + dx, y + long * 0.6, z + dz, 0.02 * size)], "steamBright", 4, "leaves")
    for t, drop in ((0.62, 0.9), (0.84, 0.8), (1.0, 0.56)):
        m.cone(0.13 * size, 0.24 * size, 6).at(x + dx * t, y + long * drop - 0.2 * size, z + dz * t).paint("nightPetal").use("glow")


@thing("sweet-nod", "night")
def sweet_nod(m, v):
    """A clump of it, knee-high, white bells on bent stalks. It is the only thing here that always seems to agree."""
    for i in range(6):
        frond(m, i / 6, 0.62, 0.12, "steamGreen" if i % 2 else "steamBright", 0.28, 0.2, segments=3)
    for i in range(5):
        a = i / 5 * math.tau
        nodding(m, 0.12 * math.sin(a), 0, 0.12 * math.cos(a), 0.78 + 0.1 * (i % 3), a, 1.1)
    m.stands()


@piece("sweet-nod", "head")
def sweet_nod_worn(m, v):
    """A sprig behind the left ear, large enough to be made out from a boat."""
    blade(m, [(0.25, 0.26, -0.06), (0.36, 0.46, -0.12), (0.34, 0.66, -0.2)], (0.05, 0.11, 0), "steamBright", 0.3)
    blade(m, [(0.25, 0.26, -0.02), (0.38, 0.34, 0.06), (0.42, 0.3, 0.2)], (0.04, 0.09, 0), "steamGreen", 0.3)
    limb(m, [(0.25, 0.24, -0.02, 0.03), (0.33, 0.54, 0.0, 0.028), (0.4, 0.52, 0.14, 0.024)], "steamBright", 4, "leaves")
    for x, y, z in ((0.33, 0.44, 0.02), (0.39, 0.4, 0.13)):
        m.cone(0.09, 0.16, 6).at(x, y, z).paint("nightPetal").use("glow")
