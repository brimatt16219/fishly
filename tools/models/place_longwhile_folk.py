"""
The people of Longwhile (task 5.141), made as those in townsfolk.py are: six who each have their own
idea of the time, and are dressed for the quarter that they stand in.
"""

import math

from townsfolk import FRONT, HIP, arm, beard, body, eyes, hair_cap, head_of, legs, skull, townsperson


def dial(m, r, rim, hands="inkIndigo", hour=300, minute=60):
    """A small clock face that looks towards +z, with its middle at the origin."""
    m.cylinder(r, 0.04, 10).tilt(x=90).paint(rim)
    m.cylinder(r * 0.8, 0.02, 10).tilt(x=90).at(0, 0, 0.03).paint("sparkWhite")
    for turn, long in ((hour, 0.45), (minute, 0.68)):
        m.box(r * 0.13, r * long, 0.015).tilt(z=-turn).at(0, 0, 0.055).paint(hands)


@townsperson("hortense-halfpast")
def hortense(m, v):
    """Hortense Halfpast, who rings for arrivals: a blue postmistress's cape, a satchel with a parcel in it, a hand on the bell rope."""
    legs(m, "clothGrey", "bootLeatherDark", leg=0.17)
    m.lathe([(0.35, 0.3), (0.3, HIP), (0.26, HIP + 0.3), (0.19, HIP + 0.5)], 9).paint("feltBlue")
    m.lathe([(0.365, 0.29), (0.36, 0.37)], 9).paint("crownGold")
    m.lathe([(0.4, HIP + 0.1), (0.36, HIP + 0.3), (0.2, HIP + 0.52)], 9).paint("clothNavy")
    m.lathe([(0.41, HIP + 0.09), (0.4, HIP + 0.14)], 9).paint("canvasRed")
    m.box(0.05, 0.62, 0.05).tilt(z=32).at(0.16, HIP - 0.02, 0.33).paint("bootLeather")
    m.box(0.32, 0.26, 0.14).at(-0.28, 0.4, 0.2).turn(-20).paint("bootLeather")
    m.box(0.33, 0.12, 0.16).at(-0.28, 0.56, 0.2).turn(-20).paint("bootLeatherLight")
    m.box(0.2, 0.17, 0.12).at(-0.27, 0.64, 0.18).turn(-14).paint("boxWoodLight")
    m.box(0.04, 0.18, 0.13).at(-0.27, 0.64, 0.182).turn(-14).paint("canvasRed")
    arm(m, -1, "clothNavy", "skinMid", width=0.54, forward=18, out=8, bend=50)
    hand = arm(m, 1, "clothNavy", "skinMid", width=0.54, forward=34, out=8, bend=66)
    with hand, m.group() as bell:
        m.cylinder(0.03, 0.17, 6).paint("boxWoodDark")
        m.lathe([(0.03, 0.02), (0.08, -0.02), (0.1, -0.12), (0.15, -0.19), (0.15, -0.22)], 9).paint("bellGold")
        m.ball(0.03).at(0, -0.26, 0).paint("iron")
    bell.at(0, -0.34, 0.03).tilt(x=88)


@head_of("hortense-halfpast")
def hortense_head(m, v):
    skull(m, "skinMid")
    eyes(m)
    hair_cap(m, "hairGrey", back=0.24)
    for s in (-1, 1):
        m.ball(0.1).at(s * 0.27, 0.14, -0.06).paint("hairGrey")
        m.box(0.08, 0.04, 0.03).at(s * 0.13, 0.14, FRONT).paint("blush")
    # A flat cap with a peak, and on it a badge that is a very small clock.
    m.lathe([(0.27, 0), (0.28, 0.08), (0.35, 0.15), (0.3, 0.2), (0, 0.22)], 10).at(0, 0.38, -0.02).paint("clothNavy")
    m.lathe([(0.285, 0.0), (0.285, 0.06)], 10).at(0, 0.385, -0.02).paint("canvasRed")
    m.box(0.36, 0.03, 0.17).at(0, 0.37, 0.27).tilt(x=12).paint("inkIndigo")
    with m.group() as badge:
        dial(m, 0.075, "crownGold")
    badge.at(0, 0.49, 0.29)


