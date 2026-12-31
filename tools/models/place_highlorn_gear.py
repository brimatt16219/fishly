"""
What Highlorn gives (task 5.139): its four rods, a feather from a great bird, what Rurik Stane has
for whoever is cold or likes to be heard, and two things for a house that has grown quiet.
"""

import math

from character import back, hat, straps
from furniture import dyed, piece
from rods import TIP, around, bent, grip, length, plate, reel, ring_on, rod, shaft, stick
from townsfolk import FRONT
from wear_more import tint, trim

GOLD = "crownGoldLight"


@rod("wide-awake-rod")
def wide_awake_rod(m, v):
    """
    A curtain pole of gold, and one curtain as yellow as an egg that hangs under it, held back by a
    band, with half a sun that comes up over the pole. Curtains Drawn is the night of the same pair.
    """
    shaft(m, 0.05, 0.022, ["crownGold", "crownGold", GOLD])
    for z in (0.5, 1.3):
        ring_on(m, z, "crownGoldDark", 0.066, 0.05)
    # Half a sun that comes up over it, with short rays.
    plate(m, around(1.08, 0.03, 0.2, 9, 0, 180), "sunGold", 0.05)
    for i in range(5):
        a = math.radians(18 + i * 36)
        stick(m, (1.08 + math.cos(a) * 0.25, 0.03 + math.sin(a) * 0.25), (1.08 + math.cos(a) * 0.39, 0.03 + math.sin(a) * 0.39), "lampYellow", 0.03)
    # The cloth, broad above and swept back to the hand, where a band holds it: it is open.
    folds = 5
    for i in range(folds):
        t0, t1 = i / folds, (i + 1) / folds
        top0, top1 = 0.56 + t0 * 0.74, 0.56 + t1 * 0.74
        mid0, mid1 = 0.46 + t0 * 0.16, 0.46 + t1 * 0.16
        low0, low1 = 0.4 + t0 * 0.24, 0.4 + t1 * 0.24
        thick = 0.12 if i % 2 else 0.08
        colour = ("crownGoldPale", "sunGold")[i % 2]
        plate(m, [(top0, -0.05), (top1, -0.05), (mid1, -0.3), (mid0, -0.3)], colour, thick)
        plate(m, [(mid0, -0.3), (mid1, -0.3), (low1, -0.47), (low0, -0.47)], colour, thick)
        stick(m, (top0 + 0.07, -0.05), (top0 + 0.07, 0.03), GOLD, 0.03)
    plate(m, [(0.44, -0.33), (0.64, -0.33), (0.64, -0.27), (0.44, -0.27)], "feltRed", 0.15)
    grip(m, "ivoryWarm", 0.064)
    ring_on(m, 0.12, GOLD, 0.08, 0.04)
    reel(m, "crownGold", "ivoryWarm", 0.1, 0.24, -0.15)


@rod("far-answer-rod")
def far_answer_rod(m, v):
    """
    A crook of pale wood that bends over in front, and in the bow a bell of bronze with snow on its
    shoulders. A rope with three knots runs from the bell down to the hand.
    """
    shaft(m, 0.05, 0.02, ["boneOldShade", "boneOld", "boneOld"])
    bent(m, [(0.84, 0.02), (0.92, 0.3), (1.06, 0.43), (1.26, 0.45), (1.38, 0.36)], "boneOldShade", 0.042, 0.026, 5)
    # The bell.
    z = 1.3
    stick(m, (z, 0.44), (z, 0.36), "iron", 0.018)
    m.lathe([(0.02, 0.36), (0.08, 0.35), (0.11, 0.28), (0.13, 0.16), (0.19, 0.08), (0.19, 0.045)], 10).at(0, 0, z).paint("bellBronze")
    m.lathe([(0.2, 0.045), (0.2, 0.085)], 10).at(0, 0, z).paint("bellGold")
    m.lathe([(0.0, 0.4), (0.08, 0.375), (0.115, 0.3)], 9).at(0, 0, z).paint("snow")
    # The rope.
    rope = [(1.12, 0.42), (0.86, 0.24), (0.6, 0.16), (0.34, 0.12), (0.14, 0.07)]
    bent(m, rope, "rope", 0.02, None, 3)
    for z1, y1 in rope[1:4]:
        m.box(0.07, 0.08, 0.07).at(0, y1 - 0.04, z1).paint("feltRed")
    for z1 in (0.34, 1.5):
        ring_on(m, z1, "bellBronzeDark", 0.066 if z1 < 1 else 0.045, 0.05)
    grip(m, "stormSlate", 0.064)
    ring_on(m, 0.11, "bellGold", 0.078, 0.04)
    reel(m, "bellBronzeDark", "bellGold", 0.1, 0.25, -0.15)


