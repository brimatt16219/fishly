"""
The ground of Gracefall (task 5.140), the ruined palace: gardens gone wild by the sea, the palace on
its terrace, and the great broken dome with a tree through it. Its outlines come from
`shape_gracefall.py`, and what stands where is in packages/content/src/places/gracefall. Columns,
halls, hedges, statues and everything small are in `place_gracefall_things.py`.
"""

import math

from big_ground import box_has
from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes
from overgrown import (
    GREENS,
    PALE,
    ROSES,
    SHADE,
    STONE,
    WARM,
    WET,
    Faces,
    beam,
    coloured,
    dice,
    flower,
    ivy,
    limb,
    panes,
)
from place_frostspire import blotches, flat, inside
from place_old_daylight import floor, rim
from place_swelter import smooth, way

SHAPE = shapes("gracefall")
Y = SHAPE["levels"]
SHORE, GARDEN, TERRACE = Y["shore"], Y["garden"], Y["terrace"]
TURF, TURFS = "bluffGrass", ("springTurfDark", "bluffGrassSun", "grass", "meadowDark", "meadow", "hallLeaf")
WALL = outline(SHAPE["terrace"])


def ground(name):
    return model("isle-gracefall-" + name, "islet-gracefall-" + name, sits="water")


def gap(m, x, z, y, r, seed):
    """Where a floor has given way, in four kinds: a hole down to the earth, a long crack with grass in it, slabs that have sunk, and a slab that roses have pushed up."""
    kind, turn = seed % 4, dice(seed, 1, 60) * math.tau
    u, w = (math.cos(turn), math.sin(turn)), (-math.sin(turn), math.cos(turn))
    at = lambda s, t: (x + u[0] * s + w[0] * t, z + u[1] * s + w[1] * t)
    grass = Faces()

    def blades(spots, high):
        for k, (s, t) in enumerate(spots):
            (gx, gz), lean = at(s, t), (dice(seed, k, 65) - 0.5) * 0.3
            for way in ((0.6, 0.1, 0.8), (-0.6, -0.1, -0.8)):
                grass.add(("springTurfDark", "hallLeaf", "grass")[k % 3], [(gx - 0.1, y, gz + 0.06), (gx + 0.1, y, gz - 0.06), (gx + lean, y + high * (0.6 + 0.6 * dice(seed, k, 66)), gz)], way)

    if kind == 0:
        edge = [(x + r * (0.62 + 0.5 * dice(seed, i, 61)) * math.sin(i / 9 * math.tau), z + r * (0.62 + 0.5 * dice(seed, i, 61)) * math.cos(i / 9 * math.tau)) for i in range(9)]
        flat(m, edge, y).paint(SHADE)
        flat(m, [(x + (a - x) * 0.82, z + (b - z) * 0.82) for a, b in edge], y + 0.006).paint("leafLitterDark")
        blades([((dice(seed, k, 67) - 0.5) * r * 1.2, (dice(seed, k, 68) - 0.5) * r * 1.2) for k in range(9)], 0.34)
        for i in range(2):
            a = dice(seed, i, 62) * math.tau
            m.box(0.8, 0.14, 0.6).tilt(x=8, z=6).turn(math.degrees(a)).at(x + r * 0.8 * math.sin(a), y - 0.02, z + r * 0.8 * math.cos(a)).paint((WARM, PALE)[i])
    elif kind == 1:
        # Thin, bent twice, and three times as long as a hole is wide.
        spine = [(s * r * 0.5, (dice(seed, s + 9, 63) - 0.5) * r * 0.9) for s in range(-3, 4)]
        near = [at(s, t - 0.05 - 0.16 * dice(seed, i, 64) * (0 < i < 6)) for i, (s, t) in enumerate(spine)]
        far = [at(s, t + 0.05 + 0.16 * dice(seed, i, 69) * (0 < i < 6)) for i, (s, t) in enumerate(spine)]
        crack = Faces()
        for i in range(6):
            crack.add("leafLitterDark", [(near[i][0], y, near[i][1]), (near[i + 1][0], y, near[i + 1][1]), (far[i + 1][0], y, far[i + 1][1]), (far[i][0], y, far[i][1])], (0, 1, 0))
        crack.put(m)
        blades([(s + 0.3 * k, t) for s, t in spine[1:-1] for k in (-1, 0, 1)], 0.42)
    elif kind == 2:
        for i, (s, t) in enumerate(((-0.6, -0.4), (0.62, -0.3), (0.05, 0.62))):
            sx, sz = at(s * r, t * r)
            m.box(1.0, 0.2, 0.86).tilt(x=5 - 7 * i, z=6 * (-1) ** i).turn(-math.degrees(turn) + 9 * i).at(sx, y - 0.11, sz).paint((STONE, SHADE, PALE)[i])
        blades([(-0.1, -0.35 + 0.2 * k) for k in range(5)] + [(0.3 * k, 0.12) for k in range(-2, 3)], 0.26)
    else:
        m.box(1.3, 0.16, 1.0).tilt(x=13).turn(-math.degrees(turn)).at(x, y + 0.02, z).paint(WARM)
        for i in range(4):
            s, t = (dice(seed, i, 71) - 0.5) * 1.3, 0.5 + 0.35 * dice(seed, i, 72)
            bx, bz = at(s, t)
            m.rock(0.24 + 0.12 * dice(seed, i, 73), 0.24, 0).at(bx, y - 0.05, bz).paint(GREENS[i % 3])
            flower(grass, bx, y + 0.24, bz, 0.13, ROSES[(seed + i) % 7])
    grass.put(m)


def pieces(part, kind):
    return [outline(one) for one in SHAPE["parts"][part].get(kind, {}).values()]


