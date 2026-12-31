"""
What stands on Thunderhearth (task 5.142): the stairs and bridges, the great landmarks of its
districts, and whatever grows in warm ash. The ground is in `place_thunderhearth.py`.
"""

import math

from mathutils import Vector

from kit import model
from near_kit import ring
from overgrown import Faces, dice, flower
from place_frostspire import flat
from place_glasswrack import splash, strike, tube
from place_thunderhearth import SHAPE, hexagon

ROCK = ("flintStone", "flintStoneDark", "flintStoneLight")


def thing(name, variants=1, sits="ground", group="islet-thunderhearth"):
    return model(name, group, variants, sits)


# --- What one walks on -------------------------------------------------------------------------------


@thing("flint-stair", len(SHAPE["stairs"]))
def stair(m, v):
    """The flights, down towards +z from z = 0: broad slabs of basalt between two rows of its columns."""
    key = list(SHAPE["stairs"])[v]
    s = SHAPE["stairs"][key]
    wide, long, high = s["half"] * 2, s["long"], s["from"] - s["to"]
    metal, garden = key in ("copper", "rod"), key in ("garden", "lower")
    tread = ("wetCopper", "bronzeDark", "wetCopper", "rustStoneTop") if metal else ("gardenWallTop", "gardenWall", "ashLight", "gardenWallTop") if garden else ("flintPath", "flintAshLight", "flintPathPale", "flintAshLight")
    n = round(high / 0.34)
    for i in range(n):
        top = high - high * (i + 1) / (n + 1)
        deep = min(top + 0.3, 1.2)
        m.box(wide, deep, long / n + 0.02).at(0, top - deep, long * (i + 0.5) / n).paint(tread[(i * 3 + v) % 4])
    faces = Faces()
    for side in (-1, 1):
        x = side * (wide / 2 + 0.34)
        if garden:
            m.loft([[(x + dx, y, z) for y, z in ((-0.3, -0.05), (high + 0.3, -0.05), (0.4, long), (-0.3, long))] for dx in (-0.3, 0.3)]).paint("gardenWall")
            continue
        count = max(3, round(long / 0.85))
        for i in range(count):
            t = (i + 0.5) / count
            y = high * (1 - t) + 0.3 + 0.5 * dice(i, v, side + 5)
            hexagon(faces, x + side * 0.1 * dice(i, v, 3), long * t, 0.5, y, -0.4, dice(i, v, 2), ("wetCopper", "verdigris", "copperGreen") if metal else ("flintStoneLight", "flintStone", "flintStoneDark"), None)
    faces.put(m)
    m.stands()


def lava_bridge(m, span, half):
    """A bow of one old flow, cooled in the air, with a rail of iron and lamps at its ends. Along z, its deck at 0."""
    n = 10
    rows = []
    for i in range(n + 1):
        t = i / n * 2 - 1
        z = t * (span / 2 + 0.7)
        deep = 0.55 + 1.9 * t * t
        w = half + 0.35 + 0.3 * dice(i, 3)
        rows.append([(-w, -0.06, z), (w, -0.06, z), (w * 0.75, -deep, z), (-w * 0.7, -deep - 0.2, z)])
    m.loft(rows).paint("flintStone")
    for i in range(12):
        z = -span / 2 + span * (i + 0.5) / 12
        m.box(half * 2, 0.1, span / 12 - 0.05).at(0, -0.08, z).paint(("flintPath", "flintAshLight", "flintPathPale")[int(dice(i, 5) * 3)])
    for side in (-1, 1):
        for i in range(5):
            z = (i / 4 * 2 - 1) * span / 2
            m.box(0.14, 0.95, 0.14).at(side * (half + 0.1), 0, z).paint("wetCopperDark")
        m.box(0.09, 0.09, span + 0.2).at(side * (half + 0.1), 0.9, 0).paint("wetCopper")
        m.box(0.06, 0.06, span + 0.2).at(side * (half + 0.1), 0.48, 0).paint("wetCopperDark")


@thing("flint-bridge", 2, sits="water")
def bridge(m, v):
    b = SHAPE["bridges"][("upper", "lower")[v]]
    lava_bridge(m, b["to"][0] - b["from"][0], b["half"])


# --- Landmarks ----------------------------------------------------------------------------------------


