"""
What stands on Duskquill (task 5.143) round the castle: the stairs and bridges, the outer court with its
gatehouse, the village lane, the ruins of the lost wing, the landmarks of the other quarters, and whatever
grows there. The ground is in `place_duskquill.py`, the castle in `place_duskquill_castle.py`.
"""

import math

from kit import model
from near_kit import ring
from overgrown import Faces, dice, flower
from place_duskquill import COVERS, SHAPE
from place_duskquill_castle import IVY, Part, lamps

STONE = ("duskStone", "duskStonePale", "duskStoneShade", "duskStone")
ROOFS = ("duskRoof", "duskRoofLight", "duskRoofDark")


def thing(name, variants=1, sits="ground", group="islet-duskquill"):
    return model(name, group, variants, sits)


def slab(faces, a, b, c, d, colour, toward=(0, 1, 0)):
    faces.add(colour, [a, b, c, d], toward)


def tube(m, path, colour, sides=6):
    """A bar along a line of spots, each with how thick it is there."""
    rings = []
    for k, (x, y, z, r) in enumerate(path):
        (ax, ay, az, _), (bx, by, bz, _) = path[max(0, k - 1)], path[min(len(path) - 1, k + 1)]
        d = (bx - ax, by - ay, bz - az)
        long = math.sqrt(sum(c * c for c in d)) or 1
        d = [c / long for c in d]
        u = (0, 0, 1) if abs(d[2]) < 0.8 else (1, 0, 0)
        w = (d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0])
        n = math.sqrt(sum(c * c for c in w)) or 1
        w = [c / n for c in w]
        u = (w[1] * d[2] - w[2] * d[1], w[2] * d[0] - w[0] * d[2], w[0] * d[1] - w[1] * d[0])
        rings.append([(x + r * (u[0] * math.cos(t) + w[0] * math.sin(t)), y + r * (u[1] * math.cos(t) + w[1] * math.sin(t)), z + r * (u[2] * math.cos(t) + w[2] * math.sin(t))) for t in (i / sides * math.tau for i in range(sides))])
    return m.loft(rings).paint(colour)


def tiles(faces, half, long, foot, top, seed, colours=ROOFS, over=0.6, step=1.3):
    """The two sides of a steep roof along z, in rows of slates of three tones."""
    rise = top - foot
    slope = math.hypot(half + over, rise)
    rows = max(3, round(slope / 1.1))
    cols = max(3, round(long / step))
    for side in (-1, 1):
        at = lambda t, z: (side * (half + over) * (1 - t), foot + rise * t, z)
        for r in range(rows):
            t0, t1 = r / rows, (r + 1) / rows
            for c in range(cols):
                z0, z1 = -long / 2 + long * c / cols, -long / 2 + long * (c + 1) / cols
                colour = colours[int(dice(r * 3 + side, c, seed) * 2.99)]
                faces.add(colour, [at(t0, z0), at(t0, z1), at(t1, z1), at(t1, z0)], (side * rise, half, 0))
    for z, way in ((-long / 2, -1), (long / 2, 1)):
        faces.add("duskStonePale", [(-half - over, foot, z), (half + over, foot, z), (0, top, z)], (0, 0, way))


def arched(solid, glass, spot, way, wide, high, lit, frame="duskStonePale", grown=0.24):
    """A window with a pointed head. `spot(s, up, out)` is a spot of its wall."""
    for by, out, colour, faces in ((grown, 0.03, frame, solid), (0, 0.08, lit, glass)):
        w = wide / 2 + by
        a = [spot(-w, -by, out), spot(w, -by, out), spot(w, high, out), spot(0, high + wide * 0.62 + by, out), spot(-w, high, out)]
        faces.add(colour, [a[0], a[1], a[2], a[4]], way)
        faces.add(colour, [a[4], a[2], a[3]], way)
    solid.add("inkIndigo", [spot(-0.05, 0, 0.11), spot(0.05, 0, 0.11), spot(0.05, high + wide * 0.5, 0.11), spot(-0.05, high + wide * 0.5, 0.11)], way)
    solid.add("inkIndigo", [spot(-wide / 2, high * 0.55, 0.11), spot(wide / 2, high * 0.55, 0.11), spot(wide / 2, high * 0.55 + 0.09, 0.11), spot(-wide / 2, high * 0.55 + 0.09, 0.11)], way)


def door(solid, z, wide=1.5, high=2.3, colour="duskOxblood", x=0.0):
    """A door towards +z with a round head and brass on it."""
    for by, out, tone in ((0.26, 0.04, "duskStonePale"), (0, 0.1, colour)):
        w = wide / 2 + by
        a = [(x - w, 0, z + out), (x + w, 0, z + out), (x + w, high, z + out), (x, high + wide * 0.45 + by, z + out), (x - w, high, z + out)]
        solid.add(tone, [a[0], a[1], a[2], a[4]], (0, 0, 1))
        solid.add(tone, [a[4], a[2], a[3]], (0, 0, 1))
    solid.add("duskGilt", [(x + wide * 0.24, 1.0, z + 0.14), (x + wide * 0.36, 1.0, z + 0.14), (x + wide * 0.36, 1.2, z + 0.14), (x + wide * 0.24, 1.2, z + 0.14)], (0, 0, 1))


# --- What one walks on -------------------------------------------------------------------------------


@thing("dusk-stair", len(SHAPE["stairs"]))
def stair(m, v):
    """The flights, down towards +z from z = 0: of the castle, of the chalk, of the crag and of the lost wing."""
    key = list(SHAPE["stairs"])[v]
    s = SHAPE["stairs"][key]
    wide, long, high = s["half"] * 2, s["long"], s["from"] - s["to"]
    kind = "chalk" if key[:4] in ("down", "cres") else "iron" if key.startswith("crag") else "ruin" if key in ("wing", "heap") else "castle"
    n = round(high / 0.33)
    tone = {"castle": ("duskPathPale", "duskPath", "duskTrim"), "chalk": ("chalkWhite", "chalkShade", "duskPathPale"), "iron": ("cragIronLight", "cragIron", "cragRust"), "ruin": ("ruinTop", "ruinStone", "duskPathEdge")}[kind]
    for i in range(n):
        top = high - high * (i + 1) / (n + 1)
        z0, z1, deep = long * i / n, long * (i + 1) / n + 0.02, min(top + 0.3, 0.9)
        m.box(wide, deep, z1 - z0).at((dice(i, v) - 0.5) * (0.24 if kind == "ruin" else 0), top - deep, (z0 + z1) / 2).paint(tone[int(dice(i, v, 5) * 3)])
    for side in (-1, 1):
        x = side * (wide / 2 + 0.32)
        if kind == "castle":
            # A balustrade that comes down with the flight, with a pier at its foot; the great ones have lanterns.
            m.loft([[(x + dx, y, z) for y, z in ((-0.3, 0), (high + 0.55, 0), (0.75, long), (-0.3, long))] for dx in (-0.24, 0.24)]).paint("duskStone")
            m.loft([[(x + dx, y, z) for y, z in ((high + 0.55, 0), (high + 0.8, 0), (1.0, long), (0.75, long))] for dx in (-0.36, 0.36)]).paint("duskTrim")
            m.box(0.95, 1.7, 0.95).at(x, -0.3, long).paint("duskStonePale")
            m.box(1.15, 0.25, 1.15).at(x, 1.4, long).paint("duskTrim")
            if s["half"] > 2.5 or key.startswith("second"):
                m.box(0.5, 0.7, 0.5).at(x, 1.65, long).paint("windowLit").use("lamp")
                m.cone(0.5, 0.45, 4).turn(45).at(x, 2.35, long).paint("inkIndigo")
            else:
                m.ball(0.4, 1).at(x, 1.95, long).paint("duskStone")
        elif kind == "ruin":
            for i in range(5):
                m.box(0.55, 0.5 + 0.5 * dice(i, v, 7), 1.0).turn(dice(i, v, 8) * 14).at(x, high * (1 - (i + 0.5) / 5) - 0.3, long * (i + 0.5) / 5).paint(("ruinStone", "ruinMoss", "ruinDark")[i % 3])
        else:
            tones = ("chalkWhite", "chalkShade", "chalkBlue") if kind == "chalk" else ("cragIron", "cragRust", "cragIronDark")
            for i in range(5):
                m.rock(0.62 + 0.3 * dice(i, v, 7), 0.26, 1).turn(i * 70).at(x + side * 0.12, high * (1 - (i + 0.5) / 5) - 0.1, long * (i + 0.5) / 5).paint(tones[i % 3])
    m.stands()


