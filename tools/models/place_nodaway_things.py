"""
What stands on Nodaway (task 5.144): houses on ropes, the doors that stand alone, the rocks over the
Bay of Stars, the bed on the Nod, sheep's wall, water that has not come down yet, moons and stars.
The ground is in `place_nodaway.py`. Nothing here floats clear of what should hold it, unless it is
plainly meant to: what hangs in the air has a shape that is whole from below as well.
"""

import math

from kit import model
from near_kit import outline, ring
from overgrown import Faces, dice, flower
from place_frostspire import flat
from place_nodaway import DRIFTS, SHAPE, Y
from place_thunderhearth_things import tube


def thing(name, variants=1, sits="ground"):
    return model(name, "islet-nodaway", variants=variants, sits=sits)


def puff(m, x, y, z, r, colour, high=0.8, slot=None):
    part = m.ball(r, 1).scale(1, high, 1).turn(x * 40 + z * 17).at(x, y, z).paint(colour)
    return part.use(slot) if slot else part


# --- Ways up, ways over -----------------------------------------------------------------------------------


@thing("nod-stair", 3)
def stair(m, v):
    """The flights, down towards +z from z = 0: pale slabs, and a fat bolster along each side to fall on."""
    s = SHAPE["stairs"][("brink", "nod", "view")[v]]
    wide, long, high = s["half"] * 2, s["long"], s["from"] - s["to"]
    n = round(high / 0.33)
    for i in range(n):
        top = high - high * (i + 1) / (n + 1)
        deep = min(top + 0.3, 1.0)
        m.box(wide, deep, long / n + 0.02).at(0, top - deep, long * (i + 0.5) / n).paint(("dreamPathPale", "dreamCloudShade", "dreamPath")[i % 3])
    for side in (-1, 1):
        x = side * (wide / 2 + 0.34)
        rows = []
        for k in range(7):
            t = k / 6
            y, z = high * (1 - t) + 0.16, long * t + (0.2 if k == 6 else -0.2 if k == 0 else 0)
            rows.append([(x + 0.36 * math.cos(a), y + 0.34 * math.sin(a), z) for a in (q / 7 * math.tau for q in range(7))])
        for k, (a, b) in enumerate(zip(rows, rows[1:])):
            m.loft([a, b]).paint(("dreamRose", "dreamCloud")[k % 2] if v else ("dreamRockLight", "dreamRock")[k % 2])
        m.loft([[(x + dx, y, z) for y, z in ((-0.3, 0), (high, 0), (0.02, long), (-0.3, long))] for dx in (-0.24, 0.24)]).paint("dreamLilacDeep" if v else "dreamRockDark")
    m.stands()


@thing("nod-causeway", sits="water")
def causeway(m, v):
    """The way over the crater's water, along z: a row of flat crumbs of the rock, each resting on the next, with lights let into its edge."""
    b = SHAPE["bridges"]["causeway"]
    long, half = b["to"][0] - b["from"][0] + 0.8, b["half"]
    m.box(half * 2 - 0.3, 0.3, long).at(0, -0.36, 0).paint("dreamRockDark")
    n = 9
    for i in range(n):
        z = -long / 2 + (i + 0.5) * long / n
        w = half + 0.25 * dice(i, 3)
        spots = [(a * w * (0.96 + 0.08 * dice(i, q)), z + b_ * long / n * 0.55) for q, (a, b_) in enumerate(((-1, -0.9), (1, -0.9), (1.04, 0), (1, 0.9), (-1, 0.9), (-1.04, 0)))]
        m.loft([[(x * 0.9, -0.3, q) for x, q in spots], [(x, 0, q) for x, q in spots]]).paint(("dreamRockLight", "dreamRockPale", "dreamRockLight", "dreamRock")[i % 4])
        if i % 2:
            for side in (-1, 1):
                m.box(0.16, 0.1, 0.5).at(side * (half - 0.05), 0, z).paint("dreamSeam").use("flame")
    m.cylinder(0.5, 1.2, 7).at(0, -1.5, -long * 0.22).paint("dreamRockDark")
    m.cylinder(0.5, 1.2, 7).at(0, -1.5, long * 0.22).paint("dreamRockDark")


@thing("nod-drift", 5, sits="air")
def drift(m, v):
    """One of the rocks over the Bay: a lawn on top, and under it a rock that runs out to a point, with light in it."""
    one = DRIFTS[v]
    line = [(x - one["x"], z - one["z"]) for x, z in outline(one["line"])]
    n, faces, glow = len(line), Faces(), Faces()
    r = one["r"]
    rows = ((1.0, 0.0), (1.05, -0.3), (0.94, -r * 0.3), (0.62, -r * 0.66), (0.3, -r * 1.04))
    tip = (0.3, -r * 1.34, -0.2)
    at = lambda k, i: (line[i][0] * rows[k][0] * (1 + 0.14 * (dice(i, k, v) - 0.5) * (k > 1)), rows[k][1] * (1 + 0.24 * (dice(i, k, v + 9) - 0.5) * (k > 1)), line[i][1] * rows[k][0] * (1 + 0.14 * (dice(i, k, v) - 0.5) * (k > 1)))
    for i in range(n):
        j = (i + 1) % n
        out = (line[i][0], -0.5, line[i][1])
        faces.add("dreamTurf", [(0, 0.0, 0), at(0, i), at(0, j)], (0, 1, 0))
        for k in range(4):
            colour = "dreamTurfDeep" if k == 0 else ("dreamRockPale", "dreamRockLight", "dreamRock", "dreamRock")[int(dice(i, k, v + 2) * 4)] if k < 3 else ("dreamRockDark", "dreamRock")[i % 2]
            faces.add(colour, [at(k, i), at(k, j), at(k + 1, j), at(k + 1, i)], out)
        faces.add("dreamRockDark", [at(4, i), at(4, j), tip], out)
        if i % 3 == 0:
            a, b = at(1, i), at(3, i)
            s = 0.1
            tx, tz = -line[i][1] / r, line[i][0] / r
            p = lambda q, w: (q[0] * 1.05 + tx * w, q[1], q[2] * 1.05 + tz * w)
            mid = tuple((c + d) / 2 * 1.06 for c, d in zip(a, b))
            glow.add("dreamSeam", [p(mid, -s), p(mid, s), p(b, s * 1.6), p(b, -s * 1.6)], out)
    faces.put(m)
    glow.put(m, "flame")
    for k in range(9):
        a, far, size = k * 2.4 + v, r * 0.66 * math.sqrt((k + 0.4) / 9), r * (0.1 + 0.12 * dice(k, v, 7))
        flat(m, [(far * math.sin(a) + p * size * (0.7 + 0.6 * dice(k, j, v)), far * math.cos(a) + q * size * (0.7 + 0.6 * dice(k, j, v))) for j, (p, q) in enumerate(ring(1, 7))], 0.02 + 0.004 * k).paint(("dreamTurfPale", "dreamTurfDeep", "dreamLilac", "dreamRose")[(k + v) % 4])
    # The grass hangs over the edge here and there.
    hang = Faces()
    for i in range(0, n, 2):
        x, z = line[i]
        far = math.hypot(x, z) or 1
        nx, nz = x / far, z / far
        for q in (-0.5, 0, 0.5):
            px, pz = x * 1.03 - nz * q, z * 1.03 + nx * q
            hang.add(("dreamTurfPale", "dreamRose", "dreamTurfDeep")[i % 3], [(px - nz * 0.16, 0.02, pz + nx * 0.16), (px + nz * 0.16, 0.02, pz - nx * 0.16), (px + nx * 0.16, -0.7 - 0.7 * dice(i, q, v), pz + nz * 0.16)], (nx, 0.2, nz))
    hang.put(m)


