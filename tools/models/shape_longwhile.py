"""
The outlines of Longwhile, the island of hours (task 5.141). See `big_shape.py`.

A clock seen from above: four straight roads from the tower in the middle to the shore, a round road
with twelve hour stones, and a season in each quarter between them. x is east and z is south, so
summer lies in the south-east, spring in the north-east, winter in the north-west and autumn in the
south-west, as they did on Quarterholm.
"""

import json
import math
import os

from big_shape import _PLACES, rough, write

S = 34
BOXES = {
    # The western pan of the hourglass lies whole in the part of summer.
    "south": [-42, 42, 33.5, 108],
    "tower": [-42, -42, 42, 42],
    "summer": [33.5, 42, 108, 108],
    "autumn": [-108, 42, -42, 108],
    "east": [42, -41, 108, 42],
    # The Long Ice lies whole in its part, and so do the four ponds.
    "west": [-108, -28, -42, 42],
    "winter": [-108, -108, -42, -28],
    "north": [-42, -108, 42, -42],
    "spring": [42, -108, 108, -41],
}
LEVELS = {"sand": 0.5, "lawn": 0.95, "ice": 0.78, "knoll": 3.0, "fell": 5.0}
SPOTS = {"stopclock": (80, -50), "upturned-glass": (62, 60), "weighhouse": (-60, 64), "quarterholm": (0, 0)}
#: How far each of the four gardens of Quarterholm lies out from where it was, and how much wider its pond is.
SPREAD = {"spring": (24, -24), "summer": (24, 24), "autumn": (-24, 24), "winter": (-46, -14)}
WIDER = 1.7

# --- What is built: the middle of the head, half the width, how far down, and from what to what ---
STAIRS = {
    "fell": {"x": -24, "z": -61, "half": 2.2, "long": 8, "from": 5.0, "to": 0.95},
    "knoll": {"x": 34, "z": -65, "half": 2.2, "long": 7, "from": 3.0, "to": 0.95},
}
BRIDGES = {"stopclock": {"from": (54, -50), "to": (72.2, -50), "half": 1.6, "high": (0.95, 0.6)}}
#: The tower: the middle of a leg, half of its foot, how high the arches, the faces and the top are.
TOWER = {"leg": 8.5, "foot": 3.2, "arch": 19, "half": 9.4, "face": 72, "wide": 15, "high": 108}
LAKE = {"x": -66, "z": -44, "rx": 17, "rz": 13}
HOLES = [(-77, -45), (-69, -37.4), (-65, -51.4), (-56.6, -43), (-73.4, -52.6)]
FLOWERS = {"x": 71, "z": 14, "r": 6.4}

KEEP = [(0, 88, 11), (62, 72, 8), (-59, 73, 8), (54, -50, 4)]
# The turf lies against the glass along its west and its north side.
GLASS = [(41, 70.4), (35, 65.6), (34, 58), (35.5, 51.5), (42, 47.5), (51, 47.2), (57, 46.4), (67, 46.4), (73, 47.2), (82, 47.6)]
SAND = rough(
    [(-9, 88), (9, 88), (22, 85), (33, 81), (44, 75.6), (57, 73), (68, 73), (80, 74), (90, 69), (94, 60), (93, 49), (90, 38), (93, 24), (94, 10), (94, -6), (91, -18), (82, -26), (70, -31), (61, -39), (57, -50), (58, -61), (66, -69), (74, -76), (70, -86), (56, -94), (40, -97), (16, -96), (0, -93), (-14, -97), (-34, -99), (-52, -94), (-66, -85), (-80, -73), (-92, -59), (-97, -42), (-95, -26), (-93, -10), (-94, 4), (-92, 18), (-94, 31), (-87, 42), (-78, 50), (-75, 60), (-72, 69), (-63, 73.4), (-54, 74.4), (-46, 77), (-36, 82), (-22, 86)],
    41, 5, 0.9, KEEP,
)
LAWN = rough(
    [(-8, 82), (8, 82), (19, 78.6), (30, 76.6), (38, 73.4), *GLASS, (87, 43), (85, 34), (88, 22), (88.6, 8), (88, -6), (85, -14), (77, -21), (66, -26), (57, -36), (54.6, -47), (54.6, -53), (53, -62), (60, -71), (68, -78), (64, -85), (52, -89.6), (36, -92), (14, -91), (4, -88), (-4, -88), (-16, -92), (-34, -94), (-50, -89), (-62, -80.6), (-76, -69), (-87, -56), (-92, -42), (-90, -27), (-88, -10), (-89, 4), (-87, 18), (-88, 28), (-81, 38), (-71, 45), (-62, 51), (-51, 53), (-46.4, 60), (-44, 69), (-33, 78), (-20, 81)],
    42, 5, 0.7, [*KEEP, *[(x, z, 6) for x, z in GLASS]],
)
FELL = rough([(-55, -69), (-46, -63), (-36, -61.6), (-28, -61), (-20, -61), (-14, -64), (-11.6, -72), (-14, -82), (-22, -87), (-36, -89), (-47, -84), (-54, -77)], 43, 5, 0.5, [(-24, -61, 5), (-38, -61, 6)])
KNOLL = rough([(29, -65), (39, -65), (48, -66), (54, -72), (56, -79), (49, -85), (36, -87), (26, -84), (22, -76), (23, -69)], 44, 5, 0.4, [(34, -65, 5)])


