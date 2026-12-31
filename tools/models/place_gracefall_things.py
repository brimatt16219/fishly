"""
What stands on Gracefall (task 5.140): columns and halls of pale stone with gold on them, stairs and
bridges, the hedges of the Turnabout, clipped trees that have forgotten their shapes, roses, faded
banners, chandeliers, and the six Listeners with their plinths. See `place_gracefall.py`.
"""

import math

from kit import model
from place_gracefall import PALE, SHADE, SHAPE, STONE, WARM, Faces, dice
from place_kitehook_bluff import rod_of

GOLD, GOLDS = "crownGold", ("crownGold", "crownGoldLight", "crownGoldDark")
MOSS, MOSSES = "ruinMossTop", ("ruinMoss", "ruinMossTop", "hallLeaf")


def thing(name, variants=1, sits="ground", group="islet-gracefall"):
    return model(name, group, variants=variants, sits=sits)


def tuft(m, x, y, z, r, colour="leaves"):
    m.rock(r, 0.2, 1 if r > 0.35 else 0).at(x, y - r * 0.3, z).paint(colour).use("leaves")


def bloom(m, x, y, z, i=0, size=0.13):
    m.rock(size, 0.0, 0).at(x, y - size, z).paint(("wallPink", "blossom", "coatWoolLight", "porcelain", "stormGem")[i % 5] if i % 5 != 2 else "blossomLight")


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
        m.box(wide, deep, long / n + 0.02).at(0, top - deep, long * (i + 0.5) / n).paint((WARM, PALE, "dustWhite", STONE)[(i * 3) % 4])
        if v == 0:
            # What was a carpet once: it came down the stairs, and stayed.
            m.box(3.2, 0.03, long / n * 0.92).at(0, top, long * (i + 0.5) / n).paint(("inkRed", "feltRed", "roofDark")[i % 3])
            for side in (-1, 1):
                m.box(0.16, 0.035, long / n * 0.92).at(side * 1.6, top, long * (i + 0.5) / n).paint(GOLD)
        if i % 3 == 1:
            m.box(wide * 0.12, 0.05, long / n * 0.7).at((-1) ** i * wide * 0.4, top, long * (i + 0.5) / n).paint(MOSS)
    for side in (-1, 1):
        x = side * (wide / 2 + 0.36)
        m.loft([[(x + dx, y, z) for y, z in ((-0.3, -0.05), (high + 0.5, -0.05), (0.6, long), (-0.3, long))] for dx in (-0.32, 0.32)]).paint(PALE)
        m.loft([[(x + dx, y + dy, z) for dx, dy in ((-0.4, 0), (0.4, 0), (0.4, 0.18), (-0.4, 0.18))] for y, z in ((high + 0.5, -0.05), (0.6, long + 0.05))]).paint(WARM)
        m.box(0.95, 1.25, 0.95).at(x, -0.1, long).paint(STONE)
        m.box(1.1, 0.16, 1.1).at(x, 1.15, long).paint(WARM)
        if v == 0:
            urn(m, x, 1.3, long, 1.2, side)
    m.stands(wide, long, 0, long / 2)


