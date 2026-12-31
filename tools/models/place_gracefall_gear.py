"""
What Gracefall gives (task 5.140): its four rods, a wreath and a wig, a hod and a train, and three
things for a house that has been asked to a ball.
"""

import math

from character import back, hat, straps
from furniture import dyed, piece
from rods import TIP, around, bent, grip, length, plate, reel, ring_on, rod, shaft, stick
from wear_more import tint, trim

GOLD = "crownGoldLight"


def fish(m, z, y, long, colour, belly, eye, x=0.0, thick=0.09, face=1):
    """A flat fish seen from the side, with its nose at z + face * long / 2."""
    f, half = face, long / 2
    plate(m, [(z + f * half, y), (z + f * half * 0.4, y + long * 0.27), (z - f * half * 0.3, y + long * 0.23), (z - f * half * 0.62, y), (z - f * half * 0.3, y - long * 0.22), (z + f * half * 0.4, y - long * 0.25)], colour, thick, x)
    plate(m, [(z - f * half * 0.5, y), (z - f * half, y + long * 0.24), (z - f * half * 0.85, y), (z - f * half, y - long * 0.24)], belly, thick * 0.6, x)
    plate(m, [(z + f * half * 0.2, y + long * 0.24), (z - f * half * 0.1, y + long * 0.4), (z - f * half * 0.24, y + long * 0.22)], belly, thick * 0.5, x)
    m.box(thick + 0.03, long * 0.1, long * 0.1).at(x, y + long * 0.03, z + f * half * 0.52).paint(eye)


@rod("cornerstone-rod")
def cornerstone_rod(m, v):
    """
    A pier of bricks, each with a number in chalk, that stands on nothing at all; ahead of it hangs
    the stone that ought to be under it, dressed white, with a year cut in and a rope round it.
    """
    z = 0.1
    for i in range(6):
        long, r = 0.15, 0.11 - i * 0.009
        for s in (-1, 1):
            m.box(r * 0.95, r * 1.7, long - 0.012).at(s * r * 0.5, -r * 0.85, z + long / 2).paint(("foundryBrick", "rustStone", "foundryBrickDark")[(i * 2 + (s > 0)) % 3])
        m.box(r * 2.02, 0.05, 0.05).at(0, -0.02 + (0.03 if i % 2 else -0.03), z + 0.08).paint("dustWhite")
        m.box(r * 1.8, r * 1.5, 0.014).at(0, -r * 0.75, z + long - 0.006).paint("dustShade")
        z += long
    length(m, 0.034, 0.022, z - 0.03, TIP, "boxWoodDark", 6)
    ring_on(m, 1.04, "iron", 0.06, 0.05)
    # The stone on its rope.
    c = 1.2
    for s in (-1, 1):
        stick(m, (c, 0.02), (c + s * 0.1, -0.14), "rope", 0.018, None, 4)
    m.box(0.3, 0.26, 0.4).at(0, -0.42, c).paint("marbleLight")
    m.box(0.34, 0.06, 0.44).at(0, -0.2, c).paint("marble")
    m.box(0.34, 0.06, 0.44).at(0, -0.46, c).paint("marbleShade")
    for i in range(4):
        m.box(0.32, 0.08, 0.03).at(0, -0.34, c - 0.1 + i * 0.066).paint("crownGoldDark")
    m.box(0.32, 0.34, 0.04).at(0, -0.48, c + 0.15).paint("rope")
    m.box(0.32, 0.34, 0.04).at(0, -0.48, c - 0.15).paint("rope")
    grip(m, "bootLeather", 0.07)
    reel(m, "iron", "foundryBrick", 0.11, 0.22, -0.18)


