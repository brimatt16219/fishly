"""
The outlines of Highlorn, the windy heights (task 5.139). See `big_shape.py`.

A mountain in five levels: the Lee by the sea, the village Stillsteps, the Cloudbrink, and the
Crown, a bowl under the summit with a tarn in it. From there the great arch goes over to the
Needle, a peak that stands alone. In the west a sea of clouds lies against its
cliffs. The camera looks from the south-east at first, so the ground climbs to the north-west.
"""

import json
import math
import os

from big_shape import _PLACES, rough, write

BOXES = {
    "lee": (-16, 31, 28, 93),
    "village": (-54, 2, 28, 31),
    "brink": (-93, -46, -54, 31),
    "step": (-54, -16, 28, 2),
    "crown": (-54, -72, 18, -16),
    "north": (-54, -93, 45, -72),
    "west": (-93, -93, -54, -46),
    "arch": (18, -72, 45, -16),
    "needle": (45, -93, 93, 2),
    "bluff": (28, 2, 93, 93),
    "gates": (-93, 31, -16, 93),
}
LEVELS = {"lee": 1.2, "village": 9.0, "brink": 17.0, "crown": 26.4, "cloud": 13.0, "tarn": 25.4, "needle": 34.0}
UPBEAT, KITEHOOK, ARCHES = (-20, -46), (52, 30), (-39.5, 60.3)

# --- The stairs: the middle of the head, how far down, half their width -----------------------
STAIRS = {
    "lee": {"x": -8, "z": 30, "half": 1.7, "long": 13},
    "village": {"x": -44, "z": 2, "half": 1.7, "long": 13},
    # Along the wall: its foot is in the west, and its head comes out on a shoulder of the Crown.
    "crown": {"x": 9, "z": -11.3, "half": 1.7, "long": 15},
}
# Hanging bridges, along which way, and how high each end is.
BRIDGES = {
    "bluff": {"x": 24.3, "z": 24, "long": 20.6, "half": 1.5, "along": "x", "from": 9.0, "to": 4.4},
    "gates": {"x": -47.95, "z": 39.5, "long": 22.4, "half": 1.5, "along": "z", "from": 9.0, "to": 9.0},
}
# From the hole in the pier down to the spit.
GATE_STAIR = {"x": -47.95, "z": 54.6, "half": 1.25, "long": 7.4, "high": 9.0, "landing": 4.0}
# The great arch runs from the south-west to the north-east, so that the usual camera looks through
# it at the open sea. Its middle, half the way over its crest, how high that is, and how high the opening.
ARCH = {"x": 42.5, "z": -44.5, "turn": 45, "half": 16.2, "wide": 2.3, "high": 39.6, "under": 33.4}
# From the Crown up to where it springs.
ARCH_STAIR = {"x": 26.6, "z": -33.5, "half": 1.7, "long": 10.6}
# The level rock between its head and the first step of the arch, where the way turns.
ARCH_LANDING = [(26.6, -36.3), (28.05, -36.3), (33.2, -31.15), (31.4, -29.4), (28, -29.6), (26.6, -30.8)]

# --- The ground ----------------------------------------------------------------------------------
KEEP = [(-8, 30, 5), (-44, 2, 5), (10, -13, 6), (14, 24, 5), (-47.95, 30, 5), (18, -33.5, 5), (-30, -14.5, 7), (-30, 2, 4), (-24, 30, 4), (7.5, 50, 4)]
_r = lambda corners, seed, by=0.7: rough(corners, seed, 4.4, by, KEEP)


def open_edge(corners, seed, by=0.6):
    """The same for a line that does not close."""
    out = _r(corners, seed, by)
    return out[: out.index(corners[-1]) + 1]


