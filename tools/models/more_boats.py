"""
Twenty boats more (task 5.75): MORE_BOATS in packages/content. As in fleet.py the bow is
at +z, y = 0 is the water, and the deck and the helm are where the game data says that
people stand and hold the wheel. Whatever stands higher than a knee is outside the deck.
"""

import math

from fleet import floor, shell, sides, spar, stripe, wheel
from kit import model


def boat(name):
    return model("boat-" + name, "fleet", sits="water")


def slab(m, x0, z0, x1, z1, y0, y1):
    return m.box(x1 - x0, y1 - y0, z1 - z0).at((x0 + x1) / 2, y0, (z0 + z1) / 2)


def oval(z, w, top, low, n=10):
    """An upright oval across the boat, for a body lofted along it."""
    y, h = (top + low) / 2, (top - low) / 2
    return [(w * math.cos(k / n * math.tau), y + h * math.sin(k / n * math.tau), z) for k in range(n)]


def bowl(m, rows, paint, n=12):
    """A hull from flat ovals, lowest first: how high, half its width, half its length, and how far forward."""
    return m.loft(
        [[(w * math.cos(k / n * math.tau), y, z + d * math.sin(k / n * math.tau)) for k in range(n)] for y, w, d, z in rows]
    ).paint(paint)


def tube(m, points, paint, n=6):
    """A bent pipe in the plane of the keel: (y, z, radius) from one end to the other."""
    rings = []
    for i, (y, z, r) in enumerate(points):
        (y0, z0, _), (y1, z1, _) = points[max(0, i - 1)], points[min(len(points) - 1, i + 1)]
        far = math.hypot(y1 - y0, z1 - z0) or 1
        uy, uz = (z1 - z0) / far, -(y1 - y0) / far
        rings.append([(r * math.cos(k / n * math.tau), y + uy * r * math.sin(k / n * math.tau), z + uz * r * math.sin(k / n * math.tau)) for k in range(n)])
    return m.loft(rings).paint(paint)


def eyes(m, x, y, z, size, white="porcelain"):
    for s in (-1, 1):
        m.ball(size, 1).scale(0.6, 1, 1).at(s * x, y - size, z).paint(white)
        m.ball(size * 0.6, 1).scale(0.6, 1, 1).at(s * (x + size * 0.4), y - size * 0.5, z + size * 0.3).paint("eye")


# ---------------------------------------------------------------- for coins


@boat("swan-pedalo")
def swan_pedalo(m, v):
    bowl(m, ((-0.25, 0.4, 0.9, 0), (0.05, 0.78, 1.5, 0), (0.34, 0.8, 1.55, 0)), "paintWhite")
    slab(m, -0.58, -1.08, 0.58, 0.68, 0.3, 0.36).paint("paintBlue")
    # Wings folded back along both sides, in three rows of feathers.
    for s in (-1, 1):
        for i, (y, z0, z1) in enumerate(((0.3, -1.55, 0.7), (0.48, -1.62, 0.45), (0.66, -1.68, 0.1))):
            m.loft([[(s * 0.72, y, z1), (s * 0.86, y, z1), (s * 0.8, y + 0.2, z1)], [(s * 0.72, y, 0), (s * 0.94, y, 0), (s * 0.84, y + 0.26, 0)], [(s * 0.5, y + 0.12, z0), (s * 0.56, y + 0.12, z0), (s * 0.54, y + 0.2, z0)]]).paint("paintWhite" if i != 1 else "porcelainShade")
    m.loft([oval(-1.3, 0.45, 0.55, 0.15, 6), oval(-1.68, 0.16, 0.85, 0.55, 6)]).paint("paintWhite")
    # The neck, in the shape that everybody knows.
    tube(m, ((0.2, 1.2, 0.3), (0.62, 1.5, 0.21), (1.0, 1.44, 0.16), (1.4, 1.18, 0.15), (1.72, 1.16, 0.16), (1.86, 1.34, 0.19)), "paintWhite", 7)
    m.ball(0.24, 1).scale(0.9, 0.95, 1.15).at(0, 1.62, 1.34).paint("paintWhite")
    m.cone(0.12, 0.34, 6).tilt(x=100).at(0, 1.82, 1.52).paint("coralOrange")
    m.box(0.3, 0.1, 0.12).at(0, 1.84, 1.5).paint("inkDark")
    eyes(m, 0.19, 1.95, 1.42, 0.05, "inkDark")
    m.cylinder(0.12, 0.1, 6, top=0.17).at(0, 2.06, 1.3).paint("crownGold")
    wheel(m, 0, 0.3, 0.3, 0.26)


@boat("rubber-duck")
def rubber_duck(m, v):
    bowl(m, ((-0.4, 0.7, 1.0, -0.1), (0.0, 1.35, 1.75, -0.1), (0.45, 1.5, 1.95, -0.1), (0.68, 1.4, 1.85, -0.1)), "sunGold", 14)
    # The rim she is cut open at, and the boards within.
    for i in range(14):
        ring = []
        for k in (i, i + 1):
            a = k / 14 * math.tau
            ring.append([(w * math.cos(a), y, -0.1 + d * math.sin(a)) for w, d, y in ((1.08, 1.5, 0.6), (1.44, 1.9, 0.6), (1.36, 1.82, 0.92), (1.14, 1.56, 0.92))])
        m.loft(ring).paint("lampYellow")
    slab(m, -0.95, -1.35, 0.95, 0.95, 0.6, 0.7).paint("pillowWhite")
    # Head, beak, and a tail that is pleased.
    m.ball(0.78, 2).scale(1, 0.95, 0.95).at(0, 0.8, 1.28).paint("lampYellow")
    m.loft([[(-0.3, 1.35, 1.9), (0.3, 1.35, 1.9), (0.26, 1.52, 1.9), (-0.26, 1.52, 1.9)], [(-0.26, 1.36, 2.1), (0.26, 1.36, 2.1), (0.2, 1.46, 2.1), (-0.2, 1.46, 2.1)]]).paint("coralOrange")
    m.box(0.5, 0.06, 0.16).at(0, 1.27, 1.92).paint("coralRed")
    eyes(m, 0.36, 1.86, 1.86, 0.15)
    m.loft([oval(-1.7, 0.5, 1.0, 0.4, 7), oval(-1.95, 0.28, 1.25, 0.8, 7), oval(-2.08, 0.06, 1.42, 1.3, 7)]).paint("lampYellow")
    for s in (-1, 1):
        m.loft([[(s * 1.42, 0.3, 0.5), (s * 1.5, 0.3, 0.5), (s * 1.44, 0.66, 0.5)], [(s * 1.4, 0.25, -0.4), (s * 1.5, 0.25, -0.4), (s * 1.46, 0.75, -0.4)], [(s * 1.25, 0.6, -1.3), (s * 1.34, 0.6, -1.3), (s * 1.3, 0.85, -1.3)]]).paint("sunGold")
    wheel(m, 0, 0.66, 0.22, 0.3)


NARROW = ((-5.1, 0.6, -0.2, 0.2), (-4.6, 0.98, -0.3, 0.2), (0, 1.02, -0.3, 0.2), (4.2, 0.96, -0.3, 0.24), (4.9, 0.55, -0.2, 0.34), (5.2, 0.08, -0.1, 0.42))


