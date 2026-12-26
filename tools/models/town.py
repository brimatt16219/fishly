"""
What makes a large town a living one (task 5.115.1), besides its mailbox and its
board (post.py): the bed of each inn that is out of doors, the sign of the one
that is not, what people carry who go about their day, and what Petra Sallow
gives whoever has brought her enough fish.

`inn-bed` has a version for each town after Lanternquay, in the order of
`TOWN_IDS` (`packages/content/src/postTypes.ts`): Coral Steps, Mistmere Fen,
Emberjaw Caldera, Frostspire Reach, Lashings, Swelter. Its head is at the back,
-z, and whoever sleeps in it gets in from the front. Each has a bit of roof, a
light that comes on, and one thing too many of whatever its keeper believes in.

What is carried is named `walker-<thing>` and hangs from a joint of a walker:
in both arms (crate, tray, basket) it is held before the chest, its origin where
the hands are; in one hand (broom, rod) it goes up from the fist; the net lies
on the ground before somebody who sits, with the box they sit on.
"""

import math

from aquarium import decor
from bobbers import bobber
from character import TOP, hat
from kit import model

GROUP = "towns"


def lamp(m, x, y, z, frame="iron", glass="lantern"):
    """A small hanging lamp, its top at the height given."""
    m.box(0.03, 0.12, 0.03).at(x, y - 0.12, z).paint(frame)
    m.pyramid(0.22, 0.1, 0.22).at(x, y - 0.22, z).paint(frame)
    m.box(0.15, 0.2, 0.15).at(x, y - 0.42, z).paint(glass).use("lamp")
    m.box(0.19, 0.04, 0.19).at(x, y - 0.46, z).paint(frame)
    m.light(x, y - 0.32, z)


def bedding(m, y, wide=0.92, long=1.86, sheet="paintWhite", cover="canvasBlue", band="canvas", z=0.0):
    """A mattress, a pillow with a dent in it and a blanket turned down at one corner."""
    m.box(wide, 0.14, long).at(0, y, z).paint(sheet)
    m.box(wide * 0.68, 0.13, 0.36).at(0, y + 0.12, z - long / 2 + 0.26).paint(sheet)
    m.box(wide * 0.3, 0.05, 0.2).at(0, y + 0.22, z - long / 2 + 0.26).paint(band)
    m.box(wide + 0.06, 0.13, long * 0.62 + 0.06).at(0, y + 0.06, z + long * 0.19 + 0.03).paint(cover)
    m.box(wide + 0.07, 0.14, 0.18).at(0, y + 0.06, z - long * 0.1).paint(band)
    m.box(0.3, 0.05, 0.3).turn(45).at(wide * 0.36, y + 0.19, z - long * 0.08).paint(sheet)


# --- The beds ---------------------------------------------------------------------


def riser_bed(m):
    # A bath tub on four feet, dry, with a plug on a chain, under a striped sail.
    for x in (-0.44, 0.44):
        for z in (-0.72, 0.72):
            m.ball(0.12).at(x, 0, z).paint("sunGold")
    m.loft([
        [(-0.42, 0.16, -0.8), (0.42, 0.16, -0.8), (0.42, 0.16, 0.8), (-0.42, 0.16, 0.8)],
        [(-0.62, 0.72, -1.06), (0.62, 0.72, -1.06), (0.62, 0.72, 1.0), (-0.62, 0.72, 1.0)],
    ]).paint("porcelain")
    m.box(1.32, 0.08, 2.18).at(0, 0.7, -0.03).paint("porcelainShade")
    bedding(m, 0.68, wide=1.0, long=1.8, cover="coralPink", band="blossomLight")
    # The taps, at whichever end the feet are today.
    for x in (-0.14, 0.14):
        m.cylinder(0.04, 0.24, 6).at(x, 0.76, 1.02).paint("brass")
        m.box(0.13, 0.05, 0.05).at(x, 1.0, 1.02).paint("brass")
    m.cylinder(0.09, 0.06, 7).at(0.7, 0.4, 0.5).paint("voidBlack")
    for i in range(4):
        m.box(0.03, 0.07, 0.03).at(0.68, 0.46 + i * 0.08, 0.5).paint("brass")
    for x, high in ((-0.98, 2.1), (0.98, 2.44)):
        m.cylinder(0.06, high, 6).at(x, 0, -0.98).paint("ivoryDark")
    for i in range(5):
        x = -0.8 + i * 0.4
        m.box(0.4, 0.06, 1.5).tilt(z=9.5, x=14).at(x, 2.28 + x * 0.17, -0.5).paint(("coralRed", "canvas")[i % 2])
    # Three marbles, all of them against the same leg.
    for x, z, colour in ((0.62, -0.88, "poolTurquoise"), (0.72, -0.74, "coralYellow"), (0.58, -0.7, "coralLavender")):
        m.ball(0.06).at(x, 0, z).paint(colour)
    lamp(m, -0.86, 2.08, -0.5, "ivoryDark")