@thing("flint-arch", 3, sits="water")
def sea_arch(m, v):
    """An arch of black lava in the surf, across x, with ledges, and flowers that burn on its back."""
    wide, high, thick = ((6.6, 8.4, 2.6), (4.8, 6.0, 2.1), (5.6, 10.6, 2.4))[v]
    path, count = [], 13
    for i in range(count):
        a = math.pi * i / (count - 1)
        lean = 1.2 * math.sin(a) * (v - 1)
        path.append((-math.cos(a) * wide * (1 + 0.12 * dice(i, v)) + lean, -1.2 + (high + 1.2) * math.sin(a) ** 0.8, a))
    for i in range(count - 1):
        rows = []
        for x, y, a in (path[i], path[i + 1]):
            k = path.index((x, y, a))
            fat = thick * (0.62 + 0.5 * abs(math.cos(a)) + 0.24 * dice(k, v, 4))
            nx, ny = -math.cos(a), math.sin(a)
            rows.append([(x + nx * fat * 0.62 * p, y + ny * fat * 0.62 * p, fat * 0.72 * q) for p, q in ((-0.8, -0.7), (-0.9, 0.6), (0, 1.1), (0.9, 0.7), (1, -0.6), (0, -1.1))])
        m.loft(rows).paint(("flintStoneDark", "flintStone", "blackSandLight", "flintStone")[int(dice(i, v, 5) * 4)])
    faces = Faces()
    for k in range(16):
        i = 2 + int(dice(k, v, 6) * (count - 5))
        x, y, a = path[i]
        flower(faces, x + math.sin(k) * 0.8, y + thick * 0.66 * math.sin(a) + 0.1, (dice(k, v, 7) - 0.5) * thick, 0.26 + 0.14 * dice(k, 8), ("emberPetal", "emberGold", "emberRose", "flintMoss")[k % 4])
    faces.put(m, "leaves")
    for k in range(8):
        side = -1 if k % 2 else 1
        m.rock(0.7 + 0.8 * dice(k, v, 9), 0.28, 1).turn(k * 50).at(side * (wide + (dice(k, v, 10) - 0.4) * 3), -0.6, (dice(k, v, 11) - 0.5) * 5).paint(ROCK[k % 3])


@thing("flint-organ", 1)
def organ(m, v):
    """The Organ: the tallest of the columns, in ranks like the pipes of one, lit from below where a breath of the mountain comes up."""
    faces = Faces()
    for i in range(31):
        t = i / 30 * 2 - 1
        x = t * 11.5
        for row in range(3):
            high = (15.5 - 9.5 * abs(t) ** 1.3 + 1.6 * math.sin(i * 1.7)) * (1, 0.72, 0.42)[row] + 1.2 * dice(i, row, 1)
            if row == 2 and dice(i, 2) < 0.3:
                continue
            z = -1.6 + row * 1.25 + 0.03 * x * x * 0.55 + (i % 2) * 0.45
            colours = (("flintStoneLight", "flintStone", "flintStoneDark"), ("flintAshLight", "flintStoneLight", "flintStone"), ("flintStoneLight", "flintStoneDark", "flintStone"))[int(dice(i, row, 3) * 3)]
            hexagon(faces, x, z, 0.62, high, -0.3, dice(i, row, 4), colours, (0, 1) if abs(t) < 0.9 else None)
            if row and i % 3 == 1:
                hexagon(faces, x, z, 0.34, high + 0.02, high - 0.05, 0, ("lavaOrange", "lavaRed"), None)
    faces.put(m)
    m.stands(23, 4)