def coast(m, part, whole, top, turf, wild=1.0):
    """The edge of the land: turf over its lip, pale rock below, and the bottom falling away."""
    box = SHAPE["boxes"][part]
    faces = Faces()
    count = len(whole)
    cx, cz = sum(p[0] for p in whole) / count, sum(p[1] for p in whole) / count
    wide = [grow(whole, by) for by in (0.0, 0.5 * wild, 1.1 * wild, 1.9 * wild)]
    for i in range(count):
        j = (i + 1) % count
        if not box_has(box, (whole[i][0] + whole[j][0]) / 2, (whole[i][1] + whole[j][1]) / 2):
            continue
        rows = []
        for k, (ring_, y) in enumerate(zip(wide, (top, top - 0.45, top * 0.42, -1.3))):
            rows.append([(ring_[n][0], y + (dice(n, k) - 0.5) * (0.5 if k == 2 else 0.16 if k == 1 else 0), ring_[n][1]) for n in (i, j)])
        mx, mz = wide[2][i][0] - whole[i][0], wide[2][i][1] - whole[i][1]
        for k, colour in enumerate((turf, ("rockLight", STONE, "ruinStone")[i % 3], ("rock", "rockLight")[i % 2])):
            (a, b), (c, d) = rows[k], rows[k + 1]
            faces.add(colour, [a, b, d, c], (mx, 0.2, mz))
        faces.add(WET, [(rows[3][0][0], 0.12, rows[3][0][2]), (rows[3][1][0], 0.12, rows[3][1][2]), rows[3][1], rows[3][0]], (mx, 0.2, mz))
    faces.put(m)


def shallows(m, part, whole):
    for corners in pieces(part, "garden") + pieces(part, "front"):
        sea_floor(m, corners, near=2.4, far=6.0, shallow="lagoonSand", deep="seabedDeep")


def paths(m, part, y, only, wide=1.6, colour="dustShade", edge="bluffGrassSun"):
    """Gravel that grass has begun to take back."""
    box = SHAPE["boxes"][part]
    for key in only:
        run = []
        for spot in [*smooth([tuple(p) for p in SHAPE["ways"][key]], 2.0), None]:
            if spot is not None and box_has(box, *spot, -0.8):
                run.append(spot)
                continue
            if len(run) > 1:
                way(m, run, wide, y, colour, edge)
            run = []


def lawn(m, part, holes=(), many=46, avoid=()):
    for land in pieces(part, "garden"):
        within = [hole for hole in holes if all(inside(land, *p) for p in hole)]
        floor(m, land, GARDEN, within).paint(TURF)
        blotches(m, land, GARDEN + 0.005, TURFS, many, (1.2, 4.4), avoid=[*holes, *avoid, WALL])


def basin(m, corners, y, deep=1.1, bed=("stormSlateDeep", "inkIndigo")):
    """A formal water: a kerb of pale stone with a worn step, and a dark bed."""
    kerb = grow(corners, 0.55)
    floor(m, kerb, y + 0.16, [corners]).paint(WARM)
    rim(m, kerb, y + 0.16, y - 0.05).paint(SHADE)
    rim(m, corners, y + 0.16, y - deep, inward=True).paint(STONE)
    floor(m, corners, y - deep).paint(bed[0])
    floor(m, grow(corners, -0.9), y - deep + 0.02).paint(bed[1])
    # One stone in five has gone, or grown over.
    for (ax, az), (bx, bz) in zip(kerb, kerb[1:] + kerb[:1]):
        n = max(1, round(math.dist((ax, az), (bx, bz)) / 1.7))
        for i in range(n):
            if m.rng.random() < 0.24:
                t = (i + 0.5) / n
                x, z = ax + (bx - ax) * t, az + (bz - az) * t
                m.box(0.75, 0.09, 0.75).turn(m.between(0, 90)).at(x, y + 0.12, z).paint(m.pick(("ruinMoss", "ruinMossTop", STONE)))


def lilies(m, corners, y, seed, count):
    """Pads and flowers in the corners of a still water, so that its middle stays a mirror."""
    faces = Faces()
    for i in range(count):
        (cx, cz), (ox, oz) = corners[i % len(corners)], corners[(i + 2) % len(corners)]
        far = 0.9 + 2.4 * dice(seed, i, 71)
        d = math.dist((cx, cz), (ox, oz))
        x, z = cx + (ox - cx) / d * far + (dice(seed, i, 72) - 0.5) * 1.6, cz + (oz - cz) / d * far + (dice(seed, i, 73) - 0.5) * 1.6
        r = 0.24 + 0.2 * dice(seed, i, 74)
        if not all(inside(corners, x + a, z + b) for a, b in ((r, r), (-r, r), (r, -r), (-r, -r))):
            continue
        # A round leaf with a cut in it.
        turn = dice(seed, i, 75) * math.tau
        edge = [(x + r * math.sin(turn + k / 7 * 5.6), y, z + r * math.cos(turn + k / 7 * 5.6)) for k in range(8)]
        for p, q in zip(edge, edge[1:]):
            faces.add(("leaves", "hallLeaf", "leavesLight")[i % 3], [(x, y, z), p, q], (0, 1, 0))
        if i % 3 == 0:
            flower(faces, x, y + 0.01, z, 0.17, ("porcelain", "blossomLight")[i % 2])
    faces.put(m)


BASINS = {key: outline(one) for key, one in SHAPE["pools"].items()}


@ground("front")
def front(m, v):
    """The Carriage Steps: a court of pale stone by the sea, with grass between its slabs."""
    whole = outline(SHAPE["front"])
    shallows(m, "front", whole)
    coast(m, "front", whole, SHORE, WARM, 0.45)
    for land in pieces("front", "front"):
        floor(m, land, SHORE).paint(PALE)
        slabs(m, land, SHORE, 0.34)
        blotches(m, land, SHORE + 0.02, ("bluffGrass", "springTurfDark", "bluffGrassSun"), 22, (0.6, 1.9), avoid=[[(-11, 47), (-1, 47), (-1, 70), (-11, 70)]])
    for i, (x, z) in enumerate(((11, 58), (-19, 52), (6, 64))):
        gap(m, x, z, SHORE + 0.04, 1.3, i + 9)
    # A great compass of three stones about the middle, where the carriages turned.
    rose(m, -6, 60, SHORE + 0.03, 5.2)


