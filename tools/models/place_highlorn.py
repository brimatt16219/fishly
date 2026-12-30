"""
The ground of Highlorn (task 5.139), the windy heights: a grey mountain in five levels with a tarn
at the top, the great arch over to a peak that stands alone, and the sea of clouds against its
cliffs. Its outlines come from `shape_highlorn.py`, and what stands where is in
packages/content/src/places/highlorn. The houses, shrines and everything small are in
`place_highlorn_things.py`.
"""

import math

import bmesh

from big_ground import box_has
from big_shape import cut
from kit import Part, grow, model, to_blender
from near_kit import outline, shapes
from shape_highlorn import cloud_height
from place_frostspire import blotches, flat, inside
from place_old_daylight import floor
from place_swelter import smooth, way

SHAPE = shapes("highlorn")
LEVEL = SHAPE["levels"]
SNOW, SHADE = "snow", "snowShade"
ROCKS = ("rock", "rock", "rockDark", "rockLight", "rock", "rockDark")
CLOSED = {key: outline(SHAPE[key]) for key in ("crown", "needle", "needleFoot", "tarn")}


def ground(name):
    return model("isle-highlorn-" + name, "islet-highlorn-" + name, sits="water")


def dice(x, z, k=0):
    """A number from 0 to 1 that belongs to a spot, so that two parts agree where they meet."""
    n = math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453
    return n - math.floor(n)


def spots_on(line, closed, every=2.3):
    """A line with a spot about every so many metres, each with the way out of the ground (to the right of it)."""
    pairs = list(zip(line, line[1:] + line[:1])) if closed else list(zip(line, line[1:]))
    out = []
    for (ax, az), (bx, bz) in pairs:
        n = max(1, round(math.dist((ax, az), (bx, bz)) / every))
        out += [(ax + (bx - ax) * i / n, az + (bz - az) * i / n) for i in range(n)]
    if not closed:
        out.append(line[-1])
    return out


def outward(points, closed, body):
    """The way out at each spot of a line, by the ground it is the edge of."""
    count, out = len(points), []
    for i, (x, z) in enumerate(points):
        a = points[i - 1] if i or closed else points[0]
        b = points[(i + 1) % count] if i + 1 < count or closed else points[-1]
        long = math.dist(a, b) or 1
        nx, nz = -(b[1] - a[1]) / long, (b[0] - a[0]) / long
        if inside(body, x + nx * 0.3, z + nz * 0.3):
            nx, nz = -nx, -nz
        out.append((nx, nz))
    return out


#: The beds the whole mountain lies in, from the sea up, each so many metres thick.
BED = 4.3
BEDS = ("rockDark", "stormSlateLight", "rock", "stormSlateTop", "rock", "rockLight", "stormSlateTop", "rock", "stormSlateLight", "rockLight", "rock", "stormSlateTop", "rock", "rockLight", "stormSlateTop", "rock", "stormSlateLight", "rock")