@thing("flint-splash", 1)
def great_splash(m, v):
    """
    The greatest stroke that ever fell on the wood: a crown of green and rose glass as high as five
    houses, thrown up and set before it came down. In its foot is the door of the Ringing Room, towards +z.
    """
    splash(m, 8.2, "glassGreen", 13, 0.07)
    count = 15
    for i in range(count):
        a = (i + 0.5) / count * math.tau
        if math.cos(a) > 0.93:
            continue
        sx, sz = math.sin(a), math.cos(a)
        tall = (15.5 if i % 3 == 0 else 11 if i % 3 == 1 else 7.5) * (0.85 + 0.3 * dice(i, 41)) * (0.72 if sz > 0.3 else 1.0)
        wide, rows = 1.35, []
        for t, out, w in ((0, 4.0, 1.15), (0.16, 3.7, 1.0), (0.42, 4.3, 0.85), (0.7, 5.8, 0.55), (0.9, 7.4, 0.26), (1.0, 7.9, 0.04)):
            bend = 0.5 * math.sin(i * 2.1) * t
            cx, cz = sx * out + sz * bend, sz * out - sx * bend
            thick = 0.42 * (1 - t * 0.8)
            rows.append([(cx + sz * p * wide * w + sx * q * thick, tall * t - 0.1, cz - sx * p * wide * w + sz * q * thick) for p, q in ((-1, 0), (0, 1), (1, 0), (0, -0.8))])
        m.loft(rows).paint(("glassDeep", "glassGreen", "paneRose", "glassGreen", "glassDeep", "oddRose")[i % 6])
        tip = rows[-2][0]
        tube(m, rows[2][1], rows[4][1], 0.12, 0.05, "glassWhite", 3, "flame")
        m.ball(0.34 + 0.3 * dice(i, 42)).at(tip[0] + sx * 1.1, tip[1] + 0.9 + dice(i, 43), tip[2] + sz * 1.1).paint(("glassPale", "emberRose", "glassWhite")[i % 3]).use("flame")
    for i in range(3):
        a = i * 2.2 + 0.4
        strike(m, (math.sin(a) * 1.4, 0, math.cos(a) * 1.4 - 0.8), (math.sin(a) * 0.3, 1, math.cos(a) * 0.3), 8.5 - i, 0.4, 2, 0.5)
    m.stands(9)


@thing("flint-mast", 1)
def mast(m, v):
    """What holds the great rod: a tripod of copper beams with a wheel to wind it, on a disc of glass that the sand became."""
    splash(m, 3.0, "glassPale", 9, 0.06)
    for k in range(3):
        a = k / 3 * math.tau + 0.5
        x, z = 2.1 * math.sin(a), 2.1 * math.cos(a)
        tube(m, (x, -0.1, z), (x * 0.16, 7.2, z * 0.16), 0.2, 0.14, "wetCopper", 5)
        m.box(0.8, 0.3, 0.8).turn(math.degrees(a)).at(x, 0, z).paint("wetCopperDark")
        for y in (2.2, 4.4):
            b = a + math.tau / 3
            s = 1 - y / 7.2 * 0.84
            tube(m, (x * s, y, z * s), (2.1 * math.sin(b) * s, y, 2.1 * math.cos(b) * s), 0.07, 0.07, "verdigris", 4)
    m.lathe([(0.5, 6.8), (0.62, 7.1), (0.4, 7.6), (0.32, 7.6)], 10).paint("verdigris")
    # The wheel, at the height of a hand, and the chain that runs up from it.
    for k in range(10):
        a, b = k / 10 * math.tau, (k + 1) / 10 * math.tau
        tube(m, (0.95 * math.cos(a), 1.35 + 0.95 * math.sin(a), 1.75), (0.95 * math.cos(b), 1.35 + 0.95 * math.sin(b), 1.75), 0.09, 0.09, "crownGold", 4)
    for k in range(5):
        a = k / 5 * math.pi
        tube(m, (0.95 * math.cos(a), 1.35 + 0.95 * math.sin(a), 1.75), (-0.95 * math.cos(a), 1.35 - 0.95 * math.sin(a), 1.75), 0.05, 0.05, "wetCopper", 4)
    m.box(0.3, 1.3, 0.3).at(0, 0, 1.45).paint("wetCopperDark")
    m.stands(3.6)


@thing("flint-great-rod", 1, sits="free")
def great_rod(m, v):
    """The rod itself, with its foot at 0: 17 metres of bright copper with rings of glass round it and a star of points."""
    m.lathe([(0.3, 0), (0.28, 6), (0.2, 12), (0.09, 16)], 8).paint("wetCopper")
    for y in (1.5, 4.5, 7.5, 10.5):
        m.lathe([(0.3, y - 0.25), (0.75, y), (0.3, y + 0.25)], 10).paint("glassPale" if y % 2 else "verdigris")
        m.lathe([(0.24, y + 0.4), (0.5, y + 0.6), (0.24, y + 0.8)], 10).paint("glassGreen")
    for k in range(6):
        a = k / 6 * math.tau
        tube(m, (0, 13.4, 0), (1.5 * math.cos(a), 15.0, 1.5 * math.sin(a)), 0.09, 0.02, "crownGold", 4)
    m.ball(0.42).at(0, 15.6, 0).paint("crownGoldLight")
    m.cone(0.13, 1.7, 6).at(0, 16.2, 0).paint("crownGoldLight")


