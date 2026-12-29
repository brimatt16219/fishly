"""
What Owlight gives (task 5.133): the rod that the night left against a chair, what Mungo
Eiderdown has for a night that has not come, the owlet who will not go home, and three things
for a bedroom.
"""

import math

from character import back, straps
from furniture import dyed, piece
from kit import model
from kit_glim import cap
from rods import TIP, bent, crescent, grip, length, plate, reel, ring_on, rod, star, stick
from townsfolk import FRONT
from wear_more import mask, tint, trim


@rod("sit-up-late-rod")
def sit_up_late_rod(m, v):
    """A chair leg, turned on a lathe, with a quilt about the grip and a small dark lamp hung under it."""
    for i, (a, b, r) in enumerate(((0.14, 0.5, 0.06), (0.5, 0.94, 0.05), (0.94, 1.4, 0.04), (1.4, TIP, 0.028))):
        length(m, r, r * 0.84, a, b, ("boxWood", "boxWoodDark")[i % 2], 6)
    for z in (0.5, 0.94, 1.4):
        ring_on(m, z - 0.03, "boxWoodLight", 0.085 - z * 0.014, 0.05)
        ring_on(m, z + 0.04, "nightViolet", 0.074 - z * 0.014, 0.04)
    # Still putting out leaves.
    for z, up in ((0.66, 1), (1.12, 1), (1.34, -1), (1.62, 1)):
        m.box(0.05, 0.2, 0.09).at(0, 0.02 if up > 0 else -0.2, z).tilt(x=up * 32).paint("mossBlue")
        m.box(0.13, 0.03, 0.09).at(0.05 * up, 0.02, z + 0.05).paint("mossBlue")
    # The dark lamp, as large as an owl.
    m.box(0.03, 0.12, 0.03).at(0, -0.14, 0.86).paint("rope")
    m.box(0.2, 0.05, 0.24).at(0, -0.17, 0.86).paint("brass")
    m.box(0.16, 0.24, 0.2).at(0, -0.41, 0.86).paint("nightDeep")
    m.box(0.18, 0.12, 0.1).at(0, -0.35, 0.86).paint("moonWhite").use("lamp")
    m.box(0.2, 0.05, 0.24).at(0, -0.45, 0.86).paint("brass")
    grip(m, "blanketBlue", 0.075)
    for z in (-0.02, 0.1):
        ring_on(m, z, "oddRose", 0.086, 0.035)
    reel(m, "nightDeep", "moonWhite", 0.11, 0.24, -0.15)


@rod("crumbs-rod")
def crumbs_rod(m, v):
    """
    A broom with its straw to the front, and all the light in it that it has swept up. A dustpan
    hangs under it, full of sun.
    """
    length(m, 0.055, 0.046, 0.12, 1.16, "boxWoodLight", 6)
    ring_on(m, 0.66, "blanketBlue", 0.068, 0.05)
    # The straw, bound twice, and wider the farther it goes.
    length(m, 0.075, 0.1, 1.1, 1.24, "boxWoodDark", 7)
    for i, (up, colour) in enumerate(((0.3, "thatch"), (0.18, "sunGold"), (0.06, "lampYellow"), (-0.06, "sunGold"), (-0.18, "thatch"), (-0.3, "sunGold"))):
        for x in (-0.05, 0.05):
            stick(m, (1.2, up * 0.24), (1.72 - 0.1 * abs(up) - 0.04 * (i % 2), up), colour, 0.05, 0.035, 4, x, x * 2.4)
    for z, wide in ((1.2, 0.115), (1.32, 0.14)):
        ring_on(m, z, "feltRed", wide, 0.045, 8)
    stick(m, (1.2, 0), (TIP, 0), "lampYellow", 0.05, 0.03).use("glow")
    # Crumbs that are caught in it, alight.
    for z, y, x, size in ((1.62, 0.16, 0.12, 0.1), (1.66, -0.1, -0.12, 0.09), (1.5, -0.17, 0.1, 0.08), (1.66, 0.24, -0.06, 0.07), (1.58, 0.02, 0.14, 0.08)):
        m.box(size, size, size).tilt(x=45, z=30).at(x, y, z).paint("lampYellow").use("lamp")
    # The dustpan, on a string, with what she did not get to.
    stick(m, (0.78, -0.04), (0.8, -0.16), "rope", 0.014)
    plate(m, [(0.62, -0.18), (0.98, -0.16), (1.06, -0.4), (0.62, -0.42)], "canvasBlue", 0.3)
    m.box(0.24, 0.05, 0.3).at(0, -0.17, 0.82).paint("lampYellow").use("glow")
    for z, x in ((0.72, 0.06), (0.86, -0.05), (0.92, 0.07)):
        m.box(0.1, 0.1, 0.1).tilt(x=45, z=20).at(x, -0.14, z).paint("sunGold").use("glow")
    # A conker on a string, that got her once.
    stick(m, (0.46, -0.05), (0.46, -0.22), "rope", 0.012)
    m.ball(0.075).at(0, -0.36, 0.46).paint("foundryBrickDark")
    grip(m, "blanketBlueDark", 0.066)
    ring_on(m, 0.1, "sunGold", 0.082, 0.04)
    reel(m, "boxWoodDark", "lampYellow", 0.11, 0.24, -0.15)