@townsperson("barley-latterday")
def barley(m, v):
    """Barley Latterday, who brings in the last of it: shirt sleeves the colour of maple, braces, a sheaf on the arm and a rake."""
    legs(m, "leafLitterDark", "bootLeatherDark", leg=0.22)
    body(m, "mapleOrange", width=0.62, depth=0.38, belt="bootLeather")
    m.box(0.5, 0.36, 0.06).at(0, 0.36, 0.19).paint("leafLitter")
    for s in (-1, 1):
        m.box(0.07, 0.5, 0.05).at(s * 0.16, HIP + 0.02, 0.19).paint("bootLeather")
    m.box(0.13, 0.13, 0.03).at(-0.12, 0.46, 0.23).paint("maple")
    hand = arm(m, -1, "mapleOrange", "skinTan", width=0.62, thick=0.18, forward=26, out=8, bend=80)
    with hand, m.group() as sheaf:
        for i in range(7):
            m.box(0.05, 0.66, 0.05).tilt(z=(i - 3) * 6, x=(i % 3 - 1) * 7).at((i - 3) * 0.028, -0.3, (i % 3 - 1) * 0.04).paint("wheat" if i % 2 else "mapleGold")
            m.box(0.08, 0.16, 0.08).tilt(z=(i - 3) * 9).at((i - 3) * 0.075, 0.3, (i % 3 - 1) * 0.08).paint("mapleGold" if i % 2 else "wheat")
        m.lathe([(0.15, -0.06), (0.15, 0.02)], 7).paint("maple")
    sheaf.at(0.1, -0.3, 0.12).tilt(x=74, z=-18)
    hand = arm(m, 1, "mapleOrange", "skinTan", width=0.62, thick=0.18, forward=40, out=12, bend=48)
    with hand, m.group() as rake:
        m.cylinder(0.026, 1.7, 6).at(0, -0.82, 0).paint("boxWood")
        m.box(0.5, 0.06, 0.06).at(0, 0.86, 0).paint("boxWoodDark")
        for i in range(5):
            m.box(0.035, 0.04, 0.14).at(-0.2 + i * 0.1, 0.87, 0.08).paint("boxWoodDark")
    rake.at(0, -0.3, 0.03).tilt(x=88)


@head_of("barley-latterday")
def barley_head(m, v):
    skull(m, "skinTan")
    eyes(m, height=0.07)
    hair_cap(m, "hairGinger", back=0.2)
    beard(m, "hairGinger", 0.15)
    # A straw hat that has been rained on for thirty autumns, with a leaf that landed there.
    m.lathe([(0.5, 0.02), (0.49, 0.06), (0.27, 0.08), (0.24, 0.24), (0.16, 0.29), (0, 0.29)], 10).at(0, 0.37, -0.02).tilt(x=-5, z=4).paint("wheat")
    m.lathe([(0.275, 0.08), (0.265, 0.14)], 10).at(0, 0.37, -0.02).tilt(x=-5, z=4).paint("maple")
    for a in (-34, 0, 34):
        m.box(0.06, 0.16, 0.03).tilt(z=a).at(0.2, 0.5, 0.2).paint("maple" if a else "mapleOrange")


@townsperson("nils-floe")
def nils(m, v):
    """Nils Floe, who saws holes: a coat of blue felt with fur at every edge, a scarf to the knees and a long ice saw on the shoulder."""
    legs(m, "slateViolet", "furShade", leg=0.23)
    m.lathe([(0.38, 0.24), (0.35, HIP), (0.31, HIP + 0.3), (0.22, HIP + 0.5)], 9).paint("shoreBlueDark")
    m.lathe([(0.41, 0.21), (0.42, 0.28), (0.39, 0.33)], 9).paint("furPale")
    m.box(0.13, 0.74, 0.06).at(0, 0.3, 0.33).tilt(x=-7).paint("furPale")
    m.lathe([(0.23, 0), (0.29, 0.06), (0.24, 0.14)], 9).at(0, HIP + 0.42, 0).paint("canvasRed")
    for i in range(6):
        m.box(0.14, 0.1, 0.05).at(-0.17, HIP + 0.32 - i * 0.1, 0.345 + i * 0.006).paint("sparkWhite" if i % 2 else "canvasRed")
    for s in (-1, 1):
        m.box(0.09, 0.05, 0.05).at(s * 0.09, HIP + 0.1, 0.33).paint("boxWoodDark")
    arm(m, -1, "shoreBlueDark", "furShade", width=0.62, thick=0.19, forward=24, out=8, bend=46)
    hand = arm(m, 1, "shoreBlueDark", "furShade", width=0.62, thick=0.19, forward=42, out=8, bend=70)
    with hand, m.group() as saw:
        m.box(0.34, 0.05, 0.05).at(0, -0.02, 0).paint("boxWood")
        m.box(0.05, 0.22, 0.05).at(0, 0.02, 0).paint("boxWood")
        m.loft([[(-0.04, 0.22, z), (0.1, 0.22, z), (0.07, 1.36, z), (-0.03, 1.36, z)] for z in (-0.012, 0.012)]).paint("fishSilver")
        for i in range(7):
            m.box(0.05, 0.05, 0.025).tilt(z=45).at(-0.035, 0.32 + i * 0.145, 0).paint("sparkWhite")
    saw.at(0, -0.32, 0.03).tilt(x=52)


