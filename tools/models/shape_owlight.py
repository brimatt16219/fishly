"""
The outlines of Owlight, the great wood (task 5.133). See `big_shape.py`.

The camera looks from the south-east at first. So what is tallest, the Perch and its hill, stands
in the north-west with nothing but shore behind it, and the wood gets lower towards the viewer.
"""

import json
import math
import os
import random

from big_shape import _PLACES, rough, write

BOXES = {
    "landing": (-36, 28, 44, 98),
    "court": (-36, -14, 44, 28),
    "orchard": (-96, 18, -36, 98),
    "mounds": (-98, -14, -36, 18),
    "bog": (44, -14, 104, 62),
    "bank": (-2, -44, 100, -14),
    "moths": (-2, -104, 82, -44),
    "perch": (-92, -104, -2, -14),
}
LEVELS = {"sand": 0.5, "lawn": 0.95, "shelf": 4.05, "bank": 4.05, "top": 7.15}

# The middles of the four old places, and of the wood's own.
ORCHARD = (-58, 44)
WOOD = (-72, 2)
MOTHWICK = (38, -66)
TOADS = (68, 20)
PERCH = (-46, -54)
DARK = (5, -84)

COAST = [
    (-20, -97), (0, -98), (18, -96), (32, -92), (46, -89), (58, -83), (68, -73), (73, -60), (73, -48), (76, -38),
    (84, -29), (91, -17), (95, -2), (95, 14), (93, 28), (88, 38), (79, 44), (68, 45), (56, 46), (49, 51),
    (46, 59), (42, 67), (38, 73), (30, 73), (24, 80), (15, 86), (3, 87.5), (-9, 87), (-18, 82), (-26, 74), (-32, 67.4),
    (-38, 65.2), (-49, 65.4), (-60, 67), (-72, 65), (-82, 58), (-89, 47), (-91, 35), (-88, 24), (-90, 13), (-93, 2),
    (-91, -10), (-86, -20), (-84, -30), (-87, -42), (-85, -55), (-77, -68), (-65, -80), (-51, -88), (-36, -93),
]
# Corners that stay as they are: landings, and the mouths of the two streams.
KEEP = [(3, 87.5, 8), (-54, 66, 14), (34, 73, 8), (68, 45, 8), (-93, 2, 7), (73, -54, 7)]
SHELF = [
    (-34, -88), (-18, -90), (-8, -84), (-3, -77), (-3, -61), (-5, -53), (-9, -46), (-16, -41), (-26, -44), (-34, -36), (-31, -27),
    (-35, -19), (-44, -16), (-56, -16), (-64, -18), (-72, -23), (-77, -32), (-79, -45), (-76, -57), (-69, -68), (-59, -77), (-47, -84),
]
TOP = [
    (-44, -76), (-30, -75), (-20, -68), (-17, -64), (-17, -52), (-14, -44), (-15, -36), (-20, -31.5), (-27, -29.4), (-34, -28),
    (-46, -28), (-58, -30), (-67, -38), (-69, -50), (-65, -62), (-56, -71),
]
BANK = [
    (24, -39), (38, -41), (51, -36), (57, -26), (55, -14), (49, -5), (44, -2), (33, -2), (25, -7), (20, -17), (20, -28),
]


def curve(points, every):
    """A line through some spots, bent softly, with a corner about every so many metres."""
    out, count = [], len(points)
    for i in range(count - 1):
        p0, p1, p2, p3 = (points[max(0, min(count - 1, i + k))] for k in (-1, 0, 1, 2))
        steps = max(1, round(math.dist(p1[:2], p2[:2]) / every))
        for s in range(steps):
            t = s / steps
            out.append(tuple(
                0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3)
                for a, b, c, d in zip(p0, p1, p2, p3)
            ))
    return [*out, points[-1]]


def banks(course):
    """The outline of a river: down one side of its middle, and up the other."""
    left, right = [], []
    for i, (x, z, half) in enumerate(course):
        (ax, az, _), (bx, bz, _) = course[max(0, i - 1)], course[min(len(course) - 1, i + 1)]
        long = math.hypot(bx - ax, bz - az) or 1
        nx, nz = -(bz - az) / long, (bx - ax) / long
        left.append((x + nx * half, z + nz * half))
        right.append((x - nx * half, z - nz * half))
    return [*left, *right[::-1]]


def inset(corners, by):
    """An outline that lies so far within another that runs the same way round. `by` may go by the corner."""
    out = []
    for i, (x, z) in enumerate(corners):
        (ax, az), (bx, bz) = corners[i - 1], corners[(i + 1) % len(corners)]
        long, far = math.hypot(bx - ax, bz - az), by(x, z)
        out.append((x - (bz - az) / long * far, z + (bx - ax) / long * far))
    return out


