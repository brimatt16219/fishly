"""
The Bellows (task 4.11): the inside of the sleeping giant's chest. One stands on
a shelf at the near side and looks over a lake of lava at his ribs, his lungs
and his heart. Its outlines are in packages/content/src/places/bellows.json and
where everything stands in bellows.ts beside it. It is made as the first camera
sees it and turned by 45 degrees where it is placed.

The lake is the page's, and rises and sinks; so are the lungs and the heart, which
move (apps/client/src/bellows). Nothing tall stands on the near side, where it
would hide whoever stands there.
"""

import math

from emberjaw import band
from kit import grow, model
from near_kit import outline, ring, shapes

SHAPE = shapes("bellows")
GROUP = "islet-bellows"
FLOOR, BONE, LEDGE, DEW, HIGH, LOW = 1.6, 1.7, 0.95, 1.5, 1.2, 0.35
BANKED, HEART = outline(SHAPE["banked"]), outline(SHAPE["heart"])
# The whole lake: the two of them without the edge they share.
LAKE = BANKED[:6] + HEART[1:5] + BANKED[10:]
STRIP = outline(SHAPE["strip"])
FLESH, FLESH_DARK, FLESH_DEEP = "kilnBrick", "roofDark", "bogWood"


def chest(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def bar(m, x0, y0, z0, x1, y1, z1, w0, w1, colour, sides=6):
    """A round length between any two spots, for a bone: thicker at one end than at the other."""
    d = (x1 - x0, y1 - y0, z1 - z0)
    long = math.sqrt(sum(c * c for c in d)) or 1
    d = tuple(c / long for c in d)
    up = (0, 1, 0) if abs(d[1]) < 0.9 else (1, 0, 0)
    a = (d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0])
    size = math.sqrt(sum(c * c for c in a)) or 1
    a = tuple(c / size for c in a)
    b = (d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0])
    def circle(x, y, z, r):
        return [tuple(p + r * (math.cos(t) * u + math.sin(t) * w) for p, u, w in zip((x, y, z), a, b)) for t in (i / sides * math.tau for i in range(sides))]
    return m.loft([circle(x0, y0, z0, w0), circle(x1, y1, z1, w1)]).paint(colour)