@thing("flint-horn", 3)
def horn(m, v):
    """A horn of old lava, as tall as a house: what is left of a smaller vent, red in its throat."""
    high, wide = ((7.5, 3.0), (5.2, 2.5), (10.5, 3.6))[v]
    rows = []
    for t, k in ((0, 1.15), (0.2, 0.92), (0.45, 0.66), (0.72, 0.5), (0.9, 0.36), (1, 0.27)):
        lean = 0.9 * t * t * (1 if v else -1)
        rows.append([(lean + p * (0.86 + 0.3 * dice(i, round(t * 20), v)), high * t - 0.2, q * (0.86 + 0.3 * dice(i, round(t * 20), v + 4))) for i, (p, q) in enumerate(ring(wide * k, 9))])
    for i, (a, b) in enumerate(zip(rows, rows[1:])):
        m.loft([a, b]).paint(("flintStoneDark", "flintStone", "flintStone", "flintRed", "flintRust")[i])
    top = rows[-1]
    cx, cz = sum(p[0] for p in top) / 9, sum(p[2] for p in top) / 9
    flat(m, [(cx + (p[0] - cx) * 0.7, cz + (p[2] - cz) * 0.7) for p in top], high - 0.18).paint("lavaOrange").use("flame")
    for k in range(5):
        a = k * 1.3 + v
        m.rock(0.7 + 0.5 * dice(k, v, 6), 0.26, 1).turn(k * 60).at(wide * 1.1 * math.sin(a), -0.1, wide * 1.1 * math.cos(a)).paint(ROCK[k % 3])


