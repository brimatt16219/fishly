"""
The ground of Thunderhearth (task 5.142), the island of fire and lightning: Old Flint with the shelves
that one climbs, the lake of lava and its river, the gorge, the Organ, the plateau of Copperwood, the
burning terraces and the black beach. Its outlines come from `shape_thunderhearth.py`, and what stands
where is in packages/content/src/places/thunderhearth. What stands on it is in
`place_thunderhearth_things.py`. The lava itself is drawn by the page.
"""

import math

from big_ground import box_has
from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes
from overgrown import Faces, dice
from place_frostspire import flat, inside
from place_old_daylight import floor, rim
from place_swelter import smooth
from shape_thunderhearth import NOTCH, PEAK, RISES, SIDES, cone_at, on_cone

SHAPE = shapes("thunderhearth")
Y = SHAPE["levels"]
SAND, ASH = Y["sand"], Y["ash"]
#: The high ground, the highest first: how high, on what it lies, and its outline.
HIGH = {key: (Y[one["level"]], Y[one["on"]], outline(one["line"])) for key, one in SHAPE["high"].items()}
SAND_LINE, ASH_LINE, WEDGE_LINE = outline(SHAPE["sand"]), outline(SHAPE["ash"]), outline(SHAPE["wedge"])
LAVA = [outline(one) for one in SHAPE["lava"].values()]
POOLS = [outline(one["pool"]) for one in SHAPE["trees"]]
#: How the edge of each piece of high ground is made, and what lies on top: ground, its patches, and what is strewn.
FLANK = ("flintAsh", ("flintAshDark", "flintAshLight"), ("flintAshDark", "flintRed", "flintAshLight", "flintMoss"))
STYLES = {
    "brow": ("lobes", FLANK), "ridge": ("lobes", FLANK), "shoulder": ("lobes", FLANK), "bench": ("lobes", FLANK), "step": ("lobes", FLANK),
    "gorge-east": ("columns", FLANK), "gorge-west": ("columns", FLANK), "gorge-wedge": ("columns", FLANK),
    "keys": ("columns", ("flintStoneLight", ("flintStone", "flintAshLight"), ("flintStone", "flintMoss", "flintAshLight"))),
    "stops": ("columns", ("flintStoneLight", ("flintStone", "flintAshLight"), ("flintStone", "flintMoss", "flintAshLight"))),
    "pipes": ("columns", ("flintStoneLight", ("flintStone", "flintAshLight"), ("flintStone", "flintMoss", "flintAshLight"))),
    "copper": ("copper", ("copperTurf", ("copperTurfDeep", "copperTurfPale"), ("copperTurfDeep", "copperTurfPale", "wetCopper", "copperTurfPale"))),
    "rod": ("copper", ("copperTurf", ("copperTurfDeep", "copperTurfPale"), ("copperTurfDeep", "copperTurfPale", "wetCopper", "copperTurfPale"))),
    "garden": ("wall", ("ashWarm", ("ashDark", "ashLight"), ("ashDark", "ashLight", "flintRed"))),
    "lower": ("wall", ("ashWarm", ("ashDark", "ashLight"), ("ashDark", "ashLight", "flintRed"))),
    "dune": ("dune", ("blackSandLight", ("blackSand", "flintAshLight"), ("blackSand", "flintAshLight"))),
}


def ground(name):
    return model("isle-thunderhearth-" + name, "islet-thunderhearth-" + name, sits="water")


def pieces(part, kind):
    return [outline(one) for one in SHAPE["parts"][part].get(kind, {}).values()]


def ground_at(x, z):
    """How high the ground lies at a spot, and nothing where the sea is."""
    for top, _, corners in HIGH.values():
        if inside(corners, x, z):
            return top
    if inside(ASH_LINE, x, z) or inside(WEDGE_LINE, x, z):
        return ASH
    return SAND if inside(SAND_LINE, x, z) else None


def near_stair(x, z, by):
    return any(math.dist((x, z), (one["x"] + math.sin(math.radians(one["turn"])) * one["long"] * t, one["z"] + math.cos(math.radians(one["turn"])) * one["long"] * t)) < one["half"] + by for one in SHAPE["stairs"].values() for t in (0, 0.5, 1))


#: What lies on the ash in each part, so that no quarter looks like the next: wide fields, and what is strewn.
TONES = {
    "south": (("blackSandLight", "flintAshDark", "flintAshLight", "blackSand"), ("flintAshLight", "blackSandLight", "flintRed")),
    "middle": (("flintEarth", "flintStoneDark", "flintRed", "flintAshDark"), ("flintRust", "flintEarth", "flintStoneDark")),
    "cut": (("flintEarth", "blackSand", "flintAshDark", "flintRed"), ("flintRust", "flintStoneDark", "flintAshLight")),
    "glass": (("flintGlassSand", "flintAshLight", "flintSlate", "flintGlassSand"), ("flintGlassPale", "flintSlateLight", "flintGlassSand")),
    "copper": (("copperTurfDeep", "flintSlate", "flintMossDark", "copperTurf"), ("verdigris", "flintMoss", "copperTurfPale")),
    "pipes": (("flintSlate", "flintSlateLight", "flintStone", "flintMossDark"), ("flintSlateLight", "flintMoss", "flintStoneLight")),
    "flint": (("flintEarth", "flintRed", "flintAshDark", "flintStone"), ("flintRust", "flintAshLight", "flintRed")),
    "back": (("flintSlate", "flintMossDark", "flintAshDark", "flintMoss"), ("flintMoss", "flintSlateLight", "flintMossDark")),
    "garden": (("ashDark", "flintEarth", "ashWarm", "flintMossDark"), ("ashLight", "flintRust", "flintMoss")),
    "arches": (("blackSand", "flintMossDark", "blackSandLight", "flintSlate"), ("flintMoss", "blackSandLight", "flintSlateLight")),
}
#: The square of Emberwick, with the hearth in its middle: x, z and how far its stones go.
SQUARE = (-17, 62, 6.6)


