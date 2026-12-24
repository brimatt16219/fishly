"""
What stands on more than one part of Frostspire Reach (task 5.19): the lamps
and flags that lead up it, its snow, ice and little pines, the stairs cut from
shelf to shelf, and the ice that drifts round it. In the place's own group, so
the page fetches it once.
"""

import math

from kit import model
from place_frostspire import GROUP


def reach(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def snow_on(m, x, y, z, wide, deep, high=0.16):
    """A little cap of snow, as lies on everything here."""
    m.box(wide, high, deep).bevel(min(wide, deep, high * 2) * 0.24).at(x, y, z).paint("snow")


@reach("snow-lamp")
def snow_lamp(m, v):
    """The lamp of the Reach: a rib set upright, bent over at its top, with a jar of oil hung from it."""
    m.loft([[(-0.11, 0, -0.11), (0.11, 0, -0.11), (0.11, 0, 0.11), (-0.11, 0, 0.11)], [(-0.09, 1.5, -0.13), (0.09, 1.5, -0.13), (0.09, 1.5, 0.05), (-0.09, 1.5, 0.05)],
            [(-0.07, 2.1, 0.04), (0.07, 2.1, 0.04), (0.07, 2.02, 0.2), (-0.07, 2.02, 0.2)], [(-0.05, 2.24, 0.44), (0.05, 2.24, 0.44), (0.05, 2.14, 0.46), (-0.05, 2.14, 0.46)]]).paint("boneOld")
    m.cylinder(0.3, 0.16, 7, top=0.2).paint("snow")
    m.box(0.04, 0.2, 0.04).at(0, 1.98, 0.42).paint("iron")
    m.box(0.3, 0.05, 0.3).at(0, 1.95, 0.42).paint("brass")
    m.box(0.24, 0.34, 0.24).at(0, 1.6, 0.42).paint("lantern").use("lamp")
    m.box(0.3, 0.06, 0.3).at(0, 1.55, 0.42).paint("brass")
    snow_on(m, 0, 2.0, 0.42, 0.3, 0.3, 0.08)
    m.light(0, 1.72, 0.46)


@reach("way-flag", 3)
def way_flag(m, v):
    """What one looks for in a blizzard: a red rag on a pole, never far from the next."""
    m.cylinder(0.06, 2.3, 6).tilt(z=(3, -4, 1)[v]).paint("post")
    m.cylinder(0.24, 0.16, 7, top=0.12).paint("snow")
    colour = ("feltRed", "feltRed", "tentOrange")[v]
    for i in range(3):
        m.box(0.3, 0.42 - i * 0.09, 0.05).turn((0, 14, -10)[i]).at(0.2 + i * 0.26, 1.76 + i * 0.05, i * 0.03).paint(colour).use("leaves")


@reach("snow-drift", 3)
def snow_drift(m, v):
    wide, deep, high = ((2.4, 1.3, 0.5), (1.7, 1.1, 0.42), (3.2, 1.5, 0.62))[v]
    m.rock(1, 0.12, 2).scale(wide / 2, high / 0.58, deep / 2).paint("snow")
    m.rock(1, 0.14).scale(wide / 3.4, high / 0.72, deep / 2.7).turn(40).at(wide * 0.32, 0, deep * 0.24).paint("snowShade")


@reach("ice-spire", 4)
def ice_spire(m, v):
    """Clear ice that has grown up out of the ground, one point leaning on the next."""
    shards = (
        ((0, 0, 0.42, 2.6, 0, 0), (0.42, 0.1, 0.28, 1.6, 0, -14), (-0.36, 0.16, 0.24, 1.2, 8, 12)),
        ((0, 0, 0.34, 1.7, 0, 6), (0.32, -0.1, 0.22, 1.05, -6, -16)),
        ((0, 0, 0.55, 3.7, 0, -4), (-0.56, 0.12, 0.36, 2.4, 6, 12), (0.52, 0.2, 0.3, 1.7, 10, -16), (0.1, 0.5, 0.22, 1.0, 20, 0)),
        ((0, 0, 0.26, 1.0, 4, 8), (0.25, 0.05, 0.18, 0.7, 0, -18), (-0.2, 0.1, 0.15, 0.5, 10, 22)),
    )[v]
    for i, (x, z, r, high, tx, tz) in enumerate(shards):
        m.lathe([(r, 0), (r * 0.86, high * 0.62), (0, high)], 5).tilt(x=tx, z=tz).turn(i * 31 + v * 17).at(x, 0, z).paint(("iceSheet", "iceBlue", "poolFilm", "iceBlue")[i])
    m.cylinder(max(s[2] for s in shards) * 1.9, 0.14, 8, top=0.2).paint("snow")


@reach("ice-block", 3)
def ice_block(m, v):
    """Sawn out of the lake and stacked, for whoever needs cold where it is not."""
    stacks = (((0, 0, 0, 6),), ((-0.4, 0, 0, 4), (0.45, 0, 0.05, -5), (0.02, 0.62, 0, 12)), ((-0.42, 0, -0.1, 0), (0.44, 0, 0, 8), (0, 0, 0.72, -10), (0.0, 0.62, 0.1, 20)))[v]
    for i, (x, y, z, turn) in enumerate(stacks):
        m.box(0.8, 0.6, 0.6).bevel(0.05).turn(turn).at(x, y, z).paint(("iceSheet", "iceBlue", "iceSheet", "poolFilm")[i])
        m.box(0.5, 0.02, 0.1).turn(turn + 20).at(x, y + 0.6, z).paint("paintWhite")


@reach("reach-pine", 3)
def snow_pine(m, v):
    """A pine as low as a person and older than the town, bowed down under its snow."""
    high = (2.7, 1.9, 3.3)[v]
    m.cylinder(0.14, 0.7, 6).paint("trunk")
    for i in range(3 if v != 1 else 2):
        y = 0.4 + i * high * 0.25
        r = (0.98 - i * 0.26) * high / 2.7
        m.cone(r, high * 0.42, 7).tilt(z=(4, -5, 2)[v]).turn(i * 26).at(0.03 * i, y, 0).paint("pineDark").use("leaves")
        m.cone(r * 0.8, high * 0.36, 7).tilt(z=(4, -5, 2)[v]).turn(i * 26 + 20).at(0.03 * i, y + high * 0.095, 0).paint("snow").use("leaves")
    m.cylinder(0.5, 0.12, 8, top=0.3).paint("snow")


@reach("frost-fern", 3)
def frost_fern(m, v):
    """Flowers of frost, which grow overnight on whatever stands still."""
    count = (6, 4, 7)[v]
    for i in range(count):
        a = i / count * 360 + v * 20
        long = m.between(0.34, 0.6)
        m.loft([[(-0.03, 0, 0), (0.03, 0, 0), (0, 0.03, 0)], [(-0.11, long * 0.5, long * 0.4), (0.11, long * 0.5, long * 0.4), (0, long * 0.55, long * 0.4)], [(0, long * 0.62, long)] * 3]).turn(a).paint(("iceSheet", "poolFilm", "paintWhite")[i % 3]).use("leaves")


@reach("snow-stone", 4)
def snow_stone(m, v):
    r = (0.62, 0.42, 0.9, 0.3)[v]
    m.rock(r, 0.22).scale(1.2, 0.9, 1).paint(("rockDark", "slateViolet", "rockDark", "rock")[v])
    m.rock(r * 0.78, 0.16).scale(1.2, 0.5, 1).at(0.02, r * 0.52, -0.05).paint("snow")


@reach("rope-rail", 2)
def rope_rail(m, v):
    """Two metres of red rope between two pegs of bone, along x."""
    for x in (-1, 1):
        m.cylinder(0.07, 0.95, 5).at(x, 0, 0).paint("boneOldShade")
        m.ball(0.1).at(x, 0.88, 0).paint("snow")
    for x, y, tilt in ((-0.66, 0.7, 14), (0, 0.6, 0), (0.66, 0.7, -14)):
        m.box(0.7, 0.07, 0.07).tilt(z=-tilt).at(x, y, 0).paint("feltRed")
    if v:
        for i, x in enumerate((-0.4, 0.1, 0.5)):
            m.box(0.12, 0.24, 0.03).at(x, 0.42, 0).paint(("tentOrange", "bootStitch", "feltBlue")[i]).use("leaves")


@reach("reach-brazier")
def reach_brazier(m, v):
    """A pan of coals on three bones. Every hut on the way has one, and people judge each other by them."""
    for a in (0, 120, 240):
        m.box(0.09, 0.8, 0.09).tilt(x=16).turn(a).at(-0.3 * math.sin(math.radians(a)), 0, -0.3 * math.cos(math.radians(a))).paint("boneOldShade")
    m.lathe([(0.2, 0.52), (0.46, 0.8), (0.5, 0.88), (0.4, 0.86)], 9).paint("iron")
    m.lathe([(0.4, 0.8), (0.3, 0.94), (0, 0.98)], 8).paint("coralOrange").use("flame")
    for x, z, h in ((-0.12, 0.05, 0.42), (0.14, -0.05, 0.5), (0.02, 0.14, 0.3)):
        m.cone(0.13, h, 5).at(x, 0.9, z).paint("coralYellow" if h > 0.4 else "lantern").use("flame")
    m.cylinder(0.7, 0.03, 9).paint("rockDark")
    m.light(0, 1.2, 0)


@reach("reach-sledge", 3)
def reach_sledge(m, v):
    """Runners of bone. One is loaded with sacks, one with fish, and one is only for fun."""
    for x in (-0.42, 0.42):
        m.box(0.1, 0.1, 2.0).at(x, 0, 0).paint("boneOld")
        m.box(0.1, 0.42, 0.1).tilt(x=-24).at(x, 0.02, 1.0).paint("boneOld")
        for z in (-0.7, 0, 0.7):
            m.box(0.08, 0.26, 0.08).at(x, 0.08, z).paint("trunk")
    for i in range(4):
        m.box(1.0, 0.06, 0.4).at(0, 0.32, -0.75 + i * 0.5).paint("plank" if i % 2 else "crate")
    if v == 0:
        for x, y, z, turn in ((-0.2, 0.38, -0.5, 10), (0.22, 0.38, 0.1, -14), (0, 0.8, -0.24, 30), (-0.1, 0.38, 0.6, 0)):
            m.ball(0.34).scale(1, 0.72, 0.86).turn(turn).at(x, y, z).paint("furShade" if y > 0.5 else "canvas")
        for z in (-0.4, 0.3):
            m.box(1.06, 0.05, 0.06).at(0, 0.98 if z < 0 else 0.84, z).paint("feltRed")
    elif v == 1:
        for i in range(5):
            m.box(0.2, 0.12, 0.8).turn(m.between(-12, 12)).at(-0.34 + i * 0.17, 0.38 + 0.08 * (i % 2), -0.05).paint(("fishSilver", "fishBlue", "ice")[i % 3])
        snow_on(m, 0, 0.5, 0.5, 0.8, 0.5, 0.18)
    else:
        m.box(0.9, 0.12, 1.3).at(0, 0.38, -0.2).paint("feltRed")
        m.box(0.9, 0.5, 0.1).tilt(x=-14).at(0, 0.38, -0.9).paint("bootLeather")
        m.box(0.05, 0.05, 1.0).tilt(x=-24).at(0, 0.3, 1.3).paint("rope")


@reach("snow-stair-low")
def snow_stair_low(m, v):
    """Up 1.5 m towards -z, its top at z = 0: treads of plank frozen into the snow, 3 m wide."""
    _stair(m, 1.5, 8, 3)


@reach("snow-stair")
def snow_stair(m, v):
    """Up 1.8 m."""
    _stair(m, 1.8, 10, 3)


@reach("snow-stair-top")
def snow_stair_top(m, v):
    """Up 1.9 m, from the upper of the boot to the ice that has it by the ankle."""
    _stair(m, 1.9, 10, 3)


def _stair(m, rise, count, wide):
    each, tread = rise / count, 0.42
    for i in range(count):
        high = each * (count - i)
        m.box(wide, high - 0.07, tread).at(0, 0, tread * (i + 0.5)).paint("snowShade")
        m.box(wide - 0.3, 0.08, tread - 0.05).at(0, high - 0.08, tread * (i + 0.5)).paint("plank" if i % 2 else "plankDark")
        m.box(0.7, 0.02, tread - 0.1).at(0.1 * (-1) ** i, high - 0.01, tread * (i + 0.5)).paint("snow")
    run = tread * count
    for side in (-1, 1):
        x = side * (wide / 2 + 0.16)
        m.loft([[(x - 0.18, 0, -0.1), (x + 0.18, 0, -0.1), (x + 0.18, 0, run + 0.1), (x - 0.18, 0, run + 0.1)],
                [(x - 0.14, rise + 0.16, -0.1), (x + 0.14, rise + 0.16, -0.1), (x + 0.14, each + 0.1, run + 0.1), (x - 0.14, each + 0.1, run + 0.1)]]).paint("snow")
        for t in (0.04, 0.5, 0.96):
            m.cylinder(0.06, 0.95, 5).at(x, rise * (1 - t) + 0.05, run * t).paint("boneOldShade")
        slope = math.degrees(math.atan2(rise * 0.92, run * 0.92))
        m.box(0.07, 0.07, math.hypot(rise, run) * 0.92).tilt(x=slope).at(x, rise * 0.5 + 0.85, run * 0.5).paint("feltRed")


@reach("drift-floe", 4, sits="water")
def ice_floe(m, v):
    """A plate of ice adrift, with whatever was on it when it went."""
    size = (2.2, 3.2, 1.5, 2.6)[v]
    edge = m.uneven([(size * math.cos(a / 8 * math.tau), size * 0.78 * math.sin(a / 8 * math.tau)) for a in range(8)], 9, size * 0.14)
    m.land(edge, 0.14, -0.3, 0.2).paint("iceBlue")
    m.land([(x * 0.94, z * 0.94) for x, z in edge], 0.24, 0.1, 0.05).paint("snow")
    if v == 1:
        m.lathe([(0.42, 0), (0.3, 1.1), (0, 1.9)], 5).tilt(z=8).at(0.9, 0.2, -0.5).paint("iceSheet")
        m.lathe([(0.3, 0), (0.2, 0.7), (0, 1.2)], 5).tilt(z=-14).at(1.5, 0.2, -0.2).paint("iceBlue")
    if v == 3:
        # Somebody's chair, and their rod, and no somebody.
        m.box(0.6, 0.07, 0.6).at(-0.3, 0.7, 0).paint("crate")
        for x in (-0.55, -0.05):
            for z in (-0.25, 0.25):
                m.box(0.07, 0.5, 0.07).at(x, 0.22, z).paint("trunk")
        m.box(0.6, 0.6, 0.07).at(-0.3, 0.74, -0.27).paint("feltRed")
        m.cylinder(0.04, 1.6, 5).tilt(x=52).at(0.3, 0.3, 0.1).paint("woodPale")
        m.cylinder(0.24, 0.02, 8).at(0.2, 0.23, 1.2).paint("iceDeep")


@reach("ice-horn", 2, sits="water")
def ice_horn(m, v):
    """One of two horns of ice that boats pass between: bent, and as tall as a mast."""
    side = -1 if v else 1
    rings = []
    for i, (out, y, r) in enumerate(((0, -1.4, 2.6), (0.1, 1.2, 1.9), (0.5, 3.6, 1.35), (1.3, 5.8, 0.85), (2.5, 7.3, 0.38), (3.3, 7.7, 0.0))):
        rings.append([(side * out + r * math.cos((k + 0.5 * (i % 2)) / 7 * math.tau), y, r * 0.86 * math.sin((k + 0.5 * (i % 2)) / 7 * math.tau)) for k in range(7)] if r else [(side * out, y, 0)] * 7)
    m.loft(rings).paint("iceBlue")
    m.loft([[(x * 0.8 - side * 0.3, y + 0.1, z * 0.7 - 0.5) for x, y, z in r] for r in rings[1:5]]).paint("iceSheet")
    m.lathe([(3.0, -0.6), (2.7, 0.3), (1.6, 0.8)], 9).paint("snow")
    m.box(0.07, 1.1, 0.07).at(side * 0.6, 3.7, 1.3).paint("post")
    m.box(0.8, 0.4, 0.05).at(side * 0.6 + 0.4, 4.3, 1.3).paint("feltRed").use("leaves")


@reach("lace-end", sits="water")
def lace_end(m, v):
    """The end of a bootlace as thick as a mast, trailing in the sea with its brass tip."""
    points = [(-4.2, 0.1, 1.0), (-2.6, 0.32, 0.2), (-1, 0.24, 0.5), (0.8, 0.5, -0.1), (2.2, 0.75, 0.3)]
    for (ax, ay, az), (bx, by, bz) in zip(points, points[1:]):
        long = math.hypot(bx - ax, bz - az)
        for k in range(3):
            t = (k + 0.5) / 3
            m.box(long / 3 + 0.08, 0.42, 0.5).bevel(0.1).tilt(z=-math.degrees(math.atan2(by - ay, long))).turn(-math.degrees(math.atan2(bz - az, bx - ax))).at(ax + (bx - ax) * t, ay + (by - ay) * t - 0.2, az + (bz - az) * t).paint("bootStitch" if k % 2 else "rope")
    m.cylinder(0.32, 1.7, 7, top=0.26).tilt(z=-78).at(2.2, 0.72, 0.3).paint("brass")
    m.cylinder(0.27, 0.12, 7).tilt(z=-78).at(3.8, 1.06, 0.3).paint("sunGold")


@reach("reach-cairn", 2)
def reach_cairn(m, v):
    """Stones that climbers leave, one each. The top one is always somebody's joke."""
    sizes = ((0.55, 0.42, 0.33, 0.24, 0.16), (0.42, 0.34, 0.22))[v]
    y = 0
    for i, r in enumerate(sizes):
        m.rock(r, 0.14).scale(1.25, 0.8, 1).turn(i * 50).at((-1) ** i * 0.03, y, 0).paint(("rockDark", "rock", "slateViolet", "rockLight", "tentOrange")[i])
        y += r * 0.8
    snow_on(m, 0.1, sizes[0] * 0.5, 0.2, 0.5, 0.3, 0.1)


@reach("snow-person", 4)
def snow_person(m, v):
    """Made by the children, one for everybody in the town. They are said to be good likenesses."""
    m.ball(0.42).scale(1, 0.86, 1).paint("snow")
    m.ball(0.3).at(0, 0.58, 0).paint("snow")
    m.ball(0.21).at(0, 1.02, 0).paint("snow")
    m.box(0.05, 0.05, 0.05).at(-0.08, 1.24, 0.2).paint("eye")
    m.box(0.05, 0.05, 0.05).at(0.08, 1.24, 0.2).paint("eye")
    m.cone(0.05, 0.2, 5).tilt(x=90).at(0, 1.18, 0.2).paint("tentOrange")
    colour = ("feltRed", "feltBlue", "tentOrange", "clothPurple")[v]
    m.lathe([(0.25, 0.98), (0.27, 1.06), (0.2, 1.1)], 8).paint(colour)
    m.box(0.12, 0.36, 0.06).at(0.14, 0.68, 0.24).paint(colour)
    if v == 0:
        m.cylinder(0.24, 0.04, 8).at(0, 1.4, 0).paint("eye")
        m.cylinder(0.16, 0.26, 8).at(0, 1.42, 0).paint("eye")
    elif v == 1:
        m.cone(0.2, 0.3, 7).at(0, 1.36, 0).paint("feltRed")
        m.ball(0.07).at(0, 1.62, 0).paint("furPale")
    elif v == 2:
        m.lathe([(0.23, 1.32), (0.26, 1.42), (0.2, 1.48)], 8).paint("furPale")
    else:
        m.box(0.42, 0.05, 0.05).at(0, 1.3, 0.2).paint("brass")
    for side in (-1, 1):
        m.box(0.6, 0.04, 0.04).tilt(z=side * 28).at(side * 0.5, 0.9 + 0.1 * v, 0).paint("trunk")


@reach("ice-candle", 2)
def ice_candle(m, v):
    """A light in a block of ice, set out along the ways each evening by whoever is youngest."""
    m.box(0.36, 0.3, 0.36).turn(20).paint("iceSheet")
    m.box(0.2, 0.2, 0.2).turn(20).at(0, 0.14, 0).paint(("lantern", "lampRose")[v]).use("lamp")
    if v:
        m.box(0.3, 0.24, 0.3).turn(50).at(0.4, 0, 0.1).paint("iceBlue")
        m.box(0.16, 0.16, 0.16).turn(50).at(0.4, 0.12, 0.1).paint("lantern").use("lamp")
    m.cylinder(0.4, 0.06, 7).paint("snow")


@reach("wind-ridge", 3)
def wind_ridge(m, v):
    """Snow that the wind has carved into a wave as high as a knee, all of them bowing the same way."""
    long, high = ((4.2, 0.75), (3.0, 0.55), (5.4, 1.0))[v]
    rows = []
    for i in range(7):
        t = i / 6
        k = math.sin(math.pi * (0.06 + 0.9 * t))
        x = (t - 0.5) * long
        z = 0.4 * math.sin(t * 5 + v)
        rows.append([(x, 0, z - 0.7 * k), (x, high * k * 0.7, z - 0.34 * k), (x, high * k, z + 0.18 * k), (x, high * k * 0.72, z + 0.32 * k), (x, 0, z + 0.16 * k)])
    m.loft(rows).paint("snow")
    m.loft([[(x, y * 0.7, z + 0.05) for x, y, z in row[3:]] + [(row[0][0], 0, row[4][2] + 0.3)] for row in rows[1:6]]).paint("snowShade")


@reach("ice-arch", sits="free")
def ice_arch(m, v):
    """An arch that the wind has made and has not yet finished with, 5 m wide and high enough for anybody."""
    rows = []
    for i in range(10):
        t = i / 9
        a = math.pi * (1.04 - 1.08 * t)
        r = 0.85 - 0.3 * math.sin(math.pi * t)
        c, s = math.cos(a), math.sin(a)
        rows.append([((3.0 + r * math.cos(k / 6 * math.tau)) * c, 4.0 * s * (1 + r * 0.24 * math.cos(k / 6 * math.tau)), 0.9 * r * math.sin(k / 6 * math.tau)) for k in range(6)])
    m.loft(rows).paint("iceBlue")
    for x, y, w in ((-1.9, 3.3, 1.4), (0.2, 4.6, 2.0), (2.2, 3.2, 1.2)):
        snow_on(m, x, y - 0.1, 0, w, 0.9, 0.3)
    for i in range(6):
        x = -1.5 + i * 0.6
        m.cone(0.1, m.between(0.5, 1.2), 4).tilt(x=180).at(x, 3.1 + 0.35 * (1 - (x / 1.6) ** 2), 0.1).paint(("iceSheet", "poolFilm")[i % 2])
    for x in (-3.0, 3.0):
        m.lathe([(1.4, 0), (1.1, 0.4), (0.6, 0.7)], 8).at(x, 0, 0).paint("snow")


@reach("crystal-wall", 3)
def crystal_wall(m, v):
    """Ice as clear as a window and as tall as a house, in sheaves. The oldest there is, they say who tap it."""
    tone = (("iceSheet", "iceBlue", "poolFilm"), ("snowLilac", "snowViolet", "iceSheet"), ("nightIceLight", "nightIce", "lampSky"))[v]
    for i, (x, z, r, high, tx, tz) in enumerate(((0, -0.2, 0.9, 5.4, 0, -4), (-1.2, 0.1, 0.66, 3.9, 4, 10), (1.2, 0.0, 0.6, 3.5, 3, -14), (-2.0, 0.5, 0.42, 2.3, 9, 20), (0.5, 0.8, 0.46, 2.2, 14, -6), (2.0, 0.6, 0.36, 1.7, 10, -22), (-0.6, 0.9, 0.36, 1.5, 18, 8))):
        m.lathe([(r * 0.92, 0), (r, high * 0.2), (r * 0.86, high * 0.72), (0, high)], 6).tilt(x=tx, z=tz).turn(0).at(x, 0, z).paint(tone[i % 3])
        if i < 3:
            m.box(0.1, high * 0.5, 0.06).tilt(x=tx, z=tz).at(x + r * 0.2, high * 0.12, z + r * 0.9).paint("paintWhite")
    m.lathe([(2.7, 0), (2.2, 0.26), (1.4, 0.4)], 9).scale(1.1, 1, 0.7).at(0, 0, 0.2).paint(("snow", "snowLilac", "snowViolet")[v])
