"""
The outlines of Wiseacre, the scholars' island (task 5.143). See `big_shape.py`.

A library as large as a cliff stands in the north-west and holds its two arms round a court, on three
shelves of slate that lie like books on a pile. Ink falls from the end of its north arm into a pool, and
runs south from there to the sea. West of it is the school, south the lane by the landing, in the west the
wing that nobody has been back to, in the south-west a crag of iron. East of it lie the chalk down, the
cove behind it and the flats. x is east and z is south, and the first camera looks from the south-east.
"""

import math

from big_shape import rough, write

LEVELS = {
    "sand": 0.5, "lawn": 0.95, "ink": 0.72, "first": 4.8, "second": 9.6, "third": 15.0, "heap": 8.0,
    "crag": 5.6, "yard": 3.0, "down": 4.4, "crest": 8.2,
}
BOXES = {
    "arrival": [-44, 62, 34, 122],
    "quad": [-44, 4, 34, 62],
    "court": [-44, -36, 34, 4],
    "shelves": [-44, -122, 34, -36],
    "corner": [-122, -122, -44, -42],
    "wing": [-122, -42, -44, 26],
    "crag": [-122, 26, -44, 122],
    "flats": [34, -6, 122, 122],
    "down": [34, -52, 122, -6],
    "cove": [34, -122, 122, -52],
}
#: Where the old places lie now.
SPOTS = {"lending-rocks": (103, -35), "brushwork-cove": (58, -72), "skyglass-flats": (74, 32), "lodestone-rock": (-70, 54)}
#: The middle of the drum under the observatory's dome, and the fronts of the two arms of books.
DOME = (-60, -74)
FRONTS = {"north": -72, "west": -58}
#: The books that the library is: how wide, how deep, how high over the third shelf, which cover, and whether one goes in.
#: The first eight stand in the north arm, from the drum to the east, and the others in the west arm, from the drum to the south.
TOMES = [
    (10.0, 14.6, 45, 0, 0), (8.0, 14.0, 53, 1, 0), (10.6, 14.8, 38, 2, 1), (7.4, 13.6, 46, 3, 0),
    (9.6, 14.6, 33, 4, 0), (8.2, 14.0, 37, 0, 0), (9.0, 14.4, 25, 1, 0), (7.4, 13.0, 29, 3, 0),
    (9.6, 13.6, 47, 3, 0), (8.0, 13.2, 39, 2, 0), (10.4, 14.0, 43, 0, 0), (7.6, 13.0, 28, 1, 0), (8.4, 13.4, 34, 4, 0),
]


def standing():
    """Where each of them stands: x and z of the middle of its back, and which way that looks."""
    out, x, z = [], -46.4, -61.2
    for i, (wide, *_rest) in enumerate(TOMES):
        nudge = (0.0, 0.9, -0.5, 0.5, -0.7, 0.3, -0.3, 0.7, 0.2, -0.8, 0.5, -0.4, 0.3)[i]
        if i < 8:
            out.append((x + wide / 2, FRONTS["north"] + nudge, 0))
            x += wide + 0.12
        else:
            out.append((FRONTS["west"] + nudge, z + wide / 2, 90))
            z += wide + 0.12
    return out

