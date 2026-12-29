"""
What tells the districts of Lanternquay apart (task 5.131): the front of the
clothes shop, the inn, a paving, an arch and a lamp for each district, and
what stands about in them. Doors face +z.

The districts keep one order wherever a model has a version for each: the
market street, the harbour, the quiet quarter, the wild side.
"""

import math

from kit import model

HATS = ("canvasRed", "clothMustard", "clothPurple", "clothTeal", "paintWhite", "clothNavy", "coralPink", "sunGold")


def _hat(m, kind, colour, band):
    """A hat of its own shape, its brim on the ground."""
    if kind == 0:
        m.cylinder(0.27, 0.05, 9).paint(colour)
        m.cylinder(0.16, 0.28, 8, top=0.18).at(0, 0.04, 0).paint(colour)
        m.cylinder(0.175, 0.07, 8).at(0, 0.06, 0).paint(band)
    elif kind == 1:
        m.cylinder(0.3, 0.04, 9).paint(colour)
        m.lathe([(0.19, 0.03), (0.17, 0.14), (0.0, 0.2)], 8).paint(colour)
        m.cylinder(0.195, 0.06, 8).at(0, 0.04, 0).paint(band)
    elif kind == 2:
        m.cylinder(0.25, 0.04, 9).paint(colour)
        m.lathe([(0.19, 0.03), (0.0, 0.52)], 8).paint(colour)
        m.cylinder(0.18, 0.07, 8).at(0, 0.05, 0).paint(band)
    else:
        m.lathe([(0.17, 0.0), (0.25, 0.1), (0.2, 0.18), (0.0, 0.22)], 8).paint(colour)
        m.ball(0.07).at(0, 0.18, 0).paint(band)


def _small_hat(m, kind, colour, band):
    """The same hats, seen in a window or from afar: seven pixels wide, so with few sides."""
    if kind != 3:
        m.box(0.44, 0.05, 0.44).turn(45 * (kind % 2)).paint(colour)
    if kind == 0:
        m.box(0.3, 0.3, 0.3).at(0, 0.05, 0).paint(colour)
    elif kind == 1:
        m.box(0.3, 0.13, 0.3).at(0, 0.05, 0).paint(band)
    elif kind == 2:
        m.cone(0.19, 0.48, 5).at(0, 0.04, 0).paint(colour)
    else:
        m.box(0.38, 0.17, 0.38).paint(colour)
        m.box(0.14, 0.12, 0.14).at(0, 0.17, 0).paint(band)


def _shown(m, x, y, z, width, rows):
    """A window so full that its glass can hardly be seen: hats on every shelf."""
    m.box(width, 0.56 * rows + 0.1, 0.1).at(x, y, z).paint("window").use("window")
    m.box(width + 0.22, 0.09, 0.42).at(x, y - 0.09, z + 0.12).paint("plankDark")
    m.box(width + 0.22, 0.1, 0.24).at(x, y + 0.56 * rows + 0.08, z + 0.05).paint("plankDark")
    for side in (-1, 1):
        m.box(0.1, 0.56 * rows + 0.1, 0.24).at(x + side * (width / 2 + 0.05), y, z + 0.05).paint("plankDark")
    count = max(2, round(width / 0.46))
    for row in range(rows):
        if row:
            m.box(width, 0.05, 0.3).at(x, y + row * 0.56, z + 0.12).paint("woodPale")
        for i in range(count):
            colour = HATS[(row * 3 + i * 5 + round(y * 2)) % len(HATS)]
            with m.group() as hat:
                _small_hat(m, (row + i) % 4, colour, HATS[(i + row + 3) % len(HATS)])
            hat.scale(0.8).at(x + (i - (count - 1) / 2) * width / count, y + 0.03 + row * 0.56, z + 0.17)


