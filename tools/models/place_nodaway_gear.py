"""
What Nodaway gives (task 5.144): its four rods, a watchman's nightcap, a hat that fell up and one sheep
for the head, a dream off the line and a duvet for the back, and three things for a house.
"""

import math

from character import back, hat, straps
from furniture import dyed, piece
from kit import model
from overgrown import dice
from place_glasswrack import tube
from rods import TIP, grip, length, plate, reel, ring_on, rod, shaft, stick
from wear_more import tint, trim

BOW = ("coralRed", "emberMid", "sunGold", "dreamTurfDeep", "dreamWater", "canvasBlue", "dreamLilacDeep")
CLOTH = ("dreamRose", "dreamWater", "dreamSeam", "dreamTurf", "dreamLilac", "dreamCloud")


def doll(m, size=1.0):
    """A rag doll that stands on its feet, seen from +z: made of what was over, with one button too many."""
    s = size
    for k in (-1, 1):
        m.cylinder(0.07 * s, 0.3 * s, 6).tilt(z=k * 8).at(k * 0.1 * s, 0, 0).paint(("dreamWater", "dreamTurf")[k > 0])
        tube(m, (k * 0.1 * s, 0.58 * s, 0), (k * 0.42 * s, (0.46 + 0.16 * (k > 0)) * s, 0.02 * s), 0.055 * s, 0.05 * s, ("dreamSeam", "dreamLilac")[k > 0], 6)
        m.ball(0.06 * s).at(k * 0.45 * s, (0.4 + 0.17 * (k > 0)) * s, 0.02 * s).paint("dreamCloud")
    m.lathe([(0.24 * s, 0.24 * s), (0.2 * s, 0.42 * s), (0.13 * s, 0.64 * s)], 8).paint("dreamRoseDeep")
    for i in range(3):
        m.ball(0.03 * s).at(0, (0.32 + 0.1 * i) * s, (0.24 - 0.035 * i) * s).paint("dreamSeamHot")
    m.ball(0.23 * s, 2).at(0, 0.62 * s, 0).paint("dreamCloud")
    for k in (-1, 1):
        m.cylinder(0.05 * s, 0.03 * s, 8).tilt(x=90).at(k * 0.09 * s, 0.87 * s, 0.2 * s).paint(("dreamNight", "canvasBlue")[k > 0])
        m.ball(0.04 * s).at(k * 0.14 * s, 0.78 * s, 0.17 * s).paint("dreamRose")
    for i in range(5):
        m.box(0.02 * s, 0.045 * s, 0.02 * s).at((i - 2) * 0.03 * s, (0.755 + 0.008 * (i - 2) ** 2) * s, 0.215 * s).paint("coralRed")
    for i in range(9):
        a = i / 9 * math.pi * 1.3 - 0.58 * math.pi
        m.box(0.07 * s, 0.2 * s, 0.07 * s).tilt(z=-math.degrees(a)).at(0.2 * s * math.sin(a), (0.86 + 0.18 * math.cos(a)) * s, -0.04 * s).paint(("emberMid", "coralRed")[i % 2])


@rod("loose-ends-rod")
def loose_ends(m, v):
    """A needle as long as a rod with patches wound about it, thread through its eye in two colours, and a small rag doll that holds on tight."""
    shaft(m, 0.056, 0.02, ["dreamCloudShade", "dreamPathPale", "dreamCloudShade"])
    for i in range(7):
        z = 0.24 + i * 0.165
        ring_on(m, z, CLOTH[i % 6], 0.07 - i * 0.004, 0.14, 6)
        for k in range(2):
            a = k / 2 * math.tau + i
            m.box(0.012, 0.012, 0.08).at(0.07 * math.cos(a), 0.07 * math.sin(a), z + 0.05).paint("dreamNight")
    # The eye, and the double thread that runs back from it in bows.
    for i in range(10):
        a, b = i / 10 * math.tau, (i + 1) / 10 * math.tau
        tube(m, (0.075 * math.sin(a), 0, 1.66 + 0.16 * math.cos(a)), (0.075 * math.sin(b), 0, 1.66 + 0.16 * math.cos(b)), 0.022, 0.022, "sparkWhite", 4)
    length(m, 0.022, 0.004, 1.8, TIP, "sparkWhite", 5)
    for s, colour in ((-1, "dreamRoseDeep"), (1, "canvasBlue")):
        last = (0, 0, 1.66)
        for i in range(1, 9):
            now = (s * 0.1 * math.sin(i * 0.9), -0.12 - 0.09 * abs(math.sin(i * 0.8)), 1.66 - i * 0.17)
            tube(m, last, now, 0.014, 0.014, colour, 3)
            last = now
    with m.group() as one:
        doll(m, 0.35)
    one.tilt(x=8).at(0, 0.05, 0.66)
    grip(m, "dreamRoseDeep", 0.064)
    ring_on(m, 0.12, "dreamSeam", 0.074, 0.03)
    reel(m, "dreamPathPale", "dreamRoseDeep", 0.11, 0.2, -0.17)
    for z in (0.14, 0.26):
        m.cylinder(0.02, 0.26, 5).tilt(z=90).at(0.13, -0.17, z).paint("canvasBlue")


