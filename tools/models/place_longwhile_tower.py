"""
Old Punctual (task 5.141): the clock tower of Longwhile, 108 m high, on four legs over the place
where the seasons meet. Pale stone, night blue enamel and brass. Each leg wears the season of its
own quarter. Its hands and its pendulum are models of their own: the page moves them.
"""

import math

from kit import model
from near_kit import ring
from overgrown import Faces, dice
from place_longwhile import SHAPE

GROUP = "islet-longwhile-tower"
T = SHAPE["tower"]
LEG, FOOT = T["leg"], T["foot"] / 2
STONE = ("ivoryLight", "ivory", "ivoryLight", "ivoryCool")
#: From the lawn that it stands on, which lies 0.95 over the sea.
FACE = T["face"] - 0.95
SIDES = tuple((math.sin(i * math.pi / 2), math.cos(i * math.pi / 2)) for i in range(4))
CORNERS = ((1, 1), (-1, 1), (-1, -1), (1, -1))


def square(half, y, x=0.0, z=0.0):
    return [(x - half, y, z - half), (x + half, y, z - half), (x + half, y, z + half), (x - half, y, z + half)]


def on(side, s, y, out):
    """A spot on one of the four sides: along it, up, and out from the middle."""
    nx, nz = side
    return (nx * out + nz * s, y, nz * out - nx * s)


def bar(m, side, s, y, out, wide, high, deep):
    """A block on one of the four sides, from its foot up."""
    corners = lambda h: [on(side, s + a, h, out + b) for a, b in ((-wide / 2, -deep / 2), (wide / 2, -deep / 2), (wide / 2, deep / 2), (-wide / 2, deep / 2))]
    return m.loft([corners(y), corners(y + high)])


def course(m, half, y, high, colour, lean=0.0):
    """A band that goes round all four sides."""
    return m.loft([square(half, y), square(half + lean, y + high)]).paint(colour)


def window(m, side, s, y, out, wide, high, lit="windowLit"):
    """A window with a round head, set in a frame, lit by whoever works there."""
    head = [(wide / 2 * math.cos(i / 6 * math.pi), wide / 2 * math.sin(i / 6 * math.pi)) for i in range(7)]
    shape = lambda grown, far: [on(side, a, b, far) for a, b in [(s - wide / 2 - grown, y - grown), (s + wide / 2 + grown, y - grown)] + [(s + p * (1 + 2 * grown / wide), y + high + q * (1 + 2 * grown / wide)) for p, q in head]]
    m.loft([shape(0.34, out - 0.1), shape(0.34, out + 0.26)]).paint("ivoryDark")
    m.loft([shape(0.0, out - 0.1), shape(0.0, out + 0.3)]).paint(lit).use("window")
    bar(m, side, s, y, out + 0.32, 0.12, high + wide * 0.45, 0.08).paint("clothNavy")
    for k in range(1, max(2, round(high / 1.6))):
        bar(m, side, s, y + k * 1.6, out + 0.32, wide, 0.12, 0.08).paint("clothNavy")


