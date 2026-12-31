"""
What stands on Gracefall (task 5.140): columns and halls of pale stone with gold on them, stairs and
bridges, the hedges of the Turnabout, clipped trees that have forgotten their shapes, roses, faded
banners, chandeliers, and the six Listeners with their plinths. See `place_gracefall.py`.
"""

import math

from kit import model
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
    dice,
    flower,
    ivy,
    limb,
    panes,
)
from place_gracefall import SHAPE
from place_kitehook_bluff import rod_of

GOLD, GOLDS = "crownGold", ("crownGold", "crownGoldLight", "crownGoldDark")
MOSS, MOSSES = "ruinMossTop", ("ruinMoss", "ruinMossTop", "hallLeaf")


def thing(name, variants=1, sits="ground", group="islet-gracefall"):
    return model(name, group, variants=variants, sits=sits)


def tuft(m, x, y, z, r, colour="leaves"):
    m.rock(r, 0.2, 1 if r > 0.35 else 0).at(x, y - r * 0.3, z).paint(colour).use("leaves")


def bloom(m, x, y, z, i=0, size=0.13):
    faces = Faces()
    flower(faces, x, y - size * 0.4, z, size * 1.25, ROSES[i % 7], (0.15, 1, 0.5))
    faces.put(m)


# --- Stairs, bridges, and the way over the fallen columns ---------------------------------------------

KEYS = ("grand", "front", "gallery", "rose", "side")


@thing("grace-stair", 5)
def stair(m, v):
    """The five flights: broad steps of pale stone, worn in the middle, that come down towards +z from z = 0."""
    s = SHAPE["stairs"][KEYS[v]]
    wide, long, high = s["half"] * 2, s["long"], s["from"] - s["to"]
    n = round(high / 0.34)
    for i in range(n):
        top = high - high * (i + 1) / (n + 1)
        deep = min(top + 0.3, 1.4)
        m.box(wide, deep, long / n + 0.02).at(0, top - deep, long * (i + 0.5) / n).paint((WARM, PALE, PALE, STONE)[(i * 3) % 4])
        if v == 0:
            # What was a carpet once: it came down the stairs, and stayed.
            if dice(i, 3) > 0.16:
                m.box(3.2 - 0.9 * dice(i, 4) ** 2, 0.03, long / n * 0.92).at(0.3 * (dice(i, 5) - 0.5), top, long * (i + 0.5) / n).paint(("wineFaded", "wineFadedDark", "wineFadedPale", "wineFaded")[int(dice(i, 6) * 4)])
                if dice(i, 7) > 0.4:
                    m.box(0.13, 0.036, long / n * 0.92).at((-1) ** i * 1.32, top, long * (i + 0.5) / n).paint("crownGoldDark")
        if i % 3 == 1:
            m.box(wide * 0.12, 0.05, long / n * 0.7).at((-1) ** i * wide * 0.4, top, long * (i + 0.5) / n).paint(MOSS)
    for side in (-1, 1):
        x = side * (wide / 2 + 0.36)
        m.loft([[(x + dx, y, z) for y, z in ((-0.3, -0.05), (high + 0.5, -0.05), (0.6, long), (-0.3, long))] for dx in (-0.32, 0.32)]).paint(PALE)
        m.loft([[(x + dx, y + dy, z) for dx, dy in ((-0.4, 0), (0.4, 0), (0.4, 0.18), (-0.4, 0.18))] for y, z in ((high + 0.5, -0.05), (0.6, long + 0.05))]).paint(WARM)
        m.box(0.95, 1.25, 0.95).at(x, -0.1, long).paint(STONE)
        m.box(1.1, 0.16, 1.1).at(x, 1.15, long).paint(WARM)
        ivy(m, x + side * 0.34, high + 0.6, 0.9, 90 * side, 2.4, high * 0.8, v * 3 + side, 5, 0.03)
        if v == 0:
            urn(m, x, 1.3, long, 1.2, side)
    m.stands(wide, long, 0, long / 2)


def urn(m, x, y, z, size=1.0, k=0):
    m.lathe([(0.2, 0), (0.12, 0.16), (0.36, 0.44), (0.42, 0.66), (0.34, 0.74), (0, 0.74)], 9).scale(size).at(x, y, z).paint(STONE)
    for i in range(3):
        a = i * 2.1 + k
        tuft(m, x + 0.16 * math.sin(a) * size, y + 0.86 * size, z + 0.16 * math.cos(a) * size, 0.26 * size, ("leaves", "hallLeaf", "leavesLight")[i])
        bloom(m, x + 0.3 * math.sin(a + 1) * size, y + 1.0 * size, z + 0.3 * math.cos(a + 1) * size, i, 0.12 * size)


@thing("grace-bridge", 2, sits="water")
def bridge(m, v):
    """Two low bridges of pale stone along z: to Turnturtle, and to Dullstone. The first end is that at -z."""
    b = SHAPE["bridges"][("turtle", "dullstone")[v]]
    (ax, az), (bx, bz), (y0, y1) = b["from"], b["to"], b["high"]
    long, wide = math.dist((ax, az), (bx, bz)) + 1.2, b["half"] * 2
    n = round(long / 0.62)
    crown = lambda t: y0 + (y1 - y0) * t + 0.5 * math.sin(t * math.pi)
    for i in range(n):
        t = (i + 0.5) / n
        m.box(wide, 0.34, long / n + 0.02).at(0, crown(t) - 0.34, long * (t - 0.5)).paint((WARM, PALE, PALE, STONE)[i % 4])
    for side in (-1, 1):
        for i in range(4):
            t0, t1 = i / 4, (i + 1) / 4
            x = side * (wide / 2 + 0.16)
            m.loft([[(x + dx, crown(t) + y, long * (t - 0.5)) for dx, y in ((-0.16, -0.5), (0.16, -0.5), (0.16, 0.42), (-0.16, 0.42))] for t in (t0, t1)]).paint((PALE, STONE)[i % 2])
        for t in (0.02, 0.98):
            m.box(0.5, 1.0, 0.5).at(side * (wide / 2 + 0.16), crown(t) - 0.4, long * (t - 0.5)).paint(WARM)
    for t in (0.2, 0.8):
        m.box(wide - 0.2, crown(t) + 2.4, 0.8).at(0, -2.6, long * (t - 0.5)).paint(WET)
    m.stands(wide, long)


@thing("grace-fallen", 3, sits="water")
def fallen(m, v):
    """
    A piece of a column as thick as a house, on its side in the sea, 5 m along z and worn flat on top: one
    walks on it. 2 is its capital, with what gold is left.
    """
    faces = Faces()
    half, flat_, r = 2.5, 1.62, 2.3
    top = 1.02
    profile = [(-flat_, top), (-2.1, 0.55), (-r, -0.3), (-2.0, -1.4), (2.0, -1.4), (r, -0.3), (2.1, 0.55), (flat_, top)]
    drums = 2
    for k in range(drums):
        z0, z1 = -half + 2 * half * k / drums + 0.03, -half + 2 * half * (k + 1) / drums - 0.03
        dx = (dice(v, k) - 0.5) * 0.16
        for i, (p, q) in enumerate(zip(profile, profile[1:])):
            mx = (p[0] + q[0]) / 2
            wet = (p[1] + q[1]) / 2 < 0.2
            faces.add(WET if wet else (STONE, SHADE, STONE)[i % 3], [(p[0] + dx, p[1], z0), (q[0] + dx, q[1], z0), (q[0] + dx, q[1], z1), (p[0] + dx, p[1], z1)], (mx, 0.3, 0))
        faces.add((WARM, PALE, PALE)[(k + v) % 3], [(-flat_ + dx, top, z0), (flat_ + dx, top, z0), (flat_ + dx, top, z1), (-flat_ + dx, top, z1)], (0, 1, 0))
        for z, s in ((z0, -1), (z1, 1)):
            for p, q in zip(profile, profile[1:]):
                faces.add(SHADE, [(dx, top - 0.02, z), (p[0] + dx, p[1], z), (q[0] + dx, q[1], z)], (0, 0, s))
    faces.put(m)
    # The flutes that are still to be felt underfoot.
    for i in range(4):
        x = -1.2 + i * 0.8
        m.box(0.09, 0.02, 2 * half - 0.3).at(x, top, 0).paint(STONE)
    if v == 2:
        for k in range(3):
            m.box(4.6 - k * 0.3, 0.7 + k * 0.1, 0.4).at(0, 0.28 - k * 0.02, 1.0 + k * 0.45).paint(GOLDS[k])
    for i in range(3):
        m.box(m.between(0.3, 0.8), 0.06, m.between(0.3, 0.7)).turn(m.between(0, 90)).at((-1) ** i * 1.25, top, m.between(-2, 2)).paint(m.pick(MOSSES))
    m.stands(flat_ * 2, 2 * half + 0.2)