@thing("dusk-bridge", 4, sits="water")
def bridge(m, v):
    """A low arch of dark stone over the ink. Along z, its deck at 0."""
    one = list(SHAPE["bridges"].values())[v]
    span, half = one["to"][0] - one["from"][0], one["half"]
    n, faces = 10, Faces()
    under = lambda t: -0.3 - 1.0 * abs(2 * t - 1) ** 2.2
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        z0, z1 = span * (t0 - 0.5), span * (t1 - 0.5)
        faces.add(("duskPathPale", "duskPath")[i % 2], [(-half, 0, z0), (half, 0, z0), (half, 0, z1), (-half, 0, z1)], (0, 1, 0))
        for side in (-1, 1):
            x, q = side * (half + 0.42), side * half
            faces.add(STONE[int(dice(i, side, v) * 4)], [(x, 0.7, z0), (x, 0.7, z1), (x, under(t1), z1), (x, under(t0), z0)], (side, 0, 0))
            faces.add("duskStoneShade", [(q, 0.7, z0), (q, 0.7, z1), (q, -0.1, z1), (q, -0.1, z0)], (-side, 0, 0))
            faces.add("duskTrim", [(q, 0.72, z0), (x, 0.72, z0), (x, 0.72, z1), (q, 0.72, z1)], (0, 1, 0))
    faces.put(m)
    for side in (-1, 1):
        for z in (-span / 2 + 0.35, span / 2 - 0.35):
            m.box(0.7, 1.5, 0.7).at(side * (half + 0.3), -0.4, z).paint("duskStonePale")
            m.box(0.42, 0.6, 0.42).at(side * (half + 0.3), 1.1, z).paint("windowLit").use("lamp")
            m.cone(0.42, 0.4, 4).turn(45).at(side * (half + 0.3), 1.7, z).paint("inkIndigo")


# --- The outer court -----------------------------------------------------------------------------------


@thing("dusk-gatehouse")
def gatehouse(m, v):
    """The gatehouse over the way into the outer court: two round towers, a room over the arch, and a portcullis that has rusted open. One walks through it along z."""
    b = Part(m, 21)
    for side in (-1, 1):
        x = side * 5.9
        b.drum(x, 0, 2.6, -0.4, 11.6 + side * 0.8, 10)
        b.hoop(x, 0, 2.75, 2.75, 5.2, 5.7, "duskTrim")
        for a, y in ((0, 1.8), (0, 7.0), (side * 50, 7.0), (180, 1.8), (180, 7.0), (side * 90, 3.4)):
            b.eye(x, 0, 2.56, a, y, 0.8, 1.8)
        b.hat(x, 0, 2.6, 12.2 + side * 0.8, 9.0 + side)
    # The room, on a round arch.
    n, r = 8, 3.5
    for z, way in ((1.7, 1), (-1.7, -1)):
        for i in range(n):
            a0, a1 = math.pi * i / n, math.pi * (i + 1) / n
            p, q = (-r * math.cos(a0), 3.0 + 2.3 * math.sin(a0)), (-r * math.cos(a1), 3.0 + 2.3 * math.sin(a1))
            b.solid.add(("duskTrim", "duskStonePale")[i % 2], [(p[0], p[1], z), (q[0], q[1], z), (q[0], 6.0, z), (p[0], 6.0, z)], (0, 0, way))
            if way > 0:
                b.solid.add("duskStoneShade", [(p[0], p[1], z), (q[0], q[1], z), (q[0], q[1], -1.7), (p[0], p[1], -1.7)], (0, -1, 0))
        b.wall((-3.8, z), (3.8, z), 6.0, 9.6, (0, way))
        for x in (-2.0, 0, 2.0):
            b.front(x, 6.9, 0.9, 1.5, z, way)
    b.ridge(-3.8, 3.8, -1.7, 1.7, 9.6, 13.4, 0.5)
    for i in range(6):
        m.box(0.16, 1.1, 0.16).at(-2.5 + i, 3.9, 0.9).paint("cragRust")
    m.box(5.6, 0.16, 0.2).at(0, 4.6, 0.9).paint("cragRust")
    b.climb(-8, -4, 2.3, 1, 0.5, 9, 18, 22)
    lamps(m, ((-3.6, 2.6, 2.5), (3.6, 2.6, 2.5)))
    b.done()
    m.light(0, 3.4, 3)
    m.stands()


@thing("dusk-turret", 2)
def turret(m, v):
    """A small round tower on a corner of the outer wall."""
    b, r, high = Part(m, 24 + v), 2.1, (7.0, 9.4)[v]
    b.drum(0, 0, r, -2.6, high, 8)
    b.hoop(0, 0, r + 0.12, r + 0.12, 3.4, 3.8, "duskTrim", 8)
    for a, y in ((0, 1.4), (45, 4.6), (135, 4.6), (-45, 4.6), (-90, 1.6)):
        b.eye(0, 0, r - 0.05, a, y, 0.75, 1.6)
    b.hat(0, 0, r, high + 0.5, 7.4 + v, 8)
    b.done()
    m.stands(r * 2 + 0.2)


@thing("dusk-stable")
def stable(m, v):
    """Where the school keeps its boats, as others keep horses: five stalls with a bow looking out of each. It opens to +x."""
    solid, half, long, wall, top = Faces(), 4.4, 23.0, 4.2, 9.4
    for z, way in ((-long / 2, -1), (long / 2, 1)):
        solid.add("duskStone", [(-half, -0.4, z), (half, -0.4, z), (half, wall, z), (-half, wall, z)], (0, 0, way))
    b = Part(m, 26)
    b.wall((-half, -long / 2), (-half, long / 2), -0.4, wall, (-1, 0))
    b.wall((half - 2.0, -long / 2), (half - 2.0, long / 2), -0.4, wall, (1, 0), tones=("duskStoneShade", "crateDark"))
    tiles(solid, half, long + 0.8, wall - 0.3, top, 27)
    for i in range(6):
        z = -long / 2 + 0.3 + (long - 0.6) * i / 5
        m.box(0.6, wall, 0.6).at(half - 0.1, -0.2, z).paint("duskStonePale")
        m.box(2.0, 1.5, 0.18).at(half - 1.1, 0, z).paint("crateDark")
        if i == 5:
            continue
        z += (long - 0.6) / 10
        colour, light = COVERS[i]
        with m.group() as g:
            m.loft([[(x, y, d) for d, y in ((-w, 0.95), (-w * 0.5, 0.35), (w * 0.5, 0.35), (w, 0.95))] for x, w in ((-2.4, 0.75), (-0.4, 0.95), (1.3, 0.6), (2.3, 0.1))]).paint(colour)
            m.box(3.6, 0.12, 1.5).at(-0.8, 0.9, 0).paint(light)
        g.at(half - 1.7, 0.25, z)
        for x in (-2.6, -0.6):
            m.box(0.22, 0.6, 1.6).at(half + x, -0.1, z).paint("crateDark")
        m.box(0.34, 0.5, 0.34).at(half + 0.34, 2.9, z - 2.2).paint("windowLit").use("lamp")
    for z in (-6.6, 6.6):
        m.box(1.5, 1.6, 1.6).at(2.6, wall + 1.0, z).paint("duskStonePale")
        m.box(0.1, 0.9, 0.9).at(3.4, wall + 1.4, z).paint("windowLit").use("window")
        m.prism(1.9, 1.1, 1.9).turn(90).at(2.6, wall + 2.6, z).paint("duskRoofLight")
    solid.put(m)
    b.done()
    m.stands(half * 2, long + 0.6)


@thing("dusk-lodge")
def lodge(m, v):
    """The robing house, where new students are measured. A hall of two floors with a turret on its corner; its door looks to +z."""
    b, w, d = Part(m, 28), 5.2, 7.6
    b.block(-w, w, -d / 2, d / 2, -0.4, 6.4)
    b.course(-w, w, -d / 2, d / 2, 3.1, 0.2, 0.4)
    for x in (-3.4, 3.4, 1.3):
        b.front(x, 4.0, 1.1, 1.3, d / 2)
        b.front(x, 4.0, 1.1, 1.3, -d / 2, -1)
    for x in (-3.4, 3.2):
        b.front(x, 0.9, 1.5, 1.2, d / 2)
    for z in (-1.8, 1.4):
        b.side(z, 1.0, 1.2, 1.6, w, 1)
        b.side(z, 1.0, 1.2, 1.6, -w, -1)
    b.ridge(-w, w, -d / 2, d / 2, 6.4, 12.0, 0.6)
    b.dormer(-1.4, 7.4, 2.6, 1, 0.85)
    door(b.solid, d / 2, 1.7, 2.1, "duskBottle")
    b.drum(w - 0.2, d / 2 - 0.4, 1.6, -0.4, 9.6, 8)
    for a, y in ((0, 5.0), (60, 1.6), (90, 6.6)):
        b.eye(w - 0.2, d / 2 - 0.4, 1.56, a, y, 0.7, 1.6)
    b.hat(w - 0.2, d / 2 - 0.4, 1.6, 10.0, 6.4, 8)
    b.chimney(-3.4, 8.0, -1.4, 4.4)
    b.climb(-5, -2, d / 2, 1, 0.5, 6, 14, 29)
    lamps(m, ((-1.5, 2.0, d / 2 + 0.6),))
    b.done()
    m.stands(w * 2 + 0.8, d + 0.6)