@chest("isle-bellows", sits="water")
def isle_bellows(m, v):
    """The dark, the bed of the lake, the shelf one stands on, and the pool of dew in it."""
    # Over the waves of the sea, which goes on under everything, and just under the lava at its lowest.
    m.box(116, 1, 116).at(0, -0.7, 0).paint("voidBlack")
    # His side, going up in rolls behind the lake: low in front and dark behind.
    band(m, LAKE, ((3.4, -0.9), (2.2, 0.3), (0.9, 1.3), (0.3, 1.45), (0.02, 1.2), (-0.1, -0.5))).paint(FLESH_DARK)
    # The shelf: lung-red rock, worn pale where the doctor walks.
    strip = m.uneven([(-19.6, 4.4), *grow(BANKED, 0.02)[:5], (17.4, 1.0), (19.4, 6), (18.2, 10.9), (8, 11.6), (-8, 11.6), (-18.2, 11.2)], 3, 0.0)
    m.land(strip, FLOOR - 0.32, -1.0, 0.5).paint("eye")
    m.land(grow(strip, -0.1), FLOOR, FLOOR - 0.34, 0.12).paint(FLESH)
    for x, z, across, deep, colour in (
        (-12, 8.6, 4.4, 1.7, "fenRootTop"), (-3, 8.4, 4, 1.4, "fenRootTop"), (4.6, 8, 3.4, 1.3, "fenRootTop"), (-6.9, 7.2, 1.6, 1.0, "fenRootTop"),
        (16.4, 5, 1.5, 2.2, FLESH_DARK), (-16.4, 9.6, 1.6, 1.0, FLESH_DARK), (0.4, 10.6, 3, 0.6, FLESH_DARK),
    ):
        patch = m.uneven([(x + px * across, z + pz * deep) for px, pz in ring(1, 10)], 9, 0.25)
        m.land(patch, FLOOR + 0.012, FLOOR - 0.1, 0.06).paint(colour)
    # Veins run through the floor to the edge, with a little light in them.
    for line in ([(-15, 10.4), (-13, 8.9), (-13.6, 7.4), (-11.6, 6.4)], [(1.8, 11), (2.6, 9.2), (1.2, 7.8), (2, 6.2)], [(16.6, 9.6), (16.2, 7), (17, 4.6)]):
        for (ax, az), (bx, bz) in zip(line, line[1:]):
            long = math.hypot(bx - ax, bz - az) + 0.12
            turn = math.degrees(math.atan2(-(bz - az), bx - ax))
            m.box(long, 0.03, 0.34).at((ax + bx) / 2, FLOOR, (az + bz) / 2).turn(turn).paint(FLESH_DARK)
            m.box(long, 0.05, 0.12).at((ax + bx) / 2, FLOOR, (az + bz) / 2).turn(turn).paint("coralOrange").use("flame")
    # A low roll of him behind whoever stands there.
    for i in range(18):
        x = -17.4 + i * 2.05
        m.ball(1.25, 1).scale(1.1, 0.5, 0.7).at(x, FLOOR - 0.75, 11.5 + 0.12 * math.sin(i * 2.3)).paint(FLESH_DARK if i % 2 else FLESH_DEEP)
    # And below that, down into the dark.
    for z, y, colours in ((13.0, 0.0, (FLESH_DEEP, "eye")), (14.7, -0.5, ("eye", "voidBlack"))):
        for i in range(16):
            x = -16.4 + i * 2.2 + (0.9 if z > 14 else 0)
            m.ball(1.3, 1).scale(1.15, 0.5, 0.75).at(x, y + 0.1 * math.sin(i * 1.7), z).paint(colours[i % 2])
    # The pool of dew: clear, in a basin of pale lime.
    dew = outline(SHAPE["dew"])
    m.land(grow(dew, 0.42), FLOOR + 0.12, FLOOR - 0.3, 0.12).paint("ivoryShade")
    m.land(grow(dew, 0.12), FLOOR + 0.13, FLOOR - 0.3, 0.05).paint("ivoryLight")
    for by, y, colour in ((0.0, 0.135, "poolFilm"), (-0.3, 0.14, "poolMint"), (-0.62, 0.145, "poolTurquoise"), (-0.95, 0.15, "poolDeep")):
        m.land(grow(dew, by), FLOOR + y, FLOOR - 0.2, 0.0).paint(colour)


