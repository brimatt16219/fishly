"""The outlines of Simmerdown, the hot-spring island (task 5.133). See `big_shape.py`."""

import json
import math
import os

from big_shape import _PLACES, rough, write

BOXES = {
    "street": (-44, 32, 50, 104),
    "garden": (-36, -14, 50, 32),
    "kettle": (-36, -66, 50, -14),
    "forts": (-111, -66, -36, 32),
    "drying": (-111, 32, -44, 104),
    "sands": (50, -16, 114, 94),
    "knoll": (50, -90, 114, -16),
    "back": (-60, -112, 50, -66),
}
LEVELS = {"sand": 0.5, "lawn": 0.95, "garden": 4.05, "upper": 7.15, "top": 10.25, "knoll": 7.15}
# How far one flight of its stairs goes up, and how long it is.
RISE, RUN = 3.1, 5.2

KETTLE = (6, -30)
FORTS = (-74, 4)
KNOLL = (88, -42)

# From the north round by the east: the shrine's head, the raft's inlet, the sands, the
# street's shore, the drying green, the outer arm of the forts, and their bay.
COAST = [
    (0, -104), (28, -99), (46, -91), (57, -74), (66, -63), (80, -65), (94, -63), (105, -54), (108, -40),
    (102, -28), (92, -21), (82, -19.6), (70, -19), (58, -17.4), (56, -15.6), (56, -6.4), (66, -5), (74, 1),
    (79, 12), (85, 26), (93, 40), (95, 55), (89, 69), (75, 81), (54, 89), (30, 93), (10, 90), (-10, 91),
    (-30, 90), (-50, 83), (-68, 74), (-84, 59), (-96, 41), (-101, 22), (-99, 6), (-94, -7), (-89, -8.6),
    (-84.6, -2), (-84.6, 5), (-83, 11), (-78, 15.6), (-70, 15.6), (-65, 11), (-63.4, 4), (-63.4, -3),
    (-62, -7), (-57, -14), (-55, -26), (-59, -36), (-68, -45), (-71, -54), (-65, -63), (-57, -70), (-44, -88), (-26, -97),
]
LAWN = [
    (0, -97.4), (24, -93), (41, -86), (51, -73), (62, -57), (80, -60), (92, -58), (100, -50), (102.6, -40),
    (97, -30), (88, -25.6), (72, -24), (58, -22), (47, -17), (47, 1), (58, 4), (66, 12), (68, 24), (62, 38),
    (58, 54), (52, 70), (40, 80), (24, 84), (10, 83), (-10, 84), (-30, 83), (-48, 77), (-65, 68), (-79, 55),
    (-90, 39), (-95, 22), (-93, 8), (-88, 0), (-85.4, 5), (-83.6, 11.6), (-78.4, 16.4), (-69.6, 16.4),
    (-64.4, 11.6), (-62.6, 4), (-62.4, -4), (-57, -8), (-53, -16), (-51.4, -28), (-55, -39), (-62, -48), (-64, -56),
    (-57, -65), (-48, -74), (-38, -85), (-24, -92),
]
GARDEN = [
    (-44, 28), (-22, 34), (-6, 37), (10, 37), (30, 36), (51.4, 33.4), (52.6, 21), (52.6, 11), (53, 0), (53, -20), (56, -31),
    (59, -31), (69, -31), (80, -33), (80, -51), (68, -53), (56, -57), (49, -72), (26, -86), (6, -91), (-6, -91), (-18, -88),
    (-30, -80), (-40, -66), (-46, -50), (-50, -38), (-51.6, -28), (-51.4, -10), (-49.6, 4), (-50, 18),
]
UPPER = [
    (-42.6, -34), (-42.4, -17), (-40, -9), (-35, -3.8), (-27, -4.6), (-20, -8.4), (-15.4, -17), (-12, -24), KETTLE,
    (16, -36), (24, -45), (27, -45), (34, -45), (39, -50), (38, -61), (28, -72), (8, -79), (0, -79), (-15, -77), (-31, -65), (-39, -50),
]
TOP = [(-21, -26), (-10, -23), KETTLE, (14, -44), (17, -47), (17, -53), (8, -60), (0, -60), (-14, -58), (-22, -46)]
KNOLL_TOP = [
    (76.4, -38), (76.4, -46), (79, -54), (87, -57.4), (96, -53.6), (100, -44), (97.6, -34), (89, -29.4), (80, -31.6),
]

