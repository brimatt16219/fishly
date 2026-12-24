"""
The kit of old stone (task 5.65.1): 25 pieces that stack and stand edge to
edge. Everything keeps to one measure: a course is 0.7 m high, a wall 0.8 m
thick, and lengths are whole metres; a wall is 4 m long and three courses
high, a pillar 3.5 m and so is a jamb, and a lintel or an arch goes on top
of either. What is laid on something stands at the height of its top.

Version 0 is whole; the later ones are worn, mossed or broken. In its own
colours the stone is grey; dyed `rust`, `chalk` or `drowned` it is another
quarry's.
"""

import math

from kit import model
from kit_growth import blade, polar

GROUP = "kit-ruins"
COURSE = 0.7
THICK = 0.8


def piece(name, variants=3, sits="ground"):
    return model("ruin-" + name, GROUP, variants=variants, sits=sits)


def block(m, w, h, d, x=0.0, y=0.0, z=0.0, turn=0, colour="ruinStone", top="ruinTop", edge=0.07):
    """One stone: its upper edges are cut back, and what lies open to the sky is paler."""
    cut = min(edge, h * 0.4)
    ring = lambda k, at: [(-w / 2 + k, at, -d / 2 + k), (w / 2 - k, at, -d / 2 + k), (w / 2 - k, at, d / 2 - k), (-w / 2 + k, at, d / 2 - k)]
    with m.group() as one:
        m.loft([ring(0, 0), ring(0, h - cut)]).paint(colour)
        m.loft([ring(0.0, h - cut), ring(cut, h)]).paint(top)
    return one.turn(turn).at(x, y, z)


def moss(m, x, y, z, w, d, high=0.16, colour="ruinMossTop", over=0.0):
    """A cushion that lies on top of a stone, and hangs down its +z side by `over` metres."""
    ring = lambda k, at, u: [(x + w / 2 * k * c, at, z + d / 2 * k * s) for c, s in ((-1, -0.7), (-0.2, -1), (0.8, -0.8), (1, 0.4), (0.3, 1), (-0.8, 0.9))]
    m.loft([ring(1.0, y - 0.03, 0), ring(0.92, y + high * 0.6, 0), ring(0.5, y + high, 0)]).paint(colour)
    if over:
        for i in range(3):
            u = x + (i - 1) * w * 0.26
            long = over * (1.0, 0.6, 0.85)[i]
            m.loft([[(u - 0.13, y + 0.02, z + d / 2), (u + 0.13, y + 0.02, z + d / 2), (u, y + 0.02, z + d / 2 + 0.1)], [(u, y - long, z + d / 2 + 0.02)] * 3]).paint("ruinMoss")


def layer(m, y, long, seed, worn=0.0, thick=THICK, skip=()):
    """One course of a wall along x, its joints shifted by the course below's."""
    cuts = [0.0] + ([long * 0.3, long * 0.72] if seed % 2 else [long * 0.5]) + [long]
    for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
        if i in skip:
            continue
        push = m.between(-worn, worn)
        block(m, b - a - 0.03, COURSE, thick, -long / 2 + (a + b) / 2, y, push, colour="ruinDark" if (i + seed) % 3 == 1 else "ruinStone")


@piece("block")
def one_block(m, v):
    block(m, 1.0, COURSE, THICK)
    if v == 1:
        moss(m, 0.1, COURSE, 0, 0.8, 0.7, over=0.35)
    if v == 2:
        block(m, 0.5, 0.3, 0.45, 0.62, 0, 0.5, 30, "ruinDark")
    m.stands(1.0, THICK)


@piece("long-block")
def long_block(m, v):
    block(m, 2.0, COURSE, THICK)
    # A groove along its face, with three drops cut in it: the builders' mark.
    m.box(1.7, 0.08, 0.04).at(0, 0.44, THICK / 2).paint("ruinDark")
    for i in range(3):
        m.box(0.12, 0.2, 0.04).at(-0.5 + i * 0.5, 0.16, THICK / 2).paint("ruinDark")
    if v == 1:
        moss(m, -0.4, COURSE, 0, 1.0, 0.72, over=0.4)
    if v == 2:
        moss(m, 0.6, COURSE, 0.05, 0.6, 0.6, 0.12, "ruinMoss")
        block(m, 0.42, 0.26, 0.4, 1.0, 0, 0.6, 40, "ruinDark")
    m.stands(2.0, THICK)


