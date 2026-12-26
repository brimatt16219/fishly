"""
Things to find (tasks 5.102 and 5.80): the crabs that sit on roofs in hats, a bottle in
the sand behind the first pier, the button off a giant's coat, and the bones of Old
Daylight with the pits, the slab and the beast that is laid out on it.

What is where is in packages/content/src/roofCrabs.ts, firstBottle.ts, lostButton.ts and
bones.ts. The page draws all of it but the pits and the slab, which stand on the map.
"""

import math

from aquarium import decor
from bobbers import bobber
from kit import model

FINDS = "finds"
BONES = "bones"
DAYLIGHT = "islet-old-daylight"


# --- Crabs in hats ----------------------------------------------------------------------


@model("roof-crab", FINDS, variants=2, sits="free")
def roof_crab(m, v):
    """
    One of Old Nip's cousins, looking to +z, with a flat top for a hat (0.46 up).
    1: the right claw is up, to hold the hat at (0.5, 0.86).
    """
    m.lathe([(0.2, 0.1), (0.42, 0.22), (0.4, 0.34), (0.24, 0.46)], 8).scale(1.1, 1, 0.85).paint("crabShell")
    m.lathe([(0.16, 0.08), (0.36, 0.2)], 8).scale(1.1, 1, 0.85).paint("crabPale")
    for x in (-0.12, 0.12):
        m.box(0.05, 0.2, 0.05).at(x, 0.32, 0.3).paint("crabRose")
        m.box(0.12, 0.12, 0.1).at(x, 0.48, 0.32).paint("sparkWhite")
        m.box(0.06, 0.07, 0.04).at(x, 0.5, 0.38).paint("eye")
    m.box(0.16, 0.03, 0.03).at(0, 0.25, 0.36).paint("crabShellDark")
    for side in (-1, 1):
        for i, z in enumerate((-0.2, -0.04, 0.12)):
            m.box(0.26, 0.06, 0.07).tilt(z=side * 24).turn(side * (18 - i * 18)).at(side * 0.5, 0.12, z).paint("crabShellDark")
        up = v == 1 and side == 1
        if up:
            m.box(0.09, 0.42, 0.09).tilt(z=-10).at(0.42, 0.3, 0.12).paint("crabRose")
            m.box(0.2, 0.18, 0.12).at(0.5, 0.68, 0.12).paint("crabShell")
        else:
            m.box(0.16, 0.09, 0.1).at(side * 0.44, 0.2, 0.26).paint("crabRose")
            m.box(0.22, 0.18, 0.2).at(side * 0.52, 0.16, 0.42).paint("crabShell")
            m.box(0.07, 0.1, 0.16).at(side * 0.46, 0.2, 0.58).paint("crabPale")
    m.stands()


def brim(m, r, colour, sides=9, y=0.0):
    return m.cylinder(r, 0.05, sides).at(0, y, 0).paint(colour)