@rod("pretender-rod")
def pretender_rod(m, v):
    """
    A gilded picture frame on a stick, and through it, half in and half out, swims a pale fish; under
    it hangs the same frame again in black, and out of that one looks somebody who would like to be it.
    """
    shaft(m, 0.05, 0.02, ["inkIndigo", "wineFadedDark", "crownGoldDark"])

    def frame(z, y, wide, high, colour, light, canvas):
        for s in (-1, 1):
            m.box(0.1, 0.07, wide + 0.07).at(0, y + s * high / 2 - 0.035, z).paint(colour)
            m.box(0.1, high, 0.07).at(0, y - high / 2, z + s * wide / 2).paint(colour)
            for t in (-1, 1):
                m.box(0.13, 0.1, 0.1).at(0, y + t * high / 2 - 0.05, z + s * wide / 2).paint(light)
        plate(m, [(z - wide / 2, y - high / 2), (z + wide / 2, y - high / 2), (z + wide / 2, y + high / 2), (z - wide / 2, y + high / 2)], canvas, 0.02)

    frame(0.86, 0.25, 0.46, 0.34, "crownGold", GOLD, "moonlight")
    fish(m, 1.0, 0.25, 0.36, "moonWhite", "crownGoldPale", "eye")
    frame(0.86, -0.24, 0.42, 0.3, "iron", "inkIndigo", "voidBlack")
    fish(m, 0.96, -0.24, 0.32, "inkIndigo", "finViolet", "sparkWhite")
    for z in (0.45, 1.3):
        ring_on(m, z, "crownGold", 0.062 if z < 1 else 0.044, 0.05)
    grip(m, "wineFaded", 0.064)
    ring_on(m, 0.12, GOLD, 0.08, 0.04)
    reel(m, "crownGoldDark", "moonWhite", 0.1, 0.25, -0.15)


@rod("shall-we-rod")
def shall_we_rod(m, v):
    """
    A candle holder with two arms that bend towards each other, a light on each, and between them two
    fish, one rose and one gold, that go round one another as two do who have the floor to themselves.
    """
    shaft(m, 0.05, 0.02, ["ivoryLight", "ivoryLight", "crownGoldLight"])
    for z in (0.42, 0.62):
        ring_on(m, z, "crownGold", 0.066, 0.045)
    for s in (-1, 1):
        bent(m, [(0.62, 0.02), (0.76, s * 0.2), (1.0, s * 0.25), (1.24, s * 0.22), (1.32, s * 0.15)], "crownGold", 0.034, 0.024, 4)
    for z, y in ((1.0, 0.25), (1.3, 0.17)):
        m.box(0.12, 0.03, 0.12).at(0, y + 0.02, z).paint(GOLD)
        m.cylinder(0.036, 0.1, 5).at(0, y + 0.05, z).paint("ivoryWarm")
        m.cone(0.036, 0.095, 5).at(0, y + 0.15, z).paint("lampYellow").use("lamp")
    # Beads that hang from the lower arm.
    for z, y in ((0.88, -0.22), (1.1, -0.24)):
        m.box(0.03, 0.07, 0.03).at(0, y - 0.05, z).paint("sparkAqua")
        m.box(0.05, 0.06, 0.05).at(0, y - 0.11, z).paint("sparkWhite").use("glow")
    fish(m, 0.98, 0.11, 0.27, "blossom", "blossomLight", "eye", 0.05, 0.08)
    fish(m, 1.02, -0.11, 0.27, "sunGold", "crownGoldPale", "eye", -0.05, 0.08, -1)
    grip(m, "wineFaded", 0.062)
    ring_on(m, 0.12, GOLD, 0.08, 0.04)
    reel(m, "crownGold", "blossomLight", 0.1, 0.25, -0.15)


