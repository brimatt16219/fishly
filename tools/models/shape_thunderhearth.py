"""
The outlines of Thunderhearth, the island of fire and lightning (task 5.142). See `big_shape.py`.

A mountain stands in its north-west, with broad feet that one climbs in four steps. Lava falls from a
notch in its crater into a lake in the middle of the island, and from there a river runs south-east
through a gorge and parts in two: one arm sets behind Slagwater Cut, and the other carries rafts to
the sea. x is east and z is south, and the first camera looks from the south-east, up the river.
"""

import math

from big_shape import rough, write

LEVELS = {
    "sand": 0.5, "ash": 1.1, "lava": 0.8, "lower": 2.3, "garden": 3.2, "dune": 3.4, "bench": 4.6, "shoulder": 8.8,
    "ridge": 13.0, "brow": 17.2, "copper": 5.0, "rod": 9.0, "pipes": 4.6, "stops": 8.2, "keys": 11.8,
}
BOXES = {
    "south": [-44, 40, 40, 108],
    "middle": [-22, -30, 40, 40],
    "cut": [40, 8, 108, 108],
    "glass": [40, -30, 108, 8],
    "copper": [22, -108, 108, -30],
    "pipes": [-22, -108, 22, -30],
    "flint": [-66, -66, -22, 40],
    "back": [-108, -108, -22, -66],
    "garden": [-108, -66, -66, 40],
    "arches": [-108, 40, -44, 108],
}
#: The middle of the mountain, and its cone: how high, how far out, and how deep the ridges on it are.
PEAK = (-32.0, -34.0)
#: Where the great rod stands, and the great splash of glass.
MAST = (65.6, -69)
SPLASH = (71, -17.4)
CONE = [(0.6, 41.0, 0.6), (4.6, 38.2, 0.7), (8.8, 33.8, 0.9), (13.0, 29.6, 1.0), (17.2, 26.0, 1.2), (24, 21.6, 1.5), (34, 17.2, 1.7), (46, 13.4, 1.6), (58, 10.6, 1.2), (68, 8.8, 0.8), (74, 7.9, 0.4)]
#: Where the old places lie now.
SPOTS = {"slagwater-cut": (62, 60), "glasswrack": (81, 4), "cinderbloom-beds": (-76, 21), "copperwood": (47, -62)}

#: `turn`: which way it goes down, in degrees from +z over +x. x and z are the middle of its head.
STAIRS = {
    "bench": {"x": -30, "z": 21.6, "half": 2.2, "long": 6.4, "from": 4.6, "to": 1.1, "turn": 0},
    "shoulder": {"x": -75.4, "z": -24, "half": 2.2, "long": 7.6, "from": 8.8, "to": 4.6, "turn": -90},
    "ridge": {"x": -34, "z": 4.6, "half": 2.2, "long": 7.6, "from": 13.0, "to": 8.8, "turn": 0},
    "brow": {"x": -63.6, "z": -30, "half": 2.2, "long": 7.6, "from": 17.2, "to": 13.0, "turn": -90},
    "garden": {"x": -72, "z": 37.6, "half": 2.2, "long": 3.2, "from": 3.2, "to": 2.3, "turn": 0},
    "lower": {"x": -52, "z": 46, "half": 2.2, "long": 3.4, "from": 2.3, "to": 1.1, "turn": 90},
    "west": {"x": 3.4, "z": 58, "half": 2.2, "long": 6.4, "from": 4.6, "to": 1.1, "turn": -90},
    "east": {"x": 57, "z": 13, "half": 2.2, "long": 6.4, "from": 4.6, "to": 1.1, "turn": 90},
    "wedge": {"x": 32.2, "z": 73.6, "half": 1.9, "long": 6.4, "from": 4.6, "to": 1.1, "turn": 0},
    "copper": {"x": 52, "z": -43.4, "half": 2.2, "long": 6.8, "from": 5.0, "to": 1.1, "turn": 0},
    "rod": {"x": 58, "z": -65, "half": 2.2, "long": 7.0, "from": 9.0, "to": 5.0, "turn": 0},
    "pipes": {"x": 2, "z": -68, "half": 2.2, "long": 6.4, "from": 4.6, "to": 1.1, "turn": 0},
    "stops": {"x": 12.6, "z": -82, "half": 2.0, "long": 6.4, "from": 8.2, "to": 4.6, "turn": 90},
    "keys": {"x": -5.6, "z": -87, "half": 2.0, "long": 6.4, "from": 11.8, "to": 8.2, "turn": -90},
    "dune": {"x": 60, "z": -14, "half": 2.2, "long": 4.6, "from": 3.4, "to": 1.1, "turn": -90},
}
BRIDGES = {
    "upper": {"from": (21.6, 27), "to": (32.2, 27), "half": 1.8, "high": 4.6},
    "lower": {"from": (19.6, 62), "to": (30.2, 62), "half": 1.8, "high": 4.6},
}

