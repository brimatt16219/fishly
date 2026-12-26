"""
The ground of Old Daylight (task 5.69.1): an island round the last light of the
old world, in seven parts. As far as the light reaches on the best of nights the
ground is alive, and past that it is ash. The line itself moves by the hour and is
drawn by the page, which greys whatever lies outside it; what is painted here is
how things look in the light.

Its outlines are in packages/content/src/places/oldDaylight.json, and what stands
where in the folder `oldDaylight` beside it. The water of the lake, the tar and the
hollows is the page's too: here are only their beds.
"""

import math

import bmesh
from kit import grow, model, to_blender
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
from near_kit import outline, sea_floor, shapes
from place_frostspire import blotches, flat, fronts, inside, patch
from place_swelter import smooth

SHAPE = shapes("oldDaylight")
Y = SHAPE["levels"]
LIGHT = SHAPE["light"]
GROUP = "islet-old-daylight"
POOLS = {name: outline(corners) for name, corners in SHAPE["pools"].items()}
HOLLOWS = [outline(corners) for corners in SHAPE["hollows"]]
LAKE = outline(SHAPE["lake"])


def out_of(x, z):
    """How far a spot lies from the middle of the light, as its line is measured."""
    return math.hypot((x - LIGHT["x"]) * LIGHT["across"], z - LIGHT["z"])


def is_alive(x, z, more=0.0):
    return out_of(x, z) <= LIGHT["full"] + more


def ground(name):
    return model("isle-old-daylight-" + name, GROUP + "-" + name.split("-")[0], sits="water")


# --- Ground with holes in it ----------------------------------------------------


def floor(m, edge, y, holes=()):
    """One flat sheet over an outline, with holes left open in it."""
    loops = [list(edge), *[list(hole) for hole in holes]]
    corners = [corner for loop in loops for corner in loop]
    bm = bmesh.new()
    verts = [bm.verts.new(to_blender(x, y, z)) for x, z in corners]
    for tri in tessellate_polygon([[Vector((x, z, 0)) for x, z in loop] for loop in loops]):
        if len(set(tri)) == 3:
            try:
                bm.faces.new([verts[i] for i in tri])
            except ValueError:
                pass
    part = m._add(bm)
    bm.normal_update()
    down = [face for face in bm.faces if face.normal.z < 0]
    if down:
        bmesh.ops.reverse_faces(bm, faces=down)
    return part


def rim(m, corners, top, foot, lean=0.0, inward=False):
    """The side of an outline, from its top down: of land outward, of a hole inward."""
    below = grow(corners, -lean if inward else lean) if lean else corners
    bm = bmesh.new()
    a = [bm.verts.new(to_blender(x, top, z)) for x, z in corners]
    b = [bm.verts.new(to_blender(x, foot, z)) for x, z in below]
    count = len(corners)
    middle = to_blender(sum(p[0] for p in corners) / count, 0, sum(p[1] for p in corners) / count)
    for i in range(count):
        j = (i + 1) % count
        face = bm.faces.new((a[i], a[j], b[j], b[i]))
        face.normal_update()
        out = face.calc_center_median() - middle
        if (face.normal.x * out.x + face.normal.y * out.y < 0) != inward:
            face.normal_flip()
    return m._add(bm)


def clipped(edge, radius):
    """What of an outline lies within the light at a radius: the outline cut by a ring of straight pieces."""
    count = 48
    ring = [
        (LIGHT["x"] + math.cos(i / count * math.tau) * radius / LIGHT["across"], LIGHT["z"] + math.sin(i / count * math.tau) * radius)
        for i in range(count)
    ]
    out = list(edge)
    for (ax, az), (bx, bz) in zip(ring, ring[1:] + ring[:1]):
        side = lambda p: (bx - ax) * (p[1] - az) - (bz - az) * (p[0] - ax)
        kept = []
        for p, q in zip(out, out[1:] + out[:1]):
            sp, sq = side(p), side(q)
            if sp >= 0:
                kept.append(p)
            if (sp >= 0) != (sq >= 0):
                t = sp / (sp - sq)
                kept.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
        out = kept
        if not out:
            return []
    neat = [p for i, p in enumerate(out) if math.dist(p, out[i - 1]) > 0.05]
    return neat


