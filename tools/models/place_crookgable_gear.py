"""
What Crookgable gives (task 5.133): the rod of the Quiet Hands, what the Blind Market has on
its boards for a wardrobe, a line and an aquarium, and two pieces of furniture that are not
what they look like.
"""

import math

from aquarium import decor
from bobbers import bobber
from character import back, neck, straps
from furniture import dyed, piece
from kit import model
from rods import TIP, bent, grip, length, plate, reel, ring_on, rod, stick
from townsfolk import FRONT
from wear_more import mask, tint, trim

INK = "nightDeep"


@rod("softshoe-rod")
def softshoe_rod(m, v):
    """Black from end to end and bound in cloth, so that it says nothing. The one ring that shines is behind the hand."""
    for i, (a, b, r) in enumerate(((0.12, 0.52, 0.062), (0.52, 0.96, 0.052), (0.96, 1.42, 0.042), (1.42, TIP, 0.03))):
        length(m, r, r * 0.84, a, b, (INK, "stormSlateDeep")[i % 2], 6)
    for z in (0.52, 0.96, 1.42):
        for k in range(3):
            ring_on(m, z - 0.05 + k * 0.05, ("clothPurple", "glimCapDark")[k % 2], 0.078 - z * 0.014, 0.045)
    # A slipper hung under it, sole down and toe up, where another rod would have a foot.
    m.box(0.13, 0.05, 0.5).at(0, -0.27, 0.62).paint("feltRed")
    m.box(0.12, 0.13, 0.22).at(0, -0.22, 0.5).paint(INK)
    m.box(0.12, 0.08, 0.2).at(0, -0.22, 0.74).paint("clothPurple")
    m.box(0.09, 0.09, 0.07).at(0, -0.17, 0.88).paint("feltRed")
    for z in (0.44, 0.76):
        m.box(0.03, 0.14, 0.04).at(0, -0.16, z).paint("glimCapDark")
    # The end of a scarf, which moves when nothing else does.
    stick(m, (1.36, -0.03), (1.1, -0.3), "clothPurple", 0.07, 0.03)
    m.box(0.09, 0.11, 0.09).at(0, -0.12, 1.66).paint("paneViolet").use("lamp")
    grip(m, "wreckTar", 0.07)
    ring_on(m, 0.1, "brass", 0.086, 0.04)
    reel(m, "stormSlateDeep", "paneViolet", 0.11, 0.24, -0.15)