# The warm river, from under the spout to the thicket: the middle of it, and half its width.
RIVER = [
    (-7, -12.4, 4.4), (-10.6, -8.4, 4.3), (-15, -4.4, 3.2), (-20.6, -1.6, 2.7), (-27, 0.2, 2.6), (-34, 0.6, 2.6), (-40.6, -3.4, 2.6),
    (-44.6, -9.6, 2.6), (-46.4, -17, 2.6), (-46.8, -25, 2.6), (-46.6, -30, 2.6),
]
# Where it comes out of the rock again, and where the rafts end.
OUT = [(54, -11), (60, -11), (66, -11), (72, -8.4), (76.6, -3.6), (80.4, 2), (83.6, 8), (86, 13)]


def curve(points, every):
    """A line through some spots, bent softly, with a corner about every so many metres."""
    out, count = [], len(points)
    for i in range(count - 1):
        p0, p1, p2, p3 = (points[max(0, min(count - 1, i + k))] for k in (-1, 0, 1, 2))
        steps = max(1, round(math.dist(p1[:2], p2[:2]) / every))
        for s in range(steps):
            t = s / steps
            out.append(tuple(
                0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3)
                for a, b, c, d in zip(p0, p1, p2, p3)
            ))
    return [*out, points[-1]]


def banks(course):
    """The outline of a river: down one side of its middle, and up the other."""
    left, right = [], []
    for i, (x, z, half) in enumerate(course):
        ax, az, _ = course[max(0, i - 1)]
        bx, bz, _ = course[min(len(course) - 1, i + 1)]
        long = math.hypot(bx - ax, bz - az) or 1
        nx, nz = -(bz - az) / long, (bx - ax) / long
        left.append((x + nx * half, z + nz * half))
        right.append((x - nx * half, z - nz * half))
    (x, z, half), (bx, bz, _) = course[0], course[1]
    long = math.hypot(bx - x, bz - z)
    ux, uz = (x - bx) / long, (z - bz) / long
    round_ = []
    for a in (30, 60, 90, 120, 150):
        # From the right bank round behind the head of it to the left one.
        s, c = math.sin(math.radians(a)), math.cos(math.radians(a))
        nx, nz = uz, -ux
        round_.append((x + (ux * s + nx * c * -1) * half, z + (uz * s + nz * c * -1) * half))
    if math.dist(round_[0], right[0]) > math.dist(round_[-1], right[0]):
        round_.reverse()
    return left + right[::-1] + round_