def drifts(m, land, y, colours, count, sizes, avoid=(), crumbs=1):
    """Fields of another tone with a soft edge: a ragged middle, and round it crumbs that thin out."""
    xs, zs = [p[0] for p in land], [p[1] for p in land]
    faces = Faces()
    free = lambda px, pz: inside(land, px, pz) and not any(inside(one, px, pz) for one in avoid)
    made = tries = 0
    while made < count and tries < count * 8:
        tries += 1
        x, z, size, lean = m.between(min(xs), max(xs)), m.between(min(zs), max(zs)), m.between(*sizes), m.between(0, math.pi)
        if not free(x, z):
            continue
        s, c, colour = math.sin(lean), math.cos(lean), colours[made % len(colours)]
        spot = lambda a, r: (x + (math.sin(a) * 1.55 * c + math.cos(a) * s) * r, z + (math.cos(a) * c - math.sin(a) * 1.55 * s) * r)
        far = []
        for i in range(12):
            a = i / 12 * math.tau
            want, reach = size * (0.62 + 0.16 * math.sin(a * 3 + made) + 0.34 * dice(i, x, z)), 0.5
            while reach < want and free(*spot(a, reach)):
                reach += 0.5
            far.append(max(0.25, min(want, reach - 0.4)))
        up = y + 0.004 + (made % 5) * 0.0025
        for i in range(12):
            a, b = i / 12 * math.tau, (i - 1) / 12 * math.tau
            p, q = spot(a, far[i]), spot(b, far[i - 1])
            faces.add(colour, [(x, up, z), (p[0], up, p[1]), (q[0], up, q[1])], (0, 1, 0))
            for k in range(crumbs):
                r = far[i] + 0.2 + 1.1 * dice(i, k, made)
                t, w = a + 0.2 * (dice(i, k, 9) - 0.5), (0.3 - 0.1 * k) * (0.7 + 0.7 * dice(i, k, 8))
                px, pz = spot(t, r)
                if far[i] > want * 0.5 and dice(i, k, made + 3) > 0.45 and free(px, pz) and free(px + w, pz) and free(px, pz + w) and free(px - w, pz):
                    faces.add(colour, [(px - w, up, pz), (px, up, pz + w * 0.7), (px + w * 1.2, up, pz + w * 0.1), (px + w * 0.1, up, pz - w * 0.8)], (0, 1, 0))
        made += 1
    faces.put(m)


#: Old flows that set in ropes: x, z, how large, and which way they ran.
ROPES = ((-9, 24.6, 2.6, 20), (-12, 4, 2.4, 110), (12, -13, 2.6, 60), (25, -3, 2.3, 200), (-14, 41, 2.8, 30), (10, 47.6, 0, 0), (-2, 70, 2.2, 150), (15, 79, 2.0, 20), (72, 21, 2.5, 80), (84, 20, 2.0, 30), (-41, 44, 2.6, 40), (-30, 62.8, 0, 0), (22, -34, 2.6, 120), (-20, -80, 2.6, 60), (-60, -82, 2.4, 90), (-84, -52, 2.4, 40), (-91, -14, 2.0, 10), (-64, 56, 2.2, 70), (42, -20, 2.2, 100), (78, -40, 2.0, 60))
#: Cracks with fire in them, near the lava: x, z, which way, and how long.
CRACKS = ((-10, 14, 30, 3.4), (-12, -4, 100, 3.0), (3, 24.4, 80, 2.8), (17, -12.6, 40, 3.2), (24, 2, 160, 3.0), (18, 37.4, 20, 0), (14, 83, 100, 2.6), (30, 88, 60, 0), (-3, 45, 140, 3.0), (-24, 34, 60, 2.6), (70, 25, 20, 2.8), (62, 9, 80, 2.6), (30, -14, 130, 2.8), (12, -40, 20, 2.6), (-8, -63, 70, 2.8), (14, -61, 110, 2.6), (-52, -88, 100, 2.8), (-90, -38, 10, 2.6), (-16, 27, 160, 2.6))


def ropes(m, part):
    """Lava that set as it ran: a dark tongue with a fold at every step it took."""
    faces = Faces()
    for n, (x, z, size, turn) in enumerate(ROPES):
        y = ground_at(x, z)
        if not size or y is None or not box_has(SHAPE["boxes"][part], x, z):
            continue
        s, c = math.sin(math.radians(turn)), math.cos(math.radians(turn))
        at = lambda u, w: (x + u * c + w * s, z + w * c - u * s)
        wide = lambda w: size * (0.62 + 0.3 * math.sin((w / size + 1.4) * 1.5) + 0.1 * dice(n, round(w * 3)))
        rows = [-size * 1.3 + size * 2.6 * k / 9 for k in range(10)]
        if not all(ground_at(*at(u, w)) == y and not near_way(*at(u, w), 1.5) for w in (rows[0], 0, rows[-1]) for u in (-wide(w), 0, wide(w))):
            continue
        for k, (a, b) in enumerate(zip(rows, rows[1:])):
            for i in range(6):
                t0, t1 = i / 3 - 1, (i + 1) / 3 - 1
                bow = lambda t: size * 0.42 * (1 - t * t)
                p = [at(t0 * wide(a), a + bow(t0)), at(t1 * wide(a), a + bow(t1)), at(t1 * wide(b), b + bow(t1)), at(t0 * wide(b), b + bow(t0))]
                high, low = y + 0.15 * (1 - (i - 2.5) ** 2 / 9), y + 0.03
                faces.add(("flintRope", "flintStoneDark", "flintStone")[(k + (dice(i, k, n) > 0.7)) % 3], [(p[0][0], low, p[0][1]), (p[1][0], low, p[1][1]), (p[2][0], high, p[2][1]), (p[3][0], high, p[3][1])], (0, 1, 0))
        if n % 2 == 0:
            for t in (-0.3, 0.35):
                a, b = at(t * size * 0.7, size * 0.1), at(t * size * 0.4, size * 0.75)
                faces_line(m, a, b, y + 0.19, 0.055, "lavaOrange")
    faces.put(m)


