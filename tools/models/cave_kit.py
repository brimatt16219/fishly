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


class Cave:
    def __init__(self, name):
        shape = CAVES[name]
        self.name, self.shape = name, shape
        self.shell = line(shape["shell"])
        self.raised = [(one["y"], line(one["outline"])) for one in shape["raised"].values()]
        self.waters = [line(shape["lake"])] if "lake" in shape else [line(one["outline"]) for one in shape["pools"].values()]
        self.isle = line(shape["isle"]) if "isle" in shape else None
        self.holes = [line(one) for one in shape["holes"].values()]
        self.high = shape["wall"]

    def at(self, x, z):
        """How high the ground is at a spot, or nothing where there is water, a hole or rock."""
        for y, outline in self.raised:
            if inside(outline, x, z):
                return y
        if not inside(self.shell, x, z) or any(inside(one, x, z) for one in self.holes):
            return None
        if any(inside(one, x, z) for one in self.waters) and not (self.isle and inside(self.isle, x, z)):
            return None
        return 0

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


def patch(faces, free, y, x, z, size, colour, seed, squash=1.0, count=12):
    """A field of another colour with a ragged edge, as far as the same ground goes."""
    spot = lambda a, r: (x + math.sin(a) * r, z + math.cos(a) * r * squash)
    far = []
    for i in range(count):
        a = i / count * math.tau
        want, reach = size * (0.72 + 0.4 * dice(i, seed, 71) + 0.14 * math.sin(a * 3 + seed)), 0.4
        while reach < want and free(*spot(a, reach)):
            reach += 0.4
        far.append(max(0.2, min(want, reach - 0.3)))
    for i in range(count):
        p, q = spot(i / count * math.tau, far[i]), spot((i - 1) / count * math.tau, far[i - 1])
        faces.add(colour, [(x, y, z), (p[0], y, p[1]), (q[0], y, q[1])], (0, 1, 0))
        # A crumb of it beyond the edge.
        if dice(i, seed, 72) > 0.5:
            a, r, w = (i + dice(i, seed, 73) - 0.5) / count * math.tau, far[i] + 0.4 + 0.8 * dice(i, seed, 74), 0.16 + 0.2 * dice(i, seed, 75)
            cx, cz = spot(a, r)
            if all(free(cx + u, cz + v) for u, v in ((w, 0), (-w, 0), (0, w), (0, -w))):
                faces.add(colour, [(cx - w, y, cz), (cx, y, cz + w * 0.7), (cx + w * 1.2, y, cz + w * 0.1), (cx, y, cz - w * 0.8)], (0, 1, 0))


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


def _hole(m, style, corners, family, seed):
    """A shaft: dark on the way down, and far below the light of another cave."""
    points, ways = edge_of(corners, 1.8)
    n, faces, glow = len(points), Faces(), Faces()
    rows = [(0, 0), (0.5, -0.9), (0.2, -2), (0.9, -3.4), (0.6, -5), (1.1, -6.6)]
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
    cx, cz = sum(p[0] for p in points) / n, sum(p[1] for p in points) / n
    size = max(math.dist(p, (cx, cz)) for p in points)
    glow.add(FAMILIES[family][0], [(cx + math.sin(i / 14 * math.tau) * (size + 1.6), -6.7, cz + math.cos(i / 14 * math.tau) * (size + 1.6)) for i in range(14)], (0, 1, 0))
    for i in range(16):
        a, r = i * 2.399, size * math.sqrt(i / 16)
        crystal(glow, (cx + r * math.sin(a), -6.9, cz + r * math.cos(a)), ((dice(i, seed, 4) - 0.5) * 0.7, 1, (dice(i, seed, 5) - 0.5) * 0.7), 1.8 + 3.6 * dice(i, seed, 6), 0.32, family, i + seed, 5)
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
            m.rock(size, 0.3, 1).scale(1.4, 0.8 + 0.5 * dice(i, seed, 7), 1).turn(i * 61).at(x, max(a, b) - 0.2, z).paint(style["rock"][int(dice(i, seed, 8) * 2.4)])
    faces.put(m)


