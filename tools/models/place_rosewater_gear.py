"""
What Rosewater gives (task 5.137): its four rods, what Corisande Blow has on her counter for a
wardrobe, the mask that the city below sends up, and two things for a house by the water.
"""

import math

from character import back, hat, straps
from furniture import dyed, piece
from kit import model
from rods import TIP, around, bent, grip, length, plate, reel, ring_on, rod, stick
from townsfolk import FRONT
from wear_more import tint, trim


def blossom(m, z, y, size, colour="coralPink", x=0.0, rounds=3):
    """A rose, seen from the side: three rounds of petals, or two on a small one."""
    for grow, shade in ((1.0, colour), (0.42, "blossomLight"), (0.72, "blossom"))[:rounds]:
        plate(m, around(z, y, size * grow, 6, start=grow * 50, end=grow * 50 + 360), shade, 0.09 + (1 - grow) * 0.1, x)


@rod("one-for-each-rod")
def one_for_each_rod(m, v):
    """
    A lamplighter's staff that a rose has grown up on. Under it hang four small parcels on
    ribbons, one for each, and at its end burns a rose-coloured lamp.
    """
    for i, (a, b, r) in enumerate(((0.12, 0.7, 0.056), (0.7, 1.3, 0.047), (1.3, TIP, 0.036))):
        length(m, r, r * 0.86, a, b, ("ivoryLight", "ivoryWarm")[i % 2], 6)
    # The stem goes round it.
    points = [(0.2 + i * 0.25, 0.075 * (1 if i % 2 else -1)) for i in range(6)]
    bent(m, points, "shoreLeafDark", 0.022, None, 3)
    for i, (z, y) in enumerate(points[1:-1]):
        plate(m, [(z - 0.02, y), (z + 0.07, y * 2.4), (z + 0.13, y * 1.2)], "leavesLight", 0.05, (0.03, -0.03)[i % 2])
    for z, y, size, colour in ((0.6, 0.16, 0.12, "coralPink"), (1.0, 0.18, 0.15, "coralPink"), (1.42, 0.15, 0.11, "coralLavender")):
        blossom(m, z, y, size, colour, rounds=3 if size > 0.14 else 2)
    for i, (z, colour, band) in enumerate(((0.62, "canvasBlue", "sunGold"), (0.9, "blossomLight", "feltRed"), (1.18, "lampYellow", "clothTeal"), (1.44, "leavesLight", "pillowWhite"))):
        drop, wide = -0.17 - 0.07 * (i % 2), 0.19 - i * 0.015
        stick(m, (z, -0.04), (z, drop), band, 0.014, None, 3)
        m.box(wide, wide, wide).at(0, drop - wide, z).paint(colour)
        m.box(wide + 0.02, wide + 0.02, 0.045).at(0, drop - wide - 0.01, z).paint(band)
    # The lamp.
    ring_on(m, 1.62, "crownGoldLight", 0.08, 0.04)
    m.ball(0.12).at(0, -0.12, 1.75).paint("lampRose").use("lamp")
    for a in (0.06, -0.12):
        m.box(0.09, 0.03, 0.09).at(0, a, 1.75).paint("crownGold")
    grip(m, "coralPink", 0.068)
    ring_on(m, 0.1, "crownGoldLight", 0.082, 0.04)
    reel(m, "ivoryLight", "paneRose", 0.112, 0.25, -0.155)


