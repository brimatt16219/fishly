"""
What stands in Burnishaw (task 5.138): red brick with bands of pale stone, roofs of green copper
and of glass, brass wherever a hand goes, and a lamp in every place that would have one. Its
fronts look to +z, and what is seen from the side is as handsome as the front.
"""

import math

from kit import model
from place_burnishaw import BRASS, BRICK, BRICKS, COPPER, GOLD, GREEN, IRON, PALE, STONE, UP, QUAY
from place_rosewater_things import arch

TRIM = "ivoryLight"
WALLS = (BRICK, "kilnBrick", "rustStone", "boxWood")


def here(name, variants=1, sits="ground", part=None):
    return model("burn-" + name, "islet-burnishaw" + ("-" + part if part else ""), variants=variants, sits=sits)


def pane(m, x, y, z, wide, high, bars=2, colour=IRON):
    """A tall window with a round head, a stone edge, iron bars and light behind it."""
    arch(m, x, y - 0.14, z - 0.03, wide + 0.36, high + 0.34, 0.1).paint(TRIM)
    arch(m, x, y, z, wide, high, 0.12).paint("windowLit").use("window")
    for i in range(bars):
        m.box(0.08, high * 0.9, 0.05).at(x - wide / 2 + wide * (i + 1) / (bars + 1), y, z + 0.11).paint(colour)
    m.box(wide, 0.09, 0.05).at(x, y + high * 0.48, z + 0.11).paint(colour)


def around(m, wide, deep, draw, sides=(0, 90)):
    """The same drawn on the front and on the side that is seen."""
    for turn in sides:
        with m.group() as face:
            draw(wide if turn % 180 == 0 else deep, turn)
        out = deep / 2 if turn % 180 == 0 else wide / 2
        a = math.radians(turn)
        face.turn(turn).at(out * math.sin(a), 0, out * math.cos(a))


def lamp(m, x, y, z, r=0.2):
    m.lathe([(r * 0.5, 0), (r, r), (r * 0.9, r * 1.9), (0.02, r * 2.6)], 6).at(x, y, z).paint("lantern").use("lamp")


def finial(m, x, y, z, s=1.0):
    m.lathe([(0.3 * s, 0), (0.12 * s, 0.3 * s), (0.34 * s, 0.7 * s), (0.12 * s, 1.1 * s), (0, 2.0 * s)], 7).at(x, y, z).paint(GOLD)


def chimney(m, x, y, z, high, r=0.5):
    """A round stack with two brass rings, clean as a flute. Its steam is the page's."""
    m.lathe([(r * 1.3, 0), (r * 1.2, 0.5), (r, 0.7), (r * 0.8, high - 0.8), (r * 1.15, high - 0.5), (r * 1.15, high)], 8).at(x, y, z).paint(BRICKS)
    for t in (0.55, 0.86):
        m.lathe([(r * 1.04, 0), (r * 1.04, 0.24)], 8).at(x, y + high * t, z).paint(BRASS)


def mansard(m, wide, deep, y, high, colour=GREEN, dormers=0):
    """A steep copper roof with a flat top and a brass edge."""
    w, d, k = wide / 2 + 0.3, deep / 2 + 0.3, high * 0.42
    m.box(wide + 0.8, 0.34, deep + 0.8).at(0, y - 0.1, 0).paint(TRIM)
    m.loft([[(-w, y + 0.24, -d), (w, y + 0.24, -d), (w, y + 0.24, d), (-w, y + 0.24, d)], [(-w + k, y + high, -d + k), (w - k, y + high, -d + k), (w - k, y + high, d - k), (-w + k, y + high, d - k)]]).paint(colour)
    m.box((w - k) * 2 + 0.2, 0.18, (d - k) * 2 + 0.2).at(0, y + high, 0).paint(BRASS)
    for i in range(dormers):
        x = -w + w * 2 * (i + 0.5) / dormers
        with m.group() as one:
            m.box(1.1, 1.3, 1.2).at(0, 0, -0.5).paint(TRIM)
            arch(m, 0, 0.16, 0.1, 0.7, 1.0, 0.08).paint("windowLit").use("window")
            m.prism(1.5, 0.6, 1.5).at(0, 1.3, -0.5).paint(COPPER)
        one.at(x, y + 0.4, d - 0.3)