@rod("stones-throw-rod")
def stones_throw_rod(m, v):
    """
    A wall that has become a rod: seven stones, set one on the other with nothing between, smaller to
    the front, and a round one in a sling of leather that hangs out at the side.
    """
    colours = ("rock", "rockLight", "ruinStone", "rockDark")
    z = 0.12
    for i in range(7):
        long = 0.2 - i * 0.008
        r = 0.105 - i * 0.0105
        off = (0.022 if i % 2 else -0.02) * (1 - i / 8)
        outline = [(z, off - r * 0.86), (z + long * 0.96, off - r), (z + long, off + r * 0.7), (z + long * 0.62, off + r), (z + 0.01, off + r * 0.86)]
        plate(m, outline, colours[(i * 3) % 4], r * 1.9)
        z += long
    length(m, 0.03, 0.02, z - 0.04, TIP, "boxWoodDark", 6)
    # Moss in two joints, and a little snow.
    for at, y in ((0.52, 0.09), (0.9, 0.075)):
        m.box(0.12, 0.03, 0.1).at(0, y, at).paint("ruinMoss")
    m.box(0.13, 0.03, 0.14).at(0, 0.1, 0.24).paint("snow")
    # The sling with the stone.
    for x in (-0.07, 0.07):
        stick(m, (0.72, -0.06), (0.68, -0.24), "bootLeather", 0.018, None, 4, x * 0.6, x)
        stick(m, (0.98, -0.05), (0.96, -0.24), "bootLeather", 0.018, None, 4, x * 0.6, x)
    bent(m, [(0.66, -0.24), (0.72, -0.39), (0.82, -0.44), (0.92, -0.39), (0.98, -0.24)], "bootLeatherDark", 0.055, None, 4)
    m.ball(0.15).at(0, -0.41, 0.82).paint("rockLight")
    m.box(0.1, 0.035, 0.1).at(0.02, -0.135, 0.8).paint("snow")
    grip(m, "bootLeather", 0.068)
    reel(m, "rockDark", "rockLight", 0.1, 0.2, -0.17)


