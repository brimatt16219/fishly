"""
What Thunderhearth gives (task 5.142): its four rods, a small storm, a wreath and a pointed hat for the
head, a storm in a jar for the back, and three things for a house that does not mind the heat.
"""

import math

from character import back, hat, straps
from furniture import dyed, piece
from near_kit import ring
from overgrown import dice
from place_glasswrack import tube
from rods import TIP, bent, grip, length, plate, reel, ring_on, rod, shaft, stick
from wear_more import tint, trim

GOLD = "crownGoldLight"


@rod("stand-back-rod", 2)
def stand_back(m, v):
    """
    A rocket on a stick: red, with a band of black and white, a cone of copper before it and fins behind,
    three spare charges in clips along the shaft, and at the end a string that nobody should pull. The
    second is the same just after one has: open, black at the mouth, and smoking.
    """
    shaft(m, 0.052, 0.022, ["cinderStem", "bootLeatherDark", "cinderStem"])
    for i, (z, colour) in enumerate(((0.42, "canvasRed"), (0.66, "emberGold"), (0.9, "canvasRed"))):
        if v == 1 and i == 2:
            continue
        with m.group() as charge:
            m.cylinder(0.075, 0.2, 8).tilt(x=90).paint(colour)
            m.cylinder(0.077, 0.04, 8).tilt(x=90).at(0, 0, 0.08).paint("voidBlack")
            m.cylinder(0.05, 0.03, 8).tilt(x=90).at(0, 0, 0.2).paint("wetCopper")
        charge.at(0, 0.11, z)
        stick(m, (z + 0.24, 0.12), (z + 0.32, 0.19), "boxWoodLight", 0.012, 0.01, 3)
        m.box(0.17, 0.05, 0.05).at(0, 0.04, z + 0.1).paint("iron")
    # The rocket itself, slung under the tip.
    c, y = 1.2, -0.02
    for s, (z0, z1, r0, r1, colour) in enumerate(((c - 0.24, c - 0.16, 0.1, 0.13, "iron"), (c - 0.16, c - 0.02, 0.13, 0.13, "canvasRed"), (c - 0.02, c + 0.04, 0.133, 0.133, "voidBlack"), (c + 0.04, c + 0.09, 0.133, 0.133, "sparkWhite"), (c + 0.09, c + 0.14, 0.133, 0.133, "voidBlack"), (c + 0.14, c + 0.26, 0.13, 0.125, "canvasRed"))):
        length(m, r0, r1, z0, z1, colour, 9, 0, y, 0, y)
    if v == 0:
        length(m, 0.125, 0.012, c + 0.26, c + 0.52, "wetCopper", 9, 0, y, 0, y)
    else:
        for k in range(6):
            a = k / 6 * math.tau
            m.box(0.07, 0.03, 0.2).tilt(x=-math.degrees(math.sin(a)) * 0.6, z=0).turn(math.degrees(math.cos(a)) * 0.6).at(0.13 * math.cos(a), y + 0.13 * math.sin(a), c + 0.32).paint("cinderStem")
        m.ball(0.1).at(0, y - 0.1, c + 0.28).paint("lavaOrange").use("glow")
        m.ball(0.05).at(0, y - 0.04, c + 0.36).paint("sunGold").use("glow")
    for k in range(4):
        a = k / 4 * math.tau + math.pi / 4
        x, h = math.cos(a), math.sin(a)
        m.loft([[(x * 0.12 + d * h, y + h * 0.12 - d * x, c - 0.08), (x * 0.28 + d * h, y + h * 0.28 - d * x, c - 0.3), (x * 0.1 + d * h, y + h * 0.1 - d * x, c - 0.22)] for d in (-0.012, 0.012)]).paint("emberGold")
    # The string, and what one gets hold of it by.
    bent(m, [(0.0, -0.05), (-0.04, -0.2), (0.02, -0.32)], "boxWoodLight", 0.013, 0.013, 3)
    m.ball(0.05).at(0, -0.4, 0.02).paint("canvasRed")
    grip(m, "canvasRed", 0.064)
    for z in (-0.02, 0.06):
        ring_on(m, z, "voidBlack", 0.068, 0.03)
    reel(m, "iron", "emberGold", 0.105, 0.25, -0.16)


