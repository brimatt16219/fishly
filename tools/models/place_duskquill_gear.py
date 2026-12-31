"""
What Duskquill gives (task 5.143): its four rods, a lit window, a cap with an inkpot and a hood of stars
for the head, the ink gown of a student and borrowed books for the back, and three things for a house
that would like to have been a castle.
"""

import math

from character import back, hat, straps
from furniture import dyed, piece
from overgrown import dice
from place_glasswrack import tube
from rods import TIP, bent, grip, length, plate, reel, ring_on, rod, shaft, stick
from wear_more import tint, trim

GOLD = "crownGoldLight"


def star(r, small=0.45, points=5):
    """Corners of a star round the middle, its first point up."""
    return [(math.sin(math.tau * k / (points * 2)) * r * (small if k % 2 else 1), math.cos(math.tau * k / (points * 2)) * r * (small if k % 2 else 1)) for k in range(points * 2)]


@rod("eternal-student-rod")
def eternal_student(m, v):
    """
    A pen as long as a rod: a quill of blue and white wound along a dark shaft, an exercise book strapped
    to it with a red corner, a bottle of ink on a clip, and a golden nib at the tip that has a drop on it.
    """
    shaft(m, 0.05, 0.022, ["inkIndigo", "nightViolet", "inkIndigo"])
    # The feather: two rows of barbs, each longer than the last and then shorter again.
    for i in range(11):
        t = i / 10
        z, wide = 0.62 + t * 0.6, 0.1 + 0.17 * math.sin(math.pi * min(1, t * 1.15))
        for s in (-1, 1):
            if s == 1 and i in (4, 7):
                continue
            plate(m, [(z, 0.03), (z + 0.09, 0.03), (z - 0.08 + 0.07, 0.03 + s * wide), (z - 0.1, 0.03 + s * wide * 0.92)], ("canvasBlue", "porcelain", "cloudBlue")[(i + (s > 0)) % 3], 0.02, 0.0)
    # The exercise book under it, with its pages a little open.
    m.box(0.05, 0.28, 0.24).at(0.0, -0.33, 0.44).paint("canvasBlue")
    m.box(0.075, 0.24, 0.2).at(0.0, -0.31, 0.45).paint("porcelain")
    m.box(0.09, 0.07, 0.07).at(0.0, -0.33, 0.53).paint("coralRed")
    for z in (0.36, 0.52):
        ring_on(m, z, "bootLeather", 0.058, 0.025)
        stick(m, (z, -0.02), (z, -0.1), "bootLeather", 0.014, 0.014, 3)
    # Ink.
    m.lathe([(0.05, 0), (0.075, 0.02), (0.075, 0.09), (0.035, 0.12), (0.035, 0.16)], 8).at(0, 0.05, 0.26).paint("glassDeep")
    m.cylinder(0.045, 0.04, 8).at(0, 0.2, 0.26).paint("crownGold")
    length(m, 0.045, 0.034, 1.24, 1.32, "crownGold", 8)
    length(m, 0.034, 0.004, 1.32, TIP, GOLD, 5)
    m.ball(0.026).at(0, -0.03, TIP - 0.02).paint("inkIndigo")
    grip(m, "canvasBlue", 0.062)
    ring_on(m, 0.12, "crownGold", 0.072, 0.03)
    reel(m, "crownGold", "canvasBlue", 0.1, 0.1, -0.16)


