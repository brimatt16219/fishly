"""
The outlines of Crookgable, the thieves' city (task 5.133). See `big_shape.py`.

The city climbs to the north, as the camera looks: each street's southern edge is the row of
houses below it, whose flat roofs are level with it. So a terrace here is a street together
with the roofs in front of it, and a tongue of one is a roof that runs out over the lower town.
"""

import math

from big_shape import rough, write

BOXES = {
    "quay": (-62, 36, 44, 106),
    "evening": (44, -2, 112, 106),
    "lanes": (-56, -10, 44, 36),
    "slates": (-56, -56, 44, -10),
    "vats": (-112, -72, -56, 36),
    "stack": (44, -104, 112, -2),
    "story": (-56, -108, 44, -56),
}

# From the west mole round the harbour by east to north, and back down the west side.
COAST = [
    (-58, 38), (-60, 50), (-56, 64), (-48, 76), (-38, 83), (-29, 81), (-25, 72), (-21, 62), (-8, 58), (6, 58),
    (18, 61), (24, 70), (31, 78), (40, 80), (45, 78), (48.5, 70), (48.5, 60), (52, 49), (68, 41), (84, 36), (92, 27),
    (97, 14), (98, -4), (95, -20), (91, -32), (86, -44), (82, -53), (73, -59.5), (67, -70.6), (61, -73.6), (57.6, -72.4), (49.6, -72.6), (48.4, -81),
    (43, -87), (33, -91), (18, -96), (0, -98), (-20, -96), (-38, -90), (-49, -83), (-54, -72),
    (-62, -62), (-76, -54), (-88, -42), (-95, -24), (-98, -4), (-96, 14), (-89, 27), (-76, 33), (-66, 35),
]
# Corners that stay as they are: the quay front, the landings, the tavern's plank.
KEEP = [(0, 58, 28), (48, 65, 9), (54, -73, 9), (-98, -4, 7)]


def inset(corners, by):
    """An outline that lies so far within another that runs the same way round."""
    out = []
    for i, (x, z) in enumerate(corners):
        (ax, az), (bx, bz) = corners[i - 1], corners[(i + 1) % len(corners)]
        long = math.hypot(bx - ax, bz - az)
        out.append((x + (bz - az) / long * by, z - (bx - ax) / long * by))
    return out


coast = rough(COAST, 21, 5, 0.6, KEEP)
town = inset(COAST, 3.4)

# The streets over one another. `y` is their height, and that of the roofs that are their edge.
STREETS = {
    "upper": {
        "y": 4.2,
        "outline": [
            (-54, 6), (-38, 6), (-38, 24), (-34.4, 24), (-34.4, 29), (-38, 29), (-38, 35), (-28, 35), (-28, 29), (-32.6, 29),
            (-32.6, 24), (-29, 24), (-29, 6), (24, 6), (24, 21), (33, 21), (33, 6), (48, 6), (48, -58), (45, -80), (33, -86),
            (18, -91), (0, -93), (-20, -91), (-37, -85), (-47, -77), (-52, -68), (-54, -56),
        ],
    },
    "slates": {
        "y": 7.6,
        "outline": [
            (-46, -20), (-12, -20), (-12, -7), (-3, -7), (-3, -20), (38, -20), (38, -58), (38, -78), (31, -83), (17, -88),
            (0, -90), (-19, -88), (-34, -82), (-43, -74), (-46, -60),
        ],
    },
    "crown": {
        "y": 11.0,
        "outline": [(-34, -46), (8, -46), (8, -34), (17, -34), (17, -46), (27, -46), (27, -80), (15, -84.6), (0, -87), (-17, -84.6), (-30, -78), (-34, -70)],
    },
}
# Nobody walks round behind it all, where the camera could not follow: from its back to the sea.
BACK = [[(45, -80), (45, -89)], [(-52, -68), (-60, -72)]]
# Stairs: the middle, half the width, where the top and the foot are, and whether they run along z or x.
FLIGHTS = {
    "elbow": {"at": -16, "half": 2.2, "top": 6, "foot": 14, "along": "z", "from": 0.95, "to": 4.2},
    "tilers": {"at": 41, "half": 2.2, "top": 6, "foot": 14, "along": "z", "from": 0.95, "to": 4.2},
    "soot": {"at": 24, "half": 2.2, "top": -20, "foot": -12, "along": "z", "from": 4.2, "to": 7.6},
    "cat": {"at": -38, "half": 2.2, "top": -20, "foot": -12, "along": "z", "from": 4.2, "to": 7.6},
    "long": {"at": -20, "half": 2.2, "top": -46, "foot": -38, "along": "z", "from": 7.6, "to": 11.0},
    "short": {"at": 22, "half": 2.2, "top": -46, "foot": -38, "along": "z", "from": 7.6, "to": 11.0},
    "east": {"at": -44, "half": 2.2, "top": 48, "foot": 56, "along": "x", "from": 0.95, "to": 4.2},
    "west": {"at": -34, "half": 2.2, "top": -54, "foot": -62, "along": "x", "from": 0.95, "to": 4.2},
}
CISTERN = [(-38 + 4.4 * math.sin(i / 12 * math.tau), -37 + 3.6 * math.cos(i / 12 * math.tau)) for i in range(12)]
ring = lambda x, z, r, n=20: [(x + r * math.sin(i / n * math.tau), z + r * math.cos(i / n * math.tau)) for i in range(n)]

WAYS = {
    # Round the outside, and over the top of the town by its two side stairs.
    "round": [
        (0, 53), (-16, 51), (-34, 46), (-48, 38), (-60, 28), (-76, 24), (-88, 13), (-91, -6), (-87, -23), (-76, -33), (-63, -34),
    ],
    "east": [(0, 53), (16, 52), (34, 48), (50, 44), (64, 36), (80, 26), (88, 8), (88, -10), (80, -26), (70, -38), (57, -44)],
    "pedlar": [(70, -38), (66, -46), (63, -51)],
    "tavern": [(34, 48), (43, 54), (45.6, 63)],
    "elbow": [(0, 53), (-2, 44), (-16, 40), (-16, 15)],
    "lane": [(-24, 26), (-4, 26), (14, 27), (40, 27), (41, 15)],
    "vats": [(-88, 13), (-76, 3), (-76, -14), (-76, -33)],
}

write(
    "crookgable",
    BOXES,
    {
        "sand": {"coast": coast},
        "lawn": {"town": town},
        **{name: {name: one["outline"]} for name, one in STREETS.items()},
    },
    levels={"sand": 0.5, "lawn": 0.95, **{name: one["y"] for name, one in STREETS.items()}},
    streets={name: one["outline"] for name, one in STREETS.items()},
    back=BACK,
    flights=FLIGHTS,
    cistern={"y": 7.35, "outline": CISTERN},
    spots={"evening": (63.6, 60), "stack": (62, -58), "story": (-4, -70), "market": (4, 6)},
    ways=WAYS,
    waters={
        "roof-cistern": CISTERN,
        "harbour": [(-34, 90), (-30, 60), (-8, 54), (18, 57), (30, 84), (20, 100), (-20, 102)],
        "dark-water": ring(0, 0, 112, 28),
    },
)