def slabs(m, corners, y, share, every=2.8, avoid=(), colours=(STONE, WARM, WARM, SHADE, "ruinTop")):
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    z, row = min(zs) + 0.9, 0
    while z < max(zs) - 0.8:
        x = min(xs) + (1.4 if row % 2 else 0.2)
        while x < max(xs) - 0.6:
            w, d = every / 2 - 0.1, every / 4 - 0.08
            r = [(x - w, z - d), (x - w, z + d), (x + w, z + d), (x + w, z - d)]
            if m.rng.random() < share and all(inside(corners, *p) for p in r) and not any(inside(hole, *p) for hole in avoid for p in r):
                flat(m, r, y + 0.015).paint(m.pick(colours))
            x += every
        z += every / 2
        row += 1


def rose(m, x, z, y, r, colours=("crownGoldDark", SHADE)):
    flat(m, [(x + a, z + b) for a, b in ring(r, 24)], y).paint(SHADE)
    flat(m, [(x + a, z + b) for a, b in ring(r * 0.94, 24)], y + 0.006).paint(WARM)
    for i in range(16):
        a, long = i / 16 * math.tau, r * (0.9 if i % 2 == 0 else 0.56)
        s, c = math.sin(a), math.cos(a)
        w = r * 0.1
        flat(m, [(x + s * long, z + c * long), (x + s * r * 0.3 + c * w, z + c * r * 0.3 - s * w), (x + s * r * 0.16, z + c * r * 0.16), (x + s * r * 0.3 - c * w, z + c * r * 0.3 + s * w)], y + 0.012).paint(colours[i % 2])
    flat(m, [(x + a, z + b) for a, b in ring(r * 0.14, 10)], y + 0.018).paint("crownGoldLight")


@ground("pools")
def pools(m, v):
    """The Still Waters: one long water in two halves, a narrow one on each side, and lawns that nobody mows."""
    box = SHAPE["boxes"]["pools"]
    lawn(m, "pools", list(BASINS.values()), 40, avoid=[[(-17, -14), (5, -14), (5, 47), (-17, 47)]])
    coast(m, "pools", outline(SHAPE["garden"]), GARDEN, TURF)
    shallows(m, "pools", None)
    # The walks between the waters are paved, and the square before the great stairs.
    # In four pieces round the waters, so that no slab lies under one.
    for x0, z0, x1, z1 in ((-17, -11.8, 5, -4.8), (-17, -4.8, -11.8, 46.6), (-0.2, -4.8, 5, 46.6), (-11.8, 14.8, -0.2, 21.2), (-11.8, 41.8, -0.2, 46.6)):
        court = [(x0, z0), (x0, z1), (x1, z1), (x1, z0)]
        flat(m, court, GARDEN + 0.03).paint(PALE)
        slabs(m, grow(court, 0.05), GARDEN + 0.035, 0.36)
    rose(m, -6, 18, GARDEN + 0.06, 2.9)
    for corners in BASINS.values():
        basin(m, corners, GARDEN)
    for i, corners in enumerate(BASINS.values()):
        lilies(m, corners, GARDEN - 0.08, i, 22)
    for i, (x, z) in enumerate(((-14.6, 2), (3, 30), (-14.2, 34))):
        gap(m, x, z, GARDEN + 0.06, 1.1, i)
    paths(m, "pools", GARDEN, ["cross"], 1.5)
    paths(m, "pools", GARDEN, ["gallery", "round"], 1.6)
    wall(m, "pools", box)
    front_wall(m)


def front_wall(m):
    """What the gardens end in over the Carriage Steps, on both sides of the stair."""
    for x0, x1 in ((-26.8, -11), (-1, 16)):
        n = round((x1 - x0) / 2.2)
        for i in range(n):
            x = x0 + (x1 - x0) * (i + 0.5) / n
            m.box((x1 - x0) / n - 0.06, GARDEN - SHORE + 0.05, 0.5).at(x, SHORE - 0.1, 47.98).paint((PALE, STONE, WARM, PALE)[i % 4])
            if i % 2:
                ivy(m, x, GARDEN + 0.1, 48.3, 0, 2.2, 1.7, i + round(x0), 3)
        m.box(x1 - x0, 0.2, 0.8).at((x0 + x1) / 2, GARDEN - 0.08, 47.9).paint(WARM)


@ground("west")
def west(m, v):
    """Round the garden of the Unmoved: a lawn with a walk about it, down to the sea."""
    x, z = SHAPE["spots"]["unmoved"]
    land = [(a + x, b + z) for a, b in outline(shapes("theUnmoved")["land"])]
    lawn(m, "west", [grow(land, -0.6)], 34)
    coast(m, "west", outline(SHAPE["garden"]), GARDEN, TURF)
    shallows(m, "west", None)
    paths(m, "west", GARDEN, ["gallery", "side-door"], 1.6)


@ground("maze")
def maze(m, v):
    """Under the Turnabout: raked gravel, and lawn all round it."""
    g = SHAPE["maze"]
    half = g["cell"] * g["count"] / 2
    court = [(g["x"] - half, g["z"] - half), (g["x"] - half, g["z"] + half), (g["x"] + half, g["z"] + half), (g["x"] + half, g["z"] - half)]
    pool = [(g["x"] + a, g["z"] + b) for a, b in ring(g["pool"], 16)]
    lawn(m, "maze", [pool], 44, avoid=[court])
    coast(m, "maze", outline(SHAPE["garden"]), GARDEN, TURF)
    shallows(m, "maze", None)
    floor(m, court, GARDEN + 0.03, [pool]).paint("dustShade")
    middle = [(g["x"] + a, g["z"] + b) for a, b in ring(4.6, 20)]
    floor(m, middle, GARDEN + 0.045, [pool]).paint(WARM)
    basin(m, pool, GARDEN, 1.2, ("poolDeep", "deepWater"))
    # In every walk something of its own, to know it again by.
    cell = g["cell"]
    for i in range(g["count"]):
        for j in range(g["count"]):
            x, z = court[0][0] + (i + 0.5) * cell, court[0][1] + (j + 0.5) * cell
            if math.hypot(x - g["x"], z - g["z"]) < 5.4:
                continue
            kind = (i * 5 + j * 3) % 7
            if kind == 0:
                flat(m, [(x + a, z + b) for a, b in ring(0.8, 8)], GARDEN + 0.045).paint("springTurf")
            elif kind == 2:
                flat(m, [(x, z - 0.8), (x - 0.8, z), (x, z + 0.8), (x + 0.8, z)], GARDEN + 0.045).paint(STONE)
            elif kind == 5:
                flat(m, [(x + a, z + b) for a, b in ring(0.7, 6)], GARDEN + 0.045).paint(WARM)
    paths(m, "maze", GARDEN, ["cross", "round"], 1.6)