def moved(corners, at):
    return [(x + at[0], z + at[1]) for x, z in corners]


def old(name):
    with open(os.path.join(_PLACES, name + ".json"), encoding="utf-8") as file:
        return json.load(file)


# The Dimwater, from under the fall of the Perch to the sea: its middle, and half its width.
COURSE = curve([
    (-17.6, -27.4, 3.4), (-15.4, -21, 2.9), (-14, -13, 2.4), (-11, -5.4, 2.5), (-2.6, -0.6, 2.8), (7, 4, 2.6), (11.6, 13.4, 2.4),
    (9.4, 24, 2.7), (12.4, 34.4, 3.0), (21.6, 42, 3.0), (30, 49.6, 2.8), (33, 59, 2.4), (34, 67, 2.6), (34, 72.4, 3.0),
], 2.6)
# The pool on the hill, which the last of the light runs into, and over the edge from there.
POOL = [
    (-29.6, -44.6), (-26, -46.6), (-22, -45.4), (-19.4, -42), (-18.8, -38), (-18.4, -34.6), (-19.6, -32.2), (-21.6, -32), (-22.8, -34.4),
    (-24.6, -36.6), (-28, -37.6), (-30.2, -40.6),
]
# The middle of the edge a stair leaves, the way it goes down in degrees, and what it comes down to.
STAIRS = {
    "south": {"at": (-50, -16), "turn": 0, "foot": "lawn"},
    "east": {"at": (-3, -69), "turn": 90, "foot": "lawn"},
    "door": {"at": (-40, -28), "turn": 0, "foot": "shelf"},
    "pool": {"at": (-17, -58), "turn": 90, "foot": "shelf"},
    "yawn": {"at": (38.6, -2), "turn": 0, "foot": "lawn"},
    "stretch": {"at": (20, -22.4), "turn": -90, "foot": "lawn"},
}
# Its bridges: all of them go from west to east.
BRIDGES = [(-14, -13), (11.5, 13.4), (33, 59.4)]

WAYS = {
    "main": [(3, 86), (2, 77), (-3, 67), (-7, 57), (-4, 47), (-10, 37), (-11, 25), (-17, 13), (-27, 4), (-39, -2), (-49.6, -9.6)],
    "across": [(-11, 25), (-1, 19), (6, 13.6), (17, 13.2), (26, 13.4), (34, 9.6), (38.6, 5.6), (44, 12), (47.4, 22), (49.6, 34), (57, 41.4), (68, 43)],
    "shore": [(2, 77), (13, 73), (22, 64.6), (28, 59.4), (38, 59.4), (44, 52), (50, 43), (49.6, 34)],
    "orchard": [(-7, 57), (-17, 53), (-26, 47.4), (-35, 49), (-43.6, 47)],
    "press": [(-72, 49.4), (-77.4, 41), (-78, 30), (-79, 20), (-72, 14.6), (-60, 12), (-49, 5), (-39, -2)],
    "over": [(-27, 4), (-24, -6), (-19, -13), (-9, -13), (-1, -16), (7, -23), (11, -35), (11, -47), (7, -59), (4, -69), (5, -79)],
    "stretch": [(7, -23), (14, -22.4)],
    "moths": [(11, -47), (18, -50), (25, -56)],
    "wild": [(57, -62), (64, -52), (65, -40), (71, -27), (82, -15), (89, -2), (90.4, 14), (88, 28), (80, 39), (68, 43)],
}
SHELF_WAYS = {"south": [(-50, -17), (-47, -21), (-40.4, -21.6)], "east": [(-3.4, -69), (-9, -65), (-11, -58.4)]}
TOP_WAYS = {"round": [(-40, -29), (-38, -36), (-33.6, -44), (-28, -51), (-22, -57), (-18, -58)], "door": [(-38, -36), (-39.6, -46)]}
BANK_WAYS = {"over": [(21, -22.4), (28, -25), (37, -23), (41, -14), (38.6, -3)], "bed": [(37, -23), (46, -27)]}


def shore(x, z):
    # The two streams run right up to the edge of the sea.
    near = min(math.dist((x, z), (-43, 65)), math.dist((x, z), (34, 73)))
    return 0.9 if near < 8 else 3.6


coast = rough(COAST, 57, 5, 0.7, KEEP)
lawn = inset(COAST, shore)

toads = old("toadstools")
inner = moved([tuple(p) for p in toads["inner"]], TOADS)