@rod("this-way-up-rod")
def this_way_up(m, v):
    """All of it the wrong way round: thick at the tip and thin in the hand, a hat that hangs from it by the brim, a fish on its back, and an arrow that points down."""
    shaft(m, 0.03, 0.05, ["dreamTurfDeep", "dreamCloud", "dreamTurfDeep", "dreamCloud"], pieces=7)
    # A bowler with its crown down.
    with m.group() as hat_:
        m.lathe([(0.25, 0), (0.25, 0.03), (0.15, 0.04)], 12).paint("dreamNight")
        m.lathe([(0.15, 0), (0.155, -0.05), (0.15, -0.08)], 12).paint("coralRed")
        m.lathe([(0.15, -0.08), (0.13, -0.18), (0.05, -0.23), (0, -0.235)], 12).paint("dreamNight")
    hat_.scale(1.35).at(0, -0.1, 0.78)
    stick(m, (0.78, -0.02), (0.78, -0.1), "dreamSeam", 0.016, 0.016, 4)
    # And the fish, with its feet up, if it had any.
    with m.group() as fish:
        m.loft([[(y * 0.5 * s, z * s, x) for y, z in ((0, -0.11), (0.1, 0), (0, 0.11), (-0.1, 0))] for x, s in ((-0.16, 0.3), (0.0, 1.0), (0.12, 0.8), (0.2, 0.1))]).paint("emberMid")
        m.loft([[(x, y, -0.14) for x, y in ((-0.02, 0), (0.02, 0))] + [(0.02, 0.01, -0.14), (-0.02, 0.01, -0.14)], [(-0.02, -0.1, -0.28), (0.02, -0.1, -0.28), (0.02, 0.1, -0.28), (-0.02, 0.1, -0.28)]]).paint("dreamSeam")
        for s in (-1, 1):
            m.ball(0.026).at(s * 0.045, -0.03, 0.12).paint("dreamCloud")
        m.box(0.02, 0.07, 0.12).at(0, -0.15, 0.0).paint("dreamSeam")
    fish.scale(1.15).at(0, 0.25, 1.3)
    stick(m, (1.3, 0.02), (1.3, 0.14), "dreamSeam", 0.014, 0.014, 4)
    # The arrow on its board.
    plate(m, [(0.3, 0.06), (0.62, 0.06), (0.62, 0.34), (0.3, 0.34)], "boxWoodLight", 0.04)
    plate(m, [(0.44, 0.31), (0.48, 0.31), (0.48, 0.19), (0.55, 0.19), (0.46, 0.09), (0.37, 0.19), (0.44, 0.19)], "coralRed", 0.06)
    ring_on(m, 1.46, "dreamSeam", 0.08, 0.05)
    grip(m, "dreamTurfDeep", 0.05)
    ring_on(m, 1.72, "dreamSeam", 0.085, 0.07)
    reel(m, "dreamCloud", "coralRed", 0.11, 0.2, 0.16)


