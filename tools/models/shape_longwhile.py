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
#: The court is the round terrace of the tower. Each quarter has high ground of its own, the highest first.
LEVELS = {"sand": 0.5, "lawn": 0.95, "ice": 0.78, "court": 1.95, "bloom": 3.2, "meadow": 5.4, "ridge": 5.8, "knoll": 6.4, "fell": 5.4, "crown": 11.4}
SPOTS = {"stopclock": (80, -50), "upturned-glass": (62, 60), "weighhouse": (-60, 64), "quarterholm": (0, 0)}
#: How far each of the four gardens of Quarterholm lies out from where it was, and how much wider its pond is.
SPREAD = {"spring": (24, -24), "summer": (24, 24), "autumn": (-24, 24), "winter": (-46, -14)}
WIDER = 1.7

# --- What is built: the middle of the head, half the width, how far down, and from what to what ---
#: `turn`: which way it goes down, in degrees from +z over +x.
STAIRS = {
    "fell": {"x": -24, "z": -61, "half": 2.2, "long": 8.4, "from": 5.4, "to": 0.95, "turn": 0},
    "knoll": {"x": 33, "z": -66, "half": 2.2, "long": 5.8, "from": 6.4, "to": 3.2, "turn": 0},
    "crown": {"x": -34.6, "z": -78, "half": 2.2, "long": 9.4, "from": 11.4, "to": 5.4, "turn": 90},
    "bloom": {"x": 40.5, "z": -56.5, "half": 2.2, "long": 5.8, "from": 3.2, "to": 0.95, "turn": 0},
    "meadow": {"x": 65, "z": 16, "half": 2.2, "long": 7.6, "from": 5.4, "to": 0.95, "turn": -90},
    "ridge": {"x": -64.5, "z": 12.5, "half": 2.2, "long": 7.8, "from": 5.8, "to": 0.95, "turn": 90},
    "tarn": {"x": -60.5, "z": 35.4, "half": 2.0, "long": 7.6, "from": 5.8, "to": 0.95, "turn": 90},
}
#: The broad steps from the court down to each of the four roads.
STEPS = {"half": 3.6, "long": 2.5}
BRIDGES = {
    "stopclock": {"from": (54, -50), "to": (72.2, -50), "half": 1.6, "high": (0.95, 0.6)},
    "gorge": {"from": (-73, 19.4), "to": (-73, 28.0), "half": 1.9, "high": (5.8, 5.8)},
}
#: The tower: the middle of a leg, half of its foot, how high the arches, the faces and the top are.
TOWER = {"leg": 8.5, "foot": 3.2, "arch": 19, "half": 9.4, "face": 72, "wide": 15, "high": 108}
LAKE = {"x": -66, "z": -44, "rx": 17, "rz": 13}
HOLES = [(-77, -45), (-69, -37.4), (-65, -51.4), (-56.6, -43), (-73.4, -52.6)]
#: The great sundial: where its needle stands, and how far its face goes north of that.
FLOWERS = {"x": 78, "z": 23.4, "r": 9.2}
#: How far the court reaches, and the great things of each quarter: where they stand and how wide they are.
COURT = 18.4
CAROUSEL = {"x": -45, "z": -77.4, "r": 5.6}
BOWLS = {"x": 15.6, "z": -37}
HALL = {"x": -77.6, "z": 12.4, "long": 13, "wide": 6.6}
LAGOON = {"x": 76.6, "z": 37.4, "rx": 8.2, "rz": 3.7}
#: Arches of ice: the middle, which way one goes through, and how large.
ICE_ARCHES = [(-79.4, -44, 90, 1.0), (-57.6, -60.4, 15, 0.52)]
#: How far out the gates stand on the four roads.
GATE = 34
#: The brook of spring, from its spring on the Knoll to the bay, and the ice that hangs off the Fell.
BROOK = [(48, -79.5), (51.5, -77.4), (54.6, -75.6), (57, -74), (60.6, -72), (63, -70), (66, -68), (70, -66)]
ICEFALL = [(-49.6, -76), (-50.4, -70), (-52, -66.6), (-55.6, -61.6), (-59, -56.4)]
#: The horns of the Fell, behind it: x, z, how large and which.
PEAKS = [(-63.6, -77.4, 0.8, 1), (-57.6, -84.4, 1.15, 0), (-48, -90, 1.4, 1), (-37.4, -92, 1.05, 0), (-28, -91.4, 0.7, 1)]


def saddles():
    """The ridge that joins the horns: a low broad crag between every two, and one that runs out at each end. Its turn is along the chain."""
    chain = [(-66.4, -71.6), *[(x, z) for x, z, _, _ in PEAKS], (-20.4, -91.6)]
    sizes = [0.62, 0.95, 1.15, 1.15, 0.95, 0.62]
    return [
        [round((ax + bx) / 2, 2), round((az + bz) / 2, 2), size, round(math.degrees(math.atan2(az - bz, bx - ax)), 1)]
        for (ax, az), (bx, bz), size in zip(chain, chain[1:], sizes)
    ]


