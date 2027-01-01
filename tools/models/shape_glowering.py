"""
The outlines of Glowering, the high cliffs with their luminescent caverns (task 5.143). See `big_shape.py`.

Cliffs stand round a sea cave whose roof has long come down, in the shape of a horseshoe that is open to
the south-east. A crystal as tall as a tower grows out of the water in it, and an arch stands over the way
in. West of the cave the ground goes up in broad steps, north of it one face falls sheer from the brow into
the water, and in the east water comes down from step to step. x is east and z is south, and the first
camera looks from the south-east, through the arch.
"""

import math

from big_shape import rough, write

LEVELS = {"strand": 0.5, "ledge": 0.9, "low": 5.6, "mid": 11.2, "high": 17.4, "top": 23.6}
BOXES = {
    "landing": [-20, 44, 34, 106],
    "grotto": [-20, -20, 34, 44],
    "candle": [-110, 30, -20, 106],
    "prow": [34, 14, 112, 106],
    "lock": [34, -40, 116, 14],
    "weeps": [34, -106, 116, -40],
    "brow": [-20, -106, 34, -20],
    "prickles": [-110, -36, -20, 30],
    "shelf": [-110, -106, -20, -36],
}
#: Where the two old places lie now, and where the crystal stands.
SPOTS = {"candlemouth": (-54, 72), "overlock": (74, -4)}
BASIN = (10.0, 20.0, 28.0)
PILOT = (4, 12)
#: The arch over the way in: its middle, its turn, and how far its feet stand from there.
ARCH = {"x": 55, "z": 63, "turn": 45, "span": 13.4}

#: `turn`: which way it goes down, in degrees from +z over +x. x and z are the middle of its head.
STAIRS = {
    "low": {"x": -20, "z": 42, "half": 2.2, "long": 7.2, "from": 5.6, "to": 0.9, "turn": 0},
    "mid": {"x": -52, "z": 5, "half": 2.2, "long": 8.2, "from": 11.2, "to": 5.6, "turn": 0},
    "high": {"x": -42, "z": -14, "half": 2.2, "long": 9.0, "from": 17.4, "to": 11.2, "turn": 0},
    "top": {"x": -27, "z": -31, "half": 2.2, "long": 9.0, "from": 23.6, "to": 17.4, "turn": -90},
    "brow-east": {"x": 33, "z": -29, "half": 2.2, "long": 9.0, "from": 23.6, "to": 17.4, "turn": 90},
    "weeps-high": {"x": 50, "z": -52, "half": 2.2, "long": 9.0, "from": 17.4, "to": 11.2, "turn": 90},
    "weeps-mid": {"x": 69, "z": -50, "half": 2.2, "long": 8.2, "from": 11.2, "to": 5.6, "turn": 0},
    "weeps-low": {"x": 108, "z": -24, "half": 2.2, "long": 7.2, "from": 5.6, "to": 0.9, "turn": 0},
}


def basin(a, by=0.0):
    """A spot on the shore of the sea cave, by its direction in degrees from +z over +x."""
    x, z, r = BASIN
    r += 1.2 * math.sin(math.radians(a * 3 + 40)) + 0.7 * math.sin(math.radians(a * 7)) + by
    return (x + r * math.sin(math.radians(a)), z + r * math.cos(math.radians(a)))


def old(spot, corners):
    x, z = SPOTS[spot]
    return [(x + a, z + b) for a, b in corners]


