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
    points = spots_on(line, closed)
    ways = outward(points, closed, body)
    colours = {}
    foot_at = foot if callable(foot) else (lambda x, z: foot)
    grid = []
    for (x, z), (nx, nz) in zip(points, ways):
        low = foot_at(x, z)
        n = rows or max(2, round((top - LEVEL["lee"]) / 3.1))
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
            draw = dice(mx, mz, k + 9)
            # Beds of stone one over another, and here and there a block that is not like its bed.
            colour = ("rockDark", "rock", "rockLight", "rock", "rockDark", "rock")[(k + (dice(math.floor(mx / 9), math.floor(mz / 9)) > 0.5)) % 6] if draw > 0.34 else ROCKS[int(draw * 17) % 6]
            if k == 0:
                colour = lip
            elif wet and y < 1.4:
                colour = "fenStoneWet" if draw < 0.4 else "rockDark"
            elif lip == SNOW and slopes > 0.42 and k < 3 and dice(math.floor((mx + mz) / 5), k, 4) < 0.62:
                colour = SHADE
            for tri in ((q[0], q[1], q[2]), (q[0], q[2], q[3])):
                colours.setdefault(colour, []).append(tri)
    mesh_of(m, colours)


def peak(m, x, z, across, high, foot, seed, snow=30.0, sides=10):
    """A peak: ridges that run up to a point a little out of the middle, with snow above a line that is not straight."""
    turn = dice(seed, 3) * math.tau
    rings, n = [], max(4, round((high - foot) / 5))
    lean = ((dice(seed, 1) - 0.5) * across * 0.5, (dice(seed, 2) - 0.5) * across * 0.5)
    for k in range(n):
        t = k / n
        ring = []
        for i in range(sides):
            a = turn + i / sides * math.tau
            # Spurs run down from the top, each of its own length, with a couloir between every two.
            ridge = 1.22 + 0.3 * dice(seed, i, 7) if i % 2 else 0.7
            step = 0.07 * (k % 2) * (1 - t)
            r = across * ((1 - t) ** 1.22 + step) * (1 + (ridge - 1) * min(1, 0.55 + t)) * (0.9 + 0.2 * dice(seed + i, k))
            ring.append((x + lean[0] * t + r * math.sin(a), foot + (high - foot) * t + ((dice(seed + i, k, 5) - 0.5) * 2.4 + (1.3 if i % 2 else -1.0)) * (k > 0), z + lean[1] * t + r * math.cos(a)))
        rings.append(ring)
    tip = (x + lean[0], high, z + lean[1])
    colours = {}
    for k in range(n):
        for i in range(sides):
            j = (i + 1) % sides
            a, b = rings[k][i], rings[k][j]
            if k + 1 < n:
                c, d = rings[k + 1][j], rings[k + 1][i]
                tris = ((a, b, c), (a, c, d))
            else:
                tris = ((a, b, tip),)
            for s, tri in enumerate(tris):
                y = sum(p[1] for p in tri) / 3
                draw = dice(seed + i, k, s + 2)
                # It lies longest where the sun does not come, and the ridges are blown bare.
                line = snow + (draw - 0.5) * 12 + (7 if (i + s) % 2 else -5)
                mid = (sum(p[0] for p in tri) / 3 - x, sum(p[2] for p in tri) / 3 - z)
                colour = (SHADE if mid[0] < mid[1] * 0.3 and draw < 0.7 else SNOW) if y > line else ROCKS[int(draw * len(ROCKS))]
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
    floor(m, outline(SHAPE["clouds"]["west"]), CLOUD - 0.12).paint("cloudBlue")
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
    for x in (-32.9, -27.1):
        m.box(1.1, CROWN - BRINK - 1.0, 3.2).at(x, BRINK - 0.1, -14.5).paint("rockDark")
    m.box(7.4, 1.3, 3.6).at(-30, CROWN - 1.45, -14.6).paint("rock")
    m.box(6.4, 0.12, 3.4).at(-30, CROWN - 0.15, -14.6).paint(SNOW)
    m.box(2.6, 0.1, 3.7).at(-30, CROWN - 0.1, -14.6).paint("fenStoneWet")
    flat(m, [(-32.4, -16.02 + 0.0), (-32.4, -15.96), (-27.6, -15.96), (-27.6, -16.02)], BRINK + 0.02).paint("rockDark")


def crown_foot(x, z):
    if z > -20 and x < 14 or x < -52 and z > -47:
        return BRINK - 0.2
    return -1.8 if x > 14 and z > -52 else CLOUD - 3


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
    crown_cliff(m, (-60, -80, 22, -17.4))
    for x, z, across, high, seed in SHAPE["peaks"]:
        if -54 < x < 20 and z > -73:
            peak(m, x, z, across, high, CROWN - 0.6, seed)