@chest("isle-bellows-ribs", sits="water")
def ribs(m, v):
    """His ribs, like the pillars of a hall: up out of the lava on the far side, and over it."""
    # Where each comes up, how tall it is and how far it leans out over the lake.
    for i, (x, z, tall, over, lean) in enumerate((
        (-18.6, -3.0, 6.6, 3.2, 5.0), (-16.6, -8.6, 8.2, 4.6, 3.6), (-12.0, -12.9, 9.6, 5.4, 2.0), (-6.2, -14.9, 10.4, 5.8, 0.6),
        (0.2, -15.2, 10.4, 5.8, -0.6), (6.6, -15.2, 9.8, 5.4, -1.6), (18.2, -8.2, 7.4, 3.6, -4.4),
    )):
        spots = [(x, -0.8, z, 0.95), (x - lean * 0.12, tall * 0.34, z - over * 0.16, 0.86), (x - lean * 0.02, tall * 0.66, z + over * 0.06, 0.74),
                 (x + lean * 0.34, tall * 0.9, z + over * 0.42, 0.6), (x + lean * 0.78, tall, z + over, 0.42)]
        for k, ((x0, y0, z0, r0), (x1, y1, z1, r1)) in enumerate(zip(spots, spots[1:])):
            bar(m, x0, y0, z0, x1, y1, z1, r0, r1, ("ivoryShade", "ivoryWarm", "ivory", "ivoryLight")[k])
        # A knuckle at each joint, and what the heat has left round the foot.
        m.ball(1.0, 1).scale(1, 0.7, 1).at(spots[1][0], spots[1][1] - 0.65, spots[1][2]).paint("ivoryWarm")
        m.lathe([(1.35, 0.0), (1.2, 1.25), (0.95, 1.55)], 7).at(x, 0, z).paint(FLESH_DARK)
        m.lathe([(1.4, 1.0), (1.36, 1.3)], 7).at(x, 0, z).paint("coralOrange").use("flame")
    # What light the heart gives.
    m.light(12.0, 3.2, -9.6)
    # Gristle strung from rib to rib, high up.
    for (x0, z0), (x1, z1), y in (((-16.4, -9.0), (-12, -13.3), 5.2), ((-12, -13.3), (-6.2, -15.3), 6.2), ((0.2, -15.6), (6.6, -15.5), 6.2)):
        bar(m, x0, y, z0, (x0 + x1) / 2, y - 0.8, (z0 + z1) / 2, 0.2, 0.14, FLESH_DARK, 5)
        bar(m, (x0 + x1) / 2, y - 0.8, (z0 + z1) / 2, x1, y, z1, 0.14, 0.2, FLESH_DARK, 5)
    # The wall of his chest behind it all: long red muscles side by side, going up into the dark.
    count = 34
    for i in range(count):
        a = -0.2 + i / (count - 1) * (math.pi + 0.4)
        x, z = -21.4 * math.cos(a), -2.6 - 15.4 * math.sin(a)
        tall = 5.2 + 2.6 * math.sin(a) + 0.9 * math.sin(i * 1.9)
        deep = 1 if i % 2 else 0
        r = 1.5 if deep else 1.25
        x, z = x * (1 + 0.035 * deep), z - 0.9 * deep * math.sin(a)
        m.lathe([(r, -1), (r * 1.08, tall * 0.3), (r * 0.9, tall * 0.72)], 6).at(x, 0, z).turn(i * 21).paint((FLESH_DARK, FLESH_DEEP)[deep])
        m.lathe([(r * 0.9, tall * 0.72), (r * 0.45, tall)], 6).at(x, 0, z).turn(i * 21).paint(FLESH_DEEP if not deep else "eye")


@chest("chest-ledge", 2, sits="water")
def chest_ledge(m, v):
    """A pad of his gristle, flat on top, that the lava covers when he breathes out. Its top is at y = 0."""
    corners = [(-1.35, -0.7), (-0.7, -1.05), (0.75, -1.05), (1.35, -0.6), (1.3, 0.75), (0.6, 1.05), (-0.8, 1.0), (-1.3, 0.6)]
    if v:
        corners = [(-x, z) for x, z in reversed(corners)]
    with m.group() as pad:
        m.land(corners, -0.16, -1.5, 0.35).paint("belowRock")
        m.land(grow(corners, -0.06), 0.0, -0.18, 0.08).paint("fenRoot" if v else FLESH_DARK)
        m.land(grow(corners, -0.34), 0.02, -0.1, 0.05).paint("fenRootTop")
        band(m, corners, ((0.1, -0.62), (0.06, -0.5), (-0.04, -0.5))).paint("coralOrange").use("flame")
    pad.at(0, 0, 0)


@chest("breastbone", sits="water")
def breastbone(m, v):
    """The end of his breastbone, a table of old ivory that is never covered. Its top is at y = 0."""
    corners = [(-3.2, -0.9), (-2.2, -2.0), (0.2, -2.15), (2.3, -1.9), (3.2, -0.7), (3.1, 0.9), (2.0, 2.0), (-0.4, 2.15), (-2.5, 1.9), (-3.2, 0.8)]
    m.land(corners, -0.35, -2.2, 0.7).paint("ivoryShade")
    m.land(grow(corners, -0.05), 0.0, -0.36, 0.16).paint("ivoryWarm")
    m.land(grow(corners, -0.6), 0.02, -0.1, 0.1).paint("ivory")
    band(m, grow(corners, 0.5), ((0.2, -0.62), (0.14, -0.44), (-0.1, -0.42))).paint("coralOrange").use("flame")
    for x, z, long, turn in ((-1.6, 0.4, 1.7, 12), (0.4, -0.8, 1.4, -20), (1.5, 0.7, 1.1, 30)):
        m.box(long, 0.03, 0.1).at(x, 0.015, z).turn(turn).paint("ivoryShade")