@boat("narrow-boat")
def narrow_boat(m, v):
    shell(m, NARROW, 0.45, "clothNavy")
    floor(m, NARROW, 0.45, "plank")
    sides(m, NARROW, 0.45, "canvasRed")
    stripe(m, NARROW, 0.26, "sunGold", 0.07)
    # The cabin, whose roof is walked on, with a step at each end.
    slab(m, -0.82, -2, 0.82, 2.8, 0.4, 1.05).paint("clothGreen")
    slab(m, -0.9, -2.06, 0.9, 2.86, 1.05, 1.15).paint("canvasRed")
    for z0, z1 in ((-2.55, -2), (2.8, 3.35)):
        slab(m, -0.64, z0, 0.64, z1, 0.42, 0.8).paint("plankDark")
    for s in (-1, 1):
        for z in (-1.5, 0.4, 2.3):
            m.box(0.05, 0.34, 0.46).at(s * 0.84, 0.58, z).paint("sunGold")
            m.box(0.07, 0.24, 0.34).at(s * 0.84, 0.63, z).paint("windowLit").use("window")
        # A castle and a rose between the windows, as there must be.
        for z in (-0.55, 1.35):
            m.box(0.05, 0.4, 0.6).at(s * 0.84, 0.55, z).paint("clothNavy")
            m.box(0.07, 0.19, 0.2).at(s * 0.85, 0.7, z).paint("coralPink")
            m.box(0.07, 0.08, 0.42).at(s * 0.845, 0.6, z).paint("leavesLight")
        # Pots along the roof's edge.
        for z in (-1.2, 1.0, 2.2):
            m.cylinder(0.09, 0.15, 5, top=0.12).at(s * 0.8, 1.15, z).paint("roof")
            m.box(0.25, 0.2, 0.25).at(s * 0.8, 1.29, z).paint("leaves").use("leaves")
            m.box(0.1, 0.1, 0.1).at(s * 0.8, 1.47, z).paint("coralRed")
    m.cylinder(0.1, 0.55, 7).at(-0.55, 1.15, 2.55).paint("iron")
    m.cylinder(0.12, 0.06, 7).at(-0.55, 1.6, 2.55).paint("brass")
    # A tiller in place of a wheel, striped like a barber's pole.
    for i in range(3):
        m.box(0.09, 0.09, 0.3).at(0, 0.98 + i * 0.03, -4.9 + i * 0.3).paint("canvasRed" if i % 2 else "paintWhite")
    m.box(0.1, 0.7, 0.1).at(0, 0.4, -4.95).paint("iron")


@boat("garden-shed")
def garden_shed(m, v):
    for x in (-1.25, 0, 1.25):
        m.cylinder(0.36, 5.2, 8).tilt(x=90).at(x, 0, -2.6).paint("barrel")
        for z in (-2.2, 0, 2.2):
            m.cylinder(0.38, 0.12, 8).tilt(x=90).at(x, 0, z).paint("iron")
    slab(m, -1.7, -2.75, 1.7, 2.75, 0.28, 0.42).paint("plankDark")
    for i in range(3):
        slab(m, -1.55, -2.62 + i * 0.92, 1.55, -1.76 + i * 0.92, 0.36, 0.425).paint("plank" if i % 2 else "woodPale")
    # The shed itself, its door open to the deck.
    slab(m, -1.3, 0.45, 1.3, 2.4, 0.42, 1.9).paint("mossBlue")
    for x in (-0.95, -0.3, 0.98):
        slab(m, x - 0.03, 0.41, x + 0.03, 0.46, 0.42, 1.9).paint("mossBlueDark")
    m.prism(3.0, 0.75, 2.4).at(0, 1.86, 1.42).paint("roof")
    m.prism(2.55, 0.62, 2.0).at(0, 1.86, 1.36).paint("mossBlue")
    slab(m, -0.32, 0.38, 0.42, 0.48, 0.42, 1.68).paint("inkDark")
    with m.group() as door:
        m.box(0.06, 1.26, 0.72).at(0, 0, -0.36).paint("woodPale")
        m.box(0.08, 0.08, 0.6).at(0, 0.9, -0.36).paint("plankDark")
        m.box(0.08, 0.08, 0.6).at(0, 0.25, -0.36).paint("plankDark")
    door.turn(-50).at(0.44, 0.42, 0.44)
    m.box(0.5, 0.42, 0.06).at(-0.85, 1.02, 0.42).paint("paintWhite")
    m.box(0.4, 0.32, 0.08).at(-0.85, 1.07, 0.42).paint("windowLit").use("window")
    # What is always leant against a shed, and what always grows by one.
    m.cylinder(0.03, 1.5, 5).tilt(x=8).at(1.05, 0.42, 0.18).paint("woodPale")
    m.box(0.5, 0.06, 0.07).at(1.05, 1.86, 0.4).paint("iron")
    for x, z in ((-1.5, 0.6), (1.5, 0.9), (-1.5, 1.5), (1.5, 1.9)):
        m.cylinder(0.14, 0.2, 6, top=0.18).at(x, 0.42, z).paint("roof")
        m.ball(0.22, 1).at(x, 0.58, z).paint("leavesLight").use("leaves")
    for i, z in enumerate((-2.2, -1.5, -0.8, -0.2)):
        for x in (-1.63, 1.63):
            m.box(0.07, 0.5, 0.07).at(x, 0.42, z).paint("paintWhite")
    for x in (-1.63, 1.63):
        m.box(0.06, 0.07, 2.2).at(x, 0.76, -1.2).paint("paintWhite")
    wheel(m, 0, 0.42, -0.75, 0.32)


DRAGON = ((-6.1, 0.12, 0.2, 0.75), (-5.2, 0.72, -0.1, 0.4), (-3, 1.3, -0.35, 0.3), (0, 1.42, -0.4, 0.3), (3, 1.28, -0.35, 0.3), (5.2, 0.7, -0.1, 0.4), (6.0, 0.12, 0.2, 0.75))


@boat("dragon-prow")
def dragon_prow(m, v):
    shell(m, DRAGON, 0.45, "wreckHullTop")
    floor(m, DRAGON, 0.45, "plank")
    sides(m, DRAGON, 0.45, "plankDark")
    # Its neck and head at the one end, and its tail at the other.
    tube(m, ((0.4, 5.8, 0.26), (1.1, 6.25, 0.24), (1.8, 6.2, 0.2), (2.3, 5.9, 0.2), (2.6, 6.0, 0.22)), "canvasRed")
    m.loft([oval(5.8, 0.24, 2.92, 2.42, 6), oval(6.15, 0.26, 2.98, 2.46, 6), oval(6.7, 0.13, 2.76, 2.5, 6)]).paint("canvasRed")
    m.box(0.24, 0.07, 0.6).tilt(x=16).at(0, 2.36, 6.36).paint("roofDark")
    for s in (-1, 1):
        m.cone(0.07, 0.4, 5).tilt(x=-50, z=-s * 18).at(s * 0.14, 2.86, 5.86).paint("sunGold")
    eyes(m, 0.2, 2.84, 6.24, 0.07, "lampYellow")
    for i in range(5):
        y, z = ((1.0, 5.98), (1.4, 5.98), (1.8, 5.96), (2.2, 5.72), (2.6, 5.72))[i]
        m.pyramid(0.08, 0.26, 0.2).tilt(x=-80).at(0, y, z).paint("sunGold")
    tube(m, ((0.4, -5.9, 0.24), (1.2, -6.4, 0.2), (1.9, -6.35, 0.16), (2.2, -6.0, 0.13), (2.0, -5.75, 0.1), (1.8, -5.85, 0.05)), "canvasRed")
    # Shields along both sides, two by two.
    for i in range(7):
        z = -3.6 + i * 1.2
        w = 1.42 - abs(z) ** 2 * 0.019
        for s in (-1, 1):
            m.cylinder(0.36, 0.1, 6).tilt(z=-90 * s).at(s * (w + 0.02), 0.62, z).paint(("sunGold", "canvasBlue", "paintWhite")[i % 3])
    m.cylinder(0.11, 4.7, 7, top=0.07).at(0, 0.45, 0.8).paint("post")
    m.box(0.24, 0.2, 0.24).at(0, 5.1, 0.8).paint("sunGold")
    # A steering oar over the side.
    m.box(0.08, 1.5, 0.3).tilt(x=-14).at(0.86, -0.4, -4.4).paint("woodPale")
    wheel(m, 0, 0.45, -3.75, 0.32)