@rod("fine-point-rod")
def fine_point_rod(m, v):
    """
    The showpiece: a duelling foil as long as a rod. A cup of gold like an open rose round the hand,
    a bow of gold over the knuckles, a blade of blue steel with light along its edge, a tassel, and a star at its point.
    """
    # The blade: a flat diamond that narrows, with a bright line in it.
    for z0, z1, w0, w1, colour in ((0.42, 0.8, 0.062, 0.052, "fishSilver"), (0.8, 1.2, 0.052, 0.038, "fishBlue"), (1.2, TIP, 0.038, 0.016, "fishSilver")):
        m.loft([[(0, w, z), (w * 0.55, 0, z), (0, -w, z), (-w * 0.55, 0, z)] for z, w in ((z0, w0), (z1, w1))]).paint(colour)
    for s in (-1, 1):
        stick(m, (0.46, 0), (1.5, 0), "sparkWhite", 0.012, 0.006, 3, s * 0.034, s * 0.012).use("glow")
    # The cup: petals of gold, one row within the other.
    for ring, (r, z, count, colour) in enumerate(((0.29, 0.42, 7, "crownGold"), (0.19, 0.47, 4, GOLD))):
        for i in range(count):
            a = math.tau * (i + ring * 0.5) / count
            wide = math.tau * r / count * 0.72
            with m.group() as petal:
                m.loft([
                    [(-wide * 0.35, 0.02, 0), (wide * 0.35, 0.02, 0), (wide * 0.35, 0.02, 0.03), (-wide * 0.35, 0.02, 0.03)],
                    [(-wide, r * 0.75, -0.05), (wide, r * 0.75, -0.05), (wide, r * 0.75, -0.02), (-wide, r * 0.75, -0.02)],
                    [(-wide * 0.5, r, -0.14), (wide * 0.5, r, -0.14), (wide * 0.5, r, -0.11), (-wide * 0.5, r, -0.11)],
                ]).paint(colour)
            petal.tilt(z=math.degrees(a)).at(0, 0, z)
    ring_on(m, 0.5, "crownGoldPale", 0.1, 0.05, 5)
    # The bow over the hand, and the pommel.
    bent(m, [(0.42, -0.24), (0.26, -0.31), (0.06, -0.27), (-0.06, -0.1)], "crownGold", 0.03, 0.022, 4)
    m.ball(0.075).at(0, -0.075, -0.08).paint(GOLD)
    m.ball(0.045).at(0, -0.045, -0.16).paint("roseDeep").use("glow")
    grip(m, "inkIndigo", 0.06)
    for z in (0.12, 0.26):
        ring_on(m, z, "crownGoldPale", 0.066, 0.018, 5)
    # A sash of rose silk that flies from the cup.
    plate(m, [(0.5, -0.1), (0.62, -0.14), (0.78, -0.32), (0.94, -0.36), (0.88, -0.45), (0.7, -0.42), (0.54, -0.24)], "roseDeep", 0.035, 0.05)
    plate(m, [(0.52, -0.1), (0.58, -0.16), (0.64, -0.36), (0.76, -0.48), (0.62, -0.48), (0.52, -0.36)], "wineFaded", 0.035, -0.04)
    # A star at its point.
    for i in range(4):
        a = math.radians(45 + i * 90)
        plate(m, [(TIP - 0.092, 0.0), (TIP - 0.092 + math.cos(a + 0.4) * 0.04, math.sin(a + 0.4) * 0.04), (TIP - 0.092 + math.cos(a) * 0.13, math.sin(a) * 0.13), (TIP - 0.092 + math.cos(a - 0.4) * 0.04, math.sin(a - 0.4) * 0.04)], "sparkWhite", 0.03).use("glow")
    ring_on(m, 1.14, GOLD, 0.056, 0.05)
    reel(m, "crownGold", "sparkWhite", 0.105, 0.3, -0.2)


@hat("ivywreath")
def ivy_wreath(m, v):
    """Ivy, wound round twice as the Listeners wear it, with three small white roses that have come of themselves."""
    for ring, (y, r, count) in enumerate(((0.37, 0.29, 13), (0.44, 0.27, 11))):
        for i in range(count):
            a = math.tau * (i + ring * 0.5) / count
            leaf = m.box(0.13, 0.04, 0.11).tilt(x=28 if i % 2 else -18).turn(math.degrees(a)).at(math.sin(a) * r, y + (i % 3) * 0.015, math.cos(a) * r - 0.01)
            tint(leaf, "ruinMoss") if (i + ring) % 2 else trim(leaf, "ruinMossTop")
    for a, y in ((0.5, 0.45), (0.95, 0.42), (-0.7, 0.44)):
        m.ball(0.055).at(math.sin(a) * 0.3, y - 0.02, math.cos(a) * 0.3).paint("blossomLight")
        m.ball(0.028).at(math.sin(a) * 0.335, y + 0.01, math.cos(a) * 0.335).paint("sunGold")
    # One end that has come loose, down behind the ear.
    for i in range(4):
        tint(m.box(0.09, 0.03, 0.07).tilt(z=50 - i * 20).at(-0.29, 0.28 - i * 0.09, -0.08 - i * 0.015), "ruinMoss")