@head_of("nils-floe")
def nils_head(m, v):
    skull(m, "skinLight")
    eyes(m)
    beard(m, "hairBlond", 0.2)
    m.box(0.09, 0.08, 0.07).at(0, 0.17, FRONT + 0.03).paint("coralPink")
    for s in (-1, 1):
        m.box(0.09, 0.05, 0.03).at(s * 0.15, 0.13, FRONT).paint("blush")
        # The flaps of his cap, untied.
        m.box(0.09, 0.36, 0.24).at(s * 0.3, 0.02, -0.02).tilt(z=s * 9).paint("furShade")
        m.box(0.03, 0.16, 0.03).at(s * 0.33, -0.12, 0).paint("canvasRed")
    m.lathe([(0.31, 0), (0.33, 0.1), (0.25, 0.22), (0, 0.27)], 9).at(0, 0.33, -0.03).paint("shoreBlueDark")
    m.box(0.46, 0.17, 0.09).at(0, 0.36, 0.26).tilt(x=-10).paint("furPale")
    # A small icicle on the peak.
    m.cone(0.025, 0.09, 5).tilt(x=180).at(0.15, 0.37, 0.31).paint("iceSheet")


@townsperson("mortimer-nook")
def mortimer(m, v):
    """Mortimer Nook, who lives under the cuckoo: a dressing gown of pale green at every hour, slippers, a candle and a cup."""
    legs(m, "ivoryLight", "roseDeep", leg=0.17)
    m.lathe([(0.35, 0.2), (0.3, HIP), (0.27, HIP + 0.3), (0.19, HIP + 0.5)], 9).paint("stormMossLight")
    m.lathe([(0.365, 0.19), (0.36, 0.27)], 9).paint("shoreLeafDark")
    for s in (-1, 1):
        m.box(0.07, 0.52, 0.05).at(s * 0.075, HIP - 0.02, 0.27).tilt(z=s * 9).paint("shoreLeafDark")
    m.box(0.13, 0.34, 0.04).at(0, HIP + 0.1, 0.25).paint("ivoryLight")
    m.lathe([(0.315, HIP - 0.04), (0.31, HIP + 0.04)], 9).paint("blossom")
    for s in (-1, 1):
        m.box(0.05, 0.24, 0.04).at(0.12 + s * 0.035, HIP - 0.26, 0.33).tilt(z=s * 8).paint("blossom")
    for x, y in ((-0.2, 0.36), (0.2, 0.44), (-0.17, 0.56), (0.05, 0.3)):
        m.box(0.06, 0.06, 0.03).at(x, y, 0.3).paint("blossomLight")
    hand = arm(m, -1, "stormMossLight", "skinLight", width=0.5, forward=34, out=6, bend=60)
    with hand, m.group() as cup:
        m.lathe([(0.0, 0), (0.05, 0), (0.08, 0.12), (0.065, 0.12), (0.05, 0.05)], 8).paint("sparkWhite")
        m.box(0.03, 0.07, 0.04).at(-0.09, 0.03, 0).paint("sparkWhite")
        m.box(0.14, 0.02, 0.02).at(0, 0.075, 0.0725).paint("fishBlue")
    cup.at(0, -0.34, 0.06).tilt(x=86)
    hand = arm(m, 1, "stormMossLight", "skinLight", width=0.5, forward=46, out=8, bend=56)
    with hand, m.group() as light:
        m.lathe([(0, 0), (0.12, 0), (0.13, 0.03), (0, 0.03)], 9).paint("brass")
        m.cylinder(0.04, 0.17, 7).at(0, 0.03, 0).paint("ivoryWarm")
        m.cone(0.04, 0.12, 6).at(0, 0.2, 0).paint("lampYellow").use("lamp")
    light.at(0, -0.34, 0.06).tilt(x=92)


