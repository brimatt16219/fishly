"""
The ground of Burnishaw (task 5.138), the machine harbour: quays of warm stone with brick under
them, the terrace ten metres up on a wall of lit arches, the two stairs to it, and the railway on
its iron legs. Its outlines come from `shape_burnishaw.py`, and what stands where is in
packages/content/src/places/burnishaw. The buildings are in `place_burnishaw_things.py`, and
whatever moves is in `place_burnishaw_moves.py`.
"""

import math

from big_ground import box_has
from kit import grow, model
from near_kit import outline, shapes
from place_frostspire import flat, inside
from place_old_daylight import floor, rim

SHAPE = shapes("burnishaw")
QUAY, UP = SHAPE["levels"]["quay"], SHAPE["levels"]["up"]
COAST, TERRACE = outline(SHAPE["coast"]), outline(SHAPE["terrace"])
RAILS = outline(SHAPE["rails"])
BRICK, BRICKS, DEEP = "rustStone", "kilnBrick", "rustStoneDark"
STONE, PALE, WARM = "ivoryWarm", "ivoryLight", "ruinTop"
IRON, BRASS, GOLD, COPPER, GREEN = "clothNavy", "brass", "crownGoldLight", "dawnRust", "copperGreen"
#: The edges of the terrace that the camera sees from the front, which get the arches.
SHOWN = (0, 1, 2, 6, 7)


def ground(name):
    return model("isle-burnishaw-" + name, "islet-burnishaw-" + name, sits="water")


def edges(corners):
    return zip(corners, corners[1:] + corners[:1])


def frame(corners, a, b):
    """An edge: its length, its turn so that +z looks out of the outline, and the way out."""
    long = math.dist(a, b)
    nx, nz = -(b[1] - a[1]) / long, (b[0] - a[0]) / long
    mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    if inside(corners, mx + nx * 0.05, mz + nz * 0.05):
        nx, nz = -nx, -nz
    return long, math.degrees(math.atan2(nx, nz)), nx, nz


def setts(m, box, corners, y, colours, share=0.3, every=2.2, avoid=()):
    """Paving in courses: most of it the floor's own colour, and one slab in three that is not."""
    xs, zs = [p[0] for p in corners], [p[1] for p in corners]
    z, row = min(zs) + 0.8, 0
    while z < max(zs) - 0.6:
        x = min(xs) + (1.2 if row % 2 else 0.3)
        while x < max(xs) - 0.6:
            w, d = every / 2 - 0.1, every / 4 - 0.08
            ring = [(x - w, z - d), (x - w, z + d), (x + w, z + d), (x + w, z - d)]
            if m.rng.random() < share and box_has(box, x, z) and all(inside(corners, *p) for p in ring) and not any(inside(hole, *p) for hole in avoid for p in ring):
                flat(m, ring, y + 0.015).paint(m.pick(colours))
            x += every
        z += every / 2
        row += 1


def coast(m, part):
    """The wall of the quays under their coping: brick, a band of pale stone, brick again, and what is always wet."""
    box = SHAPE["boxes"][part]
    for a, b in edges(COAST):
        if (a, b) == (COAST[-1], COAST[0]):
            continue
        long, turn, nx, nz = frame(COAST, a, b)
        count = max(1, round(long / 3))
        for i in range(count):
            t = (i + 0.5) / count
            x, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            if not box_has(box, x - nx * 0.4, z - nz * 0.4):
                continue
            wide = long / count
            with m.group() as piece:
                m.box(wide - 0.06, 0.26, 0.8).at(0, QUAY - 0.2, -0.2).paint((PALE, STONE, "porcelain")[i % 3])
                m.box(wide, 0.14, 0.5).at(0, 0.36, -0.1).paint(STONE)
                m.box(wide, 0.5, 0.4).at(0, 0.44, -0.16).paint((BRICK, BRICKS)[i % 2])
                m.box(wide, 3.2, 0.5).at(0, -2.8, -0.12).paint("rustStoneDark")
                if i % 2 == 0:
                    m.box(0.5, 3.6, 0.3).at(0, -2.8, 0.2).paint("wreckTar")
                    m.ball(0.17).at(0, 0.62, 0.3).paint(BRASS)
            piece.turn(turn).at(x, 0, z)