LAKE = {"x": 6, "z": 4, "r": 13.5}
#: The middle of the river from the lake to where it parts, and of its two arms.
RIVER = [(14, 12.5), (20, 18), (27, 27), (29.4, 35)]
SETS = [(29.4, 35), (33.4, 43), (38.6, 51), (42, 56)]
RAFTS = [(29.4, 35), (26.4, 44), (25, 53), (24.9, 62), (24.6, 72), (23.4, 82), (23, 93)]


def offset(line, by):
    """A line beside a line, to its left as one goes along it if `by` is above 0."""
    out = []
    for i, (x, z) in enumerate(line):
        (ax, az), (bx, bz) = line[max(0, i - 1)], line[min(len(line) - 1, i + 1)]
        long = math.hypot(bx - ax, bz - az)
        out.append((x + (bz - az) / long * by, z - (bx - ax) / long * by))
    return out


def oval(x, z, rx, rz, count, phase=0.0):
    return [(x + rx * math.sin(phase + i / count * math.tau), z + rz * math.cos(phase + i / count * math.tau)) for i in range(count)]


HALF = 3.4
#: Going down the river, x to the left is its north-east bank.
NE_BANK = [*offset(RIVER, HALF), *offset(SETS, HALF)[1:]]
SW_BANK = [*offset(RIVER, -HALF)[:-1], *offset(RAFTS, -HALF)]
WEDGE_W, WEDGE_E = offset(RAFTS, HALF)[2:], offset(SETS, -HALF)[2:]


def shore_of_lake():
    """The lake from its mouth round by the west to the mouth again: from the south-west bank to the north-east one."""
    a0 = math.atan2(SW_BANK[0][0] - LAKE["x"], SW_BANK[0][1] - LAKE["z"])
    a1 = math.atan2(NE_BANK[0][0] - LAKE["x"], NE_BANK[0][1] - LAKE["z"]) - math.tau
    n = 26
    out = []
    for i in range(1, n):
        a = a0 + (a1 - a0) * i / n
        r = LAKE["r"] + 1.1 * math.sin(a * 3 + 1) + 0.6 * math.sin(a * 7)
        out.append((LAKE["x"] + r * math.sin(a), LAKE["z"] + r * math.cos(a)))
    return out


SHORE = shore_of_lake()
LAVA = {
    "lake": [*SW_BANK[:4], (29.4, 35.4), *NE_BANK[:4][::-1], *SHORE[::-1]],
    "sets": [SW_BANK[3], (29.4, 38.5), *offset(SETS, -HALF)[2:], *offset(SETS, HALF)[::-1][:-1], NE_BANK[3]],
    "rafts": [*SW_BANK[3:], *WEDGE_W[::-1], (29.4, 38.5)],
}


def cut(x, z, by=0.0):
    """A spot of Slagwater Cut, which lies turned by 45 degrees."""
    cx, cz = SPOTS["slagwater-cut"]
    s = math.sqrt(0.5)
    return (cx + (x + z) * s, cz + (z - x) * s)