@rod("some-of-each-rod")
def some_of_each(m, v):
    """Seven colours along the shaft in their order, seven ribbons that stand out from it like the quarter of a bow, and a drop of glass at the tip that made them."""
    for i, colour in enumerate(BOW):
        length(m, 0.058 - i * 0.005, 0.053 - i * 0.005, 0.14 + i * 0.235, 0.14 + (i + 1) * 0.235 + 0.01, colour, 7)
        ring_on(m, 0.14 + i * 0.235, "dreamCloud", 0.066 - i * 0.005, 0.02, 7)
    for i, colour in enumerate(BOW):
        r0, r1 = 0.5 - i * 0.045, 0.5 - (i + 1) * 0.045 + 0.004
        for k in range(8):
            a, b = math.pi * k / 8, math.pi * (k + 1) / 8
            plate(m, [(0.98 + r * math.cos(t) * 1.06, 0.03 + r * math.sin(t) * 0.84) for r, t in ((r0, a), (r0, b), (r1, b), (r1, a))], colour, 0.03, 0.0).use("glow")
    for z in (0.48, 1.49):
        for dy, r in ((0.0, 0.1), (0.05, 0.08)):
            for dx in (-0.06, 0.06):
                m.ball(r).at(dx, dy + 0.02, z + dx * 0.6).paint("dreamCloud")
    m.lathe([(0, 0), (0.05, 0.05), (0.06, 0.1), (0.03, 0.17), (0, 0.23)], 7).tilt(x=90).at(0, 0, TIP - 0.23).paint("sparkWhite").use("lamp")
    grip(m, "dreamCloudShade", 0.066)
    for i, colour in enumerate(BOW):
        ring_on(m, -0.13 + i * 0.038, colour, 0.071, 0.014)
    reel(m, "dreamCloud", "dreamSeam", 0.11, 0.2, -0.17)


@rod("heavy-hint-rod", 2)
def heavy_hint(m, v):
    """
    The showpiece. Seams of light run up a shaft of the fallen rock to a claw that holds nothing at all: a hole, black as black,
    with a ring of fire about it, and stones that fall round it and never in. In the second the ring has turned and burns whiter.
    """
    shaft(m, 0.07, 0.04, ["dreamRockDark", "dreamRock", "dreamRockDark", "dreamNight"], z1=1.22, pieces=5)
    for i in range(12):
        a, z = i * 2.4, 0.22 + i * 0.08
        m.rock(0.05 - 0.002 * i, 0.2, 1).at(0.05 * math.cos(a), 0.05 * math.sin(a) - 0.03, z).paint(("dreamRock", "dreamRockLight", "dreamRockDark")[i % 3])
    for s in (0, math.pi):
        last = None
        for i in range(12):
            a, z = s + i * 0.62, 0.18 + i * 0.095
            r = 0.082 - i * 0.002
            now = (r * math.cos(a), r * math.sin(a), z)
            if last:
                tube(m, last, now, 0.014, 0.014, "dreamSeamHot" if v else "dreamSeam", 4, "flame")
            last = now
    c, big = 1.56, 0.3
    # The claw: three horns of rock that bend about it.
    for k in range(3):
        a = k / 3 * math.tau + math.pi / 2
        spots = [(0.03, 1.16), (0.22, 1.26), (0.31, 1.42), (0.28, 1.58)]
        for (r0, z0), (r1, z1), thick in zip(spots, spots[1:], (0.05, 0.04, 0.03)):
            tube(m, (r0 * math.cos(a), r0 * math.sin(a), z0), (r1 * math.cos(a), r1 * math.sin(a), z1), thick, thick * 0.66, "dreamRockDark", 5)
    m.ball(0.15, 2).at(0, -0.15, c).paint("nightDeep")
    lean = 0.42 if v == 0 else -0.42
    spot = lambda a, r: (r * math.cos(a), r * math.sin(a) * 0.9, c + r * math.cos(a) * lean)
    for r, thick, colour in ((0.2, 0.024, "sparkWhite" if v else "dreamSeamHot"), (0.245, 0.018, "dreamSeam"), (big, 0.012, "dreamRoseDeep")):
        for k in range(14):
            tube(m, spot(k / 14 * math.tau, r), spot((k + 1) / 14 * math.tau, r), thick, thick, colour, 4, "lamp" if r < 0.22 else "glow")
    for k in range(6):
        a = k / 6 * math.tau + 0.5 * v
        x, y, z = spot(a, big + 0.06 * (k % 2))
        m.rock(0.035 + 0.012 * (k % 3), 0.2, 1).at(x, y - 0.03, z).paint(("dreamRockLight", "dreamRock")[k % 2])
    length(m, 0.012, 0.004, c + 0.16, TIP, "dreamSeamHot", 4)
    grip(m, "dreamNight", 0.068)
    for z in (-0.05, 0.05, 0.13):
        ring_on(m, z, "dreamSeam", 0.076, 0.02)
    reel(m, "dreamSeam", "dreamRockDark", 0.118, 0.2, -0.19)