@chest("heart-shelf", sits="water")
def heart_shelf(m, v):
    """A shelf under his heart. Its top is at y = 0."""
    corners = [(-2.1, -0.6), (-1.3, -1.6), (1.4, -1.7), (2.2, -0.7), (2.1, 0.9), (1.0, 1.65), (-1.2, 1.6), (-2.1, 0.7)]
    m.land(corners, -0.35, -2.2, 0.7).paint(FLESH_DEEP)
    m.land(grow(corners, -0.05), 0.0, -0.36, 0.14).paint(FLESH)
    m.land(grow(corners, -0.5), 0.02, -0.1, 0.1).paint("fenRootTop")
    band(m, grow(corners, 0.5), ((0.2, -0.62), (0.14, -0.44), (-0.1, -0.42))).paint("coralOrange").use("flame")


@chest("giant-lung", 2, sits="water")
def giant_lung(m, v):
    """One of his lungs, about the middle of its foot. The page fills it and lets it out again."""
    side = -1 if v else 1
    for x, y, z, sx, sy, sz, r, colour in (
        (0, -0.5, 0, 1.0, 1.1, 0.8, 3.1, "blush"), (side * 2.3, 0.3, 0.3, 0.9, 1.0, 0.8, 2.3, "wallPink"), (-side * 1.9, 0.6, 0.2, 0.9, 1.15, 0.75, 2.1, "blush"),
        (side * 0.6, 3.6, 0.0, 0.95, 1.0, 0.75, 2.0, "wallPink"),
    ):
        m.ball(r, 2).roughen(0.03).scale(sx, sy, sz).at(x, y, z).paint(colour)
    # The pipes in it, as they show through.
    for x0, y0, x1, y1, w in ((0, 6.8, 0.2, 4.2, 0.3), (0.2, 4.2, side * 2.0, 2.6, 0.2), (0.2, 4.2, -side * 1.6, 2.8, 0.2), (side * 2.0, 2.6, side * 2.6, 1.6, 0.14), (-side * 1.6, 2.8, -side * 2.2, 1.7, 0.14)):
        bar(m, x0, y0, 2.0, x1, y1, 2.35, w, w * 0.7, FLESH_DARK, 5)


@chest("giant-heart", sits="water")
def giant_heart(m, v):
    """His heart, about its own middle, so that the page can make it beat."""
    m.ball(2.2, 2).scale(1.0, 0.95, 0.82).at(-0.75, -1.5, 0).paint("canvasRed")
    m.ball(2.0, 2).scale(0.95, 1.0, 0.8).at(1.0, -1.4, 0.05).paint("paintRed")
    m.lathe([(0.3, -3.3), (1.3, -2.4), (2.2, -1.0), (1.6, 0.2)], 9).scale(1.05, 1, 0.78).at(0.1, 0.4, 0.1).paint("canvasRed")
    # The way in and the ways out.
    for x0, y0, x1, y1, w, colour in ((-0.9, 1.9, -1.5, 3.6, 0.62, "roofDark"), (0.4, 2.0, 0.6, 4.2, 0.72, "clothPurple"), (1.6, 1.8, 2.5, 3.2, 0.5, "roofDark")):
        bar(m, x0, y0, 0, x1, y1, -0.2, w, w * 0.86, colour, 7)
    # The fire in it, seen through the seams.
    # One seam from top to bottom between its two halves, and what branches off it like a river seen from high up.
    seam = ((0.15, 1.5, 1.05), (-0.05, 0.7, 1.55), (0.3, -0.2, 1.8), (0.0, -1.2, 1.75), (0.2, -2.0, 1.15), (0.1, -2.7, 0.6))
    for (x0, y0, z0), (x1, y1, z1) in zip(seam, seam[1:]):
        bar(m, x0, y0, z0, x1, y1, z1, 0.2, 0.2, "coralOrange", 4).use("flame")
        bar(m, x0, y0, z0 + 0.12, x1, y1, z1 + 0.12, 0.1, 0.1, "coralYellow", 4).use("flame")
    for x0, y0, x1, y1, z1 in ((0.0, 0.7, 1.2, 1.1, 1.3), (0.3, -0.2, 1.7, -0.4, 1.35), (0.0, -1.2, -1.3, -0.5, 1.4), (-0.05, 0.7, -1.5, 0.9, 1.1)):
        bar(m, x0, y0, 1.66, x1, y1, z1, 0.14, 0.08, "coralOrange", 4).use("flame")