#: `turn`: which way it goes down, in degrees from +z over +x. x and z are the middle of its head.
STAIRS = {
    "grand": {"x": 4, "z": -30, "half": 4.4, "long": 8.4, "from": 4.8, "to": 0.95, "turn": 0},
    "first-north": {"x": -8, "z": -47.4, "half": 2.6, "long": 8.4, "from": 9.6, "to": 4.8, "turn": 0},
    "second-north": {"x": 11, "z": -61, "half": 2.4, "long": 9.2, "from": 15.0, "to": 9.6, "turn": 0},
    "first-west": {"x": -31, "z": -17, "half": 2.4, "long": 8.4, "from": 9.6, "to": 4.8, "turn": 90},
    "second-west": {"x": -45.6, "z": -30, "half": 2.4, "long": 9.2, "from": 15.0, "to": 9.6, "turn": 90},
    "court-west": {"x": -18, "z": -6, "half": 2.6, "long": 6.8, "from": 4.8, "to": 0.95, "turn": 90},
    "yard-south": {"x": -6, "z": 60.4, "half": 3.0, "long": 3.8, "from": 3.0, "to": 0.95, "turn": 0},
    "yard-north": {"x": -5, "z": 8.6, "half": 3.0, "long": 3.8, "from": 3.0, "to": 0.95, "turn": 180},
    "yard-east": {"x": 12.4, "z": 36, "half": 2.6, "long": 3.8, "from": 3.0, "to": 0.95, "turn": 90},
    "yard-west": {"x": -38, "z": 26, "half": 2.4, "long": 3.8, "from": 3.0, "to": 0.95, "turn": -90},
    "wing": {"x": -72, "z": 14.6, "half": 2.4, "long": 6.8, "from": 4.8, "to": 0.95, "turn": 0},
    "heap": {"x": -86.6, "z": -13, "half": 2.2, "long": 6.0, "from": 8.0, "to": 4.8, "turn": 90},
    "crag": {"x": -52, "z": 50, "half": 2.4, "long": 7.4, "from": 5.6, "to": 0.95, "turn": 90},
    "crag-north": {"x": -72, "z": 34.6, "half": 2.0, "long": 6.0, "from": 5.6, "to": 0.95, "turn": 180},
    "down-west": {"x": 44, "z": -28, "half": 2.4, "long": 6.0, "from": 4.4, "to": 0.95, "turn": -90},
    "crest-west": {"x": 56, "z": -30, "half": 2.4, "long": 7.0, "from": 8.2, "to": 4.4, "turn": -90},
    "crest-east": {"x": 78, "z": -30, "half": 2.2, "long": 7.0, "from": 8.2, "to": 4.4, "turn": 90},
    "down-north": {"x": 64, "z": -48, "half": 2.2, "long": 6.0, "from": 4.4, "to": 0.95, "turn": 180},
    "down-south": {"x": 60, "z": -12.6, "half": 2.2, "long": 6.0, "from": 4.4, "to": 0.95, "turn": 0},
}
#: Low bridges over the river of ink, from bank to bank.
BRIDGES = {
    "court": {"from": (23.4, -13), "to": (32.4, -13), "half": 2.0, "high": 0.95},
    "school": {"from": (19.4, 36), "to": (28.6, 36), "half": 2.2, "high": 0.95},
    "shore": {"from": (22.6, 78), "to": (31.8, 78), "half": 1.8, "high": 0.95},
}

INKWELL = {"x": 31.4, "z": -42, "r": 7.4}
#: The middle of the river, from the pool to the sea.
RIVER = [(30.6, -35), (29.2, -26), (28, -13), (26.4, 0), (24.4, 14), (23.8, 26), (24, 36), (25, 48), (26.2, 60), (27, 70), (27.2, 78), (27.6, 86), (28, 95)]
HALF = 3.1


def offset(line, by):
    """A line beside a line, to its left as one goes along it if `by` is above 0."""
    out = []
    for i, (x, z) in enumerate(line):
        (ax, az), (bx, bz) = line[max(0, i - 1)], line[min(len(line) - 1, i + 1)]
        long = math.hypot(bx - ax, bz - az)
        out.append((x + (bz - az) / long * by, z - (bx - ax) / long * by))
    return out


E_BANK, W_BANK = offset(RIVER, HALF), offset(RIVER, -HALF)


def shore_of_well():
    """The Inkwell from the west bank of its river round by the north to the east bank."""
    at = lambda p: math.atan2(p[0] - INKWELL["x"], p[1] - INKWELL["z"])
    a0, a1 = at(W_BANK[0]), at(E_BANK[0]) - math.tau
    out = []
    for i in range(1, 30):
        a = a0 + (a1 - a0) * i / 30
        # It reaches north in a tongue, to where the ink comes down.
        north = abs(math.pi - a % math.tau)
        r = INKWELL["r"] + 0.7 * math.sin(a * 3 + 1) + 0.4 * math.sin(a * 7) + 11.5 * math.exp(-((north / 0.3) ** 2))
        out.append((INKWELL["x"] + r * math.sin(a), INKWELL["z"] + r * math.cos(a)))
    return out


WELL = shore_of_well()
INK = {"well": [*W_BANK[:2][::-1], *WELL, *E_BANK[:2]], "river": [*W_BANK[1:], *E_BANK[1:][::-1]]}


def flats(a, r):
    """A spot of Skyglass Flats: a direction in degrees from +z over +x, and how far out."""
    x, z = SPOTS["skyglass-flats"]
    return (x + r * math.sin(math.radians(a)), z + r * math.cos(math.radians(a)))


def cove(x, z):
    cx, cz = SPOTS["brushwork-cove"]
    return (cx + x, cz + z)


