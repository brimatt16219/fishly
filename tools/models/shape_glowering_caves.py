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


def keyhole(shore, isles):
    """The page and the room want one outline: round the shore, across to each isle, back round it, and on."""
    line = list(shore)
    for isle in isles:
        i, j = min(((i, j) for i in range(len(line)) for j in range(len(isle))), key=lambda ij: math.dist(line[ij[0]], isle[ij[1]]))
        back = [*isle[j::-1], *isle[:j:-1], isle[j]]
        line = [*line[: i + 1], *back, *line[i:]]
    return line


LAST["lakes"] = {"last": {"shore": LAST["pools"]["last"]["outline"], "isles": [LAST.pop("isle")]}}
LAST["pools"]["last"]["outline"] = keyhole(**LAST["lakes"]["last"])

# --- Drawn as areas: what is rock-free, what of it lies higher, what is water ---------------------------

#: Half a metre to a square. Corners that lie on it stay where they are written.
CELL, WIDE = 0.5, 104


def area(*shapes):
    """The squares whose middles lie in any of some outlines."""
    out = set()
    for corners in shapes:
        zs = [z for _, z in corners]
        for r in range(max(-WIDE, math.floor(min(zs) / CELL)), min(WIDE, math.ceil(max(zs) / CELL)) + 1):
            z, cross = (r + 0.5) * CELL, []
            for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
                if (az > z) != (bz > z):
                    cross.append(ax + (bx - ax) * (z - az) / (bz - az))
            cross.sort()
            for x0, x1 in zip(cross[::2], cross[1::2]):
                out |= {(c, r) for c in range(math.ceil(x0 / CELL - 0.5), math.floor(x1 / CELL - 0.5) + 1)}
    return out


def stroke(points, half):
    """A way as wide as twice `half`, round at its bends."""
    shapes = [oval(x, z, half, half, 14) for x, z in points]
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        long = math.dist((ax, az), (bx, bz)) or 1
        nx, nz = -(bz - az) / long * half, (bx - ax) / long * half
        shapes.append([(ax + nx, az + nz), (bx + nx, bz + nz), (bx - nx, bz - nz), (ax - nx, az - nz)])
    return shapes


def box(x0, z0, x1, z1):
    return [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]


def _simple(line, by):
    """Fewer corners, none farther than so much from where the line ran."""
    if len(line) < 3:
        return line
    (ax, az), (bx, bz) = line[0], line[-1]
    long = math.dist((ax, az), (bx, bz))
    off = [abs((bx - ax) * (az - z) - (ax - x) * (bz - az)) / long if long > 0.01 else math.dist((x, z), (ax, az)) for x, z in line]
    i = max(range(len(line)), key=off.__getitem__)
    return [line[0], line[-1]] if off[i] <= by else [*_simple(line[: i + 1], by)[:-1], *_simple(line[i:], by)]


def traced(cells, by=0.52):
    """The outline of the largest piece of some squares."""
    ends = {}
    for c, r in cells:
        for (dc, dr), a, b in (((0, -1), (c, r), (c + 1, r)), ((1, 0), (c + 1, r), (c + 1, r + 1)), ((0, 1), (c + 1, r + 1), (c, r + 1)), ((-1, 0), (c, r + 1), (c, r))):
            if (c + dc, r + dr) not in cells:
                ends.setdefault(a, []).append(b)
    best = []
    while ends:
        first = next(iter(ends))
        line, at, before = [first], first, None
        while True:
            ways = ends[at]
            # Where two pieces touch at a corner, keep to the one we are on.
            to = ways[0] if len(ways) == 1 or before is None else max(ways, key=lambda w: (at[0] - before[0]) * (w[1] - at[1]) - (at[1] - before[1]) * (w[0] - at[0]))
            ways.remove(to)
            if not ways:
                del ends[at]
            before, at = at, to
            if at == first:
                break
            line.append(at)
        size = lambda one: abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(one, one[1:] + one[:1])))
        if not best or size(line) > size(best):
            best = line
    far = max(range(len(best)), key=lambda i: math.dist(best[0], best[i]))
    ring = [*_simple(best[: far + 1], by / CELL)[:-1], *_simple([*best[far:], best[0]], by / CELL)[:-1]]
    return [(x * CELL, z * CELL) for x, z in ring]


