"""
The ground of Nodaway (task 5.144), the late island: lawns of mint and lilac, the crater with water
round the rock that fell, the ledges round the Bay of Stars, and the Nod, which is a mattress. Its
outlines come from `shape_nodaway.py`, and what stands where is in
packages/content/src/places/nodaway. What stands on it is in `place_nodaway_things.py`. The stars in
the Bay are drawn by the page.
"""

import math

from big_ground import box_has
from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes
from overgrown import Faces, dice, flower
from place_frostspire import flat, inside
from place_old_daylight import floor, rim
from place_swelter import smooth
from place_thunderhearth import area_of, drifts, edge_of

SHAPE = shapes("nodaway")
Y = SHAPE["levels"]
SAND, LAWN = Y["sand"], Y["lawn"]
HIGH = {key: (Y[one["level"]], Y[one["on"]], outline(one["line"])) for key, one in SHAPE["high"].items()}
SAND_LINE, LAWN_LINE = outline(SHAPE["sand"]), outline(SHAPE["lawn"])
BAY, CRATER, ROCK = outline(SHAPE["bay"]), outline(SHAPE["crater"]), outline(SHAPE["rock"])
SPOTS = SHAPE["spots"]


def _old(place, spot):
    x, z = SPOTS[spot]
    return [(px + x, pz + z) for px, pz in outline(shapes(place)["outer"])]


#: What is let into the lawn: the two old places on ground of their own, the crater and the Bay.
OLD = {"moon": _old("moonBasin", "moon-basin"), "toll": _old("tollRock", "toll-rock")}
HOLES = [BAY, CRATER, *OLD.values()]
QUIET = (*SPOTS["hush"], 11)


def ground(name):
    return model("isle-nodaway-" + name, "islet-nodaway-" + name, sits="water")


def pieces(part, kind):
    return [outline(one) for one in SHAPE["parts"][part].get(kind, {}).values()]


def ground_at(x, z):
    """How high the ground lies at a spot, and nothing where there is water, stars or the sea."""
    if inside(BAY, x, z) or inside(CRATER, x, z):
        return None
    for top, _, corners in HIGH.values():
        if inside(corners, x, z):
            return top
    if inside(LAWN_LINE, x, z):
        return LAWN
    return SAND if inside(SAND_LINE, x, z) else None


def near_stair(x, z, by):
    return any(math.dist((x, z), (one["x"] + math.sin(math.radians(one["turn"])) * one["long"] * t, one["z"] + math.cos(math.radians(one["turn"])) * one["long"] * t)) < one["half"] + by for one in SHAPE["stairs"].values() for t in (0, 0.5, 1))


#: What lies on the lawn in each part, so that no quarter looks like the next: wide fields, and small ones.
TONES = {
    "south": (("dreamTurfPale", "dreamRose", "dreamTurfDeep"), ("dreamTurfPale", "dreamCloud", "dreamRose")),
    "mid": (("dreamTurfPale", "dreamTurfDeep", "dreamLilac"), ("dreamTurfPale", "dreamRose", "dreamTurfDeep")),
    "rock": (("dreamLilac", "dreamTurfDeep", "dreamLilacDeep"), ("dreamRockPale", "dreamLilac", "dreamTurfPale")),
    "bay": (("dreamLilac", "dreamRose", "dreamTurfDeep"), ("dreamCloud", "dreamRockPale", "dreamRose")),
    "moon": (("dreamLilacDeep", "dreamLilac", "dreamTurfDeep"), ("dreamMoonBlue", "dreamLilac", "dreamRockPale")),
    "meadow": (("dreamTurfPale", "dreamTurfDeep", "dreamMoonBlue"), ("dreamWaterPale", "dreamTurfPale", "dreamRose")),
    "hush": (("dreamCloud", "dreamTurfPale", "dreamCloudShade"), ("dreamCloud", "dreamMoonBlue", "dreamTurfPale")),
    "nod": (("dreamRose", "dreamLilac", "dreamTurfDeep"), ("dreamCloud", "dreamRose", "dreamTurfPale")),
    "toll": (("dreamTurfDeep", "dreamLilacDeep", "dreamTurfPale"), ("dreamTurfPale", "dreamLilac", "dreamTurfDeep")),
    "west": (("dreamTurfPale", "dreamRose", "dreamTurfDeep"), ("dreamTurfPale", "dreamCloud", "dreamTurfDeep")),
    "back": (("dreamLilacDeep", "dreamTurfDeep", "dreamLilac"), ("dreamLilac", "dreamRockPale", "dreamTurfPale")),
}


