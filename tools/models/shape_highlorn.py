"""
The outlines of Highlorn, the windy heights (task 5.139). See `big_shape.py`.

A mountain in five levels: the Lee by the sea, the village Stillsteps, the Cloudbrink, and the
Crown, a bowl among the peaks with a tarn in it. From there the great arch goes over to the
Needle, a peak that stands alone. In the west and the north a sea of clouds lies against its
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
    "north": (-93, -93, 45, -72),
    "west": (-93, -72, -54, -46),
    "arch": (18, -72, 45, -16),
    "needle": (45, -93, 93, 2),
    "bluff": (28, 2, 93, 93),
    "gates": (-93, 31, -16, 93),
}
LEVELS = {"lee": 1.2, "village": 9.0, "brink": 17.0, "crown": 26.4, "cloud": 13.0, "tarn": 25.4}
UPBEAT, KITEHOOK, ARCHES = (-20, -46), (52, 30), (-40, 62)

# --- The stairs: the middle of the head, how far down, half their width -----------------------
STAIRS = {
    "lee": {"x": -8, "z": 30, "half": 1.7, "long": 13},
    "village": {"x": -44, "z": 2, "half": 1.7, "long": 13},
    # Along the wall: its foot is in the west, and its head joins the Crown over a landing.
    "crown": {"x": 9, "z": -11.3, "half": 1.7, "long": 15, "landing": 3.6},
}
# Hanging bridges, along which way, and how high each end is.
BRIDGES = {
    "bluff": {"x": 24.3, "z": 24, "long": 20.6, "half": 1.5, "along": "x", "from": 9.0, "to": 4.4},
    "gates": {"x": -48.45, "z": 41.2, "long": 22.4, "half": 1.5, "along": "z", "from": 9.0, "to": 9.0},
}
# From the hole in the pier down to the spit.
GATE_STAIR = {"x": -48.45, "z": 56.3, "half": 1.25, "long": 7.4, "high": 9.0, "landing": 4.0}
ARCH = {"x": 32, "z": -34, "long": 30, "half": 2.4}

# --- The ground ----------------------------------------------------------------------------------
KEEP = [(-8, 30, 5), (-44, 2, 5), (10, -13, 6), (14, 24, 5), (-48.45, 30, 5), (18, -34, 6), (46, -34, 6), (-30, -14.5, 7), (-30, 2, 4), (-24, 30, 4), (7.5, 50, 4)]
_r = lambda corners, seed, by=0.7: rough(corners, seed, 4.4, by, KEEP)


def open_edge(corners, seed, by=0.6):
    """The same for a line that does not close."""
    out = _r(corners, seed, by)
    return out[: out.index(corners[-1]) + 1]


LEE_EDGE = open_edge([(14.4, 26), (15.4, 38), (12, 47), (10, 50), (5, 50), (-4, 50.4), (-12, 48), (-16, 40), (-15.4, 29)], 3, 0.5)
VILLAGE_EDGE = open_edge([(14, 0), (14, 21), (14, 27), (1, 27.4), (-1, 30), (-15, 30), (-22, 29), (-26, 30), (-30, 30), (-37, 32), (-45, 30), (-52, 30), (-54.6, 24)], 11)
BRINK_EDGE = open_edge([(14, -14), (15, -5), (9, 0), (0, 3.4), (-12, 5), (-20, 3), (-26, 2), (-34, 2), (-39, 2), (-49, 2), (-54, 5), (-53, 15), (-57, 23), (-62, 23), (-67, 12), (-69, -4), (-68, -20), (-65, -34), (-60, -44), (-54, -48)], 23)
# The Crown goes back over the cave, whose mouth is behind the water that falls from its lip.
CROWN = _r([(18, -38), (18, -30), (18, -22), (15, -13), (12.6, -13), (-6, -13), (-14, -11.4), (-22, -12), (-26.6, -13), (-26.6, -16), (-33.4, -16), (-33.4, -13), (-41, -10.6), (-50, -11.6), (-55, -16), (-53, -30), (-54, -46), (-50, -58), (-41, -67), (-24, -71), (-6, -71), (6, -68), (15, -60), (18, -48)], 37, 0.6)
NEEDLE = [(45, -39), (45, -29), (49, -23), (58, -21.4), (65, -26), (66, -36), (59, -43), (50, -43)]
NEEDLE_FOOT = [(43.6, -42), (43.6, -27), (49, -18), (61, -16.4), (71, -23), (75, -38), (71, -53), (60, -61), (49, -56)]


def oval(x, z, rx, rz, count, turn=0.0):
    return [(x + rx * math.sin((i + turn) / count * math.tau), z + rz * math.cos((i + turn) / count * math.tau)) for i in range(count)]


TARN = rough(oval(-20, -43.4, 25.6, 21.8, 18), 5, 5, 0.5, [(-30, -22, 5), (-20, -21.6, 5)])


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
# The clouds: from the cliffs out, in two pieces that lie flush.
CLOUD_WEST = [(-54, 26), (-57.4, 24), (-62.6, 24), (-67.8, 12), (-70, -4), (-69, -20), (-66, -34), (-61, -45), (-60, -46), (-79, -46), (-84, -34), (-88, -14), (-87, 4), (-81, 19), (-70, 28)]
CLOUD_NORTH = [(-79, -46), (-60, -46), (-54, -49), (-51, -59), (-41.6, -68.2), (-24, -72.2), (-6, -72.2), (6.4, -69.2), (16, -61), (19, -52), (22, -58), (23, -70), (18, -81), (4, -87), (-20, -88), (-42, -80), (-58, -69), (-71, -56)]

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
    {"x": 25.6, "z": -30.2, "out": 3.4, "from": 24.7, "to": 0, "width": 3.2},
    {"x": 38.6, "z": -30.2, "out": 3.4, "from": 24.7, "to": 0, "width": 2.2},
]
SLABS = [(-30, -18.6), (-30, -1), (-26, 24.4)]

# Peaks: where, how far across and how high over the sea.
PEAKS = [
    (15, -64, 14, 62, 1), (3, -76, 10, 41, 2), (-46, -70, 9.5, 45, 3), (-33, -78, 9, 37, 4), (-59, -56, 7.5, 34, 5),
    (62, -48, 14, 58, 6), (72, -36, 9.5, 40, 7), (50, -52, 8.5, 38, 8), (-14, -80, 9.5, 46, 9),
]
SPOTS = {"upbeat": UPBEAT, "kitehook": KITEHOOK, "arches": ARCHES, "square": (-12, 14), "shrine": (-60, -8), "needle": (56, -33)}

WAYS = {
    "landing": [(7.5, 56), (7.5, 48), (2, 46), (-8, 45), (-8, 28), (-10, 23.6)],
    "village": [(12, 24), (0, 23.4), (-12, 23.6), (-26, 24.4), (-38, 24.6), (-44, 21), (-44, 0), (-46, -4)],
    "lane": [(-10, 23.6), (-11, 14), (-20, 9), (-24, 16), (-24, 23)],
    "gates": [(-44, 23), (-48.4, 26), (-48.4, 32)],
    "brink": [(-61, 18), (-62, 6), (-62, -6), (-61, -20), (-59, -32)],
    "step": [(-62, -2), (-52, -5), (-44, -4), (-30, -1), (-18, -4), (-8, -7), (-6, -11)],
    "cave": [(-24, -4), (-24.6, -9), (-26, -13.4), (-30, -14.2)],
    "crown": [(10.8, -10), (10.8, -17), (0, -17.6), (-20, -17.4), (-30, -18.6), (-44, -18), (-50, -26), (-50, -40)],
    "upbeat": [(-20, -17.4), (-20, -24)],
    "arch": [(10.8, -17), (13, -26), (16, -34), (24, -34), (46, -34), (54, -33)],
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
        clouds={"west": CLOUD_WEST, "north": CLOUD_NORTH},
        streams=STREAMS,
        falls=FALLS,
        slabs=SLABS,
        peaks=PEAKS,
        spots=SPOTS,
        stairs=STAIRS,
        gateStair=GATE_STAIR,
        bridges=BRIDGES,
        arch=ARCH,
        ways=WAYS,
    )