@model("crab-hat", FINDS, variants=12)
def crab_hat(m, v):
    """The twelve hats, in the order of the towns in roofCrabs.ts. Each stands on y = 0."""
    if v == 0:  # A straw hat, with a ribbon.
        brim(m, 0.42, "wheat")
        m.cylinder(0.24, 0.2, 8, top=0.2).at(0, 0.04, 0).paint("sand")
        m.cylinder(0.25, 0.07, 8).at(0, 0.05, 0).paint("paintRed")
    elif v == 1:  # A teacup, the right way up, with tea in it.
        m.lathe([(0.12, 0), (0.24, 0.1), (0.3, 0.32)], 9).paint("porcelain")
        m.cylinder(0.25, 0.02, 9).at(0, 0.31, 0).paint("bootLeatherLight")
        m.cylinder(0.27, 0.05, 9).at(0, 0.18, 0).paint("canvasBlue")
        m.box(0.12, 0.16, 0.05).at(0.32, 0.1, 0).paint("porcelain")
    elif v == 2:  # A lily pad with its flower.
        m.lathe([(0.46, 0), (0.44, 0.05), (0.1, 0.1)], 9).paint("leaves")
        m.box(0.06, 0.03, 0.4).at(0, 0.07, 0.2).paint("pineDark")
        m.cone(0.13, 0.2, 6).at(-0.08, 0.08, -0.06).paint("blossom")
        m.cone(0.07, 0.24, 5).at(-0.08, 0.08, -0.06).paint("blossomLight")
    elif v == 3:  # A thimble.
        m.cylinder(0.26, 0.05, 9).paint("fishSilver")
        m.lathe([(0.23, 0.04), (0.18, 0.34), (0.1, 0.42)], 9).paint("rockLight")
        m.cylinder(0.225, 0.05, 9).at(0, 0.18, 0).paint("rock")
    elif v == 4:  # A bobble hat.
        m.cylinder(0.29, 0.12, 8).paint("furPale")
        m.lathe([(0.27, 0.1), (0.22, 0.28), (0.06, 0.4)], 8).paint("feltRed")
        m.cylinder(0.25, 0.05, 8, top=0.235).at(0, 0.18, 0).paint("furPale")
        m.ball(0.11).at(0, 0.36, 0).paint("furPale")
    elif v == 5:  # A captain's hat, folded out of a chart.
        m.prism(0.34, 0.42, 0.12).turn(0).scale(1.5, 1, 1).paint("canvas")
        m.box(0.6, 0.1, 0.2).paint("dyeTrim")
        m.box(0.2, 0.05, 0.02).at(0.04, 0.16, 0.07).paint("canvasBlue")
        m.box(0.05, 0.05, 0.02).at(-0.08, 0.13, 0.07).paint("paintRed")
    elif v == 6:  # A very small umbrella.
        m.box(0.04, 0.6, 0.04).paint("plankDark")
        for i in range(8):
            a, b = ((i + k) / 8 * math.tau for k in (0, 1))
            part = m.loft([
                [(0.56 * math.sin(a), 0.42, 0.56 * math.cos(a)), (0.56 * math.sin(b), 0.42, 0.56 * math.cos(b)), (0, 0.4, 0)],
                [(0.03 * math.sin(a), 0.68, 0.03 * math.cos(a)), (0.03 * math.sin(b), 0.68, 0.03 * math.cos(b)), (0, 0.66, 0)],
            ])
            part.paint(("coralYellow", "canvasBlue")[i % 2])
        m.box(0.05, 0.1, 0.05).at(0, 0.66, 0).paint("plankDark")
    elif v == 7:  # A sou'wester, long behind.
        m.lathe([(0.4, 0), (0.28, 0.08), (0.26, 0.22), (0.14, 0.34)], 8).paint("lampYellow")
        m.box(0.42, 0.05, 0.3).tilt(x=-18).at(0, 0.02, -0.36).paint("crownGoldPale")
        m.cylinder(0.285, 0.05, 8).at(0, 0.08, 0).paint("crownGoldDark")
    elif v == 8:  # A bell.
        m.lathe([(0.32, 0), (0.26, 0.08), (0.2, 0.26), (0.1, 0.36)], 9).paint("bellBronze")
        m.cylinder(0.33, 0.05, 9).paint("bellGold")
        m.lathe([(0.05, 0.35), (0.08, 0.42), (0.04, 0.48)], 6).paint("bellGold")
    elif v == 9:  # A diver's helmet, with its window on the front.
        m.cylinder(0.32, 0.08, 9).paint("bellBronzeDark")
        m.lathe([(0.24, 0.06), (0.31, 0.2), (0.27, 0.38), (0.12, 0.48)], 9).paint("bellBronze")
        with m.group() as window:
            m.cylinder(0.16, 0.06, 8).tilt(x=90).paint("bellGold")
            m.cylinder(0.11, 0.08, 8).tilt(x=90).paint("poolTurquoise")
        window.at(0, 0.25, 0.24)
    elif v == 10:  # Half an eggshell, broken all round.
        m.lathe([(0.29, 0.04), (0.3, 0.16), (0.2, 0.34), (0.06, 0.42)], 9).paint("ivoryLight")
        for i in range(9):
            a = i / 9 * math.tau
            m.pyramid(0.16, 0.12, 0.05).tilt(x=180).turn(math.degrees(a)).at(0.27 * math.sin(a), 0.08, 0.27 * math.cos(a)).paint("ivoryLight")
        for x, y, z in ((0.14, 0.24, 0.2), (-0.16, 0.16, 0.23), (0.02, 0.34, 0.12)):
            m.box(0.08, 0.07, 0.06).at(x, y, z).paint("shoreBlue")
    else:  # A top hat.
        brim(m, 0.38, "clothNavy")
        m.cylinder(0.22, 0.44, 9, top=0.25).at(0, 0.03, 0).paint("clothNavy")
        m.cylinder(0.235, 0.09, 9).at(0, 0.05, 0).paint("paintRed")


