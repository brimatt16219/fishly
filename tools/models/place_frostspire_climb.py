"""
What stands along the climb of Frostspire Reach (task 5.19): the bones of the
Shin Road with its huts, the cage of ribs over the lake, the broken arm with
the marrow shining in it, and the hand that holds up a lantern nobody lit.
"""

import math

from kit import model
from place_frostspire import group_of
from place_frostspire_things import snow_on

SHIN, RIBS, ARM, HAND = (group_of(part) for part in ("shin", "ribs", "arm", "hand"))


def on(group):
    return lambda name, variants=1, sits="ground": model(name, group, variants=variants, sits=sits)


shin, ribs, arm, hand = on(SHIN), on(RIBS), on(ARM), on(HAND)


def oval(rx, ry, count=8, turn=0.0):
    return [(rx * math.cos(turn + i / count * math.tau), ry * math.sin(turn + i / count * math.tau)) for i in range(count)]


# --- The Shin Road ----------------------------------------------------------------------


@shin("shin-bone", 2, sits="water")
def shin_bone(m, v):
    """
    Half of the greater shin bone, 20 m along x, its top worn flat by feet: 3.6 m
    wide, its rail a model of its own. The knobs at its ends lie on the ice.
    """
    rows = []
    for x, half, low in ((-10.6, 2.0, -1.5), (-9.4, 2.35, -1.8), (-7.4, 1.9, -1.35), (-2, 1.82, -1.15), (3, 1.82, -1.15), (7.6, 1.95, -1.4), (9.6, 2.4, -1.8), (10.6, 2.1, -1.5)):
        rows.append([(x, 0, -half), (x, 0, half), (x, low * 0.45, half + 0.2), (x, low, half * 0.5), (x, low, -half * 0.5), (x, low * 0.45, -half - 0.2)])
    m.loft(rows).paint("boneOld")
    # Worn pale down the middle, and cracked across.
    for i in range(14):
        x = -9.4 + i * 1.44
        m.box(m.between(0.9, 1.35), 0.03, m.between(1.4, 2.4)).at(x, -0.012, m.between(-0.2, 0.2)).paint(m.pick(("boneOldShade", "ivoryLight", "boneOld", "ivoryLight")))
    for x in (-6.2, 1.4, 7.6):
        x += v * 1.1
        m.box(0.09, 0.03, 2.9).turn(m.between(-14, 14)).at(x, 0.0, 0).paint("boneOldDark")
        for z in (-1.96, 1.96):
            m.box(0.12, 0.8, 0.1).at(x, -0.9, z * 1.02).paint("boneOldDark")
    for x, z, w in ((-8.6, 1.3, 1.6), (-3, -1.4, 1.2), (1.6, 1.4, 1.5), (6.6, -1.3, 1.7)):
        snow_on(m, x, -0.04, z, w, 0.6, 0.14)


@shin("shin-rope", 2, sits="water")
def shin_rope(m, v):
    """The red rope along one side of a bone, on its pegs: of the greater one, 19 m, and of the lesser, 15 m."""
    count, step = ((6, 3.1), (4, 3.7))[v]
    for i in range(count + 1):
        x = (i - count / 2) * step
        m.box(0.14, 1.0, 0.14).at(x, -0.05, 0).paint("boneOldDark")
        if i < count:
            for k, (share, y) in enumerate(((1 / 6, 0.78), (0.5, 0.66), (5 / 6, 0.78))):
                m.box(step / 3 + 0.03, 0.08, 0.08).tilt(z=(7, 0, -7)[k]).at(x + step * share, y, 0).paint("rope" if v else "feltRed")
    for i, x in enumerate((-4.6, 1.6)):
        m.box(0.16, 0.34, 0.05).at(x, 0.42, 0).paint(("tentOrange", "bootStitch")[i]).use("leaves")


@shin("shin-splint", 2, sits="water")
def shin_splint(m, v):
    """The lesser bone beside it, 17 m along x and only 1.9 m wide, bent like a bow."""
    rows = []
    for x, half, low in ((-8.6, 1.15, -1.0), (-7.4, 1.25, -1.2), (-4, 0.95, -0.85), (0, 0.95, -0.8), (4, 0.95, -0.85), (7.4, 1.25, -1.2), (8.6, 1.15, -1.0)):
        rows.append([(x, 0, -half), (x, 0, half), (x, low * 0.5, half + 0.12), (x, low, 0), (x, low * 0.5, -half - 0.12)])
    m.loft(rows).paint("boneOldShade")
    for i in range(14):
        m.box(m.between(0.7, 1.0), 0.03, m.between(0.8, 1.3)).at(-7.8 + i * 1.2, -0.012, m.between(-0.1, 0.1)).paint(m.pick(("boneOld", "ivoryLight", "boneOldShade")))
    snow_on(m, -5 + v * 3, -0.04, 0.6, 1.4, 0.4, 0.12)