def bitten(edge, hole):
    """An outline without what a hole takes out of its edge: along the hole's own side instead."""
    fine = []
    for (ax, az), (bx, bz) in zip(edge, edge[1:] + edge[:1]):
        steps = max(1, round(math.hypot(bx - ax, bz - az) / 0.3)) if math.dist((ax, az), hole[0]) < 40 else 1
        fine += [(ax + (bx - ax) * i / steps, az + (bz - az) * i / steps) for i in range(steps)]
    first = next(i for i, p in enumerate(fine) if inside(hole, *p) and not inside(hole, *fine[i - 1]))
    fine = fine[first:] + fine[:first]
    kept = [p for p in fine if not inside(hole, *p)]
    within = [inside(edge, *p) for p in hole]
    start = next(i for i in range(len(hole)) if within[i] and not within[i - 1])
    along = []
    for i in range(len(hole)):
        p = hole[(start + i) % len(hole)]
        if not inside(edge, *p):
            break
        along.append(p)
    if math.dist(kept[-1], along[0]) > math.dist(kept[-1], along[-1]):
        along.reverse()
    return kept + along


ASH = ("dawnAsh", ("dawnAshDark", "dawnAshLight", "ashLight"))


def region(m, x, z, across, deep, colour, holes=(), land=(), up=0.013):
    """Ground of another colour with an uneven edge, which stays within a part, so that no seam between two parts is seen."""
    edge = []
    for i in range(26):
        a = i / 26 * math.tau
        k = m.between(0.88, 1.1)
        while k > 0.1 and not inside(grow(land, -0.5), x + math.cos(a) * across * k, z + math.sin(a) * deep * k):
            k -= 0.04
        edge.append((x + math.cos(a) * across * k, z + math.sin(a) * deep * k))
    cut = [hole for hole in holes if all(inside(edge, *p) for p in hole)]
    floor(m, edge, Y["ground"] + up, cut).paint(colour)
    return edge


def part(m, name, alive, spots, holes=(), many=60, sizes=(1.2, 4.0), bed="dawnTrunk", reach=LIGHT["full"]):
    """One part of the island: its beach, ash all over, and what is alive laid over that as far as the light goes."""
    sand, land = outline(SHAPE["sand"][name]), outline(SHAPE["land"][name])
    if len(sand) > 4:
        floor(m, sand, Y["sand"], [grow(land, -0.6)]).paint("ashLight")
        rim(m, sand, Y["sand"], -1.1).paint("ashLight")
        sea_floor(m, sand, near=2.0, far=5.0, shallow="blackSandLight", deep="stormSlateDeep")
    y = Y["ground"]
    floor(m, land, y, holes).paint(ASH[0])
    rim(m, land, y, -0.3, 0.5).paint(ASH[1][0])
    lit = clipped(land, reach)
    if len(lit) > 2:
        near = [hole for hole in holes if all(inside(lit, *p) for p in hole)]
        cut = [hole for hole in holes if hole not in near and any(inside(lit, *p) for p in hole)]
        for hole in cut:
            lit = bitten(lit, hole)
        floor(m, lit, y + 0.012, near).paint(alive)
        blotches(m, lit, y + 0.014, spots, many, sizes, avoid=holes)
    grey = 0
    xs, zs = [p[0] for p in land], [p[1] for p in land]
    for _ in range(many * 6):
        x, z, size = m.between(min(xs), max(xs)), m.between(min(zs), max(zs)), m.between(1.2, 3.6)
        about = [(x + a * size * 1.3, z + b * size * 1.3) for a, b in ((1, 0), (0, 1), (-1, 0), (0, -1), (0, 0))]
        if grey >= many * 0.6 or is_alive(x, z, size + 1) or not all(inside(land, *p) for p in about):
            continue
        if any(inside(hole, *p) for hole in holes for p in about):
            continue
        patch(m, x, z, size, size * m.between(0.45, 0.8), y + 0.004 + grey % 3 * 0.005, ASH[1][grey % 3], m.between(0, 180), 7)
        grey += 1
    for hole in holes:
        rim(m, hole, y + 0.012, y - 0.9, 0.35, inward=True).paint(bed)
    return land