@rod("happy-medium-rod", 2)
def happy_medium(m, v):
    """
    A balance: a stiff rod of warm wood that hangs in a golden ring, a cup of ice at the one side and a cup
    of coals at the other, and in the middle a small golden face that is content. In the second the ring shines.
    """
    shaft(m, 0.05, 0.02, ["boxWood", "boxWoodLight", "boxWood"])
    c = 0.86
    for s in (-1, 1):
        for k in range(14):
            a, b = k / 14 * math.tau, (k + 1) / 14 * math.tau
            tube(m, (s * 0.02, 0.02 + 0.23 * math.cos(a), c + 0.23 * math.sin(a)), (s * 0.02, 0.02 + 0.23 * math.cos(b), c + 0.23 * math.sin(b)), 0.026, 0.026, "crownGold" if v == 0 else GOLD, 4, "solid" if v == 0 else "glow")
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        stick(m, (c + 0.05 * math.sin(a), 0.02 + 0.05 * math.cos(a)), (c + 0.22 * math.sin(a), 0.02 + 0.22 * math.cos(a)), "crownGoldDark", 0.014, None, 3)
    for s in (-1, 1):
        m.cylinder(0.1, 0.03, 10).tilt(z=-s * 90).at(s * 0.045, 0.02, c).paint(GOLD)
        for dz in (-0.035, 0.035):
            m.box(0.012, 0.035, 0.02).at(s * 0.085, 0.03, c + dz).paint("inkIndigo")
        m.box(0.012, 0.014, 0.05).at(s * 0.085, -0.02, c).paint("inkIndigo")
    # The beam across, and what hangs from it: cold and hot.
    m.box(0.66, 0.03, 0.03).at(0, 0.24, c).paint("crownGoldDark")
    m.ball(0.04).at(0, 0.24, c).paint(GOLD)
    for s, (cup, what) in ((-1, ("canvasBlue", "iceSheet")), (1, ("coralRed", "lavaOrange"))):
        for dz in (-0.07, 0.07):
            m.box(0.01, 0.2, 0.01).at(s * 0.31, 0.05, c + dz * 0.6).paint("crownGold")
        m.lathe([(0.05, -0.05), (0.11, 0.0), (0.12, 0.05), (0.1, 0.05), (0.08, 0.01)], 9).at(s * 0.31, 0.02, c).paint(cup)
        for k in range(4):
            a = k * 1.6
            m.rock(0.045, 0.2, 1).at(s * 0.31 + 0.045 * math.sin(a), 0.045 + 0.02 * (k == 3), c + 0.045 * math.cos(a)).paint(what).use("glow")
    for z, colour in ((0.38, "canvasBlue"), (1.3, "coralRed")):
        ring_on(m, z, colour, 0.062 if z < 1 else 0.042, 0.07)
        ring_on(m, z + 0.06, "crownGold", 0.066 if z < 1 else 0.045, 0.02)
    grip(m, "bootLeather", 0.062)
    ring_on(m, 0.12, GOLD, 0.076, 0.035)
    reel(m, "crownGold", GOLD, 0.1, 0.24, -0.16)