@model("boat-dragon-prow-set", "fleet", sits="free")
def dragon_prow_set(m, v):
    spar(m, 0, 4.7, 0.92, 3.9)
    # Red and pale by turns, in five widths.
    for i in range(5):
        x = -1.52 + i * 0.76
        rows = []
        for y, z in ((1.75, 1.2), (2.7, 1.62), (3.7, 1.5), (4.65, 1.0)):
            swell = 0.42 * (1 - (abs(x) / 1.9) ** 2)
            rows.append([(x - 0.38, y, z + swell), (x + 0.38, y, z + swell), (x + 0.38, y, z + swell - 0.05), (x - 0.38, y, z + swell - 0.05)])
        m.loft(rows).paint("canvas" if i % 2 else "canvasRed")
    m.box(0.05, 0.3, 0.9).at(0, 5.3, 0.36).paint("sunGold")


@model("boat-dragon-prow-furled", "fleet", sits="free")
def dragon_prow_furled(m, v):
    spar(m, 0, 4.7, 0.92, 3.9)
    for i in range(5):
        m.cylinder(0.17, 0.7, 6).tilt(z=90).at(-1.52 + i * 0.76 + 0.35, 4.52, 0.95).paint("canvas" if i % 2 else "canvasRed")


@boat("carousel")
def carousel(m, v):
    m.cylinder(1.9, 0.45, 12, top=2.2).at(0, -0.2, 0).paint("paintRed")
    m.cylinder(2.3, 0.24, 12).at(0, 0.24, 0).paint("woodPale")
    m.cylinder(2.05, 0.03, 12).at(0, 0.47, 0).paint("plank")
    for i in range(8):
        with m.group() as bit:
            m.box(0.4, 0.2, 0.08).at(0, 0.26, 2.27).paint(("canvasRed", "sunGold")[i % 2])
        bit.turn(i * 45 + 22.5)
    # The drum in the middle, and a small roof high over it, which hides nobody.
    m.cylinder(0.38, 1.9, 8).at(0, 0.5, 0).paint("paintWhite")
    for y in (0.62, 2.0):
        m.cylinder(0.43, 0.14, 8).at(0, y, 0).paint("sunGold")
    for i in range(4):
        with m.group() as pane:
            m.box(0.3, 0.42, 0.04).at(0, 0.86, 0.37).paint(("paneRose", "paneTeal")[i % 2]).use("lamp")
        pane.turn(i * 90)
    m.cylinder(0.1, 0.5, 4).at(0, 2.3, 0).paint("sunGold")
    for i in range(8):
        a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
        m.loft([[(1.0 * math.sin(a), 2.75, 1.0 * math.cos(a)), (1.0 * math.sin(b), 2.75, 1.0 * math.cos(b)), (1.0 * math.sin(b), 2.6, 1.0 * math.cos(b)), (1.0 * math.sin(a), 2.6, 1.0 * math.cos(a))], [(0, 3.3, 0)] * 4]).paint("canvasRed" if i % 2 else "canvas")
    m.box(0.16, 0.16, 0.16).turn(45).at(0, 3.28, 0).paint("sunGold")
    # A horse on each side, going round.
    for i, (coat, cloth, up) in enumerate((("paintWhite", "canvasRed", 0.12), ("hairBrown", "clothTeal", 0), ("porcelainShade", "clothPurple", 0.16), ("inkLight", "clothMustard", 0.05))):
        with m.group() as horse:
            m.cylinder(0.035, 1.75, 5).at(0, 0.45, 0).paint("brass")
            m.box(0.26, 0.3, 0.72).at(0, 0.98 + up, 0).paint(coat)
            m.box(0.3, 0.2, 0.3).at(0, 1.13 + up, -0.03).paint(cloth)
            m.box(0.16, 0.42, 0.2).tilt(x=28).at(0, 1.12 + up, 0.28).paint(coat)
            m.box(0.15, 0.17, 0.34).at(0, 1.44 + up, 0.52).paint(coat)
            m.pyramid(0.1, 0.4, 0.12).tilt(x=200).at(0, 1.26 + up, -0.4).paint("sunGold")
            for x, z, lean in ((-0.08, 0.28, 40), (0.08, 0.28, 10), (-0.08, -0.28, -30), (0.08, -0.28, -6)):
                m.box(0.08, 0.4, 0.08).tilt(x=180 + lean).at(x, 1.02 + up, z).paint(coat)
        horse.turn(90 + i * 90).at(1.86 * math.sin(i * math.pi / 2), 0, 1.86 * math.cos(i * math.pi / 2))
    wheel(m, 0, 0.5, -0.62, 0.26)


# ---------------------------------------------------------------- earned


@boat("old-boot")
def old_boot(m, v):
    # Sole and heel, the toe at the bow.
    m.loft([[(-w, y0, z), (w, y0, z), (w, 0.12, z), (-w, 0.12, z)] for z, w, y0 in ((-2.1, 0.55, -0.35), (-1.5, 0.78, -0.35), (-0.9, 0.7, -0.35), (-0.85, 0.7, -0.1), (0.6, 0.8, -0.1), (1.5, 0.85, -0.1), (2.15, 0.45, 0.0))]).paint("bootLeatherDark")
    m.loft([[(-w, 0.1, z), (w, 0.1, z), (w * 0.94, top, z), (-w * 0.94, top, z)] for z, w, top in ((-2.0, 0.55, 0.55), (-1.4, 0.76, 0.55), (0.75, 0.78, 0.55))]).paint("bootLeather")
    m.loft([oval(0.6, 0.78, 1.12, 0.05, 9), oval(1.3, 0.82, 0.98, 0.05, 9), oval(1.9, 0.6, 0.72, 0.05, 9), oval(2.15, 0.3, 0.5, 0.1, 9)]).paint("bootLeather")
    slab(m, -0.55, -1.4, 0.55, 0.62, 0.5, 0.6).paint("bootLeatherLight")
    # The shaft goes round behind, higher and higher, and its lip is turned over.
    for s in (-1, 1):
        m.loft([[(s * 0.6, 0.4, z), (s * 0.78, 0.4, z), (s * 0.8, y, z), (s * 0.62, y, z)] for z, y in ((0.62, 0.92), (-0.4, 1.0), (-1.3, 1.45))]).paint("bootLeather")
        m.loft([[(s * 0.56, y - 0.05, z), (s * 0.86, y - 0.05, z), (s * 0.86, y + 0.1, z), (s * 0.56, y + 0.1, z)] for z, y in ((0.55, 0.94), (-0.4, 1.0), (-1.4, 1.5))]).paint("bootLeatherLight")
    slab(m, -0.8, -1.75, 0.8, -1.4, 0.4, 1.95).paint("bootLeather")
    slab(m, -0.86, -1.82, 0.86, -1.36, 1.92, 2.08).paint("bootLeatherLight")
    m.box(0.3, 0.4, 0.06).at(0, 1.9, -1.86).paint("clothMustard")
    # Its tongue, laces, and one patch.
    m.box(0.8, 0.8, 0.1).tilt(x=24).at(0, 0.85, 0.75).paint("bootLeatherLight")
    for i in range(3):
        for s in (-1, 1):
            m.box(0.08, 0.06, 0.62).turn(s * 58).at(0, 1.08 - i * 0.03, 0.98 + i * 0.22).paint("bootStitch")
    for s in (-1, 1):
        tube(m, ((1.1, 0.95, 0.035), (0.8, 0.9, 0.035), (0.3, 0.98, 0.035)), "bootStitch", 4).at(s * 0.86, 0, 0)
    m.box(0.05, 0.34, 0.4).at(0.8, 0.45, -0.7).paint("clothTeal")
    wheel(m, 0, 0.55, -0.3, 0.27)