def trail(m, points, wide, y, lit=("boneOldDark", "peat"), grey=("dawnAshLight", "dawnAshDark")):
    """A way trodden by few feet and very large ones: broad, uneven, and darker at its edge."""
    points = smooth([tuple(p) for p in points], 3.2)
    left, right = [], []
    for i, (x, z) in enumerate(points):
        ax, az = points[max(0, i - 1)]
        bx, bz = points[min(len(points) - 1, i + 1)]
        long = math.hypot(bx - ax, bz - az) or 1
        nx, nz = -(bz - az) / long, (bx - ax) / long
        w = wide * m.between(0.84, 1.14)
        left.append((x + nx * w, z + nz * w))
        right.append((x - nx * w, z - nz * w))
    for i in range(len(points) - 1):
        inner, edge = lit if is_alive(*points[i]) else grey
        wider = lambda p, q, k=1.1: (q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k)
        a, b, c, d = left[i], left[i + 1], right[i + 1], right[i]
        flat(m, [wider(a, d), wider(b, c), wider(c, b), wider(d, a)], y + 0.036).paint(edge)
        flat(m, [a, b, c, d], y + 0.05).paint(inner)
    return points


def prints(m, points, y, lit="dawnTrunk", grey="dawnAshDark", every=3.1, size=1.0):
    """The feet that made it: three toes and a heel, left and right of the middle."""
    gone, side = 0.0, 1
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        long = math.hypot(bx - ax, bz - az)
        gone += long
        if gone < every or long < 0.01:
            continue
        gone, side = 0.0, -side
        fx, fz = (bx - ax) / long, (bz - az) / long
        at = lambda u, v: (bx + fx * v * size - fz * (u + side * 0.8) * size, bz + fz * v * size + fx * (u + side * 0.8) * size)
        colour = lit if is_alive(bx, bz) else grey
        flat(m, [at(-0.36, -0.4), at(0.36, -0.4), at(0.44, 0.1), at(-0.44, 0.1)], y + 0.064).paint(colour)
        for u in (-0.36, 0, 0.36):
            flat(m, [at(u * 1.1 - 0.12, 0.16), at(u * 1.1 + 0.12, 0.16), at(u * 1.5, 0.66 - abs(u) * 0.5)], y + 0.064).paint(colour)


def ways(m, name, wide=1.5, feet=True):
    for points in SHAPE["ways"][name]:
        line = trail(m, points, wide, Y["ground"])
        if feet:
            prints(m, line, Y["ground"])


def pool(m, corners, water, colours, stones=(), count=0):
    """The bed of a pool in bands of depth, and stones about its edge."""
    y = SHAPE["waters"][water]
    deep = min(max(p[0] for p in corners) - min(p[0] for p in corners), max(p[1] for p in corners) - min(p[1] for p in corners)) / 2
    for i, colour in enumerate(colours):
        inward = deep * (0.0, 0.2, 0.42, 0.62)[i]
        ring = grow(corners, 0.4) if i == 0 else grow(corners, -inward)
        floor(m, ring, y - 0.34 + i * 0.012).paint(colour)
    edge = [(a, b) for a, b in zip(corners, corners[1:] + corners[:1])]
    for i in range(count):
        (ax, az), (bx, bz) = edge[int(m.between(0, len(edge) - 0.01))]
        t = m.between(0, 1)
        m.rock(m.between(0.3, 0.6)).scale(1.4, 0.6, 1).turn(m.between(0, 180)).at(
            ax + (bx - ax) * t, Y["ground"] - 0.12, az + (bz - az) * t
        ).paint(stones[i % len(stones)])


def boulders(m, land, count, avoid=(), sizes=(0.5, 1.3), ways_of=()):
    """Loose stones on the ground, never on a way."""
    made = tries = 0
    lines = [smooth([tuple(p) for p in line], 2.0) for part in ways_of for line in SHAPE["ways"][part]]
    while made < count and tries < 900:
        tries += 1
        size = m.between(*sizes)
        x, z = m.between(min(p[0] for p in land), max(p[0] for p in land)), m.between(min(p[1] for p in land), max(p[1] for p in land))
        if not inside(land, x, z) or any(inside(grow(a, 1.0), x, z) for a in avoid):
            continue
        if any(math.hypot(px - x, pz - z) < 2.6 for line in lines for px, pz in line):
            continue
        m.rock(size * 0.5).scale(1.3, 0.5, 1).turn(m.between(0, 180)).at(x, Y["ground"] - 0.06, z).paint(
            ("bluffRock", "bluffRockDark")[made % 2] if is_alive(x, z) else ("dawnAshLight", "dawnAshDark")[made % 2]
        )
        made += 1