LEE_EDGE = open_edge([(14.4, 26), (15.4, 38), (12, 47), (10, 50), (5, 50), (-4, 50.4), (-12, 48), (-16, 40), (-15.4, 29)], 3, 0.5)
VILLAGE_EDGE = open_edge([(14, 0), (14, 21), (14, 27), (1, 27.4), (-1, 30), (-15, 30), (-22, 29), (-26, 30), (-30, 30), (-37, 32), (-45, 30), (-52, 30), (-54.6, 24)], 11)
BRINK_EDGE = open_edge([(14, -14), (15, -5), (9, 0), (0, 3.4), (-12, 5), (-20, 3), (-26, 2), (-34, 2), (-39, 2), (-49, 2), (-54, 5), (-53, 15), (-57, 23), (-61, 23), (-64.6, 12), (-66.4, -4), (-65.6, -20), (-63.6, -34), (-59.4, -44), (-54, -48)], 23)
# The Crown goes back over the cave, whose mouth is behind the water that falls from its lip.
CROWN = _r([(18, -38), (18, -30), (18, -22), (17, -14), (15.2, -9), (9, -9), (9, -13), (-6, -13), (-14, -11.4), (-21.6, -12), (-24.8, -13), (-24.8, -16), (-35.2, -16), (-35.2, -13), (-41, -10.6), (-50, -11.6), (-55, -16), (-53, -30), (-52, -46), (-48, -54), (-41.6, -62), (-32, -67), (-20, -69.2), (-8, -66.8), (1.4, -61.4), (8, -54.6), (14.6, -49)], 37, 0.6)
NEEDLE = [(52, -58), (56, -54), (57, -49.4), (62, -47.4), (67, -50), (66.4, -55.6), (61, -58.4), (55, -60.6)]
#: What stands in the sea: the two feet of the arch with their peaks, and the back of the mountain in two pieces.
NEEDLE_FOOT = [(46.4, -59), (56.8, -48.6), (59, -44.6), (67.4, -46), (71, -52), (66.5, -58.5), (61.5, -64), (55, -69.4), (48.8, -67)]
SHOULDER = [(18, -19), (27, -19.5), (35, -24), (38.8, -29.6), (28.2, -40.4), (23, -47), (18, -50.5)]
MASSIF_SOUTH = [(-54, -47), (-54, -69), (-50, -72), (6, -72), (9, -66), (12, -59), (0, -62), (-20, -66), (-40, -62), (-46, -52)]
MASSIF_NORTH = [(-50, -72), (6, -72), (0, -79), (-8, -85.5), (-20, -86.5), (-32, -82.5), (-42, -78)]


def oval(x, z, rx, rz, count, turn=0.0):
    return [(x + rx * math.sin((i + turn) / count * math.tau), z + rz * math.cos((i + turn) / count * math.tau)) for i in range(count)]


# Its shore goes in and out, but where the stream leaves it and where one goes over to the Upbeat.
TARN = rough(
    [(x + (x + 20) * k, z + (z + 43.4) * k) for (x, z), k in zip(oval(-20, -43.4, 25.6, 21.8, 18), (0.02, 0, 0.05, -0.05, -0.02, 0.07, 0.03, -0.05, 0.04, 0.08, 0.0, 0.06, -0.03, 0.06, 0.0, -0.05, 0.04, 0.0))],
    5, 4, 0.7, [(-30, -22, 5), (-20, -21.6, 5)],
)


def area(corners):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(corners, corners[1:] + corners[:1]))


def keyhole(outer, holes):
    """An outline with holes in it as one line: a slit goes from it to each hole and back."""
    ring = list(outer)
    for hole in holes:
        hole = list(hole) if area(hole) * area(outer) < 0 else list(hole)[::-1]
        i, j = min(((a, b) for a in range(len(ring)) for b in range(len(hole))), key=lambda ab: math.dist(ring[ab[0]], hole[ab[1]]))
        ring = ring[: i + 1] + hole[j:] + hole[: j + 1] + ring[i:]
    return ring


with open(os.path.join(_PLACES, "theUpbeat.json"), encoding="utf-8") as _file:
    ISLETS = [[(x + UPBEAT[0], z + UPBEAT[1]) for x, z in one] for one in json.load(_file)["land"].values()]
# The clouds: from the cliffs out to where they thin out over the water, in two pieces that lie flush,
# and where a line can be thrown on them: right under the rock nobody would see the float.
CLOUD_WEST = [(-54, 27), (-57.4, 24), (-61.6, 24), (-65.4, 12), (-67.4, -4), (-66.6, -20), (-64.6, -34), (-60.4, -45), (-59, -46), (-76, -46), (-83, -31), (-88, -13), (-87.6, 4), (-82, 20), (-72, 31), (-60, 31)]
CLOUD_NORTH = [(-76, -46), (-59, -46), (-54, -49), (-54, -69), (-64, -61), (-70.6, -53.8)]
CLOUD_WATER = [(-66.4, 17.6), (-67.8, 12), (-69.6, -4), (-68.8, -20), (-66.8, -34), (-64.6, -42), (-67, -42), (-72.4, -31), (-77.4, -15), (-79, -4), (-77.4, 6), (-73, 16), (-69, 20)]

