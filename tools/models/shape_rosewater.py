"""
The outlines of Rosewater, the water city (task 5.137). See `big_shape.py`.

Its streets are the sea: every quay is a piece of land by itself, and what lies between two of
them is a canal. The Grand Canal, wide enough for every boat, comes in from the south, bends
round the Mirror Square and goes out to the east. The quiet canals run off it through all of the
city, with a walk along each, and small boats pass under their bridges. The camera looks from the
south-east at first, so what is tall stands along the north and the west of whatever is to be seen.
"""

from big_shape import write

BOXES = {
    "front": (-46, -8, 6, 102),
    "arcade": (6, -8, 46, 102),
    "ebb": (46, -8, 112, 66),
    "square": (-46, -60, 24, -8),
    "legs": (-112, -40, -46, 62),
    "quarry": (24, -112, 112, -8),
    "gardens": (-86, -112, 24, -60),
}
# The square lies under the sea by a hand's breadth, and one goes down to it by one step.
LEVELS = {"quay": 0.95, "step": 0.42, "square": -0.26}

# The middles of the three old places.
LEGS = (-74, 14)
EBB = (72, 12)
QUARRY = (54, -60)

QUAYS = {
    "core": [(-42, -56), (13, -56), (15.5, -53.5), (15.5, -24), (5, -11.5), (2, -7.5), (-4, 1), (-42, 1), (-44, -1), (-44, -54)],
    # South of it, on both sides of the Lily Canal.
    "lane": [(-42, 8.4), (-27, 8.4), (-27, 49.6), (-42, 49.6)],
    "bank": [(-20.5, 8.4), (-7, 8.4), (-5, 10.4), (-5, 49.6), (-20.5, 49.6)],
    "garden": [(-40, 56.4), (-27, 56.4), (-27, 86), (-34, 86), (-40, 80)],
    "steps": [(-20.5, 56.4), (-5, 56.4), (-5, 82), (-9, 88), (-20.5, 90)],
    # Across the Grand Canal.
    "arcades": [(9, 16.5), (14.2, 6), (21, -2.4), (21.4, -5.6), (23.6, -7.4), (42, -7.4), (44, -5.4), (44, 21.5), (9, 21.5)],
    "terrace": [(9, 28), (44, 28), (44, 44), (42, 46), (9, 46)],
    "yard": [(9, 52.6), (40, 52.6), (40, 74), (36, 81), (26, 84), (14, 82), (9, 77)],
    # The garden islets, in the north.
    "west": [(-60, -90), (-55, -94), (-42, -94), (-40, -92), (-40, -66.4), (-62, -66.4)],
    "middle": [(-32, -100), (-29, -103), (-8, -103), (-6, -101), (-6, -66.4), (-32, -66.4)],
    "east": [(2, -98), (4, -100), (14, -100), (17, -97), (17, -66.4), (2, -66.4)],
    # Two strips before the walls of the old places, so that one comes to their ramps on foot.
    "stones": [(31, -41.4), (47, -41.4), (47, -35), (31, -35)],
    "ebbing": [(49.6, 30.8), (66, 30.8), (66, 35.4), (49.6, 35.4)],
}
# The Mirror Square, and the step round it.
SQUARE = [(-28, -42), (2, -42), (2, -12), (-28, -12)]
STEP = [(-28.9, -42.9), (2.9, -42.9), (2.9, -11.1), (-28.9, -11.1)]

# Bridges: the middle, which way they run, and which of them it is.
BRIDGES = [
    (-31, 4.7, "z", 0), (-9, 4.7, "z", 1),
    (-31.4, 53, "z", 1), (-10, 53, "z", 0),
    (-23.75, 28.6, "x", 1), (-23.5, 70, "x", 0),
    (-29.6, -61.2, "z", 2), (9.4, -61.2, "z", 0),
    (-36, -82, "x", 1), (-2, -78, "x", 0),
    (23.2, -38, "x", 3),
    (46.8, 33.1, "x", 0),
    (22.5, 24.75, "z", 0), (38, 24.75, "z", 1),
    (17, 49.3, "z", 1), (37, 49.3, "z", 0),
]
# How long each version of `rose-bridge` is, and half as wide.
SPANS = [{"long": 13.6, "half": 1.5}, {"long": 13.6, "half": 1.5}, {"long": 17, "half": 1.8}, {"long": 22, "half": 1.5}]
# The Halfmoon Bridge, over the Grand Canal: every boat goes under it.
HIGH = {"x": 2, "z": 34.5, "long": 36, "half": 2, "clear": 9.6}

# Stairs that go on down into the water: the middle of the edge they leave, and the way they go.
WATERSTEPS = [
    (-5, 20, 90), (-5, 44, 90), (-5, 68, 90), (9, 64, -90), (9, 41, -90), (-13, 1, 0), (15.5, -46, 90), (15.5, -30, 90),
    (-32, -90, -90), (17, -88.6, 90), (-22, -66.4, 0), (30, 21.5, 0), (14.5, 28, 180), (44, 10, 90),
    (-42, 38.8, -90), (-44, -39, -90), (-27, 40, 90), (-20.5, 38.9, -90), (-20.5, 80, -90), (-27, 78, 90),
]
# The pale walk to Long Legs, from its dock to the city.
PLANKS = [(-70.1, 35.5), (-64, 35.5), (-57.9, 35.5), (-51.8, 35.5), (-45.7, 35.5)]

WAYS = {
    "bank": [(-14, 88), (-12, 78), (-10.6, 70), (-10, 56), (-10, 50), (-9, 43), (-18.2, 38), (-18.2, 30), (-9, 26), (-8.6, 14), (-9, -2), (-13, -8), (-14, -20)],
    "lane": [(-12, 70), (-23.5, 70), (-31.4, 70), (-31.4, 57), (-31.4, 49), (-31, 42), (-31, 12), (-31, -3), (-32, -8)],
    "lily": [(-18.6, 28.6), (-29, 28.6)],
    "legs": [(-30, 35.5), (-41, 35.5), (-72, 35.5)],
    "over": [(-18.6, 34.5), (2, 34.5), (22.4, 34.5), (25, 37), (35.6, 36.8), (38.2, 33.2), (53, 33.2), (68, 33.2)],
    "market": [(24, 84), (24, 76), (17, 65), (17, 50), (17, 40), (22.4, 37.4), (22.5, 26), (22.5, 16), (24, 11), (40, 13)],
    "back": [(37, 56), (37, 41), (36.6, 36.8), (38, 32), (38, 17)],
    "square": [(-14, -7), (-32, -8), (-32, -40), (-29.6, -46)],
    "stones": [(5, -20), (5.2, -38), (30, -38), (52, -38)],
    "gardens": [(-29.6, -46), (-29.6, -70), (-26, -82), (-17, -80), (-4, -78), (8, -78), (9.4, -68), (9.4, -50), (11.2, -44), (10.8, -38)],
    "west": [(-26, -82), (-46, -82), (-52, -76)],
}

if __name__ == "__main__":
    write(
        "rosewater",
        BOXES,
        {"quay": QUAYS},
        levels=LEVELS,
        quays=QUAYS,
        square=SQUARE,
        step=STEP,
        spots={"legs": LEGS, "ebb": EBB, "quarry": QUARRY, "tower": (-37.4, -46), "fountain": (-13, -27)},
        bridges=BRIDGES,
        spans=SPANS,
        high=HIGH,
        watersteps=WATERSTEPS,
        planks=PLANKS,
        ways=WAYS,
    )
