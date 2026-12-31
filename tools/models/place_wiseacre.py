"""
The ground of Wiseacre (task 5.143), the scholars' island: three shelves of slate that lie like books on
a pile, the court between them, the lawns of the school, the crag of iron, the chalk down, and the beds
that the ink runs in. Its outlines come from `shape_wiseacre.py`, and what stands where is in
packages/content/src/places/wiseacre. The library is in `place_wiseacre_library.py`, everything else that
stands here in `place_wiseacre_things.py`. The ink itself is drawn by the page.
"""

import math

from big_ground import box_has
from kit import model
from near_kit import outline, ring, sea_floor, shapes
from overgrown import Faces, dice
from place_frostspire import flat, inside
from place_old_daylight import floor, rim
from place_swelter import smooth
from place_thunderhearth import area_of, drifts, edge_of, hexagon

SHAPE = shapes("wiseacre")
Y = SHAPE["levels"]
SAND, LAWN = Y["sand"], Y["lawn"]
#: The high ground, the highest first: how high, on what it lies, and its outline.
HIGH = {key: (Y[one["level"]], Y[one["on"]], outline(one["line"])) for key, one in SHAPE["high"].items()}
SAND_LINE = outline(SHAPE["sand"])
TURF = [outline(one) for one in SHAPE["turf"].values()]
INK = [outline(one) for one in SHAPE["ink"].values()]
LAGOON = outline(SHAPE["holes"]["lagoon"])
FLATS = tuple(SHAPE["spots"]["skyglass-flats"])
#: What lies on top of each piece of high ground: ground, wide fields on it, and what is strewn.
TOPS = {
    "third": ("wiseHoney", ("wiseHoneyPale", "wisePath", "wiseHoneyShade"), ("wiseHoneyShade", "wisePathPale", "wiseTurf")),
    "second": ("wiseTurf", ("wiseTurfDeep", "wiseTurfPale"), ("wiseTurfPale", "wiseTurfDeep", "wiseSlateLight")),
    "first": ("wiseTurf", ("wiseTurfPale", "wiseTurfDeep"), ("wiseTurfPale", "wiseTurfDeep", "wiseLeafTeal")),
    "heap": ("fenMoss", ("fenMossSun", "wiseTurfDeep"), ("ruinStone", "fenMossSun", "wisePageDark")),
    "crag": ("cragIronLight", ("cragIron", "cragRust"), ("cragRust", "cragIronDark", "cragIron")),
    "yard": ("wiseTurfPale", ("wiseTurf", "wiseTurfPale"), ("wiseTurf", "wiseTurfDeep", "wisePathPale")),
    "down": ("chalkTurf", ("chalkTurfDeep", "wiseTurfPale"), ("chalkShade", "chalkWhite", "wiseTurfPale")),
    "crest": ("chalkTurf", ("wiseTurfPale", "chalkTurfDeep"), ("chalkWhite", "chalkShade", "chalkWhite")),
}
#: What lies on the turf in each part, so that no quarter looks like the next.
TONES = {
    "arrival": (("wiseTurfPale", "wisePath", "wiseTurfDeep"), ("wiseTurfPale", "wiseSand", "wiseTurfDeep")),
    "quad": (("wiseTurfPale", "wiseTurfDeep", "wiseTurfPale"), ("wiseTurfPale", "wiseTurfDeep")),
    "court": (("wiseTurfDeep", "wiseSlateLight", "wiseTurfPale"), ("wiseSlateLight", "wiseTurfPale", "wiseSlate")),
    "shelves": (("wiseTurfDeep", "wiseSlate"), ("wiseSlateLight", "wiseTurfDeep")),
    "corner": (("wiseTurfDeep", "fenMoss"), ("wiseSlateLight", "wiseTurfDeep")),
    "wing": (("fenMoss", "wiseTurfDeep", "hallMoss"), ("fenMossSun", "ruinStone", "fenMoss")),
    "crag": (("cragRust", "wiseTurfDeep", "cragIronLight"), ("cragIron", "cragRust", "wiseTurfDeep")),
    "flats": (("chalkTurf", "wiseSand", "wiseTurfPale"), ("chalkShade", "wiseSand", "chalkTurfDeep")),
    "down": (("chalkTurf", "chalkTurfDeep", "wiseTurfPale"), ("chalkShade", "chalkWhite", "chalkTurfDeep")),
    "cove": (("chalkShade", "chalkWhite", "wiseSand", "chalkTurf"), ("chalkWhite", "chalkShade", "chalkTurfDeep")),
}


