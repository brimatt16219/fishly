"""
The rock of the caverns under Glowering (task 5.143): floors that break off unevenly into the dark,
ledges with seams of light in their faces, water in stone basins, holes that one looks down, walls
that lose themselves upwards, and mouths that let in the light of the next cave.

The outlines come from `shape_glowering_caves.py`. What stands in a cave is in its own script; a
cave is told here only what it is made of and where its light lies on the ground:

    dig("glow-nave", STYLE, lights=((0, -28, 9, "violet"), ...))
"""

import json
import math
import os

from glow_kit import FAMILIES, Faces, crystal, dice, vein
from insides import DATA, signed, way_of
from kit import grow, model
from place_frostspire import inside
from place_old_daylight import floor
from place_swelter import smooth
from place_thunderhearth import edge_of

GROUP = "inside-glowering"
with open(os.path.join(DATA, "gloweringInsides.json"), encoding="utf-8") as _file:
    CAVES = json.load(_file)["rooms"]


def line(corners):
    return [tuple(c) for c in corners]


def lit(family):
    """The colours of ground that a family of crystals shines on: farther off, and near."""
    name = "glLit" + family.capitalize()
    return name, name + "Near"


#: How far a rock hides what is behind it, for every metre of its height: the camera looks down by 32 degrees.
BEHIND = 1.6
#: As the page has it: a side is left out that looks no more than this towards the camera.
SIDE_ON = -0.1


class Cave:
    def __init__(self, name):
        shape = CAVES[name]
        self.name, self.shape = name, shape
        self.shell = line(shape["shell"])
        self.raised = [(one["y"], line(one["outline"])) for one in shape["raised"].values()]
        lakes = shape.get("lakes") or {name: {"shore": one["outline"], "isles": []} for name, one in shape["pools"].items()}
        self.waters = [line(one["shore"]) for one in lakes.values()]
        self.isles = [line(isle) for one in lakes.values() for isle in one["isles"]]
        self.holes = [line(one) for one in shape["holes"].values()]
        self.high = shape["wall"]

    def at(self, x, z):
        """How high the ground is at a spot, or nothing where there is water, a hole or rock."""
        for y, outline in self.raised:
            if inside(outline, x, z):
                return y
        if not inside(self.shell, x, z) or any(inside(one, x, z) for one in self.holes):
            return None
        if any(inside(one, x, z) for one in self.waters) and not any(inside(one, x, z) for one in self.isles):
            return None
        return 0

    def under(self, x, z):
        """How low the side of raised ground goes: to the ground before it, and far down in a hole."""
        if any(inside(one, x, z) for one in self.holes):
            return -7
        return self.at(x, z) if inside(self.shell, x, z) else None

    def by_stair(self, x, z, by):
        for s in self.shape["stairs"]:
            a = math.radians(s["turn"])
            if any(math.dist((x, z), (s["x"] + math.sin(a) * s["long"] * t, s["z"] + math.cos(a) * s["long"] * t)) < s["half"] + by for t in (0, 0.25, 0.5, 0.75, 1)):
                return True
        return any(math.dist((x, z), end) < b["half"] + by + 0.4 for b in self.shape["bridges"] for end in (b["from"], b["to"]))

    def by_mouth(self, x, z, by=3.4):
        return any(math.dist((x, z), (one["x"], one["z"])) < by for one in self.shape["mouths"])

    def by_way(self, x, z, by):
        for points in self.shape["ways"]:
            for (ax, az), (bx, bz) in zip(points, points[1:]):
                dx, dz = bx - ax, bz - az
                t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1)))
                if math.dist((x, z), (ax + dx * t, az + dz * t)) < by:
                    return True
        return False


def patch(faces, free, y, x, z, size, colour, seed, squash=1.0, count=12, crumbs=1.0):
    """
    A field of another colour, as far as the same ground goes: whole in its middle, and towards its edge
    in plates that lie farther and farther apart, as light comes through on uneven rock.
    """
    spot = lambda a, r: (x + math.sin(a) * r, z + math.cos(a) * r * squash)
    core = size * (0.62 if size > 1.5 else 0.8)
    far = []
    for i in range(count):
        want, reach = core * (0.82 + 0.3 * dice(i, seed, 71) + 0.1 * math.sin(i / count * math.tau * 2 + seed)), 0.4
        while reach < want and free(*spot(i / count * math.tau, reach)):
            reach += 0.4
        far.append(max(0.2, min(want, reach - 0.3)))
    for i in range(count):
        p, q = spot(i / count * math.tau, far[i]), spot((i - 1) / count * math.tau, far[i - 1])
        faces.add(colour, [(x, y, z), (p[0], y, p[1]), (q[0], y, q[1])], (0, 1, 0))
    for ring, (r, w) in enumerate(((0.66, 0.62), (0.84, 0.5), (1.02, 0.36), (1.2, 0.22))):
        many = round(size * (3.6 - 0.5 * ring) * crumbs)
        for i in range(many):
            if dice(i, ring, seed + 72) < 0.12 + 0.16 * ring:
                continue
            a = (i + 0.8 * dice(i, ring, seed + 73)) / many * math.tau + ring
            cx, cz = spot(a, size * (r + 0.12 * (dice(i, ring, seed + 74) - 0.5)))
            half, turn = w * min(1.2, 0.5 + size * 0.14) * (0.7 + 0.6 * dice(i, ring, seed + 75)), dice(i, ring, seed + 76) * math.tau
            plate_ = [(cx + half * q * math.sin(turn + u), y, cz + half * q * math.cos(turn + u)) for u, q in ((0, 1.15), (1.35, 0.85), (2.5, 1.1), (3.75, 0.9), (5.0, 1.05))]
            if all(free(px, pz) for px, _, pz in plate_):
                faces.add(colour, plate_, (0, 1, 0))