@decor("crab-in-a-hat")
def crab_in_a_hat(m, v):
    """Old Nip's cousin on a slate, holding up a top hat to whoever swims by."""
    m.box(1.3, 0.14, 0.9).paint("roof")
    m.box(1.3, 0.1, 0.42).at(0, 0.1, -0.24).paint("roofDark")
    m.lathe([(0.24, 0.22), (0.46, 0.38), (0.44, 0.52), (0.24, 0.66)], 8).scale(1.1, 1, 0.85).paint("crabShell")
    for x in (-0.14, 0.14):
        m.box(0.06, 0.2, 0.06).at(x, 0.52, 0.32).paint("crabRose")
        m.box(0.15, 0.14, 0.11).at(x, 0.7, 0.34).paint("sparkWhite")
        m.box(0.07, 0.08, 0.04).at(x, 0.72, 0.41).paint("eye")
    for side in (-1, 1):
        for i, z in enumerate((-0.2, 0.06)):
            m.box(0.28, 0.07, 0.08).tilt(z=side * 24).turn(side * (18 - i * 26)).at(side * 0.54, 0.22, z).paint("crabShellDark")
    m.box(0.26, 0.2, 0.22).at(-0.56, 0.24, 0.3).paint("crabShell")
    m.box(0.1, 0.5, 0.1).tilt(z=-12).at(0.46, 0.42, 0.1).paint("crabRose")
    m.box(0.22, 0.2, 0.14).at(0.56, 0.86, 0.1).paint("crabShell")
    with m.group() as hat:
        m.cylinder(0.32, 0.05, 9).paint("clothNavy")
        m.cylinder(0.19, 0.36, 9, top=0.21).at(0, 0.03, 0).paint("clothNavy")
        m.cylinder(0.2, 0.08, 9).at(0, 0.05, 0).paint("paintRed")
    hat.tilt(z=-14).at(0.58, 1.04, 0.1)


# --- The bottle, the cup and the button --------------------------------------------------


@model("sand-bottle", FINDS)
def sand_bottle(m, v):
    """A green bottle, half in the sand, with a rolled letter in it and a cork."""
    m.lathe([(0.52, 0), (0.36, 0.09), (0.08, 0.12)], 9).paint("sand")
    with m.group() as bottle:
        m.lathe([(0.17, 0), (0.19, 0.06), (0.19, 0.42), (0.07, 0.56), (0.07, 0.72)], 8).paint("glassGreen")
        m.box(0.14, 0.34, 0.02).at(0, 0.08, 0.185).paint("canvas")
        m.box(0.14, 0.05, 0.03).at(0, 0.22, 0.185).paint("paintRed")
        m.cylinder(0.06, 0.1, 6).at(0, 0.71, 0).paint("woodPale")
        m.box(0.03, 0.3, 0.03).at(-0.13, 0.1, 0.13).paint("glassWhite")
    bottle.tilt(z=52, x=12).at(0.16, 0.02, 0)
    m.stands()


@model("buried-cup", "quests")
def buried_cup(m, v):
    """The rim and the handle of a blue cup that stands on its head in a small heap of sand."""
    m.lathe([(0.55, 0), (0.4, 0.1), (0.1, 0.14)], 9).paint("lagoonSand")
    with m.group() as cup:
        m.lathe([(0.24, 0), (0.22, 0.16), (0.13, 0.3)], 9).paint("canvasBlue")
        m.cylinder(0.14, 0.04, 9).at(0, 0.29, 0).paint("porcelain")
        m.box(0.12, 0.16, 0.06).at(0.25, 0.08, 0).paint("canvasBlue")
    cup.tilt(z=-14, x=10).at(0, 0.02, 0)
    m.stands(0.8)