@thing("nod-pad", sits="air")
def pad(m, v):
    """The stone that one leaps from: round and pale, with an arrow's worth of moss on it, and light round its foot."""
    m.cylinder(1.0, 0.1, 12).paint("dreamSeam").use("flame")
    m.lathe([(0.9, 0.08), (0.94, 0.16), (0.8, 0.22)], 12).paint("dreamMoon")
    flat(m, ring(0.56, 10), 0.235).paint("dreamMoonBlue")
    flat(m, ring(0.3, 8), 0.245).paint("dreamSeamHot").use("flame")


# --- Forty Winks ----------------------------------------------------------------------------------------------


@thing("nod-house", 3)
def house(m, v):
    """
    The houses of Forty Winks: a round room like a bolster set on end, under a roof as full of air as a
    balloon. Four ropes go from the roof to pegs in the turf, or it would be off. The door is at +z.
    """
    r, high = ((2.3, 2.3), (2.0, 2.7), (2.7, 2.3))[v]
    wall = ("dreamCloud", "dreamMoonBlue", "dreamPath")[v]
    roof = (("dreamRose", "dreamCloud"), ("dreamLilac", "dreamMoon"), ("dreamWater", "dreamCloud"))[v]
    m.lathe([(r + 0.1, -0.2), (r + 0.3, 0.16), (r + 0.1, 0.44)], 12).paint("dreamRock")
    m.lathe([(r, 0.4), (r + 0.12, high * 0.5), (r, high)], 12).paint(wall)
    m.lathe([(r + 0.06, high - 0.16), (r + 0.16, high), (r + 0.06, high + 0.12)], 12).paint("dreamLilacDeep")
    faces, sides = Faces(), 16
    rows = ((r * 0.92, high + 0.05), (r + 0.62, high + 0.62), (r + 0.92, high + 1.5), (r + 0.66, high + 2.5), (r * 0.74, high + 3.3), (r * 0.26, high + 3.66))
    at = lambda k, i: (rows[k][0] * math.sin(i / sides * math.tau), rows[k][1], rows[k][0] * math.cos(i / sides * math.tau))
    for i in range(sides):
        a = (i + 0.5) / sides * math.tau
        for k in range(len(rows) - 1):
            faces.add(roof[(i // 2) % 2], [at(k, i), at(k, i + 1), at(k + 1, i + 1), at(k + 1, i)], (math.sin(a), (-0.9, -0.3, 0.3, 0.9, 2)[k], math.cos(a)))
        faces.add("dreamSeam", [at(5, i), at(5, i + 1), (0, rows[5][1] + 0.14, 0)], (0, 1, 0))
    faces.put(m)
    m.ball(0.2, 1).at(0, rows[5][1] + 0.28, 0).paint("dreamSeam")
    for k in range(4):
        a = k / 4 * math.tau + math.pi / 4
        s, c = math.sin(a), math.cos(a)
        top, foot = (r + 0.9, high + 1.5), (r + 1.45, 0.3)
        tube(m, (s * top[0], top[1], c * top[0]), (s * foot[0], foot[1], c * foot[0]), 0.045, 0.045, "woodPale", 4)
        m.box(0.16, 0.56, 0.16).tilt(x=0).at(s * foot[0], -0.16, c * foot[0]).paint("dreamRockDark")
        m.ball(0.13, 1).at(s * top[0], top[1], c * top[0]).paint("dreamLilacDeep")
    # The door with a half moon in it, a step, and two round windows.
    m.box(1.3, 1.9, 0.4).at(0, 0, r - 0.04).paint("dreamLilacDeep")
    m.cylinder(0.65, 0.4, 10).tilt(x=90).at(0, 1.86, r - 0.24).paint("dreamLilacDeep")
    m.box(0.98, 1.72, 0.12).at(0, 0.04, r + 0.14).paint(("dreamRoseDeep", "dreamNight", "dreamTurfDeep")[v])
    m.cylinder(0.49, 0.12, 10).tilt(x=90).at(0, 1.74, r + 0.14).paint(("dreamRoseDeep", "dreamNight", "dreamTurfDeep")[v])
    m.ball(0.07, 0).at(0.32, 0.95, r + 0.3).paint("dreamSeam")
    m.cylinder(0.2, 0.05, 8).tilt(x=90).at(0, 1.66, r + 0.24).paint("dreamMoon").use("window")
    m.box(1.5, 0.14, 0.7).at(0, 0, r + 0.6).paint("dreamPathPale")
    for turn in (-58, 58, 180):
        t = math.radians(turn)
        m.cylinder(0.52, 0.14, 10).tilt(x=90).turn(turn).at((r + 0.02) * math.sin(t), 1.5, (r + 0.02) * math.cos(t)).paint("dreamLilacDeep")
        m.cylinder(0.38, 0.14, 10).tilt(x=90).turn(turn).at((r + 0.08) * math.sin(t), 1.5, (r + 0.08) * math.cos(t)).paint("lantern").use("window")
    m.stands((r + 0.3) * 2)


@thing("nod-stall")
def stall(m, v):
    """The shop of Forty Winks: a counter like a made bed, a quilt for an awning on four turned posts, and a lamp under it. It faces +z."""
    m.box(3.6, 0.9, 0.9).at(0, 0, 0.5).paint("dreamCloud")
    m.box(3.8, 0.16, 1.1).at(0, 0.9, 0.5).paint("dreamRose")
    for k in range(6):
        m.box(0.3, 0.17, 1.12).at(-1.5 + k * 0.6, 0.9, 0.5).paint("dreamCloud")
    for x in (-1.8, 1.8):
        for z, y in ((0.95, 2.6), (-1.1, 3.0)):
            m.lathe([(0.12, 0), (0.09, 0.4), (0.13, 0.7), (0.08, 1.2), (0.08, y)], 6).at(x, 0, z).paint("dreamLilacDeep")
            m.ball(0.17, 1).at(x, y + 0.1, z).paint("dreamSeam")
    for i in range(6):
        for j in range(4):
            x0, x1 = -2 + i * 4 / 6, -2 + (i + 1) * 4 / 6
            z0, z1 = -1.3 + j * 0.62, -1.3 + (j + 1) * 0.62
            y = lambda x, z: 3.02 - (z + 1.3) * 0.17 - 0.16 * math.cos(x / 2 * math.pi / 2)
            m.loft([[(x, y(x, z) - 0.07, z) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))], [(x, y(x, z), z) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]]).paint((("dreamRose", "dreamCloud", "dreamLilac"), ("dreamWater", "dreamSeam", "dreamCloud"))[j % 2][(i + j) % 3])
    # What is sold: a pillow, two jars with a star in them, a rolled quilt.
    m.ball(0.34, 1).scale(1.2, 0.5, 0.9).at(-1.1, 1.24, 0.5).paint("dreamCloud")
    for x in (0.2, 0.7):
        m.lathe([(0.14, 1.07), (0.18, 1.2), (0.16, 1.44), (0.1, 1.5)], 7).at(x, 0, 0.5).paint("dreamWaterPale")
        m.ball(0.08, 0).at(x, 1.58, 0.5).paint("dreamSeam").use("flame")
    m.cylinder(0.2, 0.7, 7).tilt(z=90).at(1.7, 1.26, 0.5).paint("dreamLilac")
    m.box(0.04, 0.5, 0.04).at(0, 2.3, 0.1).paint("dreamLilacDeep")
    m.ball(0.2, 1).at(0, 2.24, 0.1).paint("lantern").use("lamp")
    m.light(0, 2.2, 0.3)
    m.stands(3.8, 2.4)


@thing("nod-lamp")
def lamp(m, v):
    """A lamp of the island: a bent stalk, and a small star on a thread at the end of it."""
    m.lathe([(0.32, 0), (0.22, 0.14), (0.1, 0.3)], 8).paint("dreamRock")
    path = [(0, 0.1, 0.085), (-0.05, 1.1, 0.075), (0.02, 1.9, 0.07), (0.26, 2.4, 0.06), (0.6, 2.52, 0.05), (0.84, 2.36, 0.04)]
    for (x0, y0, r0), (x1, y1, r1) in zip(path, path[1:]):
        tube(m, (x0, y0, 0), (x1, y1, 0), r0, r1, "dreamLilacDeep", 5)
    tube(m, (0.84, 2.38, 0), (0.84, 2.1, 0), 0.02, 0.02, "dreamCloud", 3)
    star(m, 0.84, 1.88, 0, 0.3, "lamp")
    m.light(0.84, 1.9, 0)
    m.stands(0.5)


def star(m, x, y, z, r, slot="flame", colour="dreamSeamHot"):
    """A star in the round: six points, so that it is one from every side."""
    faces = Faces()
    inner = r * 0.36
    for dx, dy, dz in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)):
        u, w = ((0, 1, 0), (0, 0, 1)) if dx else ((1, 0, 0), (0, 0, 1)) if dy else ((1, 0, 0), (0, 1, 0))
        tip = (x + dx * r, y + dy * r, z + dz * r)
        base = [tuple(c + d * inner * 0.55 + (p * a + q * b) * inner for c, d, p, q in zip((x, y, z), (dx, dy, dz), u, w)) for a, b in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
        for k in range(4):
            a, b = base[k], base[(k + 1) % 4]
            faces.add(colour if (k + (dy > 0)) % 2 else "dreamSeam", [a, b, tip], tuple((p + q) / 2 - c + d * 0.01 for p, q, c, d in zip(a, b, (x, y, z), (dx, dy, dz))))
    faces.put(m, slot)


@thing("nod-star", 3, sits="air")
def hung_star(m, v):
    """The stars that are out by day as well: small ones, and one with a ring."""
    star(m, 0, 0, 0, (0.34, 0.24, 0.3)[v])
    if v == 2:
        faces = Faces()
        for i in range(10):
            a, b = i / 10 * math.tau, (i + 1) / 10 * math.tau
            for up in (1, -1):
                faces.add("dreamMoonBlue", [(r * math.cos(t), 0.16 * math.sin(t) + 0.005 * up, r * math.sin(t)) for r, t in ((0.4, a), (0.54, a), (0.54, b), (0.4, b))], (0, up, 0))
        faces.put(m, "flame")


@thing("nod-moon", 4, sits="air")
def moon(m, v):
    """The huge moons over the shores: a full one with a face that is asleep, a crescent, one with a ring, and a small blue one."""
    r = (9.0, 8.0, 7.0, 4.6)[v]
    if v == 1:
        faces = Faces()
        n, half = 18, 9
        # A crescent in the round: a fat horn that thins towards both tips.
        rows = []
        for i in range(n + 1):
            a = -2.1 + 4.2 * i / n
            fat = r * 0.34 * math.cos(a / 2.1 * math.pi / 2) ** 0.8 + 0.04
            cx, cy = -math.cos(a) * r * 0.78, math.sin(a) * r * 0.95
            rows.append([(cx - math.cos(a) * fat * math.cos(t), cy + math.sin(a) * fat * math.cos(t), fat * 0.8 * math.sin(t)) for t in (q / half * math.tau for q in range(half))])
        for i in range(n):
            for q in range(half):
                p = (q + 1) % half
                mid = [(rows[i][q][c] + rows[i + 1][p][c]) / 2 - sum(s[c] for s in rows[i]) / half for c in range(3)]
                faces.add(("dreamMoon", "dreamMoon", "dreamSeamHot", "dreamMoonShade")[int(dice(i, q, 3) * 4)], [rows[i][q], rows[i][p], rows[i + 1][p], rows[i + 1][q]], mid)
        faces.put(m, "flame")
        return
    tones = (("dreamMoon", "dreamMoon", "dreamMoonShade"), (), ("dreamRose", "dreamPathPale", "dreamRose"), ("dreamMoonBlue", "dreamWaterPale", "dreamMoonBlue"))[v]
    faces, sides, rows = Faces(), 20, 12
    spot = lambda i, k: (r * math.cos(-math.pi / 2 + k / rows * math.pi) * math.sin(i / sides * math.tau), r * math.sin(-math.pi / 2 + k / rows * math.pi), r * math.cos(-math.pi / 2 + k / rows * math.pi) * math.cos(i / sides * math.tau))
    for k in range(rows):
        for i in range(sides):
            a, b, c, d = spot(i, k), spot(i + 1, k), spot(i + 1, k + 1), spot(i, k + 1)
            face = [a, b, c, d] if 0 < k < rows - 1 else [a, c, d] if k == 0 else [a, b, c]
            band = k % 3 if v == 2 else int(dice(i // 2, k // 2, v) * 2.6)
            faces.add(tones[band], face, tuple((p + q) / 2 for p, q in zip(a, c)))
    faces.put(m, "flame")
    if v == 0:
        # Asleep: two lids, a mouth, and a blush, on the side of the first camera.
        for s in (-1, 1):
            for k in range(5):
                t = (k - 2) / 2
                m.box(0.9, 0.34, 0.3).tilt(z=t * 24 * 1).at(s * 2.7 + t * 1.5, 1.5 - 0.5 * (1 - t * t), math.sqrt(max(0, r * r - (s * 2.7 + t * 1.5) ** 2 - 1.5)) - 0.05).paint("dreamLilacDeep")
            m.cylinder(0.9, 0.2, 8).tilt(x=90).at(s * 4.3, -1.2, math.sqrt(r * r - 4.3 ** 2 - 1.5) - 0.1).paint("dreamRose").use("flame")
        for k in range(5):
            t = (k - 2) / 2
            m.box(0.6, 0.3, 0.3).tilt(z=t * 30).at(t * 1.0, -2.0 - 0.4 * (1 - t * t), math.sqrt(r * r - t * t - 4) - 0.02).paint("dreamLilacDeep")
    if v == 2:
        belt = Faces()
        for i in range(28):
            a, b = i / 28 * math.tau, (i + 1) / 28 * math.tau
            for r0, r1, colour in ((1.3, 1.52, "dreamSeamHot"), (1.58, 1.9, "dreamLilac")):
                for up in (1, -1):
                    belt.add(colour, [(r * q * math.cos(t), r * 0.34 * q * math.cos(t) * 0.5 + 0.02 * up, r * q * math.sin(t)) for q, t in ((r0, a), (r1, a), (r1, b), (r0, b))], (0, up, 0))
        belt.put(m, "flame")


# --- Doors, the bed, the wall --------------------------------------------------------------------------------


DOOR_PAINTS = (("dreamRoseDeep", "dreamRose"), ("dreamNight", "dreamMoonBlue"), ("dreamSeam", "dreamMoon"), ("dreamRock", "dreamRockPale"), ("dreamTurfDeep", "dreamTurfPale"), ("dreamCloudShade", "dreamCloud"))


@thing("nod-door", 6)
def door(m, v):
    """A door that stands by itself on a doorstep, in its frame, a little open, with stars behind it. One goes in at +z."""
    main, light = DOOR_PAINTS[v]
    m.box(2.6, 0.2, 1.9).paint("dreamPathPale")
    m.box(2.0, 0.14, 0.7).at(0, 0, 1.2).paint("dreamPath")
    for s in (-1, 1):
        m.box(0.26, 2.9, 0.4).at(s * 0.95, 0.2, 0).paint(light)
        m.box(0.42, 0.24, 0.52).at(s * 0.95, 0.2, 0).paint(main)
        m.ball(0.17, 1).at(s * 0.95, 3.42, 0).paint("dreamSeam")
    m.box(2.3, 0.28, 0.46).at(0, 3.05, 0).paint(main)
    m.prism(1.7, 0.5, 0.36).at(0, 3.33, 0).paint(light)
    # What is behind it: night with stars in it, on both sides.
    m.box(1.66, 2.85, 0.08).at(0, 0.2, -0.06).paint("dreamNight").use("glow")
    for k in range(9):
        x, y = -0.7 + 1.4 * dice(k, v, 1), 0.5 + 2.3 * dice(k, v, 2)
        size = 0.07 + 0.06 * dice(k, v, 3)
        for z in (0.0, -0.12):
            m.box(size, size, 0.05).tilt(z=45).at(x, y, z).paint("dreamSeamHot").use("flame")
    # The door itself, hung on the left and ajar.
    with m.group() as leaf:
        m.box(1.6, 2.7, 0.14).at(0.8, 0, 0).paint(main)
        for y, h in ((0.25, 0.9), (1.4, 1.0)):
            m.box(1.1, h, 0.05).at(0.8, y, 0.09).paint(light)
        m.ball(0.1, 0).at(1.42, 1.25, 0.15).paint("dreamSeam")
    leaf.turn(-62).at(-0.8, 0.24, 0.24)
    m.light(0, 1.6, 0.9)
    m.stands(2.6, 0.9)


@thing("nod-rock-door")
def rock_door(m, v):
    """The way into the asteroid: a round hole in a collar of pale rock, warm light in it, and crystals about it. It faces +z."""
    n = 14
    for i in range(n):
        a = -0.5 + (math.pi + 1.0) * i / (n - 1)
        x, y = 1.72 * math.cos(a), 1.5 + 1.72 * math.sin(a)
        m.rock(0.56 + 0.16 * dice(i, 2), 0.2, 1).turn(i * 51).at(x, y - 0.3, 0.1).paint(("dreamRockLight", "dreamRockPale", "dreamRock")[i % 3])
    m.cylinder(1.6, 0.3, 14).tilt(x=90).at(0, 1.5, -0.3).paint("dreamSeam").use("flame")
    m.cylinder(1.1, 0.3, 12).tilt(x=90).at(0, 1.4, -0.24).paint("dreamSeamHot").use("flame")
    m.box(2.6, 0.16, 1.2).at(0, 0, 0.5).paint("dreamRockPale")
    for x, h, t in ((-2.3, 1.9, 14), (-2.0, 1.1, 30), (2.3, 1.5, -16), (2.7, 0.9, -28)):
        m.cone(0.28, h, 4).tilt(z=t).at(x, 0, 0.5).paint("dreamWaterPale" if h > 1.2 else "dreamMoonBlue")
    m.light(0, 1.6, 1.0)
    m.stands(3.4, 0.9)


@thing("nod-bed")
def bed(m, v):
    """The bed on the Nod: made, for somebody nine metres long, with a moon on its head board and one corner turned down. Its foot is at +z."""
    for x in (-3.1, 3.1):
        for z, h in ((-4.6, 3.6), (4.6, 1.7)):
            m.lathe([(0.34, 0), (0.22, 0.5), (0.34, 0.9), (0.24, h)], 8).at(x, 0, z).paint("dreamLilacDeep")
            m.ball(0.44, 1).at(x, h + 0.26, z).paint("dreamSeam")
    m.box(6.2, 2.0, 0.34).at(0, 1.1, -4.6).paint("dreamLilac")
    m.cylinder(1.7, 0.34, 14).tilt(x=90).at(0, 3.0, -4.77).paint("dreamLilac")
    m.cylinder(1.1, 0.1, 14).tilt(x=90).at(0, 3.1, -4.4).paint("dreamMoon").use("window")
    m.box(6.2, 0.9, 0.3).at(0, 0.5, 4.6).paint("dreamLilac")
    m.box(6.0, 0.5, 9).at(0, 0.45, 0).paint("dreamRockLight")
    m.box(5.8, 0.6, 8.8).at(0, 0.95, 0).paint("dreamCloud")
    for i in range(6):
        for j in range(6):
            m.box(1.02, 0.24, 1.02).at(-2.55 + i * 1.02, 1.5 + 0.06 * dice(i, j), -0.85 + j * 1.02).paint(("dreamRose", "dreamCloud", "dreamWater", "dreamSeam", "dreamLilac", "dreamTurf")[(i * 2 + j * 5 + (i * j) % 3) % 6])
        m.box(1.02, 0.6, 0.2).at(-2.55 + i * 1.02, 1.0, 4.42).paint(("dreamLilac", "dreamRose")[i % 2])
    for s in (-1, 1):
        for j in range(6):
            m.box(0.2, 0.9, 1.02).at(s * 3.04, 0.75, -0.85 + j * 1.02).paint(("dreamRose", "dreamLilac", "dreamWater")[(j + (s > 0)) % 3])
    m.box(6.1, 0.3, 0.9).at(0, 1.52, -1.7).paint("dreamCloud")
    for x in (-1.45, 1.45):
        m.ball(1.3, 1).scale(1.05, 0.42, 0.72).at(x, 1.85, -3.3).paint("dreamCloud")
    # Slippers, each as long as a rowing boat is wide.
    for x in (3.9, 4.9):
        m.ball(0.5, 1).scale(0.8, 0.5, 1.6).at(x, 0.2, 2.6).paint("dreamRoseDeep")
        m.ball(0.3, 1).at(x, 0.5, 3.1).paint("dreamCloud")
    m.stands(6.6, 9.6)


@thing("nod-pillow", 3)
def pillow(m, v):
    """Pillows the size of a boulder, one on another as they fell."""
    for k, (x, y, z, r, t) in enumerate((((0, 0.5, 0, 1.3, 10), (0.4, 1.3, 0.1, 1.0, -14)), ((0, 0.45, 0, 1.15, -12),), ((0, 0.5, 0, 1.25, 8), (1.5, 0.42, 0.7, 1.0, -10), (0.6, 1.2, 0.3, 0.95, 20)))[v]):
        colour = ("dreamCloud", "dreamRose", "dreamMoonBlue")[(k + v) % 3]
        corners = lambda y_, s: [(x + a * r * s, y_, z + b * r * 0.72 * s) for a, b in ((-1, -1), (0, -0.84), (1, -1), (0.86, 0), (1, 1), (0, 0.84), (-1, 1), (-0.86, 0))]
        m.loft([corners(y - 0.42, 0.62), corners(y, 1.0), corners(y + 0.42, 0.62)]).paint(colour)
    m.stands((2.3, 2.0, 3.4)[v], (1.8, 1.6, 2.4)[v])


@thing("nod-wall")
def wall(m, v):
    """The wall that the sheep go over, along x: dry stones with a low place in the middle, worn quite smooth."""
    n = 16
    for i in range(n):
        x = -6.4 + i * 12.8 / (n - 1)
        rows = 2 if abs(x) < 1.4 else 3 if abs(x) < 2.8 else 4
        for k in range(rows):
            off = 0.4 if k % 2 else 0
            m.box(0.84, 0.34, 0.8 - 0.07 * k).turn((dice(i, k) - 0.5) * 8).at(x + off * 0.5, k * 0.33, 0).paint(("dreamRockPale", "dreamCloudShade", "dreamRockLight", "dreamPath")[int(dice(i, k, 2) * 4)])
        if rows == 4 and i % 2:
            m.ball(0.3, 1).scale(1.3, 0.5, 1).at(x, 1.38, 0).paint("dreamTurfDeep")
    for x in (-6.9, 6.9):
        m.lathe([(0.3, 0), (0.24, 1.9)], 7).at(x, 0, 0).paint("dreamLilacDeep")
        star(m, x, 2.3, 0, 0.36, "lamp")
    m.stands(13.4, 0.8)


@thing("nod-sheep", 2, sits="air")
def sheep(m, v):
    """A sheep, towards +z: wool with a dark face, legs tucked for the jump or stretched out behind."""
    wool = "dreamCloud"
    m.ball(0.62, 1).scale(0.86, 0.8, 1.16).at(0, 0.9, 0).paint(wool).use("glow")
    for x, y, z in ((0.3, 1.16, 0.24), (-0.3, 1.16, 0.2), (0, 1.26, -0.24), (0.34, 0.86, -0.4), (-0.34, 0.86, -0.4)):
        m.ball(0.3, 1).at(x, y, z).paint(wool if x else "dreamCloudShade").use("glow")
    m.box(0.36, 0.42, 0.44).at(0, 1.0, 0.78).paint("dreamRockDark")
    m.ball(0.22, 1).at(0, 1.44, 0.72).paint(wool).use("glow")
    for s in (-1, 1):
        m.box(0.26, 0.1, 0.14).tilt(z=s * -20).at(s * 0.28, 1.26, 0.72).paint("dreamRockDark")
        # Shut, every one of them.
        m.box(0.12, 0.04, 0.03).at(s * 0.1, 1.24, 1.01).paint("dreamCloud")
        for z, t in ((0.42, -50 if v == 0 else -70), (-0.42, 40 if v == 0 else 70)):
            m.box(0.13, 0.56, 0.13).tilt(x=180 + t).at(s * 0.24, 0.62, z).paint("dreamRockDark")
    m.ball(0.16, 1).at(0, 1.02, -0.76).paint(wool).use("glow")


@thing("nod-tally")
def tally(m, v):
    """The board of the Long Count: strokes in fives as far as thirty-nine, and then a line that runs off the edge."""
    for x in (-1.0, 1.0):
        m.box(0.16, 2.3, 0.16).at(x, 0, 0).paint("dreamLilacDeep")
    m.box(2.5, 1.4, 0.12).at(0, 0.8, 0.02).paint("dreamNight")
    m.box(2.7, 0.14, 0.24).at(0, 2.2, 0.02).paint("dreamRockPale")
    for row in range(2):
        for g in range(4):
            for k in range(4):
                if row == 1 and g == 3 and k > 2:
                    continue
                m.box(0.05, 0.36, 0.03).at(-1.06 + g * 0.56 + k * 0.1, 1.64 - row * 0.5, 0.1).paint("dreamCloud")
            m.box(0.48, 0.05, 0.03).tilt(z=28).at(-0.9 + g * 0.56, 1.8 - row * 0.5, 0.12).paint("dreamCloud")
    m.box(0.9, 0.05, 0.03).tilt(z=-16).at(0.8, 0.96, 0.1).paint("dreamCloud")
    m.stands(2.4, 0.4)


@thing("nod-hammock")
def hammock(m, v):
    """A seat for two hung between two bent posts. It faces +z."""
    for s in (-1, 1):
        for (x0, y0), (x1, y1) in zip(((1.5, 0), (1.62, 0.8), (1.5, 1.5)), ((1.62, 0.8), (1.5, 1.5), (1.24, 1.9))):
            tube(m, (s * x0, y0, 0), (s * x1, y1, 0), 0.1, 0.09, "dreamLilacDeep", 5)
        m.rock(0.3, 0.2, 1).at(s * 1.5, 0, 0).paint("dreamRockLight")
    n = 7
    y = lambda x: 0.5 + 0.9 * (abs(x) / 1.24) ** 2
    for i in range(n):
        x0, x1 = -1.24 + 2.48 * i / n, -1.24 + 2.48 * (i + 1) / n
        fat = lambda x: 0.36 * (1 - (abs(x) / 1.4) ** 2) + 0.06
        m.loft([[(x, y(x) - 0.05, -fat(x)), (x, y(x) - 0.05, fat(x)), (x, y(x) + 0.03, fat(x)), (x, y(x) + 0.03, -fat(x))] for x in (x0, x1)]).paint(("dreamRose", "dreamCloud", "dreamWater")[i % 3])
    m.ball(0.3, 1).scale(1.1, 0.6, 0.8).at(-0.6, 0.86, 0).paint("dreamCloud")
    m.stands(3.2, 0.7)


@thing("nod-stitch", 2)
def stitch(m, v):
    """Where the turf has been sewn to the rock's own rim: fat woollen stitches across a seam that lies along x."""
    m.box(4.4, 0.05, 0.2).paint("dreamTurfDeep")
    for k in range(7):
        m.box(0.2, 0.14, 1.1).turn(14 if v else -14).at(-1.9 + k * 0.64, 0.01, 0).paint(("dreamRoseDeep", "dreamCloud")[v])


# --- Water that stayed up -----------------------------------------------------------------------------------


@thing("nod-pond")
def pond(m, v):
    """
    The pond that never came down: a fat lens of water in the air over the hollow that it lay in, and
    a few drops on their way up. Its face is drawn by the page with every other pool.
    """
    line = [(x - SHAPE["hung"]["x"], z - SHAPE["hung"]["z"]) for x, z in outline(SHAPE["hung"]["line"])]
    n, up = len(line), Y["hung"] - Y["lawn"]
    flat(m, [(x * 0.98, z * 0.98) for x, z in line], 0.03).paint("dreamSandShade")
    flat(m, [(x * 0.74 + 0.2, z * 0.74) for x, z in line], 0.05).paint("dreamLilac")
    flat(m, [(x * 0.44 + 0.3, z * 0.44 - 0.2) for x, z in line], 0.07).paint("dreamLilacDeep")
    faces = Faces()
    rows = ((0.97, 0.06), (1.03, -0.24), (0.94, -0.6), (0.7, -0.98), (0.36, -1.2))
    for i in range(n):
        j = (i + 1) % n
        out = (line[i][0], -1.2, line[i][1])
        for k in range(len(rows) - 1):
            p = [(line[e][0] * rows[q][0], up + rows[q][1], line[e][1] * rows[q][0]) for e, q in ((i, k), (j, k), (j, k + 1), (i, k + 1))]
            faces.add(("dreamCloud", "dreamWaterPale", "dreamWater", "dreamWater")[k] if (i + k) % 5 else "dreamWaterPale", p, (out[0], 1.4 if k == 0 else -1.2 * k, out[2]))
        faces.add("dreamMoonBlue", [(line[i][0] * 0.36, up - 1.2, line[i][1] * 0.36), (line[j][0] * 0.36, up - 1.2, line[j][1] * 0.36), (0, up - 1.28, 0)], (0, -1, 0))
    faces.put(m, "glow")
    for k in range(6):
        a, r = k * 1.05 + 0.4, 2.2 + 3.2 * dice(k, 4)
        puff(m, r * math.sin(a), 0.5 + 0.9 * dice(k, 5), r * math.cos(a), 0.12 + 0.12 * dice(k, 6), "dreamWaterPale", 1.1, "glow")


@thing("nod-drop", 3, sits="air")
def drop(m, v):
    """Drops that hang: a large one, a string of three, and a small puddle that lies on nothing."""
    if v == 0:
        m.ball(0.62, 2).scale(1, 0.9, 1).paint("dreamWater").use("glow")
        puff(m, -0.2, 0.42, 0.24, 0.16, "dreamCloud", 1, "glow")
        puff(m, 0.8, -0.34, 0.3, 0.16, "dreamWaterPale", 1, "glow")
    elif v == 1:
        for y, r in ((0, 0.34), (0.62, 0.24), (1.06, 0.15)):
            puff(m, 0.1 * y, y, 0, r, "dreamWater", 1, "glow")
            puff(m, 0.1 * y - r * 0.3, y + r * 0.56, r * 0.4, r * 0.3, "dreamCloud", 1, "glow")
    else:
        spots = [(a * (0.9 + 0.2 * dice(i, 3)), b * 0.7 * (0.9 + 0.2 * dice(i, 4))) for i, (a, b) in enumerate(ring(1, 10))]
        m.loft([[(x * 0.5, -0.24, z * 0.5) for x, z in spots], [(x, 0, z) for x, z in spots], [(x * 0.9, 0.1, z * 0.9) for x, z in spots]]).paint("dreamWater").use("glow")
        flat(m, [(x * 0.5 - 0.2, z * 0.4 - 0.1) for x, z in spots], 0.115).paint("dreamWaterPale").use("glow")


@thing("nod-ribbon", 3, sits="air")
def ribbon(m, v):
    """Water that was poured and has not landed: a wave, a ring that is not closed, and a slow S, each with drops at its ends."""
    n, half = 16, 6
    if v == 0:
        path = [(-3.6 + 7.2 * t, 0.7 * math.sin(t * 9), 0.9 * math.sin(t * 5 + 0.6)) for t in (i / n for i in range(n + 1))]
    elif v == 1:
        path = [(2.1 * math.sin(a), 0.5 + 0.9 * math.sin(a * 0.5), 2.1 * math.cos(a)) for a in (0.5 + 5.0 * i / n for i in range(n + 1))]
    else:
        path = [(1.5 * math.sin(t * 6.4), -1.3 + 3.4 * t, 1.5 * math.cos(t * 6.4)) for t in (i / n for i in range(n + 1))]
    faces, shine, rows = Faces(), Faces(), []
    for i, (x, y, z) in enumerate(path):
        a, b = path[max(0, i - 1)], path[min(n, i + 1)]
        dx, dz = b[0] - a[0], b[2] - a[2]
        far = math.hypot(dx, dz) or 1
        fat = (0.1 + 0.34 * math.sin(math.pi * i / n) ** 0.7) * (0.82 + 0.36 * dice(i, v, 5))
        rows.append([(x + dz / far * fat * 1.25 * math.cos(t), y + fat * 0.7 * math.sin(t), z - dx / far * fat * 1.25 * math.cos(t)) for t in (q / half * math.tau for q in range(half))])
    for i in range(n):
        mid = [sum(p[c] for p in rows[i]) / half for c in range(3)]
        for q in range(half):
            p = (q + 1) % half
            face = [rows[i][q], rows[i][p], rows[i + 1][p], rows[i + 1][q]]
            out = [sum(one[c] for one in face) / 4 - mid[c] for c in range(3)]
            (shine if q == 1 and i % 5 else faces).add(("dreamWaterPale", "dreamCloud", "dreamWaterPale", "dreamWater", "dreamWater", "dreamWater")[q], face, out)
    faces.put(m)
    shine.put(m, "glow")
    for (x, y, z), (px, py, pz) in ((path[0], path[1]), (path[-1], path[-2])):
        for k, r in enumerate((0.17, 0.1)):
            far = 2.2 + 1.9 * k
            puff(m, x + (x - px) * far, y + (y - py) * far - 0.1 * k, z + (z - pz) * far, r, "dreamWater", 1, "glow")


@thing("nod-islet", 5, sits="air")
def islet(m, v):
    """Small rocks that drift over the meadows with the turf they took along: with a tree, with flowers, a bare one, three in a row, and one that drips upwards."""
    def rock(x0, y0, z0, r, seed):
        n, faces, glow = 9, Faces(), Faces()
        rows = ((1.0, 0.0), (1.06, -0.16), (0.8, -0.5), (0.36, -0.95))
        at = lambda k, i: (x0 + math.sin(i % n / n * math.tau) * r * rows[k][0] * (0.84 + 0.3 * dice(i % n, seed)), y0 + rows[k][1] * r * (1 + 0.3 * (dice(i % n, k, seed) - 0.5) * (k > 1)), z0 + math.cos(i % n / n * math.tau) * r * rows[k][0] * (0.84 + 0.3 * dice(i % n, seed)))
        tip = (x0 + 0.1 * r, y0 - 1.3 * r, z0 - 0.08 * r)
        for i in range(n):
            a = (i + 0.5) / n * math.tau
            out = (math.sin(a), -0.35, math.cos(a))
            faces.add("dreamTurfPale" if dice(i, seed, 2) > 0.7 else "dreamTurf", [(x0, y0 + 0.03, z0), at(0, i), at(0, i + 1)], (0, 1, 0))
            for k in range(3):
                colour = "dreamTurfDeep" if k == 0 else ("dreamRockLight", "dreamRock", "dreamRockPale")[int(dice(i, k, seed) * 3)]
                faces.add(colour, [at(k, i), at(k, i + 1), at(k + 1, i + 1), at(k + 1, i)], out)
            faces.add("dreamRock", [at(3, i), at(3, i + 1), tip], out)
        faces.put(m)
        for k in range(2):
            a = 1.1 + k * 2.4 + seed
            m.box(0.05 * r + 0.02, 0.4 * r, 0.05).tilt(x=-24).turn(math.degrees(a)).at(x0 + 0.86 * r * math.sin(a), y0 - 0.62 * r, z0 + 0.86 * r * math.cos(a)).paint("dreamSeam").use("flame")

    def grass(x0, y0, z0, r, count, petals=None):
        faces = Faces()
        for k in range(count):
            a, far = k * 2.4, r * (0.25 + 0.6 * dice(k, count))
            x, z = x0 + far * math.sin(a), z0 + far * math.cos(a)
            s, c = math.sin(a), math.cos(a)
            faces.add(("dreamTurfDeep", "dreamTurfPale")[k % 2], [(x - 0.07 * c, y0, z + 0.07 * s), (x + 0.07 * c, y0, z - 0.07 * s), (x + 0.12 * s, y0 + 0.3 + 0.2 * dice(k, 7), z + 0.12 * c)], (s, 0.4, c))
            if petals and k % 2 == 0:
                flower(faces, x, y0 + 0.3, z, 0.11, petals[k // 2 % len(petals)])
        faces.put(m, "leaves")

    if v == 0:
        rock(0, 0, 0, 1.9, 3)
        tube(m, (0.2, 0, 0), (0.5, 1.7, 0), 0.13, 0.07, "dreamRockLight", 6)
        for x, y, z, r in ((0.5, 2.0, 0, 0.8), (1.05, 1.85, 0.2, 0.5), (-0.1, 1.85, 0.25, 0.55), (0.55, 2.5, -0.1, 0.5)):
            puff(m, x, y, z, r, "dreamPathPale" if y > 2.2 else "dreamRose", 0.72, "leaves")
        grass(0, 0, 0, 1.6, 8)
    elif v == 1:
        rock(0, 0, 0, 1.45, 8)
        grass(0, 0, 0, 1.3, 12, ("dreamSeam", "dreamMoonBlue", "dreamCloud"))
    elif v == 2:
        rock(0, 0, 0, 0.9, 12)
        grass(0, 0, 0, 0.8, 5)
        rock(1.5, 0.5, 0.4, 0.34, 4)
    elif v == 3:
        for k, r in enumerate((1.0, 0.66, 0.4)):
            rock(-1.3 + k * 1.5, k * 0.8, 0.5 * math.sin(k * 2), r, 20 + k)
            grass(-1.3 + k * 1.5, k * 0.8, 0.5 * math.sin(k * 2), r * 0.8, 5 - k)
    else:
        rock(0, 0, 0, 1.6, 31)
        flat(m, [(x * 0.8 + 0.2, z * 0.7) for x, z in ring(1, 9)], 0.07).paint("dreamWater").use("glow")
        flat(m, [(x * 0.4, z * 0.3 - 0.1) for x, z in ring(1, 7)], 0.09).paint("dreamWaterPale").use("glow")
        for k, (y, r) in enumerate(((0.5, 0.2), (0.95, 0.15), (1.35, 0.1), (1.7, 0.07))):
            puff(m, 0.2 + 0.1 * math.sin(k * 2), y, 0, r, "dreamWaterPale", 1.25, "glow")
        grass(0, 0, 0, 1.4, 7, ("dreamRose",))


@thing("nod-shade", 4)
def shade(m, v):
    """The shade here keeps the night in it: a small frayed patch with stars, for under whatever drifts; the last is stars alone, for under trees."""
    reach = (1.5, 2.0, 1.1, 3.4)[v]
    if v < 3:
        faces = Faces()
        for colour, part, up in (("dreamLilac", 1.0, 0.03), ("dreamLilacDeep", 0.68, 0.045)):
            spots = [(reach * part * (0.7 + 0.45 * dice(i, v, up)) * math.sin(i / 13 * math.tau), reach * part * (0.7 + 0.45 * dice(i, v, up)) * math.cos(i / 13 * math.tau)) for i in range(13)]
            for i in range(13):
                (ax, az), (bx, bz) = spots[i], spots[(i + 1) % 13]
                faces.add(colour, [(0, up, 0), (ax, up, az), (bx, up, bz)], (0, 1, 0))
                if part == 1.0 and dice(i, v, 6) > 0.35:
                    x, z, w = ax * 1.25, az * 1.25, 0.09 + 0.1 * dice(i, v, 8)
                    faces.add(colour, [(x - w, up, z), (x, up, z + w), (x + w * 1.3, up, z), (x, up, z - w)], (0, 1, 0))
        faces.put(m)
    stars = Faces()
    for k in range(9 if v == 3 else 6):
        a, far = k * 2.4 + v, reach * (0.12 + 0.75 * math.sqrt((k + 0.4) / (9 if v == 3 else 6)))
        x, z, r = far * math.sin(a), far * math.cos(a), (0.2, 0.1, 0.14)[k % 3]
        for lean in (0, 1):
            s, c = (r, r * 0.2) if lean else (r * 0.2, r)
            stars.add("dreamSeamHot" if k % 3 else "dreamCloud", [(x - s, 0.06, z), (x, 0.06, z + c), (x + s, 0.06, z), (x, 0.06, z - c)], (0, 1, 0))
    stars.put(m, "flame")


@thing("nod-moonrise")
def moonrise(m, v):
    """A huge pale moon that set in the meadow, sank in a little, and was left there: soft grey seas, and turf folded up around it like a blanket."""
    r, sunk = 8.6, 2.6
    faces, sides, rows = Faces(), 22, 12
    low = math.asin(-sunk / r) - 0.06
    spot = lambda i, k: (r * math.cos(low + (math.pi / 2 - low) * k / rows) * math.sin(i / sides * math.tau), sunk + r * math.sin(low + (math.pi / 2 - low) * k / rows), r * math.cos(low + (math.pi / 2 - low) * k / rows) * math.cos(i / sides * math.tau))
    seas = ((0.7, 0.5, 0.34), (2.0, 0.9, 0.26), (3.3, 0.35, 0.3), (4.6, 0.75, 0.36), (5.7, 0.3, 0.22), (1.3, 0.15, 0.2))
    for k in range(rows):
        for i in range(sides):
            a, b, c, d = spot(i, k), spot(i + 1, k), spot(i + 1, k + 1), spot(i, k + 1)
            face = [a, b, c, d] if k < rows - 1 else [a, b, (0, sunk + r, 0)]
            mid = ((a[0] + b[0]) / 2, (a[1] + d[1]) / 2 - sunk, (a[2] + b[2]) / 2)
            faces.add("dreamMoonBlue", face, mid)
    # Its seas, laid on it: each a round of grey with a paler one inside, off its middle.
    for n, (turn, up, wide) in enumerate(seas):
        for colour, part, lift in (("dreamLilac", 1.0, 0.1), ("dreamCloudShade", 0.5, 0.16)):
            mid = (math.cos(up) * math.sin(turn), math.sin(up), math.cos(up) * math.cos(turn))
            side, rise = (math.cos(turn), 0, -math.sin(turn)), (-math.sin(up) * math.sin(turn), math.cos(up), -math.sin(up) * math.cos(turn))
            line = []
            for q in range(13):
                a, w = q / 13 * math.tau, math.tan(wide * part * (0.82 + 0.3 * dice(q, n, part)))
                off = [mid[c] + w * (math.cos(a) * side[c] + math.sin(a) * rise[c] + (1 - part) * 0.3 * side[c]) for c in range(3)]
                long = math.sqrt(sum(c * c for c in off))
                line.append(tuple(off[c] / long * (r + lift) + (sunk if c == 1 else 0) for c in range(3)))
            top = tuple(mid[c] * (r + lift + 0.14) + (sunk if c == 1 else 0) for c in range(3))
            for q in range(13):
                if min(line[q][1], line[(q + 1) % 13][1]) > 0.5:
                    faces.add(colour, [top, line[q], line[(q + 1) % 13]], mid)
    faces.put(m, "glow")
    foot = math.sqrt(r * r - sunk * sunk) - 0.3
    fold = Faces()
    for i in range(sides):
        for (ra, ya, rb, yb, colour) in ((foot + 1.1, 0, foot + 0.55, 0.5, "dreamTurfDeep"), (foot + 0.55, 0.5, foot - 0.1, 0.62, "dreamTurfPale")):
            at = lambda q, rad, y: (rad * (1 + 0.05 * dice(q % sides, 5)) * math.sin(q / sides * math.tau), y * (0.7 + 0.6 * dice(q % sides, 6)), rad * (1 + 0.05 * dice(q % sides, 5)) * math.cos(q / sides * math.tau))
            fold.add(colour, [at(i, ra, ya), at(i + 1, ra, ya), at(i + 1, rb, yb), at(i, rb, yb)], (math.sin((i + 0.5) / sides * math.tau), 0.8, math.cos((i + 0.5) / sides * math.tau)))
    fold.put(m)
    m.stands()


# --- What grows ---------------------------------------------------------------------------------------------


@thing("nod-tree", 4)
def tree(m, v):
    """The trees: a thin bent trunk that holds a small cloud by a stalk, in rose, mint, lilac or white."""
    lean = (0.5, -0.4, 0.3, -0.6)[v]
    high = (2.7, 3.3, 2.2, 3.8)[v]
    path = [(0, -0.1, 0.2), (lean * 0.1, high * 0.3, 0.14), (lean * 0.7, high * 0.66, 0.11), (lean, high, 0.09)]
    for (x0, y0, r0), (x1, y1, r1) in zip(path, path[1:]):
        tube(m, (x0, y0, 0), (x1, y1, 0), r0, r1, "dreamRockLight", 6)
    for k in range(3):
        a = k * 2.1 + v
        tube(m, (0, 0.3, 0), (0.45 * math.sin(a), -0.05, 0.45 * math.cos(a)), 0.09, 0.05, "dreamRockLight", 4)
    low, mid, top = (("dreamRoseDeep", "dreamRose", "dreamPathPale"), ("dreamTurfDeep", "dreamTurf", "dreamTurfPale"), ("dreamLilacDeep", "dreamLilac", "dreamCloudShade"), ("dreamCloudShade", "dreamCloud", "dreamCloud"))[v]
    spots = ((0, 0.2, 0, 1.06), (0.84, 0.06, 0.24, 0.72), (-0.8, 0.0, 0.3, 0.76), (0.16, 0.0, -0.84, 0.72), (0.1, 0.1, 0.86, 0.66), (0.26, 0.74, 0.1, 0.72), (-0.34, 0.66, -0.16, 0.6))
    for k, (x, y, z, r) in enumerate(spots):
        puff(m, lean + x, high + 0.4 + y, z, r, top if k > 4 else mid if k % 2 == 0 else low, 0.72, "leaves")
    m.stands(0.5)


@thing("nod-bell", 4)
def bell(m, v):
    """Flowers that shine from within: three bells on bent stalks, with two leaves."""
    faces, glow = Faces(), Faces()
    petal = ("dreamRose", "dreamMoonBlue", "dreamSeam", "dreamLilac")[v]
    for k in range(3):
        a = k * 2.2 + v
        s, c = math.sin(a), math.cos(a)
        high = 0.5 + 0.26 * dice(k, v)
        x, z = 0.24 * s, 0.24 * c
        faces.add("dreamTurfDeep", [(x * 0.2 - 0.02, 0, z * 0.2), (x * 0.2 + 0.03, 0, z * 0.2), (x, high + 0.1, z)], (0.3, 0, 1))
        n, r = 5, 0.13
        for i in range(n):
            b, d = i / n * math.tau, (i + 1) / n * math.tau
            p = (x + r * math.sin(b), high - 0.12, z + r * math.cos(b))
            q = (x + r * math.sin(d), high - 0.12, z + r * math.cos(d))
            glow.add(petal, [p, q, (x, high + 0.12, z)], ((p[0] + q[0]) / 2 - x, 0.1, (p[2] + q[2]) / 2 - z))
    for k in range(3):
        a = k * 2.1 + 1 + v
        s, c = math.sin(a), math.cos(a)
        faces.add("dreamTurfPale" if k % 2 else "dreamTurfDeep", [(-0.06 * c, 0.01, 0.06 * s), (0.06 * c, 0.01, -0.06 * s), (0.34 * s, 0.24, 0.34 * c)], (s * 0.2, 1, c * 0.2))
    faces.put(m, "leaves")
    glow.put(m, "flame")
    m.stands(0.5)


@thing("nod-tuft", 4)
def tuft(m, v):
    """Grass of the island, and the small things in it."""
    faces = Faces()
    tones = (("dreamTurfDeep", "dreamTurfPale"), ("dreamTurfPale", "dreamCloud"), ("dreamLilacDeep", "dreamLilac"), ("dreamTurfDeep", "dreamRose"))[v]
    for k in range(8):
        a = k * 0.8 + v
        s, c, far, w = math.sin(a), math.cos(a), 0.1 + 0.16 * dice(k, v), 0.05
        x, z = far * s, far * c
        faces.add(tones[k % 2], [(x - w * c, 0, z + w * s), (x + w * c, 0, z - w * s), (x * 1.9, 0.26 + 0.24 * dice(k, v, 2), z * 1.9)], (s, 0.4, c))
    if v == 3:
        for k in range(3):
            flower(faces, 0.3 * math.sin(k * 2.1), 0.34, 0.3 * math.cos(k * 2.1), 0.1, "dreamCloud")
    faces.put(m, "leaves")
    m.stands(0.5)


@thing("nod-shell", 3)
def shell(m, v):
    """What the sea brings in its sleep: a shell, a smooth stone with a light in it, and a small button."""
    if v == 0:
        m.lathe([(0.26, 0), (0.2, 0.1), (0.05, 0.2)], 7).paint("dreamRose")
        m.cone(0.1, 0.3, 5).tilt(z=70).at(0.2, 0.08, 0).paint("dreamCloud")
    elif v == 1:
        m.rock(0.24, 0.16, 1).paint("dreamMoonBlue")
        m.box(0.14, 0.04, 0.1).at(0, 0.2, 0.06).paint("dreamSeam").use("flame")
    else:
        m.cylinder(0.24, 0.07, 9).paint("dreamLilac")
        for x in (-0.07, 0.07):
            m.box(0.05, 0.02, 0.05).at(x, 0.07, 0).paint("dreamRockDark")
    m.stands(0.5)


@thing("nod-crumb", 4)
def crumb(m, v):
    """Crumbs of the asteroid. They lie where they came down, all but one, which is thinking about it."""
    for x, z, r in (((0, 0, 0.7), (0.8, 0.4, 0.35)), ((0, 0, 0.95),), ((0, 0, 0.5), (-0.6, 0.3, 0.42), (0.3, 0.7, 0.3)), ((0, 0, 0.8), (0.7, -0.5, 0.5)))[v]:
        m.rock(r, 0.24, 1).scale(1.1, 0.85, 1).turn(x * 90 + v * 30).at(x, 0, z).paint(("dreamRock", "dreamRockLight", "dreamRockDark", "dreamRockLight")[v])
        m.box(r * 0.16, 0.05, r * 0.9).turn(30 + v * 40).tilt(x=8).at(x, r * 1.0, z).paint("dreamSeam").use("flame")
    m.stands(1.4)


@thing("nod-crystal", 3)
def crystal(m, v):
    """Crystals that grew where the rock touched the ground: blue, rose and gold, each with light in it."""
    main, light = (("dreamWater", "dreamWaterPale"), ("dreamRose", "dreamCloud"), ("dreamSeam", "dreamSeamHot"))[v]
    faces = Faces()
    for k in range(7):
        a, r = k * 0.95 + v, 0.0 if k == 0 else 0.55 + 0.3 * dice(k, v)
        x, z = r * math.sin(a), r * math.cos(a)
        high, w = (3.1 if k == 0 else 1.0 + 1.2 * dice(k, v, 2)), (0.4 if k == 0 else 0.26)
        tx, tz = x * 1.5 + 0.1, z * 1.5
        for i in range(5):
            b, c = i / 5 * math.tau, (i + 1) / 5 * math.tau
            p = lambda t, y, s: (x + (tx - x) * y / high + w * s * math.sin(t), y, z + (tz - z) * y / high + w * s * math.cos(t))
            out = (math.sin((b + c) / 2), 0.15, math.cos((b + c) / 2))
            faces.add((main, light, main, main, light)[i], [p(b, -0.1, 0.8), p(c, -0.1, 0.8), p(c, high * 0.76, 1), p(b, high * 0.76, 1)], out)
            faces.add(light if i % 2 else main, [p(b, high * 0.76, 1), p(c, high * 0.76, 1), (tx, high, tz)], (out[0], 0.6, out[2]))
    faces.put(m, "glow")
    for k in range(4):
        m.rock(0.4, 0.24, 1).at(0.9 * math.sin(k * 1.6 + 0.4), -0.1, 0.9 * math.cos(k * 1.6 + 0.4)).paint(("dreamRock", "dreamRockLight")[k % 2])
    m.stands(1.9)


@thing("nod-stack", 3, sits="water")
def stack(m, v):
    """Rocks of the same kind that came down in the sea, or nearly: they hang a hand's breadth over it, with a lawn the size of a rug."""
    r, high = ((2.0, 2.6), (1.5, 4.2), (2.6, 2.0))[v]
    spots = [(a * r * (0.84 + 0.32 * dice(i, v)), b * r * (0.84 + 0.32 * dice(i, v))) for i, (a, b) in enumerate(ring(1, 9))]
    layer = lambda y, s: [(x * s, y, z * s) for x, z in spots]
    m.loft([layer(0.5, 0.3), layer(0.5 + high * 0.34, 0.76)]).paint("dreamRockDark")
    m.loft([layer(0.5 + high * 0.34, 0.76), layer(0.5 + high * 0.8, 1.0)]).paint("dreamRock")
    m.loft([layer(0.5 + high * 0.8, 1.0), layer(0.5 + high, 0.94)]).paint("dreamRockLight")
    flat(m, [(x * 0.94, z * 0.94) for x, z in spots], 0.52 + high).paint(("dreamTurf", "dreamTurfPale", "dreamLilac")[v])
    for k in range(3):
        a = k * 2.1 + v
        m.box(0.14, high * 0.34, 0.1).turn(math.degrees(a)).at(r * 0.96 * math.sin(a), 0.5 + high * 0.36, r * 0.96 * math.cos(a)).paint("dreamSeam").use("flame")
    puff(m, 0.3, 1.0 + high, 0, 0.6, "dreamRose" if v else "dreamCloud", 0.72, "leaves")
    puff(m, -0.4, 0.84 + high, 0.3, 0.4, "dreamPathPale", 0.72, "leaves")
    # The water under it is pressed a little flat.
    flat(m, [(x * 0.7, z * 0.7) for x, z in spots], 0.06).paint("dreamWaterPale")