#: The shore of the cave from its east bank round by the north and the west to its west bank, straight where the jetty leaves it.
CAVE = [*[basin(a) for a in range(70, 350, 10)], (6.4, 48), (17.6, 48)]
WEST_BANK = [(24, 47), (32, 54), (41, 62.4), (50, 71), (58, 79)]
EAST_BANK = [(83, 75), (74, 67), (64.4, 58), (55, 50), (45.6, 41), (38, 33)]
#: The sea keeps the notch of the lift and the slit of Candlemouth, so the coast goes round behind them.
SOUTH = [(54, 85), (44, 90), (30, 94), (14, 95), (0, 93), (-12, 90), (-24, 90.4), (-36, 89.6), (-43, 86), (-40, 81), (-31, 77), (-27, 72)]
WEST = [(-30, 66), (-40, 46), (-70, 46), (-84, 60), (-85, 70), (-92, 64), (-97, 50), (-101, 34), (-102, 18), (-104, 2), (-103, -14), (-99, -30), (-93, -44), (-85, -58)]
NORTH = [(-74, -71), (-60, -82), (-44, -90), (-28, -96), (-10, -99), (8, -98), (26, -95), (44, -90), (60, -81), (74, -71), (86, -61), (98, -50), (108, -40)]
EAST = [(112.6, -28), (113, -14), (111, -2), (107, 6), (100, 4), (100, -20), (90, -30), (56, -30), (46, -16), (44, -4), (46, 8), (50, 22), (59, 31.6), (69, 40), (80, 50), (89, 61), (90, 71)]
KEEP = [(12, 48, 8), (-20, 50, 5), *[(x, z, 6) for x, z in (*WEST_BANK, *EAST_BANK)], *[(x, z, 7) for x, z in (*EAST[4:11], *WEST[:5])]]
LEDGE = rough([*WEST_BANK, *SOUTH, *WEST, *NORTH, *EAST, *EAST_BANK, *CAVE], 81, 5, 0.6, [*KEEP, *[(x, z, 3) for x, z in CAVE]])
STRANDS = {
    "south": rough([(50, 78), (62, 84), (58, 92), (46, 96), (30, 100), (13, 101.4), (-3, 99.4), (-15, 95), (-22, 88), (-12, 80), (20, 84)], 82, 5, 0.9),
    "west": rough([(-90, 56), (-97, 62), (-103, 52), (-107, 36), (-107.6, 20), (-106, 10), (-96, 12), (-92, 34)], 83, 5, 0.9),
}
LOW = rough(
    [(-15.6, 36), (-15.6, 42), (-26, 42), (-33, 47), (-60, 50), (-76, 52), (-84, 47), (-93, 44), (-97, 30), (-98.6, 14), (-104, 0), (-103, -14), (-99, -30), (-90, -34), (-60, -8), (-24, -10), (-19, -6), (-23.6, 4), (-24.6, 16), (-22, 28)],
    84, 5, 0.6, [(-20, 42, 6), (-104, 0, 3), (-103, -14, 8), (-99, -30, 8), (-20, 0, 8)],
)
MID = rough(
    [(-24, -9), (-34, 3), (-46, 5), (-58, 5), (-70, -1), (-80, -12), (-88, -26), (-99, -30), (-93, -44), (-85, -58), (-74, -71), (-60, -82), (-44, -90), (-28, -96), (-20, -80), (-20, -20), (-17, -13)],
    85, 5, 0.6, [(-52, 5, 6), (-94, -40, 12), (-80, -65, 12), (-52, -87, 16), (-28, -96, 9), (-19, -12, 6)],
)
HIGH = rough(
    [(-18, -14), (-30, -14), (-48, -14), (-60, -22), (-67, -36), (-64, -52), (-54, -66), (-42, -77), (-28, -96), (-10, -99), (8, -98), (26, -95), (40, -84), (49, -70), (50, -60), (50, -46), (46, -34), (42, -24), (36, -15), (26, -12.6), (10, -15.4), (-6, -14.6)],
    86, 5, 0.6, [(-42, -14, 6), (50, -52, 7), (0, -98, 30), (10, -14, 30)],
)
#: The brow over the great crystal.
TOP = rough(
    [(-14, -15.6), (-23, -21), (-27, -27), (-27, -36), (-23, -48), (-12, -56), (6, -58), (22, -55), (32, -45), (33, -36), (33, -24), (29, -14.4), (20, -13.6), (10, -16.4), (-2, -15.4)],
    87, 4, 0.5, [(-27, -31, 6), (33, -29, 6), (6, -15, 26)],
)
WEEP_MID = rough(
    [(36, -14), (44, -24), (49, -36), (54, -45), (62, -48), (76, -50), (83, -56), (74, -71), (60, -81), (44, -90), (26, -95), (30, -60), (38, -30)],
    88, 5, 0.6, [(69, -50, 7), (56, -46, 6), (52, -86, 30), (74, -71, 6), (38, -20, 8)],
)
WEEP_LOW = rough(
    [(46, -20), (52, -29), (64, -31), (90, -31), (99, -24), (111.6, -24), (108, -40), (98, -50), (86, -61), (74, -71), (56, -60), (44, -30)],
    89, 5, 0.6, [(108, -24, 7), (103, -45, 12), (86, -61, 10), (76, -70, 8), (46, -20, 6), (75, -31, 26)],
)
#: Each kind of high ground: how high, on what it lies, and its outline. The highest come first.
HILLS = {
    "top": ("top", "high", TOP),
    "high": ("high", "mid", HIGH),
    "weep-mid": ("mid", "low", WEEP_MID),
    "mid": ("mid", "low", MID),
    "weep-low": ("low", "ledge", WEEP_LOW),
    "low": ("low", "ledge", LOW),
}
#: The crown: rock that nobody climbs, with a height at every corner of its crest, and where it stands.
CREST = [(-34, -64, 31), (-20, -72, 40), (-4, -76, 50), (10, -74, 45), (22, -72, 36), (32, -70, 28)]
CROWN = [(-40, -58), (-34, -52), (-24, -53), (-12, -60), (6, -62), (22, -60), (32, -57), (39, -62), (38, -76), (28, -86), (12, -91), (-8, -92), (-26, -86), (-38, -74)]

