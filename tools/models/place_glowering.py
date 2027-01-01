"""
The ground of Glowering (task 5.143), the high cliffs round a sea cave with a crystal in it. The outside is
only the shell of its caverns (`inside_glowering.py`): slate in courses that stand out and fall back, with
light in the cracks of it. Its outlines come from `shape_glowering.py`, and what stands where is in
packages/content/src/places/glowering.
"""

import math

from big_ground import box_has
from glow_kit import FAMILIES, Faces, cluster, crystal, dice, vein
from kit import grow, model
from near_kit import outline, sea_floor, shapes
from place_frostspire import inside
from place_old_daylight import floor
from place_swelter import smooth
from place_thunderhearth import edge_of

SHAPE = shapes("glowering")
Y = SHAPE["levels"]
HIGH = {key: (Y[one["level"]], outline(one["line"])) for key, one in SHAPE["high"].items()}
LEDGE, STRANDS = outline(SHAPE["ash"]), [outline(one) for one in SHAPE["sand"].values()]
CROWN, CAVE = outline(SHAPE["crown"]), outline(SHAPE["cave"])
WEEPS = [(Y[one["level"]], outline(one["line"])) for one in SHAPE["weeps"].values()]
SEA = -1.7
ROCK = ("glRockDark", "glRock", "glRockLight", "glRockPale")
#: What lies on top of each kind of ground: its ground, and the fields on it.
TOPS = {
    "top": ("glTurfLight", ("glTurf", "glTurfPale", "glRockLight", "glTurf")), "high": ("glTurf", ("glTurfLight", "glTurfDark", "glRockLight", "glTurfPale")),
    "mid": ("glTurf", ("glTurfDark", "glTurfLight", "glRock", "glTurfPale")), "low": ("glTurfDark", ("glTurf", "glRock", "glTurfLight", "glTurf")),
    "weep-mid": ("glTurfLight", ("glTurf", "glTurfPale", "glSlateLight")), "weep-low": ("glTurf", ("glTurfLight", "glTurfDark", "glSlateLight")),
}
#: And what else lies on the ground of a quarter, in wide patches under those.
QUARTERS = {
    "landing": ("glSlate", "glRock", "glTurf"), "grotto": ("glSlate", "glTurf", "glRock"), "candle": ("glWarmLight", "glSlate", "glTurf"),
    "prow": ("glTurf", "glRock", "glTurfPale"), "brow": ("glSlateLight", "glTurf", "glRockLight"), "prickles": ("glSlateLight", "glLitRose", "glTurf"),
    "lock": ("glSlateLight", "glTurf", "glRock"), "weeps": ("glLitTeal", "glTurfDark", "glTurfPale"), "shelf": ("glTurfPale", "glPath", "glTurfLight"),
}
#: What each way is made of: its colours, how wide a piece is, how far one lies from the next, and what share of them is gone.
MADE = {
    "slabs": (("glPath", "glRockPale", "glPathPale"), 0.75, 1.45, 0.08), "worn": (("glTurfPale", "glPath", "glTurfPale"), 1.0, 0.8, 0.0),
    "gravel": (("glShingleLight", "glShingle", "glSand"), 0.9, 0.75, 0.05), "steps": (("glSlateLight", "glRockPale", "glPath"), 0.5, 1.25, 0.0),
    "shells": (("glSandLight", "glPathPale", "glSand"), 0.34, 0.8, 0.3),
}
WAYS = {
    "landing": "slabs", "village": "slabs", "ring-west": "steps", "ring-east": "steps", "beach": "shells", "candle": "gravel", "low": "worn", "garden": "worn", "prickles": "gravel", "cove": "worn",
    "mid": "worn", "shelf": "worn", "high": "worn", "back": "gravel", "brow": "slabs", "brow-back": "worn", "weeps": "steps", "weeps-low": "steps", "weeps-east": "worn", "lock": "gravel",
}
#: The light in the cracks, by quarter.
LIGHTS = {"grotto": ("violet", "ice", "teal"), "landing": ("teal", "ice"), "candle": ("amber", "coral"), "prow": ("teal", "ice"), "brow": ("violet", "magenta", "ice"), "prickles": ("rose", "coral", "violet"), "lock": ("ice", "teal"), "weeps": ("teal", "ice"), "shelf": ("dawn", "violet")}


