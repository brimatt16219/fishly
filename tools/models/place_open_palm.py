"""
The Open Palm (task 4.2): a giant's stone hand lying open on the sea. Its
outlines are in packages/content/src/places/openPalm.json and where everything
stands is in openPalm.ts beside it. The fingers are models of their own, a
length for each joint, which the page puts together and closes at dusk
(apps/client/src/isles/Hand.ts).
"""

import math

from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes

_SHAPE = shapes("openPalm")
GROUP = "islet-open-palm"
TOP, WATER = 0.72, 0.77
HALF = math.sqrt(0.5)
# Each length of a finger, from its joint to the next, and how thick it is at either end.
LENGTHS = ((3.4, 0.98, 0.9), (3.0, 0.9, 0.82), (2.4, 0.82, 0.62))


def palm(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def hand(u, w):
    """A spot by the hand's own directions, across it and towards its fingers, in the place's."""
    return (HALF * (u - w), -HALF * (u + w))


def patch(m, spots, low, high, spread=0.1):
    return m.land([hand(u, w) for u, w in spots], high, low, spread)


def oval(u, w, across, along, count=12):
    return [(u + across * px, w + along * pz) for px, pz in ring(1, count, 0.2)]


@palm("isle-open-palm", sits="water")
def isle_open_palm(m, v):
    edge = m.uneven(outline(_SHAPE["land"]["palm"]), 2.4, 0.08)
    m.land(grow(edge, 0.5), 0.05, -1.7, 1.0).paint("rock")
    m.land(grow(edge, 0.12), TOP - 0.16, 0.0, 0.42).paint("rockLight")
    m.land(edge, TOP, TOP - 0.2, 0.12).paint("rockLight")
    # The wrist goes under towards the first camera, with a bracelet on it.
    slab = lambda w, half, y, deep: [
        (*hand(-half, w), y) , (*hand(half, w), y), (*hand(half * 1.05, w), y - deep), (*hand(-half * 1.05, w), y - deep)
    ]
    turned = lambda corners: [(x, y, z) for x, z, y in corners]
    m.loft([turned(slab(-8.6, 3.9, TOP - 0.03, 1.4)), turned(slab(-11.4, 3.7, 0.32, 1.5)), turned(slab(-14.6, 3.8, -2.2, 1.5))]).paint(
        "rockLight"
    )
    m.loft([turned(slab(-10.5, 4.05, 0.72, 1.6)), turned(slab(-11.5, 4.0, 0.5, 1.6))]).paint("bronze")
    m.loft([turned(slab(-10.85, 4.12, 0.72, 1.4)), turned(slab(-11.15, 4.1, 0.66, 1.4))]).paint("sunGold")
    # The pads of the hand, a step up each: the heel, the thumb's, and one below each finger.
    for u, w, across, along, high in (
        (4.7, -2.9, 2.2, 3.0, 0.14), (-4.6, -3.2, 1.9, 3.1, 0.12), (-5.0, 4.9, 1.2, 1.0, 0.12),
        (-1.9, 5.8, 1.35, 1.05, 0.14), (1.7, 5.9, 1.35, 1.05, 0.14), (4.7, 5.0, 1.3, 1.1, 0.13),
    ):
        patch(m, m.uneven(oval(u, w, across, along), 9, 0.08), TOP - 0.1, TOP + high, 0.3).paint("rock")
        patch(m, m.uneven(oval(u, w, across * 0.72, along * 0.72), 9, 0.06), TOP, TOP + high + 0.02, 0.12).paint("rockLight")
    # The hollow: a worn lip round clear water, and the bed in bands under the page's glints.
    hollow = outline(_SHAPE["hollow"])
    wide, count = grow(hollow, 0.5), len(hollow)
    for i in range(count):
        a, b, c, d = hollow[i], hollow[(i + 1) % count], wide[(i + 1) % count], wide[i]
        m.loft(
            [
                [(a[0], 0.5, a[1]), (b[0], 0.5, b[1]), (c[0], 0.5, c[1]), (d[0], 0.5, d[1])],
                [(a[0], 0.88, a[1]), (b[0], 0.88, b[1]), (c[0], 0.86, c[1]), (d[0], 0.86, d[1])],
            ]
        ).paint("ivoryCool" if i % 2 else "ivoryDark")
    for by, y, colour in ((0.0, 0.73, "poolFilm"), (-0.55, 0.738, "poolMint"), (-1.2, 0.746, "poolTurquoise"), (-2.0, 0.754, "poolDeep")):
        m.land(grow(hollow, by) if by else hollow, y, 0.4, 0.02).paint(colour)
    # Moss in the three lines, and what glows in it after dark. The life line runs round the
    # thumb's pad and off the edge of the wrist.
    for line, wide in (
        (((-6.9, 3.4), (-4.4, 4.05), (-1.6, 4.75), (1.4, 4.7), (3.5, 4.0)), 0.3),
        (((-6.6, -0.4), (-5.2, -0.1), (-4.3, 0.3)), 0.26),
        (((6.4, 2.0), (4.7, 2.2), (3.9, 0.4), (2.7, -2.2), (1.9, -4.4), (1.3, -6.6), (0.9, -9.0)), 0.34),
    ):
        for (u0, w0), (u1, w1) in zip(line, line[1:]):
            long = math.hypot(u1 - u0, w1 - w0)
            nu, nw = -(w1 - w0) / long * wide, (u1 - u0) / long * wide
            patch(m, [(u0 + nu, w0 + nw), (u1 + nu, w1 + nw), (u1 - nu, w1 - nw), (u0 - nu, w0 - nw)], TOP - 0.05, TOP + 0.05, 0.08).paint(
                "leaves"
            )
            pieces = max(2, round(long / 0.8))
            for k in range(pieces):
                t = (k + 0.5) / pieces
                x, z = hand(u0 + (u1 - u0) * t + m.between(-0.1, 0.1), w0 + (w1 - w0) * t)
                m.pyramid(0.16, 0.16, 0.16).at(x, TOP + 0.04, z).turn(k * 40).paint("reedGlow").use("glow")
    # Lichen, here and there.
    for u, w, size in ((-3.2, -7.4, 0.8), (3.4, -7.0, 0.7), (-6.4, 1.6, 0.6), (6.6, -4.0, 0.6), (-0.6, -4.2, 0.8), (6.2, 4.4, 0.5)):
        patch(m, m.uneven(oval(u, w, size, size * 0.8, 7), 9, 0.1), TOP - 0.1, TOP + 0.03, 0.05).paint("fenMossSun")
    sea_floor(m, edge, 1.8, 5)


def _length(m, line, colour, sides=10):
    """A round length along +z through rings of (z, radius, rise)."""
    rings = [
        [
            (
                r * math.cos((k + 0.5) / sides * math.tau),
                rise + 0.92 * r * math.sin((k + 0.5) / sides * math.tau),
                z,
            )
            for k in range(sides)
        ]
        for z, r, rise in line
    ]
    return m.loft(rings).paint(colour)


@palm("stone-finger", 3, sits="water")
def stone_finger(m, v):
    """One length of a finger, from its joint along +z, its inner side up as an open hand has it."""
    long, near, far = LENGTHS[v]
    # Rounded over the joint, so that nothing opens as it bends.
    _length(m, [(-near * 0.7, near * 0.45, 0), (-near * 0.3, near * 0.9, 0), (0.1, near, 0)], "rock")
    if v < 2:
        _length(m, [(0.1, near, 0), (long * 0.45, near * 0.97, -0.03), (long + 0.05, far, 0)], "rockLight")
    else:
        _length(m, [(0.1, near, 0), (long * 0.5, near * 1.0, 0.02), (long * 0.82, far, 0.03), (long, far * 0.45, 0.02)], "rockLight")
        # The nail, on the outer side: it is seen when the hand has closed.
        m.box(0.95, 0.12, 1.0).at(0, -near * 0.98, long * 0.66).tilt(x=7).paint("ivoryLight")
        m.box(1.05, 0.1, 0.24).at(0, -near * 0.98, long * 0.42).paint("rock")
    # Creases on the inner side, and moss that the weather has put on the outer.
    m.box(near * 1.5, 0.06, 0.12).at(0, near * 0.9, 0.3).paint("rockDark")
    m.box(near * 1.3, 0.06, 0.1).at(0, near * 0.88, 0.58).paint("rockDark")
    for x, z, size in ((0.2, long * 0.35, 0.5), (-0.35, long * 0.62, 0.4)):
        if v == 2 and z > long * 0.5:
            continue
        m.ball(size, 1).scale(1.2, 0.34, 1.3).at(x, -near * 0.98 - size * 0.2, z).paint("leaves" if x > 0 else "fenMoss")
    m.ball(0.42, 1).scale(1.2, 0.3, 1.4).at(0.3, near * 0.8, long * 0.62).paint("fenMossSun")


@palm("stone-ring", sits="water")
def stone_ring(m, v):
    """The ring on the ring finger, round z. Its stone is on the back of the hand, and shows when it has closed."""
    sides = 12
    for i in range(sides):
        a = i / sides * math.tau
        m.box(0.62, 0.2, 0.62).at(1.03 * math.sin(a), 1.0 * math.cos(a) - 0.1, 0).tilt(z=-math.degrees(a)).paint(
            "sunGold" if i % 2 else "brass"
        )
    m.box(0.7, 0.24, 0.7).at(0, -1.26, 0).paint("brass")
    with m.group() as stone:
        m.lathe([(0.3, 0), (0.36, 0.14), (0.2, 0.34), (0.0, 0.4)], 6).paint("sparkAqua").use("flame")
    stone.at(0, -1.22, 0).tilt(x=180)


@palm("moon-moss", 2)
def moon_moss(m, v):
    """A cushion of moss with pale caps on it that light the hollow after dark."""
    for x, z, size in (((0, 0, 0.55), (0.5, 0.25, 0.4), (-0.4, 0.35, 0.36)), ((0, 0, 0.5), (-0.5, -0.1, 0.42)))[v]:
        m.ball(size, 1).scale(1.2, 0.55, 1.15).at(x, -size * 0.3, z).paint("leaves" if size > 0.45 else "fenMoss")
    for x, z, tall, wide in (
        ((0.0, -0.05, 0.62, 0.24), (0.4, 0.2, 0.42, 0.18), (-0.32, 0.25, 0.36, 0.16)),
        ((0.05, 0.05, 0.5, 0.22), (-0.45, -0.1, 0.38, 0.17), (0.3, -0.25, 0.3, 0.13)),
    )[v]:
        m.cylinder(0.05, tall, 5).at(x, 0.1, z).paint("ivoryLight")
        m.lathe([(wide, 0), (wide * 0.9, wide * 0.4), (0, wide * 0.85)], 7).at(x, tall + 0.04, z).paint("reedGlow").use("lamp")
    m.light(0, (0.72, 0.6)[v], 0.1)


@palm("palm-moss", 2)
def palm_moss(m, v):
    """Moss, and a few small flowers with nobody to pick them."""
    for x, z, size in (((0, 0, 0.5), (0.55, 0.2, 0.34)), ((0, 0, 0.4), (-0.45, 0.2, 0.42), (0.2, 0.45, 0.26)))[v]:
        m.ball(size, 1).scale(1.25, 0.5, 1.15).at(x, -size * 0.32, z).paint("grassDark" if size > 0.41 else "leaves")
    for i in range(3 + v):
        x, z = m.between(-0.45, 0.45), m.between(-0.25, 0.4)
        m.box(0.03, 0.26, 0.03).at(x, 0.05, z).paint("leavesLight")
        m.ball(0.07).at(x, 0.27, z).paint(("ivoryLight", "blossom", "coralYellow")[i % 3]).use("leaves")


@palm("palm-seat")
def palm_seat(m, v):
    """A log on two stones, facing the hollow, for whoever means to stay."""
    for x in (-0.65, 0.65):
        m.rock(0.32).at(x, 0, 0).paint("rock")
    m.cylinder(0.24, 1.9, 7).tilt(z=90).at(0.95, 0.36, 0).paint("trunk")
    m.box(1.8, 0.07, 0.36).at(0, 0.55, 0).paint("woodPale")
    m.box(0.6, 0.06, 0.4).at(0.35, 0.6, 0).turn(4).paint("canvasBlue")


@palm("palm-tree")
def palm_tree(m, v):
    """A palm, on the palm. Somebody must have thought it was funny."""
    x, y = 0.0, 0.0
    for i in range(6):
        lean = 6 + i * 4
        m.cylinder(0.2 - i * 0.014, 0.68, 6, top=0.17 - i * 0.014).at(x, y, 0).tilt(z=-lean).paint("trunk" if i % 2 else "plankDark")
        x += 0.64 * math.sin(math.radians(lean))
        y += 0.64 * math.cos(math.radians(lean))
    for i in range(7):
        a = i / 7 * 360 + 12
        with m.group() as frond:
            m.loft([[(-0.08, 0, 0.1), (0.08, 0, 0.1), (0, 0.06, 0.1)], [(-0.3, 0.24, 0.8), (0.3, 0.24, 0.8), (0, 0.34, 0.8)], [(-0.26, -0.02, 1.5), (0.26, -0.02, 1.5), (0, 0.08, 1.5)], [(0, -0.62, 2.0)] * 3]).paint(
                "palmLeaf" if i % 2 else "leaves"
            ).use("leaves")
        frond.at(x, y - 0.05, 0).turn(a)
    for a in (40, 160, 280):
        m.ball(0.14, 1).at(x + 0.16 * math.cos(math.radians(a)), y - 0.34, 0.16 * math.sin(math.radians(a))).paint("door")


@palm("palm-nest")
def palm_nest(m, v):
    """A gull's nest at the root of the little finger, kept warm on principle."""
    m.lathe([(0.5, 0), (0.62, 0.16), (0.56, 0.3), (0.4, 0.3), (0.3, 0.14), (0, 0.12)], 9).paint("thatch")
    for i in range(7):
        a = i * 0.9
        m.box(0.06, 0.06, 0.6).at(0.5 * math.cos(a), 0.16 + (i % 3) * 0.05, 0.5 * math.sin(a)).turn(-math.degrees(a) + 20).paint("trunk")
    for x, z in ((-0.12, 0.05), (0.12, 0.1), (0.02, -0.14)):
        m.ball(0.11, 1).scale(1, 1.25, 1).at(x, 0.12, z).paint("ivoryCool")