def fan(m, spots, thick, paint, trim):
    """One half of a shell, ribbed: from the hinge out to a scalloped edge. `spots(a, t)` gives the surface."""
    n = 9
    for i in range(n):
        a, b = -1 + 2 * i / n, -1 + 2 * (i + 1) / n
        c = (a + b) / 2
        rows = []
        for t in (0.12, 0.6, 1.0):
            p, q, r = spots(a, t * 0.96), spots(c, t), spots(b, t * 0.96)
            tx, ty, tz = thick
            rows.append([p, q, r, tuple(r[k] + (tx, ty, tz)[k] for k in range(3)), tuple(q[k] + (tx * 1.6, ty * 1.6, tz * 1.6)[k] for k in range(3)), tuple(p[k] + (tx, ty, tz)[k] for k in range(3))])
        m.loft(rows).paint(paint if i % 2 else trim)


@boat("scallop")
def scallop(m, v):
    # The lower half, hinge to the stern, and the upper stood up on it as a sail.
    fan(m, lambda a, t: (1.38 * math.sin(a * 1.25) * t, 0.02 + 0.5 * t * t, -1.15 + 2.9 * t * math.cos(a * 1.0)), (0, -0.2, 0), "coralPink", "blossomLight")
    fan(m, lambda a, t: (1.38 * math.sin(a * 1.25) * t, 0.35 + 2.3 * t * math.cos(a * 0.95), -1.25 - 0.5 * t * (1.5 - t)), (0, 0, -0.12), "coralPink", "blossomLight")
    bowl(m, ((-0.25, 0.4, 0.5, 0), (0.1, 0.9, 1.05, 0), (0.36, 0.98, 1.12, 0)), "blossomLight")
    slab(m, -0.78, -0.98, 0.78, 0.98, 0.3, 0.365).paint("pillowWhite")
    m.box(0.9, 0.3, 0.3).at(0, 0.15, -1.28).paint("coralMagenta")
    m.ball(0.24, 1).at(0, 0.42, 1.24).paint("moonlight").use("lamp")
    m.light(0, 0.7, 1.24)
    wheel(m, 0, 0.33, 0.12, 0.27)


@boat("lily-pad")
def lily_pad(m, v):
    # A leaf with its one cut at the stern, its edge turned up.
    n = 16
    rim = []
    for i in range(n + 1):
        a = math.radians(-90 + 11 + (360 - 22) * i / n)
        rim.append((math.cos(a), math.sin(a)))
    for i in range(n):
        (ax, az), (bx, bz) = rim[i], rim[i + 1]
        paint = "steamBright" if i % 2 else "leavesLight"
        m.loft([[(0, 0.02, -0.1), (0, 0.02, -0.1), (0, 0.2, -0.1), (0, 0.2, -0.1)], [(ax * 1.72, 0.02, az * 1.72), (bx * 1.72, 0.02, bz * 1.72), (bx * 1.72, 0.2, bz * 1.72), (ax * 1.72, 0.2, az * 1.72)]]).paint(paint)
        m.loft([[(ax * r, y, az * r), (bx * r, y, bz * r), (bx * r, y + 0.08, bz * r), (ax * r, y + 0.08, az * r)] for r, y in ((1.6, 0.12), (1.88, 0.44))]).paint("steamGreen")
    m.cylinder(0.12, 0.6, 6).at(0, -0.55, 0).paint("steamGreen")
    # A flower at the bow, and a frog that came with it.
    for ring, (count, r, tall, paint) in enumerate(((7, 0.36, 0.42, "coralPink"), (5, 0.2, 0.52, "blossomLight"))):
        for i in range(count):
            with m.group() as petal:
                m.loft([[(-0.07, 0, 0.05), (0.07, 0, 0.05), (0, 0.04, 0.03)], [(-0.15, tall * 0.6, r), (0.15, tall * 0.6, r), (0, tall * 0.6 + 0.05, r - 0.05)], [(0, tall, r * 1.15)] * 3]).paint(paint)
            petal.turn(i * 360 / count + ring * 20).at(0.62, 0.2, 1.42)
    m.ball(0.13, 1).at(0.62, 0.3, 1.42).paint("sunGold").use("glow")
    m.ball(0.2, 1).scale(1, 0.8, 1.1).at(-0.95, 0.2, 1.22).paint("steamLime")
    for s in (-1, 1):
        m.ball(0.07, 1).at(-0.95 + s * 0.1, 0.48, 1.3).paint("lampYellow")
        m.box(0.1, 0.08, 0.26).at(-0.95 + s * 0.2, 0.2, 1.18).paint("steamBright")
    # Steered by a reed.
    m.cylinder(0.04, 1.05, 5).tilt(x=-20).at(0, 0.2, 0.0).paint("reedStem")
    m.cylinder(0.08, 0.3, 6).tilt(x=-20).at(0, 0.95, -0.27).paint("bogWood")


FIRE = ((-3.1, 0.9, -0.2, 0.3), (-1.8, 1.2, -0.35, 0.28), (0.6, 1.24, -0.35, 0.28), (2.0, 1.05, -0.3, 0.34), (2.9, 0.6, -0.1, 0.5))


@boat("fire-basket")
def fire_basket(m, v):
    shell(m, FIRE, 0.5, "blackSand")
    floor(m, FIRE, 0.5, "blackSandLight")
    sides(m, FIRE, 0.5, "blackSandDark")
    stripe(m, FIRE, 0.18, "emberGold", 0.08)
    for s in (-1, 1):
        for i in range(8):
            m.box(0.06, 0.1, 0.1).at(s * 1.27, 0.55, -2.4 + i * 0.6).paint("brass")
    # The basket hangs over the bow from two horns of iron, with a fire in it.
    for s in (-1, 1):
        m.loft([[(s * x - 0.07, y, z - 0.07), (s * x + 0.07, y, z - 0.07), (s * x + 0.07, y, z + 0.07), (s * x - 0.07, y, z + 0.07)] for x, y, z in ((0.85, 0.5, 1.7), (0.95, 1.3, 2.0), (0.66, 1.9, 2.4), (0.6, 1.6, 2.5))]).paint("iron")
    m.cylinder(0.34, 0.16, 8, top=0.5).at(0, 0.98, 2.45).paint("iron")
    for i in range(8):
        with m.group() as bar:
            m.box(0.07, 0.6, 0.06).tilt(x=14).at(0, 1.1, 0.5).paint("iron")
        bar.turn(i * 45).at(0, 0, 2.45)
    m.lathe([(0.66, 0), (0.66, 0.08), (0.58, 0.08)], 8).at(0, 1.62, 2.45).paint("iron")
    m.cylinder(0.46, 0.3, 7, top=0.5).at(0, 1.14, 2.45).paint("emberPetal").use("lamp")
    for x, z, h, paint in ((0, 0, 1.05, "emberGold"), (0.24, 0.1, 0.7, "emberPetal"), (-0.22, -0.08, 0.76, "emberPetal"), (0.05, -0.24, 0.6, "emberGold"), (-0.08, 0.24, 0.62, "emberWhite")):
        m.cone(0.2, h, 5).at(x, 1.36, 2.45 + z).paint(paint).use("flame")
    m.light(0, 1.9, 2.45)
    # A stove pipe at the stern, a heap of coal, and a shovel in it.
    m.cylinder(0.2, 1.5, 7).at(0.7, 0.5, -2.75).paint("iron")
    m.cylinder(0.28, 0.14, 7).at(0.7, 1.9, -2.75).paint("brass")
    m.rock(0.42).at(-0.5, 0.48, -2.72).paint("wreckTar")
    m.box(0.06, 0.8, 0.06).tilt(x=16).at(-0.5, 0.6, -2.7).paint("woodPale")
    wheel(m, 0, 0.5, -1.1, 0.33)