@rod("second-pocket-rod")
def second_pocket_rod(m, v):
    """
    A coat with a rod in it. It hangs from the shaft, one sleeve up, and shows its lining: one
    pocket with a button, as on any coat, and the other, with a tail that looks out of it.
    """
    length(m, 0.058, 0.046, 0.12, 0.96, "wreckTar", 6)
    length(m, 0.046, 0.026, 0.96, TIP, "clothPurple", 6)
    # A hanger, with a hook that goes round the shaft.
    bent(m, [(0.44, -0.16), (0.96, -0.08), (1.5, -0.16)], "brass", 0.03)
    # The back of it, then the lining, and a lapel to each side that has fallen open.
    plate(m, [(0.42, -0.13), (0.96, -0.05), (1.52, -0.13), (1.44, -0.46), (0.96, -0.49), (0.5, -0.46)], INK, 0.05)
    for side in (-1, 1):
        plate(m, [(0.5, -0.15), (0.96, -0.08), (1.44, -0.15), (1.38, -0.44), (0.96, -0.47), (0.56, -0.44)], "clothPurple", 0.03, side * 0.045)
        plate(m, [(0.42, -0.13), (0.7, -0.09), (0.62, -0.46), (0.48, -0.5)], INK, 0.05, side * 0.085)
        plate(m, [(1.24, -0.09), (1.52, -0.13), (1.46, -0.5), (1.32, -0.46)], INK, 0.05, side * 0.085)
        # The pocket that is on the bill.
        plate(m, [(0.72, -0.26), (0.92, -0.26), (0.92, -0.42), (0.72, -0.42)], "glimCapDark", 0.03, side * 0.07)
        m.box(0.02, 0.045, 0.045).at(side * 0.09, -0.32, 0.82).paint("crownGold")
        # And the second one, which bulges, with a gold thread along its edge and a tail out of it.
        plate(m, [(0.98, -0.26), (1.22, -0.26), (1.2, -0.44), (1.0, -0.44)], "oddRose", 0.05, side * 0.08)
        plate(m, [(0.97, -0.24), (1.23, -0.24), (1.23, -0.27), (0.97, -0.27)], "crownGold", 0.06, side * 0.08)
        plate(m, [(1.08, -0.25), (1.13, -0.25), (1.2, -0.12), (1.12, -0.15), (1.04, -0.1)], "paneRose", 0.04, side * 0.07).use("glow")
    # One sleeve up over the shaft, as if it had a question, with a cuff and nobody's hand.
    plate(m, [(1.26, 0.02), (1.5, 0.02), (1.36, 0.42), (1.14, 0.36)], INK, 0.12)
    plate(m, [(1.15, 0.33), (1.36, 0.39), (1.33, 0.48), (1.12, 0.42)], "crownGold", 0.14)
    # And one that hangs down behind.
    plate(m, [(0.42, -0.14), (0.56, -0.12), (0.4, -0.48), (0.24, -0.46)], INK, 0.12)
    # A bill on a string, for a coat with one pocket.
    stick(m, (1.6, -0.03), (1.66, -0.16), "rope", 0.012)
    plate(m, [(1.6, -0.16), (1.72, -0.18), (1.7, -0.32), (1.58, -0.3)], "ivoryLight", 0.03)
    for z in (0.96, 1.3, 1.62):
        ring_on(m, z, "brass", 0.066 - (z - 0.96) * 0.022, 0.04)
    grip(m, INK, 0.066)
    ring_on(m, 0.1, "crownGold", 0.082, 0.04)
    reel(m, "clothPurple", "crownGold", 0.115, 0.26, -0.16)