@chest("bellows-stair")
def bellows_stair(m, v):
    """The way out: iron rungs up a shaft, with the hatch's red wheel over them."""
    for x in (-0.95, 0.95):
        m.box(0.34, 3.0, 0.5).at(x, 0, -0.2).paint("clothGrey")
        m.box(0.42, 0.2, 0.6).at(x, 2.9, -0.2).paint("brass")
    m.box(2.3, 0.4, 0.6).at(0, 3.0, -0.2).paint("clothGrey")
    m.box(1.6, 3.0, 0.1).at(0, 0, -0.4).paint("eye")
    for i in range(8):
        m.box(1.0, 0.09, 0.12).at(0, 0.3 + i * 0.36, -0.22).paint("iron" if i % 2 else "rockLight")
    for x in (-0.52, 0.52):
        m.box(0.1, 3.0, 0.1).at(x, 0, -0.24).paint("iron")
    m.lathe([(0.42, 0), (0.42, 0.09)], 10).tilt(x=90).at(0, 3.5, 0.06).paint("paintRed")
    m.lathe([(0.26, 0), (0.26, 0.12)], 10).tilt(x=90).at(0, 3.5, 0.06).paint("eye")
    m.box(0.8, 0.07, 0.1).at(0, 3.47, 0.12).paint("paintRed")
    m.box(0.07, 0.8, 0.1).at(0, 3.1, 0.12).paint("paintRed")
    m.box(0.3, 0.42, 0.26).at(1.2, 1.7, 0.1).paint("lantern").use("flame")
    m.box(0.38, 0.09, 0.34).at(1.2, 2.12, 0.1).paint("brass")
    m.box(2.2, 0.12, 1.2).at(0, 0, 0.3).paint("iron")
    m.light(0.9, 1.9, 0.9)


@chest("chest-lamp")
def chest_lamp(m, v):
    """A doctor's lamp on a stand, with a shade that can be bent down."""
    m.cylinder(0.3, 0.08, 8).paint("iron")
    m.box(0.08, 1.25, 0.08).at(0, 0.08, 0).paint("brass")
    m.box(0.08, 0.08, 0.4).at(0, 1.28, 0.14).paint("brass")
    m.lathe([(0.34, 0), (0.12, 0.26)], 8).at(0, 1.12, 0.34).paint("clothGreen")
    m.cylinder(0.2, 0.09, 8).at(0, 1.07, 0.34).paint("lantern").use("flame")
    m.light(0, 1.0, 0.36)


@chest("chart-stand")
def chart_stand(m, v):
    """His breathing, eleven years of it, on one long roll of paper."""
    for x in (-0.5, 0.5):
        m.box(0.09, 1.5, 0.09).at(x, 0, 0).tilt(x=-6).paint("plankDark")
    m.box(0.09, 1.3, 0.09).at(0, 0, -0.42).tilt(x=14).paint("plankDark")
    with m.group() as chart:
        m.box(1.4, 0.9, 0.05).paint("ivoryLight")
        m.cylinder(0.09, 1.5, 6).tilt(z=90).at(0.75, -0.02, 0.04).paint("woodPale")
        m.cylinder(0.09, 1.5, 6).tilt(z=90).at(0.75, 0.84, 0.04).paint("woodPale")
        for i in range(12):
            y = 0.42 + 0.26 * math.sin(i * 1.05)
            m.box(0.12, 0.08, 0.03).at(-0.6 + i * 0.11, y, 0.04).paint("canvasRed")
    chart.at(0, 0.62, 0.05).tilt(x=-8)