def ground(name):
    return model("isle-wiseacre-" + name, "islet-wiseacre-" + name, sits="water")


def pieces(part, kind):
    return [outline(one) for one in SHAPE["parts"][part].get(kind, {}).values()]


def ground_at(x, z):
    """How high the ground lies at a spot, and nothing where ink or the sea is."""
    if any(inside(one, x, z) for one in INK):
        return None
    for top, _, corners in HIGH.values():
        if inside(corners, x, z):
            return top
    if any(inside(one, x, z) for one in TURF):
        return LAWN
    return SAND if inside(SAND_LINE, x, z) else None


def near_stair(x, z, by):
    return any(math.dist((x, z), (one["x"] + math.sin(math.radians(one["turn"])) * one["long"] * t, one["z"] + math.cos(math.radians(one["turn"])) * one["long"] * t)) < one["half"] + by for one in SHAPE["stairs"].values() for t in (0, 0.5, 1))


def near_way(x, z, by):
    for points in SHAPE["ways"].values():
        for (ax, az), (bx, bz) in zip(points, points[1:]):
            dx, dz = bx - ax, bz - az
            t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1)))
            if math.dist((x, z), (ax + dx * t, az + dz * t)) < by:
                return True
    return False


def drawn(part, line, ways, top):
    """Which spots of an edge a part draws: those in its box, unless higher ground lies before them."""
    box = SHAPE["boxes"][part]
    return [box_has(box, x, z) and (ground_at(x + nx * 1.2, z + nz * 1.2) or 0) < top for (x, z), (nx, nz) in zip(line, ways)]


def skirt(m, part, corners, rows, colours, jag=0.3, every=2.4, seed=0):
    """The plain edge of the beach and of the turf, only where it is one of the whole island and not of a bed of ink."""
    line, ways = edge_of(corners, every)
    box, n, faces = SHAPE["boxes"][part], len(line), Faces()
    spot = lambda k, i: (line[i][0] + ways[i][0] * rows[k][0], rows[k][1] + (dice(i, k, seed) - 0.5) * jag * (0 < k < len(rows) - 1), line[i][1] + ways[i][1] * rows[k][0])
    for i in range(n):
        j = (i + 1) % n
        if box_has(box, (line[i][0] + line[j][0]) / 2, (line[i][1] + line[j][1]) / 2):
            for k, colour in enumerate(colours):
                colour = colour if isinstance(colour, str) else colour[int(dice(i, k, 5) * len(colour))]
                faces.add(colour, [spot(k, i), spot(k, j), spot(k + 1, j), spot(k + 1, i)], (ways[i][0], 0.3, ways[i][1]))
    faces.put(m)


# --- Edges -------------------------------------------------------------------------------------------

SLATE = ("wiseSlate", "wiseSlateLight", "wiseSlateDark", "wiseSlate", "wiseSlateLight")
#: The books that lie among the beds: the cover, and the light on it.
COVERS = (("wiseOxblood", "wiseOxbloodLight"), ("wiseBottle", "wiseBottleLight"), ("wiseOchre", "wiseOchreLight"), ("wiseIndigo", "wiseIndigoLight"), ("wisePlum", "wisePlumLight"))