def _face(m, cave, style, corners, top, foot_at, seed, skip, deep=False):
    """The face of a ledge: rock in uneven courses, darker downward, with seams of light, and a lip of what grows on top."""
    points, ways = edge_of(corners, 1.7)
    faces, glow, n = Faces(), Faces(), len(points)
    out = lambda i, far: (points[i][0] + ways[i][0] * far, points[i][1] + ways[i][1] * far)
    foot = [foot_at(*out(i, 0.7)) for i in range(n)]
    mine = [foot[i] is not None and foot[i] < top - 0.3 and not skip(*points[i]) for i in range(n)]
    rocks = style["rock"]
    for i in range(n):
        j = (i + 1) % n
        if not (mine[i] and mine[j]):
            continue
        rows = max(2, round((top - min(foot[i], foot[j])) / 1.5))
        spot = lambda e, k: (*(lambda p: (p[0], top + (foot[e] - 0.12 - top) * k / rows + ((dice(e, k, seed) - 0.5) * 0.9 if 0 < k < rows else 0), p[1]))(out(e, 0 if k == 0 else 0.12 + 0.75 * dice(e // 2, k, seed + 1) + 0.2 * dice(e, k, seed + 4) + 0.12 * k)),)
        for k in range(rows):
            share = k / rows
            pick = dice(i // 2, k, seed + 2)
            colour = style["lip"] if k == 0 and dice(i, seed, 3) > 0.35 else rocks[2] if pick > 0.72 - 0.1 * share and share < 0.7 else rocks[0] if pick < 0.2 + 0.4 * share else rocks[1]
            a, b, c, d = spot(i, k), spot(j, k), spot(j, k + 1), spot(i, k + 1)
            other = colour if dice(i, k, seed + 21) > 0.55 else rocks[(rocks.index(colour) + 1) % 2] if colour in rocks else rocks[1]
            halves = (((a, b, c), (a, c, d)), ((a, b, d), (b, c, d)))[dice(i, k, seed + 22) > 0.5]
            faces.add(colour, halves[0], (ways[i][0], 0.25, ways[i][1]))
            faces.add(other if k else colour, halves[1], (ways[i][0], 0.25, ways[i][1]))
        if i % 7 == 3 and top - foot[i] > 1.8 and not cave.by_stair(*points[i], 0.8):
            family = style["families"][int(dice(i, seed, 6) * len(style["families"]))]
            (nx, nz), (x, z) = ways[i], points[i]
            high, spots, side = top - foot[i], [], 0
            for k in range(5):
                spots.append((x + nx * (0.75 + 0.16 * k) - nz * side, top - 0.25 - (high - 0.4) * k / 4, z + nz * (0.75 + 0.16 * k) + nx * side))
                side += (dice(i, k, seed + 7) - 0.4) * 0.8
            vein(glow, spots, 0.13, family, (nx, 0.1, nz))
        if i % 9 == 5 and not cave.by_stair(*points[i], 1.2) and top - foot[i] > 1:
            (nx, nz), (x, z) = ways[i], points[i]
            y = foot[i] + (top - foot[i]) * (0.15 + 0.5 * dice(i, seed, 8))
            family = style["families"][i % len(style["families"])]
            for q in range(3):
                crystal(glow, (x + nx * 0.3, y, z + nz * 0.3), (nx + (dice(i, q, 9) - 0.5) * 0.9 * -nz, 0.6 + 0.5 * dice(i, q, 10), nz + (dice(i, q, 9) - 0.5) * 0.9 * nx), 0.7 + 0.8 * dice(i, q, 11), 0.16 + 0.1 * dice(i, q, 12), family, i * 7 + q, 4)
    faces.put(m)
    glow.put(m, "flame")


def _basin(m, cave, style, shore, family, inward=1):
    """The side of the water: a kerb that shines a little, and rock going down into its colour."""
    points, ways = edge_of(shore, 1.5)
    faces, glow = Faces(), Faces()
    n = len(points)
    out = lambda i, far: (points[i][0] - ways[i][0] * far * inward, points[i][1] - ways[i][1] * far * inward)
    for i in range(n):
        j = (i + 1) % n
        depth = lambda e, k: ((0, 0), (0.18, -0.4), (0.6 + 0.5 * dice(e, 3), -0.9), (1.8 + dice(e, 4), -1.9))[k]
        for k, colour in enumerate((style["rock"][2], lit(family)[1], lit(family)[0])):
            (a, ya), (b, yb), (c, yc), (d, yd) = depth(i, k), depth(j, k), depth(j, k + 1), depth(i, k + 1)
            p, q, r, s = out(i, a), out(j, b), out(j, c), out(i, d)
            faces.add(colour, [(p[0], ya, p[1]), (q[0], yb, q[1]), (r[0], yc, r[1]), (s[0], yd, s[1])], (-ways[i][0] * inward, 0.6, -ways[i][1] * inward))
        # Stones round it, no two alike, and none in the way.
        x, z = out(i, -0.45)
        if dice(i, len(shore), 5) > 0.4 and not cave.by_stair(x, z, 0.7) and cave.at(x, z) == 0 and not cave.by_way(x, z, 1.3):
            m.rock(0.3 + 0.35 * dice(i, 6), 0.28, 1).scale(1.3, 0.7, 1).turn(i * 47).at(x, -0.06, z).paint(style["rock"][1 + i % 2])
            if i % 4 == 1:
                for q in range(3):
                    crystal(glow, (x, 0.05, z), (dice(i, q, 7) - 0.5, 0.8, dice(i, q, 8) - 0.5), 0.5 + 0.5 * dice(i, q, 9), 0.13, family, i * 5 + q, 4)
    faces.put(m)
    glow.put(m, "flame")


def _abyss(m, style, corners, family, seed):
    """A drop that one crosses on beams: black a little way down, and a long way below it small and scattered the light of the last cave."""
    points, ways = edge_of(corners, 1.8)
    n, faces, glow = len(points), Faces(), Faces()
    cx, cz = sum(p[0] for p in points) / n, sum(p[1] for p in points) / n
    rows = ((0, 0), (0.9, -1.0), (0.3, -2.6), (1.5, -5), (0.8, -8.5), (1.8, -14))
    shades = (style["rock"][1], style["rock"][0], "glVoid", "glVoid", "glVoid")
    out = lambda i, k: (points[i][0] + ways[i][0] * (rows[k][0] + 0.9 * dice(i, k, seed)) * (k > 0), rows[k][1] + 0.9 * (dice(i, k, seed + 1) - 0.5) * (k > 0), points[i][1] + ways[i][1] * (rows[k][0] + 0.9 * dice(i, k, seed)) * (k > 0))
    for i in range(n):
        j = (i + 1) % n
        for k in range(5):
            colour = style["rock"][0] if k == 2 and dice(i, seed, 9) > 0.6 else shades[k]
            faces.add(colour, [out(i, k), out(j, k), out(j, k + 1), out(i, k + 1)], (-ways[i][0], 0.3, -ways[i][1]))
        x, z = points[i][0] + ways[i][0] * 0.5, points[i][1] + ways[i][1] * 0.5
        m.rock(0.36 + 0.4 * dice(i, seed, 3), 0.28, 1).scale(1.3, 0.9, 1).turn(i * 53).at(x, -0.05, z).paint(style["rock"][1 + i % 2])
    faces.add("glVoid", [out(i, 5) for i in range(n)], (0, 1, 0))
    faces.put(m)
    wide, deep = (max(abs(p[e] - c) for p in points) for e, c in ((0, cx), (1, cz)))
    free = lambda x, z: inside(corners, x, z)
    lit_ = Faces()
    # Its lake, far off, in broken pieces, and what stands round it no larger than sparks.
    for q, (fx, fz, size) in enumerate(((-0.35, 0.1, 3.4), (0.12, -0.2, 4.6), (0.5, 0.25, 2.8), (-0.1, 0.45, 2.2), (0.62, -0.3, 1.8), (-0.66, -0.2, 2))):
        patch(lit_, free, -13.7 + 0.03 * q, cx + fx * wide, cz + fz * deep, size, lit(family)[0], seed + q, 0.6, 18, 2.2)
        patch(lit_, free, -13.6 + 0.03 * q, cx + fx * wide, cz + fz * deep, size * 0.45, FAMILIES[family][0], seed + q + 9, 0.6, 14, 1.5)
        for i in range(7):
            a, r = i * 2.399, size * 1.2 * math.sqrt((i + 0.5) / 7)
            crystal(glow, (cx + fx * wide + r * math.sin(a), -13.8, cz + fz * deep + r * 0.6 * math.cos(a)), ((dice(i, q, 4) - 0.5) * 0.5, 1, 0), 0.9 + 1.1 * dice(i, q, 6), 0.16, (family, "violet", "teal")[i % 3], i + q * 7, 4)
    lit_.put(m, "flame")
    glow.put(m, "flame")


def _hole(m, style, corners, family, seed):
    """A shaft: dark on the way down, and far below the light of another cave."""
    points, ways = edge_of(corners, 1.8)
    n, faces, glow = len(points), Faces(), Faces()
    cx, cz = sum(p[0] for p in points) / n, sum(p[1] for p in points) / n
    size = max(math.dist(p, (cx, cz)) for p in points)
    down = min(2.1, max(1, size / 10))
    rows = [(0, 0), *[(a * down, b * down) for a, b in ((0.5, -0.9), (0.2, -2), (0.9, -3.4), (0.6, -5), (1.1, -6.6))]]
    near = lit(family)
    shades = (style["rock"][1], style["rock"][0], near[0], near[1], FAMILIES[family][0])
    out = lambda i, k: (points[i][0] + ways[i][0] * (rows[k][0] + 0.6 * dice(i, k, seed)) * (k > 0), rows[k][1] + 0.6 * (dice(i, k, seed + 1) - 0.5) * (k > 0), points[i][1] + ways[i][1] * (rows[k][0] + 0.6 * dice(i, k, seed)) * (k > 0))
    for i in range(n):
        j = (i + 1) % n
        for k in range(5):
            faces.add(shades[k], [out(i, k), out(j, k), out(j, k + 1), out(i, k + 1)], (-ways[i][0], 0.3, -ways[i][1]))
        x, z = points[i][0] + ways[i][0] * 0.5, points[i][1] + ways[i][1] * 0.5
        m.rock(0.36 + 0.4 * dice(i, seed, 3), 0.28, 1).scale(1.3, 0.9, 1).turn(i * 53).at(x, -0.05, z).paint(style["rock"][1 + i % 2])
    faces.put(m)
    glow.add(FAMILIES[family][0], [(cx + math.sin(i / 14 * math.tau) * (size + 1.6), -6.7 * down, cz + math.cos(i / 14 * math.tau) * (size + 1.6)) for i in range(14)], (0, 1, 0))
    count = min(46, round(16 * down * down))
    for i in range(count):
        a, r = i * 2.399, size * math.sqrt(i / count)
        crystal(glow, (cx + r * math.sin(a), -6.9 * down, cz + r * math.cos(a)), ((dice(i, seed, 4) - 0.5) * 0.7, 1, (dice(i, seed, 5) - 0.5) * 0.7), (1.8 + 3.6 * dice(i, seed, 6)) * down, 0.32 * down, family, i + seed, 5)
    glow.put(m, "flame")


def _brink(m, cave, style, seed):
    """Where the floor of a cave ends: past the foot of its walls it breaks off in lumps, and goes down into the dark."""
    points, ways = edge_of(cave.shell, 2.1)
    n, faces = len(points), Faces()
    ends = {}

    def out(i, k):
        far = (-0.1, 0.9 + 1.7 * dice(i, seed), 1.2 + 2.0 * dice(i, seed), 1.0 + 2.6 * dice(i, seed, 2))[k]
        y = (cave.at(points[i][0] - ways[i][0] * 0.6, points[i][1] - ways[i][1] * 0.6) or 0) + (0, -0.1, -1.4 - 1.2 * dice(i, seed, 3), -4 - 3 * dice(i, seed, 4))[k]
        return (points[i][0] + ways[i][0] * far, y, points[i][1] + ways[i][1] * far)

    for i in range(n):
        j = (i + 1) % n
        if cave.by_mouth((points[i][0] + points[j][0]) / 2, (points[i][1] + points[j][1]) / 2, 2.2):
            ends[i] = True
        a, b = out(i, 0)[1], out(j, 0)[1]
        for k, colour in enumerate((style["rock"][0], style["rock"][0], "glVoid")):
            p, q, r, s = out(i, k), out(j, k), out(j, k + 1), out(i, k + 1)
            faces.add(colour, [p, q, r, s], (ways[i][0], 1.0 if k == 0 else 0.3, ways[i][1]))
        if i not in ends and dice(i, seed, 5) > 0.18 and not cave.by_stair(*points[i], 0.4):
            size = 0.55 + 0.75 * dice(i, seed, 6)
            x, z = points[i][0] + ways[i][0] * (0.35 + 0.4 * size), points[i][1] + ways[i][1] * (0.35 + 0.4 * size)
            m.rock(size, 0.3, 1).scale(1.4, 0.8 + 0.5 * dice(i, seed, 7), 1).turn(i * 61).at(x, max(a, b) - 0.2, z).paint(style["rock"][1 + int(dice(i, seed, 8) * 1.6)])
    faces.put(m)


def _mouth(m, cave, one, style):
    """
    The ground of a way on: it leaves the cave, goes round a bend into the rock, and the light of the
    next cave lies on it, stronger the farther it goes. What shines is past the bend.
    """
    a = math.radians(one["turn"])
    back, side = (-math.sin(a), -math.cos(a)), (math.cos(a), -math.sin(a))
    y = cave.at(one["x"] - back[0] * 1.5, one["z"] - back[1] * 1.5) or 0
    faces, glow, h = Faces(), Faces(), one["wide"] / 2
    family = one["family"]
    # It bends towards the back of the picture, where the rock stands high.
    bend = 1 if side[0] - side[1] * 0.4 < 0 else -1
    spine, way = [(0.0, -5.5), (0.0, -2.6), (0.0, 0.0)], 0.0
    for k in range(6):
        way += 0.27
        s0, f0 = spine[-1]
        spine.append((s0 + bend * math.sin(way) * 1.3, f0 + math.cos(way) * 1.3))
    wide = (0.35, 0.8, 0.95, 0.95, 0.9, 0.86, 0.8, 0.76, 0.7)
    colours = (lit(family)[0], lit(family)[1], lit(family)[0], lit(family)[1], lit(family)[1], FAMILIES[family][0], FAMILIES[family][0], FAMILIES[family][1])
    at = lambda s, far, up=0.0: (one["x"] + side[0] * s + back[0] * far, y + up, one["z"] + side[1] * s + back[1] * far)

    def edge(k, s, more=0.0, up=0.0):
        (s0, f0), (s1, f1) = spine[max(0, k - 1)], spine[min(len(spine) - 1, k + 1)]
        ds, df = s1 - s0, f1 - f0
        long = math.hypot(ds, df)
        r = s * (h * wide[k] + more)
        return at(spine[k][0] + df / long * r, spine[k][1] - ds / long * r, up)

    for k in range(7):
        up = 0.035 if k < 2 else 0
        faces.add(colours[k], [edge(k, -1, 0, up), edge(k, 1, 0, up), edge(k + 1, 1, 0, up), edge(k + 1, -1, 0, up)], (0, 1, 0))
    # Rock on both sides, higher and closer the farther in, until it meets overhead and hides the end.
    for k in range(2, 9):
        for s in (-1, 1):
            size = 0.7 + 0.14 * (k - 2) + 0.4 * dice(k, s, one["x"])
            low = back[1] > 0.5 or back[0] > 0.5
            tall = (0.9 if low and s * bend < 0 else 1.5) + 0.12 * k
            x, _, z = edge(k, s, size * 0.8)
            m.rock(size, 0.28, 1).scale(1.25, tall, 1.1).turn(k * 57 + s * 20).at(x, y - 0.5, z).paint(style["rock"][int(dice(k, s, 9) * 2.6)])
        if k in (4, 6, 8):
            for q in range(3):
                x, _, z = edge(k, -bend, -0.25)
                crystal(glow, (x, y - 0.1, z), ((dice(k, q, 2) - 0.5) * 0.8, 1, (dice(k, q, 3) - 0.5) * 0.8), 0.8 + 0.16 * k + 0.8 * dice(k, q, 4), 0.17 + 0.1 * dice(k, q, 5), family, k * 5 + q, 5)
    for k, high in ((7, 2.5), (8, 2.2)):
        x, _, z = at(*spine[k])
        m.rock(1.7 + 0.2 * h, 0.26, 1).scale(1.25, 0.62, 1.2).turn(k * 70).at(x, y + high, z).paint(style["rock"][k % 2])
    # Crystals of the next cave's kind have got as far as this.
    for s in (-1, 1):
        for q in range(4):
            r = q * 0.7 - 2.1
            crystal(glow, at(s * (h + 0.2 + 0.3 * dice(q, s, 1)), r, -0.1), (side[0] * s * 0.5 + (dice(q, s, 2) - 0.5) * 0.6, 1, side[1] * s * 0.5 + (dice(q, s, 3) - 0.5) * 0.6), 0.6 + 1.3 * dice(q, s, 4), 0.16 + 0.12 * dice(q, s, 5), family, q * 3 + s + int(one["x"]), 5)
    faces.put(m)
    glow.put(m, "flame")


def _channel(m, cave, style):
    """Water that leaves a cave through the rock: lumps on both sides of it, and an arch where it is lost to sight."""
    glow = Faces()
    for shore in cave.waters:
        points, ways = edge_of(shore, 1.7)
        for i, ((x, z), (nx, nz)) in enumerate(zip(points, ways)):
            if inside(cave.shell, x - nx * 0.4, z - nz * 0.4):
                continue
            size = 1.0 + 0.7 * dice(i, 91)
            m.rock(size, 0.28, 1).scale(1.3, 1.1 + 0.9 * dice(i, 92), 1.2).turn(i * 49).at(x + nx * size * 0.75, -1.1, z + nz * size * 0.75).paint(style["rock"][int(dice(i, 93) * 2.6)])
            if i % 3 == 0:
                crystal(glow, (x + nx * 0.2, -0.3, z + nz * 0.2), (nx * 0.5, 1, nz * 0.5), 0.9 + 0.8 * dice(i, 94), 0.18, style["water"], i, 5)
    glow.put(m, "flame")


def _rails(m, cave, style):
    """Two rails on sleepers, worn bright where wheels go."""
    faces = Faces()
    for n, points in enumerate(cave.shape.get("rails", {}).values()):
        spots = smooth([tuple(p) for p in points], 0.95)
        spots = [p for p in spots if inside(cave.shell, *p)]
        for i, ((ax, az), (bx, bz)) in enumerate(zip(spots, spots[1:])):
            long = math.dist((ax, az), (bx, bz)) or 1
            ux, uz = (bx - ax) / long, (bz - az) / long
            at = lambda s, f, up: (ax + ux * f - uz * s, up, az + uz * f + ux * s)
            w = 0.95 + 0.14 * dice(i, n, 1)
            faces.add("glSleeper", [at(-w, 0.1, 0.055), at(w, 0.1, 0.055), at(w, 0.42, 0.055), at(-w, 0.42, 0.055)], (0, 1, 0))
            for s in (-0.6, 0.6):
                faces.add("glRail", [at(s - 0.06, 0, 0.12), at(s + 0.06, 0, 0.12), at(s + 0.06, long, 0.12), at(s - 0.06, long, 0.12)], (0, 1, 0))
                faces.add("glSleeper", [at(s + 0.06, 0, 0.12), at(s + 0.06, 0, 0.03), at(s + 0.06, long, 0.03), at(s + 0.06, long, 0.12)], (-uz, 0, ux))
    faces.put(m)


def _paths(m, cave, style):
    """Where people have gone: ground trodden pale, in pieces, never a ruled strip."""
    faces = Faces()
    for n, points in enumerate(cave.shape["ways"]):
        for i, (x, z) in enumerate(smooth([tuple(p) for p in points], 1.25)):
            y = cave.at(x, z)
            if y is None or dice(i, n, 81) < 0.12 or cave.by_stair(x, z, -0.2):
                continue
            size = 0.5 + 0.42 * dice(i, n, 82)
            px, pz = x + (dice(i, n, 83) - 0.5) * 1.1, z + (dice(i, n, 84) - 0.5) * 1.1
            ring = [(px + size * (0.75 + 0.4 * dice(i, k, 85)) * math.sin(k / 6 * math.tau), y + 0.05 + 0.006 * (i % 3), pz + size * (0.75 + 0.4 * dice(i, k, 86)) * math.cos(k / 6 * math.tau)) for k in range(6)]
            if all(cave.at(p[0], p[2]) == y for p in ring):
                faces.add(style["path"][i % len(style["path"])], ring, (0, 1, 0))
    faces.put(m)


def _walls(cave, style, seed):
    """The rock all round, in the pieces that the page leaves out by the way they face."""
    shell, n = cave.shell, len(cave.shell)
    turn = 1 if signed(shell) > 0 else -1
    edges = []
    for i in range(n):
        (ax, az), (bx, bz) = shell[i], shell[(i + 1) % n]
        long = math.hypot(bx - ax, bz - az) or 1
        edges.append(((ax, az), (bx, bz), (-turn * (bz - az) / long, turn * (bx - ax) / long)))
    normal = {}
    for i in range(n):
        u, w = edges[i - 1][2], edges[i][2]
        long = math.hypot(u[0] + w[0], u[1] + w[1]) or 1
        normal[i] = ((u[0] + w[0]) / long, (u[1] + w[1]) / long)
    high = cave.high
    levels = (0, 0.1, 0.22, 0.36, 0.52, 0.7, 0.86, 1)

    def spot(x, z, way, k):
        """One corner of the relief. It goes by where it is, so that two pieces meet."""
        t = levels[k]
        by = (0.0, 0.5, 0.3, 1.0, 0.7, 1.5, 1.2, 2.4)[k] + (1.5 * dice(x, z, k) if k else 0)
        y = t * high * (1 if k < 5 else 0.72 + 0.4 * dice(x, z, 90)) + ((dice(x, z, k + 20) - 0.5) * 1.3 if 0 < k < 7 else 0)
        return (x - way[0] * by, y, z - way[1] * by)

    def deep_in(x, z):
        """Whether a spot is floor that one wants to see, and not only its rim."""
        return all(inside(shell, x + u, z + v) for u, v in ((1.1, 0), (-1.1, 0), (0, 1.1), (0, -1.1)))

    def lowered(x, z, way, groups):
        """
        How much of its height the rock keeps at a corner. The page leaves out the sides that turn their
        back on the camera; of the others, whichever way the camera stands, none may be so high that it
        hides more than a strip of floor behind it, as it would beside a way on or in a corner that comes forward.
        """
        most = high
        for q in range(16):
            yaw = q / 16 * math.tau
            look = (math.sin(yaw), math.cos(yaw))
            if way[0] * look[0] + way[1] * look[1] < -0.35 or all(math.cos(one / 8 * math.tau - yaw) <= SIDE_ON for one in groups):
                continue
            hidden, far = 0, 0.5
            while far < most * BEHIND:
                hidden += 0.5 if deep_in(x - look[0] * far, z - look[1] * far) else 0
                if hidden > 2:
                    most = max(1.7, far / BEHIND)
                    break
                far += 0.5
        return most / high

    keeps = [lowered(*shell[i], normal[i], {way_of(*edges[i - 1][2]), way_of(*edges[i][2])}) for i in range(n)]
    # And it comes down to that by degrees: nowhere does one splinter of it stand by itself.
    keeps = [min(keeps[k] + math.dist(shell[i], shell[k]) * 0.75 / high for k in range(n)) for i in range(n)]

    ground = lambda x, z, way: cave.at(x + way[0] * 0.8, z + way[1] * 0.8) or 0
    for way in sorted({way_of(*e[2]) for e in edges}):

        def wall(m, v, way=way):
            faces, glow = Faces(), Faces()
            for i, ((ax, az), (bx, bz), (nx, nz)) in enumerate(edges):
                if way_of(nx, nz) != way:
                    continue
                door = next((one for one in cave.shape["mouths"] if math.dist(((ax + bx) / 2, (az + bz) / 2), (one["x"], one["z"])) < 1.4), None)
                near = cave.by_mouth((ax + bx) / 2, (az + bz) / 2, 6)
                steps = 1 if door else 2
                line_ = []
                for q in range(steps + 1):
                    t = q / steps
                    w = normal[i] if q == 0 else normal[(i + 1) % n] if q == steps else (nx, nz)
                    at = (ax + (bx - ax) * t, az + (bz - az) * t)
                    line_.append((*at, w, keeps[i] * (1 - t) + keeps[(i + 1) % n] * t))
                base = ground((ax + bx) / 2, (az + bz) / 2, (nx, nz))
                if door:
                    _throat(faces, glow, door, base, (ax, az), (bx, bz), (nx, nz), [[spot(x, z, w, k) for k in range(8)] for x, z, w, _ in line_], style)
                    continue
                for (x0, z0, w0, l0), (x1, z1, w1, l1) in zip(line_, line_[1:]):
                    for k in range(7):
                        # What is kept low does not lean out as far as what goes up into the dark.
                        a, b, c, d = ((ox + (px - ox) * min(1, low * 1.5), base + py * low, oz + (pz - oz) * min(1, low * 1.5)) for (px, py, pz), low, ox, oz in ((spot(x0, z0, w0, k), l0, x0, z0), (spot(x1, z1, w1, k), l1, x1, z1), (spot(x1, z1, w1, k + 1), l1, x1, z1), (spot(x0, z0, w0, k + 1), l0, x0, z0)))
                        pick = dice(x0, k, seed)
                        share = levels[k] * min(l0, l1)
                        rocks = style["rock"]
                        colour = "glVoid" if share > 0.8 or (share > 0.6 and pick < 0.6) else rocks[0] if share > 0.45 or pick < 0.3 else style["glint"] if pick > 0.86 and share < 0.35 else rocks[2] if pick > 0.66 and share < 0.3 else rocks[1]
                        if min(l0, l1) < 0.75:
                            # What stands low stands before the picture: it has the light of the cave on its rim.
                            colour = lit(style["families"][0])[0] if k == 6 and pick > 0.62 else rocks[2] if k > 4 or pick > 0.6 else rocks[1]
                        faces.add(colour, [a, b, c, d], (nx, 0.1, nz))
                near = near or min(one[3] for one in line_) < 0.7
                family = style["families"][int(dice(i, seed, 13) * len(style["families"]))]
                x, z = (ax + bx) / 2, (az + bz) / 2
                for q in range(0 if near else style.get("studs", 0)):
                    # The rock is lined with them, all pointing into the cave.
                    s, up = (dice(i, q, 31) - 0.5) * math.dist((ax, az), (bx, bz)), base + 0.3 + high * 0.62 * (q + dice(i, q, 32)) / style["studs"]
                    crystal(glow, (x - nz * s - nx * 0.9, up, z + nx * s - nz * 0.9), (nx + (dice(i, q, 33) - 0.5) * 0.6, 0.1 + 0.4 * dice(i, q, 34), nz + (dice(i, q, 35) - 0.5) * 0.6), 1.5 + 1.8 * dice(i, q, 36), 0.4 + 0.3 * dice(i, q, 37), style["families"][q % len(style["families"])], i * 7 + q, 5)
                if not near and dice(i, seed, 14) > style.get("seams", 0.42):
                    # A seam that climbs, with crystals breaking out where it is thickest.
                    spots, s = [], (dice(i, seed, 15) - 0.5) * 2
                    for k in range(6):
                        y = base + 0.6 + (high * 0.5) * k / 5 * (0.6 + 0.5 * dice(i, seed, 16))
                        far = 0.1 - 0.05 * k
                        spots.append((x - nz * s + nx * far, y, z + nx * s + nz * far))
                        s += (dice(i, k, 17) - 0.5) * 1.9
                    vein(glow, spots, 0.2, family, (nx, 0.1, nz))
                    px, py, pz = spots[2]
                    for q in range(0 if style.get("bare") else 3 + int(dice(i, seed, 18) * 4)):
                        s, u = (dice(i, q, 19) - 0.5) * 1.6, (dice(i, q, 20) - 0.5) * 1.4
                        crystal(glow, (px - nz * s - nx * 0.5, py + u, pz + nx * s - nz * 0.5), (nx * 0.9 - nz * s * 0.6, 0.25 + 0.8 * dice(i, q, 21), nz * 0.9 + nx * s * 0.6), 1.3 + 1.7 * dice(i, q, 22), 0.24 + 0.2 * dice(i, q, 23), family, i * 9 + q, 5)
            faces.put(m)
            glow.put(m, "flame")

        model("inside-{:s}-wall-{:d}".format(cave.name, way), GROUP, sits="water")(wall)


def _throat(faces, glow, door, base, a, b, n, columns, style):
    """The end wall of a passage: an opening with a crooked arch over it, and the light of the next cave in its throat."""
    family = door["family"]
    (ax, az), (bx, bz) = a, b
    mx, mz, h = (ax + bx) / 2, (az + bz) / 2, 2.3
    ux, uz = (bx - ax) / (math.dist(a, b) or 1), (bz - az) / (math.dist(a, b) or 1)
    at = lambda s, y, far: (mx + ux * s - n[0] * far, base + y, mz + uz * s - n[1] * far)
    arch = [(-h, 0), (-h - 0.1, 2.0), (-h * 0.72, 3.6), (-0.4, 4.5), (h * 0.62, 4.0), (h, 2.3), (h, 0)]
    # The first of its sides.
    for f0, f1, k0, k1, colour in ((0, 1.6, 1, 0.97, lit(family)[0]),):
        for (s0, y0), (s1, y1) in zip(arch, arch[1:]):
            faces.add(colour, [at(s0 * k0, y0 * k0, f0), at(s1 * k0, y1 * k0, f0), at(s1 * k1, y1 * k1, f1), at(s0 * k1, y0 * k1, f1)], (-(s0 + s1) * ux, -1, -(s0 + s1) * uz))
    for s0, s1, y0, y1, colour in ((-1, 1, 0, 2.6, FAMILIES[family][0]), (-1, 1, 2.6, 4.4, lit(family)[1])):
        faces.add(colour, [at(s0 * h, y0, 7.6), at(s1 * h, y0, 7.6), at(s1 * h, y1, 7.6), at(s0 * h, y1, 7.6)], (n[0], 0, n[1]))
    # Rock beside it and over it.
    wide = math.dist(a, b) / 2 + 0.2
    outer = [(-wide, 0), (-wide, 2.6), (-wide, 5.4), (0, 6.4), (wide, 5.6), (wide, 2.8), (wide, 0)]
    for i in range(6):
        p, q, r, s = arch[i], arch[i + 1], outer[i + 1], outer[i]
        faces.add(style["rock"][1 + i % 2], [at(p[0], p[1], 0), at(q[0], q[1], 0), at(r[0], r[1], 0.2), at(s[0], s[1], 0.2)], (n[0], 0, n[1]))
    for k, (y0, y1) in enumerate(((5.3, 8.5), (8.5, 12.5), (12.5, 17))):
        faces.add((style["rock"][0], style["rock"][0], "glVoid")[k], [at(-wide, y0, 0.2 + k * 0.5), at(wide, y0, 0.2 + k * 0.5), at(wide, y1, 0.7 + k * 0.5), at(-wide, y1, 0.7 + k * 0.5)], (n[0], 0, n[1]))


def _beam(m, long, half, family, v):
    """One of the great beams, flat on top: it goes on into the rock at both its ends."""
    deep, mid, pale = FAMILIES[family]
    body, glow = Faces(), Faces()
    end, n = long / 2 + 3.4, max(5, round(long / 3))
    # Its section: a flat top to walk on, and four sides under it.
    ring = [(-half, 0), (half, 0), (half * 1.35, -1.3), (half * 0.7, -2.9), (-half * 0.7, -2.9), (-half * 1.35, -1.3)]
    for i in range(n):
        z0, z1 = -end + 2 * end * i / n, -end + 2 * end * (i + 1) / n
        for k in range(6):
            (ax, ay), (bx, by) = ring[k], ring[(k + 1) % 6]
            out = ((ay - by) * -1, (bx - ax) * -1) if False else ((ax + bx) / 2, (ay + by) / 2 + 1.3)
            colour = (lit(family)[1] if dice(i, v) > 0.45 else lit(family)[0]) if k == 0 else (deep, mid, deep, deep, mid)[k - 1] if dice(i, k, v) > 0.25 else pale
            (body if k == 0 else glow).add(colour, [(ax, ay, z0), (bx, by, z0), (bx, by, z1), (ax, ay, z1)], (out[0], out[1], 0))
        # Cracks of light in what one walks on, and its two bright edges.
        s = (dice(i, v, 3) - 0.5) * half
        glow.add(mid, [(s - half * 0.4, 0.014, z0 + 0.5), (s + half * 0.5, 0.014, z0 + 1.1), (s + half * 0.4, 0.014, z0 + 1.3), (s - half * 0.4, 0.014, z0 + 0.62)], (0, 1, 0))
        for e in (-1, 1):
            glow.add(pale, [(e * half, 0.016, z0), (e * (half - 0.14), 0.016, z0), (e * (half - 0.14), 0.016, z1), (e * half, 0.016, z1)], (0, 1, 0))
    body.put(m)
    glow.put(m, "flame")
    m.stands(half * 2, long)


def dig(name, style, lights=(), seed=7):
    """
    Registers the floor and the walls of a cave. `style`: `rock` from dark to pale, `ground` and its
    `fields`, `lip` of the ledges, `path`, `glint` for single faces of the walls, `families` of its light,
    `water` the family of its pools and `below` of its holes. `lights`: x, z, how far and which family.
    """
    cave = Cave(name)

    @model("inside-" + name, GROUP, sits="water")
    def shell(m, v):
        holes = [*cave.waters, *cave.holes]
        floor(m, cave.shell, 0, holes).paint(style["ground"])
        for isle in cave.isles:
            floor(m, isle, 0).paint(style["ground"])
        grounds = [(0, cave.shell, [o for _, o in cave.raised]), *[(y, o, [p for q, p in cave.raised if q > y]) for y, o in cave.raised]]
        for n, (y, outline, _) in enumerate(grounds):
            if n:
                floor(m, outline, y).paint(style["ground"])
        # Its colours: broad fields first, then where the light lies, and small ones over all.
        faces, roots = Faces(), Faces()
        xs, zs = [p[0] for p in cave.shell], [p[1] for p in cave.shell]
        for i in range(style.get("many", 46)):
            x, z = min(xs) + (max(xs) - min(xs)) * dice(i, seed, 1), min(zs) + (max(zs) - min(zs)) * dice(i, seed, 2)
            y = cave.at(x, z)
            if y is not None:
                patch(faces, lambda px, pz: cave.at(px, pz) == y, y + 0.006 + 0.002 * (i % 4), x, z, 1.6 + 3 * dice(i, seed, 3), style["fields"][i % len(style["fields"])], i + seed, 0.6 + 0.6 * dice(i, seed, 4))
        for i, (x, z, far, family) in enumerate(lights):
            y = cave.at(x, z)
            y = 0 if y is None else y
            free = lambda px, pz: (cave.at(px, pz) or 0) == y and inside(cave.shell, px, pz)
            patch(faces, free, y + 0.018 + 0.001 * (i % 5), x, z, far, lit(family)[0], i + 40, 0.9, 16)
            patch(faces, free, y + 0.026 + 0.001 * (i % 5), x, z, far * 0.5, lit(family)[1], i + 80, 0.9, 12)
            # And what it comes from: small crystals in the middle of it, where nobody walks.
            for q in range(5):
                a, off = q * 2.399 + i, 0.4 + 0.5 * math.sqrt(q)
                px, pz = x + off * math.sin(a), z + off * math.cos(a)
                if free(px, pz) and not cave.by_way(px, pz, 1.7) and not cave.by_stair(px, pz, 2) and not cave.by_mouth(px, pz):
                    crystal(roots, (px, y - 0.06, pz), (0.5 * math.sin(a), 1, 0.5 * math.cos(a)), 0.5 + 0.7 * dice(q, i, 77), 0.13 + 0.05 * dice(q, i, 78), family, q + i * 7, 5)
        faces.put(m)
        roots.put(m, "flame")
        _paths(m, cave, style)
        for n, (y, outline) in enumerate(cave.raised):
            inner = lambda x, z: any(q >= y and o is not outline and inside(o, x, z) for q, o in cave.raised)
            _face(m, cave, style, outline, y, cave.under, seed + n * 5, inner)
        for shore in cave.waters:
            _basin(m, cave, style, shore, style["water"])
        for isle in cave.isles:
            _basin(m, cave, style, isle, style["water"], -1)
        for n, one in enumerate(cave.holes):
            (_abyss if style.get("beam") else _hole)(m, style, one, style["below"], seed + n)
        _brink(m, cave, style, seed)
        for one in cave.shape["mouths"]:
            _mouth(m, cave, one, style)
        _channel(m, cave, style)
        _rails(m, cave, style)

    _walls(cave, style, seed)

    stairs, spans = cave.shape["stairs"], cave.shape["bridges"]

    @(model(name + "-stair", GROUP, variants=len(stairs)) if stairs else lambda one: one)
    def stair(m, v):
        """A flight down towards +z: slabs that are a little out of true, between lumps of rock, with light along the treads."""
        s = cave.shape["stairs"][v]
        high, long, half = s["from"] - s["to"], s["long"], s["half"]
        n, glow = round(high / 0.33), Faces()
        for i in range(n):
            top = high - high * (i + 1) / (n + 1)
            deep = min(top + 0.3, 1.3)
            z = long * (i + 0.5) / n
            m.box(half * 2 + 0.3 * dice(i, v, 1), deep, long / n + 0.03).turn((dice(i, v, 2) - 0.5) * 3).at((dice(i, v, 3) - 0.5) * 0.2, top - deep, z).paint(style["path"][(i + v) % len(style["path"])] if i % 2 else style["rock"][2])
            if i % 3 == 0:
                family = style["families"][(i // 3) % len(style["families"])]
                side = -1 if (i // 3) % 2 else 1
                glow.add(FAMILIES[family][1], [(side * (half - 0.7), top + 0.012, z - 0.06), (side * (half - 0.05), top + 0.012, z - 0.06), (side * (half - 0.05), top + 0.012, z + 0.05), (side * (half - 0.5), top + 0.012, z + 0.05)], (0, 1, 0))
        for side in (-1, 1):
            count = max(3, round(long / 1.1))
            for i in range(count):
                t = (i + 0.4) / count
                size = 0.42 + 0.28 * dice(i, v, side + 4)
                y = high * (1 - t)
                x = side * (half + 0.42)
                m.loft([[(x + a * size * k, h, long * t + b * size * k * 1.25) for a, b in ((1, 0.1), (0.3, 1), (-0.8, 0.6), (-0.9, -0.5), (0.1, -1))] for h, k in ((-0.3, 1.2), (y * 0.6, 1.05), (y + 0.2 + 0.4 * dice(i, v, 6), 0.55))]).paint(style["rock"][int(dice(i, v, side + 7) * 2.9)])
                if i % 2:
                    for q in range(2):
                        crystal(glow, (x, y + 0.1, long * t), (side * 0.3 + (dice(i, q, 8) - 0.5) * 0.5, 1, (dice(i, q, 9) - 0.5) * 0.7), 0.7 + 0.5 * dice(i, q, 10), 0.14, style["families"][i % len(style["families"])], i * 3 + q + v, 4)
        glow.put(m, "flame")
        m.stands()

    @(model(name + "-bridge", GROUP, variants=len(spans)) if spans else lambda one: one)
    def bridge(m, v):
        """One crystal that fell across and lies flat enough to walk on: along z, its top at 0, with uprights at the sides."""
        b = cave.shape["bridges"][v]
        long, half = math.dist(b["from"], b["to"]) + 1.6, b["half"]
        family = style["span"]
        deep, mid, pale = FAMILIES[family]
        if style.get("beam"):
            return _beam(m, long, half, family, v)
        body, glow = Faces(), Faces()
        n = max(4, round(long / 1.7))
        for i in range(n):
            z0, z1 = -long / 2 + long * i / n, -long / 2 + long * (i + 1) / n
            shift = (dice(i, v, 1) - 0.5) * 0.24
            colour = lit(family)[1] if i % 2 else lit(family)[0]
            top = [(-half + shift, 0, z0 + 0.04), (half + shift, 0, z0 + 0.04), (half + shift, 0, z1 - 0.04), (-half + shift, 0, z1 - 0.04)]
            body.add(colour, top, (0, 1, 0))
            glow.add(mid, [(-half * 0.6 + shift, 0.012, z0 + 0.3), (half * (0.1 + 0.5 * dice(i, v, 2)) + shift, 0.012, z0 + 0.3 + 0.5 * dice(i, v, 3)), (half * 0.3 + shift, 0.012, z0 + 0.5 + 0.5 * dice(i, v, 3)), (-half * 0.6 + shift, 0.012, z0 + 0.42)], (0, 1, 0))
            for s in (-1, 1):
                x = s * half + shift
                body.add(deep, [(x, 0, z0), (x, 0, z1), (x * 0.55, -0.9, z1), (x * 0.55, -0.9, z0)], (s, -0.2, 0))
                glow.add(pale if i % 2 else mid, [(x, 0.02, z0 + 0.04), (x - s * 0.13, 0.02, z0 + 0.04), (x - s * 0.13, 0.02, z1 - 0.04), (x, 0.02, z1 - 0.04)], (0, 1, 0))
            body.add(deep, [(-half * 0.55, -0.9, z0), (half * 0.55, -0.9, z0), (half * 0.55, -0.9, z1), (-half * 0.55, -0.9, z1)], (0, -1, 0))
        for i in range(n + 1):
            for s in (-1, 1):
                if dice(i, s, v + 4) > 0.42:
                    crystal(glow, (s * (half + 0.1), -0.3, -long / 2 + long * i / n), (s * 0.25, 1, (dice(i, s, 5) - 0.5) * 0.4), 0.8 + 0.7 * dice(i, s, 6), 0.14, family, i * 2 + s + v, 5)
        body.put(m)
        glow.put(m, "flame")
        m.stands()

    return cave


#: The rock of the caves, by what lives in it: dark, middle, pale. `TONE` of gloweringInsides.ts has the same order.
TONES = {
    "slate": ("glRockDark", "glSlate", "glSlateLight"), "deep": ("glDeepDark", "glDeep", "glDeepLight"), "warm": ("glWarmDark", "glWarm", "glWarmLight"),
    "fern": ("glFernDark", "glFern", "glFernLight"), "frost": ("glFrostDark", "glFrost", "glFrostLight"),
}


@model("cave-ridge", GROUP, variants=15)
def ridge(m, v):
    """A low wall of rock in a cave, uneven along its top: long, short, or bent."""
    rocks, form = list(TONES.values())[v // 3], v % 3
    long, high, bow = ((6.4, 1.5, 0.3), (3.6, 1.1, 0.0), (7.6, 1.9, 1.5))[form]
    n = round(long / 0.95)
    faces = Faces()

    def ring(i):
        t = i / n * 2 - 1
        x, z = t * long / 2, bow * (1 - t * t) - bow / 2
        top = high * (0.4 + 0.6 * dice(i, v, 1)) * (1 - 0.6 * abs(t) ** 3)
        w = 0.62 * (1 - 0.35 * abs(t) ** 2) * (0.85 + 0.4 * dice(i, v, 2))
        return [(x, -0.1, z + w), (x, top * 0.55, z + w * 0.85), (x + 0.1, top, z + w * 0.25), (x + 0.1, top * 0.94, z - w * 0.35), (x, top * 0.4, z - w * 0.9), (x, -0.1, z - w)]

    rings = [ring(i) for i in range(n + 1)]
    outs = ((0, 0.2, 1), (0, 0.8, 1), (0, 1, 0), (0, 0.7, -1), (0, 0.2, -1))
    for i in range(n):
        for k in range(5):
            colour = rocks[2] if k == 2 or (k == 1 and dice(i, k, v) > 0.5) else rocks[int(dice(i, k, v + 3) * 2)]
            faces.add(colour, [rings[i][k], rings[i + 1][k], rings[i + 1][k + 1], rings[i][k + 1]], outs[k])
    for e, out in ((0, -1), (n, 1)):
        faces.add(rocks[1], rings[e], (out, 0, 0))
    faces.put(m)
    m.stands(long, 1.3)


@model("cave-spike", GROUP, variants=15)
def spike(m, v):
    """What drips built from the floor up: one tall, a pair, or a low crowd."""
    rocks, form = list(TONES.values())[v // 3], v % 3
    for i in range((1, 2, 4)[form]):
        high, r = ((4.6, 0.85), (2.9, 0.62), (1.5, 0.42))[form]
        high, r, a = high * (1 - 0.3 * i / 4 - 0.25 * dice(i, v)), r * (0.8 + 0.3 * dice(i, v, 1)), i * 2.3
        off = (0, 0.55, 0.72)[form] * (1 if i else 0.4)
        x, z = off * math.sin(a), off * math.cos(a)
        rows = [(0, 1.25), (0.14, 0.9), (0.38, 0.6), (0.62, 0.42), (0.86, 0.2)]
        m.loft([[(x + r * k * math.sin(t / 7 * math.tau) * (0.9 + 0.2 * dice(t, i, v)), h * high, z + r * k * math.cos(t / 7 * math.tau)) for t in range(7)] for h, k in rows]).paint(rocks[1 + i % 2])
    m.stands(*((1.5, 1.5), (1.7, 1.7), (1.8, 1.8))[form])


@model("cave-arch", GROUP, variants=10, sits="ground")
def cave_arch(m, v):
    """Rock over a way: one walks through along z, between feet that stand 3 metres off its middle."""
    rocks, form = list(TONES.values())[v // 2], v % 2
    span, tall, sides, rows, faces = (3.6, 5.2, 7, 11, Faces()) if form == 0 else (3.5, 4.4, 7, 9, Faces())
    deep = (1.0, 2.0)[form]

    def spot(k, i):
        t = k / (rows - 1) * math.pi
        x, y = -math.cos(t) * span, tall * math.sin(t) ** 0.75 - 0.4
        r = (0.85 + 0.35 * dice(k, v, 3)) * (1.15 - 0.35 * math.sin(t))
        a = i / sides * math.tau
        k2 = 0.8 + 0.4 * dice(i % sides, k // 2, v + 4)
        return (x - math.cos(t) * r * k2 * math.cos(a), y + (0.15 + 0.85 * math.sin(t)) * r * k2 * math.cos(a), r * k2 * deep * math.sin(a))

    for k in range(rows - 1):
        t = (k + 0.5) / (rows - 1) * math.pi
        for i in range(sides):
            a = (i + 0.5) / sides * math.tau
            out = (-math.cos(t) * math.cos(a), math.sin(t) * math.cos(a), math.sin(a))
            colour = rocks[2] if out[1] > 0.4 else rocks[int(dice(i, k, v) * 2)]
            faces.add(colour, [spot(k, i), spot(k, i + 1), spot(k + 1, i + 1), spot(k + 1, i)], out)
    faces.put(m)
    m.stands()


#: The families that a way may be grown over with, in the order of `ORDER` in inside_glowering.py.
CROSSING = ("violet", "magenta", "ice", "teal", "lime", "rose", "coral", "amber", "ink", "dawn")


@model("glow-cross", GROUP, variants=len(CROSSING))
def crossing(m, v):
    """Two long crystals that lean over a way from its sides and pass each other above it. One walks through along z."""
    family, glow = CROSSING[v], Faces()
    for s, z in ((-1, -0.5), (1, 0.55)):
        foot = (s * 3.5, -0.4, z)
        crystal(glow, foot, (-s * 0.92, 1.02, 0.05 * s), 9.2, 0.52, family, v * 3 + s, 6, 0.14)
        for q in range(4):
            crystal(glow, (s * (3.3 + 0.5 * dice(q, v)), -0.2, z + (q - 1.5) * 0.5), (-s * (0.1 + 0.5 * dice(q, v, 2)), 1, (q - 1.5) * 0.25), 1.2 + 1.9 * dice(q, v, 3), 0.24, family, v * 7 + q + s, 5)
        m.rock(0.7, 0.3, 1).turn(v * 40).at(s * 3.9, -0.1, z).paint("glRock")
    glow.put(m, "flame")
    m.stands()


__all__ = ["CAVES", "Cave", "GROUP", "dig", "grow", "lit", "patch"]