#: The coast goes round behind the Cut, whose own rock is the shore there.
BEHIND = [cut(-26, 1), cut(-25, -9), cut(-18, -15.6), cut(-9, -18.8), cut(1, -19.6), cut(11, -18.2), cut(20.6, -13.4), cut(26.8, -5.4), cut(27, 1)]
KEEP = [(0, 92, 14), (23, 90, 12), *[(x, z, 7) for x, z in BEHIND], (101, 4, 6), (-101, 20, 6), (87, -62, 6)]
SAND = rough(
    [(-20, 91), (-8, 93), (4, 93), (15, 92), (28, 91.6), (38, 89), *BEHIND, (90, 37), (96, 27), (100, 15), (102, 2), (101.4, -10), (98, -22), (91, -32), (82, -38), (78, -45), (83, -53), (87, -62), (82, -73), (72, -82), (58, -90), (42, -96), (24, -98), (8, -100), (-10, -100), (-26, -97), (-42, -95), (-56, -91), (-69, -84), (-81, -73), (-91, -60), (-98, -44), (-101, -28), (-102, -10), (-102.6, 6), (-102, 22), (-98, 38), (-91, 52), (-83, 62), (-74, 70), (-62, 77), (-48, 83), (-34, 88)],
    51, 5, 1.0, KEEP,
)
#: The ash plain, open towards the sea where the rafts go out. The wedge between the two arms is ground of its own.
WEST = [(-4, 86), (6, 86), (14, 85.6), *SW_BANK[::-1][1:], *SHORE, *NE_BANK]
EAST = [cut(-2, -18.4), cut(4, -18.6), cut(12, -17), cut(21, -12), cut(27, -3.6), (88, 33), (92, 23), (93.4, 12), (91, 2), (90, -10), (88, -21), (82, -29), (73, -34), (70, -42), (76, -50), (80, -60), (76, -70), (66, -79), (52, -86), (38, -91), (22, -94), (6, -95.6), (-10, -96), (-26, -92), (-42, -90), (-54, -86), (-66, -79), (-77, -69), (-86, -57), (-93, -42), (-96, -27), (-97, -10), (-97, 5), (-96, 20), (-92, 34), (-85, 46), (-74, 54), (-62, 59), (-52, 64), (-44, 71), (-34, 78), (-20, 83)]
ASH = rough([*WEST, *EAST], 52, 5, 0.7, [*KEEP, *[(x, z, 5) for x, z in (*SW_BANK, *SHORE, *NE_BANK)]])
WEDGE = [*WEDGE_W[:-1], (29.6, 86), (36, 84.6), cut(-24.6, -1), cut(-23.6, -9), cut(-17, -14.4), WEDGE_E[1], WEDGE_E[0], (31.4, 43)]


def round_peak(points):
    """Ground on the flank of the mountain: spots by their direction, from +z over +x, and how far out. Its inner side lies in the rock."""
    at = lambda a, r: (PEAK[0] + r * math.sin(math.radians(a)), PEAK[1] + r * math.cos(math.radians(a)))
    first, last = points[0][0], points[-1][0]
    return [*(at(a, r) for a, r in points), *(at(last + (first - last) * i / 6, 15) for i in range(7))]


