"""
The Boot (task 5.19): a town of ten in and on a boot that a titan has left
where it froze to the sea. Its lace holes are doors, its laces are strung with
lanterns, and its tongue is the roof of the market. Leather and snow, and all
that breaks them is lamplight.
"""

import math

from kit import model
from place_frostspire import group_of
from place_frostspire_things import snow_on

GROUP = group_of("boot")


def boot(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def lamp(m, x, y, z, size=1.0):
    m.box(0.2 * size, 0.28 * size, 0.2 * size).at(x, y, z).paint("lantern").use("lamp")
    m.box(0.26 * size, 0.05, 0.26 * size).at(x, y + 0.28 * size, z).paint("brass")


def _shaft(m, count, skip, wide=9.6, deep=7.2):
    for i in range(count):
        a = math.pi * (0.03 + 0.94 * (i + 0.5) / count)
        x, z = -wide * math.cos(a), -deep * math.sin(a)
        if not skip(i):
            continue
        face = math.degrees(math.atan2(-x, -z * 1.2))
        high = 5.4 + 0.5 * math.sin(i * 1.3)
        with m.group() as piece:
            m.loft([[(-1.42, 0, -0.35), (1.42, 0, -0.35), (1.42, 0, 0.2), (-1.42, 0, 0.2)], [(-1.55, high, -0.75), (1.55, high, -0.75), (1.55, high, -0.2), (-1.55, high, -0.2)]]).paint("bootLeather" if i % 2 else "bootLeatherLight")
            for k in range(4):
                m.box(0.13, 0.62, 0.08).tilt(x=-5).at(1.36, 0.4 + k * 1.2, 0.16 - k * 0.1).paint("bootStitch")
            # The fur, in tufts, and the snow that has caught in it.
            m.box(3.2, 1.0, 1.1).at(0, high - 0.5, -0.45).paint("furPale")
            for k in range(4):
                m.box(0.5, 0.55, 0.3).tilt(x=10).at(-1.15 + k * 0.78, high - 0.86, 0.1).paint("furShade" if k % 2 else "furPale")
            m.box(2.9, 0.22, 0.8).at(0, high + 0.48, -0.5).paint("snow")
        piece.turn(face).at(x, 0, z)


@boot("boot-shaft-left")
def boot_shaft_left(m, v):
    """The leg of the boot, standing up behind the ankle, as far as the gap where the road goes out."""
    _shaft(m, 11, lambda i: i < 2)
    for i in (1.96, 4.04):
        a = math.pi * (0.03 + 0.94 * i / 11)
        x, z = -9.6 * math.cos(a), -7.2 * math.sin(a)
        m.cylinder(0.3, 5.2, 7, top=0.24).at(x, 0, z).paint("brass")
        m.box(0.5, 0.26, 1.0).turn(math.degrees(a) - 60).at(x, 5.1, z).paint("brass")


@boot("boot-shaft-back")
def boot_shaft_back(m, v):
    _shaft(m, 11, lambda i: 4 <= i < 8)


@boot("boot-shaft-right")
def boot_shaft_right(m, v):
    _shaft(m, 11, lambda i: i >= 8)


@boot("eyelet-home", 4)
def eyelet_home(m, v):
    """
    A home in a lace hole: a brass ring as tall as a door with a round door in
    it, its own chimney, and one window that is never dark.
    """
    door, trim = (("feltRed", "bootStitch"), ("feltBlue", "furPale"), ("hallMoss", "bootStitch"), ("clothMustard", "furPale"))[v]
    m.loft([[(-1.6, 0, -1.5), (1.6, 0, -1.5), (1.6, 0, 0.7), (-1.6, 0, 0.7)], [(-1.6, 1.5, -1.5), (1.6, 1.5, -1.5), (1.6, 1.5, 0.7), (-1.6, 1.5, 0.7)],
            [(-1.1, 2.5, -1.4), (1.1, 2.5, -1.4), (1.1, 2.5, 0.5), (-1.1, 2.5, 0.5)], [(-0.5, 2.9, -1.3), (0.5, 2.9, -1.3), (0.5, 2.9, 0.3), (-0.5, 2.9, 0.3)]]).paint("bootLeather")
    m.loft([[(-1.2, 2.5, -1.6), (1.2, 2.5, -1.6), (1.2, 2.5, 0.55), (-1.2, 2.5, 0.55)], [(-0.55, 3.08, -1.5), (0.55, 3.08, -1.5), (0.55, 3.08, 0.35), (-0.55, 3.08, 0.35)]]).paint("snow")
    with m.group() as ring:
        m.lathe([(1.28, 0), (1.34, 0.16), (1.2, 0.3), (0.96, 0.3)], 14).paint("brass")
        m.lathe([(1.2, 0.3), (1.1, 0.35), (0.96, 0.32)], 14).paint("sunGold")
        m.cylinder(0.96, 0.05, 14).at(0, 0.32, 0).paint(door)
        for k in (-0.44, 0, 0.44):
            m.box(0.06, 0.03, 1.6 - abs(k)).at(k, 0.36, 0).paint(trim)
    ring.tilt(x=90).at(0, 1.26, 0.62)
    m.ball(0.08).at(0.62, 1.1, 1.02).paint("sunGold")
    m.cylinder(0.24, 0.1, 9).tilt(x=90).at(0, 1.62, 0.96).paint("windowLit").use("window")
    m.box(1.2, 0.16, 0.6).at(0, 0, 1.0).paint("plank")
    snow_on(m, -1.2, 0, 0.95, 0.7, 0.5, 0.2)
    side = 1 if v % 2 else -1
    m.cylinder(0.2, 1.3, 7).at(side * 0.7, 2.5, -0.8).paint("iron")
    m.cone(0.32, 0.22, 7).at(side * 0.7, 3.8, -0.8).paint("rockDark")
    m.box(0.07, 0.07, 0.4).at(-side * 1.5, 1.86, 0.8).paint("iron")
    lamp(m, -side * 1.5, 1.5, 0.98)
    m.light(-side * 1.5, 1.62, 1.1)


@boot("lace-line", 2, sits="air")
def lace_line(m, v):
    """
    One length of lace over the street, along x and 9 m long, with lanterns
    under it. The second is the one that has been mended.
    """
    for i in range(12):
        x = -4.5 + (i + 0.5) * 0.75
        sag = 0.5 * (1 - (x / 4.5) ** 2)
        m.box(0.8, 0.22, 0.3).tilt(z=-math.degrees(math.atan(0.05 * x))).at(x, 3.66 - sag, 0).paint(("bootStitch", "rope")[i % 2] if v == 0 else ("bootStitch", "feltRed")[i % 2])
    for i, x in enumerate((-2.8, 0, 2.8)):
        sag = 0.5 * (1 - (x / 4.5) ** 2)
        m.box(0.05, 0.4, 0.05).at(x, 3.31 - sag, 0).paint("iron")
        m.lathe([(0.1, 0), (0.17, 0.14), (0.1, 0.3)], 7).at(x, 3.03 - sag, 0).paint(("lantern", "lampRose", "lantern")[i]).use("lamp")
    m.light(0, 2.9, 0)


@boot("boot-tongue")
def boot_tongue(m, v):
    """The tongue of the boot, curled up and forward over the market like an awning, on two crutches."""
    rows = []
    for z, y in ((-3.4, 0.2), (-3.0, 1.9), (-1.8, 3.2), (0.2, 3.7), (2.0, 3.4), (3.0, 2.8)):
        half = 4.0 if z < 0 else 4.0 - (z / 3.0) ** 2 * 1.5
        rows.append((z, y, half))
    m.loft([[(-h, y, z), (h, y, z), (h, y + 0.24, z + 0.1), (-h, y + 0.24, z + 0.1)] for z, y, h in rows]).paint("bootLeatherLight")
    m.loft([[(-h + 0.5, y + 0.26, z), (h - 0.5, y + 0.26, z), (h - 0.7, y + 0.5, z + 0.1), (-h + 0.7, y + 0.5, z + 0.1)] for z, y, h in rows[2:5]]).paint("snow")
    for side in (-1, 1):
        for i in range(5):
            m.box(0.1, 0.06, 0.6).at(side * (3.7 - 0.05 * i), 3.4 + 0.12 * min(i, 3), -1.6 + i * 0.9).paint("bootStitch")
        m.cylinder(0.13, 3.3, 7).tilt(z=side * 4).at(side * 3.1, 0, 1.6).paint("boneOldShade")
        m.box(1.0, 0.18, 0.3).at(side * 2.9, 3.2, 1.6).paint("boneOldShade")
        lamp(m, side * 1.9, 2.5, 2.2, 1.2)
        m.box(0.05, 0.6, 0.05).at(side * 1.9, 2.84, 2.2).paint("iron")
    m.light(0, 2.4, 1.8)


@boot("coat-stall")
def coat_stall(m, v):
    """Coats on pegs shaped like shoulders, and a counter that one of them has fallen asleep on."""
    m.box(3.0, 0.9, 0.8).at(0, 0, 0.5).paint("plankDark")
    m.box(3.2, 0.1, 0.95).at(0, 0.88, 0.5).paint("crate")
    for x in (-1.6, 1.6):
        m.box(0.14, 2.7, 0.14).at(x, 0, -0.6).paint("post")
    m.box(3.5, 0.12, 0.14).at(0, 2.3, -0.6).paint("post")
    m.loft([[(-1.9, 2.75, -1.1), (1.9, 2.75, -1.1), (1.9, 2.85, -1.1), (-1.9, 2.85, -1.1)], [(-1.9, 2.4, 0.3), (1.9, 2.4, 0.3), (1.9, 2.5, 0.3), (-1.9, 2.5, 0.3)]]).paint("feltRed")
    for i in range(5):
        m.box(0.36, 0.05, 1.4).tilt(x=14).at(-1.6 + i * 0.8, 2.66, -0.4).paint("furPale")
    m.box(3.4, 0.16, 0.8).bevel(0.05).tilt(x=14).at(0, 2.82, -0.75).paint("snow")
    for x, colour, trim in ((-1.05, "feltBlue", "furPale"), (0, "furPale", "tentOrange"), (1.05, "bootLeather", "furPale")):
        m.loft([[(x - 0.4, 0.95, -0.7), (x + 0.4, 0.95, -0.7), (x + 0.4, 0.95, -0.35), (x - 0.4, 0.95, -0.35)], [(x - 0.3, 2.05, -0.66), (x + 0.3, 2.05, -0.66), (x + 0.3, 2.05, -0.4), (x - 0.3, 2.05, -0.4)]]).paint(colour)
        m.box(0.86, 0.14, 0.42).at(x, 0.94, -0.52).paint(trim)
        m.box(0.6, 0.16, 0.4).at(x, 1.98, -0.53).paint(trim)
        for s in (-1, 1):
            m.box(0.17, 0.74, 0.2).tilt(z=s * -14).at(x + s * 0.36, 1.3, -0.5).paint(colour)
    # The one that nobody has ever bought.
    m.ball(0.42).scale(1.5, 0.5, 0.8).at(0.6, 0.96, 0.5).paint("furShade")
    m.box(0.5, 0.12, 0.3).turn(20).at(-0.9, 0.98, 0.55).paint("feltRed")
    m.box(0.12, 0.3, 0.12).at(-0.3, 0.98, 0.4).paint("brass")
    lamp(m, 1.6, 1.8, 0.5)
    m.light(1.6, 1.9, 0.7)


@boot("rod-rack-ice")
def rod_rack_ice(m, v):
    """Where the rods stand: a frozen wave with notches sawn in it."""
    m.loft([[(-1.7, 0, -0.5), (1.7, 0, -0.5), (1.7, 0, 0.5), (-1.7, 0, 0.5)], [(-1.55, 0.7, -0.42), (1.55, 0.7, -0.42), (1.55, 0.7, 0.3), (-1.55, 0.7, 0.3)], [(-1.5, 1.05, -0.5), (1.5, 1.05, -0.5), (1.5, 0.9, 0.05), (-1.5, 0.9, 0.05)]]).paint("iceSheet")
    m.box(3.1, 0.12, 0.7).at(0, 0, 0.4).paint("snow")
    for x, tone, high in ((-1.2, "iceBlue", 2.3), (-0.6, "boneOld", 2.5), (0, "sunGold", 2.7), (0.6, "bootLeather", 2.4), (1.2, "nightIceLight", 2.6)):
        m.cylinder(0.07, high, 5, top=0.05).tilt(x=-4).at(x, 0.1, 0.24).paint(tone)
        m.cylinder(0.12, 0.3, 6).tilt(x=-4).at(x, 0.5, 0.22).paint("brass")
    for x in (-1.75, 1.75):
        m.box(0.14, 3, 0.14).at(x, 0, -0.5).paint("post")
    m.box(3.9, 0.1, 1.1).tilt(x=16).at(0, 3.0, -0.4).paint("bootLeatherDark")
    m.box(3.7, 0.16, 0.9).bevel(0.05).tilt(x=16).at(0, 3.1, -0.46).paint("snow")
    lamp(m, 1.75, 2.0, -0.2)
    m.light(1.75, 2.1, 0)


@boot("cold-counter")
def cold_counter(m, v):
    """The buyer's: a slab of ice laid with fish, and a pair of scales that has frozen at a figure in his favour."""
    m.box(2.8, 0.8, 0.9).bevel(0.06).paint("iceBlue")
    m.box(3.0, 0.14, 1.05).at(0, 0.78, 0).paint("iceSheet")
    m.box(2.7, 0.06, 0.8).at(0, 0.92, 0).paint("snow")
    for i, (x, colour) in enumerate(((-1.0, "fishSilver"), (-0.66, "fishBlue"), (-0.32, "coralOrange"), (0.02, "fishSilver"), (0.36, "blush"))):
        m.box(0.22, 0.1, 0.62).bevel(0.05).turn(8 - i * 3).at(x, 0.97, 0.02).paint(colour)
        m.box(0.2, 0.05, 0.16).turn(8 - i * 3).at(x, 0.98, -0.36).paint(colour)
    m.cylinder(0.05, 0.8, 5).at(1.0, 0.92, -0.1).paint("brass")
    m.box(0.8, 0.05, 0.05).tilt(z=16).at(1.0, 1.66, -0.1).paint("brass")
    for x, y in ((0.64, 1.32), (1.36, 1.1)):
        m.lathe([(0.05, 0), (0.2, 0.07)], 7).at(x, y, -0.1).paint("sunGold")
    for x in (-1.55, 1.55):
        m.box(0.12, 2.6, 0.12).at(x, 0, -0.7).paint("post")
    m.box(3.4, 0.1, 1.1).tilt(x=16).at(0, 2.6, -0.5).paint("feltBlue")
    m.box(3.2, 0.15, 0.9).bevel(0.05).tilt(x=16).at(0, 2.7, -0.56).paint("snow")
    for i in range(6):
        m.box(0.12, 0.6, 0.07).at(-1.2 + i * 0.48, 1.8, -0.68).paint(("fishSilver", "ice")[i % 2])


@boot("lace-bench")
def lace_bench(m, v):
    """The bench where the new lace is being laid: three strands as thick as a leg, going into one."""
    m.box(3.6, 0.12, 1.1).at(0, 0.76, 0).paint("plank")
    for x in (-1.6, 1.6):
        for z in (-0.4, 0.4):
            m.box(0.16, 0.78, 0.16).at(x, 0, z).paint("trunk")
    for i in range(8):
        x = -1.6 + i * 0.26
        m.ball(0.17).scale(1.1, 0.7, 1.4).at(x, 0.86, 0.12 * (-1) ** i).paint(("bootStitch", "rope", "feltRed")[i % 3])
    for k, z in enumerate((-0.36, 0, 0.36)):
        m.box(1.5, 0.2, 0.2).turn((k - 1) * 9).at(1.1, 0.87, z).paint(("bootStitch", "rope", "feltRed")[k])
    m.cylinder(0.5, 0.5, 9).at(-2.3, 0, 0.5).paint("rope")
    m.cylinder(0.3, 0.52, 8).at(-2.3, 0, 0.5).paint("rockDark")
    m.box(0.1, 0.6, 0.1).tilt(z=30).at(0.2, 0.88, -0.4).paint("brass")


@boot("great-needle")
def great_needle(m, v):
    """The needle he mended his own boots with, stuck where he left it, thread and all."""
    m.cylinder(0.26, 6.6, 7, top=0.18).tilt(z=-22, x=6).paint("fishSilver")
    with m.group() as head:
        m.lathe([(0.2, -0.3), (0.42, 0), (0.5, 0.5), (0.36, 1.1), (0.14, 1.4)], 8).scale(1, 1, 0.6).paint("fishSilver")
        m.box(0.34, 0.8, 0.9).at(0, 0.2, 0).paint("iron")
        m.box(0.2, 0.2, 1.2).at(0, 0.6, 0).paint("feltRed")
    head.tilt(z=-22, x=6).at(2.4, 6.1, 0.66)
    for i in range(10):
        t = i / 9
        m.box(0.62, 0.17, 0.17).tilt(z=-28 + 90 * t).at(2.5 + 2.2 * t, 6.7 - 6.5 * t * t, 0.9 + 0.3 * math.sin(t * 5)).paint("feltRed" if i % 2 else "roofDark")
    m.cylinder(0.7, 0.2, 9, top=0.4).paint("snow")


@boot("shelf-shrine")
def shelf_shrine(m, v):
    """
    The shrine of the Reach: a hand no larger than a chair, cut from ice, that
    holds up a lamp. Everybody in the town has kept it lit in their turn.
    """
    m.lathe([(1.3, 0), (1.2, 0.24), (1.0, 0.3)], 9).paint("rockDark")
    m.lathe([(1.02, 0.28), (0.9, 0.42)], 9).paint("snow")
    m.loft([[(-0.34, 0.4, -0.2), (0.34, 0.4, -0.2), (0.34, 0.4, 0.2), (-0.34, 0.4, 0.2)], [(-0.3, 1.1, -0.2), (0.3, 1.1, -0.2), (0.3, 1.1, 0.16), (-0.3, 1.1, 0.16)], [(-0.5, 1.5, -0.26), (0.5, 1.5, -0.26), (0.5, 1.5, 0.2), (-0.5, 1.5, 0.2)]]).paint("iceBlue")
    for i in range(4):
        x = -0.4 + i * 0.27
        m.box(0.19, 0.7, 0.2).tilt(x=14, z=(x * -14)).at(x, 1.46, -0.1).paint("iceSheet")
        m.box(0.17, 0.32, 0.18).tilt(x=58).at(x * 1.24, 2.08, 0.1).paint("iceBlue")
    m.box(0.2, 0.6, 0.2).tilt(z=-50).at(0.46, 1.34, 0.12).paint("iceSheet")
    m.cylinder(0.22, 0.3, 7).at(0, 1.5, 0.22).paint("lantern").use("flame")
    m.cone(0.12, 0.3, 5).at(0, 1.8, 0.22).paint("sparkWhite").use("flame")
    m.light(0, 1.9, 0.4)
    for i, colour in enumerate(("feltRed", "bootStitch", "tentOrange", "feltBlue")):
        a = math.radians(-60 + i * 40)
        m.cylinder(0.07, 0.24, 6).at(math.sin(a) * 0.95, 0.4, math.cos(a) * 0.9).paint(colour)


@boot("shoe-tree")
def shoe_tree(m, v):
    """The signpost of the town: a post with a worn shoe nailed on for every way one can go."""
    m.cylinder(0.12, 2.9, 7).paint("post")
    snow_on(m, 0, 2.86, 0, 0.36, 0.36, 0.14)
    for y, turn, colour in ((2.4, 20, "feltRed"), (1.9, -120, "bootLeatherLight"), (1.4, 80, "feltBlue")):
        with m.group() as shoe:
            m.loft([[(0, 0, -0.14), (0.9, 0, -0.12), (0.9, 0, 0.12), (0, 0, 0.14)], [(0.02, 0.2, -0.12), (0.82, 0.13, -0.09), (0.82, 0.13, 0.09), (0.02, 0.2, 0.12)]]).paint(colour)
            m.box(0.3, 0.3, 0.26).at(0.14, 0.14, 0).paint(colour)
            m.box(0.34, 0.08, 0.3).at(0.14, 0.42, 0).paint("furPale")
        shoe.turn(turn).at(0, y, 0)
    m.cylinder(0.4, 0.2, 8, top=0.2).paint("snow")


@boot("fish-rack-high")
def fish_rack_high(m, v):
    """Cod drying in the wind, as high as the dogs cannot jump."""
    for x in (-1.6, 1.6):
        for z in (-1, 1):
            m.box(0.12, 2.7, 0.12).tilt(x=z * -20).at(x, 0, z * 0.9).paint("trunk")
    for y, z in ((2.3, 0), (1.6, 0.36), (1.6, -0.36)):
        m.box(3.7, 0.1, 0.1).at(0, y, z).paint("post")
        for i in range(7):
            x = -1.4 + i * 0.46
            m.loft([[(x, y - 0.68, z)] * 4, [(x - 0.12, y - 0.4, z - 0.04), (x + 0.12, y - 0.4, z - 0.04), (x + 0.12, y - 0.4, z + 0.04), (x - 0.12, y - 0.4, z + 0.04)], [(x - 0.04, y, z - 0.03), (x + 0.04, y, z - 0.03), (x + 0.04, y, z + 0.03), (x - 0.04, y, z + 0.03)]]).paint(("fishSilver", "ivoryShade", "ice")[(i + round(z)) % 3])


@boot("ice-seat", 3)
def ice_seat(m, v):
    """A hole in the sea ice with a box beside it, a short rod in a notch, and in one case a very patient dog."""
    m.cylinder(0.55, 0.05, 10).paint("iceBlue")
    m.cylinder(0.42, 0.06, 10).paint("iceBlack")
    m.box(0.7, 0.44, 0.5).at(-0.2, 0, -1.0).paint(("tentOrange", "feltBlue", "crate")[v])
    m.box(0.76, 0.08, 0.56).at(-0.2, 0.44, -1.0).paint("furPale")
    m.cylinder(0.04, 1.1, 5).tilt(x=60).at(0.2, 0.26, -0.7).paint("woodPale")
    m.box(0.07, 0.4, 0.07).at(0.2, 0, -0.5).paint("post")
    if v == 1:
        # Asleep, in fact.
        m.ball(0.32).scale(1.5, 0.8, 1).at(1.0, 0, -0.5).paint("fishSilver")
        m.ball(0.2).at(1.42, 0.08, -0.3).paint("snow")
        m.cone(0.07, 0.16, 4).at(1.36, 0.4, -0.38).paint("fishSilver")
        m.cone(0.07, 0.16, 4).at(1.52, 0.4, -0.3).paint("fishSilver")
        m.box(0.3, 0.12, 0.12).turn(40).at(0.6, 0.06, -0.2).paint("snow")
    if v == 2:
        m.cylinder(0.16, 0.34, 7).at(0.8, 0, -0.9).paint("iron")
        m.box(0.24, 0.1, 0.4).at(0.72, 0, -0.3).paint("fishSilver")


@boot("mouse-boot")
def mouse_boot(m, v):
    """The smallest boot there is, set down with care beside the largest. It has a window."""
    m.loft([[(-0.16, 0, -0.2), (0.16, 0, -0.2), (0.17, 0, 0.42), (-0.17, 0, 0.42)], [(-0.15, 0.22, -0.2), (0.15, 0.22, -0.2), (0.13, 0.2, 0.36), (-0.13, 0.2, 0.36)]]).paint("bootLeatherLight")
    m.loft([[(-0.15, 0.2, -0.22), (0.15, 0.2, -0.22), (0.15, 0.2, 0.12), (-0.15, 0.2, 0.12)], [(-0.18, 0.62, -0.26), (0.18, 0.62, -0.26), (0.18, 0.62, 0.14), (-0.18, 0.62, 0.14)]]).paint("bootLeather")
    m.box(0.44, 0.12, 0.48).at(0, 0.6, -0.06).paint("furPale")
    m.box(0.1, 0.1, 0.04).at(0, 0.36, 0.13).paint("windowLit").use("window")
    m.box(0.4, 0.05, 0.7).at(0, 0, 0.1).paint("bootLeatherDark")


@boot("heel-door", sits="wall")
def heel_door(m, v):
    """The cobbler's: an arched door in the leather, under a sign in the shape of what one comes for."""
    m.box(2.6, 1.75, 0.16).at(0, 0, 0).paint("bootLeatherLight")
    m.box(1.3, 1.5, 0.12).at(0, 0, 0.1).paint("bootStitch")
    m.box(1.06, 1.42, 0.1).at(0, 0, 0.18).paint("feltRed")
    for y in (0.3, 0.86):
        m.box(0.8, 0.09, 0.05).at(0, y, 0.27).paint("iron")
    m.ball(0.07).at(0.38, 0.66, 0.3).paint("brass")
    for x in (-1.02, 1.02):
        m.box(0.34, 0.4, 0.08).at(x, 0.76, 0.1).paint("windowLit").use("window")
        m.box(0.42, 0.08, 0.14).at(x, 0.7, 0.14).paint("plankDark")
    m.box(2.8, 0.14, 0.9).at(0, 1.72, 0.36).paint("bootLeatherDark")
    m.box(2.7, 0.14, 0.8).bevel(0.05).at(0, 1.84, 0.34).paint("snow")
    m.box(0.06, 0.06, 0.8).at(1.5, 1.6, 0.4).paint("iron")
    m.loft([[(1.34, 0.98, 0.7), (1.66, 0.98, 0.7), (1.66, 0.98, 0.8), (1.34, 0.98, 0.8)], [(1.34, 1.5, 0.7), (1.56, 1.5, 0.7), (1.56, 1.5, 0.8), (1.34, 1.5, 0.8)]]).paint("brass")
    m.box(1.4, 0.12, 0.6).at(0, 0, 0.5).paint("plank")
    m.light(0, 1.4, 0.8)


@boot("oil-vat")
def oil_vat(m, v):
    """Oil for every lamp on the way up. It smells of fish and of home."""
    m.lathe([(0.8, 0), (0.95, 0.5), (0.95, 1.0), (0.8, 1.06)], 10).paint("iron")
    m.cylinder(0.78, 0.04, 10).at(0, 1.04, 0).paint("clothMustard")
    m.box(0.1, 0.9, 0.1).tilt(z=26).at(0.4, 0.9, 0).paint("woodPale")
    for i in range(3):
        m.lathe([(0.17, 0), (0.2, 0.3), (0.08, 0.42)], 7).at(-1.2 + i * 0.36, 0, 0.7 + 0.1 * (i % 2)).paint(("brass", "poolMint", "brass")[i])
    m.box(0.7, 0.06, 0.3).at(0, 0, 1.0).paint("plankDark")


@boot("skate-rack")
def skate_rack(m, v):
    """Skates to borrow, in pairs that were once pairs."""
    for x in (-0.9, 0.9):
        m.box(0.12, 1.2, 0.12).at(x, 0, 0).paint("trunk")
    m.box(2.0, 0.1, 0.12).at(0, 1.1, 0).paint("post")
    for i in range(4):
        x = -0.66 + i * 0.44
        m.box(0.16, 0.24, 0.3).at(x, 0.7, 0.12).paint(("feltRed", "bootLeather", "feltBlue", "feltRed")[i])
        m.box(0.06, 0.06, 0.4).at(x, 0.6, 0.14).paint("fishSilver")
        m.box(0.05, 0.2, 0.05).at(x, 0.92, 0.08).paint("rope")
    m.cylinder(0.4, 0.1, 8, top=0.3).at(-0.9, 0, 0).paint("snow")


@boot("sledge-dog", 3)
def sledge_dog(m, v):
    """The dogs of the town. One is sitting, one is asleep with its nose under its tail, and one has seen you."""
    coat, pale = (("rockDark", "snow"), ("furPale", "snow"), ("bootLeather", "furPale"))[v]
    if v == 1:
        m.ball(0.36).scale(1.3, 0.7, 1.1).paint(coat)
        m.ball(0.2).at(0.34, 0.1, 0.26).paint(coat)
        m.ball(0.2).scale(1.6, 0.8, 0.8).turn(-30).at(0.2, 0.02, 0.42).paint(pale)
        for x in (0.26, 0.44):
            m.cone(0.07, 0.15, 4).at(x, 0.42, 0.2).paint(coat)
        return
    high = 0.16 if v == 0 else 0.4
    m.ball(0.27).scale(0.86, 1, 1.3).tilt(x=-38 if v == 0 else 0).at(0, high, -0.12).paint(coat)
    m.ball(0.2).scale(0.8, 0.9, 0.6).at(0, high + 0.1, 0.16).paint(pale)
    for x in (-0.13, 0.13):
        m.box(0.1, high + 0.26, 0.1).at(x, 0, 0.2).paint(pale)
        m.box(0.1, high + 0.2, 0.12).at(x, 0, -0.32).paint(coat)
        m.cone(0.07, 0.17, 4).at(x * 0.75, high + 0.74, 0.22).paint(coat)
    m.ball(0.19).at(0, high + 0.42, 0.26).paint(coat)
    m.box(0.16, 0.13, 0.2).at(0, high + 0.48, 0.44).paint(pale)
    m.box(0.06, 0.06, 0.05).at(0, high + 0.56, 0.55).paint("eye")
    m.box(0.36, 0.07, 0.3).at(0, high + 0.36, 0.18).paint("feltRed")
    m.ball(0.14).scale(0.7, 1.6, 0.8).tilt(x=-30).at(0, high + 0.2, -0.5).paint(pale)


@boot("mitten-line")
def mitten_line(m, v):
    """Washing day: eleven mittens, and everybody's guess whose the twelfth is."""
    for x in (-2.0, 2.0):
        m.cylinder(0.08, 2.1, 6).tilt(z=-x * 2).at(x, 0, 0).paint("post")
        m.cylinder(0.3, 0.16, 7, top=0.16).at(x, 0, 0).paint("snow")
    m.box(4.0, 0.06, 0.06).at(0, 1.96, 0).paint("rope")
    colours = ("feltRed", "feltBlue", "tentOrange", "furPale", "hallMoss")
    for i in range(6):
        for k in range(2):
            if i == 4 and k:
                continue
            x = -1.6 + i * 0.62 + k * 0.24
            m.box(0.19, 0.34, 0.07).at(x, 1.58, 0).paint(colours[i % 5]).use("leaves")
            m.box(0.09, 0.14, 0.07).at(x + 0.12, 1.68, 0).paint(colours[i % 5]).use("leaves")
            m.box(0.21, 0.08, 0.09).at(x, 1.88, 0).paint("furPale").use("leaves")


@boot("snow-fort")
def snow_fort(m, v):
    """The children's castle. It has a flag, a gate, and a rule about grown-ups."""
    for i in range(9):
        a = math.radians(-150 + i * 37)
        if i in (4,):
            continue
        with m.group() as part:
            m.box(1.15, 0.9, 0.5).paint("snow")
            for x in (-0.36, 0.06, 0.42):
                m.box(0.26, 0.24, 0.4).at(x, 0.88, 0).paint("snowShade" if x > 0.3 else "snow")
        part.turn(math.degrees(a)).at(1.9 * math.sin(a), 0, 1.7 * math.cos(a))
    m.cylinder(0.05, 2.0, 5).at(0, 0, -1.6).paint("woodPale")
    m.box(0.7, 0.42, 0.05).at(0.36, 1.5, -1.6).paint("feltBlue").use("leaves")
    for x, z in ((0.5, 0.4), (0.7, 0.3), (0.58, 0.5)):
        m.ball(0.13).at(x, 0, z).paint("snow")
    m.ball(0.13).at(0.6, 0.2, 0.4).paint("snow")


@boot("dog-house", 2)
def dog_house(m, v):
    m.box(1.0, 0.75, 1.1).paint(("feltRed", "crate")[v])
    m.prism(1.3, 0.55, 1.4).at(0, 0.74, 0).paint("plankDark")
    m.prism(1.2, 0.52, 1.3).at(0, 0.86, 0).paint("snow")
    m.box(0.5, 0.52, 0.05).at(0, 0, 0.55).paint("post")
    m.box(0.6, 0.12, 0.05).at(0, 0.6, 0.56).paint("bootStitch")
    m.box(0.3, 0.1, 0.3).at(0.7, 0, 0.6).paint("fishBlue")