def stone(x, y, z):
    """The grey of the bed of stone that a spot lies in. All of them dip a little towards the south."""
    return BEDS[max(0, min(len(BEDS) - 1, int((y + 2 + 0.05 * z - 0.03 * x + 3) // BED)))]


def mesh_of(m, colours):
    """Faces gathered by their colour, each colour one piece of the model."""
    for colour, faces in colours.items():
        bm = bmesh.new()
        for corners in faces:
            verts = [bm.verts.new(to_blender(*p)) for p in corners]
            bm.faces.new(verts)
        # As they are given: `_add` would turn loose faces about, each as it likes, and the page draws no backs.
        part = Part(m, bm)
        m.parts.append(part)
        part.paint(colour)


def crag(m, line, body, top, foot, box, flare=0.4, closed=False, lip=SNOW, rows=None, wet=False):
    """
    The face of a cliff under a line: ledges of grey rock, each a little out of true, with snow on the
    upper ones. `foot` is a height or gives one for a spot. `flare` is how far its foot stands out.
    """
    points = spots_on(line, closed, 3.6)
    ways = outward(points, closed, body)
    colours = {}
    foot_at = foot if callable(foot) else (lambda x, z: foot)
    grid = []
    for (x, z), (nx, nz) in zip(points, ways):
        low = foot_at(x, z)
        n = rows or max(2, round((top - LEVEL["lee"]) / 4.6))
        column = [(x, top, z)]
        reach = flare(x, z) if callable(flare) else flare
        for k in range(1, n + 1):
            t = k / n
            # Every second row juts out: ledges, not a slope.
            out = reach * (t * 0.8 + 0.3 * (k % 2) * (1 - t * 0.4)) + (dice(x, z, k) - 0.5) * min(0.9, reach * 0.8)
            y = top + (low - top) * t + (dice(z, x, k) - 0.5) * (0.9 if k < n else 0)
            column.append((x + nx * max(0.02, out), y, z + nz * max(0.02, out)))
        grid.append(column)
    count = len(points)
    for i in range(count if closed else count - 1):
        j = (i + 1) % count
        mx, mz = (points[i][0] + points[j][0]) / 2, (points[i][1] + points[j][1]) / 2
        if not box_has(box, mx - ways[i][0] * 0.05, mz - ways[i][1] * 0.05):
            continue
        a, b = grid[i], grid[j]
        for k in range(len(a) - 1):
            q = [a[k], b[k], b[k + 1], a[k + 1]]
            # Seen from outside.
            ux, uz = b[k][0] - a[k][0], b[k][2] - a[k][2]
            if ux * -ways[i][1] + uz * ways[i][0] < 0:
                q.reverse()
            y = (a[k][1] + a[k + 1][1]) / 2
            slopes = math.hypot(a[k + 1][0] - a[k][0], a[k + 1][2] - a[k][2])
            colour = stone(mx, y, mz)
            if k == 0:
                colour = lip
            elif wet and y < 2.2:
                colour = "rockDark"
            elif lip == SNOW and k == 1 and slopes > 0.42 and dice(math.floor((mx + mz) / 9), k, 4) < 0.5:
                colour = SHADE
            for tri in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
                colours.setdefault(colour, []).append(tri)
    mesh_of(m, colours)


def away(corners, x, z):
    """How far a spot is from an outline: over 0 outside it, under 0 in it."""
    least = 1e9
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        dx, dz = bx - ax, bz - az
        t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz or 1)))
        least = min(least, math.hypot(x - ax - dx * t, z - az - dz * t))
    return -least if inside(corners, x, z) else least


def mountain(m, crest, region, foot, kept, cell=3.7, snow=32.0):
    """
    A mountain of large faces. Its crest is a line with a height at every corner; from there it comes
    down to the edge of its region, and to whatever is kept free: outlines, each with its height. So its
    feet are as broad as there is room for. Spurs run down from the crest with gullies between them.
    """
    long = [0]
    for (ax, az, _), (bx, bz, _) in zip(crest, crest[1:]):
        long.append(long[-1] + math.hypot(bx - ax, bz - az))

    def height(x, z):
        far, top, run = 1e9, 0, 0
        for i, ((ax, az, ah), (bx, bz, bh)) in enumerate(zip(crest, crest[1:])):
            dx, dz = bx - ax, bz - az
            t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
            d = math.hypot(x - ax - dx * t, z - az - dz * t)
            if d < far:
                far, top, run = d, ah + (bh - ah) * t, long[i] + (long[i + 1] - long[i]) * t
        spur = math.cos(run * 0.62) + 0.6 * math.cos(run * 0.27 + 1)
        high = 99
        for corners, level, side in [(region, foot, -1), *[(c, y, 1) for c, y in kept]]:
            room = side * away(corners, x, z)
            if room <= 0:
                high = min(high, level - (4 if side < 0 else 1.2))
                continue
            # The crest itself is a few metres broad.
            share = room / (room + max(0, far - 1.8) * (1.12 - 0.3 * spur) + 1e-6)
            high = min(high, level + (top - level) * share ** 0.8)
        return high + (dice(round(x * 3), round(z * 3), 2) - 0.5) * 1.6 * min(1, far / 4), spur

    xs, zs = [p[0] for p in region], [p[1] for p in region]
    row = cell * 0.87
    cols, rows = int((max(xs) - min(xs)) / cell) + 4, int((max(zs) - min(zs)) / row) + 4
    spots = {}
    for j in range(rows):
        for i in range(cols):
            x = min(xs) - cell * 1.5 + cell * (i + 0.5 * (j % 2)) + (dice(i, j, 1) - 0.5) * cell * 0.45
            z = min(zs) - row * 1.5 + row * j + (dice(i, j, 2) - 0.5) * cell * 0.45
            spots[i, j] = (x, z)
    # The highest point of each is a corner of the net.
    for sx, sz, *_ in crest:
        spots[min(spots, key=lambda k: math.dist(spots[k], (sx, sz)))] = (sx, sz)
    heights = {k: height(x, z) for k, (x, z) in spots.items()}
    gully = {k: spur < -0.25 for k, (_, spur) in heights.items()}
    at = {k: (x, max(foot - 3, heights[k][0]), z) for k, (x, z) in spots.items()}
    for sx, sz, top in crest:
        k = min(spots, key=lambda k: math.dist(spots[k], (sx, sz)))
        at[k] = (sx, top, sz)
    colours = {}
    for j in range(rows - 1):
        for i in range(cols - 1):
            a, b, c, d = at[i, j], at[i + 1, j], at[i, j + 1], at[i + 1, j + 1]
            hollow = sum(gully[k] for k in ((i, j), (i + 1, j), (i, j + 1), (i + 1, j + 1))) > 2
            for tri in ((a, c, b), (b, c, d)) if j % 2 == 0 else ((a, c, d), (a, d, b)):
                if all(p[1] <= foot - 2.4 for p in tri):
                    continue
                u, w = [[q[k] - tri[0][k] for k in range(3)] for q in tri[1:]]
                nx, ny, nz = u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]
                long = math.sqrt(nx * nx + ny * ny + nz * nz) or 1
                x, y, z = (sum(p[k] for p in tri) / 3 for k in range(3))
                # Snow lies where it can: on whatever is not too steep, and more of it the higher.
                lies = ny / long > max(0.08, (0.24 if hollow else 0.4) - max(0, y - snow) * 0.016)
                colour = (SNOW if nx + nz > -0.25 * long else SHADE) if y > snow - 5 and lies else "rockDark" if y < 2 else stone(x, y, z)
                colours.setdefault(colour, []).append(tri)
    mesh_of(m, colours)