@ground("dull")
def dull(m, v):
    """The corner of the garden from where one goes over to Dullstone."""
    lawn(m, "dull", (), 14)
    coast(m, "dull", outline(SHAPE["garden"]), GARDEN, TURF)
    shallows(m, "dull", None)
    paths(m, "dull", GARDEN, ["rose", "round"], 1.6)


def terrace(m, part, avoid=(), share=0.3):
    for land in pieces(part, "terrace"):
        floor(m, land, TERRACE).paint(PALE)
        slabs(m, land, TERRACE, share, avoid=avoid)
        blotches(m, land, TERRACE + 0.02, ("bluffGrass", "springTurfDark", "bluffGrassSun"), 14, (0.8, 2.2), avoid=avoid)


def wall(m, part, box):
    """What the palace stands on: courses of pale stone with flat piers, a coping, and ivy down it."""
    faces = Faces()
    count = len(WALL)
    cx, cz = sum(p[0] for p in WALL) / count, sum(p[1] for p in WALL) / count
    foot, step = GARDEN - 0.2, (TERRACE - GARDEN + 0.2) / 6
    for i, ((ax, az), (bx, bz)) in enumerate(zip(WALL, WALL[1:] + WALL[:1])):
        long = math.dist((ax, az), (bx, bz))
        ux, uz = (bx - ax) / long, (bz - az) / long
        nx, nz = -uz, ux
        if inside(WALL, (ax + bx) / 2 + nx * 0.3, (az + bz) / 2 + nz * 0.3):
            nx, nz = -nx, -nz
        seen = nz > -0.3 or nx > 0.5
        n = max(1, round(long / (4.4 if seen else 7)))
        turn = math.degrees(math.atan2(nx, nz))
        for k in range(n):
            t0, t1 = k / n, (k + 1) / n
            mid = (ax + (bx - ax) * (t0 + t1) / 2, az + (bz - az) * (t0 + t1) / 2)
            if not box_has(box, mid[0] + nx * 0.02 - nx * 0.05, mid[1] - nz * 0.05):
                continue
            p, q = (ax + (bx - ax) * t0, az + (bz - az) * t0), (ax + (bx - ax) * t1, az + (bz - az) * t1)
            for r in range(6 if seen else 2):
                y0, y1 = (foot + step * r, foot + step * (r + 1)) if seen else (foot + 3 * step * r, foot + 3 * step * (r + 1))
                colour = (STONE, PALE, STONE, PALE, WARM, PALE)[(r + (k % 2) * 2) % 6] if r else WET
                faces.add(colour, [(p[0], y0, p[1]), (q[0], y0, q[1]), (q[0], y1, q[1]), (p[0], y1, p[1])], (nx, 0, nz))
            m.box(math.dist(p, q), 0.32, 0.8).turn(turn).at(mid[0], TERRACE - 0.2, mid[1]).paint(WARM)
            if not seen:
                continue
            m.box(0.9, TERRACE - GARDEN, 0.5).turn(turn).at(p[0] + nx * 0.1, GARDEN - 0.1, p[1] + nz * 0.1).paint(WARM)
            seed = round(mid[0] * 7 + mid[1] * 3)
            if m.rng.random() < 0.72:
                ivy(m, mid[0] + ux * m.between(-0.8, 0.8), TERRACE + 0.14, mid[1] + uz * m.between(-0.8, 0.8), turn, m.between(2.0, 4.4), m.between(1.8, 5.0), seed, int(m.between(0, 7)), 0.42)
    faces.put(m)


def carpet(m, x0, x1, z, half, y):
    """A carpet along x that moths, rain and a hundred years have had: faded wine, a gold edge as far as it holds, and rents in it."""
    faces = Faces()
    up = (0, 1, 0)
    n = round((x1 - x0) / 1.5)
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        near, far = half - 0.7 * dice(i, 81) ** 3, half - 0.7 * dice(i, 82) ** 3
        near1, far1 = half - 0.7 * dice(i + 1, 81) ** 3, half - 0.7 * dice(i + 1, 82) ** 3
        if dice(i, 83) < 0.12 or i in (0, n - 1):
            # Worn through but for two rags.
            faces.add("wineFadedDark", [(a, y, z - near), (a, y, z - 0.2), (b, y, z - near1)], up)
            faces.add("wineFaded", [(a, y, z + 0.3), (a, y, z + far), (b, y, z + far1 * 0.8)], up)
            continue
        faces.add(("wineFaded", "wineFadedDark", "wineFaded", "wineFadedPale")[int(dice(i, 84) * 4)], [(a, y, z - near), (a, y, z + far), (b, y, z + far1), (b, y, z - near1)], up)
        for s, e0, e1 in ((-1, near, near1), (1, far, far1)):
            if e0 > half - 0.12 and e1 > half - 0.12:
                faces.add("crownGoldDark" if i % 3 else "crownGold", [(a, y + 0.006, z + s * (e0 - 0.3)), (a, y + 0.006, z + s * (e0 - 0.14)), (b, y + 0.006, z + s * (e1 - 0.14)), (b, y + 0.006, z + s * (e1 - 0.3))], up)
    faces.put(m)