#: Where trees stand together: the middle, how far out, and how many. The ground is darker under them.
GROVES = [
    (22, 21, 4.5, 4), (18, 47, 6.7, 10), (46, 15, 5.6, 8), (16, 63, 5.6, 8), (43, 41, 4.5, 6), (72, 27, 3.4, 3), (85, 9.5, 3.8, 4), (62, 37, 4.9, 6), (88, 40.6, 3.1, 3), (72, 8, 2.9, 2),
    (-21, 21, 4.5, 4), (-18, 45, 6.7, 10), (-46, 14, 4.9, 8), (-10, 58, 2.9, 3), (-52, 44, 4.5, 6), (-84, 31, 4.5, 8), (-67, 32, 4.5, 8), (-85, 8.6, 2.9, 3), (-68.6, 17.2, 2.7, 3), (-79, 38, 3.4, 4), (-70, 46, 4.0, 6), (-37, 53, 3.8, 4),
    (-21, -21, 4.5, 4), (-14, -42, 6.7, 10), (-44, -13, 5.6, 9), (-78, -20, 7.8, 14), (-10, -70, 4.5, 8), (-17, -83, 4.0, 8), (-53, -81, 3.4, 4), (-39, -86, 2.7, 3), (-85, -58, 3.8, 4), (-73, -65, 5.2, 9), (-29, -65.4, 2.2, 2), (-88, -30, 3.4, 3),
    (21, -21, 4.5, 4), (47, -14, 5.6, 9), (72, -12, 6.7, 10), (10, -72, 5.6, 9), (22, -80, 5.6, 10), (22, -64, 3.8, 6), (49, -61.4, 3.4, 4), (30, -83, 3.8, 6), (53, -84, 3.8, 6), (62, -28, 4.5, 6), (9, -52, 3.4, 3), (60, -79, 3.4, 4),
]