@rod("as-i-recall-rod")
def as_i_recall(m, v):
    """
    An old rod of grey wood that hung on a hook for longer than anybody remembers: ivy has grown up it, and a
    fish of pale light swims round it, never quite where it was. A tag with half a name hangs from the grip.
    """
    shaft(m, 0.054, 0.02, ["duskStoneShade", "duskStonePale", "duskStoneShade"])
    for i in range(15):
        t = i / 14
        a = t * math.tau * 2.4
        z = 0.24 + t * 0.94
        r = 0.066 - t * 0.02
        x, y = r * math.cos(a), r * math.sin(a)
        if i:
            tube(m, was, (x, y, z), 0.013, 0.012, "duskTurfDeep", 3)
        was = (x, y, z)
        if i % 2 == 0:
            with m.group() as leaf:
                m.loft([[(0, 0, d), (0.065, 0.03, d), (0.09, 0.11, d), (0, 0.15, d), (-0.08, 0.1, d), (-0.06, 0.03, d)] for d in (-0.008, 0.008)]).paint(("duskLeafTeal", "duskLeafTealLight", "duskTurfDeep")[i // 2 % 3])
            leaf.tilt(z=math.degrees(a) - 90).at(x, y, z)
    # The pale fish, and where it was.
    for a, z, size, colour in ((1.2, 1.2, 1.55, "spiritPale"), (2.5, 0.88, 1.15, "ghostCloth"), (4.4, 0.64, 0.85, "cloudBlue")):
        x, y = 0.22 * math.cos(a), 0.22 * math.sin(a)
        body = [(z + 0.15 * size, y), (z + 0.03 * size, y + 0.06 * size), (z - 0.1 * size, y + 0.012), (z - 0.18 * size, y + 0.065 * size), (z - 0.18 * size, y - 0.065 * size), (z - 0.1 * size, y - 0.012), (z + 0.03 * size, y - 0.06 * size)]
        plate(m, body, colour, 0.03, x).use("glow")
    # The hook that it hung on, and the tag.
    bent(m, [(0.02, 0.06), (0.05, 0.19), (0.16, 0.2), (0.17, 0.1)], "iron", 0.018, 0.012, 4)
    stick(m, (0.14, -0.05), (0.12, -0.2), "boxWoodLight", 0.007, 0.007, 3)
    m.box(0.012, 0.15, 0.09).at(0, -0.34, 0.11).paint("porcelain")
    m.box(0.02, 0.02, 0.05).at(0, -0.26, 0.11).paint("inkIndigo")
    grip(m, "bootLeatherDark", 0.064)
    ring_on(m, 0.12, "duskTurfDeep", 0.07, 0.03)
    reel(m, "iron", "spiritPale", 0.105, 0.26, -0.16)
    m.ball(0.026).at(0, 0, TIP - 0.02).paint("sparkWhite").use("glow")


@rod("one-of-three-rod")
def one_of_three(m, v):
    """
    A dark staff that parts in three at the top, and on each arm a small lamp of brass. Two of them have warm glass
    and one has green: the green one does not flicker, and says nothing.
    """
    shaft(m, 0.055, 0.03, ["nightDeep", "duskSlateDark", "nightDeep"])
    for z in (0.34, 0.6):
        ring_on(m, z, "brass", 0.064, 0.05)
    for i, (x, y) in enumerate(((0.0, 0.27), (-0.27, -0.12), (0.27, -0.12))):
        tube(m, (0, 0, 0.84), (x * 0.8, y * 0.8, 1.0), 0.032, 0.026, "brass", 5)
        tube(m, (x * 0.8, y * 0.8, 1.0), (x, y, 1.14), 0.026, 0.02, "brass", 5)
        true = i == 0
        with m.group() as lamp:
            m.lathe([(0.03, 0), (0.09, 0.03), (0.09, 0.05)], 6).paint("iron")
            m.lathe([(0.065, 0.05), (0.082, 0.12), (0.06, 0.21)], 6).paint("glassPale" if true else "lantern").use("lamp")
            m.lathe([(0.095, 0.2), (0.05, 0.28), (0.012, 0.34)], 6).paint("iron")
            for k in range(3):
                a = k / 3 * math.tau
                m.box(0.012, 0.17, 0.012).at(0.084 * math.sin(a), 0.045, 0.084 * math.cos(a)).paint("iron")
        lamp.at(x, y - 0.12, 1.16)
    length(m, 0.03, 0.014, 0.84, TIP, "duskSlateDark", 5)
    # An eye that is shut, on the shaft: it does not want to be asked.
    ring_on(m, 0.47, "glassGreen", 0.068, 0.07)
    for x in (-0.03, 0.03):
        m.box(0.03, 0.012, 0.03).at(x, 0.064, 0.47).paint("sparkWhite")
    grip(m, "nightViolet", 0.064)
    for z in (-0.04, 0.05, 0.13):
        ring_on(m, z, "brass", 0.07, 0.018)
    reel(m, "brass", "glassGreen", 0.108, 0.24, -0.17)


@rod("wishful-thinking-rod", 2)
def wishful_thinking(m, v):
    """
    The showpiece. A telescope drawn out as long as a rod, night blue and gold, with a hoop of stars round its upper half
    that hang on nothing, and at the tip one that has only just come down. In the second the hoop has turned and they burn.
    """
    for z0, z1, r, colour in ((0.16, 0.52, 0.074, "nightDeep"), (0.5, 0.84, 0.06, "canvasBlue"), (0.82, 1.12, 0.046, "nightViolet"), (1.1, 1.36, 0.032, "canvasBlue")):
        length(m, r, r * 0.95, z0, z1, colour, 10)
        ring_on(m, z1 - 0.02, "crownGold", r + 0.014, 0.045)
        ring_on(m, z0 + 0.03, "crownGoldDark", r + 0.008, 0.02)
    # Small stars let into the tubes.
    for i in range(10):
        a, z = dice(i, 2) * math.tau, 0.24 + i * 0.1
        r = 0.076 if z < 0.5 else 0.062 if z < 0.84 else 0.048
        m.ball(0.013, 0).at(r * math.cos(a), r * math.sin(a), z).paint("sparkWhite").use("glow")
    c, big = 0.92, 0.33
    lean = 0.34 if v == 0 else -0.34
    count = 20
    spot = lambda a: (big * math.cos(a), big * math.sin(a), c + big * math.cos(a) * lean)
    for k in range(count):
        tube(m, spot(k / count * math.tau), spot((k + 1) / count * math.tau), 0.028, 0.028, GOLD if v else "crownGold", 4, "glow" if v else "solid")
    for k in range(4):
        a = k / 4 * math.tau + 0.4
        x, y, z = spot(a)
        tube(m, (x * 0.18, y * 0.18, c), (x, y, z), 0.014, 0.014, "crownGoldDark", 4)
    for k in range(7):
        a = k / 7 * math.tau + (0.0 if v == 0 else 0.35)
        x, y, z = spot(a)
        size = (0.092, 0.066, 0.078)[k % 3] * (1.15 if v else 1)
        with m.group() as one:
            m.loft([[(p * s, q * s, d) for p, q in star(size)] for d, s in ((-0.028, 0.3), (0, 1), (0.028, 0.3))]).paint("sunGold" if k % 3 else "sparkWhite").use("glow")
        one.at(x, y, z)
    # The one at the tip, with its tail still behind it.
    with m.group() as tip:
        m.loft([[(p * s, q * s, d) for p, q in star(0.096)] for d, s in ((-0.045, 0.3), (0, 1), (0.045, 0.3))]).paint("sunGold").use("lamp")
        m.ball(0.032, 0).at(0, -0.03, 0.03).paint("sparkWhite").use("lamp")
    tip.at(0, 0, TIP - 0.057)
    for k in range(3):
        a = k / 3 * math.tau + 0.5
        stick(m, (1.36, 0.05 * math.sin(a)), (1.16, 0.17 * math.sin(a)), ("crownGoldLight", "sparkWhite", "cloudBlue")[k], 0.016, 0.004, 3)
    # The end one looks into, and a wheel to bring it nearer.
    length(m, 0.05, 0.085, -0.2, -0.12, "crownGold", 10)
    ring_on(m, 0.3, GOLD, 0.094, 0.03)
    grip(m, "nightViolet", 0.066)
    for z in (-0.05, 0.05, 0.13):
        ring_on(m, z, "crownGold", 0.074, 0.02)
    reel(m, "crownGold", "canvasBlue", 0.115, 0.18, -0.18)


@hat("sparewindow")
def spare_window(m, v):
    """The one that was too many: a small pointed window with a light in it, on a bit of wall that has settled on somebody's head."""
    for i, (x, y, wide) in enumerate(((-0.2, 0.42, 0.24), (0.06, 0.4, 0.28), (0.26, 0.43, 0.18))):
        tint(m.box(wide, 0.16, 0.36).at(x, y, 0), ("duskStone", "duskStoneShade", "duskStonePale")[i])
    arch = [(-0.2, 0), (0.2, 0), (0.2, 0.34), (0.13, 0.5), (0, 0.62), (-0.13, 0.5), (-0.2, 0.34)]
    m.loft([[(x * 1.25, 0.55 + y * 1.03, z) for x, y in arch] for z in (-0.12, 0.1)]).paint("duskStonePale")
    for z in (-0.13, 0.11):
        m.loft([[(x, 0.58 + y * 0.96, z + d) for x, y in arch] for d in (-0.012, 0.012)]).paint("windowLit").use("lamp")
        m.box(0.03, 0.6, 0.04).at(0, 0.59, z).paint("duskSlateDark")
        m.box(0.38, 0.03, 0.04).at(0, 0.86, z).paint("duskSlateDark")
    # Whoever waves.
    m.ball(0.06).at(0.09, 0.62, 0.125).paint("inkIndigo")
    m.box(0.03, 0.13, 0.02).tilt(z=-24).at(0.13, 0.66, 0.135).paint("inkIndigo")
    for x in (-0.26, 0.27):
        m.ball(0.07).at(x, 0.5, 0.14).paint("duskLeafTeal")
        m.ball(0.05).at(x * 1.1, 0.42, 0.18).paint("duskLeafTealLight")


@hat("inkpotcap")
def inkpot_cap(m, v):
    """A square cap, as one wears where one is taught, with a pot of ink on top instead of a button and a quill that stands in it."""
    tint(m.lathe([(0.3, 0.36), (0.32, 0.5), (0.28, 0.58)], 12), "canvasBlue")
    tint(m.box(0.84, 0.05, 0.84).turn(45).at(0, 0.57, 0), "canvasBlue")
    m.lathe([(0.08, 0.62), (0.12, 0.65), (0.12, 0.74), (0.06, 0.79), (0.07, 0.83)], 9).at(0.0, 0, 0).paint("glassDeep")
    with m.group() as quill:
        m.box(0.02, 0.32, 0.02).paint("porcelain")
        m.loft([[(0.0, 0.08, z), (0.1, 0.2, z), (0.09, 0.34, z), (0.0, 0.45, z), (-0.06, 0.32, z), (-0.05, 0.15, z)] for z in (-0.012, 0.012)]).paint("cloudBlue")
    quill.tilt(z=-32).at(0.02, 0.76, 0)
    trim(m.box(0.02, 0.02, 0.44).turn(45).at(0.17, 0.62, 0.17), "crownGold")
    m.box(0.03, 0.26, 0.03).at(0.34, 0.36, 0.34).paint("crownGold")
    m.ball(0.045).at(0.34, 0.28, 0.34).paint(GOLD)


@hat("starhood")
def star_hood(m, v):
    """A hood of the night with its point hanging down behind, sewn all over with stars; the one at the point is lit."""
    tint(m.lathe([(0.36, 0.34), (0.38, 0.42), (0.34, 0.58), (0.2, 0.72), (0, 0.77)], 12), "nightDeep")
    tint(m.box(0.62, 0.42, 0.12).at(0, -0.02, -0.33), "nightDeep")
    for s in (-1, 1):
        tint(m.box(0.1, 0.4, 0.42).at(s * 0.33, 0.0, -0.12), "nightDeep")
    trim(m.lathe([(0.38, 0.35), (0.42, 0.39), (0.38, 0.43)], 12), "crownGold")
    spots = [(0, 0.62, -0.2), (0, 0.6, -0.42), (0, 0.44, -0.56), (0, 0.22, -0.6)]
    for i, (a, b) in enumerate(zip(spots, spots[1:])):
        tint(tube(m, a, b, 0.2 - i * 0.06, 0.14 - i * 0.055, "nightDeep", 8), "nightDeep")
    with m.group() as last:
        m.loft([[(p * s, q * s, d) for p, q in star(0.1)] for d, s in ((-0.03, 0.3), (0, 1), (0.03, 0.3))]).paint("sunGold").use("glow")
    last.at(0, 0.14, -0.61)
    for i in range(9):
        a = i / 9 * math.tau + 0.2
        y = 0.5 + 0.12 * dice(i, 3)
        r = 0.36 if y < 0.56 else 0.3
        m.ball(0.026, 0).at(r * math.sin(a), y, r * math.cos(a)).paint("sparkWhite" if i % 2 else "sunGold").use("glow")


@back("inkgown")
def ink_gown(m, v):
    """The gown of a student of Duskquill, in ink blue: wide, a little too long, with a collar of grey, a pocket that goes all the way down, and a blot."""
    tint(m.loft([
        [(-0.34, 0.36, -0.24), (0.34, 0.36, -0.24), (0.34, 0.36, -0.3), (-0.34, 0.36, -0.3)],
        [(-0.42, 0.0, -0.28), (0.42, 0.0, -0.28), (0.42, 0.0, -0.36), (-0.42, 0.0, -0.36)],
        [(-0.54, -0.72, -0.34), (0.54, -0.72, -0.34), (0.5, -0.72, -0.5), (-0.5, -0.72, -0.5)],
    ]), "canvasBlue")
    # Folds, so that it is cloth and not a board.
    for i, x in enumerate((-0.36, -0.14, 0.1, 0.33)):
        tint(m.loft([[(x * 0.7 - 0.03, 0.2, -0.32), (x * 0.7 + 0.03, 0.2, -0.32), (x * 0.7, 0.2, -0.35)], [(x - 0.07, -0.72, -0.47), (x + 0.07, -0.72, -0.47), (x, -0.72, -0.57)]]), "nightDeep" if i % 2 else "canvasBlue")
    trim(m.box(0.74, 0.12, 0.16).at(0, 0.32, -0.26), "duskStonePale")
    trim(m.box(1.06, 0.06, 0.2).at(0, -0.73, -0.42), "crownGold")
    m.box(0.2, 0.2, 0.03).at(0.24, -0.34, -0.45).paint("nightViolet")
    m.box(0.22, 0.04, 0.05).at(0.24, -0.15, -0.44).paint("crownGoldDark")
    m.cylinder(0.05, 0.02, 7).tilt(x=90).at(-0.2, -0.4, -0.5).paint("inkIndigo")
    straps(m)


@back("bookstrap")
def book_strap(m, v):
    """Five books that were to be brought back by Friday, in a strap of leather, with a slip in each and a candle stub on top."""
    y = -0.44
    for i, (high, wide, deep, colour) in enumerate(((0.16, 0.62, 0.36, "coralRed"), (0.12, 0.56, 0.34, "canvasBlue"), (0.18, 0.6, 0.3, "duskTurfDeep"), (0.11, 0.5, 0.34, "crownGoldDark"), (0.14, 0.44, 0.3, "nightViolet"))):
        with m.group() as book:
            tint(m.box(wide, high, deep), colour)
            m.box(wide - 0.06, high - 0.05, deep - 0.02).at(0.05, 0.025, -0.03).paint("porcelain")
            m.box(0.05, high * 0.5, 0.02).at(-wide * 0.2, high * 0.25, -deep / 2 - 0.02).paint("sunGold")
        book.turn((-1) ** i * (4 + 2 * i)).at(0, y, -0.4)
        y += high
    for x in (-0.14, 0.14):
        trim(m.box(0.06, 0.78, 0.42).at(x, -0.47, -0.4), "bootLeather")
    m.box(0.09, 0.1, 0.03).at(0.14, -0.1, -0.62).paint("crownGold")
    m.cylinder(0.05, 0.12, 7).at(-0.06, y + 0.0, -0.42).paint("porcelain")
    m.cone(0.03, 0.08, 5).at(-0.06, y + 0.12, -0.42).paint("lantern").use("glow")
    straps(m)


@piece("restless-stool")
def restless_stool(m, v):
    """A flight of four steps with a rail, out of a castle where they move. It leads nowhere, and has turned a little since one last looked."""
    for i in range(4):
        dyed(m.box(0.64, 0.08, 0.24).turn(i * 3).at(0.02 * i, 0.2 + i * 0.2, 0.26 - i * 0.18), "boxWood")
        m.box(0.6, 0.2 + i * 0.2, 0.07).turn(i * 3).at(0.02 * i, 0, 0.2 - i * 0.18).paint("duskStoneShade")
    for s in (-1, 1):
        for z, high in ((0.3, 0.72), (-0.3, 1.32)):
            m.box(0.06, high, 0.06).at(s * 0.33, 0, z).paint("boxWoodDark")
            m.ball(0.055).at(s * 0.33, high - 0.03, z).paint("crownGold")
        tube(m, (s * 0.33, 0.68, 0.3), (s * 0.33, 1.28, -0.3), 0.03, 0.03, "boxWoodDark", 5)


@piece("spare-kettle")
def spare_kettle(m, v):
    """A copper kettle on three legs over three coals, full of something violet that has a bubble in it, and a spoon that stirs when nobody looks."""
    dyed(m.lathe([(0.12, 0.22), (0.32, 0.3), (0.4, 0.5), (0.36, 0.7), (0.41, 0.76), (0.37, 0.78), (0.33, 0.7)], 12), "wetCopper")
    m.cylinder(0.34, 0.02, 12).at(0, 0.69, 0).paint("paneViolet").use("glow")
    for x, z, r in ((0.12, 0.06, 0.09), (-0.12, 0.1, 0.06), (0.0, -0.15, 0.07)):
        m.ball(r).at(x, 0.7 - r * 0.6, z).paint("snowViolet").use("glow")
    for k in range(3):
        a = k / 3 * math.tau
        tube(m, (0.36 * math.sin(a), 0, 0.36 * math.cos(a)), (0.3 * math.sin(a), 0.36, 0.3 * math.cos(a)), 0.035, 0.03, "iron", 5)
        m.rock(0.09, 0.2, 1).at(0.12 * math.sin(a + 1), 0.0, 0.12 * math.cos(a + 1)).paint("emberMid").use("glow")
    tube(m, (0.08, 0.62, 0.0), (0.34, 1.16, -0.1), 0.022, 0.02, "boxWoodLight", 5)
    m.light(0, 0.8, 0)


@piece("night-globe")
def night_globe(m, v):
    """A globe of the night on a stand of brass: dark blue, with every star where it belongs, but for one that lies on the foot."""
    dyed(m.lathe([(0.32, 0), (0.32, 0.05), (0.1, 0.12), (0.06, 0.3)], 10), "boxWood")
    m.ball(0.34, 2).at(0, 0.36, 0).paint("nightDeep")
    for i in range(18):
        t, u = dice(i, 7) * math.tau, 0.3 + dice(i, 8) * 2.5
        m.ball(0.02 + 0.014 * dice(i, 9), 0).at(0.34 * math.sin(u) * math.sin(t), 0.69 + 0.34 * math.cos(u), 0.34 * math.sin(u) * math.cos(t)).paint("sunGold" if i % 3 else "sparkWhite").use("glow")
    for k in range(16):
        a, b = k / 16 * math.tau, (k + 1) / 16 * math.tau
        tube(m, (0.4 * math.sin(a), 0.7 + 0.16 * math.sin(a), 0.4 * math.cos(a)), (0.4 * math.sin(b), 0.7 + 0.16 * math.sin(b), 0.4 * math.cos(b)), 0.022, 0.022, "brass", 4)
    with m.group() as one:
        m.loft([[(p * s, q * s, d) for p, q in star(0.08)] for d, s in ((-0.02, 0.3), (0, 1), (0.02, 0.3))]).paint("sunGold").use("lamp")
    one.tilt(x=-80).at(0.2, 0.09, 0.12)
