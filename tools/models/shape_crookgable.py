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
# No edge is a straight one: a house juts out, the next hangs back, and where two jut out
# beside one that does not, the lane before it ends there.
STREETS = {
    "upper": {
        "y": 4.2,
        "outline": [
            (-54, 9), (-46.4, 9), (-46.4, 6), (-38, 6), (-38, 24), (-34.4, 24), (-34.4, 29), (-38, 29), (-38, 35), (-28, 35), (-28, 29), (-32.6, 29),
            (-32.6, 24), (-29, 24), (-29, 7), (-26, 7), (-26, 10), (-18.4, 10), (-18.4, 6), (-13.6, 6), (-13.6, 8.5), (-6, 8.5), (-6, 10.5), (1.4, 10.5),
            (1.4, 6), (8.8, 6), (8.8, 11), (16.4, 11), (16.4, 7.5), (24, 7.5), (24, 21), (33, 21), (33, 9), (38.6, 9), (38.6, 6), (48, 6),
            (48, -58), (45, -80), (33, -86), (18, -91), (0, -93), (-20, -91), (-37, -85), (-47, -77), (-52, -68), (-54, -56),
        ],
    },
    "slates": {
        "y": 7.6,
        "outline": [
            (-46, -20), (-35.6, -20), (-35.6, -16.5), (-28, -16.5), (-28, -18.5), (-20.2, -18.5), (-20.2, -15), (-12, -15), (-12, -7), (-3, -7),
            (-3, -16.5), (4.6, -16.5), (4.6, -19.5), (12.2, -19.5), (12.2, -16), (21.6, -16), (21.6, -20), (26.4, -20), (26.4, -17), (34, -17), (34, -20),
            (38, -20), (38, -58), (38, -78), (31, -83), (17, -88), (0, -90), (-19, -88), (-34, -82), (-43, -74), (-46, -60),
        ],
    },
    "crown": {
        "y": 11.0,
        "outline": [
            (-34, -43), (-26.4, -43), (-26.4, -46), (-17.6, -46), (-17.6, -42.5), (-10, -42.5), (-10, -45), (-2.4, -45), (-2.4, -42.5), (8, -42.5),
            (8, -34), (17, -34), (17, -46), (27, -46), (27, -80), (15, -84.6), (0, -87), (-17, -84.6), (-30, -78), (-34, -70),
        ],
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
    # The lanes. None of them is straight for longer than a house is wide, and five of them end at a wall.
    "elbow": [(0, 53), (-3, 46), (-10, 42.5), (-14, 37), (-18.5, 32), (-14.5, 26), (-17.6, 20), (-16, 14.6)],
    "lane": [(-14.5, 26), (-6, 29), (3, 25), (11, 29.5), (19, 26), (28, 29), (37, 25), (41, 15)],
    "gate": [(3, 25), (0.6, 19), (4.4, 14), (4.4, 8.6)],
    "hook": [(28, 29), (31, 35.5), (23.5, 40), (23, 50.6)],
    "sump": [(19, 26), (21.6, 19), (19, 11.4)],
    "hush": [(-43, 41.5), (-41.4, 34), (-46, 27), (-42, 20), (-43, 10)],
    "vats": [(-88, 13), (-76, 3), (-76, -14), (-76, -33)],
    "steep": [(-60, 28), (-63, 18), (-59, 10), (-66, 3), (-76, 3)],
    "crook": [(64, 36), (61, 28), (68, 20), (61, 12), (67, 3), (60.5, -6), (68, -14), (61.4, -23), (65, -32), (57, -44)],
    "rung": [(68, 20), (76, 22.5), (85, 16)],
    "cross": [(67, 3), (77, 5.6), (88, 2)],
    "stile": [(68, -14), (77, -10.6), (87, -14)],
    "blind": [(61, 12), (54.6, 14.4), (51, 9)],
    "blot": [(60.5, -6), (54, -3), (51, -9)],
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
