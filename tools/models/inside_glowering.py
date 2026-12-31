"""
What stands in the caverns under Glowering (task 5.143). Their rock is made by `cave_kit.py` from the
outlines of `shape_glowering_caves.py`; what stands where is in
packages/content/src/insides/gloweringInsides.ts. First what every cave has a share of, then cave by cave.
"""

import math

from cave_kit import GROUP, dig, lit
from glow_kit import FAMILIES, Faces, cap, cluster, crystal, dice, plate, threads, tuft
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


@glowing("nave-organ")
def organ(m, v):
    """At the head of the choir, where a church has its organ: a fan of crystals as high as a house, rising to its middle."""
    glow = Faces()
    for row, (count, wide, back, low, top) in enumerate(((15, 10.2, -1.6, 7, 19.5), (12, 8.2, 0.2, 4.4, 12), (10, 6.4, 1.6, 2, 6))):
        for i in range(count):
            t = (i + 0.5) / count * 2 - 1
            k = dice(i, row, 5)
            high = low + (top - low) * (1 - abs(t) ** 1.25) * (0.82 + 0.3 * k)
            family = ("violet", "magenta", "violet", "ice", "violet")[(i * 2 + row) % 5] if row else ("violet", "violet", "magenta")[i % 3]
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
        "rock": ("glVoid", "glRockDark", "glRock"), "ground": "glRockDark", "fields": ("glRock", "glLitInk", "glVoid", "glLitDawn", "glRockDark"),
        "lip": "glLitDawn", "path": ("glRockLight", "glLitInkNear", "glRockLight"), "glint": "glLitInkNear", "families": ("dawn", "violet", "teal", "magenta", "dawn"),
        "water": "dawn", "below": "violet", "span": "teal", "many": 56,
    },
    lights=(
        (1, -1.4, 7, "dawn"), (-13, 19, 5, "dawn"), (17, 18, 5.4, "violet"), (24, 12, 4, "teal"), (-28, 15, 5, "teal"), (-32, -4, 4.4, "dawn"), (-26, 4, 3.6, "violet"), (-33, -17, 4, "ice"), (-22, -25, 5, "violet"), (-8, -30, 5.4, "magenta"),
        (4, -30, 5, "dawn"), (22, -27, 5, "dawn"), (32, -14, 4.6, "violet"), (-10, -18, 4, "teal"), (9, -19, 4, "violet"), (2, 25, 5, "dawn"), (33, 8, 3.6, "teal"), (-20, 24, 4, "magenta"),
    ),
    seed=23,
)

#: How the light of the north goes, from its foot up.
AURORA = ("glowDawnDeep", "glowDawn", "glowDawnPale", "glowTeal", "glowIce", "glowViolet", "glowMagenta", "glowMagentaDeep")


@glowing("last-curtain", 4)
def curtain(m, v):
    """A curtain of light that set as it hung: thin blades side by side along a fold, green at the foot and violet above."""
    long, high, count, waves = ((13, 11, 22, 1.3), (9, 8, 16, 1.0), (7, 5.4, 12, 0.8), (17, 14, 28, 1.7))[v]
    glow = Faces()
    fold = lambda t: ((t - 0.5) * long, 1.7 * math.sin(t * waves * math.tau + v) + 0.6 * math.sin(t * 9 + v * 2))
    for i in range(count):
        t0, t1 = i / count, (i + 0.94) / count
        (x0, z0), (x1, z1) = fold(t0), fold(t1)
        nx, nz = z0 - z1, x1 - x0
        size = math.hypot(nx, nz) or 1
        nx, nz = nx / size, nz / size
        edge = math.sin(math.pi * (t0 + t1) / 2) ** 0.6
        top = high * (0.42 + 0.58 * edge) * (0.74 + 0.36 * dice(i, v, 1))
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
            colour = AURORA[min(7, int(k * 8 / steps + 1.3 * dice(i, k, v)))]
            for s in (-1, 1):
                p, q = (mx + nx * bulge * s * s0, mz + nz * bulge * s * s0), (mx + nx * bulge * s * s1, mz + nz * bulge * s * s1)
                glow.add(colour, [(a[0], y0, a[1]), (p[0], y0, p[1]), (q[0], y1, q[1]), (d[0], y1, d[1])], (nx * s, 0, nz * s))
                darker = AURORA[min(7, int(k * 8 / steps + 1.3 * dice(i, k, v)) + 1)]
                glow.add(darker, [(p[0], y0, p[1]), (b[0], y0, b[1]), (c[0], y1, c[1]), (q[0], y1, q[1])], (nx * s, 0, nz * s))
    glow.put(m, "flame")
    for i in range(count // 3):
        x, z = fold((i + 0.5) / (count // 3))
        m.rock(0.5 + 0.3 * dice(i, v, 8), 0.3, 1).turn(i * 60).at(x + 0.3 * (-1) ** i, -0.15, z + 0.4 * (-1) ** i).paint(("glRock", "glRockDark", "glRockLight")[i % 3])
    m.light(0, 2.5, 1.5)
    m.stands(long * 0.9, 2.4)


@glowing("last-root")
def root(m, v):
    """The other end of the Pilot Light: it comes down through the roof, as thick as a house, and parts into roots that hold the isle."""
    glow, body = Faces(), Faces()
    sides = 9
    #: Height, how far out, and how the root leans at that height.
    rows = [(25, 5.6, 0.0), (20, 4.5, 0.3), (15.5, 3.5, 0.1), (11.5, 2.7, -0.3), (8, 2.3, -0.2), (5, 2.5, 0.1), (2.6, 3.2, 0.2)]
    colours = (("glowIcePale", "glowIce", "glowIceDeep"), ("glowIce", "glowVioletPale", "glowViolet"), ("glowViolet", "glowVioletPale", "glowMagenta"), ("glowTeal", "glowViolet", "glowIce"), ("glowTeal", "glowTealPale", "glowDawn"), ("glowDawnPale", "glowDawn", "glowTeal"))
    spot = lambda k, i: (rows[k][2] + rows[k][1] * (0.84 + 0.34 * dice(i % sides, 3)) * math.sin(i / sides * math.tau + k * 0.12), rows[k][0] + 0.9 * (dice(i % sides, k, 4) - 0.5), rows[k][2] * 0.6 + rows[k][1] * (0.84 + 0.34 * dice(i % sides, 3)) * math.cos(i / sides * math.tau + k * 0.12))
    for k in range(len(rows) - 1):
        for i in range(sides):
            a = (i + 0.5) / sides * math.tau
            pick = colours[k][int(dice(i, k, 5) * 3)]
            p, q, r, s = spot(k, i), spot(k, i + 1), spot(k + 1, i + 1), spot(k + 1, i)
            glow.add(pick, [p, q, r], (math.sin(a), 0, math.cos(a)))
            glow.add(colours[k][int(dice(i, k, 6) * 3)], [p, r, s], (math.sin(a), 0, math.cos(a)))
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
                glow.add(("glowDawn", "glowTeal", "glowDawnPale", "glowViolet")[(i + j + e) % 4], [g[e], g[e + 1], h[e + 1], h[e]], toward)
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


#: For the caves that are still to be built.
_ = (cap, lit, FAMILIES)
