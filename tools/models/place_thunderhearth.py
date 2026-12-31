"""
The ground of Thunderhearth (task 5.142), the island of fire and lightning: Old Flint with the shelves
that one climbs, the lake of lava and its river, the gorge, the Organ, the plateau of Copperwood, the
burning terraces and the black beach. Its outlines come from `shape_thunderhearth.py`, and what stands
where is in packages/content/src/places/thunderhearth. What stands on it is in
`place_thunderhearth_things.py`. The lava itself is drawn by the page.
"""

import math

from big_ground import box_has
from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes
from overgrown import Faces, dice
from place_frostspire import flat, inside
from place_old_daylight import floor, rim
from place_swelter import smooth
from shape_thunderhearth import NOTCH, PEAK, RISES, SIDES, cone_at, on_cone

SHAPE = shapes("thunderhearth")
Y = SHAPE["levels"]
SAND, ASH = Y["sand"], Y["ash"]
#: The high ground, the highest first: how high, on what it lies, and its outline.
HIGH = {key: (Y[one["level"]], Y[one["on"]], outline(one["line"])) for key, one in SHAPE["high"].items()}
SAND_LINE, ASH_LINE, WEDGE_LINE = outline(SHAPE["sand"]), outline(SHAPE["ash"]), outline(SHAPE["wedge"])
LAVA = [outline(one) for one in SHAPE["lava"].values()]
POOLS = [outline(one["pool"]) for one in SHAPE["trees"]]
#: How the edge of each piece of high ground is made, and what lies on top: ground, its patches, and what is strewn.
FLANK = ("flintAsh", ("flintAshDark", "flintAshLight"), ("flintAshDark", "flintRed", "flintAshLight", "flintMoss"))
STYLES = {
    "brow": ("lobes", FLANK), "ridge": ("lobes", FLANK), "shoulder": ("lobes", FLANK), "bench": ("lobes", FLANK), "step": ("lobes", FLANK),
    "gorge-east": ("columns", FLANK), "gorge-west": ("columns", FLANK), "gorge-wedge": ("columns", FLANK),
    "keys": ("columns", ("flintStoneLight", ("flintStone", "flintAshLight"), ("flintStone", "flintMoss", "flintAshLight"))),
    "stops": ("columns", ("flintStoneLight", ("flintStone", "flintAshLight"), ("flintStone", "flintMoss", "flintAshLight"))),
    "pipes": ("columns", ("flintStoneLight", ("flintStone", "flintAshLight"), ("flintStone", "flintMoss", "flintAshLight"))),
    "copper": ("copper", ("copperTurf", ("copperTurfDeep", "copperTurfPale"), ("copperTurfDeep", "copperTurfPale", "wetCopper", "copperTurfPale"))),
    "rod": ("copper", ("copperTurf", ("copperTurfDeep", "copperTurfPale"), ("copperTurfDeep", "copperTurfPale", "wetCopper", "copperTurfPale"))),
    "garden": ("wall", ("ashWarm", ("ashDark", "ashLight"), ("ashDark", "ashLight", "flintRed"))),
    "lower": ("wall", ("ashWarm", ("ashDark", "ashLight"), ("ashDark", "ashLight", "flintRed"))),
    "dune": ("dune", ("blackSandLight", ("blackSand", "flintAshLight"), ("blackSand", "flintAshLight"))),
}


def ground(name):
    return model("isle-thunderhearth-" + name, "islet-thunderhearth-" + name, sits="water")


def pieces(part, kind):
    return [outline(one) for one in SHAPE["parts"][part].get(kind, {}).values()]


def ground_at(x, z):
    """How high the ground lies at a spot, and nothing where the sea is."""
    for top, _, corners in HIGH.values():
        if inside(corners, x, z):
            return top
    if inside(ASH_LINE, x, z) or inside(WEDGE_LINE, x, z):
        return ASH
    return SAND if inside(SAND_LINE, x, z) else None


