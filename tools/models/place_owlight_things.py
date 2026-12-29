"""
What stands in Owlight (task 5.133), the great wood. First the Perch, the tree in which the sun
sat down one evening: a trunk as wide as a house, a crown of leaves that are gold on the side
where it sits, and the light itself. Then the wood round it, the houses of people who have been
ready for bed for four hundred years, and what they have ready.

Leaves are masses of blue and violet with a paler top, so that a player's own warm colours stand
out before them. Nothing at the Dark End gives light.
"""

import math

from kit import model
from kit_glim import cap
from kit_growth import fin, frond, limb, polar

TREE = "islet-owlight-tree"
GROUP = "islet-owlight"
BARK, BARK_LIGHT, BARK_DARK = "coatWool", "coatWoolLight", "coatWoolDark"


def wood(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def leaves(m, x, y, z, r, colour, flat=0.72):
    """One mass of leaves, about its own middle."""
    return m.ball(r, 2).roughen(r * (0.05 if r > 3 else 0.08)).scale(1, flat, 1).at(x, y - r * flat, z).paint(colour).use("leaves")


# --- The Perch --------------------------------------------------------------------------------

#: Where its great boughs end: the angle in turns, how far out, how high.
BOUGHS = ((0.02, 11.5, 14.6), (0.15, 9.5, 17.6), (0.36, 9.6, 17.4), (0.5, 11.6, 14.8), (0.64, 12, 15.6), (0.76, 11, 17.4), (0.88, 12, 15.2))


@model("perch-trunk", TREE)
def perch_trunk(m, v):
    """Roots like walls, a trunk that has turned a little as it grew, and boughs that hold something up. +z is where one looks at it from."""
    rings = []
    for y, r, turn, k in ((0, 5.6, 0, 1.2), (1.4, 4.5, 4, 1.12), (4.5, 3.7, 14, 1.06), (8.5, 3.3, 26, 1.05), (11.5, 3.9, 36, 1.08), (13, 3.2, 40, 1.0)):
        rings.append([
            (r * (k if i % 2 else 2 - k) * math.cos(i / 14 * math.tau + math.radians(turn)), y, r * (k if i % 2 else 2 - k) * math.sin(i / 14 * math.tau + math.radians(turn)))
            for i in range(14)
        ])
    m.loft(rings).paint(BARK)
    for i, (a, long) in enumerate(((0.03, 9), (0.14, 7.4), (0.35, 7.6), (0.46, 9.2), (0.58, 8), (0.7, 9), (0.82, 8), (0.93, 7))):
        x, _, z = polar(4.0, a)
        bend = a + (0.03 if i % 2 else -0.03)
        x1, _, z1 = polar(long * 0.76, bend)
        x2, _, z2 = polar(long, bend + (0.02 if i % 2 else -0.02))
        limb(m, [(x * 0.8, 3.6, z * 0.8, 0.9), (x * 1.24, 1.2, z * 1.24, 0.95), (x1, 0.32, z1, 0.6), (x2, 0.0, z2, 0.18)], (BARK, BARK_LIGHT)[i % 2], 6)
    # Lines of the bark, which go round it once on their way up.
    for i in range(7):
        a = i / 7
        limb(m, [(*polar(4.42, a, 1.6), 0.16), (*polar(3.74, a + 0.03, 4.6), 0.17), (*polar(3.36, a + 0.07, 8.4), 0.16), (*polar(3.8, a + 0.1, 11.4), 0.1)], (BARK_DARK, BARK_LIGHT)[i % 2], 4)
    for i, (a, out, high) in enumerate(BOUGHS):
        x, _, z = polar(1, a)
        limb(m, [(x * 2, 10.4, z * 2, 1.5), (x * out * 0.45, 12.6, z * out * 0.45, 1.05), (x * out * 0.75, 12.9 + (high - 12) * 0.4, z * out * 0.75, 0.7), (x * out, high, z * out, 0.3)], (BARK, BARK_LIGHT)[i % 2], 6)
        # A lamp hung from each by somebody who thought that it might like company.
        lx, lz = x * out * 0.7, z * out * 0.7
        m.box(0.05, 2.6, 0.05).at(lx, 10.2, lz).paint("rope")
        m.lathe([(0.12, 0), (0.34, 0.25), (0.3, 0.6), (0.08, 0.8)], 6).at(lx, 9.5, lz).paint(("lampRose", "lampPaper", "lampSky")[i % 3]).use("lamp")
    # The door, no higher than a knee, with its card.
    m.cylinder(0.62, 0.2, 9).tilt(x=90).at(0, 0.62, 5.0).paint("boxWoodDark")
    m.cylinder(0.48, 0.12, 9).tilt(x=90).at(0, 0.62, 5.16).paint("emberGold").use("window")
    m.box(0.26, 0.2, 0.04).at(0, 0.62, 5.3).paint("ivoryLight")
    # Shelves of mushrooms up one side of it.
    for i in range(6):
        a, y = 0.36 + i * 0.022, 1.8 + i * 1.3
        x, _, z = polar(3.9 - 0.06 * i, a)
        m.lathe([(0.1, -0.16), (0.8 - i * 0.05, 0), (0.62 - i * 0.05, 0.2), (0, 0.28)], 7).at(x, y, z).paint("glimCap" if i % 2 else "glimCapDark")
        m.cylinder(0.5 - i * 0.04, 0.05, 6).at(x, y - 0.13, z).paint("glimLight").use("glow")
    m.stands(8.4, 8.4)


@model("perch-crown", TREE, sits="air")
def perch_crown(m, v):
    """Its leaves: gold and rose about the hollow where the light sits, violet further out, and blue at the back."""
    # x and z as it is looked at from +z, height, size.
    masses = (
        (11, 15.6, 1, 3.7, "oddRose"), (-11, 15.8, 1, 3.8, "oddRose"), (8.4, 18.6, 3.4, 3.6, "blossom"), (-8.6, 18.4, 3.2, 3.5, "blossom"),
        (12, 17, -5, 4.2, "mothDusk"), (-12.2, 17, -5, 4.2, "mothDusk"), (0, 18.4, -8.6, 5.4, "oddDusk"), (7.4, 18, -9, 4.8, "blanketBlueDark"),
        (-7.6, 18, -9, 4.8, "blanketBlueDark"), (5, 21.6, -2.4, 4.6, "coralLavender"), (-5.4, 21.4, -2.6, 4.6, "coralLavender"), (0, 23.6, -4.6, 4.6, "mothDusk"),
        (0, 21.4, 2.2, 3.4, "blossomLight"),
    )
    for x, y, z, r, colour in masses:
        leaves(m, x, y, z, r, colour, 0.66)
    # Blossom that has caught the light, and what hangs down of it.
    for i in range(18):
        a = i / 18
        x, _, z = polar(m.between(8.4, 12.6), a)
        y = m.between(12.4, 14)
        m.box(0.05, y - 10.6, 0.05).at(x, 10.8, z).paint("rope")
        m.ball(0.24, 0).at(x, 10.8, z).paint(("emberGold", "lampRose", "emberWhite")[i % 3]).use("glow")


@model("perch-sun", TREE, sits="air")
def perch_sun(m, v):
    """The bit of the sun that was tired. It has its knees drawn up, as far as something round can."""
    m.ball(3.2, 3).at(0, 12.3, 2.3).paint("emberGold").use("lamp")
    m.ball(2.6, 3).at(0.35, 13.2, 3.55).paint("crownGoldLight").use("lamp")
    # Two shut eyes and a small mouth, which one sees only if one looks for them.
    for x in (-0.6, 1.1):
        for k, y in ((-0.26, 0.05), (0, -0.03), (0.26, 0.05)):
            m.box(0.28, 0.12, 0.1).at(x + k, 16.1 + y, 5.97 - abs(x - 0.35) * 0.28).paint("tentOrangeDark")
    m.box(0.3, 0.1, 0.1).at(0.3, 15.3, 6.07).paint("tentOrangeDark")
    # What runs off it: down the trunk on this side, and over the moss to the pool.
    for x, y0, y1 in ((-1.7, 5.4, 13), (0.5, 3.4, 12.8), (2.0, 6.6, 13)):
        limb(m, [(x, y1, 3.5, 0.3), (x + 0.2, (y0 + y1) / 2, 3.9, 0.2), (x, y0, 3.9, 0.07)], "emberGold", 4, "glow")
    m.light(0.3, 14.6, 6.0)
    m.light(0, 6, 3.8)


# --- The wood ------------------------------------------------------------------------------------


def trunk(m, points, colour=BARK, roots=4, spread=1.3):
    limb(m, points, colour, 6)
    r = points[0][3]
    for i in range(roots):
        a = i / roots + 0.09
        fin(m, a, r * 2.0 * spread, r * 2.2, r * 0.36, BARK_DARK if i % 2 else colour, r)


@model("owl-tree", TREE, variants=4)
def owl_tree(m, v):
    """Trees as tall as towers. Their leaves begin over anybody's head, and only the fourth, which weeps, comes down to look."""
    if v == 0:
        trunk(m, [(0, 0, 0, 0.85), (0.3, 3, 0.1, 0.56), (-0.1, 7, 0, 0.46), (0.2, 9.4, 0, 0.3)])
        limb(m, [(0, 6.2, 0, 0.3), (1.5, 7.6, 0.4, 0.22), (2.3, 9, 0.5, 0.1)], BARK_LIGHT, 5)
        for one in ((0, 11.3, -0.2, 2.5, "oddDusk"), (1.9, 9.7, 0.6, 2.1, "mothDusk"), (-1.9, 9.6, 0.3, 2.2, "blanketBlueDark")):
            leaves(m, *one)
    elif v == 1:
        trunk(m, [(0, 0, 0, 1.0), (-0.3, 4, 0, 0.66), (0.2, 9, 0.1, 0.5), (0, 12, 0, 0.3)], BARK_DARK, 5)
        limb(m, [(0, 7.8, 0, 0.34), (-1.7, 9.6, 0.5, 0.24), (-2.6, 11, 0.6, 0.1)], BARK, 5)
        for one in ((0, 14, -0.4, 2.8, "tableDark"), (2.3, 12, 0.6, 2.6, "glimMossTop"), (-2.4, 11.8, 0.5, 2.6, "nightIceLight")):
            leaves(m, *one)
    elif v == 2:
        trunk(m, [(0, 0, 0, 0.6), (0.4, 2.6, 0.2, 0.42), (0, 5.6, 0, 0.34), (0.1, 7.4, 0, 0.2)], BARK_LIGHT)
        limb(m, [(0.1, 4.6, 0, 0.24), (-1.3, 6.2, 0.4, 0.16), (-1.8, 7.4, 0.5, 0.08)], BARK_LIGHT, 5)
        for one in ((0.2, 9.2, -0.1, 1.9, "oddRose"), (1.5, 7.7, 0.5, 1.6, "blossom"), (-1.6, 7.8, 0.4, 1.7, "coralMagenta")):
            leaves(m, *one)
    else:
        trunk(m, [(0, 0, 0, 0.7), (0.5, 2, 0, 0.5), (0.1, 5, 0.1, 0.4), (0, 7, 0, 0.2)], BARK)
        leaves(m, 0, 7.2, 0, 2.6, "blanketBlue", 0.55)
        for i in range(9):
            a = i / 9 + 0.03
            x, _, z = polar(2.3 + 0.5 * (i % 2), a)
            low = 3.3 + 0.7 * (i % 3)
            m.loft([[(x + 0.24, 7, z), (x, 7, z + 0.24), (x - 0.24, 7, z), (x, 7, z - 0.24)], [(x * 1.14 + 0.07, low, z * 1.14), (x * 1.14, low, z * 1.14 + 0.07), (x * 1.14 - 0.07, low, z * 1.14), (x * 1.14, low, z * 1.14 - 0.07)]]).paint(("blanketBlueLight", "coralLavender")[i % 2]).use("leaves")
            if i % 3 == 0:
                m.ball(0.15, 0).at(x * 1.14, low - 0.05, z * 1.14).paint("glimLight").use("glow")
    m.stands((1.5, 1.7, 1.1, 1.3)[v], (1.5, 1.7, 1.1, 1.3)[v])


@wood("dark-tree", 3)
def dark_tree(m, v):
    """A tree of the Dark End. It is not a dead one. It is only that nothing shines on it."""
    tall, wide = ((6.4, 1.8), (8.2, 2.0), (4.8, 1.7))[v]
    limb(m, [(0, 0, 0, 0.36), (0.15, tall * 0.4, 0, 0.24), (0, tall * 0.7, 0, 0.12)], "voidBlack", 5)
    for i in range(3 + (v == 1)):
        y, k = tall * (0.24 + i * 0.19), 1 - i * 0.21
        with m.group() as tier:
            m.lathe([(wide * k, 0), (wide * k * 0.5, tall * 0.16), (0.0, tall * 0.36)], 7).paint(("deepInk", "nightIceDark")[i % 2]).use("leaves")
        tier.at(0.1 * (-1) ** i, y, 0).turn(i * 25)
    m.stands(0.9, 0.9)


@wood("owl-fern", 2)
def owl_fern(m, v):
    count, long = ((7, 0.95), (5, 0.6))[v]
    for i in range(count):
        frond(m, i / count + 0.05, long * (0.85 + 0.3 * (i % 2)), 0.17, ("glimMossTop", "mossBlue", "tableStone")[i % 3], long * 0.7, long * 0.45, segments=3)


@wood("owl-bloom", 3)
def owl_bloom(m, v):
    """Flowers that open at dusk, so these have never been shut: bells, stars, and puffs that let go of a light now and then."""
    spots = ((0, 0, 0.6), (0.34, 0.2, 0.42), (-0.28, 0.26, 0.5), (0.05, -0.34, 0.36))
    for i, (x, z, tall) in enumerate(spots):
        m.box(0.045, tall, 0.045).at(x, 0, z).paint("mossBlue")
        if v == 0:
            m.lathe([(0.15, 0), (0.12, 0.13), (0.03, 0.2)], 5).at(x, tall - 0.1, z).paint(("coralLavender", "oddRose")[i % 2]).use("leaves")
            m.ball(0.06, 0).at(x, tall - 0.12, z).paint("emberWhite").use("glow")
        elif v == 1:
            for k in range(2):
                m.box(0.32, 0.05, 0.11).at(x, tall, z).turn(k * 90 + i * 20).paint(("lampSky", "nightPetal")[i % 2]).use("glow")
            m.box(0.09, 0.08, 0.09).at(x, tall + 0.02, z).paint("emberGold")
        else:
            m.ball(0.13, 0).at(x, tall + 0.06, z).paint(("emberGold", "lampRose")[i % 2]).use("glow")
    for a in (0.1, 0.45, 0.78):
        frond(m, a, 0.42, 0.13, "mossBlueDark", 0.16, 0.12, segments=2)


@wood("owl-bush", 2)
def owl_bush(m, v):
    for x, y, z, r, c in (((0, 0.5, 0, 0.8, "nightIceLight"), (0.7, 0.36, 0.3, 0.55, "blanketBlueDark")), ((0, 0.45, 0, 0.7, "oddDusk"), (-0.6, 0.34, 0.3, 0.5, "mothDusk")))[v]:
        leaves(m, x, y, z, r, c, 0.75)
    for i in range(5):
        x, _, z = polar(0.7, i / 5 + 0.1)
        m.ball(0.08, 0).at(x, 0.62 + 0.12 * (i % 2), z).paint(("lampRose", "glimLight")[v]).use("glow")
    m.cylinder(0.3, 0.3, 5).paint(BARK_DARK)


@wood("owl-stump", 2)
def owl_stump(m, v):
    """What an old tree has left. The larger one has a window in it, and somebody is in."""
    r, tall = ((0.5, 0.7), (0.85, 1.5))[v]
    m.lathe([(r * 1.35, 0), (r * 1.02, tall * 0.3), (r, tall)], 8).paint(BARK)
    m.cylinder(r * 0.84, 0.05, 8).at(0, tall, 0).paint("boxWoodLight")
    m.cylinder(r * 0.45, 0.04, 7).at(0, tall + 0.04, 0).paint("boxWood")
    for i in range(3):
        fin(m, i / 3 + 0.12, r * 2, r * 0.9, r * 0.2, BARK_DARK, r)
    if v:
        m.box(0.36, 0.4, 0.1).at(0, 0.62, r * 0.98).paint("windowLit").use("window")
        m.box(0.06, 0.42, 0.05).at(0, 0.61, r * 0.98 + 0.06).paint("bogWood")
        cap(m, 0.5, 1.1, 0.72, 0.36, 0.2, "coralMagenta", 6, 2)
    else:
        cap(m, 0.42, 0.32, 0.36, 0.26, 0.17, "glimCap", 6, 2)
    m.stands(r * 2.1, r * 2.1)


@wood("owl-root", 2)
def owl_root(m, v):
    """A root of the Perch, a long way from it, coming up to see where it is. One walks under it."""
    high, wide = ((3.4, 3.0), (2.9, 2.5))[v]
    points = [(-wide, -0.05, 0, 0.62), (-wide * 0.86, high * 0.55, 0.1, 0.52), (-wide * 0.4, high * 0.95, 0, 0.44), (wide * 0.3, high, -0.1, 0.4), (wide * 0.84, high * 0.6, 0, 0.42), (wide, -0.05, 0.1, 0.5)]
    limb(m, points, BARK, 7)
    limb(m, [(-wide * 0.5, high * 0.86, 0.3, 0.2), (0, high * 0.9, 0.5, 0.16), (wide * 0.7, high * 0.5, 0.6, 0.12), (wide * 1.1, 0, 0.9, 0.05)], BARK_LIGHT, 5)
    for i in range(4):
        x = -wide * 0.6 + i * wide * 0.4
        m.box(0.04, 0.5 + 0.2 * (i % 2), 0.04).at(x, high * 0.5 + 0.2 * (i % 2), 0.05).paint("mossBlue")
        m.lathe([(0.07, 0), (0.17, 0.14), (0.05, 0.34)], 5).at(x, high * 0.5 - 0.1 + 0.2 * (i % 2), 0.05).paint(("lampSky", "lampRose")[i % 2]).use("glow")
    m.box(wide * 0.9, 0.1, 0.5).at(-wide * 0.1, high + 0.3, 0).tilt(z=4).paint("mossBlue")


@wood("owl-stair")
def owl_stair(m, v):
    """Eleven steps of split logs between two roots, 3.1 m up from the foot. Its top is at the middle, and it comes down along +z."""
    steps, rise, run = 11, 3.1, 5.2
    for i in range(steps):
        high, z = rise * (steps - i) / steps, run * (i + 0.5) / steps
        m.box(4.0, high, run / steps + 0.03).at(0, 0, z).paint(("boxWoodDark", "boxWood")[i % 2])
        m.box(3.2, 0.03, 0.12).at(m.between(-0.1, 0.1), high, z + 0.1).paint("boxWoodLight")
    for s in (-1, 1):
        limb(m, [(s * 2.2, rise + 0.3, -0.5, 0.3), (s * 2.25, rise * 0.62, run * 0.4, 0.32), (s * 2.2, 0.35, run * 0.86, 0.3), (s * 2.6, 0, run + 0.5, 0.14)], BARK, 6)
        m.lathe([(0.1, 0), (0.24, 0.16), (0.2, 0.4), (0.05, 0.52)], 6).at(s * 2.25, 0.62, run * 0.84).paint("lampPaper").use("lamp")
    m.light(2.2, 1, run * 0.84)
    m.stands(4.0, run, 0, run / 2)


@wood("owl-bridge")
def owl_bridge(m, v):
    """A bridge of planks with a hump, on two roots that met in the middle. It runs along z."""
    long = 8.2
    for i in range(14):
        z = -long / 2 + long * (i + 0.5) / 14
        m.box(2.1 + 0.12 * (i % 2), 0.12, long / 14 - 0.03).at(0, 0.02 + 0.5 * math.cos(z / long * math.pi), z).paint(("boxWood", "boxWoodLight", "boxWoodDark")[i % 3])
    for s in (-1, 1):
        limb(m, [(s * 1.15, 0.03, -long / 2 - 0.2, 0.24), (s * 1.2, 0.95, -long / 4, 0.15), (s * 1.2, 1.25, 0, 0.13), (s * 1.2, 0.95, long / 4, 0.15), (s * 1.15, 0.03, long / 2 + 0.2, 0.24)], BARK, 5)
        for z in (-long / 4, 0, long / 4):
            m.box(0.12, 0.9, 0.12).at(s * 1.18, 0.3, z).paint(BARK_DARK)
        m.lathe([(0.08, 0), (0.18, 0.12), (0.05, 0.36)], 5).at(s * 1.2, 1.36, 0).paint(("lampRose", "lampSky")[s > 0]).use("glow")
    m.stands(1.9, long)


@wood("owl-lamp", 2)
def owl_lamp(m, v):
    """A stem that bows over the way with a light at its end, like a flower that has thought of somebody."""
    if v == 0:
        limb(m, [(0, 0, 0, 0.13), (0, 1.3, -0.1, 0.09), (0, 2.3, 0.1, 0.075), (0, 2.6, 0.55, 0.06), (0, 2.45, 0.9, 0.04)], "bogWood", 5)
        m.lathe([(0.32, 0), (0.24, 0.3), (0.05, 0.46)], 6).at(0, 1.96, 0.92).paint("coralLavender").use("leaves")
        m.ball(0.2, 1).at(0, 1.96, 0.92).paint("lampPaper").use("lamp")
        m.light(0, 1.8, 0.92)
    else:
        limb(m, [(0, 0, 0, 0.14), (0.05, 1.0, 0, 0.1), (0, 1.8, 0, 0.09)], "bogWood", 5)
        m.box(0.42, 0.06, 0.42).at(0, 1.8, 0).paint("bogWood")
        m.lathe([(0.12, 0), (0.27, 0.2), (0.24, 0.46), (0.08, 0.6)], 7).at(0, 1.86, 0).paint("lampRose").use("lamp")
        m.cone(0.36, 0.26, 7).at(0, 2.44, 0).paint("oddDusk")
        m.light(0, 2.1, 0.2)
    for a in (0.2, 0.7):
        frond(m, a, 0.4, 0.12, "mossBlue", 0.16, 0.12, segments=2)
    m.stands(0.4, 0.4)


# --- Nightcap Row ----------------------------------------------------------------------------------


def nightcap(m, r, y, high, colour, band, lean=1):
    """A roof like a nightcap: a turned-up brim, a point that falls over to one side, and a ball on it."""
    m.lathe([(r * 1.12, 0), (r * 1.2, r * 0.2), (r * 0.98, r * 0.3)], 9).at(0, y, 0).paint(band)
    points = [(0, y + r * 0.2, 0, r), (r * 0.12 * lean, y + high * 0.36, 0, r * 0.76), (r * 0.3 * lean, y + high * 0.72, 0, r * 0.46), (r * 0.85 * lean, y + high * 0.96, 0.1, r * 0.22), (r * 1.35 * lean, y + high * 0.8, 0.2, r * 0.07)]
    limb(m, points, colour, 9)
    m.ball(r * 0.2).at(r * 1.42 * lean, y + high * 0.72, 0.22).paint("pillowWhite")


@wood("owl-house", 4)
def owl_house(m, v):
    """A house in a trunk that was left over, with its nightcap on, and a light in the window until further notice."""
    r, wall, colour, band = ((1.6, 2.2, "blanketBlueDark", "pillowWhite"), (1.8, 2.5, "coralMagenta", "blossomLight"), (1.5, 2.9, "oddDusk", "lampPaper"), (1.7, 2.1, "tableStone", "pillowShade"))[v]
    side = -1 if v % 2 else 1
    m.lathe([(r * 1.14, 0), (r * 0.98, 0.5), (r, wall * 0.7), (r * 0.94, wall + 0.1)], 9).paint(("boxWood", "coatWoolLight", "boxWoodDark", "coatWool")[v])
    for i in range(4):
        fin(m, i / 4 + 0.13, r * 1.7, 0.8, 0.2, BARK_DARK, r)
    nightcap(m, r, wall, 3.0 + 0.2 * v, colour, band, side)
    m.box(0.78, 1.5, 0.16).at(-0.3 * side, 0.05, r * 0.97).paint("bogWood")
    m.box(0.6, 1.36, 0.1).at(-0.3 * side, 0.08, r * 1.02).paint(("paneTeal", "blanketBlue", "crownGold", "coralRed")[v])
    m.ball(0.06, 0).at(-0.12 * side, 0.7, r * 1.1).paint("brass")
    m.box(0.56, 0.56, 0.12).at(0.68 * side, 1.1, r * 0.86).turn(28 * side).paint("windowLit").use("window")
    m.box(0.07, 0.6, 0.08).at(0.7 * side, 1.08, r * 0.92).turn(28 * side).paint("bogWood")
    m.cylinder(0.3, 0.08, 7).tilt(x=90).at(0, wall - 0.35, r * 0.96).paint("windowLit").use("window")
    # A mat, on which there is always one pair of slippers.
    m.box(0.9, 0.04, 0.5).at(-0.3 * side, 0, r + 0.5).paint(colour)
    m.light(0.68 * side, 1.3, r + 0.4)
    m.stands(r * 2, r * 2)


@wood("owl-shop")
def owl_shop(m, v):
    """Mungo Eiderdown's: two trunks that grew together under one cap, a counter with fish scales, a glass, and quilts to the ceiling."""
    m.lathe([(2.3, 0), (2.0, 0.6), (2.0, 2.4), (1.9, 2.8)], 9).at(0, 0, -0.6).paint("coatWool")
    with m.group() as roof:
        nightcap(m, 2.0, 2.7, 3.6, "paneViolet", "pillowWhite", 1)
    roof.at(0, 0, -0.6)
    m.box(1.3, 1.9, 0.2).at(0, 0, 1.3).paint("bogWood")
    m.box(1.06, 1.72, 0.12).at(0, 0, 1.4).paint("windowLit").use("window")
    # The counter, on the left as one comes, and what is folded on it.
    m.box(1.7, 0.85, 0.7).at(-1.5, 0, 2.2).paint("boxWood")
    m.box(1.86, 0.1, 0.84).at(-1.5, 0.85, 2.2).paint("boxWoodLight")
    for i, colour in enumerate(("blanketBlue", "oddRose", "pillowWhite", "crownGoldPale")):
        m.box(0.6 - i * 0.03, 0.12, 0.5).at(-1.86, 0.95 + i * 0.12, 2.2).turn(i * 7 - 8).paint(colour)
    m.box(0.36, 0.06, 0.3).at(-0.98, 0.95, 2.2).paint("iron")
    m.lathe([(0.08, 0), (0.24, 0.12)], 7).at(-0.98, 1.1, 2.2).paint("brass")
    # An awning that was a quilt.
    for i in range(5):
        m.box(0.42, 0.07, 1.3).at(-2.34 + i * 0.42, 2.2, 1.9).tilt(x=16).paint(("blanketBlueLight", "pillowWhite")[i % 2])
    for x in (-2.4, -0.62):
        m.box(0.09, 2.05, 0.09).at(x, 0, 2.5).paint("bogWood")
    # The glass, on the right.
    m.box(0.95, 1.9, 0.12).at(2.3, 0.12, 2.0).turn(16).paint("crownGold")
    m.box(0.75, 1.62, 0.06).at(2.32, 0.26, 2.07).turn(16).paint("lampSky")
    m.box(1.05, 0.12, 0.5).at(2.3, 0, 2.0).turn(16).paint("bogWood")
    # The sign: a pillow, hung up.
    m.box(0.95, 0.5, 0.24).at(0, 2.2, 1.5).tilt(z=6).paint("pillowWhite")
    m.box(0.6, 0.08, 0.26).at(0, 2.4, 1.52).tilt(z=6).paint("blanketBlueDark")
    m.lathe([(0.1, 0), (0.24, 0.18), (0.08, 0.46)], 6).at(0.95, 1.7, 1.6).paint("lampPaper").use("lamp")
    m.light(0.95, 1.8, 2.0)
    m.stands(4.0, 4.0, 0, -0.4)


@wood("owl-bench", 2)
def owl_bench(m, v):
    """Half a log to sit on. On the second somebody has left a quilt, so that it is somebody's."""
    m.box(1.7, 0.14, 0.5).at(0, 0.38, 0).paint("boxWoodLight")
    m.box(1.7, 0.2, 0.36).at(0, 0.2, 0).paint(BARK)
    for x in (-0.6, 0.6):
        m.box(0.24, 0.24, 0.42).at(x, 0, 0).paint(BARK_DARK)
    if v:
        m.box(0.8, 0.06, 0.56).at(0.36, 0.52, 0.02).paint("blanketBlue")
        m.box(0.8, 0.34, 0.05).at(0.36, 0.2, 0.29).paint("blanketBlueLight")
        m.box(0.14, 0.35, 0.06).at(0.36, 0.2, 0.3).paint("oddRose")
    m.stands(1.7, 0.6)


@wood("owl-line", 2)
def owl_line(m, v):
    """Nightshirts on a line. They have been dry since the week they were hung out."""
    for x in (-1.6, 1.6):
        limb(m, [(x, 0, 0, 0.1), (x * 1.02, 1.9, 0, 0.07)], "bogWood", 5)
    m.box(3.2, 0.035, 0.035).at(0, 1.8, 0).paint("rope")
    for i, x in enumerate((-1.0, 0.0, 1.0)):
        colour = (("pillowWhite", "oddRose", "lampSky"), ("lampPaper", "coralLavender", "pillowWhite"))[v][i]
        m.loft([[(x - 0.36, 0.7, -0.03), (x + 0.36, 0.7, -0.03), (x + 0.36, 0.7, 0.03), (x - 0.36, 0.7, 0.03)], [(x - 0.22, 1.78, -0.03), (x + 0.22, 1.78, -0.03), (x + 0.22, 1.78, 0.03), (x - 0.22, 1.78, 0.03)]]).paint(colour)
        for s in (-1, 1):
            m.box(0.34, 0.16, 0.06).at(x + s * 0.3, 1.5, 0).tilt(z=-s * 24).paint(colour)
    m.stands(3.4, 0.3)


@wood("owl-pole")
def owl_pole(m, v):
    """A curtain pole on two posts, before no window, with rings for a pair. All that hangs there is a cord."""
    for x in (-1.3, 1.3):
        limb(m, [(x, 0, 0, 0.1), (x * 1.01, 2.05, 0, 0.07)], "bogWood", 5)
        m.ball(0.13).at(x * 1.18, 1.9, 0).paint("crownGold")
    m.box(3.0, 0.07, 0.07).at(0, 1.99, 0).paint("crownGold")
    for i in range(10):
        # Pushed to both sides, as if for two.
        x = (-1 if i < 5 else 1) * (1.1 - (i % 5) * 0.13)
        m.box(0.045, 0.2, 0.18).at(x, 1.88, 0).paint(("crownGoldLight", "crownGoldDark")[i % 2])
    m.box(0.03, 0.7, 0.03).at(1.1, 1.2, 0.06).paint("crownGoldLight")
    m.lathe([(0.03, 0), (0.07, 0.03), (0.05, 0.16), (0.0, 0.2)], 5).at(1.1, 1.04, 0.06).paint("crownGoldLight")
    m.stands(2.9, 0.3)


@wood("owl-cocoa")
def owl_cocoa(m, v):
    """A pot of cocoa on a small fire, with nine cups about it."""
    m.cylinder(0.5, 0.1, 8).paint("slateViolet")
    m.lathe([(0.12, 0), (0.24, 0.12), (0.0, 0.42)], 5).at(0, 0.1, 0).paint("emberGold").use("lamp")
    for i in range(3):
        x, _, z = polar(0.42, i / 3 + 0.08)
        limb(m, [(x, 0, z, 0.05), (0, 1.25, 0, 0.03)], "iron", 4)
    m.lathe([(0.16, 0.5), (0.34, 0.62), (0.32, 0.86), (0.36, 0.92)], 8).paint("wetCopper")
    m.cylinder(0.3, 0.03, 8).at(0, 0.88, 0).paint("bootLeatherDark")
    for i in range(6):
        x, _, z = polar(0.8, i / 6 + 0.02)
        m.cylinder(0.09, 0.14, 6).at(x, 0, z).paint(("blanketBlue", "oddRose", "pillowWhite")[i % 3])
    m.light(0, 0.5, 0.3)
    m.stands(1.1, 1.1)


@wood("owl-slippers")
def owl_slippers(m, v):
    for x, turn in ((-0.13, 8), (0.13, -4)):
        with m.group() as one:
            m.box(0.17, 0.05, 0.38).paint("bootLeatherDark")
            m.box(0.18, 0.12, 0.2).at(0, 0.04, 0.09).paint("oddRose")
            m.ball(0.06, 0).at(0, 0.18, 0.14).paint("pillowWhite")
        one.at(x, 0, 0).turn(turn)


@wood("owl-bed")
def owl_bed(m, v):
    """A bed, turned down. There is a feather on the pillow and a lamp on the post."""
    m.box(1.2, 0.3, 2.0).at(0, 0.12, 0).paint("boxWoodDark")
    m.box(1.1, 0.2, 1.9).at(0, 0.42, 0).paint("pillowWhite")
    m.box(1.2, 0.18, 1.25).at(0, 0.5, 0.36).paint("blanketBlue")
    m.box(1.2, 0.08, 0.34).at(0, 0.64, -0.36).tilt(x=6).paint("oddRose")
    for i in range(4):
        m.box(0.24, 0.04, 0.24).at((-0.32, 0.32)[i % 2], 0.68, 0.24 + 0.46 * (i // 2)).turn(45).paint("crownGoldPale")
    m.box(0.8, 0.16, 0.42).at(0, 0.62, -0.72).paint("pillowShade")
    m.box(0.16, 0.03, 0.05).at(0.1, 0.79, -0.7).turn(30).paint("boxWoodLight")
    m.box(1.3, 1.2, 0.12).at(0, 0, -1.02).paint("boxWood")
    m.cylinder(0.4, 0.13, 9).tilt(x=90).at(0, 1.2, -0.96).paint("boxWood")
    for x in (-0.6, 0.6):
        m.cylinder(0.09, 1.5, 6).at(x, 0, -1.02).paint(BARK)
        m.cylinder(0.08, 0.7, 6).at(x, 0, 1.0).paint(BARK)
    m.lathe([(0.08, 0), (0.18, 0.14), (0.05, 0.36)], 6).at(0.6, 1.5, -1.02).paint("lampPaper").use("lamp")
    m.light(0.6, 1.5, -0.7)
    m.stands(1.4, 2.2)


@wood("owl-post")
def owl_post(m, v):
    """The post on which the owls are counted: a notch for each, and one that has been rubbed out a good many times."""
    limb(m, [(0, 0, 0, 0.2), (0.05, 1.2, 0, 0.16), (0, 2.2, 0, 0.13)], BARK_LIGHT, 6)
    for i in range(12):
        m.box(0.2, 0.035, 0.04).at(0.03, 0.4 + i * 0.13, 0.17 - i * 0.003).tilt(z=8 if i % 5 == 4 else 0).paint("pillowWhite")
    m.box(1.0, 0.44, 0.08).at(0, 1.76, 0.18).tilt(z=-4).paint("boxWoodLight")
    for x in (-0.28, 0.0, 0.28):
        m.box(0.13, 0.13, 0.03).at(x, 1.92, 0.24).paint("eye")
    m.stands(0.5, 0.5)


@wood("wood-owl")
def wood_owl(m, v):
    """An owl cut from one piece of wood. It looks as if it had just been told something."""
    m.lathe([(0.34, 0), (0.46, 0.35), (0.44, 0.8), (0.4, 1.0)], 8).paint("boxWood")
    m.lathe([(0.45, 0), (0.46, 0.34), (0.2, 0.52)], 8).at(0, 0.95, 0).paint("boxWoodLight")
    for s in (-1, 1):
        m.pyramid(0.2, 0.26, 0.16).at(s * 0.27, 1.34, 0.02).tilt(z=-s * 14).paint("boxWood")
        m.cylinder(0.18, 0.06, 8).tilt(x=90).at(s * 0.19, 1.16, 0.38).paint("lampPaper").use("glow")
        m.cylinder(0.08, 0.05, 6).tilt(x=90).at(s * 0.19, 1.16, 0.45).paint("eye")
        m.box(0.12, 0.6, 0.42).at(s * 0.43, 0.24, 0).tilt(z=s * 8).paint("boxWoodDark")
    m.pyramid(0.12, 0.16, 0.12).tilt(x=150).at(0, 1.14, 0.46).paint("crownGold")
    for row in range(3):
        for i in range(3 - row % 2):
            m.box(0.15, 0.1, 0.05).at((i - (2 - row % 2) / 2) * 0.2, 0.3 + row * 0.17, 0.42).paint("boxWoodLight")
    m.cylinder(0.5, 0.1, 8).paint(BARK_DARK)
    m.stands(0.9, 0.9)


@wood("night-hats")
def night_hats(m, v):
    """Two hooks. She brought a hat for going in, and another, to be on the safe side."""
    limb(m, [(0, 0, 0, 0.09), (0.03, 1.7, 0, 0.06)], "nightIceLight", 5)
    for i in range(3):
        fin(m, i / 3, 0.44, 0.3, 0.05, "nightIce")
    for s, y, tall in ((-1, 1.5, 0.7), (1, 1.2, 0.36)):
        limb(m, [(0, y - 0.1, 0, 0.04), (s * 0.3, y, 0, 0.03)], "nightIceLight", 4)
        m.cylinder(0.32, 0.05, 9).at(s * 0.36, y, 0).paint("nightDeep")
        m.lathe([(0.2, 0.04), (0.16, tall * 0.6), (0.0, tall)], 7).at(s * 0.36, y, 0).paint("nightDeep")
        m.box(0.09, 0.09, 0.03).at(s * 0.36, y + 0.12, 0.2).turn(45).paint("moonWhite")
    m.stands(0.6, 0.6)


@wood("night-chair")
def night_chair(m, v):
    """A chair with a high back that is still putting out leaves, a pie gone cold, and a lamp with a small dark round it."""
    for x in (-0.42, 0.42):
        for z in (-0.36, 0.36):
            limb(m, [(x * 1.12, 0, z * 1.1, 0.07), (x, 0.6, z, 0.06)], BARK_LIGHT, 5)
        limb(m, [(x, 0.6, -0.36, 0.08), (x * 1.1, 1.7, -0.5, 0.07), (x * 0.5, 2.5, -0.55, 0.04)], BARK, 5)
        limb(m, [(x, 0.98, -0.4, 0.06), (x * 1.2, 1.02, 0.36, 0.07)], BARK, 5)
    m.box(1.0, 0.12, 0.9).at(0, 0.56, 0).paint("boxWood")
    m.box(0.9, 0.12, 0.8).at(0, 0.67, 0).paint("nightViolet")
    m.box(0.8, 1.3, 0.1).at(0, 0.8, -0.44).tilt(x=-6).paint("blanketBlueDark")
    for i in range(6):
        frond(m, i / 6, 0.34, 0.12, ("mossBlue", "glimMossTop")[i % 2], 0.18, 0.1, base=((-0.4, 0.4)[i % 2], 1.8 + 0.12 * i, -0.5), segments=2)
    m.box(0.7, 0.06, 0.6).at(1.15, 0.5, 0.2).paint("boxWoodLight")
    m.box(0.12, 0.5, 0.12).at(1.15, 0, 0.2).paint(BARK)
    m.lathe([(0.17, 0), (0.24, 0.1), (0.0, 0.18)], 8).at(1.1, 0.56, 0.22).paint("mapleGold")
    m.lathe([(0.1, 0), (0.18, 0.18), (0.06, 0.4)], 6).at(-0.95, 0, 0.5).paint("nightDeep")