@chest("listening-stool")
def listening_stool(m, v):
    """A stool, a cushion, a flask of tea, and a notebook left open."""
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.09, 0.5, 0.09).at(0.22 * math.cos(a), 0, 0.22 * math.sin(a)).paint("plankDark")
    m.cylinder(0.36, 0.09, 9).at(0, 0.48, 0).paint("plank")
    m.cylinder(0.33, 0.12, 9).at(0, 0.56, 0).paint("clothTeal")
    m.cylinder(0.1, 0.42, 7).at(0.56, 0, 0.1).paint("canvasRed")
    m.cylinder(0.08, 0.1, 7).at(0.56, 0.42, 0.1).paint("rockLight")
    m.box(0.42, 0.05, 0.3).at(-0.52, 0, 0.16).turn(20).paint("ivoryLight")
    m.box(0.03, 0.06, 0.3).at(-0.52, 0, 0.16).turn(20).paint("door")


@chest("tonic-crate")
def tonic_crate(m, v):
    """Linctus, by the crate. The dose is a crate."""
    m.box(1.2, 0.5, 0.8).paint("crate")
    for y in (0.04, 0.38):
        m.box(1.26, 0.09, 0.86).at(0, y, 0).paint("crateDark")
    for i, (x, z) in enumerate(((-0.38, -0.16), (0, -0.18), (0.38, -0.14), (-0.2, 0.18), (0.2, 0.2))):
        m.cylinder(0.14, 0.42, 7).at(x, 0.34, z).paint("bronzeDark" if i % 2 else "clothGreen")
        m.cylinder(0.07, 0.16, 6).at(x, 0.76, z).paint("bronzeDark" if i % 2 else "clothGreen")
        m.box(0.09, 0.07, 0.09).at(x, 0.9, z).paint("rope")
    m.box(0.5, 0.2, 0.04).at(0, 0.18, 0.42).paint("ivoryLight")
    m.box(0.34, 0.05, 0.05).at(0, 0.29, 0.43).paint("canvasRed")
    m.box(0.22, 0.04, 0.05).at(-0.06, 0.22, 0.43).paint("clothGrey")


@chest("swallowed-anchor")
def swallowed_anchor(m, v):
    """It went down the wrong way."""
    with m.group() as anchor:
        m.box(0.2, 2.2, 0.2).paint("iron")
        m.box(1.0, 0.18, 0.18).at(0, 1.75, 0).paint("clothGrey")
        m.lathe([(0.26, 0), (0.26, 0.1)], 8).tilt(x=90).at(0, 2.3, 0.05).paint("iron")
        for side in (-1, 1):
            m.box(0.2, 1.0, 0.22).at(side * 0.1, 0.02, 0).tilt(z=side * 62).paint("clothGrey")
            m.pyramid(0.4, 0.36, 0.14).at(side * 0.95, 0.42, 0).tilt(z=-side * 14).paint("iron")
    anchor.at(0, 0.1, 0).tilt(x=-72)
    for i in range(6):
        m.box(0.2, 0.08, 0.12).at(0.3 + i * 0.17, 0, -1.9 + 0.25 * math.sin(i)).turn(i * 24).paint("rockDark")