@model("lost-button", FINDS)
def lost_button(m, v):
    """A button as wide as a table, tipped up on a tuft, with a hand's length of thread as thick as rope."""
    with m.group() as disc:
        m.lathe([(0.56, 0), (0.62, 0.06), (0.62, 0.13), (0.5, 0.17)], 12).paint("coatWool")
        m.cylinder(0.46, 0.03, 12).at(0, 0.15, 0).paint("coatWoolLight")
        for x in (-0.15, 0.15):
            for z in (-0.15, 0.15):
                m.cylinder(0.075, 0.03, 6).at(x, 0.165, z).paint("coatWoolDark")
        m.box(0.36, 0.05, 0.07).turn(45).at(0, 0.18, 0).paint("bellGold").use("flame")
        m.box(0.36, 0.06, 0.07).turn(-45).at(0, 0.18, 0).paint("bellGold").use("flame")
    disc.tilt(x=34).at(0, 0.3, -0.06)
    m.box(0.07, 0.07, 0.5).turn(28).at(0.36, 0.0, 0.42).paint("bellGold")
    m.box(0.07, 0.07, 0.34).turn(-40).at(0.38, 0.0, 0.76).paint("bellGold")
    m.stands()


# --- Bones -------------------------------------------------------------------------------


def bone(m, long, thick=0.1, colour="boneOld"):
    """A long bone standing up, with a knob at either end."""
    m.box(thick, long, thick).at(0, 0, 0).paint(colour)
    for y in (0, long - thick * 1.2):
        m.box(thick * 1.9, thick * 1.2, thick * 1.3).at(0, y, 0).paint(colour)


@model("bone-pit", DAYLIGHT)
def bone_pit(m, v):
    """Pegs with a red string round a pit of raked dust, 3 m out from the middle, open to the front, and a spade."""
    m.cylinder(3.05, 0.03, 16).paint("dustShade")
    m.cylinder(2.8, 0.045, 16).paint("dustWhite")
    count = 9
    pegs = [(3.2 * math.sin(a), 3.2 * math.cos(a)) for a in ((0.09 + 0.82 * i / (count - 1)) * math.tau for i in range(count))]
    for x, z in pegs:
        m.box(0.1, 0.5, 0.1).at(x, 0, z).paint("dawnTrunk")
        m.box(0.14, 0.06, 0.14).at(x, 0.36, z).paint("paintRed")
    for (ax, az), (bx, bz) in zip(pegs, pegs[1:]):
        long = math.hypot(bx - ax, bz - az)
        m.box(0.035, 0.035, long).turn(math.degrees(math.atan2(bx - ax, bz - az))).at((ax + bx) / 2, 0.375, (az + bz) / 2).paint("paintRed")
    with m.group() as spade:
        m.box(0.06, 0.9, 0.06).at(0, 0.3, 0).paint("plank")
        m.box(0.24, 0.06, 0.06).at(0, 1.18, 0).paint("plankDark")
        m.box(0.26, 0.34, 0.05).paint("iron")
    spade.tilt(z=10, x=-6).at(-3.5, -0.08, 0.5)
    m.stands()


@model("bone-hole", BONES, variants=4)
def bone_hole(m, v):
    """
    A hole in the dust, and how near it came: 0 nothing, 1 a stone or two, 2 a chip of
    bone among the stones, 3 where the bone was, wide open and swept.
    """
    r = 0.3 if v < 3 else 0.42
    m.lathe([(r + 0.16, 0), (r, 0.08), (r - 0.06, 0.06)], 9).paint("dawnAshLight")
    m.cylinder(r - 0.05, 0.075, 9).paint("dawnTrunk")
    m.lathe([(0.2, 0), (0.1, 0.12), (0.02, 0.15)], 7).at(-r - 0.06, 0, -0.18).paint("dawnAshLight")
    if v in (1, 2):
        m.box(0.13, 0.12, 0.11).turn(24).at(0.08, 0.05, 0.04).paint("dawnAshDark")
        m.box(0.1, 0.1, 0.09).turn(-30).at(-0.1, 0.05, 0.1).paint("dawnAsh")
    if v == 2:
        m.box(0.2, 0.1, 0.07).turn(-50).at(-0.03, 0.07, -0.1).paint("boneOld")
    if v == 3:
        m.box(0.5, 0.02, 0.12).turn(35).at(0, 0.07, 0).paint("boneOldDark")
    m.stands()