@rod("day-job-rod", 2)
def day_job_rod(m, v):
    """
    By day a plain cane: a crook, a rubber foot and a name on a small brass plate, all of it
    respectable. By night the crook lies back, and out of the cane comes a grapnel with three
    great hooks, a rope wound about the shaft and a violet light that is no lamp.
    """
    if v == 0:
        for i, (a, b, r) in enumerate(((0.12, 0.7, 0.052), (0.7, 1.3, 0.044), (1.3, TIP - 0.08, 0.036))):
            length(m, r, r * 0.88, a, b, ("boxWood", "boxWoodDark")[i % 2], 6)
        ring_on(m, 0.7, "brass", 0.066, 0.07)
        ring_on(m, 1.3, "brass", 0.056, 0.05)
        length(m, 0.045, 0.03, TIP - 0.1, TIP, "wreckTar", 6)
        # The crook, under the hand as on any umbrella, and the plate.
        bent(m, [(-0.24, 0.0), (-0.36, -0.06), (-0.42, -0.2), (-0.34, -0.34), (-0.2, -0.34)], "boxWoodDark", 0.055, 0.05, 6)
        ring_on(m, -0.18, "brass", 0.07, 0.05)
        m.box(0.03, 0.09, 0.26).at(0.05, -0.04, 0.44).paint("brass")
        m.box(0.02, 0.02, 0.16).at(0.07, 0.0, 0.44).paint("boxWoodDark")
        # A bowler that somebody hung on it, with a sandwich in the band.
        with m.group() as hat:
            m.lathe([(0.21, 0.0), (0.21, 0.03), (0.13, 0.04), (0.13, 0.12), (0.08, 0.18), (0.0, 0.19)], 9).paint("wreckTar")
            m.lathe([(0.136, 0.045), (0.136, 0.075)], 9).paint("clothGrey")
        hat.tilt(x=8).scale(1.35, 1.5, 1.35).at(0, 0.03, 1.06)
        # And the case that goes with it, hung by its handle. There is nothing in it.
        bent(m, [(0.62, -0.05), (0.64, -0.13), (0.86, -0.13), (0.88, -0.05)], "bootLeatherDark", 0.02)
        plate(m, [(0.52, -0.13), (0.98, -0.13), (0.98, -0.44), (0.52, -0.44)], "bootLeather", 0.13)
        plate(m, [(0.52, -0.21), (0.98, -0.21), (0.98, -0.25), (0.52, -0.25)], "bootLeatherDark", 0.15)
        for z in (0.62, 0.88):
            m.box(0.17, 0.07, 0.05).at(0, -0.27, z).paint("brass")
        grip(m, "bootLeather", 0.062)
        reel(m, "brass", "ivoryLight", 0.1, 0.24, -0.15)
        return
    for i, (a, b, r) in enumerate(((0.12, 0.7, 0.058), (0.7, 1.3, 0.05), (1.3, TIP, 0.036))):
        length(m, r, r * 0.88, a, b, (INK, "stormSlateDeep")[i % 2], 6)
    bent(m, [(-0.24, 0.0), (-0.36, -0.06), (-0.42, -0.2), (-0.34, -0.34), (-0.2, -0.34)], INK, 0.055, 0.05)
    # A rope in four turns, and its loose end.
    for i in range(4):
        ring_on(m, 0.52 + i * 0.12, ("rope", "woodPale")[i % 2], 0.092, 0.1)
    bent(m, [(0.92, -0.08), (0.98, -0.3), (1.12, -0.36), (1.3, -0.26), (1.44, -0.06)], "rope", 0.024)
    # The grapnel: three hooks out of one collar, bent back and sharp, and a fourth to the side.
    length(m, 0.09, 0.075, 1.36, 1.56, "iron", 6)
    ring_on(m, 1.38, "crownGold", 0.105, 0.05)
    for up in (1, -1):
        bent(m, [(1.5, up * 0.04), (1.72, up * 0.14), (1.78, up * 0.28), (1.64, up * 0.4), (1.42, up * 0.42)], "stormSlateTop", 0.048, 0.036)
        plate(m, [(1.44, up * 0.34), (1.5, up * 0.42), (1.44, up * 0.5), (1.18, up * 0.41)], "cloudWhite", 0.06)
    for side in (-1, 1):
        stick(m, (1.5, 0.0), (1.66, 0.0), "stormSlateTop", 0.04, 0.036, 4, side * 0.04, side * 0.2)
        stick(m, (1.66, 0.0), (1.44, 0.0), "cloudWhite", 0.036, 0.01, 4, side * 0.2, side * 0.27)
    # Where the name was: a slit that somebody looks out of.
    for side in (-1, 1):
        m.box(0.03, 0.06, 0.24).at(side * 0.055, -0.03, 1.12).paint("paneViolet").use("lamp")
    # Smoke that has caught on it.
    plate(m, [(0.2, 0.06), (0.52, 0.09), (0.36, 0.22), (0.16, 0.26), (0.0, 0.4), (0.06, 0.2)], "clothPurple", 0.05)
    grip(m, "wreckTar", 0.068)
    ring_on(m, 0.1, "crownGold", 0.084, 0.04)
    reel(m, INK, "paneViolet", 0.12, 0.28, -0.17)


# --- What Seraphine Veil has ---------------------------------------------------------------