@shin("climber-hut", 3)
def climber_hut(m, v):
    """
    A hut of the climbers. The first is all rope and order; the second leans, and
    has a flower box; the third has been mended by somebody who only had skis.
    """
    wall, roof, trim = (("plank", "feltRed", "furPale"), ("crate", "feltBlue", "bootStitch"), ("plankDark", "tentOrange", "ivoryLight"))[v]
    lean = (0, 0.22, -0.1)[v]
    m.loft([[(-1.7, 0, -1.4), (1.7, 0, -1.4), (1.7, 0, 1.1), (-1.7, 0, 1.1)], [(-1.7 + lean, 1.9, -1.4), (1.7 + lean, 1.9, -1.4), (1.7 + lean, 1.9, 1.1), (-1.7 + lean, 1.9, 1.1)]]).paint(wall)
    for i in range(4):
        m.box(3.5, 0.07, 0.06).at(lean * i * 0.25, 0.35 + i * 0.44, 1.12).paint("post")
    with m.group() as top:
        m.prism(4.2, 1.5, 3.3).at(0, 0, 0).paint(roof)
        m.prism(3.9, 1.44, 3.0).at(0, 0.18, -0.05).paint("snow")
    top.at(lean, 1.88, -0.1)
    m.box(0.95, 1.5, 0.1).at(-0.7 + lean * 0.4, 0, 1.14).paint("post")
    m.box(0.78, 1.42, 0.08).at(-0.7 + lean * 0.4, 0, 1.2).paint(roof)
    m.box(0.7, 0.6, 0.08).at(0.75 + lean * 0.5, 0.8, 1.13).paint("windowLit").use("window")
    for k in (-0.4, 0.4):
        m.box(0.1, 0.74, 0.1).at(0.75 + lean * 0.5 + k, 0.74, 1.16).paint(trim)
    m.box(0.92, 0.1, 0.16).at(0.75 + lean * 0.5, 0.7, 1.18).paint(trim)
    m.box(1.1, 0.12, 0.6).at(-0.7, 0, 1.5).paint("plank")
    m.cylinder(0.16, 1.4, 6).at(1.0 + lean, 2.5, -0.6).paint("iron")
    m.box(0.07, 0.07, 0.36).at(1.72 + lean, 1.7, 1.2).paint("iron")
    m.box(0.2, 0.28, 0.2).at(1.72 + lean, 1.38, 1.36).paint("lantern").use("lamp")
    m.light(1.72 + lean, 1.5, 1.4)
    if v == 0:
        for k in range(3):
            m.lathe([(0.3 - k * 0.02, 0), (0.33 - k * 0.02, 0.07), (0.3 - k * 0.02, 0.14)], 9).at(2.1, k * 0.14, 0.7).paint(("feltRed", "rope", "feltRed")[k])
        m.box(0.09, 1.3, 0.09).tilt(z=12).at(2.0, 0, 0).paint("woodPale")
        m.box(0.5, 0.09, 0.09).tilt(z=12).at(1.76, 1.24, 0).paint("fishSilver")
    elif v == 1:
        m.box(0.9, 0.2, 0.26).at(0.97, 0.48, 1.3).paint("feltRed")
        for k in range(4):
            m.ball(0.09).at(0.66 + k * 0.2, 0.68, 1.32).paint(("blossom", "coralYellow", "blossom", "hallLeafLight")[k])
        m.box(0.16, 2.1, 0.16).tilt(z=24).at(2.8, 0, 0.2).paint("trunk")
    else:
        for k, x in enumerate((-1.6, -1.3, 1.45)):
            m.box(0.14, 2.1, 0.06).tilt(z=(6, 9, -8)[k]).at(x, 0.1, 1.24).paint(("feltRed", "coralYellow", "feltBlue")[k])
        m.box(1.1, 0.14, 0.08).tilt(z=-12).at(0.6, 1.62, 1.2).paint("poolTurquoise")


@shin("knee-cap")
def knee_cap(m, v):
    """
    The cap of his knee, come loose and turned over: a bowl of bone as wide as a
    room. Snow lies in it, and somebody has put a bench and a kettle there.
    """
    m.lathe([(2.4, 0), (4.2, 1.0), (4.7, 1.9), (4.4, 2.1), (3.9, 1.5)], 13).paint("boneOld")
    m.lathe([(4.0, 1.5), (3.95, 1.6)], 13).paint("snow")
    for i in range(6):
        a = i / 6 * math.tau + 0.3
        m.box(0.12, 1.0, 0.1).tilt(x=-30).turn(-math.degrees(a) + 90).at(4.5 * math.cos(a), 0.9, 4.5 * math.sin(a)).paint("boneOldDark")
        m.rock(0.9, 0.2).scale(1.6, 0.6, 1).at(3.6 * math.cos(a), 0, 3.6 * math.sin(a)).paint("snow")
    m.box(1.8, 0.12, 0.6).at(-0.6, 2.0, -1.4).paint("plank")
    for x in (-1.3, 0.1):
        m.box(0.12, 0.5, 0.5).at(x, 1.55, -1.4).paint("trunk")
    m.lathe([(0.3, 1.6), (0.36, 1.8), (0.2, 2.02)], 8).at(1.4, 0, -0.4).paint("iron")
    m.box(0.5, 0.2, 0.5).at(1.4, 1.55, -0.4).paint("coralOrange").use("flame")
    m.box(0.08, 1.4, 0.08).at(2.0, 1.6, -1.2).paint("post")
    m.box(0.6, 0.34, 0.05).at(2.3, 2.6, -1.2).paint("feltRed").use("leaves")
    m.light(1.4, 2.2, 0)


@shin("toe-bone", 3)
def toe_bone(m, v):
    """Smaller bones of his, lying where they were dropped: knuckles as large as carts."""
    long, r = ((3.0, 0.62), (2.2, 0.55), (4.2, 0.7))[v]
    m.loft([[(x, r * 0.75 + k * c, k * s) for c, s in oval(1, 1, 7, 0.4)] for x, k in ((-long / 2, r * 0.5), (-long / 2 + 0.3, r * 1.15), (-long / 4, r * 0.72), (long / 4, r * 0.68), (long / 2 - 0.3, r * 1.1), (long / 2, r * 0.5))]).turn((12, -20, 6)[v]).paint(("boneOld", "boneOldShade", "boneOld")[v])
    snow_on(m, 0, r * 1.25, -0.06, long * 0.5, r * 0.9, 0.22)
    snow_on(m, long * 0.3, 0, r * 0.9, long * 0.5, 0.7, 0.26)


@shin("bone-chimes", 2)
def bone_chimes(m, v):
    """Finger bones on strings, hung where the wind comes through. They were put up to say how strong it is."""
    for x in (-1, 1):
        m.cylinder(0.1, 2.6, 6).tilt(z=x * 3).at(x, 0, 0).paint("boneOldShade")
        m.cylinder(0.3, 0.16, 7, top=0.16).at(x, 0, 0).paint("snow")
    m.box(2.3, 0.14, 0.14).at(0, 2.5, 0).paint("boneOldDark")
    for i in range(5):
        x = -0.72 + i * 0.36
        long = (0.6, 0.85, 0.5, 0.95, 0.7)[(i + v) % 5]
        m.box(0.05, 0.3, 0.05).at(x, 2.2, 0).paint("rope").use("leaves")
        m.lathe([(0.07, 0), (0.045, 0.1), (0.045, long - 0.1), (0.08, long)], 5).at(x, 2.22 - long, 0).paint("ivoryLight" if i % 2 else "boneOld").use("leaves")