@hat("tuckedcap")
def tucked_cap(m, v):
    """The cap of whoever looks after a sleeper: blue with stars, a band of wool, and its long end hanging to one side with a bell that makes no sound."""
    tint(m.lathe([(0.32, 0.36), (0.33, 0.46), (0.26, 0.6), (0.17, 0.7)], 12), "dreamNight")
    trim(m.lathe([(0.33, 0.33), (0.38, 0.38), (0.33, 0.44)], 12), "dreamCloud")
    spots = [(0, 0.64, 0), (0.2, 0.7, -0.05), (0.38, 0.56, -0.08), (0.46, 0.34, -0.08)]
    for i, (a, b) in enumerate(zip(spots, spots[1:])):
        tint(tube(m, a, b, 0.17 - i * 0.045, 0.125 - i * 0.045, "dreamNight", 8), "dreamNight")
    m.ball(0.085).at(0.47, 0.2, -0.08).paint("dreamSeam").use("glow")
    for i in range(9):
        a = i / 9 * math.tau
        y = 0.5 + 0.1 * (i % 2)
        r = 0.325 if y < 0.55 else 0.265
        m.ball(0.024, 0).at(r * math.sin(a), y, r * math.cos(a)).paint("dreamSeamHot").use("glow")


@hat("wrongwayhat")
def wrong_way_hat(m, v):
    """A top hat that fell up: it stands on its crown on somebody's head, with the brim at the top, and a small fish looks over it."""
    tint(m.lathe([(0.24, 0.42), (0.25, 0.5), (0.27, 0.92)], 12), "dreamRockDark")
    trim(m.lathe([(0.274, 0.8), (0.284, 0.82), (0.284, 0.9), (0.278, 0.92)], 12), "coralRed")
    tint(m.lathe([(0.27, 0.92), (0.46, 0.93), (0.48, 0.97), (0.25, 0.97)], 14), "dreamRockDark")
    m.cylinder(0.25, 0.02, 12).at(0, 0.95, 0).paint("dreamWater").use("glow")
    m.ball(0.12).scale(0.7, 1, 1).at(0.02, 0.92, 0.04).paint("emberMid")
    for s in (-1, 1):
        m.ball(0.03).at(0.02 + s * 0.06, 1.05, 0.12).paint("dreamCloud")
    for s in (-1, 1):
        tube(m, (s * 0.24, 0.46, 0), (s * 0.24, 0.06, 0.06), 0.014, 0.014, "coralRed", 4)


@hat("lastsheep")
def last_sheep(m, v):
    """Number forty-one, whom nobody has ever got to. She has lain down on the first thing that was warm."""
    for i in range(14):
        a, k = i * 2.4, dice(i, 4)
        r = 0.09 * math.sqrt(i)
        tint(m.ball(0.14 + 0.03 * k).at(r * math.sin(a), 0.4 + 0.09 * (1 - r / 0.33), r * math.cos(a) * 1.15 - 0.03), "dreamCloud")
    m.box(0.17, 0.16, 0.2).at(0, 0.5, 0.36).paint("dreamRockDark")
    for s in (-1, 1):
        m.box(0.12, 0.05, 0.07).tilt(z=s * -18).at(s * 0.16, 0.62, 0.3).paint("dreamRockDark")
        m.box(0.05, 0.016, 0.02).at(s * 0.045, 0.59, 0.465).paint("dreamCloud")
        m.box(0.07, 0.07, 0.12).at(s * 0.2, 0.37, 0.28).paint("dreamRockDark")
    tint(m.ball(0.08).at(0, 0.62, 0.3), "dreamCloud")
    trim(m.box(0.1, 0.07, 0.02).at(0, 0.42, 0.47), "dreamSeam")