@thing("flint-stack", 4, sits="water")
def stack(m, v):
    """Columns that stand in the sea by themselves, wet and dark below, moss and burning flowers on their heads."""
    faces, heads = Faces(), Faces()
    count, tall = ((9, 4.2), (14, 7.5), (6, 2.2), (19, 5.4))[v]
    for i in range(count):
        a, r = i * 2.4, 0.86 * math.sqrt(i)
        x, z = r * math.sin(a), r * math.cos(a)
        high = tall * (1 - 0.13 * r) * (0.62 + 0.5 * dice(i // 2, v))
        hexagon(faces, x, z, 0.86, high, 0.35, dice(i, v, 2) * 0.3, ("flintStoneLight", "flintStone", "flintStoneDark"), None)
        hexagon(faces, x, z, 0.88, 0.36, -1.6, dice(i, v, 2) * 0.3, ("blackSandDark", "blackSandDark", "flintStoneDark"), None)
        if i % 3 == 0:
            flat(m, [(x + p, z + q) for p, q in ring(0.62, 7)], high + 0.03).paint(("flintMoss", "flintMossDark")[i % 2])
            for k in range(3):
                flower(heads, x + 0.3 * math.sin(k * 2.1), high + 0.12, z + 0.3 * math.cos(k * 2.1), 0.2, ("emberPetal", "emberGold", "emberRose")[(k + i) % 3])
    faces.put(m)
    heads.put(m, "leaves")


# --- What grows ----------------------------------------------------------------------------------------


@thing("flint-tree", 4)
def fire_tree(m, v):
    """The flame trees of the warm ash: black trunks bent by the storm, under crowns that look like a fire that has stopped."""
    crowns = (
        (((0, 0, 0, 0.36), (0.3, 1.5, 0, 0.25), (0.1, 2.9, 0.1, 0.16)), ((0.1, 3.3, 0, 1.6), (1.6, 2.9, 0.3, 1.05), (-1.4, 3.0, -0.1, 1.15), (0.3, 2.9, 1.2, 0.95))),
        (((0, 0, 0, 0.32), (0.7, 1.3, 0, 0.23), (1.8, 2.3, 0, 0.14)), ((1.7, 2.6, 0, 1.3), (3.0, 2.8, 0.2, 0.85), (0.4, 2.9, -0.2, 0.85))),
        (((0, 0, 0, 0.32), (-0.3, 2.2, 0, 0.22), (0.2, 4.2, 0, 0.12)), ((0.1, 4.7, 0, 1.25), (-1.2, 3.4, 0.2, 0.9), (1.2, 3.9, -0.1, 0.85))),
        (((0, 0, 0, 0.24), (-0.4, 1.1, 0.1, 0.17), (-0.6, 1.9, 0.1, 0.1)), ((-0.6, 2.2, 0.1, 1.0), (0.5, 1.8, -0.3, 0.65))),
    )[v]
    trunk, balls = crowns
    for (ax, ay, az, ar), (bx, by, bz, br) in zip(trunk, trunk[1:]):
        m.loft([[(ax + p, ay, az + q) for p, q in ring(ar, 6)], [(bx + p, by, bz + q) for p, q in ring(br, 6)]]).paint("cinderStem")
    for x, y, z, r in balls:
        bx, by, bz, _ = trunk[1]
        tube(m, (bx, by, bz), (x, y - 0.3, z), 0.13, 0.06, "cinderStem", 4)
    faces = Faces()
    for i, (x, y, z, r) in enumerate(balls):
        low, mid, tip = (("lavaRed", "emberPetal", "emberGold"), ("coralRed", "emberPetal", "emberRose"))[(i + v) % 2]
        m.ball(r).roughen(0.08).scale(1.15, 0.5, 1.15).turn(i * 47 + v * 20).at(x, y - 0.25, z).paint(low).use("leaves")
        m.ball(r * 0.8).roughen(0.08).scale(1.15, 0.42, 1.15).turn(i * 31).at(x - 0.08 * r, y + r * 0.2, z - 0.1 * r).paint(mid).use("leaves")
        # Tongues that stand up out of the crown, all blown the same way.
        for k in range(7):
            a, out = dice(i, k, v) * math.tau, r * (0.35 + 0.75 * dice(k, i, 4))
            px, pz, w, up = x + math.cos(a) * out, z + math.sin(a) * out, 0.2 + 0.1 * dice(k, i, 5), 0.45 + 0.45 * dice(k, i, 6)
            base = y + r * 0.42 * max(0.0, 1 - out / r * 0.8)
            for way in ((0.4, 0.4, 0.8), (-0.4, 0.4, -0.8)):
                faces.add((tip, mid)[k % 3 == 2], [(px - w, base, pz + 0.05), (px + w, base, pz - 0.05), (px - 0.25, base + up, pz)], way)
    faces.put(m, "leaves")
    for k in range(4):
        a, r = dice(k, v, 7) * math.tau, 0.7 + 1.1 * dice(k, v, 8)
        m.rock(0.26, 0.2, 1).scale(1.6, 0.2, 1.1).turn(k * 71).at(r * math.cos(a), 0, r * math.sin(a)).paint(("emberPetal", "lavaRed", "emberRose")[k % 3])
    m.stands(0.6)


@thing("flint-bloom", 5)
def bloom(m, v):
    """Flowers that burn and are none the worse: spires, bells, stars, a great single one, and a low mat."""
    stems, heads = Faces(), Faces()
    colours = (("emberPetal", "emberGold"), ("emberRose", "emberWhite"), ("emberGold", "emberWhite"), ("lavaOrange", "lavaGold"), ("oddRose", "emberRose"))[v]
    if v == 3:
        tube(m, (0, 0, 0), (0.1, 1.5, 0), 0.09, 0.06, "cinderStem", 5)
        for k in range(8):
            a = k / 8 * math.tau
            p = lambda r, y, s: (0.1 + r * math.cos(a + s), y, r * math.sin(a + s))
            heads.add(colours[k % 2], [p(0.1, 1.45, 0), p(0.5, 1.7, -0.4), p(0.8, 2.15, 0), p(0.5, 1.7, 0.4)], (math.cos(a) * 0.3, 1, math.sin(a) * 0.3))
        for k in range(5):
            a = k * 1.3
            stems.add("cinderLeaf", [(0, 0.05, 0), (0.6 * math.cos(a - 0.3), 0.35, 0.6 * math.sin(a - 0.3)), (1.0 * math.cos(a), 0.12, 1.0 * math.sin(a)), (0.6 * math.cos(a + 0.3), 0.35, 0.6 * math.sin(a + 0.3))], (0, 1, 0))
    else:
        count = (7, 8, 10, 0, 14)[v]
        for k in range(count):
            a, r = k * 2.4 + v, 0.12 + 0.6 * dice(k, v, 14)
            x, z, lean = r * math.cos(a), r * math.sin(a), 0.2 * (dice(k, v, 16) - 0.5)
            high = ((0.7, 0.9), (0.5, 0.4), (0.35, 0.4), (0, 0), (0.1, 0.12))[v][0] + ((0.7, 0.9), (0.5, 0.4), (0.35, 0.4), (0, 0), (0.1, 0.12))[v][1] * dice(k, v, 15)
            for way in ((0.4, 0.2, 0.8), (-0.4, 0.2, -0.8)):
                stems.add(("cinderLeaf", "cinderStem", "flintMossDark")[k % 3], [(x - 0.07, 0, z + 0.03), (x + 0.07, 0, z - 0.03), (x + lean, high, z)], way)
            if v == 0:
                w = 0.13
                for way in ((0.6, 0.3, 0.8), (-0.8, 0.3, 0.2), (0.3, 0.3, -0.8)):
                    heads.add(colours[k % 2], [(x + lean - w * way[2], high * 0.45, z + w * way[0]), (x + lean + w * way[2], high * 0.45, z - w * way[0]), (x + lean, high * 1.12, z)], way)
            else:
                flower(heads, x + lean, high, z, (0, 0.17, 0.2, 0, 0.16)[v] + 0.05 * dice(k, 17), colours[k % 2], (0.2, 1, 0.3))
    stems.put(m, "leaves")
    heads.put(m, "flame")
    m.stands()


@thing("flint-tuft", 3)
def tuft(m, v):
    """What else grows: ember grass, a mat of moss, and a small dark fern."""
    faces = Faces()
    if v == 1:
        for i, (x, z, r) in enumerate(((0, 0, 0.6), (0.6, 0.3, 0.4), (-0.5, 0.35, 0.36))):
            m.rock(r, 0.16, 1).scale(1.2, 0.34, 1.1).turn(i * 53).at(x, -0.04, z).paint(("flintMoss", "flintMossDark", "flintMoss")[i])
    for k in range((11, 4, 9)[v]):
        a, r = k * 2.4 + v, 0.1 + 0.42 * dice(k, v, 24)
        x, z, high = r * math.cos(a), r * math.sin(a), 0.3 + 0.45 * dice(k, v, 25)
        tip = (x + math.cos(a) * 0.3, high, z + math.sin(a) * 0.3)
        for way in ((0.4, 0.4, 0.8), (-0.4, 0.4, -0.8)):
            faces.add((("flintRust", "lavaRed", "flintRed"), ("flintMoss",) * 3, ("flintMossDark", "flintMoss", "cinderLeaf"))[v][k % 3] if v else ("flintRust", "lavaRed", "flintRed")[k % 3], [(x - 0.08, 0, z + 0.03), (x + 0.08, 0, z - 0.03), tip], way)
    faces.put(m, "leaves")
    m.stands()


@thing("flint-boulder", 4)
def boulder(m, v):
    """Bombs the mountain threw when it was young, moss on some and a seam of glass or ember in others."""
    size = (0.7, 1.1, 1.6, 0.5)[v]
    m.rock(size, 0.26, 1).scale(1.2, 0.85, 1).at(0, 0, 0).paint(ROCK[v % 3])
    m.rock(size * 0.6, 0.26, 1).turn(70).at(size * 1.1, -0.05, size * 0.3).paint(ROCK[(v + 1) % 3])
    m.rock(size * 0.74, 0.2, 1).scale(1.1, 0.4, 1).at(-0.1, size * 1.02, 0).paint(("flintMoss", "flintStoneLight", "flintMossDark", "flintRed")[v])
    if v == 2:
        m.box(0.12, 0.5, 1.3).tilt(z=24).at(0.9, 0.7, 0.35).paint("lavaOrange").use("flame")


@thing("flint-lamp")
def lamp(m, v):
    """A lamp of the island: a stalk of basalt with a coal in a cage of copper on it."""
    faces = Faces()
    hexagon(faces, 0, 0, 0.3, 1.1, -0.1, 0.2, ("flintStoneLight", "flintStone", "flintStoneDark"), None)
    hexagon(faces, 0.28, 0.2, 0.22, 0.55, -0.1, 0.4, ("flintStoneLight", "flintStoneDark", "flintStone"), None)
    faces.put(m)
    m.cylinder(0.07, 1.2, 6).at(0, 1.05, 0).paint("wetCopperDark")
    m.cylinder(0.26, 0.08, 6).at(0, 2.2, 0).paint("wetCopper")
    m.ball(0.23).at(0, 2.3, 0).paint("lantern").use("lamp")
    for k in range(4):
        a = k / 4 * math.tau + 0.4
        m.box(0.04, 0.6, 0.04).at(0.25 * math.cos(a), 2.24, 0.25 * math.sin(a)).paint("wetCopper")
    m.cone(0.32, 0.3, 6).at(0, 2.82, 0).paint("verdigris")
    m.light(0, 2.5, 0)
    m.stands(0.5)


# --- Emberwick ------------------------------------------------------------------------------------------


@thing("flint-house", 4)
def house(m, v):
    """The houses of Emberwick: round huts of black stone under roofs of beaten copper, warm from below. Doors towards +z."""
    r, high = ((2.5, 2.3), (2.1, 2.7), (3.1, 2.4), (1.8, 2.1))[v]
    m.lathe([(r + 0.25, -0.2), (r + 0.2, 0.25), (r, 0.3), (r * 0.95, high)], 10).paint("flintStone")
    faces = Faces()
    for k in range(20):
        a = k / 20 * math.tau + 0.1
        if math.cos(a) > 0.93:
            continue
        y, w, h = 0.4 + (high - 0.9) * dice(k, v), 0.14, 0.2 + 0.12 * dice(k, v, 2)
        far = r * 1.0
        spot = lambda s, up: ((far + 0.04) * math.sin(a + s), y + up, (far + 0.04) * math.cos(a + s))
        faces.add(("flintStoneLight", "flintAshLight", "flintStoneDark")[k % 3], [spot(-w, 0), spot(w, 0), spot(w, h), spot(-w, h)], (math.sin(a), 0, math.cos(a)))
    faces.put(m)
    roof = ("wetCopper", "verdigris", "wetCopperDark", "copperGreen")[v]
    edge = ("wetCopperDark", "copperGreen", "wetCopper", "verdigris")[v]
    m.lathe([(r + 0.62, high - 0.25), (r + 0.66, high - 0.1), (r * 0.62, high + 1.05), (0.42, high + 1.75), (0.36, high + 1.75)], 10).paint(roof)
    m.lathe([(r + 0.68, high - 0.3), (r + 0.7, high - 0.12)], 10).paint(edge)
    for k in range(10):
        a = (k + 0.5) / 10 * math.tau
        tube(m, ((r + 0.6) * math.sin(a), high, (r + 0.6) * math.cos(a)), (0.4 * math.sin(a), high + 1.8, 0.4 * math.cos(a)), 0.05, 0.05, edge, 3)
    m.lathe([(0.34, high + 1.7), (0.42, high + 2.3), (0.5, high + 2.35), (0.3, high + 2.35)], 8).paint("flintStoneDark")
    m.box(0.36, 0.05, 0.36).at(0, high + 2.33, 0).paint("lavaOrange").use("flame")
    m.box(1.25, 1.85, 0.4).at(0, 0, r * 0.95).paint("flintStoneDark")
    m.box(0.95, 1.62, 0.1).at(0, 0.02, r * 0.95 + 0.2).paint("cinderStem")
    m.box(0.12, 0.12, 0.08).at(0.3, 0.8, r * 0.95 + 0.26).paint("crownGold")
    for a in (-52, 52):
        t = math.radians(a)
        m.box(0.7, 0.72, 0.16).turn(a).at(r * 0.99 * math.sin(t), 0.95, r * 0.99 * math.cos(t)).paint("wetCopperDark")
        m.box(0.5, 0.52, 0.12).turn(a).at(r * 1.02 * math.sin(t), 1.05, r * 1.02 * math.cos(t)).paint("lantern").use("window")
    m.stands((r + 0.3) * 2)


@thing("flint-stall")
def stall(m, v):
    """The shop of Emberwick: a counter under a sheet of copper, with tongs, rods and coals on it. It faces +z."""
    m.box(3.6, 0.95, 0.8).at(0, 0, 0.5).paint("flintStone")
    m.box(3.8, 0.12, 1.0).at(0, 0.95, 0.5).paint("wetCopper")
    for x in (-1.75, 1.75):
        for z, y in ((0.85, 2.5), (-1.1, 3.0)):
            m.box(0.14, y, 0.14).at(x, 0, z).paint("cinderStem")
    m.loft([[(x, y, z) for y, z in ((2.44, 1.35), (2.54, 1.35), (3.12, -1.35), (3.02, -1.35))] for x in (-2.1, 2.1)]).paint("verdigris")
    for i in range(6):
        x = -1.95 + i * 0.78
        m.loft([[(x + s, y, z) for y, z in ((2.55, 1.38), (2.6, 1.38), (3.18, -1.35), (3.13, -1.35))] for s in (-0.05, 0.05)]).paint("copperGreen")
    m.box(3.4, 1.9, 0.14).at(0, 0.3, -1.15).paint("cinderLeaf")
    for i in range(4):
        m.box(0.07, 1.7, 0.07).tilt(z=6 - i * 4).at(-1.2 + i * 0.7, 0.8, -1.0).paint(("wetCopper", "glassGreen", "crownGold", "coralRed")[i])
    m.lathe([(0.3, 1.07), (0.38, 1.3), (0.3, 1.3)], 8).at(1.2, 0, 0.5).paint("flintStoneDark")
    m.ball(0.24).at(1.2, 1.2, 0.5).paint("lavaOrange").use("flame")
    for i in range(3):
        m.rock(0.16, 0.2, 1).at(-1.3 + i * 0.5, 1.05, 0.55).paint(("glassPale", "emberGold", "glassGreen")[i])
    m.light(1.2, 1.7, 0.6)
    m.stands(3.9, 2.6)


@thing("flint-bench")
def bench(m, v):
    """A slab on two columns, warm to sit on. It faces +z."""
    faces = Faces()
    for x in (-0.8, 0.8):
        hexagon(faces, x, 0, 0.32, 0.42, -0.1, 0.3, ("flintStoneLight", "flintStone", "flintStoneDark"), None)
    faces.put(m)
    m.box(2.3, 0.14, 0.66).at(0, 0.42, 0).paint("flintPathPale")
    m.box(2.3, 0.5, 0.1).tilt(x=-10).at(0, 0.62, -0.3).paint("wetCopper")
    m.stands(2.3, 0.7)


@thing("flint-raft", sits="water")
def raft(m, v):
    """The slab of pumice that people ride, its deck at 0.5, with a rail and a mast with a lamp."""
    rows = []
    for y, k in ((-0.35, 0.7), (0.0, 1.02), (0.4, 1.0), (0.5, 0.94)):
        rows.append([(p * k * (0.9 + 0.2 * dice(i, 2)), y, q * k * 1.25 * (0.9 + 0.2 * dice(i, 3))) for i, (p, q) in enumerate(ring(1.75, 11))])
    m.loft(rows[:3]).paint("ashDark")
    m.loft(rows[2:]).paint("ashLight")
    for k in range(9):
        a, r = k * 2.4, 0.3 + 0.13 * k
        flat(m, [(r * math.sin(a) + p, 1.2 * r * math.cos(a) + q) for p, q in ring(0.1 + 0.05 * dice(k, 4), 6)], 0.51).paint("ashDark")
    for x, z in ((-1.25, 0.9), (1.25, 0.9), (-1.3, -0.8), (1.3, -0.8)):
        m.box(0.12, 0.95, 0.12).at(x, 0.4, z).paint("wetCopperDark")
    for x in (-1.28, 1.28):
        m.box(0.08, 0.08, 1.9).at(x, 1.28, 0.05).paint("wetCopper")
    m.box(0.1, 2.3, 0.1).at(0, 0.4, -1.75).paint("cinderStem")
    m.ball(0.2).at(0, 2.6, -1.75).paint("lantern").use("lamp")
    m.light(0, 2.7, -1.75)


__all__ = ["Vector"]