@ground("gallery")
def gallery(m, v):
    """The west wing of the terrace."""
    g = SHAPE["gallery"]
    hall = [(g["x"] - g["wide"] / 2, g["z"] - g["deep"] / 2), (g["x"] - g["wide"] / 2, g["z"] + g["deep"] / 2), (g["x"] + g["wide"] / 2, g["z"] + g["deep"] / 2), (g["x"] + g["wide"] / 2, g["z"] - g["deep"] / 2)]
    lawn(m, "gallery", (), 12)
    coast(m, "gallery", outline(SHAPE["garden"]), GARDEN, TURF)
    shallows(m, "gallery", None)
    terrace(m, "gallery", [hall])
    # The floor of the long gallery: black and white, as far as it is still there, and a carpet down it.
    flat(m, hall, TERRACE + 0.03).paint(WARM)
    size, i0, j0 = 2.15, int(g["wide"] / 2.15), int(g["deep"] / 2.15)
    for i in range(i0):
        for j in range(j0):
            if (i + j) % 2 or m.rng.random() < 0.12:
                continue
            x, z = hall[0][0] + (i + 0.5) * g["wide"] / i0, hall[0][1] + (j + 0.5) * g["deep"] / j0
            flat(m, [(x - size / 2, z - size / 2), (x - size / 2, z + size / 2), (x + size / 2, z + size / 2), (x + size / 2, z - size / 2)], TERRACE + 0.036).paint(m.pick((SHADE, STONE, SHADE)))
    z = g["z"] + 1.6
    carpet(m, hall[0][0] + 1.2, hall[2][0] - 1.6, z, 1.6, TERRACE + 0.045)
    for i, (gx, gz) in enumerate(((-80, -38.6), (-58.6, -38.2), (-48, -48), (-68, -48.8))):
        gap(m, gx, gz, TERRACE + 0.05, (1.5, 1.7, 1.4, 1.2)[i], i + 20)
    for i in (0, 3):
        x = g["x"] - g["wide"] / 2 + 6.1 * (i + 0.55)
        coloured(m, lambda s, far, x=x: (x + s, TERRACE + 0.055, hall[0][1] + 1.4 + far), i + 3, 9)
    paths(m, "gallery", GARDEN, ["gallery", "side-door"], 1.6)
    wall(m, "gallery", SHAPE["boxes"]["gallery"])


@ground("dome")
def dome_ground(m, v):
    """The floor of the ballroom, and the terrace round it."""
    d, rain = SHAPE["dome"], outline(SHAPE["rain"])
    x, z, r = d["x"], d["z"], d["r"]
    lawn(m, "dome", (), 14)
    coast(m, "dome", outline(SHAPE["garden"]), GARDEN, TURF)
    shallows(m, "dome", None)
    whole = [(x + a, z + b) for a, b in ring(r - 1.2, 40)]
    for land in pieces("dome", "terrace"):
        floor(m, land, TERRACE, [rain]).paint(PALE)
        slabs(m, land, TERRACE, 0.3, avoid=[whole])
    ballroom(m, x, z, r - 1.2, rain)
    for i, (far, turn_) in enumerate(((24, 58), (20, 96), (25.5, 128), (23, -20), (26, -52), (25, 12))):
        a = math.radians(turn_)
        gap(m, x + far * math.sin(a), z + far * math.cos(a), TERRACE + 0.05, 1.3 + 1.1 * dice(i, 4), i + 40)
    # What the panes let through, all round under the wall.
    for i in range(SEGMENTS):
        mid = (i + 0.5) / SEGMENTS * math.tau
        if not Shell.stands(i, 0) or dice(i, 5) >= 0.8 or off(mid, math.radians(-70)) < 0.1:
            continue
        lies = lambda s, far, mid=mid: (x + (r - 4.6 - far) * math.sin(mid) + s * math.cos(mid), TERRACE + 0.065, z + (r - 4.6 - far) * math.cos(mid) - s * math.sin(mid))
        coloured(m, lies, i, 7)
    # Round the tree the floor has been lifted, a slab at a time.
    for i in range(22):
        a, far = i / 22 * math.tau + dice(i, 91) * 0.2, 5.4 + 4.6 * dice(i, 92)
        px, pz = x - 8 + far * math.sin(a), z - 9 + far * math.cos(a)
        m.box(1.5, 0.3, 1.2).tilt(x=-7 - 9 * dice(i, 93)).turn(math.degrees(a)).at(px, TERRACE - 0.05, pz).paint((WARM, PALE, STONE)[i % 3])
    # Rain, a hand deep over the old mosaic and deeper where the floor has gone.
    rim(m, rain, TERRACE, TERRACE - 1.0, inward=True).paint(SHADE)
    floor(m, rain, TERRACE - 1.0).paint("inkIndigo")
    blotches(m, rain, TERRACE - 0.98, ("deepStoneDark", "nightIceDark", "crownGoldDark"), 14, (0.5, 1.3))
    paths(m, "dome", GARDEN, ["rose"], 1.6)
    wall(m, "dome", SHAPE["boxes"]["dome"])