@rod("likewise-rod")
def likewise_rod(m, v):
    """
    A frame of crossed laths that opens and shuts, as one copies a drawing with: a pencil held on
    top, and under it the sheet, with a fish on it twice.
    """
    length(m, 0.05, 0.03, 0.12, TIP, "slateViolet", 5)
    # Three crosses, each smaller than the last.
    spots = [(0.5, 0.26), (0.92, 0.22), (1.3, 0.17), (1.62, 0.12)]
    for (z0, w0), (z1, w1) in zip(spots, spots[1:]):
        for s in (-1, 1):
            stick(m, (z0, s * w0), (z1, -s * w1), ("boxWoodLight", "ivoryLight")[s > 0], 0.034, 0.03, 4, s * 0.045, s * 0.045)
        m.box(0.17, 0.08, 0.08).at(0, -0.04, (z0 + z1) / 2).paint("crownGold")
    for z, w in spots:
        for s in (-1, 1):
            m.box(0.15, 0.075, 0.075).at(0, s * w - 0.037, z).paint("crownGold")
    # The pencil, with its rubber to the hand.
    stick(m, (0.62, 0.36), (1.42, 0.26), "sunGold", 0.062, 0.062, 6)
    stick(m, (0.54, 0.37), (0.62, 0.36), "coralPink", 0.066, 0.066, 6)
    stick(m, (0.6, 0.363), (0.65, 0.357), "brass", 0.07, 0.07, 6)
    stick(m, (1.42, 0.26), (1.56, 0.243), "woodPale", 0.06, 0.028, 6)
    stick(m, (1.55, 0.244), (1.63, 0.234), "iron", 0.028, 0.008, 5)
    # The sheet, and what is on both sides of it.
    plate(m, [(0.56, -0.24), (1.14, -0.2), (1.16, -0.48), (0.58, -0.5)], "pillowWhite", 0.05)
    for z in (0.72, 0.99):
        plate(m, [(z - 0.1, -0.36), (z, -0.3), (z + 0.08, -0.35), (z, -0.41)], "clothGrey", 0.07)
        plate(m, [(z - 0.09, -0.36), (z - 0.14, -0.31), (z - 0.14, -0.41)], "clothGrey", 0.07)
    for z in (0.62, 1.08):
        m.box(0.09, 0.08, 0.05).at(0, -0.25, z).paint("crownGold")
    grip(m, "clothGrey", 0.066)
    for z in (-0.02, 0.1):
        ring_on(m, z, "crownGold", 0.08, 0.035)
    reel(m, "slateViolet", "crownGold", 0.11, 0.24, -0.15)


@mask("deephood")
def deephood(m, v):
    """A hood with room in it for a second thought."""
    tint(m.box(0.6, 0.16, 0.58).at(0, 0.43, -0.02), INK)
    tint(m.box(0.6, 0.56, 0.12).at(0, -0.08, -0.27), INK)
    for x in (-0.28, 0.28):
        tint(m.box(0.08, 0.56, 0.66).at(x, -0.08, 0.04), INK)
        trim(m.box(0.1, 0.54, 0.06).at(x, -0.07, 0.38), "clothPurple")
    trim(m.box(0.6, 0.08, 0.06).at(0, 0.5, 0.38), "clothPurple")
    tint(m.box(0.6, 0.12, 0.26).at(0, 0.45, 0.24), INK)
    with m.group() as point:
        tint(m.pyramid(0.44, 0.3, 0.44), INK)
    point.at(0, 0.57, -0.12).tilt(x=-26)


@mask("weathercock")
def weathercock_hat(m, v):
    """A small brass cock on a small black cap. It turns to whoever is not telling the truth."""
    tint(m.lathe([(0.29, 0.4), (0.3, 0.48), (0.2, 0.58), (0.0, 0.6)], 9), INK)
    trim(m.lathe([(0.305, 0.4), (0.305, 0.45)], 9), "clothPurple")
    m.cylinder(0.025, 0.26, 5).at(0, 0.58, 0).paint("iron")
    m.box(0.34, 0.03, 0.03).at(0, 0.7, 0).paint("iron")
    m.box(0.03, 0.03, 0.34).at(0, 0.7, 0).paint("iron")
    with m.group() as cock:
        for outline, colour in (
            ([(-0.12, 0), (0.08, -0.01), (0.18, 0.13), (0.14, 0.22), (0.02, 0.13), (-0.1, 0.16)], "brass"),
            ([(-0.1, 0.05), (-0.08, 0.16), (-0.2, 0.32), (-0.31, 0.22), (-0.26, 0.09)], "crownGoldDark"),
        ):
            m.loft([[(x, y, z) for x, y in outline] for z in (-0.03, 0.03)]).paint(colour)
        m.box(0.09, 0.07, 0.05).at(0.15, 0.21, 0).paint("canvasRed")
        m.box(0.07, 0.04, 0.04).at(0.23, 0.14, 0).paint("lampYellow")
    cock.at(0, 0.82, 0).turn(-35)


