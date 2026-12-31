"""
The outlines of Gracefall, the ruined palace (task 5.140). See `big_shape.py`.

Three heights: the Carriage Steps by the sea, the gardens, and the palace on its terrace with the
great dome over it. The camera looks from the south-east at first, so the dome stands in the north,
open to that side. The Unmoved is the west garden; Dullstone, Seven Alone and Turnturtle lie in the
water round it.
"""

import math

from big_shape import rough, write

BOXES = {
    "front": (-30, 48, 32, 108),
    "pools": (-30, -22, 32, 48),
    "west": (-108, -20, -30, 40),
    "turtle": (-108, 40, -30, 108),
    "maze": (32, -22, 108, 30),
    "seven": (32, 30, 108, 108),
    "dome": (-38, -108, 44, -22),
    "gallery": (-108, -108, -38, -20),
    "dull": (44, -108, 108, -22),
}
LEVELS = {"shore": 1.2, "garden": 3.0, "terrace": 8.0}
SPOTS = {"unmoved": (-62, 8), "dullstone": (68, -64), "seven": (56, 56), "turtle": (-58, 60)}

# --- What is built square: the middle of the head, half the width, how far down, which way ------
STAIRS = {
    "grand": {"x": -6, "z": -22, "half": 8, "long": 10, "turn": 0, "from": 8.0, "to": 3.0},
    "front": {"x": -6, "z": 48, "half": 5, "long": 4, "turn": 0, "from": 3.0, "to": 1.2},
    "gallery": {"x": -62, "z": -29, "half": 2.2, "long": 10, "turn": 0, "from": 8.0, "to": 3.0},
    "rose": {"x": 44, "z": -38, "half": 2.2, "long": 10, "turn": 90, "from": 8.0, "to": 3.0},
    "side": {"x": -87.4, "z": 2, "half": 1.35, "long": 5, "turn": -90, "from": 3.0, "to": 0.8},
}
# Bridges: from and to, and how high both ends are.
BRIDGES = {
    "turtle": {"from": (-25.4, 64.4), "to": (-35, 68.6), "half": 1.6, "high": (1.2, 0.5)},
    "dullstone": {"from": (59.6, -48.4), "to": (59.6, -56.2), "half": 1.6, "high": (3.0, 0.95)},
}
#: The fallen columns, out to the first rock of Seven Alone.
CAUSEWAY = [(19.6, 60), (30, 70), (38, 78), (52.2, 79)]
DOME = {"x": -6, "z": -58, "r": 30, "drum": 17, "high": 70}
#: Rain on the floor of the ballroom, under the hole in the roof.
RAIN = [(1.5, -37.5), (7.5, -38.8), (12, -42.5), (13.6, -47.6), (11.6, -52.6), (7, -55.4), (1.6, -55), (-3, -52), (-5.4, -47.2), (-4.6, -42), (-2, -39)]
POOLS = {
    "long-upper": (-11, -4, -1, 14),
    "long-lower": (-11, 22, -1, 41),
    "west": (-22.4, -2, -17.6, 40),
    "east": (5.6, -2, 10.4, 40),
}
MAZE = {"x": 60, "z": -4, "cell": 3.5, "count": 11, "middle": 3, "pool": 2.6}
GALLERY = {"x": -64, "z": -45, "wide": 43, "deep": 19}
ROSE = {"x": 34, "z": -42, "wide": 15, "deep": 23}
DOOR = {"x": -24, "z": -22}

# --- The ground --------------------------------------------------------------------------------
KEEP = [(-6, 48, 14), (-25.6, 63, 4), (-6, 68, 6), (19.6, 60, 4), (59.6, -48.4, 4), (-87, 2, 5)]
FRONT = rough([(-26, 47), (15, 47), (20, 50), (21, 56), (20, 63), (15, 67), (2, 68), (-14, 68), (-22, 67.4), (-25.8, 65.6), (-25.6, 60), (-26.6, 54)], 3, 4.4, 0.5, KEEP)
GARDEN = rough(
    [(-27, 48), (16, 48), (22, 46), (28, 38), (31, 31), (36, 28.6), (50, 27), (66, 27), (80, 24), (88, 14), (91, 0), (89, -16), (84, -28), (74, -33), (64, -34), (62.4, -40), (62, -48.4), (56.8, -48.4), (52, -55), (46, -60), (38, -68), (30, -80), (18, -91), (2, -97), (-14, -97), (-30, -92), (-42, -83), (-49, -69), (-66, -66), (-84, -62), (-93, -50), (-92, -34), (-88, -22), (-87, -6), (-87, 9), (-85, 22), (-74, 31), (-58, 33), (-42, 34), (-32, 39)],
    17, 4.6, 0.8, KEEP,
)
TERRACE = [(-38, -22), (28, -22), (38, -25), (44, -31), (44, -45), (41, -55), (34, -65), (27, -77), (16, -87.6), (2, -93.4), (-14, -93.4), (-28, -88), (-39, -79), (-45, -66), (-64, -62), (-82, -58), (-89, -49), (-88, -36), (-83, -29), (-60, -29), (-41, -29)]


def box(x0, z0, x1, z1):
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]


def oval(x, z, r, count, turn=0.0):
    return [(x + r * math.sin((i + turn) / count * math.tau), z + r * math.cos((i + turn) / count * math.tau)) for i in range(count)]


WAYS = {
    "landing": [(-6, 72), (-6, 46), (-6, 43.6)],
    "west-walk": [(-6, 43.8), (-14.2, 43.8), (-14.2, 18), (-14.2, -7), (-6, -8.4)],
    "east-walk": [(-6, 43.8), (2.2, 43.8), (2.2, 18), (2.2, -7), (-6, -8.4)],
    "cross": [(-37, 18), (-14.2, 18), (2.2, 18), (25, 18), (34, 8), (37, -4), (41, -4)],
    "grand": [(-6, -8.4), (-6, -26), (-2, -33)],
    "terrace": [(-62, -33), (-62, -31), (-40, -31), (-34, -26), (-6, -25.4), (24, -26), (36, -30), (40, -38), (44, -38)],
    "gallery": [(-62, -31), (-62, -17), (-62, -16.2), (-38, -16.2), (-34, 2), (-37, 18), (-38, 28), (-62, 28.6), (-62, 24)],
    "side-door": [(-84.6, 28), (-84.4, 2), (-84.4, -16.2), (-62, -16.2)],
    "rose": [(44, -38), (56, -38), (59.6, -46), (59.6, -56)],
    "round": [(56, -38), (70, -28.4), (83, -22), (85, -4), (82, 14), (72, 21.4), (48, 21.6), (34, 24), (25, 30), (18, 43.6), (2.2, 43.8)],
    "turtle": [(-10, 60), (-25.4, 64.4)],
    "columns": [(-4, 60), (19.6, 60)],
}

if __name__ == "__main__":
    write(
        "gracefall",
        BOXES,
        {"front": {"front": FRONT}, "garden": {"garden": GARDEN}, "terrace": {"terrace": TERRACE}},
        levels=LEVELS,
        front=FRONT,
        garden=GARDEN,
        terrace=TERRACE,
        spots=SPOTS,
        stairs=STAIRS,
        bridges=BRIDGES,
        causeway=CAUSEWAY,
        dome=DOME,
        rain=RAIN,
        pools={key: box(*one) for key, one in POOLS.items()},
        maze=MAZE,
        gallery=GALLERY,
        rose=ROSE,
        door=DOOR,
        ways=WAYS,
    )