def faces_line(m, a, b, y, w, colour, slot="flame"):
    """A thin line on the ground, pointed at both ends."""
    long = math.dist(a, b) or 1
    nx, nz = -(b[1] - a[1]) / long * w, (b[0] - a[0]) / long * w
    mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    one = Faces()
    one.add(colour, [(a[0], y, a[1]), (mx + nx, y, mz + nz), (b[0], y, b[1]), (mx - nx, y, mz - nz)], (0, 1, 0))
    one.put(m, slot)


def cracks(m, part):
    """Where the ground has burst: a dark seam, rust along it, and fire far down in it."""
    for n, (x, z, turn, long) in enumerate(CRACKS):
        y = ground_at(x, z)
        if not long or y is None or not box_has(SHAPE["boxes"][part], x, z):
            continue
        a, spots = math.radians(turn), [(x, z)]
        for k in range(4):
            a += (dice(k, n) - 0.5) * 1.5
            spots.append((spots[-1][0] + math.sin(a) * long / 4, spots[-1][1] + math.cos(a) * long / 4))
        branch = (spots[2][0] + math.sin(a + 1.2) * long * 0.3, spots[2][1] + math.cos(a + 1.2) * long * 0.3)
        if any(ground_at(*p) != y or near_way(*p, 1.7) for p in [*spots, branch]):
            continue
        for p, q in [*zip(spots, spots[1:]), (spots[2], branch)]:
            faces_line(m, p, q, y + 0.022, 0.42, "flintRust", "")
            faces_line(m, p, q, y + 0.027, 0.2, "flintStoneDark", "")
            faces_line(m, p, q, y + 0.032, 0.085, "lavaOrange" if n % 2 else "lavaGold")


def near_way(x, z, by):
    """Whether a spot lies on one of the ways, or so near to it."""
    for points in SHAPE["ways"].values():
        for (ax, az), (bx, bz) in zip(points, points[1:]):
            dx, dz = bx - ax, bz - az
            t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1)))
            if math.dist((x, z), (ax + dx * t, az + dz * t)) < by:
                return True
    return False


def square(m):
    """The square of Emberwick: rings of flat stones round the hearth, worn by feet, loose at the edge."""
    x, z, far = SQUARE
    flat(m, [(x + p * (0.9 + 0.2 * dice(i, 71)), z + q * (0.9 + 0.2 * dice(i, 71))) for i, (p, q) in enumerate(ring(far, 22))], ASH + 0.034).paint("flintAshDark")
    for row in range(5):
        r0, r1 = 1.9 + row * 0.92, 1.9 + (row + 1) * 0.92 - 0.09
        count = 9 + row * 4
        for i in range(count):
            if dice(i, row, 72) < (0, 0, 0.04, 0.12, 0.34)[row]:
                continue
            a, b = (i + 0.5 * (row % 2)) / count * math.tau, (i + 0.5 * (row % 2) + 0.92) / count * math.tau
            spots = [(x + r * math.sin(t), z + r * math.cos(t)) for r, t in ((r0, a), (r1, a), (r1, b), (r0, b))]
            flat(m, spots, ASH + 0.046 + 0.006 * dice(i, row, 73)).paint(("flintPath", "flintPathPale", "flintAshLight", "flintPath", "wetCopperDark")[int(dice(i, row, 74) * 4.25)])


def seams(m, line, ways, mine, top, high, seed):
    """Cracks down the edge of a shelf with fire in them, for the night."""
    faces, i = Faces(), 3 + int(dice(seed, 41) * 5)
    while i < len(line):
        at, i = i, i + 6 + int(dice(i, seed, 42) * 7)
        x, z = line[at]
        if not mine[at] or near_stair(x, z, 1.4):
            continue
        (nx, nz), (sx, sz) = ways[at], (-ways[at][1], ways[at][0])
        side, spots = 0.0, []
        for k in range(5):
            y = top - 0.3 - (high - 0.6) * k / 4
            side += (dice(at, k, seed) - 0.5) * 0.9
            spots.append((side, y, 1.75 if 0 < k else 1.0))
        for (s0, y0, f0), (s1, y1, f1) in zip(spots, spots[1:]):
            p = lambda s, y, f: (x + nx * f + sx * s, y, z + nz * f + sz * s)
            faces.add("lavaOrange" if at % 2 else "lavaRed", [p(s0 - 0.09, y0, f0), p(s0 + 0.09, y0, f0), p(s1 + 0.06, y1, f1), p(s1 - 0.06, y1, f1)], (nx, 0.3, nz))
    faces.put(m, "flame")


# --- Edges -------------------------------------------------------------------------------------------


def edge_of(corners, every):
    """The spots of an edge, about so far apart, each with its way out."""
    line = []
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        n = max(1, round(math.dist((ax, az), (bx, bz)) / every))
        line += [(ax + (bx - ax) * k / n, az + (bz - az) * k / n) for k in range(n)]
    n = len(line)
    sign = 1 if sum(line[i - 1][0] * line[i][1] - line[i][0] * line[i - 1][1] for i in range(n)) > 0 else -1
    ways = []
    for i in range(n):
        (ax, az), (bx, bz) = line[i - 1], line[(i + 1) % n]
        long = math.hypot(bx - ax, bz - az) or 1
        ways.append((sign * (bz - az) / long, -sign * (bx - ax) / long))
    return line, ways


