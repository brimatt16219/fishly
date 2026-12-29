"""
A touch each for the places that had least (tasks 5.10 and 5.100): one tall thing
that is known from afar, and that moves or shines, on the plainest of the small
places; a red tree by the pond at home; a drowned steeple beyond Mistmere Fen;
and a warm light for the head of each screen of the way up Frostspire Reach.
Where each stands is with its place in packages/content.
"""

import math

from kit import model


def _pole(m, high, thick=0.12, colour="post", foot="rockDark"):
    m.cylinder(thick * 3.2, 0.2, 7, top=thick * 2.4).paint(foot)
    m.cylinder(thick, high, 6, top=thick * 0.7).paint(colour)


def _between(m, a, b, thick, colour, sides=4):
    """A straight stick from one spot to another."""
    dx, dy, dz = (q - p for p, q in zip(a, b))
    flat = math.hypot(dx, dz)
    part = m.cylinder(thick, math.sqrt(flat * flat + dy * dy), sides)
    part.tilt(x=math.degrees(math.atan2(flat, dy))).turn(math.degrees(math.atan2(dx, dz))).at(*a)
    return part.paint(colour)


@model("touch-gull-vane", "islet-hollowkeel-bar")
def gull_vane(m, v):
    """A gull of wicker as wide as a boat, up on a mast, that turns its head to the wind."""
    _pole(m, 6.2, 0.14, "woodPale")
    for a in (0, 120, 240):
        x, z = math.sin(math.radians(a)) * 0.8, math.cos(math.radians(a)) * 0.8
        _between(m, (x, 0, z), (0, 3.2, 0), 0.025, "rope", 3)
    m.ball(0.42).scale(1, 0.8, 2.1).at(0, 6.0, 0).paint("canvas")
    m.ball(0.27).at(0, 6.42, 0.95).paint("paintWhite")
    m.cone(0.1, 0.42, 5).tilt(x=96).at(0, 6.66, 1.18).paint("sunGold")
    m.prism(0.5, 0.1, 0.7).at(0, 6.3, -1.0).paint("rock")
    for side in (-1, 1):
        m.box(1.5, 0.08, 0.72).tilt(z=side * 20).at(side * 0.92, 6.6, 0.1).paint("paintWhite").use("leaves")
        m.box(1.5, 0.08, 0.54).tilt(z=side * -10).at(side * 2.2, 6.82, -0.06).paint("canvas").use("leaves")
        m.box(0.5, 0.08, 0.4).tilt(z=side * -16).at(side * 3.1, 6.7, -0.14).paint("clothGrey").use("leaves")
    m.box(0.26, 0.36, 0.26).at(0, 5.3, 0.3).paint("lantern").use("lamp")
    m.light(0, 5.5, 0.3)
    m.stands(0.9)


@model("touch-kettle-sign", "islet-pedlars-stack")
def kettle_sign(m, v):
    """The pedlar's sign: a kettle nobody could lift, hung out where ships can see it, with a lamp under its lid."""
    for x in (-0.9, 0.9):
        _between(m, (x, 0, 0), (0, 5.4, 0), 0.13, "post", 5)
    m.box(2.9, 0.18, 0.18).at(1.0, 5.2, 0).paint("plankDark")
    _between(m, (0.1, 4.1, 0), (1.3, 5.2, 0), 0.07, "post")
    m.box(0.06, 0.7, 0.06).at(1.7, 4.55, 0).paint("iron")
    m.lathe([(0.62, 0), (0.86, 0.3), (0.84, 0.72), (0.5, 1.08), (0.5, 1.16)], 9).at(1.7, 3.2, 0).paint("roofBlue")
    m.lathe([(0.52, 0), (0.46, 0.12), (0.12, 0.28), (0.12, 0.42), (0, 0.44)], 8).at(1.7, 4.36, 0).paint("brass")
    m.cylinder(0.56, 0.1, 9).at(1.7, 4.28, 0).paint("lantern").use("lamp")
    m.cylinder(0.15, 0.9, 6, top=0.1).tilt(z=-50).at(2.4, 3.5, 0).paint("roofBlue")
    for i, colour in enumerate(("canvasRed", "wallYellow", "canvasBlue", "paintWhite")):
        m.box(0.36, 0.42, 0.04).tilt(z=6).at(-0.2 + i * 0.36, 4.74 - (i % 2) * 0.06, 0.14).paint(colour).use("leaves")
    m.light(1.7, 4.3, 0)
    m.stands(2.0, 0.5)