@boat("ice-floe")
def ice_floe(m, v):
    edge = [(-1.3, -2.8), (0.5, -2.95), (1.7, -2.2), (1.95, -0.6), (1.75, 1.2), (1.0, 2.5), (-0.4, 2.9), (-1.6, 2.1), (-2.0, 0.5), (-1.85, -1.4)]
    grown = lambda k, y: [(x * k, y, z * k) for x, z in edge]
    m.loft([grown(0.6, -0.55), grown(0.92, -0.05)]).paint("iceDeep")
    m.loft([grown(0.92, -0.05), grown(1.0, 0.3)]).paint("iceBlue")
    m.loft([grown(1.02, 0.3), grown(0.95, 0.5)]).paint("snow")
    # Blocks set up on the edge, blue where they are cut.
    for x, z, r, turn in ((-1.65, 1.1, 0.5, 20), (1.55, 1.7, 0.42, 50), (-1.6, -1.6, 0.36, 10), (0.2, 2.45, 0.4, 35)):
        m.box(r, r * 1.5, r * 0.9).turn(turn).tilt(z=8).at(x, 0.42, z).paint("iceSheet").bevel(0.06)
    # Who was on it when it was borrowed.
    with m.group() as bird:
        m.ball(0.26, 1).scale(0.9, 1.35, 0.85).at(0, 0, 0).paint("inkDark")
        m.ball(0.2, 1).scale(0.85, 1.4, 0.7).at(0, 0.03, 0.1).paint("snow")
        m.ball(0.16, 1).at(0, 0.6, 0.02).paint("inkDark")
        m.cone(0.05, 0.16, 5).tilt(x=90).at(0, 0.75, 0.15).paint("coralOrange")
        for s in (-1, 1):
            m.box(0.05, 0.36, 0.16).tilt(z=s * 20).at(s * 0.24, 0.2, 0).paint("inkDark")
            m.box(0.12, 0.05, 0.18).at(s * 0.1, -0.01, 0.12).paint("coralOrange")
    bird.turn(-20).at(1.55, 0.5, -1.1)
    m.cylinder(0.04, 1.9, 5).at(-1.55, 0.45, -0.2).paint("woodPale")
    m.loft([[(-1.52, 1.75, -0.2), (-1.52, 2.3, -0.2), (-1.48, 2.3, -0.2), (-1.48, 1.75, -0.2)], [(-1.42, 1.8, -0.75), (-1.42, 2.2, -0.75), (-1.38, 2.2, -0.75), (-1.38, 1.8, -0.75)], [(-1.52, 1.95, -1.15), (-1.52, 2.05, -1.15), (-1.48, 2.05, -1.15), (-1.48, 1.95, -1.15)]]).paint("tentOrange")
    # A sledge's runners for a steering post.
    wheel(m, 0, 0.5, -0.7, 0.32)
    m.cylinder(0.3, 0.02, 8).at(0.75, 0.5, 1.95).paint("iceBlack")


@boat("blown-umbrella")
def blown_umbrella(m, v):
    n = 8
    at = lambda i, r, y: (r * math.sin(i / n * math.tau), y, r * math.cos(i / n * math.tau))
    for i in range(n):
        rows = []
        # Each panel is a little hollow at its edge, between two ribs.
        for r, y in ((0.2, -0.3), (1.3, 0.06), (1.85, 0.42), (2.15, 0.95)):
            a, b = at(i, r, y), at(i + 1, r, y)
            inner = at(i + 0.5, r * 0.98, y - (0.14 if r > 2 else 0))
            rows.append([a, inner, b, (b[0], b[1] - 0.07, b[2]), (inner[0], inner[1] - 0.07, inner[2]), (a[0], a[1] - 0.07, a[2])])
        m.loft(rows).paint(("parasolRed", "paintWhite")[i % 2])
        x, y, z = at(i, 2.15, 0.93)
        m.box(0.1, 0.22, 0.1).at(x, y - 0.03, z).paint("iron")
    m.cylinder(1.3, 0.3, 8, top=1.52).at(0, 0.02, 0).paint("parasolDark")
    m.cylinder(1.5, 0.05, 8).at(0, 0.31, 0).paint("plank")
    # The stick, with its handle up in the air where the point should be.
    m.cylinder(0.07, 2.5, 6).at(0, 0.3, 0).paint("woodPale")
    tube(m, ((2.75, 0, 0.1), (3.05, 0, 0.1), (3.28, 0.16, 0.1), (3.3, 0.38, 0.1), (3.1, 0.52, 0.1), (2.92, 0.5, 0.1)), "canvasRed")
    m.cylinder(0.13, 0.14, 6).at(0, 2.62, 0).paint("sunGold")
    m.cylinder(0.05, 0.4, 5).at(0, -0.6, 0).paint("iron")
    wheel(m, 0, 0.34, -0.42, 0.26)


ORGAN = ((-4.7, 1.3, -0.3, 0.3), (-3, 1.7, -0.4, 0.28), (0, 1.8, -0.42, 0.26), (3, 1.35, -0.35, 0.3), (4.4, 0.6, -0.2, 0.4), (4.9, 0.08, 0, 0.5))


@boat("pipe-organ")
def pipe_organ(m, v):
    shell(m, ORGAN, 0.6, "choirDeep")
    floor(m, ORGAN, 0.6, "choirPale")
    sides(m, ORGAN, 0.6, "choirWhite")
    stripe(m, ORGAN, 0.36, "choirGold", 0.09)
    # The case across the stern, the pipes stepped up to the middle and down again.
    slab(m, -1.4, -4.5, 1.4, -3.5, 0.6, 1.35).paint("choirMid")
    slab(m, -1.5, -4.55, 1.5, -3.42, 1.35, 1.46).paint("choirGold")
    for i in range(9):
        x = -1.24 + i * 0.31
        tall = (0.9, 1.3, 1.75, 2.2, 2.7, 2.2, 1.75, 1.3, 0.9)[i]
        m.cylinder(0.135, tall, 6).at(x, 1.46, -4.05).paint("choirGold" if i % 2 else "choirGoldPale")
    # Keys, where the wheel should be.
    slab(m, -0.85, -3.5, 0.85, -3.2, 1.0, 1.1).paint("choirGold")
    for i in range(4):
        slab(m, -0.78 + i * 0.4, -3.36, -0.42 + i * 0.4, -3.14, 1.08, 1.13).paint("porcelain" if i % 2 else "choirDeep")
    # Short pipes go down both sides, and a rose of glass is at the bow.
    for s in (-1, 1):
        for i in range(5):
            m.cylinder(0.12, 0.95 - i * 0.12, 6).at(s * (1.66 - 0.02 * i * i), 0.6, -2.7 + i * 0.95).paint("choirGold" if i % 2 else "choirGoldPale")
    with m.group() as rose:
        for i in range(8):
            with m.group() as pane:
                m.box(0.3, 0.36, 0.08).at(0, 0.18, 0).paint(("paneRose", "paneAmber", "paneTeal", "paneViolet")[i % 4]).use("lamp")
            pane.tilt(z=i * 45)
        m.cylinder(0.17, 0.14, 8).tilt(x=90).at(0, 0, -0.07).paint("choirGold")
    rose.at(0, 1.5, 4.35)
    slab(m, -0.1, 4.28, 0.1, 4.42, 0.6, 1.0).paint("choirGold")
    m.light(0, 1.5, 4.3)
    wheel(m, 0, 0.6, -1.9, 0.33)