def pieces(part, kind):
    return [outline(one) for one in SHAPE["parts"][part].get(kind, {}).values()]


def ground_at(x, z):
    """How high the ground lies at a spot, and nothing where the sea is."""
    for top, corners in HIGH.values():
        if inside(corners, x, z):
            return top
    if inside(LEDGE, x, z):
        return Y["ledge"]
    return Y["strand"] if any(inside(one, x, z) for one in STRANDS) else None


def near_stair(x, z, by):
    return any(math.dist((x, z), (one["x"] + math.sin(math.radians(one["turn"])) * one["long"] * t, one["z"] + math.cos(math.radians(one["turn"])) * one["long"] * t)) < one["half"] + by for one in SHAPE["stairs"].values() for t in (0, 0.5, 1))


def near_way(x, z, by):
    for points in SHAPE["ways"].values():
        for (ax, az), (bx, bz) in zip(points, points[1:]):
            dx, dz = bx - ax, bz - az
            t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1)))
            if math.dist((x, z), (ax + dx * t, az + dz * t)) < by:
                return True
    return False


def fields(m, land, y, colours, count, sizes, seed, lift=0.004):
    """Fields of another tone with a ragged edge."""
    xs, zs, faces, made = [p[0] for p in land], [p[1] for p in land], Faces(), 0
    for n in range(count * 6):
        x, z = min(xs) + (max(xs) - min(xs)) * dice(n, seed, 1), min(zs) + (max(zs) - min(zs)) * dice(n, seed, 2)
        if made >= count or not (inside(land, x, z) and ground_at(x, z) == y):
            continue
        size, lean, far = sizes[0] + (sizes[1] - sizes[0]) * dice(n, seed, 3), dice(n, seed, 4) * 3, []
        spot = lambda a, r: (x + (math.sin(a) * 1.5 * math.cos(lean) + math.cos(a) * math.sin(lean)) * r, z + (math.cos(a) * math.cos(lean) - math.sin(a) * 1.5 * math.sin(lean)) * r)
        for i in range(11):
            a = i / 11 * math.tau
            want, reach = size * (0.62 + 0.16 * math.sin(a * 3 + n) + 0.36 * dice(i, n, seed)), 0.5
            while reach < want and inside(land, *spot(a, reach)) and ground_at(*spot(a, reach)) == y:
                reach += 0.5
            far.append(max(0.2, min(want, reach - 0.45)))
        for i in range(11):
            p, q = spot(i / 11 * math.tau, far[i]), spot((i - 1) / 11 * math.tau, far[i - 1])
            up = y + 0.006 + lift + 0.003 * (made % 5)
            faces.add(colours[made % len(colours)], [(x, up, z), (p[0], up, p[1]), (q[0], up, q[1])], (0, 1, 0))
        made += 1
    faces.put(m)


#: Where the ways into the rock stand (`dress.ts`): the cliff does not step out over them.
INTO = ((8, -12.6), (25, -12.6), (-63.2, 4), (-24, 16))