@shin("hanging-line")
def hanging_line(m, v):
    """A very long line on a reel as wide as a table: how they fish the green water from up here."""
    for z in (-0.5, 0.5):
        for x, lean in ((-0.4, -18), (0.4, 18)):
            m.box(0.11, 1.2, 0.11).tilt(z=lean).at(x, 0, z).paint("trunk")
    m.cylinder(0.42, 0.9, 9).tilt(x=90).at(0, 1.05, -0.45).paint("rope")
    for z in (-0.5, 0.46):
        m.cylinder(0.6, 0.07, 10).tilt(x=90).at(0, 1.05, z).paint("feltRed")
    m.box(0.4, 0.07, 0.07).at(0.2, 1.05, 0.66).paint("iron")
    m.box(2.2, 0.12, 0.14).tilt(z=8).at(1.1, 1.4, 0).paint("woodPale")
    m.box(0.05, 1.5, 0.05).at(2.1, 0.0, 0).paint("canvas")


# --- The Ribs ---------------------------------------------------------------------------------


def _rib(m, reach, high, thick, back=0.0):
    """
    One rib, rising from its foot at the origin and curling over towards +x, hung
    with icicles. Its mirror is the same, turned half round.
    """
    points = []
    for i in range(9):
        t = i / 8
        a = math.pi * (0.92 - 0.8 * t)
        points.append((reach * 0.5 + reach * 0.56 * math.cos(a) - 0.0, high * (0.02 + 1.0 * math.sin(math.pi * (0.03 + 0.62 * t)) ** 1.1), back * t, thick * (1.15 - 0.72 * t)))
    x0 = points[0][0]
    rows = []
    for i, (x, y, z, r) in enumerate(points):
        (px, py, _, _), (nx, ny, _, _) = points[max(0, i - 1)], points[min(8, i + 1)]
        long = math.hypot(nx - px, ny - py) or 1
        ux, uy = -(ny - py) / long, (nx - px) / long
        rows.append([(x - x0 + ux * c, y + uy * c, z + s) for c, s in oval(r, r * 0.72, 6, 0.5)])
    m.loft(rows).paint("boneOld")
    for i in (2, 3, 4, 5, 6):
        x, y, z, r = points[i]
        snow_on(m, x - x0, y + r * 0.62, z, r * 1.9, r * 1.1, 0.26)
        for k in range(3):
            m.cone(0.1, m.between(0.6, 1.5), 4).tilt(x=180).at(x - x0 + (k - 1) * 0.46, y - r * 0.6, z + (k - 1) * 0.12).paint(("iceSheet", "poolFilm", "iceBlue")[k])
    m.lathe([(thick * 1.9, -0.2), (thick * 1.6, 0.35), (thick * 1.1, 0.75)], 8).paint("snow")


@ribs("great-rib", 3)
def great_rib(m, v):
    """The ribs of the cage: the longest over the middle of the lake."""
    _rib(m, *((14.5, 11.5, 1.05), (12.6, 9.8, 0.95), (10.2, 7.6, 0.8))[v])


@ribs("rib-stump")
def rib_stump(m, v):
    """One that has broken off. What is left makes a good windbreak."""
    m.loft([[(x, 0, z) for x, z in oval(0.95, 0.7, 7)], [(x - 0.3, 1.5, z) for x, z in oval(0.8, 0.6, 7)], [(x - 0.3, 2.3, z) for x, z in oval(0.66, 0.5, 7)]]).paint("boneOld")
    m.loft([[(x - 0.3, 2.28, z) for x, z in oval(0.42, 0.3, 7)], [(x - 0.3, 2.36, z) for x, z in oval(0.42, 0.3, 7)]]).paint("marrowBlue").use("flame")
    snow_on(m, -0.9, 0, 0.4, 1.2, 1.0, 0.4)


@ribs("breast-gate")
def breast_gate(m, v):
    """
    The breastbone, standing at the head of the lake as wide as a house front,
    with the doors of the Rib Hall in it and lamplight behind every crack.
    """
    m.loft([[(-5.2, 0, -1.2), (5.2, 0, -1.2), (5.2, 0, 0.3), (-5.2, 0, 0.3)], [(-4.4, 2.8, -1.2), (4.4, 2.8, -1.2), (4.4, 2.8, 0.2), (-4.4, 2.8, 0.2)],
            [(-3.0, 5.0, -1.3), (3.0, 5.0, -1.3), (3.0, 5.0, -0.1), (-3.0, 5.0, -0.1)], [(-1.2, 6.4, -1.4), (1.2, 6.4, -1.4), (1.2, 6.4, -0.5), (-1.2, 6.4, -0.5)]]).paint("boneOld")
    for side in (-1, 1):
        for i, (y, long) in enumerate(((0.9, 2.6), (2.3, 2.4), (3.7, 2.2))):
            m.loft([[(side * 3.4, y, -0.5), (side * 3.4, y + 0.8, -0.5), (side * 3.4, y + 0.7, 0.4), (side * 3.4, y + 0.1, 0.4)],
                    [(side * (4.6 + long), y + 1.1, -0.3), (side * (4.6 + long), y + 1.6, -0.3), (side * (4.6 + long), y + 1.5, 0.3), (side * (4.6 + long), y + 1.15, 0.3)]]).paint("boneOldShade")
        # Windows, cut where he was thin.
        m.box(0.7, 0.9, 0.12).at(side * 2.7, 1.2, 0.26).paint("windowLit").use("window")
        m.box(0.07, 0.9, 0.16).at(side * 2.7, 1.2, 0.28).paint("boneOldDark")
        m.box(0.5, 0.6, 0.12).at(side * 1.7, 3.5, 0.14).paint("windowLit").use("window")
        m.box(0.24, 0.34, 0.24).at(side * 1.75, 1.75, 0.66).paint("lantern").use("flame")
        m.box(0.3, 0.07, 0.3).at(side * 1.75, 2.08, 0.66).paint("brass")
        m.light(side * 1.75, 1.9, 0.9)
    m.box(2.7, 2.5, 0.3).at(0, 0, 0.3).paint("boneOldDark")
    m.cylinder(1.35, 0.3, 12).tilt(x=90).at(0, 2.45, 0.3).paint("boneOldDark")
    for side in (-1, 1):
        m.box(1.08, 2.4, 0.14).at(side * 0.57, 0, 0.5).paint("tentOrangeDark")
        for y in (0.5, 1.7):
            m.box(1.0, 0.14, 0.07).at(side * 0.57, y, 0.62).paint("iron")
        m.ball(0.1).at(side * 0.18, 1.15, 0.68).paint("brass")
    m.box(0.09, 2.35, 0.05).at(0, 0, 0.58).paint("lantern").use("flame")
    snow_on(m, 0, 6.3, -0.95, 2.6, 1.0, 0.4)
    snow_on(m, -3.6, 2.7, -0.6, 1.7, 1.0, 0.3)
    snow_on(m, 3.7, 2.7, -0.6, 1.6, 1.0, 0.3)
    m.box(3.2, 0.12, 1.4).at(0, 0, 1.0).paint("tentOrange")