# Down at the village they are thin too, or they would stand over it like a wall.
RIM = [*CLOUD_WEST[9:], CLOUD_WEST[0]]
RIM_NORTH = [CLOUD_NORTH[0], *CLOUD_NORTH[:2:-1]]


def to_line(line, x, z):
    """How far a spot is from a line."""
    least = 1e9
    for (ax, az), (bx, bz) in zip(line, line[1:]):
        dx, dz = bx - ax, bz - az
        t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
        least = min(least, math.hypot(x - ax - dx * t, z - az - dz * t))
    return least


def cloud_height(x, z):
    """The clouds lie level under the cliff, and slope away to nothing over the water."""
    share = min(1, to_line([*reversed(RIM_NORTH), *RIM[1:]], x, z) / 11)
    return LEVELS["cloud"] * share * share * (3 - 2 * share)


def within(corners, x, z):
    odd = False
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        if (az > z) != (bz > z) and x < (bx - ax) * (z - az) / (bz - az) + ax:
            odd = not odd
    return odd


def cloud_heads():
    """Where the round heads of the clouds lie: wide and close under the cliff, small at the rim, and a few loose ones on the sea."""
    out = []
    for i in range(1, 2600):
        x, z = -97 + (i * 0.7548776662 % 1) * 46, -74 + (i * 0.5698402909 % 1) * 112
        over = within(CLOUD_WEST, x, z) or within(CLOUD_NORTH, x, z)
        rim = to_line([*reversed(RIM_NORTH), *RIM[1:]], x, z)
        if not over and (rim > 9 or math.hypot(x, z) > 97 or math.hypot(x, z) < 86 or i % 3):
            continue
        size = (0.62 + 0.72 * min(1, rim / 12)) * (0.86 + 0.3 * (i * 0.381 % 1)) if over else 0.5 - rim * 0.028
        apart = 2.2 if over else 6.4
        if any(math.hypot(x - a, z - b) < (size + c) * apart / 1.35 for a, _, b, _, _, c in out):
            continue
        y = cloud_height(x, z) + 0.05 if over else -0.12
        out.append([round(x, 2), round(y, 2), round(z, 2), i * 47 % 360, i % 3, round(size, 2)])
    return out


# One stream through all of it: out of the tarn, and a basin under each fall.
STREAMS = {
    "crown": [(-31.4, -23.4), (-28.6, -23.4), (-28.7, -15), (-31.3, -15)],
    "brink": [(-33.2, -10.6), (-31.8, -12), (-28.2, -12), (-26.8, -10.6), (-26.6, -7.8), (-28, -5.6), (-28.7, -4), (-28.7, 2.2), (-31.3, 2.2), (-31.3, -4), (-32, -5.6), (-33.4, -7.8)],
    "village": [(-33.4, 6), (-31.8, 3.4), (-28.2, 3.4), (-26.6, 6), (-26.8, 9), (-28.4, 11), (-27.6, 15), (-24.7, 20), (-24.7, 30.2), (-27.3, 30.2), (-27.3, 20.8), (-30.2, 15.6), (-31.4, 11), (-33.2, 9)],
}
#: Water that falls: where, how far its lip stands out, and from where to where it falls.
FALLS = [
    {"x": -30, "z": -13, "out": 0.6, "from": 25.3, "to": 16.6, "width": 2.6},
    {"x": -30, "z": 2, "out": 1.8, "from": 16.6, "to": 8.6, "width": 2.6},
    {"x": -26, "z": 30, "out": 1.6, "from": 8.6, "to": 0, "width": 2.6},
    # Two from the lip of the great arch and one from under it, turned as the arch is.
    {"x": 40.4, "z": -35.6, "out": 2.4, "from": 36.2, "to": 0, "width": 3.0, "turn": 45},
    {"x": 42.3, "z": -37.3, "out": 3.0, "from": 37.0, "to": 0, "width": 3.4, "turn": 45},
    {"x": 51.3, "z": -46.2, "out": 3.0, "from": 36.9, "to": 0, "width": 2.6, "turn": 45},
    {"x": 45.4, "z": -47.4, "out": 0.4, "from": 33.2, "to": 0, "width": 1.6, "turn": 45},
]
SLABS = [(-30, -18.6), (-30, -1), (-26, 24.4)]