@model("touch-grey-flag", "islet-dullstone")
def grey_flag(m, v):
    """The flag of Dullstone. It is grey."""
    _pole(m, 6.4, 0.09, "rock", "rockDark")
    m.ball(0.14, 0).at(0, 6.4, 0).paint("rockLight")
    for i in range(3):
        m.box(0.78, 1.25, 0.05).turn((-6, 5, -4)[i]).at(0.44 + i * 0.75, 5.0 - i * 0.05, 0).paint(("rock", "rockLight", "rock")[i]).use("leaves")
    m.box(0.5, 0.34, 0.08).at(1.2, 5.42, 0).paint("rockDark").use("leaves")
    m.stands(0.6)


@model("touch-small-crane", "islet-half-pint-yard")
def small_crane(m, v):
    """The yard's one crane, at full stretch, with half a pint of boat on the hook."""
    for x in (-0.6, 0.6):
        for z in (-0.6, 0.6):
            _between(m, (x, 0, z), (x * 0.4, 4.4, z * 0.4), 0.09, "canvasRed", 4)
    for y in (1.3, 2.7):
        m.box(1.0 - y * 0.12, 0.09, 1.0 - y * 0.12).at(0, y, 0).paint("post")
    m.box(1.0, 0.7, 0.9).at(0, 4.3, 0).paint("wallYellow")
    m.box(0.5, 0.36, 0.06).at(0.1, 4.5, 0.46).paint("window").use("window")
    m.prism(1.2, 0.4, 1.1).at(0, 5.0, 0).paint("roof")
    _between(m, (0.3, 4.7, 0), (3.1, 6.6, 0), 0.1, "canvasRed", 4)
    _between(m, (-0.2, 5.3, 0), (3.1, 6.6, 0), 0.03, "rope", 3)
    m.box(0.04, 2.1, 0.04).at(3.0, 4.5, 0).paint("rope")
    m.loft([[(2.3, 3.7, -0.2), (3.8, 3.7, -0.2), (3.8, 3.7, 0.2), (2.3, 3.7, 0.2)],
            [(2.0, 4.15, -0.4), (4.15, 4.2, -0.3), (4.15, 4.2, 0.3), (2.0, 4.15, 0.4)]]).paint("canvasBlue").use("leaves")
    m.box(1.7, 0.06, 0.5).at(3.0, 4.16, 0).paint("plank").use("leaves")
    m.box(0.24, 0.3, 0.24).at(3.1, 6.7, 0).paint("lantern").use("lamp")
    m.light(3.1, 6.8, 0)
    m.stands(1.4)


@model("touch-rain-glass", "islet-hollowkeel-drizzle")
def rain_glass(m, v):
    """All the rain of this year, kept in a tall glass, with the marks of other years on its frame."""
    m.box(1.2, 0.3, 1.2).paint("rockDark")
    for x in (-0.5, 0.5):
        for z in (-0.5, 0.5):
            m.box(0.12, 5.9, 0.12).at(x, 0.2, z).paint("post")
    m.cylinder(0.4, 3.7, 8).at(0, 0.4, 0).paint("fishBlue").use("glow")
    m.cylinder(0.36, 0.06, 8).at(0, 4.1, 0).paint("sparkAqua").use("glow")
    m.cylinder(0.42, 1.3, 8).at(0, 4.16, 0).paint("wallBlue")
    for i in range(8):
        m.box(0.5 if i % 4 == 0 else 0.3, 0.07, 0.05).at(-0.2, 0.9 + i * 0.62, 0.57).paint("paintWhite")
    m.lathe([(0.4, 0), (0.95, 0.75), (1.0, 0.75), (0.5, 0)], 8).at(0, 5.5, 0).paint("bronze")
    m.stands(1.2)