def ballroom(m, x, z, r, hole):
    """A mosaic as wide as the dome: the sun, twelve hours, and a ring of couples who are only tiles."""
    y = TERRACE + 0.03
    clear = lambda points: not any(inside(hole, *p) for p in points)
    n = 40
    at = lambda a, far: (x + far * math.sin(a), z + far * math.cos(a))
    bands = [(1.0, 0.93, (SHADE, STONE)), (0.93, 0.89, ("crownGoldDark", "crownGold")), (0.89, 0.7, (WARM, STONE)), (0.7, 0.67, ("crownGold", "crownGoldLight")), (0.67, 0.46, (SHADE, WARM)), (0.46, 0.43, ("crownGold", "crownGoldDark")), (0.43, 0.0, (WARM, WARM))]
    for far, near, colours in bands:
        for i in range(n):
            a, b = i / n * math.tau, (i + 1) / n * math.tau
            quad = [at(a, r * far), at(b, r * far), at(b, r * near), at(a, r * near)] if near else [at(a, r * far), at(b, r * far), (x, z)]
            # Over the edge of the rain a tile is left out: the floor under it is pale too.
            if clear(quad):
                flat(m, quad, y).paint(colours[(i // 2) % 2])
    for i in range(24):
        a = i / 24 * math.tau
        long, w = r * (0.41 if i % 2 == 0 else 0.27), 0.055
        points = [at(a, long), at(a - w * 2, r * 0.13), at(a + w * 2, r * 0.13)]
        if clear(points):
            flat(m, points, y + 0.01).paint(("crownGold", "wineFaded")[i % 2])
    if clear([at(i, r * 0.13) for i in range(6)]):
        flat(m, [at(i / 12 * math.tau, r * 0.13) for i in range(12)], y + 0.015).paint("crownGoldPale")


# --- The great dome -------------------------------------------------------------------------------

#: The middle of what is gone, in radians from +z towards +x: towards the usual camera.
GONE = math.radians(42)
SEGMENTS, ROWS = 32, 9


def gone_at(share):
    """How far to either side of its middle the shell is gone, at a share of the way up."""
    return math.radians(96 - 34 * share ** 1.3)


def off(a, b):
    return abs(math.atan2(math.sin(a - b), math.cos(a - b)))


class Shell:
    """The numbers of the dome, round its own middle and from the terrace up."""

    d = SHAPE["dome"]
    r, drum = d["r"], d["drum"]
    rise = d["high"] - TERRACE - drum

    @classmethod
    def at(cls, a, share, inner=0.0):
        t = share * math.pi / 2
        far, y = (cls.r - inner) * math.cos(t), cls.drum + (cls.rise - inner) * math.sin(t)
        return (far * math.sin(a), y, far * math.cos(a))

    @staticmethod
    def stands(i, k):
        """Whether a piece of the shell is still there: its edge is ragged."""
        i %= SEGMENTS
        a = (i + 0.5) / SEGMENTS * math.tau
        ragged = (dice(i, k, 3) - 0.5) * math.radians(20)
        return off(a, GONE) > gone_at(k / ROWS) + ragged


@model("grace-dome", "islet-gracefall-dome", variants=2)
def dome(m, v):
    """
    The great dome. 0 is its shell with the wall that bears it, green copper outside and night blue
    with stars of gold inside; 1 are the gilded ribs, which keep its whole shape against the sky.
    """
    (shell if v == 0 else ribs)(m)


def shell(m):
    faces = Faces()
    share = lambda k: (k / ROWS) * 0.93
    thick = 0.9
    for i in range(SEGMENTS):
        a, b = i / SEGMENTS * math.tau, (i + 1) / SEGMENTS * math.tau
        mid = (a + b) / 2
        out = (math.sin(mid), 0.4, math.cos(mid))
        for k in range(ROWS):
            if not Shell.stands(i, k):
                continue
            s, t = share(k), share(k + 1)
            p = [Shell.at(a, s), Shell.at(b, s), Shell.at(b, t), Shell.at(a, t)]
            q = [Shell.at(a, s, thick), Shell.at(b, s, thick), Shell.at(b, t, thick), Shell.at(a, t, thick)]
            worn = dice(i, k, 7)
            faces.add("bronzeDark" if worn < 0.16 else "copperGreen" if worn < 0.55 else "bronze" if worn < 0.86 else "verdigris", p, out)
            faces.add("inkIndigo" if (i + k) % 2 else "nightIceDark", q, (-out[0], -0.4, -out[2]))
            # A few stars in every field, small ones at the top.
            for n in range(3):
                u, w = 0.18 + 0.64 * dice(i, k, 11 + n), 0.18 + 0.64 * dice(i, k, 21 + n)
                ang, sh = a + (b - a) * u, s + (t - s) * w
                size = (0.34 + 0.4 * dice(i, k, 31 + n)) * (1 - 0.4 * s)
                c = Shell.at(ang, sh, thick + 0.06)
                e = (math.cos(ang) * size, 0, -math.sin(ang) * size)
                up = Shell.at(ang, min(0.98, sh + size / 58), thick + 0.06)
                f = tuple(up[j] - c[j] for j in range(3))
                faces.add("crownGoldLight" if n else "sunGold", [tuple(c[j] - e[j] for j in range(3)), tuple(c[j] - f[j] for j in range(3)), tuple(c[j] + e[j] for j in range(3)), tuple(c[j] + f[j] for j in range(3))], (-out[0], -0.4, -out[2]))
            # Its broken edges, where the next piece is gone.
            for (x0, x1), (ni, nk), way_ in (((0, 3), (i - 1, k), (-math.cos(mid), 0, math.sin(mid))), ((1, 2), (i + 1, k), (math.cos(mid), 0, -math.sin(mid))), ((3, 2), (i, k + 1), (0, 1, 0)), ((0, 1), (i, k - 1), (0, -1, 0))):
                if nk < 0 or (nk < ROWS and Shell.stands(ni, nk)):
                    continue
                faces.add(WARM, [p[x0], p[x1], q[x1], q[x0]], way_)
    faces.put(m)
    wall_round(m)


def wall_round(m):
    """The wall that the shell stands on: tall round windows between flat piers, and what is left of it at the front."""
    r, drum = Shell.r, Shell.drum
    for i in range(SEGMENTS):
        a, mid = i / SEGMENTS * math.tau, (i + 0.5) / SEGMENTS * math.tau
        wide = 2 * r * math.sin(math.pi / SEGMENTS) + 0.1
        spin, turn = math.degrees(mid), math.degrees(a)
        x, z = (r - 0.4) * math.sin(mid), (r - 0.4) * math.cos(mid)
        px, pz = (r - 0.3) * math.sin(a), (r - 0.3) * math.cos(a)
        whole = Shell.stands(i, 0)
        pier = whole or Shell.stands(i - 1, 0)
        if pier:
            m.box(1.5, drum - 2, 1.9).turn(turn).at(px, 0, pz).paint(PALE if i % 3 else WARM)
            m.box(1.9, 1.0, 2.3).turn(turn).at(px, 0, pz).paint(STONE)
            m.box(1.9, 0.7, 2.3).turn(turn).at(px, drum - 2.7, pz).paint("crownGold")
        if whole:
            # The way over to the gallery goes through one of them.
            door = off(mid, math.radians(-70)) < math.pi / SEGMENTS
            if not door:
                m.box(wide - 1.3, 3.0, 1.1).turn(spin).at(x, 0, z).paint((PALE, STONE)[i % 2])
                m.box(wide - 1.2, 0.3, 1.5).turn(spin).at(x, 3.0, z).paint(WARM)
            # The head of the window, in four stones each side of its middle.
            for s in (-1, 1):
                for k, (off_x, low) in enumerate(((1.95, 10.4), (1.25, 11.5), (0.45, 12.1))):
                    m.box(0.8, drum - 2 - low, 1.0).turn(spin).at(x + math.cos(mid) * off_x * s, low, z - math.sin(mid) * off_x * s).paint((PALE, STONE, PALE)[k])
            if not door and dice(i, 5) < 0.8:
                frame = lambda s, y, x=x, z=z, mid=mid: (x + math.cos(mid) * s, y, z - math.sin(mid) * s)
                panes(m, frame, 3.7, 3.3, 11.6, i)
            # Ivy comes in over the cornice, and roses with it.
            if dice(i, 6) < 0.7:
                ivy(m, (r - 1.5) * math.sin(a), drum - 0.2, (r - 1.5) * math.cos(a), math.degrees(a) + 180, 2.4, 4 + 8 * dice(i, 7), i, 5, 0.3)
            if dice(i, 8) < 0.6:
                ivy(m, r * math.sin(mid), drum + 0.1, r * math.cos(mid), spin, 4.6, 3 + 5 * dice(i, 9), i + 50, 5, 1.0)
            m.box(wide, 2.0, 1.8).turn(spin).at(x, drum - 2, z).paint(WARM)
            m.box(wide + 0.2, 0.5, 2.6).turn(spin).at(x, drum - 0.3, z).paint(STONE)
            m.box(wide, 0.28, 0.2).turn(spin).at((r - 1.5) * math.sin(mid), drum - 1.3, (r - 1.5) * math.cos(mid)).paint("crownGold")
        elif pier is False:
            stump(m, i, a, px, pz)


#: The columns at the front that still stand to their full height and bear a rib: every fourth.
TALL = (30, 6, 10)
#: Where one walks in: nothing stands there.
OPEN = (0, 31, 1, 7, 8)


def stump(m, i, a, x, z):
    if i in TALL:
        m.cylinder(1.35, 0.9, 12).at(x, 0, z).paint(STONE)
        m.cylinder(1.0, Shell.drum - 2.2, 12, 0.86).at(x, 0.9, z).paint(WARM)
        for k in range(3):
            m.cylinder(1.04 - 0.03 * k, 0.16, 12).at(x, 3.6 + k * 3.8, z).paint(STONE)
        m.lathe([(0.9, 0), (1.5, 0.8), (1.5, 1.3), (0, 1.3)], 12).at(x, Shell.drum - 1.3, z).paint("crownGold")
        # Roses have climbed it, and are most of the way up the rib.
        for k in range(5):
            b = a + k * 1.3
            ivy(m, x + 0.94 * math.sin(b), 5.5 + 9 * dice(i, k, 3), z + 0.94 * math.cos(b), math.degrees(b), 1.5, 5.4, i + k, 6, 0.05)
        return
    if i in OPEN:
        return
    high = 1.0 + 3.6 * dice(i, 2)
    m.cylinder(1.3, 0.7, 10).at(x, 0, z).paint(STONE)
    m.cylinder(0.98, high, 10).at(x, 0.7, z).paint(WARM if i % 2 else PALE)
    m.cylinder(0.9, 0.3, 6).tilt(x=14).at(x + 0.1, 0.62 + high, z).paint(STONE)
    for k in range(2):
        b = 0.7 + k * 2.2
        ivy(m, x + 0.95 * math.sin(b), 0.8 + high, z + 0.95 * math.cos(b), math.degrees(b), 1.5, high, i + k, 4, 0.04)


def ribs(m):
    """Every second one is there; three of the bare ones come down whole, the rest broke off high up."""
    for i in range(0, SEGMENTS, 2):
        a = i / SEGMENTS * math.tau
        bare = not (Shell.stands(i, 3) or Shell.stands(i - 1, 3))
        low = 0.0 if not bare or i in TALL else 0.5 + 0.22 * dice(i, 4)
        steps = 12
        for k in range(steps):
            s, t = low + (0.97 - low) * k / steps, low + (0.97 - low) * (k + 1) / steps
            beam(m, Shell.at(a, s, -0.12), Shell.at(a, t, -0.12), a, 0.62 if bare else 0.5, "crownGold" if k % 3 else "crownGoldLight")
        if i in TALL:
            faces = Faces()
            for k in range(16):
                px, py, pz = Shell.at(a, 0.02 + k * 0.021, -0.3)
                if k % 2 == 0:
                    m.rock(0.75 - 0.03 * k, 0.22, 0).at(px, py - 0.4, pz).paint(GREENS[k % 3])
                flower(faces, px + 0.5 * math.sin(k * 2.0 + a), py + 0.3, pz + 0.5 * math.cos(k * 2.0 + a), 0.3, ROSES[k % 7], (math.sin(a), 0.6, math.cos(a)))
            faces.put(m)
    # Three rings hold them, whole only where the shell is, and a last one round the eye.
    for share, thick in ((0.34, 0.4), (0.64, 0.4), (0.93, 0.6)):
        for i in range(SEGMENTS):
            a, b = i / SEGMENTS * math.tau, (i + 1) / SEGMENTS * math.tau
            if share < 0.9 and not Shell.stands(i, int(share / 0.93 * ROWS)) and dice(i, share * 50) < 0.62:
                continue
            beam(m, Shell.at(a, share, -0.1), Shell.at(b, share, -0.1), None, thick, "crownGoldDark" if share < 0.9 else "crownGold")
    # The lantern on top of it all: eight little columns, a cap, and a gilded sun that has slipped.
    top = Shell.drum + Shell.rise
    m.cylinder(4.0, 0.9, 16).at(0, top - 0.7, 0).paint("crownGold")
    for i in range(8):
        a = i / 8 * math.tau
        m.cylinder(0.3, 4.0, 6).at(2.8 * math.sin(a), top + 0.2, 2.8 * math.cos(a)).paint(WARM)
    m.lathe([(3.6, 0), (3.4, 0.7), (2.4, 2.0), (0.8, 3.0), (0.3, 4.0), (0, 4.0)], 12).at(0, top + 4.2, 0).paint("bronze")
    m.lathe([(3.7, 0), (3.7, 0.4), (0, 0.4)], 12).at(0, top + 4.0, 0).paint("crownGold")
    with m.group() as g:
        m.cylinder(0.16, 2.0, 6).paint("crownGoldDark")
        m.ball(0.9).at(0, 2.4, 0).paint("sunGold")
        for i in range(8):
            m.box(0.22, 1.0, 0.16).at(0, 1.1, 0).tilt(z=i * 45).at(math.sin(math.radians(-i * 45)) * 1.1, 2.4 + math.cos(math.radians(i * 45)) * 1.1 - 0.5, 0).paint("crownGoldLight")
    g.tilt(z=9).turn(45).at(0, top + 8.0, 0)


# --- The Gatecrasher ----------------------------------------------------------------------------------


@model("grace-tree", "islet-gracefall-dome")
def gatecrasher(m, v):
    """The tree that came to the ball through the floor, and left by the roof. Its own middle is that of the dome."""
    path = [(-8, -0.6, -9, 4.2), (-7.4, 5, -8.4, 3.0), (-6, 14, -6.6, 2.5), (-3, 24, -3.4, 2.3), (1.6, 33, 0.6, 2.0), (5, 41, 4, 1.7), (7, 47, 6, 1.3)]
    limb(m, path, 9)
    boughs = [
        [(1.6, 33, 0.6, 1.5), (9, 38, -2, 1.1), (16, 43, -3, 0.7)],
        [(5, 41, 4, 1.4), (3, 46, 10, 1.0), (2, 50, 16, 0.6)],
        [(-3, 24, -3.4, 1.3), (-1, 31, 5, 0.9), (0, 37, 12, 0.6)],
        [(5, 41, 4, 1.4), (13, 46, 9, 1.0), (19, 49, 12, 0.6)],
        [(7, 47, 6, 1.2), (5, 53, 2, 0.8), (4, 58, 0, 0.5)],
        [(-6, 14, -6.6, 1.0), (-13, 18, -5, 0.7), (-17, 21, -1, 0.4)],
    ]
    for bough in boughs:
        limb(m, bough, 6)
    # Roots over the floor, and down through it.
    for i in range(9):
        a = math.radians(i * 40 + 12)
        far = 6 + 6 * dice(i, 1)
        s, c = math.sin(a), math.cos(a)
        limb(m, [(-8 + s * 2, 1.6, -9 + c * 2, 1.3), (-8 + s * far * 0.55, 0.45, -9 + c * far * 0.55, 0.75), (-8 + s * far + c * 1.4, 0.1, -9 + c * far - s * 1.4, 0.42), (-8 + s * far * 1.35 + c * 2, -0.35, -9 + c * far * 1.35 - s * 2, 0.2)], 5, "steamRootTop")
    clouds = [
        (7, 52, 6, 8.6), (17, 47, -2, 6.6), (2, 51, 17, 7.0), (20, 52, 12, 7.0), (4, 60, -1, 7.4), (-2, 41, 13, 4.6), (12, 58, 8, 7.2),
        (10, 45, 14, 5.6), (-17, 23.5, 0, 3.8), (-4, 55, 9, 5.8), (24, 46, 6, 4.6), (10, 49, 21, 4.8), (-6, 50, 16, 4.2), (16, 59, 2, 5.4),
    ]
    greens = ("leaves", "hallLeaf", "leaves", "pine")
    sunny = ("leavesLight", "springTurfDark", "leavesLight", "hallLeafLight", "leaves")
    petals = Faces()
    n = 0
    for i, (x, y, z, r) in enumerate(clouds):
        # Many small heads round every bough, with the sky between them.
        count = max(4, round(r * 1.1))
        for k in range(count):
            t = (k + 0.5) / count
            a, up = k * 2.4 + i, 1 - 1.55 * t
            out = math.sqrt(max(0.0, 1 - up * up)) * r * 0.82
            px, py, pz = x + out * math.sin(a), y + up * r * 0.5, z + out * math.cos(a)
            size = r * (0.26 + 0.12 * dice(i, k, 3)) + 0.5
            m.rock(size, 0.22, 1).scale(1.1, 0.68, 1.1).at(px, py - size * 0.68, pz).paint((sunny if up > 0.1 else greens)[(k + i) % (5 if up > 0.1 else 4)]).use("leaves")
            # In flower all over, the most where the sun is.
            for q in range(4 if up > -0.2 else 1):
                b, lift = dice(n, q, 5) * math.tau, 0.1 + 0.8 * dice(n, q, 6)
                s_ = size * 1.1 * math.cos(lift)
                d = (math.sin(b) * math.cos(lift), math.sin(lift) + 0.2, math.cos(b) * math.cos(lift))
                flower(petals, px + s_ * math.sin(b), py + size * 0.68 * math.sin(lift) - 0.1, pz + s_ * math.cos(b), 0.34 + 0.24 * dice(n, q, 7), ("blossomLight", "blossom", "porcelain", "blossomLight")[(n + q) % 4], d)
            # Sprays that stand out of it, so that the crown ends in leaves and not in lumps.
            for q in range(3 if k % 2 else 2):
                b, lift = a + (q - 1) * 0.9, 0.5 * (dice(n, q, 8) - 0.3)
                far = size * 1.12
                m.rock(size * (0.3 + 0.16 * dice(n, q, 9)), 0.26, 0).scale(1.2, 0.7, 1.2).at(px + far * math.sin(b), py - size * 0.2 + lift * size, pz + far * math.cos(b)).paint((sunny if up > -0.1 else greens)[(n + q) % 4]).use("leaves")
            n += 1
    petals.put(m, "leaves")
    m.stands(6.4, 6.4, -8, -9)
