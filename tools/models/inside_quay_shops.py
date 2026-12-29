"""
The two shops of Lanternquay that one walks into (task 5.131): the Last Peg,
the clothes shop, crammed from the floor to the ceiling, with a fitting room
behind its curtain that the house has no room for; and the showroom of the tackle shop, where rods stand on
racks and hang on every wall.

Outlines are in packages/content/src/insides/quayShops.json, and what stands
where in quayShops.ts beside it. The rods, bobbers and baits for sale are no
part of these: the page stands them on what is here (`wares.ts`).
"""

import math

from insides import Room, THICK, boards, model, studs
from quay_districts import HATS, _hat, _small_hat

GROUP = "inside-quay-shops"
FILE = "quayShops.json"

CLOTH = ("coralPink", "clothTeal", "clothMustard", "clothNavy", "canvas", "clothPurple", "coralRed", "clothGreen", "wallBlue", "canvasRed")


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The shells ----------------------------------------------------------------------


def papered(paper, stripe, foot, cap):
    """Striped paper over a panelled foot."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(paper)
        count = max(2, round(long / 0.55))
        for i in range(count):
            if i % 2:
                m.box(long / count, high - 1.0, 0.03).at(-long / 2 + (i + 0.5) * long / count, 0.95, 0.015).paint(stripe)
        m.box(long, 0.92, 0.07).at(0, 0, 0.035).paint(foot)
        m.box(long, 0.08, 0.12).at(0, 0.92, 0.06).paint(cap)
        m.box(long, 0.14, 0.12).at(0, high - 0.16, 0.06).paint(cap)
        m.box(wide, 0.1, THICK + 0.08).at(0, high, -THICK / 2).paint(cap)

    return face


peg = Room(FILE, "last-peg", GROUP)
peg.floor(boards(("plank", "crateDark", "plank", "barrel"), wide=0.4), stub="clothPurple", under="post")
peg.walls(papered("wallPink", "blossomLight", "clothPurple", "sunGold"))

fitting = Room(FILE, "fitting-room", GROUP)
fitting.floor(boards(("plankDark", "barrel", "plankDark"), wide=0.36, along="z"), stub="coralDark", under="post")
fitting.walls(papered("coralDark", "clothPurple", "door", "sunGold"))

showroom = Room(FILE, "rod-showroom", GROUP)
showroom.floor(boards(("crate", "woodPale", "crateDark", "crate"), wide=0.5), stub="plankDark", under="post")
showroom.walls(studs("wall", "plankDark", "door", every=2.2))


# --- The Last Peg --------------------------------------------------------------------


def _garment(m, i, long=0.8):
    """One thing on a hanger, side on: seen from the front it is as thick as a coat is."""
    colour = CLOTH[(i * 7) % len(CLOTH)]
    trim = CLOTH[(i * 7 + 4) % len(CLOTH)]
    m.box(0.12, long, 0.42).at(0, -long, 0).paint(colour)
    m.box(0.13, 0.09, 0.5).at(0, -0.12, 0).paint(colour)
    if i % 3 == 0:
        m.box(0.135, 0.08, 0.43).at(0, -long + 0.06, 0).paint(trim)
    elif i % 3 == 1:
        m.box(0.135, 0.14, 0.2).at(0, -0.34, 0.12).paint(trim)
    m.box(0.03, 0.1, 0.03).at(0, -0.03, 0).paint("iron")


def _shirt(m, colour, trim, wide=0.62, high=0.66):
    """One thing pinned up flat, as it would be worn: it says from afar what is sold here."""
    m.box(wide * 0.62, high, 0.1).at(0, 0, 0).paint(colour)
    for side in (-1, 1):
        m.box(0.17, high * 0.62, 0.1).tilt(z=side * 24).at(side * wide * 0.37, high * 0.36, 0).paint(colour)
    m.box(wide * 0.64, 0.09, 0.11).at(0, 0.02, 0).paint(trim)
    m.box(0.09, high - 0.06, 0.11).at(0, 0.02, 0).paint(trim)


@here("peg-rails", sits="wall")
def peg_rails(m, v):
    """Two rails of coats one over the other, and over those a shelf of boxes: the whole of a wall, 3.6 m wide."""
    for x in (-1.75, 1.75):
        m.box(0.1, 3.4, 0.1).at(x, 0, 0.56).paint("sunGold")
        m.box(0.08, 0.08, 0.56).at(x, 3.3, 0.28).paint("sunGold")
    for row, top in enumerate((1.45, 2.9)):
        m.box(3.6, 0.07, 0.07).at(0, top, 0.36).paint("sunGold")
        for i in range(17):
            with m.group() as one:
                _garment(m, i + row * 5, 0.78 + 0.16 * ((i * 5 + row) % 3) - (0.1 if row else 0))
            one.tilt(z=(-3, 2, 0, 4)[i % 4]).at(-1.6 + i * 0.2, top, 0.36)
    m.box(3.6, 0.08, 0.62).at(0, 3.36, 0.31).paint("plankDark")
    for i, wide in enumerate((0.6, 0.44, 0.7, 0.5, 0.56)):
        x = -1.4 + i * 0.7
        m.cylinder(wide / 2, 0.36, 9).at(x, 3.44, 0.32).paint(CLOTH[i * 3 % 10])
        m.cylinder(wide / 2 + 0.03, 0.1, 9).at(x, 3.8, 0.32).paint(CLOTH[(i * 3 + 5) % 10])


@here("peg-hats", sits="wall")
def peg_hats(m, v):
    """Hats up to the ceiling, 3.6 m wide, and the ladder that nobody has ever put away."""
    m.box(3.7, 4.0, 0.06).at(0, 0.1, 0.03).paint("plankDark")
    for row in range(6):
        y = 0.55 + row * 0.62
        m.box(3.7, 0.06, 0.42).at(0, y, 0.21).paint("woodPale")
        for i in range(7):
            k = row * 7 + i
            with m.group() as hat:
                (_small_hat if (i + row) % 3 else _hat)(m, k % 4, HATS[(k * 3) % len(HATS)], HATS[(k * 3 + 4) % len(HATS)])
            hat.scale(0.86).at(-1.56 + i * 0.52, y + 0.05, 0.25)
    for i in range(4):
        m.box(0.5, 0.26, 0.34).at(-1.4 + i * 0.95, 0.12, 0.24).paint(CLOTH[(i * 3 + 1) % 10])
        m.box(0.52, 0.07, 0.36).at(-1.4 + i * 0.95, 0.36, 0.24).paint(CLOTH[(i * 3 + 4) % 10])
    with m.group() as ladder:
        for x in (-0.24, 0.24):
            m.box(0.07, 3.6, 0.07).at(x, 0, 0).paint("sunGold")
        for i in range(8):
            m.box(0.5, 0.06, 0.06).at(0, 0.35 + i * 0.42, 0).paint("sunGold")
    ladder.tilt(x=-9).at(1.35, 0, 1.0)


@here("peg-shelves", sits="wall")
def peg_shelves(m, v):
    """Boots below, folded things above, and shirts pinned up over all of it: 3.4 m wide."""
    m.box(3.4, 2.2, 0.06).at(0, 0, 0.03).paint("door")
    for x in (-1.68, -0.56, 0.56, 1.68):
        m.box(0.07, 2.2, 0.46).at(x, 0, 0.23).paint("plankDark")
    for row in range(4):
        y = 0.06 + row * 0.54
        m.box(3.4, 0.06, 0.46).at(0, y, 0.23).paint("woodPale")
        for bay in range(3):
            x = -1.12 + bay * 1.12
            if row == 0:
                for k in range(3):
                    colour = ("trunk", "canvasRed", "clothTeal", "hairDark", "crateDark")[(bay * 3 + k) % 5]
                    for side in (-0.06, 0.06):
                        m.box(0.1, 0.3, 0.13).at(x - 0.34 + k * 0.34 + side, y + 0.06, 0.22).paint(colour)
                        m.box(0.1, 0.1, 0.27).at(x - 0.34 + k * 0.34 + side, y + 0.06, 0.29).paint(colour)
            else:
                for k in range(2):
                    for n in range(3):
                        c = CLOTH[(row * 4 + bay * 3 + k * 5 + n * 3) % 10]
                        m.box(0.42 - 0.03 * n, 0.12, 0.32).at(x - 0.25 + k * 0.5, y + 0.06 + n * 0.125, 0.25).paint(c)
    m.box(3.4, 0.08, 0.5).at(0, 2.2, 0.25).paint("plankDark")
    for i in range(4):
        with m.group() as one:
            _shirt(m, CLOTH[(i * 3 + 2) % 10], CLOTH[(i * 3 + 7) % 10], 0.76, 0.78)
        one.tilt(z=(-4, 3, -2, 5)[i]).at(-1.26 + i * 0.84, 2.62 + 0.18 * (i % 2), 0.09)


@here("peg-counter")
def peg_counter(m, v):
    """What she cuts on: 1.7 m wide, with a bolt half unrolled, shears, a cushion of pins and the till."""
    m.box(1.7, 0.84, 0.62).paint("clothPurple")
    for x in (-0.55, 0, 0.55):
        m.box(0.44, 0.56, 0.05).at(x, 0.14, 0.31).paint("coralDark")
    m.box(1.84, 0.09, 0.76).at(0, 0.84, 0).paint("woodPale")
    m.box(0.62, 0.02, 0.78).at(-0.42, 0.93, 0.01).paint("clothTeal")
    m.box(0.62, 0.42, 0.02).at(-0.42, 0.5, 0.39).paint("clothTeal")
    m.cylinder(0.11, 0.62, 8).tilt(z=90).at(-0.11, 1.02, -0.2).paint("clothTeal")
    m.box(0.34, 0.24, 0.3).at(0.58, 0.93, -0.08).paint("brass")
    m.box(0.3, 0.16, 0.12).at(0.58, 1.17, -0.14).paint("sunGold")
    m.ball(0.1).scale(1.2, 0.8, 1.2).at(0.22, 0.92, 0.12).paint("coralRed")
    for i in range(3):
        m.box(0.02, 0.1, 0.02).at(0.17 + i * 0.05, 1.02, 0.12).paint("paintWhite")


@here("dress-form", 4)
def dress_form(m, v):
    """Somebody with no head, in the best of the shop."""
    m.cylinder(0.24, 0.06, 8).paint("post")
    m.cylinder(0.045, 0.78, 6).paint("post")
    if v == 0:
        # An oilskin and its hat.
        m.lathe([(0.36, 0.56), (0.27, 0.95), (0.27, 1.3), (0.12, 1.42)], 8).paint("sunGold")
        for x in (-0.3, 0.3):
            m.box(0.13, 0.6, 0.15).tilt(z=6 if x < 0 else -6).at(x, 0.72, 0).paint("sunGold")
        for y in (0.76, 0.96, 1.16):
            m.box(0.07, 0.06, 0.04).at(0, y, 0.29).paint("iron")
        with m.group() as hat:
            _hat(m, 0, "sunGold", "clothNavy")
    elif v == 1:
        # A long coat with a sash.
        m.lathe([(0.42, 0.24), (0.27, 0.92), (0.29, 1.28), (0.12, 1.42)], 9).paint("clothNavy")
        m.lathe([(0.29, 0.88), (0.29, 1.0)], 9).paint("canvasRed")
        for x in (-0.31, 0.31):
            m.box(0.13, 0.62, 0.15).tilt(z=6 if x < 0 else -6).at(x, 0.7, 0).paint("clothNavy")
            m.box(0.16, 0.12, 0.18).at(x * 1.1, 0.7, 0).paint("sunGold")
        with m.group() as hat:
            _hat(m, 1, "clothNavy", "sunGold")
    elif v == 2:
        # Stripes and a skirt.
        m.lathe([(0.46, 0.34), (0.26, 0.9)], 10).paint("coralRed")
        m.lathe([(0.47, 0.34), (0.45, 0.42)], 10).paint("paintWhite")
        for i in range(5):
            m.cylinder(0.255, 0.1, 9).at(0, 0.9 + i * 0.1, 0).paint(("paintWhite", "clothTeal")[i % 2])
        m.cone(0.2, 0.1, 9).at(0, 1.4, 0).paint("paintWhite")
        with m.group() as hat:
            _small_hat(m, 2, "coralRed", "paintWhite")
    else:
        # A knitted jumper, a fish on the front of it.
        m.lathe([(0.28, 0.66), (0.3, 0.95), (0.28, 1.28), (0.14, 1.42)], 9).paint("clothMustard")
        for x in (-0.32, 0.32):
            m.box(0.15, 0.56, 0.17).tilt(z=8 if x < 0 else -8).at(x, 0.76, 0).paint("clothMustard")
        m.ball(0.1).scale(1.5, 0.8, 0.5).at(-0.02, 0.96, 0.29).paint("wallBlue")
        m.box(0.08, 0.14, 0.05).at(0.15, 0.97, 0.29).paint("wallBlue")
        with m.group() as hat:
            _small_hat(m, 3, "clothTeal", "canvas")
    m.cylinder(0.08, 0.12, 6).at(0, 1.4, 0).paint("woodPale")
    hat.tilt(z=-7).at(0, 1.56, 0)


@here("peg-round")
def peg_round(m, v):
    """A round rail so full that it turns only one way."""
    m.cylinder(0.34, 0.07, 8).paint("iron")
    m.cylinder(0.05, 1.42, 6).paint("iron")
    for i in range(12):
        a = i * math.tau / 12
        with m.group() as one:
            _garment(m, i * 3 + 1, 0.76 + 0.12 * (i % 3))
        one.turn(math.degrees(a)).at(math.cos(a) * 0.42, 1.36, -math.sin(a) * 0.42)
    m.cylinder(0.46, 0.05, 12).at(0, 1.36, 0).paint("sunGold")
    with m.group() as hat:
        _hat(m, 2, "canvas", "coralRed")
    hat.at(0, 1.42, 0)


@here("hat-boxes", 3)
def hat_boxes(m, v):
    """Boxes, a little more of them than stand up well."""
    lean = ((0, 0, 0), (0.05, 0, 0.02), (-0.04, 0, 0.05), (0.07, 0, -0.02), (0, 0, 0))
    count = (3, 5, 4)[v]
    y = 0.0
    for i in range(count):
        wide, high = 0.36 - i * 0.035, 0.3 - i * 0.02
        colour, lid = CLOTH[(i * 3 + v * 4) % 10], CLOTH[(i * 3 + v * 4 + 5) % 10]
        x, _, z = lean[i]
        if v == 2 and i % 2:
            m.box(wide * 1.7, high, wide * 1.7).turn(20 * i).at(x, y, z).paint(colour)
            m.box(wide * 1.8, 0.08, wide * 1.8).turn(20 * i).at(x, y + high - 0.06, z).paint(lid)
        else:
            m.cylinder(wide, high, 10).at(x, y, z).paint(colour)
            m.cylinder(wide + 0.03, 0.09, 10).at(x, y + high - 0.07, z).paint(lid)
        y += high + 0.02


@here("curtain-way", sits="wall")
def curtain_way(m, v):
    """The way behind: a brass rail with rings, and two red curtains with the dark between them. 1.7 m wide."""
    m.box(1.5, 2.5, 0.05).at(0, 0, 0.03).paint("coralDark")
    m.box(1.9, 0.09, 0.09).at(0, 2.56, 0.2).paint("sunGold")
    for x in (-0.96, 0.96):
        m.ball(0.1).at(x, 2.5, 0.2).paint("sunGold")
    for side in (-1, 1):
        for i in range(4):
            x = side * (0.8 - i * 0.15)
            m.box(0.17, 2.44 - 0.03 * i, 0.12 + 0.06 * (i % 2)).tilt(z=side * i * 1.6).at(x, 0.08 + 0.02 * i, 0.17).paint(
                ("canvasRed", "coralRed")[i % 2]
            )
        m.box(0.66, 0.1, 0.24).at(side * 0.6, 1.02, 0.18).paint("sunGold")
    m.box(1.86, 0.3, 0.2).at(0, 2.62, 0.14).paint("canvasRed")
    for i in range(7):
        m.box(0.16, 0.16, 0.22).at(-0.78 + i * 0.26, 2.52, 0.14).paint("sunGold")


@here("peg-lamp", sits="wall")
def peg_lamp(m, v):
    """A lamp on a bracket, in a shade that was a hat."""
    m.box(0.12, 0.3, 0.05).at(0, 0, 0.03).paint("sunGold")
    m.box(0.05, 0.05, 0.34).at(0, 0.22, 0.18).paint("sunGold")
    m.ball(0.12).at(0, 0.02, 0.36).paint("lantern").use("flame")
    m.cylinder(0.27, 0.05, 9).at(0, 0.18, 0.36).paint("coralPink")
    m.cylinder(0.18, 0.18, 9, top=0.14).at(0, 0.22, 0.36).paint("coralPink")
    m.light(0, 0.1, 0.5)


@here("peg-rug")
def peg_rug(m, v):
    m.cylinder(0.95, 0.03, 14).paint("clothPurple")
    m.cylinder(0.78, 0.04, 14).paint("wallPink")
    m.cylinder(0.5, 0.05, 12).paint("coralRed")


# --- The fitting room ----------------------------------------------------------------


@here("great-glass", sits="wall")
def great_glass(m, v):
    """The looking glass, in three leaves, as high as the wall lets it be: one sees one's own back in it."""
    for x, turn, wide in ((0, 0, 1.36), (-1.02, 26, 0.72), (1.02, -26, 0.72)):
        with m.group() as leaf:
            m.box(wide + 0.16, 2.84, 0.1).at(0, 0.1, 0).paint("sunGold")
            m.box(wide, 2.6, 0.04).at(0, 0.22, 0.055).paint("wallBlue")
            m.box(wide * 0.16, 2.6, 0.02).at(-wide * 0.2, 0.22, 0.085).paint("iceSheet")
            m.box(wide * 0.06, 2.6, 0.02).at(-wide * 0.02, 0.22, 0.085).paint("iceSheet")
        leaf.turn(turn).at(x, 0, 0.08 if turn == 0 else 0.24)
    m.cylinder(0.4, 0.12, 12).tilt(x=90).at(0, 2.98, 0.1).paint("sunGold")
    m.cylinder(0.26, 0.14, 10).tilt(x=90).at(0, 2.98, 0.11).paint("coralRed")
    for x in (-1.52, 1.52):
        m.box(0.06, 0.5, 0.06).at(x, 1.6, 0.4).paint("sunGold")
        m.ball(0.14).at(x, 2.06, 0.4).paint("lantern").use("flame")
        m.light(x, 2.1, 0.48)