@thing("dusk-glasshouse")
def glasshouse(m, v):
    """The house of glass in which herbs are taught. Something in it has been taught too much and has its head out of the roof. Door towards +z."""
    solid, glass, leaves = Faces(), Faces(), Faces()
    half, long, wall, top = 4.4, 12.0, 3.2, 6.6
    m.box(half * 2 + 0.3, 0.9, long + 0.3).at(0, -0.3, 0).paint("duskStoneShade")
    for side in (-1, 1):
        for i in range(6):
            z0, z1 = -long / 2 + long * i / 6, -long / 2 + long * (i + 1) / 6
            for (r0, y0), (r1, y1), lean in (((half, 0.6), (half, wall), 0), ((half, wall), (0.2, top), 1)):
                glass.add(("glassPale", "glassWhite", "glassPale", "paneTeal")[int(dice(i, lean, side + 5) * 4)], [(side * r0, y0, z0 + 0.1), (side * r0, y0, z1 - 0.1), (side * r1, y1, z1 - 0.1), (side * r1, y1, z0 + 0.1)], (side, lean * 1.2, 0))
        for i in range(7):
            z = -long / 2 + long * i / 6
            for (r0, y0), (r1, y1) in (((half, 0.5), (half, wall)), ((half, wall), (0, top))):
                tube(m, ((side * r0, y0, z, 0.11), (side * r1, y1 + 0.05, z, 0.11)), "duskDomeLight", 4)
        m.box(0.24, 0.24, long).at(side * half, wall - 0.1, 0).paint("duskDome")
        for end in (-1, 1):
            z = end * long / 2
            glass.add("glassPale", [(side * 0.9, 0.6, z), (side * half, 0.6, z), (side * half, wall, z), (side * 0.9, wall, z)], (0, 0, end))
            glass.add("glassWhite", [(0, wall, z), (side * half, wall, z), (0, top, z)], (0, 0, end))
    m.box(0.3, 0.3, long + 0.4).at(0, top - 0.1, 0).paint("duskDome")
    door(solid, long / 2 + 0.1, 1.5, 2.1, "duskBottleLight")
    tube(m, ((0.6, 0.3, -3, 0.5), (0.9, 3.4, -3.2, 0.42), (0.2, 6.6, -2.7, 0.36), (1.0, 9.4, -3.2, 0.28)), "duskBeech", 6)
    for i in range(16):
        a, y = i * 2.4, 6.6 + 3.6 * (i / 16)
        r = 2.4 - 1.5 * (i / 16) + 0.5 * dice(i, 3)
        c, s = math.cos(a), math.sin(a)
        x, z = 0.7, -3.0
        leaves.add(("duskLeafTeal", "duskLeafTealLight", "duskTurfDeep")[i % 3], [(x, y + 0.3, z), (x + c * r - s * 0.8, y - 0.1, z + s * r + c * 0.8), (x + c * r * 1.5, y - 0.8, z + s * r * 1.5), (x + c * r + s * 0.8, y - 0.1, z + s * r - c * 0.8)], (c * 0.4, 1, s * 0.4))
    for i in range(5):
        a = i / 5 * math.tau
        flower(solid, 1.0 + 0.7 * math.cos(a), 9.7, -3.2 + 0.7 * math.sin(a), 0.5, ("duskPlumLight", "duskGilt")[i % 2], (math.cos(a), 1, math.sin(a)))
    solid.put(m)
    glass.put(m, "window")
    leaves.put(m, "leaves")
    m.stands(half * 2 + 0.4, long + 0.4)


@thing("dusk-fountain")
def fountain(m, v):
    """The founder in stone, hooded, holding up a lantern that has never gone out. A basin of ink goes round the foot."""
    m.lathe([(3.9, -0.3), (3.9, 0.55), (3.5, 0.55), (3.4, 0.3)], 14).paint("duskSlateLight")
    m.lathe([(3.4, 0.4), (3.4, 0.6)], 14).paint("inkFluid")
    m.lathe([(4.15, 0.5), (4.15, 0.7), (3.4, 0.7), (3.4, 0.5)], 14).paint("duskTrim")
    m.lathe([(1.7, 0.2), (1.7, 1.0), (1.3, 1.2), (1.2, 2.3), (1.5, 2.5), (1.5, 2.8)], 8).paint("duskStonePale")
    y = 2.7
    m.lathe([(1.05, y), (0.85, y + 1.2), (0.6, y + 2.3), (0.36, y + 2.6)], 8).paint("chalkShade")
    m.lathe([(0.5, y + 2.3), (0.56, y + 2.8), (0.36, y + 3.3), (0.05, y + 3.7)], 8).paint("duskTrim")
    m.box(0.5, 0.46, 0.1).at(0, y + 2.5, 0.44).paint("nightDeep")
    tube(m, ((0.55, y + 2.1, 0, 0.2), (0.95, y + 2.5, 0.4, 0.18), (1.0, y + 3.3, 0.6, 0.14)), "chalkShade", 5)
    tube(m, ((-0.55, y + 2.1, 0, 0.2), (-0.8, y + 1.5, 0.4, 0.17), (-0.45, y + 1.3, 0.8, 0.13)), "chalkShade", 5)
    m.box(0.6, 0.12, 0.44).at(-0.4, y + 1.2, 0.85).paint("duskOxblood")
    m.box(0.5, 0.72, 0.5).at(1.0, y + 3.2, 0.62).paint("windowLit").use("lamp")
    m.cone(0.46, 0.4, 4).turn(45).at(1.0, y + 3.92, 0.62).paint("duskGilt")
    m.light(1.0, y + 3.5, 0.6)
    m.stands(7.4)


# --- The village lane ------------------------------------------------------------------------------------------


@thing("dusk-house", 5)
def house(m, v):
    """The houses of the lane: a floor of dark stone, one or two of timber that lean out over it, and a roof too steep for snow. Doors towards +z."""
    w, d, floors, high = ((2.7, 2.5, 1, 4.4), (2.3, 2.3, 2, 4.6), (3.2, 2.4, 1, 3.8), (2.2, 2.2, 2, 5.4), (2.6, 2.6, 1, 5.2))[v]
    b, y = Part(m, 31 + v), 2.7
    b.block(-w, w, -d, d, -0.4, y, cell=(1.9, 1.5))
    plaster = ("duskPathPale", "duskPath", "chalkShade", "duskPathPale", "duskPath")[v]
    out = 0.0
    for k in range(floors):
        out += 0.34
        x, z, top = w + out, d + out, y + 2.5
        m.box(x * 2 + 0.1, 0.26, z * 2 + 0.1).at(0, y - 0.1, 0).paint("crateDark")
        b.block(-x, x, -z, z, y, top, cell=(9, 9))
        for faces in (b.solid,):
            for way in (-1, 1):
                faces.add(plaster, [(-x, y, way * (z + 0.03)), (x, y, way * (z + 0.03)), (x, top, way * (z + 0.03)), (-x, top, way * (z + 0.03))], (0, 0, way))
                faces.add(plaster, [(way * (x + 0.03), y, -z), (way * (x + 0.03), y, z), (way * (x + 0.03), top, z), (way * (x + 0.03), top, -z)], (way, 0, 0))
        for way in (-1, 1):
            for i in range(4):
                s = -x + 2 * x * i / 3
                m.box(0.2, 2.5, 0.14).at(s * 0.97, y, way * (z + 0.06)).paint("crateDark")
                s = -z + 2 * z * i / 3
                m.box(0.14, 2.5, 0.2).at(way * (x + 0.06), y, s * 0.97).paint("crateDark")
            for i in (0, 2) if k == 0 else (1,):
                s = -x + 2 * x * (i + 0.5) / 3
                b.front(s, y + 0.6, 0.9, 0.8, way * (z + 0.05), way, grown=0.1)
            b.side(0, y + 0.6, 0.9, 0.8, way * (x + 0.05), way, grown=0.1)
        y = top
    x, z = w + out, d + out
    if v % 2:
        b.spire(-x, x, -z, z, y, y + high + 1.2, 0.5, 0.0)
    else:
        b.ridge(-x, x, -z, z, y, y + high, 0.5)
    b.dormer(0.5 if v == 2 else -0.3, y + high * 0.2, z * 0.72, 1, 0.62)
    b.chimney(w * 0.5, y + high * 0.35, -d * 0.4, high * 0.75)
    door(b.solid, d + 0.02, 1.25, 1.65, ("duskOxblood", "duskBottle", "duskIndigo", "duskPlum", "duskOchre")[v], x=-w * 0.4)
    b.front(w * 0.45, 0.8, 1.1, 0.9, d, grown=0.14)
    m.box(1.7, 0.16, 0.9).at(-w * 0.4, 0, d + 0.4).paint("duskPath")
    lamps(m, ((-w * 0.4 + 1.1, 1.5, d + 0.5),))
    b.climb(w * 0.1, w, d, 1, 0.2, 2.6, 6 + v, 36 + v)
    b.done()
    m.stands(w * 2 + 0.3, d * 2 + 0.3)