#: What of each level a part draws: a little over its own box where an edge of the ground winds across that.
DRAWN = {
    ("village", "village"): [(-60, 2, 28, 34)],
    ("brink", "brink"): [(-93, -50, -54, 8), (-93, 8, -50, 31)],
    ("step", "brink"): [(-54, -18, 28, 8)],
    ("step", "village"): [(8, -2, 28, 2)],
    ("step", "crown"): [(-60, -16, 28, 2)],
    ("crown", "crown"): [(-60, -80, 28, -16)],
}


def pieces(part, kind):
    return [piece for box in DRAWN[part, kind] if (piece := cut(pieces_all(kind), box))]


def trails(m, part, y, only, colour, edge, wide=1.45):
    """The ways of one level, as far as they run through a part: trodden stone, set a little in."""
    box = SHAPE["boxes"][part]
    for key in only:
        run = []
        for spot in [*smooth([tuple(p) for p in SHAPE["ways"][key]], 2.2), None]:
            if spot is not None and box_has(box, *spot, -0.6):
                run.append(spot)
                continue
            if len(run) > 1:
                way(m, run, wide, y, colour, edge)
            run = []


def flags(m, part, key, y, colours, wide=1.0, share=0.75):
    """Flat stones laid along a way."""
    box = SHAPE["boxes"][part]
    points = smooth([tuple(p) for p in SHAPE["ways"][key]], 1.25)
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        x, z = (ax + bx) / 2, (az + bz) / 2
        if not box_has(box, x, z, 0.8) or m.rng.random() > share:
            continue
        a = math.atan2(bx - ax, bz - az)
        for s in (-0.52, 0.52):
            w, d, off = wide * m.between(0.36, 0.48), m.between(0.36, 0.52), m.between(-0.14, 0.14)
            ring = [(-w, -d), (-w * 0.8, d), (w, d * 0.9), (w * 0.9, -d * 0.8)]
            flat(m, [(x + (u + s * wide + off) * math.cos(a) + v * math.sin(a), z - (u + s * wide + off) * math.sin(a) + v * math.cos(a)) for u, v in ring], y).paint(m.pick(colours))