@here("fitting-step")
def fitting_step(m, v):
    """The round step before the glass, that one is pinned up on: low enough to walk over."""
    m.cylinder(0.92, 0.05, 14).paint("sunGold")
    m.cylinder(0.84, 0.07, 14).paint("canvasRed")


@here("fitting-runner")
def fitting_runner(m, v):
    """The carpet from the curtain to the glass. It is a long walk, and one is meant to notice."""
    m.box(2.3, 0.02, 7.0).paint("sunGold")
    m.box(2.06, 0.03, 6.8).paint("coralDark")
    for i in range(6):
        m.box(0.5, 0.01, 0.5).turn(45).at(0, 0.03, -2.75 + i * 1.1).paint("sunGold")
        m.box(0.3, 0.015, 0.3).turn(45).at(0, 0.03, -2.75 + i * 1.1).paint("clothPurple")


@here("fitting-hooks", sits="wall")
def fitting_hooks(m, v):
    """What the last three people tried on and did not take."""
    m.box(1.9, 0.14, 0.06).at(0, 1.9, 0.03).paint("sunGold")
    for i in range(5):
        m.box(0.05, 0.06, 0.16).at(-0.76 + i * 0.38, 1.92, 0.12).paint("iron")
    for i, long in ((0, 0.9), (1, 0.6), (3, 1.1), (4, 0.75)):
        c = CLOTH[(i * 4 + 1) % 10]
        m.box(0.3, long, 0.14).at(-0.76 + i * 0.38, 1.94 - long, 0.14).paint(c)
        m.box(0.32, 0.08, 0.15).at(-0.76 + i * 0.38, 1.98 - long, 0.14).paint(CLOTH[(i * 4 + 6) % 10])