def dry_bed(m):
    # The best roof in the Fen, thatched twice, over a bed on tall legs.
    for x in (-0.95, 0.95):
        for z in (-1.0, 0.36):
            m.box(0.13, 1.6, 0.13).at(x, 0, z).paint("fenWood")
    for x in (-0.44, 0.44):
        for z in (-0.86, 0.86):
            m.box(0.1, 0.46, 0.1).at(x, 0, z).paint("bogWood")
    m.box(1.06, 0.12, 1.96).at(0, 0.44, 0).paint("fenDeck")
    bedding(m, 0.56, cover="clothTeal", band="canvas")
    m.box(1.06, 0.62, 0.08).at(0, 0.5, -0.98).paint("fenWood")
    for turn in (0, 180):
        with m.group() as half:
            m.box(1.4, 0.17, 1.76).tilt(z=-32).at(0.56, 1.72, 0).paint("thatch")
            m.box(1.24, 0.14, 1.6).tilt(z=-32).at(0.5, 1.89, 0).paint("fenMossSun")
        half.turn(turn).at(0, 0, -0.36)
    m.box(0.34, 0.16, 1.82).at(0, 2.22, -0.36).paint("thatchWet")
    # A gutter all round, and a barrel for what it brings: not a drop of it comes in.
    for x in (-1.26, 1.26):
        m.box(0.12, 0.09, 1.86).at(x * 0.95, 1.36, -0.36).paint("fenStone")
    m.lathe([(0.2, 0), (0.26, 0.28), (0.2, 0.6)], 8).at(1.18, 0, 0.72).paint("bogWood")
    m.cylinder(0.17, 0.03, 8).at(1.18, 0.58, 0.72).paint("poolDeep")
    # An umbrella, up, under the roof.
    m.cylinder(0.03, 0.8, 5).at(-0.62, 0.2, -0.7).paint("voidBlack")
    m.cone(0.34, 0.2, 7).at(-0.62, 0.96, -0.7).paint("canvasRed")
    lamp(m, 0.66, 1.66, 0.42, "bogWood")


def molar_bed(m):
    # A bed with a tooth for a headboard, and one blanket more than anybody wants.
    m.box(1.14, 0.3, 2.0).paint("belowRock")
    bedding(m, 0.3, cover="emberMid", band="ivoryWarm")
    for x in (-0.38, 0.38):
        m.lathe([(0.34, 0), (0.4, 0.5), (0.36, 1.0), (0.26, 1.24), (0.0, 1.3)], 7).at(x, 0, -1.1).paint("ivoryWarm")
    m.box(0.9, 0.86, 0.5).at(0, 0.1, -1.1).paint("ivoryWarm")
    m.box(0.36, 0.05, 0.06).at(0.1, 0.92, -0.82).paint("ivoryShade")
    # The second blanket, folded, on a stool of its own with a bow round it.
    for x in (-0.16, 0.16):
        m.box(0.08, 0.36, 0.34).at(0.98 + x, 0, 0.42).paint("bronzeDark")
    m.box(0.52, 0.07, 0.46).at(0.98, 0.36, 0.42).paint("bronze")
    for i, colour in enumerate(("coralRed", "coralPink", "coralRed")):
        m.box(0.46 - i * 0.02, 0.1, 0.4).at(0.98, 0.43 + i * 0.1, 0.42).paint(colour)
    m.box(0.09, 0.32, 0.43).at(0.98, 0.43, 0.42).paint("sunGold")
    m.box(0.2, 0.08, 0.1).turn(20).at(0.98, 0.75, 0.42).paint("sunGold")
    # A sheet of tin against the sparks.
    for x in (-0.92, 0.92):
        m.box(0.08, 2.1, 0.08).at(x, 0, -1.2).paint("iron")
    m.box(2.2, 0.06, 1.7).tilt(x=12).at(0, 2.08, -0.5).paint("bronzeDark")
    for i in range(5):
        m.box(0.09, 0.05, 1.7).tilt(x=12).at(-0.88 + i * 0.44, 2.13, -0.5).paint("bronze")
    lamp(m, -0.8, 1.98, 0.1, "bronzeDark", "emberGold")