def skirt(m, part, corners, rows, colours, jag=0.3, every=2.4, seed=0):
    """The plain edge of the beach and of the lawn, only where it is one of the whole island."""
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


def drawn(part, line, ways, top):
    """Which spots of an edge a part draws: those in its box with lower ground before them."""
    box = SHAPE["boxes"][part]
    return [box_has(box, x, z) and (ground_at(x + nx * 1.2, z + nz * 1.2) or 0) < top and not inside(BAY, x + nx * 0.8, z + nz * 0.8) for (x, z), (nx, nz) in zip(line, ways)]


def quilt(m, part, key, seed):
    """The side of a mattress: two fat rolls with a seam between them, striped, a button here and there, and lace at its foot."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.5)
    mine, n, high, faces = drawn(part, line, ways, top), len(line), top - foot, Faces()
    rows = ((-0.5, top + 0.02), (0.0, top + 0.16), (0.42, top - 0.1), (0.62, top - high * 0.24), (0.42, top - high * 0.44), (0.2, top - high * 0.5), (0.46, top - high * 0.56), (0.7, top - high * 0.76), (0.5, foot + 0.1), (0.34, foot - 0.1))
    out = lambda i, k: (line[i][0] + ways[i][0] * rows[k][0], rows[k][1], line[i][1] + ways[i][1] * rows[k][0])
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        stripe = ("dreamCloud", "dreamRose", "dreamCloud", "dreamLilac")[i % 4]
        for k in range(len(rows) - 1):
            colour = "dreamRoseDeep" if k in (0, 1) else "dreamLilacDeep" if k in (4, 5) else stripe
            if near_stair(*line[i], 0.1) and k < 2:
                continue
            faces.add(colour, [out(i, k), out(j, k), out(j, k + 1), out(i, k + 1)], (ways[i][0], 0.9 if k < 3 or k == 5 else 0.1, ways[i][1]))
        if i % 3 == 1:
            (x, z), (nx, nz) = line[i], ways[i]
            m.ball(0.17, 1).at(x + nx * 0.68, top - high * 0.24, z + nz * 0.68).paint("dreamSeam")
    faces.put(m)


def crag(m, part, key, seed):
    """The ledges round the Bay: the same rock as what fell, with light in its seams and turf that hangs over."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.7)
    mine, n, high, faces, glow = drawn(part, line, ways, top), len(line), top - foot, Faces(), Faces()
    out = lambda i, far: (line[i][0] + ways[i][0] * far, line[i][1] + ways[i][1] * far)
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        rows = lambda e: ((0, top), (0.34, top - 0.24), (0.5 + 0.6 * dice(e, seed), foot + high * (0.48 + 0.2 * dice(e, seed, 2))), (0.95 + 0.6 * dice(e, seed, 3), foot - 0.06))
        a, b = rows(i), rows(j)
        for k, colour in enumerate(("dreamTurfDeep", ("dreamRockLight", "dreamRock")[i % 2], ("dreamRock", "dreamRockDark", "dreamRock")[int(dice(i, seed, 4) * 3)])):
            p, q, r, s = out(i, a[k][0]), out(j, b[k][0]), out(j, b[k + 1][0]), out(i, a[k + 1][0])
            faces.add(colour, [(p[0], a[k][1], p[1]), (q[0], b[k][1], q[1]), (r[0], b[k + 1][1], r[1]), (s[0], a[k + 1][1], s[1])], (ways[i][0], 2 if k == 0 else 0.4, ways[i][1]))
        if i % 4 == 1:
            (x, z), (nx, nz) = line[i], ways[i]
            p = lambda s, y: (x + nx * 1.3 - nz * s, y, z + nz * 1.3 + nx * s)
            glow.add("dreamSeam", [p(-0.1, foot + 0.1), p(0.12, foot + 0.1), p(0.3, foot + high * 0.66), p(0.18, foot + high * 0.66)], (nx, 0.3, nz))
    faces.put(m)
    glow.put(m, "flame")