def arch(m, side):
    """From one leg to the next: a round arch of wedge stones with a season's leaf on its key."""
    r, spring, top = LEG - FOOT, 12.0, 20.6
    inner, outer = LEG - 1.45, LEG + 1.45
    count = 10
    faces = Faces()
    nx, nz = side
    for i in range(count):
        a, b = math.pi * i / count, math.pi * (i + 1) / count
        spots = [(-r * math.cos(k), spring + r * math.sin(k)) for k in (a, b)]
        colour = STONE[i % 4]
        for out, sign in ((outer, 1), (inner, -1)):
            q = [on(side, spots[0][0], spots[0][1], out), on(side, spots[1][0], spots[1][1], out), on(side, spots[1][0], top, out), on(side, spots[0][0], top, out)]
            faces.add("ivory", q, (nx * sign, 0, nz * sign))
            # The ring of wedge stones stands out a little from the wall.
            wide = [(-(r + 1.1) * math.cos(k), spring + (r + 1.1) * math.sin(k)) for k in (a, b)]
            near = out + sign * 0.14
            faces.add(("ivoryLight", "ivoryDark")[i % 2], [on(side, *spots[0], near), on(side, *spots[1], near), on(side, *wide[1], near), on(side, *wide[0], near)], (nx * sign, 0, nz * sign))
        faces.add(("ivoryDark", "ivoryCool")[i % 2], [on(side, *spots[0], inner - 0.14), on(side, *spots[1], inner - 0.14), on(side, *spots[1], outer + 0.14), on(side, *spots[0], outer + 0.14)], (nx * 0.0 + 0.0, -1 if 0 < i < count - 1 else -0.2, 0.0))
    faces.put(m)
    bar(m, side, 0, spring + r - 0.3, LEG, 1.5, 2.3, 3.5).paint("ivoryLight")
    bar(m, side, 0, spring + r + 0.2, LEG + 1.8, 0.8, 1.2, 0.2).paint("brass")
    # What hangs in the corners over the arch: a star of brass on blue.
    for s in (-6.6, 6.6):
        disc = lambda far, size: [on(side, s + p, 18.0 + q, far) for p, q in ring(size, 12)]
        m.loft([disc(LEG + 1.4, 1.15), disc(LEG + 1.6, 1.15)]).paint("brass")
        m.loft([disc(LEG + 1.5, 0.92), disc(LEG + 1.66, 0.92)]).paint("nightIce")
        star(m, side, s, 18.0, LEG + 1.72, 0.72)


def star(m, side, s, y, out, size, colour="crownGoldLight", points=4):
    faces = Faces()
    for i in range(points * 2):
        a, b = i / (points * 2) * math.tau, (i + 1) / (points * 2) * math.tau
        ra, rb = (size, size * 0.34) if i % 2 == 0 else (size * 0.34, size)
        faces.add(colour, [on(side, s, y, out + 0.05), on(side, s + ra * math.sin(a), y + ra * math.cos(a), out), on(side, s + rb * math.sin(b), y + rb * math.cos(b), out)], (side[0], 0, side[1]))
    faces.put(m)


def garland(m, sx, sz, k):
    """What grows on a leg, in the season of its quarter: long at the corner, short at the sides, and heaps on its foot."""
    faces = Faces()
    x, z = sx * LEG, sz * LEG
    h = FOOT + 0.06
    for face, (nx, nz) in enumerate(((sx, 0), (0, sz))):
        for i in range(44):
            s = (dice(i, k, face) - 0.5) * 2
            # From the arch down on the outer corner, and up from the foot.
            corner = 0.5 + 0.5 * s
            y = 1.2 + 16.5 * dice(i, k, face + 5) ** (1.5 if corner > 0.6 else 3.4)
            size = 0.42 + 0.4 * dice(i, k, 9)
            px, pz = (x + nx * h, z + sz * s * FOOT) if nx else (x + sx * s * FOOT, z + nz * h)
            ux, uz = (0, 1) if nx else (1, 0)
            colour = ("whileLeaf", "whileLeafDeep", "whileLeafPale", "whileLeaf")[i % 4]
            for j in range(3):
                a = j * 2.1 + i
                cx, cy = size * 0.7 * math.cos(a), size * 0.7 * math.sin(a)
                q = [(px + ux * (cx + p), y + cy + r, pz + uz * (cx + p)) for p, r in ((-size * 0.6, 0.1), (0, -size * 0.6), (size * 0.6, 0.1), (0, size * 0.6))]
                far = 0.1 + 0.16 * dice(i, j, 3)
                faces.add(colour if j else "whileLeafPale", [(a_ + nx * far, b_, c_ + nz * far) for a_, b_, c_ in q], (nx, 0.3, nz))
    faces.put(m, "leaves")
    for i in range(7):
        a = i / 7 * math.tau + k
        m.rock(0.4 + 0.3 * dice(i, k, 12), 0.24, 1).scale(1.3, 0.7, 1.1).at(x + 1.5 * math.cos(a), 0, z + 1.5 * math.sin(a)).paint(("whileDrift", "whileTurfDeep", "whileDrift")[i % 3])