def water_bed(m, corners, y, deep=0.7):
    """What a stream or a tarn lies in: dark stone below the water, and a rim of wet stone."""
    floor(m, corners, y - deep).paint("rockDark")
    count = len(corners)
    faces = []
    for i in range(count):
        (ax, az), (bx, bz) = corners[i], corners[(i + 1) % count]
        faces += [((ax, y, az), (bx, y, bz), (bx, y - deep, bz)), ((ax, y, az), (bx, y - deep, bz), (ax, y - deep, az))]
        faces += [tuple(reversed(face)) for face in faces[-2:]]
    mesh_of(m, {"fenStoneWet": faces})


STREAMS = {key: outline(corners) for key, corners in SHAPE["streams"].items()}
CLOUD = LEVEL["cloud"]
VILLAGE, BRINK, CROWN, LEE = LEVEL["village"], LEVEL["brink"], LEVEL["crown"], LEVEL["lee"]
NEEDLE = LEVEL["needle"]
FLAGS = ("rockLight", "ashLight", "ivoryCool", "dawnAsh")


@ground("lee")
def lee(m, v):
    """The shore where one lands: grey shingle under the cliff."""
    box = (-20, 24, 28, 93)
    whole = outline(SHAPE["lee"])
    floor(m, whole, LEE).paint("dawnAsh")
    crag(m, whole, whole, LEE, -1.4, (-20, 24, 28, 93), 1.6, lip="ashLight", rows=2, wet=True)
    m.land(grow(whole, 1.6), -0.9, -2.2, 2.2).paint("fenStoneWet")
    m.land(grow(whole, 3.6), -2.0, -5.5, 4).paint("seabedDeep")
    inner = grow(whole, -1.0)
    blotches(m, inner, LEE, ("ashLight", "dawnAshDark", "ivoryCool"), 26, (0.9, 2.6))
    trails(m, "lee", LEE + 0.03, ["landing"], "dawnAshLight", "dawnAshDark")


def terrace(m, part, kind, y, base, patches, count, holes=(), only=(), trail=(), sizes=(1.0, 3.6)):
    for land in pieces(part, kind):
        floor(m, land, y).paint(base)
        blotches(m, land, y, patches, count, sizes, avoid=list(holes))
    if only:
        trails(m, part, y + 0.03, only, *trail)


def channel(m, part, key, y):
    """A stream in its bed, sunk where the ground is open and else a dark band with the water over it."""
    corners = STREAMS[key]
    lip = grow(corners, 0.34)
    m.land(lip, y + 0.1, y - 0.3, 0.1).paint("rockDark")
    m.land(corners, y + 0.12, y - 0.2, 0).paint("fenStoneWet")


