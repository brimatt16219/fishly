"""
Kitehook Bluff (task 4.12): a tall windy headland with a sea of cloud lying at
its foot on one side, washing and kites on lines, and a horn of rock that every
line is tied to.

Its outlines are in packages/content/src/places/kitehookBluff.json and where
everything stands is in kitehookBluff.ts beside it. The puffs that drift over
the cloud, and the kite somebody fishes with, are the page's
(apps/client/src/kitehook).
"""

import math

from mathutils import Vector

from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes

_SHAPE = shapes("kitehookBluff")
GROUP = "islet-kitehook-bluff"
SHORE, TOP, CLOUD = 0.5, 4.4, 2.0


def bluff(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def rod_of(m, a, b, thick, colour, slot="solid", thin=None, sides=4):
    """A straight piece from one point to another."""
    a, b = Vector(a), Vector(b)
    along = (b - a).normalized()
    aside = along.cross(Vector((0.21, 0.13, 0.97))).normalized()
    over = along.cross(aside)
    thin = thick if thin is None else thin
    across = lambda p, r: [
        tuple(p + aside * (r * math.cos((k + 0.5) / sides * math.tau)) + over * (r * math.sin((k + 0.5) / sides * math.tau))) for k in range(sides)
    ]
    return m.loft([across(a, thick), across(b, thin)]).paint(colour).use(slot)


def _inside(corners, x, z):
    within = False
    j = len(corners) - 1
    for i in range(len(corners)):
        (xi, zi), (xj, zj) = corners[i], corners[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            within = not within
        j = i
    return within


@bluff("isle-kitehook-bluff", sits="water")
def isle_kitehook_bluff(m, v):
    shore = m.uneven(outline(_SHAPE["land"]["shore"]), 3.0, 0.3)
    m.land(shore, SHORE, -1.1, 1.9).paint("lagoonSand")
    m.land(grow(shore, 0.3), 0.1, -1.2, 1.6).paint("sand")
    # The headland, in layers, each a little proud of the one over it.
    top = outline(_SHAPE["top"])
    layers = ((0.2, 1.35, 0.55, "bluffRockDark"), (1.3, 2.35, 0.36, "bluffRock"), (2.3, 3.1, 0.2, "ivoryWarm"), (3.05, 3.75, 0.1, "bluffRock"), (3.7, TOP - 0.12, 0.0, "bluffRockDark"))
    for i, (low, high, by, colour) in enumerate(layers):
        edge = m.uneven(grow(top, by), 2.6, 0.14)
        m.land(edge, high, low, 0.1).paint(colour)
    # Fallen pieces at its foot, on the side one walks.
    for x, z, size in ((-15.6, 11.4, 0.8), (-17.4, 9.8, 0.6), (-20.4, 2.6, 0.7), (-3.0, 12.2, 0.7), (-2.0, 13.0, 0.45), (-19.2, -10.4, 0.9)):
        m.rock(size, 0.26).at(x, SHORE, z).turn(m.between(0, 180)).paint("bluffRock" if size > 0.6 else "bluffRockDark")
    sea_floor(m, shore, 2.0, 6, "seabed", "seabedDeep")


@bluff("isle-kitehook-green", sits="water")
def isle_kitehook_green(m, v):
    """The grass on top, short, and combed all one way by the wind."""
    top = outline(_SHAPE["top"])
    m.land(top, TOP, TOP - 0.16, 0.1).paint("bluffGrass")
    for x, z, across, deep in ((-11, -4, 4.4, 2.6), (-3, -13, 4.6, 2.2), (-4, 3.4, 3.6, 2.0), (1.8, -7.6, 2.4, 3.0), (-13, 4.6, 2.8, 1.8)):
        patch = [(x + px * across - pz * deep * 0.5, z + pz * deep + px * across * 0.4) for px, pz in m.uneven(ring(1, 10), 9, 0.12)]
        patch = [p for p in patch if _inside(grow(top, -0.6), *p)]
        if len(patch) > 4:
            m.land(patch, TOP + 0.015, TOP - 0.1, 0.05).paint("bluffGrassSun")
    # Worn bare where people stand to fly a kite.
    for x, z, across, deep in ((5.0, 0.4, 0.95, 2.6), (3.2, 6.2, 1.5, 0.9), (6.4, -11.6, 0.9, 1.8), (-7.0, 9.6, 1.5, 1.2)):
        patch = [(x + px * across, z + pz * deep) for px, pz in m.uneven(ring(1, 9), 9, 0.14)]
        m.land(patch, TOP + 0.02, TOP - 0.1, 0.05).paint("ivoryWarm")


@bluff("isle-kitehook-cloud", sits="water")
def isle_kitehook_cloud(m, v):
    """The sea of cloud: a floor of it, and heads of it pushed up out of that, larger towards the edge, where it spills."""
    cloud = outline(_SHAPE["cloud"])
    m.land(m.uneven(grow(cloud, 0.5), 2.2, 0.35), CLOUD - 0.06, SHORE - 0.3, 0.5).paint("cloudBlue")
    m.land(m.uneven(grow(cloud, 1.5), 2.2, 0.5), CLOUD - 0.9, SHORE - 0.3, 0.6).paint("cloudShade")
    spots = []
    for _ in range(900):
        x, z = m.between(0, 26), m.between(-22, 19)
        size = m.between(1.3, 2.3)
        if not _inside(cloud, x, z) or any(math.hypot(x - a, z - b) < (size + c) * 0.74 for a, b, c in spots):
            continue
        spots.append((x, z, size))
        # Low, so that a bait can hang near it and nothing hides that.
        _head(m, x, CLOUD - 0.12, z, size, m.between(0.17, 0.25), "cloudWhite" if len(spots) % 4 else "cloudBlue")
        if len(spots) > 60:
            break
    # The rim, rolled up on itself, on the side of the sea.
    for i, (x, z) in enumerate(m.uneven(cloud, 2.3, 0.25)):
        if x < 9 and -20 < z < 11:
            continue
        size = m.between(1.7, 2.5)
        _head(m, x * 1.03, CLOUD - 0.5, z * 1.03, size, m.between(0.42, 0.56), "cloudWhite" if i % 3 else "cloudBlue")
        _head(m, x * 1.1, SHORE - 0.2, z * 1.1, size * 0.8, m.between(0.5, 0.65), "cloudShade")


def _head(m, x, y, z, size, tall, colour):
    """One round head of cloud, its lower half left out."""
    m.ball(size, 2).cut_below(size).scale(1.12, tall, 1).at(x, y - size * tall, z).turn(m.between(0, 180)).paint(colour)


@bluff("cloud-puff", 3, sits="water")
def cloud_puff(m, v):
    """A loose head of cloud that the page sets drifting over the rest."""
    for x, y, z, r in (((0, 0, 0, 0.9), (0.8, 0.02, 0.2, 0.6), (-0.8, 0, -0.1, 0.65)), ((0, 0, 0, 0.7), (0.62, 0, -0.2, 0.5)), ((0, 0, 0, 1.0), (0.9, 0, 0.3, 0.75), (-0.9, 0, 0.2, 0.7), (0.1, 0.2, -0.5, 0.7)))[v]:
        m.ball(r, 2).cut_below(r).scale(1.15, 0.5, 1).at(x, y - r * 0.5, z).paint("cloudWhite" if r > 0.65 else "cloudBlue")


@bluff("bluff-stairs")
def bluff_stairs(m, v):
    """Up the face of the headland, its top at the back: sixteen steps and a rope to hold."""
    long, wide = _SHAPE["stairs"]["depth"], _SHAPE["stairs"]["width"]
    rise, count = TOP - SHORE, 16
    for i in range(count):
        high = rise * (i + 1) / count
        z = long / 2 - (i + 0.5) * long / count
        m.box(wide, high, long / count + 0.01).at(0, 0, z).paint(("woodPale", "ivoryWarm", "crate")[i % 3] if i % 4 else "plank")
    for side in (-1, 1):
        x = side * (wide / 2 + 0.06)
        for k in range(4):
            t = k / 3
            z, y = long / 2 - 0.2 - t * (long - 0.4), rise * (0.06 + 0.94 * t)
            m.box(0.12, 1.0, 0.12).at(x, y - 0.1, z).paint("post")
            if k:
                rod_of(m, (x, y + 0.84, z), (x, last[1] + 0.84, last[0]), 0.04, "rope")
                rod_of(m, (x, y - 0.12, z), (x, last[1] - 0.12, last[0]), 0.11, "plankDark")
            last = (z, y)


@bluff("kitehook-horn")
def kitehook_horn(m, v):
    """The hook itself: a horn of rock bent over at the top, with a ring in its tip and lines from it to everywhere."""
    line = ((0, -0.2, 1.5), (-0.1, 1.4, 1.2), (-0.35, 3.0, 0.95), (-0.35, 4.6, 0.76), (0.15, 5.9, 0.6), (1.05, 6.6, 0.48), (1.95, 6.5, 0.36), (2.5, 5.9, 0.24), (2.62, 5.3, 0.1))
    rings = []
    for i, (x, y, r) in enumerate(line):
        ahead, behind = line[min(i + 1, len(line) - 1)], line[max(i - 1, 0)]
        lean = math.atan2(ahead[0] - behind[0], ahead[1] - behind[1])
        rings.append(
            [
                (x + r * math.cos(k / 7 * math.tau) * math.cos(lean) * m.between(0.88, 1.1), y - r * math.cos(k / 7 * math.tau) * math.sin(lean), r * math.sin(k / 7 * math.tau) * m.between(0.88, 1.1))
                for k in range(7)
            ]
        )
    for i, (a, b) in enumerate(zip(rings, rings[1:])):
        m.loft([a, b]).paint(("bluffRockDark", "bluffRock", "ivoryWarm", "bluffRock")[i % 4])
    m.lathe([(0.24, -0.04), (0.3, 0), (0.24, 0.04)], 8).tilt(x=90).at(2.62, 5.02, 0).paint("brass")
    for x, z, size in ((-1.3, 0.8, 0.6), (1.2, 1.0, 0.45), (0.3, -1.5, 0.55)):
        m.rock(size, 0.25).at(x, 0, z).paint("bluffRock")


@bluff("hook-lines", sits="water")
def hook_lines(m, v):
    """The lines from the ring of the horn to the house, a pole and the brink, with pennants all along. Placed round the middle of the bluff."""
    ring_at = Vector((-6.75, TOP + 4.95, -10.25))
    colours = ("canvasRed", "sunGold", "paintWhite", "poolTurquoise", "coralPink", "paintBlue")
    for k, (x, y, z) in enumerate(((-11.0, TOP + 4.8, 0.6), (1.9, TOP + 2.5, -5.2), (3.9, TOP + 2.2, -14.6))):
        end = Vector((x, y, z))
        count = max(4, round((end - ring_at).length / 1.3))
        last = ring_at
        for i in range(1, count + 1):
            t = i / count
            here = ring_at.lerp(end, t) - Vector((0, 1.3 * math.sin(t * math.pi), 0))
            rod_of(m, last, here, 0.034, "rope")
            if i < count:
                m.loft([[(here.x - 0.2, here.y, here.z + 0.2), (here.x + 0.2, here.y, here.z - 0.2), (here.x + 0.12, here.y - 0.5, here.z + 0.08)], [(here.x - 0.2, here.y, here.z + 0.16), (here.x + 0.2, here.y, here.z - 0.24), (here.x + 0.12, here.y - 0.5, here.z + 0.04)]]).paint(
                    colours[(i + k * 2) % len(colours)]
                ).use("leaves")
            last = here
        if k:
            m.box(0.12, y - TOP, 0.12).at(x, TOP, z).paint("post")


WASH = (
    ("paintWhite", "canvasRed", "paintBlue", "clothMustard", "paintWhite"),
    ("coralPink", "paintWhite", "poolTurquoise", "paintWhite"),
    ("clothPurple", "sunGold", "paintWhite", "canvasRed", "canvasBlue"),
)


@bluff("wash-line", 3)
def wash_line(m, v):
    """A line of washing between two poles, in a wind that means it."""
    reach = (2.4, 1.9, 2.4)[v]
    for x in (-reach, reach):
        m.box(0.12, 2.3, 0.12).at(x, 0, 0).paint("post")
        rod_of(m, (x, 2.2, 0), (x * 1.22, 0, 0), 0.03, "rope")
    rod_of(m, (-reach, 2.2, 0), (0, 2.02, 0), 0.032, "rope")
    rod_of(m, (0, 2.02, 0), (reach, 2.2, 0), 0.032, "rope")
    things = WASH[v]
    for i, colour in enumerate(things):
        x = -reach + 0.55 + (2 * reach - 1.1) * i / (len(things) - 1)
        kind = (i + v) % 4
        lean = m.between(16, 26)
        with m.group() as piece:
            if kind == 0:
                # A sheet.
                m.box(0.82, 1.05, 0.05).at(0, -1.05, 0).paint(colour).use("leaves")
                m.box(0.82, 0.12, 0.06).at(0, -1.0, 0).paint("paintBlue" if colour == "paintWhite" else "paintWhite").use("leaves")
            elif kind == 1:
                # A shirt, arms out.
                m.box(0.46, 0.6, 0.06).at(0, -0.62, 0).paint(colour).use("leaves")
                for side in (-1, 1):
                    m.box(0.2, 0.4, 0.06).tilt(z=side * 26).at(side * 0.3, -0.5, 0).paint(colour).use("leaves")
            elif kind == 2:
                # Long socks, a pair, nearly.
                for side, long in ((-0.13, 0.62), (0.13, 0.56)):
                    m.box(0.15, long, 0.06).at(side, -long, 0).paint(colour).use("leaves")
                    m.box(0.15, 0.1, 0.07).at(side, -0.2, 0).paint("paintWhite" if colour != "paintWhite" else "canvasRed").use("leaves")
                    m.box(0.26, 0.13, 0.06).at(side + 0.06, -long - 0.08, 0).paint(colour).use("leaves")
            else:
                # Drawers.
                m.box(0.5, 0.26, 0.06).at(0, -0.28, 0).paint(colour).use("leaves")
                for side in (-0.14, 0.14):
                    m.box(0.21, 0.44, 0.06).at(side, -0.7, 0).paint(colour).use("leaves")
            m.box(0.05, 0.1, 0.08).at(-0.15, -0.04, 0).paint("crate")
            m.box(0.05, 0.1, 0.08).at(0.15, -0.04, 0).paint("crate")
        sag = 0.18 * (1 - abs(x) / reach)
        piece.at(x, 2.2 - sag, 0).tilt(x=-lean)


KITES = (("canvasRed", "paintWhite", "canvasRed"), ("poolTurquoise", "sunGold", "coralMagenta"), ("clothPurple", "coralPink", "sunGold"), ("sunGold", "paintBlue", "canvasRed"))


def kite_shape(m, v, size=1.0, slot="solid"):
    """A kite, its spine up y, facing +z: a diamond, a fish, a star and a box."""
    a, b, c = KITES[v]
    if v == 0:
        points = ((0, 0.72), (0.5, 0.18), (0, -0.62), (-0.5, 0.18))
        for i in range(4):
            p, q = points[i], points[(i + 1) % 4]
            m.loft([[(0, 0.18, 0.08), (p[0], p[1], 0), (q[0], q[1], 0)], [(0, 0.18, 0.04), (p[0], p[1], -0.03), (q[0], q[1], -0.03)]]).scale(size).paint(a if i % 2 else b).use(slot)
    elif v == 1:
        # A fish of cloth, mouth to the wind.
        m.loft([[(-0.34, 0, 0.05), (0, 0.3, 0.05), (0.34, 0, 0.05), (0, -0.3, 0.05)], [(-0.4, 0.05, -0.25), (0, 0.42, -0.25), (0.4, 0.05, -0.25), (0, -0.32, -0.25)], [(-0.08, 0.35, -1.0), (0, 0.45, -1.0), (0.08, 0.35, -1.0), (0, 0.25, -1.0)]]).scale(size).paint(a).use(slot)
        for side in (-1, 1):
            m.box(0.07 * size, 0.42 * size, 0.3 * size).tilt(z=side * 34).at(0, 0.24 * size, -1.12 * size).paint(b).use(slot)
            m.cylinder(0.1 * size, 0.03, 7).tilt(z=90).at(side * 0.33 * size, 0.1 * size, -0.12 * size).paint("paintWhite").use(slot)
        m.box(0.5 * size, 0.09 * size, 0.1 * size).at(0, 0.16 * size, -0.5 * size).paint(c).use(slot)
    elif v == 2:
        for i in range(5):
            t = i / 5 * math.tau
            u = (i + 0.5) / 5 * math.tau
            w = (i - 0.5) / 5 * math.tau
            m.loft([[(0, 0, 0.09), (0.3 * math.sin(w), 0.3 * math.cos(w), 0), (0.75 * math.sin(t), 0.75 * math.cos(t), 0), (0.3 * math.sin(u), 0.3 * math.cos(u), 0)], [(0, 0, 0.0), (0.3 * math.sin(w), 0.3 * math.cos(w), -0.04), (0.75 * math.sin(t), 0.75 * math.cos(t), -0.04), (0.3 * math.sin(u), 0.3 * math.cos(u), -0.04)]]).scale(size).paint(a if i % 2 else b).use(slot)
    else:
        for y in (-0.42, 0.18):
            for k in range(4):
                t = k * 90
                m.box(0.62 * size, 0.34 * size, 0.04).at(0, y * size, 0.3 * size).paint(a if k % 2 else b).use(slot) if k == 0 else None
            for x, z, turn in ((0, -0.3, 0), (0.3, 0, 90), (-0.3, 0, 90)):
                m.box(0.62 * size, 0.34 * size, 0.04).turn(turn).at(x * size, y * size, z * size).paint(c if turn else b).use(slot)
        for x, z in ((-0.3, -0.3), (0.3, -0.3), (-0.3, 0.3), (0.3, 0.3)):
            m.box(0.05, 1.0 * size, 0.05).at(x * size, -0.46 * size, z * size).paint("post").use(slot)


@bluff("moored-kite", 4)
def moored_kite(m, v):
    """A kite left flying, tied to a peg: the string leans with the wind, and all of it rocks."""
    out, high = ((2.2, 6.4), (1.6, 5.0), (2.8, 7.4), (1.9, 5.8))[v]
    m.box(0.14, 0.36, 0.14).tilt(z=12).paint("post")
    points = [(0, 0.3, 0)] + [(out * t, 0.3 + (high - 0.3) * t ** 0.8, 0) for t in (0.33, 0.66, 1.0)]
    for a, b in zip(points, points[1:]):
        rod_of(m, a, b, 0.036, "rope", "leaves")
    with m.group() as kite:
        kite_shape(m, v, 1.15, "leaves")
    kite.at(out, high, 0).turn(-60).tilt(x=-24, z=8)
    # Its tail, with bows.
    last = Vector((out, high - 0.6, 0))
    for i in range(5):
        there = last + Vector((0.34, -0.26 + 0.18 * (i % 2), 0.1 * (-1) ** i))
        rod_of(m, last, there, 0.036, "paintWhite", "leaves")
        m.box(0.2, 0.12, 0.06).at(there.x, there.y - 0.06, there.z).paint(KITES[v][i % 3]).use("leaves")
        last = there


@bluff("kite-loft")
def kite_loft(m, v):
    """The kite-maker's house: one room on top of another, open to the wind above, with kites hung in it."""
    m.box(3.3, 0.18, 2.9).paint("bluffRockDark")
    m.box(3.0, 2.0, 2.5).at(0, 0.1, 0).paint("wallBlue")
    for x in (-1.45, 1.45):
        m.box(0.2, 2.05, 0.2).at(x, 0.1, 1.2).paint("post")
    m.box(0.92, 1.6, 0.1).at(-0.7, 0.16, 1.28).paint("canvasRed")
    m.box(0.08, 0.12, 0.06).at(-0.36, 0.86, 1.35).paint("brass")
    m.box(0.9, 0.74, 0.08).at(0.72, 0.82, 1.27).paint("window").use("window")
    m.box(0.07, 0.74, 0.1).at(0.72, 0.82, 1.28).paint("woodPale")
    m.box(1.06, 0.1, 0.24).at(0.72, 0.72, 1.34).paint("woodPale")
    m.box(3.5, 0.16, 3.1).at(0, 2.1, 0).paint("plank")
    for x in (-1.5, 1.5):
        for z in (-1.3, 1.3):
            m.box(0.16, 1.6, 0.16).at(x, 2.2, z).paint("post")
    m.box(3.1, 0.1, 0.1).at(0, 2.75, 1.32).paint("woodPale")
    m.prism(3.6, 1.15, 3.8).at(0, 3.75, 0).paint("roofDark")
    m.prism(3.0, 1.1, 3.5).at(0, 3.92, 0).paint("roof")
    # Kites hung up in the loft, and reels of string on the rail.
    for i, x in enumerate((-0.95, 0.0, 0.95)):
        with m.group() as kite:
            kite_shape(m, (0, 2, 0)[i], 0.72)
        kite.at(x, 3.15, 0.9 - 0.3 * (i % 2)).tilt(z=(-8, 5, 10)[i])
    for i, x in enumerate((-1.1, -0.5, 0.2, 0.9)):
        m.cylinder(0.13, 0.16, 8).at(x, 2.26, 1.42).paint(("coralRed", "sunGold", "paintBlue", "paintWhite")[i])
    m.box(0.26, 0.34, 0.26).at(-1.62, 1.5, 1.42).paint("lantern").use("lamp")
    m.box(0.32, 0.06, 0.32).at(-1.62, 1.84, 1.42).paint("iron")
    m.light(-1.5, 1.65, 1.8)


@bluff("kite-rack")
def kite_rack(m, v):
    """Kites to lend, leaned in a rack by the edge. Take one."""
    for x in (-1.1, 1.1):
        m.box(0.12, 1.25, 0.12).at(x, 0, 0).tilt(x=-10).paint("post")
    m.box(2.4, 0.1, 0.12).at(0, 0.98, -0.16).paint("woodPale")
    m.box(2.4, 0.12, 0.3).at(0, 0.12, 0.1).paint("woodPale")
    for i, x in enumerate((-0.72, 0.02, 0.76)):
        with m.group() as kite:
            kite_shape(m, (0, 3, 2)[i], 0.78 if i != 1 else 0.6)
        kite.at(x, 0.74, 0.14).tilt(x=-14, z=(6, 0, -8)[i])


@bluff("string-drum")
def string_drum(m, v):
    """A drum of string as tall as a table, with a handle for two."""
    for z in (-0.5, 0.5):
        m.box(0.9, 0.12, 0.12).at(0, 0, z).paint("post")
        m.cylinder(0.52, 0.09, 10).tilt(x=90).at(0, 0.62, z - 0.045).paint("woodPale")
        m.box(0.12, 0.62, 0.1).at(0, 0, z * 1.14).paint("post")
    m.cylinder(0.36, 0.92, 10).tilt(x=90).at(0, 0.62, -0.46).paint("canvas")
    for z in (-0.25, 0.05, 0.3):
        m.cylinder(0.375, 0.07, 10).tilt(x=90).at(0, 0.62, z).paint("canvasRed")
    m.box(0.06, 0.06, 0.4).at(0, 0.6, 0.72).paint("iron")
    m.box(0.06, 0.36, 0.06).at(0, 0.6, 0.9).paint("iron")


@bluff("wash-stall")
def wash_stall(m, v):
    """Tub, mangle and scale: she weighs your fish between two shirts."""
    m.lathe([(0.52, 0), (0.62, 0.5), (0.62, 0.56)], 10).at(-0.95, 0, 0).paint("plank")
    m.lathe([(0.6, 0.16), (0.63, 0.24)], 10).at(-0.95, 0, 0).paint("iron")
    for i in range(9):
        a = i * 2.4
        r = 0.15 * math.sqrt(i)
        m.ball(0.14 + 0.03 * (i % 3), 1).at(-0.95 + r * math.cos(a), 0.44 + 0.05 * (i % 2), r * math.sin(a)).paint("cloudWhite" if i % 3 else "sparkAqua")
    # The mangle: two rollers, a wheel, and a sheet half through.
    for x in (0.05, 0.95):
        m.box(0.1, 1.15, 0.3).at(x, 0, -0.1).paint("iron")
    for y, colour in ((0.78, "woodPale"), (0.98, "crate")):
        m.cylinder(0.1, 0.86, 8).tilt(z=90).at(0.93, y, -0.1).paint(colour)
    m.cylinder(0.3, 0.07, 10).tilt(z=90).at(1.1, 0.88, -0.1).paint("canvasRed")
    m.box(0.62, 0.5, 0.05).at(0.5, 0.42, 0.04).tilt(x=-8).paint("paintWhite")
    # The counter with a scale on it.
    m.box(1.25, 0.1, 0.62).at(2.0, 0.78, 0).paint("woodPale")
    for x in (1.48, 2.52):
        m.box(0.1, 0.78, 0.5).at(x, 0, 0).paint("post")
    m.box(1.2, 0.5, 0.05).at(2.0, 0.26, 0.28).paint("canvasBlue")
    m.box(0.1, 0.46, 0.1).at(2.0, 0.86, 0).paint("brass")
    m.box(0.8, 0.05, 0.06).at(2.0, 1.3, 0).tilt(z=6).paint("brass")
    for x, y in ((1.65, 1.06), (2.36, 0.98)):
        m.cylinder(0.16, 0.05, 8).at(x, y, 0).paint("brass")
    m.box(0.22, 0.07, 0.1).at(1.65, 1.1, 0).paint("fishSilver")


@bluff("edge-post", 2)
def edge_post(m, v):
    """A post at the brink with a pennant on it, so that nobody misses the brink."""
    m.box(0.12, 1.1, 0.12).tilt(z=4 if v else -4).paint("post")
    m.loft([[(0.05, 1.05, 0.02), (0.05, 0.75, 0.02), (0.62, 0.9, 0.1)], [(0.05, 1.05, -0.02), (0.05, 0.75, -0.02), (0.62, 0.9, 0.06)]]).paint("canvasRed" if v else "sunGold").use("leaves")


@bluff("wind-grass", 3)
def wind_grass(m, v):
    """Long grass laid over by the wind."""
    for i in range((9, 6, 12)[v]):
        a = i * 2.4
        r = 0.11 * math.sqrt(i) * 1.5
        high = m.between(0.35, 0.7)
        x, z = r * math.cos(a), r * math.sin(a)
        rod_of(m, (x, -0.02, z), (x + high * 0.55, high, z - 0.05), 0.045, m.pick(("bluffGrassSun", "bluffGrass", "wallYellow")), "leaves", 0.03, 3)


@bluff("kite-reeds")
def reed_bundle(m, v):
    """Reeds from Mistmere Fen, the only thing light enough to hold a kite open."""
    for i in range(11):
        a = i * 2.4
        r = 0.07 * math.sqrt(i)
        m.box(0.05, m.between(1.3, 1.7), 0.05).at(r * math.cos(a), 0, r * math.sin(a)).tilt(x=m.between(-4, 4), z=m.between(-4, 4)).paint("reedStem" if i % 3 else "woodPale")
        if i % 4 == 0:
            m.ball(0.05, 1).at(r * math.cos(a), 1.5, r * math.sin(a)).paint("reedGlow").use("glow")
    m.lathe([(0.28, 0.5), (0.28, 0.6)], 8).paint("canvasRed")


@bluff("wash-basket", 2)
def wash_basket(m, v):
    m.lathe([(0.34, 0), (0.46, 0.36), (0.48, 0.42)], 9).scale(1.2, 1, 0.9).paint("rope")
    for i, colour in enumerate(("paintWhite", "coralPink", "paintBlue", "clothMustard") if v == 0 else ("paintWhite", "paintWhite", "canvasRed", "poolTurquoise")):
        a = i * 1.7
        m.ball(0.22, 1).scale(1.2, 0.6, 1).at(0.18 * math.cos(a), 0.3, 0.14 * math.sin(a)).paint(colour)


@bluff("lost-string")
def lost_string(m, v):
    """A string that goes up, and up, and into nothing. It is taut."""
    m.cylinder(0.24, 0.3, 8).paint("crateDark")
    m.cylinder(0.3, 0.06, 8).at(0, 0.28, 0).paint("woodPale")
    points = [(0, 0.3, 0), (-0.6, 2.6, -0.4), (-1.5, 5.2, -1.0), (-2.7, 8.0, -1.9)]
    for a, b in zip(points, points[1:]):
        rod_of(m, a, b, 0.036, "paintWhite", "leaves", sides=3)


# --- What somebody fishes with ------------------------------------------------------------------


@model("angler-kite", "bobbers", variants=2, sits="air")
def angler_kite(m, v):
    """The kite a bait hangs from, its middle at the origin, facing +z: the lent one of patched cloth, and one's own."""
    a, b, c = (("canvas", "canvasRed", "canvasBlue"), ("poolTurquoise", "sunGold", "coralMagenta"))[v]
    points = ((0, 0.62), (0.52, 0.12), (0, -0.56), (-0.52, 0.12))
    for i in range(4):
        p, q = points[i], points[(i + 1) % 4]
        m.loft([[(0, 0.12, 0.09), (p[0], p[1], 0), (q[0], q[1], 0)], [(0, 0.12, 0.04), (p[0], p[1], -0.04), (q[0], q[1], -0.04)]]).paint((a, b, a, b)[i])
    m.box(0.07, 1.2, 0.05).at(0, -0.57, -0.05).paint("reedStem")
    m.box(1.06, 0.07, 0.05).at(0, 0.09, -0.05).paint("reedStem")
    if v == 0:
        m.box(0.18, 0.16, 0.03).at(0.2, 0.16, 0.075).tilt(z=12).paint(c)
    else:
        for x in (-0.16, 0.16):
            m.box(0.12, 0.12, 0.03).at(x, 0.16, 0.085).paint("eye")
        m.box(0.3, 0.07, 0.03).at(0, -0.02, 0.085).paint(c)


@model("angler-kite-bow", "bobbers", variants=2, sits="air")
def angler_kite_bow(m, v):
    """One bow of its tail."""
    for side in (-1, 1):
        m.loft([[(0, -0.03, 0.02), (side * 0.15, 0.09, 0.02), (side * 0.15, -0.09, 0.02)], [(0, -0.03, -0.02), (side * 0.15, 0.09, -0.02), (side * 0.15, -0.09, -0.02)]]).paint(
            ("canvasRed" if side > 0 else "canvas") if v == 0 else ("sunGold" if side > 0 else "coralMagenta")
        )