def lace_bed(m):
    # A bed like a slipper: one goes in at the ankle, and there is fur as far as the pillow.
    m.box(1.14, 0.16, 2.3).at(0, 0, 0.06).paint("bootLeatherDark")
    m.box(1.06, 0.34, 2.16).at(0, 0.16, 0.06).paint("bootLeather")
    bedding(m, 0.46, wide=0.9, long=1.72, cover="feltRed", band="furPale", z=-0.12)
    m.loft([
        [(-0.55, 0.42, 0.34), (0.55, 0.42, 0.34), (0.55, 0.42, 1.14), (-0.55, 0.42, 1.14)],
        [(-0.5, 1.02, 0.34), (0.5, 1.02, 0.34), (0.42, 0.72, 1.02), (-0.42, 0.72, 1.02)],
    ]).paint("bootLeather")
    m.box(1.14, 0.2, 0.2).at(0, 0.92, 0.32).paint("furPale")
    for z, y in ((0.56, 0.98), (0.76, 0.9)):
        m.box(0.7, 0.05, 0.06).at(0, y, z).paint("bootStitch")
    m.box(1.12, 1.3, 0.14).at(0, 0, -1.08).paint("bootLeatherLight")
    for x in (-0.38, 0.0, 0.38):
        m.cylinder(0.08, 0.05, 8).tilt(x=90).at(x, 1.1, -1.0).paint("brass")
    for x in (-0.94, 0.94):
        m.box(0.12, 2.06, 0.12).at(x, 0, -1.04).paint("bootLeatherDark")
    m.prism(2.3, 0.62, 1.7).at(0, 1.94, -0.36).paint("feltBlue")
    m.prism(2.44, 0.52, 1.56).at(0, 2.08, -0.36).paint("snow")
    # Socks on a string, five pairs and one over.
    for i in range(5):
        x = -0.72 + i * 0.36
        m.box(0.13, 0.24, 0.05).at(x, 1.62, 0.48).paint(("feltRed", "sunGold", "feltBlue")[i % 3])
        m.box(0.13, 0.09, 0.15).at(x, 1.6, 0.52).paint(("feltRed", "sunGold", "feltBlue")[i % 3])
    m.box(1.84, 0.03, 0.03).at(0, 1.86, 0.47).paint("rope")
    lamp(m, 0.78, 1.9, -0.2, "bootLeatherDark", "lampPaper")


def hammock_bed(m):
    # A hammock between two spars, with a fringe, and a rope to pull it by.
    for z, high, lean in ((-1.16, 2.2, 7), (1.16, 1.44, -7)):
        m.cylinder(0.1, high, 6, top=0.07).tilt(x=lean).at(0, 0, z).paint("wreckTar")
        m.box(0.5, 0.1, 0.24).at(0, 0, z).paint("wreckDeckDark")
    rings = []
    for i in range(7):
        t = i / 6
        z = -1.0 + 2.0 * t
        sag = 0.62 * (1 - (2 * t - 1) ** 2)
        half = 0.1 + 0.42 * math.sin(math.pi * t)
        y = 1.36 - sag
        rings.append([(-half, y + half * 0.5, z), (0, y, z), (half, y + half * 0.5, z), (0, y - 0.07, z)])
    m.loft(rings).paint("canvas")
    m.box(0.5, 0.13, 0.34).tilt(x=-20).at(0, 1.02, -0.52).paint("paintWhite")
    m.box(0.74, 0.1, 0.86).at(0, 0.88, 0.22).paint("canvasRed")
    m.box(0.76, 0.11, 0.14).at(0, 0.88, -0.16).paint("clothMustard")
    for side in (-1, 1):
        for i in range(5):
            m.box(0.03, 0.17, 0.05).at(side * (0.38 + 0.05 * (i % 2)), 0.76, -0.5 + i * 0.25).paint("rope")
    # What she rocks it by.
    m.box(0.86, 0.035, 0.035).tilt(z=-20).at(0.62, 0.88, 0.24).paint("rope")
    m.box(0.12, 0.12, 0.12).at(1.02, 0.7, 0.24).paint("rope")
    # An old sail over it, blue, or nobody could tell it from the deck.
    for i in range(4):
        x = -0.54 + i * 0.36
        m.box(0.37, 0.05, 1.3).tilt(z=6).at(x, 2.14 + x * 0.1, -0.6).paint(("clothNavy", "canvas")[i % 2])
    lamp(m, -0.44, 2.04, 0.1, "brass")