@rod("finders-keepers-rod")
def finders_keepers_rod(m, v):
    """
    A boathook that has been about: a brass hook, a magnet as large as a horseshoe, a spyglass for
    a shaft, and a small chest under it that does not quite shut any more.
    """
    for i, (a, b, r) in enumerate(((0.12, 0.62, 0.078), (0.62, 1.08, 0.062), (1.08, 1.46, 0.047))):
        length(m, r, r, a, b, ("bootLeather", "brass", "bootLeatherDark")[i], 8)
        ring_on(m, b, "crownGoldLight", r + 0.02, 0.06, 8)
    length(m, 0.034, 0.026, 1.46, TIP, "woodPale", 6)
    # The hook over it and the magnet under it.
    bent(m, [(1.46, 0.03), (1.52, 0.24), (1.66, 0.3), (1.76, 0.2)], "crownGold", 0.036, 0.02)
    outline = around(1.62, -0.2, 0.19, 6, 0, 180) + around(1.62, -0.2, 0.1, 6, 0, 180)[::-1]
    plate(m, outline, "feltRed", 0.1)
    for z in (1.475, 1.765):
        plate(m, [(z - 0.05, -0.2), (z + 0.05, -0.2), (z + 0.05, -0.34), (z - 0.05, -0.34)], "fishSilver", 0.1)
    # What it has found today, on the magnet.
    for z, y, colour in ((1.47, -0.4, "crownGoldLight"), (1.75, -0.39, "bronze"), (1.7, -0.44, "crownGoldLight")):
        plate(m, around(z, y, 0.05, 6), colour, 0.05)
    # The chest, and the light in it.
    for z in (0.66, 1.0):
        stick(m, (z, -0.05), (z, -0.18), "rope", 0.014)
    m.box(0.26, 0.17, 0.44).at(0, -0.42, 0.83).paint("boxWoodDark")
    m.box(0.22, 0.05, 0.4).at(0, -0.26, 0.83).paint("lampYellow").use("lamp")
    m.box(0.27, 0.1, 0.45).at(0, -0.2, 0.83).tilt(x=8).paint("boxWood")
    for z in (0.67, 0.83, 0.99):
        m.box(0.29, 0.18, 0.045).at(0, -0.425, z).paint("crownGold")
    # A map, rolled up and tucked under the ring.
    stick(m, (0.44, 0.12), (0.92, 0.14), "pillowWhite", 0.05, 0.05, 6)
    ring_on(m, 0.66, "feltRed", 0.02, 0.03)
    m.box(0.12, 0.12, 0.05).at(0, 0.07, 0.68).paint("feltRed")
    grip(m, "bootLeatherDark", 0.075)
    reel(m, "brass", "crownGoldLight", 0.12, 0.27, -0.18)