@back("peggeddream")
def pegged_dream(m, v):
    """One off the line in the Airing Cupboard, with both pegs still on: night blue, a moon, and a stair that goes up another step each time one looks."""
    rows = [(0.34, 0.37, -0.27), (0.05, 0.46, -0.34), (-0.34, 0.53, -0.42), (-0.74, 0.56, -0.5)]
    tint(m.loft([[(-w, y, z), (w, y, z), (w, y, z - 0.04), (-w, y, z - 0.04)] for y, w, z in rows]), "dreamNight")
    for s in (-1, 1):
        trim(m.box(0.06, 0.2, 0.08).at(s * 0.3, 0.28, -0.28), "dreamSeam")
    m.ball(0.14, 2).scale(1, 1, 0.3).at(0.2, 0.0, -0.4).paint("dreamMoon").use("glow")
    for i in range(6):
        m.box(0.17, 0.05, 0.04).at(-0.34 + i * 0.09, -0.64 + i * 0.11, -0.53 + i * 0.022).paint(("dreamCloud", "dreamRose")[i % 2]).use("glow")
    for x, y in ((-0.28, 0.08), (-0.06, 0.18), (0.36, -0.3), (0.14, -0.52)):
        m.ball(0.022, 0).at(x, y, -0.385 - 0.14 * (0.3 - y) * 0.9).paint("dreamSeamHot").use("glow")
    # What drips off it drips up.
    for i, x in enumerate((-0.42, 0.02, 0.44)):
        m.ball(0.03).at(x, -0.82 + 0.05 * i, -0.5).paint("dreamWater").use("glow")
    straps(m)


@back("eiderduvet")
def eider_duvet(m, v):
    """A duvet somebody has got up with: quilted in squares, thick as a cloud, with the corners trailing."""
    for k in range(4):
        y, w, z = 0.2 - k * 0.27, 0.36 + k * 0.07, -0.33 - k * 0.05
        for i in range(3):
            x = (i - 1) * w * 0.68
            tint(m.box(w * 0.64, 0.25, 0.17).at(x, y - 0.12, z), "dreamRose" if (i + k) % 2 else "dreamCloud")
    trim(m.box(0.84, 0.16, 0.24).at(0, 0.24, -0.27), "dreamWater")
    for s in (-1, 1):
        m.ball(0.07).at(s * 0.52, -0.78, -0.5).paint("dreamSeam")
    straps(m)


@piece("landless-puddle")
def landless_puddle(m, v):
    """A round of water that hangs over its saucer and has not come down yet, with one small fish in it who has not noticed."""
    dyed(m.lathe([(0.16, 0), (0.18, 0.04), (0.36, 0.1), (0.4, 0.16), (0.3, 0.12)], 12), "dreamRoseDeep")
    m.lathe([(0, 0.44), (0.2, 0.48), (0.34, 0.6), (0.36, 0.7), (0.28, 0.78), (0, 0.8)], 12).paint("dreamWater").use("glow")
    for x, y, z, r in ((0.05, 0.3, 0.02, 0.05), (-0.12, 0.36, 0.06, 0.035), (0.14, 0.24, -0.04, 0.03)):
        m.ball(r).at(x, y, z).paint("dreamWaterPale").use("glow")
    m.ball(0.09).scale(1.5, 0.8, 0.6).at(0.02, 0.77, 0.06).paint("emberMid")
    m.loft([[(-0.1, 0.84, 0.05), (-0.1, 0.84, 0.07), (-0.1, 0.86, 0.07)], [(-0.24, 0.77, 0.05), (-0.24, 0.93, 0.06), (-0.24, 0.93, 0.07)]]).paint("dreamSeam")
    m.light(0, 0.9, 0)


@piece("door-to-here")
def door_to_here(m, v):
    """A door in its frame, ajar. Behind it is the rest of the room."""
    m.box(1.1, 0.06, 0.44).paint("dreamPath")
    for s in (-1, 1):
        dyed(m.box(0.12, 1.9, 0.14).at(s * 0.46, 0.06, 0), "dreamRoseDeep")
    dyed(m.box(1.16, 0.14, 0.18).at(0, 1.96, 0), "dreamRoseDeep")
    m.ball(0.09).at(0, 2.08, 0).paint("dreamSeam").use("glow")
    with m.group() as leaf:
        m.box(0.78, 1.84, 0.06).at(0.39, 0, 0).paint("dreamCloud")
        for y in (0.18, 1.0):
            m.box(0.52, 0.62, 0.08).at(0.39, y, 0).paint("dreamCloudShade")
        m.ball(0.045).at(0.68, 0.9, 0.05).paint("dreamSeam")
    leaf.turn(-34).at(-0.39, 0.08, 0)