def quays(m, part):
    box = SHAPE["boxes"][part]
    for corners in SHAPE["parts"][part]["quay"].values():
        corners = outline(corners)
        floor(m, corners, QUAY).paint(STONE)
        m.land(corners, QUAY - 0.05, -2.8, 0).paint("rustStoneDark")
        m.land(grow(corners, 0.8), -2.8, -5.5, 4).paint("seabedDeep")
        setts(m, box, corners, QUAY, (WARM, PALE, "ivoryDark", "ruinTop"))
    coast(m, part)


def band(m, part, points, wide, y, colour, edge=None):
    """A stripe in the paving."""
    box = SHAPE["boxes"][part]
    for (ax, az), (bx, bz) in zip(points, points[1:]):
        x0, x1, z0, z1 = max(min(ax, bx) - wide / 2, box[0]), min(max(ax, bx) + wide / 2, box[2]), max(min(az, bz) - wide / 2, box[1]), min(max(az, bz) + wide / 2, box[3])
        if x1 > x0 and z1 > z0:
            flat(m, [(x0, z0), (x0, z1), (x1, z1), (x1, z0)], y).paint(colour)
            if edge:
                across = x1 - x0 > z1 - z0
                for s in (0, 1):
                    r = (x0, z0 + s * (z1 - z0) - 0.09, x1, z0 + s * (z1 - z0) + 0.09) if across else (x0 + s * (x1 - x0) - 0.09, z0, x0 + s * (x1 - x0) + 0.09, z1)
                    flat(m, [(r[0], r[1]), (r[0], r[3]), (r[2], r[3]), (r[2], r[1])], y + 0.008).paint(edge)


def gearwheel(m, x, z, y, r, colours=(BRICKS, PALE, "brass")):
    """A great cogwheel laid in the paving."""
    ring = lambda size, count, off=0.0: [(x + size * math.sin((i + off) / count * math.tau), z + size * math.cos((i + off) / count * math.tau)) for i in range(count)]
    for i in range(16):
        a = i / 16 * math.tau
        w = 0.13 * r / 2.4
        corners = [(-w, 0.86), (w, 0.86), (w * 0.8, 1.0), (-w * 0.8, 1.0)]
        flat(m, [(x + r * (d * math.sin(a) + u * math.cos(a)), z + r * (d * math.cos(a) - u * math.sin(a))) for u, d in corners], y).paint(colours[0])
    flat(m, ring(r * 0.88, 20), y + 0.004).paint(colours[0])
    flat(m, ring(r * 0.72, 20), y + 0.01).paint(colours[1])
    for i in range(6):
        a = i / 6 * math.tau
        corners = [(-0.07, 0.2), (0.07, 0.2), (0.07, 0.74), (-0.07, 0.74)]
        flat(m, [(x + r * (d * math.sin(a) + u * math.cos(a)), z + r * (d * math.cos(a) - u * math.sin(a))) for u, d in corners], y + 0.016).paint(colours[0])
    flat(m, ring(r * 0.28, 12), y + 0.022).paint(colours[2])