def _mouth(m, cave, one, style):
    """The ground of a way on: it runs out of the cave and into the light of the next."""
    a = math.radians(one["turn"])
    back, side = (-math.sin(a), -math.cos(a)), (math.cos(a), -math.sin(a))
    y = cave.at(one["x"] - back[0] * 1.5, one["z"] - back[1] * 1.5) or 0
    faces, glow, h = Faces(), Faces(), one["wide"] / 2
    family = one["family"]
    at = lambda s, far, up=0.0: (one["x"] + side[0] * s + back[0] * far, y + up, one["z"] + side[1] * s + back[1] * far)
    # Light on the ground, brighter the nearer to where it comes from.
    for (f0, w0), (f1, w1), colour in (((-5.5, 0.35), (-2.8, 0.8), lit(family)[0]), ((-2.8, 0.8), (0.4, 0.94), lit(family)[1])):
        faces.add(colour, [at(-h * w0, f0, 0.035), at(h * w0, f0, 0.035), at(h * w1, f1, 0.035), at(-h * w1, f1, 0.035)], (0, 1, 0))
    for f0, f1, colour in ((0, 1.4, lit(family)[1]), (1.4, 2.7, FAMILIES[family][0])):
        faces.add(colour, [at(-h * 0.95, f0), at(h * 0.95, f0), at(h * 0.8, f1), at(-h * 0.8, f1)], (0, 1, 0))
    glow.add(FAMILIES[family][1], [at(-h * 0.8, 2.7), at(h * 0.8, 2.7), at(h * 0.5, 3.9), at(0, 4.3), at(-h * 0.55, 3.8)], (0, 1, 0))
    # Crystals of the next cave's kind have got as far as this.
    for s in (-1, 1):
        for q in range(5):
            r = q * 0.75 - 1.9
            crystal(glow, at(s * (h + 0.35 + 0.25 * dice(q, s, 1)), r, -0.1), (side[0] * s * 0.5 + (dice(q, s, 2) - 0.5) * 0.6, 1, side[1] * s * 0.5 + (dice(q, s, 3) - 0.5) * 0.6), 0.8 + 1.5 * dice(q, s, 4), 0.2 + 0.12 * dice(q, s, 5), family, q * 3 + s + int(one["x"]), 5)
    faces.put(m)
    glow.put(m, "flame")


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

    ground = lambda x, z, way: cave.at(x + way[0] * 0.8, z + way[1] * 0.8) or 0
    for way in sorted({way_of(*e[2]) for e in edges}):

        def wall(m, v, way=way):
            faces, glow = Faces(), Faces()
            for i, ((ax, az), (bx, bz), (nx, nz)) in enumerate(edges):
                if way_of(nx, nz) != way:
                    continue
                door = next((one for one in cave.shape["mouths"] if math.dist(((ax + bx) / 2, (az + bz) / 2), (one["x"], one["z"])) < 1.4), None)
                near = cave.by_mouth((ax + bx) / 2, (az + bz) / 2, 6)
                # The sides of a way on are low: as high as the cave they would stand there like a board.
                low = 0.34 if cave.by_mouth((ax + bx) / 2, (az + bz) / 2, 3.9) else 1
                steps = 1 if door else 2
                line_ = []
                for q in range(steps + 1):
                    t = q / steps
                    w = normal[i] if q == 0 else normal[(i + 1) % n] if q == steps else (nx, nz)
                    line_.append((ax + (bx - ax) * t, az + (bz - az) * t, w))
                base = ground((ax + bx) / 2, (az + bz) / 2, (nx, nz))
                if door:
                    _throat(faces, glow, door, base, (ax, az), (bx, bz), (nx, nz), [[spot(x, z, w, k) for k in range(8)] for x, z, w in line_], style)
                    continue
                for (x0, z0, w0), (x1, z1, w1) in zip(line_, line_[1:]):
                    for k in range(7):
                        a, b, c, d = ((px, base + (py - base) * low if py > base else py, pz) for px, py, pz in (spot(x0, z0, w0, k), spot(x1, z1, w1, k), spot(x1, z1, w1, k + 1), spot(x0, z0, w0, k + 1)))
                        pick = dice(x0, k, seed)
                        share = levels[k]
                        rocks = style["rock"]
                        colour = "glVoid" if share > 0.8 or (share > 0.6 and pick < 0.6) else rocks[0] if share > 0.45 or pick < 0.3 else style["glint"] if pick > 0.86 and share < 0.35 else rocks[2] if pick > 0.66 and share < 0.3 else rocks[1]
                        faces.add(colour, [a, b, c, d], (nx, 0.1, nz))
                family = style["families"][int(dice(i, seed, 13) * len(style["families"]))]
                x, z = (ax + bx) / 2, (az + bz) / 2
                if not near and dice(i, seed, 14) > 0.42:
                    # A seam that climbs, with crystals breaking out where it is thickest.
                    spots, s = [], (dice(i, seed, 15) - 0.5) * 2
                    for k in range(6):
                        y = base + 0.6 + (high * 0.5) * k / 5 * (0.6 + 0.5 * dice(i, seed, 16))
                        far = 0.1 - 0.05 * k
                        spots.append((x - nz * s + nx * far, y, z + nx * s + nz * far))
                        s += (dice(i, k, 17) - 0.5) * 1.9
                    vein(glow, spots, 0.2, family, (nx, 0.1, nz))
                    px, py, pz = spots[2]
                    for q in range(3 + int(dice(i, seed, 18) * 4)):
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
    # Its sides, brighter inward.
    for f0, f1, k0, k1, colour in ((0, 1.6, 1, 0.94, lit(family)[0]), (1.6, 3.2, 0.94, 0.8, lit(family)[1]), (3.2, 4.4, 0.8, 0.62, FAMILIES[family][0])):
        for (s0, y0), (s1, y1) in zip(arch, arch[1:]):
            faces.add(colour, [at(s0 * k0, y0 * k0, f0), at(s1 * k0, y1 * k0, f0), at(s1 * k1, y1 * k1, f1), at(s0 * k1, y0 * k1, f1)], (-(s0 + s1) * ux, -1, -(s0 + s1) * uz))
    glow.add(FAMILIES[family][1], [at(s * 0.62, y * 0.62, 4.4) for s, y in arch], (n[0], 0, n[1]))
    glow.add(FAMILIES[family][2], [at(s * 0.3, y * 0.42 + 0.2, 4.36) for s, y in arch], (n[0], 0, n[1]))
    # Rock beside it and over it.
    wide = math.dist(a, b) / 2 + 0.2
    outer = [(-wide, 0), (-wide, 2.6), (-wide, 5.4), (0, 6.4), (wide, 5.6), (wide, 2.8), (wide, 0)]
    for i in range(6):
        p, q, r, s = arch[i], arch[i + 1], outer[i + 1], outer[i]
        faces.add(style["rock"][1 + i % 2], [at(p[0], p[1], 0), at(q[0], q[1], 0), at(r[0], r[1], 0.2), at(s[0], s[1], 0.2)], (n[0], 0, n[1]))
    for k, (y0, y1) in enumerate(((5.3, 8.5), (8.5, 12.5), (12.5, 17))):
        faces.add((style["rock"][0], style["rock"][0], "glVoid")[k], [at(-wide, y0, 0.2 + k * 0.5), at(wide, y0, 0.2 + k * 0.5), at(wide, y1, 0.7 + k * 0.5), at(-wide, y1, 0.7 + k * 0.5)], (n[0], 0, n[1]))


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
        if cave.isle:
            floor(m, cave.isle, 0).paint(style["ground"])
        grounds = [(0, cave.shell, [o for _, o in cave.raised]), *[(y, o, [p for q, p in cave.raised if q > y]) for y, o in cave.raised]]
        for n, (y, outline, _) in enumerate(grounds):
            if n:
                floor(m, outline, y).paint(style["ground"])
        # Its colours: broad fields first, then where the light lies, and small ones over all.
        faces = Faces()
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
            patch(faces, free, y + 0.018 + 0.001 * (i % 5), x, z, far, lit(family)[0], i + 40, 0.9, 18)
            patch(faces, free, y + 0.026 + 0.001 * (i % 5), x, z, far * 0.5, lit(family)[1], i + 80, 0.9, 14)
        faces.put(m)
        _paths(m, cave, style)
        for n, (y, outline) in enumerate(cave.raised):
            inner = lambda x, z: any(q >= y and o is not outline and inside(o, x, z) for q, o in cave.raised)
            _face(m, cave, style, outline, y, lambda x, z: cave.at(x, z) if inside(cave.shell, x, z) else None, seed + n * 5, inner)
        for shore in cave.waters:
            _basin(m, cave, style, shore, style["water"])
        if cave.isle:
            _basin(m, cave, style, cave.isle, style["water"], -1)
        for n, one in enumerate(cave.holes):
            _hole(m, style, one, style["below"], seed + n)
        _brink(m, cave, style, seed)
        for one in cave.shape["mouths"]:
            _mouth(m, cave, one, style)

    _walls(cave, style, seed)

    @model(name + "-stair", GROUP, variants=max(1, len(cave.shape["stairs"])))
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

    @model(name + "-bridge", GROUP, variants=max(1, len(cave.shape["bridges"])))
    def bridge(m, v):
        """One crystal that fell across and lies flat enough to walk on: along z, its top at 0, with uprights at the sides."""
        b = cave.shape["bridges"][v]
        long, half = math.dist(b["from"], b["to"]) + 1.6, b["half"]
        family = style["span"]
        deep, mid, pale = FAMILIES[family]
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


__all__ = ["CAVES", "Cave", "GROUP", "dig", "grow", "lit", "patch"]