@ribs("back-bone", 2)
def back_bone(m, v):
    """A joint of his back, half in the snow: a block with a spine as tall as a man."""
    m.lathe([(1.5, 0), (1.3, 0.5), (1.45, 1.1), (1.2, 1.25)], 9).paint("boneOldShade")
    m.loft([[(-0.36, 1.0, -0.8), (0.36, 1.0, -0.8), (0.36, 1.0, 0.3), (-0.36, 1.0, 0.3)], [(-0.14, 2.7 - v * 0.6, -1.3), (0.14, 2.7 - v * 0.6, -1.3), (0.14, 2.7 - v * 0.6, -0.7), (-0.14, 2.7 - v * 0.6, -0.7)]]).paint("boneOld")
    for side in (-1, 1):
        m.loft([[(side * 1.0, 0.5, -0.4), (side * 1.0, 1.05, -0.4), (side * 1.0, 1.05, 0.3), (side * 1.0, 0.5, 0.3)], [(side * 2.3, 1.0, -0.6), (side * 2.3, 1.3, -0.6), (side * 2.3, 1.3, -0.2), (side * 2.3, 1.0, -0.2)]]).paint("boneOld")
    m.cylinder(0.6, 0.06, 9).at(0, 1.24, 0.35).paint("marrowDeep")
    snow_on(m, 0.2, 1.22, -0.5, 1.8, 1.0, 0.3)


@ribs("lake-tent", 3)
def lake_tent(m, v):
    """An orange tent, which can be seen from any part of the lake in any weather. That is what orange is for."""
    wide = (1.5, 1.2, 1.7)[v]
    edge = oval(wide, wide, 6, 0.52)
    m.loft([[(x, 0, z) for x, z in edge], [(x * 0.82, 1.1, z * 0.82) for x, z in edge], [(0, 2.3, 0)] * 6]).paint("tentOrange")
    for x, z in edge:
        m.loft([[(x * 1.02 - 0.05, 0, z * 1.02), (x * 1.02 + 0.05, 0, z * 1.02), (x * 1.02, 0, z * 1.08)], [(x * 0.84 - 0.05, 1.1, z * 0.84), (x * 0.84 + 0.05, 1.1, z * 0.84), (x * 0.84, 1.1, z * 0.92)], [(-0.03, 2.34, 0), (0.03, 2.34, 0), (0, 2.34, 0.05)]]).paint("tentOrangeDark")
    m.loft([[(-0.5, 0, wide * 0.92), (0.5, 0, wide * 0.92), (0.5, 0, wide), (-0.5, 0, wide)], [(-0.12, 1.4, wide * 0.6), (0.12, 1.4, wide * 0.6), (0.12, 1.4, wide * 0.68), (-0.12, 1.4, wide * 0.68)]]).paint("windowLit").use("window")
    m.box(0.05, 0.8, 0.05).at(0, 2.2, 0).paint("post")
    m.box(0.4, 0.24, 0.04).at(0.2, 2.7, 0).paint(("feltRed", "feltBlue", "bootStitch")[v]).use("leaves")
    m.lathe([(wide * 1.16, 0), (wide * 1.04, 0.16), (wide * 0.9, 0.2)], 9).paint("snow")
    m.light(0, 0.9, wide * 1.1)


@ribs("saw-rack")
def saw_rack(m, v):
    """Ice saws and sleeves of felt, for anybody. The sleeves have gone at the elbows."""
    for x in (-1.1, 1.1):
        m.box(0.13, 1.7, 0.13).at(x, 0, 0).paint("trunk")
    for y in (0.7, 1.5):
        m.box(2.5, 0.1, 0.12).at(0, y, 0).paint("post")
    for i in range(3):
        x = -0.75 + i * 0.42
        m.box(0.2, 1.1, 0.05).tilt(z=4 - i * 4).at(x, 0.3, 0.12).paint("fishSilver")
        for k in range(4):
            m.box(0.09, 0.1, 0.04).tilt(z=45).at(x + 0.13, 0.36 + k * 0.22, 0.12).paint("fishSilver")
        m.box(0.36, 0.1, 0.08).at(x, 1.42, 0.12).paint("tentOrangeDark")
    for i in range(2):
        m.box(0.24, 0.6, 0.12).tilt(z=6 - i * 10).at(0.55 + i * 0.32, 0.8, 0.12).paint(("feltRed", "feltBlue")[i])
        m.box(0.28, 0.12, 0.16).at(0.55 + i * 0.32, 0.76, 0.12).paint("furPale")
    snow_on(m, 0, 0, 0.1, 2.6, 0.7, 0.16)


@ribs("boat-in-ice")
def boat_in_ice(m, v):
    """A rowing boat that the lake took in the year of the first hut. It has a cloth and two cups on it now."""
    m.loft([[(-0.1, 0.1, 2.3), (0.1, 0.1, 2.3), (0.1, 0.75, 2.5), (-0.1, 0.75, 2.5)], [(-0.8, 0.0, 1.0), (0.8, 0.0, 1.0), (1.0, 0.62, 1.0), (-1.0, 0.62, 1.0)],
            [(-0.9, 0.0, -0.8), (0.9, 0.0, -0.8), (1.08, 0.6, -0.8), (-1.08, 0.6, -0.8)], [(-0.7, 0.05, -2.0), (0.7, 0.05, -2.0), (0.85, 0.66, -2.0), (-0.85, 0.66, -2.0)]]).paint("feltBlue")
    m.box(1.7, 0.05, 2.6).at(0, 0.56, -0.2).paint("snowShade")
    for z in (-1.1, 0.2, 1.1):
        m.box(1.9, 0.09, 0.3).at(0, 0.6, z).paint("crate")
    m.box(1.0, 0.05, 0.8).at(0, 0.69, 0.2).paint("feltRed")
    for x in (-0.24, 0.26):
        m.cylinder(0.09, 0.14, 7).at(x, 0.74, 0.2).paint("ivoryLight")
    m.cylinder(0.05, 0.3, 5).at(0, 0.72, -1.1).paint("ivoryLight")
    m.box(0.1, 0.1, 0.1).at(0, 1.02, -1.1).paint("lantern").use("lamp")
    m.lathe([(1.9, -0.02), (1.7, 0.1), (1.2, 0.12)], 10).scale(0.95, 1, 1.5).paint("iceSheet")