@piece("slab")
def slab(m, v):
    """A floor stone 2 m square, a hand's breadth thick, to walk on."""
    if v < 2:
        block(m, 1.98, 0.12, 1.98, edge=0.05)
        if v:
            moss(m, -0.6, 0.1, 0.62, 0.8, 0.6, 0.08, "ruinMoss")
    else:
        # In three, with a gap that something grows in.
        block(m, 1.1, 0.12, 1.98, -0.42, 0, 0, edge=0.05)
        block(m, 0.72, 0.12, 1.0, 0.6, -0.02, -0.46, 4, edge=0.05)
        block(m, 0.68, 0.12, 0.78, 0.6, 0.0, 0.56, -7, "ruinDark", edge=0.05)
        for i in range(3):
            x, _, z = polar(0.16, i / 3)
            blade(m, [(0.2, 0, 0.1), (0.2 + x, 0.26, 0.1 + z)], (0.05, 0), "ruinMossTop", 0.6)
    m.stands()


@piece("paving")
def paving(m, v):
    """A stretch of floor 4 m square out of nine stones, more of them missing in each version."""
    gone = ((), (2, 6), (0, 2, 5, 7))[v]
    for i in range(9):
        x, z = (i % 3 - 1) * 1.33, (i // 3 - 1) * 1.33
        if i in gone:
            if i % 2 == 0:
                moss(m, x, 0.02, z, 1.0, 0.9, 0.07, "ruinMoss")
            continue
        block(m, 1.27, 0.12, 1.27, x, 0 if v == 0 else -m.between(0, 0.05), z, 0 if v == 0 else m.between(-3, 3), colour="ruinDark" if i % 4 == 1 else "ruinStone", top="ruinStone" if i % 4 == 1 else "ruinTop", edge=0.05)
    m.stands()


@piece("sign", 6)
def sign(m, v):
    """A floor stone with a sign let into it: drizzle, downpour, steam, dew, dry, and a sixth that was never explained."""
    block(m, 1.98, 0.12, 1.98, edge=0.05)
    m.cylinder(0.82, 0.03, 10).at(0, 0.11, 0).paint("ruinDark")
    cut = lambda x, z, w, d, turn=0: m.box(w, 0.03, d).turn(turn).at(x, 0.13, z).paint("poolTurquoise")
    drop = lambda x, z, s: m.cylinder(s, 0.03, 5).at(x, 0.13, z).paint("poolTurquoise")
    if v == 0:
        for x, z in ((-0.4, -0.25), (0.05, -0.45), (0.42, -0.1), (-0.15, 0.1), (0.2, 0.42), (-0.4, 0.4)):
            drop(x, z, 0.09)
    elif v == 1:
        for i in range(4):
            cut(-0.42 + i * 0.28, 0.02 * i, 0.12, (0.7, 1.1, 1.2, 0.8)[i], 12)
    elif v == 2:
        for i in range(3):
            for k in range(3):
                cut(-0.4 + k * 0.4, -0.38 + i * 0.38, 0.42, 0.11, 28 if k % 2 else -28)
    elif v == 3:
        for i in range(6):
            x, _, z = polar(0.5, i / 6)
            drop(x, z, 0.12)
        drop(0, 0, 0.2)
    elif v == 4:
        # Dry: an empty ring.
        m.cylinder(0.5, 0.03, 10).at(0, 0.13, 0).paint("ruinTop")
        m.cylinder(0.34, 0.03, 10).at(0, 0.145, 0).paint("ruinDark")
    else:
        # A paw.
        drop(0, 0.2, 0.26)
        for x, z in ((-0.36, -0.08), (-0.13, -0.32), (0.15, -0.32), (0.37, -0.08)):
            drop(x, z, 0.12)
    m.stands()


def flight(m, wide, v, joints):
    for k in range(3):
        deep = 1.35 - 0.45 * k
        cut = [-wide / 2 + wide * j / joints for j in range(joints + 1)]
        for j, (a, b) in enumerate(zip(cut, cut[1:])):
            broken = v == 1 and (j + k * 2) % (joints + 1) == 1
            block(m, b - a - 0.02, 0.35 if not broken else 0.22, deep - (0.12 if broken else 0), (a + b) / 2, 0.35 * k, -0.675 + deep / 2 - (0.06 if broken else 0), colour="ruinDark" if (j + k) % 3 == 1 else "ruinStone", edge=0.05)
    if v == 1:
        moss(m, -wide * 0.3, 0.35, 0.45, 0.8, 0.4, 0.08, "ruinMoss", 0.2)
        moss(m, wide * 0.28, 1.05, -0.45, 0.9, 0.4, 0.08)


@piece("steps", 2)
def steps(m, v):
    """Three steps 3 m wide that go up 1.05 m over 1.35 m, from +z to -z: a course and a half. To be walked on."""
    flight(m, 3.0, v, 2)


@piece("steps-wide", 2)
def steps_wide(m, v):
    """The same, 6 m wide."""
    flight(m, 6.0, v, 3)


@piece("steps-corner", 1)
def steps_corner(m, v):
    """What joins two flights round a corner, their fronts to +z and to +x."""
    for k in range(3):
        side = 1.35 - 0.45 * k
        block(m, side, 0.35, side, -0.675 + side / 2, 0.35 * k, -0.675 + side / 2, colour="ruinDark" if k == 1 else "ruinStone", edge=0.05)


@piece("wall")
def wall(m, v):
    """4 m of wall, three courses high."""
    for k in range(3):
        layer(m, k * COURSE, 4.0, k + v, 0.02 if v == 0 else 0.05, skip=((1,) if v == 2 and k == 2 else ()))
    if v:
        moss(m, -1.0, 3 * COURSE, 0, 1.5, 0.8, 0.18, over=0.8)
        moss(m, 1.3, (3 if v == 1 else 2) * COURSE, 0.05, 1.0, 0.7, 0.14, "ruinMoss", 0.5)
    m.stands(4.0, THICK)


@piece("low-wall")
def low_wall(m, v):
    """4 m of the lowest course, to look over and to sit on."""
    layer(m, 0, 4.0, v, 0.03, skip=((2,) if v == 2 else ()))
    if v == 1:
        moss(m, 0.7, COURSE, 0, 1.6, 0.76, over=0.4)
    if v == 2:
        block(m, 0.6, 0.4, 0.5, 1.4, 0, 0.35, 25)
        moss(m, -1.2, COURSE, 0, 0.9, 0.7, 0.14, "ruinMoss", 0.3)
    m.stands(4.0, THICK)


@piece("wall-end", 2)
def wall_end(m, v):
    """Where a wall gives out: whole at -x, three courses, then two, then one. 3 m."""
    for k in range(3):
        long = 3.0 - k
        at = -1.5 + long / 2
        block(m, long - 0.03, COURSE, THICK, at, k * COURSE, m.between(-0.04, 0.04), m.between(-1.5, 1.5) if k else 0, colour="ruinDark" if k == 1 else "ruinStone")
    if v:
        moss(m, 1.0, COURSE, 0, 0.8, 0.7, over=0.35)
        moss(m, -1.0, 3 * COURSE, 0, 0.8, 0.7, 0.16, "ruinMoss", 0.6)
        block(m, 0.5, 0.36, 0.42, 1.9, 0, 0.3, 35, "ruinDark")
    m.stands(3.0, THICK)


@piece("wall-corner", 2)
def wall_corner(m, v):
    """A square pier three courses high, a little wider than a wall, that walls come up to from any side."""
    for k in range(3):
        block(m, 1.0, COURSE, 1.0, 0, k * COURSE, 0, (k * 3 - 3) * v, colour="ruinDark" if k == 1 else "ruinStone")
    block(m, 1.16, 0.22, 1.16, 0, 3 * COURSE, 0)
    if v:
        moss(m, 0, 3 * COURSE + 0.22, 0, 0.9, 0.9, over=0.7)
    m.stands(1.0)


@piece("wall-hole", 2)
def wall_hole(m, v):
    """4 m of wall with a round window in it, large enough to look through and too high to climb through."""
    layer(m, 0, 4.0, 1)
    for side in (-1, 1):
        block(m, 1.25, COURSE * 2, THICK, side * 1.37, COURSE, 0)
    block(m, 4.0, 0.3, THICK + 0.1, 0, COURSE * 3, 0)
    ring = lambda r, z: [(r * math.cos(i / 10 * math.tau), 1.4 + r * math.sin(i / 10 * math.tau), z) for i in range(10)]
    for i in range(10):
        a, b = i / 10, (i + 1) / 10
        corner = lambda r, t: (r * math.cos(t * math.tau), 1.4 + r * math.sin(t * math.tau))
        points = [corner(0.52, a), corner(0.76, a), corner(0.76, b), corner(0.52, b)]
        m.loft([[(x, y, -THICK / 2 - 0.05) for x, y in points], [(x, y, THICK / 2 + 0.05) for x, y in points]]).paint("ruinTop" if i % 2 else "ruinStone")
    if v:
        moss(m, -1.0, COURSE * 3 + 0.3, 0, 1.4, 0.8, over=0.9)
        moss(m, 0.1, 0.92, 0, 0.6, 0.7, 0.1, "ruinMoss", 0.4)
    m.stands(4.0, THICK)


def shaft(m, y0, y1, r=0.46):
    """A pillar's shaft in drums, eight-sided."""
    count = max(1, round((y1 - y0) / 0.9))
    for i in range(count):
        a, b = y0 + (y1 - y0) * i / count, y0 + (y1 - y0) * (i + 1) / count
        m.lathe([(r, a + 0.03), (r * 1.03, (a + b) / 2), (r, b)], 8).paint("ruinStone" if i % 2 == 0 else "ruinDark")


@piece("pillar")
def pillar(m, v):
    """3.5 m from the ground to where a lintel lies."""
    block(m, 1.3, 0.3, 1.3)
    m.lathe([(0.62, 0.3), (0.5, 0.5)], 8).paint("ruinTop")
    shaft(m, 0.5, 2.9)
    m.lathe([(0.48, 2.9), (0.7, 3.2)], 8).paint("ruinTop")
    block(m, 1.36, 0.3, 1.36, 0, 3.2, 0)
    if v:
        moss(m, 0.1, 3.5, 0.1, 1.1, 1.1, over=0.7)
        moss(m, -0.4, 0.3, 0.45, 0.7, 0.5, 0.12, "ruinMoss")
    if v == 2:
        # A creeper that has gone round it once and a half.
        for i in range(7):
            a, b = i * 0.21, (i + 1) * 0.21
            x0, _, z0 = polar(0.5, a)
            x1, _, z1 = polar(0.5, b)
            blade(m, [(x0, 0.4 + i * 0.36, z0), (x1 * 1.12, 0.62 + i * 0.36, z1 * 1.12), (x1, 0.86 + i * 0.36, z1)], (0.05, 0.2, 0.0), "ruinMossTop" if i % 2 else "ruinMoss", 0.3)
    m.stands(1.15)


@piece("pillar-broken")
def pillar_broken(m, v):
    high = (2.5, 1.7, 0.95)[v]
    block(m, 1.3, 0.3, 1.3)
    m.lathe([(0.62, 0.3), (0.5, 0.5)], 8).paint("ruinTop")
    if high > 1.2:
        shaft(m, 0.5, high - 0.4)
    # The break: a slope.
    ring = lambda f: [(0.47 * math.cos((i + 0.5) / 8 * math.tau), f(math.cos((i + 0.5) / 8 * math.tau)), 0.47 * math.sin((i + 0.5) / 8 * math.tau)) for i in range(8)]
    foot = max(0.5, high - 0.4)
    m.loft([ring(lambda c: foot), ring(lambda c: high - 0.18 + 0.3 * c)]).paint("ruinStone")
    if v:
        moss(m, 0, 0.3, 0.52, 0.9, 0.4, 0.12, "ruinMoss", 0.2)
    m.stands(1.15)


@piece("pillar-fallen", 2)
def pillar_fallen(m, v):
    """A shaft on its side in the drums it was made of, 3.4 m of it along x, its head at +x."""
    for i in range(3):
        long = 0.95
        x = -1.55 + i * 1.02
        with m.group() as drum:
            m.lathe([(0.48, 0), (0.5, long / 2), (0.48, long)], 8).tilt(z=-90).paint("ruinStone" if i % 2 == 0 else "ruinDark")
        drum.turn((-6, 4, 14)[i] * (1 + v)).at(x - 0.1, 0.44, (0.05, 0, 0.12)[i])
    with m.group() as head:
        m.lathe([(0.48, 0), (0.7, 0.3)], 8).paint("ruinTop")
        block(m, 1.3, 0.3, 1.3, 0, 0.3, 0)
    head.tilt(z=-74).at(1.6, 0.6, 0.1)
    moss(m, -0.9, 0.9, 0, 1.0, 0.7, 0.14, over=0.4)
    if v:
        moss(m, 0.6, 0.9, 0.1, 0.8, 0.6, 0.12, "ruinMoss", 0.3)
    m.stands(3.6, 1.1)


@piece("lintel", 2)
def lintel(m, v):
    """A beam 4 m long, to lie on two pillars or jambs whose middles are 3 m apart. Its foot is y = 0."""
    block(m, 4.0, 0.62, 0.96)
    for i in range(5):
        m.box(0.14, 0.3, 0.05).at(-1.2 + i * 0.6, 0.12, 0.48).paint("poolTurquoise" if i == 2 else "ruinDark")
    if v:
        moss(m, -0.9, 0.62, 0, 1.6, 0.9, 0.2, over=0.7)
        moss(m, 1.2, 0.62, 0.05, 0.9, 0.7, 0.14, "ruinMoss", 0.45)
    m.stands()


@piece("jamb", 2)
def jamb(m, v):
    """The side of a door, 3.5 m high and 1 m wide, a groove of drops down its face. Two, and a lintel, are a door 2 m wide."""
    block(m, 1.14, 0.35, 0.96)
    block(m, 1.0, 1.5, THICK, 0, 0.35, 0)
    block(m, 1.0, 1.35, THICK, 0, 1.85, 0, colour="ruinDark")
    block(m, 1.14, 0.3, 0.96, 0, 3.2, 0)
    for i in range(5):
        m.box(0.14, 0.24, 0.05).at(0, 0.6 + i * 0.5, THICK / 2).paint("ruinTop")
    if v:
        moss(m, 0, 0.35, 0.3, 0.9, 0.4, 0.12, "ruinMoss", 0.2)
        moss(m, 0.1, 3.5, 0, 0.8, 0.8, 0.12, over=0.9)
    m.stands(1.0, THICK)


@piece("arch", 2, sits="free")
def arch(m, v):
    """A half circle of nine stones over 3 m, from pillar to pillar. It stands on their tops, at 3.5 m."""
    count = 9
    for i in range(count):
        if v and i == 5:
            continue
        a, b = i / count * math.pi, (i + 1) / count * math.pi
        inner, outer = 1.1, 1.82
        points = [(r * math.cos(t), r * math.sin(t)) for r, t in ((inner, a + 0.02), (outer, a + 0.02), (outer, b - 0.02), (inner, b - 0.02))]
        z = THICK / 2 + (0.08 if i == 4 else 0)
        m.loft([[(x, y, -z) for x, y in points], [(x, y, z) for x, y in points]]).paint(("ruinStone", "ruinTop", "ruinDark")[i % 3] if i != 4 else "ruinTop")
    if v:
        moss(m, 0.0, 1.8, 0, 1.0, 0.8, 0.16, over=0.6)
    m.stands()


@piece("post")
def post(m, v):
    """A tall stone carved with drops that stands before a harbour or at the head of a way."""
    tall = 3.3
    m.loft([[(x * k, y, z * k) for x, z in ((-0.55, -0.4), (0.55, -0.4), (0.55, 0.4), (-0.55, 0.4))] for y, k in ((0, 1.1), (0.3, 1.0), (tall - 0.4, 0.78), (tall, 0.5))]).paint("ruinStone")
    for i, (y, s) in enumerate(((2.35, 0.26), (1.55, 0.3), (0.72, 0.34))):
        # A drop: a point over a round.
        z = 0.4 * (1.0 - 0.24 * y / tall) + 0.0
        outline = [(0, 1.25), (0.62, 0.2), (0.5, -0.45), (0, -0.7), (-0.5, -0.45), (-0.62, 0.2)]
        m.loft([[(x * s, y + u * s, z - 0.05) for x, u in outline], [(x * s, y + u * s, z + 0.06) for x, u in outline]]).paint("poolTurquoise" if i == 0 else "ruinTop")
    if v:
        moss(m, 0, 0.1, 0.4, 1.0, 0.5, 0.2, "ruinMoss")
        moss(m, 0, tall - 0.06, 0, 0.6, 0.5, 0.14, over=0.6)
    if v == 2:
        block(m, 0.7, 0.4, 0.5, 0.9, 0, 0.2, 20, "ruinDark")
    m.stands(1.15, 0.85)


@piece("face", 2)
def face(m, v):
    """A great stone face, 2 m wide, cheeks blown out. The first sleeps; the mouth of the second is a spout, 0.8 m up."""
    block(m, 2.2, 0.35, 1.3)
    m.loft([[(x, y, z * k) for x, y in ((-0.95, 0.35), (0.95, 0.35), (1.08, 1.3), (0.8, 2.2), (-0.8, 2.2), (-1.08, 1.3))] for z, k in ((-0.45, 1), (0.36, 1))]).paint("ruinStone")
    for side in (-1, 1):
        m.ball(0.36).scale(1.1, 1.0, 0.7).at(side * 0.55, 0.62, 0.34).paint("ruinTop")
        if v == 0:
            m.box(0.5, 0.1, 0.12).at(side * 0.45, 1.42, 0.36).tilt(z=side * 8).paint("ruinDark")
        else:
            m.box(0.42, 0.34, 0.12).at(side * 0.45, 1.36, 0.34).paint("ruinDark")
            m.box(0.18, 0.18, 0.14).at(side * 0.42, 1.4, 0.36).paint("poolTurquoise")
        m.box(0.66, 0.14, 0.24).at(side * 0.46, 1.74, 0.36).tilt(z=side * (-6 if v == 0 else 10)).paint("ruinTop")
    m.loft([[(-0.12, 1.6, 0.34), (0.12, 1.6, 0.34), (0, 1.6, 0.44)], [(-0.24, 1.08, 0.34), (0.24, 1.08, 0.34), (0, 1.08, 0.66)]]).paint("ruinTop")
    if v == 0:
        m.box(0.6, 0.09, 0.14).at(0, 0.74, 0.38).paint("ruinDark")
    else:
        m.cylinder(0.27, 0.32, 8).tilt(x=90).at(0, 0.8, 0.34).paint("ruinTop")
        m.cylinder(0.18, 0.34, 8).tilt(x=90).at(0, 0.8, 0.34).paint("ruinDark")
    moss(m, 0.1, 2.2, -0.05, 1.5, 0.8, 0.24, over=0.35)
    m.stands(2.2, 1.1)


@piece("basin", 2)
def basin(m, v):
    """A round bowl 2.2 m across on a foot, dry or full."""
    m.lathe([(0.7, 0), (0.5, 0.18), (0.6, 0.34)], 8).paint("ruinDark")
    m.lathe([(0.55, 0.3), (1.08, 0.62), (1.1, 0.86)], 10).paint("ruinStone")
    ring = [(1.1, 0.8), (1.16, 0.9), (0.94, 0.94), (0.88, 0.8)]
    m.lathe(ring, 10).paint("ruinTop")
    m.cylinder(0.92, 0.03, 10).at(0, 0.9 if v else 0.88, 0).paint("poolTurquoise" if v else "ruinDark")
    if v:
        m.cylinder(0.5, 0.03, 8).at(0.1, 0.92, 0.05).paint("poolMint")
        moss(m, -0.8, 0.9, 0.55, 0.6, 0.5, 0.1, over=0.4)
    m.stands(2.1)


@piece("spout", 2, sits="wall")
def spout(m, v):
    """A stone gutter that sticks out of a wall, 1.6 m up, for water to leave by."""
    block(m, 0.8, 0.8, 0.24, 0, 1.3, 0.06)
    m.box(0.5, 0.16, 1.0).at(0, 1.5, 0.5).paint("ruinStone")
    for side in (-1, 1):
        m.box(0.12, 0.3, 1.0).at(side * 0.2, 1.52, 0.5).paint("ruinTop")
    m.box(0.28, 0.05, 1.02).at(0, 1.66, 0.5).paint("poolTurquoise" if v else "ruinDark")
    if v:
        moss(m, 0, 2.1, 0.1, 0.8, 0.3, 0.12, over=0.4)
    m.stands()


@piece("rubble")
def rubble(m, v):
    count, size, wide = ((4, 0.42, 0.55), (7, 0.55, 1.0), (10, 0.75, 1.6))[v]
    for i in range(count):
        x, _, z = polar(wide * (0 if i == 0 else m.between(0.5, 1.0)), i * 0.38)
        s = size * (1.2 if i == 0 else m.between(0.5, 0.95))
        block(m, s * 1.3, s * 0.75, s, x, -0.03, z, m.between(0, 180), "ruinDark" if i % 3 == 1 else "ruinStone")
    moss(m, 0.05, size * 0.86, 0, size * 1.2, size * 0.8, 0.1)
    m.stands(*((0,), (1.6,), (2.8,))[v])


@piece("moss", sits="free")
def moss_on_top(m, v):
    """What lies on top of any other piece, 0.8, 1.7 or 3 m long, and hangs over its +z side. Put it at the height of the top."""
    long = (0.8, 1.7, 3.0)[v]
    for i in range(1 + v):
        x = (i - v / 2) * long / (1 + v)
        moss(m, x, 0, 0.02 * i, long / (1 + v) * 1.25, 0.8, 0.16 + 0.04 * (i % 2), "ruinMossTop" if i % 2 == 0 else "ruinMoss", 0.35 + 0.25 * (i % 2))
    m.stands()