@here("fitting-pouf")
def fitting_pouf(m, v):
    m.lathe([(0.3, 0.06), (0.38, 0.2), (0.36, 0.42), (0.2, 0.48)], 10).paint("clothPurple")
    m.cylinder(0.385, 0.05, 10).at(0, 0.24, 0).paint("sunGold")
    m.box(0.4, 0.07, 0.3).turn(20).at(0.02, 0.47, 0).paint("canvas")
    for x in (-0.22, 0.2):
        m.box(0.05, 0.1, 0.05).at(x, 0, 0.18).paint("post")


# --- The showroom ---------------------------------------------------------------------


@here("shop-desk")
def shop_desk(m, v):
    """The counter of the tackle shop, 2.8 m: a glass top with floats under it, reels, a till and a bell."""
    m.box(2.8, 0.7, 0.72).paint("plankDark")
    for i in range(4):
        m.box(0.6, 0.48, 0.05).at(-1.02 + i * 0.68, 0.12, 0.36).paint("plank")
        m.ball(0.05).at(-1.02 + i * 0.68, 0.33, 0.4).paint("brass")
    m.box(2.92, 0.2, 0.82).at(0, 0.7, 0).paint("wallBlue")
    for i in range(9):
        m.box(0.1, 0.13, 0.06).at(-1.2 + i * 0.3, 0.73, 0.4).paint(("canvasRed", "paintWhite", "sunGold")[i % 3])
    m.box(2.96, 0.06, 0.86).at(0, 0.9, 0).paint("woodPale")
    m.box(0.4, 0.28, 0.34).at(1.02, 0.96, -0.1).paint("brass")
    m.box(0.34, 0.18, 0.12).at(1.02, 1.24, -0.18).paint("sunGold")
    for x in (-1.05, -0.62):
        m.cylinder(0.15, 0.12, 10).tilt(x=90).at(x, 1.12, 0).paint("iron")
        m.cylinder(0.1, 0.14, 8).tilt(x=90).at(x, 1.12, 0.01).paint("sunGold")
        m.box(0.12, 0.05, 0.12).at(x, 0.96, 0).paint("post")
    m.lathe([(0.1, 0.96), (0.09, 1.02), (0.0, 1.08)], 8).at(0.3, 0, 0.2).paint("sunGold")


