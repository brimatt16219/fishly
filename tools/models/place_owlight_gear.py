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
from rods import TIP, grip, length, reel, ring_on, rod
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