#: The flats are whole, with their own rim, and the coast goes round behind them.
BEHIND = [flats(a, 33.6) for a in range(-52, -241, -12)]
WATER = [cove(14.6, -13.4), cove(10.6, -12.6), cove(9.4, -7), cove(8.9, -3), cove(5.0, -0.2), cove(0, 0.6), cove(-5.0, -0.2), cove(-8.9, -3), cove(-9.4, -7), cove(-10.6, -12.6), cove(-14.6, -13.4)]
KEEP = [(-4, 94, 10), (28, 92, 9), *[(x, z, 7) for x, z in BEHIND], *[(x, z, 3) for x, z in WATER], (93, -36, 5), (-100, 40, 6), (77, -74, 6)]
SAND = rough(
    [(-34, 90), (-18, 95), (-4, 95.4), (10, 95), (20, 93.4), (34, 92.6), (41, 84), (45, 72), (48, 60), *BEHIND, (101, 8), (101, -4), (99, -16), (96, -26), (94, -36), (93, -46), (89, -56), (82, -62), (79.4, -70), (78.6, -80), *WATER, (38, -82), (36, -89), (24, -93), (6, -94), (-14, -95), (-34, -95), (-54, -96), (-68, -95), (-79, -89), (-84, -78), (-83, -62), (-83, -46), (-89, -36), (-100, -31), (-109, -22), (-111, -8), (-109, 6), (-103, 17), (-99, 28), (-101, 40), (-101, 54), (-98, 68), (-90, 79), (-78, 86), (-64, 86), (-52, 81), (-44, 82)],
    151, 5, 1.0, KEEP,
)
INNER = [cove(14.4, -12), cove(9.8, -11.4), cove(8.6, -7), cove(8.2, -2.6), cove(4.6, 0.6), cove(0, 1.4), cove(-4.6, 0.6), cove(-8.2, -2.6), cove(-8.6, -7), cove(-9.8, -11.4), cove(-14.4, -12)]
#: The turf west of the ink, with the library on it, and east of it, with the down.
WEST = [(-6, 88), (8, 88), (18, 87.4), *W_BANK[-2::-1], *WELL[:15]]
EAST = [*WELL[15:], *E_BANK[:-1], (36, 86), (38.6, 78), (41.6, 68), (45, 58)]
ROUND_FLATS = [flats(a, 36.4) for a in range(-60, -236, -11)]
TURF_WEST = rough([*WEST, (31.4, -64), (33, -70), (32.4, -84), (22, -89.4), (6, -91), (-14, -92), (-34, -92), (-54, -92.6), (-67, -91.6), (-76, -86), (-80.4, -77), (-79.6, -62), (-79.6, -46), (-85, -33), (-98, -27.6), (-105.6, -20), (-107, -8), (-105, 4), (-99, 14), (-94, 24), (-96, 38), (-96, 54), (-93, 66), (-86, 75), (-76, 80.6), (-64, 80.6), (-53, 77), (-44, 77.6), (-34, 84), (-18, 88)], 152, 5, 0.6, [*KEEP, *[(x, z, 5) for x, z in (*W_BANK, *WELL)]])
TURF_EAST = rough([*EAST, *ROUND_FLATS, (97, 6), (97, -6), (95, -17), (92, -27), (90.6, -37), (89, -46), (84, -54), (77.6, -60), (75.4, -68), (75.6, -76), *INNER, (40.4, -78), (39, -70), (39.4, -65), (36, -64)], 153, 5, 0.6, [*KEEP, *[(x, z, 5) for x, z in (*E_BANK, *WELL, *ROUND_FLATS)], *[(x, z, 3) for x, z in INNER]])