def bay(m, wide, high, kind):
    """One bay of the wall under the terrace, looking to +z: an arch between two piers, with light, green or a door in it."""
    w = wide / 2 - 0.5
    top = high - 2.6
    head = [(w, top - w * 0.9), (w * 0.71, top - w * 0.28), (0, top), (-w * 0.71, top - w * 0.28), (-w, top - w * 0.9)]
    ring = [(-w, 0), (w, 0), *head]
    out = [(a * 1.2, b + (0.36 if b > top - w else 0)) for a, b in ring]
    m.loft([[(a, b, d) for a, b in out] for d in (0, 0.14)]).paint(PALE)
    glass = m.loft([[(a, b, d) for a, b in ring] for d in (0.02, 0.18)])
    if kind == "green":
        glass.paint("rustStoneDark")
        for i in range(6):
            m.box(w * (0.5 + 0.14 * (i % 3)), 1.0, 0.24).tilt(z=(12, -10)[i % 2]).at((-0.3, 0.35)[i % 2] * w, i * (top - 1.6) / 6, 0.22).paint(("leaves", "leavesLight", "steamGreen")[i % 3]).use("leaves")
    else:
        glass.paint("windowLit").use("window")
        for x in (-w * 0.5, 0, w * 0.5):
            m.box(0.09, top - (0.5 if x else 0.1), 0.08).at(x, 0, 0.2).paint(IRON)
        for k in (0.34, 0.62):
            m.box(w * 2, 0.1, 0.08).at(0, top * k, 0.2).paint(IRON)
    if kind == "door":
        m.box(1.7, 2.5, 0.16).at(0, 0, 0.2).paint(GREEN)
        m.box(0.08, 2.3, 0.05).at(0, 0, 0.38).paint(BRASS)
        m.box(2.2, 0.16, 0.9).at(0, 2.6, 0.5).paint(COPPER)
    m.box(0.36, 0.5, 0.2).at(0, top + 0.1, 0.12).paint(BRASS)
    # The pier to the right of it, with a lamp on every one.
    m.box(0.9, high - 0.7, 0.44).at(wide / 2, 0, 0.1).paint(BRICKS)
    m.box(1.1, 0.4, 0.6).at(wide / 2, 0, 0.14).paint(STONE)
    m.box(1.1, 0.3, 0.6).at(wide / 2, high - 1.9, 0.14).paint(STONE)
    m.lathe([(0.1, 0), (0.19, 0.2), (0.13, 0.42)], 6).at(wide / 2, 3.6, 0.6).paint("lantern").use("lamp")
    m.box(0.1, 0.1, 0.5).at(wide / 2, 4.05, 0.42).paint(IRON)


def terrace(m, part):
    """
    The terrace itself: its paving, and a plain wall of brick with a coping round it. The bays
    before that wall and the railing on it are the same few pieces many times over
    (`packages/content/src/places/burnishaw/terrace.ts`), so that they cost little.
    """
    box = SHAPE["boxes"][part]
    high = UP - QUAY
    for corners in SHAPE["parts"][part]["up"].values():
        corners = outline(corners)
        floor(m, corners, UP).paint(STONE)
        setts(m, box, corners, UP, (WARM, PALE, BRICKS, "ruinTop"), 0.28, 3.4)
    for n, (a, b) in enumerate(edges(TERRACE)):
        long, turn, nx, nz = frame(TERRACE, a, b)
        for u0, u1 in stretches(a, b, box, (nx * 0.6, nz * 0.6)):
            t = (u0 + u1) / 2 / long
            x, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            wide = u1 - u0
            foot = 0 if n in SHOWN else -3
            with m.group() as piece:
                m.box(wide + 0.02, high - 0.5 - foot, 0.5).at(0, foot, -0.25).paint(BRICK)
                m.box(wide + 0.02, 0.24, 0.8).at(0, high - 1.2, -0.05).paint(BRICKS)
                m.box(wide + 0.02, 0.3, 1.0).at(0, high - 0.24, -0.1).paint(PALE)
                if n not in SHOWN:
                    count = max(1, round(wide / 5))
                    for i in range(count):
                        m.box(0.8, high - 0.6 - foot, 0.4).at(-wide / 2 + wide * (i + 0.5) / count, foot, 0.1).paint(BRICKS)
            piece.turn(turn).at(x, QUAY, z)