@thing("dusk-shop")
def shop(m, v):
    """The shop of the lane: a counter with shelves behind it, under a striped cloth. It faces +z."""
    solid = Faces()
    m.box(4.4, 0.95, 0.8).at(0, 0, 1.0).paint("duskBeech")
    m.box(4.7, 0.13, 1.05).at(0, 0.95, 1.0).paint("duskStonePale")
    for x in (-2.2, 2.2):
        m.box(0.16, 2.9, 0.16).at(x, 0, 1.45).paint("duskBeechDark")
        m.box(0.16, 3.3, 0.16).at(x, 0, -1.2).paint("duskBeechDark")
    m.box(4.4, 3.0, 0.16).at(0, 0.1, -1.25).paint("duskBeechDark")
    for i in range(8):
        x0, x1 = -2.5 + 5.0 * i / 8, -2.5 + 5.0 * (i + 1) / 8
        tone = "duskOxblood" if i % 2 else "duskPage"
        solid.add(tone, [(x0, 3.4, -1.4), (x1, 3.4, -1.4), (x1, 2.75, 1.8), (x0, 2.75, 1.8)], (0, 1, 0.2))
        solid.add(tone, [(x0, 2.75, 1.8), (x1, 2.75, 1.8), (x1, 2.45, 1.85), (x0, 2.45, 1.85)], (0, 0, 1))
        solid.add("duskBeechDark", [(x0, 3.38, -1.4), (x1, 3.38, -1.4), (x1, 2.73, 1.8), (x0, 2.73, 1.8)], (0, -1, 0))
    for y in (1.0, 1.9):
        for i in range(12):
            cover, light = COVERS[(i * 3 + round(y)) % 5]
            m.box(0.28, 0.55 + 0.25 * dice(i, y), 0.4).at(-1.95 + i * 0.35, y, -0.95).paint(light if i % 2 else cover)
        m.box(4.2, 0.08, 0.5).at(0, y - 0.08, -0.95).paint("duskStoneShade")
    for i in range(3):
        m.lathe([(0.2, 1.08), (0.24, 1.3), (0.09, 1.4), (0.12, 1.5)], 7).at(-1.6 + i * 0.55, 0, 1.0).paint(("duskIndigoLight", "duskBottleLight", "duskPlumLight")[i])
    for i in range(3):
        m.box(0.6, 0.12, 0.44).turn(i * 20).at(1.4, 1.08 + i * 0.12, 1.0).paint(COVERS[i + 1][1])
    m.cylinder(0.13, 0.5, 6).at(0.6, 1.08, 1.1).paint("candleWax")
    m.cone(0.08, 0.26, 5).at(0.6, 1.58, 1.1).paint("candleFire").use("flame")
    # The sign: a pair of spectacles.
    for x in (-0.42, 0.42):
        m.lathe([(0.34, -0.05), (0.34, 0.05), (0.24, 0.05), (0.24, -0.05), (0.34, -0.05)], 10).tilt(x=90).at(x, 3.5, 1.5).paint("duskGilt")
    m.box(0.26, 0.07, 0.07).at(0, 3.48, 1.5).paint("duskGilt")
    solid.put(m)
    m.light(0.6, 2.0, 1.1)
    m.stands(4.7, 2.8)


@thing("dusk-beacon")
def beacon(m, v):
    """The light of the landing: a slim tower with a lantern of glass, by which the ferry finds the island in the dark."""
    b, r = Part(m, 41), 1.9
    b.hoop(0, 0, 3.0, 2.2, -0.6, 1.4, "duskSlate", 9)
    b.drum(0, 0, r + 0.1, 0.4, 11.0, 9, 3.4, 0.14)
    b.hoop(0, 0, r + 0.1, r + 0.1, 5.4, 5.8, "duskTrim", 9)
    for a, y in ((0, 2.6), (120, 5.0), (50, 7.6), (-60, 7.6)):
        b.eye(0, 0, r - 0.1, a, y, 0.7, 1.5)
    b.hoop(0, 0, r * 0.86, r + 0.6, 10.2, 11.0, "duskStoneShade", 9)
    b.hoop(0, 0, r + 0.6, 0, 11.0, 11.0, "duskPathPale", 9)
    for i in range(9):
        a = i / 9 * math.tau
        m.box(0.14, 2.6, 0.14).at(1.3 * math.sin(a), 11.0, 1.3 * math.cos(a)).paint("duskGilt")
    m.cylinder(1.15, 2.5, 9).at(0, 11.0, 0).paint("lampYellow").use("lamp")
    b.hat(0, 0, 1.3, 13.8, 5.0, 9)
    b.done()
    m.light(0, 12.2, 0)
    m.stands(4.6)


# --- The court, the wing, the crag and the down -----------------------------------------------------------


@thing("dusk-orrery")
def orrery(m, v):
    """The foot of the great orrery: a drum of slate with a dial of brass let into it, and the sun on its post."""
    m.lathe([(5.4, -0.3), (5.4, 0.28), (4.9, 0.28), (4.9, 0.6), (0.6, 0.6)], 18).paint("duskSlateLight")
    dial = Faces()
    for i in range(24):
        a, b = i / 24 * math.tau, (i + 1) / 24 * math.tau
        for r0, r1, tone in ((4.7, 4.0, "duskGilt" if i % 2 else "duskIndigo"), (3.7, 3.5, "duskGilt"), (2.4, 2.2, "duskGilt")):
            dial.add(tone, [(r0 * math.sin(a), 0.63, r0 * math.cos(a)), (r0 * math.sin(b), 0.63, r0 * math.cos(b)), (r1 * math.sin(b), 0.63, r1 * math.cos(b)), (r1 * math.sin(a), 0.63, r1 * math.cos(a))], (0, 1, 0))
    dial.put(m)
    m.lathe([(1.0, 0.6), (0.6, 1.4), (0.3, 1.8), (0.3, 5.4), (0.55, 5.6)], 8).paint("duskGilt")
    m.ball(1.25, 2).at(0, 5.5, 0).paint("candleFire").use("flame")
    for k in range(8):
        a = k * math.pi / 4
        m.cone(0.22, 0.9, 4).tilt(x=90).turn(math.degrees(a)).at(1.2 * math.sin(a), 6.75, 1.2 * math.cos(a)).paint("duskGilt")
    m.light(0, 6.8, 0)
    m.stands(9.6)


@thing("dusk-orrery-arm", 4, sits="free")
def orrery_arm(m, v):
    """One arm of the orrery with its world. It turns about y; its world is towards +z."""
    far, high, size, tone = ((2.6, 4.4, 0.42, "cragRust"), (3.9, 3.7, 0.62, "duskDomeLight"), (5.4, 3.0, 0.95, "duskOchreLight"), (7.2, 2.3, 0.7, "duskIndigoLight"))[v]
    m.lathe([(0.5, high - 0.14), (0.5, high + 0.14)], 8).paint("duskOchre")
    tube(m, ((0, high, 0.3, 0.09), (0, high, far, 0.07)), "duskGilt", 5)
    tube(m, ((0, high, -0.3, 0.09), (0, high, -1.3, 0.11)), "duskGilt", 5)
    m.ball(0.26).at(0, high - 0.26, -1.4).paint("duskOchre")
    tube(m, ((0, high, far, 0.06), (0, high + 1.0, far, 0.05)), "duskGilt", 4)
    m.ball(size, 2).at(0, high + 0.9, far).paint(tone)
    if v == 1:
        for i in range(3):
            m.rock(0.3, 0.2, 1).at(0.3 * math.sin(i * 2), high + 1.2 + 0.15 * i, far + 0.36 * math.cos(i * 2)).paint("duskTurfPale")
    if v == 2:
        m.lathe([(1.35, -0.03), (1.75, 0), (1.35, 0.03)], 14).tilt(x=20).at(0, high + 0.9 + size, far).paint("duskGilt")
    if v == 3:
        m.ball(0.2).at(0.95, high + 1.7, far).paint("chalkWhite")


OLD = ("ruinStone", "duskStoneShade", "ruinDark", "duskStone", "ruinStone")