EDGES = {"view": quilt, "nod": quilt, "brink": crag, "rim": crag}


def brink_of(m, corners, seed):
    """
    Where the ground stops and there is sky under it: its broken edge in three tones, each deeper
    than the one above, roots that hang down, and sods that have come off and have not fallen.
    """
    line, ways = edge_of(corners, 1.8)
    n, faces, sods = len(line), Faces(), Faces()
    top_at = lambda i: ground_at(line[i][0] + ways[i][0] * 0.7, line[i][1] + ways[i][1] * 0.7) or LAWN
    for i in range(n):
        j = (i + 1) % n
        top = max(top_at(i), top_at(j))
        drop = top - Y["stars"] + 0.1
        # Inward is over the stars, so the ground is undercut: it leans back as it goes down.
        rows = lambda e: ((0, top), (-0.28, top - 0.22), (-0.1 - 0.5 * dice(e, seed), top - drop * 0.45), (0.35, top - drop))
        a, b = rows(i), rows(j)
        for k, colour in enumerate(("dreamTurfDeep", ("dreamRockLight", "dreamRock")[i % 2], ("dreamRockDark", "dreamRock")[i % 3 == 0])):
            p = [(line[e][0] + ways[e][0] * r[q][0], r[q][1], line[e][1] + ways[e][1] * r[q][0]) for e, r, q in ((i, a, k), (j, b, k), (j, b, k + 1), (i, a, k + 1))]
            faces.add(colour, p, (-ways[i][0], 1.2 if k == 0 else 0.3, -ways[i][1]))
        if dice(i, seed, 7) > 0.52:
            far, size = 1.1 + 1.9 * dice(i, seed, 8), 0.28 + 0.42 * dice(i, seed, 9)
            x, z, y = line[i][0] - ways[i][0] * far, line[i][1] - ways[i][1] * far, top - 0.5 - 0.9 * dice(i, seed, 10)
            spots = [(x + px * size * (0.8 + 0.4 * dice(i, q)), z + pz * size * (0.8 + 0.4 * dice(i, q))) for q, (px, pz) in enumerate(ring(1, 6, i))]
            sods.add("dreamTurfPale" if i % 2 else "dreamTurf", [(px, y, pz) for px, pz in spots[:4]], (0, 1, 0))
            sods.add("dreamTurfPale" if i % 2 else "dreamTurf", [(spots[q][0], y, spots[q][1]) for q in (3, 4, 5, 0)], (0, 1, 0))
            for q in range(6):
                (ax, az), (bx, bz) = spots[q], spots[(q + 1) % 6]
                sods.add(("dreamRock", "dreamRockLight", "dreamRockDark")[q % 3], [(ax, y, az), (bx, y, bz), (x, y - size * 1.5, z)], ((ax + bx) / 2 - x, 0.1, (az + bz) / 2 - z))
    faces.put(m)
    sods.put(m)