@rod("lullaby-rod")
def lullaby_rod(m, v):
    """
    What hangs over a cradle. A crescent moon as tall as a child leans over the shaft, and from
    it on five strings five wooden owls, the largest first, every one of them asleep.
    """
    length(m, 0.058, 0.046, 0.12, 0.9, "blanketBlueDark", 6)
    length(m, 0.046, 0.026, 0.9, TIP, "boxWoodLight", 6)
    for z in (0.9, 1.74):
        ring_on(m, z, "crownGold", 0.074 - z * 0.018, 0.045)
    # The moon, seen from the side, with its horns towards the tip: it stands behind the shaft.
    outer = [(0.94 + 0.44 * math.cos(math.radians(a)), 0.06 + 0.44 * math.sin(math.radians(a))) for a in range(40, 321, 40)]
    inner = [(1.1 + 0.34 * math.cos(math.radians(a)), 0.06 + 0.34 * math.sin(math.radians(a))) for a in (60 + i * 240 / 7 for i in range(8))]
    for (a, b), (c, d) in zip(zip(outer, outer[1:]), zip(inner, inner[1:])):
        plate(m, [a, b, d, c], "moonWhite", 0.1).use("lamp")
    m.box(0.12, 0.03, 0.12).at(0, 0.2, 0.62).paint("slateViolet")
    # The bow over the owls.
    bent(m, [(0.56, -0.12), (1.0, -0.06), (1.7, -0.08)], "crownGold", 0.024)
    for i in range(5):
        z, size = 0.62 + i * 0.255, 1.0 - i * 0.11
        drop = -0.19 - 0.05 * (i % 2)
        plate(m, [(z - 0.01, -0.08), (z + 0.01, -0.08), (z + 0.01, drop), (z - 0.01, drop)], "ivoryLight", 0.02)
        w = 0.1 * size
        m.lathe([(w * 0.8, 0), (w, 0.14 * size), (0.0, 0.23 * size)], 5).at(0, drop - 0.22 * size, z).paint(("boxWood", "boxWoodDark")[i % 2])
        # Asleep on both sides, whichever one looks at.
        m.box(w * 1.8, 0.022, 0.11 * size).at(0, drop - 0.085 * size, z).paint("eye")
        m.pyramid(0.06 * size, 0.08 * size, 0.15 * size).at(0, drop - 0.03, z).paint("boxWoodLight")
    # Stars between them.
    for z, y in ((0.75, -0.2), (1.26, -0.16), (1.52, -0.3), (1.74, -0.16)):
        plate(m, [(z - 0.055, y), (z, y + 0.055), (z + 0.055, y), (z, y - 0.055)], "lampYellow", 0.06).use("lamp")
    grip(m, "blanketBlue", 0.07)
    ring_on(m, 0.08, "pillowWhite", 0.082, 0.04)
    reel(m, "nightDeep", "moonWhite", 0.12, 0.3, -0.17)