@here("shop-rod-rack", sits="wall")
def rod_rack(m, v):
    """What rods stand in along a wall, 3.4 m: a foot with cups, a rail to lean on, and a lamp's worth of brass."""
    m.box(3.4, 0.16, 0.6).at(0, 0, 0.3).paint("plankDark")
    m.box(3.4, 0.05, 0.5).at(0, 0.16, 0.3).paint("clothTeal")
    m.box(3.4, 2.5, 0.05).at(0, 0.3, 0.03).paint("clothTeal")
    m.box(3.5, 0.12, 0.12).at(0, 2.8, 0.06).paint("plankDark")
    for y in (1.3,):
        m.box(3.4, 0.08, 0.1).at(0, y, 0.12).paint("brass")
    for i in range(3):
        m.cylinder(0.13, 0.08, 8).at(-1.1 + i * 1.1, 0.2, 0.34).paint("brass")
        m.box(0.5, 0.18, 0.05).at(-1.1 + i * 1.1, 0.0, 0.62).paint("woodPale")
    for x in (-1.7, 1.7):
        m.box(0.12, 2.9, 0.16).at(x, 0, 0.08).paint("plankDark")


@here("rod-plinth")
def rod_plinth(m, v):
    """A round step in the middle of the floor, for a rod that is sold here: one walks all the way round it."""
    m.cylinder(0.72, 0.14, 12).paint("plankDark")
    m.cylinder(0.62, 0.3, 12).paint("clothTeal")
    m.cylinder(0.66, 0.06, 12).at(0, 0.28, 0).paint("brass")
    m.cylinder(0.16, 0.12, 8).at(0, 0.3, 0).paint("brass")
    m.box(0.5, 0.26, 0.05).tilt(x=-20).at(0, 0.06, 0.72).paint("woodPale")