@model("bone-slab", DAYLIGHT)
def bone_slab(m, v):
    """A long flat stone on two others, swept clean, with chalk marks for where things go."""
    for x in (-0.9, 0.9):
        m.box(0.5, 0.36, 1.1).at(x, 0, 0).paint("dawnAshDark")
    m.box(2.9, 0.18, 1.5).at(0, 0.34, 0).paint("dawnAsh")
    m.box(2.7, 0.03, 1.3).at(0, 0.51, 0).paint("dawnAshLight")
    for x, z, w, d in ((-0.95, 0, 0.5, 0.04), (0.0, 0.34, 0.7, 0.04), (0.0, -0.34, 0.7, 0.04), (0.95, 0.2, 0.34, 0.04), (0.95, -0.2, 0.34, 0.04)):
        m.box(w, 0.015, d).at(x, 0.535, z).paint("sparkWhite")
    m.stands(2.9, 1.5)


@model("old-beast", BONES, variants=6, sits="free")
def old_beast(m, v):
    """
    The beast in its six pieces, in the order in which bones.ts lays them, all about one
    middle: it lies with its legs under it and its head to +x. The tail turns about
    (-0.52, 0.34), the head and the neck about (0.46, 0.4).
    """
    if v == 0:
        m.box(1.0, 0.1, 0.12).at(0, 0.44, 0).paint("boneOldShade")
        for i, x in enumerate((-0.32, -0.11, 0.1, 0.31)):
            size = (0.3, 0.36, 0.36, 0.28)[i]
            m.box(0.08, 0.09, 0.09).at(x, 0.53, 0).paint("boneOld")
            for side in (-1, 1):
                m.box(0.07, 0.07, size * 0.8).at(x, 0.45, side * size * 0.45).paint("boneOld")
                m.box(0.07, 0.38, 0.07).at(x, 0.1, side * size * 0.86).paint("boneOld")
                m.box(0.07, 0.07, 0.14).at(x, 0.06, side * size * 0.7).paint("boneOldShade")
    elif v in (1, 2):
        x = -0.46 if v == 1 else 0.44
        m.box(0.2, 0.16, 0.44).at(x, 0.34, 0).paint("boneOldShade")
        for side in (-1, 1):
            with m.group() as thigh:
                bone(m, 0.42, 0.1)
            thigh.tilt(z=-54).at(x - 0.1, 0.12, side * 0.4)
            with m.group() as shin:
                bone(m, 0.36, 0.09)
            shin.tilt(z=-90).at(x - 0.08, 0.06, side * 0.44)
            m.box(0.16, 0.08, 0.18).at(x + 0.32, 0, side * 0.44).paint("boneOld")
    elif v == 3:
        for i in range(6):
            size = 0.13 - i * 0.015
            m.box(0.1, size, size).at(-0.58 - i * 0.13, 0.36 - i * 0.055, 0).paint(("boneOld", "boneOldShade")[i % 2])
    elif v == 4:
        for i in range(5):
            m.box(0.13, 0.11, 0.13).at(0.56 + i * 0.07, 0.44 + i * 0.11, 0).paint(("boneOld", "boneOldShade")[i % 2])
    else:
        with m.group() as skull:
            m.box(0.3, 0.24, 0.3).paint("boneOld")
            m.box(0.26, 0.14, 0.22).at(0.24, 0.02, 0).paint("boneOld")
            m.box(0.36, 0.05, 0.2).at(0.18, -0.07, 0).paint("boneOldShade")
            for side in (-1, 1):
                m.box(0.1, 0.1, 0.02).at(0.03, 0.09, side * 0.151).paint("eye")
                m.box(0.04, 0.04, 0.02).at(0.32, 0.1, side * 0.111).paint("eye")
            for x in (0.1, 0.2, 0.3):
                m.box(0.05, 0.05, 0.21).at(x, -0.03, 0).paint("ivoryLight")
        skull.at(0.92, 0.96, 0)
    m.stands()


