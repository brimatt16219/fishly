"""
Slagwater Cut (task 4.11): a path of black stone with a field of lava under a
crust on one side of it and the sea on the other. Its outlines and its cracks
are in packages/content/src/places/slagwaterCut.json and where everything stands
in slagwaterCut.ts beside it. All of it is made as the first camera sees it, the
sea at +z, and turned by 45 degrees where it is placed.

The lava is the page's (apps/client/src/water/Lava.ts), and so are the lids of
the cracks, the steam and the drops that fall (apps/client/src/slagwater): the
lids are built here, each half about the middle of its crack.
"""

import math

from emberjaw import band, plate
from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes

SHAPE = shapes("slagwaterCut")
GROUP = "islet-slagwater-cut"
PATH, CRUST, LAVA = 1.1, 0.82, 0.6
ROCK, FIELD = outline(SHAPE["land"]["rock"]), outline(SHAPE["field"])


def cut(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def inside(corners, x, z):
    within = False
    for (xi, zi), (xj, zj) in zip(corners, corners[-1:] + corners[:-1]):
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
    return within


def slit(half, wide, bend, count, by=0.0):
    """The outline of a crack about its own middle: widest there, and a point at each end."""
    top, bottom = [], []
    for i in range(count + 1):
        t = -1 + 2 * i / count
        width = wide / 2 * (1 - t * t) + by
        top.append((t * (half + by), -bend * t * t - width))
        bottom.append((t * (half + by), -bend * t * t + width))
    return top + bottom[::-1][(0 if by else 1):(None if by else -1)]


def placed(corners, crack):
    a = math.radians(crack["turn"])
    return [(crack["x"] + u * math.cos(a) + v * math.sin(a), crack["z"] + v * math.cos(a) - u * math.sin(a)) for u, v in corners]


SMALL, GRIN = SHAPE["small"], SHAPE["grin"]
HOLES = [(slit(SMALL["long"] / 2, SMALL["wide"], 0, 8), crack) for crack in SHAPE["cracks"]]
HOLES.append((slit(GRIN["long"] / 2, GRIN["wide"], GRIN["bend"], 14), GRIN))


def spaced(corners, every):
    """Spots along an outline, so far apart."""
    out = []
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        pieces = max(1, round(math.hypot(bx - ax, bz - az) / every))
        out += [(ax + (bx - ax) * i / pieces, az + (bz - az) * i / pieces) for i in range(pieces)]
    return out


def pairs(corners, by, every):
    """A seed on each side of an outline all the way round, so that the plates part along it: inside, then outside."""
    spots = spaced(corners, every)
    within, without = [], []
    for i, (x, z) in enumerate(spots):
        (px, pz), (nx, nz) = spots[i - 1], spots[(i + 1) % len(spots)]
        long = math.hypot(nx - px, nz - pz) or 1
        ox, oz = (nz - pz) / long * by, -(nx - px) / long * by
        one, other = (x + ox, z + oz), (x - ox, z - oz)
        if inside(corners, *one):
            one, other = other, one
        within.append(other)
        without.append(one)
    return within, without


def clipped(cell, ax, az, bx, bz):
    """What of a cell is nearer to a than to b."""
    mx, mz, dx, dz = (ax + bx) / 2, (az + bz) / 2, bx - ax, bz - az
    side = lambda p: (p[0] - mx) * dx + (p[1] - mz) * dz
    out = []
    for p, q in zip(cell, cell[1:] + cell[:1]):
        sp, sq = side(p), side(q)
        if sp <= 0:
            out.append(p)
        if (sp < 0 < sq) or (sq < 0 < sp):
            t = sp / (sp - sq)
            out.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
    return out


def shrunk(cell, by):
    x, z = sum(p[0] for p in cell) / len(cell), sum(p[1] for p in cell) / len(cell)
    out = []
    for px, pz in cell:
        far = math.hypot(px - x, pz - z) or 1
        share = max(0.2, 1 - by / far)
        out.append((x + (px - x) * share, z + (pz - z) * share))
    return out


def shoelace(cell):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(cell, cell[1:] + cell[:1]))) / 2