@here("float-case")
def float_case(m, v):
    """A low glass case, 2.2 m long, with a bright lid at 0.8 for floats to stand on, and hooks and spoons in it."""
    m.box(2.2, 0.4, 0.7).paint("plankDark")
    m.box(2.1, 0.34, 0.62).at(0, 0.4, 0).paint("wallBlue")
    for i in range(8):
        m.box(0.12, 0.16, 0.04).at(-0.88 + i * 0.25, 0.48, 0.31).paint(("fishSilver", "sunGold", "coralRed", "fishSilver")[i % 4])
    for x in (-1.06, 1.06):
        for z in (-0.32, 0.32):
            m.box(0.08, 0.42, 0.08).at(x, 0.38, z).paint("brass")
    m.box(2.26, 0.06, 0.76).at(0, 0.74, 0).paint("woodPale")


@here("bag-pegs", sits="wall")
def bag_pegs(m, v):
    """Creels and bags by size, on pegs, and nets over them: 2.6 m wide."""
    m.box(2.6, 0.14, 0.07).at(0, 1.72, 0.035).paint("plankDark")
    for i, (size, colour) in enumerate(((0.36, "rope"), (0.44, "crate"), (0.52, "canvasBlue"), (0.6, "clothGreen"))):
        x = -1.0 + i * 0.66
        m.box(0.05, 0.05, 0.18).at(x, 1.76, 0.12).paint("iron")
        m.box(size * 0.7, 0.24, 0.04).at(x, 1.56, 0.12).paint("trunk")
        m.box(size, size * 0.9, 0.24).at(x, 1.6 - size * 0.9, 0.14).paint(colour)
        m.box(size + 0.03, size * 0.34, 0.27).at(x, 1.6 - size * 0.34, 0.14).paint("trunk")
        m.box(0.08, 0.1, 0.05).at(x, 1.52 - size * 0.34, 0.28).paint("brass")
    for x, turn in ((-0.6, 24), (0.62, -20)):
        with m.group() as net:
            m.box(0.06, 1.1, 0.06).at(0, -0.2, 0).paint("woodPale")
            m.cylinder(0.34, 0.05, 10).tilt(x=90).at(0, 1.2, 0).paint("rope")
            m.cylinder(0.27, 0.07, 10).tilt(x=90).at(0, 1.2, 0).paint("net")
        net.tilt(z=turn).at(x, 2.2, 0.08)


