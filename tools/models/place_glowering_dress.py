"""
What stands on the cliffs of Glowering (task 5.143), out in the weather: heath, thorn trees that lean away
from the sea, slabs, what hangs over the edges, the slate houses of Underledge, and one thing for every
quarter that one finds the way by. Light comes out of the rock here too, so that nobody has ever needed a lamp.
"""

import math

from glow_kit import FAMILIES, Faces, cluster, crystal, dice, plate, tuft
from kit import model

GROUP = "islet-glowering"
#: Rock from its foot to its head: it is the darker the lower it lies.
STRATA = ("glRockDark", "glRock", "glRock", "glRockLight", "glRockPale")
ORDER = ("teal", "ice", "violet", "rose", "coral", "amber", "dawn", "magenta")


def out(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def slab(faces, x, z, wide, deep, high, turn, seed, turf=True, foot=-0.4, lean=0.12):
    """A block of slate: uneven corners, three layers, a slanting head with turf on it."""
    n = 6 + int(dice(seed, 1) * 3)
    corners = [(0.72 + 0.5 * dice(seed, i, 2), i / n * math.tau + (dice(seed, i, 3) - 0.5) * 0.5) for i in range(n)]
    ca, sa = math.cos(turn), math.sin(turn)
    tilt = ((dice(seed, 4) - 0.5) * 1.1, (dice(seed, 5) - 0.5) * 1.1)
    # Its layers have slid on one another, so that none looks like the drum of a column.
    slid = [((dice(seed, k, 10) - 0.5) * 0.34 * wide * (k > 0), (dice(seed, k, 11) - 0.5) * 0.34 * deep * (k > 0)) for k in range(4)]
    layers = [(foot, 1.08), (high * (0.3 + 0.12 * dice(seed, 6)), 1.0), (high * (0.68 + 0.1 * dice(seed, 7)), 0.97), (high, 0.86)]

    def ring(k):
        y, r = layers[k]
        step = 0.06 * (k % 2)
        got = []
        for q, a in corners:
            px, pz = math.sin(a) * q * (r + step) * wide / 2 + slid[k][0], math.cos(a) * q * (r + step) * deep / 2 + slid[k][1]
            up = y + (px * tilt[0] + pz * tilt[1]) * (0.4 * k / 3 + 0.1 if k else 0)
            got.append((x + px * ca + pz * sa + lean * y, up, z - px * sa + pz * ca))
        return got

    rings = [ring(k) for k in range(4)]
    for k in range(3):
        for i in range(n):
            j = (i + 1) % n
            a = (corners[i][1] + corners[j][1] + (math.tau if j == 0 else 0)) / 2 + turn
            faces.add(STRATA[min(4, k + (1 if dice(seed, i // 2, 8) > 0.55 else 0) + (k == 2))], [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]], (math.sin(a), 0.2, math.cos(a)))
    top = rings[3]
    mid = tuple(sum(p[c] for p in top) / n for c in range(3))
    for i in range(n):
        faces.add(("glTurf", "glTurfLight")[i % 2] if turf and dice(seed, 9) > 0.25 else ("glRockPale", "glRockLight")[i % 2], [top[i], top[(i + 1) % n], (mid[0], mid[1] + 0.08, mid[2])], (0, 1, 0))


@out("gl-slab", 6)
def slabs(m, v):
    """Slabs that broke off, in threes and by themselves, never of one size."""
    faces, glow = Faces(), Faces()
    sets = (
        ((0, 0, 2.6, 1.8, 1.7), (1.7, 0.7, 1.3, 1.1, 0.8), (-1.3, 1.1, 0.8, 0.7, 0.4)),
        ((0, 0, 1.7, 1.4, 2.9), (0.9, 1.1, 1.5, 1.0, 1.1)),
        ((0, 0, 3.6, 2.2, 1.1), (1.0, -0.4, 1.7, 1.4, 2.0), (-1.8, 1.2, 0.9, 0.8, 0.5)),
        ((0, 0, 1.2, 1.0, 0.7), (0.9, 0.3, 0.6, 0.5, 0.35)),
        ((0, 0, 2.2, 1.9, 4.4), (1.4, 0.8, 1.6, 1.3, 2.4), (-0.9, 1.5, 1.3, 1.0, 1.0), (1.2, -1.0, 1.0, 0.9, 1.4)),
        ((0, 0, 2.0, 1.2, 0.8), (-1.2, 0.5, 1.0, 0.8, 1.2)),
    )[v]
    for i, (x, z, w, d, h) in enumerate(sets):
        slab(faces, x, z, w, d, h, dice(v, i, 1) * 3, v * 9 + i, i == 0 or i == 2, lean=(dice(v, i, 2) - 0.5) * 0.4)
    faces.put(m)
    if v in (0, 4):
        cluster(glow, 0.9, 0, 1.0, ("teal", "violet")[v // 4], v, 4, 1.1 + 0.2 * v, 0.2, 0.9, 0.2)
        glow.put(m, "flame")
    m.stands(*((2.8, 2.0), (1.8, 1.8), (3.6, 2.2), (1.2, 1.0), (2.8, 2.6), (2.2, 1.4))[v])


@out("gl-heath", 6)
def heath(m, v):
    """Heath in cushions, some of it in flower. Not all of it needs the sun for that."""
    faces, glow = Faces(), Faces()
    bloom = (("snowViolet", "violet"), ("oddRose", "rose"), ("glTurfPale", "teal"), ("paneRose", "magenta"), ("glTurfLight", None), ("snowViolet", None))[v]
    for i in range(5 + v % 3):
        a, r = i * 2.4 + v, 0.75 * math.sqrt(i / 6)
        x, z, s = r * math.sin(a), r * math.cos(a), 0.3 + 0.28 * dice(v, i)
        n = 7
        rows = [(1.0, 0), (0.92, 0.45), (0.5, 0.8)]
        p = lambda k, q: (x + rows[k][0] * s * 1.3 * math.sin(q / n * math.tau + i), rows[k][1] * s, z + rows[k][0] * s * 1.3 * math.cos(q / n * math.tau + i))
        for q in range(n):
            t = (q + 0.5) / n * math.tau + i
            look = (math.sin(t), 0.4, math.cos(t))
            faces.add("glTurfDark", [p(0, q), p(0, q + 1), p(1, q + 1), p(1, q)], look)
            faces.add(bloom[0] if (q + i) % 3 == 0 else ("glTurf", "glTurfLight")[q % 2], [p(1, q), p(1, q + 1), p(2, q + 1), p(2, q)], look)
            faces.add(bloom[0] if (q + i) % 2 else "glTurfLight", [p(2, q), p(2, q + 1), (x, 0.92 * s, z)], (look[0], 2, look[2]))
        if bloom[1] and i % 2 == 0:
            tuft(glow, x, 0.7 * s, z, 0.24, bloom[1], v * 5 + i, 4)
    faces.put(m)
    if bloom[1]:
        glow.put(m, "flame")


@out("gl-grass", 5)
def grass(m, v):
    """Long pale grass that lies the way the wind goes."""
    faces = Faces()
    colours = (("glTurfPale", "glTurfLight"), ("glPathPale", "glTurfPale"), ("glTurfLight", "glTurf"), ("wheat", "glTurfPale"), ("glTurfPale", "glPath"))[v]
    for i in range(15):
        a, r = i * 2.4 + v, 0.62 * math.sqrt(i / 15)
        x, z = r * math.sin(a), r * math.cos(a)
        h, bend = 0.42 + 0.5 * dice(v, i), 0.22 + 0.3 * dice(v, i, 2)
        for s in (-1, 1):
            faces.add(colours[1], [(x - 0.05, 0, z), (x + 0.05, 0, z), (x + 0.04 + bend * 0.3, h * 0.6, z), (x - 0.04 + bend * 0.3, h * 0.6, z)], (0, 0.3, s))
            faces.add(colours[0], [(x - 0.04 + bend * 0.3, h * 0.6, z), (x + 0.04 + bend * 0.3, h * 0.6, z), (x + bend, h, z)], (0, 0.3, s))
    faces.put(m)


@out("gl-thorn", 5)
def thorn(m, v):
    """A thorn tree that has leaned away from the sea all its life: a crooked stem, and its leaves in flat pads, one over another."""
    high = (3.4, 4.6, 2.5, 5.4, 3.0)[v]
    lean, stem = 0.34 + 0.2 * dice(v, 1), []
    for i in range(5):
        t = i / 4
        stem.append((high * lean * t * t + 0.18 * math.sin(i * 2 + v), high * 0.78 * t, 0.2 * math.sin(i * 1.7 + v * 2) * t))
    ring = lambda c, r: [(c[0] + r * math.sin(k / 6 * math.tau), c[1], c[2] + r * math.cos(k / 6 * math.tau)) for k in range(6)]
    m.loft([ring(c, r) for c, r in zip(stem, (0.3, 0.2, 0.16, 0.12, 0.07))]).paint("glSleeper")
    faces, glow = Faces(), Faces()
    pads = ((0.0, 1.0, 1.0), (0.75, 0.82, 0.74), (-0.62, 0.72, 0.62), (0.3, 1.16, 0.55), (1.3, 0.62, 0.42))[: 4 + v % 2]
    for i, (dx, up, size) in enumerate(pads):
        cx, cy, cz = stem[-1][0] + dx * high * 0.3 - 0.1, high * up * 0.92, stem[-1][2] + (dice(v, i, 4) - 0.5) * high * 0.4
        wide, n = size * high * 0.36, 9
        r = [(0.75 + 0.45 * dice(v, i, k)) * wide for k in range(n)]
        p = lambda k, s, y: (cx + r[k % n] * s * 1.25 * math.sin(k / n * math.tau), cy + y, cz + r[k % n] * s * math.cos(k / n * math.tau))
        if i:
            m.loft([ring(stem[2 + i % 2], 0.07), ring((cx, cy - 0.05, cz), 0.04)]).paint("glSleeper")
        for k in range(n):
            t = (k + 0.5) / n * math.tau
            look = (math.sin(t), 0.25, math.cos(t))
            faces.add("glTurfDark", [p(k, 1, 0), p(k + 1, 1, 0), (cx, cy - 0.12, cz)], (0, -1, 0))
            faces.add(("glTurf", "glTurfDark")[k % 2], [p(k, 1, 0), p(k + 1, 1, 0), p(k + 1, 0.86, 0.26 * high / 4), p(k, 0.86, 0.26 * high / 4)], look)
            faces.add("glTurfLight" if (k + i) % 3 else "glTurfPale", [p(k, 0.86, 0.26 * high / 4), p(k + 1, 0.86, 0.26 * high / 4), (cx, cy + 0.42 * high / 4, cz)], (look[0], 3, look[2]))
        if i < 3:
            for k in range(3):
                q = p(k * 3 + i, 0.8, -0.12)
                crystal(glow, q, (0, -1, 0), 0.22, 0.06, ("rose", "coral", "violet")[v % 3], k + i, 5)
    faces.put(m)
    glow.put(m, "flame")
    m.stands(0.7, 0.7)


@out("gl-hang", 4, sits="free")
def hang(m, v):
    """What hangs over an edge: roots, and strands of leaves of every length, with a flower here and there that is lit."""
    faces, glow = Faces(), Faces()
    wide, drop = ((2.6, 2.0), (3.6, 3.6), (1.8, 1.4), (3.0, 5.0))[v]
    for i in range(round(wide / 0.3)):
        x, long = -wide / 2 + 0.3 * i + 0.1 * dice(v, i), drop * (0.35 + 0.65 * dice(v, i, 2))
        steps = max(2, round(long / 0.34))
        faces.add("glTurf", [(x - 0.2, 0.05, -0.5), (x + 0.2, 0.05, -0.5), (x + 0.2, 0.05, 0.14), (x - 0.2, 0.05, 0.14)], (0, 1, 0))
        for k in range(steps):
            y, s, side = -k * 0.34, 0.19 * (1 - 0.5 * k / steps), 0.09 * (-1) ** (i + k)
            z = 0.2 + 0.05 * k + 0.05 * dice(v, i, k)
            faces.add(("glTurfLight", "glTurf", "glTurfPale", "glTurfDark")[int(dice(v, i, k + 5) * 4)], [(x + side - s, y, z), (x + side, y + 0.14, z - 0.05), (x + side + s, y, z), (x + side, y - 0.36, z + 0.06)], (0, 0.3, 1))
        if i % 3 == 1:
            crystal(glow, (x, -long + 0.2, 0.3), (0, -1, 0.2), 0.3, 0.09, ("teal", "violet", "rose", "ice")[v], i, 5)
    faces.put(m)
    glow.put(m, "flame")


@out("gl-spring", len(ORDER) * 2)
def spring(m, v):
    """Crystals that have found a way up into the daylight, out of a crack that they made themselves."""
    glow, faces, family, big = Faces(), Faces(), ORDER[v // 2], v % 2
    cluster(glow, 0, 0, 0, family, v * 3 + 1, 7 if big else 4, 3.4 if big else 1.2, 0.42 if big else 0.17, 0.8, 0.7 if big else 0.3)
    for i in range(6 if big else 4):
        a = i * 1.9 + v
        r = 1.0 if big else 0.5
        slab(faces, r * math.sin(a), r * math.cos(a), 0.9 * r + 0.2, 0.6 * r + 0.2, (0.5 + 0.5 * dice(v, i)) * r, a, v * 7 + i, False, -0.2, 0.3)
    faces.put(m)
    glow.put(m, "flame")
    m.stands(*((1.7, 1.7) if big else (0.7, 0.7)))


@out("gl-post", 3)
def post(m, v):
    """Not a lamp: a crystal that somebody has leaned in the fork of a post, so that one sees where the way goes."""
    family = ("teal", "violet", "amber")[v]
    m.box(0.17, 1.7, 0.17).tilt(z=3).paint("glSleeper")
    for s in (-1, 1):
        m.box(0.11, 0.6, 0.11).tilt(z=s * 30).at(s * 0.03 - 0.09, 1.6, 0).paint("glSleeper")
    m.lathe([(0.1, 0), (0.11, 0.08)], 7).at(-0.08, 1.5, 0).paint("rope")
    m.rock(0.26, 0.3, 1).at(0.1, -0.06, 0.08).paint("glRockLight")
    glow = Faces()
    crystal(glow, (-0.09, 1.66, 0), (0.05, 1, 0), 0.85, 0.17, family, v, 6)
    crystal(glow, (-0.02, 1.68, 0.06), (0.5, 1, 0.3), 0.45, 0.1, family, v + 4, 5)
    glow.put(m, "flame")
    m.light(-0.05, 2.2, 0)
    m.stands(0.3, 0.3)


def roof(m, faces, wide, deep, y, high, seed):
    """A roof of slates in uneven rows, sagging a little, with moss at its ridge."""
    rows = 5
    for s in (-1, 1):
        for k in range(rows):
            t0, t1 = k / rows, (k + 1) / rows
            n = round(wide / 0.7)
            for i in range(n):
                x0, x1 = -wide / 2 + wide * i / n, -wide / 2 + wide * (i + 1) / n
                sag = lambda x: -0.18 * math.cos(x / wide * math.pi)
                p = lambda x, t, lift: (x, y + high * t + sag(x) * t + lift, s * deep / 2 * (1 - t))
                pick = dice(seed, i, k * 2 + s)
                faces.add("glTurf" if k == rows - 1 and pick > 0.4 else ("glSlate", "glSlateLight", "glRock", "glSlate")[int(pick * 4)], [p(x0, t0 - 0.02, 0.09), p(x1, t0 - 0.02, 0.09), p(x1, t1, 0.02), p(x0, t1, 0.02)], (0, 1, s * 0.8))
                faces.add("glRockDark", [p(x0, t0 - 0.02, 0.09), p(x1, t0 - 0.02, 0.09), p(x1, t0, 0), p(x0, t0, 0)], (0, 0, s))


@out("gl-house", 3)
def house(m, v):
    """A house of Underledge: slate laid dry, two fronts of it under one crooked roof, round windows that are crystals, and a chimney with a hat."""
    wide, deep, high = ((5.4, 4.2, 2.7), (4.4, 4.0, 3.3), (6.4, 4.4, 2.5))[v]
    faces, glow = Faces(), Faces()
    rows = round(high / 0.42)
    for k in range(rows):
        y0, y1 = high * k / rows, high * (k + 1) / rows
        for axis, long, away in (("x", wide, deep / 2), ("z", deep, wide / 2)):
            for s in (-1, 1):
                at = -long / 2
                i = 0
                while at < long / 2 - 0.01:
                    w = min(long / 2 - at, 0.6 + 0.7 * dice(v, k * 9 + i, s + 3))
                    d = away + 0.08 * dice(v, k, i * 3 + s)
                    p = (lambda a, y: (a, y, s * d)) if axis == "x" else (lambda a, y: (s * d, y, a))
                    colour = ("glRock", "glRockLight", "glSlateLight", "glRockPale", "glRockLight")[int(dice(v, k * 7 + i, s + 8) * 5)] if k else ("glRockDark", "glRock")[i % 2]
                    faces.add(colour, [p(at, y0), p(at + w, y0), p(at + w, y1), p(at, y1)], (0, 0, s) if axis == "x" else (s, 0, 0))
                    at += w
                    i += 1
    for s in (-1, 1):
        faces.add("glSlateLight", [(s * wide / 2, high, -deep / 2), (s * wide / 2, high, deep / 2), (s * wide / 2, high + 2.0, 0)], (s, 0, 0))
    roof(m, faces, wide + 0.7, deep + 1.0, high - 0.22, 2.3, v)
    door = -wide / 2 + 1.3 if v != 1 else 0.0
    faces.add("glVoid", [(door - 0.62, 0, deep / 2 + 0.1), (door + 0.62, 0, deep / 2 + 0.1), (door + 0.62, 2.05, deep / 2 + 0.1), (door - 0.62, 2.05, deep / 2 + 0.1)], (0, 0, 1))
    m.box(1.0, 1.95, 0.08).at(door, 0, deep / 2 + 0.12).paint(("glowTealDeep", "glowRoseDeep", "glowAmberDeep")[v])
    m.box(1.7, 0.24, 0.3).at(door, 2.05, deep / 2 + 0.1).paint("glPath")
    m.box(1.6, 0.16, 0.7).at(door, 0, deep / 2 + 0.4).paint("glPathPale")
    m.ball(0.06).at(door + 0.34, 0.95, deep / 2 + 0.2).paint("wetCopper")
    windows = {0: ((0.5, 1.45), (1.9, 1.45)), 1: ((-1.45, 1.6), (1.45, 1.6), (0, 3.3)), 2: ((-0.2, 1.35), (1.2, 1.35), (2.5, 1.35))}[v]
    for i, (x, y) in enumerate(windows):
        far = deep / 2 + 0.12
        plate(glow, (x, y, far), (0, 0, 1), 0.44, (("teal", "ice"), ("rose", "coral"), ("amber", "coral"))[v][i % 2], v * 3 + i, 0.06, 7)
        for k in range(9):
            a = k / 9 * math.tau
            m.box(0.26, 0.16, 0.16).tilt(z=math.degrees(a) + 90).at(x + 0.55 * math.cos(a), y + 0.55 * math.sin(a), far - 0.02).paint(("glPath", "glRockPale")[k % 2])
    m.box(0.8, 2.9, 0.8).at(wide / 2 - 1.0, high, -0.7).paint("glRockLight")
    m.box(1.0, 0.18, 1.0).at(wide / 2 - 1.0, high + 2.8, -0.7).paint("glRockPale")
    m.cone(0.6, 0.5, 6).at(wide / 2 - 1.0, high + 3.1, -0.7).paint("wetCopper")
    cluster(glow, -wide / 2 - 0.2, 0, deep / 2 - 0.2, ("ice", "violet", "coral")[v], v + 2, 5, 1.5, 0.22, 0.8, 0.25)
    for i in range(4):
        tuft(glow, -wide / 2 + 0.6 + i * 0.4, high + 0.3 + 0.1 * i, deep / 2 - 0.1 - 0.25 * i, 0.2, "teal", i, 4)
    faces.put(m)
    glow.put(m, "flame")
    m.stands(wide, deep)


@out("gl-stall")
def stall(m, v):
    """Wendeline's counter: a table of slate under an awning of dyed sail, with crystals sorted by colour and a board that says what she has not got."""
    m.box(3.4, 0.9, 1.0).paint("glSlateLight")
    m.box(3.7, 0.14, 1.3).at(0, 0.9, 0).paint("glPathPale")
    for s in (-1, 1):
        m.box(0.14, 3.0, 0.14).at(s * 1.75, 0, -0.5).paint("glSleeper")
        m.box(0.14, 2.4, 0.14).at(s * 1.75, 0, 0.75).paint("glSleeper")
    faces = Faces()
    for i in range(6):
        x0, x1 = -2 + i * 4 / 6, -2 + (i + 1) * 4 / 6
        colour = ("glowMagentaDeep", "glPathPale")[i % 2]
        for up in (1, -1):
            faces.add(colour, [(x0, 3.0 + 0.02 * up, -0.8), (x1, 3.0 + 0.02 * up, -0.8), (x1, 2.35 + 0.02 * up, 1.1), (x0, 2.35 + 0.02 * up, 1.1)], (0, up, 0.3))
            faces.add(colour, [(x0, 2.35, 1.1), (x1, 2.35, 1.1), ((x0 + x1) / 2, 2.02, 1.12)], (0, 0, up))
    faces.put(m)
    glow = Faces()
    for i, family in enumerate(("rose", "amber", "lime", "ice", "violet")):
        m.box(0.58, 0.2, 0.62).at(-1.36 + i * 0.68, 1.04, 0.1).paint("glSleeper")
        for k in range(4):
            crystal(glow, (-1.52 + i * 0.68 + 0.11 * k, 1.18, 0.0 + 0.16 * (k % 2)), ((dice(i, k) - 0.5) * 0.6, 1, 0.3 * dice(i, k, 2)), 0.36, 0.08, family, i * 5 + k, 5)
    glow.put(m, "flame")
    m.box(0.9, 0.62, 0.06).tilt(x=-8).at(-1.1, 0.16, 0.56).paint("glRockDark")
    # A lamp, crossed out.
    m.ball(0.12).at(-1.1, 0.42, 0.57).paint("glRockPale")
    m.box(0.62, 0.05, 0.03).tilt(z=36, x=-8).at(-1.1, 0.46, 0.66).paint("glowRose")
    m.stands(3.7, 1.4)


@out("gl-bench", 2)
def bench(m, v):
    """A slab on two others, for looking at the sea or for having looked enough."""
    m.box(2.0, 0.18, 0.62).at(0, 0.42, 0).tilt(z=1.5).paint("glPathPale")
    for s in (-1, 1):
        m.box(0.36, 0.44, 0.5).at(s * 0.66, 0, 0).paint(("glRockLight", "glSlateLight")[v])
    if v:
        glow = Faces()
        cluster(glow, 1.25, 0, -0.1, "teal", 4, 4, 0.8, 0.12, 0.8, 0.15)
        glow.put(m, "flame")
    m.stands(2.0, 0.6)


@out("gl-eye")
def eye(m, v):
    """The Eye, on the brow: a ring of standing slabs round a hole, and a light in it that comes from the Nave, far below, and looks back."""
    faces, glow = Faces(), Faces()
    n = 16
    for (r0, y0, r1, y1, colour) in ((2.5, 0.05, 2.1, 0.35, None), (2.1, 0.35, 1.9, 0.1, "glowVioletPale"), (1.9, 0.1, 1.5, 0.08, "glowViolet"), (1.5, 0.08, 0.9, 0.07, "glowVioletDeep"), (0.9, 0.07, 0, 0.06, "glVoid")):
        for i in range(n):
            a, b = i / n * math.tau, (i + 1) / n * math.tau
            corners = [(r0 * 1.35 * math.sin(a), y0, r0 * math.cos(a)), (r0 * 1.35 * math.sin(b), y0, r0 * math.cos(b)), (r1 * 1.35 * math.sin(b), y1, r1 * math.cos(b)), (r1 * 1.35 * math.sin(a), y1, r1 * math.cos(a))]
            if r1 == 0:
                corners = corners[:3]
            (glow if colour and colour.startswith("glow") else faces).add(colour or ("glPath", "glRockPale")[i % 2], corners, (0, 1, 0))
    for i in range(9):
        a = i / 9 * math.tau + 0.2
        slab(faces, 3.9 * math.sin(a), 2.9 * math.cos(a), 0.9, 0.5, 1.0 + 1.6 * dice(i, 3), a, i * 3 + 2, i % 3 == 0, -0.2, 0)
    for i in range(6):
        a = i / 6 * math.tau
        crystal(glow, (2.75 * math.sin(a), 0, 2.05 * math.cos(a)), (0.35 * math.sin(a), 1, 0.35 * math.cos(a)), 0.9 + 0.6 * dice(i, 4), 0.16, ("violet", "magenta")[i % 2], i, 5)
    faces.put(m)
    glow.put(m, "flame")
    m.stands(7.0, 5.0)


@out("gl-harp")
def harp(m, v):
    """The Long Lip's own: a frame of whale bone at the edge, hung with long crystals that the wind plays, never the same twice."""
    for s in (-1, 1):
        rows = [(s * 3.1, 0, 0.3), (s * 3.3, 2.4, 0.27), (s * 2.5, 4.6, 0.22), (s * 0.9, 5.9, 0.17), (0, 6.2, 0.12)]
        m.loft([[(x + r * math.sin(k / 6 * math.tau), y, r * math.cos(k / 6 * math.tau)) for k in range(6)] for x, y, r in rows]).paint("glPathPale")
        m.rock(0.8, 0.3, 1).at(s * 3.1, -0.2, 0.1).paint("glRockLight")
    glow = Faces()
    for i in range(9):
        x = -2.2 + i * 0.55
        top = 6.0 - 0.36 * x * x * 0.62
        m.box(0.04, top - 3.5 + 0.02 * i, 0.04).at(x, 3.5, 0).paint("rope")
        crystal(glow, (x, 3.6, 0), (0, -1, 0), 1.3 + 1.1 * dice(i, 2), 0.13, ("dawn", "violet", "ice")[i % 3], i, 6, 0.16)
    glow.put(m, "flame")
    m.stands(6.6, 0.9)


@out("gl-prickle", 3)
def prickle(m, v):
    """What the Prickles are called for: spines of rose crystal as high as houses, that lean together like people with a secret."""
    glow, faces = Faces(), Faces()
    count, high = ((5, 9.5), (4, 6.5), (6, 7.5))[v]
    for i in range(count):
        a = i * 2.1 + v
        r = 1.0 + 0.35 * i
        crystal(glow, (r * math.sin(a), -0.4, r * math.cos(a)), (-0.22 * math.sin(a), 1, -0.22 * math.cos(a)), high * (1 - 0.13 * i) * (0.85 + 0.3 * dice(v, i)), 0.75 - 0.07 * i, ("rose", "coral", "rose", "violet")[i % 4], v * 9 + i, 6, 0.3)
    for i in range(6):
        a = i * 1.05 + v
        slab(faces, 2.4 * math.sin(a), 2.4 * math.cos(a), 1.5, 1.1, 0.7 + 1.0 * dice(v, i, 7), a, v * 11 + i, i % 2 == 0, -0.3, 0.2)
    faces.put(m)
    glow.put(m, "flame")
    m.stands(4.6, 4.6)


@out("gl-watch")
def watch(m, v):
    """The Prow's: a stack of slabs that leans out over the sea and has not fallen, with a copper spyglass on it that points at Lanternquay."""
    faces = Faces()
    y = 0.0
    for i, (w, h, dx) in enumerate(((3.6, 1.2, 0), (3.0, 1.0, 0.3), (3.3, 0.9, 0.1), (2.2, 1.1, 0.5), (2.7, 0.7, 0.4), (1.5, 0.9, 0.7))):
        rows = Faces()
        slab(rows, dx, 0, w, w * 0.8, h, i * 1.3, i * 5 + 1, i == 5, 0, 0.05)
        for colour, tris in rows.all.items():
            shade = STRATA[min(4, STRATA.index(colour) + i // 2)] if colour in STRATA else colour
            faces.all.setdefault(shade, []).extend([tuple((px, py + y, pz) for px, py, pz in tri) for tri in tris])
        y += h * 0.94
    faces.put(m)
    with m.group() as glass:
        m.cylinder(0.16, 1.1, 8).tilt(x=90).paint("wetCopper")
        m.cylinder(0.22, 0.5, 8).tilt(x=90).at(0, 0, 0.9).paint("wetCopperDark")
    glass.tilt(x=8).at(0.8, y + 0.75, -0.4)
    m.box(0.1, 0.8, 0.1).at(0.8, y - 0.1, 0).paint("glSleeper")
    m.stands(3.2, 2.8)


_ = FAMILIES