def hanging(m, line, ways, mine, top, high, seed, colours, share=0.5):
    """What hangs over an edge in clumps, with open rock between them."""
    leaves, i = Faces(), 2 + int(dice(seed, 9) * 5)
    while i < len(line):
        at, i = i, i + (1 if dice(i // 5, seed, 12) < share else 4 + int(dice(i, seed, 11) * 6))
        x, z = line[at]
        if not mine[at] or near_stair(x, z, 1.4):
            continue
        (nx, nz), (sx, sz) = ways[at], (-ways[at][1], ways[at][0])
        for q in range(5):
            s = (q - 2) * 0.5 + 0.3 * dice(q, at, 16)
            long, w = high * (0.25 + 0.55 * dice(q, at, 17)), 0.24 + 0.14 * dice(q, at, 18)
            p = lambda t, side, y: (x + nx * t + sx * (s + side), y, z + nz * t + sz * (s + side))
            far = 1.5 + 0.3 * dice(q, at, 3)
            leaves.add(colours[q % len(colours)], [p(-0.2, -w, top + 0.07), p(-0.2, w, top + 0.07), p(far, w, top - 0.2), p(far, -w, top - 0.2)], (nx, 3, nz))
            leaves.add(colours[(q + 1) % len(colours)], [p(far, -w * 1.2, top - 0.2), p(far, w * 1.2, top - 0.2), p(far + 0.25, w * 0.6, top - long * 0.6), p(far + 0.15, 0, top - long)], (nx, 0.3, nz))
    leaves.put(m, "leaves")


def fallen(m, line, ways, mine, foot, seed, colours, every=4, size=0.7):
    """Boulders that have come down, in heaps at the foot of an edge."""
    for i, ((x, z), (nx, nz)) in enumerate(zip(line, ways)):
        if not mine[i] or dice(i // every, seed, 6) < 0.52:
            continue
        r = size * (0.5 + 1.0 * dice(i, seed, 7))
        far = 1.5 + r * 0.7 + 1.2 * dice(i, seed, 8)
        px, pz = x + nx * far, z + nz * far
        if near_stair(px, pz, r + 0.9) or near_way(px, pz, r + 1.9) or ground_at(px, pz) != foot:
            continue
        m.rock(r, 0.28, 1).scale(1.2, 0.95, 1).turn(i * 50).at(px, foot - 0.1, pz).paint(colours[i % len(colours)])


def beds(m, part, key, seed):
    """The shelves of the library: beds of slate as uneven as books on a pile, and now and then one of them is a book."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 2.1)
    mine, n, high, faces = drawn(part, line, ways, top), len(line), top - foot, Faces()
    out = lambda i, far: (line[i][0] + ways[i][0] * far, line[i][1] + ways[i][1] * far)
    # How thick the beds are changes along the edge, so that no band goes round the whole of it.
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        old = key == "first" and line[i][0] < -58 and line[i][1] > -34
        run = i // 5 if key != "third" else i // 4
        y, k = top, 0
        while y > foot - 0.05 and k < 9:
            thick = min(y - foot + 0.1, (0.6 + 1.25 * dice(run, k, seed)))
            if y - thick - foot < 0.45:
                thick = y - foot + 0.1
            pick = dice(i // (2 + k % 2) + k * 3, seed, 2)
            f0 = 0.15 + 0.16 * k + 0.75 * dice(i // (1 + k % 3), k, seed + 4)
            # Where a bed ends, the next begins a step farther in or out: a side joins them.
            g0 = 0.15 + 0.16 * k + 0.75 * dice(j // (1 + k % 3), k, seed + 4)
            a, b = out(i, f0), out(j, f0)
            is_book = 0 < k and dice(i // 3, k, seed + 8) > 0.86 and thick < 1.5 and not old
            colour = SLATE[int(pick * 5)] if not old else ("ruinStone", "fenStone", "wiseSlate", "ruinDark", "fenStoneTop")[int(pick * 5)]
            if is_book:
                cover, light = COVERS[int(dice(i // 3, k, 9) * 5)]
                faces.add(light, [(a[0], y, a[1]), (b[0], y, b[1]), (b[0], y - 0.16, b[1]), (a[0], y - 0.16, a[1])], (ways[i][0], 0.2, ways[i][1]))
                c, d = out(i, f0 - 0.12), out(j, f0 - 0.12)
                faces.add("wisePage" if i % 2 else "wisePageShade", [(c[0], y - 0.16, c[1]), (d[0], y - 0.16, d[1]), (d[0], y - thick + 0.16, d[1]), (c[0], y - thick + 0.16, c[1])], (ways[i][0], 0.2, ways[i][1]))
                faces.add(cover, [(a[0], y - thick + 0.16, a[1]), (b[0], y - thick + 0.16, b[1]), (b[0], y - thick, b[1]), (a[0], y - thick, a[1])], (ways[i][0], 0.2, ways[i][1]))
                faces.add(light, [(a[0], y, a[1]), (b[0], y, b[1]), (*[line[j][0], y, line[j][1]],), (line[i][0], y, line[i][1])], (0, 1, 0))
            else:
                faces.add(colour, [(a[0], y, a[1]), (b[0], y, b[1]), (b[0], y - thick, b[1]), (a[0], y - thick, a[1])], (ways[i][0], 0.2, ways[i][1]))
                lid = ("wiseSlateLight" if not old else "fenMoss") if k else ("wiseTurf" if key != "third" else "wiseHoneyShade")
                faces.add(lid if k == 0 or dice(i, k, 7) > 0.4 else "wiseTurfDeep", [(a[0], y, a[1]), (b[0], y, b[1]), (line[j][0], y, line[j][1]), (line[i][0], y, line[i][1])], (0, 1, 0))
            if abs(f0 - g0) > 0.12:
                c = out(j, g0)
                sx, sz = (line[j][0] - line[i][0], line[j][1] - line[i][1]) if f0 > g0 else (line[i][0] - line[j][0], line[i][1] - line[j][1])
                faces.add("wiseSlateDark", [(b[0], y, b[1]), (c[0], y, c[1]), (c[0], y - thick, c[1]), (b[0], y - thick, b[1])], (sx, 0, sz))
            y -= thick
            k += 1
    faces.put(m)
    fallen(m, line, ways, mine, foot, seed, ("wiseSlate", "wiseSlateLight", "wiseSlateDark"), 4, 0.75)
    hanging(m, line, ways, mine, top, high, seed, ("wiseLeafTeal", "wiseTurfDeep", "wiseLeafTealLight", "wiseBeech"), 0.42 if key != "third" else 0.3)


def chalk(m, part, key, seed):
    """The sides of the down: white chalk in folds, blue where it is in shade, with a lip of turf that has slipped here and there."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.8)
    mine, n, high, faces = drawn(part, line, ways, top), len(line), top - foot, Faces()
    out = lambda i, far: (line[i][0] + ways[i][0] * far, line[i][1] + ways[i][1] * far)
    fold = lambda i: 0.9 * dice(i, seed) + 0.5 * math.sin(i * 0.9 + seed)
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        rows = lambda e: ((0, top + 0.02), (0.5 + 0.3 * dice(e, seed, 1), top - 0.3 - 0.9 * (dice(e // 3, seed, 2) > 0.7) * dice(e, seed, 3)), (0.7 + max(0, fold(e)) * 0.6, top - high * 0.5), (1.2 + max(0, fold(e)), foot + 0.5), (2.0 + max(0, fold(e)) + 0.7 * dice(e, seed, 5), foot - 0.05))
        a, b = rows(i), rows(j)
        shade = fold(j) > fold(i)
        colours = ("chalkTurfDeep" if i % 3 else "chalkTurf", "chalkWhite", "chalkShade" if shade else "chalkWhite", "chalkBlue" if shade and i % 2 else "chalkShade")
        for k, colour in enumerate(colours):
            p, q, r, s = out(i, a[k][0]), out(j, b[k][0]), out(j, b[k + 1][0]), out(i, a[k + 1][0])
            faces.add(colour, [(p[0], a[k][1], p[1]), (q[0], b[k][1], q[1]), (r[0], b[k + 1][1], r[1]), (s[0], a[k + 1][1], s[1])], (ways[i][0], 2 if k == 0 else 0.4, ways[i][1]))
    faces.put(m)
    fallen(m, line, ways, mine, foot, seed, ("chalkWhite", "chalkShade", "chalkBlue"), 3, 0.6)


def iron(m, part, key, seed):
    """The crag of the lodestone: dark prisms that all lean to its middle, rust between them, and nails that flew here and stuck."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.7)
    mine, high, faces = drawn(part, line, ways, top), top - foot, Faces()
    tones = (("cragIronLight", "cragIron", "cragIronDark"), ("cragIron", "cragIronDark", "cragIronLight"), ("cragRust", "cragIron", "cragIronDark"))
    for i, ((x, z), (nx, nz)) in enumerate(zip(line, ways)):
        if not mine[i]:
            continue
        step = 0.0 if near_stair(x, z, 0.6) else 0.1 + 0.12 * dice(i, seed)
        hexagon(faces, x + nx * 0.1, z + nz * 0.1, 1.1, top + step, foot - 0.6, dice(i, seed, 2), tones[int(dice(i, seed, 3) * 3)], (nx, nz))
        for row, far in ((1, 1.4), (2, 2.7)):
            px, pz = x + nx * far, z + nz * far
            if dice(i, seed, 4 + row) < (0.15, 0.6)[row - 1] or near_stair(px, pz, 1.0) or near_way(px, pz, 2.6) or ground_at(px, pz) != foot:
                continue
            share = (0.25 + 0.6 * dice(i // 2, seed, 7)) if row == 1 else 0.1 + 0.25 * dice(i, seed, 8)
            hexagon(faces, px, pz, 0.9, foot + high * share, foot - 0.6, dice(i, seed, 9), tones[int(dice(i, seed, 10 + row) * 3)], (nx, nz))
        if i % 3 == 0 and not near_stair(x, z, 1.5):
            # A nail as long as an arm, its head outward.
            y, long = foot + high * (0.3 + 0.5 * dice(i, seed, 21)), 0.9 + 0.8 * dice(i, seed, 22)
            at = lambda f, s, up: (x + nx * f - nz * s, y + up, z + nz * f + nx * s)
            for s in (-0.07, 0.07):
                faces.add("rockLight", [at(0.8, s, -0.07), at(0.8, s, 0.07), at(1.2 + long, s, 0.07), at(1.2 + long, s, -0.07)], (-nz * s, 0.6, nx * s))
            faces.add("iron", [at(1.22 + long, -0.2, -0.2), at(1.22 + long, 0.2, -0.2), at(1.22 + long, 0.2, 0.2), at(1.22 + long, -0.2, 0.2)], (nx, 0.2, nz))
    faces.put(m)


def ruined(m, part, key, seed):
    """What a floor of the old wing has come down to: courses of cut stone, half of them gone, with books walled in."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.5)
    mine, n, faces = drawn(part, line, ways, top), len(line), Faces()
    count = round((top - foot) / 0.64)
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        (nx, nz) = ways[i]
        for k in range(count):
            y1, y0 = top - (top - foot) * k / count, top - (top - foot) * (k + 1) / count
            f = 0.1 + 0.18 * k + 0.55 * (dice(i, k, seed) > 0.7)
            a, b = (line[i][0] + nx * f, line[i][1] + nz * f), (line[j][0] + nx * f, line[j][1] + nz * f)
            book = dice(i, k, seed + 3) > 0.86
            colour = COVERS[int(dice(i, k, 4) * 5)][k % 2] if book else ("ruinStone", "ruinTop", "ruinDark", "fenStone", "ruinMoss")[int(dice(i, k, seed + 2) * 5)]
            faces.add(colour, [(a[0], y1, a[1]), (b[0], y1, b[1]), (b[0], y0, b[1]), (a[0], y0, a[1])], (nx, 0, nz))
            faces.add("ruinMossTop" if k % 2 else "fenMossSun", [(a[0], y1, a[1]), (b[0], y1, b[1]), (*(line[j][0], y1, line[j][1]),), (line[i][0], y1, line[i][1])], (0, 1, 0))
    faces.put(m)
    fallen(m, line, ways, mine, foot, seed, ("ruinStone", "ruinMoss", "ruinDark"), 3, 0.6)
    hanging(m, line, ways, mine, top, top - foot, seed, ("fenMoss", "hallLeaf", "fenMossSun"), 0.6)


def yard(m, part, key, seed):
    """The wall of the school's yard: dressed honey stone with a coping, a ball on every sixth pier, and creeper in its corners."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 2.0)
    mine, n, faces = drawn(part, line, ways, top), len(line), Faces()
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        (ax, az), (bx, bz), (nx, nz), (px, pz) = line[i], line[j], ways[i], ways[j]
        count = 4
        for k in range(count):
            y1, y0 = top - (top - foot) * k / count, top - (top - foot) * (k + 1) / count
            f = 0.12 + 0.05 * k
            q = lambda t, y: (ax + (bx - ax) * t + (nx + (px - nx) * t) * f, y, az + (bz - az) * t + (nz + (pz - nz) * t) * f)
            cut = 0.35 + 0.3 * (k % 2)
            for t0, t1, h in ((0, cut, 0), (cut, 1, 1)):
                faces.add(("wiseHoney", "wiseHoneyShade", "wiseHoneyPale", "wiseHoney")[int(dice(i * 2 + h, k, seed) * 4)], [q(t0, y1), q(t1, y1), q(t1, y0), q(t0, y0)], (nx, 0, nz))
        if near_stair((ax + bx) / 2, (az + bz) / 2, 0.1):
            continue
        wide = lambda f, up: [(ax + nx * f[0], top + up, az + nz * f[0]), (bx + px * f[0], top + up, bz + pz * f[0]), (bx + px * f[1], top + up, bz + pz * f[1]), (ax + nx * f[1], top + up, az + nz * f[1])]
        faces.add("wisePathPale", wide((-0.45, 0.34), 0.16), (0, 1, 0))
        for f, way in ((0.34, 1), (-0.45, -1)):
            faces.add("wiseHoneyShade", [(ax + nx * f, top + 0.16, az + nz * f), (bx + px * f, top + 0.16, bz + pz * f), (bx + px * f, top - 0.1, bz + pz * f), (ax + nx * f, top - 0.1, az + nz * f)], (nx * way, 0, nz * way))
        if i % 6 == 0 and not near_stair(ax, az, 0.5):
            m.box(0.8, 0.7, 0.8).at(ax - nx * 0.05, top + 0.1, az - nz * 0.05).paint("wiseHoneyPale")
            m.ball(0.42, 1).at(ax - nx * 0.05, top + 1.1, az - nz * 0.05).paint("wiseHoneyShade")
    faces.put(m)
    hanging(m, line, ways, mine, top, top - foot, seed, ("wiseLeafTeal", "wiseBeech", "wiseLeafTealLight", "wiseBeechLight"), 0.3)


EDGES = {"yard": yard, "third": beds, "second": beds, "first": beds, "heap": ruined, "crag": iron, "down": chalk, "crest": chalk}


# --- Ways and ink ------------------------------------------------------------------------------------

#: The broad ones, laid with flags, and what the flags are of. The others are trodden.
MAIN = {"landing": 2.4, "quad": 2.6, "school": 1.9, "court": 1.9, "over": 1.8, "lane": 1.9, "west": 1.8, "far-shore": 1.8, "wing": 1.8, "first": 1.8, "second": 1.7, "third": 2.2, "third-west": 2.2, "second-west": 1.7, "flats": 1.8, "shore": 1.8, "inkwell": 1.7, "down": 1.7, "crest": 1.7}


def _side(line, n):
    (ax, az), (bx, bz) = line[max(0, n - 1)], line[min(len(line) - 1, n + 1)]
    long = math.hypot(bx - ax, bz - az) or 1
    return (-(bz - az) / long, (bx - ax) / long)


def paving(x, z):
    """What a way is laid with at a spot: its edge, itself, and two sorts of flag."""
    if x < -58 and -36 < z < 22:
        return "hallMoss", "ruinStone", ("ruinTop", "wisePathEdge", "ruinMossTop")
    if x > 40 or (x > 34 and z < -30):
        return "chalkBlue", "chalkShade", ("chalkWhite", "wisePathPale", "chalkWhite")
    if x < -50 and z > 30:
        return "cragIronDark", "cragIron", ("cragIronLight", "cragRust", "wisePathEdge")
    return "wisePathEdge", "wisePath", ("wisePathPale", "wiseHoneyPale", "wisePathPale")


def laid(m, part):
    """The ways, frayed at the edge, with flags in the broad ones."""
    box, faces = SHAPE["boxes"][part], Faces()
    for key, points in SHAPE["ways"].items():
        wide = MAIN.get(key, 1.35)
        line = smooth([tuple(p) for p in points], 1.9)
        heights = [ground_at(*p) for p in line]
        for i in range(len(line) - 1):
            (ax, az), (bx, bz) = line[i], line[i + 1]
            y = heights[i]
            if y is None or y != heights[i + 1] or not box_has(box, (ax + bx) / 2, (az + bz) / 2):
                continue
            (nx, nz), (px, pz) = _side(line, i), _side(line, i + 1)
            w0, w1 = wide * (0.88 + 0.22 * dice(i, 3)), wide * (0.88 + 0.22 * dice(i + 1, 3))
            e0, e1 = w0 + 0.14 + 0.36 * dice(i, 4), w1 + 0.14 + 0.36 * dice(i + 1, 4)
            edge, bed, flags = paving((ax + bx) / 2, (az + bz) / 2)
            strip = lambda a, b, up: [(ax + nx * a, y + up, az + nz * a), (bx + px * b, y + up, bz + pz * b), (bx - px * b, y + up, bz - pz * b), (ax - nx * a, y + up, az - nz * a)]
            faces.add(edge, strip(e0, e1, 0.032), (0, 1, 0))
            faces.add(bed, strip(w0, w1, 0.042), (0, 1, 0))
            for q in range(2 if key in MAIN else i % 2):
                # Flags in two rows that do not match.
                s0 = (-0.94 + q * 0.98) if key in MAIN else -0.4
                s1, t0, t1 = s0 + 0.62 + 0.26 * dice(i, q, 31), 0.05 + 0.12 * dice(i, q, 32), 0.82 + 0.13 * dice(i, q, 33)
                at = lambda t, s: (ax + (bx - ax) * t + (nx + (px - nx) * t) * s * (w0 + (w1 - w0) * t), y + 0.05, az + (bz - az) * t + (nz + (pz - nz) * t) * s * (w0 + (w1 - w0) * t))
                if dice(i, q, 34) > 0.22:
                    faces.add(flags[int(dice(i, q, 35) * 3)], [at(t0, s0), at(t1, s0), at(t1, s1), at(t0, s1)], (0, 1, 0))
    faces.put(m)


def banks(m, part):
    """Along the ink: a kerb of slate that it has stained, and stones that were white once."""
    faces, box = Faces(), SHAPE["boxes"][part]
    for which, corners in enumerate(INK):
        line, ways = edge_of(corners, 1.6)
        n = len(line)
        for i in range(n):
            j = (i + 1) % n
            (ax, az), (bx, bz), (nx, nz), (px, pz) = line[i], line[j], ways[i], ways[j]
            mx, mz = (ax + bx) / 2 + nx * 0.5, (az + bz) / 2 + nz * 0.5
            y = ground_at(mx, mz)
            if y is None or not box_has(box, mx, mz):
                continue
            wide = 0.55 + 0.35 * dice(i, 4)
            faces.add("wiseIndigo", [(ax, y + 0.026, az), (bx, y + 0.026, bz), (bx + px * (wide + 0.7), y + 0.026, bz + pz * (wide + 0.7)), (ax + nx * (wide + 0.7), y + 0.026, az + nz * (wide + 0.7))], (0, 1, 0))
            faces.add(("wiseSlateLight", "wisePageShade", "wiseSlate", "wiseSlateLight")[int(dice(i, 6) * 4)], [(ax, y + 0.06, az), (bx, y + 0.06, bz), (bx + px * wide, y + 0.06, bz + pz * wide), (ax + nx * wide, y + 0.06, az + nz * wide)], (0, 1, 0))
            faces.add("wiseSlateDark", [(ax, y + 0.06, az), (bx, y + 0.06, bz), (bx, 0.2, bz), (ax, 0.2, az)], (-nx, 0, -nz))
            if dice(i, which, 7) > 0.78 and not near_way(ax, az, 3) and not any(math.dist((ax, az), ((b["from"][0] + b["to"][0]) / 2, b["from"][1])) < 7.4 for b in SHAPE["bridges"].values()):
                r = 0.35 + 0.4 * dice(i, which, 8)
                m.rock(r, 0.28, 1).scale(1.3, 0.75, 1).turn(i * 47).at(ax + nx * 0.2, y - 0.15, az + nz * 0.2).paint(("wiseSlate", "wiseSlateLight", "wisePageShade")[i % 3])
    faces.put(m)


# --- The parts --------------------------------------------------------------------------------------


def round_the_flats(x, z):
    return math.dist((x, z), FLATS) < 34.4


def lay(m, part, many=20):
    hills = [corners for _, _, corners in HIGH.values()]
    lawns = pieces(part, "lawn")
    for beach in pieces(part, "sand"):
        floor(m, beach, SAND).paint("wiseSand")
        sea_floor(m, beach, near=2.4, far=6.0)
        drifts(m, beach, SAND, ("wiseSandDeep", "wisePathPale", "wiseSandDeep"), many // 2, (1.2, 3.2), [*lawns, *INK])
    wide, small = TONES[part]
    for land in lawns:
        floor(m, land, LAWN).paint("chalkTurf" if part == "cove" else "wiseTurf")
        drifts(m, land, LAWN, wide, max(4, round(area_of(land) / 190)), (3.0, 6.0), hills)
        drifts(m, land, LAWN + 0.013, small, max(4, round(area_of(land) / 170)), (0.9, 2.0), hills)
    skirt(m, part, SAND_LINE, ((0, SAND), (1.2, 0.1), (2.6, -1.2)), ("wiseSandDeep", "seabed"), seed=1)
    for line in TURF:
        skirt(m, part, line, ((0, LAWN), (0.35, LAWN - 0.18), (0.6, SAND - 0.04)), ("wiseTurfDeep", ("wiseSandDeep", "wisePathEdge")), 0.12, seed=2)
    for n, key in enumerate(reversed(HIGH)):
        top, _, corners = HIGH[key]
        turf, wide, small = TOPS[key]
        above = [one for one_top, _, one in HIGH.values() if one_top > top]
        holes = [LAGOON] if key == "crag" else []
        for land in pieces(part, key):
            floor(m, land, top, [hole for hole in holes if all(inside(land, *p) for p in hole)]).paint(turf)
            drifts(m, land, top, wide, max(3, round(area_of(land) / 220)), (1.8, 4.2), [*above, *holes])
            drifts(m, land, top + 0.013, small, max(3, round(area_of(land) / 200)), (0.7, 1.5), [*above, *holes])
        EDGES[key](m, part, key, 61 + n)
    laid(m, part)
    banks(m, part)


def plain(name):
    def build(m, v):
        lay(m, name)

    ground(name)(build)


for _name in ("arrival", "quad", "court", "shelves", "corner", "wing", "flats", "down", "cove"):
    plain(_name)


@ground("crag")
def crag(m, v):
    """The ring of iron with the pool let into it, dark to the bottom."""
    lay(m, "crag")
    top = Y["crag"]
    rim(m, LAGOON, top, top - 1.0, inward=True).paint("cragIronDark")
    floor(m, LAGOON, top - 0.95).paint("basinDeep")
    cx, cz = SHAPE["spots"]["lodestone-rock"]
    for i, (x, z) in enumerate(LAGOON):
        m.rock(0.36 + 0.2 * dice(i, 3), 0.26, 1).scale(1.4, 0.5, 1).turn(i * 43).at(cx + (x - cx) * 1.03, top - 0.12, cz + (z - cz) * 1.03).paint(("cragIron", "cragIronLight", "cragRust")[i % 3])