@rod("touch-and-go-rod")
def touch_and_go(m, v):
    """
    A splinter of struck glass, as thin as a rod can be, green to rose to white, that lightning drew in
    three sharp turns; a hair trigger of gold, and one drop at the tip that trembles.
    """
    points = [(0.1, 0.0), (0.46, 0.1), (0.56, -0.02), (0.94, 0.09), (1.03, -0.03), (TIP, 0.03)]
    colours = ("glassDeep", "glassGreen", "glassPale", "emberRose", "glassWhite")
    for i, ((z0, y0), (z1, y1)) in enumerate(zip(points, points[1:])):
        r0, r1 = 0.05 - i * 0.008, 0.044 - i * 0.008
        length(m, r0, r1, z0, min(z1 + 0.01, TIP), colours[i], 4, 0, y0, 0, y1).use("glow" if i in (2, 4) else "solid")
    for i, ((z, y), long, up, colour) in enumerate((((0.5, 0.05), 0.5, 1, "glassPale"), ((0.6, 0.0), 0.34, -1, "paneRose"), ((0.98, 0.04), 0.46, 1, "emberRose"), ((1.07, -0.02), 0.34, -1, "glassWhite"), ((0.8, 0.06), 0.14, 1, "glassGreen"))):
        stick(m, (z, y), (z + long * 0.8, y + up * long * 0.6), colour, 0.054, 0.008, 4)
    # Splinters that have come loose and hang where they were.
    for i, (z, y, r) in enumerate(((0.72, 0.24, 0.035), (0.9, -0.14, 0.03), (1.2, 0.18, 0.028), (1.3, -0.1, 0.022))):
        plate(m, [(z - r * 1.6, y), (z, y + r), (z + r * 1.8, y + r * 0.3), (z + r * 0.2, y - r)], ("glassPale", "emberRose", "glassWhite", "glassPale")[i], 0.014, (i % 2 - 0.5) * 0.08).use("glow")
    m.ball(0.035).at(0, -0.02, TIP - 0.035).paint("glassWhite").use("glow")
    # The trigger, in a guard as thin as a hair.
    bent(m, [(0.16, -0.05), (0.2, -0.16), (0.32, -0.16), (0.36, 0.0)], "crownGold", 0.012, 0.012, 4)
    stick(m, (0.27, -0.03), (0.24, -0.12), GOLD, 0.014, 0.008, 4)
    grip(m, "nightDeep", 0.05)
    ring_on(m, 0.13, GOLD, 0.06, 0.03)
    ring_on(m, -0.02, "glassGreen", 0.056, 0.02)
    reel(m, "crownGold", "glassGreen", 0.08, 0.06, -0.14)


@rod("twice-in-one-place-rod", 2)
def twice(m, v):
    """
    The showpiece. A great lightning rod of copper with three collars of glass, and round its upper half a
    storm that has wound itself about it: violet cloud with forks of gold that go in and out. In a storm of
    the weather it wakes: the cloud opens into a crown, the points are white, and the collars burn.
    """
    shaft(m, 0.058, 0.024, ["wetCopper", "wetCopperDark", "wetCopper"] if v == 0 else ["wetCopperDark", "crownGold", "wetCopper"])
    for i, (z, r, colour) in enumerate(((0.36, 0.11, "glassGreen"), (0.54, 0.1, "glassPale"), (0.72, 0.09, "paneRose"))):
        length(m, 0.05, r, z - 0.05, z, colour, 10).use("solid" if v == 0 else "glow")
        length(m, r, 0.05, z, z + 0.05, colour, 10).use("solid" if v == 0 else "glow")
        ring_on(m, z + 0.07, "verdigris", 0.06, 0.02)
    c = 0.98
    # The cloud, wound twice round.
    count = 17
    for i in range(count):
        t = i / (count - 1)
        a, r = t * math.tau * 2.1 + 0.6, (0.15 + 0.05 * math.sin(t * math.pi)) * (1.25 if v else 1.0)
        size = (0.06 + 0.045 * math.sin(t * math.pi)) * (1.12 if v else 1.0)
        colour = ("slateViolet", "stormSlateDeep", "finViolet", "slateViolet", "snowViolet")[i % 5]
        m.ball(size).scale(1.05, 0.85, 1.2).at(r * math.cos(a), 0.02 + r * math.sin(a) - size * 0.85, c - 0.34 + 0.84 * t).paint(colour)
    # Forks that go into it and come out again.
    forks = 5 if v == 0 else 8
    for k in range(forks):
        a = k / forks * math.tau + 0.3
        x, y = math.cos(a), math.sin(a)
        far = 0.3 if v == 0 else 0.42 + 0.08 * (k % 2)
        spots = [(0.06, c - 0.3), (far * 0.62, c - 0.14), (far * 0.5, c - 0.05), (far, c + 0.2 + 0.05 * (k % 3))]
        for j, ((r0, z0), (r1, z1)) in enumerate(zip(spots, spots[1:])):
            tube(m, (x * r0, 0.02 + y * r0, z0), (x * r1, 0.02 + y * r1, z1), 0.026 - j * 0.006, 0.02 - j * 0.007, ("sunGold", "crownGoldLight", "sparkWhite")[j if v == 0 else 2], 3, "glow")
    # The point: four prongs and a spike, white hot when it is awake.
    for k in range(4):
        a = k / 4 * math.tau + math.pi / 4
        tube(m, (0, 0, 1.36), (0.12 * math.cos(a), 0.12 * math.sin(a), 1.5), 0.02, 0.006, "crownGoldLight", 3)
    length(m, 0.034, 0.004, 1.34, TIP, "crownGoldLight" if v == 0 else "sparkWhite", 6).use("solid" if v == 0 else "glow")
    if v == 1:
        for k in range(16):
            a, b = k / 16 * math.tau, (k + 1) / 16 * math.tau
            tube(m, (0.4 * math.cos(a), 0.02 + 0.4 * math.sin(a), c + 0.1), (0.4 * math.cos(b), 0.02 + 0.4 * math.sin(b), c + 0.1), 0.02, 0.02, "paneViolet", 3, "glow")
    grip(m, "nightViolet", 0.066)
    for z in (-0.06, 0.03, 0.12):
        ring_on(m, z, "crownGold", 0.074, 0.022)
    reel(m, "wetCopper", "paneViolet", 0.115, 0.24, -0.18)