def crater_of(m):
    """The crater: a bank of turned-up ground that goes down into the water, and its pale floor."""
    line, ways = edge_of(CRATER, 1.8)
    n, faces = len(line), Faces()
    for i in range(n):
        j = (i + 1) % n
        rows = ((0, LAWN), (-0.5, LAWN - 0.16), (-1.5, 0.4), (-3.4, -0.5), (-5.4, -1.1))
        for k, colour in enumerate(("dreamTurfDeep", ("dreamSandShade", "dreamRockPale")[i % 2], ("dreamRockPale", "dreamLilac")[i % 3 == 0], "dreamLilac")):
            p = [(line[e][0] + ways[e][0] * rows[q][0], rows[q][1], line[e][1] + ways[e][1] * rows[q][0]) for e, q in ((i, k), (j, k), (j, k + 1), (i, k + 1))]
            faces.add(colour, p, (-ways[i][0], 2, -ways[i][1]))
        if i % 3 == 0 and dice(i, 5) > 0.3 and abs(line[i][1] + 38) > 4:
            m.rock(0.34 + 0.4 * dice(i, 6), 0.26, 1).scale(1.2, 0.8, 1).turn(i * 47).at(line[i][0] - ways[i][0] * 1.1, 0.42, line[i][1] - ways[i][1] * 1.1).paint(("dreamRock", "dreamRockLight", "dreamRockDark")[i % 9 // 3])
    faces.put(m)
    floor(m, grow(CRATER, -5.2), -1.1).paint("dreamLilacDeep")


MAIN = ("south", "up", "moon", "east", "rim", "north", "hush", "west", "causeway")


def trodden(m, part):
    """The ways: pale stones that lie a little apart and a little over the turf, as though each had been put down and had not quite landed."""
    box = SHAPE["boxes"][part]
    stones, under = Faces(), Faces()
    for key, points in SHAPE["ways"].items():
        wide = 1.7 if key in MAIN else 1.25
        line = smooth([tuple(p) for p in points], 1.5)
        for i in range(len(line) - 1):
            (ax, az), (bx, bz) = line[i], line[i + 1]
            x, z = (ax + bx) / 2, (az + bz) / 2
            y = ground_at(x, z)
            if y is None or not box_has(box, x, z) or math.dist((x, z), QUIET[:2]) < QUIET[2] or any(inside(one, x, z) for one in OLD.values()):
                continue
            long = math.hypot(bx - ax, bz - az) or 1
            dx, dz = (bx - ax) / long, (bz - az) / long
            at = lambda u, w: (x + dx * u - dz * w, z + dz * u + dx * w)
            # What lies under them, so that the way reads from afar.
            band = [at(-long * 0.56, -wide * 0.94), at(long * 0.56, -wide * (0.86 + 0.2 * dice(i, 3))), at(long * 0.56, wide * (0.86 + 0.2 * dice(i, 4))), at(-long * 0.56, wide * 0.94)]
            if all(ground_at(*p) == y for p in band):
                under.add("dreamPath", [(p, y + 0.03, q) for p, q in band], (0, 1, 0))
            for w, off in ((-0.52, 0.12), (0.5, -0.1)):
                size = wide * (0.4 + 0.12 * dice(i, w, 5))
                cx, cz = at(off * long, w * wide)
                around = [(cx + a * size * 0.94, cz + b * size * 0.8) for a, b in ring(1, 6, dice(i, w, 6))]
                if all(ground_at(*p) == y for p in around):
                    up = y + 0.06 + 0.03 * dice(i, w, 7)
                    for a, b in ((0, 3), (3, 6)):
                        stones.add(("dreamPathPale", "dreamCloud", "dreamPathPale", "dreamCloudShade")[int(dice(i, w, 8) * 4)], [(around[q % 6][0], up, around[q % 6][1]) for q in range(a, b + 1)], (0, 1, 0))
    under.put(m)
    stones.put(m)


def square(m):
    """The square of Forty Winks: a dial of pale stones with forty short rays, and a moon and a star in the middle."""
    x, z, far = SHAPE["square"]
    flat(m, [(x + p * far, z + q * far) for p, q in ring(1, 24)], LAWN + 0.036).paint("dreamPath")
    faces = Faces()
    for row, (r0, r1, count) in enumerate(((2.5, 3.9, 14), (4.05, 5.5, 20), (5.65, 7.5, 40))):
        for i in range(count):
            a, b = i / count * math.tau, (i + 0.9) / count * math.tau
            up = LAWN + 0.05 + 0.02 * dice(i, row)
            reach = r1 - 0.5 * dice(i, row, 4) * (row == 2)
            colour = ("dreamPathPale", "dreamCloud", "dreamCloudShade", "dreamMoonBlue")[int(dice(i, row, 2) * 4)] if row < 2 else ("dreamLilac", "dreamCloud")[i % 2]
            faces.add(colour, [(x + r * math.sin(t), up, z + r * math.cos(t)) for r, t in ((r0, a), (reach, a), (reach, b), (r0, b))], (0, 1, 0))
    faces.put(m)
    flat(m, [(x + p * 2.3, z + q * 2.3) for p, q in ring(1, 16)], LAWN + 0.05).paint("dreamNight")
    flat(m, [(x - 0.3 + p * 1.6, z + q * 1.6) for p, q in ring(1, 14)], LAWN + 0.06).paint("dreamMoon")
    flat(m, [(x + 0.44 + p * 1.24, z - 0.1 + q * 1.24) for p, q in ring(1, 14)], LAWN + 0.07).paint("dreamNight")
    star = [(x + 0.8 + (0.62 if i % 2 == 0 else 0.25) * math.sin(i / 10 * math.tau), z + (0.62 if i % 2 == 0 else 0.25) * math.cos(i / 10 * math.tau)) for i in range(10)]
    flat(m, star, LAWN + 0.08).paint("dreamSeam")


def lay(m, part, many=26):
    hills = [corners for _, _, corners in HIGH.values()]
    lawns = pieces(part, "lawn")
    for beach in pieces(part, "sand"):
        floor(m, beach, SAND, [hole for hole in HOLES if all(inside(beach, *p) for p in hole)]).paint("dreamSand")
        sea_floor(m, beach, near=2.4, far=6.0, shallow="dreamSandShade", deep="seabedDeep")
        drifts(m, beach, SAND, ("dreamSandShade", "dreamCloud", "dreamRose"), many // 2, (1.0, 2.8), lawns)
    wide, small = TONES[part]
    for land in lawns:
        holes = [hole for hole in HOLES if all(inside(land, *p) for p in hole)]
        floor(m, land, LAWN, holes).paint("dreamTurf")
        drifts(m, land, LAWN, wide, max(9, round(area_of(land) / 62)), (0.9, 2.3), [*hills, *HOLES], 2)
        drifts(m, land, LAWN + 0.013, small, max(8, round(area_of(land) / 80)), (0.45, 1.1), [*hills, *HOLES], 2)
    skirt(m, part, SAND_LINE, ((0, SAND), (1.2, 0.1), (2.6, -1.2)), ("dreamSandShade", "seabed"), seed=1)
    skirt(m, part, LAWN_LINE, ((0, LAWN), (0.35, LAWN - 0.2), (0.6, SAND - 0.04)), ("dreamTurfPale", ("dreamLilac", "dreamLilacDeep")), 0.12, seed=2)
    for n, key in enumerate(reversed(HIGH)):
        top, _, corners = HIGH[key]
        above = [one for one_top, _, one in HIGH.values() if one_top > top]
        soft = key in ("nod", "view")
        for land in pieces(part, key):
            floor(m, land, top).paint("dreamCloud" if soft else "dreamTurf")
            drifts(m, land, top, ("dreamRose", "dreamLilac", "dreamCloudShade") if soft else ("dreamLilac", "dreamTurfPale", "dreamTurfDeep"), 14, (0.9, 2.0), above, 2)
            drifts(m, land, top + 0.013, ("dreamPathPale", "dreamMoonBlue") if soft else ("dreamRockPale", "dreamTurfPale"), 12, (0.45, 0.95), above, 2)
        EDGES[key](m, part, key, 61 + n)
    trodden(m, part)
    if part == "south":
        square(m)
    if part == "rock":
        crater_of(m)
    if part == "bay":
        brink_of(m, BAY, 5)


def plain(name):
    def build(m, v):
        lay(m, name)

    ground(name)(build)


for _name in SHAPE["boxes"]:
    plain(_name)


# --- The rock that fell -----------------------------------------------------------------------------------


#: Its craters: the direction from +z over +x and the height of the middle of each, in degrees, and how wide.
PITS = ((42, 32, 19), (80, 8, 10), (6, 14, 12), (62, 62, 10), (116, 36, 15), (-26, 42, 14), (150, 12, 12), (200, 38, 18), (258, 18, 16), (300, 50, 13), (-52, 10, 10), (20, 62, 7), (100, 58, 7), (170, 62, 9), (228, 62, 8), (-82, 30, 7))
#: Half its breadth and half its height, and how high its middle lies.
WIDE, TALL, MIDDLE = 23.0, 30.0, 17.0


def _dir(turn, up):
    a, b = math.radians(turn), math.radians(up)
    return (math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b))


def skin(d, lift=0.0):
    """Where the rock's face lies in a direction: an egg with a few broad lumps."""
    a, flat_ = math.atan2(d[0], d[2]), math.hypot(d[0], d[2])
    lump = 1 + flat_ * (0.06 * math.sin(a * 2 + 0.6) + 0.045 * math.sin(a * 3 - d[1] * 4) + 0.03 * math.sin(a * 5 + d[1] * 7))
    return (WIDE * lump * d[0] + d[0] * lift, MIDDLE + TALL * lump * d[1] + d[1] * lift, WIDE * lump * d[2] + d[2] * lift)


def on_rock(turn, up):
    """A spot of its face by its two angles, and whether it lies in a crater: 1 if so."""
    d = _dir(turn, up)
    pit = any(math.acos(max(-1, min(1, sum(q * w for q, w in zip(_dir(t, u), d))))) < math.radians(wide) * 0.8 for t, u, wide in PITS)
    return skin(d), 1.0 if pit else 0.0


def _round(turn, up, off, count):
    """Directions in a ring about one, `off` radians from it."""
    d = _dir(turn, up)
    u = (math.cos(math.radians(turn)), 0, -math.sin(math.radians(turn)))
    w = (d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0])
    return [tuple(c * math.cos(off) + (e * math.sin(t) + f * math.cos(t)) * math.sin(off) for c, e, f in zip(d, u, w)) for t in (i / count * math.tau for i in range(count))]


def _wobbly(turn, up, off, count, seed):
    """The same, not quite round."""
    rings = [_round(turn, up, off * (1 + 0.13 * math.sin(i / count * math.tau * 2 + seed) + 0.1 * (dice(i, seed, 3) - 0.5)), count) for i in range(count)]
    return [rings[i][i] for i in range(count)]


def crater(faces, turn, up, wide, seed):
    """A crater: a rim of pale stone that stands up from the rock, a wall within it that is light on one side, and a dark floor."""
    far, n, d = math.radians(wide), max(12, round(wide * 1.2)), _dir(turn, up)
    size = wide / 19
    rings = []
    for off, lift in ((1.26, -0.3), (1.02, 1.5 * size), (0.88, 1.3 * size), (0.7, 0.3), (0.0, 0.3)):
        rings.append([skin(e, lift + (0.35 * size * (dice(i, seed, 2) - 0.5) if off == 1.02 else 0)) for i, e in enumerate(_wobbly(turn, up, far * off, n, seed))])
    for i in range(n):
        j = (i + 1) % n
        out = _round(turn, up, 1.2, n)[i]
        lit = math.cos((i + 0.5) / n * math.tau)
        faces.add(("dreamRockLight", "dreamRock")[i % 3 == 0], [rings[0][i], rings[0][j], rings[1][j], rings[1][i]], out)
        faces.add(("dreamRockPale", "dreamCloudShade")[dice(i, seed) > 0.72], [rings[1][i], rings[1][j], rings[2][j], rings[2][i]], d)
        faces.add("dreamRockLight" if lit < -0.3 else "dreamRockDark", [rings[2][i], rings[2][j], rings[3][j], rings[3][i]], d)
        faces.add("dreamRockDark" if lit < 0.25 else "dreamLilacDeep", [rings[3][i], rings[3][j], rings[4][0]], d)


@model("nod-rock", "islet-nodaway-asteroid", sits="water")
def nod_rock(m, v):
    """
    The asteroid, round its own middle: violet rock with craters, each with a pale rim, and seams of
    light that run over it from pit to pit. Its foot lies under the water of its crater.
    """
    faces, glow = Faces(), Faces()
    sides, rows = 36, 20
    ups = [-50 + 140 * k / rows for k in range(rows + 1)]
    for k in range(rows):
        for i in range(sides):
            t0, t1 = i / sides * 360, (i + 1) / sides * 360
            a, b, c, d = (skin(_dir(t, u)) for t, u in ((t0, ups[k]), (t1, ups[k]), (t1, ups[k + 1]), (t0, ups[k + 1])))
            if max(p[1] for p in (a, b, c, d)) < -1.3:
                continue
            mid = [(p + q) / 2 for p, q in zip(a, c)]
            # Broad bands that wander, as in a stone that has been turned while it was soft.
            g = math.sin(mid[1] * 0.3 + 1.6 * math.sin(math.radians(t0) * 2) + 0.9 * math.sin(math.radians(t0) * 5))
            colour = "dreamRockLight" if g > 0.62 else "dreamLilacDeep" if g > 0.3 else "dreamRock" if g > -0.72 else "dreamRockDark"
            faces.add(colour, [a, b, c, d] if k < rows - 1 else [a, b, c], (mid[0], (mid[1] - MIDDLE) * 0.8, mid[2]))
    for n, one in enumerate(PITS):
        crater(faces, *one, n)
    faces.put(m)
    # The seams: from pit to pit, thin, and brighter where two of them meet.
    for n, (p, q) in enumerate(((2, 0), (0, 4), (4, 7), (7, 9), (9, 5), (5, 2), (0, 11), (1, 4), (6, 7), (8, 9), (10, 5), (3, 13), (13, 14), (15, 9))):
        (t0, u0, _), (t1, u1, _) = PITS[p], PITS[q]
        t1 += 360 if t1 - t0 < -180 else -360 if t1 - t0 > 180 else 0
        spots = []
        for k in range(13):
            s = k / 12
            bend = math.sin(s * math.pi) * (dice(n, 3) - 0.5) * 18 + (dice(n, k, 4) - 0.5) * 6 * (0 < k < 12)
            spots.append((t0 + (t1 - t0) * s + bend * 0.6, u0 + (u1 - u0) * s + bend))
        for k, ((ta, ua), (tb, ub)) in enumerate(zip(spots, spots[1:])):
            (x0, y0, z0), pit = on_rock(ta, ua)
            (x1, y1, z1), also = on_rock(tb, ub)
            d = _dir(ta, ua)
            long = math.dist((x0, y0, z0), (x1, y1, z1)) or 1
            along = ((x1 - x0) / long, (y1 - y0) / long, (z1 - z0) / long)
            side = (along[1] * d[2] - along[2] * d[1], along[2] * d[0] - along[0] * d[2], along[0] * d[1] - along[1] * d[0])
            w = 0.26 + 0.2 * dice(n, k, 6)
            lift = 1.5 if pit != also else 0.8 if pit else 0.5
            p_ = lambda x, y, z, s_: (x + d[0] * lift + side[0] * s_, y + d[1] * lift + side[1] * s_, z + d[2] * lift + side[2] * s_)
            glow.add("dreamSeamHot" if pit > 0.4 else "dreamSeam", [p_(x0, y0, z0, -w), p_(x0, y0, z0, w), p_(x1, y1, z1, w * 0.8), p_(x1, y1, z1, -w * 0.8)], d)
    glow.put(m, "flame")
    # Crystals have grown in some of them, close to one side and never in the middle.
    for n, (turn, up, wide) in enumerate(PITS):
        if n % 3 == 1:
            continue
        for i in range(4):
            e = _round(turn, up, math.radians(wide) * (0.5 + 0.1 * dice(n, i, 2)), 24)[(n * 5 + i * 2) % 24]
            root = skin(e, 0.2)
            u = (math.cos(math.radians(turn)), 0, -math.sin(math.radians(turn)))
            w = (e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0])
            size = 0.6 + wide / 24
            tip = tuple(c + f * size * (2.0 + 1.6 * dice(n, i)) for c, f in zip(root, e))
            shard = Faces()
            base = [tuple(c + (f * math.sin(b) + g * math.cos(b)) * 0.5 * size for c, f, g in zip(root, u, w)) for b in (j / 4 * math.tau for j in range(4))]
            for j in range(4):
                mid = tuple((p + q) / 2 - c for p, q, c in zip(base[j], base[(j + 1) % 4], root))
                shard.add(("dreamWaterPale", "dreamMoonBlue", "dreamWater", "dreamMoonBlue")[j], [base[j], base[(j + 1) % 4], tip], mid)
            shard.put(m, "glow")
    m.stands(40)


__all__ = ["DRIFTS", "ground_at"]
DRIFTS = SHAPE["drifting"]