@ribs("antler-ice")
def antler_ice(m, v):
    """
    Where the lake is clearest one sees it without rubbing: the points of two
    antlers, each as long as a boat, and nothing below them but dark. Flat, on the ice.
    """
    for side in (-1, 1):
        with m.group() as one:
            beam = [(0.7, 2.6), (1.7, 1.2), (2.4, -0.6), (2.5, -2.6), (1.9, -4.4)]
            for i, ((ax, az), (bx, bz)) in enumerate(zip(beam, beam[1:])):
                long = math.hypot(bx - ax, bz - az)
                m.box(0.46 - i * 0.07, 0.02, long + 0.2).turn(math.degrees(math.atan2(bx - ax, bz - az))).at((ax + bx) / 2, 0, (az + bz) / 2).paint("iceBlack")
            for x, z, turn, long in ((2.6, 0.5, 70, 1.8), (3.3, -1.4, 60, 2.0), (3.2, -3.4, 40, 1.7), (1.4, -2.0, -40, 1.2), (1.2, 0.2, -50, 1.0)):
                m.box(0.22, 0.02, long).turn(turn).at(x, 0, z).paint("iceBlack")
        one.scale(side, 1, 1)


@ribs("lake-goal", 2)
def lake_goal(m, v):
    """Two boots and a stick across them: the children's goal, at which nobody has yet beaten the old climber."""
    for x in (-0.9, 0.9):
        m.box(0.24, 0.5, 0.3).at(x, 0, 0).paint("feltRed" if v else "bootLeather")
        m.box(0.24, 0.16, 0.5).at(x, 0, 0.14).paint("feltRed" if v else "bootLeather")
        m.box(0.28, 0.1, 0.34).at(x, 0.46, 0).paint("furPale")
    m.box(1.9, 0.08, 0.08).at(0, 0.56, 0).paint("woodPale")
    if v:
        m.cylinder(0.14, 0.07, 8).at(0.2, 0, 0.9).paint("eye")
        m.box(0.08, 0.06, 1.0).turn(24).at(-0.4, 0, 0.8).paint("woodPale")


# --- The Arm ------------------------------------------------------------------------------------


@arm("arm-bone", 3)
def arm_bone(m, v):
    """
    The arm, broken in three where it fell on the shelves: 15 m of bone along x,
    hollow at its ends, and what is in it shines.
    """
    half = 7.6
    r = (2.5, 2.25, 2.0)[v]
    rows = [[(x, r * 0.72 + k * c, k * s) for c, s in oval(1, 1, 9, 0.35)] for x, k in ((-half, r * 1.12), (-half + 1.8, r * 0.98), (-1.2, r * 0.84), (2.4, r * 0.84), (half - 1.8, r * 0.98), (half, r * 1.14))]
    m.loft(rows).paint("boneOld")
    for side in (-1, 1):
        cells = [(0, 0)] + oval(0.54, 0.54, 5)
        m.loft([[(side * (half + 0.01), r * 0.72 + r * 0.86 * c, r * 0.86 * s) for c, s in oval(1, 1, 9, 0.35)], [(side * (half + 0.05), r * 0.72 + r * 0.86 * c, r * 0.86 * s) for c, s in oval(1, 1, 9, 0.35)]]).paint("marrowDeep")
        for k, (c, s) in enumerate(cells):
            m.loft([[(side * (half + 0.04), r * (0.72 + c) + r * 0.21 * a, r * s + r * 0.21 * b) for a, b in oval(1, 1, 5)], [(side * (half + 0.1), r * (0.72 + c) + r * 0.18 * a, r * s + r * 0.18 * b) for a, b in oval(1, 1, 5)]]).paint("marrowGlow" if k % 2 == 0 else "marrowBlue").use("flame")
        m.light(side * (half + 0.7), 1.2, 0)
    # Cracks along it that let the light by.
    for x, z, long in ((-3.6, 0.74, 2.8), (2.2, 0.7, 3.4)):
        m.box(long, 0.09, 0.09).tilt(z=6).at(x, r * 1.06, r * z).paint("marrowBlue").use("flame")
    for x, w in ((-4.8, 3.4), (0.4, 4.6), (5.2, 2.8)):
        snow_on(m, x, r * 1.52, -0.1, w, r * 1.0, 0.4)
    for x in (-5.2, 0.6, 5.8):
        m.rock(1.2, 0.16).scale(1.5, 0.5, 0.8).at(x, 0, r * 0.95).paint("snow")


@arm("marrow-door")
def marrow_door(m, v):
    """
    The end of a bone as tall as a house, lying open towards one: a round mouth
    with walls like a honeycomb, and a string of blue lamps going in.
    """
    r = 2.5
    m.loft([[(r * 1.16 * c, r * 0.8 + r * 1.16 * s, -3.4) for c, s in oval(1, 1, 11, 0.2)], [(r * 1.04 * c, r * 0.8 + r * 1.04 * s, -1.4) for c, s in oval(1, 1, 11, 0.2)], [(r * 1.22 * c, r * 0.8 + r * 1.22 * s, 0.2) for c, s in oval(1, 1, 11, 0.2)]]).paint("boneOld")
    m.loft([[(r * 1.02 * c, r * 0.8 + r * 1.02 * s, 0.2) for c, s in oval(1, 1, 11, 0.2)], [(r * 1.02 * c, r * 0.8 + r * 1.02 * s, 0.26) for c, s in oval(1, 1, 11, 0.2)]]).paint("marrowDeep")
    for ring_r, count in ((0.82, 11),):
        for i in range(count):
            a = (i + 0.5) / count * math.tau
            x, y = r * ring_r * math.cos(a), r * 0.8 + r * ring_r * math.sin(a)
            if y < 0.1:
                continue
            m.cylinder(0.36, 0.1, 6).tilt(x=90).at(x, y, 0.24).paint("marrowBlue" if i % 3 else "marrowGlow").use("flame")
    m.box(2.3, 2.2, 0.08).at(0, 0, 0.26).paint("iceBlack")
    m.cylinder(1.15, 0.08, 10).tilt(x=90).at(0, 2.2, 0.26).paint("iceBlack")
    for i in range(4):
        m.box(0.16, 0.22, 0.12).at(-0.86 + i * 0.57, 2.3 + 0.36 * math.sin(i / 3 * math.pi), 0.44).paint("marrowGlow").use("flame")
    m.box(2.4, 0.08, 1.3).at(0, 0, 0.9).paint("feltBlue")
    snow_on(m, 0, r * 1.94, -1.4, 3.6, 3.0, 0.4)
    for x in (-3.0, 3.0):
        m.rock(1.1, 0.16).scale(1, 0.6, 1).at(x, 0, -0.1).paint("snow")
    m.light(0, 1.5, 1.6)