NIGHT = ((-5.6, 0.5, 0.1, 0.5), (-4.7, 1.5, -0.3, 0.3), (-2.8, 2.02, -0.45, 0.26), (0, 2.1, -0.5, 0.26), (2.8, 2.0, -0.45, 0.26), (4.8, 1.3, -0.2, 0.34), (5.8, 0.4, 0.1, 0.5))


@boat("night-barge")
def night_barge(m, v):
    shell(m, NIGHT, 0.7, "nightIceDark")
    floor(m, NIGHT, 0.7, "blanketBlueDark")
    sides(m, NIGHT, 0.7, "nightIce")
    stripe(m, NIGHT, 0.44, "crownGoldLight", 0.08)
    # Stars sewn on the boards underfoot and along the sides.
    for x, z in ((-1.1, -2.2), (0.9, -1.2), (-0.7, 0.4), (1.2, 1.4), (-1.2, 2.2), (0.4, 3.4), (-0.5, -3.9)):
        m.box(0.24, 0.02, 0.24).turn(45).at(x, 0.695, z).paint("crownGoldLight")
    for s in (-1, 1):
        for i in range(4):
            z = -3.2 + i * 2.1
            m.box(0.05, 0.17, 0.17).at(s * (2.13 - 0.02 * z * z), 0.16, z).paint("moonWhite").use("glow")
    # The moon at the bow, on her back.
    n = 9
    rows = []
    for i in range(n):
        a = math.radians(-128 + 256 * i / (n - 1))
        w = 0.42 * math.cos(a * 0.68) + 0.02
        y, z = 2.35 - 1.35 * math.cos(a), 5.5 + 1.2 * math.sin(a)
        iy, iz = 2.35 - (1.35 - w * 1.5) * math.cos(a), 5.5 + (1.2 - w * 1.5) * math.sin(a)
        rows.append([(-w * 0.6, y, z), (w * 0.6, y, z), (w * 0.6, iy, iz), (-w * 0.6, iy, iz)])
    m.loft(rows).paint("moonlight").use("lamp")
    m.light(0, 2.0, 5.5)
    # A canopy post at the stern with the stars hung from it, clear of whoever steers.
    tube(m, ((0.7, -5.3, 0.16), (2.0, -5.7, 0.13), (3.2, -5.4, 0.11), (3.7, -4.7, 0.08)), "crownGold")
    for z, y in ((-5.0, 3.0), (-4.65, 3.1)):
        m.box(0.03, 0.4, 0.03).at(0, y + 0.1, z).paint("crownGold")
        for turn in (0, 45):
            m.box(0.3, 0.3, 0.08).tilt(z=turn).at(0, y - 0.2, z).paint("crownGoldLight").use("lamp")
    # Pillows and a turned-down blanket in the bow and along the sides.
    for x, z, turn, paint in ((-1.62, 1.9, 80, "pillowWhite"), (1.62, 0.4, -86, "pillowShade"), (-1.7, -0.9, 90, "coatWoolLight"), (1.6, -2.1, -78, "pillowWhite")):
        m.box(0.8, 0.26, 0.4).turn(turn).at(x * 1.06, 0.7, z).paint(paint).bevel(0.08)
    wheel(m, 0, 0.7, -3.3, 0.36)


BONES = ((-4.4, 0.12, 0.1, 0.4), (-3.2, 0.8, -0.2, 0.2), (-1, 1.15, -0.36, 0.14), (1.6, 1.12, -0.36, 0.14), (3.1, 0.7, -0.2, 0.2), (3.7, 0.3, 0, 0.3))


@boat("rib-boat")
def rib_boat(m, v):
    shell(m, BONES, 0.45, "bootLeather")
    floor(m, BONES, 0.45, "bootLeatherLight")
    sides(m, BONES, 0.45, "bootLeatherDark")
    # The ribs that it is laced to, up over the sides.
    for i in range(7):
        z = -2.9 + i * 0.95
        w = 1.17 - 0.036 * (z - 0.2) ** 2
        tall = 1.75 - 0.07 * (z - 0.2) ** 2
        for s in (-1, 1):
            m.loft([[(s * x - 0.07, y, z - 0.09), (s * x + 0.07, y, z - 0.09), (s * x + 0.07, y, z + 0.09), (s * x - 0.07, y, z + 0.09)] for x, y in ((w * 0.84, 0.0), (w + 0.1, 0.5), (w + 0.12, tall * 0.72), (w - 0.16, tall))]).paint("boneOld" if i % 2 else "ivoryLight")
    # Its backbone goes on behind for a tail.
    for i in range(6):
        z, y, r = -3.7 - i * 0.28, 0.72 + i * 0.13, 0.26 - i * 0.03
        m.box(r, r, 0.2).at(0, y - r / 2, z).paint("boneOld")
        m.box(r * 0.4, r * 1.7, 0.12).at(0, y, z).paint("boneOldShade")
    # The skull at the bow, with a good many teeth.
    with m.group() as skull:
        m.loft([[(-w, low, z), (w, low, z), (w * 0.8, top, z), (-w * 0.8, top, z)] for z, w, low, top in ((-0.7, 0.42, 0.1, 0.72), (-0.2, 0.52, 0.0, 0.8), (0.4, 0.4, 0.02, 0.56), (1.2, 0.3, 0.02, 0.36), (1.4, 0.2, 0.06, 0.28))]).paint("ivoryLight")
        m.loft([[(-w, y, z), (w, y, z), (w, y + 0.13, z), (-w, y + 0.13, z)] for z, w, y in ((-0.6, 0.42, -0.2), (0.4, 0.36, -0.36), (1.3, 0.22, -0.34))]).paint("boneOld")
        for s in (-1, 1):
            m.box(0.12, 0.24, 0.28).at(s * 0.42, 0.34, -0.14).paint("wreckTar")
            m.box(0.1, 0.1, 0.14).at(s * 0.16, 0.26, 1.16).paint("wreckTar")
            for i in range(4):
                m.pyramid(0.1, 0.18, 0.12).tilt(x=180).at(s * (0.36 - i * 0.04), 0.06, 0.2 + i * 0.3).paint("porcelain")
    skull.at(0, 0.85, 3.85).scale(1.0, 1.15, 0.95)
    wheel(m, 0, 0.45, -1.9, 0.33)


