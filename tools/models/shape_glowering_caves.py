"""
The outlines of the caverns under Glowering (task 5.143). Plain Python, no Blender: it writes
packages/content/src/insides/gloweringInsides.json, which the game data (`gloweringInsides.ts`) and
the rock of the caves (`cave_kit.py`) are both made from.

    python tools/models/shape_glowering_caves.py

Every cave is written round its own middle, x east and z south. `raised` are its ledges, the highest
first, each with its height; `stairs` go down from the head at x, z towards `turn`; `mouths` are the ways
on, each in the colours of the cave that it leads to; `holes` one looks down and nobody walks in.
"""

import json
import math
import os

from big_shape import rough, rounded

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "packages", "content", "src", "insides", "gloweringInsides.json")
#: The walls of the ledges, pools and stairs come from `caves.ts`, which knows what lies over what: none from the kit.
NONE = [{"x": 0, "z": 0, "width": 400, "depth": 400}]


def oval(x, z, rx, rz, count, wave=0.0, phase=0.0):
    out = []
    for i in range(count):
        a = i / count * math.tau
        k = 1 + wave * math.sin(a * 3 + phase) + wave * 0.6 * math.sin(a * 5 + phase * 2)
        out.append((x + rx * k * math.sin(a), z + rz * k * math.cos(a)))
    return out


def stair(x, z, top, foot, turn, half=1.7, long=None):
    return {"x": x, "z": z, "from": top, "to": foot, "turn": turn, "half": half, "long": long or round((top - foot) * 1.36 + 0.4, 1)}


def mouth(x, z, turn, family, wide=5.0):
    """A way on: the middle of its opening, which way one looks who comes out of it, and what shines in it."""
    return {"x": x, "z": z, "turn": turn, "family": family, "wide": wide}


def cave(shell, wall, raised=(), pools=(), seed=1, keep=(), **more):
    """`raised`: name, height, outline. `pools`: name, height, outline."""
    return {
        "floor": 0,
        "wall": wall,
        "shell": rough(shell, seed, 4.2, 0.7, keep),
        "raised": {name: {"y": y, "outline": line, "gaps": NONE} for name, y, line in sorted(raised, key=lambda one: -one[1])},
        "pools": {name: {"y": y, "outline": line, "gaps": NONE} for name, y, line in pools},
        "stairs": [],
        "bridges": [],
        "holes": {},
        **more,
    }


def around(mouths, by=6.5):
    return [(one["x"], one["z"], by) for one in mouths]


NAVE_MOUTHS = [mouth(0, 30.4, 180, "ice"), mouth(35, 5.3, -90, "teal"), mouth(35.4, -20, -90, "amber"), mouth(-37, -6.4, 90, "rose")]
NAVE = cave(
    [(-2.7, 31), (2.7, 31), (3.6, 24.6), (12, 25.6), (21, 23), (28, 17), (30.4, 8.4), (35.6, 8), (35.6, 2.6), (31, 1.8), (32, -6), (33, -14), (36, -17.4), (36, -22.6), (32.6, -24.6), (26, -30), (16, -33), (6, -35), (-6, -35), (-16, -33), (-25, -29), (-31, -21), (-33, -11), (-37.6, -9.2), (-37.6, -3.6), (-33, -2.4), (-32.4, 7), (-30, 17), (-22, 23), (-12, 26), (-3.6, 24.6)],
    19,
    [
        ("gallery", 7.2, [(-15.6, -33), (-25, -29), (-31, -21), (-33, -11), (-37.6, -9.2), (-37.6, -3.6), (-33, -2.4), (-32.6, 3.4), (-29.6, 2.6), (-23, 2.6), (-20.4, 0), (-21.6, -6), (-19, -12), (-19.6, -18), (-16.6, -23.4), (-16.6, -30)]),
        ("choir", 3.6, [(-15.6, -33), (-6, -35), (6, -35), (15.4, -33.2), (13.6, -27), (13.6, -21), (10.6, -17), (4, -14.2), (-4, -14.2), (-11, -16.4), (-17.4, -20), (-18.6, -26)]),
        ("balcony", 3.6, [(23, -31), (26, -30), (32.6, -24.6), (36, -22.6), (36, -17.4), (33, -14), (30.4, -13), (24.8, -13), (21.6, -17), (22.4, -23), (21.8, -28)]),
        ("ear", 2.2, [(-22, 23), (-12, 26), (-9.6, 24.4), (-9.6, 19.6), (-13, 16.8), (-19, 18.6)]),
    ],
    [("nave", -0.35, oval(-2, 2.6, 8.6, 7.4, 20, 0.07, 1.3))],
    201, around(NAVE_MOUTHS),
    stairs=[
        stair(0, -14.2, 3.6, 0, 0, 2.4), stair(-16.6, -27, 7.2, 3.6, 90), stair(-26, 2.6, 7.2, 0, 0), stair(27.8, -13, 3.6, 0, 0), stair(-9.6, 22, 2.2, 0, 90, 1.4),
    ],
    bridges=[{"from": (13.4, -24), "to": (22.4, -24), "half": 1.6, "y": 3.6}, {"from": (-11.4, 3), "to": (7.4, 3), "half": 1.6, "y": 0}],
    holes={"drop": oval(20.6, -5, 4.6, 4.2, 14, 0.08)},
    mouths=NAVE_MOUTHS,
    ways=[
        [(0, 30), (0, 22), (-1, 15), (-12.4, 11), (-13.6, 3), (-11.4, 3), (7.4, 3), (9.6, 3), (9, 11), (0, 16)], [(8, 8), (18, 8), (28, 5.3), (35, 5.3)], [(27.8, -7), (27.8, 0), (28, 5.3)],
        [(9.6, 3), (9, -4), (3, -8), (0, -9), (0, -14.2), (0, -21), (8, -24), (13.4, -24), (22.4, -24), (28, -21), (35, -20)], [(28, -21), (27.8, -13)], [(0, -21), (-8, -27), (-11, -27), (-16.6, -27), (-22, -25), (-26, -16), (-28, -6.4), (-37, -6.4)],
        [(-28, -6.4), (-26, 2.6), (-26, 13.4), (-18, 13.4), (-12.4, 11)], [(-6, 19), (-6, 22), (-9.6, 22), (-15, 21.6)],
    ],
)