@arm("green-door")
def green_door(m, v):
    """
    The door of the Warm Room: a crack between two ribs of rock, moss all round
    it, and the only green on the mountain growing out over the snow towards one.
    """
    m.loft([[(-2.0, 0, -1.2), (2.0, 0, -1.2), (2.0, 0, 0.1), (-2.0, 0, 0.1)], [(-1.9, 2.3, -1.2), (1.9, 2.3, -1.2), (1.8, 2.2, -0.05), (-1.8, 2.2, -0.05)], [(-0.9, 3.2, -1.2), (0.9, 3.2, -1.2), (0.9, 3.0, -0.4), (-0.9, 3.0, -0.4)]]).paint("slateViolet")
    m.box(1.5, 1.9, 0.12).at(0, 0, 0.06).paint("hallMoss")
    m.cylinder(0.75, 0.12, 10).tilt(x=90).at(0, 1.85, 0.06).paint("hallMoss")
    m.box(1.16, 1.8, 0.1).at(0, 0, 0.14).paint("lampPaper").use("flame")
    m.cylinder(0.58, 0.1, 10).tilt(x=90).at(0, 1.78, 0.14).paint("lampPaper").use("flame")
    for i in range(5):
        m.box(0.14, (1.1, 0.7, 0.9, 0.6, 1.0)[i], 0.07).at(-0.5 + i * 0.25, 1.4 + 0.1 * (i % 2), 0.26).paint(("hallLeaf", "hallLeafLight", "hallMoss")[i % 3]).use("leaves")
    for x, z, r, colour in ((-1.2, 0.6, 0.5, "hallMoss"), (1.1, 0.7, 0.6, "hallLeaf"), (-0.4, 1.3, 0.34, "hallLeafLight"), (0.6, 1.6, 0.26, "hallMoss"), (-1.6, 1.3, 0.26, "hallLeafLight")):
        m.ball(r).scale(1.2, 0.4, 0.9).at(x, -0.04, z).paint(colour)
    for x, z in ((-0.9, 1.0), (0.9, 1.2), (0.2, 1.7)):
        m.cylinder(0.03, 0.3, 4).at(x, 0, z).paint("hallLeaf").use("leaves")
        m.ball(0.1).at(x, 0.26, z).paint("blossom").use("leaves")
    m.light(0, 1.3, 1.2)
    snow_on(m, 0, 3.05, -0.8, 1.9, 0.9, 0.3)


@arm("snow-chute", 3)
def snow_chute(m, v):
    """
    A length of the slide's own bed, 18 m down towards +z with its top at z = 0:
    snow packed smooth, a bank on either side. It is only a slope to look at.
    """
    drop = (1.8, 1.8, 1.8)[v]
    half = 4.2
    for x0, x1, h0, h1, colour in ((-half, -half * 0.55, 0.9, 0.25, "snowLilac"), (-half * 0.55, half * 0.55, 0.25, 0.25, "snow"), (half * 0.55, half, 0.25, 0.9, "snowLilac")):
        m.loft([[(x0, -0.3, -0.6), (x1, -0.3, -0.6), (x1, drop + h1, -0.6), (x0, drop + h0, -0.6)], [(x0, -0.3, 4.6), (x1, -0.3, 4.6), (x1, drop * 0.45 + h1, 4.6), (x0, drop * 0.45 + h0, 4.6)],
                [(x0, -0.3, 9.6), (x1, -0.3, 9.6), (x1, h1 * 0.6, 9.6), (x0, h0 * 0.6, 9.6)], [(x0, -0.3, 19.8), (x1, -0.3, 19.8), (x1, h1 * 0.5, 19.8), (x0, h0 * 0.7, 19.8)]]).paint(colour)
    for i in range(7):
        x = -1.8 + i * 0.6 + v * 0.1
        m.loft([[(x - 0.1, drop + 0.28, -0.4), (x + 0.1, drop + 0.28, -0.4), (x, drop + 0.3, -0.4)], [(x - 0.1, drop * 0.45 + 0.3, 4.6), (x + 0.1, drop * 0.45 + 0.3, 4.6), (x, drop * 0.45 + 0.33, 4.6)], [(x - 0.05, 0.18, 9.4), (x + 0.05, 0.18, 9.4), (x, 0.2, 9.4)]]).paint("snowShade")


@arm("snow-fence", 2)
def snow_fence(m, v):
    """Stakes leaning uphill to hold the snow. It has never held yet, and they mend it every time."""
    for i in range(6):
        if v and i == 3:
            continue
        m.box(0.16, 1.4 - 0.2 * ((i * 3) % 2), 0.1).tilt(x=-18, z=(4, -6, 3, 12, -3, 5)[i]).at(-1.5 + i * 0.6, 0, 0).paint(("plankDark", "plank")[i % 2])
    m.box(3.5, 0.1, 0.1).tilt(x=-18).at(0, 0.7, -0.22).paint("trunk")
    m.rock(0.8, 0.14).scale(2.1, 0.5, 0.6).at(0, 0, -0.6).paint("snow")