def near_stair(x, z, by):
    return any(math.dist((x, z), (one["x"] + math.sin(math.radians(one["turn"])) * one["long"] * t, one["z"] + math.cos(math.radians(one["turn"])) * one["long"] * t)) < one["half"] + by for one in SHAPE["stairs"].values() for t in (0, 0.5, 1))


def blotches(m, corners, y, colours, count, sizes, avoid=()):
    """Small patches in loose drifts, each a few of them together."""
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    made = tries = 0
    while made < count and tries < count * 10:
        tries += 1
        x, z = m.between(min(xs), max(xs)), m.between(min(zs), max(zs))
        if not inside(corners, x, z):
            continue
        lean, colour = m.between(0, math.pi), colours[made % len(colours)]
        for _ in range(3):
            size = m.between(*sizes)
            px, pz = x + m.between(-1, 1) * sizes[1] * 2.6, z + m.between(-1, 1) * sizes[1] * 2.6
            s, c = math.sin(lean), math.cos(lean)
            around = []
            for a, b in ring(1, 7, m.between(0, 1)):
                k = m.between(0.75, 1.2)
                a, b = a * size * 1.35 * k, b * size * 0.62 * k
                around.append((px + a * c - b * s, pz + a * s + b * c))
            if all(inside(corners, *p) for p in around) and not any(inside(one, *p) for one in avoid for p in [(px, pz), *around]):
                flat(m, around, y + 0.012 + (made % 5) * 0.003).paint(colour)
        made += 1


def patches(m, land, y, colours, count, sizes, avoid=()):
    """Wide soft fields of another tone, ragged at the edge, that keep to their own ground."""
    xs, zs = [p[0] for p in land], [p[1] for p in land]
    faces = Faces()
    for k in range(count):
        x, z, size, lean = m.between(min(xs), max(xs)), m.between(min(zs), max(zs)), m.between(*sizes), m.between(0, math.pi)
        if not inside(land, x, z) or any(inside(one, x, z) for one in avoid):
            continue
        s, c = math.sin(lean), math.cos(lean)
        around = []
        for i in range(16):
            a = i / 16 * math.tau
            far, reach = size * (0.7 + 0.45 * dice(i, x, z)), 0.5
            u, w = math.sin(a) * 1.5, math.cos(a)
            spot = lambda r: (x + (u * c + w * s) * r, z + (w * c - u * s) * r)
            while reach < far and inside(land, *spot(reach)) and not any(inside(one, *spot(reach)) for one in avoid):
                reach += 0.5
            around.append(spot(max(0.3, min(far, reach - 0.5))))
        up = y + 0.004 + (k % 4) * 0.002
        for i in range(16):
            faces.add(colours[k % len(colours)], [(x, up, z), (around[i][0], up, around[i][1]), (around[i - 1][0], up, around[i - 1][1])], (0, 1, 0))
    faces.put(m)


# --- Edges -------------------------------------------------------------------------------------------


def edge_of(corners, every):
    """The spots of an edge, about so far apart, each with its way out."""
    line = []
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        n = max(1, round(math.dist((ax, az), (bx, bz)) / every))
        line += [(ax + (bx - ax) * k / n, az + (bz - az) * k / n) for k in range(n)]
    n = len(line)
    sign = 1 if sum(line[i - 1][0] * line[i][1] - line[i][0] * line[i - 1][1] for i in range(n)) > 0 else -1
    ways = []
    for i in range(n):
        (ax, az), (bx, bz) = line[i - 1], line[(i + 1) % n]
        long = math.hypot(bx - ax, bz - az) or 1
        ways.append((sign * (bz - az) / long, -sign * (bx - ax) / long))
    return line, ways