def bucket_bed(m):
    # A bed under a leaf of its own, and a bucket under the bed for whatever the leaf lets by.
    for x in (-0.46, 0.46):
        for z in (-0.84, 0.84):
            m.cylinder(0.07, 0.62, 6).at(x, 0, z).paint("steamRoot")
    m.box(1.08, 0.1, 1.92).at(0, 0.56, 0).paint("steamRootTop")
    bedding(m, 0.66, cover="steamLime", band="canvas")
    m.lathe([(0.17, 0), (0.24, 0.32)], 8).at(0, 0, 0.12).paint("iron")
    m.cylinder(0.2, 0.02, 8).at(0, 0.27, 0.12).paint("poolTurquoise")
    for x, z in ((0.86, 0.7), (1.04, 0.3)):
        m.lathe([(0.14, 0), (0.2, 0.26)], 7).at(x, 0, z).paint(("bronze", "clothTeal")[z > 0.5])
        m.cylinder(0.16, 0.02, 7).at(x, 0.22, z).paint("poolTurquoise")
    m.cylinder(0.09, 2.3, 6, top=0.06).tilt(x=8).at(-0.72, 0, -1.02).paint("steamGreen")
    with m.group() as leaf:
        for i, (wide, z) in enumerate(((0.5, -0.9), (1.1, -0.45), (1.36, 0.05), (1.1, 0.55), (0.5, 0.95))):
            m.box(wide * 1.6, 0.05, 0.5).tilt(x=-8 + i * 7).at(0, 0.06 - abs(z) * 0.18, z).paint(("steamBright", "steamGreen")[i % 2])
        m.box(0.07, 0.07, 2.1).at(0, 0.1, 0).paint("steamVein")
    leaf.tilt(z=-7).at(0.06, 2.3, -0.08)
    lamp(m, -0.5, 2.06, -0.5, "steamRoot", "lampPaper")


def screwed_bed(m):
    # Four great brass screws, a hood against the spray, and a strap for whoever does not object in time.
    m.box(1.4, 0.1, 2.3).paint("stormSlateDark")
    for x in (-0.52, 0.52):
        for z in (-0.9, 0.9):
            m.box(0.16, 0.86 if z < 0 else 0.7, 0.16).at(x, 0.1, z).paint("stormPlankDark")
            m.cylinder(0.15, 0.1, 8).at(x * 1.16, 0.1, z * 1.12).paint("brass")
            m.box(0.22, 0.04, 0.05).turn(x * 60).at(x * 1.16, 0.2, z * 1.12).paint("bronzeDark")
    m.box(1.12, 0.14, 1.9).at(0, 0.44, 0).paint("stormPlank")
    bedding(m, 0.58, cover="lampYellow", band="canvasRed")
    m.box(1.2, 0.08, 0.16).at(0, 0.86, 0.36).paint("bootLeather")
    m.box(0.2, 0.05, 0.22).at(0.2, 0.93, 0.36).paint("brass")
    for x in (-0.66, 0.66):
        m.box(0.12, 2.0, 0.12).at(x, 0.1, -1.0).paint("wetCopper")
        m.box(0.12, 1.7, 0.12).at(x, 0.1, 0.1).paint("wetCopper")
    for i in range(3):
        m.box(1.6, 0.09, 0.56).tilt(x=-13).at(0, 2.06 - i * 0.12, -0.96 + i * 0.5).paint(("wetCopper", "copperGreen")[i % 2])
    lamp(m, -0.44, 1.98, -0.5, "wetCopperDark", "lampYellow")