def stretches(a, b, box, out):
    """How much of an edge lies in a part, as metres along it from a."""
    long = math.dist(a, b)
    count = max(1, round(long / 0.5))
    runs = []
    for i in range(count):
        t = (i + 0.5) / count
        if box_has(box, a[0] + (b[0] - a[0]) * t - out[0], a[1] + (b[1] - a[1]) * t - out[1]):
            u0, u1 = long * i / count, long * (i + 1) / count
            if runs and abs(runs[-1][1] - u0) < 0.01:
                runs[-1][1] = u1
            else:
                runs.append([u0, u1])
    return runs


#: How long a bay of the terrace's wall and a piece of its railing are, in metres.
BAY = 4.0


@model("burn-bay", "islet-burnishaw", variants=3, sits="ground")
def one_bay(m, v):
    """One bay of the wall under the terrace, its back at z = 0: an arch with light behind it, one grown over with green, or one with a door."""
    bay(m, BAY, UP - QUAY, ("lit", "green", "door")[v])
    m.stands()


@model("burn-railing", "islet-burnishaw", variants=2, sits="ground")
def railing(m, v):
    """The railing of the terrace along x: iron with a brass rail and gilt knobs. 0 is four metres long, 1 is two."""
    n = 2 - v
    wide = BAY * n / 2
    m.box(wide + 0.06, 0.1, 0.14).at(0, 0.94, 0).paint(BRASS)
    m.box(wide + 0.06, 0.07, 0.08).at(0, 0.2, 0).paint(IRON)
    for i in range(n):
        x = -wide / 2 + BAY / 2 * (i + 1)
        m.box(0.18, 1.12, 0.18).at(x, 0, 0).paint(IRON)
        m.box(0.24, 0.22, 0.24).at(x, 1.1, 0).paint(GOLD)
        for k in (0.5, 1.0, 1.5):
            m.box(0.07, 0.72, 0.07).at(x - k, 0.22, 0).paint(IRON)
    m.stands()


@ground("patience")
def patience(m, v):
    """The quay under the crane, with a great cogwheel laid in its stones where that stands."""
    quays(m, "patience")
    band(m, "patience", [(-40, -47.6), (60, -47.6)], 3.0, QUAY + 0.02, BRICKS, PALE)
    gearwheel(m, 2, -34, QUAY + 0.03, 8.4)
    terrace(m, "patience")


@ground("basin")
def basin(m, v):
    """The bottom of the Basin, seen through clear water."""
    ring = [(-19, -11), (33, -11), (33, 47), (-19, 47)]
    m.land(m.uneven(ring, 9, 1.0), -3.6, -5.5, 3).paint("seabedDeep")
    for x, z, r in ((-8, 6, 7), (18, 20, 9), (4, 36, 6)):
        m.land(m.uneven([(x + r * math.sin(i / 9 * math.tau), z + r * 0.7 * math.cos(i / 9 * math.tau)) for i in range(9)], 5, 0.8), -3.0, -3.7, 2).paint("seabed")


@ground("west")
def west(m, v):
    """The Long Quay: a broad walk by the water, a stripe of brick down the middle of it."""
    quays(m, "west")
    band(m, "west", [(-38, -10), (-38, 52)], 3.0, QUAY + 0.02, BRICKS, PALE)
    band(m, "west", [(-76, 4), (-38, 4)], 2.6, QUAY + 0.024, BRICKS, PALE)
    band(m, "west", [(-56, 36), (-38, 36)], 2.6, QUAY + 0.024, BRICKS, PALE)
    gearwheel(m, -38, 20, QUAY + 0.05, 3.6)


@ground("south")
def south(m, v):
    """The two arms of the harbour, with the landing on the western one."""
    quays(m, "south")
    band(m, "south", [(-46, 58), (-4, 58)], 3.0, QUAY + 0.02, BRICKS, PALE)
    band(m, "south", [(12, 58), (40, 58)], 3.0, QUAY + 0.02, BRICKS, PALE)
    gearwheel(m, -30, 58, QUAY + 0.05, 4.2)


