"""
What stands in the caverns under Glowering (task 5.143). Their rock is made by `cave_kit.py` from the
outlines of `shape_glowering_caves.py`; what stands where is in
packages/content/src/insides/gloweringInsides.ts. First what every cave has a share of, then cave by cave.
"""

import math

from cave_kit import GROUP, dig
from glow_kit import FAMILIES, Faces, cap, cluster, crystal, cube, dice, plate, threads, tuft
from kit import model

#: The order in which the shared models have their families: `FAMILY` of gloweringInsides.ts is the same.
ORDER = ("violet", "magenta", "ice", "teal", "lime", "rose", "coral", "amber", "ink", "dawn")


def glowing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


@glowing("glow-cluster", len(ORDER) * 3)
def shared_cluster(m, v):
    """A stand of crystals: a small one, one as high as a person, and one that spreads low."""
    family, size = ORDER[v // 3], v % 3
    glow = Faces()
    count, high, thick, lean, spread = ((5, 1.0, 0.17, 0.9, 0.35), (7, 2.7, 0.36, 0.7, 0.7), (8, 1.5, 0.26, 1.5, 0.8))[size]
    cluster(glow, 0, 0, 0, family, v * 7 + 3, count, high, thick, lean, spread)
    glow.put(m, "flame")
    for i in range(3):
        m.rock(0.2 + 0.16 * size, 0.3, 1).turn(i * 110).at(math.sin(i * 2.1 + v) * spread * 1.1, -0.05, math.cos(i * 2.1 + v) * spread * 1.1).paint(("glRock", "glRockLight", "glSlate")[i])
    m.stands(*((0.7, 0.7), (1.5, 1.5), (1.6, 1.6))[size])


@glowing("glow-tuft", len(ORDER) * 2)
def shared_tuft(m, v):
    """Moss that shines at its tips."""
    glow = Faces()
    for i in range(3 + 3 * (v % 2)):
        a = i * 2.4
        tuft(glow, 0.36 * math.sqrt(i) * math.sin(a), 0, 0.36 * math.sqrt(i) * math.cos(a), 0.3 + 0.18 * dice(i, v), ORDER[v // 2], i + v, 5)
    glow.put(m, "glow")
    m.stands()


@glowing("glow-threads", len(ORDER), sits="free")
def shared_threads(m, v):
    """Threads with beads of light that hang from the roof: from the origin down."""
    glow = Faces()
    threads(glow, 0, 0, 0, 1.7, 5.4, ORDER[v], v + 2, 11)
    glow.put(m, "flame")


# --- The Violet Nave ------------------------------------------------------------------------------------

NAVE = dig(
    "glow-nave",
    {
        "rock": ("glRockDark", "glSlate", "glSlateLight"), "ground": "glSlate", "fields": ("glRock", "glLitViolet", "glRockDark", "glSlate", "glRockLight"),
        "lip": "glLitViolet", "path": ("glSlateLight", "glRockPale", "glSlateLight"), "glint": "glLitVioletNear", "families": ("violet", "magenta", "violet", "ice"),
        "water": "violet", "below": "teal", "span": "ice",
    },
    lights=(
        (0, -29, 9, "violet"), (-9, -30, 5, "magenta"), (9, -30, 5, "magenta"), (-12, 8, 4.4, "violet"), (11.4, 8.6, 4.6, "violet"), (13.4, -9, 4.6, "magenta"), (-15, -9, 4.4, "violet"), (-14, 14, 3.8, "magenta"),
        (18, 17, 5.4, "ice"), (27, 11, 4, "teal"), (-28, -16, 5, "violet"), (-28, -2, 4, "rose"), (29, -24, 4.4, "amber"), (18, -28, 4, "ice"), (18, -19, 3, "ice"), (-15, 21, 3.6, "ice"), (3, 18, 5, "violet"), (-24, 17, 4, "violet"), (0, -20, 5, "magenta"),
    ),
    seed=11,
)


@glowing("nave-column", 4)
def column(m, v):
    """A pillar of the Nave: long crystals grown together, up into the dark or broken off."""
    high, thick, count = ((23, 0.95, 6), (19, 0.8, 5), (6.4, 0.95, 5), (2.8, 0.9, 4))[v]
    glow = Faces()
    crystal(glow, (0, -0.4, 0), (0.02, 1, 0.01), high, thick, "violet", v + 1, 6, 0.05)
    for i in range(count):
        a = i / count * math.tau + v
        r = thick * 0.92
        long = high * (0.24 + 0.62 * dice(i, v, 3))
        crystal(glow, (r * math.sin(a), -0.4, r * math.cos(a)), (0.03 * math.sin(a), 1, 0.03 * math.cos(a)), long, thick * (0.42 + 0.22 * dice(i, v, 4)), "magenta" if i == 1 else "violet", i * 3 + v, 5, 0.09)
    cluster(glow, 0, 0, 0, "ice" if v % 2 else "magenta", v + 60, 6, 1.7, 0.2, 1.9, thick * 1.5)
    glow.put(m, "flame")
    m.light(0, 2.4, 1.2)
    m.stands(thick * 3)


#: The pipes of the organ: with little of the pale in them, or its heart would be white.
ORGAN = (("glowVioletDeep", "glowViolet", "glowViolet"), ("glowMagentaDeep", "glowMagenta", "glowMagenta"), ("glowVioletDeep", "glowViolet", "glowVioletPale"), ("glowIceDeep", "glowIce", "glowIce"), ("glowInk", "glowVioletDeep", "glowViolet"))


@glowing("nave-organ")
def organ(m, v):
    """At the head of the choir, where a church has its organ: a fan of crystals as high as a house, rising to its middle."""
    glow = Faces()
    for row, (count, wide, back, low, top) in enumerate(((15, 10.2, -1.6, 7, 19.5), (12, 8.2, 0.2, 4.4, 12), (10, 6.4, 1.6, 2, 6))):
        for i in range(count):
            t = (i + 0.5) / count * 2 - 1
            k = dice(i, row, 5)
            high = low + (top - low) * (1 - abs(t) ** 1.25) * (0.82 + 0.3 * k)
            family = ORGAN[(i * 2 + row * 3) % 5]
            crystal(glow, (t * wide, -0.3, back + 0.9 * t * t + 0.5 * k), (t * 0.24, 1, -0.05 + 0.1 * k), high, 0.72 - 0.12 * row + 0.2 * k, family, i * 5 + row * 41, 6, 0.12)
    for i in range(9):
        t = i / 8 * 2 - 1
        cluster(glow, t * 7, 0, 2.7 + 0.5 * dice(i, 6), "magenta" if i % 2 else "ice", i + 90, 4, 1.3, 0.18, 0.9, 0.3)
    glow.put(m, "flame")
    for x in (-5, 0, 5):
        m.light(x, 3.4, 3.6)
    m.stands(20, 4.6, 0, 0.4)


@glowing("nave-rose", sits="free")
def rose(m, v):
    """The window of the Nave: plates of crystal that grew in rings on the wall, with day coming through from somewhere."""
    glow = Faces()
    plate(glow, (0, 0, 0.3), (0, 0, 1), 1.5, "ice", 1, 0.2, 8)
    for ring, (count, r, size, families) in enumerate(((8, 2.5, 1.0, ("magenta", "violet")), (12, 4.2, 1.05, ("violet", "ice", "violet")), (16, 6.0, 1.0, ("magenta", "violet", "violet", "ice")))):
        for i in range(count):
            a = (i + 0.5 * ring) / count * math.tau
            tilt = 0.3 + 0.2 * dice(i, ring)
            plate(glow, (r * math.sin(a), r * math.cos(a), 0.1 + 0.3 * dice(i, ring, 2)), (math.sin(a) * tilt, math.cos(a) * tilt, 1), size * (0.85 + 0.3 * dice(i, ring, 3)), families[i % len(families)], i + ring * 20, 0.12, 6)
    glow.put(m, "flame")


@glowing("nave-chandelier", 2, sits="free")
def chandelier(m, v):
    """Crystals that grew downward from the roof, all from one root: from the origin down."""
    glow = Faces()
    cluster(glow, 0, 0, 0, ("violet", "ice")[v], 70 + v, 11, (5.4, 4)[v], 0.42, 1.0, 1.1, "magenta", -1.0)
    glow.put(m, "flame")


# --- The Last Light -------------------------------------------------------------------------------------

LAST = dig(
    "glow-last",
    {
        "rock": ("glRockDark", "glRock", "glSlate"), "ground": "glRockDark", "fields": ("glRock", "glLitInk", "glVoid", "glLitDawn", "glRockDark"),
        "lip": "glSlateLight", "path": ("glRockLight", "glLitInkNear", "glRockLight"), "glint": "glLitInkNear", "families": ("dawn", "violet", "teal", "magenta", "dawn"),
        "water": "dawn", "below": "violet", "span": "teal", "many": 56,
    },
    lights=(
        (1, -1.4, 7, "dawn"), (-13, 19, 5, "dawn"), (17, 18, 5.4, "violet"), (24, 12, 4, "teal"), (-28, 15, 5, "teal"), (-32, -4, 4.4, "dawn"), (-26, 4, 3.6, "violet"), (-33, -17, 4, "ice"), (-22, -25, 5, "violet"), (-8, -30, 5.4, "magenta"),
        (4, -30, 5, "dawn"), (22, -27, 5, "dawn"), (32, -14, 4.6, "violet"), (-10, -18, 4, "teal"), (9, -19, 4, "violet"), (2, 25, 5, "dawn"), (33, 8, 3.6, "teal"), (-20, 24, 4, "magenta"),
    ),
    seed=23,
)

#: How the light of the north goes, from its foot up.
AURORA = ("glowDawnDeep", "glowDawn", "glowDawn", "glowTeal", "glowTealDeep", "glowViolet", "glowVioletDeep", "glowMagentaDeep")


@glowing("last-curtain", 7)
def curtain(m, v):
    """A curtain of light that set as it hung: thin blades side by side along a fold, green at the foot and violet above."""
    long, high, count, waves = ((13, 10, 22, 1.3), (9, 8, 16, 1.0), (6, 4.2, 11, 0.8), (21, 12, 34, 1.7), (21, 16, 34, 1.4), (11, 13, 17, 0.7), (4.4, 6.5, 8, 0.4))[v]
    glow = Faces()
    fold = lambda t: ((t - 0.5) * long, 1.7 * math.sin(t * waves * math.tau + v) + 0.6 * math.sin(t * 9 + v * 2))
    for i in range(count):
        t0, t1 = i / count, (i + 1.0) / count
        (x0, z0), (x1, z1) = fold(t0), fold(t1)
        nx, nz = z0 - z1, x1 - x0
        size = math.hypot(nx, nz) or 1
        nx, nz = nx / size, nz / size
        edge = math.sin(math.pi * (t0 + t1) / 2) ** 0.6
        wave = 0.5 + 0.5 * math.sin(i * 0.62 + v * 2)
        top = high * (0.36 + 0.64 * edge) * (0.62 + 0.34 * wave + 0.14 * dice(i, v, 1))
        # Each blade is a thin wedge, with one side in the light and one out of it.
        steps = 7
        for k in range(steps):
            y0, y1 = top * (k / steps) ** 1.15, top * ((k + 1) / steps) ** 1.15
            s0, s1 = 1 - 0.75 * (k / steps) ** 2.4, 1 - 0.75 * ((k + 1) / steps) ** 2.4
            mx, mz = (x0 + x1) / 2, (z0 + z1) / 2
            bulge = 0.2
            left = lambda s: (mx + (x0 - mx) * s, mz + (z0 - mz) * s)
            right = lambda s: (mx + (x1 - mx) * s, mz + (z1 - mz) * s)
            a, b, c, d = left(s0), right(s0), right(s1), left(s1)
            at_hue = k * 6.2 / steps + 1.5 * (1 - wave) + 0.5 * dice(i, v, 5)
            colour = AURORA[min(7, int(at_hue))]
            for s in (-1, 1):
                p, q = (mx + nx * bulge * s * s0, mz + nz * bulge * s * s0), (mx + nx * bulge * s * s1, mz + nz * bulge * s * s1)
                glow.add(colour, [(a[0], y0, a[1]), (p[0], y0, p[1]), (q[0], y1, q[1]), (d[0], y1, d[1])], (nx * s, 0, nz * s))
                darker = AURORA[min(7, int(at_hue + 0.55))]
                glow.add(darker, [(p[0], y0, p[1]), (b[0], y0, b[1]), (c[0], y1, c[1]), (q[0], y1, q[1])], (nx * s, 0, nz * s))
    glow.put(m, "flame")
    for i in range(count // 3):
        x, z = fold((i + 0.5) / (count // 3))
        m.rock(0.5 + 0.3 * dice(i, v, 8), 0.3, 1).turn(i * 60).at(x + 0.3 * (-1) ** i, -0.15, z + 0.4 * (-1) ** i).paint(("glRock", "glRockDark", "glRockLight")[i % 3])
    m.light(0, 2.5, 1.5 if v != 2 else 1.3)
    m.stands(long * 0.9, 2.4)


@glowing("last-root")
def root(m, v):
    """The other end of the Pilot Light: it comes down through the roof, as thick as a house, and parts into roots that hold the isle."""
    glow = Faces()
    #: What of the great crystal comes down through the roof: long ones side by side that point at the isle.
    shades = (("glowViolet", "glowIce", "glowIcePale"), ("glowInk", "glowViolet", "glowVioletPale"), ("glowTealDeep", "glowTeal", "glowIce"), ("glowViolet", "glowMagenta", "glowVioletPale"))
    for i in range(15):
        a, r = i * 2.399, 1.15 * math.sqrt(i)
        x, z = r * math.sin(a), r * math.cos(a)
        end = (0.4, 6, 3.4, 9, 7, 11.5, 10, 14, 12, 15.5, 13.6, 17, 16, 18, 15)[i] + 1.6 * dice(i, 3)
        crystal(glow, (x * 1.18, 27, z * 1.18), (-x * 0.012, -1, -z * 0.012), 27 - end, 1.75 - 0.06 * i, shades[i % 4], i + 31, 7, 0.2, 1.15)
    # Where the longest meets the isle it has gone over to green, and light climbs up it.
    for i in range(9):
        a = i / 9 * math.tau
        crystal(glow, (1.7 * math.sin(a), -0.2, 1.7 * math.cos(a)), (-0.1 * math.sin(a), 1, -0.1 * math.cos(a)), 3.6 + 4.6 * dice(i, 5), 0.62, "dawn" if i % 3 else "teal", i + 60, 5, 0.3)
    # Its roots go over the isle and into the water.
    for i in range(11):
        a, k = i / 11 * math.tau + 0.2, dice(i, 7)
        path = [(1.7, 4.4), (3.0, 2.9), (4.4, 1.5 + 0.6 * k), (5.8 + k, 0.4), (7.4 + 1.4 * k, -0.9)]
        # The way over the isle stays free, from the north to the south of it.
        if abs(math.sin(a)) < 0.34:
            path = path[:3]
        thick = (0.95, 0.72, 0.55, 0.4, 0.16)
        for j, ((r0, y0), (r1, y1)) in enumerate(zip(path, path[1:])):
            a0, a1 = a + 0.16 * j * (-1) ** i, a + 0.16 * (j + 1) * (-1) ** i
            p, q = (r0 * math.sin(a0), y0, r0 * math.cos(a0)), (r1 * math.sin(a1), y1, r1 * math.cos(a1))
            out, side = (math.sin(a0), math.cos(a0)), (math.cos(a0), -math.sin(a0))
            ring = lambda c, t: [(c[0] + side[0] * t * u + out[0] * t * w * 0.4, c[1] + t * w, c[2] + side[1] * t * u + out[1] * t * w * 0.4) for u, w in ((-1, -0.3), (0, 0.9), (1, -0.3))]
            g, h = ring(p, thick[j]), ring(q, thick[j + 1])
            for e, toward in ((0, (-side[0], 0.7, -side[1])), (1, (side[0], 0.7, side[1]))):
                glow.add(("glowDawn", "glowTealDeep", "glowTeal", "glowDawnDeep")[(i + j + e) % 4], [g[e], g[e + 1], h[e + 1], h[e]], toward)
    cluster(glow, 3.6, 0, -3.4, "violet", 5, 6, 2.6, 0.3, 0.9, 0.7, "magenta")
    cluster(glow, -4.4, 0, 2.4, "dawn", 6, 6, 2.2, 0.3, 1.0, 0.7, "teal")
    glow.put(m, "flame")
    for x, z in ((0, 4.4), (4, -2), (-4, -2)):
        m.light(x, 3, z)
    m.stands(6.4, 6.4)


@glowing("last-bloom", 3)
def bloom(m, v):
    """What grows where nothing should: a stalk with a crown of thin petals, each with the colour of another part of the sky."""
    glow = Faces()
    high = (2.6, 1.7, 3.6)[v]
    crystal(glow, (0, -0.1, 0), (0.1, 1, 0.05), high, 0.11, "dawn", v, 4, 0.04)
    for ring, (count, up, size) in enumerate(((7, 0.35, 0.9), (5, 1.1, 0.66))):
        for i in range(count):
            a = (i + ring * 0.5) / count * math.tau
            crystal(glow, (0.1 * high, high - 0.2, 0.05 * high), (math.sin(a), up, math.cos(a)), size * (0.8 + 0.15 * v), 0.2, ("dawn", "teal", "violet", "magenta")[(i + ring + v) % 4], i + ring * 9 + v, 4, 0.5, 0.4, 0.4)
    glow.put(m, "flame")
    m.stands(0.5)


@glowing("last-hang", 2, sits="free")
def hang(m, v):
    """Crystals like icicles from the roof, each with a drop of green at its end: from the origin down."""
    glow = Faces()
    for i in range((9, 6)[v]):
        a, r = i * 2.399, 1.5 * math.sqrt(i / 9)
        crystal(glow, (r * math.sin(a), 0.3, r * math.cos(a)), (0.1 * math.sin(a), -1, 0.1 * math.cos(a)), (6, 4)[v] * (1 - 0.07 * i) * (0.7 + 0.5 * dice(i, v, 2)), 0.24, ("violet", "ink", "teal")[i % 3], i + v * 11, 5, 0.6, 1.0)
        crystal(glow, (r * math.sin(a), -(6, 4)[v] * 0.62, r * math.cos(a)), (0, -1, 0), 0.6, 0.12, "dawn", i, 4, 0.5)
    glow.put(m, "flame")


# --- The Wet Curtain ------------------------------------------------------------------------------------

CURTAIN = dig(
    "glow-curtain",
    {
        "rock": ("glDeepDark", "glDeep", "glDeepLight"), "ground": "glDeep", "fields": ("glDeepLight", "glDeepDark", "glLitInk", "glDeepDark"),
        "lip": "glDeepLight", "path": ("glDeepLight", "glRockLight", "glDeepLight"), "glint": "glLitInk", "families": ("ink", "ink", "amber"),
        "water": "ink", "below": "teal", "span": "ice", "seams": 0.8, "bare": True,
    },
    lights=((20.5, 11, 7, "amber"), (13, 6, 6, "amber"), (24, 5, 5, "amber"), (6, 11, 4, "amber"), (-20, -12, 4, "ink"), (24, -14, 5, "ink")),
    seed=31,
)


@glowing("curtain-sheet", 3, sits="free")
def sheet(m, v):
    """Stone that the water has hung up like washing: folds from the roof down, with a hem of amber. From the origin down."""
    wide, long, n = ((9, 8.5, 16), (6, 6.4, 11), (13, 10, 22))[v]
    dark, glow = Faces(), Faces()
    fold = lambda i, k: ((i / n - 0.5) * wide * (1 - 0.1 * k), 0.55 * math.sin(i * 1.5 + v) * (0.3 + 0.7 * k))
    hem = lambda i: long * (0.55 + 0.45 * math.sin(math.pi * (i + 0.5) / (n + 1))) * (0.8 + 0.25 * dice(i, v))
    for i in range(n):
        for k in range(3):
            (ax, az), (bx, bz), (cx, cz), (dx, dz) = fold(i, k / 3), fold(i + 1, k / 3), fold(i + 1, (k + 1) / 3), fold(i, (k + 1) / 3)
            colour = ("glDeepLight", "glLitInkNear", "glLitInk")[(i + k) % 3] if math.cos(i * 1.5 + v) > 0 else ("glDeep", "glLitInk", "glDeepLight")[k]
            for side in (-1, 1):
                dark.add(colour, [(ax, -hem(i) * k / 3, az), (bx, -hem(i + 1) * k / 3, bz), (cx, -hem(i + 1) * (k + 1) / 3, cz), (dx, -hem(i) * (k + 1) / 3, dz)], (0, 0, side))
        (ax, az), (bx, bz) = fold(i, 1), fold(i + 1, 1)
        for side in (-1, 1):
            glow.add("glowAmber" if i % 3 else "glowAmberPale", [(ax, -hem(i), az), (bx, -hem(i + 1), bz), (bx, -hem(i + 1) + 0.16, bz), (ax, -hem(i) + 0.16, az)], (0, 0, side))
    dark.put(m)
    glow.put(m, "flame")


@glowing("curtain-lamp")
def curtain_lamp(m, v):
    """The one light of the Wet Curtain: honey that set, as high as two people, with something small and dark in the middle of it."""
    glow, dark = Faces(), Faces()
    for i, (x, z, high, r) in enumerate(((0, 0, 4.4, 1.5), (1.5, 0.6, 2.8, 1.0), (-1.5, 0.5, 3.1, 1.1), (0.3, 1.5, 1.7, 0.8), (-0.6, -1.4, 3.4, 1.0))):
        crystal(glow, (x, -0.3, z), (x * 0.08, 1, z * 0.08), high, r, "amber" if i % 3 else ("glowAmberDeep", "glowAmber", "glowAmberPale"), i + 3, 7, 0.4)
    cluster(glow, 0, 0, 0, "coral", 8, 7, 1.1, 0.2, 1.4, 2.3)
    for q in range(3):
        crystal(dark, (0.4, 2.0 + 0.2 * q, 1.32 - 0.1 * q), ((q - 1) * 0.7, 0.4, 0.3), 0.55, 0.1, ("glWarmDark", "glWarmDark", "glWarm"), q, 4)
    glow.put(m, "flame")
    dark.put(m)
    for x, z in ((0, 2.4), (-2.4, 0.6), (2.4, 0.4)):
        m.light(x, 2.2, z)
    m.stands(4, 3.6)


# --- The Unpicked Garden --------------------------------------------------------------------------------

GARDEN = dig(
    "glow-garden",
    {
        "rock": ("glWarmDark", "glWarm", "glWarmLight"), "ground": "glWarm", "fields": ("glLitRose", "glWarmLight", "glFern", "glWarmDark", "glLitLime"),
        "lip": "glLitRose", "path": ("glRockPale", "glWarmLight", "glRockPale"), "glint": "glLitRose", "families": ("rose", "coral", "rose", "lime"),
        "water": "rose", "below": "lime", "span": "coral", "many": 60,
    },
    lights=((16, 8, 8, "rose"), (-26, -20, 6, "coral"), (-31, -12, 5, "rose"), (2, -20, 6, "lime"), (14, -20, 5, "rose"), (26, -14, 7, "coral"), (29, 13, 6, "lime"), (-29, 16, 6, "rose"), (-15, 17, 6, "coral"), (0, 8, 4, "rose"), (-18, -8, 4, "lime"), (34, -4, 4, "violet"), (-14, -18, 4, "rose")),
    seed=37,
)


@glowing("garden-bloom", 8)
def garden_bloom(m, v):
    """A flower of thin plates on a stalk. The odd ones are coral; from as high as a knee to higher than a house door."""
    size, family = (0.7, 1.4, 2.4, 3.9)[v // 2], ("rose", "coral")[v % 2]
    glow = Faces()
    high = size * 1.25
    crystal(glow, (0, -0.1, 0), (0.08, 1, 0.05), high, 0.07 + size * 0.05, "lime", v, 5, 0.05)
    for ring, (count, up, r) in enumerate(((7, 0.35, 0.62), (6, 0.8, 0.42), (4, 1.6, 0.2))):
        for i in range(count):
            a = (i + ring * 0.5) / count * math.tau
            at = (0.08 * high + math.sin(a) * r * size, high + (0.02 + 0.13 * ring) * size, 0.05 * high + math.cos(a) * r * size)
            plate(glow, at, (math.sin(a) * 0.55, up, math.cos(a) * 0.55), size * (0.4 - 0.06 * ring), family if ring < 2 else "amber", i + ring * 9 + v, 0.03 * size, 5)
    if v > 1:
        for i in range(3):
            a = i * 2.1 + v
            plate(glow, (math.sin(a) * size * 0.35, high * (0.22 + 0.14 * i), math.cos(a) * size * 0.35), (math.sin(a) * 0.5, 1, math.cos(a) * 0.5), size * 0.24, "lime", i + v, 0.03 * size, 5)
    glow.put(m, "flame")
    if v > 3:
        m.light(0, high * 0.8, 0.8)
    m.stands(0.3 + 0.2 * size)


@glowing("garden-tree", 2)
def garden_tree(m, v):
    """A tree of the same: a trunk that parts, and shelves of plates for leaves."""
    glow, high = Faces(), (8.5, 6.2)[v]
    crystal(glow, (0, -0.3, 0), (0.05, 1, 0), high * 0.7, 0.55, ("glLitRose", "glLitRoseNear", "glowRoseDeep"), v, 6, 0.1)
    for i in range(6 - v):
        a, k = i * 2.4 + v, 0.42 + 0.1 * i
        way = (math.sin(a) * 0.9, 0.75, math.cos(a) * 0.9)
        crystal(glow, (0, high * k * 0.75, 0), way, high * 0.4, 0.22, ("glLitRose", "glLitRoseNear", "glowRoseDeep"), i + v * 9, 5, 0.1)
        far = high * 0.27
        cx, cy, cz = math.sin(a) * far, high * k * 0.75 + far * 0.85, math.cos(a) * far
        for q in range(8):
            b, r = q * 2.399, 0.62 * math.sqrt(q)
            plate(glow, (cx + r * math.sin(b), cy + 0.3 * dice(i, q), cz + r * math.cos(b)), (math.sin(b) * 0.4, 1, math.cos(b) * 0.4), 0.72 + 0.3 * dice(i, q, 1), ("rose", "coral", "rose", "magenta")[(q + i) % 4], q + i * 9, 0.07, 6)
    glow.put(m, "flame")
    m.light(0, 3, 1.6)
    m.stands(1.4)


# --- The Points -----------------------------------------------------------------------------------------

POINTS = dig(
    "glow-points",
    {
        "rock": ("glWarmDark", "glWarm", "glWarmLight"), "ground": "glWarm", "fields": ("glWarmLight", "glLitAmber", "glWarmDark", "glRock", "glWarmDark"),
        "lip": "glLitAmber", "path": ("glWarmLight", "glRockLight", "glWarmLight"), "glint": "glLitAmber", "families": ("amber", "amber", "teal"),
        "water": "amber", "below": "amber", "span": "amber",
    },
    lights=((-14, 16, 5, "amber"), (6, 15, 5, "amber"), (-28, -21, 6, "amber"), (-10, -21, 5, "amber"), (36, -12, 5, "amber"), (24, -21, 5, "coral"), (14, -3, 4, "teal"), (-33, 6, 4, "lime"), (24, 13, 4.6, "teal"), (-15, -13, 4, "amber"), (36, 7, 4, "lime")),
    seed=41,
)


@glowing("points-cubes", 5)
def points_cubes(m, v):
    """Crystals like dice that somebody gave up on: a single one, a heap, a stack as high as a house, and two of teal."""
    glow = Faces()
    sets = (
        ((0, 0, 0.75),), ((0, 0, 1.1), (1.5, 0.5, 0.6), (-1.0, 1.1, 0.5), (0.3, 1.5, 0.32)),
        ((0, 0, 1.9), (2.4, 0.7, 1.2), (-2.1, 0.8, 1.3), (0.6, 2.4, 0.8), (-1.2, 2.5, 0.5), (2.6, 2.3, 0.45), (0.4, -0.3, 1.2)),
        ((0, 0, 0.7), (1.1, 0.3, 0.36)), ((0, 0, 1.2), (1.4, 0.9, 0.7), (-1.2, 0.8, 0.55)),
    )[v]
    for i, (x, z, size) in enumerate(sets):
        cube(glow, x, 2.6 if v == 2 and i == 6 else 0, z, size, "teal" if v > 2 else "coral" if i == 2 else "amber", i * 5 + v)
    glow.put(m, "flame")
    if v == 2:
        m.light(0, 2, 3)
    m.stands(*((1.5, 1.5), (3, 2.6), (5.6, 4.6), (1.6, 1.4), (3, 2.4))[v])


@glowing("points-great", 3)
def points_great(m, v):
    """A die as big as a house that the rock has not let go of: only two of its sides are out. It looks along +z."""
    glow = Faces()
    for i, (x, y, z, size) in enumerate((((0, 0.6, -1.4, 3.9), (3.9, 0, 1.0, 1.7), (-3.4, 0, 1.3, 1.2), (1.6, 5.6, -0.6, 1.5)), ((0, 0.4, -1.2, 3.1), (-3.0, 0, 0.9, 1.8), (0.6, 4.6, -1, 1.7), (2.8, 0, 1.4, 0.9)), ((0, 0.2, -1, 2.5), (2.7, 2.6, -1.2, 2.0), (-2.4, 0, 0.9, 1.1), (-1.8, 3.6, -1.2, 1.2)))[v]):
        cube(glow, x, y, z, size, ("amber", "amber", "coral", "teal")[(i + v) % 4 if i else 0], i * 3 + v * 11 + 1)
    glow.put(m, "flame")
    for i in range(6):
        m.rock(0.8 + 0.7 * dice(i, v), 0.3, 1).turn(i * 61).at((i - 2.5) * 1.9, -0.2, 1.8 + 0.9 * dice(i, v, 2)).paint(("glWarm", "glWarmDark", "glWarmLight")[i % 3])
    m.light(0, 2.4, 4 if v == 0 else 3.6)
    m.stands((8.6, 7.4, 7)[v], 5)


@glowing("points-turntable")
def turntable(m, v):
    """What turns a cart round: a wheel of planks sunk in the floor, with a pair of rails across it and a bar to push."""
    faces, glow = Faces(), Faces()
    ring = lambda r, y, k=20: [(r * math.sin(i / k * math.tau), y, r * math.cos(i / k * math.tau)) for i in range(k)]
    rim, pit = ring(3.1, 0.035), ring(2.8, 0.04)
    for i in range(20):
        faces.add("glRail" if i % 5 else "glWarmLight", [rim[i], rim[(i + 1) % 20], pit[(i + 1) % 20], pit[i]], (0, 1, 0))
    for i in range(9):
        x = (i - 4) * 0.62
        w = math.sqrt(max(0.1, 2.76 ** 2 - x * x))
        faces.add("glSleeper" if i % 2 else "glWarmDark", [(x - 0.29, 0.05, -w), (x + 0.29, 0.05, -w), (x + 0.29, 0.05, w), (x - 0.29, 0.05, w)], (0, 1, 0))
    for s in (-0.6, 0.6):
        faces.add("glRail", [(-2.7, 0.12, s - 0.06), (2.7, 0.12, s - 0.06), (2.7, 0.12, s + 0.06), (-2.7, 0.12, s + 0.06)], (0, 1, 0))
        faces.add("glSleeper", [(-2.7, 0.12, s + 0.06), (2.7, 0.12, s + 0.06), (2.7, 0.05, s + 0.06), (-2.7, 0.05, s + 0.06)], (0, 0, 1))
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        plate(glow, (2.95 * math.sin(a), 0.05, 2.95 * math.cos(a)), (0, 1, 0), 0.13, "teal" if i % 4 == 0 else "amber", i, 0.02, 5)
    faces.put(m)
    glow.put(m, "flame")
    m.stands()


@glowing("points-tipper", 4)
def tipper(m, v):
    """A tub on wheels, full to over the brim with what glows: amber, teal, coral. The fourth was tipped out."""
    faces, glow = Faces(), Faces()
    family, tipped = ("amber", "teal", "coral", "amber")[v], v == 3
    lean = 0.95 if tipped else 0.0
    turned = lambda x, y, z: (x * math.cos(lean) + y * math.sin(lean) + 0.5 * tipped, 0.42 + y * math.cos(lean) - x * math.sin(lean) + 0.5 * tipped, z)
    low, top = [(-0.5, 0.1, -0.95), (0.5, 0.1, -0.95), (0.5, 0.1, 0.95), (-0.5, 0.1, 0.95)], [(-0.95, 1.1, -1.3), (0.95, 1.1, -1.3), (0.95, 1.1, 1.3), (-0.95, 1.1, 1.3)]
    for i, out in enumerate(((0, 0.1, -1), (1, 0.1, 0), (0, 0.1, 1), (-1, 0.1, 0))):
        j = (i + 1) % 4
        way = (out[0] * math.cos(lean) + out[1] * math.sin(lean), -out[0] * math.sin(lean) + 0.1, out[2])
        faces.add(("glRail", "glWarmLight", "glRail", "glWarmDark")[i], [turned(*low[i]), turned(*low[j]), turned(*top[j]), turned(*top[i])], way)
        for s, colour in ((1.0, "glSleeper"),):
            a, b = turned(*top[i]), turned(*top[j])
            faces.add(colour, [a, b, (b[0], b[1] + 0.1, b[2]), (a[0], a[1] + 0.1, a[2])], way)
    faces.add("glSleeper", [turned(*p) for p in top], (math.sin(lean), math.cos(lean), 0))
    faces.put(m)
    m.box(1.3, 0.16, 2.3).at(0, 0.36, 0).paint("glSleeper")
    for x in (-0.6, 0.6):
        for z in (-0.75, 0.75):
            m.cylinder(0.27, 0.12, 8).tilt(0, 90).at(x, 0.27, z).paint("glWarmDark")
    for i in range(13 if tipped else 9):
        a, r = i * 2.399, math.sqrt(i / 9)
        if tipped:
            cube(glow, 1.9 + 0.8 * r * math.sin(a), 0, 1.0 * r * math.cos(a), 0.17 + 0.13 * dice(i, v), family, i)
        else:
            cube(glow, 0.62 * r * math.sin(a), 1.42 - 0.12 * i / 4 + 0.1, 0.95 * r * math.cos(a), 0.2 + 0.15 * dice(i, v), family, i + v)
    glow.put(m, "flame")
    m.light(0, 2, 0.4)
    m.stands(*((1.9, 2.6), (1.9, 2.6), (1.9, 2.6), (2.6, 2.6))[v])


@glowing("points-box")
def signal_box(m, v):
    """The signal box: a hut on four legs with a window all round, from where somebody once saw every cart. Its lamp is a die."""
    for x in (-1.5, 1.5):
        for z in (-1.2, 1.2):
            m.box(0.26, 2.3, 0.26).at(x, 0, z).paint("glSleeper")
    m.box(3.7, 0.2, 3.1).at(0, 2.2, 0).paint("glWarmLight")
    m.box(3.4, 0.9, 2.8).at(0, 2.4, 0).paint("glWarm")
    for x in (-1.62, -0.55, 0.55, 1.62):
        m.box(0.16, 1.1, 2.84).at(x, 3.3, 0).paint("glSleeper")
    for z in (-1.32, 0, 1.32):
        m.box(3.44, 1.1, 0.16).at(0, 3.3, z).paint("glSleeper")
    m.box(4.0, 0.22, 3.4).at(0, 4.4, 0).paint("glRail")
    m.box(2.8, 0.3, 2.2).at(0, 4.6, 0).paint("glWarmLight")
    # Its ladder, and a board with two arms, one up and one down.
    for s in (-0.3, 0.3):
        m.box(0.08, 2.5, 0.08).tilt(18, 0).at(s - 0.6, 0, 2.3).paint("glRail")
    for i in range(6):
        m.box(0.6, 0.07, 0.07).at(-0.6, 0.3 + 0.36 * i, 2.2 - 0.12 * i).paint("glRail")
    m.box(0.16, 3.4, 0.16).at(1.5, 4.4, -1.2).paint("glSleeper")
    glow = Faces()
    for x, z, w, d in ((0, 1.44, 3.1, 0), (0, -1.44, 3.1, 0), (1.74, 0, 0, 2.5), (-1.74, 0, 0, 2.5)):
        out = (0, 0, z) if w else (x, 0, 0)
        x, z = x * 0.98, z * 0.98
        glow.add("glowAmberPale", [(x - w / 2, 3.32, z - d / 2), (x + w / 2, 3.32, z + d / 2), (x + w / 2, 4.38, z + d / 2), (x - w / 2, 4.38, z - d / 2)], out)
    for y, family, turn in ((7.0, "lime", 0.5), (6.1, "coral", -0.5)):
        for s in (-1, 1):
            glow.add(FAMILIES[family][1], [(1.5, y, -1.2 + s * 0.1), (1.5, y + 0.26, -1.2 + s * 0.1), (0.2, y + 0.26 + turn * 0.7, -1.2 + s * 0.1), (0.2, y + turn * 0.7, -1.2 + s * 0.1)], (0, 0, s))
    cube(glow, 0, 4.9, 0, 0.34, "teal", 4)
    glow.put(m, "flame")
    m.light(0, 3.6, 2)
    m.stands(3.4, 2.8)


@glowing("points-lamps", 2)
def lamps(m, v):
    """Lamps on a wire over the rails: two posts, and between them small crystals that hang at every height. One goes through along z."""
    long = (4.0, 5.4)[v]
    glow, wire = Faces(), Faces()
    for s in (-1, 1):
        m.box(0.24, 4.7, 0.24).at(s * long, -0.1, 0).paint("glSleeper")
        m.box(0.7, 0.14, 0.14).at(s * (long - 0.3), 4.4, 0).paint("glRail")
        m.rock(0.5, 0.3, 1).scale(1.2, 0.6, 1).at(s * long, -0.1, 0.1).paint("glWarmLight")
    n = (8, 10)[v]
    spot = lambda t: ((t * 2 - 1) * long, 4.55 - 0.95 * math.sin(math.pi * t))
    for i in range(n):
        (x0, y0), (x1, y1) = spot(i / n), spot((i + 1) / n)
        for s in (-1, 1):
            wire.add("glRail", [(x0, y0, 0), (x1, y1, 0), (x1, y1 + 0.06, 0), (x0, y0 + 0.06, 0)], (0, 0, s))
        if i:
            crystal(glow, (x0, y0 + 0.02, 0), (0, -1, 0), 0.5 + 0.2 * (i % 2), 0.15, ("amber", "amber", "teal")[(i + v) % 3], i, 6, 0.45)
    wire.put(m)
    glow.put(m, "flame")
    m.light(0, 3.2, 0.3)
    m.stands()


@glowing("points-lever", 2)
def lever(m, v):
    """The points of the cart: a lever as high as a person, with a crystal in its head that shows which way it lies."""
    m.cylinder(0.5, 0.3, 8).at(0, 0, 0).paint("glWarmLight")
    m.box(0.16, 1.7, 0.16).turn(0).at((0.35, -0.35)[v], 0.2, 0).paint("glRail")
    glow = Faces()
    crystal(glow, ((0.35, -0.35)[v], 1.8, 0), (0, 1, 0), 0.62, 0.17, ("lime", "coral")[v], v, 6, 0.4)
    glow.put(m, "flame")
    m.stands(0.8)


@glowing("glow-cart")
def cart(m, v):
    """The cart: a tub on four wheels with two benches in it, dented on every side but one, and a crystal for a lamp."""
    for x in (-0.6, 0.6):
        for z in (-0.85, 0.85):
            m.cylinder(0.26, 0.12, 8).tilt(0, 90).at(x, 0.26, z).paint("glWarmDark")
    m.box(1.5, 0.14, 2.7).at(0, 0.36, 0).paint("glSleeper")
    for x in (-0.78, 0.78):
        m.box(0.1, 0.62, 2.8).at(x, 0.46, 0).paint("glRail")
    for z in (-1.36, 1.36):
        m.box(1.5, 0.52, 0.1).at(0, 0.46, z).paint("glWarmLight")
    glow = Faces()
    crystal(glow, (0, 0.9, -1.42), (0, 1, -0.3), 0.6, 0.17, "amber", 2, 6, 0.4)
    glow.put(m, "flame")


@glowing("points-buffer")
def buffer(m, v):
    """What a cart comes to rest against: two posts, a beam, and a cushion that has seen it all."""
    for x in (-0.8, 0.8):
        m.box(0.24, 1.0, 0.24).at(x, 0, 0).paint("glSleeper")
    m.box(2.1, 0.3, 0.3).at(0, 0.66, 0).paint("glWarmLight")
    m.box(1.2, 0.5, 0.24).at(0, 0.52, 0.26).paint("glowCoralDeep")
    m.stands(2.1, 0.7)


# --- The Winding Well -----------------------------------------------------------------------------------

WELL = dig(
    "glow-well",
    {
        "rock": ("glRockDark", "glRock", "glRockLight"), "ground": "glRock", "fields": ("glSlate", "glRockLight", "glRockDark", "glLitInk"),
        "lip": "glRockLight", "path": ("glRockLight", "glRockPale", "glRockLight"), "glint": "glLitInkNear", "families": ("violet", "ink", "teal", "teal"),
        "water": "teal", "below": "teal", "span": "teal",
    },
    lights=((0, -20, 6, "violet"), (10, -14, 4.4, "violet"), (-20, -14, 5, "ink"), (-22, 3, 5, "ink"), (-14, 16, 5, "ice"), (3, 20, 4.4, "ice"), (16, 7, 5, "teal"), (15, -5, 4, "teal"), (22, 5, 4, "teal")),
    seed=43,
)


@glowing("well-needle", 8)
def needle(m, v):
    """Needles that all lean towards the shaft: from violet at its head to teal at its foot, each in two sizes. They lean along +z."""
    family, tall = ("violet", "ink", "ice", "teal")[v // 2], v % 2
    glow = Faces()
    for i in range(11 if tall else 7):
        a, k = i * 2.399, dice(i, v)
        r = (1.0 if tall else 0.5) * math.sqrt(i / 8)
        crystal(glow, (r * math.sin(a), -0.3, r * math.cos(a) * 0.7), (0.35 * math.sin(a), 1, 0.42 + 0.2 * k), (7.5 if tall else 2.8) * (1 - 0.055 * i) * (0.7 + 0.45 * k), 0.2 if tall else 0.12, family, i + v * 13, 5, 0.5)
    glow.put(m, "flame")
    if tall:
        m.light(0, 2, 1.4)
    m.stands(1.5 if tall else 0.9)


# --- The Inside of an Egg -------------------------------------------------------------------------------

EGG = dig(
    "glow-egg",
    {
        "rock": ("glRockDark", "glRockLight", "glRockPale"), "ground": "glLitAmber", "fields": ("glLitAmberNear", "glWarmLight", "glLitAmberNear", "glLitAmber"),
        "lip": "glLitAmberNear", "path": ("glLitAmberNear", "glWarmLight", "glLitAmberNear"), "glint": "glowAmberDeep", "families": ("amber", "amber", ("glowAmberDeep", "glowAmber", "glowCoral")),
        "water": "amber", "below": "amber", "span": "amber", "studs": 7, "many": 16,
    },
    lights=((0, 2, 8, "amber"), (-8, -7, 4, "coral")),
    seed=47,
)

# --- The Breathe-In -------------------------------------------------------------------------------------

BREATHE = dig(
    "glow-breathe",
    {
        "rock": ("glFernDark", "glFern", "glFernLight"), "ground": "glFern", "fields": ("glFernLight", "glFernDark", "glFernDark"),
        "lip": "glFernLight", "path": ("glFernLight", "glFern", "glFernLight"), "glint": "glFernLight", "families": ("teal", "lime"),
        "water": "lime", "below": "teal", "span": "lime", "seams": 0.9, "bare": True, "many": 40,
    },
    lights=((1, 5, 5, "lime"), (0, 0, 2, "lime"), (-5, 13, 2.4, "lime")),
    seed=53,
)


@glowing("breathe-lamp")
def breathe_lamp(m, v):
    """The one light of the Breathe-In: a single cap that nobody has eaten, and everybody has thought about it."""
    glow = Faces()
    cap(glow, 0, 0, 0, 1.7, 1.25, "lime", 3, 9)
    cap(glow, 0.95, 0, 0.5, 0.7, 0.5, "lime", 5, 7)
    for i in range(6):
        tuft(glow, 1.1 * math.sin(i * 1.1), 0, 1.0 * math.cos(i * 1.1), 0.34, "lime", i, 5)
    glow.put(m, "flame")
    m.light(0, 1.5, 0.8)
    m.stands(1.2)


# --- The Damp Parlour -----------------------------------------------------------------------------------

PARLOUR = dig(
    "glow-parlour",
    {
        "rock": ("glFernDark", "glFern", "glFernLight"), "ground": "glFern", "fields": ("glLitLime", "glFernLight", "glWarm", "glFernDark", "glLitLime"),
        "lip": "glLitLime", "path": ("glRockPale", "glFernLight", "glRockPale"), "glint": "glLitLime", "families": ("lime", "amber", "lime", "rose"),
        "water": "lime", "below": "teal", "span": "amber", "many": 60, "seams": 0.6,
    },
    lights=((-26, -20, 7, "lime"), (-36, -12, 4.6, "teal"), (-16, -11, 5, "rose"), (0, -18, 6, "lime"), (14, -22, 5, "amber"), (29, -18, 7, "rose"), (32, 3, 5, "lime"), (25, 16, 6, "amber"), (-5, 19, 6, "lime"), (-26, 15, 6, "rose"), (-31, 4, 4, "lime"), (15, 4, 4, "lime"), (37, -13, 4, "lime")),
    seed=59,
)


@glowing("parlour-cap", 9)
def parlour_cap(m, v):
    """The mushrooms of the Damp Parlour, three colours in three sizes: a stool, one to stand under, and one as high as a house."""
    size, family = v % 3, ("lime", "amber", "rose")[v // 3]
    glow = Faces()
    if size == 0:
        for i in range(4):
            a = i * 2.2 + v
            cap(glow, 0.75 * math.sin(a) * (i > 0), 0, 0.75 * math.cos(a) * (i > 0), 0.95 - 0.16 * i, 0.72 - 0.12 * i, family, i + v, 8, "glFernLight")
    elif size == 1:
        cap(glow, 0, 0, 0, 3.9, 2.0, family, v, 10, "glFernLight")
        cap(glow, 1.0, 0, 0.7, 2.1, 1.0, family, v + 9, 8, "glFernLight")
        cap(glow, -0.8, 0, 0.8, 1.2, 0.6, family, v + 5, 7, "glFernLight")
    else:
        cap(glow, 0, 0, 0, 9.2, 4.6, family, v, 13, "glFernLight")
        cap(glow, 1.5, 0, 0.9, 4.2, 1.7, family, v + 3, 9, "glFernLight")
        for i in range(9):
            # Light that drips from its rim.
            a = i / 9 * math.tau
            threads(glow, 3.9 * math.sin(a), 8.7, 3.9 * math.cos(a), 0.3, 1.8 + 2 * dice(i, v), family, i + v, 2)
    glow.put(m, "flame")
    if size:
        m.light(0, (0, 2.6, 4.2)[size], 1.2)
    m.stands((1.0, 1.0, 1.9)[size])


@glowing("parlour-seat", 2)
def seat(m, v):
    """What makes a parlour of it: a chair that was a stump, or a low table with four cups that have grown on."""
    glow = Faces()
    if v:
        m.cylinder(0.95, 0.5, 9).at(0, 0, 0).paint("glWarmLight")
        for i in range(4):
            cap(glow, 0.55 * math.sin(i * 1.57), 0.5, 0.55 * math.cos(i * 1.57), 0.2, 0.17, ("amber", "rose")[i % 2], i, 6, "glFernLight")
    else:
        m.cylinder(0.62, 0.55, 8).at(0, 0, 0).paint("glWarmLight")
        m.box(1.1, 1.0, 0.2).at(0, 0.4, -0.5).paint("glWarm")
        for i in range(3):
            tuft(glow, 0.4 * (i - 1), 1.4, -0.5, 0.2, "lime", i, 4)
    glow.put(m, "flame")
    m.stands((1.2, 1.9)[v])


# --- The Lit Shallows -----------------------------------------------------------------------------------

SHALLOWS = dig(
    "glow-shallows",
    {
        "rock": ("glDeepDark", "glRock", "glRockLight"), "ground": "glRock", "fields": ("glLitTeal", "glRockDark", "glSand", "glRockLight", "glLitTeal"),
        "lip": "glLitTeal", "path": ("glRockPale", "glRockLight", "glSandLight"), "glint": "glLitTeal", "families": ("teal", "ice", "teal", "lime"),
        "water": "teal", "below": "violet", "span": "teal", "many": 64,
    },
    lights=((-34, -20, 7, "teal"), (-31, -6, 5, "ice"), (-10, -25, 6, "teal"), (6, -28, 5, "violet"), (18, -23, 4.6, "teal"), (34, -20, 7, "teal"), (36, -8, 5, "lime"), (-28, 12, 5, "teal"), (-30, 23, 6, "lime"), (-8, 24, 6, "teal"), (12, 25, 5, "ice"), (29, 20, 7, "teal"), (-4, 4, 5, "teal"), (10, 4, 4.6, "ice"), (10, 15, 4, "lime"), (-12, -14, 5, "ice"), (24, -13, 4, "teal")),
    seed=61,
)


@glowing("shallows-book", 6)
def book(m, v):
    """The shelves of the Shallows: thin crystals stacked like books left open, leaning, face down; teal ones, then ice."""
    form, family = v % 3, ("teal", "ice")[v // 3]
    glow = Faces()
    wide, count = ((1.5, 5), (2.4, 8), (3.6, 11))[form]
    for i in range(count):
        t = i / count
        a, k = i * 1.3 + v, dice(i, v)
        r = wide * 0.34 * (1 - t)
        plate(glow, (r * math.sin(a) * 0.7, 0.16 + i * (0.34 + 0.05 * form), r * math.cos(a) * 0.5), ((k - 0.5) * 0.35, 1, (dice(i, v, 1) - 0.5) * 0.35), wide * (0.72 - 0.42 * t) * (0.85 + 0.3 * k), family if i % 4 != 2 else "lime", i + v * 7, 0.1, 7)
    # The last one lies on top a little askew, as if somebody meant to come back to it.
    plate(glow, (0.1 * wide, 0.2 + count * (0.34 + 0.05 * form), 0), (0.32, 1, 0.12 * (-1) ** v), wide * 0.42, family, v + 5, 0.07, 6)
    glow.put(m, "flame")
    if form:
        m.light(0, 1.6, 1.2)
    m.stands(wide * 1.1)


@glowing("shallows-lily", 3, sits="water")
def lily(m, v):
    """Plates that lie on the water of the Shallows, with a bud of light on every third."""
    glow = Faces()
    for i in range((3, 5, 2)[v]):
        a, r = i * 2.4 + v, 0.95 * math.sqrt(i)
        plate(glow, (r * math.sin(a), 0.02, r * math.cos(a)), (0, 1, 0), 0.62 + 0.3 * dice(i, v), ("teal", "lime", "teal")[i % 3], i + v * 5, 0.03, 8)
        if i % 3 == 0:
            crystal(glow, (r * math.sin(a), 0.04, r * math.cos(a)), (0.1, 1, 0), 0.55, 0.14, "rose", i + v, 6, 0.6)
    glow.put(m, "flame")
    m.stands()


# --- The Wrong Siding -----------------------------------------------------------------------------------

SIDING = dig(
    "glow-siding",
    {
        "rock": ("glWarmDark", "glWarm", "glWarmLight"), "ground": "glWarmDark", "fields": ("glLitCoral", "glWarm", "glLitCoral", "glLitMagenta"),
        "lip": "glLitCoral", "path": ("glWarmLight", "glLitCoralNear", "glWarmLight"), "glint": "glLitCoral", "families": ("coral", "coral", "magenta", "amber"),
        "water": "coral", "below": "coral", "span": "coral", "many": 24,
    },
    lights=((-8, -10, 7, "coral"), (4, 3, 5, "amber"), (10, -8, 5, "coral"), (-12, 5, 4, "magenta"), (10, 5, 4, "coral")),
    seed=67,
)


@glowing("siding-opal")
def opal(m, v):
    """The opal of the Wrong Siding, in one lump: red as a coal, with every other colour somewhere in it."""
    glow, sides, rows = Faces(), 13, 8
    colours = ("glowCoral", "glowCoralDeep", "glowMagenta", "glowCoral", "glowAmber", "glowCoralDeep", "glowTeal", "glowRose", "glowCoral", "glowViolet", "glowAmberPale", "glowLime")

    def spot(k, i):
        t = k / rows
        r = 3.6 * math.sin(math.pi * (0.16 + 0.84 * t)) ** 0.6 * (0.86 + 0.26 * dice(i % sides, k)) if k < rows else 0
        return (r * math.sin(i / sides * math.tau + k * 0.3), 5.2 * (1 - math.cos(math.pi * t * 0.5 + math.pi * 0.5 * t ** 2)) / 2.0 - 0.4 if k < rows else 5.0, r * 0.8 * math.cos(i / sides * math.tau + k * 0.3))

    for k in range(rows):
        for i in range(sides):
            a = (i + 0.5) / sides * math.tau + k * 0.3
            out = (math.sin(a), 0.3 + k * 0.15, math.cos(a))
            p, q, r, s = spot(k, i), spot(k, i + 1), spot(k + 1, i + 1), spot(k + 1, i)
            glow.add(colours[int(dice(i, k, 1) ** 1.5 * 12)], [p, q, r], out)
            if k < rows - 1:
                glow.add(colours[int(dice(i, k, 2) ** 1.5 * 12)], [p, r, s], out)
    cluster(glow, 3, 0, 2.2, "amber", 4, 5, 1.6, 0.24, 0.9, 0.6, "coral")
    cluster(glow, -3.2, 0, 1.8, "magenta", 5, 5, 1.4, 0.22, 0.9, 0.6, "coral")
    glow.put(m, "flame")
    m.light(0, 2.6, 2.9)
    m.light(-3.4, 2, 1.4)
    m.stands(6.6, 5.4)


@glowing("siding-wreck")
def wreck(m, v):
    """A cart that took the wrong points before anybody: on its side, with a little garden in it."""
    m.box(1.5, 1.0, 2.6).tilt(0, 70).at(0, 0.1, 0).paint("glRail")
    m.box(1.3, 0.8, 2.3).tilt(0, 70).at(0.16, 0.24, 0).paint("glWarmDark")
    for z in (-0.9, 0.9):
        m.cylinder(0.3, 0.12, 8).tilt(0, 60).at(-0.75, 0.7, z).paint("glSleeper")
    glow = Faces()
    for i in range(5):
        tuft(glow, 0.7 + 0.2 * dice(i, 3), 0.1, (i - 2) * 0.4, 0.4, ("coral", "amber")[i % 2], i, 5)
    glow.put(m, "flame")
    m.stands(1.9, 2.7)


# --- The Dark Reach -------------------------------------------------------------------------------------

REACH = dig(
    "glow-reach",
    {
        "rock": ("glVoid", "glDeepDark", "glDeep"), "ground": "glDeepDark", "fields": ("glVoid", "glDeep", "glVoid", "glDeepDark"),
        "lip": "glDeep", "path": ("glDeep", "glDeep", "glDeep"), "glint": "glDeep", "families": ("ink", "dawn"),
        "water": "ink", "below": "ink", "span": "ink", "seams": 1.1, "bare": True, "many": 50,
    },
    seed=71,
)


@glowing("reach-stars", 6, sits="free")
def stars(m, v):
    """Small lights on threads too thin to see: a patch of a sky that somebody hung indoors. From the origin down."""
    glow = Faces()
    for i in range(26):
        a, r = i * 2.399, 4.6 * math.sqrt((i + 0.5) / 26)
        x, z, y = r * math.sin(a), r * math.cos(a), -7.5 * dice(i, v) ** 1.6
        size = 0.05 + 0.07 * dice(i, v, 1) ** 3
        colour = ("glowDawnPale", "glowDawn", "glowIcePale", "glowDawnPale")[int(dice(i, v, 2) * 4)]
        for sx, sz in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
            glow.add(colour, [(x + sx * size, y, z), (x, y, z + sz * size), (x, y + size * 1.4, z)], (sx, 0.6, sz))
            glow.add(colour, [(x + sx * size, y, z), (x, y, z + sz * size), (x, y - size * 1.4, z)], (sx, -0.6, sz))
    glow.put(m, "flame")


@glowing("reach-lantern")
def reach_lantern(m, v):
    """The one light on the black river: a crystal on a post, for whoever comes next."""
    m.box(0.22, 2.7, 0.22).at(0, 0, 0).paint("glSleeper")
    m.box(1.1, 0.16, 0.16).at(0.45, 2.55, 0).paint("glSleeper")
    glow = Faces()
    crystal(glow, (0.92, 2.5, 0), (0, -1, 0), 0.95, 0.26, "ice", 3, 6, 0.4)
    glow.put(m, "flame")
    m.light(0.92, 2.0, 0)
    m.stands(0.4)


# --- The Crossed Beams ----------------------------------------------------------------------------------

BEAMS = dig(
    "glow-beams",
    {
        "rock": ("glFrostDark", "glFrost", "glFrostLight"), "ground": "glFrost", "fields": ("glFrostLight", "glLitIce", "glFrostDark", "glFrost", "glFrostLight"),
        "lip": "glFrostLight", "path": ("glRockPale", "glFrostLight", "glRockPale"), "glint": "glLitIce", "families": ("ice", "ice", ("glowAmberDeep", "glowAmberPale", "glowIcePale")),
        "water": "ice", "below": "dawn", "span": "ice", "beam": True, "many": 56,
    },
    lights=((-30, -22, 7, "ice"), (-10, -24, 6, "ice"), (6, -24, 5, "dawn"), (24, -24, 6, "amber"), (37, -14, 6, "ice"), (36, -2, 4, "ice"), (-35, 4, 5, "ice"), (-30, 18, 7, "ice"), (-12, 23, 5, "amber"), (4, 22, 5, "ice"), (26, 24, 6, "ice"), (-3, 1, 5, "dawn"), (0, -33, 4, "dawn")),
    seed=73,
)
FROST = (("glowIceDeep", "glowIce", "glowIcePale"), ("glLitIceNear", "glowIceDeep", "glowIce"), ("glowAmberDeep", "glowAmberPale", "glowIcePale"))


@glowing("beams-great", 5, sits="free")
def great_beam(m, v):
    """A beam as thick as a house that nobody walks on. It lies along x through the origin, a little out of level."""
    long, thick, tilt = ((46, 1.7, 0.16), (38, 2.2, -0.24), (30, 1.3, 0.42), (54, 1.5, 0.08), (24, 1.1, -0.6))[v]
    glow = Faces()
    for s in (1,):
        crystal(glow, (-long / 2, -long / 2 * tilt, 0), (1, tilt, 0), long, thick, FROST[v % 3], v + 3, 6, 0.06, 0.95)
    for i in range(7):
        t = (i + 0.7 * dice(i, v)) / 7 - 0.5
        a = dice(i, v, 1) * math.tau
        crystal(glow, (long * t, long * t * tilt, 0), (0.3 - 0.6 * dice(i, v, 2), math.sin(a), math.cos(a)), 2.4 + 2.4 * dice(i, v, 3), 0.36, FROST[(i + v) % 3], i + v * 9, 5)
    glow.put(m, "flame")


@glowing("beams-stump", 3)
def stump(m, v):
    """What broke off: the end of a beam that sticks out of the ground, taller than a person, or lying."""
    glow = Faces()
    if v < 2:
        crystal(glow, (0, -0.8, 0), ((0.42, -0.3)[v], 1, 0.2), (6.8, 4.2)[v], (1.15, 0.85)[v], FROST[v], v + 21, 6, 0.1)
    else:
        crystal(glow, (-2.8, 0.55, 0), (1, 0.05, 0.12), 5.6, 0.8, FROST[2], 25, 6, 0.1)
    cluster(glow, 0.3, 0, 0.8, "ice", v + 40, 6, 1.4, 0.2, 0.9, 1.0, "amber")
    glow.put(m, "flame")
    m.light(0, 2 if v != 2 else 1.4, 1.4)
    m.stands(*((2.4, 2.4), (2.2, 2.2), (5.6, 1.8))[v])


# --- What lives in them ---------------------------------------------------------------------------------


@glowing("cave-moth", 3, sits="free")
def moth(m, v):
    """A moth with light in its wings, the size of a hand. The page folds them."""
    glow = Faces()
    family = ("rose", "ice", "dawn")[v]
    _, mid, pale = FAMILIES[family]
    for s in (-1, 1):
        glow.add(pale, [(0, 0, 0.12), (s * 0.34, 0.04, 0.26), (s * 0.3, 0.03, -0.02), (0, 0, -0.06)], (0, 1, 0))
        glow.add(mid, [(0, 0, -0.04), (s * 0.24, 0.02, -0.06), (s * 0.16, 0.01, -0.26), (0, 0, -0.14)], (0, 1, 0))
    glow.put(m, "flame")


@glowing("cave-newt", 3)
def newt(m, v):
    """A newt that is dark until somebody comes by: then the spots down its back are not."""
    skin = ("glDeepLight", "glWarmLight", "glFernLight")[v]
    for z, w, h in ((0.36, 0.2, 0.13), (0.1, 0.24, 0.16), (-0.18, 0.2, 0.14), (-0.44, 0.12, 0.09), (-0.68, 0.06, 0.05)):
        m.box(w, h, 0.28).at(0, 0.02, z).paint(skin)
    for x in (-0.18, 0.18):
        for z in (0.2, -0.16):
            m.box(0.16, 0.05, 0.07).at(x, 0, z).paint(skin)
    glow = Faces()
    for i, z in enumerate((0.36, 0.14, -0.08, -0.3)):
        y = (0.16, 0.19, 0.17, 0.13)[i]
        glow.add(FAMILIES[("teal", "amber", "lime")[v]][2 if i % 2 else 1], [(-0.06, y, z), (0, y, z + 0.07), (0.06, y, z), (0, y, z - 0.07)], (0, 1, 0))
    glow.put(m, "flame")
    m.stands()


@glowing("cave-crab", 2)
def crab(m, v):
    """A crab with a crystal on its back that it found once and has kept."""
    skin = ("glRockLight", "glWarmLight")[v]
    m.box(0.42, 0.16, 0.3).at(0, 0.1, 0).paint(skin)
    for s in (-1, 1):
        for z in (-0.12, 0.04, 0.18):
            m.box(0.2, 0.05, 0.05).at(s * 0.28, 0.06, z).paint(skin)
        m.box(0.13, 0.11, 0.18).at(s * 0.24, 0.1, 0.28).paint(skin)
    glow = Faces()
    for i in range(3):
        crystal(glow, ((i - 1) * 0.1, 0.2, 0), ((i - 1) * 0.4, 1, -0.1), 0.34 - 0.08 * (i % 2), 0.08, ("ice", "coral")[v], i, 5)
    glow.put(m, "flame")
    m.stands()