def pegged_bed(m):
    # A camp bed with felt under its feet, and a fly of canvas that is turned down at night.
    for x in (-0.5, 0.5):
        for z in (-0.86, 0, 0.86):
            m.box(0.08, 0.5, 0.08).tilt(z=(1 if x > 0 else -1) * 12).at(x, 0.02, z).paint("woodPale")
            m.box(0.2, 0.05, 0.2).at(x * 1.02, 0, z).paint("feltRed")
        m.box(0.09, 0.09, 2.0).at(x, 0.48, 0).paint("woodPale")
    m.box(1.0, 0.06, 1.94).at(0, 0.5, 0).paint("gardenWallTop")
    bedding(m, 0.56, cover="dawnRust", band="canvas")
    for x in (-0.72, 0.72):
        m.box(0.09, 2.2, 0.09).at(x, 0, -1.0).paint("woodPale")
        m.box(0.07, 1.7, 0.07).at(x, 0, 0.24).paint("woodPale")
        m.box(0.03, 0.8, 0.03).tilt(x=-40).at(x, 0.02, 0.86).paint("rope")
        m.box(0.08, 0.16, 0.08).at(x, 0, 0.9).paint("woodPale")
    for i, z in enumerate((-0.9, -0.5, -0.1, 0.3)):
        m.box(1.66, 0.06, 0.46).tilt(x=20).at(0, 2.14 - i * 0.15, z).paint(("canvas", "furShade")[i % 2])
    for i in range(6):
        m.box(0.2, 0.16, 0.04).at(-0.69 + i * 0.276, 1.46, 0.5).paint(("canvas", "dawnRust")[i % 2])
    lamp(m, -0.46, 2.0, -0.6, "iron", "lampPaper")


def knotted_bed(m):
    # A hammock like any other, with two straps over it, three knots in each, and a net under it.
    for z, high, lean in ((-1.16, 2.1, 6), (1.16, 1.5, -6)):
        m.cylinder(0.1, high, 6, top=0.08).tilt(x=lean).at(0, 0, z).paint("paintWhite")
        m.box(0.16, 0.2, 0.16).at(0, high * 0.6, z * (1 - lean * 0.006)).paint("parasolRed")
        m.box(0.6, 0.1, 0.3).at(0, 0, z).paint("clothNavy")
    rings = []
    for i in range(7):
        t = i / 6
        z = -1.0 + 2.0 * t
        half = 0.1 + 0.42 * math.sin(math.pi * t)
        y = 1.32 - 0.56 * (1 - (2 * t - 1) ** 2)
        rings.append([(-half, y + half * 0.5, z), (0, y, z), (half, y + half * 0.5, z), (0, y - 0.07, z)])
    m.loft(rings).paint("wallBlue")
    m.box(0.5, 0.13, 0.34).tilt(x=-20).at(0, 1.02, -0.52).paint("paintWhite")
    m.box(0.72, 0.1, 0.86).at(0, 0.9, 0.22).paint("cloudWhite")
    for z in (-0.02, 0.44):
        m.box(0.96, 0.05, 0.09).at(0, 1.01, z).paint("rope")
        for x in (-0.3, 0.0, 0.3):
            m.ball(0.07).at(x, 1.07, z).paint("rope")
    for x in (-0.5, 0.0, 0.5):
        m.box(0.03, 0.03, 1.9).at(x, 0.2, 0).paint("rope")
    for z in (-0.7, 0.0, 0.7):
        m.box(1.1, 0.03, 0.03).at(0, 0.2, z).paint("rope")
    lamp(m, -0.3, 1.98, -0.96, "brass")


BEDS = (riser_bed, dry_bed, molar_bed, lace_bed, hammock_bed, bucket_bed, screwed_bed, pegged_bed, knotted_bed)


@model("inn-bed", GROUP, variants=len(BEDS))
def inn_bed(m, v):
    BEDS[v](m)


@model("inn-sign", GROUP, sits="wall")
def inn_sign(m, v):
    """A folded blanket on a bracket, over the door of the Spare Blanket. The wall is at z = 0."""
    m.box(0.07, 0.07, 0.96).at(0, 2.5, 0.48).paint("iron")
    m.box(0.05, 0.4, 0.05).tilt(x=48).at(0, 2.2, 0.1).paint("iron")
    for z in (0.32, 0.84):
        m.box(0.03, 0.14, 0.03).at(0, 2.37, z).paint("iron")
    m.box(0.09, 0.62, 0.74).at(0, 1.76, 0.58).paint("canvasBlue")
    for y in (1.86, 2.14):
        m.box(0.1, 0.09, 0.75).at(0, y, 0.58).paint("sunGold")
    for i in range(5):
        m.box(0.07, 0.09, 0.06).at(0, 1.68, 0.28 + i * 0.15).paint("canvas")
    lamp(m, 0, 2.5, 1.06, "iron")