@piece("parked-sheep")
def parked_sheep(m, v):
    """Number twelve, who does not jump. She stands very still, and is just high enough for feet."""
    for i in range(16):
        a, k = i * 2.4, dice(i, 6)
        t = (i + 0.5) / 16
        dyed(m.ball(0.17 + 0.04 * k).at(0.26 * math.sqrt(t) * math.sin(a), 0.3 + 0.06 * (1 - t), 0.36 * math.sqrt(t) * math.cos(a) - 0.04), "dreamCloud")
    for x, z in ((-0.15, -0.24), (0.15, -0.24), (-0.15, 0.2), (0.15, 0.2)):
        m.cylinder(0.045, 0.3, 6).at(x, 0, z).paint("dreamRockDark")
    m.box(0.2, 0.22, 0.22).at(0, 0.38, 0.38).paint("dreamRockDark")
    for s in (-1, 1):
        m.box(0.13, 0.05, 0.08).tilt(z=s * -20).at(s * 0.15, 0.52, 0.36).paint("dreamRockDark")
        m.box(0.05, 0.05, 0.02).at(s * 0.055, 0.5, 0.495).paint("dreamCloud")
    m.ball(0.1).at(0, 0.58, 0.36).paint("dreamCloud")


@model("nod-patch", "islet-nodaway")
def patch(m, v):
    """A quarter of a very large blanket, caught on a stone by one corner: striped and checked, and pulling upwards."""
    rows = []
    for k in range(6):
        t = k / 5
        rows.append([(-0.9 + 0.3 * math.sin(k * 1.1), 0.1 + 1.7 * t, 0.3 * math.sin(k * 1.6)), (0.9 + 0.24 * math.sin(k * 0.9 + 1), 0.16 + 1.8 * t, 0.3 * math.sin(k * 1.4 + 1)), (0.9 + 0.24 * math.sin(k * 0.9 + 1), 0.16 + 1.8 * t, 0.3 * math.sin(k * 1.4 + 1) - 0.06), (-0.9 + 0.3 * math.sin(k * 1.1), 0.1 + 1.7 * t, 0.3 * math.sin(k * 1.6) - 0.06)])
    for k, (a, b) in enumerate(zip(rows, rows[1:])):
        m.loft([a, b]).paint(("dreamRoseDeep", "dreamCloud", "dreamWater", "dreamCloud", "dreamSeam")[k])
    m.rock(0.34, 0.2, 1).at(-0.7, 0, 0).paint("dreamRock")
    for i in range(5):
        m.box(0.05, 0.16, 0.1).at(-1.0 + 0.42 * i, 1.68 + 0.035 * i, 0.27).paint("dreamSeamHot")
    m.stands(0.6, 0.4)


@model("heart-cradle", "inside-nodaway")
def cradle(m, v):
    """A cradle grown out of crystal and rock, that holds a rod and leans a little towards whoever looks."""
    m.rock(0.8, 0.18, 1).scale(1.5, 0.5, 0.8).paint("dreamRockDark")
    m.box(1.7, 0.16, 0.7).at(0, 0.36, 0).paint("dreamRockPale")
    for s in (-1, 1):
        tube(m, (s * 0.7, 0.4, -0.1), (s * 0.84, 1.3, -0.16), 0.15, 0.09, "dreamLilac", 6)
        tube(m, (s * 0.84, 1.3, -0.16), (s * 0.56, 2.0, 0.0), 0.09, 0.02, "dreamMoonBlue", 6)
        for k in range(3):
            tube(m, (s * (0.9 + 0.1 * k), 0.2, 0.2 - 0.2 * k), (s * (1.1 + 0.1 * k), 0.8 - 0.14 * k, 0.24 - 0.24 * k), 0.1, 0.02, ("dreamRose", "dreamWater", "dreamLilac")[k], 6)
    m.ball(0.1).at(0, 0.5, 0.26).paint("dreamSeamHot").use("lamp")
    m.light(0, 0.9, 0.3)
    m.stands(2.0, 0.8)