BROW = rough(round_peak([(-106, 27.4), (-97, 31.6), (-84, 32.2), (-66, 33.6), (-44, 33.8), (-20, 33.6), (2, 34), (18, 33.4), (28, 28)]), 61, 4, 0.5, [(-63.6, -30, 5), (*PEAK, 24)])
RIDGE = rough(round_peak([(-122, 31), (-112, 40), (-98, 44.6), (-85, 46), (-72, 42.6), (-50, 39.4), (-26, 38.8), (-4, 38.8), (10, 38.6), (23, 37.4), (31, 31)]), 62, 4, 0.5, [(-34, 4.6, 5), (*PEAK, 27)])
SHOULDER = rough(round_peak([(-136, 35), (-126, 41), (-110, 44.4), (-96, 43.8), (-76, 45), (-55, 45.4), (-30, 47), (-14, 50), (-2, 51.4), (9, 50), (20, 45.6), (29, 42), (34, 35)]), 63, 5, 0.6, [(-75.4, -24, 5), (*PEAK, 31)])
BENCH = rough(round_peak([(-140, 39), (-128, 47), (-112, 55), (-96, 58.4), (-78, 58), (-62, 55), (-46, 52.6), (-30, 53.6), (-12, 56), (2, 55.8), (15, 55), (26, 50), (33, 43), (36, 38)]), 64, 5, 0.6, [(-30, 21.6, 5), (*PEAK, 34)])
#: The other flank, north of the lake.
STEP = rough(round_peak([(60, 38), (66, 47), (80, 52), (96, 51), (110, 47), (120, 39)]), 65, 5, 0.6, [(*PEAK, 35)])
G1 = [NE_BANK[1], (23.4, 11.6), (31, 5.4), (43, 4.6), (52, 6), (57, 9), (57, 17), (62, 23), (66, 28), cut(20, -14.6), cut(10.6, -18.4), cut(1.4, -20), cut(-6.4, -19.4), NE_BANK[5], NE_BANK[4], NE_BANK[3], NE_BANK[2]]
G2 = [SW_BANK[2], SW_BANK[3], SW_BANK[4], SW_BANK[5], SW_BANK[6], SW_BANK[7], (16, 77), (8, 74), (3.4, 66), (3.4, 51), (2, 42), (3.4, 32), (8, 25.6), (13.4, 22.6), (17.0, 21.4)]
G3 = [(29.8, 47.4), (33, 50), (35.4, 54), (35.8, 61), (36.4, 67), (36.4, 73.6), (28.4, 73.6), WEDGE_W[2], WEDGE_W[1], WEDGE_W[0]]
GARDEN = rough([(-89, 8.6), (-76, 7.4), (-65, 10), (-60.4, 20), (-61.6, 32), (-66, 37.6), (-78, 37.6), (-87, 33.6), (-91, 22)], 66, 5, 0.5, [(-72, 37.6, 5)])
LOWER = rough([(-86, 41), (-80, 33), (-62, 28), (-54, 31), (-52, 42), (-52, 50), (-58, 52), (-70, 50.6), (-80, 47)], 67, 5, 0.5, [(-52, 46, 5), (-72, 40, 6)])
DUNE = rough([(60, -19), (66, -26), (75, -27), (80, -22), (77, -16.6), (72, -9), (66, -5.4), (60, -8.4)], 68, 5, 0.5, [(60, -14, 5)])
COPPER = rough([(27, -86), (25.4, -74), (27, -60), (33, -50), (43, -44), (52, -43.4), (60, -43.4), (69, -45.6), (74, -53), (77, -62), (73, -70), (64, -78), (51, -85), (38, -89)], 69, 5, 0.5, [(52, -43.4, 5)])
ROD = rough([(54, -65), (62, -65), (69, -63), (72.4, -67), (67, -73), (58, -78), (52, -78), (50.6, -70)], 70, 5, 0.4, [(58, -65, 6)])
PIPES = rough([(-24, -88), (-22, -76), (-12, -69.4), (-2, -68), (8, -68), (17, -72), (21, -82), (20.4, -91), (8, -94), (-8, -94), (-18, -92)], 71, 5, 0.4, [(2, -68, 5)])
STOPS = rough([(-15.6, -91), (-15.6, -80), (-6, -76.4), (6, -76.4), (12.6, -78.6), (12.6, -86), (11, -91.6), (-4, -92.6)], 72, 5, 0.3, [(12.6, -82, 5)])
KEYS = rough([(-5.6, -90.4), (-5.6, -84), (0, -81.4), (6, -83), (7.4, -88), (4, -91)], 73, 5, 0.3, [(-5.6, -87, 5)])
#: Each kind of high ground: how high, on what it lies, and its outline. The highest come first.
HIGH = {
    "brow": ("brow", "ridge", BROW),
    "ridge": ("ridge", "shoulder", RIDGE),
    "shoulder": ("shoulder", "bench", SHOULDER),
    "bench": ("bench", "ash", BENCH),
    "step": ("bench", "ash", STEP),
    "gorge-east": ("bench", "ash", G1),
    "gorge-west": ("bench", "ash", G2),
    "gorge-wedge": ("bench", "ash", G3),
    "keys": ("keys", "stops", KEYS),
    "stops": ("stops", "pipes", STOPS),
    "pipes": ("pipes", "ash", PIPES),
    "rod": ("rod", "copper", ROD),
    "copper": ("copper", "ash", COPPER),
    "garden": ("garden", "lower", GARDEN),
    "dune": ("dune", "ash", DUNE),
    "lower": ("lower", "ash", LOWER),
}