@thing("dusk-ruin", 5)
def ruin(m, v):
    """What is left of the lost wing: a nave wall with empty windows, a tower open on one side, an arch over the way, a gable with a round window, and a stump."""
    b = Part(m, 51 + v)
    if v in (0, 3, 4):
        w, high, thick = ((8.4, 11.5, 1.3), (5.4, 13.0, 1.3), (3.4, 4.2, 1.2))[(0, 3, 4).index(v)]
        n = max(3, round(w * 2 / 2.2))
        head = lambda i: high * (0.42 + 0.58 * dice(i, v, 52)) if v != 3 else max(1.5, high * (1.12 - 1.5 * abs((i + 0.5) / n - 0.42)))
        for i in range(n):
            x0, x1, h = -w + 2 * w * i / n, -w + 2 * w * (i + 1) / n, head(i)
            for z, way in ((thick / 2, 1), (-thick / 2, -1)):
                b.wall((x0, z), (x1, z), -0.5, h, (0, way), (2.2, 1.9), OLD)
            b.solid.add("fenMossSun" if i % 2 else "ruinTop", [(x0, h, -thick / 2), (x1, h, -thick / 2), (x1, h, thick / 2), (x0, h, thick / 2)], (0, 1, 0))
            for x, way, other in ((x0, -1, head(i - 1) if i else -0.5), (x1, 1, head(i + 1) if i < n - 1 else -0.5)):
                if h > other:
                    b.solid.add("ruinDark", [(x, other, -thick / 2), (x, other, thick / 2), (x, h, thick / 2), (x, h, -thick / 2)], (way, 0, 0))
        if v == 0:
            for x in (-5.6, -1.4, 2.8, 6.4):
                for way in (-1, 1):
                    b.front(x, 1.8, 1.7, 2.4, way * thick / 2, way, tone="nightDeep", grown=0.36)
            for x in (-7.6, -3.5, 0.7, 4.8):
                b.buttress(x, thick / 2, 5.4, 1, 1.5, 1.0, foot=-0.5)
        elif v == 3:
            for way in (-1, 1):
                for r, out, tone in ((2.3, 0.05, "ruinTop"), (1.8, 0.1, "nightDeep")):
                    for i in range(10):
                        p, q = i / 10 * math.tau, (i + 1) / 10 * math.tau
                        z = way * (thick / 2 + out)
                        b.solid.add(tone, [(-0.6, 6.4, z), (-0.6 + r * math.sin(p), 6.4 + r * math.cos(p), z), (-0.6 + r * math.sin(q), 6.4 + r * math.cos(q), z)], (0, 0, way))
                b.front(-0.6, 0.0, 2.2, 2.2, way * thick / 2, way, tone="nightDeep", grown=0.36)
        for way in (-1, 1):
            b.climb(-w, w, way * thick / 2, way, 0.2, high * 0.8, round(w * 4), 53 + v + way)
        spread, foot = w, (w * 2, thick + 1.6)
    elif v == 1:
        r, n = 3.4, 11
        for i in range(n):
            if i in (1, 2):
                continue
            h = 12.0 - 1.15 * abs(i - 7) - 2.0 * dice(i, 54)
            a0, a1 = i / n * math.tau, (i + 1) / n * math.tau
            am = (a0 + a1) / 2
            for rr, way in ((r, 1), (r - 0.9, -1)):
                rows = max(1, round(h / 2.2))
                for k in range(rows):
                    y0, y1 = -0.5 + (h + 0.5) * k / rows, -0.5 + (h + 0.5) * (k + 1) / rows
                    b.solid.add(OLD[int(dice(i, k, 55) * 5)] if way > 0 else "ruinDark", [(rr * math.sin(a0), y0, rr * math.cos(a0)), (rr * math.sin(a1), y0, rr * math.cos(a1)), (rr * math.sin(a1), y1, rr * math.cos(a1)), (rr * math.sin(a0), y1, rr * math.cos(a0))], (way * math.sin(am), 0, way * math.cos(am)))
            q = lambda rr, a, y: (rr * math.sin(a), y, rr * math.cos(a))
            b.solid.add("fenMossSun", [q(r, a0, h), q(r, a1, h), q(r - 0.9, a1, h), q(r - 0.9, a0, h)], (0, 1, 0))
            for a, way in ((a0, -1), (a1, 1)):
                b.solid.add("ruinDark", [q(r, a, -0.5), q(r - 0.9, a, -0.5), q(r - 0.9, a, h), q(r, a, h)], (way * math.cos(a), 0, -way * math.sin(a)))
            if i % 3 == 0 and h > 7:
                b.eye(0, 0, r - 0.1, math.degrees(am), 4.4, 0.9, 1.8, tone="nightDeep")
        for i in range(16):
            # A stair that went up its inside, and still goes most of the way.
            a = 1.4 + i * 0.26
            m.box(1.1, 0.3, 0.7).turn(math.degrees(a) + 90).at((r - 1.4) * math.sin(a), 0.3 + 0.42 * i, (r - 1.4) * math.cos(a)).paint("ruinTop")
        b.climb(-3, 3, r - 0.3, 1, 1, 6, 8, 56)
        spread, foot = 3.2, (r * 2, r * 2)
    else:
        # An arch over the way, along x: one walks through it along z.
        for side in (-1, 1):
            for k in range(5):
                m.box(1.7 - 0.1 * k, 1.3, 1.9 - 0.1 * k).turn((dice(k, side, 57) - 0.5) * 6).at(side * 3.6, -0.5 + 1.25 * k, 0).paint(OLD[(k + (side > 0)) % 5])
        n = 9
        for i in range(n):
            a = math.pi * (i + 0.5) / n
            if i == 6:
                continue
            m.box(1.5, 1.35, 1.6).at(0, -0.7, 0).tilt(z=math.degrees(a) - 90).at(-3.5 * math.cos(a), 5.8 + 3.2 * math.sin(a), 0).paint(OLD[i % 5])
        for i in range(12):
            x, long = -3.4 + 5.2 * dice(i, 58), 1.0 + 2.2 * dice(i, 59)
            y = 5.6 + 3.1 * math.sqrt(max(0, 1 - (x / 3.6) ** 2))
            for q in (-0.86, 0.86):
                b.leaves.add(IVY[i % 3], [(x - 0.4, y, q), (x + 0.4, y, q), (x + 0.25, y - long, q), (x - 0.15, y - long * 0.8, q)], (0, 0.2, q))
        b.done()
        m.stands()
        return
    for i in range(6 if v != 4 else 3):
        m.rock(0.5 + 0.5 * dice(i, v, 60), 0.24, 1).scale(1.2, 0.8, 1).turn(i * 60).at((dice(i, v, 61) - 0.5) * 2 * spread, -0.1, foot[1] / 2 * (1 if i % 2 else -1)).paint(("ruinStone", "ruinMoss", "duskStoneShade")[i % 3])
    b.done()
    m.stands(*foot)


@thing("dusk-oldtree")
def old_tree(m, v):
    """The beech that has the old wing now: it came up through a floor and put on the walls like a coat."""
    b, leaves = Part(m, 61), Faces()
    for k, (a, h) in enumerate(((0.3, 3.4), (1.2, 5.2), (2.4, 2.4), (3.5, 4.4), (4.6, 1.8), (5.5, 3.0))):
        with m.group() as g:
            m.box(3.2, h, 0.9).at(0, -0.4, 0).paint(OLD[k % 5])
            m.box(3.3, 0.24, 1.0).at(0, h - 0.5, 0).paint("fenMossSun")
        g.turn(math.degrees(a)).at(4.5 * math.sin(a), 0, 3.4 * math.cos(a))
    for k in range(7):
        a = k * 0.9 + 0.2
        c, s = math.cos(a), math.sin(a)
        tube(m, ((c * 0.6, 1.3, s * 0.6, 0.55), (c * 2.4, 0.7, s * 2.2, 0.36), (c * 4.2, 0.9 + (k % 2), s * 3.2, 0.24), (c * 5.4, -0.3, s * 4.2, 0.12)), "duskBeechDark", 5)
    tube(m, ((0, -0.3, 0, 1.8), (0.3, 2.4, 0.1, 1.2), (-0.4, 5.4, 0.3, 0.95), (0.5, 8.6, -0.2, 0.75), (0.2, 11.6, 0.2, 0.4)), "duskBeechDark", 8)
    boughs = [(1.9 * k + 0.5, 6.4 + 0.75 * k, 3.6 + 1.5 * dice(k, 7)) for k in range(7)]
    for a, y, far in boughs:
        c, s = math.cos(a), math.sin(a)
        tube(m, ((0, y - 1.2, 0, 0.4), (c * far * 0.5, y, s * far * 0.5, 0.26), (c * far, y + 1.0, s * far, 0.12)), "duskBeechDark", 5)
    for j, (a, y, far) in enumerate([*boughs, (0, 12.6, 0.4)]):
        cx, cz = math.cos(a) * far, math.sin(a) * far
        for i in range(22):
            t, up = i * 2.4 + j, dice(i, j, 3)
            r = (2.6 - 1.3 * up) * (0.55 + 0.5 * dice(i, j, 4))
            x, yy, z = cx + r * math.cos(t), y + 0.6 + 2.2 * up, cz + r * math.sin(t)
            w = 0.75 + 0.4 * dice(i, j, 5)
            tone = ("duskBeech", "duskBeechLight", "duskBeech", "duskBeechDark")[int(3.9 * min(0.99, 0.6 * dice(i, j, 8) + 0.4 * (1 - up)))]
            leaves.add(tone, [(x - w * math.sin(t), yy - 0.3, z + w * math.cos(t)), (x + w * math.cos(t), yy - 0.55, z + w * math.sin(t)), (x + w * math.sin(t), yy - 0.3, z - w * math.cos(t)), (x - w * 0.7 * math.cos(t), yy + 0.45, z - w * 0.7 * math.sin(t))], (math.cos(t) * 0.7, 1, math.sin(t) * 0.7))
    leaves.put(m, "leaves")
    b.done()
    m.stands(10.4, 7.6)