@arm("slide-bell")
def slide_bell(m, v):
    """The bell that somebody is meant to ring when the snow goes. It rings by itself, being on the same hill."""
    for x in (-0.7, 0.7):
        m.box(0.16, 2.5, 0.16).tilt(z=x * 6).at(x, 0, 0).paint("trunk")
    m.box(1.8, 0.16, 0.2).at(0, 2.4, 0).paint("post")
    m.prism(2.2, 0.5, 0.9).at(0, 2.54, 0).paint("feltRed")
    m.prism(2.0, 0.48, 0.8).at(0, 2.66, 0).paint("snow")
    m.lathe([(0.42, 1.5), (0.34, 1.7), (0.28, 2.1), (0.12, 2.3)], 9).paint("brass")
    m.lathe([(0.44, 1.46), (0.45, 1.54)], 9).paint("sunGold")
    m.box(0.05, 0.8, 0.05).at(0, 0.8, 0).paint("rope").use("leaves")
    m.cylinder(0.5, 0.14, 8, top=0.3).at(-0.8, 0, 0).paint("snow")


@arm("comb-bench")
def comb_bench(m, v):
    """The comb carver's: combs of all sizes, from a doll's to one that could only be his."""
    m.box(2.6, 0.12, 0.9).at(0, 0.78, 0).paint("boneOldShade")
    for x in (-1.1, 1.1):
        m.lathe([(0.2, 0), (0.12, 0.2), (0.12, 0.6), (0.2, 0.78)], 6).at(x, 0, 0).paint("boneOld")
    for i, (x, s) in enumerate(((-0.9, 0.3), (-0.45, 0.45), (0.15, 0.62))):
        m.box(s, 0.05, 0.12).at(x, 0.9, -0.1).paint("ivoryLight")
        for k in range(4):
            m.box(s * 0.12, 0.04, 0.26).at(x - s * 0.4 + k * s * 0.27, 0.9, 0.06).paint("ivoryLight")
    m.box(1.9, 0.5, 0.16).tilt(x=-12).at(0.3, 0.9, -0.52).paint("boneOld")
    for k in range(7):
        m.box(0.14, 1.0, 0.12).tilt(x=-12).at(-0.5 + k * 0.27, 1.36, -0.62).paint("boneOld")
    m.box(0.12, 0.1, 0.5).turn(30).at(0.95, 0.9, 0.12).paint("feltRed")
    m.box(0.2, 0.3, 0.2).at(-1.2, 0.9, -0.2).paint("marrowGlow").use("flame")
    m.light(-1.2, 1.2, 0)


@arm("steam-crack", 2)
def steam_crack(m, v):
    """The snow has melted here, and what is under it is warm and wet and a little green."""
    m.cylinder(1.0, 0.05, 9).scale(1.3, 1, 0.8).paint("hallMoss")
    m.cylinder(0.7, 0.07, 8).scale(1.4, 1, 0.7).paint("rockDark")
    m.box(1.4, 0.09, 0.16).turn(20 + v * 40).paint("marrowBlue").use("flame")
    for k in range(4):
        a = k * 1.6 + v
        m.ball(0.16).scale(1, 0.6, 1).at(1.05 * math.cos(a), 0, 0.7 * math.sin(a)).paint(("hallLeaf", "hallLeafLight")[k % 2])


# --- The Hand ---------------------------------------------------------------------------------------


@hand("titan-finger", 4)
def titan_finger(m, v):
    """
    A finger standing up from the palm and bent over it at two joints, towards
    +z: 11 m of it. The second carries the ring that the lantern hangs from.
    """
    high = (9.8, 11.4, 10.8, 8.2)[v]
    r = (1.65, 1.8, 1.72, 1.45)[v]
    line = [(0, -0.4, 0.0, 1.12), (0, high * 0.42, -0.5, 0.86), (0, high * 0.5, -0.5, 1.08), (0, high * 0.58, -0.4, 0.86), (0, high * 0.82, 0.8, 0.76), (0, high * 0.89, 1.5, 0.96), (0, high * 0.94, 2.5, 0.72), (0, high * 0.92, 4.8, 0.6), (0, high * 0.84, 6.0, 0.26)]
    rows = []
    for i, (x, y, z, k) in enumerate(line):
        (_, py, pz, _), (_, ny, nz, _) = line[max(0, i - 1)], line[min(len(line) - 1, i + 1)]
        long = math.hypot(ny - py, nz - pz) or 1
        uy, uz = -(nz - pz) / long, (ny - py) / long
        rows.append([(x + r * k * c, y + uy * r * k * s, z + uz * r * k * s) for c, s in oval(1, 0.9, 8, 0.4)])
    m.loft(rows).paint("boneOld")
    for y, z, w in ((high * 0.93, 1.4, 1.5), (high * 0.97, 3.6, 1.0)):
        snow_on(m, 0, y + r * 0.62, z, r * w, r * 1.1, 0.3)
    for k in range(4):
        m.cone(0.1, m.between(0.5, 1.4), 4).tilt(x=180).at(-0.7 + k * 0.45, high * 0.84, 2.8 + 0.8 * (k % 3)).paint("iceSheet")
    m.lathe([(r * 1.5, 0), (r * 1.4, 0.3), (r * 1.1, 0.6)], 8).paint("snowLilac")
    if v == 1:
        m.lathe([(r * 1.16, -0.35), (r * 1.3, 0), (r * 1.16, 0.35)], 10).at(0, high * 0.42, -0.5).paint("sunGold")
        m.box(0.8, 0.8, 0.4).at(0, high * 0.39, r * 1.1 - 0.5).paint("coralRed")


@hand("titan-thumb")
def titan_thumb(m, v):
    """The thumb, lying along the edge of the palm with moss of frost on it. People sit on the nail."""
    rows = []
    for z, y, k in ((-4.2, 0.9, 1.3), (-2.6, 1.0, 1.05), (-1.2, 1.1, 1.2), (0.6, 1.0, 1.0), (2.4, 0.8, 0.95), (3.6, 0.55, 0.55)):
        rows.append([(k * 1.7 * c, y * 1.2 + k * 1.4 * s, z * 1.4) for c, s in oval(1, 1, 8, 0.4)])
    m.loft(rows).paint("boneOld")
    m.box(1.7, 0.14, 2.2).at(0, 2.28, 3.1).tilt(x=9).paint("ivoryLight")
    snow_on(m, 0, 2.8, -2.2, 2.4, 3.2, 0.34)
    for x, z in ((-1.2, 1), (1.2, -2)):
        m.rock(0.8, 0.14).scale(1, 0.6, 1.4).at(x, 0, z).paint("snowLilac")