def inside(corners, x, z):
    within = False
    for (xi, zi), (xj, zj) in zip(corners, corners[-1:] + corners[:-1]):
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
    return within


def ridges(a, y):
    """How the flank of the cone goes in and out, by the direction in radians: eight ribs that lean a little as they climb."""
    lean = y * 0.006
    return 0.6 * math.sin(8 * (a + lean) + 0.7) + 0.4 * math.sin(5 * a - lean * 2 + 2.1)


def cone_at(a, y):
    for (y0, r0, d0), (y1, r1, d1) in zip(CONE, CONE[1:]):
        if y <= y1:
            t = max(0.0, (y - y0) / (y1 - y0))
            return r0 + (r1 - r0) * t + (d0 + (d1 - d0) * t) * ridges(a, y)
    return CONE[-1][1]


def dice(x, z, k=0):
    """The same number from 0 to 1 for the same spot, as in `near_kit.py`, which needs Blender."""
    s = math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453
    return s - math.floor(s)


#: Where the lava comes over the rim, in degrees from +z over +x, and how the run of it wanders on its way down.
NOTCH = 45.0
SIDES = 72
RISES = (0.6, 2.6, 4.6, 6.7, 8.8, 11, 13, 15, 17.2, 20, 24, 29, 34, 40, 46, 52, 58, 63, 68, 71.5, 74)


def drift(y):
    return 5.5 * math.sin(y * 0.085) * min(1, y / 14) * (1 - y / 100)


def on_cone(i, y, lift=0.0):
    """One corner of the mountain: a spot in its own round, so that a run of lava can lie on the same corners."""
    turn = (i % SIDES) / SIDES * 360
    a = math.radians(turn + drift(y))
    far = abs((turn - NOTCH + 180) % 360 - 180)
    r = cone_at(a, y)
    # A bed for the lava, between two banks that it built itself.
    r += -1.1 if far < 6 else 0.9 if far < 16 else (dice(i % SIDES, y, 5) - 0.5) * min(1.5, r * 0.07)
    high = y - (8.0 * max(0.0, 1 - far / 24) * max(0.0, (y - 60) / 14))
    return ((r + lift) * math.sin(a), high, (r + lift) * math.cos(a))


def run_of_lava():
    """Where the lava lies on the mountain, from the notch down to the lake: a left, a middle and a right spot for each height."""
    middle = round(NOTCH / 360 * SIDES)
    return [[on_cone(middle + side, y, 0.55) for side in (-1, 0, 1)] for y in reversed(RISES[:-1])]


def foot_of_cone():
    """Where the rock of the cone comes out of whatever ground lies there, for the wall that stops a player."""
    out = []
    for i in range(120):
        a = i / 120 * math.tau
        r = 44.0
        while r > 16:
            x, z = PEAK[0] + r * math.sin(a), PEAK[1] + r * math.cos(a)
            on = next((LEVELS[level] for level, _, line in HIGH.values() if inside(line, x, z)), LEVELS["ash"])
            if r <= cone_at(a, on) + 0.35:
                break
            r -= 0.1
        out.append((x, z))
    return out


#: Six great copper trees, each with the pool before it, which lies 4.7 m to the south.
TREES = [(70, -57.6, 71), (37.6, -59.6, 163), (31.6, -73.4, 255), (41, -84.4, 357), (47.4, -79, 89), (62.4, -52.6, 181)]


def pools_of_trees():
    out = []
    for i, (x, z, turn) in enumerate(TREES):
        wide = [3.0, 2.9, 3.05, 3.2, 3.3, 3.1, 3.25, 3.3, 3.2, 2.95]
        around = [(x + wide[(k + i) % 10] * math.sin(k / 10 * math.tau), z + 4.7 + wide[(k + i * 3) % 10] * 0.94 * math.cos(k / 10 * math.tau)) for k in range(10)]
        out.append({"x": x, "z": z, "turn": turn, "pool": around})
    return out