@cut("isle-slagwater-cut", sits="water")
def isle_slagwater_cut(m, v):
    """The path, and the sea floor under it, red-hot where the slag has just gone down."""
    rock = m.uneven(ROCK, 2.6, 0.22)
    plate(m, grow(rock, 0.1), grow(FIELD, 0.25), PATH - 0.34, -0.9, 0.9, 0.0).paint("belowRock")
    plate(m, grow(rock, -0.14), FIELD, PATH, PATH - 0.36, 0.12, 0.0).paint("clothGrey")
    sea_floor(m, rock, 1.6, 5, "dropRock", "belowRock")
    # Where feet have worn it, slabs laid along it, and ash blown into its corners.
    line = [(-26, 3.6), (-20, 4.4), (-13, 4), (-7, 2.9), (0, 2.5), (7, 2.8), (14, 3.9), (20, 4.2), (25, 2.4)]
    for (ax, az), (bx, bz) in zip(line, line[1:]):
        length = math.hypot(bx - ax, bz - az)
        for i in range(max(1, round(length / 1.02))):
            t = (i + 0.5) / max(1, round(length / 1.02))
            for side in (-0.5, 0.5):
                if m.between(0, 1) < 0.16:
                    continue
                x, z = ax + (bx - ax) * t, az + (bz - az) * t + side * 1.05
                m.box(m.between(0.7, 0.96), 0.05, m.between(0.78, 0.98)).at(x + m.between(-0.08, 0.08), PATH - 0.015, z).turn(
                    math.degrees(math.atan2(-(bz - az), bx - ax)) + m.between(-7, 7)
                ).paint(m.pick(("rockDark", "iron", "rockDark", "dropRock")))
    for x, z, across, deep, colour in (
        (-25, 1.4, 3, 1.4, "iron"), (22.6, 5.8, 3.4, 1.3, "iron"), (-20, 7, 4, 0.9, "iron"), (4, 4.6, 3, 0.6, "iron"), (-14, 1.3, 2.6, 0.6, "iron"),
    ):
        patch = m.uneven([(x + px * across, z + pz * deep) for px, pz in ring(1, 9)], 9, 0.2)
        m.land(patch, PATH + 0.012, PATH - 0.1, 0.06).paint(colour)
    # The kerb on the hot side, blackened, with the light of the lava along its foot.
    near = FIELD[:8]
    for i, ((ax, az), (bx, bz)) in enumerate(zip(near, near[1:])):
        length = math.hypot(bx - ax, bz - az)
        count = max(1, round(length / 1.15))
        for k in range(count):
            t = (k + 0.5) / count
            high = m.pick((0.16, 0.22, 0.12, 0.3))
            m.box(length / count - 0.07, 0.7 + high, 0.42).at(ax + (bx - ax) * t, PATH - 0.7, az + (bz - az) * t + 0.12).turn(
                math.degrees(math.atan2(-(bz - az), bx - ax)) + m.between(-3, 3)
            ).paint(m.pick(("bogWood", "belowRock", "bogWood")))
        m.box(length, 0.16, 0.12).at((ax + bx) / 2, LAVA - 0.02, (az + bz) / 2 - 0.1).turn(math.degrees(math.atan2(-(bz - az), bx - ax))).paint(
            "coralOrange"
        ).use("flame")
    # The runnels: slag under a grate, across the path and out over the sea.
    for x, z in SHAPE["runnels"]:
        top = z + 0.2
        long = top + 0.3
        m.box(0.86, 0.06, long).at(x, PATH - 0.04, top - long / 2).paint("belowRock")
        m.box(0.5, 0.06, long).at(x, PATH - 0.02, top - long / 2).paint("coralOrange").use("flame")
        m.box(0.2, 0.05, long).at(x, PATH, top - long / 2).paint("coralYellow").use("flame")
        for i in range(int(long / 0.52)):
            m.box(1.0, 0.07, 0.2).at(x, PATH + 0.01, -0.02 + i * 0.52).paint("iron")
        for side in (-0.56, 0.56):
            m.box(0.14, 0.09, long).at(x + side, PATH - 0.01, top - long / 2).paint("clothGrey")
        # Its lip, and what hangs from it.
        m.box(0.9, 0.34, 1.3).at(x, PATH - 0.36, z + 0.62).paint("belowRock")
        m.box(0.44, 0.06, 1.3).at(x, PATH - 0.03, z + 0.72).paint("coralOrange").use("flame")
        m.pyramid(0.5, 0.9, 0.36).tilt(x=180).at(x, PATH + 0.02, z + 1.36).paint("coralOrange").use("flame")
        for side in (-0.5, 0.5):
            m.pyramid(0.3, 0.7, 0.3).tilt(x=180).at(x + side, PATH - 0.3, z + 1.0).paint("bogWood")
        # The stuff that has gone down there before.
        for i in range(4):
            m.rock(m.between(0.4, 0.8)).at(x + m.between(-1.3, 1.3), -1.0, z + 1.5 + m.between(-0.3, 0.7)).paint(m.pick(("bogWood", "belowRock", "roofDark")))
    # Columns of basalt stand along the sea side, as if somebody had set them there.
    edge = [corner for corner in ROCK if corner[1] > 1.7]
    spots = []
    for (ax, az), (bx, bz) in zip(edge, edge[1:]):
        count = max(1, round(math.hypot(bx - ax, bz - az) / 1.0))
        spots += [(ax + (bx - ax) * i / count, az + (bz - az) * i / count) for i in range(count)]
    for x, z in spots:
        if any(abs(x - rx) < 1.3 for rx, _ in SHAPE["runnels"]) or -21.4 < x < -13.6:
            continue
        high = m.pick((0.5, 0.2, 0.74, 0.34, 0.1))
        m.cylinder(0.44, 1.2 + high, 6).at(x + m.between(-0.1, 0.1), -0.32, z + 0.42).turn(m.between(0, 60)).paint(
            m.pick(("iron", "clothGrey", "rockDark", "iron"))
        )