@rod("slow-waltz-rod")
def slow_waltz_rod(m, v):
    """
    Rose glass and gold, drawn out thin and turned as it was drawn. Water goes round it in one
    long ribbon from the hand to the tip, wider and wider, and in the widest turn two small
    people dance, one of them upside down.
    """
    length(m, 0.052, 0.042, 0.12, 0.9, "crownGold", 7)
    length(m, 0.042, 0.024, 0.9, TIP, "paneRose", 7).use("glow")
    # The ribbon goes round it three times, and leaves the middle to the dancers.
    count = 21
    spots = []
    for i in range(count + 1):
        t = i / count
        a = t * math.tau * 3.5
        r = 0.07 + 0.29 * math.sin(math.pi * t) ** 1.2
        spots.append((0.34 + t * 1.4, math.sin(a) * r, math.cos(a) * r))
    for i, ((z0, y0, x0), (z1, y1, x1)) in enumerate(zip(spots, spots[1:])):
        fat = 0.02 + 0.026 * math.sin(math.pi * i / count)
        stick(m, (z0, y0), (z1, y1), ("poolTurquoise", "sparkAqua")[i // 3 % 2], fat, fat, 3, x0, x1).use("glow")
    # Those who dance on the shaft, and those who dance under it, heel to heel.
    for up, coat, gown in ((1, "clothNavy", "blossomLight"), (-1, "slateViolet", "sparkWhite")):
        plate(m, [(0.9, up * 0.05), (1.0, up * 0.05), (0.99, up * 0.26), (0.91, up * 0.26)], coat, 0.12)
        plate(m, [(1.0, up * 0.05), (1.22, up * 0.05), (1.13, up * 0.17), (1.13, up * 0.25), (1.06, up * 0.25), (1.06, up * 0.17)], gown, 0.14)
        for z in (0.95, 1.095):
            plate(m, around(z, up * 0.305, 0.05, 6), "skinLight" if up > 0 else "sparkAqua", 0.1)
    for z, y, colour in ((0.945, 0.325, "hairDark"), (1.115, 0.33, "hairGinger")):
        plate(m, around(z, y, 0.045, 5), colour, 0.08)
    stick(m, (0.98, 0.22), (1.1, 0.21), "pillowWhite", 0.018)
    m.box(0.06, 0.06, 0.06).tilt(x=45).at(0, 0.12, 1.74).paint("sparkWhite").use("glow")
    grip(m, "pillowWhite", 0.064)
    for z in (-0.16, 0.0, 0.12):
        ring_on(m, z, "crownGoldLight", 0.078, 0.03, 6)
    blossom(m, 0.26, 0.12, 0.09, rounds=2)
    reel(m, "crownGold", "paneRose", 0.12, 0.28, -0.17)


@rod("evening-gun-rod")
def evening_gun_rod(m, v):
    """The little one of the evening gun: a brass barrel on a red carriage with two wheels, and a sprat that looks out."""
    length(m, 0.1, 0.1, 0.14, 0.4, "brass", 7)
    length(m, 0.1, 0.078, 0.4, 1.2, "crownGold", 7)
    length(m, 0.08, 0.1, 1.2, 1.34, "brass", 7)
    for z, r in ((0.16, 0.12), (0.42, 0.115), (1.34, 0.118)):
        ring_on(m, z, "crownGoldLight", r, 0.045, 7)
    # A wreath of roses on it, since it says something kind.
    for z, y, colour in ((0.86, 0.12, "coralPink"), (0.96, 0.13, "blossomLight"), (1.06, 0.12, "coralPink")):
        blossom(m, z, y, 0.065, colour, rounds=2)
    # The sprat: head and shoulders out of the muzzle, and the line in its mouth.
    plate(m, [(1.32, 0.07), (1.5, 0.095), (1.66, 0.03), (1.66, -0.03), (1.5, -0.09), (1.32, -0.07)], "fishSilver", 0.12)
    plate(m, [(1.32, 0.08), (1.5, 0.105), (1.64, 0.04), (1.5, 0.03), (1.32, 0.02)], "canvasBlue", 0.13)
    m.box(0.15, 0.055, 0.055).at(0, 0.0, 1.555).paint("sparkWhite").use("glow")
    m.box(0.16, 0.03, 0.03).at(0, 0.012, 1.56).paint("eye")
    stick(m, (1.64, 0.0), (TIP, 0.0), "woodPale", 0.026, 0.02)
    # A slim carriage with a trail, and one large wheel.
    plate(m, [(0.34, -0.09), (1.1, -0.09), (1.0, -0.17), (0.5, -0.15)], "feltRed", 0.13)
    plate(m, around(1.02, -0.24, 0.21, 10), "boxWoodDark", 0.24)
    plate(m, around(1.02, -0.24, 0.15, 6), "sunGold", 0.26)
    m.box(0.3, 0.07, 0.07).at(0, -0.275, 1.02).paint("crownGold")
    # Two more wait in a rack over the breech, heads down and tails up.
    for i in range(2):
        z = 0.48 + i * 0.17
        plate(m, [(z - 0.03, 0.09), (z + 0.03, 0.09), (z + 0.045, 0.22), (z, 0.34), (z - 0.045, 0.22)], "fishSilver", 0.1)
        plate(m, [(z, 0.32), (z + 0.055, 0.42), (z - 0.055, 0.42)], "canvasBlue", 0.09)
    # The fuse, alight.
    stick(m, (0.24, 0.09), (0.16, 0.22), "rope", 0.018)
    m.ball(0.05).at(0, 0.24, 0.15).paint("emberGold").use("lamp")
    grip(m, "feltRed", 0.07)
    ring_on(m, BUTT_RING, "crownGoldLight", 0.084, 0.04)
    reel(m, "brass", "feltRed", 0.105, 0.24, -0.19)


BUTT_RING = 0.08


@hat("boaterrose")
def boater_rose(m, v):
    """A straw boater with a ribbon, and one rose that was fresh this morning, every morning."""
    m.cylinder(0.4, 0.05, 12).at(0, 0.44, -0.02).paint("thatch")
    m.cylinder(0.28, 0.17, 12).at(0, 0.48, -0.02).paint("sunGold")
    tint(m.cylinder(0.29, 0.08, 12).at(0, 0.49, -0.02), "canvasBlue")
    tint(m.box(0.07, 0.24, 0.03).at(0.2, 0.28, -0.32).tilt(x=16), "canvasBlue")
    for r, y, colour in ((0.11, 0.5, "coralPink"), (0.08, 0.55, "blossom"), (0.045, 0.6, "blossomLight")):
        m.lathe([(r * 0.7, 0), (r, 0.05), (r * 0.7, 0.09)], 6).at(-0.22, y, 0.2).paint(colour)
    m.box(0.16, 0.03, 0.08).turn(40).at(-0.33, 0.51, 0.12).paint("leavesLight")


@model("glasses-rosemask", "character", sits="joint")
def rose_mask(m, v):
    """Half a face of rose glass and gold, for a ball that one is asked to from below."""
    z = FRONT + 0.03
    tint(m.box(0.5, 0.19, 0.05).at(0, 0.21, z), "paneRose")
    for s in (-1, 1):
        tint(m.box(0.14, 0.13, 0.04).tilt(z=-s * 34).at(s * 0.27, 0.32, z), "paneRose")
        m.box(0.12, 0.08, 0.02).at(s * 0.11, 0.27, z + 0.03).paint("eye")
        m.box(0.16, 0.025, 0.02).at(s * 0.11, 0.355, z + 0.03).paint("crownGoldLight")
        m.box(0.16, 0.025, 0.02).at(s * 0.11, 0.24, z + 0.03).paint("crownGoldLight")
        m.box(0.03, 0.05, 0.44).at(s * 0.255, 0.28, 0).paint("crownGold")
    m.pyramid(0.09, 0.13, 0.06).at(0, 0.38, z).paint("crownGoldLight")
    m.box(0.05, 0.05, 0.03).at(0, 0.4, z + 0.04).paint("sparkWhite").use("glow")


@back("canalcape")
def canal_cape(m, v):
    """A cape to the knee with a high collar, its hem worked in gold as the light lies on a canal."""
    tint(m.box(0.62, 0.13, 0.44).at(0, 0.5, 0.0), "clothTeal")
    tint(m.box(0.46, 0.17, 0.08).at(0, 0.6, -0.2).tilt(x=-10), "clothTeal")
    for i, (wide, y, z) in enumerate(((0.58, 0.18, -0.09), (0.68, -0.16, -0.14), (0.78, -0.5, -0.2))):
        tint(m.box(wide, 0.36, 0.07).at(0, y, z).tilt(x=9), "clothTeal")
    for i in range(6):
        x = -0.31 + i * 0.124
        trim(m.box(0.11, 0.035, 0.03).at(x, -0.44 + 0.035 * (i % 2), -0.265).tilt(x=9), "crownGoldLight")
        trim(m.box(0.11, 0.035, 0.03).at(x, -0.36 + 0.035 * ((i + 1) % 2), -0.25).tilt(x=9), "crownGoldLight")
    for x in (-0.12, 0.12):
        m.ball(0.05).at(x, 0.55, 0.22).paint("crownGoldLight")
    m.box(0.24, 0.03, 0.03).at(0, 0.56, 0.24).paint("crownGold")
    straps(m)


@piece("rose-glass-lamp")
def rose_glass_lamp(m, v):
    """A lamp out of the panes that were left over: rose, and paler above."""
    m.lathe([(0.2, 0), (0.17, 0.05), (0.05, 0.1), (0.045, 0.62)], 9).paint("crownGold")
    dyed(m.lathe([(0.3, 0.56), (0.25, 0.74), (0.09, 0.9)], 9), "paneRose").use("lamp")
    m.lathe([(0.31, 0.54), (0.31, 0.58)], 9).paint("crownGoldLight")
    m.ball(0.06).at(0, 0.88, 0).paint("crownGoldLight")
    for i in range(9):
        a = math.tau * i / 9
        m.box(0.03, 0.06, 0.03).at(math.sin(a) * 0.29, 0.48, math.cos(a) * 0.29).paint("sparkWhite")
    m.light(0, 0.7, 0.1)


@piece("orange-pot")
def orange_pot(m, v):
    """A small orange tree in a pot from the Orange Quays, clipped round."""
    dyed(m.lathe([(0.24, 0), (0.32, 0.34), (0.35, 0.36), (0.35, 0.44), (0.29, 0.44)], 10), "rustStoneTop")
    m.cylinder(0.28, 0.03, 9).at(0, 0.4, 0).paint("bogWood")
    m.cylinder(0.055, 0.62, 6).at(0, 0.4, 0).paint("boxWoodDark")
    m.ball(0.4).at(0, 0.88, 0).paint("shoreLeafDark")
    m.ball(0.3).at(-0.08, 1.16, 0.08).paint("leavesLight")
    for x, y, z in ((0.24, 1.24, 0.23), (-0.2, 1.18, 0.29), (0.06, 1.42, 0.3), (-0.34, 1.35, 0.08), (0.36, 1.42, 0.02), (0.05, 1.16, 0.35)):
        m.ball(0.075).at(x, y - 0.07, z).paint("coralOrange")