@rod("weather-permitting-rod")
def weather_permitting_rod(m, v):
    """
    The showpiece: a small thunderhead that towers on a rod of dark slate, grey at its foot and spread
    out flat and white at the top, with a gold spark of lightning down either side and rain that hangs like a fringe of glass.
    """
    shaft(m, 0.056, 0.022, ["stormSlateDark", "stormSlate", "stormSlateLight"])
    for z in (0.4, 1.4):
        ring_on(m, z, "fishBlue", 0.07 if z < 1 else 0.046, 0.04)
    # A tower of cloud, narrow where it stands on the rod, and on it the flat top that the wind draws out ahead.
    tower = (
        (0.8, 0.04, 0.02, 0.12, "stormSlateTop"), (0.94, 0.05, -0.03, 0.12, "cloudShade"),
        (0.84, 0.18, -0.02, 0.12, "cloudShade"), (0.95, 0.2, 0.03, 0.11, "cloudBlue"),
    )
    for z, y, x, r, colour in tower:
        m.ball(r).at(x, y - 0.05, z).paint(colour)
    top = [(0.6, 0.36), (0.72, 0.29), (1.02, 0.29), (1.46, 0.4), (1.3, 0.43), (0.7, 0.43)]
    plate(m, top, "cloudWhite", 0.24)
    plate(m, [(0.7, 0.34), (1.24, 0.37), (1.18, 0.42), (0.72, 0.41)], "cloudWhite", 0.36)
    plate(m, [(0.72, 0.42), (0.78, 0.47), (0.9, 0.48), (0.96, 0.44), (1.04, 0.465), (1.12, 0.42)], "cloudWhite", 0.18)
    plate(m, [(0.66, 0.3), (0.74, 0.25), (1.0, 0.25), (1.16, 0.31)], "cloudBlue", 0.24)
    # Two small eyes, shut: it is asleep.
    for x in (-0.05, 0.05):
        m.box(0.05, 0.02, 0.03).at(x, 0.15, 0.725).paint("stormSlateDark")
    # Lightning on both sides, and far out under it.
    for s in (-1, 1):
        bolt = [(0.95, 0.0), (0.84, -0.2), (0.93, -0.2), (0.74, -0.48), (1.02, -0.14), (0.93, -0.14), (1.04, 0.0)]
        plate(m, bolt, "lampYellow" if s > 0 else GOLD, 0.045, s * 0.1).use("glow")
    # Rain, each drop on its own thread.
    for i, (z, long) in enumerate(((0.66, 0.16), (0.74, 0.24), (1.12, 0.24), (1.2, 0.16))):
        x = (-0.09, 0.09)[i % 2]
        stick(m, (z, 0.02), (z - 0.03, -long), "sparkAqua", 0.01, None, 3, x, x)
        m.box(0.04, 0.05, 0.04).at(x, -long - 0.04, z - 0.03).paint("sparkWhite" if i % 2 else "fishBlue").use("glow")
    grip(m, "stormSlateDeep", 0.068)
    ring_on(m, 0.12, "fishBlue", 0.084, 0.05)
    reel(m, "stormSlateDark", "fishBlue", 0.115, 0.27, -0.17)


@hat("dawnfeather")
def dawn_feather(m, v):
    """A band of grey felt, and one long feather that is white at the foot and the colour of the first light at its end."""
    tint(m.cylinder(0.3, 0.09, 12).at(0, 0.36, -0.01), "stormSlate")
    trim(m.cylinder(0.31, 0.03, 12).at(0, 0.385, -0.01), "crownGold")
    rows = (("snow", 0.0, 0.08), ("crownGoldPale", 0.18, 0.12), ("sunGold", 0.36, 0.13), ("emberRose", 0.54, 0.1))
    with m.group() as feather:
        for colour, y, wide in rows:
            m.box(0.03, 0.2, wide * 2).at(0, y, -y * y * 0.5).tilt(x=-14 - y * 30).paint(colour)
        m.box(0.045, 0.74, 0.03).at(0, 0, 0).tilt(x=-20).paint("boneOld")
    feather.at(0.3, 0.38, 0.05).tilt(z=-12)
    m.ball(0.05).at(0.31, 0.41, 0.07).paint("fishBlue").use("glow")


@hat("snowhood")
def snow_hood(m, v):
    """A deep hood of white wool with a rim of fur, and a little snow that has stayed on top."""
    tint(m.box(0.62, 0.52, 0.42).at(0, 0.06, -0.08).bevel(0.08), "furPale")
    trim(m.box(0.66, 0.12, 0.16).at(0, 0.5, 0.14), "furShade")
    for s in (-1, 1):
        trim(m.box(0.11, 0.48, 0.16).at(s * 0.3, 0.04, 0.14), "furShade")
        m.box(0.05, 0.22, 0.05).at(s * 0.12, -0.16, 0.2).paint("rope")
        m.ball(0.045).at(s * 0.12, -0.18, 0.2).paint("feltRed")
    tint(m.cone(0.13, 0.26, 7).tilt(x=-120).at(0, 0.52, -0.28), "furPale")
    m.lathe([(0.2, 0), (0.15, 0.06), (0, 0.08)], 8).at(0.03, 0.575, -0.05).paint("snow")