@hand("great-lantern", 2, sits="air")
def great_lantern(m, v):
    """
    The lantern he was carrying up: brass, as large as a cottage, hung by its ring
    at the origin. The second is as it looks burning.
    """
    m.lathe([(0.16, -0.5), (0.16, 0.1)], 6).paint("iron")
    for a in (0, 90):
        m.box(0.14, 0.9, 0.9).turn(a).at(0, -1.2, 0).paint("brass")
    m.lathe([(0.2, -1.0), (1.5, -1.9), (1.75, -2.1), (1.6, -2.2)], 8).paint("brass")
    m.lathe([(0.2, -0.95), (1.3, -1.72)], 8).paint("snow")
    glass = "lantern" if v else "nightIceLight"
    m.lathe([(1.3, -4.5), (1.5, -3.3), (1.3, -2.15)], 8).paint(glass).use("flame" if v else "solid")
    if v:
        m.lathe([(0.7, -4.3), (0.9, -3.5), (0, -2.4)], 6).paint("sparkWhite").use("flame")
        m.light(0, -3.4, 1.8)
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        m.loft([[(1.36 * math.cos(a) + dx, -4.6, 1.36 * math.sin(a) + dz) for dx, dz in ((-0.09, -0.09), (0.09, -0.09), (0.09, 0.09), (-0.09, 0.09))], [(1.58 * math.cos(a) + dx, -3.3, 1.58 * math.sin(a) + dz) for dx, dz in ((-0.09, -0.09), (0.09, -0.09), (0.09, 0.09), (-0.09, 0.09))],
                [(1.38 * math.cos(a) + dx, -2.1, 1.38 * math.sin(a) + dz) for dx, dz in ((-0.09, -0.09), (0.09, -0.09), (0.09, 0.09), (-0.09, 0.09))]]).paint("brass")
    m.lathe([(1.0, -5.2), (1.6, -4.8), (1.7, -4.55), (1.3, -4.45)], 8).paint("brass")
    m.lathe([(1.72, -4.7), (1.74, -4.6)], 8).paint("sunGold")
    m.lathe([(0, -5.5), (0.4, -5.2)], 7).paint("sunGold")
    for i in range(6):
        a = i / 6 * math.tau
        m.cone(0.08, m.between(0.3, 0.8), 4).tilt(x=180).at(1.5 * math.cos(a), -4.8, 1.5 * math.sin(a)).paint("iceSheet")


@hand("wrist-bone", 3)
def wrist_bone(m, v):
    """The small bones of the wrist, eight of them, standing about like stones at a meeting."""
    r, high = ((1.3, 1.9), (1.0, 1.3), (1.6, 2.6))[v]
    m.loft([[(k * r * c, high * y, k * r * 0.8 * s) for c, s in oval(1, 1, 7, v)] for y, k in ((0, 0.9), (0.25, 1.05), (0.7, 0.86), (0.92, 0.6), (1.0, 0.3))]).paint(("boneOldShade", "boneOld", "boneOldShade")[v])
    snow_on(m, 0, high * 0.93, 0, r * 0.9, r * 0.8, 0.24)
    m.lathe([(r * 1.4, 0), (r * 1.2, 0.2), (r, 0.3)], 8).paint("nightIceLight")
    m.box(0.1, high * 0.5, 0.06).tilt(z=16).at(-r * 0.2, high * 0.2, r * 0.82).paint("boneOldDark")


@hand("last-camp")
def last_camp(m, v):
    """A camp forty steps from the end: a flat stone with a hollow worn in it by one person sitting, over twenty years."""
    m.box(1.7, 0.42, 0.9).bevel(0.12).paint("rockDark")
    m.box(0.9, 0.05, 0.6).at(0, 0.4, 0).paint("furShade")
    m.box(0.09, 1.8, 0.09).tilt(z=-10).at(1.2, 0, -0.3).paint("woodPale")
    m.box(0.6, 0.1, 0.08).tilt(z=-10).at(1.5, 1.74, -0.3).paint("fishSilver")
    m.box(0.5, 0.6, 0.36).at(-1.3, 0, 0.1).paint("feltRed")
    m.box(0.54, 0.16, 0.4).at(-1.3, 0.56, 0.1).paint("bootLeather")
    m.cylinder(0.14, 0.3, 7).at(-1.3, 0.74, 0.1).paint("feltBlue")
    m.cylinder(0.16, 0.24, 7).at(0.7, 0, 0.8).paint("iron")
    m.box(0.3, 0.03, 0.03).at(0.7, 0.26, 0.8).paint("iron")


@hand("star-bloom", 3)
def star_bloom(m, v):
    """What grows where the sky drips: a flower of gold frost, open only in the dark. So: nearly always, here."""
    count = (5, 6, 5)[v]
    size = (0.46, 0.34, 0.6)[v]
    m.cylinder(0.05, size * 0.9, 5).paint("nightIceLight")
    for i in range(count):
        a = i / count * 360 + v * 25
        m.loft([[(-0.05, size * 0.86, 0), (0.05, size * 0.86, 0), (0, size * 0.94, 0)], [(-0.13, size * 1.1, size * 0.5), (0.13, size * 1.1, size * 0.5), (0, size * 1.16, size * 0.5)], [(0, size * 1.02, size)] * 3]).turn(a).paint("sunGold" if v != 1 else "lampSky").use("glow")
    m.ball(0.09).at(0, size * 0.86, 0).paint("sparkWhite").use("glow")
    for a in (20, 150, 260):
        m.loft([[(-0.06, 0, 0), (0.06, 0, 0), (0, 0.04, 0)], [(0, 0.16, size * 0.9)] * 3]).turn(a).paint("nightIceLight")


@hand("lamp-step")
def lamp_step(m, v):
    """A ladder of forty rungs up his first finger, for whoever lights it. The last rungs are new."""
    for x in (-0.36, 0.36):
        m.box(0.12, 5.4, 0.12).tilt(x=-7).at(x, 0, 0).paint("trunk")
    for i in range(12):
        y = 0.3 + i * 0.44
        m.box(0.8, 0.09, 0.1).at(0, y, -y * 0.122).paint("sunGold" if i > 8 else "plank")
    m.box(1.3, 0.12, 0.8).at(0, 0, 0.3).paint("plankDark")
    m.lathe([(0.22, 0), (0.28, 0.3), (0.12, 0.5)], 7).at(0.9, 0, 0.3).paint("brass")