@model("glasses-halfmask", "character", sits="joint")
def halfmask(m, v):
    """Half a mask. The other half is thought to be about the town somewhere."""
    z = FRONT + 0.03
    tint(m.box(0.48, 0.17, 0.05).at(0, 0.17, z), INK)
    for x in (-0.11, 0.11):
        m.box(0.11, 0.08, 0.03).at(x, 0.215, z + 0.025).paint("ivoryLight")
        m.box(0.055, 0.08, 0.03).at(x, 0.215, z + 0.035).paint("eye")
    for x in (-0.24, 0.24):
        tint(m.box(0.1, 0.1, 0.05).at(x, 0.3, z).tilt(z=-30 if x > 0 else 30), INK)
        tint(m.box(0.03, 0.05, 0.44).at(x, 0.23, 0), INK)
    m.box(0.05, 0.05, 0.03).at(0, 0.31, z + 0.03).paint("paneViolet")


@neck("hushscarf")
def hushscarf(m, v):
    """A scarf that comes up over the mouth. One is understood perfectly well without it."""
    tint(m.box(0.58, 0.17, 0.5).at(0, 0.5, 0.0), "clothPurple")
    tint(m.box(0.53, 0.2, 0.14).at(0, 0.6, 0.2), "clothPurple")
    trim(m.box(0.54, 0.05, 0.145).at(0, 0.62, 0.2), INK)
    with m.group() as tail:
        tint(m.box(0.17, 0.52, 0.05).at(0, -0.52, 0), "clothPurple")
        trim(m.box(0.175, 0.06, 0.055).at(0, -0.46, 0), INK)
    tail.at(-0.12, 0.54, -0.26).tilt(x=12)


@back("roofcloak")
def roofcloak(m, v):
    """A short cloak, cut like slates, for jumping in. It arrives a moment after its owner."""
    for i in range(4):
        y, wide = 0.44 - i * 0.16, 0.5 + i * 0.07
        with m.group() as row:
            (tint if i % 2 == 0 else trim)(m.box(wide, 0.2, 0.05), INK if i % 2 == 0 else "glimCapDark")
            for k in range(3):
                tint(m.box(wide / 3 - 0.03, 0.06, 0.05).at((k - 1) * wide / 3, -0.05, 0), INK)
        row.at(0, y, -0.06 - i * 0.05).tilt(x=14)
    tint(m.box(0.54, 0.1, 0.34).at(0, 0.56, 0.06), INK)
    m.box(0.09, 0.09, 0.04).at(0, 0.54, 0.25).paint("paneViolet")
    straps(m)


# --- What floats at the end of a line -------------------------------------------------------


@bobber("loose-brick")
def loose_brick(m, v):
    m.box(0.36, 0.17, 0.2).at(0, -0.06, 0).tilt(z=8).paint("foundryBrick")
    m.box(0.37, 0.04, 0.21).at(0, 0.0, 0).tilt(z=8).paint("foundryBrickDark")
    m.box(0.14, 0.05, 0.1).at(0.05, 0.12, 0).tilt(z=8).paint("ivoryShade")
    m.cylinder(0.02, 0.1, 5).at(0, 0.13, 0).paint("iron")


@bobber("spare-key")
def spare_key(m, v):
    m.cylinder(0.13, 0.08, 8).at(0, -0.06, 0).paint("woodPale")
    m.box(0.07, 0.34, 0.06).at(0, 0.02, 0).paint("brass")
    for y in (0.06, 0.15):
        m.box(0.13, 0.05, 0.06).at(0.08, y, 0).paint("brass")
    for x, y, w, h in ((-0.09, 0.36, 0.05, 0.16), (0.09, 0.36, 0.05, 0.16), (0, 0.34, 0.22, 0.05), (0, 0.5, 0.22, 0.05)):
        m.box(w, h, 0.06).at(x, y, 0).paint("crownGold")