# --- The palace -------------------------------------------------------------------------------------------

HIGH = 9.4


def capital(m, y, r=0.62):
    m.lathe([(r * 0.8, 0), (r * 1.3, 0.6), (r * 1.45, 0.72), (0, 0.72)], 10).at(0, y, 0).paint(GOLD)
    m.box(r * 2.9, 0.24, r * 2.9).at(0, y + 0.7, 0).paint(WARM)


@thing("grace-column", 5)
def column(m, v):
    """A column of the halls: whole, broken at three heights, and one lying down beside its foot."""
    m.box(1.5, 0.3, 1.5).paint(STONE)
    m.cylinder(0.68, 0.24, 10).at(0, 0.3, 0).paint(WARM)
    high = (HIGH - 1.5, 5.2, 2.9, 1.1, 0.7)[v]
    parts = max(1, round(high / 2.6))
    for k in range(parts):
        t0, t1 = 0.56 - 0.07 * k / 3, 0.56 - 0.07 * (k + 1) / 3
        m.cylinder(t0, high / parts - 0.03, 10, t1).at(0, 0.54 + k * high / parts, 0).paint((PALE, WARM, PALE)[k % 3])
    if v == 0:
        for k in range(3):
            m.box(0.07, 1.1 + k * 0.5, 0.03).tilt(z=(-1) ** k * 9).at(0.12 * (k - 1), 1.4 + k * 2.0, 0.52 - 0.02 * k).paint(SHADE)
        capital(m, 0.54 + high)
        ivy(m, 0, 9.0, 0.56, 0, 1.0, 3.2, 4, 4, 0.05)
        return
    m.cylinder(0.5, 0.26, 6, 0.2).tilt(x=12).at(0.05, 0.5 + high, 0).paint(STONE)
    for i in range(3):
        # Ivy and roses, up the side that has the sun.
        a = -0.3 + i * 1.0
        ivy(m, 0.53 * math.sin(a), 0.62 + high * (1 - 0.25 * i), 0.53 * math.cos(a), math.degrees(a), 0.95, max(0.6, high * 0.85), v * 5 + i, 3 + v % 2, 0.03)
    tuft(m, 0.1, 0.7 + high, 0.1, 0.42, "leavesLight")
    for i in range(4):
        bloom(m, 0.3 * math.sin(i * 1.6), 1.02 + high, 0.3 * math.cos(i * 1.6), i + v, 0.13)
    if v == 4:
        for k in range(3):
            m.cylinder(0.54 - 0.02 * k, 1.5, 10).tilt(x=90).turn(90 + (k - 1) * 5).at(1.2 + k * 1.6, 0.52, 0.2 * k).paint((PALE, WARM, STONE)[k])
        m.stands(5.4, 1.3, 2.2, 0.2)


BAY = 6.1


@thing("grace-wall", 5)
def bay(m, v):
    """
    A bay of a hall, 6.1 m along x and 0.9 m thick, its fine side to +z: 0 with a tall window, 1 with a mirror in
    a gold frame, 2 with a portrait, 3 broken off aslant, 4 no more than its foot.
    """
    half, d = BAY / 2, 0.9
    if v == 4:
        for i in range(5):
            h = 0.6 + 0.7 * dice(i, 4)
            m.box(BAY / 5 - 0.03, h, d).at(-half + BAY / 5 * (i + 0.5), 0, 0).paint((PALE, STONE, WARM)[i % 3])
        ivy(m, -1.2, 1.1, d / 2, 0, 2.6, 1.1, 2, 6, 0.03)
        ivy(m, 1.6, 0.9, -d / 2, 180, 2.4, 0.9, 3, 5, 0.03)
        for i in range(3):
            tuft(m, -1.6 + i * 1.5, 1.05, 0, 0.4, GREENS[i])
            bloom(m, -1.4 + i * 1.5, 1.36, 0.1, i, 0.15)
        return
    pier = lambda x, h: m.box(1.1, h, d + 0.34).at(x, 0, 0).paint(WARM)
    if v == 3:
        for i in range(6):
            h = HIGH - 1.2 - i * 1.35 - 0.6 * dice(i, 3)
            m.box(BAY / 6 - 0.02, h, d).at(-half + BAY / 6 * (i + 0.5), 0, 0).paint((PALE, WARM, STONE)[i % 3])
        for i in range(4):
            top = HIGH - 1.4 - (i * 1.4 + 0.5) * 1.35
            ivy(m, -half + 0.9 + i * 1.4, top, d / 2, 0, 1.9, min(top, 2.4 + i * 0.4), i + 30, 6, 0.03)
            ivy(m, -half + 0.9 + i * 1.4, top, -d / 2, 180, 1.9, min(top, 2.0), i + 40, 4, 0.03)
            tuft(m, -half + 1.0 + i * 1.4, top + 0.15, 0, 0.5, GREENS[i % 3])
        return
    pier(-half + 0.5, HIGH)
    if v == 0:
        m.box(BAY - 1.0, 1.4, d).at(0.5, 0, 0).paint(STONE)
        m.box(BAY - 1.0, 0.2, d + 0.3).at(0.5, 1.4, 0).paint(WARM)
        m.box(0.9, HIGH - 1.4, d).at(half - 0.45, 1.4, 0).paint(PALE)
        m.box(0.7, HIGH - 1.4, d).at(-half + 1.3, 1.4, 0).paint(PALE)
        for s in (-1, 1):
            for off, low in ((1.55, 6.9), (0.85, 7.6)):
                m.box(0.8, HIGH - 0.8 - low, d).at(0.35 + s * off, low, 0).paint((PALE, STONE)[off < 1])
        m.box(1.0, 0.8, d).at(0.35, 7.9, 0).paint(PALE)
        panes(m, lambda s, y: (0.35 + s, y, 0), 3.9, 1.6, 7.6, 5)
        ivy(m, -1.9, HIGH - 0.8, d / 2, 0, 2.0, 5.6, 8, 7, 0.2)
        ivy(m, 2.2, HIGH - 0.8, d / 2, 0, 1.4, 3.0, 9, 4, 0.2)
        ivy(m, 1.0, HIGH, -d / 2, 180, 4.0, 5.0, 10, 6, 0.3)
    else:
        m.box(BAY - 1.0, HIGH, d).at(0.5, 0, 0).paint("wineFadedPale" if v == 2 else STONE)
        m.box(BAY - 1.0, 1.1, d + 0.14).at(0.5, 0, 0).paint(WARM)
        m.box(BAY - 1.0, 0.1, d + 0.2).at(0.5, 1.1, 0).paint(GOLD)
        w, h, y = ((3.4, 5.4, 1.9), (2.6, 3.4, 2.6))[v - 1]
        z = d / 2
        m.box(w + 0.5, h + 0.5, 0.16).at(0.5, y - 0.25, z).paint(GOLD)
        m.box(w + 0.16, h + 0.16, 0.2).at(0.5, y - 0.08, z).paint("crownGoldDark")
        if v == 1:
            m.box(w, h, 0.22).at(0.5, y, z + 0.02).paint("choirMid")
            # It has gone blind in one corner, and holds a piece of the sky in the other.
            for k, (dx, dy, a, b, c) in enumerate(((-0.8, 3.2, 1.2, 1.7, "cloudBlue"), (0.9, 0.5, 1.2, 1.2, "choirShade"), (0.3, 2.0, 0.9, 1.0, "choirPale"))):
                m.box(a, b, 0.02).at(0.5 + dx, y + dy, z + 0.13).paint(c)
            m.lathe([(0, 0), (0.9, 0.1), (0.5, 0.5), (0, 0.9)], 7).at(0.5, y + h + 0.1, z).paint("crownGoldLight")
        else:
            m.box(w, h, 0.22).at(0.5, y, z + 0.02).paint("kilnBrick")
            m.box(w, 1.2, 0.03).at(0.5, y, z + 0.13).paint("peat")
            m.lathe([(0.8, 0), (0.62, 0.7), (0.26, 1.2), (0, 1.3)], 7).scale(1, 1, 0.12).at(0.5, y + 0.3, z + 0.15).paint(("coatWool", "clothNavy")[v % 2])
            m.ball(0.34).scale(1, 1.2, 0.2).at(0.5, y + 1.5, z + 0.15).paint("skinLight")
            m.box(0.8, 0.3, 0.04).at(0.5, y + 2.15, z + 0.15).paint("hairGrey")
    m.box(BAY, 0.8, d + 0.2).at(0, HIGH - 0.8, 0).paint(WARM)
    m.box(BAY, 0.24, d + 0.5).at(0, HIGH - 0.1, 0).paint(STONE)
    m.box(BAY, 0.18, 0.14).at(0, HIGH - 0.55, d / 2 + 0.12).paint(GOLD)