@head_of("mortimer-nook")
def mortimer_head(m, v):
    skull(m, "skinLight")
    # Eyes half shut, and rings under them.
    for s in (-1, 1):
        m.box(0.07, 0.045, 0.03).at(s * 0.11, 0.2, FRONT).paint("eye")
        m.box(0.11, 0.04, 0.035).at(s * 0.11, 0.245, FRONT).paint("skinMid")
        m.box(0.09, 0.025, 0.02).at(s * 0.11, 0.155, FRONT + 0.005).paint("blossom")
        m.box(0.07, 0.18, 0.14).at(s * 0.26, 0.12, -0.04).paint("hairGrey")
    m.box(0.22, 0.06, 0.05).at(0, 0.09, FRONT + 0.02).paint("hairGrey")
    # A nightcap, and at the end of it a feather that is not his.
    m.lathe([(0.29, 0), (0.29, 0.08), (0.2, 0.24), (0, 0.32)], 9).at(0, 0.33, -0.02).paint("blossomLight")
    m.lathe([(0.3, 0), (0.3, 0.09)], 9).at(0, 0.32, -0.02).paint("roseDeep")
    m.loft([[(0.02, 0.5, -0.12), (0.16, 0.58, -0.1), (0.1, 0.64, 0.02), (-0.02, 0.6, 0.0)], [(0.3, 0.36, -0.16), (0.36, 0.42, -0.14), (0.34, 0.44, -0.06), (0.29, 0.38, -0.07)]]).paint("blossomLight")
    m.ball(0.07).at(0.35, 0.26, -0.11).paint("roseDeep")
    m.box(0.05, 0.24, 0.02).at(-0.14, 0.52, 0.1).tilt(z=26, x=-12).paint("fishBlue")


@townsperson("peony-quartermain")
def peony(m, v):
    """Peony Quartermain, who weeds a clock: a yellow summer frock and an apron full of flowers, bare feet, a watering can."""
    legs(m, "skinDark", "skinDark", leg=0.16)
    m.lathe([(0.4, 0.42), (0.3, HIP), (0.24, HIP + 0.3), (0.17, HIP + 0.48)], 9).paint("sunGold")
    m.lathe([(0.41, 0.41), (0.4, 0.48)], 9).paint("sparkWhite")
    m.box(0.36, 0.38, 0.05).at(0, 0.44, 0.31).tilt(x=-14).paint("paintWhite")
    m.box(0.24, 0.2, 0.06).at(0, 0.5, 0.33).tilt(x=-14).paint("shoreLeaf")
    for i, (x, y, colour) in enumerate(((-0.09, 0.68, "paintRed"), (0.0, 0.72, "blossom"), (0.09, 0.67, "sparkWhite"), (-0.04, 0.65, "fishBlue"))):
        m.box(0.03, 0.1, 0.03).at(x, y - 0.08, 0.31).paint("shoreLeafDark")
        m.ball(0.045).at(x, y, 0.32).paint(colour)
    for s in (-1, 1):
        m.box(0.06, 0.24, 0.05).at(s * 0.13, HIP + 0.24, 0.17).paint("sparkWhite")
    arm(m, -1, "sunGold", "skinDark", width=0.44, forward=12, out=16, bend=28)
    hand = arm(m, 1, "sunGold", "skinDark", width=0.44, forward=36, out=12, bend=42)
    with hand, m.group() as can:
        m.cylinder(0.15, 0.24, 9, top=0.13).at(0, -0.3, 0).paint("verdigris")
        m.lathe([(0.155, -0.3), (0.155, -0.25)], 9).paint("wetCopperDark")
        m.box(0.03, 0.18, 0.24).at(0, -0.1, 0).paint("wetCopperDark")
        m.box(0.05, 0.36, 0.05).tilt(x=48).at(0, -0.24, 0.12).paint("verdigris")
        m.cylinder(0.075, 0.03, 8).tilt(x=48).at(0, 0.0, 0.39).paint("crownGold")
    can.at(0, -0.34, 0.03).tilt(x=78)


@head_of("peony-quartermain")
def peony_head(m, v):
    skull(m, "skinDark")
    eyes(m)
    hair_cap(m, "hairDark", back=0.26)
    for s in (-1, 1):
        # Two plaits, each tied with a poppy.
        for i in range(4):
            m.ball(0.075 - i * 0.008).at(s * (0.27 + i * 0.015), 0.16 - i * 0.11, -0.08).paint("hairDark")
        m.ball(0.06).at(s * 0.33, -0.23, -0.07).paint("paintRed")
        m.box(0.07, 0.03, 0.03).at(s * 0.13, 0.15, FRONT).paint("blush")
    # A sun hat as wide as a bed, with twelve flowers on its brim, one for each hour.
    m.lathe([(0.52, 0.0), (0.52, 0.04), (0.27, 0.07), (0.23, 0.21), (0, 0.25)], 12).at(0, 0.38, -0.03).tilt(x=-6).paint("wheat")
    m.lathe([(0.275, 0.06), (0.265, 0.12)], 12).at(0, 0.38, -0.03).tilt(x=-6).paint("shoreLeaf")
    for i in range(12):
        a = math.tau * i / 12
        x, z = math.sin(a) * 0.42, math.cos(a) * 0.42
        m.ball(0.045).at(x, 0.405 - z * math.sin(math.radians(-6)), z - 0.03).paint(("paintRed", "sparkWhite", "blossom")[i % 3])


