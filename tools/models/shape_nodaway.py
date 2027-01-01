"""
The outlines of Nodaway, the late island (task 5.144). See `big_shape.py`.

A fallen asteroid lies in its crater in the north-west, with water round its foot. In the east the
ground stops, and there is sky under it: the Bay of Stars, with five rocks that drift over it. The
old places lie at the corners, each on ground of its own. x is east and z is south, and the first
camera looks from the south-east.
"""

import math

from big_shape import rough, write

#: `lawn` is as high as the old places always were, so that they stand on it as they did.
LEVELS = {"sand": 0.5, "lawn": 0.95, "crater": 0.55, "stars": 0.25, "hung": 2.7, "brink": 3.2, "nod": 6.0, "view": 9.4, "rim": 3.2}
BOXES = {
    "south": [-36, 30, 36, 108],
    "mid": [-6, -44, 22, 30],
    "rock": [-76, -74, -6, -6],
    "bay": [22, -44, 108, 30],
    "moon": [36, 30, 108, 108],
    "meadow": [-76, -6, -6, 30],
    "hush": [-108, 30, -36, 108],
    "nod": [-6, -108, 36, -44],
    "toll": [36, -108, 108, -44],
    "west": [-108, -74, -76, 30],
    "back": [-108, -108, -6, -74],
}
#: Where the old places lie now, and the asteroid, which has the id of the Toe.
SPOTS = {"hush": (-71, 59), "moon-basin": (64, 58), "toll-rock": (55, -63), "the-toe": (-40, -40)}
#: How far the rock reaches at its foot, and the water round it.
ROCK, CRATER = 20.0, 29.5
#: The five rocks over the Bay of Stars: x, z, how far they reach, and how high their grass lies.
DRIFTING = [(36, 6, 4.6, 5.4), (49, -6, 5.2, 8.4), (45, -22, 4.4, 11.4), (60, -27, 5.8, 14.6), (67, 4, 5.4, 6.6)]
#: The pond that never came down, and the square of Forty Winks.
HUNG = (-20, 15, 6.6)
SQUARE = (0, 60, 8.0)

#: `turn`: which way it goes down, in degrees from +z over +x. x and z are the middle of its head.
STAIRS = {
    "brink": {"x": 13, "z": -12, "half": 2.2, "long": 4.6, "from": 3.2, "to": 0.95, "turn": -90},
    "brink-south": {"x": 19, "z": 16, "half": 2.2, "long": 4.6, "from": 3.2, "to": 0.95, "turn": 0},
    "nod": {"x": 8, "z": -69, "half": 2.2, "long": 7.6, "from": 6.0, "to": 0.95, "turn": 0},
    "view": {"x": 12, "z": -84, "half": 2.0, "long": 6.0, "from": 9.4, "to": 6.0, "turn": 90},
    "rim": {"x": 92, "z": 9, "half": 2.2, "long": 4.6, "from": 3.2, "to": 0.95, "turn": 0},
    "rim-north": {"x": 92, "z": -23, "half": 2.2, "long": 4.6, "from": 3.2, "to": 0.95, "turn": 180},
}
#: The way over the crater's water to the door in the rock.
BRIDGES = {"causeway": {"from": (-20.6, -38), "to": (-9.4, -38), "half": 1.8, "high": 0.95}}


def blob(x, z, r, count, seed, by=0.08, squash=1.0):
    """A round outline that is not quite round."""
    wave = lambda a: 1 + by * (math.sin(a * 2 + seed) + 0.6 * math.sin(a * 3 + seed * 2.3) + 0.4 * math.sin(a * 5 + seed))
    return [(x + r * wave(a) * math.sin(a), z + r * squash * wave(a) * math.cos(a)) for a in (i / count * math.tau for i in range(count))]


