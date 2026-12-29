"""
What Simmerdown gives (task 5.133): the ladle that never reached the kettle's bottom, what
Sidony Clogg sells to people who have just had a bath, a duck for whoever found the bath
that is on no map, a tub for one's own house, and a towel that has gone off on its own.
"""

import math

from character import CHEST, back, neck, straps
from furniture import dyed, piece
from kit import model
from rods import TIP, bent, grip, reel, ring_on, rod, stick
from wear_more import OUT, SIDE, hook, lamp, mask, tint, trim


@rod("long-dipper")
def long_dipper(m, v):
    """A bath ladle with a very long handle: a wooden cup under the last third, hooped in copper, brim full."""
    stick(m, (0.1, 0.0), (0.8, 0.0), "woodPale", 0.058, 0.054, 6)
    stick(m, (0.8, 0.0), (TIP, 0.0), "stormPlankPale", 0.052, 0.04, 6)
    for z in (0.44, 0.78, 1.72):
        ring_on(m, z, "wetCopper", 0.08, 0.06)
    # The cup, hung to one side as a ladle's is, and what is in it.
    m.cylinder(0.2, 0.32, 10, top=0.24).at(0, -0.36, 1.34).paint("woodPale")
    for y in (-0.31, -0.13):
        m.cylinder(0.245, 0.055, 10).at(0, y, 1.34).paint("wetCopper")
    m.cylinder(0.2, 0.03, 10).at(0, -0.045, 1.34).paint("poolMint")
    # Steam: three curls of it.
    for z, y, r in ((1.24, 0.12, 0.075), (1.36, 0.24, 0.095), (1.46, 0.36, 0.065)):
        m.ball(r).at(0, y, z).paint("cloudWhite")
    grip(m, "parasolRed", 0.066)
    ring_on(m, 0.12, "wetCopper", 0.09, 0.06)
    reel(m, "wetCopper", "brass", 0.115, 0.26, -0.16)


@rod("nine-lanterns-rod")
def nine_lanterns(m, v):
    """A lacquered pole, and nine paper lanterns under it on three cords: four, three and two."""
    stick(m, (0.1, 0.0), (1.0, 0.02), "parasolDark", 0.056, 0.052, 6)
    stick(m, (1.0, 0.02), (TIP, 0.0), "parasolRed", 0.052, 0.04, 6)
    for z in (0.5, 1.66):
        ring_on(m, z, "brass", 0.08, 0.06)
    count = 0
    for row, many in enumerate((4, 3, 2)):
        y = -0.17 - row * 0.155
        for i in range(many):
            z = 1.1 + (i - (many - 1) / 2) * 0.24
            m.box(0.14, 0.1, 0.15).at(0, y, z).paint(("lampPaper", "lampRose")[count % 2]).use("lamp")
            m.box(0.09, 0.055, 0.08).at(0, y + 0.1, z).paint("parasolDark")
            count += 1
    # The cords, from the pole down to the lowest two.
    for z in (0.98, 1.22):
        stick(m, (z, 0.0), (z, -0.4), "plankDark", 0.022)
    grip(m, "parasolRed", 0.064)
    ring_on(m, 0.1, "brass", 0.088, 0.06)
    reel(m, "parasolDark", "brass", 0.115, 0.26, -0.16)


@rod("kettle-lid-rod")
def kettle_lid(m, v):
    """
    The lid of a kettle on a poker, as wide as a rod may be: black iron with a copper rim and a
    knob, fire under it, and steam that has found the way out. A showpiece.
    """
    stick(m, (0.1, 0.0), (0.8, 0.0), "iron", 0.06, 0.06, 6)
    stick(m, (0.8, 0.0), (TIP, 0.0), "wetCopperDark", 0.058, 0.04, 6)
    # The dome over the shaft, its rim, and the knob.
    m.lathe([(0.44, 0.0), (0.42, 0.1), (0.3, 0.24), (0.12, 0.31), (0.0, 0.32)], 12).at(0, 0.03, 1.18).scale(0.62, 1, 1).paint("iron")
    m.lathe([(0.4, -0.02), (0.48, 0.0), (0.48, 0.07), (0.43, 0.09)], 12).at(0, 0.02, 1.18).scale(0.62, 1, 1).paint("wetCopper")
    m.lathe([(0.0, 0.0), (0.09, 0.03), (0.09, 0.09), (0.0, 0.13)], 7).at(0, 0.355, 1.18).paint("wetCopper")
    # What it keeps in: a bed of fire, drawn as four tongues that hang the wrong way up.
    m.box(0.3, 0.05, 0.72).at(0, -0.05, 1.18).paint("emberMid").use("glow")
    for i, (long, colour) in enumerate(((0.18, "emberDeep"), (0.3, "emberMid"), (0.22, "emberFilm"), (0.33, "emberMid"), (0.17, "emberDeep"))):
        with m.group() as tongue:
            m.cone(0.085, long, 4).tilt(x=180).paint(colour).use("glow")
        tongue.at(0, -0.05, 0.9 + i * 0.14)
    # Steam off the front of the rim, and a chain back to the hand.
    for z, y, r in ((1.66, 0.1, 0.07), (1.72, 0.22, 0.09), (1.66, 0.35, 0.06)):
        m.ball(r).at(0, y, z).paint("cloudWhite").use("glow")
    bent(m, [(1.14, 0.42), (0.92, 0.36), (0.7, 0.2), (0.56, 0.04)], "iron", 0.042)
    for z in (0.46, 1.74):
        ring_on(m, z, "wetCopper", 0.08, 0.06)
    grip(m, "bootLeather", 0.066)
    ring_on(m, 0.1, "wetCopper", 0.09, 0.06)
    reel(m, "wetCopper", "emberMid", 0.12, 0.28, -0.17)