@model("boutique", "buildings")
def boutique(m, v):
    """
    The clothes shop: one room wide and three floors high, each set down on
    the last a little crooked, with hats up to the roof and one hat on it.
    """
    m.box(3.3, 0.28, 4.2).paint("rockDark")
    m.box(1.3, 0.16, 0.5).at(-0.8, 0, 2.3).paint("rockLight")
    # The shop.
    m.box(2.9, 2.7, 3.7).at(0, 0.24, 0).paint("clothPurple")
    m.box(0.86, 1.85, 0.12).at(-0.86, 0.28, 1.86).paint("coralPink")
    m.box(0.44, 0.5, 0.06).at(-0.86, 1.35, 1.93).paint("window").use("window")
    m.ball(0.06).at(-0.55, 1.1, 1.96).paint("brass")
    m.box(1.06, 0.12, 0.22).at(-0.86, 2.13, 1.9).paint("sunGold")
    _shown(m, 0.52, 0.85, 1.87, 1.36, 2)
    for i in range(6):
        m.box(0.53, 0.05, 0.85).tilt(x=24).at(-1.33 + i * 0.53, 2.62, 2.1).paint("clothMustard" if i % 2 else "canvas")
    # The first floor, which looks over the street and to the left of it.
    with m.group() as first:
        m.box(3.15, 2.1, 3.7).paint("wallPink")
        m.box(3.35, 0.16, 3.9).paint("plankDark")
        for x in (-1.5, 1.5):
            m.box(0.16, 2.1, 0.12).at(x, 0, 1.87).paint("post")
        _shown(m, -0.05, 0.5, 1.87, 2.3, 2)
    first.tilt(z=3.5).at(0.02, 2.95, 0.14)
    # The second, which has thought better of it.
    with m.group() as second:
        m.box(2.75, 1.7, 3.4).paint("clothTeal")
        m.box(3.0, 0.16, 3.65).paint("plankDark")
        _shown(m, 0.05, 0.5, 1.72, 1.4, 1)
        for x in (-1.05, 1.1):
            with m.group() as hung:
                m.box(0.04, 0.3, 0.04).at(0, 0.25, 0).paint("iron")
                _small_hat(m, 1 if x < 0 else 0, "coralPink" if x < 0 else "clothNavy", "sunGold")
            hung.at(x, 0.85, 1.85)
        # The gable, with one round window that is a hat box.
        m.prism(3.4, 2.2, 4.0).at(0, 1.7, 0).paint("roofDark")
        m.prism(2.5, 1.45, 0.2).at(0, 1.72, 1.78).paint("wallYellow")
        m.cylinder(0.36, 0.12, 10).tilt(x=90).at(0, 2.22, 1.86).paint("sunGold")
        m.cylinder(0.26, 0.14, 10).tilt(x=90).at(0, 2.22, 1.88).paint("window").use("window")
        m.box(0.42, 1.5, 0.42).at(0.95, 2.1, -0.9).tilt(z=-3).paint("kilnBrick")
    second.tilt(z=-4.5).at(-0.14, 5.02, 0.06)
    # The great hat on the ridge: what one sees from the pier.
    with m.group() as crown:
        m.cylinder(1.0, 0.1, 12).paint("coralRed")
        m.cylinder(0.56, 0.85, 10, top=0.66).at(0, 0.08, 0).paint("coralRed")
        m.cylinder(0.62, 0.2, 10).at(0, 0.12, 0).paint("sunGold")
        m.box(0.06, 0.75, 0.24).tilt(z=-24).at(0.62, 0.3, 0.1).paint("paintWhite")
    crown.tilt(x=8, z=-13).at(0.12, 8.72, 0.5)
    # A sign on a bracket: a coat, cut out of gold.
    m.box(0.07, 0.07, 1.0).at(1.45, 2.95, 2.3).paint("iron")
    m.box(0.07, 0.62, 0.5).at(1.45, 2.22, 2.44).paint("sunGold")
    m.box(0.09, 0.2, 0.84).at(1.45, 2.62, 2.44).paint("sunGold")
    m.box(0.11, 0.5, 0.05).at(1.45, 2.26, 2.44).paint("clothPurple")
    # What found no room inside.
    for i, (x, z) in enumerate(((1.12, 2.35), (1.36, 2.3), (1.2, 2.55))):
        m.cylinder(0.2, 0.2, 8).at(x, 0.21 * (i // 2), z).paint(("canvas", "coralPink", "clothTeal")[i])
        m.cylinder(0.215, 0.05, 8).at(x, 0.21 * (i // 2) + 0.17, z).paint("sunGold")


@model("spare-blanket", "buildings")
def spare_blanket(m, v):
    """
    The inn on the green of the quiet quarter: two floors under a deep roof
    with three beds' worth of dormers, a porch to sit in, and a blanket
    airing from the best window.
    """
    m.box(7.4, 0.28, 4.6).paint("rockDark")
    m.box(7.0, 2.6, 4.0).at(0, 0.24, -0.1).paint("fenStoneTop")
    m.box(7.3, 0.16, 4.3).at(0, 2.76, -0.1).paint("plankDark")
    m.box(7.1, 2.0, 4.1).at(0, 2.9, -0.1).paint("wall")
    for x in (-3.5, -1.2, 1.2, 3.5):
        m.box(0.16, 2.0, 0.12).at(x, 2.9, 1.97).paint("plankDark")
    m.prism(5.4, 2.5, 7.9).turn(90).at(0, 4.85, -0.1).paint("clothGreen")
    # The door, its step and its lamp.
    m.box(1.7, 0.16, 0.7).at(0, 0, 2.4).paint("rockLight")
    m.box(1.3, 2.1, 0.12).at(0, 0.28, 1.92).paint("door")
    m.box(0.5, 0.5, 0.06).at(0, 1.55, 1.99).paint("window").use("window")
    m.ball(0.06).at(0.45, 1.2, 2.01).paint("brass")
    # A low roof over the whole front, on four posts.
    m.box(7.2, 0.1, 1.5).tilt(x=16).at(0, 2.5, 2.42).paint("clothGreen")
    for x in (-3.4, -1.15, 1.15, 3.4):
        m.box(0.14, 2.35, 0.14).at(x, 0, 3.0).paint("post")
    for x in (-2.3, 2.3):
        m.box(1.3, 1.0, 0.12).at(x, 1.0, 1.92).paint("window").use("window")
        m.box(1.5, 0.1, 0.3).at(x, 0.9, 2.0).paint("woodPale")
        for i in range(5):
            m.ball(0.12).at(x - 0.52 + i * 0.26, 1.06, 2.06).paint(("paintRed", "leaves", "paintWhite")[i % 3])
        # A settle under each window.
        m.box(1.5, 0.08, 0.42).at(x, 0.44, 2.4).paint("plank")
        m.box(1.5, 0.35, 0.06).at(x, 0.52, 2.2).paint("plank")
        for side in (-0.65, 0.65):
            m.box(0.1, 0.44, 0.36).at(x + side, 0, 2.4).paint("post")
    # Upstairs, with one blanket out to air.
    for x in (-2.35, 0, 2.35):
        m.box(0.9, 0.95, 0.12).at(x, 3.4, 1.97).paint("window").use("window")
        m.box(1.1, 0.09, 0.2).at(x, 3.3, 2.0).paint("woodPale")
    m.box(1.0, 1.0, 0.08).at(-2.35, 2.62, 2.14).paint("canvasBlue")
    for y in (2.74, 3.1):
        m.box(1.02, 0.12, 0.1).at(-2.35, y, 2.14).paint("sunGold")
    # Dormers, like three heads out of one bed.
    for i, x in enumerate((-2.3, 0, 2.3)):
        m.box(1.1, 0.95, 1.4).at(x, 5.1, 1.2).paint("wall")
        m.box(0.6, 0.55, 0.1).at(x, 5.3, 1.92).paint("window").use("window")
        m.prism(1.5, 0.75, 1.8).at(x, 6.02, 1.2).paint("clothGreen")
    for x, high in ((-3.0, 1.5), (3.0, 1.1)):
        m.box(0.7, high, 0.7).at(x, 6.6, -0.5).paint("rock")
        m.cylinder(0.14, 0.3, 6).at(x, 6.6 + high, -0.5).paint("kilnBrick")


@model("district-paving", "props", variants=4)
def district_paving(m, v):
    """Three metres square, for a street or a yard: red setts, planks, pale slabs, stepping stones in moss."""
    if v == 0:
        m.box(3.0, 0.03, 3.0).paint("kilnBrick")
        for i in range(6):
            for j in range(3):
                if m.between(0, 1) < 0.1:
                    continue
                m.box(0.94, 0.045, 0.43).at(-1.0 + j * 1.0 + (0.12 if i % 2 else -0.12), 0.02, -1.25 + i * 0.5).paint(
                    m.pick(("gardenWall", "gardenWall", "gardenWallTop", "dawnAsh"))
                )
    elif v == 1:
        m.box(3.0, 0.03, 3.0).paint("plankDark")
        for i in range(6):
            m.box(3.0, 0.05, 0.45).at(m.between(-0.05, 0.05), 0.02, -1.25 + i * 0.5).paint(
                m.pick(("fenDeck", "woodPale", "fenDeck", "shoreTrunk"))
            )
    elif v == 2:
        m.box(3.0, 0.03, 3.0).paint("ivoryDark")
        for i in range(2):
            for j in range(2):
                m.box(1.42, 0.05, 1.42).at(-0.75 + i * 1.5, 0.02, -0.75 + j * 1.5).paint(m.pick(("ivory", "ivoryWarm", "ivoryCool")))
        m.box(0.7, 0.06, 0.7).turn(45).at(0, 0.02, 0).paint("canvasBlue")
    else:
        for i in range(7):
            a = i * 51 + m.between(-14, 14)
            r = 0 if i == 0 else m.between(0.85, 1.2)
            m.cylinder(m.between(0.34, 0.5), 0.06, 7).at(math.cos(math.radians(a)) * r, 0, math.sin(math.radians(a)) * r).paint(
                m.pick(("fenStone", "fenStoneTop", "ruinTop"))
            )


@model("district-arch", "props", variants=4)
def district_arch(m, v):
    """Over the way into a district, 4.6 m between its posts, with a sign that needs no words."""
    half, high = 2.3, 3.5
    wood, trim = (("paintRed", "sunGold"), ("clothNavy", "paintWhite"), ("paintWhite", "leaves"), ("trunk", "leavesLight"))[v]
    for x in (-half, half):
        m.box(0.46, 0.4, 0.46).at(x, 0, 0).paint("rock")
        m.box(0.24, high, 0.24).at(x, 0, 0).paint(wood)
        m.box(0.34, 0.1, 0.34).at(x, high, 0).paint(trim)
    m.box(half * 2 + 0.7, 0.2, 0.2).at(0, high - 0.35, 0).paint(wood)
    for x in (-1, 1):
        m.box(0.12, 0.95, 0.12).tilt(z=x * 45).at(x * (half - 0.05), high - 1.05, 0).paint(wood)
    if v == 0:
        # A fish on a dish, and a string of lamps.
        m.cylinder(0.72, 0.1, 12).tilt(x=90).at(0, high + 0.35, 0).paint("paintWhite")
        m.ball(0.27).scale(1.7, 0.85, 0.5).at(-0.06, high + 0.35, 0.1).paint("paintRed")
        m.cone(0.22, 0.32, 4).tilt(z=90).at(0.66, high + 0.35, 0.1).paint("paintRed")
        for i in range(5):
            m.box(0.2, 0.26, 0.2).at(-1.5 + i * 0.75, high - 0.7, 0).paint("lantern").use("lamp")
    elif v == 1:
        # An anchor over the beam and a lifebelt on each post.
        m.box(0.14, 1.2, 0.14).at(0, high - 0.1, 0.02).paint("paintWhite")
        m.box(0.7, 0.13, 0.13).at(0, high + 0.82, 0.02).paint("paintWhite")
        for x in (-1, 1):
            m.box(0.56, 0.14, 0.13).tilt(z=x * 38).at(x * 0.24, high - 0.02, 0.02).paint("paintWhite")
        for x in (-half, half):
            for i in range(8):
                a = i * 45
                m.box(0.2, 0.2, 0.1).turn(0).at(x + math.cos(math.radians(a)) * 0.3, 1.7 + math.sin(math.radians(a)) * 0.3, 0.18).paint(
                    "paintRed" if i % 2 else "paintWhite"
                )
    elif v == 2:
        # Roses all over it.
        for i in range(10):
            a = i / 9
            x = -half + a * half * 2
            m.ball(m.between(0.3, 0.42)).at(x, high - 0.4 + math.sin(a * math.pi) * 0.3, m.between(-0.08, 0.12)).paint(
                m.pick(("leaves", "leavesLight"))
            ).use("leaves")
            m.box(0.18, 0.18, 0.12).at(x + 0.08, high - 0.12 + math.sin(a * math.pi) * 0.32, 0.26).paint(m.pick(("coralPink", "blossomLight", "paintRed"))).use("leaves")
        for x in (-half, half):
            for y in (0.7, 1.4, 2.1, 2.7):
                m.ball(0.24).at(x + m.between(-0.1, 0.1), y, 0.1).paint("leaves").use("leaves")
    else:
        # Bent wood and a bird house.
        m.box(half * 2 - 0.4, 0.12, 0.12).tilt(z=4).at(0, high, 0).paint("trunk")
        m.box(0.46, 0.5, 0.4).at(0.9, high - 0.1, 0).paint("woodPale")
        m.prism(0.66, 0.34, 0.56).at(0.9, high + 0.4, 0).paint("roof")
        m.box(0.14, 0.14, 0.05).at(0.9, high + 0.14, 0.2).paint("eye")
        for i in range(9):
            m.ball(m.between(0.2, 0.32)).at(-half + i * 0.55, high - 0.24, m.between(-0.1, 0.1)).paint(m.pick(("leavesLight", "leaves", "fenMossSun"))).use("leaves")


@model("district-lamp", "props", variants=4)
def district_lamp(m, v):
    """A lamp for each district: red with gold, blue iron, white with a basket of flowers, a crooked bough."""
    post, cap = (("paintRed", "sunGold"), ("clothNavy", "iron"), ("paintWhite", "roofBlue"), ("trunk", "trunk"))[v]
    m.cylinder(0.2, 0.16, 6).paint("rockDark")
    if v == 3:
        m.cylinder(0.11, 1.5, 6, top=0.09).paint(post)
        m.cylinder(0.09, 1.15, 6, top=0.06).tilt(z=-14).at(0, 1.45, 0).paint(post)
        m.box(0.6, 0.08, 0.08).at(0.48, 2.5, 0).paint(post)
        x, y = 0.68, 2.02
        m.box(0.03, 0.2, 0.03).at(x, 2.34, 0).paint("rope")
    else:
        m.cylinder(0.1, 2.6, 6, top=0.07).paint(post)
        m.cylinder(0.14, 0.08, 6).at(0, 1.2, 0).paint(cap)
        x, y = 0, 2.6
    m.box(0.42, 0.05, 0.42).at(x, y - 0.05, 0).paint("iron")
    m.box(0.32, 0.4, 0.32).at(x, y, 0).paint("lantern").use("lamp")
    m.pyramid(0.52, 0.22, 0.52).at(x, y + 0.4, 0).paint(cap)
    if v == 1:
        m.box(0.7, 0.36, 0.05).at(0, 1.75, 0.1).paint("paintWhite")
        m.box(0.7, 0.12, 0.06).at(0, 1.87, 0.1).paint("paintRed")
    if v == 2:
        for side in (-1, 1):
            m.box(0.4, 0.05, 0.05).at(side * 0.22, 2.2, 0).paint("iron")
            m.ball(0.2).at(side * 0.4, 1.96, 0).paint("leaves").use("leaves")
            for i in range(3):
                m.box(0.1, 0.1, 0.1).at(side * 0.4 + (i - 1) * 0.13, 2.1, 0.1).paint(("coralPink", "paintWhite", "paintRed")[i]).use("leaves")
    m.light(x, y + 0.2, 0)


@model("flower-tub", "props", variants=3)
def flower_tub(m, v):
    """Half a barrel with something in flower: a bush of roses, tall blue spikes, a small orange tree."""
    m.lathe([(0.32, 0), (0.4, 0.42)], 7).paint("barrel")
    m.cylinder(0.41, 0.07, 7).at(0, 0.28, 0).paint("iron")
    m.box(0.5, 0.03, 0.5).at(0, 0.41, 0).paint("post")
    if v == 0:
        m.ball(0.38).scale(1, 0.75, 1).at(0, 0.4, 0).paint("leaves").use("leaves")
        for i in range(5):
            a = math.radians(i * 72)
            m.box(0.12, 0.12, 0.12).at(math.cos(a) * 0.26, 0.72 + 0.1 * (i % 2), math.sin(a) * 0.26).paint(("coralPink", "paintRed")[i % 2]).use("leaves")
    elif v == 1:
        m.ball(0.26).scale(1, 0.8, 1).at(0, 0.4, 0).paint("leavesLight").use("leaves")
        for i in range(6):
            a = math.radians(i * 60)
            r = 0.23 if i % 2 else 0.1
            m.box(0.11, 0.42, 0.11).at(math.cos(a) * r, 0.72 + 0.1 * (i % 3), math.sin(a) * r).paint(("canvasBlue", "coralLavender")[i % 2]).use("leaves")
    else:
        m.cylinder(0.06, 0.8, 5).at(0, 0.4, 0).paint("trunk")
        m.ball(0.42).at(0, 1.05, 0).paint("leaves").use("leaves")
        for i in range(5):
            a = math.radians(i * 72 + 20)
            m.box(0.14, 0.14, 0.14).at(math.cos(a) * 0.36, 1.2 + 0.18 * (i % 3), math.sin(a) * 0.36).paint("coralOrange").use("leaves")


@model("garden-bed", "props", variants=3)
def garden_bed(m, v):
    """A bed 2.4 by 1.3 m behind boards: cabbages, beans on poles, pumpkins."""
    m.box(2.4, 0.26, 1.3).paint("plankDark")
    m.box(2.2, 0.04, 1.1).at(0, 0.25, 0).paint("peat")
    if v == 0:
        for i in range(4):
            for j in range(2):
                m.ball(0.2).scale(1.1, 0.8, 1.1).at(-0.8 + i * 0.53, 0.24, -0.27 + j * 0.54).paint(("leavesLight", "birchLeaf")[(i + j) % 2])
    elif v == 1:
        for i in range(5):
            m.box(0.05, 1.3, 0.05).tilt(x=8 if i % 2 else -8).at(-0.9 + i * 0.45, 0.26, 0).paint("woodPale")
            for k in range(3):
                m.box(0.26, 0.24, 0.22).turn(m.between(0, 60)).at(-0.9 + i * 0.45, 0.42 + k * 0.33, m.between(-0.08, 0.08)).paint("leaves").use("leaves")
            m.box(0.07, 0.07, 0.07).at(-0.85 + i * 0.45, 0.95, 0.18).paint("paintRed").use("leaves")
    else:
        for i in range(4):
            m.ball(0.22).scale(1.5, 0.5, 1.2).at(-0.8 + i * 0.53, 0.24, 0.3 if i % 2 else -0.28).paint("leaves")
        for x, z, r in ((-0.6, 0.12, 0.27), (0.25, -0.2, 0.22), (0.75, 0.2, 0.3)):
            m.ball(r).scale(1.15, 0.8, 1.15).at(x, 0.26, z).paint("coralOrange")
            m.box(0.06, 0.12, 0.06).at(x, 0.26 + r * 1.45, z).paint("clothGreen")


@model("hedge", "nature", variants=2)
def hedge(m, v):
    """Two metres of clipped hedge, the second with flowers in it."""
    m.box(2.0, 0.78, 0.55).paint("leaves")
    for i in range(6):
        m.ball(0.26).at(-0.85 + i * 0.34, 0.56, m.between(-0.08, 0.08)).paint(("leaves", "leavesLight")[i % 2]).use("leaves")
    if v:
        for i in range(7):
            m.box(0.11, 0.11, 0.08).at(-0.9 + i * 0.3, 0.35 + 0.3 * (i % 2), 0.29).paint(("paintWhite", "coralPink")[i % 2])


@model("shop-hats", "props")
def shop_hats(m, v):
    """What the clothes shop puts out in the street, and nobody has ever seen it with a free peg."""
    m.cylinder(0.3, 0.08, 8).paint("plankDark")
    m.cylinder(0.05, 1.8, 6).paint("plankDark")
    for i in range(6):
        a = i * 60 + (30 if i > 2 else 0)
        y = 1.0 if i % 2 else 1.5
        x, z = math.cos(math.radians(a)) * 0.34, math.sin(math.radians(a)) * 0.34
        with m.group() as hat:
            (_hat if i < 3 else _small_hat)(m, i % 4, HATS[i], HATS[(i + 4) % len(HATS)])
        hat.tilt(z=-14 if x > 0 else 14).at(x, y, z)
    with m.group() as top:
        _small_hat(m, 2, "clothTeal", "coralPink")
    top.at(0, 1.8, 0)


@model("boat-frame", "props")
def boat_frame(m, v):
    """A boat on the stocks in the shipwright's yard, planked on one side only. Its bow is at +z."""
    length = 5.6
    m.box(0.22, 0.24, length).at(0, 0.62, 0).paint("woodPale")
    for z in (-2.2, 0, 2.2):
        m.box(1.9, 0.2, 0.3).at(0, 0, z).paint("plankDark")
        for x in (-0.6, 0.6):
            m.box(0.16, 0.62, 0.2).at(x, 0.1, z).paint("post")
    m.box(0.2, 1.5, 0.24).tilt(x=22).at(0, 0.7, 2.75).paint("woodPale")
    m.box(1.1, 0.8, 0.14).at(0, 0.95, -2.7).paint("woodPale")
    for i in range(8):
        z = -2.4 + i * 0.66
        wide = 1.0 * math.sqrt(max(0.05, 1 - (max(0.0, z) / 3.0) ** 2))
        for side in (-1, 1):
            m.box(0.11, 0.62, 0.12).tilt(z=-side * 62).at(side * wide * 0.12, 0.76, z).paint("crate")
            m.box(0.11, 0.78, 0.12).tilt(z=-side * 14).at(side * wide * 0.78, 1.0, z).paint("crate")
    for k in range(3):
        for i in range(5):
            z = -1.94 + i * 0.92
            wide = [1.0 * math.sqrt(max(0.05, 1 - (max(0.0, z + d) / 3.0) ** 2)) for d in (-0.46, 0.46)]
            lean = math.degrees(math.atan2(wide[1] - wide[0], 0.92))
            m.box(0.07, 0.2, 1.0).turn(lean).at(-(0.86 + k * 0.05) * (wide[0] + wide[1]) / 2, 1.05 + k * 0.23, z).paint(("plank", "woodPale")[(i + k) % 2])
    # A ladder, a pot of tar and a pile of planks.
    for x in (-0.18, 0.18):
        m.box(0.07, 1.9, 0.07).tilt(z=20).at(1.75 + x * 0.1, 0, 0.9 + x).paint("post")
    for i in range(5):
        m.box(0.05, 0.05, 0.36).at(1.65 - i * 0.12, 0.3 + i * 0.32, 0.9).paint("post")
    for i in range(4):
        m.box(0.24, 0.09, 2.4).at(1.5 + (i % 2) * 0.27, (i // 2) * 0.1, -1.4).paint(("woodPale", "plank")[i % 2])


@model("goods-heap", "props", variants=3)
def goods_heap(m, v):
    """What waits on a quay: sacks and a keg, chests under a net, baskets of fish."""
    if v == 0:
        for x, y, z, t in ((-0.4, 0, 0, 10), (0.15, 0, 0.12, -20), (-0.12, 0.32, 0.04, 40)):
            m.ball(0.34).scale(1.25, 0.6, 0.85).turn(t).at(x, y, z).paint(("rope", "canvas", "rope")[int(y * 3) + (x > 0)])
        m.lathe([(0.24, 0), (0.3, 0.3), (0.24, 0.6)], 8).at(0.72, 0, -0.1).paint("barrel")
        m.cylinder(0.31, 0.06, 8).at(0.72, 0.27, -0.1).paint("iron")
    elif v == 1:
        for x, y, z, t, colour in ((-0.4, 0, 0, 6, "crateDark"), (0.42, 0, 0.05, -8, "canvasBlue"), (0, 0.55, 0, 14, "crate")):
            m.box(0.74, 0.54, 0.6).turn(t).at(x, y, z).paint(colour)
            m.box(0.78, 0.08, 0.64).turn(t).at(x, y + 0.36, z).paint("iron")
        m.box(1.5, 0.04, 0.5).tilt(x=8).at(0, 1.1, 0).paint("net")
    else:
        for x, z, turn in ((-0.45, 0, 0), (0.35, 0.2, 30), (0.1, -0.45, 70)):
            m.lathe([(0.26, 0), (0.36, 0.34)], 9).at(x, 0, z).paint("woodPale")
            for i in range(3):
                m.ball(0.1).scale(2.1, 0.8, 0.8).turn(turn + i * 55).at(x, 0.33 + i * 0.05, z).paint(("fishSilver", "fishBlue", "coralRed")[i])