@model("while-tower", GROUP)
def tower(m, v):
    # --- Four legs, and the arches between them.
    for k, (sx, sz) in enumerate(CORNERS):
        x, z = sx * LEG, sz * LEG
        for y0, y1, h, colour in ((-0.3, 1.0, FOOT, "ivoryDark"), (1.0, 1.4, FOOT - 0.06, "ivoryLight"), (1.4, 11.2, FOOT - 0.22, "ivory"), (11.2, 11.6, FOOT - 0.02, "ivoryLight"), (11.6, 12.0, FOOT + 0.12, "ivoryDark"), (12.0, 20.6, FOOT - 0.12, "ivory")):
            m.loft([square(h, y0, x, z), square(h, y1, x, z)]).paint(colour)
        # Long and short stones up the corner that one sees.
        for i in range(9):
            y = 1.7 + i * 1.05
            w = 0.95 if i % 2 else 0.6
            for cx, cz in ((1, 1), (-1, 1), (1, -1)):
                m.box(w, 0.8, w).at(x + cx * (FOOT - 0.2 - w / 2 + 0.06), y, z + cz * (FOOT - 0.2 - w / 2 + 0.06)).paint(STONE[(i + cx) % 4])
        garland(m, sx, sz, k)
    for side in SIDES:
        arch(m, side)
    course(m, 9.9, 20.6, 0.6, "ivoryLight", 0.25)
    course(m, 10.3, 21.2, 0.5, "brass")
    course(m, 10.5, 21.7, 0.7, "ivoryDark", -0.6)

    # --- The shaft: two storeys of long lit windows between four buttresses.
    m.loft([square(8.9, 22.2), square(8.6, 43.5)]).paint("ivory")
    m.loft([square(8.5, 43.5), square(8.2, 60.5)]).paint("ivoryLight")
    for sx, sz in CORNERS:
        for y0, y1, h, at in ((22.2, 34, 1.7, 8.6), (34, 44.5, 1.5, 8.3), (44.5, 58, 1.3, 8.0)):
            m.loft([square(h, y0, sx * at, sz * at), square(h - 0.1, y1, sx * at, sz * at)]).paint("ivoryLight")
            m.loft([square(h + 0.2, y1, sx * at, sz * at), square(h + 0.05, y1 + 0.5, sx * at, sz * at)]).paint("ivoryDark")
            m.loft([square(h - 0.1, y1 + 0.5, sx * at, sz * at), [(sx * at * 0.96, y1 + 2.2, sz * at * 0.96)] * 4]).paint("nightIce")
        for i in range(8):
            m.loft([square(1.78, 23 + i * 1.4, sx * 8.6, sz * 8.6), square(1.78, 23.5 + i * 1.4, sx * 8.6, sz * 8.6)]).paint(STONE[(i * 3 + round(sx + sz)) % 4])
    for i, side in enumerate(SIDES):
        for s, high in ((-3.6, 6.4), (0, 7.6), (3.6, 6.4)):
            window(m, side, s, 25.0, 8.75, 1.7, high)
        for s in (-3.6, 0, 3.6):
            window(m, side, s, 37.0, 8.6, 1.4, 3.4)
        # A tall blue panel with the moon in its four shapes, and stars about it.
        out = 8.3
        bar(m, side, 0, 46.2, out, 8.0, 12.4, 0.5).paint("brass")
        bar(m, side, 0, 46.6, out + 0.06, 7.3, 11.6, 0.56).paint("nightIceDark")
        disc = lambda s, y, size, far: [on(side, s + p, y + q, far) for p, q in ring(size, 14)]
        m.loft([disc(0, 52.4, 2.3, out + 0.3), disc(0, 52.4, 2.3, out + 0.44)]).paint("oddGold").use("window")
        if i:
            shift = (0, 1.1, 2.0, -1.1)[i]
            m.loft([disc(shift * 0.5, 52.4, 1.95 - 0.14 * abs(shift), out + 0.4), disc(shift * 0.5, 52.4, 1.95 - 0.14 * abs(shift), out + 0.5)]).paint("nightIceDark")
        for j in range(11):
            s, y = (dice(i, j, 71) - 0.5) * 6.4, 47.4 + 10 * dice(i, j, 72)
            if math.hypot(s, y - 52.4) > 2.8:
                star(m, side, s, y, out + 0.36, 0.3 + 0.3 * dice(i, j, 73), "crownGoldLight" if j % 3 else "ivoryLight")
        for s in (-6.0, 6.0):
            window(m, side, s * 0.93, 49.0, 8.2, 0.8, 5.0)
    for y, half in ((34.4, 9.0), (43.4, 9.0), (59.6, 8.7)):
        course(m, half, y, 0.5, "ivoryDark", 0.3)
        course(m, half + 0.3, y + 0.5, 0.35, "brass")
        course(m, half + 0.3, y + 0.85, 0.4, "ivoryLight", -0.4)

    # --- The room of the clock, wider than the shaft, on corbels.
    m.loft([square(8.4, 60.6), square(9.7, 62.6)]).paint("ivoryDark")
    m.loft([square(9.4, 62.6), square(9.4, 80.8)]).paint("ivoryLight")
    for side in SIDES:
        for k in range(9):
            bar(m, side, -8 + k * 2, 60.8, 9.2, 0.7, 1.8, 1.4).paint(STONE[k % 4])
        face(m, side)
    for sx, sz in CORNERS:
        for y0, y1, h in ((61.4, 81.6, 1.35), (81.6, 86.4, 1.05)):
            m.loft([square(h, y0, sx * 9.3, sz * 9.3), square(h, y1, sx * 9.3, sz * 9.3)]).paint("ivory")
            m.loft([square(h + 0.28, y1, sx * 9.3, sz * 9.3), square(h + 0.28, y1 + 0.5, sx * 9.3, sz * 9.3)]).paint("brass")
        for y in (66, 70.6, 75.2):
            m.loft([square(1.5, y, sx * 9.3, sz * 9.3), square(1.5, y + 0.5, sx * 9.3, sz * 9.3)]).paint("ivoryDark")
        # Four small roofs, and on each the weather of its own quarter.
        m.lathe([(1.75, 0), (1.2, 1.5), (0.62, 3.6), (0.16, 6.6), (0.0, 7.0)], 8).at(sx * 9.3, 86.9, sz * 9.3).paint("nightIce")
        m.ball(0.42).at(sx * 9.3, 93.5, sz * 9.3).paint("crownGoldLight")
        m.lathe([(1.2, 0), (1.32, 0.28), (0.66, 2.0)], 8).at(sx * 9.3, 88.3, sz * 9.3).paint("whileDrift")

    # --- The gallery, the bells, and the roof.
    course(m, 9.8, 80.8, 0.8, "ivoryDark", 0.7)
    course(m, 10.5, 81.6, 0.4, "brass")
    for side in SIDES:
        for k in range(15):
            bar(m, side, -7.7 + k * 1.1, 82.0, 10.1, 0.34, 1.2, 0.34).paint("ivoryLight")
        bar(m, side, 0, 83.2, 10.1, 16.6, 0.36, 0.6).paint("ivoryDark")
        # Two open arches a side.
        for s in (-5.9, 0, 5.9):
            bar(m, side, s, 82.0, 5.9, 1.5, 9.4, 1.5).paint("ivoryLight")
            bar(m, side, s, 88.6, 5.9, 1.9, 0.5, 1.9).paint("ivoryDark")
        faces = Faces()
        for middle in (-2.95, 2.95):
            for i in range(6):
                a, b = math.pi * i / 6, math.pi * (i + 1) / 6
                p, q = (middle - 2.2 * math.cos(a), 89.0 + 2.2 * math.sin(a)), (middle - 2.2 * math.cos(b), 89.0 + 2.2 * math.sin(b))
                for out, sign in ((6.6, 1), (5.2, -1)):
                    faces.add("ivory", [on(side, *p, out), on(side, *q, out), on(side, q[0], 91.6, out), on(side, p[0], 91.6, out)], (side[0] * sign, 0, side[1] * sign))
                faces.add("ivoryDark", [on(side, *p, 5.2), on(side, *q, 5.2), on(side, *q, 6.6), on(side, *p, 6.6)], (0, -1, 0))
        faces.put(m)
    m.loft([square(6.4, 81.8), square(6.4, 82.1)]).paint("ivoryCool")
    for i, (x, z, size) in enumerate(((-2.5, -2.3, 1.0), (2.6, -2.2, 0.82), (-2.4, 2.5, 0.72), (2.5, 2.5, 0.92))):
        m.lathe([(1.9, 0), (1.75, 0.4), (1.25, 1.4), (1.05, 2.6), (0.6, 3.3), (0.0, 3.5)], 10).scale(size).at(x, 86.0, z).paint(("bronze", "crownGoldDark", "crownGold", "bronzeDark")[i])
        m.ball(0.36).at(x, 85.6, z).paint("iron")
    for x in (-2.5, 2.5):
        m.box(0.5, 0.5, 11).at(x, 89.4, 0).paint("post")
    course(m, 6.9, 91.4, 0.6, "ivoryDark", 0.5)
    course(m, 7.5, 92.0, 0.4, "brass")
    rows = ((7.7, 92.4), (6.0, 94.0), (4.4, 96.4), (3.0, 99.4), (1.9, 102.2), (1.1, 104.4))
    for i, ((h0, y0), (h1, y1)) in enumerate(zip(rows, rows[1:])):
        m.loft([square(h0, y0), square(h1, y1)]).paint(("nightIce", "nightIceDark", "nightIce", "nightIceDark", "nightIce")[i])
        m.loft([square(h1 + 0.14, y1 - 0.16), square(h1 + 0.1, y1 + 0.06)]).paint("brass")
        for sx, sz in CORNERS:
            m.loft([square(0.22, y0, sx * h0, sz * h0), square(0.18, y1, sx * h1, sz * h1)]).paint("crownGold")
    for i, side in enumerate(SIDES):
        # A window in the roof, and gold leaf that comes off a little every year.
        bar(m, side, 0, 92.6, 6.3, 2.4, 2.6, 2.6).paint("ivoryLight")
        window(m, side, 0, 93.1, 7.55, 1.1, 1.1)
        m.loft([[on(side, s, y, far) for s, y in ((-1.6, 95.1), (1.6, 95.1), (0, 97.0))] for far in (4.4, 7.95)]).paint("nightIceLight")
    # A lantern, and over it the sun with the moon in its arm.
    m.lathe([(1.3, 0), (1.5, 0.3), (1.2, 0.5)], 8).at(0, 104.3, 0).paint("brass")
    m.cylinder(0.75, 1.3, 8).at(0, 104.8, 0).paint("oddGold").use("lamp")
    m.lathe([(1.25, 0), (0.5, 0.7), (0.12, 1.5), (0.1, 3.4)], 8).at(0, 106.0, 0).paint("crownGold")
    for k in range(8):
        m.box(0.2, 1.25, 0.2).tilt(z=k * 45).at(0, 107.9, 0).paint("crownGoldLight")
    m.ball(0.62).at(0, 107.3, 0).paint("oddGold").use("lamp")