@ground("village")
def village(m, v):
    """The ledge of Stillsteps: thin mountain grass between grey stone."""
    box = SHAPE["boxes"]["village"]
    terrace(m, "village", "village", VILLAGE, "weedGrey", ("stormMoss", "stormMossLight", "rock", "stormMoss", "ruinStone"), 64, only=["village", "lane", "gates"], trail=("dawnAsh", "fenStone"))
    edge = outline(SHAPE["village"])
    crag(m, edge, pieces_all("village"), VILLAGE, lambda x, z: -1.6 if not (-15.5 < x < 14.8 and z > 26) else LEE - 0.2, (box[0] - 2, box[1] - 3, box[2], 40), lambda x, z: 0.35 if (-15.5 < x < 14.8 and z > 26) else 1.9, lip="weedGrey", wet=True)
    channel(m, "village", "village", VILLAGE)
    for key in ("village", "lane"):
        flags(m, "village", key, VILLAGE + 0.06, FLAGS)


def pieces_all(kind):
    """The whole ground of a level, whichever parts it lies in."""
    if kind == "crown":
        return CLOSED["crown"]
    if kind == "brink":
        return outline(SHAPE["brinkGround"])
    return [*outline(SHAPE["village"]), (-52, 0)]


def brink_foot(x, z):
    """Where the cliff of the Cloudbrink ends: on the village, or in the cloud, or in the sea."""
    if x > -55.5 and z > -0.5 and x < 12.5:
        return VILLAGE - 0.2
    return -1.6 if x > 0 else CLOUD - 3


@ground("brink")
def brink(m, v):
    """The Cloudbrink, a long ledge over the clouds."""
    box = SHAPE["boxes"]["brink"]
    terrace(m, "brink", "brink", BRINK, "rockLight", ("weedGrey", "rock", SNOW, "fenStone", SHADE), 44, only=["brink", "step"], trail=("dawnAsh", "rockDark"))
    crag(m, outline(SHAPE["brink"]), pieces_all("brink"), BRINK, brink_foot, (-93, -50, -50, 31), lambda x, z: 0.35 if x > -55.4 else 1.0)
    flags(m, "brink", "brink", BRINK + 0.06, FLAGS)
    clouds(m, "west")
    village_side = [p for p in outline(SHAPE["village"])]
    crag(m, village_side, pieces_all("village"), VILLAGE, -1.6, box, 1.4, lip="weedGrey", wet=True)


@ground("step")
def step(m, v):
    """The ledge before the cave, under the Crown."""
    box = SHAPE["boxes"]["step"]
    terrace(m, "step", "brink", BRINK, "rockLight", ("weedGrey", "rock", SNOW, "fenStone", "rock"), 40, only=["step", "cave", "village"], trail=("dawnAsh", "rockDark"))
    crag(m, outline(SHAPE["brink"]), pieces_all("brink"), BRINK, brink_foot, (-50, -14.6, box[2], 8), lambda x, z: 0.35 if x < 12 and z > -1 else 2.0)
    for land in pieces("step", "village"):
        floor(m, land, VILLAGE).paint("weedGrey")
    channel(m, "step", "brink", BRINK)
    flags(m, "step", "step", BRINK + 0.06, FLAGS)
    terrace(m, "step", "crown", CROWN, SNOW, (SHADE, "rockLight", SHADE), 20, only=["crown"], trail=("dawnAshLight", "rock"))
    crown_cliff(m, (-56, -17.4, 28, 2))
    # The mouth of the cave, behind the water: the rock hangs over it, and the stream runs out to its lip.
    for x in (-34.7, -25.3):
        m.box(1.1, CROWN - BRINK - 1.0, 3.2).at(x, BRINK - 0.1, -14.5).paint("rockDark")
    m.box(11.0, 1.3, 3.6).at(-30, CROWN - 1.45, -14.6).paint("rock")
    m.box(10.0, 0.12, 3.4).at(-30, CROWN - 0.15, -14.6).paint(SNOW)
    m.box(2.6, 0.1, 3.7).at(-30, CROWN - 0.1, -14.6).paint("fenStoneWet")
    # An arch of old stones round it, and dark within.
    m.box(2.6, 2.7, 0.24).at(-30, BRINK, -15.95).paint("voidBlack")
    m.box(1.7, 0.5, 0.24).at(-30, BRINK + 2.7, -15.95).paint("voidBlack")
    for s in (-1, 1):
        for i in range(4):
            m.box(0.66 - 0.05 * (i % 2), 0.68, 0.6).at(-30 + s * 1.62, BRINK + i * 0.68, -15.8).paint(("ruinStone", "ruinTop")[(i + (s > 0)) % 2])
        m.box(0.8, 0.6, 0.6).tilt(z=s * 34).at(-30 + s * 1.2, BRINK + 2.7, -15.8).paint("ruinTop")
    m.box(1.3, 0.56, 0.66).at(-30, BRINK + 3.18, -15.78).paint("ruinStone")