WAYS = {
    "south": [(-4, 92), (-5, 82), (-8, 72), (-12.4, 67)],
    "up": [(-18.4, 56.2), (-20, 50), (-28, 38), (-30, 28), (-30, 21.6), (-31, 15)],
    "bench": [(-31, 15), (-48, 13), (-64, 4), (-78, -9), (-85.4, -24), (-78, -24)],
    "shoulder": [(-75, -24), (-72, -12), (-60, 2), (-46, 9.6), (-34, 13.6), (-34, 8)],
    "ridge": [(-34, 4.6), (-44, 2), (-58, -8), (-68, -20), (-74, -30), (-68, -30)],
    "brow": [(-63.6, -30), (-61, -20), (-52, -9), (-38, -3), (-26, -2.6)],
    "square": [(-11.2, 60.4), (-4, 58), (3.4, 58)],
    "gorge": [(3.4, 58), (11, 60), (19.6, 62)],
    "high": [(11, 60), (11, 44), (14, 32), (21.6, 27)],
    "wedge": [(30.2, 62), (32.4, 66), (32.2, 73.6), (32.2, 80), (36, 83), cut(-22, 3)],
    "east": [(32.2, 27), (42, 22), (50, 13), (57, 13), (66, 13)],
    "cut": [(66, 13), (76, 20), (81, 32), cut(24, 3)],
    "glass": [(66, 13), (76, 14.6), (88, 13.6), (96, 9), (101, 4)],
    "wood": [(66, 13), (65, 3), (58, -4), (52, -8), (51, -14), (60, -14), (66, -13), (71, -10)],
    "copper": [(51, -14), (52, -26), (52, -36), (52, -43.4), (52, -50), (56, -55), (58, -58), (58, -65), (61, -67)],
    "wood-west": [(52, -50), (48, -55), (44, -60), (38.5, -66), (37, -74)],
    "bay": [(52, -36), (62, -36.6), (74, -38), (79, -44), (82, -56), (85, -62)],
    "north": [(51, -14), (38, -12), (27, -22), (24, -38), (18, -52), (8, -60), (2, -61), (2, -68), (2, -72)],
    "pipes": [(2, -72), (12, -73), (19, -76), (19, -82), (12.6, -82), (8, -80), (-2, -80), (-10, -82), (-12.4, -87), (-5.6, -87), (0, -87)],
    "back": [(2, -61), (-10, -66), (-26, -83), (-44, -84), (-62, -75), (-76, -62), (-86, -46), (-93, -26), (-94, -6), (-93, 8), (-94, 26), (-88, 40), (-76, 51)],
    "west-jetty": [(-94, 20), (-101, 20)],
    "beach": [(-76, 51), (-66, 58), (-54, 62), (-40, 62), (-26, 62), (-22.8, 62)],
    "garden": [(-46, 46), (-52, 46), (-60, 44), (-72, 43), (-72, 37.6), (-74.4, 32)],
    "lower": [(-26, 62), (-36, 52), (-46, 46)],
    "lake": [(-20, 50), (-14, 36), (-11, 20), (-6, 20.6), (2, 21)],
}

if __name__ == "__main__":
    write(
        "thunderhearth",
        BOXES,
        {"sand": {"coast": SAND}, "ash": {"plain": ASH, "wedge": WEDGE}, **{key: {key: corners} for key, (_, _, corners) in HIGH.items()}},
        levels=LEVELS,
        sand=SAND,
        ash=ASH,
        wedge=WEDGE,
        high={key: {"level": level, "on": on, "line": corners} for key, (level, on, corners) in HIGH.items()},
        peak=PEAK,
        cone=CONE,
        foot=foot_of_cone(),
        spots=SPOTS,
        stairs=STAIRS,
        bridges=BRIDGES,
        mast=MAST,
        splash=SPLASH,
        lake=LAKE,
        lava=LAVA,
        run=[[[round(n, 2) for n in spot] for spot in row] for row in run_of_lava()],
        rafts=RAFTS,
        trees=pools_of_trees(),
        ways=WAYS,
    )