def face(m, side):
    """One of the four faces, 15 m wide, each number a bar of brass. It is lit from behind at night."""
    disc = lambda size, far, sides=36: [on(side, p, FACE + q, far) for p, q in ring(size, sides)]
    # The blue square that it lies in, and a leaf of gold in each of its corners.
    bar(m, side, 0, FACE - 8.3, 9.4, 16.6, 16.6, 0.5).paint("nightIceDark")
    for a, b in CORNERS:
        star(m, side, a * 7.1, FACE + b * 7.1, 9.72, 0.95, points=5)
    m.loft([disc(7.9, 9.4), disc(7.9, 9.98)]).paint("crownGold")
    m.loft([disc(7.5, 9.5), disc(7.5, 10.06)]).paint("ivoryLight").use("window")
    faces = Faces()
    look = (side[0], 0, side[1])
    at = lambda r, a, far: on(side, r * math.sin(a), FACE + r * math.cos(a), far)
    for i in range(60):
        a, w = i / 60 * math.tau, 0.022
        r0, r1 = (6.5, 7.1)
        if i % 5 == 0:
            w, r0 = (0.05 if i % 15 else 0.085), 5.2
        faces.add("nightIceDark" if i % 5 == 0 else "clothNavy", [at(r0, a - w * (1.25 if i % 5 == 0 else 1), 10.1), at(r1, a - w, 10.1), at(r1, a + w, 10.1), at(r0, a + w * (1.25 if i % 5 == 0 else 1), 10.1)], look)
        b = (i + 1) / 60 * math.tau
        for r0, r1, colour in ((7.2, 7.5, "brass"), (4.75, 4.9, "brass")):
            faces.add(colour, [at(r0, a, 10.09), at(r1, a, 10.09), at(r1, b, 10.09), at(r0, b, 10.09)], look)
    # A small mark after the twelve, which the painter was not asked for.
    faces.add("maple", [at(5.6, math.tau * 12.5 / 12 - 0.03, 10.11), at(6.3, math.tau * 12.5 / 12, 10.11), at(5.6, math.tau * 12.5 / 12 + 0.03, 10.11)], look)
    # A quarter of the year in each quarter of the inner ring.
    for q, colour in enumerate(("oddGold", "mapleOrange", "iceBlue", "blossom")):
        for k in range(6):
            a, b = (q + k / 6) / 4 * math.tau, (q + (k + 1) / 6) / 4 * math.tau
            faces.add(colour, [at(3.7, a + 0.02, 10.09), at(4.5, a + 0.02, 10.09), at(4.5, b - 0.02, 10.09), at(3.7, b - 0.02, 10.09)], look)
    faces.put(m)