@thing("dusk-watch")
def watch(m, v):
    """The old watchtower on the crag. It is bound with iron, and the stone in the pool has been pulling at it for three hundred years: it leans."""
    b, r = Part(m, 63), 2.3
    b.drum(0, 0, r, -0.6, 12.0, 9, 3.0, 0.16)
    for y in (1.6, 4.6, 7.6, 10.4):
        b.hoop(0, 0, r * 1.07 - 0.028 * y, r * 1.07 - 0.028 * y, y, y + 0.5, "cragRust", 9)
    for a, y in ((20, 2.6), (140, 5.6), (60, 8.4), (-60, 8.4)):
        b.eye(0, 0, r * (1 - 0.013 * y) - 0.06, a, y, 0.8, 1.4)
    b.hat(0, 0, r * 0.84, 12.4, 6.2, 9)
    lean = math.radians(9)
    for faces in (b.solid, b.glass):
        for colour, corners in faces.all.items():
            faces.all[colour] = [tuple((x * math.cos(lean) - y * math.sin(lean), x * math.sin(lean) + y * math.cos(lean), z) for x, y, z in one) for one in corners]
    b.done()
    for i in range(6):
        m.rock(0.8 + 0.4 * dice(i, 64), 0.28, 1).turn(i * 70).at(2.5 * math.cos(i * 1.05), -0.2, 2.5 * math.sin(i * 1.05)).paint(("cragIron", "cragRust", "cragIronDark")[i % 3])
    m.stands(r * 2 + 0.6)


@thing("dusk-bones")
def bones(m, v):
    """What lies on the down: a beast of the sea of whom only the bones are left. One walks between its ribs, along x. The crest is at 0."""
    line = [(-7.5, -1.0, -11.5, 0.2), (-10.0, 0.6, -8.6, 0.3), (-11.0, 3.0, -4.6, 0.42), (-9.2, 5.8, -1.2, 0.55), (-5.5, 7.4, 0, 0.7), (-1, 8.0, 0, 0.78), (3.5, 7.7, 0, 0.75), (7.6, 6.3, 1.0, 0.62), (10.6, 4.4, 3.8, 0.55), (13.2, 1.9, 7.6, 0.52)]
    fine = []
    for i in range(len(line) - 1):
        for k in range(3):
            t = k / 3
            fine.append(tuple(a + (b - a) * t for a, b in zip(line[i], line[i + 1])))
    fine.append(line[-1])
    for i, (x, y, z, r) in enumerate(fine):
        (ax, ay, az, _), (bx, by, bz, _) = fine[max(0, i - 1)], fine[min(len(fine) - 1, i + 1)]
        turn = math.degrees(math.atan2(bx - ax, bz - az))
        rise = math.degrees(math.atan2(by - ay, math.hypot(bx - ax, bz - az)))
        with m.group() as g:
            m.box(r * 1.5, r * 1.4, 1.05).at(0, -r * 0.7, 0).paint(("chalkWhite", "duskPage", "chalkShade")[i % 3])
            m.cone(r * 0.42, r * 1.9, 4).at(0, r * 0.5, 0).paint("chalkShade")
        g.tilt(x=-rise).turn(turn).at(x, y, z)
    for i in range(9):
        x = -6.6 + i * 1.75
        top = 7.6 - 0.05 * (x + 0.5) ** 2 * 0.9
        far = 4.9 - 0.04 * (x + 0.4) ** 2
        for side in (-1, 1):
            if (i, side) in ((3, 1), (7, -1)):
                # One has broken off, and lies there.
                tube(m, ((x, top - 0.2, 0, 0.3), (x + 0.1, top - 0.5, side * far * 0.55, 0.27), (x + 0.1, top - 1.6, side * far * 0.85, 0.2)), "chalkWhite", 5)
                continue
            tube(m, ((x, top - 0.2, 0, 0.32), (x + 0.1, top - 0.4, side * far * 0.6, 0.31), (x + 0.2, top * 0.66, side * far, 0.29), (x + 0.1, top * 0.3, side * far * 1.04, 0.24), (x - 0.2, -0.4, side * far * 0.86, 0.16)), "chalkWhite" if i % 2 else "duskPage", 5)
    # The skull, on the lower ground beyond the stair: long jaws, and an eye that a lamp was put into.
    with m.group() as g:
        m.loft([[(-1.7, 0.2, -2.0), (1.7, 0.2, -2.0), (1.5, 2.9, -2.2), (-1.5, 2.9, -2.2)], [(-2.1, 0.2, 0.4), (2.1, 0.2, 0.4), (1.6, 3.3, 0.2), (-1.6, 3.3, 0.2)], [(-1.2, 0.7, 3.4), (1.2, 0.7, 3.4), (0.9, 2.2, 3.2), (-0.9, 2.2, 3.2)], [(-0.5, 0.9, 6.6), (0.5, 0.9, 6.6), (0.35, 1.5, 6.6), (-0.35, 1.5, 6.6)]]).paint("chalkWhite")
        m.loft([[(-1.7, -0.5, -1.4), (1.7, -0.5, -1.4), (1.6, 0.1, -1.4), (-1.6, 0.1, -1.4)], [(-0.5, -0.4, 6.2), (0.5, -0.4, 6.2), (0.4, 0.2, 6.2), (-0.4, 0.2, 6.2)]]).paint("duskPageShade")
        for side in (-1, 1):
            m.box(0.3, 1.1, 1.5).tilt(z=side * 10).at(side * 1.78, 1.5, 0.1).paint("nightDeep")
            m.ball(0.34).at(side * 1.9, 1.7, 0.2).paint("candleFire").use("flame")
            for i in range(6):
                m.cone(0.17, 0.62, 4).tilt(x=180).at(side * (1.3 - 0.13 * i), 0.95, 1.6 + i * 0.85).paint("duskPage")
    g.turn(48).at(15.4, -3.7, 10.2)
    m.light(17.4, -1.6, 10.4)
    m.stands()


@thing("dusk-culvert")
def culvert(m, v):
    """Where the ink leaves the castle: a mouth of old stone at the foot of the east tower. Nobody has found out who spills so much. It faces +z."""
    b = Part(m, 65)
    b.wall((-2.6, 0.4), (2.6, 0.4), -0.4, 4.4, (0, 1), (1.7, 1.2))
    for side in (-1, 1):
        b.wall((side * 2.6, -2.4), (side * 2.6, 0.4), -0.4, 4.4, (side, 0), (1.4, 1.2))
    b.solid.add("duskTrim", [(-2.8, 4.4, -2.4), (2.8, 4.4, -2.4), (2.8, 4.4, 0.6), (-2.8, 4.4, 0.6)], (0, 1, 0))
    for r, z, tone in ((1.9, 0.5, "duskTrim"), (1.45, 0.56, "nightDeep")):
        n = 10
        for i in range(n):
            p, q = math.pi * i / n, math.pi * (i + 1) / n
            b.solid.add(tone, [(-r * math.cos(p), 0.9, z), (-r * math.cos(q), 0.9, z), (-r * math.cos(q), 0.9 + r * math.sin(q), z), (-r * math.cos(p), 0.9 + r * math.sin(p), z)], (0, 0, 1))
    m.box(3.0, 0.7, 3.2).at(0, 0.2, 1.4).paint("duskSlateLight")
    m.box(2.2, 0.1, 3.2).at(0, 0.86, 1.4).paint("inkFluid")
    for i in range(5):
        m.box(0.14, 1.9, 0.14).at(-1.1 + 0.55 * i, 0.9, 0.7).paint("cragRust")
    b.climb(-2.6, 2.6, 0.4, 1, 2.6, 4.6, 7, 66)
    b.done()
    m.stands(5.4, 3.6, 0, -0.6)


# --- What stands about -----------------------------------------------------------------------------------


@thing("dusk-lamp", 3)
def lamp(m, v):
    """The lanterns of the island: on a crook of iron, on a pier of stone, and low on a piece of slate."""
    if v == 0:
        m.lathe([(0.34, -0.1), (0.3, 0.2), (0.1, 0.34)], 7).paint("duskSlateDark")
        tube(m, ((0, 0.2, 0, 0.09), (0, 2.3, 0, 0.08), (0.12, 2.75, 0, 0.07), (0.45, 2.85, 0, 0.06), (0.62, 2.6, 0, 0.05)), "inkIndigo", 5)
        x, y = 0.62, 1.85
    elif v == 1:
        m.box(0.7, 1.35, 0.7).at(0, -0.1, 0).paint("duskStone")
        m.box(0.86, 0.18, 0.86).at(0, 1.25, 0).paint("duskTrim")
        x, y = 0, 1.43
    else:
        m.rock(0.62, 0.24, 1).paint("duskSlate")
        x, y = 0, 0.42
    m.box(0.42, 0.12, 0.42).at(x, y, 0).paint("inkIndigo")
    m.box(0.36, 0.5, 0.36).at(x, y + 0.12, 0).paint("lantern").use("lamp")
    m.cone(0.36, 0.36, 4).turn(45).at(x, y + 0.62, 0).paint("inkIndigo")
    m.light(x, y + 0.4, 0)
    m.stands(0.5)