@model("touch-windsock", "islet-the-toe")
def windsock(m, v):
    """What tells the wind on the Toe is, of course, a sock."""
    _pole(m, 6.6, 0.11, "woodPale", "crate")
    m.cylinder(0.42, 0.08, 8).tilt(z=90).at(0.2, 6.2, 0).paint("iron")
    x, y = 0.16, 6.2
    for i, colour in enumerate(("canvasRed", "paintWhite", "canvasRed", "paintWhite")):
        m.cylinder(0.42 - i * 0.02, 0.56, 7, top=0.4 - i * 0.02).tilt(z=-(82 - i * 3)).at(x, y, 0).paint(colour).use("leaves")
        x, y = x + 0.54, y + 0.05 - i * 0.02
    m.ball(0.42).at(x + 0.1, y - 0.16, 0).paint("wallYellow").use("leaves")
    m.cylinder(0.36, 0.7, 7, top=0.3).tilt(z=-160).at(x + 0.12, y - 0.1, 0).paint("canvasRed").use("leaves")
    m.ball(0.31).at(x + 0.32, y - 0.95, 0).paint("wallYellow").use("leaves")
    m.stands(0.8)


@model("touch-float-candle", "islet-candlemouth", variants=3)
def float_candle(m, v):
    """An end of candle on a cork, still burning. They come out of the mouth on the tide."""
    r, h = ((0.62, 1.3), (0.8, 0.8), (0.5, 1.9))[v]
    m.cylinder(r * 1.7, 0.34, 8, top=r * 1.6).at(0, -0.16, 0).paint("crateDark")
    m.cylinder(r, h, 8, top=r * 0.92).at(0, 0.16, 0).paint("ivoryLight")
    for a in (20, 130, 250):
        m.box(0.2, h * m.between(0.35, 0.7), 0.16).turn(a).at(math.sin(math.radians(a)) * r * 0.9, 0.2 + h * 0.3, math.cos(math.radians(a)) * r * 0.9).paint("ivoryWarm")
    m.cylinder(r * 0.7, 0.05, 8).at(0, h + 0.15, 0).paint("lampPaper").use("glow")
    m.box(0.07, 0.2, 0.07).at(0, h + 0.18, 0).paint("eye")
    m.cone(0.2, 0.62, 6).at(0, h + 0.34, 0).paint("coralOrange").use("flame")
    m.cone(0.11, 0.4, 5).at(0.02, h + 0.34, 0.1).paint("coralYellow").use("flame")
    m.light(0, h + 0.7, 0)


@model("touch-far-post", "islet-long-way-down")
def far_post(m, v):
    """A signpost with a board for everywhere. All of them say how far, and one of them points down."""
    _pole(m, 7.0, 0.15, "trunk")
    boards = ((6.3, 20, 1.7, "wallYellow"), (5.75, 150, 1.4, "canvasBlue"), (5.25, 260, 1.8, "paintWhite"), (4.7, 75, 1.3, "canvasRed"),
              (4.2, 200, 1.6, "wallPink"), (3.65, 320, 1.5, "leavesLight"))
    for y, turn, long, colour in boards:
        a = math.radians(turn)
        m.box(0.1, 0.36, long).turn(turn).at(math.sin(a) * long * 0.5, y, math.cos(a) * long * 0.5).paint(colour)
        m.box(0.1, 0.22, 0.26).turn(turn).at(math.sin(a) * (long + 0.12), y + 0.07, math.cos(a) * (long + 0.12)).paint(colour)
    m.box(0.4, 1.5, 0.1).at(0, 1.5, 0.2).paint("paintWhite")
    m.cone(0.36, 0.5, 4).tilt(x=180).at(0, 1.5, 0.2).paint("paintWhite")
    m.box(0.34, 0.44, 0.34).at(0, 7.0, 0).paint("lantern").use("lamp")
    m.pyramid(0.56, 0.36, 0.56).at(0, 7.44, 0).paint("roofDark")
    m.light(0, 7.2, 0)
    m.stands(0.8)