def drawn(part, line, ways, top):
    """Which spots of an edge a part draws: those in its box that do not lie inside the mountain or higher ground."""
    box = SHAPE["boxes"][part]
    out = []
    for (x, z), (nx, nz) in zip(line, ways):
        dx, dz = x - PEAK[0], z - PEAK[1]
        in_cone = math.hypot(dx, dz) < cone_at(math.atan2(dx, dz), top) - 1.6
        higher = (ground_at(x + nx * 1.2, z + nz * 1.2) or 0) >= top
        out.append(box_has(box, x, z) and not in_cone and not higher)
    return out


def skirt(m, part, corners, rows, colours, jag=0.3, every=2.4, seed=0):
    """The plain edge of the beach and of the ash, only where it is one of the whole island."""
    line, ways = edge_of(corners, every)
    box, n, faces = SHAPE["boxes"][part], len(line), Faces()
    spot = lambda k, i: (line[i][0] + ways[i][0] * rows[k][0], rows[k][1] + (dice(i, k, seed) - 0.5) * jag * (0 < k < len(rows) - 1), line[i][1] + ways[i][1] * rows[k][0])
    for i in range(n):
        j = (i + 1) % n
        if box_has(box, (line[i][0] + line[j][0]) / 2, (line[i][1] + line[j][1]) / 2):
            for k, colour in enumerate(colours):
                colour = colour if isinstance(colour, str) else colour[int(dice(i, k, 5) * len(colour))]
                faces.add(colour, [spot(k, i), spot(k, j), spot(k + 1, j), spot(k + 1, i)], (ways[i][0], 0.3, ways[i][1]))
    faces.put(m)