#: Water that comes down from step to step: each basin lies under the edge over it. The first is fed by the crown.
WEEPS = {
    "first": {"level": "high", "line": [(38, -71), (43, -73), (47.6, -70.4), (49.4, -67), (48.8, -62.6), (44, -60.6), (39, -62.6), (37, -66.6)]},
    "second": {"level": "mid", "line": [(52, -70), (58, -73), (66, -72), (73, -68), (79, -62.6), (81.6, -57.6), (77.6, -55.4), (70, -58), (62, -59.6), (55, -60.6), (51.6, -65)]},
    "third": {"level": "low", "line": [(84, -57.4), (89, -56.8), (96, -51.2), (101.6, -46.4), (102, -42), (97, -39.4), (90, -41), (84.6, -46), (82.8, -52)]},
}
#: `turn`: which way it falls. `out`: how far from the edge it comes down.
FALLS = [
    {"x": 38.6, "z": -66.6, "turn": 90, "from": 30, "to": 17.4, "width": 3.2, "out": 1.6},
    {"x": 50.4, "z": -66, "turn": 90, "from": 17.4, "to": 11.2, "width": 4.2, "out": 1.8},
    {"x": 82.4, "z": -57, "turn": 45, "from": 11.2, "to": 5.6, "width": 4.2, "out": 1.8},
    {"x": 102.4, "z": -44.8, "turn": 45, "from": 5.6, "to": 0, "width": 4.4, "out": 1.8},
]
#: The long fall into the sea cave, over a lip of rock that stands out so far that the way goes behind it.
SPOUT = {"x": 25, "z": -13, "turn": 0, "long": 10.6, "half": 3.0}

WAYS = {
    "landing": [(12, 48), (12, 54), (9, 60), (8, 66)],
    "ring-west": [(8, 57), (-4, 53), (-14, 54), (-20, 51), (-20.6, 38), (-21, 24), (-21, 12), (-19, 2), (-13, -7), (-3, -11.6), (8, -12.2)],
    "ring-east": [(8, -12.2), (17, -10.8), (25, -9.8), (33, -7), (38.8, 0), (41.4, 9), (43, 20), (43.6, 30), (50, 36.6), (60, 41.4), (69.4, 48.4), (77, 57), (84, 67)],
    "village": [(8, 66), (20, 66), (32, 72), (42, 79)],
    "beach": [(8, 66), (4, 76), (6, 86), (20, 92), (36, 91), (47, 84), (42, 79)],
    "candle": [(4, 76), (-8, 78), (-19, 82), (-28, 84), (-36, 84.4), (-46, 83)],
    "low": [(-20, 42), (-22, 36), (-34, 30), (-46, 24), (-52, 18), (-52, 5)],
    "garden": [(-66, 20), (-65, 12), (-63.6, 6.4)],
    "prickles": [(-52, 18), (-66, 20), (-80, 22), (-90, 14), (-92, 0), (-88, -14)],
    "cove": [(-80, 22), (-86, 34), (-84, 42)],
    "mid": [(-52, 5), (-50, -2), (-42, -2), (-42, -14)],
    "shelf": [(-50, -2), (-66, -10), (-76, -26), (-80, -44), (-70, -60), (-54, -74), (-38, -84)],
    "high": [(-42, -14), (-42, -24), (-40, -31), (-27, -31)],
    "back": [(-40, -31), (-50, -42), (-46, -56)],
    "brow": [(-27, -31), (-16, -30), (-4, -24), (8, -21), (20, -21), (28, -29), (33, -29)],
    "brow-back": [(-16, -30), (-10, -42), (6, -48), (20, -42), (28, -29)],
    "weeps": [(33, -29), (42, -29), (43, -42), (44, -52), (50, -52), (59, -52), (64, -53), (69, -50), (69, -36.6)],
    "weeps-low": [(69, -36.6), (58, -36), (52, -34)],
    "weeps-east": [(69, -36.6), (82, -35.6), (96, -34), (106, -32), (108, -24), (108, -14), (106, -2)],
    "lock": [(106, -2), (100, 2), (90, 5), (82, 6)],
}


def inside(corners, x, z):
    within = False
    for (xi, zi), (xj, zj) in zip(corners, corners[-1:] + corners[:-1]):
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
    return within


if __name__ == "__main__":
    write(
        "glowering",
        BOXES,
        {"sand": STRANDS, "ash": {"ledge": LEDGE}, **{key: {key: corners} for key, (_, _, corners) in HILLS.items()}},
        levels=LEVELS,
        sand=STRANDS,
        ash=LEDGE,
        high={key: {"level": level, "on": on, "line": corners} for key, (level, on, corners) in HILLS.items()},
        basin=BASIN,
        pilot=PILOT,
        arch=ARCH,
        cave=CAVE,
        crest=CREST,
        crown=CROWN,
        spots=SPOTS,
        stairs=STAIRS,
        weeps=WEEPS,
        falls=FALLS,
        spout=SPOUT,
        ways=WAYS,
    )