def cliff(m, part, corners, top, foot_at, seed, every=2.3, colours=ROCK, lip="glTurfDark", lights=True, inward=1):
    """
    The side of a piece of ground: slate in courses, each a ledge or an overhang, broken by clefts, with the
    light of the caves in the deepest of them. `foot_at` says how low it goes at a spot, or nothing.
    """
    points, ways = edge_of(corners, every)
    ways = [(a * inward, b * inward) for a, b in ways]
    box, n, faces, glow = SHAPE["boxes"][part], len(points), Faces(), Faces()
    foot = [foot_at(x + nx * 1.2, z + nz * 1.2) for (x, z), (nx, nz) in zip(points, ways)]
    cleft = [math.sin(i * 0.73 + seed) * math.sin(i * 0.31 + seed * 2) for i in range(n)]
    # Next to a way in the face goes straight down.
    held = [min(1, max(0.04, (min(math.dist(p, one) for one in INTO) - 4.2) / 4.5)) for p in points]
    shades = {}
    # Slabs: in every course some edges side by side stand out as one, three or eight of them, and break at other spots than those above.
    slabs = []
    for k in range(10):
        row, number, left = [], 0, 0
        for i in range(n):
            if left == 0:
                number, left = number + 1, 2 + int(dice(number, k, seed + 40) * 6)
            row.append(number)
            left -= 1
        slabs.append(row)
    for i in range(n):
        j = (i + 1) % n
        if foot[i] is None or foot[j] is None or not box_has(box, (points[i][0] + points[j][0]) / 2, (points[i][1] + points[j][1]) / 2):
            continue
        low, high = min(foot[i], foot[j]), top - min(foot[i], foot[j])
        if high < 0.35:
            continue
        rows = max(1, min(7, round(high / 2.7)))

        def spot(e, k):
            if k == 0:
                return (points[e][0], top, points[e][1])
            t = k / rows
            step = (0.1 + 0.9 * dice(slabs[k][e % n], k, seed)) * min(2.1, high * 0.17) + 0.9 * max(0, cleft[e]) * min(1, high / 6) + t * min(1.7, high * 0.1)
            step *= held[e % n]
            y = top - high * t + (0 if k == rows else (dice(slabs[k][e % n], k, seed + 3) - 0.5) * 1.5 * min(1, high / 5))
            return (points[e][0] + ways[e][0] * step, y - (0.1 if k == rows else 0), points[e][1] + ways[e][1] * step)

        for k in range(rows):
            t = k / rows
            # The higher it is over the sea the lighter, and a slab is of one shade.
            level = (top - high * (t + 0.5 / rows) - SEA) / 25 * 3.1 + (dice(slabs[k][i], k, seed + 5) - 0.5) * 0.9 + 0.35
            colour = lip if k == 0 and dice(slabs[k][i], seed, 6) > 0.45 else colours[max(0, min(3, int(level)))] if len(set(colours) & set(ROCK)) == 4 else colours[int(dice(slabs[k][i], k, seed + 5) * 4)]
            p, q, r, s = spot(i, k), spot(j, k), spot(j, k + 1), spot(i, k + 1)
            faces.add(colour, [p, q, r, s], (ways[i][0], 0.35, ways[i][1]))
        shades[i] = low
        x, z = points[i]
        nx, nz = ways[i]
        if lights and high > 3 and held[i] > 0.9 and i % 9 == 4 and dice(i, seed, 7) > 0.3 and not near_stair(x, z, 2.5):
            family = LIGHTS[part][int(dice(i, seed, 8) * len(LIGHTS[part]))]
            spots, side = [], 0.0
            for k in range(5):
                t = 0.12 + 0.72 * k / 4
                a = spot(i, max(1, round(t * rows)))
                spots.append((a[0] + nx * 0.16 - nz * side, top - high * t, a[2] + nz * 0.16 + nx * side))
                side += (dice(i, k, seed + 9) - 0.5) * 1.6
            vein(glow, spots, 0.2, family, (nx, 0.1, nz))
            px, py, pz = spots[2]
            for q in range(4):
                s, u = (dice(i, q, 10) - 0.5) * 1.8, (dice(i, q, 11) - 0.5) * 1.6
                crystal(glow, (px - nz * s - nx * 0.7, py + u, pz + nx * s - nz * 0.7), (nx - nz * s * 0.5, 0.4 + 0.7 * dice(i, q, 12), nz + nx * s * 0.5), 1.6 + min(2.4, high * 0.16) * dice(i, q, 13), 0.3 + 0.22 * dice(i, q, 14), family, i * 5 + q, 5)
        fx, fz = x + nx * 2.2, z + nz * 2.2
        if i % 4 == 1 and held[i] > 0.9 and not near_stair(fx, fz, 1.8) and not near_way(fx, fz, 2.2) and dice(i, seed, 15) > 0.3:
            m.rock(0.6 + 0.9 * dice(i, seed, 16), 0.3, 1).scale(1.3, 0.9, 1).turn(i * 47).at(fx, (SEA + 1.2 if low < 0 else low) - 0.1, fz).paint(colours[int(dice(i, seed, 17) * 3)])
    faces.put(m)
    glow.put(m, "flame")