# The crests of the mountain: the line each runs along, with how high it is over the sea there.
CRESTS = {
    # Round the back of the tarn, with the summit above all the rest.
    "massif": [(-56, -52, 31), (-52, -61, 40), (-46, -68.6, 47), (-38, -74.6, 60), (-29, -76.6, 73), (-20, -77, 62), (-12, -77, 52), (-4, -74.6, 46), (3, -67.6, 35)],
    # What the arch springs from.
    "shoulder": [(20.6, -47, 34), (22, -42, 43), (25, -38, 38.5), (31, -32.6, 33.6)],
    "needle": [(50.8, -63, 38), (55.4, -64, 47), (60, -61.8, 55), (65, -57.4, 43)],
}
SPOTS = {"upbeat": UPBEAT, "kitehook": KITEHOOK, "arches": ARCHES, "square": (-12, 14), "shrine": (-59, -8), "needle": (61, -53)}

WAYS = {
    "landing": [(7.5, 56), (7.5, 48), (2, 46), (-8, 45), (-8, 28), (-10, 23.6)],
    "village": [(12, 24), (0, 23.4), (-12, 23.6), (-26, 24.4), (-38, 24.6), (-44, 21), (-44, 0), (-46, -4)],
    "lane": [(-10, 23.6), (-11, 14), (-20, 9), (-24, 16), (-24, 23)],
    "gates": [(-44, 23), (-47.9, 26), (-47.9, 32)],
    "brink": [(-59.6, 18), (-60, 6), (-60, -6), (-59.6, -20), (-58, -32)],
    "step": [(-60, -2), (-52, -5), (-44, -4), (-30, -1), (-18, -4), (-8, -7), (-6, -11)],
    "cave": [(-24, -4), (-24.2, -9), (-26.4, -12.8), (-30, -14)],
    "crown": [(9, -11.3), (11.8, -11.8), (11.4, -17), (0, -17.6), (-20, -17.4), (-30, -18.6), (-44, -18), (-50, -26), (-50, -40)],
    "upbeat": [(-20, -17.4), (-20, -24)],
    "arch": [(10.8, -17), (12, -26), (13.6, -33.5), (29, -33.5)],
    "crest": [(31, -33), (54, -56), (61, -53)],
}

if __name__ == "__main__":
    village = [*VILLAGE_EDGE, (-52, 0)]
    brink = [*BRINK_EDGE, (-52, -48), (-52, -16), (-49, -13), (-41, -12), (-33.6, -14), (-33.6, -17), (-26.4, -17), (-26.4, -14), (-22, -13), (-14, -12.6), (-6, -14)]
    write(
        "highlorn",
        BOXES,
        {"lee": {"lee": LEE_EDGE}, "village": {"village": village}, "brink": {"brink": brink}, "crown": {"crown": CROWN}},
        levels=LEVELS,
        lee=LEE_EDGE,
        village=VILLAGE_EDGE,
        brink=BRINK_EDGE,
        brinkGround=brink,
        crown=CROWN,
        crownLand=keyhole(CROWN, [TARN]),
        tarnWater=keyhole(TARN, ISLETS),
        needle=NEEDLE,
        needleFoot=NEEDLE_FOOT,
        tarn=TARN,
        shoulder=SHOULDER,
        massif={"south": MASSIF_SOUTH, "north": MASSIF_NORTH},
        clouds={"west": CLOUD_WEST, "north": CLOUD_NORTH},
        cloudWater=CLOUD_WATER,
        cloudHeads=cloud_heads(),
        streams=STREAMS,
        falls=FALLS,
        slabs=SLABS,
        crests=CRESTS,
        spots=SPOTS,
        stairs=STAIRS,
        gateStair=GATE_STAIR,
        archStair=ARCH_STAIR,
        archLanding=ARCH_LANDING,
        bridges=BRIDGES,
        arch=ARCH,
        ways=WAYS,
    )