@boat("lost-cloud")
def lost_cloud(m, v):
    # Heaped up all round, and trodden flat in the middle.
    m.loft([[(1.1 * math.cos(k / 10 * math.tau) * s, y, -0.1 + 1.9 * math.sin(k / 10 * math.tau) * s) for k in range(10)] for s, y in ((0.8, -0.2), (1.1, 0.2), (1.05, 0.62))]).paint("cloudWhite")
    for x, z, r, paint in (
        (-1.15, -1.3, 0.62, "cloudWhite"), (-1.25, -0.2, 0.55, "cloudBlue"), (-1.2, 0.9, 0.62, "cloudWhite"),
        (1.15, -1.0, 0.58, "cloudBlue"), (1.25, 0.1, 0.52, "cloudWhite"), (1.15, 1.1, 0.6, "cloudBlue"),
        (0.0, -2.1, 0.72, "cloudWhite"), (-0.65, -2.0, 0.5, "cloudBlue"), (0.7, -1.95, 0.52, "cloudWhite"),
        (0.0, 2.0, 0.66, "cloudWhite"), (0.6, 1.8, 0.5, "cloudWhite"), (-0.6, 1.85, 0.52, "cloudBlue"),
    ):
        m.ball(r, 1).turn(x * 70 + z * 40).at(x, 0.32 - r * 0.72, z).paint(paint)
    for x, z, r in ((-0.7, -1.3, 0.5), (0.7, 0.9, 0.55), (0, 0, 0.6)):
        m.ball(r, 1).at(x, -0.45 - r * 0.3, z).paint("cloudShade")
    # A rope ladder over the side that ends where its isle was, and a small flag of weather.
    for z in (-0.35, 0.05):
        m.box(0.04, 0.75, 0.04).at(1.72, 0.0, z).paint("rope")
    for i in range(3):
        m.box(0.05, 0.05, 0.44).at(1.73, 0.08 + i * 0.24, -0.15).paint("woodPale")
    m.cylinder(0.035, 1.5, 5).at(-0.35, 0.7, -2.1).paint("brass")
    for i, paint in enumerate(("coralRed", "sunGold", "paneTeal")):
        m.box(0.04, 0.13, 0.62 - i * 0.12).at(-0.35, 2.05 - i * 0.13, -2.4 + i * 0.06).paint(paint)
    wheel(m, 0, 0.6, -0.4, 0.3)


@boat("big-mouth")
def big_mouth(m, v):
    # A fish cut open along the back, its lower jaw the bow.
    rows = ((-2.6, 0.35, 0.5), (-1.9, 0.95, 0.5), (-0.5, 1.4, 0.5), (1.0, 1.5, 0.5), (2.3, 1.35, 0.5), (3.0, 0.95, 0.5), (3.35, 0.4, 0.5))
    m.loft([[(-w, top, z), (-w * 0.98, 0.15, z), (-w * 0.5, -0.4, z), (w * 0.5, -0.4, z), (w * 0.98, 0.15, z), (w, top, z)] for z, w, top in rows]).paint("shoreBlue")
    m.loft([[(-w * 0.55, -0.44, z), (w * 0.55, -0.44, z), (w * 1.0, 0.1, z), (-w * 1.0, 0.1, z)] for z, w, _ in rows[1:]]).paint("furPale")
    slab(m, -1.02, -1.85, 1.02, 2.05, 0.4, 0.55).paint("crabRose")
    for s in (-1, 1):
        # Lips, with small blunt teeth along them.
        m.loft([[(s * (w - 0.28), 0.62, z), (s * (w + 0.06), 0.62, z), (s * (w + 0.06), 0.92, z), (s * (w - 0.28), 0.92, z)] for z, w in ((0.6, 1.46), (1.6, 1.46), (2.4, 1.3), (3.0, 0.92), (3.34, 0.42))]).paint("shoreBlueDark")
        for i, (z, w) in enumerate(((1.0, 1.3), (1.5, 1.3), (2.0, 1.22), (2.45, 1.08), (2.85, 0.8))):
            m.pyramid(0.2, 0.26, 0.2).at(s * w, 0.9, z).paint("porcelain")
        # Its cheeks, with an eye on each.
        m.loft([oval(-2.0, 0.24, 1.0, 0.4, 7), oval(-0.8, 0.3, 1.35, 0.4, 7), oval(0.3, 0.3, 1.5, 0.45, 7), oval(0.75, 0.16, 1.2, 0.6, 7)]).at(s * 1.28, 0, 0).paint("shoreBlue")
        m.ball(0.34, 1).scale(0.8, 1, 1).at(s * 1.42, 1.1, 0.25).paint("lampYellow")
        m.ball(0.2, 1).scale(0.8, 1, 1).at(s * 1.62, 1.28, 0.34).paint("eye")
        m.loft([[(s * 1.4, 0.3, -0.3), (s * 1.4, 0.7, -0.3), (s * 1.46, 0.5, -0.3)], [(s * 1.7, 0.1, -1.0), (s * 1.7, 0.75, -1.0), (s * 1.76, 0.4, -1.0)], [(s * 1.75, 0.1, -1.5), (s * 1.75, 0.6, -1.5), (s * 1.78, 0.35, -1.5)]]).paint("coralOrange")
    # Tail and back fin.
    m.loft([oval(-2.4, 0.4, 0.95, 0.1, 7), oval(-2.95, 0.22, 0.8, 0.3, 7), oval(-3.15, 0.12, 0.78, 0.35, 7)]).paint("shoreBlue")
    m.loft([[(-0.05, 0.4, -3.05), (0.05, 0.4, -3.05), (0.05, 0.75, -3.05), (-0.05, 0.75, -3.05)], [(-0.04, 0.0, -3.65), (0.04, 0.0, -3.65), (0.04, 1.65, -3.65), (-0.04, 1.65, -3.65)]]).paint("coralOrange")
    m.loft([[(-0.05, 0.8, -2.0), (0.05, 0.8, -2.0), (0, 1.5, -2.1)], [(-0.04, 0.8, -2.7), (0.04, 0.8, -2.7), (0, 1.35, -2.9)]]).paint("coralOrange")
    # A hook in its lip, from somebody less lucky.
    tube(m, ((1.4, 3.0, 0.045), (0.95, 3.0, 0.045), (0.72, 3.2, 0.045), (0.8, 3.42, 0.045), (1.0, 3.44, 0.03)), "iron", 5).at(0.55, 0, -0.1)
    wheel(m, 0, 0.55, -0.7, 0.32)


@boat("sea-chest")
def sea_chest(m, v):
    m.loft([[(x * 1.28, y, z), (-x * 1.28, y, z), (-x * 1.28, y, -z), (x * 1.28, y, -z)] for x, y, z in ((0.94, -0.35, 1.45), (1.0, 0.45, 1.6))]).paint("wreckHullTop")
    slab(m, -1.2, -1.15, 1.2, 1.35, 0.4, 0.55).paint("wreckDeck")
    # Its sides stand over the boards, bound in brass, with the lock in front.
    for s in (-1, 1):
        slab(m, *((1.24, -1.65, 1.42, 1.65) if s > 0 else (-1.42, -1.65, -1.24, 1.65)), 0.35, 0.88).paint("wreckHull")
        for z in (-1.5, 0, 1.5):
            m.box(0.06, 0.62, 0.2).at(s * 1.43, 0.3, z).paint("brass")
        m.lathe([(0.2, 0), (0.2, 0.06), (0.13, 0.06)], 8).tilt(z=-90 * s).at(s * 1.45, 0.55, 0.75).paint("iron")
    slab(m, -1.42, 1.42, 1.42, 1.65, 0.35, 0.88).paint("wreckHull")
    slab(m, -1.42, -1.65, 1.42, -1.45, 0.35, 0.88).paint("wreckHull")
    for x in (-1.0, 1.0):
        m.box(0.2, 0.62, 0.06).at(x, 0.3, 1.66).paint("brass")
    m.box(0.44, 0.44, 0.08).at(0, 0.44, 1.67).paint("crownGold")
    m.box(0.1, 0.2, 0.1).at(0, 0.55, 1.69).paint("inkDark")
    # The lid, open over the stern like the hood of a pram.
    with m.group() as lid:
        n = 6
        for i in range(n):
            a, b = math.pi * i / n, math.pi * (i + 1) / n
            m.loft([[(x, 0.62 * math.sin(a), 0.8 - 0.8 * math.cos(a)), (x, 0.62 * math.sin(b), 0.8 - 0.8 * math.cos(b)), (x, 0.5 * math.sin(b), 0.8 - 0.68 * math.cos(b)), (x, 0.5 * math.sin(a), 0.8 - 0.68 * math.cos(a))] for x in (-1.42, 1.42)]).paint("wreckHullTop" if i % 2 else "wreckHull")
            for x in (-1.0, 1.0):
                m.loft([[(x + d, 0.67 * math.sin(a), 0.8 - 0.85 * math.cos(a)), (x + d, 0.67 * math.sin(b), 0.8 - 0.85 * math.cos(b)), (x + d, 0.6 * math.sin(b), 0.8 - 0.78 * math.cos(b)), (x + d, 0.6 * math.sin(a), 0.8 - 0.78 * math.cos(a))] for d in (-0.1, 0.1)]).paint("brass")
    lid.tilt(x=-82).at(0, 0.88, -1.55)
    # What nobody could bear to take out.
    for x, z, r, paint in ((-0.8, 1.16, 0.3, "crownGoldLight"), (0.75, 1.2, 0.26, "crownGold"), (0.95, -1.05, 0.26, "crownGoldLight")):
        m.rock(r).at(x, 0.53, z).paint(paint)
    m.box(0.13, 0.13, 0.13).turn(45).tilt(x=30).at(-0.72, 0.8, 1.1).paint("paneRose")
    m.box(0.12, 0.12, 0.12).turn(30).tilt(x=30).at(0.7, 0.74, 1.14).paint("paneTeal")
    wheel(m, 0, 0.55, 0.0, 0.3)