@model("touch-growth-pole", "islet-overnight-wood")
def growth_pole(m, v):
    """Hollis measures the wood against it. A notch and a rag for every morning, and a lamp to do it by."""
    m.box(0.8, 0.3, 0.8).paint("rockDark")
    for i in range(8):
        m.box(0.34, 1.0, 0.34).at(0, 0.2 + i, 0).paint("paintWhite" if i % 2 else "canvasRed")
    for i in range(12):
        m.box(0.3 if i % 3 else 0.55, 0.06, 0.06).at(0.2, 0.7 + i * 0.6, 0.19).paint("eye")
    for y, turn, colour in ((2.1, 30, "leavesLight"), (3.7, -40, "sunGold"), (5.4, 15, "canvasBlue"), (6.9, -20, "canvasRed")):
        m.box(0.7, 0.26, 0.04).turn(turn).at(0.5, y, 0.05).paint(colour).use("leaves")
    m.box(1.1, 0.12, 0.12).at(0.4, 8.2, 0).paint("post")
    m.box(0.36, 0.46, 0.36).at(0.86, 7.7, 0).paint("lantern").use("lamp")
    m.box(0.44, 0.07, 0.44).at(0.86, 8.14, 0).paint("brass")
    m.light(0.86, 7.9, 0)
    m.stands(0.8)


@model("touch-duck", "islet-plughole", sits="water")
def duck(m, v):
    """Something had to be floating there. It goes round, slowly, and has never gone down."""
    m.ball(1.7).scale(1.0, 0.66, 1.3).at(0, -0.7, 0).paint("coralYellow")
    m.cone(0.8, 1.2, 6).tilt(x=-58).at(0, 0.5, -1.5).paint("coralYellow")
    for side in (-1, 1):
        m.ball(0.85, 1).scale(0.4, 0.6, 1.1).at(side * 1.45, -0.1, -0.25).paint("sunGold")
        m.ball(0.17, 0).at(side * 0.62, 2.6, 1.62).paint("eye")
    m.ball(1.05).at(0, 1.35, 0.9).paint("coralYellow")
    m.box(0.9, 0.2, 0.7).at(0, 2.1, 2.0).paint("coralOrange")
    m.box(0.76, 0.14, 0.5).at(0, 1.94, 1.95).paint("mapleOrange")


@model("touch-brush-pot", "islet-brushwork-cove")
def brush_pot(m, v):
    """The pot the big work was painted from, and the brush, as tall as a mast, left standing in it."""
    m.lathe([(0.95, 0), (1.15, 0.5), (1.05, 1.3), (1.15, 1.5), (1.15, 1.62), (0.95, 1.62)], 9).paint("wallBlue")
    m.cylinder(0.96, 0.06, 9).at(0, 1.5, 0).paint("clothTeal")
    m.box(0.5, 0.9, 0.12).at(0.5, 0.75, 0.96).paint("clothTeal")
    with m.group() as brush:
        m.cylinder(0.16, 4.2, 6, top=0.24).paint("mapleOrange")
        m.cylinder(0.28, 0.8, 7, top=0.34).at(0, 4.2, 0).paint("brass")
        m.lathe([(0.34, 0), (0.5, 0.5), (0.34, 1.2), (0.05, 1.8)], 7).at(0, 5.0, 0).paint("clothTeal").use("leaves")
        m.lathe([(0.3, 0), (0.22, 0.4), (0.04, 0.72)], 7).at(0, 6.12, 0).paint("sparkAqua").use("glow")
    brush.tilt(z=-12).at(-0.3, 0.6, 0)
    m.cylinder(0.12, 3.2, 5).tilt(z=20, x=-8).at(0.3, 0.8, -0.2).paint("paintRed")
    m.stands(2.1)