def paths(m, part):
    faces = Faces()
    for n, (name, points) in enumerate(SHAPE["ways"].items()):
        colours, wide, every, gone = MADE[WAYS[name]]
        for i, (x, z) in enumerate(smooth([tuple(p) for p in points], every)):
            y = ground_at(x, z)
            if y is None or not box_has(SHAPE["boxes"][part], x, z) or dice(i, n, 81) < gone or near_stair(x, z, -0.3):
                continue
            for q in range(2 if wide < 0.7 else 1):
                size, off = wide * (0.8 + 0.5 * dice(i, n, 82 + q)), 1.0 if wide > 0.7 else 1.7
                px, pz = x + (dice(i, n, 83 + q * 7) - 0.5) * off, z + (dice(i, n, 84 + q * 7) - 0.5) * off
                spots = [(px + size * (0.75 + 0.4 * dice(i, k, 85)) * math.sin(k / 6 * math.tau), pz + size * (0.75 + 0.4 * dice(i, k, 86)) * math.cos(k / 6 * math.tau)) for k in range(6)]
                if all(ground_at(*p) == y for p in spots):
                    faces.add(colours[int(dice(i // 2, n, 87 + q) * 3)], [(a, y + 0.03 + 0.004 * (i % 4), b) for a, b in spots], (0, 1, 0))
    faces.put(m)


def crown(m, part):
    """The rock over the brow: a comb of slate, drawn from its foot up to its crest, with light in its flanks."""
    crest, box = [tuple(p) for p in SHAPE["crest"]], SHAPE["boxes"][part]
    points, ways = edge_of(CROWN, 2.6)

    def over(x, z):
        best = None
        for (ax, az, ay), (bx, bz, by) in zip(crest, crest[1:]):
            dx, dz = bx - ax, bz - az
            t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
            one = (ax + dx * t, ay + (by - ay) * t, az + dz * t)
            far = math.dist((x, z), (one[0], one[2]))
            if best is None or far < best[0]:
                best = (far, one)
        return best[1]

    n, rows, faces, glow = len(points), 7, Faces(), Faces()

    def spot(i, k):
        i %= n
        (x, z), (cx, cy, cz) = points[i], over(*points[i])
        t = k / rows
        foot = (ground_at(x + ways[i][0], z + ways[i][1]) or 0) - 0.2
        inn = t ** 1.5 * 0.96 + (0.07 * (dice(i // 2, k, 21) - 0.5) if 0 < k < rows else 0)
        up = t ** 0.72 if k < rows else 1
        jag = (dice(i, k, 22) - 0.5) * 2.2 if 0 < k < rows else (dice(i // 2, 23) - 0.5) * 5 if k == rows else 0
        return (x + (cx - x) * inn, foot + (cy - foot) * up + jag, z + (cz - z) * inn)

    for i in range(n):
        x, z = points[i]
        if not box_has(box, x, z):
            continue
        for k in range(rows):
            p, q, r, s = spot(i, k), spot(i + 1, k), spot(i + 1, k + 1), spot(i, k + 1)
            for tri, e in (((p, q, r), 1), ((p, r, s), 2)):
                pick = dice(i // 2, k, 24 + e) + 0.09 * k
                faces.add(ROCK[3] if pick > 1.2 else ROCK[2] if pick > 0.74 else ROCK[0] if pick < 0.26 else ROCK[1], tri, (ways[i][0], 0.7, ways[i][1]))
        if i % 4 == 2:
            family = LIGHTS[part][i % len(LIGHTS[part])]
            for q in range(4):
                a = spot(i, 2 + q % 3)
                crystal(glow, (a[0] - ways[i][0], a[1], a[2] - ways[i][1]), (ways[i][0] + (dice(i, q, 27) - 0.5), 0.8 + 0.6 * dice(i, q, 28), ways[i][1] + (dice(i, q, 29) - 0.5)), 2.6 + 3 * dice(i, q, 30), 0.45 + 0.25 * dice(i, q, 31), family, i * 4 + q, 5)
    faces.put(m)
    glow.put(m, "flame")


def land(part):
    seed = sorted(SHAPE["boxes"]).index(part) * 13 + 5

    @model("isle-glowering-" + part, "islet-glowering-" + part, sits="water")
    def build(m, v):
        for one in pieces(part, "sand"):
            floor(m, one, Y["strand"]).paint("glShingle")
            fields(m, one, Y["strand"], ("glShingleLight", "glSand", "glShingleDark", "glSandLight"), 10, (1.4, 3.2), seed)
        for one in pieces(part, "ash"):
            floor(m, one, Y["ledge"]).paint("glSlate" if part in ("grotto", "lock") else "glTurfDark")
            fields(m, one, Y["ledge"], QUARTERS[part], 8, (4, 9), seed + 4, -0.002)
            fields(m, one, Y["ledge"], ("glRock", "glSlateLight", "glRockDark", "glTurfDark") if part in ("grotto", "lock") else ("glTurf", "glSlate", "glTurfLight", "glShingle"), 14, (1.4, 4), seed + 1)
        for key, (top, _) in HIGH.items():
            for one in pieces(part, key):
                holes = [corners for y, corners in WEEPS if y == top and all(inside(one, *p) for p in corners)]
                floor(m, one, top, holes).paint(TOPS[key][0])
                fields(m, one, top, QUARTERS[part], 7, (5, 10), seed + 3, -0.002)
                fields(m, one, top, TOPS[key][1], 16, (1.6, 4.6), seed + 2)
        lower = lambda y: lambda x, z: (lambda g: SEA if g is None else g if g < y - 0.3 else None)(ground_at(x, z))
        for n, (key, (top, corners)) in enumerate(HIGH.items()):
            cliff(m, part, corners, top, lower(top), seed + n)
        cliff(m, part, LEDGE, Y["ledge"], lambda x, z: SEA if ground_at(x, z) is None else None, seed + 20, 2.6, ("glRockDark", "glSlate", "glRock", "glSlateLight"), "glSlateLight", False)
        for one in STRANDS:
            cliff(m, part, one, Y["strand"], lambda x, z: SEA if ground_at(x, z) is None else None, seed + 21, 3, ("glShingleDark", "glShingle", "glSand", "glShingleLight"), "glShingle", False)
        for y, corners in WEEPS:
            cliff(m, part, corners, y, lambda x, z, y=y: y - 1.3, seed + 22, 1.8, ("glRockDark", "glSlate", "glLitTeal", "glSlateLight"), "glSlateLight", False, -1)
        if any(box_has(SHAPE["boxes"][part], *p) for p in CROWN):
            crown(m, part)
        paths(m, part)


for _part in SHAPE["boxes"]:
    land(_part)

STAIRS = list(SHAPE["stairs"].values())


@model("gl-stair", "islet-glowering-landing", variants=len(STAIRS))
def stair(m, v):
    """A flight cut in the slate: broad worn treads between shoulders of rock, going down towards +z."""
    one = STAIRS[v]
    high, long, half = one["from"] - one["to"], one["long"], one["half"]
    n, glow = round(high / 0.34), Faces()
    for i in range(n):
        top = high - high * (i + 1) / (n + 1)
        deep = min(top + 0.3, 1.4)
        m.box(half * 2 + 0.2, deep, long / n + 0.03).at(0, top - deep, long * (i + 0.5) / n).paint(("glPath", "glPathPale", "glRockLight")[int(dice(i, v) * 3)])
    for side in (-1, 1):
        count = max(3, round(long / 1.5))
        for i in range(count):
            t, size = (i + 0.5) / count, 0.6 + 0.3 * dice(i, v, side + 4)
            y, x = high * (1 - t), side * (half + 0.55)
            m.loft([[(x + a * size * k, h, long * t + b * size * k * 1.3) for a, b in ((1, 0.1), (0.3, 1), (-0.8, 0.6), (-0.9, -0.5), (0.1, -1))] for h, k in ((-0.4, 1.3), (y * 0.6, 1.1), (y + 0.3 + 0.5 * dice(i, v, 6), 0.6))]).paint(ROCK[int(dice(i, v, side + 7) * 3.4)])
        cluster(glow, side * (half + 0.5), 0.2, long + 0.5, ("teal", "violet", "ice")[v % 3], v * 3 + side, 4, 1.4, 0.2, 0.5, 0.2)
    glow.put(m, "flame")
    m.stands()


#: What light lies behind a mouth: that of the cave it leads to.
MOUTHS = ("violet", "ice", "rose", "amber")


@model("gl-mouth", "islet-glowering-grotto", variants=len(MOUTHS))
def mouth(m, v):
    """A way into the rock: a ragged frame of slate that stands out of the cliff, a short passage lit from its far end, and that light on the ground before it."""
    family, n, faces, glow = MOUTHS[v], 11, Faces(), Faces()
    lit = "glLit" + family.capitalize()

    def ring(k, wide, high, z, rough, salt):
        t = k / (n - 1) * math.pi
        r = 1 + rough * (dice(k, v, salt) - 0.4)
        return (-math.cos(t) * wide * r * (1 if 0 < k < n - 1 else 1.08), (high * r * math.sin(t) ** 0.62 if 0 < k < n - 1 else -0.35), z + rough * 1.3 * (dice(k, v, salt + 1) - 0.5))

    # From the cliff round the frame and in to the end of the passage.
    rows = [(4.2, 6.0, -4.4, 0.34, 1), (3.7, 5.3, -1.3, 0.34, 3), (2.75, 4.3, 0.15, 0.2, 5), (1.75, 3.35, 0.0, 0.1, 7), (1.6, 3.15, -1.7, 0.08, 9), (1.45, 2.95, -3.4, 0.05, 11)]
    for q, (a, b) in enumerate(zip(rows, rows[1:])):
        for k in range(n - 1):
            t = (k + 0.5) / (n - 1) * math.pi
            out = (-math.cos(t), math.sin(t), 0.5) if q < 2 else (math.cos(t) * 0.2, 0.1, 1) if q == 2 else (math.cos(t), -math.sin(t), 0)
            pick = dice(k // 2, v, q + 20) + 0.35 * math.sin(t)
            colour = lit if q == 3 else lit + "Near" if q == 4 else "glTurf" if q == 0 and math.sin(t) > 0.8 else ROCK[min(3, int(pick * 3) + (q == 2))]
            corners = [ring(k, *a), ring(k + 1, *a), ring(k + 1, *b), ring(k, *b)]
            faces.add(colour, corners[:3], out)
            faces.add(colour, [corners[0], corners[2], corners[3]], out)
    # The end of the passage, brighter towards its middle, as if it went on round a corner.
    for tone, wide, high, z in ((0, 1.6, 3.1, -3.35), (1, 1.05, 2.2, -3.3), (2, 0.5, 1.3, -3.25)):
        edge = [ring(k, wide, high, z, 0.0, 0) for k in range(n)]
        for p, q in zip(edge, edge[1:]):
            glow.add(FAMILIES[family][tone], [(0, -0.1, z), p, q], (0, 0, 1))
    # Its light on the floor and out on the ground.
    for colour, wide, far, y in ((lit, 3.0, 2.6, 0.05), (lit + "Near", 1.9, 1.5, 0.07)):
        spots = [(-wide, y, -0.2), *[(math.sin(k / 7 * math.pi - math.pi / 2) * wide * (0.9 + 0.2 * dice(k, v, 31)), y, 0.1 + math.cos(k / 7 * math.pi - math.pi / 2) * far * (0.8 + 0.4 * dice(k, v, 32))) for k in range(8)], (wide, y, -0.2)]
        for p, q in zip(spots, spots[1:]):
            faces.add(colour, [(0, y, -0.2), p, q], (0, 1, 0))
    faces.add(lit + "Near", [(-1.75, 0.08, 0.3), (1.75, 0.08, 0.3), (1.5, 0.08, -3.4), (-1.5, 0.08, -3.4)], (0, 1, 0))
    for side in (-1, 1):
        cluster(glow, side * 3.0, 0, 0.5, family, v * 5 + side, 4, 1.5, 0.22, 0.6, 0.3)
        crystal(glow, (side * 2.3, 3.9, -0.1), (side * 0.7, 0.8, 0.6), 1.3, 0.26, family, v * 3 + side, 5)
    faces.put(m)
    glow.put(m, "flame")
    m.stands(0.1, 0.1)


@model("gl-arch", "islet-glowering-prow", sits="water")
def arch(m, v):
    """The arch over the way in: what is left of the roof of the cave, as wide as three boats."""
    span, sides, rows, faces, glow = SHAPE["arch"]["span"], 9, 17, Faces(), Faces()

    def spot(k, i):
        t = k / (rows - 1) * math.pi
        x, y = -math.cos(t) * (span + 0.4 * math.sin(t * 5)), 17.5 * math.sin(t) ** 0.8 - 2
        thick = 4.3 - 1.5 * math.sin(t) + 0.8 * dice(k // 2, 3)
        a = i / sides * math.tau
        r = thick * (0.8 + 0.42 * dice(i % sides, k // 2, 4))
        return (x - math.cos(t) * r * math.cos(a), y + (math.sin(t) * 0.9 + 0.1) * r * math.cos(a), r * math.sin(a) * 0.95)

    for k in range(rows - 1):
        t = (k + 0.5) / (rows - 1) * math.pi
        for i in range(sides):
            a = (i + 0.5) / sides * math.tau
            out = (-math.cos(t) * math.cos(a), math.sin(t) * math.cos(a), math.sin(a))
            pick = dice((i + (k // 3) * 2) // 3, k // 3, 5)
            colour = ("glTurf", "glTurfLight")[k // 2 % 2] if out[1] > 0.7 and pick > 0.2 else ROCK[max(0, min(3, int(2.7 * math.sin(t) + pick * 1.2 - 0.3 + out[1] * 0.4)))]
            faces.add(colour, [spot(k, i), spot(k, i + 1), spot(k + 1, i + 1), spot(k + 1, i)], out)
    for q in range(16):
        k = 3 + int(dice(q, 6) * 10)
        t = k / (rows - 1) * math.pi
        crystal(glow, (-math.cos(t) * (span - 1.5), 17.5 * math.sin(t) ** 0.8 - 3.4, (dice(q, 7) - 0.5) * 3), (math.cos(t) * 0.5, -1, (dice(q, 8) - 0.5) * 0.7), 2.4 + 2.6 * dice(q, 9), 0.4, ("teal", "ice", "violet")[q % 3], q, 5)
    faces.put(m)
    glow.put(m, "flame")
    m.stands(0.1, 0.1)


@model("gl-spout", "islet-glowering-grotto", sits="free")
def spout(m, v):
    """The lip of rock that the long fall comes over: a tongue high over the way round the cave."""
    one, up = SHAPE["spout"], Y["top"] - Y["ledge"]
    long, half, faces = one["long"], one["half"], Faces()
    rows = [(-1.6, 1.35, 6), (long * 0.3, 1.15, 4.4), (long * 0.62, 1.05, 3), (long, 0.9, 1.4)]
    section = lambda z, w, d: [(-half * w, up, z), (-half * 0.72, up - 0.25, z), (half * 0.72, up - 0.25, z), (half * w, up, z), (half * w * 0.86, up - d * 0.55, z), (0, up - d, z), (-half * w * 0.86, up - d * 0.6, z)]
    for k, (a, b) in enumerate(zip(rows, rows[1:])):
        p, q = section(*a), section(*b)
        for i in range(7):
            j = (i + 1) % 7
            out = ((-1, 1, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0), (1, -1, 0), (-1, -1, 0), (-1, 0, 0))[i]
            faces.add("glLitTealNear" if i == 1 else ROCK[(i + k) % 3], [p[i], p[j], q[j], q[i]], out)
    faces.add(ROCK[1], section(*rows[-1]), (0, 0, 1))
    faces.put(m)
    m.stands(0.1, 0.1)


@model("gl-pilot", "islet-glowering-grotto", sits="water")
def pilot(m, v):
    """The Pilot Light: one crystal as tall as a tower, out of the water of the sea cave, with its children round its foot."""
    glow = Faces()
    crystal(glow, (0, -3, 0), (0.05, 1, 0.03), 49, 4.4, ("glowViolet", "glowIce", "glowIcePale"), 3, 7, 0.2, 0.92)
    for i, (r, long, thick, family) in enumerate(((3.2, 30, 2.1, "violet"), (3.4, 22, 1.8, "ice"), (3.6, 25, 1.7, "teal"), (4.0, 14, 1.5, "magenta"), (4.0, 17, 1.6, "ice"), (4.4, 10, 1.3, "teal"))):
        a = i * 1.1 + 0.4
        crystal(glow, (r * math.sin(a), -2.6, r * math.cos(a)), (0.12 * math.sin(a), 1, 0.12 * math.cos(a)), long, thick, family, i + 5, 6, 0.16, 0.92)
    cluster(glow, 0, -1, 0, "teal", 9, 12, 5.5, 0.75, 1.1, 5.4, "violet")
    glow.put(m, "flame")
    for i in range(11):
        a = i / 11 * math.tau
        m.rock(0.9 + 0.7 * dice(i, 3), 0.3, 1).turn(i * 40).at(6 * math.sin(a), -0.5, 6 * math.cos(a)).paint(ROCK[i % 3])
    m.stands(5, 5)


_ = (FAMILIES, grow, sea_floor, CAVE)