@ground("north")
def north(m, v):
    """The clouds behind the mountain."""
    floor(m, outline(SHAPE["clouds"]["north"]), CLOUD - 0.12).paint("cloudBlue")
    for x, z, across, high, seed in SHAPE["peaks"]:
        if -54 < x < 20 and z <= -73:
            peak(m, x, z, across, high, CLOUD - 1, seed)


@ground("west")
def west(m, v):
    """The peak in the west, whose foot is in the clouds."""
    for x, z, across, high, seed in SHAPE["peaks"]:
        if box_has(SHAPE["boxes"]["west"], x, z):
            peak(m, x, z, across, high, CLOUD - 1, seed)


@ground("needle")
def needle(m, v):
    """The Needle: a peak that stands alone in the sea, and the ledge with the last shrine on it."""
    box = (40, -93, 93, 2)
    ledge, foot = CLOSED["needle"], CLOSED["needleFoot"]
    floor(m, ledge, CROWN).paint(SNOW)
    blotches(m, ledge, CROWN, ("rockLight", SHADE, "rock", "weedGrey"), 20, (0.9, 2.6))
    trails(m, "needle", CROWN + 0.03, ["arch"], "dawnAshLight", "rock")
    crag(m, ledge, ledge, CROWN, -1.8, box, 3.4, closed=True, wet=True)
    for x, z, across, high, seed in SHAPE["peaks"]:
        if x > 45:
            peak(m, x, z, across, high, -1.8 if x > 60 else 8, seed, sides=10)
    m.land(grow(foot, 1.0), -1.0, -3.0, 2.4).paint("fenStoneWet")
    m.land(grow(foot, 3.4), -2.4, -6, 4).paint("seabedDeep")


# --- The great arch ------------------------------------------------------------------------------


@model("highlorn-arch", "islet-highlorn-arch", sits="water")
def windgate(m, v):
    """The Windgate: one arch of living rock, thirty metres from peak to peak, which one walks over. Its middle is at x = 0."""
    count, half = 22, 15.4
    colours = {}
    rings = []
    for i in range(count + 1):
        x = -half + 2 * half * i / count
        t = abs(x) / 13.4
        under = 21.8 * (1 - t**2.4) ** 0.62 if t < 1 else -3.0
        under = max(-3.0, under - 0.9 * dice(i, 4))
        thick = CROWN - under
        w = 3.1 + 0.3 * (dice(i, 1) - 0.5)
        belly = w + 0.7 + min(2.6, thick * 0.1) * (0.8 + 0.4 * dice(i, 2))
        foot = max(1.8, w - 0.9) + (2.4 * max(0, thick - 12) / 17)
        mid = CROWN - max(1.7, thick * 0.42)
        side = lambda s: [(x, CROWN, s * w), (x, CROWN - 0.7, s * (w + 0.45)), (x, mid, s * belly * (0.94 + 0.12 * dice(i, s))), (x, under, s * foot)]
        rings.append(side(1) + side(-1)[::-1])
    for i in range(count):
        a, b = rings[i], rings[i + 1]
        for k in range(8):
            j = (k + 1) % 8
            draw = dice(i, k, 7)
            colour = ROCKS[int(draw * 6)]
            if k == 7:
                colour = SNOW if draw < 0.62 else "rockLight"
            elif k in (0, 6):
                colour = SNOW if draw < 0.7 else SHADE
            elif k == 3:
                colour = "rockDark" if draw < 0.6 else "fenStoneWet"
            for tri in ((a[k], a[j], b[j]), (a[k], b[j], b[k])):
                colours.setdefault(colour, []).append(tri)
    mesh_of(m, colours)
    # The springs come out of its side, under the snow, and drop all the way to the sea.
    for fall in SHAPE["falls"]:
        if fall["z"] != -30.2:
            continue
        x, wide = fall["x"] - SHAPE["arch"]["x"], fall["width"]
        m.box(wide + 0.5, 1.5, 1.2).at(x, CROWN - 2.3, 3.2).paint("rockDark")
        m.box(wide + 1.0, 0.45, 1.6).at(x, CROWN - 0.95, 3.35).paint(SHADE)
        for s in (-1, 1):
            m.box(0.5, 1.7, 1.5).turn(s * 8).at(x + s * (wide / 2 + 0.35), CROWN - 2.5, 3.3).paint("rockLight")
    for x in range(-13, 15, 2):
        for s in (-0.55, 0.55):
            ring = [(x - 0.8, s * 1.7 - 0.46), (x - 0.7, s * 1.7 + 0.44), (x + 0.8, s * 1.7 + 0.5), (x + 0.72, s * 1.7 - 0.4)]
            if m.rng.random() < 0.8:
                flat(m, ring, CROWN + 0.03).paint(m.pick(FLAGS))
    m.stands(30, 6.4)