@model("while-hand", GROUP, variants=2, sits="joint")
def hand(m, v):
    """The two hands: the short one with a moon at its end, the long one with a leaf. They point up, towards +z, from their pin."""
    long, wide = ((4.3, 0.44), (6.6, 0.3))[v]
    plate = lambda corners, deep=0.16: m.loft([[(x, y, z) for x, y in corners] for z in (-deep / 2, deep / 2)])
    plate([(-wide, -1.5), (wide, -1.5), (wide * 0.55, long * 0.66), (-wide * 0.55, long * 0.66)]).paint("nightIceDark")
    if v == 0:
        plate([(p * 0.8, long * 0.76 + q * 0.8) for p, q in ring(1, 12)]).paint("nightIceDark")
        plate([(p * 0.46 + 0.14, long * 0.76 + q * 0.46) for p, q in ring(1, 12)], 0.2).paint("crownGoldLight")
    else:
        plate([(0, long * 0.6), (0.62, long * 0.72), (0.0, long * 0.9), (-0.62, long * 0.72)]).paint("nightIceDark")
    plate([(-0.2, long * 0.84), (0.2, long * 0.84), (0, long)]).paint("nightIceDark")
    plate([(p * 0.72, q * 0.72) for p, q in ring(1, 12)], 0.3).paint("crownGold")
    plate([(p * 0.62, -1.7 + q * 0.62) for p, q in ring(1, 10)], 0.18).paint("nightIceDark")