@cut("isle-slagwater-crust")
def isle_slagwater_crust(m, v):
    """
    The crust: plates of set slag that nearly meet, with holes where its cracks
    are. Its origin is a little under the lava.
    """
    foot = LAVA - 0.06
    keep, drop = pairs(FIELD, 0.42, 1.7)
    seeds = list(keep)
    cold = {}
    holes = [placed(corners, crack) for corners, crack in HOLES]
    for hole in holes:
        within, without = pairs(hole, 0.36, 0.85)
        drop += within
        for spot in without:
            cold[len(seeds)] = True
            seeds.append(spot)
    grown = [placed(slit(SMALL["long"] / 2, SMALL["wide"], 0, 8, 0.8), c) for c in SHAPE["cracks"]]
    grown.append(placed(slit(GRIN["long"] / 2, GRIN["wide"], GRIN["bend"], 14, 0.8), GRIN))
    inner = grow(FIELD, -1.0)
    x = -26.0
    while x < 26:
        z = -18.0
        while z < 2:
            px, pz = x + m.between(-0.62, 0.62), z + m.between(-0.6, 0.6)
            if inside(inner, px, pz) and not any(inside(hole, px, pz) for hole in grown):
                seeds.append((px, pz))
            z += 1.72
        x += 1.8
    everyone = seeds + drop
    for i, (sx, sz) in enumerate(seeds):
        cell = [(sx - 3, sz - 3), (sx + 3, sz - 3), (sx + 3, sz + 3), (sx - 3, sz + 3)]
        for j, (ox, oz) in enumerate(everyone):
            if j != i and abs(ox - sx) < 6 and abs(oz - sz) < 6:
                cell = clipped(cell, sx, sz, ox, oz)
        if len(cell) < 3 or shoelace(cell) < 0.1:
            continue
        # Corners that all but coincide would only be slivers.
        tidy = [p for k, p in enumerate(cell) if math.hypot(p[0] - cell[k - 1][0], p[1] - cell[k - 1][1]) > 0.12]
        if len(tidy) < 3:
            continue
        cell = shrunk(tidy, 0.07)
        by_crack = i in cold
        top = CRUST + (m.between(0.05, 0.14) if by_crack else m.between(-0.04, 0.16))
        lean_x, lean_z = m.between(-0.05, 0.05), m.between(-0.05, 0.05)
        up = [(px, top - foot + (px - sx) * lean_x + (pz - sz) * lean_z, pz) for px, pz in cell]
        down = [(px, 0, pz) for px, pz in shrunk(cell, -0.03)]
        m.loft([down, up]).paint(m.pick(("clothGrey", "iron")) if by_crack else m.pick(("bogWood", "belowRock", "bogWood", "eye", "clothGrey")))