@model("touch-bookmark", "islet-lending-rocks")
def bookmark(m, v):
    """One very large book, shut on its page, and the ribbon that keeps the place."""
    m.box(1.5, 0.2, 1.3).paint("rock")
    with m.group() as book:
        m.box(1.5, 3.6, 0.14).at(0, 0, -0.4).paint("dyeMain")
        m.box(1.5, 3.6, 0.14).at(0, 0, 0.4).paint("dyeMain")
        m.box(0.14, 3.6, 0.9).at(-0.74, 0, 0).paint("dyeShade")
        m.box(1.36, 3.44, 0.66).at(0.02, 0.08, 0).paint("ivoryLight")
        m.box(0.8, 0.14, 0.05).at(0.05, 2.7, 0.49).paint("sunGold")
        m.box(0.5, 0.1, 0.05).at(0.05, 2.4, 0.49).paint("sunGold")
        for i in range(3):
            m.box(0.32, 0.9, 0.05).turn((8, -10, 6)[i]).at(0.3 + i * 0.12, 3.5 + i * 0.8, 0).paint("sunGold" if i % 2 else "canvasRed").use("leaves")
        m.box(0.32, 0.5, 0.05).tilt(z=-46).at(0.7, 5.7, 0).paint("sunGold").use("leaves")
    book.tilt(z=-5).at(0, 0.18, 0)
    m.stands(1.6, 1.3)


# --- The big islands -------------------------------------------------------------------


@model("quay-red-tree", "nature")
def quay_red_tree(m, v):
    """The one red tree of Lanternquay. It leans over the pond and lets its leaves down on it."""
    m.loft([[(math.cos(a) * r, y, math.sin(a) * r) for a in (i / 6 * math.tau for i in range(6))] for r, y in ((0.75, 0), (0.42, 0.7))]).paint("post")
    _between(m, (0, 0.6, 0), (-0.6, 2.9, 0.1), 0.4, "post", 6)
    _between(m, (-0.6, 2.8, 0.1), (-2.1, 4.4, 0.4), 0.22, "post", 5)
    _between(m, (-0.6, 2.8, 0.1), (0.7, 4.6, -0.3), 0.24, "post", 5)
    crowns = ((-0.6, 5.0, 0, 1.75, "maple"), (-2.5, 4.3, 0.5, 1.25, "mapleOrange"), (1.3, 4.5, -0.2, 1.35, "canvasRed"), (-0.4, 4.4, 1.5, 1.2, "maple"),
              (-1.4, 5.9, -0.6, 1.2, "canvasRed"), (0.5, 6.0, 0.1, 1.05, "mapleOrange"), (-3.4, 3.7, 0.9, 0.75, "maple"))
    for i, (x, y, z, r, colour) in enumerate(crowns):
        m.ball(r).scale(1.1, 0.78, 1.05).turn(i * 41).at(x, y - r * 0.78, z).paint(colour).use("leaves")
    for i in range(12):
        a, r = i * 0.9, m.between(0.9, 2.6)
        m.box(0.22, 0.03, 0.17).turn(i * 53).at(math.cos(a) * r - 0.4, 0.01, math.sin(a) * r).paint(("maple", "mapleOrange", "mapleGold")[i % 3])
    m.stands(1.1)


@model("quay-red-leaves", "nature", variants=2, sits="water")
def quay_red_leaves(m, v):
    """What the red tree has let fall on the pond."""
    for i in range((9, 6)[v]):
        a, r = i * 2.4, 0.25 + i * 0.13
        m.box(0.26, 0.045, 0.18).turn(i * 67 + v * 30).at(math.cos(a) * r, -0.005, math.sin(a) * r).paint(("maple", "mapleOrange", "canvasRed", "mapleGold")[(i + v) % 4])