@rod("curtains-drawn-rod")
def curtains_drawn_rod(m, v):
    """
    A curtain pole with one curtain of the two: heavy, dark blue, on gold rings, gathered in the
    middle by a cord, and stars sewn on it that give a little light.
    """
    length(m, 0.052, 0.044, 0.12, 0.62, "crownGoldDark", 6)
    length(m, 0.044, 0.028, 0.62, TIP, "crownGold", 6)
    # The folds, one before and one behind the other.
    top, tie, foot, wide = -0.07, -0.27, -0.5, 1.1 / 6
    for i in range(6):
        z0, z1 = 0.58 + i * wide, 0.58 + (i + 1) * wide
        # Drawn together at the cord, as a sheaf is, and wide again under it.
        a0, a1 = (1.13 + (z - 1.13) * 0.3 for z in (z0, z1))
        b0, b1 = (1.13 + (z - 1.13) * 0.78 for z in (z0, z1))
        x = 0.05 if i % 2 else -0.05
        colour = ("nightDeep", "blanketBlueDark")[i % 2]
        plate(m, [(z0, top), (z1, top), (a1, tie), (a0, tie)], colour, 0.12, x)
        plate(m, [(a0, tie), (a1, tie), (b1, foot), (b0, foot)], colour, 0.12, x)
        if i % 2 == 0:
            m.box(0.12, 0.13, 0.035).at(0, -0.075, z0 + 0.09).paint("crownGoldLight")
    plate(m, [(0.71, foot + 0.04), (1.55, foot + 0.04), (1.56, foot), (0.7, foot)], "crownGoldLight", 0.25)
    # The cord, and its tassel.
    m.box(0.26, 0.06, 0.38).at(0, tie - 0.03, 1.13).paint("crownGoldLight")
    m.box(0.29, 0.16, 0.06).at(0, tie - 0.17, 1.2).paint("crownGoldLight")
    # Stars, on both sides of the cloth.
    for z, y, r in ((0.8, -0.14, 0.07), (1.12, -0.14, 0.055), (1.43, -0.14, 0.075), (0.95, -0.4, 0.06), (1.36, -0.41, 0.05)):
        star(m, z, y, 4, r, r * 0.42, "lampYellow", 0.27).use("lamp")
    # A new moon for a knob, over the end of the cloth.
    for piece_ in crescent(m, 0.44, 0.19, 0.15, "moonWhite", 0.09, 0.45, 110, 5, 40):
        piece_.use("lamp")
    stick(m, (0.44, 0.04), (0.42, 0.08), "crownGold", 0.03)
    grip(m, "blanketBlueDark", 0.068)
    ring_on(m, 0.1, "crownGoldLight", 0.082, 0.04)
    reel(m, "nightDeep", "lampYellow", 0.115, 0.27, -0.16)


@mask("owlhood")
def owlhood(m, v):
    """A hood with two tufts and two round eyes. People who wear one are asked fewer questions."""
    tint(m.box(0.6, 0.18, 0.58).at(0, 0.42, -0.02), "boxWood")
    tint(m.box(0.6, 0.56, 0.12).at(0, -0.08, -0.27), "boxWood")
    for x in (-0.28, 0.28):
        tint(m.box(0.08, 0.56, 0.52).at(x, -0.08, -0.02), "boxWood")
        tint(m.pyramid(0.18, 0.28, 0.14).at(x * 0.82, 0.58, 0).tilt(z=-14 if x > 0 else 14), "boxWood")
    trim(m.box(0.5, 0.2, 0.06).at(0, 0.44, FRONT + 0.05), "boxWoodLight")
    for x in (-0.13, 0.13):
        m.cylinder(0.1, 0.05, 8).tilt(x=90).at(x, 0.54, FRONT + 0.07).paint("lampYellow")
        m.box(0.07, 0.07, 0.03).at(x, 0.505, FRONT + 0.13).paint("eye")
    m.pyramid(0.08, 0.12, 0.08).tilt(x=165).at(0, 0.5, FRONT + 0.13).paint("crownGold")


@model("glasses-sleepmask", "character", sits="joint")
def sleepmask(m, v):
    """A mask for sleeping in, with two shut eyes on it, so that nobody need be told."""
    z = FRONT + 0.03
    tint(m.box(0.46, 0.17, 0.05).at(0, 0.18, z), "nightViolet")
    for x in (-0.11, 0.11):
        for k, y in ((-0.05, 0.015), (0, 0), (0.05, 0.015)):
            m.box(0.055, 0.025, 0.02).at(x + k, 0.235 + y, z + 0.03).paint("moonWhite")
        tint(m.box(0.03, 0.06, 0.44).at(x * 2.2, 0.23, 0), "nightViolet")


@back("quiltcape")
def quiltcape(m, v):
    """The quilt, as it is, with one inside it."""
    tint(m.box(0.6, 0.12, 0.42).at(0, 0.52, 0.02), "blanketBlue")
    for i, (wide, y, z) in enumerate(((0.56, 0.24, -0.06), (0.64, -0.06, -0.11), (0.7, -0.36, -0.17))):
        with m.group() as row:
            for k in range(4):
                x = (k - 1.5) * wide / 4
                (tint if (i + k) % 2 else trim)(m.box(wide / 4, 0.3, 0.06).at(x, 0, 0), "blanketBlue" if (i + k) % 2 else "pillowWhite")
        row.at(0, y, z).tilt(x=10)
    trim(m.box(0.72, 0.06, 0.07).at(0, -0.4, -0.185), "pillowWhite")
    straps(m)