@bobber("dark-lantern")
def dark_lantern(m, v):
    m.box(0.24, 0.05, 0.24).at(0, -0.06, 0).paint("iron")
    m.box(0.18, 0.22, 0.18).at(0, -0.01, 0).paint("paneRose").use("lamp")
    m.box(0.1, 0.22, 0.03).at(-0.05, -0.01, 0.1).paint("stormSlateDeep")
    for x in (-0.1, 0.1):
        m.box(0.03, 0.22, 0.2).at(x, -0.01, 0).paint("stormSlateDeep")
    m.pyramid(0.28, 0.13, 0.28).at(0, 0.21, 0).paint("iron")
    m.box(0.1, 0.03, 0.03).at(0, 0.36, 0).paint("brass")


# --- What stands in a tank --------------------------------------------------------------------


@decor("shut-door")
def shut_door(m, v):
    """A door, in its frame, with nothing on either side of it. The fish have stopped trying."""
    m.box(1.0, 0.1, 0.5).paint("stormSlateLight")
    for x in (-0.38, 0.38):
        m.box(0.13, 1.14, 0.2).at(x, 0.08, 0).paint("stormSlateDark")
    m.box(0.95, 0.15, 0.24).at(0, 1.2, 0).paint("stormSlateDark")
    m.box(0.63, 1.12, 0.1).at(0, 0.09, 0).paint("glimCapDark")
    for y in (0.34, 0.88):
        m.box(0.56, 0.07, 0.13).at(0, y, 0).paint("iron")
    m.box(0.1, 0.12, 0.14).at(0.18, 0.6, 0).paint("brass")
    m.box(0.14, 0.08, 0.12).at(0, 1.04, 0).paint("eye")


@decor("little-watch")
def little_watch(m, v):
    """The box of the Watch, a fish high, striped, and faced the wrong way."""
    m.box(0.72, 0.08, 0.66).paint("stormSlateLight")
    m.box(0.56, 0.72, 0.5).at(0, 0.08, 0).paint("clothNavy")
    for x in (-0.2, 0.0, 0.2):
        m.box(0.1, 0.72, 0.03).at(x, 0.08, -0.25).paint("ivoryShade")
    m.box(0.26, 0.5, 0.03).at(0, 0.08, -0.265).paint("eye")
    m.box(0.68, 0.07, 0.62).at(0, 0.8, 0).paint("clothNavy")
    m.pyramid(0.66, 0.4, 0.6).at(0, 0.87, 0).paint("stormSlateDeep")
    m.ball(0.05).at(0, 1.24, 0).paint("brass")
    m.box(0.3, 0.2, 0.03).at(0, 0.42, 0.26).paint("lampPaper")
    m.box(0.12, 0.12, 0.03).at(0, 0.46, 0.275).paint(INK)


@decor("sack-of-names")
def sack_of_names(m, v):
    """A sack with labels on strings coming out of its neck: every name that somebody was glad to be rid of."""
    m.lathe([(0.3, 0), (0.42, 0.2), (0.36, 0.5), (0.13, 0.68)], 9).paint("canvas")
    m.lathe([(0.15, 0.66), (0.24, 0.84)], 9).paint("canvas")
    m.cylinder(0.16, 0.06, 9).at(0, 0.64, 0).paint("inkRed")
    for i in range(7):
        a = i / 7 * math.tau
        x, z, y = 0.44 * math.sin(a), 0.44 * math.cos(a), 0.14 + 0.13 * (i % 3)
        with m.group() as label:
            m.box(0.17, 0.12, 0.02).paint("lampPaper")
            m.box(0.11, 0.02, 0.01).at(0, 0.05, 0.015).paint(INK)
        label.turn(math.degrees(a)).at(x, y, z)


@decor("purple-chimney")
def purple_chimney(m, v):
    """A chimney pot. What comes out of it in the water is light."""
    m.box(0.56, 0.2, 0.56).paint("foundryBrickDark")
    for i in range(3):
        m.box(0.44, 0.22, 0.44).at(0.02 * i, 0.2 + i * 0.21, 0).turn(i * 6).paint(("foundryBrick", "foundryBrickDark")[i % 2])
    m.box(0.56, 0.09, 0.56).at(0.03, 0.83, 0).turn(12).paint("stormSlateDark")
    m.cylinder(0.16, 0.2, 8, top=0.13).at(0.03, 0.92, 0).paint("roof")
    m.ball(0.14).at(0.03, 1.02, 0).paint("paneViolet").use("lamp")
    m.ball(0.09).at(0.14, 1.26, 0.02).paint("glimCap").use("lamp")
    m.light(0.03, 1.2, 0)