@thing("grace-roof", 3)
def roof(m, v):
    """
    What is left of the roof over the gallery, 6.1 m along x, from its north wall to the row of columns, with its
    middle over z = 0 and its under side at a wall's height: whole, half gone, and only beams.
    """
    deep = 8.6
    for x in (-BAY / 2 + 0.5, BAY / 2 - 0.5):
        m.box(0.44, 0.55, deep).at(x, HIGH, 0).paint("gardenWall")
        m.box(0.2, 0.08, deep).at(x, HIGH - 0.08, 0).paint(GOLD)
    m.box(BAY, 0.8, 0.9).at(0, HIGH, deep / 2 - 0.2).paint(WARM)
    m.box(BAY, 0.16, 0.14).at(0, HIGH + 0.2, deep / 2 + 0.26).paint(GOLD)
    if v == 2:
        return
    rows = 4
    for k in range(rows):
        z0, z1 = -deep / 2 + deep * k / rows, -deep / 2 + deep * (k + 1) / rows
        for i in range(3):
            if v == 1 and (i + k * 2) % 3 != 0 and k > 0:
                continue
            x = -BAY / 2 + BAY / 3 * (i + 0.5)
            y = HIGH + 0.75 + 0.5 * (rows - k) * 0.45
            m.box(BAY / 3 - 0.03, 0.2, deep / rows + 0.12).tilt(x=6).at(x, y, (z0 + z1) / 2).paint(("bronze", "copperGreen", "verdigris", "bronzeDark")[(i * 2 + k) % 4])


@thing("grace-chandelier", 2, sits="free")
def chandelier(m, v):
    """A chandelier on its chain, its top at y = 0: hanging, or come down and leaning on the floor."""
    with m.group() as g:
        for k, (r, y, n) in enumerate(((1.25, -3.4, 10), (0.75, -2.7, 6))):
            m.cylinder(r, 0.12, 12).at(0, y, 0).paint(GOLD)
            for i in range(n):
                a = i / n * math.tau
                x, z = r * math.sin(a), r * math.cos(a)
                m.cylinder(0.07, 0.26, 5).at(x, y + 0.12, z).paint("porcelain")
                m.cone(0.07, 0.2, 5).at(x, y + 0.38, z).paint("windowLit").use("lamp")
                m.box(0.08, 0.3, 0.08).turn(45).at(x * 0.94, y - 0.32, z * 0.94).paint(("glassWhite", "choirPale")[i % 2])
        m.lathe([(0, 0), (0.3, 0.3), (0.12, 0.9), (0.24, 1.4), (0.06, 2.0)], 7).at(0, -4.0, 0).paint("crownGoldDark")
        for i in range(4):
            a = i / 4 * math.tau
            rod_of(m, (0, -1.6, 0), (1.2 * math.sin(a), -3.3, 1.2 * math.cos(a)), 0.05, GOLD)
        # Dust, and what a spider has done with it.
        for i in range(3):
            m.box(0.03, 0.5, 0.5).turn(i * 60).at(0.4 * math.sin(i * 2), -3.2, 0.4 * math.cos(i * 2)).paint("dustShade")
        if v == 0:
            m.box(0.07, 1.7, 0.07).at(0, -1.7, 0).paint("crownGoldDark")
            m.light(0, -3.2, 0)
    if v == 1:
        g.tilt(z=24).at(-0.9, 3.35, 0)
        m.light(0, 1.0, 0)
        m.stands(2.4, 2.2)


@thing("grace-banner", 3, sits="free")
def banner(m, v):
    """A long banner, its top at y = 0 and flat against what is behind it (-z): faded wine or gold, and in rags at its foot."""
    main, dark, trim = (("wineFaded", "wineFadedDark", "crownGoldDark"), ("crownGoldDark", "bronzeDark", "wineFadedDark"), ("wineFadedPale", "wineFaded", "crownGold"))[v]
    m.box(2.1, 0.12, 0.12).at(0, -0.1, 0.06).paint("crownGoldDark")
    faces = Faces()
    look = (0, 0.1, 1)
    long = (6.2, 5.2, 6.5)[v]
    columns, rows = 5, 5
    # It hangs in folds, and every strip of it has torn off at a height of its own.
    ends = [long * (0.62 + 0.38 * dice(v, i, 3)) for i in range(columns)]
    fold = lambda s, y: 0.1 + 0.07 * math.sin(s * 5 + y * 0.6 + v)
    for i in range(columns):
        s0, s1 = -0.9 + 1.8 * i / columns, -0.9 + 1.8 * (i + 1) / columns
        for k in range(rows):
            y0, y1 = -0.08 - ends[i] * 0.82 * k / rows, -0.08 - ends[i] * 0.82 * (k + 1) / rows
            if k == 3 and i == (v * 2 + 1) % 5:
                continue
            colour = trim if i in (0, 4) and k < 4 else dark if (i + k) % 4 == 0 else main
            faces.add(colour, [(s0, y0, fold(s0, y0)), (s1, y0, fold(s1, y0)), (s1, y1, fold(s1, y1)), (s0, y1, fold(s0, y1))], look)
        y = -0.08 - ends[i] * 0.82
        faces.add(main if i % 2 else dark, [(s0, y, fold(s0, y)), (s1, y, fold(s1, y)), (s0 + 0.36 * dice(v, i, 4), -ends[i], 0.12)], look)
    # A dome with a sun over it: the arms of the house.
    y = -1.9
    for k in range(6):
        a, b = math.pi * k / 6, math.pi * (k + 1) / 6
        faces.add(trim, [(0, y, 0.21), (0.5 * math.cos(a), y + 0.5 * math.sin(a), 0.21), (0.5 * math.cos(b), y + 0.5 * math.sin(b), 0.21)], look)
    faces.add(trim, [(0, y + 0.62, 0.21), (0.17, y + 0.8, 0.21), (0, y + 0.98, 0.21), (-0.17, y + 0.8, 0.21)], look)
    faces.put(m)