def _lid(m, half, wide, bend, side, teeth, deep):
    """
    One half of the lid of a crack, its top at y = 0: from the seam in the middle to
    under the crust. `side` is 1 for the one nearer the sea. The two fit into each
    other like teeth, with a thread of light between them.
    """
    count = teeth * 2
    def seam(i):
        t = -1 + 2 * i / count
        room = wide / 2 * (1 - t * t)
        return t * half, -bend * t * t + (min(deep, room * 0.7) * (1 if i % 2 else -1) if 0 < i < count else 0)
    for k in range(teeth):
        # A tooth at a time, so that its plates are of several colours.
        i = k * 2
        spots = [seam(i), seam(i + 1), seam(i + 2)]
        rim = []
        for x, _ in reversed(spots):
            t = x / half
            rim.append((x, -bend * t * t + side * (wide / 2 * (1 - t * t) + 0.3)))
        off = [(x + 0.0, z + side * 0.045) for x, z in spots]
        corners = off + rim
        colour = ("rockDark", "iron", "clothGrey", "iron", "rockDark")[(k * 2 + (side > 0)) % 5]
        m.loft([[(x, -0.2, z) for x, z in corners], [(x, 0, z) for x, z in corners]]).paint(colour)
        # Along the seam it has never quite gone cold.
        for (ax, az), (bx, bz) in zip(off, off[1:]):
            long = math.hypot(bx - ax, bz - az)
            m.box(long, 0.05, 0.13).at((ax + bx) / 2, -0.03, (az + bz) / 2 + side * 0.1).turn(math.degrees(math.atan2(-(bz - az), bx - ax))).paint("roofDark")


@cut("crust-lid", 2)
def crust_lid(m, v):
    """The two halves over a small crack: the far one, and the one nearer the sea."""
    with m.group() as lid:
        _lid(m, SMALL["long"] / 2, SMALL["wide"], 0, 1 if v else -1, 5, 0.26)
    lid.at(0, 0.2, 0)


@cut("grin-lid", 2)
def grin_lid(m, v):
    """The two halves over the Grin, with teeth to them."""
    with m.group() as lid:
        _lid(m, GRIN["long"] / 2, GRIN["wide"], GRIN["bend"], 1 if v else -1, 11, 0.62)
    lid.at(0, 0.2, 0)


@cut("isle-slagwater-wall", sits="water")
def isle_slagwater_wall(m, v):
    """Behind the field the slag has set in heaps and curtains, one over another."""
    back = [(-27.6, -4.4), (-24.4, -10.4), (-17.4, -15), (-8.4, -18), (1, -18.8), (10.8, -17.6), (19.4, -13.2), (25.6, -6.4), (26.2, -3)]
    spots = []
    for (ax, az), (bx, bz) in zip(back, back[1:]):
        count = max(1, round(math.hypot(bx - ax, bz - az) / 2.1))
        spots += [(ax + (bx - ax) * i / count, az + (bz - az) * i / count) for i in range(count)]
    for i, (x, z) in enumerate(spots):
        lift = 1.0 - abs(i / (len(spots) - 1) - 0.42) * 1.7
        high = 1.3 + 2.6 * max(0, lift) * m.between(0.45, 1.15) + m.between(-0.3, 0.7)
        wide = m.between(1.1, 2.1)
        colour, other = m.pick((("bogWood", "belowRock"), ("clothGrey", "iron"), ("belowRock", "clothGrey"), ("bogWood", "clothGrey")))
        # As wax sets: a foot, a lip where it stopped, and another over that.
        for r0, y0, r1, y1, paint in ((1.2, -0.6, 0.92, 0.32, colour), (0.92, 0.32, 0.6, 0.55, other), (0.72, 0.5, 0.42, 0.8, colour), (0.5, 0.77, 0.12, 1.0, other)):
            m.lathe([(wide * r0, high * max(y0, -0.3)), (wide * r1, high * y1)], 7).scale(1.1, 1, 0.9).at(x, 0, z).turn(i * 23).paint(paint)
        for k in range(3):
            a = math.radians(40 + k * 50) + m.between(-0.3, 0.3)
            long = high * m.between(0.2, 0.42)
            m.pyramid(0.36, long, 0.3).tilt(x=180).at(x + wide * 0.7 * math.cos(a), high * 0.55, z + wide * 0.62 * math.sin(a)).paint(other)
        if i % 4 == 1:
            m.box(0.22, high * 0.42, 0.12).at(x + 0.1, high * 0.1, z + wide * 0.86).tilt(x=-14).paint("coralOrange").use("flame")