@decor("doorstep")
def doorstep(m, v):
    """A small beast all of bones, asleep on a step with its chin on the edge."""
    m.box(1.7, 0.16, 0.9).paint("dawnAshDark")
    m.box(1.6, 0.08, 0.8).at(0, 0.14, 0).paint("dawnAshLight")
    m.box(0.8, 0.09, 0.1).at(-0.1, 0.58, 0).paint("boneOldShade")
    for i, x in enumerate((-0.36, -0.16, 0.04, 0.24)):
        size = (0.24, 0.3, 0.3, 0.24)[i]
        for side in (-1, 1):
            m.box(0.07, 0.07, size).at(x, 0.58, side * size / 2).paint("boneOld")
            m.box(0.07, 0.34, 0.07).at(x, 0.24, side * size).paint("boneOld")
    for i in range(4):
        m.box(0.11, 0.11 - i * 0.015, 0.11 - i * 0.015).at(-0.56 - i * 0.07, 0.48 - i * 0.07, i * 0.09).paint(("boneOld", "boneOldShade")[i % 2])
    for i in range(3):
        m.box(0.12, 0.11, 0.12).at(0.36 + i * 0.08, 0.54 - i * 0.08, 0).paint(("boneOld", "boneOldShade")[i % 2])
    m.box(0.28, 0.24, 0.3).at(0.62, 0.24, 0).paint("boneOld")
    m.box(0.24, 0.14, 0.22).at(0.84, 0.24, 0).paint("boneOld")
    for side in (-1, 1):
        m.box(0.12, 0.03, 0.02).at(0.64, 0.36, side * 0.151).paint("eye")
        m.box(0.3, 0.08, 0.09).at(0.3, 0.22, side * 0.36).paint("boneOld")
        m.box(0.3, 0.08, 0.09).at(-0.3, 0.22, side * 0.4).paint("boneOld")


@decor("rib-arch")
def rib_arch(m, v):
    """Three pairs of ribs that lean together over a way through, just wide enough to swim."""
    m.box(1.5, 0.08, 1.0).paint("dawnAsh")
    for i, z in enumerate((-0.34, 0, 0.34)):
        for side in (-1, 1):
            for (x, y, lean, long) in ((0.62, 0.04, -6, 0.6), (0.68, 0.6, 24, 0.5), (0.5, 1.0, 58, 0.54)):
                m.box(0.13, long, 0.13).tilt(z=side * lean).at(side * x, y, z).paint(("boneOld", "boneOldShade", "boneOld")[i])
        m.box(0.2, 0.14, 0.16).at(0, 1.22, z).paint("boneOldDark")


@decor("knuckle-stack")
def knuckle_stack(m, v):
    """Five knuckles, one on the other, by somebody patient. A tooth on top."""
    m.lathe([(0.52, 0), (0.44, 0.1), (0.1, 0.12)], 9).paint("dustShade")
    y = 0.08
    for i, (r, h) in enumerate(((0.38, 0.3), (0.33, 0.27), (0.28, 0.24), (0.23, 0.21), (0.18, 0.18))):
        lean = (0.05, -0.04, 0.03, -0.03, 0.02)[i]
        m.lathe([(r * 0.7, 0), (r, h * 0.35), (r * 0.94, h * 0.7), (r * 0.62, h)], 7).turn(i * 31).at(lean, y, 0).paint(("boneOld", "boneOldShade")[i % 2])
        y += h
    m.box(0.16, 0.2, 0.12).at(0, y - 0.02, 0).paint("ivoryLight")


@decor("tooth-lamp")
def tooth_lamp(m, v):
    """A great flat tooth, hollow, with a light in it that comes out between its roots."""
    m.cylinder(0.5, 0.1, 9).paint("dawnTrunk")
    for x in (-0.24, 0.24):
        for z in (-0.2, 0.2):
            m.box(0.15, 0.5, 0.15).tilt(z=-x * 30).at(x, 0.08, z).paint("boneOldShade")
    m.ball(0.17).at(0, 0.16, 0).paint("oddGold").use("flame")
    m.lathe([(0.4, 0.52), (0.48, 0.66), (0.46, 0.98), (0.38, 1.08)], 8).paint("ivoryLight")
    for x in (-0.14, 0.14):
        m.box(0.14, 0.07, 0.5).at(x, 1.06, 0).paint("boneOld")


@bobber("old-chewer")
def old_chewer(m, v):
    """A knuckle with four flat teeth round it, and a loop of tarred twine."""
    m.lathe([(0.08, -0.12), (0.17, -0.02), (0.15, 0.08), (0.08, 0.13)], 8).paint("boneOldShade")
    for i in range(4):
        a = (i + 0.5) / 4 * math.tau
        m.box(0.1, 0.13, 0.06).turn(math.degrees(a)).at(0.16 * math.sin(a), -0.06, 0.16 * math.cos(a)).paint("ivoryLight")
    m.box(0.05, 0.12, 0.05).at(0, 0.12, 0).paint("wreckTar")