@hat("smallthunder")
def small_thunder(m, v):
    """The one who comes after: a small grey cloud that has settled on somebody's head, with two feet that dangle and a pleased expression."""
    for i, (x, y, z, r, colour) in enumerate(((0, 0.5, -0.02, 0.27, "stormSlateTop"), (-0.24, 0.47, 0, 0.18, "stormSlateLight"), (0.25, 0.48, -0.03, 0.19, "stormSlateLight"), (-0.1, 0.7, -0.05, 0.2, "stormSlateTop"), (0.13, 0.72, 0.0, 0.17, "cloudBlue"), (0.02, 0.48, -0.24, 0.18, "stormSlateLight"), (0, 0.46, 0.2, 0.17, "stormSlateTop"))):
        m.ball(r).at(x, y - r * 0.55, z).paint(colour)
    m.lathe([(0.24, 0.37), (0.36, 0.41), (0.26, 0.47)], 12).paint("stormSlate")
    for s in (-1, 1):
        m.box(0.045, 0.065, 0.03).at(s * 0.08, 0.53, 0.35).paint("inkIndigo")
        m.box(0.06, 0.03, 0.03).at(s * 0.14, 0.47, 0.345).paint("blush")
    m.box(0.07, 0.022, 0.03).at(0, 0.48, 0.365).paint("inkIndigo")
    m.loft([[(x, y, z) for x, y in ((0.27, 0.42), (0.35, 0.42), (0.31, 0.3), (0.37, 0.3), (0.26, 0.1), (0.29, 0.25), (0.23, 0.25))] for z in (0.12, 0.15)]).paint("sunGold").use("glow")