def urn(m, x, y, z, size=1.0, k=0):
    m.lathe([(0.2, 0), (0.12, 0.16), (0.36, 0.44), (0.42, 0.66), (0.34, 0.74), (0, 0.74)], 9).scale(size).at(x, y, z).paint("ivoryCool")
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
        m.box(wide, 0.34, long / n + 0.02).at(0, crown(t) - 0.34, long * (t - 0.5)).paint((WARM, PALE, "dustWhite", STONE)[i % 4])
    for side in (-1, 1):
        for i in range(4):
            t0, t1 = i / 4, (i + 1) / 4
            x = side * (wide / 2 + 0.16)
            m.loft([[(x + dx, crown(t) + y, long * (t - 0.5)) for dx, y in ((-0.16, -0.5), (0.16, -0.5), (0.16, 0.42), (-0.16, 0.42))] for t in (t0, t1)]).paint((PALE, STONE)[i % 2])
        for t in (0.02, 0.98):
            m.box(0.5, 1.0, 0.5).at(side * (wide / 2 + 0.16), crown(t) - 0.4, long * (t - 0.5)).paint(WARM)
    for t in (0.2, 0.8):
        m.box(wide - 0.2, crown(t) + 2.4, 0.8).at(0, -2.6, long * (t - 0.5)).paint("ivoryWet")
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
            faces.add("ivoryWet" if wet else (STONE, SHADE, STONE)[i % 3], [(p[0] + dx, p[1], z0), (q[0] + dx, q[1], z0), (q[0] + dx, q[1], z1), (p[0] + dx, p[1], z1)], (mx, 0.3, 0))
        faces.add((WARM, PALE, "dustWhite")[(k + v) % 3], [(-flat_ + dx, top, z0), (flat_ + dx, top, z0), (flat_ + dx, top, z1), (-flat_ + dx, top, z1)], (0, 1, 0))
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
        capital(m, 0.54 + high)
        return
    m.cylinder(0.5, 0.26, 6, 0.2).tilt(x=12).at(0.05, 0.5 + high, 0).paint(STONE)
    if v in (2, 3):
        m.box(0.7, 0.1, 0.6).turn(30).at(-0.05, 0.62 + high, 0.05).paint(MOSS)
    for i in range(2 + v % 2):
        # Ivy, up the side that has the sun.
        a = 0.5 + i * 0.9
        h = min(high * 0.9, 1.2 + 1.3 * i)
        m.box(0.42, h, 0.1).turn(math.degrees(a)).at(0.55 * math.sin(a), 0.4, 0.55 * math.cos(a)).paint(MOSSES[i % 3])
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
            if i % 2:
                m.box(0.8, 0.1, 0.8).at(-half + BAY / 5 * (i + 0.5), h - 0.02, 0).paint(MOSSES[i % 3])
        return
    pier = lambda x, h: m.box(1.1, h, d + 0.34).at(x, 0, 0).paint(WARM)
    if v == 3:
        for i in range(6):
            h = HIGH - 1.2 - i * 1.35 - 0.6 * dice(i, 3)
            m.box(BAY / 6 - 0.02, h, d).at(-half + BAY / 6 * (i + 0.5), 0, 0).paint((PALE, WARM, STONE)[i % 3])
            m.box(BAY / 6, 0.12, d * 0.8).at(-half + BAY / 6 * (i + 0.5), h - 0.02, 0).paint(MOSSES[i % 3])
        for i in range(4):
            m.box(0.9, 1.6 + i * 0.5, 0.1).at(-half + 0.8 + i * 1.3, 0.1, d / 2 + 0.03).paint(MOSSES[i % 3])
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
        m.box(0.12, 6.4, 0.12).at(0.35, 1.5, 0).paint(GOLD)
        for k in range(3):
            m.box(3.9, 0.1, 0.1).at(0.35, 3.1 + k * 1.5, 0).paint(GOLD)
        for k, (x, y) in enumerate(((-0.6, 1.6), (1.3, 3.2), (-0.6, 4.7), (1.3, 6.1))):
            m.box(1.7, 1.4, 0.06).at(x, y, 0).paint(("paneAmber", "paneRose", "paneTeal", "paneAmber")[k]).use("window")
    else:
        m.box(BAY - 1.0, HIGH, d).at(0.5, 0, 0).paint("wallPink" if v == 2 else "gardenWallTop")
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
    """A long banner, its top at y = 0 and flat against what is behind it (-z): what was red is rose, and it frays."""
    main, trim = (("inkRed", GOLD), ("coatWoolLight", "crownGoldLight"), ("blanketBlueDark", GOLD))[v]
    m.box(1.9, 0.12, 0.12).at(0, -0.1, 0.06).paint("crownGoldDark")
    for i in range(6):
        z = 0.06 + 0.05 * math.sin(i * 1.3 + v)
        m.box(1.6 - 0.02 * i, 0.84, 0.05).at(0, -0.94 - i * 0.8, z).paint(main if i % 3 != 1 else ("wallPink", "coatWool", "blanketBlue")[v])
        for s in (-1, 1):
            m.box(0.12, 0.84, 0.06).at(s * 0.72, -0.94 - i * 0.8, z + 0.01).paint(trim)
    for i, long in enumerate((0.9, 0.3, 1.2, 0.5)):
        m.box(0.34, long, 0.05).at(-0.58 + i * 0.4, -4.95 - long, 0.08).paint(main)
    # A dome with a sun on it: the arms of the house.
    m.lathe([(0.5, 0), (0.42, 0.3), (0, 0.55)], 7).scale(1, 1, 0.12).at(0, -2.7, 0.13).paint(trim)
    m.box(0.5, 0.5, 0.04).at(0, -2.05, 0.12).tilt(z=45).paint(trim)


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
    if v == 2:
        for i in range(5):
            tuft(m, -1.1 + i * 0.55, 0.95 - 0.1 * (i % 2), 0.1 * (-1) ** i, 0.36, ("leaves", "hallLeaf", "leavesLight")[i % 3])
            bloom(m, -1.0 + i * 0.5, 1.12, 0.26, i)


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
        for k in range(2):
            b = a + k * 2.4
            bloom(m, x + size * 0.7 * math.sin(b), y + size * (0.9 + 0.3 * k), z + size * 0.7 * math.cos(b), i + k + v, 0.14)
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