@townsperson("casimir-chime")
def casimir(m, v):
    """Casimir Chime, who winds Old Punctual: a leather apron over a plum waistcoat, a watch chain, an oil can and a key as long as his arm."""
    legs(m, "clothGrey", "bootLeatherDark", leg=0.2)
    body(m, "wineFaded", width=0.56, depth=0.38, belt="bootLeatherDark")
    m.box(0.46, 0.74, 0.05).at(0, 0.28, 0.2).paint("bootLeatherLight")
    m.box(0.3, 0.2, 0.05).at(0, HIP - 0.1, 0.23).paint("bootLeather")
    for i, colour in enumerate(("fishSilver", "brass", "boxWood")):
        m.box(0.035, 0.18, 0.035).at(-0.09 + i * 0.09, HIP + 0.02, 0.24).paint(colour)
    for y in (0.16, 0.28, 0.4):
        m.box(0.04, 0.04, 0.04).at(0, HIP + y, 0.2).paint("crownGoldLight")
    for i in range(5):
        m.box(0.045, 0.03, 0.03).at(0.03 + i * 0.045, HIP + 0.22 - abs(2 - i) * -0.018, 0.21).paint("crownGoldLight")
    with m.group() as watch:
        dial(m, 0.075, "crownGold")
    watch.at(0.23, HIP + 0.18, 0.2)
    hand = arm(m, -1, "ivoryLight", "skinMid", width=0.56, forward=26, out=6, bend=58)
    with hand, m.group() as oil:
        m.lathe([(0.09, 0), (0.1, 0.05), (0.03, 0.14), (0.018, 0.3), (0, 0.31)], 8).paint("wetCopper")
    oil.at(0, -0.32, 0.05).tilt(x=60)
    hand = arm(m, 1, "ivoryLight", "skinMid", width=0.56, forward=38, out=10, bend=62)
    with hand, m.group() as key:
        m.cylinder(0.034, 0.66, 7).at(0, -0.2, 0).paint("brass")
        m.box(0.16, 0.05, 0.045).at(0.08, 0.38, 0).paint("brass")
        m.box(0.12, 0.05, 0.045).at(0.06, 0.28, 0).paint("brass")
        for s in (-1, 1):
            m.lathe([(0.05, -0.025), (0.11, -0.025), (0.11, 0.025), (0.05, 0.025)], 8).tilt(x=90).at(s * 0.09, -0.26, 0).paint("crownGold")
    key.at(0, -0.32, 0.03).tilt(x=84)


@head_of("casimir-chime")
def casimir_head(m, v):
    skull(m, "skinMid")
    eyes(m, height=0.07)
    # White hair that stands up at both sides, and a moustache like the hands at ten past ten.
    m.box(0.5, 0.3, 0.12).at(0, 0.12, -0.2).paint("furPale")
    for s in (-1, 1):
        m.ball(0.13).at(s * 0.29, 0.22, -0.08).paint("furPale")
        m.ball(0.09).at(s * 0.35, 0.34, -0.06).paint("furPale")
        m.box(0.21, 0.05, 0.05).at(s * 0.1, 0.11, FRONT + 0.02).tilt(z=s * 24).paint("furPale")
        m.box(0.1, 0.035, 0.03).at(s * 0.11, 0.3, FRONT).tilt(z=s * 12).paint("furPale")
    # A flat cap, and a watchmaker's glass pushed up on a strap.
    m.lathe([(0.27, 0), (0.29, 0.06), (0.24, 0.13), (0, 0.17)], 9).at(0, 0.38, -0.02).paint("wineFadedDark")
    m.box(0.32, 0.03, 0.14).at(0, 0.38, 0.25).tilt(x=10).paint("wineFadedDark")
    m.cylinder(0.07, 0.12, 8, top=0.05).tilt(x=70).at(0.12, 0.45, 0.24).paint("brass")
    m.cylinder(0.05, 0.02, 8).tilt(x=70).at(0.12, 0.49, 0.36).paint("sparkAqua")