ring = lambda x, z, r, n=16, turn=0.0: [
    (x + r * math.sin(turn + i / n * math.tau), z + r * math.cos(turn + i / n * math.tau)) for i in range(n)
]
bath = lambda x, z, r, seed, long=1.0: rough([(x + (px - x) * long, pz) for px, pz in ring(x, z, r, 12)], seed, 9, 0, ())
BATHS = {
    # The one that everybody may walk into, and those with fish in them.
    "soak": bath(26, 12, 4.6, 1, 1.25),
    "plum": bath(-24, 18, 4.4, 2, 1.2),
    "stone": bath(41, -8.8, 3.6, 3),
    "high": bath(30.6, -60.4, 3.6, 4, 1.1),
    "house": bath(-28, 55, 4.6, 5, 1.2),
    "staff": bath(-39.6, -57, 1.9, 6),
}
# Each flight: the middle of its top, at the edge, and the way it goes down, in degrees from +z towards +x.
STAIRS = {
    "main": {"at": (2, 37), "turn": 0, "foot": "lawn"},
    "west": {"at": (-49.8, 12), "turn": -90, "foot": "lawn"},
    "east": {"at": (52.6, 15.6), "turn": 90, "foot": "lawn"},
    "north": {"at": (0, -91), "turn": 180, "foot": "lawn"},
    "shrine": {"at": (64, -31), "turn": 0, "foot": "lawn"},
    "wing": {"at": (30.6, -45), "turn": 0, "foot": "garden"},
    "ridge": {"at": (4, -79), "turn": 180, "foot": "garden"},
    "flame": {"at": (76.4, -42), "turn": -90, "foot": "garden"},
    "rim": {"at": (17, -50), "turn": 90, "foot": "upper"},
    "crown": {"at": (4, -60), "turn": 180, "foot": "upper"},
}
WAYS = {
    "street": [(2, 92), (2, 80), (2, 66), (2, 52), (2, 43)],
    "cross": [(-84, 44), (-70, 52), (-54, 58), (-40, 64), (-20, 66), (2, 65), (22, 64), (38, 58), (49, 47), (56, 34), (59, 16)],
    "west": [(-70, 52), (-62, 38), (-57, 26), (-57, 12), (-55.6, 0), (-52, -6)],
    "arm": [(-84, 44), (-91, 32), (-92, 20), (-96, 12)],
    "forts": [(-57, 12), (-62, 14)],
    "beach": [(56, 34), (66, 35), (78, 46), (74, 62), (60, 76)],
    "jetty": [(78, 46), (92, 45)],
    "porch": [(-17, 48.6), (-17, 65.6)],
    "landing": [(59, 16), (66, 12), (76, 12)],
    "flame": [(90, -21), (80, -23.4), (64, -26)],
    "back": [(0, -102), (0, -96)],
}
GARDEN_WAYS = {
    "axis": [(2, 36), (2, 24), (4, 10), (6, -4), (8, -13)],
    "pools": [(2, 24), (-12, 26), (-28, 25), (-40, 20), (-48, 12)],
    "east": [(4, 10), (14, 4), (30, 3), (42, 8), (51.6, 15.6)],
    "wing": [(14, 4), (24, -10), (28, -24), (30, -40)],
    "raft": [(6, -4), (-2, -5)],
    "neck": [(28, -24), (40, -28), (52, -38), (64, -41), (72, -42)],
    "stair": [(64, -31), (64, -41)],
    "north": [(0, -90), (2, -84)],
    "nook": [(0, -87), (-14, -83), (-28, -75), (-37, -65), (-39.6, -60.6)],
}
UPPER_WAYS = {
    "wing": [(30.6, -46), (29, -51), (22, -50)],
    "ridge": [(4, -78), (4, -72), (4, -65)],
    "round": [(22, -51), (20.6, -62), (13, -70), (4, -72), (-12, -68), (-26, -56), (-31, -40), (-30, -22), (-26, -12)],
}
TOP_WAYS = {"rim": [(16, -50), (6, -50), (4, -59)], "west": [(6, -50), (-6, -46), (-12, -36), (-10, -30)]}
KNOLL_WAYS = {"flame": [(76, -42), (80, -41), (88, -36)]}