@back("bellropes")
def rope_and_bell(m, v):
    """A coil of climber's rope over the back, and a bronze bell under it that goes with every step."""
    for r, y in ((0.22, 0.0), (0.19, 0.02)):
        for i in range(10):
            a = math.tau * i / 10
            tint(m.box(0.075, 0.075, 0.15).turn(0).at(math.sin(a) * r, 0.3 + math.cos(a) * r, -0.29 - y * 3), "rope")
    for x in (-0.05, 0.05):
        m.box(0.04, 0.2, 0.18).at(x, 0.42, -0.3).paint("feltRed")
    trim(m.lathe([(0.03, 0.28), (0.09, 0.25), (0.1, 0.12), (0.15, 0.02), (0.15, 0)], 9).at(0, -0.18, -0.33), "bellBronze")
    m.lathe([(0.158, 0.0), (0.158, 0.035)], 9).at(0, -0.18, -0.33).paint("bellGold")
    m.ball(0.04).at(0, -0.2, -0.33).paint("iron")
    straps(m)


@piece("evening-bell")
def evening_bell(m, v):
    """A bell in a small gate of wood, as high as a chair."""
    dyed(m.box(0.6, 0.1, 0.42), "stormSlateDark")
    for x in (-0.23, 0.23):
        m.box(0.08, 0.72, 0.1).at(x, 0.1, 0).paint("boxWoodDark")
        m.box(0.1, 0.05, 0.24).at(x, 0.1, 0).paint("boxWoodDark")
    m.box(0.66, 0.08, 0.13).at(0, 0.8, 0).paint("boxWood")
    m.box(0.72, 0.04, 0.17).at(0, 0.88, 0).paint("snow")
    m.box(0.03, 0.1, 0.03).at(0, 0.71, 0).paint("iron")
    m.lathe([(0.03, 0.44), (0.1, 0.42), (0.12, 0.28), (0.18, 0.12), (0.19, 0.08)], 10).at(0, 0.28, 0).paint("bellBronze")
    m.lathe([(0.2, 0.08), (0.2, 0.12)], 10).at(0, 0.28, 0).paint("bellGold")
    m.box(0.025, 0.22, 0.025).at(0, 0.2, 0).paint("rope")
    m.ball(0.035).at(0, 0.18, 0).paint("feltRed")


@piece("stone-by-itself")
def stone_by_itself(m, v):
    """One tall stone on a tray of raked gravel, with a little snow on its head and moss at its foot."""
    dyed(m.box(0.62, 0.09, 0.62), "boxWoodDark")
    m.box(0.54, 0.02, 0.54).at(0, 0.085, 0).paint("rockLight")
    for r in (0.15, 0.21):
        for i in range(8):
            a = math.tau * i / 8
            m.box(0.1, 0.012, 0.02).turn(math.degrees(a)).at(math.sin(a) * r, 0.105, math.cos(a) * r).paint("ruinStone")
    m.loft([
        [(-0.13, 0.1, -0.1), (0.12, 0.1, -0.11), (0.14, 0.1, 0.09), (-0.11, 0.1, 0.1)],
        [(-0.12, 0.42, -0.09), (0.11, 0.42, -0.08), (0.12, 0.42, 0.08), (-0.1, 0.42, 0.09)],
        [(-0.07, 0.74, -0.06), (0.05, 0.78, -0.06), (0.06, 0.78, 0.04), (-0.05, 0.73, 0.05)],
    ]).paint("rock")
    m.box(0.12, 0.05, 0.11).at(0, 0.745, -0.005).tilt(z=8).paint("snow")
    for x, z in ((-0.12, 0.09), (0.13, 0.03)):
        m.ball(0.05).at(x, 0.07, z).paint("ruinMossTop")