@boat("little-niece")
def little_niece(m, v):
    body = ((3.1, 0.3, 0.55, 0.0), (2.8, 0.75, 0.85, -0.3), (2.1, 1.06, 1.12, -0.5), (1.2, 1.12, 0.72, -0.55), (-0.2, 1.08, 0.72, -0.5), (-1.4, 0.85, 0.72, -0.35), (-2.2, 0.5, 0.75, -0.1), (-2.7, 0.24, 0.85, 0.25))
    m.loft([oval(z, w, top, low, 9) for z, w, top, low in body]).paint("slateViolet")
    # Her belly is in planks, for she was made and not born.
    for i, paint in enumerate(("snowLilac", "pillowWhite", "snowLilac")):
        w0, w1 = 0.99 - i * 0.16, 0.9 - i * 0.2
        y = 0.0 - i * 0.16
        for s in (-1, 1):
            m.loft([[(s * w * k, y, z), (s * (w * k + 0.05), y, z), (s * (w * k + 0.03), y + 0.13, z), (s * w * k, y + 0.13, z)] for z, w, k in ((2.6, w0, 0.88), (1.6, w0 * 1.08, 1.0), (0.2, w0 * 1.08, 1.0), (-1.2, w1 * 0.95, 0.9))]).paint(paint)
    # A saddle to stand in, with its fringe.
    slab(m, -0.62, -1.3, 0.62, 0.95, 0.6, 0.75).paint("clothMustard")
    for s in (-1, 1):
        m.box(0.08, 0.34, 2.2).at(s * 0.7, 0.62, -0.18).paint("clothTeal")
        for i in range(5):
            m.box(0.09, 0.14, 0.14).at(s * 0.74, 0.5, -1.0 + i * 0.44).paint("sunGold")
        m.loft([[(s * 0.95, 0.0, 1.2), (s * 0.95, 0.0, 0.6), (s * 0.95, 0.14, 0.6), (s * 0.95, 0.14, 1.2)], [(s * 1.18, -0.12, 0.5), (s * 1.18, -0.12, 0.1), (s * 1.18, -0.02, 0.1), (s * 1.18, -0.02, 0.5)]]).paint("inkDark")
        # The smile of the family.
        m.box(0.06, 0.07, 0.7).tilt(x=-14).at(s * 0.93, 0.12, 2.4).paint("inkDark")
    eyes(m, 0.96, 0.7, 2.05, 0.17)
    m.box(0.3, 0.1, 0.26).at(0, 1.02, 1.75).paint("inkDark")
    for x, y, z, r in ((0.45, 0.98, 2.2, 0.14), (-0.5, 0.94, 1.95, 0.17), (0.3, 0.74, -1.6, 0.12)):
        m.cylinder(r, 0.07, 6).tilt(z=-x * 40).at(x, y, z).paint("snowViolet")
    # Her flukes stand up behind, and a brass spout at her blowhole gives steam.
    m.loft([[(-0.12, 0.7, -2.55), (0.12, 0.7, -2.55), (0.12, 0.95, -2.7), (-0.12, 0.95, -2.7)], [(-0.1, 1.2, -2.85), (0.1, 1.2, -2.85), (0.1, 1.25, -3.0), (-0.1, 1.25, -3.0)]]).paint("slateViolet")
    for s in (-1, 1):
        m.loft([[(0, 1.12, -2.86), (0, 1.12, -2.98), (0, 1.5, -2.98), (0, 1.5, -2.86)], [(s * 0.55, 1.3, -2.9), (s * 0.55, 1.3, -3.0), (s * 0.55, 1.68, -3.0), (s * 0.55, 1.68, -2.9)], [(s * 1.0, 1.7, -2.95), (s * 1.0, 1.7, -3.0), (s * 1.0, 1.82, -3.0), (s * 1.0, 1.82, -2.95)]]).paint("inkDark")
    m.cylinder(0.1, 0.34, 6, top=0.14).at(0, 1.1, 1.75).paint("brass")
    wheel(m, 0, 0.75, -0.15, 0.27)


@boat("layer-cake")
def layer_cake(m, v):
    m.cylinder(2.15, 0.14, 16, top=2.28).at(0, -0.12, 0).paint("porcelain")
    m.cylinder(2.0, 0.53, 16).at(0, 0, 0).paint("oddGold")
    m.cylinder(2.03, 0.12, 16).at(0, 0.16, 0).paint("coralRed")
    m.cylinder(2.07, 0.1, 16).at(0, 0.45, 0).paint("blossomLight")
    m.cylinder(1.0, 0.35, 12).at(0, 0.53, 0).paint("oddGold")
    m.cylinder(1.03, 0.1, 12).at(0, 0.62, 0).paint("coralRed")
    m.cylinder(1.06, 0.09, 12).at(0, 0.81, 0).paint("blossomLight")
    # Icing that ran down the side.
    for i in range(12):
        with m.group() as drip:
            m.box(0.42, (0.2, 0.32, 0.16, 0.26)[i % 4], 0.07).at(0, 0.5 - (0.2, 0.32, 0.16, 0.26)[i % 4], 2.0).paint("blossomLight")
        drip.turn(i * 30)
    # Eight candles round the edge, each with a cherry between it and the next.
    for i in range(8):
        with m.group() as slot:
            m.cylinder(0.08, 0.75, 6).at(0, 0.55, 1.86).paint(("paneTeal", "coralPink", "sunGold", "blanketBlueLight")[i % 4])
            m.cone(0.09, 0.26, 5).at(0, 1.34, 1.86).paint("emberGold").use("flame")
        slot.turn(i * 45 + 22.5)
        with m.group() as cherry:
            m.ball(0.17, 1).at(0, 0.5, 1.84).paint("coralRed")
        cherry.turn(i * 45)
    m.light(0, 1.6, 1.86)
    m.light(0, 1.6, -1.86)
    wheel(m, 0, 0.55, -1.72, 0.26)