@hat("powderwig")
def powder_wig(m, v):
    """A powdered wig that was in fashion at the last ball: three rolls at each side, a tower of curls, and a small ship on it that has lost its way."""
    tint(m.lathe([(0.29, 0), (0.33, 0.14), (0.3, 0.34), (0.2, 0.48), (0, 0.52)], 9).at(0, 0.31, -0.05), "ivoryLight")
    tint(m.box(0.5, 0.36, 0.13).at(0, 0.06, -0.24), "ivoryLight")
    for s in (-1, 1):
        for y in (0.08, 0.2, 0.32):
            tint(m.cylinder(0.068, 0.26, 7).tilt(x=90).at(s * 0.3, y, -0.16), "ivoryLight")
            m.cylinder(0.03, 0.27, 6).tilt(x=90).at(s * 0.3, y, -0.16).paint("ivoryShade")
        trim(m.box(0.17, 0.1, 0.06).tilt(z=s * 24).at(s * 0.1, 0.03, -0.33), "wineFaded")
    # Curls over the brow, rolled tight.
    for i in range(5):
        a = math.radians(-56 + i * 28)
        tint(m.cylinder(0.055, 0.13, 6).tilt(z=90).turn(math.degrees(a)).at(math.sin(a) * 0.32 + math.cos(a) * 0.065, 0.4, math.cos(a) * 0.32 - 0.05 - math.sin(a) * 0.065), "ivoryLight")
        m.cylinder(0.035, 0.14, 5).tilt(z=90).turn(math.degrees(a)).at(math.sin(a) * 0.335 + math.cos(a) * 0.07, 0.4, math.cos(a) * 0.335 - 0.05 - math.sin(a) * 0.07).paint("ivoryShade")
    # The ship.
    m.loft([[(-0.14, 0.05, 0), (0, 0.05, 0.05), (0.16, 0.06, 0), (0, 0.05, -0.05)], [(-0.09, -0.02, 0), (0, -0.02, 0.03), (0.1, -0.02, 0), (0, -0.02, -0.03)]]).at(0, 0.84, -0.05).paint("boxWoodDark")
    m.box(0.02, 0.22, 0.02).at(0, 0.88, -0.05).paint("boxWood")
    trim(m.loft([[(0.01, 0.0, z), (0.12, 0.02, z), (0.01, 0.18, z)] for z in (-0.06, -0.04)]).at(0, 0.91, 0), "wineFaded")


@back("brickhod")
def brick_hod(m, v):
    """A bricklayer's hod on the shoulders, with four bricks in it, a trowel, and a rose that has started already."""
    for s in (-1, 1):
        tint(m.box(0.06, 0.52, 0.26).at(s * 0.25, 0.0, -0.32), "boxWood")
    tint(m.box(0.52, 0.06, 0.28).at(0, -0.02, -0.32), "boxWood")
    tint(m.box(0.5, 0.42, 0.05).at(0, 0.02, -0.2), "boxWoodDark")
    for i, (x, y, colour) in enumerate(((-0.11, 0.05, "foundryBrick"), (0.12, 0.05, "rustStone"), (-0.1, 0.19, "foundryBrickDark"), (0.12, 0.19, "foundryBrick"), (0.0, 0.33, "rustStone"))):
        m.box(0.21, 0.13, 0.2).at(x, y, -0.33).tilt(z=(i % 3 - 1) * 3).paint(colour)
        m.box(0.07, 0.06, 0.02).at(x, y + 0.035, -0.435).paint("dustWhite")
    trim(m.box(0.56, 0.05, 0.3).at(0, 0.24, -0.32), "iron")
    m.box(0.04, 0.2, 0.04).at(0.17, 0.44, -0.3).tilt(z=-16).paint("boxWoodDark")
    for x, y in ((-0.2, 0.5), (-0.27, 0.36), (-0.12, 0.46)):
        m.box(0.11, 0.04, 0.09).at(x, y, -0.36).tilt(z=20).paint("leaves")
    m.ball(0.06).at(-0.18, 0.5, -0.4).paint("blossom")
    straps(m)