def lobes(m, part, key, seed):
    """The shelves of the mountain: old lava that ran over the edge in thick tongues and set, red where it is young."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.9)
    mine, n, high = drawn(part, line, ways, top), len(line), top - foot
    faces = Faces()
    out = lambda i, far: (line[i][0] + ways[i][0] * far, line[i][1] + ways[i][1] * far)
    bulge = lambda i: 0.5 + 0.5 * math.sin(i * 1.15 + seed) * math.sin(i * 0.41 + seed * 2)
    for i in range(n):
        j = (i + 1) % n
        if not (mine[i] or mine[j]):
            continue
        rows = lambda e: ((0, top), (0.35 + 0.3 * bulge(e), top - 0.22), (0.7 + 0.9 * bulge(e), top - high * (0.3 + 0.16 * dice(e, seed))), (0.6 + 0.7 * bulge(e), foot + high * (0.26 + 0.14 * dice(e, seed, 2))), (1.15 + 0.9 * bulge(e), foot - 0.08))
        a, b = rows(i), rows(j)
        warm = dice(i // 4, seed, 3) > 0.72
        colours = (("flintAshLight", "flintAsh")[i % 2], "flintRed" if warm else ("flintStoneLight", "flintStone")[i % 2], ("flintStone", "flintStoneDark", "flintStone")[int(dice(i, seed, 4) * 3)], "flintRed" if warm and i % 2 else ("flintStoneDark", "flintStone")[i % 2])
        for k, colour in enumerate(colours):
            p, q = out(i, a[k][0]), out(j, b[k][0])
            r, s = out(j, b[k + 1][0]), out(i, a[k + 1][0])
            faces.add(colour, [(p[0], a[k][1], p[1]), (q[0], b[k][1], q[1]), (r[0], b[k + 1][1], r[1]), (s[0], a[k + 1][1], s[1])], (ways[i][0], 2 if k == 0 else 0.4, ways[i][1]))
        x, z = out(i, 1.5 + 0.8 * bulge(i))
        if i % 3 == 0 and not near_stair(x, z, 1.4) and ground_at(x, z) == foot:
            m.rock(0.45 + 0.6 * dice(i, seed, 6), 0.26, 1).scale(1.2, 0.9, 1).turn(i * 50).at(x, foot - 0.05, z).paint(("flintStone", "flintStoneDark", "flintRed")[i % 9 // 3])
    faces.put(m)
    seams(m, line, ways, mine, top, high, seed)
    vines(m, line, ways, mine, top, high, seed)


def vines(m, line, ways, mine, top, high, seed, colours=("cinderLeaf", "emberPetal", "emberGold", "cinderLeaf", "emberRose")):
    """What hangs over an edge: long stems with a flame of a flower at the end of each."""
    leaves = Faces()
    i = 2 + int(dice(seed, 9) * 4)
    while i < len(line):
        at, i = i, i + 4 + int(dice(i, seed, 11) * 6)
        x, z = line[at]
        if not mine[at] or near_stair(x, z, 1.2):
            continue
        (nx, nz), (sx, sz) = ways[at], (-ways[at][1], ways[at][0])
        for q in range(6):
            s = (q - 2.5) * 0.4 + 0.2 * dice(q, at, 16)
            long = min(3.4, high * (0.3 + 0.5 * dice(q, at, 17)))
            far, w = 1.25 + 0.25 * dice(q, at, 3), 0.17 + 0.08 * dice(q, at, 18)
            at_ = lambda t, side, y: (x + nx * t + sx * (s + side), y, z + nz * t + sz * (s + side))
            leaves.add("cinderLeaf", [at_(-0.1, -w, top + 0.05), at_(-0.1, w, top + 0.05), at_(far, w, top - 0.14), at_(far, -w, top - 0.14)], (nx, 3, nz))
            leaves.add(colours[q % 5], [at_(far, -w * 1.3, top - 0.14), at_(far, w * 1.3, top - 0.14), at_(far + 0.3, 0, top - long)], (nx, 0.3, nz))
    leaves.put(m)


def hexagon(faces, x, z, size, top, foot, turn, colours, toward):
    """One column of basalt: its top and those of its sides that look out."""
    spots = [(x + size * math.sin(a), z + size * math.cos(a)) for a in (turn + k / 6 * math.tau for k in range(6))]
    faces.add(colours[0], [(px, top, pz) for px, pz in spots], (0, 1, 0))
    for k in range(6):
        (ax, az), (bx, bz) = spots[k], spots[(k + 1) % 6]
        nx, nz = (ax + bx) / 2 - x, (az + bz) / 2 - z
        if toward is None or nx * toward[0] + nz * toward[1] > -0.3 * size:
            faces.add(colours[1 + k % (len(colours) - 1)], [(ax, top, az), (bx, top, bz), (bx, foot, bz), (ax, foot, az)], (nx, 0, nz))


STONE = (("flintStoneLight", "flintStone", "flintStoneDark"), ("flintAshLight", "flintStone", "flintStoneDark"), ("flintStoneLight", "flintStoneDark", "flintStone"))


def columns(m, part, key, seed):
    """An edge of basalt columns, broken off at every height, in two rows and now and then a third."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.5)
    mine, high, faces, glow = drawn(part, line, ways, top), top - foot, Faces(), Faces()
    for i, ((x, z), (nx, nz)) in enumerate(zip(line, ways)):
        if not mine[i]:
            continue
        # Now and then the breath of the mountain shows in a joint, for the night.
        if (i + seed) % 4 == 1 and not near_stair(x, z, 1.6):
            sx, sz = -nz, nx
            for k in range(3):
                y0, y1 = foot + high * k / 3 * 0.8 + 0.1, foot + high * (k + 1) / 3 * 0.8
                s0, s1, w = 0.75 + 0.2 * (dice(i, k, 31) - 0.5), 0.75 + 0.2 * (dice(i, k + 1, 31) - 0.5), 0.17 - 0.04 * k
                p = lambda s, y: (x + nx * 1.12 + sx * s, y, z + nz * 1.12 + sz * s)
                glow.add(("lavaGold", "lavaOrange", "lavaRed")[k], [p(s0 - w, y0), p(s0 + w, y0), p(s1 + w * 0.7, y1), p(s1 - w * 0.7, y1)], (nx, 0.3, nz))
        step = 0.0 if near_stair(x, z, 0.4) else 0.1 + 0.1 * dice(i, seed)
        hexagon(faces, x + nx * 0.1, z + nz * 0.1, 0.98, top + step, foot - 0.6, dice(i, seed, 2), STONE[int(dice(i, seed, 3) * 3)], (nx, nz))
        for row, far in ((1, 1.25), (2, 2.4)):
            px, pz = x + nx * far, z + nz * far
            if dice(i, seed, 4 + row) < (0.12, 0.62)[row - 1] or near_stair(px, pz, 1.0) or ground_at(px, pz) != foot:
                continue
            share = (0.3 + 0.55 * dice(i // 2, seed, 7)) if row == 1 else 0.1 + 0.25 * dice(i, seed, 8)
            hexagon(faces, px, pz, 0.8, foot + high * share, foot - 0.6, dice(i, seed, 9), STONE[int(dice(i, seed, 10 + row) * 3)], (nx, nz))
    faces.put(m)
    glow.put(m, "flame")


def wall(m, part, key, seed):
    """The terraces of the garden: dry walls of ash stone, no two courses alike, with flowers that burn along the top."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.15)
    mine, n, faces = drawn(part, line, ways, top), len(line), Faces()
    count = max(2, round((top - foot) / 0.42))
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        (ax, az), (bx, bz), (nx, nz) = line[i], line[j], ways[i]
        for k in range(count):
            y1, y0 = top + 0.06 - (top - foot + 0.1) * k / count, top + 0.06 - (top - foot + 0.1) * (k + 1) / count
            f, s = 0.08 + 0.1 * k + 0.12 * dice(i, k, seed), (0.5 if k % 2 else 0) * (dice(i, k, 3) * 0.3)
            p = lambda t, far: (ax + (bx - ax) * t + nx * far, az + (bz - az) * t + nz * far)
            (a, b), (c, d) = (p(s, f), p(1 + s - 0.05, f)), (p(1 + s - 0.05, 0), p(s, 0))
            colour = ("gardenWall", "ashDark", "gardenWallTop", "ashWarm")[int(dice(i, k, seed + 2) * 4)]
            faces.add(colour, [(a[0], y1, a[1]), (b[0], y1, b[1]), (b[0], y0, b[1]), (a[0], y0, a[1])], (nx, 0, nz))
            faces.add("gardenWallTop" if k == 0 else "ashDark", [(a[0], y1, a[1]), (b[0], y1, b[1]), (c[0], y1, c[1]), (d[0], y1, d[1])], (0, 1, 0))
    faces.put(m)
    vines(m, line, ways, mine, top, top - foot, seed, ("emberPetal", "emberRose", "emberGold", "emberPetal", "emberWhite"))


def dune(m, part, key, seed):
    """A bank of black sand that has run down in folds, with glass showing in it."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.6)
    mine, n, faces = drawn(part, line, ways, top), len(line), Faces()
    out = lambda i, far: (line[i][0] + ways[i][0] * far, line[i][1] + ways[i][1] * far)
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        far = lambda e, k: (0, 0.5, 1.1, 1.9)[k] + (0.35 * dice(e, seed, k) if k else 0)
        rows = (top, top - 0.5, foot + 0.7, foot - 0.05)
        for k, colour in enumerate(("blackSandLight", ("blackSand", "flintAshLight")[i % 2], "blackSand")):
            a, b, c, d = out(i, far(i, k)), out(j, far(j, k)), out(j, far(j, k + 1)), out(i, far(i, k + 1))
            faces.add(colour, [(a[0], rows[k], a[1]), (b[0], rows[k], b[1]), (c[0], rows[k + 1], c[1]), (d[0], rows[k + 1], d[1])], (ways[i][0], 0.8, ways[i][1]))
    faces.put(m)


def copper(m, part, key, seed):
    """The plateau of the copper wood: dark rock with green run down it, and roots of bare metal over the edge."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.9)
    mine, n, high, faces = drawn(part, line, ways, top), len(line), top - foot, Faces()
    out = lambda i, far: (line[i][0] + ways[i][0] * far, line[i][1] + ways[i][1] * far)
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        rows = lambda e: ((0, top), (0.3, top - 0.3), (0.55 + 0.7 * dice(e, seed), foot + high * (0.5 + 0.2 * dice(e, seed, 2))), (0.8 + 0.5 * dice(e, seed, 5), foot + high * 0.2), (1.3 + 0.5 * dice(e, seed, 3), foot - 0.08))
        a, b = rows(i), rows(j)
        green = dice(i // 2, seed, 4) > 0.45
        for k, colour in enumerate(("copperTurfDeep", "verdigris" if green else "flintStoneLight", "copperGreen" if green and i % 2 else ("flintStone", "flintStoneDark")[i % 2], ("flintStoneDark", "flintStone")[i % 2])):
            p, q, r, s = out(i, a[k][0]), out(j, b[k][0]), out(j, b[k + 1][0]), out(i, a[k + 1][0])
            faces.add(colour, [(p[0], a[k][1], p[1]), (q[0], b[k][1], q[1]), (r[0], b[k + 1][1], r[1]), (s[0], a[k + 1][1], s[1])], (ways[i][0], 2 if k == 0 else 0.4, ways[i][1]))
        x, z = out(i, 1.7)
        if i % 4 == 0 and not near_stair(x, z, 1.4) and ground_at(x, z) == foot:
            m.rock(0.5 + 0.6 * dice(i, seed, 6), 0.26, 1).turn(i * 50).at(x, foot - 0.05, z).paint(("flintStone", "copperGreen", "flintStoneDark")[i % 12 // 4])
        if i % 5 == 2 and not near_stair(*line[i], 1.0):
            for q in range(3):
                far = lambda f: (line[i][0] + ways[i][0] * f - ways[i][1] * (q - 1) * 0.7, line[i][1] + ways[i][1] * f + ways[i][0] * (q - 1) * 0.7)
                down = high * (0.5 + 0.5 * dice(i, q, 7))
                path = ((-0.8, top + 0.04, 0.16), (0.7, top + 0.02, 0.15), (1.35, top - down * 0.5, 0.12), (1.6, top - down, 0.05))
                m.loft([[(far(f)[0] + a_ * w, y, far(f)[1] + b_ * w) for a_, b_ in ((1, 0), (0, 1), (-1, 0), (0, -1))] for f, y, w in path]).paint(("wetCopper", "bronze", "wetCopperDark")[q])
    faces.put(m)


EDGES = {"lobes": lobes, "columns": columns, "wall": wall, "dune": dune, "copper": copper}


# --- Ways and lava -----------------------------------------------------------------------------------


def _side(line, n):
    (ax, az), (bx, bz) = line[max(0, n - 1)], line[min(len(line) - 1, n + 1)]
    long = math.hypot(bx - ax, bz - az) or 1
    return (-(bz - az) / long, (bx - ax) / long)


MAIN = ("south", "up", "square", "beach", "back", "east", "north", "copper")


def goes_on(x, z, key):
    """Whether something meets a way at its end: a stair, a jetty, a bridge or another way."""
    if near_stair(x, z, 2.2) or any(math.dist((x, z), one[end]) < 3 for one in SHAPE["bridges"].values() for end in ("from", "to")):
        return True
    for other, points in SHAPE["ways"].items():
        if other != key and any(math.dist((x, z), p) < 2.5 for p in points):
            return True
    return any(math.dist((x, z), p) < 4 for p in ((0, 93), (101, 4), (-101, 20), (87, -62))) or math.dist((x, z), SQUARE[:2]) < SQUARE[2] + 1


def trodden(m, part):
    """The ways: pale ash trodden flat, frayed at the edge, with flat stones laid in the main ones. Where one ends, it thins out."""
    box = SHAPE["boxes"][part]
    for key, points in SHAPE["ways"].items():
        wide = 1.75 if key in MAIN else 1.3
        line = smooth([tuple(p) for p in points], 1.8)
        heights = [ground_at(*p) for p in line]
        there = [heights[i] is not None and heights[i] == heights[i + 1] and not any(inside(one, *line[i]) for one in LAVA) for i in range(len(line) - 1)]

        def share(i):
            """How much of its breadth a way has at one of its spots."""
            if (i == 0 or i == len(line) - 1) and goes_on(*line[i], key):
                return 1
            ends = [k for k in range(max(0, i - 2), min(len(there), i + 2)) if not there[k]] or ([0] if i < 2 else [0] if i > len(line) - 3 else [])
            if not ends or near_stair(*line[i], 3) or goes_on(*line[i], key):
                return 1
            before, after = i > 0 and there[i - 1], i < len(there) and there[i]
            return 0.3 if not (before and after) else 0.72

        for i in range(len(line) - 1):
            (ax, az), (bx, bz) = line[i], line[i + 1]
            y = heights[i]
            if not there[i] or not box_has(box, (ax + bx) / 2, (az + bz) / 2):
                continue
            (nx, nz), (px, pz) = _side(line, i), _side(line, i + 1)
            w0, w1 = wide * (0.84 + 0.34 * dice(i, 3)) * share(i), wide * (0.84 + 0.34 * dice(i + 1, 3)) * share(i + 1)
            e0, e1 = w0 + 0.18 + 0.44 * dice(i, 4), w1 + 0.18 + 0.44 * dice(i + 1, 4)
            flat(m, [(ax + nx * e0, az + nz * e0), (bx + px * e1, bz + pz * e1), (bx - px * e1, bz - pz * e1), (ax - nx * e0, az - nz * e0)], y + 0.032).paint("flintAshDark")
            flat(m, [(ax + nx * w0, az + nz * w0), (bx + px * w1, bz + pz * w1), (bx - px * w1, bz - pz * w1), (ax - nx * w0, az - nz * w0)], y + 0.042).paint("flintPath")
            if key in MAIN or i % 2:
                s, size = (dice(i, 6) - 0.5) * min(w0, w1) * 1.2, (0.4 + 0.3 * dice(i, 8)) * min(1, share(i) + 0.2)
                flat(m, [((ax + bx) / 2 + nx * s + a * size, (az + bz) / 2 + nz * s + b * size * 0.75) for a, b in ring(1, 6, i)], y + 0.052).paint(("flintPathPale", "flintAshLight", "flintPathPale")[i % 3])
        # Single stones that go on for a bit where the way has stopped.
        for i in range(1, len(line)):
            if there[i - 1] and i < len(there) and not there[i] or (i < len(there) and there[i] and not there[i - 1]):
                for k in range(5):
                    x, z = line[i][0] + (dice(i, k, 51) - 0.5) * 3.6, line[i][1] + (dice(i, k, 52) - 0.5) * 3.6
                    y = ground_at(x, z)
                    if y is not None and y < 2 and box_has(box, x, z) and all(ground_at(x + p, z + q) == y for p, q in ((0.5, 0), (-0.5, 0), (0, 0.5), (0, -0.5))) and not near_stair(x, z, 0.4):
                        flat(m, [(x + a, z + b) for a, b in ring(0.24 + 0.16 * dice(i, k, 53), 6, k)], y + 0.03).paint("flintPathPale" if k % 2 else "flintPath")


def banks(m, part):
    """Along the lava: ground that glows from it, a dark crust, and lumps of slag."""
    faces, box = Faces(), SHAPE["boxes"][part]
    for which, corners in enumerate(LAVA):
        line, ways = edge_of(corners, 1.5)
        n = len(line)
        for i in range(n):
            j = (i + 1) % n
            (ax, az), (bx, bz), (nx, nz), (px, pz) = line[i], line[j], ways[i], ways[j]
            mx, mz = (ax + bx) / 2 + nx * 0.5, (az + bz) / 2 + nz * 0.5
            y = ground_at(mx, mz)
            if y is None or not box_has(box, mx, mz) or any(inside(one, mx, mz) for one in LAVA):
                continue
            if y < 2:
                for f0, f1, up, colour in ((0, 1.9 + 0.8 * dice(i, 4), 0.02, "flintRed"), (0, 0.75 + 0.4 * dice(i, 5), 0.026, "flintRust")):
                    faces.add(colour, [(ax + nx * f0, y + up, az + nz * f0), (bx + px * f0, y + up, bz + pz * f0), (bx + px * f1, y + up, bz + pz * f1), (ax + nx * f1, y + up, az + nz * f1)], (0, 1, 0))
                faces.add(("flintStoneDark", "lavaRed")[i % 5 == 0], [(ax, y + 0.03, az), (bx, y + 0.03, bz), (bx, 0.4, bz), (ax, 0.4, az)], (-nx, 0, -nz))
            if y < 2 and dice(i, which, 7) > 0.3 and not near_stair(ax, az, 1.5):
                m.rock(0.3 + 0.45 * dice(i, which, 8), 0.28, 1).scale(1.3, 0.75, 1).turn(i * 47).at(ax + nx * 0.25, min(y, ASH) - 0.12, az + nz * 0.25).paint(("flintStoneDark", "flintStone", "flintStoneDark", "flintRed")[i % 4])
    faces.put(m)


# --- The parts --------------------------------------------------------------------------------------


def area_of(line):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(line, line[1:] + line[:1]))) / 2


def lay(m, part, many=26, avoid=()):
    hills = [corners for _, _, corners in HIGH.values()]
    lawns = pieces(part, "ash")
    for beach in pieces(part, "sand"):
        floor(m, beach, SAND).paint("blackSand")
        sea_floor(m, beach, near=2.4, far=6.0, shallow="blackSandLight", deep="seabedDeep")
        drifts(m, beach, SAND, ("blackSandLight", "blackSandDark", "flintGlassSand", "blackSandLight"), many // 2, (1.2, 3.4), lawns)
    wide, small = TONES[part]
    for land in lawns:
        floor(m, land, ASH).paint("flintAsh")
        drifts(m, land, ASH, wide, max(7, round(area_of(land) / 135)), (3.0, 6.2), [*hills, *avoid])
        drifts(m, land, ASH + 0.013, small, max(6, round(area_of(land) / 130)), (0.9, 2.0), [*hills, *avoid])
    ropes(m, part)
    cracks(m, part)
    if part == "south":
        square(m)
    skirt(m, part, SAND_LINE, ((0, SAND), (1.2, 0.1), (2.6, -1.2)), ("blackSandDark", "seabed"), seed=1)
    for line in (ASH_LINE, WEDGE_LINE):
        skirt(m, part, line, ((0, ASH), (0.35, ASH - 0.22), (0.6, SAND - 0.04)), ("flintAshLight", ("flintStone", "flintStoneDark")), 0.12, seed=2)
    for n, key in enumerate(reversed(HIGH)):
        top, _, corners = HIGH[key]
        style, (turf, wide, small) = STYLES[key]
        above = [one for one_top, _, one in HIGH.values() if one_top > top]
        holes = POOLS if key == "copper" else []
        for land in pieces(part, key):
            floor(m, land, top, [hole for hole in holes if all(inside(land, *p) for p in hole)]).paint(turf)
            drifts(m, land, top, wide, 5, (1.8, 4.2), [*above, *holes])
            drifts(m, land, top + 0.013, small, 6, (0.7, 1.5), [*above, *holes])
        EDGES[style](m, part, key, 61 + n)
    trodden(m, part)
    banks(m, part)


def plain(name):
    def build(m, v):
        lay(m, name)

    ground(name)(build)


for _name in ("south", "middle", "cut", "glass", "pipes", "flint", "back", "garden", "arches"):
    plain(_name)


@ground("copper")
def copperwood(m, v):
    """The plateau with the pools of the six great trees let into it."""
    lay(m, "copper")
    for k, hole in enumerate(POOLS):
        rim(m, hole, Y["copper"], Y["copper"] - 0.6, inward=True).paint("copperGreen")
        floor(m, grow(hole, 0.05), Y["copper"] - 0.55).paint("basinDeep")
        for i, (x, z) in enumerate(hole):
            cx, cz = SHAPE["trees"][k]["x"], SHAPE["trees"][k]["z"] + 4.7
            m.rock(0.34 + 0.16 * dice(i, k), 0.24, 1).scale(1.35, 0.55, 1).turn(i * 43).at(cx + (x - cx) * 1.07, Y["copper"] - 0.08, cz + (z - cz) * 1.07).paint(("wetCopper", "verdigris", "flintStone", "bronze")[(i + k) % 4])


# --- Old Flint -----------------------------------------------------------------------------------------


@model("flint-cone", "islet-thunderhearth-cone", sits="water")
def cone(m, v):
    """The mountain itself, round its own middle: ribs and gullies, red towards the top, open at the notch."""
    faces = Faces()
    for k in range(len(RISES) - 1):
        y0, y1 = RISES[k], RISES[k + 1]
        for i in range(SIDES):
            a, b, c, d = on_cone(i, y0), on_cone(i + 1, y0), on_cone(i + 1, y1), on_cone(i, y1)
            turn, share = i / SIDES * 360, y0 / 74
            far = abs((turn - NOTCH + 180) % 360 - 180)
            rib = math.sin(8 * math.radians(turn) + 0.7)
            pick = dice(i // 2, k, 21)
            if far < 13 and share < 0.96:
                colour = ("flintRust", "flintRed", "flintStoneDark")[int(dice(i, k, 22) * 3)]
            elif pick < share * 0.9 - 0.18:
                colour = ("flintRed", "flintRust", "flintRed")[int(dice(i, k, 23) * 3)] if share < 0.86 else ("flintRust", "lavaRed")[i % 2]
            elif rib > 0.45:
                colour = ("flintAshLight", "flintStoneLight")[int(dice(i, k, 24) * 2)]
            elif rib < -0.5:
                colour = ("flintStoneDark", "flintStoneDark", "flintStone")[int(dice(i, k, 25) * 3)]
            else:
                colour = ("flintStone", "flintAsh", "flintStone")[int(dice(i, k, 26) * 3)]
            mid = [(p + q) / 2 for p, q in zip(a, c)]
            faces.add(colour, [a, b, c, d], (mid[0], 6, mid[2]))
    # Inside the rim, down to what glows.
    for i in range(SIDES):
        top, then = on_cone(i, 74), on_cone(i + 1, 74)
        low = lambda p, s, y: (p[0] * s, min(p[1], y), p[2] * s)
        a, b, c, d = top, then, low(then, 0.72, 69.4), low(top, 0.72, 69.4)
        faces.add(("flintRust", "lavaRed", "flintRed")[i % 3], [a, b, c, d], (-top[0], 3, -top[2]))
        faces.add("lavaRed", [d, c, low(then, 0.5, 65.5), low(top, 0.5, 65.5)], (-top[0], 3, -top[2]))
    faces.put(m)
    flat(m, ring(5.2, 14), 65.8).paint("lavaGold").use("flame")
    # Seams that show by night how large it is: down the gullies, thin, and never to the foot.
    glow = Faces()
    for n in range(17):
        turn = int(n * SIDES / 17 + dice(n, 61) * 3)
        if abs((turn / SIDES * 360 - NOTCH + 180) % 360 - 180) < 16:
            continue
        first, last = 2 + int(dice(n, 62) * 6), 11 + int(dice(n, 63) * 7)
        for k in range(first, last):
            if dice(n, k, 64) < 0.2:
                continue
            a0, a1 = turn + int(dice(n, k, 65) * 2), turn + int(dice(n, k + 1, 65) * 2)
            (x0, y0, z0), (x1, y1, z1) = on_cone(a0, RISES[k], 0.12), on_cone(a1, RISES[k + 1], 0.12)
            r = math.hypot(x0, z0) or 1
            sx, sz, w = z0 / r, -x0 / r, 0.1 + 0.13 * dice(n, k, 66)
            glow.add(("lavaRed", "lavaOrange", "lavaRed")[k % 3], [(x0 - sx * w, y0, z0 - sz * w), (x0 + sx * w, y0, z0 + sz * w), (x1 + sx * w * 0.7, y1, z1 + sz * w * 0.7), (x1 - sx * w * 0.7, y1, z1 - sz * w * 0.7)], (x0, 6, z0))
    glow.put(m, "flame")
    # Ledges and horns that break its outline.
    for i in range(26):
        k, turn = 4 + int(dice(i, 31) * 13), int(dice(i, 32) * SIDES)
        if abs((turn * 5 - NOTCH + 180) % 360 - 180) < 22:
            continue
        x, y, z = on_cone(turn, RISES[k], -0.4)
        size = (2.6 - k * 0.1) * (0.7 + 0.7 * dice(i, 33))
        m.rock(size, 0.3, 1).scale(1.3, 0.8, 1.1).turn(i * 77).at(x, y - size * 0.4, z).paint(("flintStone", "flintStoneDark", "flintRed", "flintAsh")[i % 4])
    m.stands(80)
