"""
The ground of Frostspire Reach (task 5.19): a titan who froze on his way up out
of the sea. One climbs him from his boot to his hand, in five parts, each with
a colour that rules it and one that breaks it:

- the Boot: snow and worn leather, broken by yellow lamplight
- the Shin Road: old bone, broken by the green water far below it
- the Ribs: deep blue ice, broken by orange tents
- the Arm: violet snow, broken by the pale blue glow of his marrow
- the Hand: ice as dark as night, broken by gold

Its outlines are in packages/content/src/places/frostspireReach.json, and what
stands where is in the folder of the same name beside it. Outlines called
`local` are written as the first camera sees them, +z towards it, and turned by
45 degrees about the middle of their frame: `at` does the same as `frame.ts`.

The lake's ice, the melted sky and whatever moves are the page's
(apps/client/src/frostspire). `place_frostspire_*.py` hold what stands on it.
"""

import math

import bmesh

from kit import grow, model, to_blender
from near_kit import outline, ring, shapes

SHAPE = shapes("frostspireReach")
GROUP = "islet-frostspire-reach"
Y = SHAPE["levels"]
SHARE = math.sqrt(0.5)


def at(frame, corners):
    """Corners of a frame, as they lie round the middle of the place."""
    middle = SHAPE["frames"][frame]
    return [(middle["x"] + (x + z) * SHARE, middle["z"] + (z - x) * SHARE) for x, z in corners]


def group_of(part):
    return GROUP + "-" + part


def inside(corners, x, z):
    within = False
    for (xi, zi), (xj, zj) in zip(corners, corners[-1:] + corners[:-1]):
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
    return within


def turn_of(corners):
    area = sum(x0 * z1 - x1 * z0 for (x0, z0), (x1, z1) in zip(corners, corners[1:] + corners[:1]))
    return 1 if area > 0 else -1


def fronts(corners):
    """The edges of an outline that a camera at +x and +z sees the face of: from, to, and the way out."""
    sign = turn_of(corners)
    for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
        long = math.hypot(bx - ax, bz - az)
        if long < 0.05:
            continue
        nx, nz = sign * (bz - az) / long, -sign * (bx - ax) / long
        if nx + nz > 0.1:
            yield (ax, az), (bx, bz), (nx, nz), long