# --- The three shelves of the library, which hold a court between them ---------------------------------
FIRST = rough([(22, -88.6), (4, -90), (-20, -91), (-54, -91), (-66, -90), (-75, -84.6), (-79, -76), (-78, -60), (-78, -45), (-84, -31), (-97, -25.6), (-103.6, -18), (-104.6, -7), (-102, 3), (-96, 10), (-84, 13.8), (-72, 14.6), (-62, 13), (-55, 7), (-46, 2.4), (-32, 1), (-22, -1), (-18, -6), (-18.6, -14), (-16, -24), (-8, -29), (4, -30), (13, -31), (20, -35), (23.4, -44), (25.4, -58), (28, -70), (28, -84)], 161, 5, 0.7, [(4, -30, 7), (-18, -6, 5), (-72, 14.6, 5)])
SECOND = rough([(23, -87), (4, -88.6), (-20, -89.6), (-54, -89.6), (-65, -88.6), (-73.6, -83.4), (-77.4, -75), (-76.4, -60), (-76.4, -44), (-75, -30), (-74, -16), (-66, -8), (-52, -6.4), (-38, -7), (-31.6, -11), (-31, -17), (-32, -27), (-29.4, -38), (-21, -45), (-8, -47.4), (4, -47.6), (15, -50), (21, -56), (24, -66), (26, -76)], 162, 5, 0.6, [(-8, -47.4, 6), (-31, -17, 6)])
THIRD = rough([(27, -64), (30.6, -67), (31, -74), (28.6, -82), (22, -85.6), (4, -87.2), (-20, -88.2), (-54, -88.2), (-64, -87.4), (-72.4, -82), (-76, -74), (-75, -60), (-75, -44), (-73.6, -30), (-72.4, -18), (-66, -12), (-54, -11), (-47.4, -14), (-45.6, -22), (-45.6, -32), (-46.6, -44), (-43, -54), (-34, -60), (-20, -62), (-4, -60.6), (11, -61), (20, -62)], 163, 5, 0.5, [(11, -61, 5), (-45.6, -30, 6), (29, -66, 7)])
HEAP = rough([(-101, -18), (-95, -22.4), (-88, -21), (-86.6, -13), (-87, -4), (-93, 1), (-100, -1), (-102.4, -9)], 164, 4, 0.5, [(-86.6, -13, 5)])
CRAG = rough([(-52, 50), (-52.6, 60), (-57, 70), (-66, 76), (-77, 76.4), (-87, 71), (-92.4, 61), (-93, 49), (-89, 39.6), (-81, 34.8), (-72, 34.6), (-62, 36), (-54, 42)], 165, 5, 0.8, [(-52, 50, 5), (-72, 34.6, 5)])
#: The chalk down with its crest, between the flats and the cove.
DOWN = rough([(44, -28), (45.4, -38), (49.4, -45), (56, -48), (70, -48), (80, -45), (86.6, -38), (89, -27), (91, -16), (88, -9), (79, -9.4), (70, -11.4), (60, -12.6), (50, -14), (44.6, -20)], 166, 5, 0.7, [(44, -28, 5), (64, -48, 5), (60, -12.6, 5)])
CREST = rough([(56, -30), (56.6, -38), (62, -42.6), (70, -43), (77, -39), (78, -30), (77.4, -22), (71, -17.6), (62, -18), (56.4, -23)], 167, 4, 0.5, [(56, -30, 5), (78, -30, 5)])
#: The school stands on a yard of its own, a man's height over the lawns.
YARD = rough([(-6, 60.4), (4, 60.4), (12, 59.6), (12.6, 48), (12.4, 36), (12.6, 22), (12, 9.6), (4, 8.6), (-5, 8.6), (-18, 8.6), (-30, 9.6), (-37.4, 12), (-38, 26), (-38, 42), (-37.4, 56), (-30, 60), (-18, 60.4)], 168, 6, 0.0)
#: Each kind of high ground: how high, on what it lies, and its outline. The highest come first.
HIGH = {
    "third": ("third", "second", THIRD),
    "second": ("second", "first", SECOND),
    "heap": ("heap", "first", HEAP),
    "first": ("first", "lawn", FIRST),
    "crest": ("crest", "down", CREST),
    "down": ("down", "lawn", DOWN),
    "crag": ("crag", "lawn", CRAG),
    "yard": ("yard", "lawn", YARD),
}

#: The pool round the lodestone, let into the crag.
LAGOON = [(0, 10.94), (3.74, 10.28), (7.02, 8.36), (9.49, 5.48), (10.72, 1.89), (10.96, -1.93), (9.86, -5.69), (7.16, -8.54), (3.8, -10.44), (0, -11.23), (-3.9, -10.7), (-7, -8.35), (-9.96, -5.75), (-11.19, -1.97), (-11.19, 1.97), (-9.84, 5.68), (-7.03, 8.37), (-3.71, 10.2)]
HOLES = {"lagoon": [(SPOTS["lodestone-rock"][0] + x, SPOTS["lodestone-rock"][1] + z) for x, z in LAGOON]}