@cut("slag-spout")
def slag_spout(m, v):
    """Where it comes up: a spout that has built itself out of its own drips, with fire running down the front."""
    sides = 9
    layers = ((3.3, 0.0), (3.0, 1.0), (2.1, 2.2), (2.3, 2.6), (1.5, 4.4), (1.75, 4.8), (1.05, 6.8), (1.3, 7.2), (0.86, 8.6), (0.98, 9.0))
    for (r0, y0), (r1, y1), colour in zip(layers, layers[1:], ("belowRock", "bogWood", "clothGrey", "bogWood", "iron", "bogWood", "clothGrey", "belowRock", "iron")):
        m.lathe([(r0, y0), (r1, y1)], sides).paint(colour)
    m.cylinder(0.66, 0.1, sides).at(0, 9.0, 0).paint("coralOrange").use("flame")
    m.cylinder(0.36, 0.1, sides).at(0, 9.06, 0).paint("coralYellow").use("flame")
    # Drips that set on the way down, from each of its rims.
    for y, r, long in ((2.6, 2.3, 1.3), (4.8, 1.75, 1.6), (7.2, 1.3, 1.5), (9.0, 0.98, 1.2)):
        for i in range(6):
            a = (i + 0.2 * (y % 2)) / 6 * math.tau
            l = long * m.between(0.5, 1.1)
            m.pyramid(0.34, l, 0.34).tilt(x=180).at(r * math.cos(a), y + 0.08, r * math.sin(a)).paint(m.pick(("bogWood", "clothGrey", "belowRock")))
    # What still runs: down the front, from rim to rim, and away into the field.
    for x, y0, y1, z0, z1, wide in ((0.1, 9.05, 7.2, 0.9, 1.36, 0.42), (0.25, 7.25, 4.8, 1.3, 1.86, 0.5), (-0.05, 4.85, 2.6, 1.78, 2.4, 0.6), (0.2, 2.65, 0.5, 2.3, 3.5, 0.8)):
        for colour, share, out in (("coralOrange", 1.0, 0.0), ("coralYellow", 0.45, 0.06)):
            w = wide / 2 * share
            m.loft([[(x - w, y1, z1 + out), (x + w, y1, z1 + out), (x + w, y1, z1 - 0.3), (x - w, y1, z1 - 0.3)],
                    [(x - w * 0.8, y0, z0 + out), (x + w * 0.8, y0, z0 + out), (x + w * 0.8, y0, z0 - 0.3), (x - w * 0.8, y0, z0 - 0.3)]]).paint(colour).use("flame")
    m.light(0.2, 4.0, 3.2)