@ground("east")
def east(m, v):
    """Brass Row, with a walk along the Basin and a street behind it."""
    quays(m, "east")
    band(m, "east", [(40, -12), (40, 58)], 3.0, QUAY + 0.02, BRICKS, PALE)
    band(m, "east", [(40, 33), (60, 33)], 2.6, QUAY + 0.024, BRICKS, PALE)
    gearwheel(m, 48, 33, QUAY + 0.05, 3.4)


@ground("yard")
def yard(m, v):
    quays(m, "yard")
    band(m, "yard", [(52, -48), (52, -60)], 2.6, QUAY + 0.024, BRICKS, PALE)
    terrace(m, "yard")


@ground("gallery")
def gallery(m, v):
    """The terrace before the glass hall."""
    terrace(m, "gallery")
    band(m, "gallery", [(-20, -62.6), (40, -62.6)], 3.0, UP + 0.02, BRICKS, PALE)
    gearwheel(m, 12, -64.6, UP + 0.05, 3.4)


@ground("court")
def court(m, v):
    """The terrace in the west: the court with the fountain, and the clock over it."""
    quays(m, "court")
    terrace(m, "court")
    band(m, "court", [(-46, -62.6), (-20, -62.6)], 3.0, UP + 0.02, BRICKS, PALE)
    gearwheel(m, -62, -42, UP + 0.03, 9.4)


@ground("half")
def half(m, v):
    quays(m, "half")


# --- The two stairs ----------------------------------------------------------------------


def flight(m, wide, long, high, n):
    """Steps that come down towards +z from a head at z = 0, between two walls with a brass rail."""
    for i in range(n):
        top = high - high * (i + 1) / (n + 1)
        m.box(wide, top + 0.3, long / n + 0.02).at(0, -0.3, long * (i + 0.5) / n).paint((PALE, STONE)[i % 2])
        if i % 2 == 0:
            m.box(wide * 0.5, 0.03, long / n * 0.9).at(0, top, long * (i + 0.5) / n).paint("canvasRed")
    for s in (-1, 1):
        x = s * (wide / 2 + 0.24)
        m.loft([[(x - 0.24, y, z) for y, z in ((-0.3, 0), (high + 0.9, 0), (0.95, long), (-0.3, long))], [(x + 0.24, y, z) for y, z in ((-0.3, 0), (high + 0.9, 0), (0.95, long), (-0.3, long))]]).paint(BRICK)
        m.loft([[(x + dx, y + dy, z) for dx, dy in ((-0.32, 0), (0.32, 0), (0.32, 0.18), (-0.32, 0.18))] for y, z in ((high + 0.9, -0.1), (0.95, long + 0.1))]).paint(PALE)
        m.box(0.8, 1.7, 0.8).at(x, -0.3, long + 0.2).paint(PALE)
        m.lathe([(0.1, 0), (0.1, 1.1), (0.34, 1.3), (0.36, 1.8), (0.1, 2.05)], 8).at(x, 1.4, long + 0.2).paint(BRASS)
        m.ball(0.34).at(x, 2.55, long + 0.2).paint("lantern").use("lamp")
        m.light(x, 3.0, long + 0.4)


@model("burn-stair", "islet-burnishaw-court", sits="ground")
def grand(m, v):
    """The broad stair in the west, with a red cloth down the middle of it."""
    s = SHAPE["stairs"]["west"]
    flight(m, s["half"] * 2, s["long"], UP - QUAY, 24)