def drawn(part, line, ways, top):
    """Which spots of an edge a part draws: those in its box that do not lie inside the mountain or higher ground."""
    box = SHAPE["boxes"][part]
    out = []
    for (x, z), (nx, nz) in zip(line, ways):
        dx, dz = x - PEAK[0], z - PEAK[1]
        in_cone = math.hypot(dx, dz) < cone_at(math.atan2(dx, dz), top) - 1.6
        higher = (ground_at(x + nx * 1.2, z + nz * 1.2) or 0) >= top
        out.append(box_has(box, x, z) and not in_cone and not higher)
    return out


def skirt(m, part, corners, rows, colours, jag=0.3, every=2.4, seed=0):
    """The plain edge of the beach and of the ash, only where it is one of the whole island."""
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


def lobes(m, part, key, seed):
    """The shelves of the mountain: old lava that ran over the edge in thick tongues and set, red where it is young."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.9)
    mine, n, high = drawn(part, line, ways, top), len(line), top - foot
    faces = Faces()
    out = lambda i, far: (line[i][0] + ways[i][0] * far, line[i][1] + ways[i][1] * far)
    bulge = lambda i: 0.5 + 0.5 * math.sin(i * 1.15 + seed) * math.sin(i * 0.41 + seed * 2)
    for i in range(n):
        j = (i + 1) % n
        if not (mine[i] or mine[j]):
            continue
        rows = lambda e: ((0, top), (0.35 + 0.3 * bulge(e), top - 0.22), (0.7 + 0.9 * bulge(e), top - high * (0.3 + 0.16 * dice(e, seed))), (0.6 + 0.7 * bulge(e), foot + high * (0.26 + 0.14 * dice(e, seed, 2))), (1.15 + 0.9 * bulge(e), foot - 0.08))
        a, b = rows(i), rows(j)
        warm = dice(i // 4, seed, 3) > 0.72
        colours = (("flintAshLight", "flintAsh")[i % 2], "flintRed" if warm else ("flintStoneLight", "flintStone")[i % 2], ("flintStone", "flintStoneDark", "flintStone")[int(dice(i, seed, 4) * 3)], "flintRed" if warm and i % 2 else ("flintStoneDark", "flintStone")[i % 2])
        for k, colour in enumerate(colours):
            p, q = out(i, a[k][0]), out(j, b[k][0])
            r, s = out(j, b[k + 1][0]), out(i, a[k + 1][0])
            faces.add(colour, [(p[0], a[k][1], p[1]), (q[0], b[k][1], q[1]), (r[0], b[k + 1][1], r[1]), (s[0], a[k + 1][1], s[1])], (ways[i][0], 2 if k == 0 else 0.4, ways[i][1]))
        x, z = out(i, 1.5 + 0.8 * bulge(i))
        if i % 3 == 0 and not near_stair(x, z, 1.4) and ground_at(x, z) == foot:
            m.rock(0.45 + 0.6 * dice(i, seed, 6), 0.26, 1).scale(1.2, 0.9, 1).turn(i * 50).at(x, foot - 0.05, z).paint(("flintStone", "flintStoneDark", "flintRed")[i % 9 // 3])
    faces.put(m)
    vines(m, line, ways, mine, top, high, seed)


def vines(m, line, ways, mine, top, high, seed, colours=("cinderLeaf", "emberPetal", "emberGold", "cinderLeaf", "emberRose")):
    """What hangs over an edge: long stems with a flame of a flower at the end of each."""
    leaves = Faces()
    i = 2 + int(dice(seed, 9) * 4)
    while i < len(line):
        at, i = i, i + 4 + int(dice(i, seed, 11) * 6)
        x, z = line[at]
        if not mine[at] or near_stair(x, z, 1.2):
            continue
        (nx, nz), (sx, sz) = ways[at], (-ways[at][1], ways[at][0])
        for q in range(6):
            s = (q - 2.5) * 0.4 + 0.2 * dice(q, at, 16)
            long = min(3.4, high * (0.3 + 0.5 * dice(q, at, 17)))
            far, w = 1.25 + 0.25 * dice(q, at, 3), 0.17 + 0.08 * dice(q, at, 18)
            at_ = lambda t, side, y: (x + nx * t + sx * (s + side), y, z + nz * t + sz * (s + side))
            leaves.add("cinderLeaf", [at_(-0.1, -w, top + 0.05), at_(-0.1, w, top + 0.05), at_(far, w, top - 0.14), at_(far, -w, top - 0.14)], (nx, 3, nz))
            leaves.add(colours[q % 5], [at_(far, -w * 1.3, top - 0.14), at_(far, w * 1.3, top - 0.14), at_(far + 0.3, 0, top - long)], (nx, 0.3, nz))
    leaves.put(m)


def hexagon(faces, x, z, size, top, foot, turn, colours, toward):
    """One column of basalt: its top and those of its sides that look out."""
    spots = [(x + size * math.sin(a), z + size * math.cos(a)) for a in (turn + k / 6 * math.tau for k in range(6))]
    faces.add(colours[0], [(px, top, pz) for px, pz in spots], (0, 1, 0))
    for k in range(6):
        (ax, az), (bx, bz) = spots[k], spots[(k + 1) % 6]
        nx, nz = (ax + bx) / 2 - x, (az + bz) / 2 - z
        if toward is None or nx * toward[0] + nz * toward[1] > -0.3 * size:
            faces.add(colours[1 + k % (len(colours) - 1)], [(ax, top, az), (bx, top, bz), (bx, foot, bz), (ax, foot, az)], (nx, 0, nz))


STONE = (("flintStoneLight", "flintStone", "flintStoneDark"), ("flintAshLight", "flintStone", "flintStoneDark"), ("flintStoneLight", "flintStoneDark", "flintStone"))


def columns(m, part, key, seed):
    """An edge of basalt columns, broken off at every height, in two rows and now and then a third."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.5)
    mine, high, faces = drawn(part, line, ways, top), top - foot, Faces()
    for i, ((x, z), (nx, nz)) in enumerate(zip(line, ways)):
        if not mine[i]:
            continue
        step = 0.0 if near_stair(x, z, 0.4) else 0.1 + 0.1 * dice(i, seed)
        hexagon(faces, x + nx * 0.1, z + nz * 0.1, 0.98, top + step, foot - 0.6, dice(i, seed, 2), STONE[int(dice(i, seed, 3) * 3)], (nx, nz))
        for row, far in ((1, 1.25), (2, 2.4)):
            px, pz = x + nx * far, z + nz * far
            if dice(i, seed, 4 + row) < (0.12, 0.62)[row - 1] or near_stair(px, pz, 1.0) or ground_at(px, pz) != foot:
                continue
            share = (0.3 + 0.55 * dice(i // 2, seed, 7)) if row == 1 else 0.1 + 0.25 * dice(i, seed, 8)
            hexagon(faces, px, pz, 0.8, foot + high * share, foot - 0.6, dice(i, seed, 9), STONE[int(dice(i, seed, 10 + row) * 3)], (nx, nz))
    faces.put(m)


def wall(m, part, key, seed):
    """The terraces of the garden: dry walls of ash stone, no two courses alike, with flowers that burn along the top."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.15)
    mine, n, faces = drawn(part, line, ways, top), len(line), Faces()
    count = max(2, round((top - foot) / 0.42))
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        (ax, az), (bx, bz), (nx, nz) = line[i], line[j], ways[i]
        for k in range(count):
            y1, y0 = top + 0.06 - (top - foot + 0.1) * k / count, top + 0.06 - (top - foot + 0.1) * (k + 1) / count
            f, s = 0.08 + 0.1 * k + 0.12 * dice(i, k, seed), (0.5 if k % 2 else 0) * (dice(i, k, 3) * 0.3)
            p = lambda t, far: (ax + (bx - ax) * t + nx * far, az + (bz - az) * t + nz * far)
            (a, b), (c, d) = (p(s, f), p(1 + s - 0.05, f)), (p(1 + s - 0.05, 0), p(s, 0))
            colour = ("gardenWall", "ashDark", "gardenWallTop", "ashWarm")[int(dice(i, k, seed + 2) * 4)]
            faces.add(colour, [(a[0], y1, a[1]), (b[0], y1, b[1]), (b[0], y0, b[1]), (a[0], y0, a[1])], (nx, 0, nz))
            faces.add("gardenWallTop" if k == 0 else "ashDark", [(a[0], y1, a[1]), (b[0], y1, b[1]), (c[0], y1, c[1]), (d[0], y1, d[1])], (0, 1, 0))
    faces.put(m)
    vines(m, line, ways, mine, top, top - foot, seed, ("emberPetal", "emberRose", "emberGold", "emberPetal", "emberWhite"))


def dune(m, part, key, seed):
    """A bank of black sand that has run down in folds, with glass showing in it."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.6)
    mine, n, faces = drawn(part, line, ways, top), len(line), Faces()
    out = lambda i, far: (line[i][0] + ways[i][0] * far, line[i][1] + ways[i][1] * far)
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        far = lambda e, k: (0, 0.5, 1.1, 1.9)[k] + (0.35 * dice(e, seed, k) if k else 0)
        rows = (top, top - 0.5, foot + 0.7, foot - 0.05)
        for k, colour in enumerate(("blackSandLight", ("blackSand", "flintAshLight")[i % 2], "blackSand")):
            a, b, c, d = out(i, far(i, k)), out(j, far(j, k)), out(j, far(j, k + 1)), out(i, far(i, k + 1))
            faces.add(colour, [(a[0], rows[k], a[1]), (b[0], rows[k], b[1]), (c[0], rows[k + 1], c[1]), (d[0], rows[k + 1], d[1])], (ways[i][0], 0.8, ways[i][1]))
    faces.put(m)


def copper(m, part, key, seed):
    """The plateau of the copper wood: dark rock with green run down it, and roots of bare metal over the edge."""
    top, foot, corners = HIGH[key]
    line, ways = edge_of(corners, 1.9)
    mine, n, high, faces = drawn(part, line, ways, top), len(line), top - foot, Faces()
    out = lambda i, far: (line[i][0] + ways[i][0] * far, line[i][1] + ways[i][1] * far)
    for i in range(n):
        j = (i + 1) % n
        if not mine[i]:
            continue
        rows = lambda e: ((0, top), (0.3, top - 0.3), (0.55 + 0.7 * dice(e, seed), foot + high * (0.5 + 0.2 * dice(e, seed, 2))), (0.8 + 0.5 * dice(e, seed, 5), foot + high * 0.2), (1.3 + 0.5 * dice(e, seed, 3), foot - 0.08))
        a, b = rows(i), rows(j)
        green = dice(i // 2, seed, 4) > 0.45
        for k, colour in enumerate(("copperTurfDeep", "verdigris" if green else "flintStoneLight", "copperGreen" if green and i % 2 else ("flintStone", "flintStoneDark")[i % 2], ("flintStoneDark", "flintStone")[i % 2])):
            p, q, r, s = out(i, a[k][0]), out(j, b[k][0]), out(j, b[k + 1][0]), out(i, a[k + 1][0])
            faces.add(colour, [(p[0], a[k][1], p[1]), (q[0], b[k][1], q[1]), (r[0], b[k + 1][1], r[1]), (s[0], a[k + 1][1], s[1])], (ways[i][0], 2 if k == 0 else 0.4, ways[i][1]))
        x, z = out(i, 1.7)
        if i % 4 == 0 and not near_stair(x, z, 1.4) and ground_at(x, z) == foot:
            m.rock(0.5 + 0.6 * dice(i, seed, 6), 0.26, 1).turn(i * 50).at(x, foot - 0.05, z).paint(("flintStone", "copperGreen", "flintStoneDark")[i % 12 // 4])
        if i % 5 == 2 and not near_stair(*line[i], 1.0):
            for q in range(3):
                far = lambda f: (line[i][0] + ways[i][0] * f - ways[i][1] * (q - 1) * 0.7, line[i][1] + ways[i][1] * f + ways[i][0] * (q - 1) * 0.7)
                down = high * (0.5 + 0.5 * dice(i, q, 7))
                path = ((-0.8, top + 0.04, 0.16), (0.7, top + 0.02, 0.15), (1.35, top - down * 0.5, 0.12), (1.6, top - down, 0.05))
                m.loft([[(far(f)[0] + a_ * w, y, far(f)[1] + b_ * w) for a_, b_ in ((1, 0), (0, 1), (-1, 0), (0, -1))] for f, y, w in path]).paint(("wetCopper", "bronze", "wetCopperDark")[q])
    faces.put(m)


EDGES = {"lobes": lobes, "columns": columns, "wall": wall, "dune": dune, "copper": copper}


# --- Ways and lava -----------------------------------------------------------------------------------


def _side(line, n):
    (ax, az), (bx, bz) = line[max(0, n - 1)], line[min(len(line) - 1, n + 1)]
    long = math.hypot(bx - ax, bz - az) or 1
    return (-(bz - az) / long, (bx - ax) / long)


MAIN = ("south", "up", "square", "beach", "back", "east", "north", "copper")


def trodden(m, part):
    """The ways: pale ash trodden flat, frayed at the edge, with flat stones laid in the main ones."""
    box = SHAPE["boxes"][part]
    for key, points in SHAPE["ways"].items():
        wide = 1.75 if key in MAIN else 1.3
        line = smooth([tuple(p) for p in points], 1.8)
        for i in range(len(line) - 1):
            (ax, az), (bx, bz) = line[i], line[i + 1]
            y = ground_at(ax, az)
            if not box_has(box, (ax + bx) / 2, (az + bz) / 2) or y is None or y != ground_at(bx, bz) or any(inside(one, ax, az) for one in LAVA):
                continue
            (nx, nz), (px, pz) = _side(line, i), _side(line, i + 1)
            w0, w1 = wide * (0.88 + 0.26 * dice(i, 3)), wide * (0.88 + 0.26 * dice(i + 1, 3))
            e0, e1 = w0 + 0.22 + 0.34 * dice(i, 4), w1 + 0.22 + 0.34 * dice(i + 1, 4)
            flat(m, [(ax + nx * e0, az + nz * e0), (bx + px * e1, bz + pz * e1), (bx - px * e1, bz - pz * e1), (ax - nx * e0, az - nz * e0)], y + 0.032).paint("flintAshDark")
            flat(m, [(ax + nx * w0, az + nz * w0), (bx + px * w1, bz + pz * w1), (bx - px * w1, bz - pz * w1), (ax - nx * w0, az - nz * w0)], y + 0.042).paint("flintPath")
            if key in MAIN or i % 2:
                s, size = (dice(i, 6) - 0.5) * wide * 1.2, 0.4 + 0.3 * dice(i, 8)
                flat(m, [((ax + bx) / 2 + nx * s + a * size, (az + bz) / 2 + nz * s + b * size * 0.75) for a, b in ring(1, 6, i)], y + 0.052).paint(("flintPathPale", "flintAshLight", "flintPathPale")[i % 3])


def banks(m, part):
    """Along the lava: ground that glows from it, a dark crust, and lumps of slag."""
    faces, box = Faces(), SHAPE["boxes"][part]
    for which, corners in enumerate(LAVA):
        line, ways = edge_of(corners, 1.5)
        n = len(line)
        for i in range(n):
            j = (i + 1) % n
            (ax, az), (bx, bz), (nx, nz), (px, pz) = line[i], line[j], ways[i], ways[j]
            mx, mz = (ax + bx) / 2 + nx * 0.5, (az + bz) / 2 + nz * 0.5
            y = ground_at(mx, mz)
            if y is None or not box_has(box, mx, mz) or any(inside(one, mx, mz) for one in LAVA):
                continue
            if y < 2:
                for f0, f1, up, colour in ((0, 1.9 + 0.8 * dice(i, 4), 0.02, "flintRed"), (0, 0.75 + 0.4 * dice(i, 5), 0.026, "flintRust")):
                    faces.add(colour, [(ax + nx * f0, y + up, az + nz * f0), (bx + px * f0, y + up, bz + pz * f0), (bx + px * f1, y + up, bz + pz * f1), (ax + nx * f1, y + up, az + nz * f1)], (0, 1, 0))
                faces.add(("flintStoneDark", "lavaRed")[i % 5 == 0], [(ax, y + 0.03, az), (bx, y + 0.03, bz), (bx, 0.4, bz), (ax, 0.4, az)], (-nx, 0, -nz))
            if y < 2 and dice(i, which, 7) > 0.3 and not near_stair(ax, az, 1.5):
                m.rock(0.3 + 0.45 * dice(i, which, 8), 0.28, 1).scale(1.3, 0.75, 1).turn(i * 47).at(ax + nx * 0.25, min(y, ASH) - 0.12, az + nz * 0.25).paint(("flintStoneDark", "flintStone", "flintStoneDark", "flintRed")[i % 4])
    faces.put(m)


# --- The parts --------------------------------------------------------------------------------------


def lay(m, part, many=26, avoid=()):
    hills = [corners for _, _, corners in HIGH.values()]
    lawns = pieces(part, "ash")
    for beach in pieces(part, "sand"):
        floor(m, beach, SAND).paint("blackSand")
        sea_floor(m, beach, near=2.4, far=6.0, shallow="blackSandLight", deep="seabedDeep")
        blotches(m, beach, SAND, ("blackSandLight", "blackSandDark"), many // 2, (0.4, 1.3), avoid=lawns)
    for land in lawns:
        floor(m, land, ASH).paint("flintAsh")
        patches(m, land, ASH, ("flintAshDark", "flintAshLight", "flintAshDark", "flintMossDark"), 16, (2.4, 5.5), [*hills, *avoid])
        blotches(m, land, ASH, ("flintAshLight", "flintAshDark", "flintMoss", "flintAshLight", "flintRed"), many, (0.3, 1.1), avoid=[*hills, *avoid])
    skirt(m, part, SAND_LINE, ((0, SAND), (1.2, 0.1), (2.6, -1.2)), ("blackSandDark", "seabed"), seed=1)
    for line in (ASH_LINE, WEDGE_LINE):
        skirt(m, part, line, ((0, ASH), (0.35, ASH - 0.22), (0.6, SAND - 0.04)), ("flintAshLight", ("flintStone", "flintStoneDark")), 0.12, seed=2)
    for n, key in enumerate(reversed(HIGH)):
        top, _, corners = HIGH[key]
        style, (turf, wide, small) = STYLES[key]
        above = [one for one_top, _, one in HIGH.values() if one_top > top]
        holes = POOLS if key == "copper" else []
        for land in pieces(part, key):
            floor(m, land, top, [hole for hole in holes if all(inside(land, *p) for p in hole)]).paint(turf)
            patches(m, land, top, wide, 9, (1.8, 4.2), [*above, *holes])
            blotches(m, land, top, small, 10, (0.3, 0.95), avoid=[*above, *holes])
        EDGES[style](m, part, key, 61 + n)
    trodden(m, part)
    banks(m, part)


def plain(name):
    def build(m, v):
        lay(m, name)

    ground(name)(build)


for _name in ("south", "middle", "cut", "glass", "pipes", "flint", "back", "garden", "arches"):
    plain(_name)


@ground("copper")
def copperwood(m, v):
    """The plateau with the pools of the six great trees let into it."""
    lay(m, "copper")
    for k, hole in enumerate(POOLS):
        rim(m, hole, Y["copper"], Y["copper"] - 0.6, inward=True).paint("copperGreen")
        floor(m, grow(hole, 0.05), Y["copper"] - 0.55).paint("basinDeep")
        for i, (x, z) in enumerate(hole):
            cx, cz = SHAPE["trees"][k]["x"], SHAPE["trees"][k]["z"] + 4.7
            m.rock(0.34 + 0.16 * dice(i, k), 0.24, 1).scale(1.35, 0.55, 1).turn(i * 43).at(cx + (x - cx) * 1.07, Y["copper"] - 0.08, cz + (z - cz) * 1.07).paint(("wetCopper", "verdigris", "flintStone", "bronze")[(i + k) % 4])


# --- Old Flint -----------------------------------------------------------------------------------------


@model("flint-cone", "islet-thunderhearth-cone", sits="water")
def cone(m, v):
    """The mountain itself, round its own middle: ribs and gullies, red towards the top, open at the notch."""
    faces = Faces()
    for k in range(len(RISES) - 1):
        y0, y1 = RISES[k], RISES[k + 1]
        for i in range(SIDES):
            a, b, c, d = on_cone(i, y0), on_cone(i + 1, y0), on_cone(i + 1, y1), on_cone(i, y1)
            turn, share = i / SIDES * 360, y0 / 74
            far = abs((turn - NOTCH + 180) % 360 - 180)
            rib = math.sin(8 * math.radians(turn) + 0.7)
            pick = dice(i // 2, k, 21)
            if far < 13 and share < 0.96:
                colour = ("flintRust", "flintRed", "flintStoneDark")[int(dice(i, k, 22) * 3)]
            elif pick < share * 0.9 - 0.18:
                colour = ("flintRed", "flintRust", "flintRed")[int(dice(i, k, 23) * 3)] if share < 0.86 else ("flintRust", "lavaRed")[i % 2]
            elif rib > 0.45:
                colour = ("flintAshLight", "flintStoneLight")[int(dice(i, k, 24) * 2)]
            elif rib < -0.5:
                colour = ("flintStoneDark", "flintStoneDark", "flintStone")[int(dice(i, k, 25) * 3)]
            else:
                colour = ("flintStone", "flintAsh", "flintStone")[int(dice(i, k, 26) * 3)]
            mid = [(p + q) / 2 for p, q in zip(a, c)]
            faces.add(colour, [a, b, c, d], (mid[0], 6, mid[2]))
    # Inside the rim, down to what glows.
    for i in range(SIDES):
        top, then = on_cone(i, 74), on_cone(i + 1, 74)
        low = lambda p, s, y: (p[0] * s, min(p[1], y), p[2] * s)
        a, b, c, d = top, then, low(then, 0.72, 69.4), low(top, 0.72, 69.4)
        faces.add(("flintRust", "lavaRed", "flintRed")[i % 3], [a, b, c, d], (-top[0], 3, -top[2]))
        faces.add("lavaRed", [d, c, low(then, 0.5, 65.5), low(top, 0.5, 65.5)], (-top[0], 3, -top[2]))
    faces.put(m)
    flat(m, ring(5.2, 14), 65.8).paint("lavaGold").use("flame")
    # Ledges and horns that break its outline.
    for i in range(26):
        k, turn = 4 + int(dice(i, 31) * 13), int(dice(i, 32) * SIDES)
        if abs((turn * 5 - NOTCH + 180) % 360 - 180) < 22:
            continue
        x, y, z = on_cone(turn, RISES[k], -0.4)
        size = (2.6 - k * 0.1) * (0.7 + 0.7 * dice(i, 33))
        m.rock(size, 0.3, 1).scale(1.3, 0.8, 1.1).turn(i * 77).at(x, y - size * 0.4, z).paint(("flintStone", "flintStoneDark", "flintRed", "flintAsh")[i % 4])
    m.stands(80)