@back("balltrain")
def ball_train(m, v):
    """A great bow of faded silk, and the train of a gown that falls from it to the heels, with a hem of gold."""
    for s in (-1, 1):
        tint(m.loft([
            [(0, 0.3, -0.2), (0, 0.18, -0.2), (0, 0.18, -0.28), (0, 0.3, -0.28)],
            [(s * 0.26, 0.42, -0.2), (s * 0.28, 0.12, -0.2), (s * 0.28, 0.12, -0.36), (s * 0.26, 0.42, -0.36)],
            [(s * 0.36, 0.36, -0.24), (s * 0.37, 0.18, -0.24), (s * 0.37, 0.18, -0.3), (s * 0.36, 0.36, -0.3)],
        ]), "wineFaded")
    trim(m.box(0.13, 0.17, 0.14).at(0, 0.16, -0.27), "crownGold")
    for i in range(5):
        s = i - 2
        fold = m.loft([
            [(s * 0.07 - 0.045, 0.2, -0.2), (s * 0.07 + 0.045, 0.2, -0.2), (s * 0.07 + 0.045, 0.2, -0.26), (s * 0.07 - 0.045, 0.2, -0.26)],
            [(s * 0.115 - 0.07, -0.28, -0.24), (s * 0.115 + 0.07, -0.28, -0.24), (s * 0.115 + 0.07, -0.28, -0.33 - (i % 2) * 0.03), (s * 0.115 - 0.07, -0.28, -0.33 - (i % 2) * 0.03)],
            [(s * 0.15 - 0.085, -0.68, -0.32), (s * 0.15 + 0.085, -0.68, -0.32), (s * 0.15 + 0.085, -0.68, -0.48 - (i % 2) * 0.04), (s * 0.15 - 0.085, -0.68, -0.48 - (i % 2) * 0.04)],
        ])
        tint(fold, "wineFaded" if i % 2 else "wineFadedPale")
        trim(m.box(0.17, 0.05, 0.2).at(s * 0.15, -0.72, -0.41), "crownGold")
    for x, y in ((-0.16, -0.1), (0.14, -0.3), (-0.05, -0.5)):
        m.ball(0.045).at(x, y, -0.36 - (0.1 - y) * 0.13).paint("blossom")


@piece("small-chandelier")
def small_chandelier(m, v):
    """A chandelier that has come down and stands on its own point, 1.5 m high, with eight candles lit and its glass in its lap."""
    dyed(m.lathe([(0.34, 0), (0.36, 0.06), (0.24, 0.12), (0, 0.12)], 8), "wineFaded")
    m.lathe([(0.05, 0.1), (0.13, 0.24), (0.06, 0.38), (0.04, 0.8), (0.1, 0.9), (0.04, 1.0), (0.04, 1.3), (0.09, 1.36), (0, 1.46)], 7).paint("crownGold")
    for ring, (r, y, count) in enumerate(((0.38, 0.62, 5), (0.22, 1.0, 3))):
        m.lathe([(r - 0.03, y - 0.03), (r + 0.03, y - 0.03), (r + 0.03, y + 0.02), (r - 0.03, y + 0.02)], 12).paint("crownGoldDark")
        for i in range(count):
            a = math.tau * (i + ring * 0.5) / count
            x, z = math.sin(a) * r, math.cos(a) * r
            m.box(0.03, 0.04, r).turn(math.degrees(a)).at(x / 2, y - 0.02, z / 2).paint("crownGold")
            m.box(0.11, 0.04, 0.11).turn(math.degrees(a)).at(x, y + 0.01, z).paint(GOLD)
            m.cylinder(0.032, 0.13, 6).at(x, y + 0.05, z).paint("ivoryWarm")
            m.cone(0.032, 0.09, 6).at(x, y + 0.18, z).paint("lampYellow").use("lamp")
            b = a + math.tau / count / 2
            m.box(0.045, 0.1, 0.045).turn(45).at(math.sin(b) * r, y - 0.15, math.cos(b) * r).paint("sparkAqua" if i % 2 else "sparkWhite").use("glow")