@rod("elbow-grease-rod")
def elbow_grease_rod(m, v):
    """
    A posser, which beats the wash: a long stick with a handle across it, and at the far end a
    copper bell with holes in it, polished until one can see one's face. A towel hangs on it.
    """
    def round_length(near, far, z0, z1, colour, sides=6):
        stick(m, (z0, 0), (z1, 0), colour, near, far, sides)

    round_length(0.06, 0.05, 0.1, 1.24, "woodPale")
    round_length(0.03, 0.022, 1.6, TIP, "woodPale")
    # The bell, open towards the tip.
    for z0, z1, r0, r1, colour in ((1.18, 1.26, 0.08, 0.1, "crownGold"), (1.26, 1.36, 0.1, 0.19, "wetCopper"), (1.36, 1.56, 0.19, 0.23, "wetCopper"), (1.56, 1.63, 0.26, 0.26, "crownGoldLight")):
        round_length(r0, r1, z0, z1, colour, 8)
    round_length(0.21, 0.21, 1.6, 1.645, "wetCopperDark", 8)
    for i in range(5):
        a = i / 5 * math.tau + 0.3
        m.box(0.09, 0.09, 0.1).at(0.185 * math.cos(a), 0.185 * math.sin(a) - 0.045, 1.46).paint("wetCopperDark")
    # Suds.
    for x, y, z, r in ((0.12, 0.2, 1.68, 0.08), (-0.1, 0.12, 1.7, 0.06), (0.05, -0.2, 1.68, 0.07), (-0.16, -0.12, 1.66, 0.05), (0.02, 0.34, 1.5, 0.05), (0.1, -0.32, 1.42, 0.045)):
        m.ball(r).at(x, y - r, z).paint("sparkWhite").use("glow")
    # The handle, which two hands go to.
    m.box(0.1, 0.62, 0.1).at(0, -0.31, 0.42).paint("boxWood")
    for y in (-0.31, 0.25):
        m.box(0.12, 0.07, 0.12).at(0, y, 0.42).paint("crownGold")
    ring_on(m, 0.42, "wetCopper", 0.085, 0.12)
    # One of eleven hundred towels.
    for i, colour in enumerate(("pillowWhite", "blanketBlueLight", "pillowWhite", "blanketBlueLight", "pillowWhite")):
        z = 0.72 + i * 0.075
        m.box(0.13, 0.4 - 0.03 * (i % 2), 0.08).at(0, -0.38 + 0.03 * (i % 2), z).paint(colour)
    m.box(0.15, 0.06, 0.4).at(0, 0.02, 0.87).paint("pillowWhite")
    grip(m, "foundryBrickDark", 0.07)
    ring_on(m, 0.1, "wetCopper", 0.085, 0.05)
    reel(m, "wetCopper", "crownGoldLight", 0.11, 0.24, -0.16)


@model("stray-towel", "quests")
def stray_towel(m, v):
    """A towel that has landed as it liked, half folded, with a stripe at its end."""
    m.box(0.8, 0.05, 0.56).at(0, 0.0, 0).paint("porcelain")
    m.box(0.5, 0.06, 0.5).tilt(z=9).at(-0.12, 0.06, 0.02).paint("cloudWhite")
    for x in (0.26, 0.34):
        m.box(0.045, 0.06, 0.57).at(x, 0.0, 0).paint("canvasBlue")
    m.box(0.3, 0.14, 0.4).tilt(z=-16).at(-0.24, 0.1, -0.02).paint("porcelain")
    m.stands(0.7, 0.5)


