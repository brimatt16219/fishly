"""
The kit for insides (task 5.3): the shell of a room from its outline, in the
file that the game data reads too (packages/content/src/insides/*.json).

A shell is a floor with low stubs of walls all round, and the walls themselves
in up to eight pieces by the way they face. The page draws only those that
stand behind the room, so that a tilted camera always sees in, and the stubs
show where the others are. A place's own script says what the floor and the
walls are made of, and builds what stands in the room:

    room = Room("coralInsides.json", "scullery", "inside-coral")
    room.floor(tiles("inkIndigo", "clothNavy", 1.5))
    room.walls(tiled("inkIndigo", ...))

Everything here is written round the room's own middle, y up.
"""

import json
import math
import os

import bmesh
from kit import grow, model, to_blender
from mathutils.geometry import tessellate_polygon
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.normpath(os.path.join(HERE, "..", "..", "packages", "content", "src", "insides"))
WAYS = 8
#: How thick a wall is, and how high what is left of one before the camera stands.
THICK = 0.36
STUB = 0.26


def way_of(x, z):
    """The way of a wall whose inner face looks along this, as `insideRooms.ts` has it."""
    return int(math.floor(math.atan2(x, z) / math.tau * WAYS + 0.5) + WAYS) % WAYS


def within(outline, x, z):
    inside = False
    j = len(outline) - 1
    for i in range(len(outline)):
        (xi, zi), (xj, zj) = outline[i], outline[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            inside = not inside
        j = i
    return inside


def signed(outline):
    return sum(x0 * z1 - x1 * z0 for (x0, z0), (x1, z1) in zip(outline, outline[1:] + outline[:1]))


def slab(m, outline, top, thick, holes=()):
    """A flat piece of floor, with holes in it."""
    loops = [list(outline)] + [list(h) for h in holes]
    flat = [p for loop in loops for p in loop]
    bm = bmesh.new()
    high = [bm.verts.new(to_blender(x, top, z)) for x, z in flat]
    low = [bm.verts.new(to_blender(x, top - thick, z)) for x, z in flat]
    for a, b, c in tessellate_polygon([[Vector((x, z, 0)) for x, z in loop] for loop in loops]):
        if len({a, b, c}) < 3:
            continue
        bm.faces.new((high[a], high[b], high[c]))
        bm.faces.new((low[c], low[b], low[a]))
    at = 0
    for loop in loops:
        for i in range(len(loop)):
            a, b = at + i, at + (i + 1) % len(loop)
            bm.faces.new((high[a], high[b], low[b], low[a]))
        at += len(loop)
    return m._add(bm)


class Edge:
    """One straight piece of a room's shell: its middle, length and the turn that has +z look into the room."""

    def __init__(self, a, b, normal):
        self.a, self.b = a, b
        self.x, self.z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        self.long = math.hypot(b[0] - a[0], b[1] - a[1])
        self.turn = math.degrees(math.atan2(normal[0], normal[1]))
        self.way = way_of(*normal)


class Room:
    def __init__(self, file, name, group):
        with open(os.path.join(DATA, file), encoding="utf-8") as source:
            self.shape = json.load(source)["rooms"][name]
        self.name, self.group = name, group
        self.y = self.shape["floor"]
        self.high = self.shape["wall"]
        self.shell = [tuple(p) for p in self.shape["shell"]]
        self.raised = {k: (v["y"], [tuple(p) for p in v["outline"]]) for k, v in self.shape.get("raised", {}).items()}
        self.pools = {k: (v["y"], [tuple(p) for p in v["outline"]]) for k, v in self.shape.get("pools", {}).items()}
        turn = 1 if signed(self.shell) > 0 else -1
        self.edges = []
        for a, b in zip(self.shell, self.shell[1:] + self.shell[:1]):
            x, z = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            if any(abs(x - g["x"]) < g["width"] / 2 and abs(z - g["z"]) < g["depth"] / 2 for g in self.shape.get("open", ())):
                continue
            normal = (-turn * (b[1] - a[1]), turn * (b[0] - a[0]))
            self.edges.append(Edge(a, b, normal))

    def covered(self, x, z, y=None):
        """Whether a spot of the floor lies under something: a pool, or a floor above this one."""
        if any(within(grow(o, 0.02), x, z) for _, o in self.pools.values()):
            return True
        return any(within(o, x, z) for top, o in self.raised.values() if y is None or top > y)

    def floor(self, paving, stub="ivoryShade", under="belowRock", rim=None, deep=0.7, foot=None):
        """
        Registers the floor. `paving(m, room, outline, y, free)` lays its
        surface; `rim` is the colour of the stone round a pool, and `foot`
        how far down raised floors go that stand in one.
        """
        room = self

        @model("inside-" + self.name, self.group, sits="water")
        def shell(m, v):
            holes = [o for _, o in room.pools.values()]
            slab(m, grow(room.shell, THICK), room.y - 0.03, 0.6, holes).paint(under)
            paving(m, room, room.shell, room.y, lambda x, z: not room.covered(x, z))
            for top, outline in sorted(room.raised.values()):
                m.land(outline, top - 0.03, room.y - 0.1 if foot is None else foot).paint(under)
                paving(m, room, outline, top, lambda x, z, top=top: not room.covered(x, z, top))
            for top, outline in room.pools.values():
                # The side of the basin, down past where its water is seen.
                wide = grow(outline, 0.42)
                count = len(outline)
                for i in range(count):
                    j = (i + 1) % count
                    m.loft(
                        [
                            [(x, y, z) for x, y, z in (
                                (outline[k][0], top - deep, outline[k][1]),
                                (outline[k][0], room.y + 0.05, outline[k][1]),
                                (wide[k][0], room.y + 0.05, wide[k][1]),
                                (wide[k][0], top - deep, wide[k][1]),
                            )]
                            for k in (i, j)
                        ]
                    ).paint(rim or stub)
            for edge in room.edges:
                with m.group() as piece:
                    m.box(edge.long + THICK * 0.8, STUB, THICK).at(0, room.y - 0.02, -THICK / 2).paint(stub)
                piece.turn(edge.turn).at(edge.x, 0, edge.z)

        return shell

    def walls(self, face):
        """Registers the walls. `face(m, long, high, edge)` builds one, its inner face at z = 0 and its foot at y = 0."""
        room = self
        for way in sorted({edge.way for edge in self.edges}):
            def wall(m, v, way=way):
                for edge in room.edges:
                    if edge.way != way:
                        continue
                    with m.group() as piece:
                        face(m, edge.long, room.high, edge)
                    piece.turn(edge.turn).at(edge.x, room.y, edge.z)

            model("inside-{:s}-wall-{:d}".format(self.name, way), self.group, sits="water")(wall)


# --- What floors are made of ----------------------------------------------------


def _pieces(outline, size_x, size_z, free):
    """The cells of a grid that lie on a floor, as (x, z, column, row)."""
    xs, zs = [p[0] for p in outline], [p[1] for p in outline]
    columns = math.ceil((max(xs) - min(xs)) / size_x)
    rows = math.ceil((max(zs) - min(zs)) / size_z)
    left, back = (min(xs) + max(xs) - columns * size_x) / 2, (min(zs) + max(zs) - rows * size_z) / 2
    for i in range(columns):
        for j in range(rows):
            x, z = left + (i + 0.5) * size_x, back + (j + 0.5) * size_z
            yield x, z, i, j


def tiles(colours, size=1.2, gap=0.05, high=0.03):
    """Square tiles. One that would lie half in a wall or a pool is cut to a quarter, or left out."""

    def lay(m, room, outline, y, free):
        def fits(x, z, half):
            corners = ((x + dx * half, z + dz * half) for dx in (-1, 1) for dz in (-1, 1))
            return all(within(outline, cx, cz) and free(cx, cz) for cx, cz in corners) and free(x, z)

        for x, z, i, j in _pieces(outline, size, size, free):
            colour = colours[(i * 7 + j * 13 + (i * j) % 3) % len(colours)]
            if fits(x, z, size / 2 - 0.03):
                m.box(size - gap, high + 0.05, size - gap).at(x, y - 0.05 - 0.03, z).paint(colour)
                continue
            quarter = size / 2
            for dx in (-0.25, 0.25):
                for dz in (-0.25, 0.25):
                    cx, cz = x + dx * size, z + dz * size
                    if fits(cx, cz, quarter / 2 - 0.03):
                        m.box(quarter - gap, high + 0.05, quarter - gap).at(cx, y - 0.08, cz).paint(colour)

    return lay


def boards(colours, wide=0.42, along="x", gap=0.05):
    """Floorboards, each cut where the floor ends."""

    def lay(m, room, outline, y, free):
        xs, zs = [p[0] for p in outline], [p[1] for p in outline]
        span = (min(xs), max(xs)) if along == "x" else (min(zs), max(zs))
        side = (min(zs), max(zs)) if along == "x" else (min(xs), max(xs))
        count = max(1, round((side[1] - side[0]) / wide))
        each = (side[1] - side[0]) / count
        step = 0.1
        for i in range(count):
            across = side[0] + (i + 0.5) * each
            ok = lambda u: all(
                within(outline, *((u, w) if along == "x" else (w, u))) and free(*((u, w) if along == "x" else (w, u)))
                for w in (across - each * 0.42, across + each * 0.42)
            )
            start, u = None, span[0] + 0.02
            runs = []
            while u <= span[1] + step:
                if u <= span[1] and ok(u):
                    start = u if start is None else start
                elif start is not None:
                    runs.append((start, u - step))
                    start = None
                u += step
            for k, (a, b) in enumerate(runs):
                # A joint somewhere along each.
                cut = a + (b - a) * (0.32 + 0.37 * ((i * 5) % 3) / 2)
                for n, (p, q) in enumerate(((a, cut), (cut, b)) if b - a > 2.4 else ((a, b),)):
                    colour = colours[(i * 3 + n * 2 + k) % len(colours)]
                    box = m.box(q - p - gap, 0.08, each - gap) if along == "x" else m.box(each - gap, 0.08, q - p - gap)
                    at = ((p + q) / 2, across) if along == "x" else (across, (p + q) / 2)
                    box.at(at[0], y - 0.08, at[1]).paint(colour)

    return lay


# --- What walls are made of -------------------------------------------------------


def plain(main, foot, cap, band=None, foot_high=0.5):
    """Plaster over a darker foot, with a pale edge along its top where it is cut."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        m.box(long, foot_high, 0.07).at(0, 0, 0.035).paint(foot)
        m.box(long, 0.07, 0.11).at(0, foot_high, 0.055).paint(cap)
        m.box(wide, 0.12, THICK + 0.08).at(0, high, -THICK / 2).paint(cap)
        if band:
            m.box(long, 0.16, 0.05).at(0, high - 0.34, 0.025).paint(band)

    return face


def studs(main, beam, cap, every=1.9):
    """Plaster between timbers."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        m.box(long, 0.22, 0.1).at(0, 0, 0.05).paint(beam)
        m.box(long, 0.2, 0.12).at(0, high - 0.2, 0.06).paint(beam)
        m.box(wide, 0.1, THICK + 0.08).at(0, high, -THICK / 2).paint(cap)
        count = max(1, round(long / every))
        for i in range(count + 1):
            x = -long / 2 + long * i / count
            m.box(0.2, high - 0.3, 0.12).at(max(-long / 2 + 0.1, min(long / 2 - 0.1, x)), 0.2, 0.06).paint(beam)

    return face


def tiled(tile_colours, grout, cap, size=1.4, motif=None, up_to=None):
    """Great square tiles in their grout, some with a drawing on them."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(grout)
        m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint(cap)
        columns = max(1, round(long / size))
        each = long / columns
        rows = max(1, int((up_to or high) / size + 0.2))
        tall = (up_to or high) / rows
        for i in range(columns):
            for j in range(rows):
                k = (i * 5 + j * 7 + edge.way * 3 + (i * j) % 4) % len(tile_colours)
                x, y = -long / 2 + (i + 0.5) * each, j * tall
                m.box(each - 0.08, tall - 0.08, 0.05).at(x, y + 0.04, 0.025).paint(tile_colours[k])
                if motif and (i * 3 + j * 5 + edge.way) % 4 == 1:
                    motif(m, x, y + tall / 2, 0.055, min(each, tall))

    return face