@here("proud-fish", sits="wall")
def proud_fish(m, v):
    """The one that did not get away, on its board, over the counter."""
    m.box(2.3, 0.9, 0.08).at(0, 0, 0.04).paint("door")
    m.box(2.1, 0.72, 0.1).at(0, 0.09, 0.05).paint("plank")
    m.ball(0.42, 2).scale(1.75, 0.62, 0.42).at(-0.1, 0.2, 0.18).paint("fishBlue")
    m.ball(0.36, 2).scale(1.8, 0.42, 0.42).at(-0.1, 0.15, 0.22).paint("fishSilver")
    m.prism(0.52, 0.42, 0.1).tilt(z=90).at(0.98, 0.45, 0.16).paint("fishBlue")
    m.prism(0.5, 0.22, 0.08).at(-0.1, 0.66, 0.16).paint("clothNavy")
    m.box(0.1, 0.1, 0.05).at(-0.6, 0.48, 0.33).paint("sunGold")
    m.box(0.05, 0.05, 0.04).at(-0.6, 0.5, 0.36).paint("eye")
    m.box(0.6, 0.12, 0.03).at(0, 0.04, 0.1).paint("brass")


@here("shop-lamp", sits="wall")
def shop_lamp(m, v):
    """A ship's lamp on an iron arm."""
    m.box(0.1, 0.44, 0.06).at(0, 0.08, 0.03).paint("iron")
    m.box(0.05, 0.05, 0.5).at(0, 0.44, 0.25).paint("iron")
    m.pyramid(0.3, 0.14, 0.3).at(0, 0.3, 0.46).paint("iron")
    m.box(0.2, 0.26, 0.2).at(0, 0.04, 0.46).paint("lantern").use("flame")
    m.box(0.26, 0.05, 0.26).at(0, 0, 0.46).paint("iron")
    m.light(0, 0.16, 0.6)