def barrel(m, wide, deep, y, colour, ribs=5, glass=False):
    """A round roof along z: of copper, or of glass between iron ribs."""
    n = 8
    r = wide / 2
    arc = [(r * math.cos(math.pi * i / n), y + r * 0.8 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    shell = m.loft([[(a, b, z) for a, b in arc] for z in (-deep / 2, deep / 2)]).paint(colour)
    if glass:
        shell.use("window")
    for k in range(ribs):
        z = -deep / 2 + deep * k / (ribs - 1)
        for (ax, ay), (bx, by) in zip(arc, arc[1:]):
            long = math.dist((ax, ay), (bx, by))
            m.box(long + 0.06, 0.16, 0.2).tilt(z=math.degrees(math.atan((by - ay) / (bx - ax)))).at((ax + bx) / 2, (ay + by) / 2 - 0.02, z).paint(BRASS if k in (0, ribs - 1) else IRON)


@here("works", variants=3)
def works(m, v):
    """An engine house: tall lit windows in brick, and over them a glass lantern, a copper barrel, or two gables of glass."""
    w, d, h = ((9.4, 9, 7.4), (10, 9, 6.6), (12, 8.6, 6.0))[v]
    m.box(w, h, d).paint(WALLS[v])
    m.box(w + 0.4, 0.7, d + 0.4).paint(STONE)
    m.box(w + 0.3, 0.3, d + 0.3).at(0, h - 1.0, 0).paint(TRIM)

    def face(wide, turn):
        n = max(2, round(wide / 3))
        for i in range(n):
            x = -wide / 2 + wide * (i + 0.5) / n
            if turn == 0 and i == n // 2 and v != 2:
                arch(m, x, 0, 0, 2.5, 3.9, 0.12).paint(TRIM)
                arch(m, x, 0, 0.06, 2.0, 3.5, 0.12).paint(GREEN)
                m.box(0.08, 3.2, 0.05).at(x, 0, 0.18).paint(BRASS)
                lamp(m, x - 1.6, 2.8, 0.5)
                lamp(m, x + 1.6, 2.8, 0.5)
            else:
                pane(m, x, 1.3, 0, 1.5, h - 3.0)
        for i in range(n + 1):
            m.box(0.5, h - 0.4, 0.3).at(-wide / 2 + wide * i / n, 0, 0.02).paint(BRICKS)

    around(m, w, d, face)
    if v == 0:
        mansard(m, w, d, h, 2.2)
        m.box(w * 0.42, 2.2, d * 0.42).at(0, h + 2.3, 0).paint("glassPale").use("window")
        m.pyramid(w * 0.5, 1.7, d * 0.5).at(0, h + 4.4, 0).paint(COPPER)
        finial(m, 0, h + 5.9, 0)
        chimney(m, -w * 0.36, h, -d * 0.36, 8)
    elif v == 1:
        barrel(m, w + 0.3, d + 0.3, h, GREEN, 4)
        # A great round window with the hands of a clock in the gable.
        m.cylinder(1.7, 0.12, 16).tilt(x=90).at(0, h + 1.7, d / 2 + 0.16).paint(BRASS)
        m.cylinder(1.45, 0.12, 16).tilt(x=90).at(0, h + 1.7, d / 2 + 0.24).paint("lampPaper").use("window")
        m.box(0.12, 1.1, 0.05).tilt(z=-30).at(0, h + 1.7, d / 2 + 0.38).paint(IRON)
        m.box(0.14, 0.8, 0.05).tilt(z=70).at(0, h + 1.7, d / 2 + 0.38).paint(IRON)
        chimney(m, w * 0.3, h + 1, -d * 0.36, 7)
    else:
        for s in (-1, 1):
            with m.group() as gable:
                m.prism(w / 2 + 0.2, 2.7, d + 0.4).paint(GREEN)
                m.prism(w / 2 - 1.4, 1.8, d + 0.5).at(0, 0.24, 0.04).paint("windowLit").use("window")
                m.box(0.3, 0.24, d + 0.6).at(0, 2.6, 0).paint(BRASS)
            gable.at(s * w / 4, h, 0)
        chimney(m, 0, h, -d * 0.4, 9)
        lamp(m, 0, 4.4, d / 2 + 0.6, 0.26)
        m.box(0.12, 0.12, 0.8).at(0, 5.1, d / 2 + 0.3).paint(IRON)


@here("house", variants=5)
def house(m, v):
    """A tall narrow house of the harbour: a shop front or a green door, a bay of glass over it, and a steep copper roof."""
    w, d, h = ((6.0, 6.4, 8.8), (5.6, 6.4, 7.6), (6.4, 6.4, 10.4), (6.0, 6.4, 7.0), (7.0, 6.6, 9.2))[v]
    m.box(w, h, d).paint((BRICK, "kilnBrick", BRICK, "wallYellow", "boxWood")[v])
    m.box(w + 0.3, 0.5, d + 0.3).paint(STONE)
    for y in (3.3, 6.2, 8.6):
        if y < h - 1:
            m.box(w + 0.2, 0.24, d + 0.2).at(0, y, 0).paint(TRIM)

    def face(wide, turn):
        shop = turn == 0 and v in (0, 2, 4)
        if shop:
            m.box(wide - 0.8, 2.3, 0.16).at(0, 0.5, 0).paint(GREEN)
            for x in (-wide * 0.26, wide * 0.26):
                m.box(wide * 0.3, 1.6, 0.12).at(x, 0.9, 0.1).paint("windowLit").use("window")
            m.box(1.0, 2.2, 0.2).at(0, 0.1, 0.06).paint(COPPER)
            for i in range(6):
                m.box((wide - 0.4) / 6, 0.1, 1.2).tilt(x=24).at(-(wide - 0.4) / 2 + (wide - 0.4) * (i + 0.5) / 6, 2.9, 0.55).paint(("canvasRed", "canvas")[i % 2] if v != 2 else ("clothTeal", "canvas")[i % 2])
        elif turn == 0:
            arch(m, -wide * 0.2, 0, 0, 1.6, 2.7, 0.12).paint(TRIM)
            arch(m, -wide * 0.2, 0, 0.06, 1.2, 2.4, 0.12).paint((GREEN, "clothTeal", GREEN, "canvasRed", GREEN)[v])
            lamp(m, wide * 0.06, 2.1, 0.4)
            pane(m, wide * 0.28, 1.0, 0, 1.1, 1.7, 1)
        else:
            for x in (-wide * 0.24, wide * 0.24):
                pane(m, x, 1.0, 0, 1.0, 1.7, 1)
        for k, y in enumerate((3.9, 6.7)):
            if y + 1.6 > h:
                break
            if turn == 0 and k == 0 and v % 2 == 0:
                # A bay with glass on three sides and a copper hood.
                m.box(2.6, 2.2, 0.9).at(0, y - 0.3, 0.4).paint(IRON)
                m.box(2.3, 1.6, 0.96).at(0, y, 0.42).paint("windowLit").use("window")
                for x in (-0.6, 0, 0.6):
                    m.box(0.08, 1.7, 0.06).at(x, y, 0.92).paint(BRASS)
                m.box(3.0, 0.22, 1.3).at(0, y + 1.8, 0.4).paint(COPPER)
                continue
            for x in (-wide * 0.27, wide * 0.27):
                pane(m, x, y, 0, 1.0, 1.7, 1)

    around(m, w, d, face)
    if v in (1, 3):
        m.prism(w + 0.7, 2.7, d + 0.7).at(0, h, 0).paint((GREEN, GREEN, GREEN, "roofBlue", GREEN)[v])
        m.box(0.24, 0.2, d + 0.9).at(0, h + 2.62, 0).paint(BRASS)
        m.cylinder(0.6, 0.1, 12).tilt(x=90).at(0, h + 1.0, d / 2 + 0.36).paint("windowLit").use("window")
    else:
        mansard(m, w, d, h, 2.6, GREEN if v != 4 else COPPER, 2)
    for x in (-w * 0.3, w * 0.34):
        m.box(0.6, 2.0, 0.6).at(x, h + 1.4, -d * 0.24).paint(BRICKS)
        m.box(0.74, 0.2, 0.74).at(x, h + 3.3, -d * 0.24).paint(TRIM)


@here("arcade", variants=2)
def arcade(m, v):
    """A hall of Brass Row, 15 m long: an arcade of iron and glass before a brick wall, with the shop of the harbour in one of them."""
    w, d, h = 15, 8, 6.4
    m.box(w, h, d).at(0, 0, -1).paint((BRICK, "kilnBrick")[v])
    m.box(w + 0.3, 0.5, d + 0.3).at(0, 0, -1).paint(STONE)
    m.box(w + 0.3, 0.3, d + 0.3).at(0, h - 0.9, -1).paint(TRIM)
    for i in range(5):
        x = -w / 2 + w * (i + 0.5) / 5
        if i == 2:
            arch(m, x, 0, 3, 2.3, 3.2, 0.14).paint(TRIM)
            arch(m, x, 0, 3.06, 1.8, 2.9, 0.14).paint(GREEN)
            m.box(0.08, 2.6, 0.05).at(x, 0, 3.2).paint(BRASS)
        else:
            m.box(2.4, 2.3, 0.1).at(x, 0.5, 3).paint(IRON)
            m.box(2.1, 1.9, 0.14).at(x, 0.7, 3).paint("windowLit").use("window")
            m.box(0.08, 1.9, 0.06).at(x, 0.7, 3.12).paint(BRASS)
        pane(m, x, 3.9, 3.0, 1.1, 1.3, 1)
    for i in range(6):
        x = -w / 2 + 0.2 + (w - 0.4) * i / 5
        m.lathe([(0.24, 0), (0.12, 0.4), (0.1, 2.7), (0.26, 3.1)], 6).at(x, 0, 5.1).paint(IRON)
        if i % 2:
            lamp(m, x, 2.3, 5.4)
    m.box(w + 0.4, 0.2, 0.3).at(0, 3.1, 5.2).paint(BRASS)
    m.loft([[(-w / 2 - 0.2, y, z) for y, z in ((3.2, 5.4), (3.3, 5.4), (4.0, 3), (3.9, 3))], [(w / 2 + 0.2, y, z) for y, z in ((3.2, 5.4), (3.3, 5.4), (4.0, 3), (3.9, 3))]]).paint("glassPale")
    for i in range(11):
        x = -w / 2 + w * i / 10
        m.loft([[(x + a, y, 5.44), (x + a, y + 0.12, 5.44), (x + a, y + 0.82, 3), (x + a, y + 0.7, 3)] for a, y in ((-0.05, 3.24), (0.05, 3.24))]).paint(IRON)
    with m.group() as side:
        for x in (-2.4, 0, 2.4):
            pane(m, x, 1.3, 0, 1.2, 3.2)
    side.turn(90).at(w / 2, 0, -1)
    # A roof of glass between two slopes of copper.
    with m.group() as top:
        barrel(m, d + 0.2, w + 0.3, 0, "glassPale" if v == 0 else GREEN, 7, glass=v == 0)
    top.turn(90).at(0, h, -1)
    for x in (-w / 2 + 0.5, w / 2 - 0.5):
        finial(m, x, h, 2.7, 0.8)
    if v:
        chimney(m, -w * 0.4, h, -4, 8)
    m.stands(w + 0.2, 10.6, 0, 0.1)


@here("lamp", variants=2)
def post(m, v):
    """A lamp of the harbour: an iron post with three globes on brass arms, or one great globe."""
    m.lathe([(0.34, 0), (0.3, 0.4), (0.13, 0.6), (0.09, 2.9), (0.16, 3.1)], 7).paint(IRON)
    m.lathe([(0.18, 0), (0.18, 0.16)], 7).at(0, 1.1, 0).paint(BRASS)
    if v == 0:
        for x in (-0.55, 0, 0.55):
            m.box(0.08, 0.3, 0.08).at(x, 3.05 + (0.36 if x == 0 else 0), 0).paint(BRASS)
            m.ball(0.23).at(x, 3.3 + (0.36 if x == 0 else 0), 0).paint("lantern").use("lamp")
        m.box(1.2, 0.09, 0.1).at(0, 3.05, 0).paint(BRASS)
        m.light(0, 3.6, 0)
    else:
        m.ball(0.36).at(0, 3.1, 0).paint("lantern").use("lamp")
        m.lathe([(0.2, 0), (0, 0.4)], 6).at(0, 3.76, 0).paint(BRASS)
        m.light(0, 3.5, 0)
    m.stands(0.6)


@here("lights")
def strings(m, v):
    """A line of small lamps, sixteen metres long, hung from post to post across a quay."""
    n = 14
    sag = lambda t: -1.5 * 4 * t * (1 - t)
    for i in range(n):
        a, b = i / n, (i + 1) / n
        ax, bx = -8 + 16 * a, -8 + 16 * b
        long = math.dist((ax, sag(a)), (bx, sag(b)))
        m.box(long, 0.05, 0.05).tilt(z=math.degrees(math.atan2(sag(b) - sag(a), bx - ax))).at((ax + bx) / 2, (sag(a) + sag(b)) / 2, 0).paint(IRON)
        if i:
            m.ball(0.15).at(ax, sag(a) - 0.34, 0).paint("lantern").use("lamp")
    m.light(0, -1.8, 0)
    m.stands()


@here("mast")
def mast(m, v):
    """A tall post for a line of lamps, with a flag of copper."""
    m.lathe([(0.3, 0), (0.12, 0.5), (0.08, 6.4)], 6).paint(IRON)
    m.lathe([(0.2, 0), (0.2, 0.2)], 6).at(0, 0.7, 0).paint(BRASS)
    m.box(1.0, 0.5, 0.05).at(0.5, 5.9, 0).paint("canvasRed")
    m.ball(0.14).at(0, 6.4, 0).paint(GOLD)
    m.stands(0.5)


@here("tree", variants=2)
def tree(m, v):
    """A bay tree clipped round, or a cone of box, in a copper tub with brass hoops."""
    m.lathe([(0.62, 0), (0.78, 0.8), (0.7, 0.8)], 8).paint(COPPER)
    for y in (0.14, 0.6):
        m.lathe([(0.7 + y * 0.1, 0), (0.72 + y * 0.1, 0.1)], 8).at(0, y, 0).paint(BRASS)
    if v == 0:
        m.cylinder(0.09, 1.4, 5).at(0, 0.7, 0).paint("trunk")
        m.ball(0.95, 1).at(0, 1.8, 0).paint("steamGreen").use("leaves")
        m.ball(0.62, 1).at(0.24, 2.5, 0.2).paint("steamBright").use("leaves")
    else:
        for i, (r, y) in enumerate(((0.85, 0.7), (0.62, 1.4), (0.38, 2.1))):
            m.cone(r, 1.2, 7).at(0, y, 0).paint(("steamGreen", "steamBright", "leavesLight")[i]).use("leaves")
    m.stands(1.3)


@here("bed", variants=2)
def bed(m, v):
    """A bed of flowers in a brass kerb, 4 m long: reds and golds, or whites and blues."""
    m.box(4.2, 0.46, 1.5).paint(STONE)
    m.box(4.3, 0.12, 1.6).at(0, 0.4, 0).paint(BRASS)
    for i in range(16):
        x, z = -1.85 + (i % 8) * 0.53, (-0.34, 0.34)[i // 8]
        m.box(0.44, m.between(0.3, 0.6), 0.5).at(x, 0.46, z).paint((("steamGreen", "canvasRed", "leavesLight", "crownGoldLight"), ("steamGreen", "porcelain", "leavesLight", "canvasBlue"))[v][(i * 3 + i // 8) % 4]).use("leaves")
    m.stands(4.2, 1.5)


@here("bench")
def bench(m, v):
    for x in (-0.95, 0.95):
        m.box(0.12, 0.5, 0.56).at(x, 0, 0).paint(IRON)
        m.box(0.1, 0.7, 0.1).tilt(x=-12).at(x, 0.44, -0.25).paint(BRASS)
    for i in range(3):
        m.box(2.3, 0.08, 0.16).at(0, 0.48, -0.18 + 0.19 * i).paint("boxWood")
        m.box(2.3, 0.14, 0.07).at(0, 0.6 + 0.19 * i, -0.3 - 0.04 * i).paint("boxWood")
    m.stands(2.4, 0.8)


@here("boiler", variants=2)
def boiler(m, v):
    """A copper boiler on a brick foot, with brass bands, a round glass to look in at, and pipes. The second stands up."""
    if v == 0:
        m.box(4.4, 0.7, 1.9).paint(BRICKS)
        with m.group() as drum:
            m.lathe([(0.7, 0), (1.1, 0.3), (1.1, 3.9), (0.7, 4.2)], 10).paint(COPPER)
            for y in (0.5, 1.6, 2.7, 3.7):
                m.lathe([(1.16, 0), (1.16, 0.16)], 10).at(0, y, 0).paint(BRASS)
        drum.tilt(z=90).at(2.1, 1.7, 0)
        m.cylinder(0.3, 1.5, 7).at(-1, 2.6, 0).paint(BRASS)
        m.box(0.24, 0.24, 1.0).at(1, 2.6, 0.4).paint(BRASS)
        m.cylinder(0.5, 0.12, 10).tilt(x=90).at(0.4, 1.8, 1.06).paint(BRASS)
        m.cylinder(0.38, 0.12, 10).tilt(x=90).at(0.4, 1.8, 1.14).paint("windowLit").use("window")
        m.stands(4.5, 2.4)
    else:
        m.cylinder(1.5, 0.6, 10).paint(BRICKS)
        m.lathe([(1.25, 0), (1.25, 3.0), (0.9, 3.8), (0.3, 4.2), (0.3, 4.8)], 10).at(0, 0.6, 0).paint(COPPER)
        for y in (0.8, 2.0, 3.3):
            m.lathe([(1.32, 0), (1.32, 0.18)], 10).at(0, y, 0).paint(BRASS)
        m.cylinder(0.5, 0.14, 10).tilt(x=90).at(0, 2.0, 1.2).paint(BRASS)
        m.cylinder(0.36, 0.14, 10).tilt(x=90).at(0, 2.0, 1.28).paint("windowLit").use("window")
        m.box(0.2, 3.2, 0.2).at(1.45, 0.4, 0.4).paint(BRASS)
        m.box(0.6, 0.2, 0.2).at(1.2, 3.5, 0.4).paint(BRASS)
        m.stands(2.9)


@here("crates", variants=2)
def crates(m, v):
    """Goods for the next ship, tidily stacked, under a tarpaulin or beside three brass-bound barrels."""
    for x, y, z, t in ((-0.7, 0, 0, 4), (0.7, 0, 0.1, -5), (0, 1.1, 0, 8)):
        m.box(1.24, 1.1, 1.2).turn(t).at(x, y, z).paint(("crate", "woodPale")[int(y > 0)])
        m.box(1.3, 0.12, 1.26).turn(t).at(x, y + 0.5, z).paint(BRASS)
    if v:
        for x, z in ((1.9, 0.2), (2.3, -0.7), (1.7, -0.7)):
            m.lathe([(0.34, 0), (0.44, 0.5), (0.34, 1.0)], 8).at(x, 0, z).paint("barrel")
            m.lathe([(0.45, 0), (0.45, 0.1)], 8).at(x, 0.45, z).paint(BRASS)
        m.stands(3.8, 1.8, 0.6, -0.1)
    else:
        m.stands(2.7, 1.4)


@here("kiosk", variants=2)
def kiosk(m, v):
    """A small round kiosk with a copper dome: hot chestnuts, or newspapers."""
    m.lathe([(1.3, 0), (1.3, 1.1)], 8).paint((GREEN, "clothTeal")[v])
    m.lathe([(1.5, 0), (1.5, 0.14)], 8).at(0, 1.1, 0).paint(BRASS)
    m.lathe([(1.1, 0), (1.1, 1.4)], 8).at(0, 1.2, 0).paint("windowLit").use("window")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        m.box(0.12, 1.5, 0.12).at(1.24 * math.cos(a), 1.2, 1.24 * math.sin(a)).paint(IRON)
    m.lathe([(1.9, 0), (1.75, 0.3), (1.2, 0.8), (0.4, 1.2), (0.2, 1.5)], 8).at(0, 2.6, 0).paint(COPPER)
    finial(m, 0, 4.0, 0, 0.5)
    m.lathe([(0.3, 0), (0.42, 0.2)], 7).at(-0.5, 1.24, 1.2).paint(BRASS)
    m.lathe([(0.26, 0), (0.2, 0.14)], 7).at(0.4, 1.24, 1.24).paint(("boxWoodDark", "porcelain")[v])
    m.light(0, 1.9, 1.2)
    m.stands(2.9)


@here("dome")
def dome(m, v):
    """A store for steam: a great round house with a brass dome that shines over the whole harbour, and an iron crown round it."""
    m.lathe([(5.4, 0), (5.4, 0.6), (5.1, 0.7), (5.1, 5.4), (5.5, 5.7), (5.5, 6.0)], 16).paint(BRICK)
    for i in range(16):
        a = (i + 0.5) / 16 * math.tau
        if math.sin(a) < -0.3 or math.cos(a) < -0.75:
            continue
        with m.group() as one:
            if i % 2:
                pane(m, 0, 1.4, 0, 1.0, 3.0, 1)
            else:
                m.box(0.5, 5.4, 0.36).paint(BRICKS)
        # Turned so that +z looks out.
        one.turn(math.degrees(math.pi / 2 - a)).at(5.02 * math.cos(a), 0, 5.02 * math.sin(a))
    m.lathe([(5.0, 0), (4.6, 1.7), (3.5, 3.2), (1.9, 4.2), (0.9, 4.5)], 16).at(0, 6.0, 0).paint("crownGold")
    for i in range(8):
        a = i / 8 * math.tau
        for (r0, y0), (r1, y1) in zip(((5.06, 6.0), (4.66, 7.7), (3.56, 9.2)), ((4.66, 7.7), (3.56, 9.2), (1.96, 10.2))):
            c, s = math.cos(a), math.sin(a)
            m.loft([[(r * c - k * s * 0.12, y + e, r * s + k * c * 0.12) for k, e in ((-1, 0), (1, 0), (1, 0.14), (-1, 0.14))] for r, y in ((r0, y0), (r1, y1))]).paint(GOLD)
    m.lathe([(0.95, 0), (0.95, 1.4), (1.2, 1.5), (0.2, 2.5)], 8).at(0, 10.4, 0).paint(COPPER)
    for i in range(4):
        a = math.radians(i * 90)
        m.box(0.7, 0.9, 0.7).turn(i * 90).at(0.62 * math.cos(a), 10.6, 0.62 * math.sin(a)).paint("windowLit").use("window")
    finial(m, 0, 12.7, 0)
    m.stands(10.6)


@here("clock", part="court")
def clock(m, v):
    """The clock tower, 34 m: brick with pale corners, four lit faces, a gallery, and a crown of green copper."""
    m.box(8.2, 1.0, 8.2).paint(STONE)
    for y, w, h in ((1.0, 7.0, 9.0), (10.0, 6.2, 9.0)):
        m.box(w, h, w).at(0, y, 0).paint(BRICK)
        m.box(w + 0.7, 0.5, w + 0.7).at(0, y + h - 0.4, 0).paint(TRIM)
        for sx in (-1, 1):
            for sz in (-1, 1):
                m.box(1.0, h - 0.3, 1.0).at(sx * w / 2, y, sz * w / 2).paint(PALE)

        def face(wide, turn, y=y, h=h):
            for x in (-1.3, 1.3):
                pane(m, x, y + 1.6, 0.02, 1.2, h - 3.4)

        around(m, w, w, face)
    arch(m, 0, 1.0, 3.6, 2.0, 3.0, 0.2).paint(GREEN)
    m.box(7.6, 6.2, 7.6).at(0, 19.0, 0).paint("kilnBrick")
    m.box(8.4, 0.5, 8.4).at(0, 18.9, 0).paint(TRIM)
    m.box(8.4, 0.5, 8.4).at(0, 25.0, 0).paint(TRIM)

    def dial(wide, turn):
        m.cylinder(2.7, 0.2, 20).tilt(x=90).at(0, 22.1, 0.02).paint(BRASS)
        m.cylinder(2.36, 0.2, 20).tilt(x=90).at(0, 22.1, 0.1).paint("lampPaper").use("window")
        for i in range(12):
            a = i / 12 * math.tau
            m.box(0.14, 0.44, 0.06).tilt(z=-math.degrees(a)).at(1.9 * math.sin(a), 22.1 + 1.9 * math.cos(a) - 0.0, 0.32).paint(IRON)
        m.box(0.2, 1.3, 0.06).tilt(z=-60).at(0, 22.1, 0.34).paint(IRON)
        m.box(0.14, 1.9, 0.06).tilt(z=24).at(0, 22.1, 0.36).paint(IRON)

    around(m, 7.6, 7.6, dial)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.lathe([(0.7, 0), (0.7, 1.6), (0.9, 1.8), (0, 3.6)], 6).at(sx * 3.6, 25.4, sz * 3.6).paint(GOLD)
    m.lathe([(3.5, 0), (3.2, 1.6), (1.9, 3.4), (1.5, 3.8)], 8).at(0, 25.4, 0).paint(GREEN)
    m.lathe([(1.4, 0), (1.4, 2.2)], 8).at(0, 29.1, 0).paint("windowLit").use("lamp")
    for i in range(8):
        a = (i + 0.5) / 8 * math.tau
        m.box(0.2, 2.3, 0.2).at(1.5 * math.cos(a), 29.0, 1.5 * math.sin(a)).paint(BRASS)
    m.lathe([(1.9, 0), (1.1, 1.0), (0.4, 1.6), (0.2, 2.6)], 8).at(0, 31.3, 0).paint(GREEN)
    finial(m, 0, 33.4, 0)
    m.light(0, 30, 0)
    m.light(0, 22, 4.4)
    m.stands(8.2)


@here("engine", part="gallery")
def engine(m, v):
    """The Glass Engine: a hall of glass and white iron 44 m long, with a dome over its middle and a wheel turning behind the panes."""
    w, d, h = 44, 15, 6.5
    m.box(w, 1.1, d).paint(BRICK)
    m.box(w + 0.3, 0.24, d + 0.3).at(0, 1.1, 0).paint(TRIM)
    m.box(w - 0.4, h - 1.2, d - 0.4).at(0, 1.2, 0).paint("glassPale").use("window")
    # The panes, by iron that is painted white, on the two sides that are seen.
    for turn, wide, out in ((0, w, d / 2 - 0.2), (90, d, w / 2 - 0.2)):
        with m.group() as wall:
            n = round(wide / 2.2)
            for i in range(n + 1):
                x = -wide / 2 + wide * i / n
                if turn == 0 and abs(x) < 5:
                    continue
                m.box(0.34 if i % 2 == 0 else 0.14, h - 1.1, 0.24).at(x, 1.2, 0).paint(PALE)
            for y in (3.0, 4.8):
                m.box(wide, 0.12, 0.16).at(0, y, 0).paint(PALE)
            m.box(wide + 0.3, 0.44, 0.7).at(0, h - 0.2, 0).paint(BRASS)
        wall.turn(turn).at(math.sin(math.radians(turn)) * out, 0, math.cos(math.radians(turn)) * out)
    with m.group() as top:
        barrel(m, d - 0.2, w - 0.2, 0, "glassPale", 11, glass=True)
    top.turn(90).at(0, h, 0)
    m.box(w - 1, 0.24, 0.4).at(0, h + 5.9, 0).paint(BRASS)
    # The middle of it: a front with three doors under a great half wheel of glass, and the dome.
    m.box(10.4, 10.2, d + 2.4).at(0, 0, 0).paint("glassPale").use("window")
    for x in (-5.1, 5.1):
        m.box(1.0, 10.8, 1.0).at(x, 0, d / 2 + 1.2).paint(PALE)
        m.box(1.0, 10.8, 1.0).at(5.1, 0, x / 5.1 * (d / 2 + 1.2)).paint(PALE)
        finial(m, x, 10.8, d / 2 + 1.2, 1.1)
    z = d / 2 + 1.24
    m.box(10.2, 0.4, 0.3).at(0, 4.3, z).paint(BRASS)
    for x in (-3.0, 0, 3.0):
        arch(m, x, 0, z, 2.3, 3.7, 0.12).paint(PALE)
        arch(m, x, 0, z + 0.06, 1.8, 3.3, 0.12).paint(GREEN)
        m.box(0.08, 3.0, 0.05).at(x, 0, z + 0.2).paint(BRASS)
    for i in range(9):
        a = math.pi * i / 8
        m.loft([[(r * math.cos(a) + k * math.sin(a) * 0.1, 4.7 + r * math.sin(a) - k * math.cos(a) * 0.1, z + e) for k, e in ((-1, 0), (1, 0), (1, 0.14), (-1, 0.14))] for r in (1.2, 4.6)]).paint(PALE)
    for r in (1.2, 3.0, 4.6):
        for i in range(8):
            a, b = math.pi * i / 8, math.pi * (i + 1) / 8
            ax, ay, bx, by = r * math.cos(a), r * math.sin(a), r * math.cos(b), r * math.sin(b)
            m.box(math.dist((ax, ay), (bx, by)) + 0.08, 0.2, 0.2).tilt(z=math.degrees(math.atan2(by - ay, bx - ax))).at((ax + bx) / 2, 4.6 + (ay + by) / 2, z + 0.06).paint(BRASS)
    m.box(11.4, 0.6, d + 3.4).at(0, 10.2, 0).paint(PALE)
    m.lathe([(5.0, 0), (5.0, 1.8)], 16).at(0, 10.8, 0).paint("glassPale").use("window")
    m.lathe([(5.3, 0), (5.3, 0.36)], 16).at(0, 12.5, 0).paint(BRASS)
    m.lathe([(5.0, 0), (4.6, 1.8), (3.4, 3.4), (1.6, 4.5), (0.8, 4.7)], 16).at(0, 12.8, 0).paint("glassPale").use("window")
    for i in range(16):
        a = i / 16 * math.tau
        m.box(0.2, 1.9, 0.2).at(5.02 * math.cos(a), 10.8, 5.02 * math.sin(a)).paint(PALE)
        for (r0, y0), (r1, y1) in zip(((5.04, 0), (4.64, 1.8), (3.44, 3.4)), ((4.64, 1.8), (3.44, 3.4), (1.64, 4.5))):
            c, s = math.cos(a), math.sin(a)
            m.loft([[(r * c - k * s * 0.09, 12.8 + y + e, r * s + k * c * 0.09) for k, e in ((-1, 0), (1, 0), (1, 0.12), (-1, 0.12))] for r, y in ((r0, y0), (r1, y1))]).paint(PALE)
    m.lathe([(1.2, 0), (1.2, 0.3), (0.9, 0.4), (0.9, 1.6), (1.2, 1.7), (0.2, 2.7)], 8).at(0, 17.3, 0).paint(COPPER)
    finial(m, 0, 19.8, 0, 1.2)
    for x in (-14, 0, 14):
        m.light(x, 5, d / 2 + 1)
    m.stands(w, d + 2.4)


@here("fountain", part="court")
def fountain(m, v):
    """The fountain of the Upstairs: three basins of copper, one over the other, on brass fish. Its water is the page's."""
    m.lathe([(4.6, 0), (4.6, 0.7), (4.2, 0.7), (4.2, 0.3)], 16).paint(PALE)
    m.cylinder(4.2, 0.34, 16).at(0, 0.1, 0).paint("poolTurquoise")
    m.lathe([(0.9, 0), (0.5, 0.6), (0.4, 1.6), (0.6, 1.9)], 8).at(0, 0.3, 0).paint(BRASS)
    m.lathe([(0.6, 0), (2.1, 0.5), (2.3, 0.8), (2.0, 0.7)], 12).at(0, 2.0, 0).paint(COPPER)
    m.lathe([(0.4, 0), (0.24, 1.2), (0.4, 1.4)], 8).at(0, 2.6, 0).paint(BRASS)
    m.lathe([(0.4, 0), (1.1, 0.3), (1.2, 0.5), (1.0, 0.44)], 10).at(0, 3.9, 0).paint(COPPER)
    finial(m, 0, 4.3, 0, 0.9)
    for i in range(6):
        a = i / 6 * math.tau
        with m.group() as fish:
            m.loft([[(0, 0.2, -0.7)] * 4, [(-0.22, 0, -0.2), (0.22, 0, -0.2), (0.22, 0.5, -0.2), (-0.22, 0.5, -0.2)], [(-0.12, 0.5, 0.4), (0.12, 0.5, 0.4), (0.12, 0.85, 0.35), (-0.12, 0.85, 0.35)]]).paint(GOLD)
        fish.turn(math.degrees(a)).at(3.0 * math.sin(a), 0.5, 3.0 * math.cos(a))
    m.stands(9.2)


@here("engine-works", variants=3)
def machine(m, v):
    """What one switches on: a great lever in a quadrant (0), a brass wheel on a pipe with a gauge (1), and a whistle with a cord (2)."""
    m.box(1.5, 0.4, 1.2).paint(STONE)
    if v == 0:
        m.box(0.9, 0.9, 0.6).at(0, 0.4, 0).paint(GREEN)
        m.cylinder(0.75, 0.16, 12).tilt(x=90).at(0, 1.3, 0.0).paint(BRASS)
        m.box(0.14, 1.7, 0.14).tilt(z=26).at(0, 1.2, 0.2).paint("fishSilver")
        m.ball(0.2).at(-0.78, 2.66, 0.2).paint("canvasRed")
    elif v == 1:
        m.cylinder(0.26, 1.5, 8).at(0, 0.4, 0).paint(COPPER)
        m.box(1.3, 0.3, 0.3).at(0, 0.7, 0).paint(COPPER)
        m.cylinder(0.62, 0.12, 12).tilt(x=60).at(0, 1.9, 0.16).paint("canvasRed")
        m.cylinder(0.42, 0.14, 12).tilt(x=60).at(0, 1.92, 0.18).paint(BRASS)
        m.cylinder(0.32, 0.1, 10).tilt(x=90).at(0.62, 1.4, 0.2).paint("lampPaper").use("window")
        m.box(0.1, 0.6, 0.1).at(0.62, 0.9, 0.06).paint(BRASS)
    else:
        m.lathe([(0.34, 0), (0.3, 1.5), (0.44, 1.6), (0.44, 2.4), (0.1, 2.7)], 8).at(0, 0.4, 0).paint(BRASS)
        m.box(0.7, 0.2, 0.2).at(0.3, 2.0, 0.1).paint(IRON)
        m.box(0.05, 1.2, 0.05).at(0.6, 0.9, 0.1).paint("rope")
        m.box(0.24, 0.12, 0.12).at(0.6, 0.86, 0.1).paint("canvasRed")
        m.cylinder(0.3, 0.1, 10).tilt(x=90).at(0, 1.3, 0.34).paint("lampPaper").use("window")
    m.light(0.4, 1.6, 0.6)
    m.stands(1.5, 1.2)


@here("gangway")
def gangway(m, v):
    """An iron gangway to one of the old places, fifteen metres long, in one flat arch along x."""
    w = 15.2
    n = 12
    rise = lambda x: 0.55 * (1 - (2 * x / w) ** 2)
    for i in range(n):
        a, b = -w / 2 + w * i / n, -w / 2 + w * (i + 1) / n
        ya, yb = rise(a), rise(b)
        m.loft([[(x, y + e, z) for e, z in ((-0.16, -1.5), (-0.16, 1.5), (0, 1.5), (0, -1.5))] for x, y in ((a, ya), (b, yb))]).paint(("boxWood", "boxWoodLight")[i % 2])
        for s in (-1, 1):
            m.loft([[(x, y + e, s * 1.55 + z) for e, z in ((-0.5, -0.1), (-0.5, 0.1), (0.1, 0.1), (0.1, -0.1))] for x, y in ((a, ya), (b, yb))]).paint(IRON)
            m.loft([[(x, y + e, s * 1.55 + z) for e, z in ((0.96, -0.08), (0.96, 0.08), (1.08, 0.08), (1.08, -0.08))] for x, y in ((a, ya), (b, yb))]).paint(BRASS)
            m.box(0.1, 1.0, 0.1).at(a, ya, s * 1.55).paint(IRON)
            if i in (3, 9):
                m.box(0.12, 2.6, 0.12).at(a, ya, s * 1.62).paint(IRON)
                m.ball(0.22).at(a, ya + 2.5, s * 1.62).paint("lantern").use("lamp")
    for x in (-4.4, 4.4):
        for z in (-1.1, 1.1):
            m.cylinder(0.2, 5.0, 7).at(x, -4.6, z).paint(IRON)
        m.box(0.24, 0.24, 2.4).at(x, -0.7, 0).paint(BRASS)
    m.stands(w, 3.0)


@here("stop", sits="water")
def stop(m, v):
    """A stop of the railway: a platform on four columns beside the rails, which run along its +z side, and nothing over it but lamps."""
    m.box(9.4, 0.3, 2.7).at(0, UP - 0.3, 0).paint(STONE)
    m.box(9.4, 0.06, 0.4).at(0, UP, 1.1).paint("paintWhite")
    m.box(9.6, 0.44, 0.24).at(0, UP - 0.5, 1.3).paint(BRASS)
    m.box(9.6, 0.44, 0.24).at(0, UP - 0.5, -1.3).paint(BRASS)
    for x in (-4, 4):
        for z in (-0.95, 0.95):
            m.cylinder(0.24, UP + 2.8, 8).at(x, -3.2, z).paint(IRON)
        m.box(0.24, 0.24, 2.0).at(x, 5.4, 0).paint(BRASS)
    for x, r in ((-4, 1), (4, -1)):
        for y in (2.2, UP - 3.2):
            m.loft([[(x, y, a - 0.95), (x + r * 0.2, y, a - 0.95), (x + r * 0.2, y + 0.2, a - 0.95), (x, y + 0.2, a - 0.95)] for a in (0, 1.9)]).paint(IRON)
    # Railings on the three sides without a train, but where the lift is.
    for x0, x1, z0, z1 in ((-4.6, -4.6, -1.25, 1.1), (4.6, 4.6, -1.25, 1.1), (-4.6, -1.3, -1.25, -1.25), (1.3, 4.6, -1.25, -1.25)):
        long = math.dist((x0, z0), (x1, z1))
        m.box(abs(x1 - x0) + 0.1, 0.1, abs(z1 - z0) + 0.1).at((x0 + x1) / 2, UP + 0.96, (z0 + z1) / 2).paint(BRASS)
        n = max(1, round(long / 0.8))
        for i in range(n + 1):
            m.box(0.09, 1.0, 0.09).at(x0 + (x1 - x0) * i / n, UP, z0 + (z1 - z0) * i / n).paint(IRON)
    for x in (-4.6, 4.6):
        m.box(0.12, 2.6, 0.12).at(x, UP, -1.25).paint(IRON)
        m.ball(0.26).at(x, UP + 2.5, -1.25).paint("lantern").use("lamp")
        m.light(x, UP + 2.7, -1)
    m.box(1.8, 0.1, 0.4).at(-2.9, UP + 0.46, -0.95).paint("boxWood")
    m.stands(9.4, 2.7)


@here("shaft", variants=2, sits="water")
def shaft(m, v):
    """The frame of a steam lift: iron, glass and brass, a wheel at the top, and its two gates left open. 0 stands in the sea, 1 in a wall."""
    foot = -3.2 if v == 0 else QUAY
    top = UP + 3.4
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box(0.22, top - foot, 0.22).at(sx * 1.3, foot, sz * 1.25).paint(IRON)
    for y in (QUAY + 2.6, 5.4, 7.6, UP - 0.4, UP + 2.8):
        for s in (-1, 1):
            m.box(2.7, 0.16, 0.14).at(0, y, s * 1.25).paint(BRASS)
            m.box(0.14, 0.16, 2.6).at(s * 1.3, y, 0).paint(BRASS)
    for y0, y1 in ((QUAY, 5.4), (5.4, UP - 0.4)):
        for s in (-1, 1):
            m.loft([[(s * 1.3, y0 + a, -1.2), (s * 1.3 + 0.08, y0 + a, -1.2), (s * 1.3 + 0.08, y0 + a + 0.14, -1.2), (s * 1.3, y0 + a + 0.14, -1.2)] if a == 0 else [(s * 1.3, y1, 1.2), (s * 1.3 + 0.08, y1, 1.2), (s * 1.3 + 0.08, y1 + 0.14, 1.2), (s * 1.3, y1 + 0.14, 1.2)] for a in (0, 1)]).paint(IRON)
    if v == 0:
        m.box(3.0, 0.4, 2.9).at(0, QUAY - 0.5, 0).paint(PALE)
        m.box(2.6, 3.4, 2.5).at(0, -2.8, 0).paint("rustStoneDark")
    m.lathe([(2.1, 0), (1.9, 0.3), (1.2, 1.0), (0.3, 1.5)], 8).at(0, top, 0).paint(GREEN)
    m.cylinder(0.8, 0.16, 12).tilt(x=90).at(0, top - 0.5, 1.34).paint(BRASS)
    m.cylinder(0.3, 0.2, 8).tilt(x=90).at(0, top - 0.5, 1.4).paint(IRON)
    finial(m, 0, top + 1.4, 0, 0.6)
    for s in (-1, 1):
        lamp(m, s * 1.3, QUAY + 2.8, 1.5)
        lamp(m, s * 1.3, UP + 2.4, -1.5)
    m.light(0, QUAY + 3, 1.8)
    m.stands(2.9, 2.8)


@here("gatehouse", part="south")
def gatehouse(m, v):
    """One of the two towers of the Courtesy: brick and pale stone, a lit room for whoever minds the bridge, and a brass dome."""
    m.box(5.6, 0.8, 5.6).paint(STONE)
    m.box(4.8, 10.4, 4.8).paint(BRICK)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box(0.8, 10.4, 0.8).at(sx * 2.3, 0, sz * 2.3).paint(PALE)
    m.box(5.6, 0.4, 5.6).at(0, 6.0, 0).paint(TRIM)
    m.box(6.2, 0.5, 6.2).at(0, 10.2, 0).paint(TRIM)

    def face(wide, turn):
        pane(m, 0, 1.6, 0.02, 1.7, 3.6)
        for x in (-1.1, 1.1):
            pane(m, x, 7.0, 0.02, 1.0, 2.4, 1)

    around(m, 4.8, 4.8, face)
    m.box(4.4, 2.6, 4.4).at(0, 10.7, 0).paint("windowLit").use("window")
    for i in range(5):
        for s, t in ((-2.2 + i * 1.1, 2.24), (2.24, -2.2 + i * 1.1)):
            m.box(0.18, 2.6, 0.18).at(s, 10.7, t).paint(IRON)
    m.lathe([(3.5, 0), (3.3, 0.4), (3.0, 1.6), (1.9, 2.9), (0.7, 3.6)], 12).at(0, 13.3, 0).paint("crownGold")
    m.lathe([(0.7, 0), (0.7, 1.0), (0.2, 1.7)], 8).at(0, 16.8, 0).paint(COPPER)
    finial(m, 0, 18.2, 0)
    m.light(0, 12, 3)
    m.stands(5.6)


@here("courtesy", part="south", sits="water")
def courtesy(m, v):
    """What of the bridge stays where it is: two piers of stone with a great brass cogwheel in each, and the sill that the leaves come down on."""
    for s in (-1, 1):
        m.box(1.6, 5.4, 6.4).at(s * 8.4, -4.2, 0).paint("rustStoneDark")
        m.box(1.9, 0.4, 6.8).at(s * 8.3, 0.74, 0).paint(PALE)
        for z in (-3.0, 3.0):
            m.cylinder(0.9, 0.24, 12).tilt(x=90).at(s * 7.6, 0.5, z + (0.12 if z > 0 else -0.12)).paint(BRASS)
            m.cylinder(0.34, 0.3, 8).tilt(x=90).at(s * 7.6, 0.5, z + (0.14 if z > 0 else -0.14)).paint(IRON)
    m.stands(16, 5.2)


@here("cradle", part="patience")
def cradle(m, v):
    """Where a ship stands on the quay: six timbers shaped to her hull on rails, steps, and pots of red paint."""
    for z in (-4, 0, 4):
        for s in (-1, 1):
            m.loft([[(s * 0.5, 0, z + a), (s * 2.6, 0, z + a), (s * 2.6, 2.0, z + a), (s * 2.1, 2.0, z + a), (s * 0.5, 0.7, z + a)] for a in (-0.3, 0.3)]).paint(("boxWood", "boxWoodLight")[int(z == 0)])
            m.box(0.6, 0.24, 0.8).at(s * 2.36, 2.0, z).paint(BRASS)
    for s in (-1, 1):
        m.box(0.3, 0.3, 11).at(s * 1.6, 0, 0).paint(IRON)
    for i, c in enumerate(("canvasRed", "porcelain", "canvasRed")):
        m.cylinder(0.3, 0.5, 8).at(3.4, 0, 2 + i * 0.8).paint(COPPER)
        m.cylinder(0.26, 0.06, 8).at(3.4, 0.48, 2 + i * 0.8).paint(c)
    m.stands(6, 11.4)


@here("boat", variants=2, sits="water")
def launch(m, v):
    """A steam launch at her mooring: a dark hull with a brass line, a striped awning and a small copper funnel."""
    ring = lambda y, w, l: [(-w, y, -l * 0.8), (w, y, -l * 0.8), (w * 1.05, y, l * 0.3), (0, y + (0.3 if y > 0 else 0), l), (-w * 1.05, y, l * 0.3)]
    m.loft([ring(-0.4, 0.5, 2.6), ring(0.3, 1.0, 3.2), ring(0.75, 1.1, 3.4)]).paint(("roofDark", "clothNavy")[v])
    m.loft([ring(0.7, 1.12, 3.44), ring(0.84, 1.14, 3.46)]).paint(BRASS)
    m.loft([ring(0.82, 0.86, 2.9), ring(0.88, 0.86, 2.9)]).paint("boxWoodLight")
    for x in (-0.8, 0.8):
        for z in (-2.2, 0.6):
            m.box(0.08, 1.5, 0.08).at(x, 0.8, z).paint(BRASS)
    for i in range(5):
        m.box(0.42, 0.1, 3.4).at(-0.84 + i * 0.42, 2.3, -0.8).paint(("canvas", ("canvasRed", "clothTeal")[v])[i % 2])
    m.lathe([(0.26, 0), (0.22, 1.7), (0.32, 1.9)], 7).at(0, 0.8, 1.2).paint(COPPER)
    lamp(m, 0, 1.1, 2.6, 0.16)


@here("shoppe")
def shop_front(m, v):
    """The rods of the harbour on show: a stand of brass with four of them and a copper scale."""
    m.box(2.2, 0.8, 1.0).paint(GREEN)
    m.box(2.4, 0.12, 1.2).at(0, 0.8, 0).paint(BRASS)
    for i, c in enumerate(("canvasRed", "fishSilver", "crownGold", "glassGreen")):
        m.box(0.07, 2.2, 0.07).tilt(z=6).at(-0.8 + i * 0.4, 0.9, -0.2).paint(c)
        m.cylinder(0.12, 0.1, 7).tilt(x=90).at(-0.82 + i * 0.4, 1.2, -0.06).paint(BRASS)
    m.box(1.9, 0.08, 0.12).at(-0.1, 2.0, -0.26).paint(IRON)
    m.lathe([(0.3, 0), (0.36, 0.1)], 8).at(0.8, 1.1, 0.2).paint(COPPER)
    m.stands(2.3, 1.1)


@here("buoy", sits="water")
def buoy(m, v):
    """A brass buoy with a lamp, at the way in."""
    m.lathe([(0.3, -0.8), (0.9, -0.1), (0.8, 0.5), (0.3, 0.8)], 8).paint("canvasRed")
    m.lathe([(0.86, 0), (0.86, 0.2)], 8).at(0, 0.1, 0).paint(PALE)
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.08, 1.5, 0.08).at(0.26 * math.cos(a), 0.7, 0.26 * math.sin(a)).paint(BRASS)
    lamp(m, 0, 2.0, 0, 0.26)
    m.light(0, 2.4, 0)


# --- What fills the quays and the Upstairs ------------------------------------------------


@here("bandstand")
def bandstand(m, v):
    """The bandstand of the Upstairs: eight slim columns under a copper roof like a bell, on a round floor of brick."""
    m.cylinder(3.7, 0.36, 16).paint(BRICKS)
    m.cylinder(3.5, 0.12, 16).at(0, 0.34, 0).paint(PALE)
    m.cylinder(1.6, 0.05, 12).at(0, 0.45, 0).paint(BRASS)
    ring = [(3.1 * math.sin(k / 8 * math.tau + 0.39), 3.1 * math.cos(k / 8 * math.tau + 0.39)) for k in range(8)]
    for k, (x, z) in enumerate(ring):
        m.lathe([(0.2, 0), (0.1, 0.4), (0.09, 3.0), (0.24, 3.5)], 6).at(x, 0.4, z).paint(IRON)
        lamp(m, x * 0.94, 2.9, z * 0.94, 0.17)
        bx, bz = ring[(k + 1) % 8]
        if k == 7:
            continue
        with m.group() as rail:
            m.box(math.dist((x, z), (bx, bz)), 0.1, 0.1).at(0, 1.3, 0).paint(BRASS)
            for i in (-0.7, 0, 0.7):
                m.box(0.06, 0.9, 0.06).at(i, 0.44, 0).paint(IRON)
        rail.turn(-math.degrees(math.atan2(bz - z, bx - x))).at((x + bx) / 2, 0, (z + bz) / 2)
    m.lathe([(3.7, 0), (3.8, 0.26)], 16).at(0, 3.8, 0).paint(BRASS)
    m.lathe([(3.7, 0), (3.1, 0.8), (1.7, 1.5), (1.0, 2.3), (0.8, 3.0), (0, 3.4)], 16).at(0, 4.04, 0).paint(GREEN)
    for k in range(8):
        a = k / 8 * math.tau
        m.ball(0.2).at(3.7 * math.sin(a), 4.2, 3.7 * math.cos(a)).paint(GOLD)
    finial(m, 0, 7.3, 0, 1.1)
    m.light(0, 3.4, 0)
    m.stands(7.4, 7.4)


@here("lawn", variants=2)
def lawn(m, v):
    """A square of grass in a brass kerb, with a cog of clipped hedge on it, or a tree in the middle and flowers at its corners."""
    m.box(6.2, 0.26, 6.2).paint(STONE)
    m.box(6.0, 0.1, 6.0).at(0, 0.22, 0).paint(BRASS)
    m.box(5.7, 0.12, 5.7).at(0, 0.24, 0).paint("springTurf")
    if v == 0:
        for k in range(10):
            a = k / 10 * math.tau
            m.box(1.1, 0.62, 0.6).turn(math.degrees(a)).at(1.75 * math.sin(a), 0.34, 1.75 * math.cos(a)).paint(("steamGreen", "steamBright")[k % 2]).use("leaves")
        m.cylinder(0.95, 0.5, 9).at(0, 0.34, 0).paint("crownGoldLight").use("leaves")
        m.cylinder(0.5, 0.74, 7).at(0, 0.34, 0).paint("canvasRed").use("leaves")
    else:
        m.cylinder(0.2, 1.9, 6).at(0, 0.3, 0).paint("trunk")
        for x, y, z, r, c in ((0, 2.0, 0, 1.6, "steamGreen"), (0.7, 2.9, 0.5, 1.15, "steamBright"), (-0.6, 3.1, 0.2, 1.05, "leavesLight")):
            m.ball(r, 1).at(x, y, z).paint(c).use("leaves")
    for x in (-2.2, 2.2):
        for z in (-2.2, 2.2):
            m.box(0.9, 0.42, 0.9).at(x, 0.34, z).paint(("canvasRed" if v == 0 else "porcelain")).use("leaves")
            m.box(0.5, 0.56, 0.5).at(x, 0.34, z).paint("crownGoldLight").use("leaves")
    m.stands(6.2, 6.2)


@here("table", variants=3)
def table(m, v):
    """A round brass table of the coffee house, under a striped parasol with a gold tip, and two stools."""
    m.lathe([(0.4, 0), (0.08, 0.12), (0.06, 0.84)], 7).paint(IRON)
    m.cylinder(0.66, 0.08, 10).at(0, 0.84, 0).paint(BRASS)
    m.cylinder(0.05, 2.0, 5).at(0, 0.9, 0).paint(IRON)
    cloth = ("canvasRed", "clothTeal", "crownGoldLight")[v]
    for k in range(8):
        a, b = k / 8 * math.tau, (k + 1) / 8 * math.tau
        low, high = [], []
        for y in (0.0, -0.07):
            low.append([(1.5 * math.sin(a), 2.5 + y, 1.5 * math.cos(a)), (1.5 * math.sin(b), 2.5 + y, 1.5 * math.cos(b)), (0, 3.15 + y, 0)])
        m.loft(low[::-1]).paint((cloth, "canvas")[k % 2])
    m.ball(0.12).at(0, 3.14, 0).paint(GOLD)
    m.lathe([(0.12, 0), (0.16, 0.26), (0.05, 0.36)], 6).at(0.2, 0.92, 0.2).paint(COPPER)
    for s in (-1, 1):
        m.cylinder(0.3, 0.1, 8).at(s * 1.05, 0.5, 0.2).paint(COPPER)
        m.cylinder(0.07, 0.5, 5).at(s * 1.05, 0, 0.2).paint(IRON)
    m.stands(2.6, 1.3)


@here("screw")
def screw(m, v):
    """The screw of the first ship that was ever lifted here, twice as high as a man, polished every morning."""
    m.box(3.0, 0.5, 2.0).paint(STONE)
    m.box(2.5, 0.9, 1.5).at(0, 0.5, 0).paint(BRICKS)
    m.box(2.7, 0.2, 1.7).at(0, 1.4, 0).paint(PALE)
    with m.group() as whole:
        m.cylinder(0.5, 1.1, 10).tilt(x=90).at(0, 0, -0.5).paint(BRASS)
        m.cone(0.44, 0.6, 10).tilt(x=90).at(0, 0, 0.6).paint(GOLD)
        for k in range(4):
            with m.group() as blade:
                m.loft([[(x * w, y, z * w * 0.45 + d) for x, z, d in ((-1, -1, -0.05), (1, 1, -0.05), (1, 1, 0.09), (-1, -1, 0.09))] for w, y in ((0.24, 0.3), (0.74, 1.1), (0.8, 1.6), (0.36, 2.1))]).paint((BRASS, GOLD)[k % 2])
            blade.tilt(z=k * 90 + 20)
    whole.at(0, 3.5, 0)
    m.stands(3, 2)


@here("winch")
def winch(m, v):
    """A steam winch at the edge of the quay: a drum of rope between two cogs, and a small upright boiler."""
    m.box(2.6, 0.24, 1.7).paint(IRON)
    m.cylinder(0.46, 1.3, 9).tilt(z=90).at(0.35, 0.9, 0).paint("rope")
    for x in (-1.0, 0.45):
        m.cylinder(0.72, 0.14, 12).tilt(z=90).at(x + 0.07, 0.95, 0).paint(BRASS)
        m.box(0.12, 0.9, 0.5).at(x, 0.2, 0).paint(GREEN)
    m.lathe([(0.4, 0), (0.4, 1.4), (0.14, 1.8), (0.14, 2.3)], 8).at(0.98, 0.2, 0).paint(COPPER)
    m.lathe([(0.43, 0), (0.43, 0.12)], 8).at(0.98, 0.9, 0).paint(BRASS)
    m.stands(2.7, 1.7)


@here("stall", variants=3)
def stall(m, v):
    """A barrow of the quay market on two iron wheels, under striped cloth: oranges, copper pans, or toys that are wound up."""
    m.box(2.6, 0.5, 1.2).at(0, 0.6, 0).paint((GREEN, BRICK, "clothTeal")[v])
    m.box(2.8, 0.1, 1.4).at(0, 1.1, 0).paint(BRASS)
    for x in (-0.8, 0.8):
        m.cylinder(0.5, 0.12, 10).tilt(x=90).at(x, 0.5, 0.66).paint(IRON)
        m.cylinder(0.16, 0.14, 7).tilt(x=90).at(x, 0.5, 0.7).paint(BRASS)
    for x in (-1.25, 1.25):
        for z in (-0.55, 0.55):
            m.box(0.08, 1.5, 0.08).at(x, 1.1, z).paint(IRON)
    pair = (("clothTeal", "canvas"), ("canvasRed", "canvas"), ("crownGoldLight", "canvas"))[v]
    for i in range(6):
        x = -1.45 + 2.9 * (i + 0.5) / 6
        m.loft([[(x - 0.242, y, z) for y, z in ((2.55, -0.9), (2.65, -0.9), (2.45, 1.0), (2.2, 1.0))], [(x + 0.242, y, z) for y, z in ((2.55, -0.9), (2.65, -0.9), (2.45, 1.0), (2.2, 1.0))]]).paint(pair[i % 2])
    for i in range(8):
        x, z = -1.05 + (i % 4) * 0.7, (-0.3, 0.3)[i // 4]
        if v == 0:
            m.ball(0.22).at(x, 1.24, z).paint(("sunGold", COPPER)[i % 2])
        elif v == 1:
            m.lathe([(0.22, 0), (0.26, 0.24)], 7).at(x, 1.2, z).paint((COPPER, BRASS)[i % 2])
        else:
            m.box(0.3, 0.3, 0.24).at(x, 1.2, z).paint(("canvasRed", "clothTeal", BRASS)[i % 3])
            m.ball(0.12).at(x, 1.56, z).paint(GOLD)
    m.stands(2.8, 1.5)