def opening(one, long):
    """The passage before a mouth, from its end so far into the cave."""
    a = math.radians(one["turn"])
    ux, uz, h = math.sin(a), math.cos(a), one["wide"] / 2
    x, z = one["x"], one["z"]
    return [(x + uz * h, z - ux * h), (x - uz * h, z + ux * h), (x - uz * h + ux * long, z + ux * h + uz * long), (x + uz * h + ux * long, z - ux * h + uz * long)]


def cavern(rock, wall, mouths=(), raised=(), pools=(), voids=(), deep=11.0, **more):
    """
    `rock`: the outlines that together are the cave. `raised`: name, height and outlines, the highest first, each
    drawn right up to the walls. `pools` and `voids`: name, outlines, and isles that stand in them.
    """
    room = area(*rock, *[opening(one, deep) for one in mouths])
    grown = room | {(c + dc, r + dr) for c, r in room for dc in (-1, 0, 1) for dr in (-1, 0, 1)}
    within = {(c, r) for c, r in room if all((c + dc, r + dr) in room for dc in (-2, 0, 2) for dr in (-2, 0, 2))}
    taken, high = set(), {}
    for name, y, shapes in raised:
        mine = (area(*shapes) & grown) - taken
        taken |= mine
        high[name] = {"y": y, "outline": traced(mine), "gaps": NONE}
    waters, lakes = {}, {}
    for name, shapes, isles in pools:
        # Never out through the wall: a hole that crosses the edge of a floor cannot be cut into it.
        shore = traced(area(*shapes) & within)
        islands = [traced(area(one)) for one in isles]
        waters[name] = {"y": -0.35, "outline": keyhole(shore, islands), "gaps": NONE}
        lakes[name] = {"shore": shore, "isles": islands}
    return {
        "floor": 0, "wall": wall, "shell": traced(room), "raised": high, "pools": waters, "lakes": lakes,
        "stairs": [], "bridges": [], "ways": [], **more,
        "holes": {name: traced(area(*shapes) & room) for name, shapes in voids}, "mouths": list(mouths),
    }