@cut("crust-hut")
def crust_hut(m, v):
    """Crispin's: walls of slag bricks, a roof of one big plate of crust, and a stool out in front."""
    m.box(3.2, 0.14, 2.8).paint("rockDark")
    for y in range(5):
        for side, (w, d, x, z) in enumerate(((3.0, 0.3, 0, -1.2), (0.3, 2.4, -1.36, 0), (0.3, 2.4, 1.36, 0))):
            m.box(w, 0.36, d).at(x, 0.14 + y * 0.37, z).paint(("bogWood", "clothGrey", "iron")[(y + side) % 3])
    m.box(0.9, 1.9, 0.26).at(-1.0, 0.14, 1.18).paint("clothGrey")
    m.box(0.9, 1.9, 0.26).at(1.0, 0.14, 1.18).paint("bogWood")
    m.box(1.1, 1.62, 0.1).at(0, 0.14, 1.16).paint("paintRed")
    m.box(0.09, 0.1, 0.06).at(0.36, 0.9, 1.24).paint("brass")
    m.box(0.46, 0.46, 0.08).at(1.0, 1.0, 1.32).paint("window").use("window")
    m.box(0.62, 0.08, 0.14).at(1.0, 0.92, 1.36).paint("woodPale")
    m.loft([[(-2.1, 2.0, -1.7), (1.9, 2.1, -1.8), (2.2, 2.0, 0.4), (1.7, 1.9, 1.9), (-1.6, 1.96, 1.8), (-2.2, 2.02, 0.2)],
            [(-2.0, 2.3, -1.6), (1.8, 2.42, -1.7), (2.0, 2.32, 0.4), (1.6, 2.2, 1.8), (-1.5, 2.26, 1.7), (-2.1, 2.34, 0.2)]]).paint("belowRock")
    # Its cracks keep the kettle warm.
    for x, z, long, turn in ((-0.6, 0.2, 1.7, 24), (0.7, -0.5, 1.2, -38)):
        m.box(long, 0.06, 0.12).at(x, 2.33, z).turn(turn).paint("coralOrange").use("flame")
    m.cylinder(0.24, 0.24, 7, top=0.3).at(0.9, 2.34, 0.8).paint("canvasBlue")
    m.cylinder(0.12, 0.08, 6).at(0.9, 2.58, 0.8).paint("brass")
    m.box(0.3, 0.07, 0.09).at(1.2, 2.44, 0.8).tilt(z=-30).paint("canvasBlue")
    m.light(0, 1.6, 1.9)


@cut("crust-slate")
def crust_slate(m, v):
    """His slate, with the cracks drawn on it, and a clock face for the Grin."""
    for x in (-0.78, 0.78):
        m.box(0.12, 1.9, 0.12).at(x, 0, 0).paint("post")
    with m.group() as board:
        m.box(1.7, 1.2, 0.09).paint("plankDark")
        m.box(1.52, 1.04, 0.05).at(0, 0.08, 0.05).paint("eye")
        for x, y, w in ((-0.52, 0.8, 0.3), (-0.14, 0.92, 0.26), (-0.46, 0.5, 0.28)):
            m.box(w, 0.06, 0.03).at(x, y, 0.08).turn(0).paint("coralOrange")
        for i, (x, y) in enumerate(((-0.6, 0.27), (-0.36, 0.19), (-0.1, 0.17), (0.16, 0.19), (0.4, 0.27))):
            m.box(0.22, 0.07, 0.03).at(x + 0.08, y, 0.08).tilt(z=(2 - i) * 9).paint("coralYellow")
        m.cylinder(0.27, 0.03, 10).tilt(x=90).at(0.42, 0.72, 0.07).paint("ivoryLight")
        m.box(0.045, 0.2, 0.03).at(0.42, 0.72, 0.11).paint("eye")
        m.box(0.045, 0.15, 0.03).at(0.42, 0.72, 0.11).tilt(z=-60).paint("canvasRed")
    board.at(0, 0.72, 0.02).tilt(x=-7)


@cut("pole-rack")
def pole_rack(m, v):
    """Poles for trying the crust with, each a bit shorter than when it was new."""
    for x in (-0.7, 0.7):
        m.box(0.12, 1.1, 0.12).at(x, 0, 0).paint("iron")
        m.box(0.12, 0.1, 0.5).at(x, 0, 0).paint("iron")
    for y in (0.5, 0.96):
        m.box(1.6, 0.08, 0.1).at(0, y, 0.05).paint("clothGrey")
    for i, (x, long) in enumerate(((-0.5, 2.5), (-0.18, 2.1), (0.16, 1.5), (0.5, 2.3))):
        m.box(0.07, long, 0.07).at(x, 0.02, 0.24).tilt(x=-8).paint("plank" if i % 2 else "woodPale")
        m.box(0.1, 0.22, 0.1).at(x, 0.02, 0.24).tilt(x=-8).paint("eye")
        if i == 2:
            m.box(0.08, 0.1, 0.08).at(x, 0.0, 0.26).paint("coralOrange").use("flame")