WAYS = {
    "landing": [(-4, 94), (-4, 84), (-4, 74), (-5, 64), (-6, 54)],
    "lane": [(-4, 77), (-16, 77.4), (-30, 75), (-42, 72), (-47, 64), (-46.6, 54), (-47, 50)],
    "shore": [(-4, 81), (8, 80), (22.6, 78)],
    "far-shore": [(31.8, 78), (36, 72), (37, 60), (36, 48), (35, 36), (34.6, 20), (35.4, 6), (36, -8), (36, -13)],
    "quad": [(-6, 54), (-6.6, 42), (-6, 24), (-5, 8.6), (-4, 2), (2, -4), (4, -13), (4, -21.6)],
    "school": [(-6, 36), (8, 36), (19.4, 36)],
    "yard-west": [(-6, 26), (-20, 26), (-38, 26), (-47, 27)],
    "flats": [(28.6, 36), (35, 36), (40, 37)],
    "court": [(4, -13), (14, -13), (23.4, -13)],
    "over": [(32.4, -13), (36, -13), (36.4, -24), (38, -28)],
    "west": [(-46.6, 54), (-46, 42), (-48, 30), (-58, 25), (-72, 24)],
    "wing": [(-72, 21.4), (-72, 14.6), (-72, 4), (-70, -2), (-58, -1), (-44, -3), (-30, -5), (-18, -6)],
    "aisle": [(-72, 4), (-79, -4), (-80.6, -13), (-86.6, -13), (-94, -11)],
    "crag-north": [(-72, 24), (-72, 28.6), (-72, 34.6), (-72, 38)],
    "crag": [(-47, 50), (-52, 50), (-55, 50)],
    "ring": [(-55, 50), (-55, 60), (-63, 68), (-76, 69), (-85.4, 60), (-85.6, 48), (-79, 40), (-72, 38), (-61, 40.6), (-55, 50)],
    "west-shore": [(-72, 24), (-86, 24), (-96, 30), (-100, 40)],
    "first": [(4, -30), (4, -35), (-8, -36), (-8, -39), (-16, -34), (-23, -22), (-22.6, -17), (-21, -8), (-18, -6)],
    "first-east": [(4, -35), (14, -39), (18, -44)],
    "second": [(-8, -47.4), (-8, -51), (2, -51), (11, -49.4), (11, -51.8)],
    "second-west": [(-8, -51), (-22, -50), (-34, -40), (-36.4, -30), (-34, -17), (-31, -17)],
    "third": [(11, -61), (11, -66), (22, -68), (27, -70)],
    "third-west": [(11, -66), (-6, -66), (-26, -66), (-42, -62), (-51, -50), (-51, -30), (-51, -18)],
    "third-stair": [(-51, -30), (-45.6, -30)],
    "down": [(44, -28), (48, -29), (56, -30)],
    "crest": [(56, -30), (67, -30), (78, -30)],
    "down-east": [(85, -30), (87, -34), (86, -37)],
    "down-north": [(85, -30), (83, -40), (74, -45.6), (64, -45), (64, -48)],
    "down-south": [(48, -29), (50, -20), (60, -16), (60, -12.6)],
    "bench": [(60, -6.6), (50, -4), (40, -2), (36, -8)],
    "cove": [(64, -54), (62, -58), (52, -60), (42, -64), (42, -72)],
    "cove-east": [(62, -58), (72, -62), (74, -72)],
    "inkwell": [(42, -64), (41, -54), (43, -46), (41.4, -37), (38, -28)],
    "rocks": [(78, -8), (90, -4), (95, -14), (92, -26), (92, -34)],
    "bench-east": [(60, -6.6), (72, -7), (78, -8)],
}

if __name__ == "__main__":
    write(
        "wiseacre",
        BOXES,
        {"sand": {"coast": SAND}, "lawn": {"west": TURF_WEST, "east": TURF_EAST}, **{key: {key: corners} for key, (_, _, corners) in HIGH.items()}},
        levels=LEVELS,
        sand=SAND,
        turf={"west": TURF_WEST, "east": TURF_EAST},
        high={key: {"level": level, "on": on, "line": corners} for key, (level, on, corners) in HIGH.items()},
        holes=HOLES,
        spots=SPOTS,
        stairs=STAIRS,
        bridges=BRIDGES,
        inkwell=INKWELL,
        ink=INK,
        dome=DOME,
        tomes=[{"wide": w, "deep": d, "high": h, "cover": c, "door": k, "x": x, "z": z, "turn": t} for (w, d, h, c, k), (x, z, t) in zip(TOMES, standing())],
        ways=WAYS,
    )