# --- What people carry ---------------------------------------------------------------


def thing(name, sits="joint"):
    return model("walker-" + name, GROUP, sits=sits)


@thing("crate")
def walker_crate(m, v):
    """Held before the chest in both arms, its middle at the hands."""
    m.box(0.56, 0.4, 0.42).at(0, -0.16, 0.12).paint("crateDark")
    for y in (-0.15, 0.13):
        m.box(0.59, 0.1, 0.45).at(0, y, 0.12).paint("crate")
    m.box(0.46, 0.06, 0.32).at(0, 0.22, 0.12).paint("coralOrange")


@thing("tray")
def walker_tray(m, v):
    """A tray of loaves, with a cloth under them."""
    m.box(0.72, 0.05, 0.44).at(0, -0.02, 0.14).paint("woodPale")
    m.box(0.6, 0.03, 0.4).at(0, 0.03, 0.14).paint("paintWhite")
    for x, z, turn in ((-0.2, 0.04, 20), (0.03, 0.06, 4), (0.23, 0.05, -16), (-0.1, 0.24, 70), (0.14, 0.24, 96)):
        m.lathe([(0.0, 0), (0.085, 0.03), (0.08, 0.09), (0.0, 0.13)], 6).scale(1, 1, 1.7).turn(turn).at(x, 0.05, z).paint("crate")
        m.box(0.13, 0.02, 0.035).turn(turn).at(x, 0.165, z).paint("woodPale")


@thing("basket")
def walker_basket(m, v):
    """Wet washing, with a sleeve over the side."""
    m.loft([
        [(-0.2, -0.16, -0.02), (0.2, -0.16, -0.02), (0.2, -0.16, 0.26), (-0.2, -0.16, 0.26)],
        [(-0.31, 0.12, -0.08), (0.31, 0.12, -0.08), (0.31, 0.12, 0.34), (-0.31, 0.12, 0.34)],
    ]).paint("rope")
    m.box(0.66, 0.05, 0.46).at(0, 0.09, 0.13).paint("crateDark")
    for x, z, colour in ((-0.14, 0.08, "paintWhite"), (0.13, 0.1, "canvasRed"), (0.0, 0.22, "wallBlue")):
        m.ball(0.13).scale(1, 0.7, 1).at(x, 0.08, z).paint(colour)
    m.box(0.1, 0.26, 0.05).at(0.24, -0.1, 0.35).paint("canvasRed")


@thing("broom")
def walker_broom(m, v):
    """Up from the fist by an arm's length, and down to the ground before the feet."""
    m.cylinder(0.022, 1.36, 5).at(0, -0.72, 0).paint("woodPale")
    m.lathe([(0.17, -0.98), (0.15, -0.86), (0.04, -0.62)], 7).scale(1.2, 1, 0.7).paint("clothMustard")
    m.box(0.16, 0.05, 0.1).at(0, -0.74, 0).paint("canvasRed")


@thing("rod", sits="free")
def walker_rod(m, v):
    """A plain old rod with its line up, as nobody has ever seen it otherwise."""
    m.cylinder(0.022, 0.46, 5).at(0, -0.2, 0).paint("post")
    m.cylinder(0.014, 1.5, 4, top=0.006).at(0, 0.26, 0).paint("bogWood")
    m.cylinder(0.06, 0.05, 7).tilt(z=90).at(0.03, 0.02, 0).paint("iron")


@thing("net", sits="ground")
def walker_net(m, v):
    """The half of a net that lies over one of the two who mend it, and the box they sit on. The other half comes to meet it."""
    m.box(0.52, 0.4, 0.4).at(0, 0, -0.06).paint("crateDark")
    for y in (0.03, 0.26):
        m.box(0.55, 0.1, 0.43).at(0, y, -0.06).paint("crate")
    # Over the knees, down, and along the ground.
    for i in range(6):
        x = -0.4 + i * 0.16
        m.box(0.025, 0.025, 0.44).at(x, 0.63 - (i % 2) * 0.02, 0.3).paint("net")
        m.box(0.025, 0.6, 0.025).tilt(x=14).at(x, 0.03, 0.62).paint("net")
        m.box(0.025, 0.025, 0.94).at(x, 0.03, 1.08).paint("net")
    for z in (0.14, 0.3, 0.46):
        m.box(0.86, 0.025, 0.025).at(0, 0.64, z).paint("net")
    for y in (0.2, 0.4):
        m.box(0.86, 0.025, 0.025).at(0, y, 0.6).paint("net")
    for k, z in enumerate((0.74, 0.92, 1.1, 1.28, 1.46)):
        m.box(0.88 + 0.05 * (k % 2), 0.025, 0.025).at(0.02 * (k % 2), 0.04, z).paint("net")
    for i, x in enumerate((-0.44, -0.16, 0.14, 0.42)):
        m.box(0.1, 0.09, 0.1).turn(i * 20).at(x, 0.02, 1.2 + 0.1 * (i % 2)).paint(("canvasRed", "canvas")[i % 2])