@cut("slag-heap", 2)
def slag_heap(m, v):
    """What has been cleared off the path."""
    for x, z, r, colour in (((0, 0, 0.8, "bogWood"), (0.9, 0.3, 0.55, "clothGrey"), (-0.7, 0.45, 0.5, "belowRock"), (0.3, 0.85, 0.36, "iron")) if v == 0
                            else ((0, 0, 0.7, "belowRock"), (-0.85, 0.1, 0.5, "bogWood"), (0.6, 0.6, 0.42, "clothGrey"))):
        m.rock(r, 0.26).at(x, 0, z).turn(m.between(0, 90)).paint(colour)
    m.box(0.5, 0.05, 0.1).at(0.1, 0.72 if v == 0 else 0.62, 0.2).turn(30).tilt(x=20).paint("coralOrange").use("flame")


@cut("slag-brazier")
def slag_brazier(m, v):
    """A light for the path: three legs, and a lump that has not gone out yet."""
    for i in range(3):
        a = i / 3 * math.tau + 0.5
        m.box(0.09, 1.0, 0.09).tilt(z=0).at(0.26 * math.cos(a), 0, 0.26 * math.sin(a)).paint("iron")
    m.lathe([(0.2, 0.72), (0.38, 0.92), (0.4, 1.02)], 7).paint("clothGrey")
    m.lathe([(0.42, 0.98), (0.42, 1.06)], 7).paint("brass")
    m.ball(0.3, 1).scale(1, 0.8, 1).at(0, 0.88, 0).paint("coralOrange").use("flame")
    m.ball(0.17, 1).at(0.05, 1.08, 0.05).paint("coralYellow").use("flame")
    m.light(0, 1.3, 0)


@cut("cold-drip")
def cold_drip(m, v):
    """One that ran as far as the edge and set there, with a hollow worn into it by hands."""
    m.lathe([(0.9, 0), (0.7, 0.24), (0.46, 0.5), (0.4, 1.1), (0.54, 1.5), (0.5, 1.8), (0.2, 2.06), (0.0, 2.24)], 9).paint("belowRock")
    for i in range(7):
        a = i / 7 * math.tau
        m.pyramid(0.24, 0.6, 0.24).tilt(x=180).at(0.46 * math.cos(a), 1.56, 0.46 * math.sin(a)).paint("bogWood")
    m.box(0.36, 0.3, 0.1).at(0, 0.98, 0.37).paint("rockLight")
    m.box(0.24, 0.2, 0.08).at(0, 1.02, 0.42).paint("fishSilver")
    m.lathe([(0.96, 0), (0.92, 0.08)], 9).paint("clothGrey")


@cut("pumice", 2, sits="water")
def pumice(m, v):
    """Stone that floats, and knows it."""
    r = 1.0 if v == 0 else 0.75
    m.ball(r, 2).roughen(0.12).scale(1.2, 0.72, 1).at(0, -0.62 * r, 0).paint("fishSilver")
    m.ball(r * 0.6, 1).roughen(0.16).scale(1, 0.7, 1).at(r * 0.7, -0.3 * r, 0.3).paint("rockLight")
    for i in range(9):
        a = i * 2.4
        out = r * (0.25 + 0.07 * i)
        m.cylinder(0.1, 0.05, 5).at(out * math.cos(a), r * 0.82 - 0.5 * out * out / r, out * math.sin(a) * 0.8).paint("rockDark")


@cut("slag-crumbs", 3)
def slag_crumbs(m, v):
    for i in range(4 + v):
        a = i * 2.1 + v
        r = 0.16 + 0.12 * i
        m.rock(m.between(0.08, 0.18), 0.3).at(r * math.cos(a), 0, r * math.sin(a)).paint(m.pick(("bogWood", "belowRock", "iron")))


@cut("glass-tears", 2)
def glass_tears(m, v):
    """Slag that cooled quickly enough to turn to glass."""
    for i in range(3 + v):
        a = i * 2.5 + v
        x, z = 0.24 * math.cos(a) * (0.5 + i * 0.4), 0.24 * math.sin(a) * (0.5 + i * 0.4)
        m.pyramid(0.12, m.between(0.18, 0.4), 0.1).at(x, 0, z).turn(m.between(0, 90)).tilt(x=m.between(-14, 14)).paint(m.pick(("serpentDeep", "serpentMid", "belowRock")))