def crown_foot(x, z):
    if z > -20 and x < 14 or x < -52 and z > -47:
        return BRINK - 0.2
    return -1.8 if x > -40 else CLOUD - 3


def crown_cliff(m, box):
    crag(m, CLOSED["crown"], CLOSED["crown"], CROWN, crown_foot, box, lambda x, z: 0.35 if crown_foot(x, z) > 16 else 1.6, closed=True, wet=True)


@ground("crown")
def crown(m, v):
    """The bowl at the top: snow, bare rock and a tarn as dark as slate."""
    box = SHAPE["boxes"]["crown"]
    tarn = CLOSED["tarn"]
    for land in pieces("crown", "crown"):
        floor(m, land, CROWN, [tarn]).paint(SNOW)
        blotches(m, land, CROWN, ("rockLight", SHADE, "rock", SHADE, "weedGrey"), 66, (1.0, 3.6), avoid=[tarn, STREAMS["crown"]])
    water_bed(m, tarn, CROWN, 2.4)
    channel(m, "crown", "crown", CROWN)
    trails(m, "crown", CROWN + 0.03, ["crown", "upbeat", "arch"], "dawnAshLight", "rock")
    flags(m, "crown", "crown", CROWN + 0.06, FLAGS)
    crown_cliff(m, (-60, -48, 22, -17.4))
    sheltered = [(-57, -6), (-57, -42), (-49, -48), (-43, -42), (-43, -22), (6, -22), (8, -42), (12, -45), (18, -41), (19, -8)]
    mountain(m, SHAPE["crests"]["massif"], [tuple(p) for p in MASSIF], -1.8, [(grow(tarn, 0.7), LEVEL["tarn"]), (sheltered, CROWN)], 4.0)


MASSIF = [(-60, -45), (-62, -56), (-57, -68), (-47, -77), (-33, -84), (-20, -87.8), (-8, -87), (1, -80), (7, -73), (12, -62), (15, -52), (4, -46), (-44, -46)]


def clouds(m, key):
    """What the heads of the clouds lie on: level under the cliff, and sloping off to the sea."""
    corners = [tuple(p) for p in SHAPE["clouds"][key]]
    # A little under the rock it lies against.
    wide = grow(corners, 0.8)
    xs, zs = [p[0] for p in wide], [p[1] for p in wide]
    cell, colours = 3.0, {}
    at = lambda i, j: (min(xs) + cell * i, min(zs) + cell * j)
    top = lambda x, z: (x, cloud_height(x, z) - 0.35, z)
    for i in range(int((max(xs) - min(xs)) / cell) + 1):
        for j in range(int((max(zs) - min(zs)) / cell) + 1):
            if not inside(wide, *at(i + 0.5, j + 0.5)):
                continue
            a, b, c, d = (top(*at(i + u, j + w)) for u, w in ((0, 0), (0, 1), (1, 1), (1, 0)))
            y = (a[1] + c[1]) / 2
            colours.setdefault("cloudWhite" if (i + j) % 3 == 0 and y > 1 else "cloudBlue", []).extend([(a, b, c), (a, c, d)])
    mesh_of(m, colours)