@model("fen-steeple", "islet-mistmere-fen", sits="water")
def fen_steeple(m, v):
    """
    A church that the fen has swallowed up to its bells. The steeple stands
    out of the water, leaning, and somebody still lights the clock.
    """
    with m.group() as tower:
        m.box(3.4, 9.6, 3.4).at(0, -3, 0).paint("fenStone")
        for x in (-1.6, 1.6):
            for z in (-1.6, 1.6):
                m.box(0.7, 9.0, 0.7).at(x, -3, z).paint("fenStoneWet")
        for y, wide in ((0.3, 3.8), (3.6, 3.8), (6.5, 4.0)):
            m.box(wide, 0.34, wide).at(0, y, 0).paint("fenStoneTop")
        for side in range(4):
            a = side * 90
            s, c = math.sin(math.radians(a)), math.cos(math.radians(a))
            # Tall slits below, and a lit face over them on the two sides that show.
            m.box(0.6, 1.9, 0.12).turn(a).at(s * 1.72, 1.3, c * 1.72).paint("peat")
            if side > 1:
                continue  # Nobody sees the clock from behind.
            m.cylinder(0.95, 0.16, 10).tilt(x=90).turn(a).at(s * 1.7, 5.2, c * 1.7).paint("lampPaper").use("lamp")
            m.box(0.12, 0.62, 0.06).turn(a).at(s * 1.9, 5.2, c * 1.9).paint("eye")
            m.box(0.5, 0.12, 0.06).turn(a).at(s * 1.9 + c * 0.2, 5.16, c * 1.9 - s * 0.2).paint("eye")
        # The belfry, open on all sides, and what is left of the bell.
        for x in (-1.35, 1.35):
            for z in (-1.35, 1.35):
                m.box(0.5, 2.3, 0.5).at(x, 6.8, z).paint("fenStone")
        m.lathe([(0.8, 0), (0.62, 0.3), (0.45, 0.9), (0.12, 1.1)], 8).at(0, 7.6, 0).paint("bronzeDark")
        m.box(3.7, 0.3, 3.7).at(0, 9.0, 0).paint("fenStoneTop")
        m.pyramid(3.5, 6.6, 3.5).at(0, 9.3, 0).paint("clothNavy")
        m.pyramid(2.3, 4.4, 2.3).at(0.02, 11.55, 0.02).paint("inkIndigo")
        m.box(0.12, 1.5, 0.12).at(0, 15.7, 0).paint("iron")
        # Its vane is a fish.
        m.ball(0.42, 0).scale(1.6, 0.7, 0.35).at(0, 16.9, 0).paint("bronze")
        m.box(0.36, 0.6, 0.1).at(-0.75, 16.9, 0).paint("bronze")
        for x, y, z, w in ((-1.5, 0.6, 1.76, 1.3), (1.0, 3.9, 1.8, 0.9), (1.8, 0.6, -0.6, 0.7)):
            m.box(w, 0.7, 0.2).at(x, y - 0.4, z).paint("fenMoss")
    tower.tilt(x=5, z=-7)
    # The ridge of the drowned roof behind it.
    m.prism(2.6, 1.3, 5.4).tilt(x=-5).at(-0.8, -0.8, -4.0).paint("clothNavy")
    m.box(0.3, 0.2, 4.6).tilt(x=-5).at(-0.8, 0.42, -4.0).paint("fenStoneTop")
    m.light(0, 5.2, 2.2)
    m.stands(4.4, 4.4)


@model("reach-beacon", "islet-frostspire-reach")
def reach_beacon(m, v):
    """
    A tall pole at the head of a stretch of the way, with the largest lamp
    that will stay up and a red tail under it: what one climbs towards.
    """
    m.lathe([(0.7, 0), (0.5, 0.3), (0.2, 0.55)], 7).paint("snow")
    for a in (0, 120, 240):
        x, z = math.sin(math.radians(a)) * 0.6, math.cos(math.radians(a)) * 0.6
        _between(m, (x, 0, z), (0, 1.7, 0), 0.07, "boneOldShade", 4)
    m.cylinder(0.12, 4.6, 6, top=0.08).paint("boneOld")
    m.box(0.8, 0.1, 0.8).at(0, 4.5, 0).paint("iron")
    m.cylinder(0.3, 0.7, 6, top=0.36).at(0, 4.6, 0).paint("coralOrange").use("lamp")
    m.cone(0.2, 0.5, 5).at(0, 4.72, 0).paint("coralYellow").use("flame")
    m.lathe([(0.55, 0), (0.36, 0.22), (0.06, 0.5)], 6).at(0, 5.3, 0).paint("iron")
    m.lathe([(0.5, 0), (0.3, 0.16), (0.02, 0.24)], 6).at(0, 5.5, 0).paint("snow")
    for i in range(3):
        m.box(0.5, 0.3 - i * 0.05, 0.04).turn((6, -8, 5)[i]).at(0.3 + i * 0.44, 3.9 - i * 0.05, 0).paint("feltRed").use("leaves")
    m.light(0, 5.0, 0)
    m.stands(0.8)