@model("burn-stair-yard", "islet-burnishaw-yard", sits="ground")
def narrow(m, v):
    """The stair along the wall of the yard, from a landing at its head."""
    s = SHAPE["stairs"]["yard"]
    flight(m, s["half"] * 2, s["long"], UP - QUAY, 23)
    m.box(s["half"] * 2 + 0.5, UP - QUAY + 0.3, s["landing"]).at(0.24, -0.3, -s["landing"] / 2).paint(BRICKS)
    m.box(s["half"] * 2 + 0.5, 0.2, s["landing"] + 0.1).at(0.24, UP - QUAY - 0.2, -s["landing"] / 2).paint(PALE)


# --- The railway -------------------------------------------------------------------------


def straight_runs(points, box):
    """The rails in a part, as stretches that are straight enough to be drawn in one."""
    out, run = [], []
    turned = lambda a, b, c: abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) > 0.05
    ring = points + points[:1]
    for a, b in zip(ring, ring[1:]):
        if not box_has(box, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2):
            if run:
                out.append(run)
            run = []
            continue
        if run and (turned(run[-2], a, b) or math.dist(run[0], b) > 12.4):
            out.append(run)
            run = []
        run = (run or [a]) + [b]
    return [*out, run] if run else out


def railway(name):
    @model("burn-rails-" + name, "islet-burnishaw-" + name, sits="water")
    def rails(m, v):
        """The way of the little train: girders with a brass edge, sleepers and two rails."""
        for run in straight_runs(RAILS, SHAPE["boxes"][name]):
            (ax, az), (bx, bz) = run[0], run[-1]
            long = math.dist((ax, az), (bx, bz))
            with m.group() as piece:
                for s in (-1, 1):
                    m.box(0.2, 0.62, long + 0.1).at(s * 1.24, -0.74, 0).paint(IRON)
                    m.box(0.3, 0.1, long + 0.1).at(s * 1.24, -0.14, 0).paint(BRASS)
                    m.box(0.1, 0.12, long + 0.1).at(s * 0.6, 0, 0).paint("fishSilver")
                m.box(2.3, 0.1, long + 0.06).at(0, -0.3, 0).paint("steamDark")
                n = max(1, round(long / 2))
                for i in range(n):
                    m.box(1.8, 0.12, 0.34).at(0, -0.1, -long / 2 + long * (i + 0.5) / n).paint("plankDark")
            piece.turn(math.degrees(math.atan2(bx - ax, bz - az))).at((ax + bx) / 2, UP, (az + bz) / 2)
        m.stands()

    return rails


for _part in ("south", "west", "patience", "east", "yard", "court"):
    railway(_part)


@model("burn-leg", "islet-burnishaw", variants=2, sits="water")
def leg(m, v):
    """A leg of the railway: two slender iron columns that part at the top like a tree, on a foot of stone. 0 stands on a quay, 1 in the sea."""
    foot = -3.2 if v else QUAY - 0.1
    m.box(1.5, 1.7 if not v else 4.7, 1.3).at(0, foot, 0).paint(BRICKS)
    m.box(1.7, 0.24, 1.5).at(0, foot + (1.6 if not v else 4.6), 0).paint(PALE)
    base = foot + (1.8 if not v else 4.8)
    top = UP - 0.8
    m.lathe([(0.42, 0), (0.24, 0.5), (0.2, top - base - 2.6), (0.34, top - base - 2.4), (0.34, top - base - 2.1)], 8).at(0, base, 0).paint(IRON)
    m.lathe([(0.36, 0), (0.36, 0.22)], 8).at(0, base + 0.5, 0).paint(BRASS)
    m.lathe([(0.38, 0), (0.38, 0.2)], 8).at(0, top - 2.36, 0).paint(BRASS)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.loft([[(sx * r + a, y, sz * r * 2.0 + b) for a, b in ((-0.11, -0.11), (0.11, -0.11), (0.11, 0.11), (-0.11, 0.11))] for r, y in ((0.14, top - 2.2), (0.5, top - 1.1), (1.15, top + 0.1))]).paint(IRON)
    m.stands(1.3, 1.1)