# --- The camp, just outside the line ----------------------------------------------


@ground("camp")
def camp(m, v):
    land = part(m, "camp", "meadowDark", ("meadow", "meadow", "fenMoss"), many=56)
    # What forty years of whispering in slippers have worn.
    patch(m, 5, 60.4, 11, 8, Y["ground"] + 0.022, "peat", corners=13, rough=0.08)
    patch(m, 5, 60.4, 9.6, 6.8, Y["ground"] + 0.03, "boneOldDark", corners=13, rough=0.08)
    patch(m, 0, 76, 6.4, 4.6, Y["ground"] + 0.03, "dawnAshLight", corners=11, rough=0.1)
    ways(m, "camp", 1.3, feet=False)
    prints(m, smooth([(-44, 53), (-30, 49), (-14, 47.6), (6, 46.6), (24, 47), (44, 46)], 3.2), Y["ground"], size=1.2)
    for x, z, s in ((-38, 81.8, 1.3), (-30.4, 82, 0.8), (31, 80, 1.2), (39.6, 78.6, 0.9), (20, 81.4, 0.6)):
        m.rock(s).scale(1.3, 0.8, 1).at(x, 0.1, z).paint("dawnAshDark" if s > 1 else "dawnAsh")


# --- The lake ------------------------------------------------------------------------


def hollow_edge():
    h = SHAPE["hollow"]
    return [(h["x"] + h["halfX"] * math.cos(i / 14 * math.tau), h["z"] + h["halfZ"] * math.sin(i / 14 * math.tau)) for i in range(14)]