@back("owlet")
def owlet(m, v):
    """Forty-Six, asleep on a shoulder. She weighs nothing at all, and one walks differently."""
    x, y = 0.3, 0.6
    m.lathe([(0.1, 0), (0.15, 0.1), (0.14, 0.22), (0.1, 0.32), (0.0, 0.36)], 8).at(x, y, 0).paint("ivoryShade")
    m.box(0.2, 0.14, 0.05).at(x, y + 0.17, 0.11).paint("ivoryLight")
    for s in (-1, 1):
        m.box(0.06, 0.02, 0.02).at(x + s * 0.05, y + 0.23, 0.145).paint("eye")
        m.box(0.05, 0.17, 0.17).at(x + s * 0.14, y + 0.05, -0.01).paint("boxWoodLight")
        m.pyramid(0.06, 0.09, 0.06).at(x + s * 0.07, y + 0.32, 0).paint("boxWoodLight")
    m.pyramid(0.04, 0.05, 0.04).tilt(x=160).at(x, y + 0.225, 0.15).paint("crownGold")


@piece("turned-down-bed")
def turned_down_bed(m, v):
    """A bed with one corner turned down, and an owl on its head end that does not look."""
    m.box(1.14, 0.3, 1.94).at(0, 0.1, 0).paint("boxWoodDark")
    m.box(1.06, 0.2, 1.84).at(0, 0.4, 0).paint("pillowWhite")
    dyed(m.box(1.16, 0.18, 1.24).at(0, 0.48, 0.32))
    m.box(1.16, 0.07, 0.3).at(0, 0.62, -0.4).tilt(x=6).paint("pillowShade")
    m.box(0.76, 0.16, 0.4).at(0, 0.6, -0.7).paint("pillowWhite")
    m.box(1.2, 1.1, 0.1).at(0, 0, -0.95).paint("boxWood")
    m.cylinder(0.36, 0.1, 9).tilt(x=90).at(0, 1.1, -0.9).paint("boxWood")
    for x in (-0.13, 0.13):
        m.box(0.12, 0.03, 0.03).at(x, 1.16, -0.78).paint("eye")
        m.pyramid(0.14, 0.18, 0.09).at(x * 1.7, 1.38, -0.95).paint("boxWood")
    for x in (-0.55, 0.55):
        for z in (-0.92, 0.92):
            m.cylinder(0.05, 0.14, 6).at(x, 0, z).paint("bogWood")


@piece("owl-lamp-small")
def owl_lamp_small(m, v):
    """An owl with a light in it. One eye is open."""
    m.cylinder(0.2, 0.06, 8).paint("bogWood")
    dyed(m.lathe([(0.15, 0), (0.22, 0.16), (0.21, 0.4), (0.12, 0.54)], 8).at(0, 0.06, 0))
    m.box(0.26, 0.24, 0.06).at(0, 0.2, 0.17).paint("lampPaper").use("lamp")
    for s in (-1, 1):
        m.cylinder(0.075, 0.04, 8).tilt(x=90).at(s * 0.09, 0.5, 0.17).paint("lampPaper").use("lamp")
        m.pyramid(0.09, 0.13, 0.08).at(s * 0.11, 0.58, 0).paint("boxWoodLight")
    m.box(0.05, 0.05, 0.03).at(-0.09, 0.475, 0.22).paint("eye")
    m.box(0.1, 0.025, 0.03).at(0.09, 0.49, 0.22).paint("eye")
    m.pyramid(0.05, 0.07, 0.05).tilt(x=165).at(0, 0.48, 0.21).paint("crownGold")
    m.light(0, 0.45, 0.2)


@piece("spotted-stool")
def spotted_stool(m, v):
    """A mushroom that did not mind."""
    m.lathe([(0.2, 0), (0.12, 0.14), (0.13, 0.34)], 8).paint("glimStem")
    dyed(m.lathe([(0.12, 0.28), (0.3, 0.32), (0.29, 0.42), (0.18, 0.5), (0.0, 0.5)], 9))
    for i in range(5):
        a = i / 5 * math.tau
        m.box(0.09, 0.04, 0.09).at(0.21 * math.cos(a), 0.455, 0.21 * math.sin(a)).turn(20 * i).paint("pillowWhite")