@mask("foldedtowel")
def foldedtowel(m, v):
    """Folded in three, and square on the head, where a towel goes."""
    for k in range(3):
        m.box(0.42 - 0.02 * k, 0.065, 0.34).at(0, 0.46 + k * 0.066, 0.01).paint("porcelain")
    tint(m.box(0.43, 0.2, 0.06).at(0, 0.462, 0.1), "canvasBlue")
    trim(m.box(0.43, 0.2, 0.03).at(0, 0.462, 0.0), "canvasRed")


@mask("bathduck")
def bathduck(m, v):
    """A wooden duck on wheels, asleep on whoever has said nothing."""
    tint(m.ball(0.21, 2).scale(0.85, 0.7, 1.2).at(0, 0.5, -0.02), "mapleGold")
    m.ball(0.13, 2).at(0, 0.72, 0.14).paint("mapleGold")
    m.box(0.12, 0.045, 0.12).at(0, 0.78, 0.29).paint("mapleOrange")
    for x in (-0.09, 0.09):
        m.box(0.03, 0.035, 0.06).at(x, 0.86, 0.2).paint("eye")
    m.pyramid(0.12, 0.13, 0.14).tilt(x=-40).at(0, 0.62, -0.24).paint("mapleGold")
    for x in (-0.18, 0.18):
        for z in (-0.13, 0.13):
            trim(m.cylinder(0.075, 0.05, 8).tilt(z=90).at(x + 0.025, 0.52, z), "parasolRed")


@neck("bathtowel")
def bathtowel(m, v):
    """Round the neck, with both ends in front, as after a bath."""
    m.box(0.52, 0.1, 0.44).at(0, 0.5, 0).paint("porcelain")
    for x in (-0.13, 0.13):
        m.box(0.14, 0.36, 0.05).at(x, 0.18, CHEST + 0.04).paint("porcelain")
        for y in (0.2, 0.26):
            tint(m.box(0.145, 0.035, 0.055).at(x, y, CHEST + 0.04), "canvasRed")


@back("washtub")
def washtub(m, v):
    """A pail on the back, with a brush, a rolled towel and a small duck looking out."""
    with m.group() as tub:
        tint(m.cylinder(0.19, 0.3, 10, top=0.23), "woodPale")
        for y in (0.05, 0.2):
            m.cylinder(0.235, 0.045, 10).at(0, y, 0).paint("wetCopper")
        m.cylinder(0.2, 0.02, 10).at(0, 0.29, 0).paint("cloudWhite")
        m.cylinder(0.06, 0.3, 7).tilt(z=20).at(-0.1, 0.24, 0).paint("porcelain")
        m.box(0.05, 0.42, 0.05).tilt(z=-16).at(0.1, 0.2, -0.04).paint("plankDark")
        m.box(0.12, 0.08, 0.1).tilt(z=-16).at(0.21, 0.58, -0.04).paint("wheat")
        m.ball(0.08).at(0, 0.36, 0.05).paint("mapleGold")
        m.box(0.05, 0.025, 0.05).at(0, 0.42, -0.06).paint("mapleOrange")
    tub.at(0, 0.1, -0.24)
    straps(m)


@lamp("paperlamp")
def paperlamp(m, v):
    """A lantern of paper, round as a plum, with a red band."""
    hook(m)
    m.lathe([(0.05, -0.36), (0.11, -0.3), (0.125, -0.22), (0.11, -0.14), (0.05, -0.08)], 9).at(SIDE, 0, OUT).paint("lampPaper").use("lamp")
    tint(m.cylinder(0.13, 0.03, 9).at(SIDE, -0.235, OUT), "parasolRed")
    for y in (-0.38, -0.09):
        m.cylinder(0.065, 0.03, 9).at(SIDE, y, OUT).paint("bogWood")
    m.box(0.025, 0.12, 0.025).at(SIDE, -0.5, OUT).paint("canvasRed")


@piece("steaming-tub")
def steaming_tub(m, v):
    """A tub for one, hooped in copper, with water in it, a step before it and a duck."""
    dyed(m.lathe([(0.62, 0), (0.7, 0.62), (0.72, 0.66), (0.62, 0.66), (0.6, 0.5)], 14), "woodPale")
    for y in (0.1, 0.44):
        m.cylinder(0.73, 0.06, 14, top=0.735).at(0, y, 0).paint("wetCopper")
    m.cylinder(0.62, 0.03, 14).at(0, 0.5, 0).paint("poolMint")
    m.ball(0.09).scale(1, 0.8, 1.3).at(0.34, 0.54, 0.2).paint("mapleGold")
    m.ball(0.06).at(0.34, 0.63, 0.28).paint("mapleGold")
    m.box(0.05, 0.02, 0.05).at(0.34, 0.66, 0.35).paint("mapleOrange")
    for i in range(3):
        a = math.radians(i * 120 + 70)
        m.ball(0.1).at(math.cos(a) * 0.36, 0.54 + 0.14 * i, math.sin(a) * 0.36).paint("cloudWhite")