course = curve(RIVER, 1.6)
keep = [(56, -11, 6), (*FORTS, 24), (0, -104, 5), (2, 92, 6), (90, -21, 6), (-101, 18, 6), (94, 45, 5), (79, 12, 5)]
stairs_kept = [(*one["at"], 4.4) for one in STAIRS.values()]
coast = rough(COAST, 7, 4.8, 0.7, keep)
write(
    "simmerdown",
    BOXES,
    {
        "sand": {"coast": coast},
        "lawn": {"moss": rough(LAWN, 11, 4.4, 0.5, [(*FORTS, 24), (50, -8, 9)])},
        "garden": {"garden": rough(GARDEN, 12, 4.0, 0.45, stairs_kept)},
        "upper": {"upper": rough(UPPER, 13, 4.0, 0.4, [*stairs_kept, (*KETTLE, 13)])},
        "top": {"top": rough(TOP, 14, 4.0, 0.35, [*stairs_kept, (*KETTLE, 13)])},
        "knoll": {"knoll": rough(KNOLL_TOP, 15, 4.0, 0.4, stairs_kept)},
    },
    # The same edges whole, for the walls along them.
    edges={
        "garden": rough(GARDEN, 12, 4.0, 0.45, stairs_kept),
        "upper": rough(UPPER, 13, 4.0, 0.4, [*stairs_kept, (*KETTLE, 13)]),
        "top": rough(TOP, 14, 4.0, 0.35, [*stairs_kept, (*KETTLE, 13)]),
        "knoll": rough(KNOLL_TOP, 15, 4.0, 0.4, stairs_kept),
    },
    levels=LEVELS,
    stairs=STAIRS,
    baths=BATHS,
    river={"outline": banks(course), "course": [(x, z) for x, z, _ in course]},
    start=[(x, z) for x, z, _ in curve([(-7.4, -11.8, 0), *RIVER[1:]], 1.0)],
    end=curve(OUT, 1.0),
    kettle={"x": KETTLE[0], "z": KETTLE[1], "outer": 11, "inner": 7.8, "rim": ring(*KETTLE, 10.9, 24, 0.13), "pool": ring(*KETTLE, 7.6, 20)},
    # Under the shrine, a step over the knoll. Round the middle of the knoll, as it always was.
    terrace=[(-5, 0.6), (-5.8, -3.2), (-3, -6.6), (3, -6.8), (5.9, -3.2), (5, 0.6), (2, 1.8), (-2, 1.8)],
    spots={"kettle": KETTLE, "forts": FORTS, "knoll": KNOLL, "gap": (54.4, -11), "arrive": (79, 13)},
    ways=WAYS,
    gardenWays=GARDEN_WAYS,
    upperWays=UPPER_WAYS,
    topWays=TOP_WAYS,
    knollWays=KNOLL_WAYS,
)

if __name__ == "__main__" and os.environ.get("PLOT"):
    from PIL import Image, ImageDraw

    with open(os.path.join(_PLACES, "simmerdown.json"), encoding="utf-8") as file:
        shape = json.load(file)
    k = 6
    to = lambda p: ((p[0] + 116) * k, (p[1] + 116) * k)
    image = Image.new("RGB", (232 * k, 232 * k), "#3f7f97")
    draw = ImageDraw.Draw(image)
    colours = {"sand": "#c8b890", "lawn": "#5a7a44", "garden": "#7a9450", "upper": "#98a860", "top": "#b8b478", "knoll": "#98a860"}
    for kind, colour in colours.items():
        for part in shape["parts"].values():
            for piece in part[kind].values():
                draw.polygon([to(p) for p in piece], fill=colour, outline="#223")
    for one in [shape["river"]["outline"], *shape["baths"].values()]:
        draw.polygon([to(p) for p in one], fill="#60c8c8", outline="#114")
    for group in ("ways", "gardenWays", "upperWays", "topWays", "knollWays"):
        for one in shape[group].values():
            draw.line([to(p) for p in one], fill="#e8d8a0", width=8)
    for line in (shape["start"], shape["end"]):
        draw.line([to(p) for p in line], fill="#c02020", width=2)
    for x, z, r in ((*KETTLE, 11), (*KETTLE, 7.8)):
        draw.ellipse([*to((x - r, z - r)), *to((x + r, z + r))], outline="black", width=3)
    with open(os.path.join(_PLACES, "fortPretend.json"), encoding="utf-8") as file:
        fort = json.load(file)
    draw.polygon([to((x + FORTS[0], z + FORTS[1])) for x, z in fort["land"]], outline="red", width=3)
    for one in STAIRS.values():
        (x, z), turn = one["at"], math.radians(one["turn"])
        ox, oz = math.sin(turn), math.cos(turn)
        draw.polygon([to((x + oz * s * 2 + ox * d, z - ox * s * 2 + oz * d)) for s, d in ((-1, 0), (1, 0), (1, RUN), (-1, RUN))], fill="#ddd", outline="black")
    for x0, z0, x1, z1 in BOXES.values():
        draw.rectangle([*to((x0, z0)), *to((x1, z1))], outline="white")
    image.save(os.environ["PLOT"])