LAST_MOUTHS = [mouth(-41, -17, 90, "ice"), mouth(40.6, 8, -90, "teal")]
LAST = cave(
    [(-41.6, -14.2), (-41.6, -19.8), (-36, -22), (-30, -29), (-20, -33.6), (-8, -36), (6, -36.4), (18, -34.6), (28, -30), (35, -22), (38, -12), (38, 4), (41.4, 5.2), (41.4, 10.8), (37, 12.4), (33, 20), (25, 27), (14, 31), (2, 32), (-10, 31), (-21, 28), (-30, 22), (-36, 13), (-38.6, 2), (-38, -10)],
    22,
    [
        ("lookout", 9, [(-41.6, -14.2), (-41.6, -19.8), (-36, -22), (-30, -29), (-20, -33.6), (-8, -36), (6, -36.4), (13, -35.4), (13.6, -29), (9, -25.4), (1, -23.4), (-9, -24.4), (-17, -21), (-22.6, -14), (-25.4, -11.6), (-34, -11.6), (-38, -11.6)]),
        ("west", 4.5, [(-38, -11.6), (-34, -11.6), (-24, -11.6), (-21.6, -6), (-22.6, 1), (-24, 7.4), (-30, 9), (-36.6, 9), (-38.6, 2)]),
        ("east", 4.5, [(13.4, -35.4), (18, -34.6), (28, -30), (35, -22), (38, -12), (37.8, -5), (33, -5), (27, -5.4), (25.4, -11), (22.6, -17.4), (16, -22), (12.6, -26)]),
    ],
    [("last", -0.35, oval(1, 0, 20, 14.6, 30, 0.06, 0.6))],
    202, around(LAST_MOUTHS),
    stairs=[stair(-30, -11.6, 9, 4.5, 0), stair(-29, 9, 4.5, 0, 0), stair(13.2, -31, 9, 4.5, 90), stair(31, -5, 4.5, 0, 0)],
    bridges=[{"from": (2, 16.6), "to": (2, 5.6), "half": 1.7, "y": 0}, {"from": (0, -7.4), "to": (0, -16.4), "half": 1.7, "y": 0}],
    mouths=LAST_MOUTHS,
    ways=[
        [(-41, -17), (-34, -17), (-30, -11.6), (-30, -4), (-29, 2), (-29, 9), (-29, 18), (-16, 21), (2, 21), (2, 16.6), (2, 5.6)], [(-30, -17), (-22, -25), (-8, -30), (4, -30), (13.2, -31), (20, -31), (24, -25), (30, -16), (31, -5), (31, 4), (30, 8), (40, 8)],
        [(30, 8), (24, 17), (12, 21), (2, 21)], [(2, 5.6), (7, 2), (6, -6), (0, -7.4), (0, -16.4), (4, -18.6), (14, -16), (21, -11), (24, -2), (28, 5), (30, 8)],
    ],
)
#: The isle in the last lake, on which the root of the great crystal stands: the water goes round it.
LAST["isle"] = oval(1, -1.4, 7.4, 7.2, 16, 0.05, 2)
_lake = LAST["pools"]["last"]["outline"]
_near = min(range(len(_lake)), key=lambda i: math.dist(_lake[i], LAST["isle"][0]))
#: The page and the room want one outline: once round the shore, across, and back round the isle.
LAST["lake"] = _lake
LAST["pools"]["last"]["outline"] = [*_lake[_near:], *_lake[: _near + 1], LAST["isle"][0], *LAST["isle"][:0:-1], LAST["isle"][0]]


def main():
    rooms = {"glow-nave": NAVE, "glow-last": LAST}
    with open(OUT, "w", encoding="utf-8", newline="\n") as file:
        json.dump(rounded({"rooms": rooms}), file, separators=(",", ":"))
        file.write("\n")


if __name__ == "__main__":
    main()