@ground("west")
def west(m, v):
    """The clouds north of the Cloudbrink, against the back of the mountain."""
    clouds(m, "north")


@ground("arch")
def shoulder(m, v):
    """What the great arch springs from on the side of the mountain: a buttress that comes up out of the sea."""
    stair = SHAPE["archStair"]
    x, z, half = stair["x"], stair["z"], stair["half"] + 0.7
    step = lambda a, b, y: ([(a, z - half), (b, z - half), (b, z + half), (a, z + half)], y)
    kept = [step(x - 12.5, x - 8, CROWN), step(x - 8, x - 4, CROWN + 2.4), step(x - 4, x, CROWN + 5), ([(x, z - 3.2), (29, -37.4), (33, -37), (38, -33), (32, -28), (x, z + 3.2)], NEEDLE + 0.4)]
    kept.append(([(8, -14), (18.4, -14), (18.4, -42), (8, -46)], CROWN))
    region = [tuple(p) for p in SHAPE["shoulder"]] + [(14, -50), (13, -20)]
    mountain(m, SHAPE["crests"]["shoulder"], region, -1.8, kept, 3.4, 36)
    # Level rock at the head of the stair, where the way turns on to the arch.
    level = [tuple(p) for p in SHAPE["archLanding"]]
    m.land(level, NEEDLE - 0.1, NEEDLE - 3.0, 1.0).paint("rock")
    m.land(level, NEEDLE + 0.02, NEEDLE - 0.12, 0.05).paint("rockLight")
    m.land([(28.2, -30.2), (31.2, -30), (32.2, -31), (30.4, -30.9)], NEEDLE + 0.05, NEEDLE, 0.02).paint(SNOW)
    m.land(grow([tuple(p) for p in SHAPE["shoulder"]], 1.0), -1.0, -3.0, 2.4).paint("fenStoneWet")


@ground("needle")
def needle(m, v):
    """The Needle: a peak that stands alone in the sea, and the ledge with the last shrine on it."""
    ledge, foot = CLOSED["needle"], CLOSED["needleFoot"]
    floor(m, ledge, NEEDLE).paint(SNOW)
    blotches(m, ledge, NEEDLE, ("rockLight", SHADE, "rock", "weedGrey"), 16, (0.8, 2.0))
    trails(m, "needle", NEEDLE + 0.03, ["crest"], "dawnAshLight", "rock")
    mountain(m, SHAPE["crests"]["needle"], foot, -1.8, [(ledge, NEEDLE - 0.1)], 3.3, 40)
    crag(m, ledge, ledge, NEEDLE, -1.8, (40, -93, 93, 2), 3.0, closed=True, wet=True)
    rim = grow(ledge, 0.5)
    m.land(rim, NEEDLE - 0.04, NEEDLE - 2.6, 0.9).paint(SHADE)
    m.land(grow(foot, 1.0), -1.0, -3.0, 2.4).paint("fenStoneWet")
    m.land(grow(foot, 3.4), -2.4, -6, 4).paint("seabedDeep")


# --- The great arch ------------------------------------------------------------------------------


def between(table, t):
    """What a table of (share, value, ...) gives at a share."""
    for lower, upper in zip(table, table[1:]):
        if t <= upper[0]:
            k = (t - lower[0]) / (upper[0] - lower[0])
            return [a + (b - a) * k for a, b in zip(lower[1:], upper[1:])]
    return list(table[-1][1:])