def halves(corners, hole, x):
    """An outline with a round hole in it as two outlines, one on each side of a line through the hole."""
    from big_shape import cut

    out = {}
    for name, box, west in (("west", (-999, -999, x, 999), True), ("east", (x, -999, 999, 999), False)):
        piece = cut(corners, box)
        on = [i for i, p in enumerate(piece) if abs(p[0] - x) < 0.01]
        a = next(i for i in on if (i + 1) % len(piece) in on)
        rim = [p for p in hole if (p[0] < x - 0.2 if west else p[0] > x + 0.2)]
        south = max(p[1] for p in hole if abs(p[0] - x) < 1.2)
        north = min(p[1] for p in hole if abs(p[0] - x) < 1.2)
        up = piece[a][1] > piece[(a + 1) % len(piece)][1]
        rim = [(x, south), *sorted(rim, key=lambda p: -math.atan2(p[1] - TOADS[1], abs(p[0] - x))), (x, north)]
        out[name] = [*piece[: a + 1], *(rim if up else rim[::-1]), *piece[a + 1:]]
    return out


# --- What stands on it, as far as the trees have to know --------------------------------

# The houses of Nightcap Row and the few that stand by themselves: x, z, turn, version.
HOUSES = [
    (-28, 38.4, 30, 0), (-18.4, 41, 10, 1), (-19, 28.6, 70, 2), (3.4, 45, -20, 3), (2.6, 32, -60, 0), (12.4, 62.4, 10, 2),
    (-14.6, 74, 50, 3), (-27, 59.4, 40, 1), (30.6, -33.4, 30, 1), (48.4, -11.6, -40, 2), (-63.4, -22.4, 20, 3), (36.6, 23, -10, 0),
]
SHOP = (-13.2, 63, 75)
BED = (46.6, -27.4, -20)
# The five owls who are awake, the smallest first: x, z, level, turn.
OWLS = [(-22.4, 52, "lawn", 30), (-41.4, 25.4, "lawn", 60), (-23, -63.4, "top", 40), (14.6, -75.4, "lawn", -20), (28.4, -15, "bank", 20)]
PEOPLE = {"nodd": (5.8, 79), "eiderdown": (-10.2, 63.8), "amabel": (-37.4, -44.4), "hoole": (33.2, -18.2), "mim": (43, -23.6), "night": (5.6, -87.2)}
CHAIR = (-32.4, -38.2)
DARK_TREES = [
    (-1.6, -82, 0), (0.4, -88, 1), (3, -92, 2), (8.4, -92, 0), (12, -89, 1), (13.6, -83.6, 2), (17.4, -87.4, 0), (-2.4, -92, 2), (17, -80, 1),
]
# How low and how high the leaves of each version of `owl-tree` are, and how far they reach.
CROWNS = [(7.6, 12.6, 4.2), (9.4, 15.4, 5.0), (6.2, 10.4, 3.6), (3.2, 8.6, 3.4)]


def inside(corners, x, z):
    hit = False
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax:
            hit = not hit
    return hit


def level(x, z):
    for name, edge in (("top", TOP), ("bank", BANK), ("shelf", SHELF), ("lawn", lawn)):
        if inside(edge, x, z):
            return name
    return None


def along(points, every=1.6):
    out = []
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        n = max(1, round(math.dist((ax, az), (bx, bz)) / every))
        out += [(ax + (bx - ax) * i / n, az + (bz - az) * i / n) for i in range(n)]
    return [*out, points[-1]]


_orchard, _wood, _moths = old("windfallOrchard"), old("overnightWood"), old("mothwickWood")
trodden = [p for group in (WAYS, SHELF_WAYS, TOP_WAYS, BANK_WAYS) for line in group.values() for p in along(line)]
trodden += [p for turn in STAIRS.values() for p in along([turn["at"], (turn["at"][0] + 6 * math.sin(math.radians(turn["turn"])), turn["at"][1] + 6 * math.cos(math.radians(turn["turn"])))])]
river = [p[:2] for p in COURSE]
# What has to be seen: x, z and how far round it is kept clear, of trunks and of what hangs before it.
SEEN = [
    *[(x, z, 2.6) for x, z in trodden], *[(x, z, 4.4) for x, z in river], *[(x, z, 2.4) for x, z in PEOPLE.values()],
    *[(x, z, 3.6) for x, z, *_ in HOUSES], (*SHOP[:2], 4.4), (*BED[:2], 3), *[(x, z, 1.6) for x, z, *_ in OWLS], (*CHAIR, 4),
    (*TOADS, 21), (ORCHARD[0] - 1, ORCHARD[1] - 1, 22), (WOOD[0], WOOD[1] - 1.5, 15), (MOTHWICK[0], MOTHWICK[1] - 1, 19), (DARK[0], DARK[1] - 1, 9),
    (PERCH[0], PERCH[1], 11), (-24, -40, 8),
]
AWAY = 0.7071 * 0.85 / 0.53