@piece("unfinished-portrait")
def unfinished_portrait(m, v):
    """A gold frame on an easel. On the canvas are a background, a chair and a rose, and in the chair is nobody yet."""
    for s in (-1, 1):
        m.box(0.06, 1.5, 0.06).tilt(z=s * 6, x=-8).at(s * 0.26, 0, 0.14).paint("boxWoodDark")
    m.box(0.06, 1.42, 0.06).tilt(x=16).at(0, 0, -0.3).paint("boxWoodDark")
    dyed(m.box(0.76, 0.06, 0.14).at(0, 0.44, 0.15), "wineFaded")
    with m.group() as picture:
        m.box(0.66, 0.8, 0.04).paint("wineFadedDark")
        m.box(0.56, 0.22, 0.05).at(0, 0.02, 0.002).paint("ruinMoss")
        m.box(0.26, 0.42, 0.05).at(0, 0.14, 0.006).paint("crownGoldDark")
        m.box(0.2, 0.2, 0.05).at(0, 0.32, 0.01).paint("roseDeep")
        m.box(0.28, 0.08, 0.05).at(0, 0.22, 0.012).paint("roseDeep")
        m.box(0.05, 0.12, 0.05).at(0.05, 0.29, 0.016).tilt(z=20).paint("leaves")
        m.box(0.07, 0.07, 0.05).at(0.02, 0.39, 0.018).paint("blossomLight")
        for s in (-1, 1):
            m.box(0.08, 0.9, 0.09).at(s * 0.35, -0.05, 0.01).paint("crownGold")
            m.box(0.78, 0.08, 0.09).at(0, 0.36 + s * 0.42, 0.01).paint(GOLD if s > 0 else "crownGoldDark")
            for t in (0, 1):
                m.box(0.13, 0.13, 0.11).at(s * 0.35, -0.08 + t * 0.85, 0.01).paint("crownGoldPale")
    picture.at(0, 0.54, 0.16).tilt(x=-8)


@piece("rose-urn")
def rose_urn(m, v):
    """An urn of white marble with a crack, and out of it, over it and down it, roses."""
    m.box(0.46, 0.1, 0.46).paint("marbleShade")
    dyed(m.lathe([(0.14, 0.1), (0.1, 0.2), (0.12, 0.26), (0.25, 0.44), (0.28, 0.62), (0.22, 0.7), (0.29, 0.76), (0.29, 0.8), (0, 0.8)], 10), "marbleLight")
    m.box(0.025, 0.2, 0.03).at(0.08, 0.46, 0.245).tilt(z=16).paint("marbleVein")
    m.box(0.025, 0.14, 0.03).at(0.05, 0.4, 0.215).tilt(z=-30).paint("marbleVein")
    for x, y, z, r in ((0, 0.86, 0, 0.24), (-0.17, 0.82, 0.08, 0.17), (0.17, 0.84, 0.05, 0.18), (0.02, 0.8, 0.2, 0.15), (0.22, 0.62, 0.14, 0.11), (0.25, 0.46, 0.15, 0.09)):
        m.ball(r).at(x, y - r * 0.3, z).paint("leaves" if z > 0.06 else "shoreLeafDark")
    for i, (x, y, z) in enumerate(((-0.08, 1.14, 0.14), (0.14, 1.04, 0.2), (-0.24, 0.98, 0.16), (0.02, 0.96, 0.32), (0.29, 0.74, 0.22), (0.28, 0.54, 0.24), (0.06, 1.2, -0.06), (-0.16, 1.1, -0.1))):
        m.ball(0.07).at(x, y, z).paint(("blossom", "blossomLight", "roseDeep")[i % 3])