@thing("dusk-floating", 4, sits="free")
def floating(m, v):
    """What hangs in the air here for no reason: a candle, a book that is shut, one that flaps, and a sheet of paper."""
    if v == 0:
        m.cylinder(0.13, 0.62, 6, 0.11).paint("candleWax")
        m.lathe([(0.02, 0.64), (0.13, 0.8), (0, 1.1)], 5).paint("candleFire").use("flame")
    elif v == 1:
        m.box(0.62, 0.8, 0.2).paint("duskOxbloodLight")
        m.box(0.52, 0.82, 0.13).at(0.06, 0, 0).paint("duskPage")
    elif v == 2:
        for side in (-1, 1):
            m.loft([[(0, 0, -0.42), (0, 0, 0.42), (side * 0.6, 0.26, 0.42), (side * 0.6, 0.26, -0.42)], [(0, 0.07, -0.42), (0, 0.07, 0.42), (side * 0.58, 0.34, 0.42), (side * 0.58, 0.34, -0.42)]]).paint("duskPage")
            m.loft([[(0, -0.05, -0.47), (0, -0.05, 0.47), (side * 0.66, 0.22, 0.47), (side * 0.66, 0.22, -0.47)], [(0, 0, -0.47), (0, 0, 0.47), (side * 0.65, 0.27, 0.47), (side * 0.65, 0.27, -0.47)]]).paint("duskBottleLight")
    else:
        m.loft([[(-0.3, 0, -0.2), (0.3, 0.1, -0.2), (0.3, 0.02, 0.24), (-0.3, -0.08, 0.24)], [(-0.3, 0.02, -0.2), (0.3, 0.12, -0.2), (0.3, 0.04, 0.24), (-0.3, -0.06, 0.24)]]).paint("duskPage")


@thing("dusk-books", 4)
def books(m, v):
    """Piles that somebody meant to take back."""
    y = 0.0
    for i in range((3, 5, 7, 4)[v]):
        w, d, h = 1.0 - 0.08 * i + 0.2 * dice(i, v), 0.76 - 0.03 * i, 0.16 + 0.14 * dice(i, v, 1)
        cover, light = COVERS[int(dice(i, v, 2) * 5)]
        with m.group() as g:
            m.box(w, h, d).paint(light if i % 2 else cover)
            m.box(w - 0.06, h - 0.1, d + 0.01).at(0.04, 0.05, 0).paint("duskPage")
        g.turn((dice(i, v, 3) - 0.5) * 60).at((dice(i, v, 4) - 0.5) * 0.14, y, 0)
        y += h
    if v in (1, 3):
        m.cylinder(0.1, 0.24, 6).at(0.1, y, 0).paint("candleWax")
        m.cone(0.07, 0.22, 5).at(0.1, y + 0.24, 0).paint("candleFire").use("flame")
    if v == 2:
        with m.group() as g:
            m.box(0.8, 0.16, 0.6).paint("duskBottle")
        g.tilt(z=62).at(0.75, 0.3, 0.1)
    m.stands(0.9)


@thing("dusk-bench", 2)
def bench(m, v):
    """A bench of dark oak on two feet of stone. One sits down on it from +z."""
    for x in (-0.95, 0.95):
        m.box(0.4, 0.42, 0.66).at(x, 0, 0).paint("duskStonePale")
        if v == 0:
            m.box(0.14, 0.9, 0.12).tilt(x=-10).at(x, 0.45, -0.32).paint("crateDark")
    for z in (-0.2, 0.18):
        m.box(2.4, 0.1, 0.32).at(0, 0.42, z).paint("duskBeech" if z > 0 else "crateDark")
    if v == 0:
        for y in (0.76, 1.08):
            m.box(2.4, 0.2, 0.08).tilt(x=-10).at(0, y, -0.38 - (y - 0.76) * 0.18).paint("duskBeech")
    m.stands(2.5, 0.8)


@thing("dusk-lectern")
def lectern(m, v):
    """A stand with an open book on it, for lessons in the air. One reads it from +z."""
    m.lathe([(0.42, -0.1), (0.4, 0.12), (0.12, 0.24), (0.1, 1.0)], 7).paint("duskBeech")
    m.box(1.1, 0.08, 0.74).tilt(x=26).at(0, 1.05, 0).paint("duskBeechLight")
    for side in (-1, 1):
        m.box(0.46, 0.09, 0.6).tilt(x=26, z=side * -6).at(side * 0.24, 1.13, 0.0).paint("duskPage")
    m.stands(0.8, 0.7)


@thing("dusk-banner", 3)
def banner(m, v):
    """A tall flag of the school on a brass pole, with a mark on it: an owl's eye, a drop of ink, a star."""
    m.lathe([(0.4, -0.1), (0.34, 0.2), (0.1, 0.3)], 7).paint("duskSlateLight")
    m.cylinder(0.09, 6.2, 6).paint("duskGilt")
    m.ball(0.2).at(0, 6.1, 0).paint("duskGilt")
    m.box(1.7, 0.1, 0.1).at(0.75, 5.7, 0).paint("duskGilt")
    cover, light = COVERS[(0, 3, 1)[v]]
    faces = Faces()
    for i in range(4):
        y1, y0 = 5.7 - 0.95 * i, 5.7 - 0.95 * (i + 1)
        f1, f0 = 0.16 * math.sin(i * 1.5 + v), 0.16 * math.sin((i + 1) * 1.5 + v)
        for way in (1, -1):
            q = 0.03 * way
            faces.add(cover, [(0.12, y0, f0 + q), (1.5, y0, f0 + q), (1.5, y1, f1 + q), (0.12, y1, f1 + q)], (0, 0, way))
            faces.add("duskGilt", [(0.2, y0, f0 + q * 2), (0.32, y0, f0 + q * 2), (0.32, y1, f1 + q * 2), (0.2, y1, f1 + q * 2)], (0, 0, way))
            if i == 3:
                faces.add(cover, [(0.12, y0, f0 + q), (1.5, y0, f0 + q), (0.81, y0 - 0.7, f0 + q)], (0, 0, way))
    for way in (1, -1):
        n = (8, 6, 4)[v]
        for k in range(n):
            a, b = k / n * math.tau, (k + 1) / n * math.tau
            r = 0.4
            faces.add("duskGilt" if v != 1 else "duskPage", [(0.85, 4.1, 0.24 * way), (0.85 + r * math.sin(a), 4.1 + r * 1.2 * math.cos(a), 0.24 * way), (0.85 + r * math.sin(b), 4.1 + r * 1.2 * math.cos(b), 0.24 * way)] if v != 2 or k % 1 == 0 else [], (0, 0, way))
    faces.put(m)
    m.stands(0.7)


@thing("dusk-stack", 4, sits="water")
def stack(m, v):
    """Rocks in the sea round the island: two of slate in beds, two of chalk."""
    if v < 2:
        y = -2.4
        for i in range((6, 9)[v]):
            h, r = 0.8 + 0.7 * dice(i, v), 2.4 - 0.15 * i + 0.5 * dice(i, v, 1)
            corners = [(r * (0.85 + 0.3 * dice(k, i, v)) * math.sin(k / 7 * math.tau), r * (0.85 + 0.3 * dice(k, i, v)) * math.cos(k / 7 * math.tau)) for k in range(7)]
            ox, oz = 0.5 * (dice(i, v, 5) - 0.5), 0.5 * (dice(i, v, 6) - 0.5)
            m.loft([[(x + ox, y, z + oz) for x, z in corners], [(x + ox, y + h, z + oz) for x, z in corners]]).paint(("duskSlate", "duskSlateLight", "duskSlateDark", "duskPageShade")[int(dice(i, v, 7) * 3.4)])
            y += h
        m.rock(1.4, 0.3, 1).scale(1.3, 0.4, 1.1).at(0, y - 0.1, 0).paint("duskTurf")
    else:
        high = (6.5, 9.5)[v - 2]
        m.loft([[(x * f + ox, y, z * f) for x, z in ring(2.1, 8)] for y, f, ox in ((-2.4, 1.35, 0), (0.6, 1.1, 0.1), (high * 0.5, 0.8, 0.2), (high, 0.95, 0))]).paint("chalkWhite")
        m.loft([[(x * f + ox, y, z * f) for x, z in ring(2.14, 8)] for y, f, ox in ((high * 0.3, 0.97, 0.15), (high * 0.42, 0.86, 0.18))]).paint("chalkShade")
        m.rock(1.9, 0.26, 1).scale(1.15, 0.45, 1.15).at(0, high - 0.2, 0).paint("chalkTurf")
    m.stands(3.4)


# --- What grows ------------------------------------------------------------------------------------------------