@thing("leaves", sits="ground")
def walker_leaves(m, v):
    """Nine leaves that keep together, a little off the ground, wherever they are going."""
    for i in range(9):
        a = i * 2.4
        r = 0.1 + 0.26 * (i / 9)
        m.box(0.13, 0.025, 0.09).turn(i * 53).tilt(z=(i % 3 - 1) * 24, x=(i % 2) * 18).at(
            math.cos(a) * r, 0.02 + (i % 4) * 0.035, math.sin(a) * r
        ).paint(("mapleOrange", "leafLitter", "mapleGold", "maple")[i % 4])


# --- What Petra gives, which is not for sale ----------------------------------------------


@bobber("price-tag")
def price_tag(m, v):
    """A cork with the label still on it. There is no price on the label."""
    m.lathe([(0.1, -0.12), (0.15, -0.03), (0.14, 0.1), (0.1, 0.14)], 8).paint("crate")
    m.lathe([(0.152, -0.01), (0.15, 0.04)], 8).paint("paintRed")
    m.cylinder(0.025, 0.1, 5).at(0, 0.13, 0).paint("post")
    m.box(0.22, 0.16, 0.03).tilt(z=-24).at(0.17, 0.1, 0.06).paint("paintWhite")
    m.box(0.13, 0.03, 0.02).tilt(z=-24).at(0.18, 0.17, 0.08).paint("inkIndigo")
    m.box(0.12, 0.02, 0.02).tilt(z=30).at(0.05, 0.2, 0.05).paint("rope")


@decor("stall-for-one")
def stall_for_one(m, v):
    """Her stall, small enough for a fish to stand behind, with one bucket out."""
    for x in (-0.42, 0.42):
        for z in (-0.2, 0.2):
            m.box(0.05, 0.92 if z < 0 else 0.8, 0.05).at(x, 0, z).paint("post")
    m.box(0.94, 0.3, 0.46).at(0, 0.06, 0).paint("plank")
    m.box(1.0, 0.05, 0.54).at(0, 0.36, 0).paint("woodPale")
    for i in range(6):
        m.box(0.175, 0.04, 0.66).tilt(x=14).at(-0.44 + i * 0.176, 0.84, 0.02).paint(("canvasRed", "canvas")[i % 2])
    for x, colour in ((-0.28, "fishBlue"), (-0.06, "coralOrange"), (0.16, "fishSilver")):
        m.box(0.14, 0.05, 0.24).turn(14).at(x, 0.41, 0).paint(colour)
    m.box(0.16, 0.14, 0.02).at(0.36, 0.42, 0.16).paint("paintWhite")
    m.lathe([(0.08, 0), (0.12, 0.17)], 7).at(0.62, 0, 0.16).paint("iron")
    m.cylinder(0.1, 0.02, 7).at(0.62, 0.14, 0.16).paint("poolTurquoise")


@hat("boater")
def hat_boater(m, v):
    """The straw hat she wears on market days, with the ticket of a sprat in the band."""
    m.cylinder(0.42, 0.045, 10).at(0, TOP, 0).paint("woodPale").use("tint")
    m.cylinder(0.255, 0.17, 10).at(0, TOP + 0.03, 0).paint("woodPale").use("tint")
    m.cylinder(0.265, 0.075, 10).at(0, TOP + 0.045, 0).paint("canvasRed").use("trim")
    m.box(0.15, 0.13, 0.025).tilt(z=12).at(0.12, TOP + 0.05, 0.255).paint("paintWhite")
    m.box(0.09, 0.025, 0.02).tilt(z=12).at(0.12, TOP + 0.11, 0.272).paint("inkIndigo")