@model("highlorn-arch", "islet-highlorn-arch", sits="water")
def windgate(m, v):
    """
    The Windgate: one arch of living rock that springs from peak to peak, thick at its feet, with steps
    over its crest. It runs along x, with its middle at x = 0.
    """
    arch = SHAPE["arch"]
    half, high, under = arch["half"], arch["high"], arch["under"]
    crest = lambda x: high - (high - NEEDLE) * min(1.1, abs(x) / half) ** 1.7
    # From a foot to the middle: the inner line, the outer line, and how thick it is there.
    inner = [(0, 12.9, -3.2), (0.2, 12.9, 9), (0.36, 12.2, 18), (0.52, 10.6, 24.6), (0.68, 7.8, 29.3), (0.84, 4.1, 32.4), (1, 0, under)]
    outer = [(0, 26.4, -3.2), (0.16, 23.4, 14), (0.3, 19.6, 27), (0.4, half + 0.9, NEEDLE - 0.3), (0.42, half, NEEDLE), (1, 0, high)]
    thick = [(0, 11.4), (0.16, 9.2), (0.36, 6.4), (0.6, 4.2), (1, 3.3)]
    steps = 17
    rings = []
    for i in range(-steps, steps + 1):
        t, s = 1 - abs(i) / steps, 1 if i > 0 else -1
        (ix, iy), (ox, oy), (w,) = between(inner, t), between(outer, t), between(thick, t)
        if t > 0.42:
            oy = crest(ox)
        w *= 0.94 + 0.12 * dice(i, 3)
        ring = []
        # From the crest down the one side, under it, and up the other. Over the crest it is even, to walk on.
        for share, out in ((0, 0.86), (0.1, 1.0), (0.38, 1.1), (0.7, 1.0), (1, 0.7)):
            wide = max(2.9, w * out) if share == 0 else w * out * (0.93 + 0.14 * dice(i, share * 10, 1))
            k = share + (0 if share in (0, 1) else (dice(i, share * 10, 2) - 0.5) * 0.1)
            ring.append((s * (ox + (ix - ox) * k), oy + (iy - oy) * k - (0.55 if share == 0.1 else 0), wide))
        rings.append([(x, y, z) for x, y, z in ring] + [(x, y, -z * (0.92 + 0.16 * dice(i, k, 6) if 0 < k < 4 else 1)) for k, (x, y, z) in reversed(list(enumerate(ring)))])
    count = len(rings[0])
    colours = {}
    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        for k in range(count):
            j = (k + 1) % count
            y = (a[k][1] + a[j][1] + b[k][1] + b[j][1]) / 4
            x = (a[k][0] + b[j][0]) / 2
            if k == count - 1:
                colour = "rockLight"
            elif k in (0, count - 2):
                colour = SNOW if y > 20 else stone(40 + x * 0.7, y, -40 - x * 0.7)
            elif k == count // 2 - 1:
                colour = "rockDark"
            else:
                colour = "rockDark" if y < 2 else stone(40 + x * 0.7, y, -40 - x * 0.7)
            for tri in ((a[k], a[j], b[j]), (a[k], b[j], b[k])):
                colours.setdefault(colour, []).append(tri)
    mesh_of(m, colours)
    # Steps over the crest, worn in the middle, with snow blown against both sides of the way.
    n = 28
    for i in range(n):
        x = -half + 2 * half * (i + 0.5) / n
        m.box(2 * half / n * 0.96, 0.5, 4.3 + 0.3 * dice(i, 8)).at(x, crest(x) - 0.4, 0).paint(("rockLight", "dawnAshLight", "rockLight", "stormSlateTop", "rockLight")[(i * 3) % 5])
    for i in range(12):
        x = -half + 2 * half * (i + 0.5) / 12
        for s in (-1, 1):
            if dice(i, s, 3) < 0.7:
                m.rock(0.5 + 0.35 * dice(i, s, 4), 0.24).at(x + 0.9 * s, crest(x) + 0.05, s * 2.85).paint((SNOW, "rock", SHADE)[(i + (s > 0)) % 3])
    m.stands(2 * half + 5, 2 * arch["wide"])