KEEP = [(0, 88, 11), (62, 72, 8), (-59, 73, 8), (54, -50, 4)]
# The turf lies against the glass along its west and its north side.
GLASS = [(41, 70.4), (35, 65.6), (34, 58), (35.5, 51.5), (42, 47.5), (51, 47.2), (57, 46.4), (67, 46.4), (73, 47.2), (82, 47.6)]
SAND = rough(
    [(-9, 88), (9, 88), (22, 85), (33, 81), (44, 75.6), (57, 73), (68, 73), (80, 74), (90, 69), (95, 60), (97, 49), (100, 40), (103, 30), (104.4, 20), (102, 8), (97, -6), (91, -18), (82, -26), (70, -31), (61, -39), (57, -50), (58, -61), (66, -69), (74, -76), (70, -86), (56, -94), (40, -97), (16, -96), (0, -93), (-14, -97), (-34, -99), (-52, -94), (-66, -85), (-80, -73), (-92, -59), (-97, -42), (-95, -26), (-93, -10), (-95, 4), (-96, 18), (-97, 31), (-92, 42), (-82, 50.6), (-75, 60), (-72, 69), (-63, 73.4), (-54, 74.4), (-46, 77), (-36, 82), (-22, 86)],
    41, 5, 0.9, KEEP,
)
LAWN = rough(
    [(-8, 82), (8, 82), (19, 78.6), (30, 76.6), (38, 73.4), *GLASS, (90, 43), (94, 34), (96, 22), (95, 8), (91, -6), (85, -14), (77, -21), (66, -26), (57, -36), (54.6, -47), (54.6, -53), (53, -62), (60, -71), (68, -78), (64, -85), (52, -89.6), (36, -92), (14, -91), (4, -88), (-4, -88), (-16, -92), (-34, -94), (-50, -89), (-62, -80.6), (-76, -69), (-87, -56), (-92, -42), (-90, -27), (-88, -10), (-90, 4), (-91, 18), (-91.6, 29), (-88, 38), (-78, 46), (-64, 51), (-51, 53), (-46.4, 60), (-44, 69), (-33, 78), (-20, 81)],
    42, 5, 0.7, [*KEEP, *[(x, z, 6) for x, z in GLASS]],
)
FELL = rough([(-59, -70), (-54, -65.4), (-46, -63), (-36, -61.6), (-28, -61), (-20, -61), (-14, -64), (-11.6, -72), (-14, -82), (-22, -87), (-36, -89), (-48, -86), (-57, -79)], 43, 5, 0.5, [(-24, -61, 5), (-38, -61, 6), (-54, -66, 6)])
CROWN = rough([(-55.6, -73), (-52.6, -70), (-47, -68.8), (-40, -69), (-35.4, -72), (-34.6, -75), (-34.6, -81), (-37, -85), (-46, -84.6), (-54, -79)], 45, 4, 0.4, [(-34.6, -78, 4.4), (-50, -70, 4)])
BLOOM = rough([(20, -60), (28, -57), (36, -56.5), (45, -56.5), (51, -62), (57, -69), (61.6, -75), (62, -81), (56, -86), (45, -88.4), (32, -89), (20, -87.6), (16, -80), (15.4, -69)], 46, 5, 0.5, [(40.5, -56.5, 5.4), (59, -72, 4)])
KNOLL = rough([(28, -66), (38, -66), (47, -66.6), (53, -71), (55, -77), (50, -84), (38, -86), (28, -85), (23.4, -78), (24, -70)], 44, 5, 0.4, [(33, -66, 5), (54, -75, 4)])
MEADOW = rough([(65, 6.4), (75, 5.4), (86, 6.6), (91, 13), (91.4, 22), (86.4, 29), (76, 31), (66, 29), (65, 20), (65, 12)], 47, 5, 0.5, [(65, 16, 5)])
RIDGE = rough([(-88, 6.4), (-77, 5.4), (-65.4, 6), (-64.5, 9), (-64.5, 16), (-66, 19.6), (-70, 20), (-76, 20), (-82, 19.4), (-88, 20)], 48, 5, 0.4, [(-64.5, 12.5, 5), (-73, 20, 4)])
TARN = rough([(-88, 27.4), (-80, 26.8), (-76, 27.4), (-70, 27.4), (-62, 28.4), (-60.5, 32), (-60.5, 39), (-66, 41.6), (-74, 41.4), (-81, 38.6), (-87, 34)], 49, 5, 0.4, [(-60.5, 35.4, 5), (-73, 27.4, 4)])
#: Each kind of high ground: how high, on what it lies, and its outline. The highest come first.
HIGH = {
    "crown": ("crown", "fell", CROWN),
    "fell": ("fell", "lawn", FELL),
    "knoll": ("knoll", "bloom", KNOLL),
    "meadow": ("meadow", "lawn", MEADOW),
    "ridge": ("ridge", "lawn", RIDGE),
    "tarn": ("ridge", "lawn", TARN),
    "bloom": ("bloom", "lawn", BLOOM),
    "court": ("court", "lawn", [(COURT * math.sin(i / 48 * math.tau), COURT * math.cos(i / 48 * math.tau)) for i in range(48)]),
}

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
    "south": [(0, 90), (0, 58), (0, 20.8)],
    "east": [(20.8, 0), (58, 0), (87, 0)],
    "north": [(0, -20.8), (0, -56), (0, -80)],
    "west": [(-20.8, 0), (-58, 0), (-82, 0)],
    "round": [*ROUND, ROUND[0]],
    "fell": [(-26, -47.4), (-24, -53), (-24, -61), (-23, -68), (-23.4, -78), (-34.6, -78), (-41, -77)],
    "dial": [(-23, -68), (-19, -70)],
    "bloom": [(29, -50), (35, -46.4), (40.5, -48.6), (40.5, -56.5), (37, -58.8), (33, -58.8), (33, -66), (37, -72)],
    "brook": [(40.5, -56.5), (47, -63), (52, -69), (57, -75.4)],
    "stopclock": [(50, -29), (51, -42), (54, -50)],
    "glass": [(0, 74), (16, 73.4), (28, 70.4), (36.4, 68.4)],
    "bulb": [(29, 50), (30.4, 60), (28, 70.4)],
    "weighhouse": [(-45, 35), (-49, 46), (-50, 56), (-48.6, 66), (-55, 71)],
    "ice": [(-50, -26), (-55, -34)],
    "floor": [(0, 68), (-14, 69), (-26, 69)],
    "meadow": [(55, 15), (58.4, 16), (65, 16), (69, 16)],
    "lagoon": [(50, 29), (60, 32.6), (67, 36)],
    "bowls": [(0, -40), (8, -38), (12, -34)],
    "ridge": [(-55, 13), (-58.4, 12.5), (-64.5, 12.5), (-69, 14.6), (-73, 19.4), (-73, 28), (-70, 32.6), (-66, 35.4), (-60.5, 35.4), (-54.2, 35.4), (-48, 36)],
    "hall": [(-69, 14.6), (-71, 12.4)],
    "gorge": [(-55, 21), (-64, 23.4)],
}

if __name__ == "__main__":
    write(
        "longwhile",
        BOXES,
        {"sand": {"coast": SAND}, "lawn": {"garden": LAWN}, **{key: {key: corners} for key, (_, _, corners) in HIGH.items()}},
        levels=LEVELS,
        sand=SAND,
        lawn=LAWN,
        high={key: {"level": level, "on": on, "line": corners} for key, (level, on, corners) in HIGH.items()},
        steps=STEPS,
        court=COURT,
        carousel=CAROUSEL,
        bowls=BOWLS,
        hall=HALL,
        lagoon=oval(LAGOON["x"], LAGOON["z"], LAGOON["rx"], LAGOON["rz"], 22),
        ice_arches=ICE_ARCHES,
        gate=GATE,
        brook=BROOK,
        icefall=ICEFALL,
        groves=GROVES,
        peaks=PEAKS,
        saddles=saddles(),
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