SAND = rough(
    [(-14, 94), (-4, 95), (4, 95), (14, 94), (27, 92), (40, 89), (54, 85), (70, 84), (80, 75), (87, 65), (94, 54), (97, 42), (100, 30), (103, 18), (104, 6), (104, -8), (103, -21), (100, -34), (96, -47), (90, -60), (82, -71), (73, -82), (66, -90), (52, -91), (42, -97), (33, -99), (18, -101), (3, -101), (-12, -99), (-27, -96), (-42, -92), (-56, -87), (-69, -80), (-80, -70), (-90, -58), (-97, -45), (-101, -31), (-103, -16), (-103, 2), (-102, 13), (-98, 27), (-92, 39), (-85, 49), (-80, 62), (-72, 69), (-62, 71), (-51, 76), (-40, 84), (-27, 90)],
    71, 5, 1.0, [(0, 94, 10), (-71, 59, 13), (102, -4, 6), (62, 84, 9), (59, -90, 9), (-103, -6, 9)],
)
LAWN = rough(
    [(-12, 87), (0, 88), (12, 87), (26, 85), (40, 82), (54, 79), (66, 75), (76, 68), (83, 58), (88, 47), (91, 36), (95, 24), (98, 12), (99, -2), (98.6, -16), (96, -30), (91, -44), (84, -58), (76, -68), (68, -78), (57, -84), (43, -89), (30, -92), (16, -94), (2, -94.6), (-12, -93), (-27, -90), (-41, -86), (-54, -81), (-66, -74), (-76, -65), (-85, -54), (-92, -42), (-96, -29), (-98, -15), (-98, -1), (-96, 12), (-92, 24), (-86, 34), (-77, 42), (-66, 46), (-55, 52), (-49, 62), (-42, 72), (-32, 79), (-22, 84)],
    72, 5, 0.7, [(0, 88, 10), (64, 58, 16), (55, -63, 18)],
)
BAY = rough(
    [(25, -32), (34, -37), (45, -40), (58, -41.6), (71, -39), (80, -32), (84.6, -21), (85.4, -8), (84, 5), (78, 15), (69, 21), (57, 24), (44, 24.4), (33, 21), (25, 13), (23.4, 2), (24, -10), (23, -21)],
    73, 5, 0.8,
)
CRATER_LINE = blob(*SPOTS["the-toe"], CRATER, 40, 1.7, 0.025)
ROCK_LINE = blob(*SPOTS["the-toe"], ROCK, 32, 0.6, 0.03)
#: Three ledges round the bay and in the north.
BRINK = rough([(13, -24), (19, -29), (25, -32), (23, -21), (24, -10), (23.4, 2), (25, 13), (25, 16), (13, 16), (12, 8), (13, -2)], 74, 5, 0.3, [(13, -12, 5), (19, 16, 7), *[(x, z, 3) for x, z in BAY]])
RIM = rough([(84.6, -21), (85.4, -8), (84, 5), (82, 9), (92, 9), (97, 7), (98, -4), (97, -16), (95, -23), (86, -23)], 75, 5, 0.3, [(92, 9, 6), (92, -23, 6), *[(x, z, 3) for x, z in BAY]])
NOD = rough([(-20, -88), (-18, -77), (-8, -70), (2, -69), (14, -69), (24, -71), (31, -78), (31, -87), (20, -91.6), (4, -92.4), (-10, -91.6)], 76, 5, 0.5, [(8, -69, 6)])
VIEW = rough([(-12, -88.6), (-11, -79), (-2, -76.6), (8, -77.4), (12, -80), (12, -88), (6, -90), (-4, -90.4)], 77, 5, 0.3, [(12, -84, 5)])
#: Each kind of high ground: how high, on what it lies, and its outline. The highest come first.
HIGH = {
    "view": ("view", "nod", VIEW),
    "nod": ("nod", "lawn", NOD),
    "brink": ("brink", "lawn", BRINK),
    "rim": ("rim", "lawn", RIM),
}

WAYS = {
    "south": [(0, 94), (0, 82), (0, 70)],
    "up": [(0, 50), (1, 40), (2, 28), (3, 14), (3, 2), (3, -12), (3, -26), (4, -40), (7, -54), (8, -61)],
    "brink": [(3, -12), (8, -12), (13, -12), (18, -12), (20, -4)],
    "brink-south": [(4, 30), (12, 27), (19, 24), (19, 16), (18, 8)],
    "moon": [(8, 62), (20, 60), (34, 59), (46, 58)],
    "east": [(20, 60), (28, 46), (40, 36), (56, 33), (72, 32), (84, 26), (92, 20), (92, 9), (92, 0)],
    "rim": [(92, 0), (91, -12), (92, -23), (91, -32), (84, -42), (78, -50), (75, -60)],
    "north": [(7, -54), (20, -52), (32, -50), (42, -58)],
    "bay-north": [(32, -50), (46, -46), (62, -46), (78, -50)],
    "nod": [(8, -69), (8, -74), (18, -76), (22, -84), (17, -84)],
    "nod-west": [(8, -74), (-4, -73.6), (-15, -80)],
    "causeway": [(3, -36), (-4, -38), (-9.4, -38)],
    "hung": [(3, 10), (-5, 13), (-11, 15)],
    "hush": [(-8, 62), (-20, 60), (-34, 56), (-48, 50), (-60, 53), (-66, 56)],
    "west": [(-48, 50), (-58, 40), (-72, 30), (-82, 18), (-87, 4), (-87, -10), (-84, -26), (-78, -42), (-72, -56), (-62, -68), (-48, -76), (-32, -79), (-16, -72), (-4, -60), (7, -54)],
    "meadow": [(-82, 18), (-66, 12), (-50, 8), (-36, 8), (-30, 15)],
    "meadow-south": [(-36, 8), (-30, 2), (-16, 2), (-6, 1), (3, 2)],
    "moon-landing": [(64, 72), (62, 84)],
    "rock-landing": [(-87, -4), (-103, -6)],
    "toll-landing": [(58, -79), (59, -91)],
}

if __name__ == "__main__":
    write(
        "nodaway",
        BOXES,
        {"sand": {"coast": SAND}, "lawn": {"lawn": LAWN}, **{key: {key: corners} for key, (_, _, corners) in HIGH.items()}},
        levels=LEVELS,
        sand=SAND,
        lawn=LAWN,
        high={key: {"level": level, "on": on, "line": corners} for key, (level, on, corners) in HIGH.items()},
        spots=SPOTS,
        stairs=STAIRS,
        bridges=BRIDGES,
        bay=BAY,
        crater=CRATER_LINE,
        rock=ROCK_LINE,
        drifting=[{"x": x, "z": z, "y": y, "r": r, "line": blob(x, z, r, 14, i * 1.9, 0.07)} for i, (x, z, r, y) in enumerate(DRIFTING)],
        hung={"x": HUNG[0], "z": HUNG[1], "r": HUNG[2], "line": blob(*HUNG, 16, 0.4, 0.05)},
        square=SQUARE,
        ways=WAYS,
    )
