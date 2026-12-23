"""
Glasswrack (task 4.12): black sand where lightning has struck for as long as
anybody remembers, and left trees of green glass standing in it. A glassblower
lives there under an upturned boat, with a kiln.

Its outlines are in packages/content/src/places/glasswrack.json and where
everything stands is in glasswrack.ts beside it.
"""

import math

from mathutils import Vector

from kit import grow, model
from near_kit import outline, ring, sea_floor, shapes

_SHAPE = shapes("glasswrack")
GROUP = "islet-glasswrack"
SAND = 0.5
# The lip of the bowl and the water in it, over the sand it stands on.
LIP, WATER = 0.44, 0.3
BOWL = _SHAPE["bowl"]


def glass(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def tube(m, a, b, thick, thin, colour, sides=4, slot="solid"):
    """A length of glass from one point to another, square across and a little twisted."""
    a, b = Vector(a), Vector(b)
    along = (b - a).normalized()
    aside = along.cross(Vector((0.3, 0.2, 0.93))).normalized()
    over = along.cross(aside)
    spin = m.between(0, 1.5)

    def across(middle, radius):
        return [
            tuple(middle + aside * (radius * math.cos(spin + k / sides * math.tau)) + over * (radius * math.sin(spin + k / sides * math.tau)))
            for k in range(sides)
        ]

    return m.loft([across(a, thick), across(b, thin)]).paint(colour).use(slot)


def strike(m, at, heading, long, thick, depth, climb):
    """One arm of a tree, as a stroke of lightning runs: straight, a sharp turn, straight, and splitting as it goes."""
    here = Vector(at)
    way = Vector(heading).normalized()
    pieces = 3 if depth else 2
    for i in range(pieces):
        jog = Vector((m.between(-0.75, 0.75), m.between(-0.1, 0.5) + climb, m.between(-0.75, 0.75)))
        step = (way + jog * (0.9 if i % 2 else 0.45)).normalized() * (long / pieces) * m.between(0.8, 1.2)
        there = here + step
        thin = thick * (0.74 if i < pieces - 1 or depth else 0.2)
        colour = {2: "glassDeep", 1: "glassGreen", 0: "glassPale"}[min(2, depth)]
        tube(m, here, there, thick, max(0.045, thin), colour, 4 if depth > 1 else 3, "flame" if depth == 0 else "solid")
        # A paler vein down the sunny side of the thicker lengths.
        if depth and thick > 0.1:
            off = Vector((thick * 0.62, thick * 0.3, thick * 0.62))
            tube(m, here + off, there + off * 0.7, thick * 0.34, thick * 0.26, "glassPale" if depth == 2 else "glassWhite", 3)
        if depth:
            aside = Vector((way.z, 0.25, -way.x)) * (1 if (i + depth) % 2 else -1)
            strike(m, there, way * 0.5 + aside + Vector((0, 0.35, 0)), long * m.between(0.5, 0.66), thin * 0.72, depth - 1, climb)
        here, thick = there, max(0.045, thin)
    return here


def splash(m, reach, colour="glassGreen", spikes=7, low=0.05):
    """Where the sand ran like water round the foot, and set."""
    corners = []
    for i in range(spikes * 2):
        a = i / (spikes * 2) * math.tau
        r = reach * (m.between(0.62, 1.3) if i % 2 == 0 else m.between(0.42, 0.6))
        corners.append((r * math.cos(a), r * math.sin(a)))
    m.land(corners, low, -0.2, 0.08).paint("glassDeep")
    m.land(grow(corners, -reach * 0.2), low + 0.03, -0.1, 0.02).paint(colour)


@glass("isle-glasswrack", sits="water")
def isle_glasswrack(m, v):
    sand = m.uneven(outline(_SHAPE["land"]["sand"]), 2.0, 0.22)
    m.land(sand, SAND, -1.1, 1.6).paint("blackSand")
    m.land(grow(sand, 0.6), 0.12, -1.2, 1.3).paint("blackSandDark")
    # Ripples the wind has left, and pale dunes.
    for x, z, across, deep, turn in (
        (-8.2, 5.4, 2.6, 1.2, 0.5), (3.4, 6.6, 3.0, 1.1, 0.4), (-8.8, -4.4, 2.4, 1.6, -0.4), (2.0, -9.4, 3.6, 1.4, 0.2),
        (8.2, -5.6, 2.8, 1.8, -0.6), (0.9, 2.2, 1.5, 2.6, 0.5),
    ):
        dune = [
            (x + across * px * math.cos(turn) - deep * pz * math.sin(turn), z + across * px * math.sin(turn) + deep * pz * math.cos(turn))
            for px, pz in m.uneven(ring(1, 9), 9, 0.14)
        ]
        m.land(dune, SAND + 0.025, SAND - 0.1, 0.1).paint("blackSandLight")
    for x, z, long, turn in (
        (-6.4, 6.2, 2.2, 20), (-7.0, 5.4, 2.6, 24), (-7.6, 4.6, 1.8, 18), (1.9, 5.2, 2.2, -12), (2.6, 5.9, 2.8, -8), (3.6, 6.7, 2.0, -14),
        (0.6, -8.8, 2.6, 6), (1.6, -9.7, 2.2, 10), (7.4, -4.6, 2.0, 30), (8.4, -5.4, 2.4, 34), (-9.2, -3.4, 1.8, -20), (-8.8, -4.8, 2.2, -24),
    ):
        m.box(long, 0.05, 0.1).at(x, SAND + 0.005, z).turn(turn).paint("blackSandDark")
    # Beads of glass everywhere, where drops of it fell.
    for _ in range(46):
        a, r = m.between(0, math.tau), 11.2 * math.sqrt(m.between(0.02, 1))
        x, z = r * math.cos(a), r * math.sin(a) - 1
        if abs(x) > 10.4 or z > 8.6 or z < -10.6 or (x > 5.6 and z > 0):
            continue
        m.pyramid(0.14, 0.12, 0.14).at(x, SAND, z).turn(m.between(0, 90)).paint(m.pick(("glassPale", "glassGreen", "glassWhite")))
    # The bay between the two horns has a floor of melted sand, green down to where it ends.
    sea_floor(m, sand, 1.8, 5, "blackSandLight", "dropRock")
    bay = [(11.6, 0.6), (8.4, 1.4), (6.3, 3.6), (6.8, 6.6), (9.4, 8.2), (12.6, 6.4), (13.6, 2.8)]
    m.land(m.uneven(bay, 2.4, 0.3), -0.42, -1.4, 0.8).paint("glassDeep")
    m.land(m.uneven(grow(bay, -1.1), 2.4, 0.3), -0.36, -1.0, 0.4).paint("glassGreen")


@glass("strike-bowl")
def strike_bowl(m, v):
    """The bowl the greatest stroke of all made: the sand thrown up like water, and set to glass before it fell."""
    x0, z0 = BOWL["x"], BOWL["z"]
    rim = [(x - x0, z - z0) for x, z in outline(_SHAPE["rim"])]
    pool = [(x - x0, z - z0) for x, z in outline(_SHAPE["pool"])]
    count = len(rim)
    for i in range(count):
        a, b = rim[i], rim[(i + 1) % count]
        c, d = pool[(i + 1) % count], pool[i]
        out = lambda p, by: (p[0] * by, p[1] * by)
        fa, fb = out(a, 1.16), out(b, 1.16)
        m.loft(
            [
                [(d[0], -0.1, d[1]), (c[0], -0.1, c[1]), (fb[0], -0.1, fb[1]), (fa[0], -0.1, fa[1])],
                [(d[0], LIP - 0.02, d[1]), (c[0], LIP - 0.02, c[1]), (b[0], LIP, b[1]), (a[0], LIP, a[1])],
            ]
        ).paint("glassGreen" if i % 2 else "glassDeep")
        # The crown of the splash, a tongue at every other corner, leaning out.
        if i % 2 == 0 and i != 0:
            high = m.between(0.75, 1.35)
            tip = out(a, 1.3)
            m.loft(
                [
                    [(a[0] * 0.94 + s * 0.2 * -a[1] / 3, LIP - 0.06, a[1] * 0.94 + s * 0.2 * a[0] / 3) for s in (-1, 1)]
                    + [(a[0] * 1.06 + s * 0.2 * -a[1] / 3, LIP - 0.06, a[1] * 1.06 + s * 0.2 * a[0] / 3) for s in (1, -1)],
                    [(tip[0], LIP + high, tip[1])] * 4,
                ]
            ).paint("glassPale")
            m.ball(0.09).at(tip[0] * 1.03, LIP + high + 0.04, tip[1] * 1.03).paint("glassWhite").use("flame")
    # The bed in bands, lightest at the rim, and a bright thread where the stroke went down.
    for by, y, colour in ((0.0, WATER - 0.05, "glassPale"), (0.42, WATER - 0.04, "poolMint"), (0.95, WATER - 0.03, "glassGreen"), (1.5, WATER - 0.02, "glassDeep")):
        m.land(grow(pool, -by) if by else pool, y, y - 0.4).paint(colour)
    for ax, az, bx, bz in ((-0.5, -1.0, 0.1, -0.35), (0.1, -0.35, -0.25, 0.1), (-0.25, 0.1, 0.4, 0.9), (0.1, -0.35, 0.8, -0.5)):
        long = math.hypot(bx - ax, bz - az)
        m.box(0.1, 0.02, long + 0.06).at((ax + bx) / 2, WATER - 0.02, (az + bz) / 2).turn(math.degrees(math.atan2(bx - ax, bz - az))).paint(
            "glassWhite"
        ).use("flame")


@glass("glass-tree-great", 4)
def glass_tree_great(m, v):
    """
    The greatest of them, as tall as two houses, where the same spot was struck again and
    again. It is in four versions that stand in one another: the trunk, and its arms from the lowest up.
    """
    if v == 0:
        splash(m, 1.9, spikes=9, low=0.07)
    else:
        # Something at the foot, so that it stands on the ground as everything does.
        m.box(0.3, 0.1, 0.3).paint("glassDeep")
    here = Vector((0, 0, 0))
    thick = 0.52
    turns = ((0.35, 1.35, 0.1), (-0.5, 1.2, 0.25), (0.45, 1.25, -0.3), (-0.2, 1.1, 0.1), (0.2, 0.95, 0.0))
    for i, turn in enumerate(turns):
        there = here + Vector(turn)
        if v == 0:
            tube(m, here, there, thick, thick * 0.8, "glassDeep" if i < 3 else "glassGreen", 5)
            off = Vector((thick * 0.66, 0, thick * 0.66))
            tube(m, here + off, there + off * 0.8, thick * 0.3, thick * 0.24, "glassGreen" if i < 3 else "glassPale", 3)
            tube(m, here + off * 1.18, there + off * 0.95, thick * 0.12, thick * 0.1, "glassWhite", 3, "flame")
        thick *= 0.8
        if i and v == min(i, 3):
            for side in (1, -1) if i in (1, 2, 3) else (1,):
                a = i * 2.1 + (0 if side > 0 else math.pi)
                strike(m, there, (math.cos(a), 0.55, math.sin(a)), 2.5 - i * 0.28, thick * 0.62, 2 if i < 3 else 1, 0.25)
        here = there
    if v == 0:
        strike(m, here, (0.1, 1, -0.1), 1.3, thick * 0.8, 1, 0.5)


@glass("glass-tree", 4)
def glass_tree(m, v):
    """Lesser strokes: one tall, one spread wide, one split in two, one young."""
    splash(m, (0.95, 1.1, 0.9, 0.6)[v])
    if v == 0:
        top = strike(m, (0, 0, 0), (0.15, 1, 0.1), 2.7, 0.24, 2, 0.55)
        tube(m, top, top + Vector((0.12, 0.5, 0)), 0.05, 0.02, "glassWhite", slot="flame")
    elif v == 1:
        for a in (0.4, 2.4, 4.4):
            strike(m, (0, 0.05, 0), (math.cos(a) * 0.7, 0.8, math.sin(a) * 0.7), 2.0, 0.2, 1, 0.3)
    elif v == 2:
        tube(m, (0, 0, 0), (0.1, 0.9, 0), 0.27, 0.22, "glassDeep", 5)
        for side in (-1, 1):
            strike(m, (0.1, 0.85, 0), (side * 0.75, 0.9, side * 0.2), 1.9, 0.18, 1, 0.35)
    else:
        strike(m, (0, 0, 0), (0.1, 1, 0), 1.4, 0.14, 1, 0.6)


@glass("glass-shoots", 3)
def glass_shoots(m, v):
    """Splinters standing in the sand like grass."""
    for i in range((6, 4, 8)[v]):
        a = i * 2.4 + v
        r = 0.08 + 0.07 * i
        high = m.between(0.3, 0.85)
        lean = Vector((math.cos(a) * 0.25, high, math.sin(a) * 0.25))
        foot = Vector((r * math.cos(a), -0.05, r * math.sin(a)))
        tube(m, foot, foot + lean, 0.07, 0.015, m.pick(("glassGreen", "glassPale", "glassDeep")), 3, "solid" if i % 3 else "flame")


@glass("glass-arch")
def glass_arch(m, v):
    """A stroke that went into the sand and came up again."""
    splash(m, 0.8)
    points = [(-1.5, 0, 0), (-1.25, 1.2, 0.15), (-0.55, 2.0, -0.1), (0.2, 2.35, 0.15), (0.95, 1.75, -0.05), (1.3, 0.9, 0.1), (1.55, 0, 0)]
    for i, (a, b) in enumerate(zip(points, points[1:])):
        tube(m, a, b, 0.22, 0.2, "glassDeep" if i % 2 else "glassGreen", 5)
        tube(m, Vector(a) + Vector((0.12, 0.1, 0.14)), Vector(b) + Vector((0.12, 0.1, 0.14)), 0.06, 0.06, "glassWhite", 3, "flame")
    strike(m, points[3], (0.2, 1, 0), 1.2, 0.12, 1, 0.5)


@glass("glass-roots", 2, sits="water")
def glass_roots(m, v):
    """What stands in the shallows: strokes that hit the sea."""
    for a, long in ((0.3, 1.5), (2.3, 1.2), (4.2, 1.7)) if v == 0 else ((1.2, 1.9), (3.9, 1.3)):
        strike(m, (0.3 * math.cos(a), -1.0, 0.3 * math.sin(a)), (math.cos(a) * 0.5, 1, math.sin(a) * 0.5), long + 0.9, 0.17, 1, 0.45)


@glass("glass-kiln")
def glass_kiln(m, v):
    """The kiln: a beehive of brick with a mouth at the front, a chimney, and a shelf where the glass cools."""
    m.cylinder(1.35, 0.2, 10).paint("rockDark")
    m.lathe([(1.22, 0.18), (1.25, 0.7), (1.05, 1.25), (0.66, 1.62), (0.3, 1.74)], 10).paint("kilnBrick")
    for r, y in ((1.27, 0.42), (1.2, 0.98)):
        m.lathe([(r, y), (r - 0.02, y + 0.07)], 10).paint("roofDark")
    # The mouth, with the fire in it.
    m.box(0.98, 0.94, 0.4).at(0, 0.38, 1.02).paint("rockDark")
    m.box(0.7, 0.66, 0.1).at(0, 0.52, 1.2).paint("coralOrange").use("flame")
    m.box(0.44, 0.36, 0.06).at(0, 0.56, 1.25).paint("lantern").use("flame")
    m.box(1.24, 0.12, 0.5).at(0, 0.32, 1.22).paint("iron")
    m.box(1.1, 0.14, 0.44).at(0, 1.26, 1.0).paint("roofDark")
    m.light(0, 0.9, 1.4)
    # The chimney, crooked, and hot at the top.
    m.box(0.52, 1.3, 0.52).at(-0.3, 1.5, -0.35).tilt(z=4).paint("kilnBrick")
    m.box(0.66, 0.14, 0.66).at(-0.38, 2.74, -0.35).paint("rockDark")
    m.box(0.3, 0.04, 0.3).at(-0.38, 2.88, -0.35).paint("coralOrange").use("flame")
    # The shelf, with three that are cooling.
    m.box(1.0, 0.1, 0.55).at(1.55, 0.72, 0.35).paint("rockLight")
    for x, z in ((1.15, 0.15), (1.95, 0.15), (1.95, 0.55)):
        m.box(0.09, 0.74, 0.09).at(x, 0, z).paint("iron")
    for x, colour in ((1.25, "coralPink"), (1.55, "poolTurquoise"), (1.86, "sunGold")):
        m.ball(0.14, 1).at(x, 0.82, 0.36).paint(colour)
        m.cylinder(0.04, 0.07, 5).at(x, 1.08, 0.36).paint("glassWhite")


@glass("blowing-bench")
def blowing_bench(m, v):
    """The bench with two rails, a pipe lying across them with a gather on its end."""
    m.box(1.7, 0.1, 0.6).at(0, 0.45, 0).paint("plankDark")
    for x in (-0.75, 0.75):
        m.box(0.1, 0.46, 0.5).at(x, 0, 0).paint("post")
        m.box(0.08, 0.36, 0.7).at(x, 0.55, 0.0).paint("iron")
    m.box(2.5, 0.07, 0.07).at(0.35, 0.92, 0.16).paint("fishSilver")
    m.ball(0.2, 1).at(1.66, 0.76, 0.16).paint("coralOrange").use("flame")
    m.cylinder(0.24, 0.42, 8).at(-1.15, 0, 0.2).paint("barrel")
    for x, z, lean in ((-1.2, 0.18, 8), (-1.08, 0.24, -10), (-1.14, 0.12, 2)):
        m.box(0.05, 1.3, 0.05).at(x, 0.1, z).tilt(z=lean).paint("iron")


FLOATS = ("poolTurquoise", "coralPink", "sunGold", "glassGreen", "coralLavender", "paintBlue", "coralRed", "glassWhite", "coralOrange")


@glass("float-line", 2)
def float_line(m, v):
    """Glass floats hung out on a line between two posts, every colour there is."""
    reach = (1.9, 1.5)[v]
    for x in (-reach, reach):
        m.box(0.13, 2.35, 0.13).at(x, 0, 0).tilt(z=-3 if x > 0 else 3).paint("post")
        m.box(0.2, 0.08, 0.2).at(x, 2.33, 0).paint("plankDark")
    count = 6 if v == 0 else 5
    last = None
    for i in range(count + 2):
        t = i / (count + 1)
        x, y = -reach + 2 * reach * t, 2.2 - 0.32 * math.sin(t * math.pi)
        if last:
            tube(m, last, (x, y, 0), 0.03, 0.03, "rope", 3)
        last = (x, y, 0)
        if 0 < i <= count:
            size = (0.17, 0.13, 0.19, 0.14, 0.17, 0.12)[(i + v * 2) % 6]
            drop = 0.2 + 0.12 * ((i * 5 + v) % 3)
            m.box(0.03, drop, 0.03).at(x, y - drop, 0).paint("rope")
            colour = FLOATS[(i * 2 + v * 5) % len(FLOATS)]
            m.ball(size, 1).at(x, y - drop - size * 2, 0).paint(colour)
            m.box(size * 0.55, size * 0.55, 0.03).at(x - size * 0.2, y - drop - size * 0.8, size * 0.86).paint("glassWhite")


@glass("hull-house")
def hull_house(m, v):
    """A boat turned over on two walls of driftwood: a house, with a round window and a stove pipe."""
    m.box(3.3, 0.16, 2.5).paint("rockDark")
    for i in range(6):
        m.box(0.52, 1.25 - 0.06 * (i % 2), 0.12).at(-1.36 + i * 0.54, 0.1, 1.05).paint("woodPale" if i % 2 else "plank")
    m.box(3.1, 1.2, 2.0).at(0, 0.1, -0.05).paint("plankDark")
    # The door, a hatch once, and the window, the bottom of a very large bottle.
    m.box(0.78, 1.18, 0.1).at(-0.75, 0.12, 1.12).paint("canvasBlue")
    m.box(0.08, 0.1, 0.06).at(-0.48, 0.66, 1.18).paint("brass")
    m.cylinder(0.4, 0.08, 10).tilt(x=90).at(0.72, 0.8, 1.1).paint("glassDeep")
    m.cylinder(0.3, 0.1, 10).tilt(x=90).at(0.72, 0.8, 1.11).paint("glassPale").use("window")
    # The hull, keel up, its bow over the door.
    ribs = []
    for z, wide, high in ((-1.9, 0.5, 0.9), (-1.3, 1.75, 1.3), (0, 2.1, 1.45), (1.2, 1.7, 1.38), (2.1, 0.16, 1.0)):
        ribs.append([(-wide, 0, z), (-wide * 0.86, high * 0.55, z), (0, high, z), (wide * 0.86, high * 0.55, z), (wide, 0, z)])
    with m.group() as hull:
        for i, (a, b) in enumerate(zip(ribs, ribs[1:])):
            m.loft([a, b]).paint("canvasRed" if i % 2 else "paintRed")
        m.box(0.14, 0.22, 3.7).at(0, 1.36, 0.0).paint("plankDark")
        m.box(4.3, 0.1, 0.1).at(0, 0.0, 0).paint("canvas")
        for a, b in zip(ribs, ribs[1:]):
            for side in (0, 4):
                tube(m, a[side], b[side], 0.08, 0.08, "canvas", 4)
    hull.turn(90).at(0, 1.2, 0)
    m.cylinder(0.12, 0.9, 7).at(1.1, 2.2, -0.4).paint("iron")
    m.cone(0.22, 0.16, 7).at(1.1, 3.1, -0.4).paint("iron")
    # A lamp by the door, blown there.
    m.box(0.05, 0.05, 0.3).at(-0.2, 1.3, 1.2).paint("iron")
    m.ball(0.14, 1).at(-0.2, 0.98, 1.36).paint("lantern").use("lamp")
    m.light(-0.2, 1.1, 1.6)


@glass("cullet-heap", 2)
def cullet_heap(m, v):
    """What did not come out right, thrown on a heap: it shines better than what did."""
    for i in range(14 if v == 0 else 8):
        a = i * 2.4
        r = 0.09 * i * (0.9 if v == 0 else 1.0)
        size = m.between(0.16, 0.34)
        m.pyramid(size, size * 1.1, size * 0.7).at(r * math.cos(a), max(-0.03, 0.3 - r * 0.45), r * math.sin(a)).turn(i * 50).tilt(x=m.between(-30, 30)).paint(
            FLOATS[i % len(FLOATS)]
        )


@glass("odd-flask")
def odd_flask(m, v):
    """A flask with its foot in the sand and something rolled up inside. Nothing says to pick it up."""
    m.lathe([(0.2, 0), (0.26, 0.14), (0.2, 0.32), (0.07, 0.42), (0.07, 0.56), (0.1, 0.58)], 8).tilt(z=18).paint("glassPale")
    m.box(0.12, 0.26, 0.05).at(-0.06, 0.08, 0.22).tilt(z=18).paint("canvas")
    m.cylinder(0.07, 0.09, 6).at(-0.18, 0.54, 0).tilt(z=18).paint("crate")