# Behind the long fall: one dark room full of the sound of water, with one great lamp of amber in it.
CURTAIN = cavern(
    [oval(-2, 0, 31, 14, 26, 0.05, 0.4), oval(-17, -5, 13, 12, 14), oval(20, -6, 13, 13, 14), oval(12, 10, 9, 7, 12), oval(-27, 9, 6, 5, 9), oval(-3, -13, 17, 5.5, 14)], 17,
    [mouth(-12, 21.5, 180, "ice"), mouth(-37, -3, 90, "violet"), mouth(38.5, 3, -90, "teal")],
    [("gallery", 4.2, [box(12, -24, 40, -6.5)]), ("hearth", 1.2, [oval(20.5, 11, 6, 5, 10)])],
    [("curtain", [oval(-5.5, -6.4, 11, 4.8, 16, 0.05, 1)], [])],
    stairs=[stair(17, -6.5, 4.2, 0, 0), stair(12, -14.5, 4.2, 0, -90), stair(14.7, 10.5, 1.2, 0, -90, 1.5, 1.9)],
    ways=[
        [(-12, 21), (-12, 12), (-14, 4), (-24, -2), (-36, -3)], [(-14, 4), (-2, 3), (8, 3), (17, 3), (28, 3), (38, 3)], [(17, 3), (17, -6.5), (18, -11), (12, -14.5), (6, -14.4), (-6, -14.2), (-17, -13), (-21, -8), (-20, -2)],
        [(18, -11), (28, -14)], [(8, 3), (10, 9), (12.6, 10.5), (19, 11)],
    ],
)
GARDEN = cavern(
    [oval(0, 0, 34, 25, 30, 0.05, 2.2), oval(-22, -10, 15, 16, 14), oval(24, -9, 13, 13, 14), oval(-27, 15, 9, 8, 10), oval(30, 12, 8, 7, 10), oval(21, 16, 9, 7, 12)], 20,
    [mouth(5, 32, 180, "ice"), mouth(42, -5, -90, "violet")],
    [("lawn", 5.4, [box(-44, -36, -7, -13), box(-44, -36, -20, -5)]), ("step", 2.7, [box(-7, -36, 21, -12.5)]), ("bed", 0.9, [oval(16, 8, 8.6, 6.4, 16, 0.04)])],
    [("rose", [oval(-7, 3, 9.4, 6.6, 18, 0.08, 0.7)], [])],
    stairs=[stair(-7, -22, 5.4, 2.7, 90), stair(11, -12.5, 2.7, 0, 0), stair(-26, -5, 5.4, 0, 0), stair(16, 14, 0.9, 0, 0, 1.6, 1.5), stair(7.8, 8, 0.9, 0, -90, 1.5, 1.5)],
    bridges=[{"from": (-7, -4.4), "to": (-7, 10.6), "half": 1.6, "y": 0}],
    ways=[
        [(5, 32), (5, 22), (2, 14), (-7, 13), (-7, 10.6), (-7, -4.4), (-5, -7), (4, -6), (11, -7), (11, -12.5), (10, -18), (0, -22), (-7, -22), (-14, -21), (-24, -16), (-26, -5), (-26, 4), (-27, 14)],
        [(11, -7), (22, -5), (32, -5), (42, -5)], [(4, -6), (5, 2), (5.6, 8), (7.8, 8), (13, 8)], [(16, 14), (16, 19), (5, 20)], [(22, -5), (29, 2), (30, 12), (24, 18), (16, 19)], [(-27, 14), (-18, 15), (-7, 13)],
    ],
)
POINTS = cavern(
    [oval(0, 0, 37, 21, 30, 0.05, 1.2), oval(-22, -13, 15, 13, 14), oval(24, -12, 15, 14, 14), oval(-20, 14, 11, 9, 12), oval(18, 14, 10, 8, 10), oval(33, 5, 6, 7, 10), oval(-3, -19, 12, 6, 12)], 19,
    [mouth(-20, 29.5, 180, "ice"), mouth(44, 6, -90, "lime"), mouth(-43, -3, 90, "lime"), mouth(23, -31.5, 0, "coral"), mouth(43.5, -11, -90, "coral", 3.6)],
    [("cut", 4.4, [box(-44, -40, 6, -17)]), ("shelf", 3.2, [box(28, -40, 46, -4)])],
    [("amber", [oval(-3, -2, 9.4, 4.8, 18, 0.06, 2)], [])],
    stairs=[stair(-31, -17, 4.4, 0, 0), stair(1, -17, 4.4, 0, 0, 1.6, 4.6), stair(34.5, -4, 3.2, 0, 0)],
    rails={
        "yard": [(-9, 9.6), (0, 10), (9, 9.6), (15, 8)], "out": [(15, 8), (22, 6.4), (32, 6), (46, 6)], "old": [(15, 8), (19, 5), (21, 0), (20, -6), (17, -10)],
        "home": [(17, -10), (12, -13), (4, -12.4), (-5, -10.4), (-14, -9), (-21, -6), (-25, 0)], "hole": [(17, -10), (18.4, -15), (22, -20), (23, -27), (23, -35)],
        "back": [(-45, -3), (-36, -3), (-29, -2.4), (-25, 0)], "in": [(-25, 0), (-25, 5), (-20, 8.6), (-14, 9.6), (-9, 9.6)],
    },
    ways=[
        [(-20, 29), (-20, 20), (-14, 15), (-8, 13.4), (4, 14), (14, 14), (24, 11), (34.5, 7), (34.5, -4), (34, -10), (43, -11)], [(-14, 15), (-24, 12), (-31, 4), (-31, -10), (-31, -17), (-28, -22), (-16, -22), (-4, -20), (1, -17), (1, -12.4), (6, -6), (12, 0), (12, 14)],
    ],
)
# A shaft with the stair round it: from twelve metres up at its north side down to the floor of its east side.
WELL = cavern(
    [oval(0, 0, 26, 25, 30, 0.04, 0.3), oval(-18, -8, 11, 13, 12)], 25,
    [mouth(-2, -33, 0, "violet"), mouth(24.5, -21, -90, "ink", 4.4), mouth(-6, 33, 180, "lime", 4.4), mouth(34, 4, -90, "teal"), mouth(-34.5, -7, 90, "amber", 3)],
    [("head", 12, [box(-13.5, -40, 26, -9.5)]), ("second", 8, [box(-40, -40, -9.5, 10.5)]), ("third", 4, [box(-40, 10.5, 12, 40)])],
    voids=[("shaft", [oval(0.5, 0.5, 8.6, 8.4, 18, 0.05, 1)])],
    stairs=[stair(-13.5, -17, 12, 8, -90), stair(-17, 10.5, 8, 4, 0), stair(12, 17, 4, 0, 90)],
    ways=[
        [(-2, -33), (-2, -22), (2, -15), (-6, -16), (-13.5, -17), (-21, -17), (-21, -6), (-17, 2), (-17, 10.5), (-17, 17), (-8, 18), (3, 17), (12, 17), (19, 17), (19, 8), (24, 4), (34, 4)], [(2, -15), (12, -18), (24, -21)], [(-21, -6), (-34, -7)], [(-8, 18), (-6, 32)],
    ],
)
EGG = cavern(
    [oval(0, 0, 12.6, 11, 20, 0.05, 0.9)], 13, [mouth(13.6, 4, -90, "violet", 3)],
    [("rim", 1.5, [box(-16, -14, 3, -4.5), box(-16, -14, -6.5, 1)])], [("egg", [oval(-1.5, 1.8, 4.6, 3.4, 12, 0.08)], [])], deep=5,
    stairs=[stair(-1, -4.5, 1.5, 0, 0, 1.4, 2.4)], ways=[[(13, 4), (8, 4), (5, 0), (2, -2.2)], [(-1, -4.5), (-4, -7), (-8.6, -4)]],
)
CREEP = [(-33, -14), (-22, -15), (-15, -10), (-17, -2), (-25, 3), (-25, 11), (-15, 14), (-6, 14), (0, 9), (0, 0), (5, -7), (14, -8), (18, -1), (16, 7), (22, 13), (32, 12)]
# Tight and dark, one bend after another, with one light in the middle of it.
BREATHE = cavern(
    [*stroke(CREEP, 2.4), *stroke([(5, -7), (3, -14), (-2, -20)], 2.3), oval(-15, -8, 4.6, 4.4, 9), oval(-27, 7.5, 4.4, 4.4, 9), oval(1, 5, 5.2, 5, 10), oval(17, 3, 4.2, 4, 9), oval(9, -11.5, 4, 3.4, 8)], 9,
    [mouth(-36, -14, 90, "violet", 4), mouth(36, 12, -90, "teal", 4), mouth(-2, -25, 0, "lime", 4)],
    [("above", 2.6, [box(-40, -24, -10, 2), box(-40, 0, -11, 24)])], deep=4,
    stairs=[stair(-11, 14, 2.6, 0, 90, 1.5, 4)], ways=[CREEP, [(5, -7), (3, -14), (-2, -20), (-2, -25)]],
)
PARLOUR = cavern(
    [oval(0, 0, 38, 25, 30, 0.05, 2.8), oval(-24, -13, 15, 14, 14), oval(22, -14, 17, 14, 14), oval(20, 14, 13, 11, 12), oval(-22, 15, 11, 9, 10)], 21,
    [mouth(-45, -15, 90, "teal", 4.4), mouth(8, 34, 180, "teal"), mouth(-45, 9, 90, "amber"), mouth(45, 9, -90, "amber")],
    [("mid", 4.5, [box(-46, -40, -10, -5)]), ("stumps", 2.9, [box(-10, -40, 46, -9)])],
    [("damp", [oval(3, 0, 11, 5, 18, 0.07, 0.3), oval(-8, -1, 6, 3.6, 10)], [])],
    stairs=[stair(-10, -20, 4.5, 2.9, 90), stair(-27, -5, 4.5, 0, 0), stair(21, -9, 2.9, 0, 0)],
    rails={"path": [(-47, 9), (-36, 9.4), (-24, 11), (-12, 11.6), (0, 10.4), (12, 10), (24, 10.6), (34, 9.4), (47, 9)]},
    ways=[
        [(-45, -15), (-34, -14), (-27, -12), (-18, -18), (-10, -20), (-2, -20), (10, -18), (21, -14), (21, -9), (21, -1), (24, 6), (20, 15), (8, 17), (8, 34)], [(-27, -12), (-27, -5), (-27, 6), (-22, 15), (-8, 17), (8, 17)], [(10, -18), (5, -24)],
        [(21, -14), (32, -17)], [(24, 6), (33, 3)],
    ],
)
SHALLOWS = cavern(
    [oval(0, 0, 41, 29, 34, 0.05, 1.9), oval(-28, -14, 16, 17, 14), oval(26, -12, 17, 17, 14), oval(-26, 18, 13, 11, 12), oval(24, 20, 13, 10, 12), box(28, 2, 47.5, 10)], 24,
    [mouth(0, -36.5, 0, "violet"), mouth(-47, -16, 90, "lime", 4.4), mouth(47.5, -14, -90, "lime"), mouth(20, 36.5, 180, "ice")],
    [("ledge", 9, [box(-50, -40, -24.5, 1)]), ("shelf", 5, [box(-24.5, -40, 24, -19.5)])],
    [("lit", [oval(4, 4, 27, 15.5, 30, 0.06, 0.8), box(24, 2.5, 60, 9.5)], [oval(-4, 4, 5, 4.4, 12, 0.05), oval(10, 4, 4.6, 4.4, 12, 0.05), oval(10, 15, 4.6, 3, 12, 0.03)])],
    stairs=[stair(-24.5, -27, 9, 5, 90), stair(-36, 1, 9, 0, 0), stair(14, -19.5, 5, 0, 0, 1.7, 5.6)],
    bridges=[{"from": (-24.6, 4), "to": (-8.6, 4), "half": 1.6, "y": 0}, {"from": (0.6, 4), "to": (5.8, 4), "half": 1.6, "y": 0}, {"from": (10, 8), "to": (10, 12.4), "half": 1.6, "y": 0}],
    raft=[(26, 12), (31, 8.4), (37, 6), (43, 6)],
    ways=[
        [(0, -36), (0, -27), (14, -24), (14, -19.5), (14, -12.6), (24, -14), (36, -14), (47, -14)], [(0, -27), (-14, -27), (-24.5, -27), (-31, -26), (-36, -16), (-46, -16)], [(-36, -16), (-36, 1), (-36, 14.4), (-28, 18), (-27, 8), (-25.4, 4), (-8.6, 4), (0.6, 4), (5.8, 4), (10, 8), (10, 12.4)],
        [(-28, 18), (-16, 23), (0, 23), (14, 23.6), (20, 27), (20, 36)], [(20, 27), (27, 18)], [(14, -12.6), (0, -15), (-14, -13), (-27, -4), (-27, 8)],
    ],
)
SIDING = cavern(
    [oval(0, 0, 18, 13.6, 24, 0.06, 1.4), oval(-10, -6, 9, 8, 10)], 15, [mouth(2, 21, 180, "amber"), mouth(22.5, -3, -90, "amber", 3)],
    [("lump", 1.6, [oval(-8, -10, 9, 6, 12)])], [("opal", [oval(-7.5, 3, 5.4, 4, 12, 0.08, 1)], [])],
    stairs=[stair(-4, -4.5, 1.6, 0, 0, 1.5, 2.6)], rails={"path": [(2, 24), (2, 16), (2.6, 9), (3, 4.4)]}, ways=[[(3, 1), (6, -3), (12, -3), (22, -3)], [(6, -3), (-0.6, -1), (-4, -1), (-4, -4.5), (-7, -8)]],
)
SIDING["raised"]["lump"]["outline"] = traced((area(oval(-8, -10, 10, 5.5, 14)) | area(box(-12, -9, -1.5, -4.5))) & area(oval(0, 0, 19, 14.6, 24, 0.06, 1.4), oval(-10, -6, 10, 9, 10)))
# A black river from end to end, with nothing on it but small lights. Nobody walks here.
RIVER = [(-54, -7), (-44, -7), (-34, -3), (-24, 5), (-13, 9), (-2, 5), (6, -4), (16, -9), (27, -6), (35, 2), (44, 7), (54, 7)]
REACH = cavern([box(-48, -27, 48, 25)], 20, pools=[("reach", stroke(RIVER, 5.6) + [oval(-13, 9, 11, 8, 14), oval(17, -9, 11, 8, 14)], [])], raft=[(-44, -7), *RIVER[2:-2], (43, 6.4)])
BEAMS = cavern(
    [oval(0, 0, 41, 30, 34, 0.04, 2.4), oval(-28, -15, 15, 15, 14), oval(28, -16, 16, 15, 14), oval(28, 19, 15, 11, 12), oval(-28, 18, 13, 11, 12)], 24,
    [mouth(-24, 35.5, 180, "teal"), mouth(0, -38, 0, "dawn")],
    [("sill", 5, [box(-50, -44, 50, -16), box(28, -44, 50, 3)]), ("stand", 5, [box(9.5, 17, 19.5, 26.5)]), ("pillar", 0, [oval(-3, 1, 6, 5, 14, 0.05)])],
    [("cold", [oval(35, 17, 6.4, 5, 14, 0.05), box(35, 14, 60, 20.5)], [])],
    [("under", [oval(0, 0, 27.5, 15.4, 30, 0.05, 0.7)])],
    stairs=[stair(-34, -16, 5, 0, 0), stair(34, 3, 5, 0, 0, 1.7, 6.6), stair(19.5, 22, 5, 0, 90)],
    bridges=[{"from": (-3, 15.6), "to": (-3, 5.6), "half": 1.7, "y": 0}, {"from": (-27.4, 1), "to": (-8.6, 1), "half": 1.7, "y": 0}, {"from": (14.5, -16.4), "to": (14.5, 17.4), "half": 1.7, "y": 5}],
    raft=[(43, 17), (38, 17), (35, 18)],
    ways=[
        [(-24, 35), (-24, 25), (-14, 21), (-3, 20), (-3, 15.6), (-3, 5.6), (-8.6, 1), (-27.4, 1), (-34, 1), (-34, -9), (-34, -16), (-26, -22), (-12, -22), (0, -24), (0, -38)], [(0, -24), (14.5, -21), (14.5, -16.4), (14.5, 17.4), (14.5, 22), (19.5, 22), (27, 22.4), (28, 14), (34, 10), (34, 3), (34, -8), (28, -20), (14.5, -21)],
        [(-34, 1), (-33, 12), (-24, 25)], [(-3, 20), (6, 21)],
    ],
)


def main():
    rooms = {
        "glow-nave": NAVE, "glow-curtain": CURTAIN, "glow-garden": GARDEN, "glow-points": POINTS, "glow-well": WELL, "glow-egg": EGG, "glow-breathe": BREATHE,
        "glow-parlour": PARLOUR, "glow-shallows": SHALLOWS, "glow-siding": SIDING, "glow-reach": REACH, "glow-beams": BEAMS, "glow-last": LAST,
    }
    with open(OUT, "w", encoding="utf-8", newline="\n") as file:
        json.dump(rounded({"rooms": rooms}), file, separators=(",", ":"))
        file.write("\n")


if __name__ == "__main__":
    main()