@hat("emberwreath")
def ember_wreath(m, v):
    """A wreath of the flowers that burn: dark leaves, tongues of orange and rose that stand up, and one great bloom over the ear."""
    for i in range(12):
        a, b = i / 12 * math.tau, (i + 1) / 12 * math.tau
        tube(m, (math.sin(a) * 0.29, 0.395, math.cos(a) * 0.29 - 0.02), (math.sin(b) * 0.29, 0.395, math.cos(b) * 0.29 - 0.02), 0.03, 0.03, "cinderStem")
    for i in range(22):
        a = i / 22 * math.tau
        x, z = math.sin(a) * 0.3, math.cos(a) * 0.3 - 0.02
        if i % 2:
            tint(m.box(0.13, 0.035, 0.09).tilt(x=20).turn(math.degrees(a)).at(x * 1.05, 0.38, z * 1.05), "cinderLeaf")
        else:
            high = 0.17 + 0.12 * dice(i, 3)
            flame = m.cone(0.058, high, 5).tilt(x=math.cos(a) * 16, z=-math.sin(a) * 16).at(x, 0.41, z)
            trim(flame, ("emberPetal", "emberGold", "emberRose")[i // 2 % 3]).use("glow")
    for k in range(7):
        a = k / 7 * math.tau
        m.box(0.09, 0.03, 0.15).turn(math.degrees(a)).at(0.3 + math.sin(a) * 0.08, 0.47, 0.13 + math.cos(a) * 0.08).tilt(z=-30).paint("emberPetal" if k % 2 else "coralRed")
    m.ball(0.055).at(0.35, 0.47, 0.13).paint("sunGold").use("glow")


@hat("pointedhat")
def pointed_hat(m, v):
    """A hat of beaten copper with a point at the top that is asking for it, two collars of glass on the point and a chain that hangs to the ground, nearly."""
    trim(m.lathe([(0.48, 0.32), (0.5, 0.35), (0.31, 0.43)], 12), "wetCopper")
    trim(m.lathe([(0.31, 0.42), (0.28, 0.58), (0.17, 0.72), (0.05, 0.79), (0, 0.79)], 12), "wetCopper")
    tint(m.lathe([(0.315, 0.43), (0.31, 0.51)], 12), "verdigris")
    for k in range(8):
        a = (k + 0.5) / 8 * math.tau
        m.ball(0.024).at(0.45 * math.sin(a), 0.335, 0.45 * math.cos(a)).paint("crownGold")
    m.cylinder(0.024, 0.29, 6).at(0, 0.77, 0).paint("crownGold")
    for y, r, colour in ((0.86, 0.09, "glassGreen"), (0.97, 0.07, "glassPale")):
        m.lathe([(0.025, y - 0.04), (r, y), (0.025, y + 0.04)], 9).paint(colour)
    m.cone(0.045, 0.16, 6).at(0, 1.03, 0).paint("sparkWhite").use("glow")
    for i in range(7):
        m.box(0.03, 0.055, 0.03).turn(45 * (i % 2)).at(0.42, 0.28 - i * 0.06, -0.2).paint("wetCopperDark")


@back("stormjar")
def storm_jar(m, v):
    """A storm in a jar, worn on the back: a great round glass with a purple cloud in it that strikes the copper lid, in a basket of straps."""
    m.lathe([(0.12, -0.4), (0.25, -0.34), (0.32, -0.12), (0.31, 0.16), (0.2, 0.34), (0.17, 0.42)], 12).at(0, 0, -0.38).paint("glassPale")
    m.lathe([(0.325, -0.14), (0.335, -0.02), (0.325, 0.1)], 12).at(0, 0, -0.38).paint("slateViolet")
    for i, (a, y, r, colour) in enumerate(((3.1, 0.14, 0.13, "snowViolet"), (2.4, 0.1, 0.12, "finViolet"), (3.8, 0.1, 0.12, "finViolet"), (1.7, 0.12, 0.1, "slateViolet"), (4.5, 0.12, 0.1, "slateViolet"), (2.8, 0.22, 0.1, "slateViolet"), (3.5, 0.22, 0.1, "snowViolet"))):
        m.ball(r).at(0.24 * math.sin(a), y - r, -0.38 + 0.24 * math.cos(a)).paint(colour)
    m.loft([[(x, y, z) for x, y in ((0.04, 0.05), (-0.06, -0.12), (0.02, -0.12), (-0.05, -0.32), (0.1, -0.06), (0.03, -0.06), (0.12, 0.05))] for z in (-0.72, -0.69)]).paint("sunGold").use("glow")
    trim(m.lathe([(0.2, 0.4), (0.22, 0.44), (0.21, 0.5), (0.06, 0.55), (0, 0.55)], 12).at(0, 0, -0.38), "wetCopper")
    m.cylinder(0.02, 0.24, 6).at(0, 0.53, -0.38).paint("crownGold")
    m.ball(0.05).at(0, 0.73, -0.38).paint("crownGoldLight")
    for y, r in ((-0.36, 0.27), (0.3, 0.26)):
        tint(m.lathe([(r, y - 0.03), (r + 0.03, y), (r, y + 0.03)], 12).at(0, 0, -0.38), "bootLeather")
    straps(m)


@piece("lava-lamp")
def lava_lamp(m, v):
    """A lamp as high as a chair: a tall glass on a foot of copper, and in it lava that goes up, thinks better of it, and comes down."""
    dyed(m.lathe([(0.24, 0), (0.24, 0.06), (0.12, 0.24), (0.16, 0.42), (0.2, 0.46)], 10), "wetCopper")
    m.lathe([(0.18, 0.44), (0.21, 0.6), (0.17, 1.0), (0.1, 1.24)], 10).paint("emberGold").use("glow")
    for i, (x, y, r, colour) in enumerate(((0.12, 0.5, 0.12, "lavaRed"), (-0.1, 0.68, 0.11, "lavaOrange"), (0.08, 0.86, 0.09, "lavaRed"), (-0.04, 1.04, 0.07, "lavaOrange"))):
        for s in (-1, 1):
            m.ball(r).at(x * s, y, s * 0.12 * (1 - 0.3 * i / 3)).paint(colour).use("glow")
    dyed(m.lathe([(0.12, 1.22), (0.13, 1.28), (0.05, 1.4), (0, 1.4)], 10), "wetCopper")
    m.light(0, 1.0, 0)


@piece("seven-bowls")
def seven_bowls(m, v):
    """Seven bowls of glass in a row on a low bench of basalt, each a little smaller and fuller than the last, with a small mallet."""
    dyed(m.box(1.24, 0.07, 0.5).at(0, 0.5, 0), "canvasBlue")
    for s in (-1, 1):
        m.box(0.14, 0.5, 0.4).at(s * 0.46, 0, 0).paint("flintStone")
        m.box(0.2, 0.08, 0.46).at(s * 0.46, 0, 0).paint("flintStoneDark")
    x = -0.52
    for i, colour in enumerate(("glassDeep", "glassGreen", "glassPale", "glassWhite", "emberRose", "paneRose", "oddRose")):
        r = 0.112 - i * 0.008
        x += r
        m.lathe([(r * 0.4, 0), (r * 0.9, r * 0.6), (r, r * 1.5), (r * 0.86, r * 1.5), (r * 0.78, r * 0.7), (0, r * 0.55)], 9).at(x, 0.57, -0.04 + 0.05 * (i % 2)).paint(colour)
        m.cylinder(r * 0.84, 0.012, 9).at(x, 0.57 + r * (0.8 + i * 0.08), -0.04 + 0.05 * (i % 2)).paint("glassDeep")
        x += r - 0.012
    m.cylinder(0.014, 0.42, 5).tilt(z=88).at(0.2, 0.6, 0.2).paint("boxWoodLight")
    m.ball(0.04).at(0.22, 0.565, 0.2).paint("coralRed")


@piece("floating-table")
def floating_table(m, v):
    """A round slab of pumice on three legs of copper that it does not need, with a lamp in the middle and holes all over."""
    rows = [[(p * r * (0.93 + 0.14 * dice(i, 5)), y, q * r * (0.93 + 0.14 * dice(i, 5))) for i, (p, q) in enumerate(ring(0.5, 13))] for y, r in ((0.5, 0.82), (0.58, 1.02), (0.68, 1.04), (0.73, 0.98))]
    m.loft(rows[:3]).paint("ashDark")
    m.loft(rows[2:]).paint("ashLight")
    for k in range(11):
        a, r = k * 2.4, 0.13 + 0.03 * k
        m.cylinder(0.02 + 0.018 * dice(k, 6), 0.012, 6).at(r * math.sin(a), 0.728, r * math.cos(a)).paint("ashDark")
    for k in range(3):
        a = k / 3 * math.tau
        tube(m, (0.42 * math.sin(a), 0, 0.42 * math.cos(a)), (0.2 * math.sin(a), 0.54, 0.2 * math.cos(a)), 0.035, 0.03, "wetCopper", 5)
        m.ball(0.05).at(0.42 * math.sin(a), 0, 0.42 * math.cos(a)).paint("wetCopperDark")
    dyed(m.lathe([(0.12, 0.73), (0.13, 0.76), (0.05, 0.78)], 9), "canvasBlue")
    m.ball(0.07).at(0, 0.78, 0).paint("lantern").use("lamp")