@decor("short-story")
def short_story(m, v):
    """The Tall Story, cut short: three houses of the nine, and the lamp."""
    y = 0.05
    m.box(0.92, 0.06, 0.74).paint("stormSlateDark")
    for i, (wide, high, turn, wall, tile) in enumerate(((0.78, 0.36, 0, "foundryBrick", "roofDark"), (0.6, 0.32, 8, "stormPlankPale", "giantHairDark"), (0.42, 0.3, -9, "slateViolet", "glimCapDark"))):
        with m.group() as one:
            m.box(wide, high, wide * 0.8).paint(wall)
            m.box(wide + 0.14, 0.06, wide * 0.8 + 0.14).at(0, high, 0).paint(tile)
            for x in (-wide * 0.26, wide * 0.26) if i < 2 else ():
                m.box(0.13, 0.15, 0.03).at(x, 0.1, wide * 0.4).paint("windowLit").use("window")
        one.at(0.03 * i, y, 0).turn(turn)
        y += high + 0.05
    m.box(0.24, 0.18, 0.05).at(0.09, y - 0.26, 0.17).turn(-9).paint("paneRose").use("lamp")
    m.pyramid(0.6, 0.42, 0.52).at(0.06, y, 0).turn(-9).paint("glimCapDark")
    m.light(0.09, y - 0.1, 0.3)


# --- What stands in a house ---------------------------------------------------------------------


@piece("false-bookcase")
def false_bookcase(m, v):
    """Shelves with a door's hinges on one side. One of the books is a handle, and it is a dull one."""
    m.box(1.6, 1.9, 0.34).at(0, 0, -0.06).paint("bogWood")
    for i in range(4):
        y = 0.12 + i * 0.44
        m.box(1.4, 0.36, 0.04).at(0, y, 0.1).paint("eye")
        m.box(1.5, 0.07, 0.36).at(0, y - 0.07, 0.02).paint("wreckHull")
        x, k = -0.66, i
        while x < 0.6:
            wide = 0.09 + 0.03 * (k % 3)
            shape = m.box(wide - 0.01, 0.26 + 0.03 * (k * 5 % 4), 0.2).at(x + wide / 2, y, 0.1)
            if k % 3 == 0:
                dyed(shape)
            else:
                shape.paint(("clothNavy", "clothMustard", "steamDark", "ivoryShade", "clothPurple")[k * 7 % 5])
            x, k = x + wide, k + 1
    m.box(1.7, 0.12, 0.44).at(0, 1.9, -0.04).paint("wreckHull")
    # The dull one, pulled out by a finger's breadth, and the gap that the draught comes through.
    m.box(0.1, 0.3, 0.24).at(0.3, 1.0, 0.18).tilt(x=14).paint("stormPlankPale")
    m.box(0.03, 1.8, 0.03).at(-0.74, 0.04, 0.125).paint("windowLit").use("window")
    for y in (0.3, 1.5):
        m.box(0.08, 0.16, 0.06).at(0.78, y, 0.13).paint("brass")


@piece("red-lamp")
def red_lamp(m, v):
    """A lamp that means something to somebody."""
    m.cylinder(0.2, 0.07, 8).paint("iron")
    m.cylinder(0.035, 0.7, 6).at(0, 0.05, 0).paint("brass")
    m.cylinder(0.09, 0.05, 8).at(0, 0.4, 0).paint("brass")
    m.box(0.28, 0.34, 0.28).at(0, 0.75, 0).paint("paneRose").use("lamp")
    for x in (-0.13, 0.13):
        for z in (-0.13, 0.13):
            m.box(0.04, 0.36, 0.04).at(x, 0.74, z).paint("iron")
    dyed(m.pyramid(0.44, 0.24, 0.44).at(0, 1.09, 0))
    m.box(0.34, 0.05, 0.34).at(0, 0.71, 0).paint("iron")
    m.light(0, 0.92, 0)