@here("line-reels", sits="wall")
def line_reels(m, v):
    """Line by the metre: nine great spools on their pins, 1.8 m wide."""
    m.box(1.8, 1.8, 0.07).at(0, 0, 0.035).paint("plankDark")
    for i in range(9):
        x, y = -0.58 + (i % 3) * 0.58, 0.32 + (i // 3) * 0.58
        colour = ("canvasRed", "sunGold", "clothTeal", "paintWhite", "coralPink", "clothNavy", "poolMint", "crate", "clothPurple")[i]
        m.cylinder(0.24, 0.06, 10).tilt(x=90).at(x, y, 0.1).paint("woodPale")
        m.cylinder(0.19, 0.2, 10).tilt(x=90).at(x, y, 0.2).paint(colour)
        m.cylinder(0.24, 0.05, 10).tilt(x=90).at(x, y, 0.32).paint("woodPale")
        m.cylinder(0.06, 0.07, 6).tilt(x=90).at(x, y, 0.35).paint("brass")


@here("shop-rug")
def shop_rug(m, v):
    m.box(4.6, 0.03, 2.2).paint("clothNavy")
    m.box(4.3, 0.04, 1.9).paint("wallBlue")
    m.box(4.0, 0.05, 1.6).paint("clothNavy")


@here("shop-mat")
def shop_mat(m, v):
    """Before a door: one wipes one's feet and is sold something."""
    m.box(1.3, 0.03, 0.7).paint("trunk")
    m.box(1.14, 0.02, 0.54).at(0, 0.03, 0).paint("clothMustard")
    m.box(0.9, 0.01, 0.12).at(0, 0.05, 0).paint("trunk")