def crown(leaves, x, y, z, r, high, colours, seed, count=26):
    """A crown of leaf plates: dark under it, light on top, open between."""
    for i in range(count):
        up = (i + 0.5) / count
        a = i * 2.4 + seed
        far = r * math.sqrt(max(0, 1 - (2 * up - 0.85) ** 2 / 1.35)) * (0.72 + 0.4 * dice(i, seed, 2))
        c, s = math.cos(a), math.sin(a)
        px, py, pz = x + far * c, y + high * up, z + far * s
        w = r * (0.42 + 0.16 * dice(i, seed, 3))
        tone = colours[min(len(colours) - 1, int((0.75 * up + 0.35 * dice(i, seed, 4)) * len(colours)))]
        leaves.add(tone, [(px - w * s, py - 0.1 * w, pz + w * c), (px + w * c * 0.9, py - 0.75 * w, pz + w * s * 0.9), (px + w * s, py - 0.1 * w, pz - w * c), (px - w * c * 0.9, py + 0.6 * w, pz - w * s * 0.9)], (c, 0.9 + up, s))


TEALS = ("duskTurfDeep", "duskLeafTeal", "duskLeafTeal", "duskLeafTealLight")
WINES = ("duskBeechDark", "duskBeech", "duskBeech", "duskBeechLight")


@thing("dusk-tree", 4)
def tree(m, v):
    """The trees of the lawns: a trunk that forks, and flat crowns of blue green in storeys."""
    leaves = Faces()
    high = (4.6, 5.6, 3.8, 6.4)[v]
    tube(m, ((0, -0.2, 0, 0.36), (0.15, high * 0.35, 0.05, 0.24), (-0.1, high * 0.7, 0, 0.17)), "crateDark", 6)
    for k in range(3 + (v == 3)):
        a, far = k * 2.2 + v, (1.35, 1.2, 0.8, 0.3)[k]
        x, y, z = far * math.cos(a), high * (0.5 + 0.17 * k), far * math.sin(a)
        tube(m, ((0, high * 0.36, 0, 0.15), (x * 0.7, y, z * 0.7, 0.08)), "crateDark", 4)
        crown(leaves, x, y - 0.2, z, 1.65 - 0.2 * k, 1.5, TEALS, v * 7 + k, 17)
    leaves.put(m, "leaves")
    m.stands(0.8)


@thing("dusk-beech", 3)
def beech(m, v):
    """Copper beeches, dark as wine: broad, down to the ground on one side."""
    leaves = Faces()
    high = (7.0, 5.6, 8.4)[v]
    tube(m, ((0, -0.2, 0, 0.55), (0.1, high * 0.3, 0, 0.38), (0, high * 0.7, 0.1, 0.2)), "duskBeechDark", 7)
    for k in range(5):
        a, far = k * 1.9 + v, (1.9, 1.8, 1.4, 1.0, 0.2)[k]
        crown(leaves, far * math.cos(a), high * (0.3 + 0.13 * k), far * math.sin(a), 2.1 - 0.18 * k, 2.0, WINES, v * 5 + k, 16)
    leaves.put(m, "leaves")
    m.stands(1.1)


@thing("dusk-bloom", 6)
def bloom(m, v):
    """What flowers here: quill grass, ink bells, foolscap lilies, gilt buttons, chalk thrift and red ribbon."""
    solid, leaves = Faces(), Faces()
    for i in range((7, 6, 5, 8, 9, 6)[v]):
        a, far = i * 2.4 + v, 0.1 + 0.42 * math.sqrt(i / 8)
        x, z, c, s = far * math.cos(a), far * math.sin(a), math.cos(a), math.sin(a)
        high = (1.0, 0.7, 0.8, 0.42, 0.26, 0.62)[v] * (0.7 + 0.5 * dice(i, v))
        tx, tz = x + c * high * 0.28, z + s * high * 0.28
        leaves.add(("duskTurfDeep", "duskLeafTeal", "duskTurf")[i % 3], [(x - s * 0.06, 0, z + c * 0.06), (x + s * 0.06, 0, z - c * 0.06), (tx, high, tz)], (c, 0.4, s))
        if v == 0:
            # A quill, white with a dark tip.
            for side in (-1, 1):
                solid.add("duskPage" if i % 3 else "duskBeechLight", [(tx, high * 0.55, tz), (tx + c * 0.1 - s * side * 0.13, high * 0.95, tz + s * 0.1 + c * side * 0.13), (tx + c * 0.24, high * 1.45, tz + s * 0.24)], (c, 0.5, s))
        elif v == 1:
            for k in range(3):
                b = k * 2.1
                solid.add("duskIndigoLight" if k else "inkShine", [(tx, high, tz), (tx + 0.12 * math.cos(b), high - 0.22, tz + 0.12 * math.sin(b)), (tx + 0.12 * math.cos(b + 2.1), high - 0.22, tz + 0.12 * math.sin(b + 2.1))], (math.cos(b + 1), 0.3, math.sin(b + 1)))
        elif v == 2:
            flower(solid, tx, high, tz, 0.2, "duskPage" if i % 2 else "chalkWhite", (c * 0.6, 1, s * 0.6))
            solid.add("duskGilt", [(tx - 0.05, high + 0.17, tz), (tx + 0.05, high + 0.17, tz), (tx, high + 0.22, tz + 0.05)], (0, 1, 0))
        else:
            flower(solid, tx, high, tz, (0.11, 0.1, 0.16)[v - 3], (("duskGilt", "duskOchreLight"), ("blossomLight", "duskPlumLight"), ("duskOxbloodLight", "feltRed"))[v - 3][i % 2], (c * 0.4, 1, s * 0.4))
    solid.put(m)
    leaves.put(m, "leaves")
    m.stands()


@thing("dusk-tuft", 4)
def tuft(m, v):
    """Grass: of the lawns, of the down, fern of the old wing, and what grows in sand."""
    leaves = Faces()
    tones = (("duskTurfDeep", "duskLeafTeal", "duskTurfPale"), ("chalkTurf", "chalkTurfDeep", "duskTurfPale"), ("fenMoss", "fenMossSun", "hallLeaf"), ("duskSandDeep", "chalkTurf", "duskPathPale"))[v]
    for i in range(12 if v != 2 else 9):
        a, r, high = i * 2.4 + v, 0.28 * math.sqrt(i / 9), 0.3 + 0.36 * dice(i, v)
        x, z, c, s = r * math.cos(a), r * math.sin(a), math.cos(a), math.sin(a)
        w, out = (0.05, 0.05, 0.13, 0.04)[v], high * (0.4 if v != 2 else 1.3)
        leaves.add(tones[i % 3], [(x - s * w, 0, z + c * w), (x + s * w, 0, z - c * w), (x + c * out + s * w * 0.6, high, z + s * out - c * w * 0.6), (x + c * out * 1.3, high * (1.1 if v != 2 else 0.75), z + s * out * 1.3)], (c, 0.8, s))
    leaves.put(m, "leaves")
    m.stands()


@thing("dusk-hedge", 3)
def hedge(m, v):
    """Clipped by somebody with opinions: a ball on a cube, a cone in rings, and an owl."""
    dark, mid, light = "duskTurfDeep", "duskLeafTeal", "duskLeafTealLight"
    m.box(1.3, 0.9, 1.3).at(0, -0.05, 0).paint(dark).roughen(0.05).use("leaves")
    if v == 0:
        m.ball(0.75, 2).at(0, 1.0, 0).paint(mid).roughen(0.06).use("leaves")
    elif v == 1:
        for i in range(4):
            m.lathe([(0.85 - 0.19 * i, 0.85 + 0.6 * i), (0.62 - 0.17 * i, 1.35 + 0.6 * i)], 8).paint((mid, light)[i % 2]).use("leaves")
    else:
        m.lathe([(0.5, 0.8), (0.75, 1.3), (0.7, 1.9), (0.6, 2.3), (0.3, 2.6)], 8).paint(mid).use("leaves")
        for side in (-1, 1):
            m.cone(0.2, 0.5, 4).at(side * 0.4, 2.35, 0).paint(light).use("leaves")
            m.lathe([(0.2, 0), (0.2, 0.08)], 8).tilt(x=90).at(side * 0.26, 2.05, 0.62).paint("duskGilt")
            m.lathe([(0.09, 0), (0.09, 0.1)], 6).tilt(x=90).at(side * 0.26, 2.05, 0.66).paint("inkIndigo")
    m.stands(1.3)


@thing("dusk-boulder", 6)
def boulder(m, v):
    """Stones: two of slate in plates, two of chalk with flints in them, two of black iron."""
    tones = (("duskSlate", "duskSlateLight", "duskSlateDark"), ("chalkWhite", "chalkShade", "chalkBlue"), ("cragIron", "cragIronLight", "cragRust"))[v // 2]
    for i in range(2 + v % 2):
        r = (0.95 if v % 2 else 0.7) * (1 - 0.28 * i)
        m.rock(r, 0.28, 1).scale(1.25, 0.75 if v // 2 == 0 else 1, 1).turn(v * 40 + i * 77).at(0.85 * i * math.cos(i * 2.2 + v), -0.05, 0.85 * i * math.sin(i * 2.2 + v)).paint(tones[i])
    m.stands(1.4)