def plate(m, edge, hole, top, foot, spread=0.0, hole_spread=0.0):
    """A slab of ground with a hole in it, its sides leaning out and in by their own spreads."""
    bm = bmesh.new()
    loops = []
    for corners, lean in ((edge, spread), (hole, -hole_spread)):
        above = [bm.verts.new(to_blender(x, top, z)) for x, z in corners]
        below = [bm.verts.new(to_blender(x, foot, z)) for x, z in grow(corners, lean)]
        loops.append((above, below))
    edges = []
    for above, below in loops:
        count = len(above)
        for i in range(count):
            j = (i + 1) % count
            bm.faces.new((above[i], above[j], below[j], below[i]))
            edges.append(bm.edges.get((above[i], above[j])))
    bmesh.ops.triangle_fill(bm, edges=edges, use_beauty=True)
    part = m._add(bm)
    bm.faces.ensure_lookup_table()
    if sum(face.normal.z * face.calc_area() for face in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return part


def patch(m, x, z, across, deep, y, colour, turn=0.0, corners=9, rough=0.18):
    """A flat patch of another colour, a finger's breadth over the ground."""
    a = math.radians(turn)
    points = []
    for px, pz in ring(1, corners):
        k = 1 + m.between(-rough, rough)
        u, w = px * across * k, pz * deep * k
        points.append((x + u * math.cos(a) + w * math.sin(a), z - u * math.sin(a) + w * math.cos(a)))
    m.land(points, y + 0.015, y - 0.08, 0.04).paint(colour)


def blotches(m, corners, y, colours, count, sizes, avoid=(), low=0.0):
    """Patches strewn over an outline, never over its edge."""
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    made = tries = 0
    while made < count and tries < count * 30:
        tries += 1
        x, z = m.between(min(xs), max(xs)), m.between(min(zs), max(zs))
        size = m.between(*sizes)
        around = [(x + px * size * 1.3, z + pz * size * 1.3) for px, pz in ring(1, 8)]
        if not all(inside(corners, *p) for p in around) or any(inside(a, *p) for a in avoid for p in [(x, z), *around]):
            continue
        patch(m, x, z, size, size * m.between(0.45, 0.8), y + low + (made % 3) * 0.006, colours[made % len(colours)], m.between(0, 180), 7)
        made += 1


def flat(m, points, y):
    """One flat face, for what is only a colour on the snow. It costs a tenth of a `patch`."""
    bm = bmesh.new()
    bm.faces.new([bm.verts.new(to_blender(x, y, z)) for x, z in points])
    part = m._add(bm)
    bm.faces.ensure_lookup_table()
    if bm.faces[0].normal.z == 0:
        bm.normal_update()
    if bm.faces[0].normal.z < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return part


def hollows(m, corners, y, colours, count, sizes, avoid=()):
    """Where the snow dips: a wide shadow with a deeper one in it, longer than wide, all lying with the wind."""
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    made = tries = 0
    while made < count and tries < count * 40:
        tries += 1
        x, z = m.between(min(xs), max(xs)), m.between(min(zs), max(zs))
        size = m.between(*sizes)
        turn = math.radians(26 + m.between(-16, 16))
        c, s = math.cos(turn), math.sin(turn)

        def shape(share, shift):
            points = []
            for px, pz in ring(1, 9):
                k = share * (1 + m.between(-0.16, 0.16))
                u, w = px * size * k + shift, pz * size * 0.5 * k + shift * 0.4
                points.append((x + u * c + w * s, z - u * s + w * c))
            return points

        outer = shape(1, 0)
        if not all(inside(corners, *p) for p in outer) or any(inside(a, *p) for a in avoid for p in [(x, z), *outer]):
            continue
        flat(m, outer, y + 0.012 + (made % 4) * 0.004).paint(colours[0])
        flat(m, shape(0.6, size * 0.14), y + 0.03 + (made % 4) * 0.004).paint(colours[1])
        made += 1


def foot_shade(m, corners, y, colour, deep=1.0):
    """The shadow along the foot of raised ground, on the sides that are seen: what sets one height apart from the next."""
    for (ax, az), (bx, bz), (nx, nz), long in fronts(corners):
        count = max(1, round(long / 2.6))
        outs = [deep * m.between(0.7, 1.5) for _ in range(count + 1)]
        for i in range(count):
            t0, t1 = i / count, (i + 1) / count
            a, b = (ax + (bx - ax) * t0, az + (bz - az) * t0), (ax + (bx - ax) * t1, az + (bz - az) * t1)
            flat(m, [a, b, (b[0] + nx * outs[i + 1], b[1] + nz * outs[i + 1]), (a[0] + nx * outs[i], a[1] + nz * outs[i])], y + 0.026).paint(colour)


def lamplight(m, spots, y, colour, size=1.15):
    """Where lamps and stoves warm the snow."""
    for x, z in spots:
        around = [(px * size * m.between(0.7, 1.35), pz * size * m.between(0.6, 1.0)) for px, pz in ring(1, 8)]
        flat(m, [(x + px, z + pz) for px, pz in around], y + 0.05).paint(colour)


WARM = "furShade"


def ice_cliff(m, corners, top, foot, colours=("iceSheet", "iceBlue", "iceDeep"), every=2.1, lip="snow", spread=0.5, steps=True):
    """
    Raised ground of ice: snow hanging a little over its edge, and where the
    camera sees its face, slabs of it standing before one another.
    """
    pale, mid, deep = colours
    high = top - foot
    m.land(corners, top - 0.22, foot, spread).paint(mid)
    m.land(grow(corners, 0.14), top, top - 0.3, -0.05).paint(lip)
    if high < 1:
        return
    for (ax, az), (bx, bz), (nx, nz), long in fronts(corners):
        count = max(1, round(long / every))
        for i in range(count):
            t = (i + 0.5 + m.between(-0.2, 0.2)) / count
            wide = long / count * m.between(0.55, 0.95)
            tall = high * m.between(0.35, 0.9)
            out = m.between(0.0, 0.22) + spread * 0.35
            x, z = ax + (bx - ax) * t + nx * out, az + (bz - az) * t + nz * out
            face = math.degrees(math.atan2(nx, nz)) + m.between(-9, 9)
            colour = (pale, mid, lip, mid, pale)[(i + round(ax)) % 5]
            if i % 4 == 1:
                # A crack between two slabs, going back into the dark.
                m.box(0.14, tall * m.between(0.6, 1), 0.1).turn(face).at(x + nx * 0.4 - nz * wide * 0.56, foot, z + nz * 0.4 + nx * wide * 0.56).paint(deep)
            m.loft(
                [
                    [(-wide / 2 - 0.12, 0, -0.3), (wide / 2 + 0.12, 0, -0.3), (wide / 2 + 0.05, 0, 0.42), (-wide / 2 - 0.05, 0, 0.42)],
                    [(-wide / 2, tall, -0.3), (wide / 2, tall, -0.3), (wide / 2 - 0.1, tall - m.between(0, 0.4), 0.12), (-wide / 2 + 0.06, tall - m.between(0, 0.3), 0.12)],
                ]
            ).turn(face).at(x, foot, z).paint(colour)
            if i % 3 == 0 and high > 1.6:
                # What hangs from the lip.
                for k in range(3):
                    m.cone(0.09, m.between(0.4, 0.95), 4).tilt(x=180).at(x + nx * 0.25 + (bx - ax) / long * (k - 1) * 0.24, top - 0.2, z + nz * 0.25 + (bz - az) / long * (k - 1) * 0.24).paint(pale)


def ripples(m, corners, y, colour, count, avoid=(), long=(1.6, 4.2)):
    """What the wind draws in snow: long thin ridges, all lying the same way."""
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    made = tries = 0
    while made < count and tries < count * 30:
        tries += 1
        x, z, size = m.between(min(xs), max(xs)), m.between(min(zs), max(zs)), m.between(*long)
        ends = [(x + k * size * 0.45, z - k * size * 0.22) for k in (-1, 0, 1)]
        if not all(inside(corners, *p) for p in ends) or any(inside(a, *p) for a in avoid for p in ends):
            continue
        m.loft([[(-size / 2, 0, 0.06), (size / 2, 0, 0.06), (size * 0.4, 0, -0.24), (-size * 0.42, 0, -0.24)], [(-size * 0.4, 0.09, 0.0), (size * 0.44, 0.09, 0.0)] + [(size * 0.36, 0.09, -0.06), (-size * 0.36, 0.09, -0.06)]]).turn(26 + m.between(-7, 7)).at(x, y, z).paint(colour)
        made += 1


def floor_of_sea(m, corners, near=2.2, far=6.5, shallow="iceBlue", deep="iceDeep"):
    m.land(grow(corners, near), -0.7, -2.6, 3.5).paint(shallow)
    m.land(grow(corners, near + far), -2.4, -6.5, 8).paint(deep)


def trodden(m, points, y, colours, wide=1.3, every=0.8):
    """A way that many feet have made: short flat pieces, never two alike."""
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        long = math.hypot(bx - ax, bz - az)
        count = max(1, round(long / every))
        for i in range(count):
            t = (i + 0.5) / count
            m.box(m.between(wide * 0.6, wide), 0.05, m.between(every * 0.7, every)).at(
                ax + (bx - ax) * t + m.between(-0.2, 0.2), y - 0.012, az + (bz - az) * t + m.between(-0.2, 0.2)
            ).turn(math.degrees(math.atan2(bx - ax, bz - az)) + m.between(-12, 12)).paint(m.pick(colours))


def band(m, corners, rows, closed=True):
    """A strip following an outline: its cross-section as (outward, height), from the outside in."""
    bm = bmesh.new()
    loops = [[bm.verts.new(to_blender(x, y, z)) for x, z in grow(corners, out)] for out, y in rows]
    count = len(corners)
    for a, b in zip(loops, loops[1:]):
        for i in range(count if closed else count - 1):
            j = (i + 1) % count
            bm.faces.new((a[i], a[j], b[j], b[i]))
    part = m._add(bm)
    bm.faces.ensure_lookup_table()
    if sum(face.normal.z * face.calc_area() for face in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return part


# --- The Boot ------------------------------------------------------------------------

BOOT = SHAPE["boot"]
WELT = at("boot", outline(BOOT["local"]["welt"]))
VAMP = at("boot", outline(BOOT["local"]["vamp"]))


@model("isle-frostspire-reach-boot", group_of("boot"), sits="water")
def isle_boot(m, v):
    """The open shelf: sea ice with snow blown over it, cracked where it meets the water."""
    shelf = outline(BOOT["shelf"])
    ragged = m.uneven(shelf, 3.2, 0.35)
    m.land(grow(ragged, 0.5), 0.3, -0.7, 0.9).paint("iceBlue")
    m.land(ragged, Y["shelf"], 0.0, 0.25).paint("iceSheet")
    floor_of_sea(m, shelf)
    ankle = outline(BOOT["ankle"])
    covered = (WELT, ankle)
    m.land(m.uneven(grow(shelf, -2.6), 4, 0.8), Y["shelf"] + 0.03, 0.2, 0.3).paint("snow")
    hollows(m, shelf, Y["shelf"] + 0.03, ("snowShade", "iceBlue"), 15, (1.6, 3.8), (grow(WELT, 2), grow(ankle, 1.6)))
    foot_shade(m, WELT, Y["shelf"] + 0.03, "snowShade", 1.6)
    foot_shade(m, ankle, Y["shelf"] + 0.03, "snowShade", 1.6)
    blotches(m, shelf, Y["shelf"] + 0.05, ("snowShade", "iceSheet"), 14, (0.7, 2), covered)
    ripples(m, shelf, Y["shelf"] + 0.03, "paintWhite", 34, covered)
    # Bare ice, swept clean by the wind, with its cracks.
    for x, z, across, deep, turn in ((146, 62, 5.4, 3.2, 40), (118, 80, 5, 2.6, 10), (84, 64, 4, 2.4, 50), (150, 46, 3, 4, 0), (133, 82, 4.4, 2.2, 0)):
        patch(m, x, z, across, deep, Y["shelf"] + 0.05, "iceBlue", turn, 10)
        patch(m, x + 0.3, z - 0.2, across * 0.7, deep * 0.66, Y["shelf"] + 0.06, "iceSheet", turn, 9)
        for k in range(3):
            m.box(across * m.between(0.6, 1.3), 0.03, 0.09).turn(m.between(0, 180)).at(x + m.between(-1, 1), Y["shelf"] + 0.065, z + m.between(-0.8, 0.8)).paint("paintWhite")
    # From the quay to his toe, and along the shelf.
    trodden(m, [(138, 87), (136, 78), (131, 71)], Y["shelf"] + 0.04, ("snowShade", "iceSheet"), 1.7)
    trodden(m, [(136, 78), (146, 71), (151, 58), (147, 42)], Y["shelf"] + 0.04, ("snowShade", "iceSheet"))
    trodden(m, [(136, 78), (124, 80), (108, 77), (92, 68), (80, 58)], Y["shelf"] + 0.04, ("snowShade", "iceSheet"))


@model("isle-frostspire-reach-boot-high", group_of("boot"), sits="water")
def isle_boot_high(m, v):
    """
    His boot, seen from its toe: the sole, the upper with its two rows of
    stitches, and the bank of ice that has him by the ankle.
    """
    # The sole: layers of leather as thick as a person, with the heads of its nails.
    sole = m.uneven(WELT, 5, 0.05)
    m.land(grow(sole, 1.0), Y["shelf"] + 0.75, -0.8, 0.1).paint("bootLeatherDark")
    m.land(grow(sole, 0.75), Y["shelf"] + 1.0, Y["shelf"] + 0.6, 0.05).paint("bootLeatherLight")
    m.land(grow(sole, 0.3), Y["welt"] - 0.1, Y["shelf"] + 0.8, 0.1).paint("bootLeatherDark")
    m.land(sole, Y["welt"], Y["welt"] - 0.3, 0.06).paint("bootLeather")
    for (ax, az), (bx, bz), (nx, nz), long in fronts(WELT):
        count = max(1, round(long / 1.5))
        for i in range(count):
            t = (i + 0.5) / count
            x, z = ax + (bx - ax) * t, az + (bz - az) * t
            face = math.degrees(math.atan2(nx, nz))
            m.box(0.36, 0.36, 0.2).turn(face).at(x + nx * 1.0, Y["shelf"] + 0.18, z + nz * 1.0).paint("brass")
    # Stitches along the welt, each as long as an arm.
    for corners, y in ((grow(WELT, -0.62), Y["welt"]), (grow(VAMP, -0.5), Y["vamp"])):
        for (ax, az), (bx, bz) in zip(corners, corners[1:] + corners[:1]):
            long = math.hypot(bx - ax, bz - az)
            count = max(1, round(long / 1.15))
            for i in range(count):
                t = (i + 0.5) / count
                m.box(0.66, 0.05, 0.14).turn(-math.degrees(math.atan2(bz - az, bx - ax))).at(ax + (bx - ax) * t, y - 0.012, az + (bz - az) * t).paint("bootStitch")
    # The upper, worn pale over the toes, and creased where he bent his foot.
    upper = m.uneven(VAMP, 5, 0.05)
    m.land(upper, Y["vamp"] - 0.2, Y["welt"] - 0.1, 0.5).paint("bootLeatherDark")
    m.land(grow(upper, 0.12), Y["vamp"], Y["vamp"] - 0.26, 0.04).paint("bootLeather")
    for x, z, across, deep, y, colour in (
        (0, 29, 8.4, 4.4, Y["welt"], "bootLeatherLight"), (-10.5, 14, 1.6, 5, Y["welt"], "bootLeatherLight"), (12, 9, 1.2, 4, Y["welt"], "bootLeatherLight"),
        (0, 24, 6, 2.2, Y["welt"], "bootLeatherLight"), (-5.6, 9, 2.6, 3.4, Y["vamp"], "bootLeatherLight"), (5.4, 2, 2.4, 4.4, Y["vamp"], "bootLeatherLight"),
    ):
        [(wx, wz)] = at("boot", [(x, z)])
        patch(m, wx, wz, across, deep, y, colour, 45, 11, 0.12)
    for z0, half in ((14.6, 7.4), (6.4, 7.6), (-1.6, 6.8)):
        line = at("boot", [(-half, z0), (-half * 0.4, z0 + 0.5), (half * 0.4, z0 + 0.5), (half, z0)])
        for (ax, az), (bx, bz) in zip(line, line[1:]):
            m.box(math.hypot(bx - ax, bz - az) + 0.1, 0.03, 0.22).turn(-math.degrees(math.atan2(bz - az, bx - ax))).at((ax + bx) / 2, Y["vamp"] - 0.003, (az + bz) / 2).paint("bootLeatherDark")
    # Snow has blown into the welt and lies against the upper.
    for x, z, across, deep, y in ((-12.4, 24, 1.6, 2.6, Y["welt"]), (11, 26, 2, 1.8, Y["welt"]), (-6, 33.6, 2, 1, Y["welt"]), (-13.2, 9, 1, 3, Y["welt"]), (8.4, 10, 1.1, 2, Y["vamp"]), (-8.4, 0, 0.8, 3, Y["vamp"])):
        [(wx, wz)] = at("boot", [(x, z)])
        patch(m, wx, wz, across, deep, y + 0.01, "snow", 45, 9)
    # Where the ice has him.
    ankle = outline(BOOT["ankle"])
    ice_cliff(m, ankle, Y["top"], -0.6, every=3)
    blotches(m, ankle, Y["top"], ("snowShade", "iceSheet", "snowShade"), 12, (0.8, 2.4))
    ripples(m, ankle, Y["top"], "paintWhite", 12)
    trodden(m, [(98, 35), (94, 27), (84, 26), (70, 26)], Y["top"] + 0.02, ("snowShade", "boneOldShade", "snowShade"), 1.7)


# --- The Shin Road ----------------------------------------------------------------------

SHIN = SHAPE["shin"]
BONE_ICE = ("iceSheet", "poolMint", "iceBlue")


@model("isle-frostspire-reach-shin", group_of("shin"), sits="water")
def isle_shin(m, v):
    """The bottom of the crevasse, green to look into, and the sill of broken ice that keeps the sea out of it."""
    pool = outline(SHIN["pool"])
    floor = outline(SHIN["floor"])
    m.land(floor, -0.6, -2, 1).paint("crevasseDeep")
    m.land(pool, Y["green"] - 0.5, -0.8, 0.0).paint("crevasseGreen")
    m.land(grow(pool, -2.4), Y["green"] - 0.46, -0.8, 0.0).paint("poolDeep")
    m.land(m.uneven(grow(pool, -6), 5, 1.2), Y["green"] - 0.42, -0.8, 0.0).paint("crevasseDeep")
    sill = outline(SHIN["sill"])
    ice_cliff(m, sill, Y["sill"], -0.6, every=1.7, spread=0.8)
    blotches(m, sill, Y["sill"], ("snowShade", "iceSheet"), 10, (0.6, 1.5))
    ripples(m, sill, Y["sill"], "paintWhite", 8)
    floor_of_sea(m, floor, 3, 6)
    # Blocks that have come down, heaped along it.
    for x, z, size in ((4, 60, 1.6), (12, 65, 2.1), (22, 67, 1.5), (31, 66, 2.4), (41, 65, 1.8), (49, 61, 2.2), (55, 56, 1.4), (-3, 60, 1.3), (26, 70, 1.3), (37, 69, 1.2)):
        for k in range(3):
            s = size * m.between(0.5, 1)
            m.box(s, s * m.between(0.7, 1.1), s * 0.8).bevel(s * 0.1).tilt(x=m.between(-16, 16), z=m.between(-16, 16)).turn(m.between(0, 90)).at(x + m.between(-1.2, 1.2), Y["sill"] - 0.2, z + m.between(-0.9, 0.9)).paint(m.pick(("iceSheet", "snow", "iceBlue", "poolFilm")))


@model("isle-frostspire-reach-shin-high", group_of("shin"), sits="water")
def isle_shin_high(m, v):
    """The two banks, the pillar between them, and the crag behind."""
    crag = outline(SHIN["crag"])
    ice_cliff(m, crag, Y["crag"], -0.6, BONE_ICE, every=1.9, spread=0.3)
    hollows(m, crag, Y["crag"], ("snowShade", "iceBlue"), 6, (1, 2.4))
    foot_shade(m, crag, Y["top"], "snowShade", 1.2)
    # A frozen fall in the crag's face, over the green.
    for x, z, wide in ((15.4, 12.2, 3.4), (45.6, 12.8, 2.6)):
        for i in range(6):
            tall = m.between(5.4, 7.6)
            m.loft([[(-0.22, 0, 0), (0.22, 0, 0), (0.14, 0, 0.5), (-0.14, 0, 0.5)], [(-0.36, tall, -0.3), (0.36, tall, -0.3), (0.3, tall, 0.34), (-0.3, tall, 0.34)]]).at(
                x - wide / 2 + (i + 0.5) * wide / 6, Y["green"], z + m.between(-0.1, 0.25)).paint(("poolFilm", "iceSheet", "poolMint")[i % 3])
    for name, count in (("east", 5), ("west", 9), ("stack", 5)):
        bank = outline(SHIN[name])
        ice_cliff(m, bank, Y["top"], -0.6, BONE_ICE, every=1.8, spread=0.35 if name != "stack" else 0.9)
        hollows(m, bank, Y["top"], ("snowShade", "iceBlue"), count + 1, (1.4, 3.4) if name != "stack" else (1.2, 2.2))
        blotches(m, bank, Y["top"] + 0.02, ("snowShade", "boneOld"), max(2, count // 2), (0.8, 1.7))
        ripples(m, bank, Y["top"], "paintWhite", count * 2 + 3)
    lamplight(m, ((63.4, 18.4), (28.6, 29.6), (-5.4, 19), (58.6, 21.6), (37, 21.4), (1, 21.8), (62.4, 16), (30.4, 20.4), (-6.4, 16.4)), Y["top"], WARM)
    trodden(m, [(70, 26), (58, 25.6)], Y["top"] + 0.02, ("snowShade", "boneOldShade"), 1.7)
    trodden(m, [(37, 25), (24, 25)], Y["top"] + 0.02, ("snowShade", "boneOldShade"), 1.7)
    trodden(m, [(35, 34.4), (31, 27)], Y["top"] + 0.02, ("snowShade", "boneOldShade"), 1.2)
    trodden(m, [(2, 25), (-8, 27), (-20, 34)], Y["top"] + 0.02, ("snowShade", "boneOldShade"), 1.7)


# --- The Ribs -----------------------------------------------------------------------------

RIBS = SHAPE["ribs"]
LAKE = at("ribs", outline(RIBS["local"]["lake"]))


@model("isle-frostspire-reach-ribs", group_of("ribs"), sits="water")
def isle_ribs(m, v):
    """The bank round the frozen lake, blue in the shadow of him, and what is dark under the ice."""
    bank = outline(RIBS["bank"])
    floor_of_sea(m, bank, 2.6, 7)
    ice_cliff(m, bank, Y["top"], -0.6, ("iceSheet", "iceBlue", "iceDeep"), every=2.4, lip="snowShade")
    m.land(m.uneven(grow(LAKE, 5.6), 5, 0.9), Y["top"] + 0.02, Y["top"] - 0.2, 0.2).paint("snow")
    hollows(m, bank, Y["top"] + 0.02, ("snowShade", "iceBlue"), 26, (1.6, 4), (grow(LAKE, 0.8),))
    blotches(m, bank, Y["top"] + 0.03, ("iceSheet", "snowShade"), 14, (0.8, 2), (grow(LAKE, 0.6),))
    ripples(m, bank, Y["top"] + 0.02, "paintWhite", 48, (grow(LAKE, 1),))
    lamplight(m, at("ribs", ((-13.6, 26.4), (14, 24), (7.4, -23.2), (-7.4, -23.2), (0, -23), (-20, 21.4), (27.8, 11.8))), Y["top"] + 0.02, WARM)
    # The ice where it is cut away from its shore, and the water's own dark. The page lays the ice over it.
    m.land(grow(LAKE, 0.55), Y["top"] + 0.05, Y["top"] - 0.2, 0.1).paint("iceBlue")
    m.land(LAKE, Y["top"] + 0.06, Y["top"] - 0.2, 0.0).paint("iceDeep")
    trodden(m, [(-20, 34), (-27, 34), (-34, 36)], Y["top"] + 0.03, ("snowShade", "iceBlue"), 1.7)
    trodden(m, [(-34, 24), (-44, 6), (-52, -10)], Y["top"] + 0.03, ("snowShade", "iceBlue"), 1.5)


# --- The Arm ---------------------------------------------------------------------------------

ARM = SHAPE["arm"]
VIOLET = ("snowLilac", "snowViolet", "slateViolet")


@model("isle-frostspire-reach-arm", group_of("arm"), sits="water")
def isle_arm(m, v):
    """Three shelves of violet snow, one over another."""
    foot = outline(ARM["foot"])
    floor_of_sea(m, foot, 2.6, 6)
    ice_cliff(m, foot, Y["top"], -0.6, VIOLET, every=4.4, lip="snowLilac")
    hollows(m, foot, Y["top"], ("snowViolet", "slateViolet"), 6, (1.2, 2.6), (grow(outline(ARM["arm1"]), 0.8),))
    ripples(m, foot, Y["top"], "snow", 7, (outline(ARM["arm1"]),))
    foot_shade(m, outline(ARM["arm1"]), Y["top"], "snowViolet", 1.3)
    above = {"arm1": "arm2", "arm2": "arm3", "arm3": None}
    for name, under in (("arm1", "top"), ("arm2", "arm1"), ("arm3", "arm2")):
        shelf = outline(ARM[name])
        ice_cliff(m, shelf, Y[name], Y[under] - 0.3, VIOLET, every=6, lip="snowLilac", spread=0.25)
        over = (outline(ARM[above[name]]),) if above[name] else ()
        hollows(m, shelf, Y[name], ("snowViolet", "slateViolet"), 11, (1.3, 3.4), tuple(grow(one, 0.9) for one in over))
        blotches(m, shelf, Y[name] + 0.03, ("snow", "lampSky"), 4, (0.9, 2), over)
        ripples(m, shelf, Y[name], "snow", 15, over)
        if above[name]:
            foot_shade(m, over[0], Y[name], "snowViolet", 1.4)
    lamplight(m, ((-57.4, -20),), Y["top"], WARM)
    lamplight(m, ((-62.6, -27), (-86.6, -39.6), (-63, -30)), Y["arm1"], WARM)
    lamplight(m, ((-81.4, -47.4), (-56.6, -59.8), (-70, -60.4)), Y["arm2"], WARM)
    lamplight(m, ((-60, -70.4), (-63.6, -69), (-51.4, -67.4), (-84, -73.4), (-96, -79)), Y["arm3"], WARM)
    trodden(m, [(-52, -10), (-56, -15), (-60, -21)], Y["top"] + 0.02, ("snowViolet", "snowShade"), 1.5)
    trodden(m, [(-60, -29), (-68, -33), (-80, -36), (-84, -40)], Y["arm1"] + 0.02, ("snowViolet", "snowShade"), 1.5)
    trodden(m, [(-84, -49), (-76, -54), (-60, -55), (-54, -60)], Y["arm2"] + 0.02, ("snowViolet", "snowShade"), 1.5)
    trodden(m, [(-54, -69), (-62, -74), (-82, -76), (-100, -76)], Y["arm3"] + 0.02, ("snowViolet", "snowShade"), 1.5)


# --- The Hand -----------------------------------------------------------------------------------

HAND = SHAPE["hand"]
PALM = at("hand", outline(HAND["local"]["palm"]))
SKY = at("hand", outline(HAND["local"]["sky"]))
NIGHT = ("nightIceLight", "nightIce", "nightIceDark")


@model("isle-frostspire-reach-hand", group_of("hand"), sits="water")
def isle_hand(m, v):
    """His wrist and his palm, ice as dark as a clear night, with the lines of it cut deep."""
    wrist = outline(HAND["wrist"])
    floor_of_sea(m, wrist, 2.6, 6, "nightIceLight", "nightIceDark")
    ice_cliff(m, wrist, Y["arm3"], -0.6, NIGHT, every=2.6, lip="nightIceLight")
    m.land(m.uneven(grow(wrist, -1.2), 5, 0.5), Y["arm3"] + 0.02, Y["arm3"] - 0.2, 0.2).paint("nightIce")
    blotches(m, wrist, Y["arm3"] + 0.02, ("nightIceLight", "snowViolet", "nightIceDark"), 26, (0.8, 2.2), (PALM,))
    ice_cliff(m, PALM, Y["palm"], Y["arm3"] - 0.3, ("boneOld", "boneOldShade", "boneOldDark"), every=2.4, lip="boneOldShade", spread=0.5)
    m.land(grow(PALM, -0.8), Y["palm"] + 0.02, Y["palm"] - 0.2, 0.1).paint("nightIceLight")
    # The lines of a palm. Somebody will read them one day.
    for line in ([(-15, 7), (-8, 9.4), (2, 10.4), (12, 9.6)], [(-17, 2), (-12, 4.4), (-10.4, 8)], [(11, -9), (12.4, -2), (15.8, 3.4)], [(-14, -9), (-10.6, -7), (-10.4, -3)]):
        points = at("hand", line)
        for (ax, az), (bx, bz) in zip(points, points[1:]):
            m.box(math.hypot(bx - ax, bz - az) + 0.2, 0.04, 0.5).turn(-math.degrees(math.atan2(bz - az, bx - ax))).at((ax + bx) / 2, Y["palm"] + 0.0, (az + bz) / 2).paint("nightIceDark")
    blotches(m, PALM, Y["palm"] + 0.02, ("snowViolet", "nightIce"), 10, (0.5, 1.3), (grow(SKY, 1.2),))
    # The basin that the sky has run into.
    band(m, SKY, ((1.1, Y["palm"] + 0.0), (0.8, Y["palm"] + 0.22), (0.25, Y["palm"] + 0.24), (0.0, Y["palm"] + 0.02))).paint("boneOld")
    m.land(SKY, Y["palm"] + 0.05, Y["palm"] - 0.2, 0.0).paint("skyMelt")
    trodden(m, [(-100, -76), (-106, -72), (-112, -58), (-114.6, -45)], Y["arm3"] + 0.04, ("nightIceLight", "snowViolet"), 1.6)