@chest("swallowed-boat")
def swallowed_boat(m, v):
    """A rowing boat, quite whole, drawn up out of the way."""
    sides = 7
    def hull(z, wide, low, high):
        return [(-wide, high, z), (-wide * 0.86, (low + high) / 2, z), (-wide * 0.45, low, z), (wide * 0.45, low, z), (wide * 0.86, (low + high) / 2, z), (wide, high, z)]
    rows = [hull(-1.5, 0.42, 0.18, 0.72), hull(-0.7, 0.66, 0.04, 0.62), hull(0.4, 0.66, 0.0, 0.6), hull(1.2, 0.36, 0.14, 0.72), hull(1.62, 0.04, 0.4, 0.86)]
    m.loft(rows).paint("canvasBlue")
    inner = [hull(-1.4, 0.34, 0.3, 0.74), hull(-0.7, 0.56, 0.16, 0.64), hull(0.4, 0.56, 0.16, 0.62), hull(1.1, 0.28, 0.3, 0.74)]
    m.loft(inner).paint("door")
    for z in (-0.8, 0.3):
        m.box(1.16, 0.07, 0.28).at(0, 0.6, z).paint("plank")
    m.box(0.34, 0.06, 0.24).at(0.1, 0.67, -0.8).paint("ivoryLight")
    m.box(0.06, 0.065, 0.24).at(0.04, 0.67, -0.8).paint("canvasRed")
    for x in (-0.34, 0.34):
        m.box(0.08, 0.07, 2.5).at(x, 0.7, 0).turn(-3 if x < 0 else 3).paint("woodPale")
    m.box(0.62, 0.16, 0.05).at(0, 0.44, -1.53).paint("ivoryLight")
    # Its lantern, which nobody has put out.
    m.box(0.2, 0.26, 0.2).at(-0.2, 0.62, 0.9).paint("lantern").use("flame")
    m.box(0.28, 0.07, 0.28).at(-0.2, 0.88, 0.9).paint("iron")
    m.light(-0.2, 0.94, 0.9)


@chest("drip-rib")
def drip_rib(m, v):
    """A floating rib, bent over the pool of dew. Everything he breathes out runs down it and drips."""
    spots = [(0.9, 0.1, 0.7, 0.4), (0.7, 1.5, 0.5, 0.38), (-0.1, 3.0, 0.1, 0.32), (-1.5, 3.9, -0.3, 0.26), (-2.9, 3.7, -0.5, 0.18)]
    for k, ((x0, y0, z0, r0), (x1, y1, z1, r1)) in enumerate(zip(spots, spots[1:])):
        bar(m, x0, y0, z0, x1, y1, z1, r0, r1, ("ivoryShade", "ivoryWarm", "ivory", "ivoryLight")[k])
    for x, y, z in ((-2.9, 3.4, -0.5), (-2.2, 3.55, -0.4), (-1.3, 3.5, -0.28)):
        m.pyramid(0.12, 0.3, 0.12).tilt(x=180).at(x, y + 0.12, z).paint("sparkAqua")
    m.lathe([(0.7, 0), (0.56, 0.34)], 7).at(0.9, 0, 0.7).paint(FLESH_DARK)


@model("bellows-hatch", "islet-emberjaw-caldera")
def bellows_hatch(m, v):
    """The back door of the forge, flat in his tongue: iron, with a red wheel, and warm light round its rim."""
    m.lathe([(0.84, 0), (0.84, 0.05)], 10).paint("coralOrange").use("flame")
    m.lathe([(0.9, 0), (0.9, 0.08), (0.8, 0.08)], 10).paint("brass")
    m.lathe([(0.74, 0), (0.7, 0.11)], 10).paint("iron")
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.12, 0.06, 0.12).at(0.56 * math.cos(a), 0.1, 0.56 * math.sin(a)).paint("clothGrey")
    m.lathe([(0.34, 0.2), (0.34, 0.27)], 9).paint("paintRed")
    m.lathe([(0.22, 0.2), (0.22, 0.28)], 9).paint("iron")
    m.box(0.62, 0.07, 0.08).at(0, 0.21, 0).turn(30).paint("paintRed")
    m.box(0.08, 0.07, 0.62).at(0, 0.21, 0).turn(30).paint("paintRed")
    m.cylinder(0.08, 0.2, 6).at(0, 0.08, 0).paint("brass")