@model("while-pendulum", GROUP, sits="joint")
def pendulum(m, v):
    """It hangs from the vault over the lid, 13 m long, and its bob is the sun on one side and the moon on the other."""
    m.box(0.34, 12.0, 0.2).at(0, -12.0, 0).paint("crownGoldDark")
    for x in (-0.42, 0.42):
        m.box(0.14, 11.4, 0.14).at(x, -11.7, 0).paint("brass")
    for y in (-3, -6, -9):
        m.box(1.2, 0.24, 0.3).at(0, y, 0).paint("crownGold")
    disc = lambda size, z: [(p, -12.6 + q, z) for p, q in ring(size, 20)]
    m.loft([disc(1.5, -0.26), disc(1.72, 0), disc(1.5, 0.26)]).paint("crownGold")
    m.loft([disc(1.2, 0.2), disc(1.2, 0.34)]).paint("oddGold").use("lamp")
    m.loft([disc(1.2, -0.34), disc(1.2, -0.2)]).paint("nightIce")
    m.loft([[(p + 0.3, y, z) for p, y, _ in disc(0.8, 0)] for z in (-0.4, -0.3)]).paint("ivoryLight")
    m.lathe([(0.0, 0), (0.24, 0.5), (0.1, 0.9)], 6).at(0, -15.0, 0).paint("brass")