def grows(x, z, version, trees):
    on = level(x, z)
    if on is None or level(x + 1.2, z) != on or level(x - 1.2, z) != on or level(x, z + 1.2) != on or level(x, z - 1.2) != on:
        return False
    if any(math.dist((x, z), one[:2]) < 5.4 for one in trees):
        return False
    if any(math.dist((x, z), (sx, sz)) < r + 0.6 for sx, sz, r in SEEN):
        return False
    low, high, reach = CROWNS[version]
    for i in range(4):
        up = low + (high - low) * i / 3
        for sx, sz, r in SEEN:
            over = LEVELS[on] + up - LEVELS[level(sx, sz) or "lawn"]
            # Of a wide place only the middle has to be free.
            if math.dist((x - over * AWAY, z - over * AWAY), (sx, sz)) < reach * 0.72 + min(r, 9) * 0.35:
                return False
    return True


def sow(count, seed):
    dice, trees = random.Random(seed), []
    for _ in range(count):
        x, z = dice.uniform(-92, 95), dice.uniform(-97, 86)
        version = dice.choices((0, 1, 2, 3), (4, 3, 4, 2))[0]
        if grows(x, z, version, trees):
            trees.append((x, z, level(x, z), dice.randrange(360), version, round(dice.uniform(0.88, 1.14), 2)))
    return trees


def lanterns():
    """Lamps beside the ways, now on this side and now on that, never in water and never on a stair."""
    out = []
    for group in (WAYS, SHELF_WAYS, TOP_WAYS, BANK_WAYS):
        for line in group.values():
            spots = along(line, 1)
            for i in range(4, len(spots) - 2, 11):
                (ax, az), (bx, bz) = spots[i - 1], spots[i + 1]
                long = math.dist((ax, az), (bx, bz)) or 1
                side = 1 if (i // 11) % 2 else -1
                x, z = spots[i][0] + (bz - az) / long * 1.7 * side, spots[i][1] - (bx - ax) / long * 1.7 * side
                wet = any(math.dist((x, z), p[:2]) < p[2] + 1.4 for p in COURSE)
                stair = any(math.dist((x, z), (s["at"][0] + 2.6 * math.sin(math.radians(s["turn"])), s["at"][1] + 2.6 * math.cos(math.radians(s["turn"])))) < 4 for s in STAIRS.values())
                near = any(math.dist((x, z), one[:2]) < 6 for one in out) or any(math.dist((x, z), one[:2]) < 3.4 for one in HOUSES) or math.dist((x, z), SHOP[:2]) < 4
                bog = math.dist((x, z), TOADS) < 21
                if level(x, z) and not (wet or stair or near or bog) and level(x, z) == level(*spots[i]):
                    face = math.degrees(math.atan2(spots[i][0] - x, spots[i][1] - z))
                    out.append((x, z, level(x, z), round(face), len(out) % 2))
    return out


write(
    "owlight",
    BOXES,
    {"sand": {"coast": coast}, "lawn": {"wood": lawn}, "shelf": {"shelf": SHELF}, "bank": {"bank": BANK}, "top": {"top": TOP}},
    levels=LEVELS,
    edges={"shelf": SHELF, "bank": BANK, "top": TOP},
    spots={"orchard": ORCHARD, "wood": WOOD, "mothwick": MOTHWICK, "toads": TOADS, "perch": PERCH, "dark": DARK, "chair": CHAIR},
    river={"outline": banks(COURSE), "course": [p[:2] for p in COURSE]},
    pool=POOL,
    stairs=STAIRS,
    bridges=BRIDGES,
    ways=WAYS,
    shelfWays=SHELF_WAYS,
    topWays=TOP_WAYS,
    bankWays=BANK_WAYS,
    houses=HOUSES,
    shop=SHOP,
    bed=BED,
    owls=OWLS,
    people=PEOPLE,
    darkTrees=DARK_TREES,
    trees=sow(9000, 58),
    lamps=lanterns(),
)
# The part with the bog in it has a hole: its beach and its lawn are written as two halves about it.
path = os.path.join(_PLACES, "owlight.json")
with open(path, encoding="utf-8") as file:
    data = json.load(file)
for kind in ("sand", "lawn"):
    (whole,) = data["parts"]["bog"][kind].values()
    data["parts"]["bog"][kind] = {
        name: [[round(x, 2), round(z, 2)] for x, z in piece]
        for name, piece in halves([tuple(p) for p in whole], inner, TOADS[0]).items()
    }
with open(path, "w", encoding="utf-8", newline="\n") as file:
    json.dump(data, file, separators=(",", ":"))
    file.write("\n")