@ground("lake")
def lake(m, v):
    y = Y["ground"]
    land = part(m, "lake", "meadowDark", ("meadow", "fenMoss", "meadow"), [LAKE], many=50, bed="wheat")
    near = region(m, 0, -2, 41, 34, "meadow", [LAKE], land)
    near = region(m, 0, -3, 35, 27, "meadowGold", [LAKE], land, 0.017)
    blotches(m, near, y + 0.012, ("meadow", "wheat", "bluffGrassSun"), 34, (1.0, 3.0), avoid=[LAKE])
    # The nearer the light, the paler everything is: three worn rings, the last one bare.
    for by, colour in ((3.4, "meadow"), (2.2, "wheat"), (1.0, "shoreDry")):
        floor(m, grow(LAKE, by), y + 0.034 + (3.4 - by) * 0.006, [LAKE]).paint(colour)
    bands = ((0.4, "lampPaper"), (-2.0, "oddGold"), (-5.0, "choirGoldPale"), (-9.0, "sunGold"))
    for i, (by, colour) in enumerate(bands):
        floor(m, grow(LAKE, by), SHAPE["waters"]["lake"] - 0.4 + i * 0.012).paint(colour)
    ways(m, "lake", 1.9)
    # Where the twelve stand: bare earth, each its own place, pressed in by the same feet for ages.
    x, z, across = LIGHT["x"], LIGHT["z"], 1.0
    for i in range(13):
        a = math.radians(90 - i * 360 / 13)
        px, pz = x + math.cos(a) * 27.6 * across, z + math.sin(a) * 25.0
        if i == 0 or not inside(outline(SHAPE["land"]["lake"]), px, pz - 3):
            continue
        patch(m, px, pz, 3.6, 2.3, y + 0.056, "leafLitterDark", math.degrees(a), 11, 0.1)
        patch(m, px, pz, 2.7, 1.6, y + 0.064, "dawnTrunk", math.degrees(a), 9, 0.1)
    # The thirteenth: a hollow in the bank, and nobody's.
    edge = hollow_edge()
    floor(m, grow(edge, 0.9), y + 0.062).paint("leafLitterDark")
    floor(m, edge, y + 0.07).paint("leafLitter")
    for i in range(24):
        (ax, az), (bx, bz) = LAKE[i * 3 // 2 % 36], LAKE[(i * 3 // 2 + 1) % 36]
        if az > 13 and abs(ax) < 5:
            continue
        m.rock(m.between(0.25, 0.55)).scale(1.4, 0.6, 1).turn(m.between(0, 180)).at((ax + bx) / 2, y - 0.14, (az + bz) / 2).paint(m.pick(("ivoryLight", "dustShade", "boneOld")))


# --- The High Shelf --------------------------------------------------------------------


@ground("shelf")
def shelf(m, v):
    land = part(m, "shelf", "meadowDark", ("fenMoss", "meadow", "meadowDark"), many=46)
    top = outline(SHAPE["shelfTop"])
    floor(m, grow(top, 3.0), Y["ground"] + 0.05).paint("boneOldDark")
    boulders(m, land, 26, [top], (0.6, 1.8))


@ground("shelf-high")
def shelf_high(m, v):
    """Pale stone in courses, as high as a flyer needs to fall off it. Its foot is wider than its top."""
    top, ridge = outline(SHAPE["shelfTop"]), outline(SHAPE["ridge"])
    foot, high = -0.3, Y["shelf"]
    courses = ((0.0, 0.2, 1.1, "boneOldDark"), (0.2, 0.42, 0.8, "boneOldShade"), (0.42, 0.52, 0.55, "cloudShade"), (0.52, 0.8, 0.5, "boneOld"), (0.8, 0.88, 0.3, "boneOldShade"), (0.88, 1.0, 0.0, "boneOld"))
    for low, up, by, colour in courses:
        ring = grow(top, by) if by else top
        rim(m, ring, foot + (high - foot) * up, foot + (high - foot) * low, 0.12).paint(colour)
        if by:
            floor(m, ring, foot + (high - foot) * up).paint("boneOldShade")
    # Slabs that lean on it, and the ones that came down.
    for (ax, az), (bx, bz), (nx, nz), long in fronts(top):
        for i in range(max(1, round(long / 3.0))):
            t = (i + 0.5 + m.between(-0.2, 0.2)) / max(1, round(long / 3.0))
            x, z = ax + (bx - ax) * t + nx * 0.5, az + (bz - az) * t + nz * 0.5
            if math.hypot(x - 27.4, z + 42.4) < 5 or math.hypot(x + 14.2, z + 40) < 3:
                continue
            tall = (high - foot) * m.between(0.35, 0.9)
            face = math.degrees(math.atan2(nx, nz)) + m.between(-10, 10)
            m.box(m.between(1.2, 2.4), tall, 1.2).turn(face).at(x, foot, z).paint(("boneOld", "boneOldShade", "ivoryShade")[i % 3])
            m.box(m.between(1.0, 1.8), 0.16, 1.26).turn(face).at(x, foot + tall - 0.03, z).paint("ivoryLight")
    floor(m, top, high).paint("boneOld")
    blotches(m, top, high + 0.012, ("ivoryLight", "boneOldShade", "fenMoss"), 26, (1.2, 3.6))
    blotches(m, top, high + 0.03, ("cloudShade",), 7, (0.8, 2.0))
    # Behind it the ridge, where nobody goes.
    y = Y["ridge"]
    rim(m, ridge, y, foot, 1.2).paint("boneOldShade")
    floor(m, ridge, y).paint("boneOldShade")
    for i in range(20):
        x = -28 + i * 56 / 19
        z = m.between(-76, -67)
        m.rock(m.between(2.4, 4.2)).scale(1.1, m.between(0.9, 1.7), 0.9).turn(m.between(0, 180)).at(x, y - 1.0, z).paint(("boneOld", "boneOldShade", "ivoryShade", "boneOld")[i % 4])
    for i in range(16):
        x = -27 + i * 54 / 15
        m.box(m.between(2.4, 4), m.between(2.4, 4.6), 1.4).turn(m.between(-12, 12)).at(x, high, -63.4 + abs(x) * 0.02).paint(("boneOld", "boneOldShade", "ivoryShade")[i % 3])
    # The lip that the flyers have worn smooth.
    for i in range(7):
        m.box(m.between(1.4, 2.2), 0.22, 0.5).turn(m.between(-5, 5)).at(-9 + i * 3, high, -28.4 + abs(i - 3) * -0.1).paint("ivoryLight")


# --- Fern Deep ---------------------------------------------------------------------------


@ground("ferns")
def ferns(m, v):
    holes = [POOLS["fernGreat"], POOLS["fernSmall"]]
    land = part(m, "ferns", "meadowDark", ("fenMoss", "peat", "fenMoss"), holes, many=30, reach=77)
    deep = region(m, -74, -36, 23, 31, "leafLitterDark", holes, land)
    blotches(m, deep, Y["ground"] + 0.02, ("fenMoss", "dawnTrunk", "dawnRustDark", "peat", "fenMoss"), 52, (1.4, 4.2), avoid=holes)
    ways(m, "ferns", 2.3)
    for x, z in ((-69.4, -61.4), (-60.6, -62.8), (-54.6, -58.4)):
        patch(m, x, z, 3.4, 2.8, Y["ground"] + 0.05, "leafLitter", m.between(0, 90), 11, 0.1)
    for corners in holes:
        pool(m, corners, "pools", ("fenMoss", "mossBlue", "mossBlueDark", "steamDark"), ("bluffRock", "ruinMoss", "bluffRockDark"), 16)
    boulders(m, land, 22, holes, ways_of=("ferns",))


# --- The stone wood ------------------------------------------------------------------------


@ground("stones")
def stones(m, v):
    holes = [POOLS["rimSmall"], *HOLLOWS]
    land = part(m, "stones", "meadowDark", ("fenMoss", "peat", "meadow"), holes, many=56, bed="dawnAshDark")
    ways(m, "stones", 1.7)
    pool(m, POOLS["rimSmall"], "pools", ("dawnAshLight", "stormSlateLight", "stormSlate", "stormSlateDark"), ("dawnAsh", "dawnAshDark"), 9)
    # Dry, but after the best of evenings.
    for corners in HOLLOWS:
        pool(m, corners, "hollows", ("dawnAshLight", "dustShade", "ashWarm"), ("dawnAshLight", "dawnAshDark"), 8)
    boulders(m, land, 34, holes, (0.6, 1.7), ways_of=("stones",))


# --- The Pans ------------------------------------------------------------------------------


@ground("pans")
def pans(m, v):
    holes = [POOLS["tarGreat"], POOLS["tarHigh"], POOLS["tarLow"]]
    land = part(m, "pans", "meadowDark", ("peat", "fenMoss", "ashDark"), holes, many=26, bed="wreckTar")
    region(m, 69, -26.5, 19, 17, "peat", holes, land)
    black = region(m, 69, -26.5, 17, 15, "ashDark", holes, land, 0.02)
    blotches(m, black, Y["ground"] + 0.022, ("blackSandLight", "ashWarm", "blackSandLight"), 24, (1.2, 3.6), avoid=holes)
    for corners in holes:
        # It has run over more than once, and dried in tongues.
        floor(m, grow(corners, 1.5), Y["ground"] + 0.026, [corners]).paint("blackSandLight")
        floor(m, grow(corners, 0.7), Y["ground"] + 0.034, [corners]).paint("blackSand")
        for i in range(7):
            x, z = corners[int(m.between(0, len(corners) - 0.01))]
            patch(m, x, z, m.between(1.2, 2.6), m.between(0.6, 1.1), Y["ground"] + 0.03, "blackSand", m.between(0, 180), 7) if not inside(corners, x * 1.0, z) else None
        pool(m, corners, "tar", ("blackSand", "wreckTar", "blackSandDark"), ("blackSandLight", "blackSand", "ashDark"), 12)
    ways(m, "pans", 1.8)
    boulders(m, land, 26, holes, (0.5, 1.4), ways_of=("pans",))


# --- The bay --------------------------------------------------------------------------------


@ground("bay")
def bay(m, v):
    holes = [POOLS["rimPool"]]
    land = part(m, "bay", "meadowDark", ("meadow", "peat", "meadowGold"), holes, many=60)
    ways(m, "bay", 1.6)
    pool(m, POOLS["rimPool"], "pools", ("dawnAshLight", "stormSlateLight", "stormSlate", "stormSlateDark"), ("dawnAsh", "bluffRock"), 11)
    # One print by itself, larger than all others, and it goes out.
    prints(m, [(74, 34), (79, 40.6)], Y["ground"], every=1, size=2.6)
    boulders(m, land, 26, holes, (0.6, 1.6), ways_of=("bay",))
    for x, z, s in ((118.6, 14, 1.4), (112.4, 34, 1.7), (62, 56, 1.0), (60.4, 66, 1.4), (100, 42.6, 1.1)):
        m.rock(s).scale(1.3, 0.8, 1).at(x, 0, z).paint("dawnAshDark" if s > 1.2 else "dawnAsh")