def oval(x, z, rx, rz, count):
    return [(x + rx * math.sin(i / count * math.tau), z + rz * math.cos(i / count * math.tau)) for i in range(count)]


def ponds():
    """The four ponds of Quarterholm, each in its garden and wider than it was."""
    with open(os.path.join(_PLACES, "quarterholm.json"), encoding="utf-8") as file:
        old = json.load(file)["pools"]
    out = {}
    for season, corners in old.items():
        x, z = (sum(p[i] for p in corners) / len(corners) for i in (0, 1))
        dx, dz = SPREAD[season]
        out[season] = [(x + dx + (px - x) * WIDER, z + dz + (pz - z) * WIDER) for px, pz in corners]
    return out


#: The spots of the round road, from one o'clock on; it goes round what lies there.
ROUND = [(29, -50), (50, -29), (58, 0), (50, 29), (29, 50), (0, 58), (-29, 50), (-50, 29), (-58, 0), (-45, -30), (-27, -47), (0, -56)]
WAYS = {
    "south": [(0, 90), (0, 58), (0, 14)],
    "east": [(14, 0), (58, 0), (88, 0)],
    "north": [(0, -14), (0, -56), (0, -86)],
    "west": [(-14, 0), (-58, 0), (-88, 0)],
    "round": [*ROUND, ROUND[0]],
    "fell": [(-26, -47.4), (-24, -53), (-24, -61), (-26, -68), (-38, -75)],
    "knoll": [(29, -50), (34, -57), (34, -65), (37, -72)],
    "stopclock": [(50, -29), (51, -42), (54, -50)],
    "glass": [(0, 74), (16, 73.4), (28, 70.4), (36.4, 68.4)],
    "bulb": [(29, 50), (30.4, 60), (28, 70.4)],
    "weighhouse": [(-45, 35), (-49, 46), (-50, 56), (-48.6, 66), (-55, 71)],
    "ice": [(-50, -26), (-55, -34)],
    "floor": [(0, 68), (-14, 69), (-26, 69)],
    "flowers": [(62, 0), (66, 6), (71, 6)],
    "water": [(-62, 0), (-70, 8), (-76, 12)],
}

if __name__ == "__main__":
    write(
        "longwhile",
        BOXES,
        {"sand": {"coast": SAND}, "lawn": {"garden": LAWN}, "fell": {"fell": FELL}, "knoll": {"knoll": KNOLL}},
        levels=LEVELS,
        sand=SAND,
        lawn=LAWN,
        fell=FELL,
        knoll=KNOLL,
        spots=SPOTS,
        spread=SPREAD,
        stairs=STAIRS,
        bridges=BRIDGES,
        tower=TOWER,
        lake=oval(LAKE["x"], LAKE["z"], LAKE["rx"], LAKE["rz"], 28),
        holes=[oval(x, z, 1.0, 1.0, 10) for x, z in HOLES],
        flowers=FLOWERS,
        ponds=ponds(),
        stones=ROUND,
        ways=WAYS,
    )