@thing("grace-table")
def table(m, v):
    """A long table that is still laid: a cloth gone grey at the hem, plates, one glass on its side, and candles burnt down to nothing."""
    m.box(3.4, 0.1, 1.2).at(0, 0.8, 0).paint("porcelain")
    for i in range(9):
        for s in (-1, 1):
            m.box(0.36, 0.36 + 0.3 * dice(i, s), 0.04).at(-1.5 + i * 0.375, 0.82 - 0.36 - 0.3 * dice(i, s), s * 0.6).paint(("porcelain", STONE)[i % 2])
    for x in (-1.4, 1.4):
        for z in (-0.4, 0.4):
            m.box(0.12, 0.8, 0.12).at(x, 0, z).paint("crownGoldDark")
    for i in range(6):
        x, z = -1.2 + (i % 3) * 1.2, (-1) ** (i // 3) * 0.36
        m.cylinder(0.17, 0.03, 8).at(x, 0.9, z).paint(WARM)
        m.cylinder(0.1, 0.02, 7).at(x, 0.93, z).paint(("wineFadedPale", GOLD, STONE)[i % 3])
        if i == 4:
            m.cylinder(0.06, 0.2, 6, 0.1).tilt(z=90).at(x + 0.34, 0.98, z).paint("glassWhite")
        else:
            m.cylinder(0.05, 0.22, 6, 0.09).at(x + 0.28, 0.9, z).paint("glassWhite")
    m.lathe([(0.2, 0), (0.05, 0.1), (0.04, 0.5), (0.1, 0.54)], 7).at(-0.6, 0.9, 0).paint(GOLD)
    m.cylinder(0.05, 0.08, 5).at(-0.6, 1.44, 0).paint("porcelain")
    m.lathe([(0.3, 0), (0.36, 0.1), (0, 0.1)], 8).at(0.6, 0.9, 0).paint(GOLD)
    tuft(m, 0.6, 1.05, 0, 0.26, "leavesLight")
    for i in range(4):
        bloom(m, 0.6 + 0.2 * math.sin(i * 1.6), 1.22, 0.2 * math.cos(i * 1.6), i, 0.12)
    m.stands(3.4, 1.2)


@thing("grace-chair", 2)
def chair(m, v):
    """A gilded chair of the ball, and one that has fallen over."""
    with m.group() as g:
        for x in (-0.22, 0.22):
            for z in (-0.2, 0.2):
                m.box(0.06, 0.5, 0.06).at(x, 0, z).paint("crownGoldDark")
        m.box(0.56, 0.1, 0.52).at(0, 0.48, 0).paint("wineFaded")
        for x in (-0.24, 0.24):
            m.box(0.07, 0.8, 0.07).at(x, 0.5, -0.24).paint(GOLD)
        m.lathe([(0.24, 0), (0.28, 0.2), (0.2, 0.44), (0, 0.5)], 8).scale(1, 1, 0.2).at(0, 0.74, -0.24).paint("wineFadedPale")
    if v:
        g.tilt(x=-88).at(0, 0.3, 0.5)
    m.stands(0.6, 0.6 if v == 0 else 1.2)


@thing("grace-rib")
def rib(m, v):
    """
    A gilded rib that came down out of the dome, 16 m long along z: its head still leans on the terrace wall at -z, and
    its foot is deep in the lawn. Roses have it now.
    """
    spots = [(0.25 * math.sin(t * 3), 5.6 - 6.4 * t ** 1.5 + 1.5 * math.sin(t * math.pi), -8 + 16 * t) for t in [i / 9 for i in range(10)]]
    for i, (p, q) in enumerate(zip(spots, spots[1:])):
        beam(m, p, q, 0, 0.66, ("crownGoldDark", GOLD, "crownGoldLight")[i % 3])
    for i, side in ((2, 1), (5, -1)):
        x, y, z = spots[i]
        beam(m, (x, y, z), (x + side * 1.9, y + 0.7, z + 0.3), None, 0.4, "crownGoldDark")
    for i, (x, y, z) in enumerate(spots[1:-1]):
        ivy(m, x + 0.34, y + 0.32, z, 90, 1.9, min(2.6, max(0.5, y)), i + 70, 5, 0.03)
        if i % 2:
            tuft(m, x, y + 0.4, z, 0.5, GREENS[i % 3])
        for k in range(3):
            bloom(m, x + 0.2 * (k - 1), y + 0.62, z + 0.5 * (k - 1), i + k, 0.17)
    m.stands(1.1, 15)


@thing("grace-roots", 2, sits="free")
def roots(m, v):
    """
    Roots of the great tree that have found the edge of the terrace: they come up through its floor (y = 0) at -z, go
    over the coping and down the wall 5 m to the lawn. The wall's face is at z = 0.
    """
    for i in range(4):
        x, w = -1.9 + i * 1.25 + 0.5 * dice(v, i), 0.36 + 0.24 * dice(v, i, 2)
        sway = (dice(v, i, 3) - 0.5) * 2.4
        limb(m, [(x - sway * 0.4, -0.3, -1.9, w * 0.6), (x - sway * 0.2, 0.34, -1.2, w), (x, 0.42, -0.3, w * 1.1)], 5, "steamRootTop")
        # Down the wall they are flat ropes, since a limb is round about the upright.
        limb(m, [(x + sway, -5.2, 1.0 + 0.4 * i % 2, w * 1.2), (x + sway * 0.7, -3.6, 0.62, w), (x + sway * 0.2, -1.6, 0.6, w * 0.9), (x, 0.5, 0.35, w * 0.9)], 6, "steamRootTop")
    ivy(m, 0.6, 0.2, 0.4, 0, 3.4, 3.6, v + 80, 8, 0.4)
    m.stands(4.2, 2.6, 0, -0.6)


@thing("grace-blocks", 3)
def blocks(m, v):
    """What fell: drums and corners of marble in the grass, one with its gold still on it."""
    for i in range(3 + v):
        a, far = dice(v, i) * math.tau, 1.2 * dice(v, i, 1)
        size = 0.5 + 0.5 * dice(v, i, 2)
        part = m.cylinder(size * 0.62, size * 0.8, 9).tilt(x=78) if i % 3 == 1 else m.box(size * 1.3, size * 0.8, size).tilt(x=14 * dice(v, i, 3), z=10)
        part.turn(math.degrees(a)).at(far * math.sin(a), -0.1 + (size * 0.5 if i % 3 == 1 else 0), far * math.cos(a)).paint((WARM, PALE, STONE)[i % 3])
    m.box(1.0, 0.2, 0.3).turn(30 * v).at(0.3, 0.5, 0.4).paint("crownGoldDark")
    tuft(m, -0.5, 0.3, 0.7, 0.44, GREENS[v])
    for i in range(4):
        bloom(m, -0.5 + 0.24 * math.sin(i * 1.6), 0.62, 0.7 + 0.24 * math.cos(i * 1.6), i + v, 0.13)
    m.stands(2.2, 2.0)


@thing("grace-meadow", 4)
def meadow(m, v):
    """Two metres of meadow, as it has been since nobody mows: long grass, seed heads, and flowers in it."""
    faces = Faces()
    for i in range(18):
        a, far = dice(i, v) * math.tau, 1.25 * math.sqrt(dice(i, v, 1))
        x, z, high = far * math.sin(a), far * math.cos(a), 0.34 + 0.46 * dice(i, v, 2)
        lean = (dice(i, v, 3) - 0.5) * 0.4
        colour = ("springTurfDark", "grass", "meadowGold", "hallLeaf", "bluffGrassSun")[i % 5]
        w = 0.1
        turn = dice(i, v, 4) * math.pi
        dx, dz = w * math.cos(turn), w * math.sin(turn)
        blade = [(x - dx, 0, z - dz), (x + dx, 0, z + dz), (x + lean, high, z + lean * 0.5)]
        faces.add(colour, blade, (dz, 0.1, -dx))
        faces.add(colour, blade, (-dz, 0.1, dx))
    kinds = (("porcelain", "sunGold", "porcelain"), ("roseDeep", "porcelain", "blossom"), ("snowLilac", "blanketBlue", "porcelain"), ("sunGold", "blossomLight", "snowLilac"))[v]
    for i in range(8):
        a, far = dice(i, v, 6) * math.tau, 1.2 * math.sqrt(dice(i, v, 7))
        flower(faces, far * math.sin(a), 0.4 + 0.26 * dice(i, v, 8), far * math.cos(a), 0.11, kinds[i % 3])
    faces.put(m, "leaves")
    m.stands()


@thing("grace-balustrade", 3)
def balustrade(m, v):
    """Three metres of balustrade along x: whole, with a gap, and overgrown."""
    m.box(3.0, 0.16, 0.42).paint(STONE)
    for i in range(6):
        if v == 1 and i in (2, 3, 4):
            continue
        m.lathe([(0.1, 0), (0.16, 0.24), (0.07, 0.5), (0.1, 0.62)], 6).at(-1.25 + i * 0.5, 0.16, 0).paint(WARM)
    if v == 1:
        m.box(1.2, 0.17, 0.46).at(-0.9, 0.78, 0).paint(PALE)
        m.box(1.0, 0.17, 0.44).tilt(z=12).turn(14).at(0.6, 0.12, 0.5).paint(PALE)
    else:
        m.box(3.0, 0.17, 0.46).at(0, 0.78, 0).paint(PALE)
    m.box(0.5, 1.06, 0.52).at(-1.5, 0, 0).paint(PALE)
    # Roses have come over it, and hang down on the far side.
    ivy(m, (0.3, -0.7, 0)[v], 0.98, 0.2, 0, (1.7, 1.3, 3.1)[v], (2.2, 1.6, 3.4)[v], v + 15, (6, 5, 12)[v], 0.05)
    for i in range((2, 2, 6)[v]):
        tuft(m, -1.2 + i * (0.5 if v == 2 else 1.1), 0.98 - 0.08 * (i % 2), 0.1 * (-1) ** i, 0.36, GREENS[i % 3])
        for k in range(2):
            bloom(m, -1.25 + i * (0.5 if v == 2 else 1.1) + k * 0.22, 1.24, 0.2 * (-1) ** (i + k), i + k + v, 0.15)


# --- Gardens ---------------------------------------------------------------------------------------------------


@thing("grace-hedge", 3)
def hedge(m, v):
    """One hedge of the Turnabout, 3.5 m along x: clipped, with roses in it, and in need of clipping."""
    long, high = SHAPE["maze"]["cell"], 1.25
    m.box(long, 0.2, 0.66).paint("pineDark")
    m.box(long, high - 0.36, 0.76).at(0, 0.18, 0).paint("pine")
    m.box(long + 0.06, 0.2, 0.84).at(0, high - 0.2, 0).paint(("leaves", "leavesLight", "leaves")[v])
    for i in range(5):
        m.box(0.3, 0.16, 0.05).at(-1.4 + i * 0.7, m.between(0.3, 0.8), 0.39).paint(m.pick(("leaves", "pineDark")))
    if v == 1:
        for i in range(6):
            bloom(m, -1.4 + i * 0.56, m.between(0.7, 1.2), 0.4 if i % 2 else -0.4, i, 0.1)
            bloom(m, -1.2 + i * 0.5, 1.28, m.between(-0.3, 0.3), i + 2, 0.1)
    if v == 2:
        for i in range(4):
            tuft(m, -1.2 + i * 0.8, high + 0.04, m.between(-0.15, 0.15), 0.3, ("leavesLight", "leaves")[i % 2])


@thing("grace-hedge-post")
def hedge_post(m, v):
    """Where hedges meet: a clipped post with a ball on it, so that no corner is open."""
    m.box(0.9, 1.34, 0.9).paint("pine")
    m.box(0.98, 0.16, 0.98).at(0, 1.26, 0).paint("leaves")


@thing("grace-gate")
def gate(m, v):
    """A way into the Turnabout, 2.6 m wide: two posts of stone and an arch of roses over them."""
    for s in (-1, 1):
        m.box(0.6, 2.3, 0.6).at(s * 1.75, 0, 0).paint(PALE)
        m.box(0.8, 0.2, 0.8).at(s * 1.75, 2.3, 0).paint(WARM)
    for i in range(9):
        a = math.radians(-80 + i * 20)
        x, y = 1.75 * math.sin(a), 2.4 + 1.3 * math.cos(a)
        tuft(m, x, y, 0, 0.44, ("leaves", "hallLeaf", "leavesLight")[i % 3])
        bloom(m, x * 1.05, y + 0.2, 0.36, i, 0.15)
        bloom(m, x * 0.95, y - 0.05, 0.42, i + 1, 0.12)


@thing("grace-yew", 4)
def yew(m, v):
    """What was clipped into a shape once and has gone on growing: a cone, a spiral, a bird, and one that gave up."""
    m.cylinder(0.16, 0.5, 6).paint("trunk")
    if v == 0:
        m.cone(1.0, 3.6, 8).at(0, 0.35, 0).paint("pine").use("leaves")
        m.cone(0.6, 1.8, 7).at(0.06, 2.3, 0).paint("leaves").use("leaves")
    elif v == 1:
        for i in range(5):
            m.rock(0.95 - i * 0.15, 0.1).scale(1, 0.62, 1).at(0.2 * math.sin(i * 1.9), 0.45 + i * 0.72, 0.2 * math.cos(i * 1.9)).paint(("pine", "leaves")[i % 2]).use("leaves")
    elif v == 2:
        m.rock(0.95, 0.12).scale(1.2, 0.7, 0.9).at(0, 0.5, 0).paint("pine").use("leaves")
        m.rock(0.6, 0.12).scale(1, 1.2, 1).at(0.7, 1.3, 0).paint("leaves").use("leaves")
        m.rock(0.4, 0.12).at(1.0, 2.0, 0).paint("leaves").use("leaves")
        m.box(0.6, 0.14, 0.14).at(1.5, 2.2, 0).paint("leavesLight").use("leaves")
        for i in range(3):
            m.box(1.0, 0.24, 0.3).tilt(z=-30 - i * 16).at(-1.2, 1.1 + i * 0.3, (i - 1) * 0.3).paint(("leavesLight", "leaves", "pine")[i]).use("leaves")
    else:
        for i in range(6):
            a = i * 1.1
            m.rock(0.5 + 0.3 * dice(i, 3), 0.24).at(0.5 * math.sin(a), 0.4 + 0.3 * i, 0.5 * math.cos(a)).paint(("pine", "leaves", "hallLeaf")[i % 3]).use("leaves")


@thing("grace-linden", 3)
def linden(m, v):
    """A garden tree that has had a hundred years to itself, in flower or not."""
    high, wide = ((4.2, 2.6), (5.4, 3.2), (3.2, 2.0))[v]
    m.cylinder(0.42 if v < 2 else 0.3, high * 0.7, 7, 0.24).paint("dawnTrunkTop")
    for i in range(3):
        a = i * 2.1 + v
        rod_of(m, (0, high * 0.45, 0), (wide * 0.5 * math.sin(a), high * 0.86, wide * 0.5 * math.cos(a)), 0.2, "dawnTrunk")
    greens = (("leaves", "leavesLight", "springTurfDark"), ("hallLeaf", "leavesLight", "hallLeafLight"), ("blossom", "blossomLight", "wallPink"))[v]
    for i in range(6):
        a = i * 1.05 + v
        far = wide * (0.52 if i < 5 else 0)
        m.rock(wide * (0.52 + 0.12 * dice(i, v)), 0.18).scale(1, 0.72, 1).at(far * math.sin(a), high * 0.72 + (0.9 if i == 5 else 0.3 * (i % 2)), far * math.cos(a)).paint(greens[i % 3]).use("leaves")
    m.stands(0.9, 0.9)


@thing("grace-roses", 4)
def roses(m, v):
    """Roses: a bush, a wide bank, one that climbs what stood there, and a bed gone wild."""
    count, wide, high = ((4, 0.7, 0.7), (9, 1.9, 0.9), (7, 0.7, 2.6), (11, 2.2, 0.5))[v]
    for i in range(count):
        a, far = dice(i, v) * math.tau, wide * math.sqrt(dice(i, v, 2))
        y = high * dice(i, v, 3) if v == 2 else 0.06
        size = 0.42 + 0.22 * dice(i, v, 4)
        x, z = far * math.sin(a), far * math.cos(a) * 0.7
        m.rock(size, 0.22, 1 if v < 2 else 0).at(x, y, z).paint(("leaves", "hallLeaf", "pine")[i % 3]).use("leaves")
        # One colour to a bush, but for a stranger here and there.
        for k in range(6):
            b = a + k * 1.7
            colour = v * 2 + (1 if k == 5 else 0)
            bloom(m, x + size * 0.75 * math.sin(b), y + size * (0.9 + 0.75 * dice(i, k)), z + size * 0.75 * math.cos(b), colour, 0.15)
    if v == 2:
        for s in (-1, 1):
            m.box(0.08, 2.6, 0.08).at(s * 0.5, 0, 0).paint("bronzeDark")
        for k in range(4):
            m.box(1.0, 0.07, 0.07).at(0, 0.6 + k * 0.6, 0).paint("bronzeDark")
    m.stands(*((1.2, 1.0), (3.0, 1.6), (1.3, 0.7), (0, 0))[v]) if v < 3 else m.stands()


@thing("grace-grass", 3)
def grass(m, v):
    """What comes up when nobody mows: long grass, with a few flowers, and with a stone of the palace."""
    for i in range(7 + v):
        a, far = dice(i, v) * math.tau, 0.6 * dice(i, v, 1)
        m.pyramid(0.12, 0.4 + 0.4 * dice(i, v, 2), 0.1).tilt(z=(dice(i, 9) - 0.5) * 30).at(far * math.sin(a), 0, far * math.cos(a)).paint(("springTurf", "grass", "meadowGold")[i % 3]).use("leaves")
    if v == 1:
        for i in range(4):
            m.ball(0.1).at(0.4 * math.sin(i * 1.7), 0.4, 0.4 * math.cos(i * 1.7)).paint(("porcelain", "lanternUnlit", "blossomLight", "sunGold")[i]).use("leaves")
    if v == 2:
        m.box(0.7, 0.4, 0.5).turn(24).tilt(z=8).at(0.1, -0.06, 0.1).paint(PALE)
        m.box(0.4, 0.06, 0.3).turn(24).at(0.1, 0.32, 0.1).paint(MOSS)
    m.stands()


@thing("grace-lamp", 2)
def lamp(m, v):
    """A garden lamp of gilded iron, and a branch of candles for the halls."""
    if v == 0:
        m.box(0.6, 0.3, 0.6).paint(STONE)
        m.lathe([(0.16, 0), (0.07, 0.3), (0.07, 2.2), (0.14, 2.4)], 6).at(0, 0.3, 0).paint("bronzeDark")
        m.box(0.46, 0.08, 0.46).at(0, 2.7, 0).paint(GOLD)
        m.box(0.34, 0.5, 0.34).at(0, 2.78, 0).paint("lampPaper").use("lamp")
        m.pyramid(0.56, 0.3, 0.56).at(0, 3.28, 0).paint("bronze")
        m.ball(0.08).at(0, 3.54, 0).paint(GOLD)
        m.light(0, 3.0, 0)
        return
    m.lathe([(0.34, 0), (0.1, 0.2), (0.07, 1.5), (0.12, 1.6)], 7).paint(GOLD)
    for i, (x, y) in enumerate(((0, 1.8), (-0.4, 1.6), (0.4, 1.6))):
        if x:
            rod_of(m, (0, 1.3, 0), (x, 1.5, 0), 0.06, GOLD)
        m.cylinder(0.12, 0.05, 6).at(x, y - 0.1, 0).paint("crownGoldLight")
        m.cylinder(0.06, 0.24, 5).at(x, y - 0.05, 0).paint("porcelain")
        m.cone(0.06, 0.16, 5).at(x, y + 0.19, 0).paint("windowLit").use("lamp")
    m.light(0, 1.9, 0)


@thing("grace-fountain")
def fountain(m, v):
    """A fountain where the ways cross: three bowls, and in the last a stone child who holds an empty jug over its head."""
    m.lathe([(2.0, 0), (2.1, 0.5), (1.85, 0.5), (1.7, 0.3), (0, 0.3)], 14).paint(WARM)
    m.cylinder(1.72, 0.04, 14).at(0, 0.36, 0).paint("poolTurquoise")
    m.lathe([(0.4, 0.3), (0.24, 0.8), (0.3, 1.3), (1.1, 1.6), (1.05, 1.7), (0, 1.62)], 10).paint(PALE)
    m.cylinder(0.9, 0.03, 10).at(0, 1.64, 0).paint("poolMint")
    m.lathe([(0.2, 1.6), (0.14, 2.0), (0, 2.1)], 8).paint(STONE)
    m.box(0.3, 0.5, 0.22).at(0, 2.0, 0).paint("choirPale")
    m.ball(0.17).at(0, 2.46, 0).paint("choirPale")
    for s in (-1, 1):
        m.box(0.1, 0.5, 0.1).tilt(z=s * 14).at(s * 0.2, 2.35, 0).paint("choirPale")
    m.lathe([(0.12, 0), (0.24, 0.2), (0.12, 0.42), (0, 0.42)], 7).tilt(z=50).at(0.1, 2.85, 0).paint("choirMid")
    m.box(0.8, 0.06, 0.4).turn(30).at(1.3, 0.5, 1.3).paint(MOSS)


# --- The Listeners ----------------------------------------------------------------------------------------------------


@thing("grace-plinth")
def plinth(m, v):
    """A low round plinth with a ring of gold let into it. A line is cut in the middle, for when nobody stands there."""
    m.cylinder(1.15, 0.2, 14).paint(STONE)
    m.cylinder(0.98, 0.18, 14).at(0, 0.2, 0).paint(WARM)
    m.cylinder(0.82, 0.02, 14).at(0, 0.38, 0).paint(GOLD)
    m.cylinder(0.74, 0.03, 14).at(0, 0.38, 0).paint(PALE)
    for i in range(3):
        m.box((0.8, 1.0, 0.6)[i], 0.012, 0.07).at(0, 0.41, -0.2 + i * 0.2).paint(SHADE)


@thing("grace-listener", 6, sits="free")
def listener(m, v):
    """
    One of the six who heard the music stop and are still waiting for it to go on. Twice as tall as anybody: a lady
    with a fan, a gentleman with his hat in his hand, a page with a tray, a fiddler without a bow, an old lady with
    an ear trumpet, a child behind a mask. A little moss, a little gold, and each with the head on one side.
    """
    stone, pale, shade = "choirPale", "porcelain", "choirMid"
    man = v in (1, 2, 3)
    with m.group() as g:
        if man:
            for s in (-1, 1):
                m.box(0.2, 0.9, 0.24).at(s * 0.15, 0.06, 0).paint(shade)
                m.box(0.22, 0.12, 0.4).at(s * 0.15, 0, 0.07).paint(stone)
            m.loft([[(-0.34, 0.66, -0.26), (0.34, 0.66, -0.26), (0.34, 0.66, 0.16), (-0.34, 0.66, 0.16)], [(-0.25, 1.1, -0.18), (0.25, 1.1, -0.18), (0.25, 1.1, 0.18), (-0.25, 1.1, 0.18)], [(-0.34, 1.62, -0.19), (0.34, 1.62, -0.19), (0.34, 1.62, 0.19), (-0.34, 1.62, 0.19)]]).paint(stone)
            m.box(0.16, 0.5, 0.05).at(0, 1.1, 0.19).paint(pale)
            m.box(0.3, 0.12, 0.06).at(0, 1.5, 0.2).paint(GOLD)
        else:
            wide = 0.86 if v != 5 else 0.62
            m.lathe([(wide, 0), (wide * 0.92, 0.3), (0.26, 1.06), (0.32, 1.4), (0.28, 1.6), (0.12, 1.66)], 11).paint(stone)
            for i in range(9):
                a = i / 9 * math.tau
                m.box(0.08, 0.7, 0.06).turn(math.degrees(a)).tilt(x=0).at(wide * 0.8 * math.sin(a), 0.05, wide * 0.8 * math.cos(a)).paint(shade)
            m.lathe([(wide + 0.02, 0.1), (wide, 0.2)], 11).paint(GOLD)
        # The head, a little on one side.
        with m.group() as head:
            m.box(0.36, 0.42, 0.36).paint(pale)
            m.box(0.08, 0.1, 0.07).at(0, 0.16, 0.2).paint(pale)
            for x in (-0.1, 0.1):
                m.box(0.1, 0.03, 0.03).at(x, 0.24, 0.185).paint(shade)
            m.box(0.14, 0.03, 0.03).at(0, 0.09, 0.185).paint(shade)
            if man:
                m.box(0.42, 0.18, 0.42).at(0, 0.34, -0.03).paint(shade)
                m.box(0.14, 0.24, 0.12).at(0, 0.06, -0.22).paint(shade)
            else:
                m.lathe([(0.26, 0.3), (0.3, 0.5), (0.2, 0.85), (0, 0.95)], 8).paint(stone)
                m.box(0.4, 0.07, 0.4).at(0, 0.42, 0).paint(GOLD)
        head.tilt(z=(12, -10, 12, -16, 14, -9)[v]).at(0, 1.68, 0)
        arm = lambda s, up, out=0.42: (m.box(0.15, 0.42, 0.17).at(s * 0.4, 1.18 + up * 0.3, 0.02).paint(stone), m.box(0.14, 0.14, out).at(s * 0.4, 1.12 + up, out / 2 + 0.04).paint(stone), (s * 0.4, 1.18 + up, out + 0.08))[2]
        if v == 0:
            x, y, z = arm(1, 0.3)
            for i in range(5):
                m.box(0.07, 0.5, 0.03).tilt(z=-50 + i * 25).at(x - math.sin(math.radians(-50 + i * 25)) * 0.25, y + math.cos(math.radians(-50 + i * 25)) * 0.02, z).paint((GOLD, pale)[i % 2])
            arm(-1, -0.1, 0.2)
        elif v == 1:
            x, y, z = arm(1, 0.0)
            m.cylinder(0.32, 0.05, 9).at(x, y, z).paint(shade)
            m.cylinder(0.2, 0.34, 9).at(x, y + 0.04, z).paint(shade)
            arm(-1, 0.3, 0.2)
        elif v == 2:
            x, y, z = arm(1, 0.36)
            m.cylinder(0.44, 0.05, 10).at(x, y, z).paint(GOLD)
            for i in range(3):
                m.cylinder(0.07, 0.24, 6, 0.11).at(x + 0.2 * math.sin(i * 2.1), y + 0.05, z + 0.2 * math.cos(i * 2.1)).paint("glassWhite")
            arm(-1, -0.1, 0.16)
        elif v == 3:
            x, y, z = arm(-1, 0.34, 0.5)
            m.box(0.26, 0.1, 0.6).turn(20).at(-0.3, 1.52, 0.42).paint("boxWood")
            m.box(0.06, 0.06, 0.6).turn(20).at(-0.12, 1.55, 0.86).paint("boxWoodDark")
            arm(1, 0.1, 0.44)
        elif v == 4:
            x, y, z = arm(-1, 0.4, 0.3)
            rod_of(m, (-0.24, 1.94, 0.06), (-0.78, 2.2, 0.3), 0.1, GOLD)
            m.cone(0.24, 0.3, 8).tilt(z=65).at(-0.7, 2.12, 0.28).paint(GOLD)
            x, y, z = arm(1, 0.0, 0.3)
            m.box(0.05, 1.1, 0.05).at(x, 0.06, z).paint(shade)
        else:
            x, y, z = arm(1, 0.5, 0.36)
            m.box(0.34, 0.24, 0.04).at(0.12, 1.8, 0.42).paint(GOLD)
            m.box(0.04, 0.4, 0.04).at(0.36, 1.5, 0.42).paint(GOLD)
            arm(-1, -0.1, 0.16)
        m.box(0.3, 0.05, 0.26).turn(20).at(-0.3, 1.62, -0.04).paint(MOSS)
        m.box(0.22, 0.26, 0.05).at(0.2, 0.3, 0.3 if man else 0.7).paint("ruinMoss")
    g.scale(1.45 if v != 5 else 1.05)
    m.stands()


# --- What belongs to the people ---------------------------------------------------------------------


def hoop(m, r, thick, wide, colour, count=12):
    """The rim of a wheel that lies flat about the origin."""
    for i in range(count):
        a = math.tau * i / count
        m.box(math.tau * r / count * 1.08, wide, thick).turn(math.degrees(a)).at(math.sin(a) * (r - thick / 2), -wide / 2, math.cos(a) * (r - thick / 2)).paint(colour)


@thing("grace-weigh-stone")
def weigh_stone(m, v):
    """Mags Trowel's counter: the cornerstone of a gatehouse, a balance on it with a brick in one pan, and her count in chalk."""
    m.box(1.7, 0.14, 0.86).paint("marbleShade")
    m.box(1.56, 0.64, 0.74).at(0, 0.12, 0).paint("marbleLight")
    m.box(1.74, 0.12, 0.88).at(0, 0.74, 0).paint("marble")
    for i, tall in enumerate((0.22, 0.16, 0.22, 0.2)):
        m.box(0.05, tall, 0.03).at(-0.5 + i * 0.11, 0.32, 0.375).paint("crownGoldDark")
    for i in range(9):
        m.box(0.025, 0.17, 0.02).at(0.14 + i * 0.05 + (i // 5) * 0.05, 0.34, 0.375).paint("inkIndigo")
    m.box(0.5, 0.05, 0.3).at(-0.6, 0.84, -0.1).paint(MOSS)
    m.lathe([(0.14, 0), (0.05, 0.06), (0.03, 0.62), (0.06, 0.66), (0, 0.72)], 8).at(0.2, 0.86, -0.06).paint(GOLD)
    m.box(1.0, 0.045, 0.05).at(0.2, 1.46, -0.06).tilt(z=5).paint("crownGoldLight")
    for s, low in ((-1, 0.98), (1, 1.06)):
        m.lathe([(0.02, 0.0), (0.17, 0.03), (0.19, 0.08), (0.15, 0.06), (0, 0.04)], 9).at(0.2 + s * 0.46, low, -0.06).paint(GOLD)
        for t in (-1, 1):
            m.cylinder(0.01, 0.42, 4).tilt(z=t * 20).at(0.2 + s * 0.46 + t * 0.15, low + 0.06, -0.06).paint("crownGoldDark")
    m.box(0.2, 0.1, 0.12).at(-0.26, 1.02, -0.06).turn(12).paint("foundryBrick")
    m.stands(1.74, 0.88)


@thing("grace-bricks", 3)
def bricks(m, v):
    """What has been taken away so far: a stack with a number on every brick, a handcart, and a heap under a cloth with a rose in it."""
    colours = ("foundryBrick", "rustStone", "foundryBrickDark")

    def stack(wide, rows, x0=0.0, y0=0.0, gone=0):
        for row in range(rows):
            for i in range(wide):
                if row == rows - 1 and i < gone:
                    continue
                m.box(0.36, 0.17, 0.56).at(x0 + (i - (wide - 1) / 2) * 0.4, y0 + row * 0.185, 0.02 * ((row + i) % 2)).paint(colours[(row * 2 + i) % 3])
                if (row + i) % 2 == 0:
                    m.box(0.12, 0.09, 0.02).at(x0 + (i - (wide - 1) / 2) * 0.4, y0 + 0.04 + row * 0.185, 0.3).paint("dustWhite")

    if v == 0:
        for z in (-0.2, 0.2):
            m.box(1.7, 0.1, 0.14).at(0, 0, z).paint("boxWoodDark")
        stack(4, 5, y0=0.1, gone=2)
        m.box(0.3, 0.1, 0.24).at(-0.5, 0.94, 0).paint("marbleLight")
        m.stands(1.7, 0.66)
    elif v == 1:
        m.box(1.4, 0.1, 0.84).at(0, 0.46, 0).paint("boxWood")
        for s in (-1, 1):
            m.box(1.4, 0.24, 0.07).at(0, 0.5, s * 0.4).paint("boxWoodDark")
            with m.group() as wheel:
                hoop(m, 0.4, 0.09, 0.1, "boxWoodDark")
                for i in range(3):
                    m.box(0.64, 0.05, 0.06).at(0, -0.02, 0).turn(i * 60).paint("boxWood")
                m.cylinder(0.09, 0.14, 7).at(0, -0.07, 0).paint("iron")
            wheel.tilt(x=90).at(0.1, 0.4, s * 0.53)
            m.box(0.95, 0.07, 0.07).tilt(z=-12).at(-1.05, 0.36, s * 0.32).paint("boxWood")
        stack(3, 2, 0.05, 0.56, gone=1)
        m.stands(1.7, 1.14)
    else:
        m.loft([
            [(-0.8, 0, -0.5), (0.8, 0, -0.46), (0.86, 0, 0.5), (-0.74, 0, 0.54)],
            [(-0.66, 0.4, -0.36), (0.62, 0.46, -0.36), (0.6, 0.42, 0.34), (-0.6, 0.38, 0.4)],
            [(-0.34, 0.7, -0.16), (0.3, 0.76, -0.14), (0.26, 0.74, 0.14), (-0.3, 0.68, 0.18)],
        ]).paint("wineFaded")
        for x, z, turn in ((-0.78, 0.5, 20), (0.74, 0.56, -30), (0.98, 0.1, 70)):
            m.box(0.36, 0.17, 0.24).turn(turn).at(x, 0, z).paint(colours[int(turn) % 3])
        for x, y, z in ((0.3, 0.7, 0.2), (0.52, 0.5, 0.34), (0.6, 0.26, 0.5)):
            m.ball(0.17).at(x, y - 0.1, z).paint("leaves")
            m.ball(0.075).at(x + 0.05, y + 0.02, z + 0.13).paint("blossom")
        m.stands(1.7, 1.1)


@thing("grace-mirror")
def mirror(m, v):
    """A mirror out of the great gallery, 2.3 m high in gold, leaned on a block. It has seen dearer coats and says nothing."""
    m.box(0.9, 0.62, 0.5).at(0, 0, -0.4).paint("marble")
    m.box(0.96, 0.08, 0.56).at(0, 0.6, -0.4).paint("marbleLight")
    with m.group() as g:
        m.box(1.04, 2.0, 0.07).at(0, 0.06, 0).paint("crownGoldDark")
        m.box(0.86, 1.8, 0.04).at(0, 0.16, 0.04).paint("moonlight")
        for x, y, tall in ((-0.2, 0.9, 0.8), (-0.06, 0.8, 0.5), (0.24, 0.4, 0.5)):
            m.box(0.05, tall, 0.02).tilt(z=-28).at(x, y, 0.065).paint("sparkWhite")
        for s in (-1, 1):
            m.box(0.12, 2.0, 0.12).at(s * 0.5, 0.06, 0.02).paint(GOLD)
            for y in (0.0, 1.98):
                m.box(0.2, 0.2, 0.16).at(s * 0.5, y, 0.03).paint("crownGoldLight")
        for y in (0.04, 2.02):
            m.box(1.0, 0.12, 0.12).at(0, y, 0.02).paint(GOLD)
        m.loft([[(-0.34, 2.12, z), (0.34, 2.12, z), (0.14, 2.32, z), (0, 2.4, z), (-0.14, 2.32, z)] for z in (-0.02, 0.08)]).paint("crownGoldLight")
        m.ball(0.08).at(0, 2.14, 0.08).paint("roseDeep")
    g.tilt(x=-7).at(0, 0, 0.14)
    m.stands(1.2, 0.86, 0, -0.14)


@thing("grace-easel")
def easel(m, v):
    """Isolde Varnish's easel with number forty-one on it, half brown and half awake, and her colours on a stool."""
    for s in (-1, 1):
        m.box(0.07, 1.9, 0.07).tilt(z=s * 6, x=-8).at(s * 0.34, 0, 0.12).paint("boxWood")
    m.box(0.07, 1.8, 0.07).tilt(x=18).at(0, 0, -0.42).paint("boxWoodDark")
    m.box(1.0, 0.07, 0.16).at(0, 0.62, 0.14).paint("boxWood")
    with m.group() as g:
        m.box(0.9, 1.06, 0.06).paint("crownGoldDark")
        m.box(0.38, 0.92, 0.03).at(-0.2, 0.07, 0.03).paint("boxWoodDark")
        m.box(0.38, 0.92, 0.03).at(0.19, 0.07, 0.03).paint("wineFaded")
        m.box(0.2, 0.3, 0.03).at(-0.1, 0.5, 0.045).paint("bootLeather")
        m.box(0.17, 0.3, 0.03).at(0.09, 0.5, 0.045).paint("skinMid")
        m.box(0.05, 0.05, 0.03).at(0.1, 0.66, 0.06).paint("eye")
        m.box(0.3, 0.4, 0.03).at(0.16, 0.08, 0.045).paint("fishBlue")
        m.box(0.2, 0.09, 0.03).at(0.1, 0.8, 0.05).paint("ivoryLight")
        for s in (-1, 1):
            m.box(0.09, 1.14, 0.11).at(s * 0.45, -0.04, 0.01).paint(GOLD)
            m.box(0.98, 0.09, 0.11).at(0, 0.49 + s * 0.52, 0.01).paint(GOLD)
    g.tilt(x=-8).at(0, 0.7, 0.18)
    m.cylinder(0.2, 0.05, 8).at(0.86, 0.5, 0.26).paint("boxWood")
    for i in range(3):
        a = math.tau * i / 3
        m.box(0.05, 0.5, 0.05).at(0.86 + math.sin(a) * 0.13, 0, 0.26 + math.cos(a) * 0.13).paint("boxWoodDark")
    for i, colour in enumerate(("roseDeep", "sunGold", "fishBlue", "shoreLeaf")):
        a = math.tau * i / 4
        m.cylinder(0.05, 0.1, 6).at(0.86 + math.sin(a) * 0.1, 0.55, 0.26 + math.cos(a) * 0.1).paint(colour)
    m.stands(1.3, 0.8, 0.16, 0)


@thing("grace-barrow")
def barrow(m, v):
    """A wheelbarrow full of what the hedges had to spare, and a broom that has a sparrow's nest in it."""
    with m.group() as g:
        m.loft([[(-0.34, 0.34, -0.42), (0.34, 0.34, -0.42), (0.34, 0.34, 0.36), (-0.34, 0.34, 0.36)], [(-0.46, 0.66, -0.52), (0.46, 0.66, -0.52), (0.46, 0.66, 0.56), (-0.46, 0.66, 0.56)]]).paint("canvasBlue")
        for s in (-1, 1):
            m.box(0.07, 0.07, 1.7).tilt(x=4).at(s * 0.32, 0.36, -0.36).paint("boxWood")
            m.box(0.06, 0.34, 0.06).at(s * 0.32, 0, -0.36).paint("boxWoodDark")
        m.cylinder(0.23, 0.1, 10).tilt(z=90).at(0.05, 0.23, 0.7).paint("iron")
        m.cylinder(0.06, 0.14, 6).tilt(z=90).at(0.07, 0.23, 0.7).paint("boxWoodDark")
        for x, z, r, colour in ((-0.18, 0.2, 0.28, "leaves"), (0.2, 0.1, 0.27, "shoreLeafDark"), (0, -0.24, 0.3, "leavesLight"), (0.05, 0.3, 0.22, "leaves")):
            m.ball(r).at(x, 0.52, z).paint(colour)
        m.ball(0.08).at(-0.12, 1.0, 0.22).paint("blossomLight")
    m.box(0.05, 1.5, 0.05).tilt(z=-14).at(0.62, 0, -0.1).paint("boxWood")
    m.cone(0.2, 0.42, 7).tilt(z=-14).at(0.92, 1.3, -0.1).paint("rope")
    m.stands(1.1, 1.7)


@thing("grace-carriage")
def carriage(m, v):
    """The sixtieth carriage: a wheel that stands, a door with a crown, a step that somebody has scrubbed and a lamp. Roses have the rest."""
    def wheel(r):
        hoop(m, r, 0.1, 0.1, "wineFadedDark", 10)
        if r > 0.6:
            hoop(m, r + 0.03, 0.04, 0.12, GOLD, 10)
        for i in range(4):
            m.box(r * 1.8, 0.05, 0.06).at(0, -0.025, 0).turn(i * 45).paint("wineFaded")
        m.cylinder(0.12, 0.2, 8).at(0, -0.1, 0).paint(GOLD)

    with m.group() as w:
        wheel(0.72)
    w.tilt(x=90).at(-0.7, 0.72, 0.28)
    with m.group() as w:
        wheel(0.54)
    w.tilt(x=8).at(1.35, 0.1, 0.2)
    m.box(1.3, 0.12, 0.7).tilt(z=-4).at(0.1, 0.5, -0.2).paint("wineFadedDark")
    m.box(0.78, 1.0, 0.09).tilt(z=-4).at(0.34, 0.6, -0.06).paint("wineFaded")
    m.box(0.5, 0.42, 0.1).tilt(z=-4).at(0.31, 1.06, -0.055).paint("moonlight")
    m.box(0.88, 0.08, 0.13).tilt(z=-4).at(0.41, 1.6, -0.06).paint(GOLD)
    for x, tall in ((0.25, 0.1), (0.33, 0.15), (0.41, 0.1)):
        m.box(0.06, tall, 0.04).at(x, 0.74, 0).paint("crownGoldLight")
    m.box(0.6, 0.07, 0.32).at(0.32, 0.22, 0.32).paint("ivoryLight")
    m.box(0.06, 0.34, 0.06).at(0.32, 0.26, 0.14).paint("iron")
    m.box(0.62, 0.1, 0.36).at(0.2, 0.64, -0.34).paint("roseDeep")
    m.box(0.16, 0.24, 0.16).at(-0.24, 1.1, 0.02).paint("lampYellow").use("lamp")
    for y in (1.04, 1.34):
        m.box(0.22, 0.06, 0.22).at(-0.24, y, 0.02).paint(GOLD)
    m.light(-0.24, 1.3, 0.3)
    for i, (x, y, z, r) in enumerate(((-1.2, 0.2, -0.2, 0.42), (-0.6, 0.34, -0.5, 0.5), (0.2, 0.7, -0.7, 0.5), (0.9, 0.36, -0.44, 0.46), (0.7, 1.4, -0.3, 0.3), (-0.3, 1.1, -0.5, 0.34), (1.5, 0.1, -0.26, 0.34))):
        m.ball(r).at(x, y - r * 0.4, z).paint(("leaves", "shoreLeafDark", "leavesLight")[i % 3])
        for k in range(1):
            m.ball(0.1).at(x + r * (0.4 - k * 0.7), y + r * (0.5 - k * 0.3), z + r * 0.72).paint(ROSES[(i + k) % len(ROSES)])
    m.stands(2.9, 1.2, 0.1, -0.2)


@thing("grace-small-ball", sits="free")
def small_ball(m, v):
    """The mice's party: thimbles in a ring, a button for a chandelier, crumbs, and a card."""
    for i in range(7):
        a = math.tau * i / 7
        m.lathe([(0.05, 0), (0.035, 0.08), (0, 0.095)], 6).at(math.sin(a) * 0.3, 0, math.cos(a) * 0.26).paint("fishSilver" if i % 2 else "crownGoldLight")
    m.box(0.012, 0.42, 0.012).at(0, 0.3, 0).paint("sparkWhite")
    m.cylinder(0.075, 0.025, 8).at(0, 0.28, 0).paint("crownGoldLight").use("glow")
    m.box(0.2, 0.15, 0.015).tilt(x=-14).at(0.14, 0, -0.3).paint("ivoryLight")
    for x, z in ((0.08, 0.05), (-0.09, 0.08), (0.02, -0.1)):
        m.box(0.035, 0.03, 0.035).at(x, 0, z).paint("crownGoldPale")
    m.stands()


@thing("grace-parcel", sits="free")
def parcel(m, v):
    """A parcel in old leaves with a ribbon, that a root has its arm round."""
    m.box(0.5, 0.34, 0.4).turn(14).paint("ruinMossTop")
    for i, colour in enumerate(("mapleGold", "leaves", "maple", "ruinMoss")):
        m.box(0.2, 0.03, 0.16).turn(i * 50).at(-0.14 + i * 0.1, 0.33, 0.05 - (i % 2) * 0.1).paint(colour)
    m.box(0.09, 0.38, 0.43).turn(14).paint("roseDeep")
    for s in (-1, 1):
        m.box(0.17, 0.05, 0.1).tilt(z=s * 24).at(s * 0.09, 0.38, 0).paint("roseDeep")
    limb(m, [(-0.42, -0.05, 0.24, 0.1), (-0.36, 0.16, 0.26, 0.09), (-0.24, 0.34, 0.27, 0.07), (0.0, 0.46, 0.27, 0.04)], 5)
    m.stands()


@thing("grace-candle-box")
def candle_box(m, v):
    """A box of candles, two thousand less than it was, with a cushion on the lid for whoever waits up."""
    m.box(0.86, 0.4, 0.5).paint("boxWoodDark")
    m.box(0.92, 0.07, 0.56).at(0, 0.38, 0).paint("boxWood")
    m.box(0.92, 0.06, 0.52).at(0, 0.1, 0.015).paint(GOLD)
    m.box(0.44, 0.1, 0.42).at(-0.18, 0.44, 0).paint("roseDeep")
    for i in range(5):
        m.cylinder(0.03, 0.26 - (i % 3) * 0.05, 6).at(0.16 + i * 0.06, 0.44, 0.08 - (i % 2) * 0.14).paint("ivoryWarm")
    m.stands(0.92, 0.56)
