"""
What task 5.8 added to Lanternquay: the lighthouse from the keeper's room to the
lamp, with the harbour drawn small below it; the warehouse full of lost
property; the old harbour under the market lane; and out of doors the old lamps,
the lamplighter's barrow, the low door and the gratings.

Outlines are in packages/content/src/insides/quayInsides.json, and what stands
where in quayInsides.ts beside it and in maps/quayThings.ts.
"""

import json
import math
import os

from insides import DATA, Room, THICK, boards, model, plain, studs, tiles

GROUP = "inside-quay"
LOW = "inside-low-harbour"
FILE = "quayInsides.json"


def here(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


def below(name, variants=1, sits="ground"):
    return model(name, LOW, variants=variants, sits=sits)


def outside(name, variants=1, sits="ground"):
    return model(name, "props", variants=variants, sits=sits)


def lantern(m, x, y, z, lit=True, size=1.0, glass="lantern", frame="iron", turn=0):
    """A small square lantern, its foot at the spot given."""
    with m.group() as one:
        m.box(0.24, 0.04, 0.24).paint(frame)
        pane = m.box(0.18, 0.24, 0.18).at(0, 0.04, 0).paint(glass if lit else "ghostCloth")
        if lit:
            pane.use("flame")
        m.pyramid(0.28, 0.14, 0.28).at(0, 0.28, 0).paint(frame)
    one.scale(size).turn(turn).at(x, y, z)


# --- The shells ----------------------------------------------------------------------

keepers = Room(FILE, "keepers-room", GROUP)
keepers.floor(boards(("woodPale", "crate", "ivoryDark", "woodPale"), wide=0.42), stub="paintWhite", under="post")
keepers.walls(plain("paintWhite", "wallBlue", "ivoryLight", foot_high=1.05))

clock = Room(FILE, "clock-room", GROUP)
clock.floor(boards(("plankDark", "post", "plankDark"), wide=0.4, along="z"), stub="ghostCloth", under="post")


def dark_stone(m, long, high, edge):
    """Courses of dark stone, a few of them paler."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("belowRock")
    rows = max(1, round(high / 0.62))
    for j in range(rows):
        count = max(1, round(long / 1.05))
        each = long / count
        for i in range(count + (j % 2)):
            x = -long / 2 + (i + (0.0 if j % 2 else 0.5)) * each
            half = min(each - 0.07, 2 * (long / 2 - abs(x)) + each * 0.0) if j % 2 and i in (0, count) else each - 0.07
            if half < 0.2:
                x, half = math.copysign(long / 2 - each / 4, x), each / 2 - 0.07
            tone = ("inkIndigo", "ghostCloth", "clothNavy", "inkIndigo", "coralDark")[(i * 3 + j * 5 + edge.way) % 5]
            m.box(half, high / rows - 0.07, 0.05).at(x, j * high / rows + 0.035, 0.025).paint(tone)
    m.box(wide, 0.12, THICK + 0.08).at(0, high, -THICK / 2).paint("ghostWall")


clock.walls(dark_stone)

top = Room(FILE, "lamp-room", GROUP)
top.floor(tiles(("paintWhite", "ivoryLight", "wallBlue", "ivoryLight"), 0.9), stub="ivoryLight", under="iron")

store = Room(FILE, "lost-property", GROUP)
store.floor(boards(("plankDark", "barrel", "plankDark", "door"), wide=0.5), stub="door", under="post")
store.walls(studs("plank", "post", "door", every=2.3))

lane = Room(FILE, "under-lane", LOW)
lane.floor(tiles(("rockDark", "peat", "rockDark", "ashDark"), 0.85), stub="rockDark", under="belowRock")


def brick(main, course, cap, vault=False):
    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        for j in range(int(high / 0.5)):
            count = max(1, round(long / 1.1))
            for i in range(count):
                if (i * 5 + j * 3 + edge.way) % 3:
                    continue
                x = -long / 2 + (i + 0.5 + 0.25 * (j % 2)) * long / count
                if abs(x) + 0.34 > long / 2:
                    continue
                m.box(0.62, 0.3, 0.05).at(x, 0.08 + j * 0.5, 0.025).paint(course)
        m.box(wide, 0.12, THICK + 0.08).at(0, high, -THICK / 2).paint(cap)

    return face


lane.walls(brick("peat", "rockDark", "ashDark"))

harbour = Room(FILE, "low-harbour", LOW)
harbour.floor(
    tiles(("fenStoneWet", "mossBlueDark", "pineDark", "fenStoneWet", "belowRock"), 1.6, gap=0.08),
    stub="mossBlueDark",
    under="belowRock",
    rim="sunGold",
)


def quay_wall(m, long, high, edge):
    """Great green blocks, wet up to where the tide once stood."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("belowRock")
    rows = 6
    count = max(1, round(long / 1.7))
    each = long / count
    for j in range(rows):
        for i in range(count):
            tone = ("pineDark", "mossBlueDark", "bronzeDark", "fenStoneWet", "pineDark")[(i * 7 + j * 3 + edge.way * 2 + i * j) % 5]
            shift = each * 0.25 * (1 if j % 2 else -1)
            x = max(-long / 2 + each * 0.36, min(long / 2 - each * 0.36, -long / 2 + (i + 0.5) * each + shift))
            m.box(each * 0.7, high / rows - 0.08, 0.06).at(x, j * high / rows + 0.04, 0.03).paint(tone)
    m.box(long, 0.07, 0.1).at(0, high * 0.42, 0.05).paint("fenMoss")
    m.box(wide, 0.14, THICK + 0.1).at(0, high, -THICK / 2).paint("mossBlue")


harbour.walls(quay_wall)

everybody = Room(FILE, "wall-of-lamps", LOW)
everybody.floor(boards(("fenRoot", "bogWood", "fenRoot"), wide=0.6), stub="ghostCloth", under="bogWood")
everybody.walls(studs("ghostCloth", "bogWood", "fenRoot", every=2.8))


# --- Shared between the rooms -----------------------------------------------------------


def _mat(m):
    """The mat before a door in the near wall, and the day that comes in under it."""
    m.box(1.7, 0.02, 0.5).at(0, 0, 0.36).paint("sparkWhite")
    m.box(1.4, 0.05, 0.7).paint("rope")
    for x in (-0.6, 0.6):
        m.box(0.1, 0.055, 0.7).at(x, 0, 0).paint("paintBlue")


@here("quay-mat")
def quay_mat(m, v):
    _mat(m)


@here("tower-stair")
def tower_stair(m, v):
    """
    A red iron stair that winds up out of the room, its first step before it at
    (-0.3, 0, 1.8) and the last through the ceiling.
    """
    m.cylinder(0.12, 4.5, 7).paint("paintWhite")
    m.ball(0.17).at(0, 4.42, 0).paint("brass")
    steps, rise, round_ = 17, 0.245, 1.32
    for i in range(steps):
        turn = 190 - i * 27
        a = math.radians(turn)
        with m.group() as step:
            m.box(0.44, 0.06, 1.05).at(0, 0, 0.62).paint("roofDark" if i % 2 else "paintRed")
            m.box(0.05, 0.62, 0.05).at(0.0, 0.05, 1.12).paint("iron")
            m.box(0.62, 0.07, 0.07).at(0, 0.66, 1.12).paint("brass")
        step.turn(turn - 180 - 10).at(0, 0.12 + i * rise, 0)
    # A plate at its foot, so that one sees where to step on.
    m.box(1.0, 0.03, 0.55).at(-0.3, 0, 1.45).paint("sunGold")


@here("stair-head")
def stair_head(m, v):
    """Where the stair comes up: a round hole with a rail three quarters round it."""
    m.cylinder(0.78, 0.05, 12).paint("iron")
    m.cylinder(0.66, 0.06, 12).paint("voidBlack")
    for i in range(3):
        a = math.radians(-60 + i * 34)
        m.box(0.5, 0.03, 0.2).turn(-60 + i * 34).at(math.sin(a) * 0.42, 0.05 + i * 0.005, math.cos(a) * 0.42).paint("paintRed")
    for i in range(6):
        a = math.radians(120 + i * 36)
        x, z = math.sin(a) * 0.8, math.cos(a) * 0.8
        m.box(0.06, 0.85, 0.06).at(x, 0, z).paint("iron")
        if i < 5:
            b = math.radians(138 + i * 36)
            m.box(0.52, 0.07, 0.07).turn(138 + i * 36).at(math.sin(b) * 0.77, 0.84, math.cos(b) * 0.77).paint("brass")


# --- The keeper's room -------------------------------------------------------------------


@here("keeper-stove")
def keeper_stove(m, v):
    """A black stove with its door open on the coals, and a red kettle that is never off it."""
    for x in (-0.36, 0.36):
        for z in (-0.28, 0.28):
            m.box(0.1, 0.18, 0.1).at(x, 0, z).paint("rockDark")
    m.box(1.0, 0.78, 0.8).at(0, 0.16, 0).bevel(0.05).paint("iron")
    m.box(1.12, 0.08, 0.92).at(0, 0.94, 0).paint("rockDark")
    m.box(0.5, 0.38, 0.06).at(0.08, 0.32, 0.4).paint("lantern").use("flame")
    m.box(0.36, 0.16, 0.05).at(0.08, 0.32, 0.43).paint("coralOrange").use("flame")
    m.box(0.52, 0.42, 0.05).turn(70).at(-0.26, 0.3, 0.62).paint("rockDark")
    m.cylinder(0.13, 2.5, 8).at(-0.3, 1.0, -0.2).paint("rockDark")
    m.cylinder(0.17, 0.08, 8).at(-0.3, 2.0, -0.2).paint("iron")
    # The kettle.
    m.lathe([(0.2, 0), (0.24, 0.12), (0.12, 0.28)], 9).at(0.2, 1.02, 0.06).paint("paintRed")
    m.ball(0.05).at(0.2, 1.29, 0.06).paint("brass")
    m.box(0.06, 0.06, 0.22).tilt(x=-40).at(0.2, 1.12, 0.24).paint("paintRed")
    m.box(0.3, 0.04, 0.05).at(0.2, 1.42, 0.06).paint("iron")
    for x in (0.07, 0.33):
        m.box(0.04, 0.2, 0.05).at(x, 1.24, 0.06).paint("iron")
    m.light(0.08, 0.6, 0.7)
    # Coal in a bucket.
    m.lathe([(0.17, 0), (0.24, 0.34)], 8).at(0.86, 0, 0.1).paint("brass")
    m.ball(0.17).scale(1, 0.6, 1).at(0.86, 0.22, 0.1).paint("voidBlack")


@here("keeper-bed")
def keeper_bed(m, v):
    """A bed built into a box, a patchwork over it, and a book left open on that. It lies along x."""
    m.box(2.2, 0.42, 1.15).paint("canvasBlue")
    m.box(2.0, 0.14, 1.0).at(0, 0.42, 0).paint("paintWhite")
    m.box(0.46, 0.14, 0.76).at(-0.74, 0.54, 0).paint("ivoryLight")
    colours = ("paintRed", "canvas", "wallBlue", "roofDark", "canvasBlue", "sunGold")
    for i in range(4):
        for k in range(3):
            m.box(0.36, 0.09, 0.37).at(-0.26 + i * 0.37, 0.52, -0.37 + k * 0.37).paint(colours[(i * 2 + k * 5) % 6])
    m.box(0.1, 1.0, 1.2).at(-1.12, 0, 0).paint("canvasBlue")
    m.box(0.1, 0.66, 1.2).at(1.12, 0, 0).paint("canvasBlue")
    m.box(2.3, 0.1, 0.1).at(0, 0.62, -0.56).paint("canvasBlue")
    with m.group() as book:
        m.box(0.2, 0.03, 0.28).tilt(z=8).at(-0.1, 0, 0).paint("paintWhite")
        m.box(0.2, 0.03, 0.28).tilt(z=-8).at(0.1, 0, 0).paint("paintWhite")
    book.turn(20).at(0.4, 0.63, 0.1)


@here("log-table")
def log_table(m, v):
    """The table where every night of the light is written down, and her supper."""
    m.box(1.9, 0.09, 1.0).at(0, 0.74, 0).paint("woodPale")
    for x in (-0.82, 0.82):
        for z in (-0.38, 0.38):
            m.box(0.11, 0.74, 0.11).at(x, 0, z).paint("trunk")
    m.box(0.62, 0.05, 0.44).turn(-8).at(-0.36, 0.83, 0.06).paint("roofDark")
    for x in (-0.15, 0.15):
        m.box(0.27, 0.03, 0.38).turn(-8).at(-0.36 + x, 0.88, 0.06).paint("paintWhite")
    for i in range(4):
        m.box(0.2, 0.012, 0.02).turn(-8).at(-0.5, 0.905, -0.06 + i * 0.07).paint("clothNavy")
    for i, colour in enumerate(("canvasBlue", "paintRed", "clothMustard")):
        m.box(0.44, 0.09, 0.32).turn(9 * i - 12).at(0.62, 0.83 + i * 0.09, -0.2).paint(colour)
    m.cylinder(0.08, 0.14, 7).at(0.24, 0.83, 0.28).paint("paintRed")
    m.cylinder(0.14, 0.03, 9).at(0.62, 0.83, 0.28).paint("paintWhite")
    m.box(0.16, 0.07, 0.1).at(0.62, 0.86, 0.28).paint("barrel")
    # A stool, pushed back.
    m.cylinder(0.24, 0.07, 8).at(-0.3, 0.42, 0.98).paint("paintRed")
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.06, 0.44, 0.06).at(-0.3 + math.sin(a) * 0.15, 0, 0.98 + math.cos(a) * 0.15).paint("trunk")


@here("braided-rug")
def braided_rug(m, v):
    for i, (r, colour) in enumerate(((1.3, "wallBlue"), (1.08, "paintWhite"), (0.86, "paintRed"), (0.62, "paintWhite"), (0.38, "wallBlue"))):
        m.cylinder(r, 0.02 + i * 0.007, 14).scale(1.2, 1, 0.92).paint(colour)


@here("oil-cans")
def oil_cans(m, v):
    """Brass cans of lamp oil on a stand, each as full as the next."""
    m.box(1.5, 0.08, 0.56).at(0, 0.34, 0).paint("woodPale")
    m.box(1.5, 0.08, 0.56).at(0, 1.02, 0).paint("woodPale")
    for x in (-0.72, 0.72):
        m.box(0.08, 1.5, 0.56).at(x, 0, 0).paint("canvasBlue")
    for row, y in enumerate((0.42, 1.1)):
        for i in range(3):
            x = -0.46 + i * 0.46
            m.lathe([(0.17, 0), (0.18, 0.28), (0.07, 0.38), (0.07, 0.46)], 8).at(x, y, 0).paint("brass")
            m.box(0.05, 0.05, 0.26).tilt(x=-34).at(x, y + 0.26, 0.16).paint("brass")
            m.box(0.16, 0.12, 0.02).at(x, y + 0.08, 0.17).paint("paintWhite" if (row + i) % 2 else "paintRed")
    m.lathe([(0.24, 0), (0.28, 0.22), (0.1, 0.24)], 8).at(-0.3, 0, 0.0).paint("iron")


@here("weather-glass", sits="wall")
def weather_glass(m, v):
    """A brass weather glass on a board, and a slate with tonight's hour of dark."""
    m.box(0.62, 1.1, 0.07).at(0, 1.2, 0.03).paint("trunk")
    m.cylinder(0.24, 0.09, 12).tilt(x=90).at(0, 1.98, 0.02).paint("brass")
    m.cylinder(0.19, 0.03, 12).tilt(x=90).at(0, 1.98, 0.12).paint("paintWhite")
    m.box(0.03, 0.18, 0.02).tilt(z=35).at(0, 1.96, 0.16).paint("paintRed")
    m.box(0.12, 0.5, 0.05).at(0, 1.28, 0.08).paint("paintWhite")
    m.box(0.05, 0.3, 0.03).at(0, 1.3, 0.12).paint("paintRed")


@here("coat-hooks", sits="wall")
def coat_hooks(m, v):
    """An oilskin, a hat for bad weather and a hat for worse."""
    m.box(1.6, 0.12, 0.06).at(0, 1.86, 0.03).paint("trunk")
    m.box(0.62, 1.1, 0.2).at(-0.42, 0.74, 0.14).paint("sunGold")
    m.box(0.2, 0.6, 0.18).at(-0.8, 1.0, 0.13).paint("clothMustard")
    m.box(0.2, 0.6, 0.18).at(-0.04, 1.0, 0.13).paint("clothMustard")
    for x, colour in ((0.3, "sunGold"), (0.66, "canvasBlue")):
        m.cylinder(0.2, 0.05, 9).at(x, 1.72, 0.16).paint(colour)
        m.lathe([(0.14, 0), (0.1, 0.16)], 8).at(x, 1.76, 0.16).paint(colour)
    for x in (0.28, 0.52):
        m.box(0.17, 0.4, 0.17).at(x, -0.0, 0.14).paint("paintRed")
        m.box(0.17, 0.12, 0.3).at(x, 0, 0.2).paint("paintRed")


@here("round-window", sits="wall")
def round_window(m, v):
    """A round window with the sea in it."""
    m.cylinder(0.5, 0.1, 14).tilt(x=90).at(0, 1.92, 0).paint("brass")
    m.cylinder(0.4, 0.05, 14).tilt(x=90).at(0, 1.92, 0.08).paint("lampSky").use("flame")
    m.box(0.68, 0.2, 0.03).at(0, 1.62, 0.13).paint("fishBlue")
    m.box(0.05, 0.8, 0.05).at(0, 1.52, 0.13).paint("brass")
    m.box(0.8, 0.05, 0.05).at(0, 1.9, 0.13).paint("brass")


# --- The long weight ------------------------------------------------------------------------


def wheel(m, x, y, z, r, colour, teeth=12, thick=0.12, turn=0):
    """A toothed wheel on edge, its face to +z."""
    with m.group() as one:
        m.cylinder(r, thick, teeth).tilt(x=90).paint(colour)
        m.cylinder(r * 0.7, thick * 0.4, 10).tilt(x=90).at(0, 0, thick).paint("belowRock")
        for i in range(2):
            m.box(r * 1.7, r * 0.18, thick * 0.6).tilt(z=i * 90 + turn).at(-math.sin(math.radians(-(i * 90 + turn))) * 0, -r * 0.09, thick * 1.1).paint(colour)
        for i in range(teeth):
            a = i / teeth * math.tau
            m.box(r * 0.22, r * 0.22, thick).tilt(z=math.degrees(a)).at(math.sin(a) * r * 1.02, math.cos(a) * r * 1.02 - r * 0.11, thick / 2).paint(colour)
        m.cylinder(r * 0.16, thick * 1.6, 7).tilt(x=90).paint("iron")
    one.at(x, y, z)


@here("great-clockwork")
def great_clockwork(m, v):
    """The works that turn the great lamp, taller than whoever winds them, in an iron frame."""
    for x in (-1.15, 1.15):
        m.box(0.16, 2.9, 0.7).at(x, 0, 0).paint("iron")
    for y in (0, 1.4, 2.8):
        m.box(2.46, 0.14, 0.7).at(0, y, 0).paint("rockDark")
    wheel(m, -0.42, 0.98, 0.16, 0.62, "brass", 14)
    wheel(m, 0.6, 0.78, 0.24, 0.36, "sunGold", 10)
    wheel(m, 0.32, 2.12, 0.16, 0.52, "brass", 12, turn=30)
    wheel(m, -0.56, 2.24, 0.24, 0.3, "sunGold", 9, turn=20)
    m.cylinder(0.24, 1.7, 9).tilt(z=90).at(0.85, 1.58, -0.12).paint("trunk")
    for i in range(6):
        m.cylinder(0.27, 0.08, 9).tilt(z=90).at(-0.6 + i * 0.22, 1.58, -0.12).paint("rope")
    # The handle, worn bright.
    m.box(0.1, 0.5, 0.08).at(1.32, 0.86, 0.16).paint("iron")
    m.cylinder(0.06, 0.34, 6).tilt(x=90).at(1.32, 1.34, 0.18).paint("sunGold")
    m.cylinder(0.05, 1.5, 6).at(0.3, 2.9, 0).paint("iron")


@here("clock-weight")
def clock_weight(m, v):
    """The weight that drives it, on its chain, halfway down a hole that goes to the bottom of the tower."""
    m.lathe([(0.62, 0), (0.62, 0.3), (0.5, 0.32)], 10).paint("rockDark")
    m.cylinder(0.5, 0.335, 10).paint("voidBlack")
    m.lathe([(0.12, 0.78), (0.3, 0.86), (0.33, 1.5), (0.2, 1.68), (0.06, 1.74)], 9).paint("brass")
    for y in (1.0, 1.3):
        m.lathe([(0.335, y), (0.345, y + 0.07)], 9).paint("roofDark")
    for i in range(10):
        m.box(0.12 if i % 2 else 0.05, 0.24, 0.05 if i % 2 else 0.12).at(0, 1.74 + i * 0.24, 0).paint("iron")


@here("clock-lamp", sits="wall")
def clock_lamp(m, v):
    m.box(0.1, 0.4, 0.06).at(0, 1.9, 0.03).paint("iron")
    m.box(0.06, 0.06, 0.4).at(0, 2.22, 0.22).paint("iron")
    lantern(m, 0, 1.78, 0.4, size=1.25)
    m.light(0, 1.9, 0.5)


@here("tally-marks", sits="wall")
def tally_marks(m, v):
    """Every keeper has kept count of the nights, in fives."""
    m.box(1.5, 1.9, 0.04).at(0, 0.6, 0.02).paint("ghostWall")
    for row in range(6):
        for group in range(3):
            if row * 3 + group > 15:
                continue
            x, y = -0.5 + group * 0.5, 2.18 - row * 0.29
            for i in range(4):
                m.box(0.035, 0.19, 0.02).at(x - 0.12 + i * 0.075, y, 0.05).paint("porcelain")
            m.box(0.035, 0.38, 0.02).tilt(z=62).at(x + 0.16, y + 0.0, 0.065).paint("porcelain")


# --- The top of the light ----------------------------------------------------------------------


@here("gallery-rail", sits="free")
def gallery_rail(m, v):
    """The rail all round, white iron with a red top."""
    r = 5.36
    for i in range(24):
        a = (i + 0.5) / 24 * math.tau
        m.box(0.07, 1.0, 0.07).at(math.sin(a) * r, 0, math.cos(a) * r).paint("paintWhite")
    for y, colour, thick in ((0.36, "paintWhite", 0.05), (0.68, "paintWhite", 0.05), (1.0, "paintRed", 0.1)):
        for i in range(12):
            a = (i + 0.0) / 12 * math.tau
            long = 2 * r * math.tan(math.pi / 12) * 0.985
            m.box(long, thick, thick).turn(math.degrees(a)).at(math.sin(a) * r * 0.985, y, math.cos(a) * r * 0.985).paint(colour)


@here("great-lens")
def great_lens(m, v):
    """The lamp: a flame in a beehive of cut glass, taller than two men, on a brass table that turns."""
    m.lathe([(1.5, 0), (1.5, 0.18), (1.3, 0.24)], 12).paint("iron")
    m.lathe([(1.16, 0.2), (1.2, 0.62), (1.34, 0.72)], 12).paint("brass")
    m.cylinder(1.28, 0.08, 12).at(0, 0.7, 0).paint("sunGold")
    m.lathe([(0.98, 0.78), (1.12, 1.3), (1.16, 1.8), (1.1, 2.4), (0.92, 2.9), (0.6, 3.3)], 10).paint("lampPaper").use("lamp")
    for y, r in ((0.98, 1.05), (1.24, 1.13), (1.52, 1.17), (2.1, 1.17), (2.38, 1.13), (2.66, 1.05), (2.92, 0.95)):
        m.lathe([(r, y), (r + 0.05, y + 0.05), (r, y + 0.1)], 10).paint("glassPale")
    for i in range(5):
        a = (i + 0.5) / 5 * math.tau
        m.box(0.09, 2.6, 0.09).at(math.sin(a) * 1.16, 0.76, math.cos(a) * 1.16).paint("brass")
        # The bull's eyes, which make the beams.
        b = i / 5 * math.tau
        with m.group() as eye:
            m.cylinder(0.4, 0.09, 10).tilt(x=90).paint("brass")
            m.cylinder(0.32, 0.13, 10).tilt(x=90).paint("sparkWhite").use("lamp")
        eye.turn(math.degrees(b)).at(math.sin(b) * 1.14, 1.86, math.cos(b) * 1.14)
    m.lathe([(0.66, 3.28), (0.7, 3.42), (0.24, 3.66)], 10).paint("brass")
    m.ball(0.16).at(0, 3.62, 0).paint("sunGold")
    m.light(0, 1.9, 1.42)


GLYPHS = {
    "K": (0b101, 0b110, 0b100, 0b110, 0b101), "E": (0b111, 0b100, 0b110, 0b100, 0b111),
    "P": (0b110, 0b101, 0b110, 0b100, 0b100), "I": (0b1, 0b1, 0b1, 0b1, 0b1),
    "T": (0b111, 0b010, 0b010, 0b010, 0b010), "B": (0b110, 0b101, 0b110, 0b101, 0b110),
    "U": (0b101, 0b101, 0b101, 0b101, 0b111), "R": (0b110, 0b101, 0b110, 0b101, 0b101),
    "N": (0b1001, 0b1101, 0b1011, 0b1001, 0b1001), "G": (0b111, 0b100, 0b101, 0b101, 0b111),
}


def carve(m, words, x, y, z, size, colour):
    """Words in small square letters on a face that looks to +z, their middle at x, their foot at y."""
    # How many squares wide a letter is, and with the gap after it.
    count = lambda c: {"I": 1, "N": 4}.get(c, 3)
    wide = lambda c: 2 if c == " " else count(c) + 1
    total = sum(wide(c) for c in words) - 1
    at = x - total * size / 2
    for c in words:
        if c != " ":
            columns = count(c)
            for row, bits in enumerate(GLYPHS[c]):
                run = 0
                for i in range(columns + 1):
                    if i < columns and bits >> (columns - 1 - i) & 1:
                        run += 1
                    elif run:
                        left = i - run
                        m.box(run * size, size, 0.03).at(at + (left + run / 2) * size, y + (4 - row) * size, z).paint(colour)
                        run = 0
        at += wide(c) * size


@here("old-frame", sits="free")
def old_frame(m, v):
    """
    What the tower was built round: four posts and a beam of grey stone, far too
    large and far too old, with words cut in the beam. The words are to +z.
    """
    for x in (-2.9, 2.9):
        m.box(0.66, 4.3, 0.66).at(x, 0, -1.9).paint("fenStone")
        m.box(0.8, 0.3, 0.8).at(x, 0, -1.9).paint("fenStoneWet")
        m.box(0.8, 0.26, 0.8).at(x, 4.1, -1.9).paint("fenStoneTop")
        for y in (1.1, 2.4):
            m.box(0.69, 0.06, 0.69).at(x, y, -1.9).paint("fenStoneWet")
    m.box(7.5, 1.04, 0.72).at(0, 4.34, -1.9).paint("fenStone")
    m.box(7.7, 0.16, 0.86).at(0, 5.38, -1.9).paint("fenStoneTop")
    m.box(7.2, 0.84, 0.04).at(0, 4.45, -1.54).paint("fenStoneWet")
    carve(m, "KEEP IT BURNING", 0, 4.53, -1.51, 0.131, "lampPaper")


@here("spyglass")
def spyglass(m, v):
    """A brass glass on three legs, pointed over the rail."""
    for turn in (0, 120, 240):
        with m.group() as leg:
            m.box(0.07, 1.16, 0.07).tilt(x=17).at(0, 0, -0.34).paint("trunk")
        leg.turn(turn)
    m.cylinder(0.11, 0.12, 8).at(0, 1.08, 0).paint("brass")
    with m.group() as glass:
        m.cylinder(0.1, 0.5, 9).at(0, -0.4, 0).paint("brass")
        m.cylinder(0.14, 0.5, 9).at(0, 0.06, 0).paint("canvasBlue")
        m.cylinder(0.18, 0.16, 9).at(0, 0.54, 0).paint("sunGold")
        m.cylinder(0.14, 0.03, 9).at(0, 0.69, 0).paint("lampSky").use("flame")
        m.cylinder(0.07, 0.1, 8).at(0, -0.48, 0).paint("iron")
    glass.tilt(x=72).at(0, 1.28, 0)


# The town below, as one sees it from up there: drawn at a scale of one to five
# and a half round the foot of the tower, whose place on the island is TOWER. The
# land is read from the map; what stands on it is written here again, small, from
# `quayPlaces.ts` and `lanternquayIsland.ts`.
SMALL = 1 / 5.5
TOWER = (44, 0)


def small(x, z):
    return (x - TOWER[0]) * SMALL, (z - TOWER[1]) * SMALL


def _island():
    with open(os.path.join(DATA, "..", "maps", "lanternquay.json"), encoding="utf-8") as source:
        return json.load(source)


@here("tower-shaft", sits="free")
def tower_shaft(m, v):
    """The tower going down under one's feet, white, red and white, and very small where it stands."""
    foot, high = 0.46, 9.75
    rings = [(0.42, 0.0, "rock"), (0.4, 0.06, "paintWhite"), (0.72, 0.2, "paintRed"), (1.55, 0.44, "paintWhite"), (2.9, 0.74, "paintRed"), (4.0, 0.9, "paintWhite"), (5.0, 1.0, None)]
    for (r, at, colour), (r2, to, _) in zip(rings, rings[1:]):
        m.lathe([(r, foot + at * (high - foot)), (r2, foot + to * (high - foot))], 12).paint(colour)
    for at, r in ((0.33, 1.13), (0.6, 2.24), (0.83, 3.5)):
        y = foot + at * (high - foot)
        a = math.radians(45)
        m.box(0.16 + at * 0.3, 0.3 + at * 0.7, 0.1).turn(45).at(math.sin(a) * (r + 0.08), y, math.cos(a) * (r + 0.08)).paint("windowLit").use("window")


@here("little-sea", sits="free")
def little_sea(m, v):
    """The sea, a long way down, with the nearest islands of it."""
    m.cylinder(58, 0.02, 24).at(0, -0.16, 0).paint("deepWater")
    ring = [small(*p) for p in _island()["shelf"]]
    from kit import grow

    m.land(grow(ring, 0.9), -0.09, -0.15).paint("poolDeep")
    m.land(grow(ring, 0.42), -0.04, -0.12).paint("poolTurquoise")
    rng = m.rng
    for i in range(62):
        a, r = rng.uniform(0, math.tau), 5 + 42 * math.sqrt(rng.random())
        x, z = -5 + math.sin(a) * r, -3 + math.cos(a) * r
        if -19 < x < 2.4 and -11 < z < 7.2:
            continue
        m.box(rng.uniform(0.4, 1.1), 0.02, 0.07).at(x, -0.13, z).turn(45 + rng.uniform(-14, 14)).paint("fishBlue" if i % 3 else "poolFilm")
    # Boats, each with a wake.
    for x, z, turn, sail in ((6.5, 9.5, 30, "canvasRed"), (13, -8, 200, "canvas"), (-9, 13, 100, "canvasBlue"), (3.4, 5.2, 160, "canvas")):
        with m.group() as boat:
            m.box(0.22, 0.12, 0.56).paint("plankDark")
            m.pyramid(0.05, 0.62, 0.42).at(0, 0.12, 0).paint(sail)
            m.box(0.1, 0.02, 1.3).at(0, -0.02, -0.95).paint("poolFilm")
        boat.turn(turn).at(x, -0.12, z)


@here("little-isles", sits="free")
def little_isles(m, v):
    """Pedlar's Stack, the Palm, Kettle Rock, Drizzle End and the Knoll, where they lie."""
    def isle(x, z, r, colour, shore="lagoonSand"):
        m.cylinder(r * 1.25, 0.03, 8).at(x, -0.13, z).paint("poolTurquoise")
        m.lathe([(r, -0.12), (r * 0.86, 0.1)], 9).at(x, 0, z).paint(shore)
        m.lathe([(r * 0.8, 0.1), (r * 0.62, 0.26)], 8).at(x, 0, z).paint(colour)

    x, z = small(98, 186)
    isle(x, z, 1.5, "rock", "rockDark")
    m.box(0.5, 0.42, 0.42).at(x, 0.24, z).paint("wallBlue")
    m.prism(0.62, 0.26, 0.5).at(x, 0.66, z).paint("roof")
    x, z = small(146, 40)
    isle(x, z, 1.7, "ivoryShade", "ivoryDark")
    for i in range(5):
        a = math.radians(-60 + i * 30)
        m.box(0.24, 0.9 + 0.2 * (2 - abs(i - 2)), 0.24).tilt(z=-(i - 2) * 12).at(x + math.sin(a) * 0.9, 0.2, z - math.cos(a) * 0.5).paint("ivory")
    x, z = small(67, -176)
    isle(x, z, 1.5, "rockDark", "rockDark")
    for i in range(3):
        m.ball(0.3 + i * 0.12).at(x + i * 0.18, 0.4 + i * 0.46, z).paint("paintWhite")
    x, z = small(-149, -22)
    isle(x, z, 1.5, "grassDark")
    for dx, dz, r in ((0, 0, 0.8), (0.8, 0.2, 0.55), (-0.7, -0.1, 0.6)):
        m.ball(r).scale(1.2, 0.6, 1).at(x + dx, 2.0, z + dz).paint("cloudShade")
    x, z = small(193, -160)
    isle(x, z, 1.5, "grass")
    m.box(0.2, 0.8, 0.2).at(x, 0.2, z).paint("rockLight")
    m.ball(0.2).at(x, 1.0, z).paint("lantern").use("lamp")


@here("little-land", sits="free")
def little_land(m, v):
    """The whole island, no longer than a net is long."""
    shape = _island()
    land = shape["land"]
    levels = (("sand", -0.12, 0.05, "sand"), ("lawn", 0.0, 0.13, "grass"), ("terrace", 0.05, 0.26, "grassDark"), ("cliff", 0.0, 0.42, "rockLight"))
    for name, foot, high, colour in levels:
        if name in land:
            m.land([small(*p) for p in land[name]], high, foot).paint(colour)
    # Grass on the cliff, the stream and the pond.
    from kit import grow

    if "cliff" in land:
        m.land(grow([small(*p) for p in land["cliff"]], -0.12), 0.44, 0.4).paint("bluffGrass")
    # The stream and the pond, and the footbridge over them.
    m.land([small(*p) for p in shape["still"][0]], 0.145, 0.05).paint("poolDeep")
    pond = next(water for water in shape["waters"] if water["habitat"] == "pond")
    m.land([small(*p) for p in pond["outline"]], 0.145, 0.05).paint("poolDeep")
    x, z = small(-28.05, 20)
    m.box(1.0, 0.06, 0.34).at(x, 0.15, z).paint("woodPale")
    # The lanes.
    lanes = (
        # The street, and the arrival quay from the tackle shop to the harbour and round the shipyard.
        ((0, 32), (0, -8), (-3, -18.8)),
        ((-10, 23), (0, 23), (18.6, 22.7), (20.6, 25.8), (35, 25), (35, 16), (22, 12)),
        # The harbour lane, down to the beach.
        ((21, 26), (21.8, 11.8), (21.2, -11), (19.6, -26), (14, -39.4), (-0.6, -39.6), (-10, -40.2)),
        # The crossing's road, the square's, the way to the cliff, and round the green.
        ((0, 2), (21.2, 2)),
        ((2, -11), (21.2, -11)),
        ((21.2, -6.6), (33.8, -10)),
        ((21.2, -13), (33, -15.6), (38.2, -25), (28.5, -30.4), (19, -28.4)),
        # The west road, over the bridge, past the pond and through the wood.
        ((-10, 23), (-23, 20), (-33.2, 20), (-41.6, 5), (-40.2, -13), (-31, -20.8), (-17.6, -37), (-10, -40.2)),
        ((-1, -14.4), (-11.4, -14.4), (-21.4, -3.4), (-21.4, 20.2)),
        ((0, 2), (-17, -0.6), (-21.4, -3.4)),
    )
    for lane_ in lanes:
        for a, b in zip(lane_, lane_[1:]):
            (ax, az), (bx, bz) = small(*a), small(*b)
            long = math.hypot(bx - ax, bz - az)
            m.box(0.13, 0.03, long + 0.1).turn(math.degrees(math.atan2(bx - ax, bz - az))).at((ax + bx) / 2, 0.125, (az + bz) / 2).paint("ivoryDark")


HOUSES = (
    # x, z, turn, wide, high, deep, wall, roof
    (-10.5, 17, 0, 5.4, 3.4, 4.2, "wallYellow", "roofBlue"),
    (-5.7, 11.4, 90, 3.3, 7.0, 3.8, "clothPurple", "roof"),
    (10.4, 14.2, 0, 4.2, 3.2, 3.8, "wall", "roof"),
    (-3, -24.4, 0, 9.6, 5.2, 7.6, "wallBlue", "roofBlue"),
    (15.4, 18.6, 0, 3.8, 3.2, 3.4, "wallYellow", "stormSlate"),
    (28.5, 18.6, 0, 6.4, 3.8, 9.2, "plank", "stormSlate"),
    (28.5, -34.4, 0, 7.2, 4.8, 4.4, "wall", "clothGreen"),
    (15.4, -16.4, 90, 3.4, 5.0, 3.8, "wallBlue", "clothGreen"),
    (15.4, -24.4, 90, 3.4, 5.0, 3.8, "wall", "ruinMoss"),
    (14.2, -31.4, 90, 4.4, 2.6, 3.4, "wallBlue", "clothGreen"),
    (26.2, -18.2, 0, 4.6, 4.6, 4.2, "wallYellow", "ruinMoss"),
    (32.4, -19.6, 0, 3.4, 5.0, 3.8, "wallPink", "roofBlue"),
    (42, -26, -90, 4.6, 4.6, 4.2, "wallBlue", "clothGreen"),
    (-17.4, 14.4, 0, 4.4, 2.6, 3.4, "wall", "thatch"),
    (-34.5, -23.4, 0, 5.0, 2.4, 3.6, "fenStone", "thatchWet"),
)


@here("little-town", 2, sits="free")
def little_town(m, v):
    """Its houses, with a light in every window once it is dark; and what lies along the water."""
    if v == 0:
        for x, z, turn, wide, high, deep, wall, roof in HOUSES:
            sx, sz = small(x, z)
            with m.group() as house:
                m.box(wide * SMALL, high * SMALL, deep * SMALL).paint(wall)
                m.prism((wide + 0.8) * SMALL, 1.9 * SMALL, (deep + 0.7) * SMALL).at(0, high * SMALL, 0).paint(roof)
                for i in (-1, 1):
                    m.box(0.15, 0.17, 0.02).at(i * wide * SMALL * 0.26, high * SMALL * 0.42, deep * SMALL / 2 + 0.01).paint("window").use("window")
                    m.box(0.02, 0.17, 0.15).at(wide * SMALL / 2 + 0.01, high * SMALL * 0.42, i * deep * SMALL * 0.26).paint("window").use("window")
                    m.box(0.02, 0.17, 0.15).at(-wide * SMALL / 2 - 0.01, high * SMALL * 0.42, i * deep * SMALL * 0.26).paint("window").use("window")
            house.turn(turn).at(sx, 0.26 if x == -10.5 else 0.13, sz)
        return
    # Docks, stalls, boats and the well.
    for x, z, wide, long in ((0, 42.4, 2.4, 20), (0, 32, 6, 3), (20, 35.8, 2.4, 12), (15.8, 33.6, 6, 1.6), (15.8, 38.2, 6, 1.6), (31, 35.8, 2.4, 12), (35.2, 33.6, 6, 1.6), (35.2, 38.2, 6, 1.6)):
        sx, sz = small(x, z)
        m.box(wide * SMALL, 0.05, long * SMALL).at(sx, 0.02, sz).paint("plank")
    for x, z, colour in ((-4.2, 4.4, "canvasRed"), (-4.2, -3.2, "canvasBlue"), (4.4, 13.2, "canvasBlue"), (4.4, 9.2, "canvasRed"), (6.6, 20.2, "canvasRed")):
        sx, sz = small(x, z)
        m.box(0.3, 0.24, 0.42).at(sx, 0.13, sz).paint("woodPale")
        m.prism(0.5, 0.14, 0.52).at(sx, 0.37, sz).paint(colour)
    for x, z, turn in ((-2.5, 45.1, 0), (15.6, 35.9, 90), (-6.4, -45.2, 95), (5.8, -45.6, 80), (21.4, -43.6, 110), (-13.2, 28.2, 125)):
        sx, sz = small(x, z)
        m.box(0.2, 0.09, 0.52).turn(turn).at(sx, 0.06 if z < -40 or x == -13.2 else -0.06, sz).paint("canvasBlue" if turn == 0 else "crate")
    for x, z in ((-4.6, -8.2), (4.6, -8.2), (-4.6, -13.8), (4.6, -13.8)):
        sx, sz = small(x, z)
        m.box(0.08, 0.36, 0.08).at(sx, 0.13, sz).paint("bronze")


@here("little-wood", sits="free")
def little_wood(m, v):
    """Its trees, and the one gap in them."""
    rng = m.rng
    spots = []
    areas = (((-48, -39), (-30, -8), 20), ((-36, -13), (-38, -15), 46), ((22, 43), (-39, -33), 7), ((-10, 9), (-37, -31), 6), ((-19, -10), (-6, 9), 7), ((-47, -36), (8, 20), 6), ((24, 34), (-3, 10), 7))
    for (x0, x1), (z0, z1), count in areas:
        for _ in range(count):
            x, z = rng.uniform(x0, x1), rng.uniform(z0, z1)
            # Not on the lanes, the pond, the stream, or round the lamp that nobody counts.
            if math.hypot(x + 49, z + 14) < 3 or math.hypot(x + 31, z + 6) < 8 or math.hypot(x + 34.5, z + 21) < 6:
                continue
            if any(math.hypot(x - a, z - b) < 2.2 for a, b in spots) or abs(x + 40.4) < 1.6 or any(math.hypot(x - h[0], z - h[1]) < 5 for h in HOUSES):
                continue
            spots.append((x, z))
    for i, (x, z) in enumerate(spots):
        sx, sz = small(x, z)
        tall = rng.uniform(0.5, 0.86)
        if i % 5 < 2:
            m.cone(0.25, tall + 0.1, 6).at(sx, 0.16, sz).paint("pine" if i % 2 else "pineDark")
        else:
            m.ball(0.24).scale(1, 1.1, 1).at(sx, 0.2 + tall * 0.2, sz).paint("leaves" if i % 2 else "leavesLight")


#: The old lamps, as `lamps.ts` has them, the last being the one that nobody counts.
OLD_LAMPS = ((3.9, -6.2), (-22.8, -6.2), (-34.4, 22.4), (-43.2, -12.4), (-24.8, -29), (-5, -41), (11.4, -40.8), (22.8, -15.4), (42.4, 5.9), (-49, -14))


@here("little-lamps", sits="free")
def little_lamps(m, v):
    """The old lamps of the round, ten of them, each on a post; and points of light along the docks."""
    for x, z in OLD_LAMPS:
        sx, sz = small(x, z)
        m.box(0.06, 0.5, 0.06).at(sx, 0.13, sz).paint("voidBlack")
        m.box(0.2, 0.22, 0.2).at(sx, 0.6, sz).paint("sunGold").use("flame")
        m.pyramid(0.28, 0.12, 0.28).at(sx, 0.82, sz).paint("voidBlack")
    for x, z in ((-1, 41), (1, 46), (-2.4, 51.7), (2.9, 32.9), (18.9, 34.9), (32.1, 34.9), (3.4, 3.4), (3.9, 18.7), (-6.6, -7.4), (17, 25.6), (-22.4, 17.4), (22.6, -19.2), (-16.4, -35), (33.2, -30), (3.4, -33.4)):
        sx, sz = small(x, z)
        m.box(0.12, 0.12, 0.12).at(sx, 0.34, sz).paint("lantern").use("lamp")


# --- Lost Property -----------------------------------------------------------------------------------


def label(m, x, y, z, turn=0):
    """A blue label on a string."""
    with m.group() as one:
        m.box(0.02, 0.1, 0.02).at(0, 0.12, 0).paint("canvas")
        m.box(0.16, 0.12, 0.025).paint("fishBlue")
        m.box(0.1, 0.02, 0.03).at(0, 0.05, 0).paint("paintWhite")
    one.turn(turn).at(x, y, z)


@here("claims-counter")
def claims_counter(m, v):
    """A long counter with a bell, a ledger, a brass lamp and a hatch that nobody lifts."""
    m.box(3.0, 0.92, 0.66).paint("door")
    for i in range(5):
        m.box(0.5, 0.66, 0.04).at(-1.2 + i * 0.6, 0.14, 0.34).paint("barrel")
    m.box(3.2, 0.09, 0.82).at(0, 0.92, 0).paint("crateDark")
    m.box(0.7, 0.06, 0.48).turn(6).at(-0.1, 1.01, 0.02).paint("roofDark")
    m.box(0.62, 0.03, 0.42).turn(6).at(-0.1, 1.07, 0.02).paint("paintWhite")
    m.lathe([(0.13, 0), (0.12, 0.08), (0.03, 0.13)], 9).at(0.62, 1.01, 0.18).paint("sunGold")
    m.ball(0.03).at(0.62, 1.13, 0.18).paint("iron")
    m.cylinder(0.12, 0.04, 8).at(1.2, 1.01, -0.1).paint("brass")
    m.box(0.05, 0.4, 0.05).at(1.2, 1.04, -0.1).paint("brass")
    m.lathe([(0.22, 0), (0.1, 0.18)], 8).at(1.2, 1.36, -0.02).paint("glassGreen").use("flame")
    m.light(1.2, 1.3, 0.3)
    m.box(0.34, 0.24, 0.26).at(-1.2, 1.01, 0).paint("canvasBlue")
    for i in range(3):
        label(m, -1.3 + i * 0.1, 1.2, 0.14, 10 * i)


@here("lost-shelf", 3, sits="wall")
def lost_shelf(m, v):
    """Shelves as high as one can reach, of what the sea has mislaid. No two hold the same."""
    long = (3.3, 3.3, 3.4)[v]
    for x in (-long / 2 + 0.06, 0, long / 2 - 0.06):
        m.box(0.12, 3.1, 0.56).at(x, 0, 0.28).paint("post")
    for y in (0.1, 0.86, 1.62, 2.38):
        m.box(long, 0.08, 0.58).at(0, y, 0.29).paint("crateDark")
    z = 0.32
    if v == 0:
        # Clocks, a wooden leg, bottles, a lampshade, gloves by the pair that is not one.
        for i, colour in enumerate(("canvasRed", "brass", "canvasBlue")):
            m.cylinder(0.2, 0.14, 10).tilt(x=90).at(-1.3 + i * 0.5, 0.42, z - 0.05).paint(colour)
            m.cylinder(0.15, 0.03, 10).tilt(x=90).at(-1.3 + i * 0.5, 0.42, z + 0.1).paint("paintWhite")
            m.box(0.02, 0.11, 0.02).tilt(z=i * 70).at(-1.3 + i * 0.5, 0.42, z + 0.14).paint("voidBlack")
        m.lathe([(0.05, 0.18), (0.08, 0.3), (0.13, 0.62), (0.12, 0.66)], 7).at(0.4, 0, z).paint("woodPale")
        m.lathe([(0.24, 0), (0.12, 0.3)], 9).at(0.95, 0.2, z).paint("coralPink")
        for i in range(8):
            m.lathe([(0.07, 0), (0.07, 0.26), (0.03, 0.34), (0.03, 0.44)], 6).at(-1.42 + i * 0.19, 0.94, z - 0.08 + 0.1 * (i % 2)).paint(("glassGreen", "poolTurquoise", "barrel", "glassPale")[i % 4])
        for i in range(5):
            m.box(0.16, 0.26, 0.09).tilt(x=-12).at(0.3 + i * 0.26, 0.94, z).paint(("canvasRed", "clothMustard", "clothTeal", "clothPurple", "canvasRed")[i])
        # A ship in a bottle, and a smaller sea.
        m.cylinder(0.24, 0.9, 9).tilt(z=90).at(-0.4, 1.92, z).paint("glassPale")
        m.cylinder(0.08, 0.2, 7).tilt(z=90).at(-0.22, 1.92, z).paint("barrel")
        m.box(0.4, 0.1, 0.12).at(-0.85, 1.86, z + 0.2).paint("plankDark")
        m.pyramid(0.34, 0.28, 0.04).at(-0.85, 1.96, z + 0.2).paint("canvas")
        for i in range(4):
            m.box(0.12, 0.42 + 0.05 * (i % 2), 0.34).at(0.34 + i * 0.14, 1.7, z).paint(("roof", "canvasBlue", "clothGreen", "clothMustard")[i])
        m.ball(0.2).at(1.26, 1.7, z).paint("fishBlue")
        for x, colour in ((-1.2, "canvas"), (-0.5, "net"), (0.6, "canvasBlue"), (1.2, "crate")):
            m.box(0.5, 0.34, 0.42).at(x, 2.46, z).paint(colour)
    elif v == 1:
        # A teapot collection, a stuffed gull, a diving helmet, balls, a trumpet.
        for i, colour in enumerate(("paintRed", "poolTurquoise", "sunGold", "paintBlue", "blossom")):
            x = -1.36 + i * 0.34
            m.lathe([(0.1, 0), (0.14, 0.1), (0.07, 0.2)], 7).at(x, 0.94, z).paint(colour)
            m.box(0.04, 0.04, 0.14).tilt(x=-40).at(x, 1.0, z + 0.12).paint(colour)
        m.lathe([(0.3, 0), (0.32, 0.12), (0.3, 0.42), (0.16, 0.56)], 9).at(0.62, 0.94, z).paint("brass")
        m.cylinder(0.15, 0.06, 9).tilt(x=90).at(0.62, 1.2, z + 0.26).paint("poolDeep")
        m.ball(0.2).scale(0.8, 0.9, 1.3).at(1.24, 1.0, z).paint("paintWhite")
        m.ball(0.11).at(1.24, 1.28, z + 0.12).paint("paintWhite")
        m.box(0.05, 0.05, 0.14).at(1.24, 1.36, z + 0.26).paint("sunGold")
        for i, colour in enumerate(("canvasRed", "fishBlue", "clothMustard", "leavesLight")):
            m.ball(0.15 + 0.03 * (i % 2)).at(-1.3 + i * 0.42, 0.18, z).paint(colour)
        m.box(0.9, 0.5, 0.44).at(0.95, 0.18, z).paint("barrel")
        m.box(0.92, 0.06, 0.46).at(0.95, 0.42, z).paint("brass")
        m.lathe([(0.26, 0), (0.06, 0.4), (0.05, 0.9)], 8).tilt(z=90).at(0.1, 1.86, z).paint("sunGold")
        for i in range(5):
            m.cylinder(0.16, 0.09, 9).at(0.62 + 0.0 * i, 1.7 + i * 0.09, z).paint("ivoryLight" if i % 2 else "paintBlue")
        m.box(0.42, 0.5, 0.08).tilt(x=-10).at(1.22, 1.7, z).paint("woodPale")
        m.box(0.32, 0.4, 0.09).tilt(x=-10).at(1.22, 1.75, z + 0.01).paint("lampSky")
        for x, colour in ((-1.1, "crate"), (-0.4, "clothPurple"), (0.4, "canvas"), (1.1, "roofDark")):
            m.box(0.56, 0.4, 0.42).at(x, 2.46, z).paint(colour)
    else:
        # The oars, the kites, and somebody's piano stool.
        for i in range(5):
            m.box(0.08, 2.1, 0.06).tilt(z=4 * (i - 2)).at(-1.3 + i * 0.22, 0.18, z + 0.06).paint("woodPale")
            m.box(0.2, 0.6, 0.04).tilt(z=4 * (i - 2)).at(-1.3 + i * 0.22 - 0.03 * (i - 2) * 4.4, 2.0, z + 0.06).paint(("paintRed", "paintBlue")[i % 2])
        for i, colour in enumerate(("canvasRed", "sunGold", "poolTurquoise")):
            m.box(0.36, 0.36, 0.03).tilt(z=45).at(0.42 + i * 0.44, 1.62, z).paint(colour)
        for x, w, colour in ((0.4, 0.5, "canvasBlue"), (0.95, 0.44, "crate"), (1.38, 0.34, "roof")):
            m.box(w, 0.44, 0.42).at(x, 0.94, z).paint(colour)
        m.cylinder(0.26, 0.34, 9).at(0.6, 0.18, z).paint("canvasRed")
        m.box(0.6, 0.3, 0.42).at(1.24, 0.18, z).paint("net")
        for x, colour in ((0.3, "canvas"), (0.95, "clothTeal"), (-0.9, "crate")):
            m.box(0.52, 0.36, 0.42).at(x, 2.46, z).paint(colour)
    for i in range(7):
        label(m, -long / 2 + 0.34 + i * (long - 0.6) / 6, (0.02, 0.72, 1.48, 2.24)[(i * 3 + v) % 4], 0.62)


@here("lost-clock")
def tall_clock(m, v):
    """A long-case clock. It is right for somewhere."""
    m.box(0.72, 0.4, 0.5).paint("trunk")
    m.box(0.52, 1.3, 0.38).at(0, 0.4, 0).paint("door")
    m.box(0.3, 0.9, 0.04).at(0, 0.6, 0.2).paint("voidBlack")
    m.box(0.03, 0.6, 0.03).at(0, 0.86, 0.23).paint("brass")
    m.cylinder(0.1, 0.03, 9).tilt(x=90).at(0, 0.84, 0.23).paint("sunGold")
    m.box(0.7, 0.66, 0.5).at(0, 1.7, 0).paint("trunk")
    m.cylinder(0.25, 0.04, 12).tilt(x=90).at(0, 2.04, 0.25).paint("paintWhite")
    m.box(0.03, 0.17, 0.02).tilt(z=-40).at(0, 2.04, 0.3).paint("voidBlack")
    m.box(0.03, 0.11, 0.02).tilt(z=80).at(0, 2.04, 0.3).paint("voidBlack")
    m.prism(0.86, 0.3, 0.56).at(0, 2.36, 0).paint("door")
    m.ball(0.07).at(0, 2.64, 0).paint("sunGold")
    label(m, 0.42, 1.42, 0.24)


@here("hat-mountain")
def hat_mountain(m, v):
    """Every hat that a wind ever took. It is as high as a person, and has stopped growing only for now."""
    colours = ("canvasRed", "sunGold", "canvasBlue", "ivoryDark", "clothTeal", "roofDark", "blossom", "voidBlack", "leavesLight")
    k = 0
    for ring, (r, y, count) in enumerate(((1.15, 0.0, 9), (0.86, 0.3, 7), (0.58, 0.62, 5), (0.28, 0.94, 3), (0.0, 1.26, 1))):
        for i in range(count):
            a = (i + 0.5 * (ring % 2)) / max(1, count) * math.tau
            with m.group() as hat:
                colour = colours[(k * 4 + ring) % 9]
                m.cylinder(0.34, 0.06, 6).paint(colour)
                m.lathe([(0.21, 0.05), (0.18, 0.26 if k % 3 else 0.46)], 6).paint(colour)
                m.box(0.37, 0.07, 0.37).at(0, 0.06, 0).paint(colours[(k * 4 + ring + 3) % 9])
            hat.turn(k * 47).tilt(x=math.cos(a) * 16, z=-math.sin(a) * 16).at(math.sin(a) * r, y, math.cos(a) * r)
            k += 1
    m.cylinder(1.05, 0.3, 9, top=0.7).paint("roofDark")
    m.cylinder(0.72, 0.6, 9, top=0.3).at(0, 0.3, 0).paint("canvasBlue")


@here("lost-lady")
def lost_lady(m, v):
    """A ship's figurehead with nothing behind her, leaning on the wall and looking out."""
    m.box(0.7, 0.3, 0.7).paint("crateDark")
    with m.group() as lady:
        m.lathe([(0.16, 0), (0.3, 0.3), (0.34, 0.9), (0.24, 1.2)], 9).paint("canvasBlue")
        for i in range(4):
            m.lathe([(0.31 + 0.01 * i, 0.2 + i * 0.2), (0.33 + 0.01 * i, 0.26 + i * 0.2)], 9).paint("sunGold")
        m.lathe([(0.22, 1.16), (0.28, 1.4), (0.12, 1.6)], 9).paint("skinLight")
        m.ball(0.2).at(0, 1.56, 0.04).paint("skinLight")
        m.ball(0.23).scale(1, 0.9, 0.9).at(0, 1.62, -0.05).paint("hairGinger")
        m.box(0.34, 0.7, 0.16).at(0, 1.06, -0.2).paint("hairGinger")
        for x in (-0.08, 0.08):
            m.box(0.05, 0.05, 0.03).at(x, 1.76, 0.22).paint("eye")
        for side in (-1, 1):
            m.box(0.12, 0.5, 0.12).tilt(x=24, z=side * -28).at(side * 0.28, 1.0, 0.12).paint("skinLight")
        m.lathe([(0.2, 1.88), (0.24, 1.98)], 8).paint("sunGold")
    lady.tilt(x=8).at(0, 0.26, -0.06)
    label(m, 0.3, 1.0, 0.36)


@here("boot-row")
def boot_row(m, v):
    """Left boots, in order of size. There is a gap where a right one once stood and was sent away."""
    m.box(2.7, 0.1, 0.62).paint("crateDark")
    for i in range(7):
        if i == 4:
            m.box(0.22, 0.03, 0.36).at(-1.1 + i * 0.36, 0.1, 0.04).paint("fishBlue")
            continue
        size = 0.62 + i * 0.1
        colour = ("canvasRed", "sunGold", "post", "clothGreen", "post", "canvasBlue", "iron")[i]
        with m.group() as boot:
            m.box(0.2, 0.44, 0.2).at(0, 0.1, -0.08).paint(colour)
            m.box(0.2, 0.17, 0.42).at(0, 0, 0.05).paint(colour)
            m.box(0.23, 0.07, 0.23).at(0, 0.5, -0.08).paint("canvas")
        boot.scale(size).at(-1.1 + i * 0.36, 0.1, 0)


@here("umbrella-tub")
def umbrella_tub(m, v):
    m.lathe([(0.34, 0), (0.42, 0.7)], 9).paint("barrel")
    for y in (0.1, 0.5):
        m.lathe([(0.36 + y * 0.09, y), (0.37 + y * 0.09, y + 0.07)], 9).paint("iron")
    for i, colour in enumerate(("canvasRed", "poolTurquoise", "voidBlack", "sunGold", "clothPurple", "canvas")):
        a = i / 6 * math.tau
        with m.group() as one:
            m.cone(0.11, 0.9, 6).tilt(x=180).at(0, 1.0, 0).paint(colour)
            m.box(0.04, 0.34, 0.04).at(0, 1.0, 0).paint("trunk")
            m.box(0.14, 0.05, 0.05).at(0.05, 1.32, 0).paint("trunk")
        one.turn(math.degrees(a)).tilt(x=13).at(math.sin(a) * 0.14, 0.1, math.cos(a) * 0.14)
    label(m, 0.2, 0.5, 0.42)


@here("lost-tub")
def lost_tub(m, v):
    """A bath on feet. Somebody was in it. There is a duck."""
    for x in (-0.6, 0.6):
        for z in (-0.28, 0.28):
            m.ball(0.09).at(x, 0, z).paint("sunGold")
    m.lathe([(0.42, 0.14), (0.56, 0.4), (0.62, 0.66), (0.58, 0.66)], 12).scale(1.5, 1, 0.92).paint("paintWhite")
    m.cylinder(0.52, 0.03, 12).scale(1.5, 1, 0.92).at(0, 0.56, 0).paint("poolTurquoise")
    m.ball(0.1).at(0.2, 0.56, 0.08).paint("sunGold")
    m.ball(0.06).at(0.27, 0.7, 0.08).paint("sunGold")
    m.box(0.06, 0.03, 0.05).at(0.34, 0.74, 0.08).paint("coralOrange")
    label(m, -0.6, 0.4, 0.5, -10)


@here("large-egg")
def large_egg(m, v):
    """An egg as high as one's chest, in a nest of rope, under a small blanket."""
    for i in range(9):
        a = i / 9 * math.tau
        m.box(0.6, 0.18, 0.2).turn(math.degrees(a)).at(math.sin(a) * 0.56, 0.02 * (i % 2), math.cos(a) * 0.56).paint("rope" if i % 2 else "thatch")
    m.lathe([(0.26, 0.06), (0.46, 0.36), (0.44, 0.74), (0.26, 1.08), (0.08, 1.2)], 10).paint("poolFilm")
    for a, y, r in ((0.4, 0.5, 0.09), (1.4, 0.8, 0.07), (2.6, 0.44, 0.1), (3.9, 0.7, 0.08), (5.1, 0.52, 0.08), (5.9, 0.9, 0.06)):
        m.ball(r).at(math.sin(a) * 0.4 * (1.1 - (y - 0.4) * 0.4), y, math.cos(a) * 0.4 * (1.1 - (y - 0.4) * 0.4)).paint("poolMint")
    for i in range(3):
        m.box(0.3, 0.05, 0.56).tilt(x=34).at(-0.24 + i * 0.27, 0.86, 0.2).paint(("canvasRed", "canvas", "canvasRed")[i])
    label(m, 0.36, 0.3, 0.5, 20)


@here("crate-steps")
def crate_steps(m, v):
    """Crates for a stair up to the loft: its top at z = 0 and 1.4 m up, coming down along +z."""
    for i in range(5):
        high = 1.4 * (5 - i) / 5
        m.box(1.8, high, 0.36).at(0, 0, 0.18 + i * 0.36).paint(("crate", "crateDark", "plank", "crate", "crateDark")[i])
        m.box(1.86, 0.05, 0.08).at(0, high - 0.05, 0.34 + i * 0.36).paint("woodPale")


@here("not-lost-yet")
def not_lost_yet(m, v):
    """A tidy rack in the loft: a few hooks, few of them full, and a rod on the last."""
    m.box(3.2, 0.1, 0.5).at(0, 0, 0).paint("woodPale")
    m.box(3.2, 2.1, 0.08).at(0, 0, -0.2).paint("wallYellow")
    m.box(3.3, 0.12, 0.2).at(0, 2.06, -0.14).paint("trunk")
    m.box(3.0, 0.07, 0.3).at(0, 0.86, 0).paint("woodPale")
    m.lathe([(0.15, 0), (0.18, 0.1), (0.09, 0.22)], 8).at(-1.2, 0.93, 0).paint("canvasRed")
    m.box(0.16, 0.24, 0.08).at(-0.6, 0.93, 0).paint("clothGreen")
    m.cylinder(0.12, 0.2, 8).at(0, 0.93, 0).paint("glassPale")
    m.box(0.05, 0.05, 0.05).at(0, 1.0, 0).paint("coralRed").use("flame")
    # The rod.
    with m.group() as rod:
        m.box(0.05, 1.9, 0.05).paint("trunk")
        m.box(0.08, 0.34, 0.08).paint("rope")
        m.cylinder(0.08, 0.06, 7).tilt(z=90).at(0.05, 0.42, 0.04).paint("brass")
    rod.tilt(z=9).at(1.26, 0.12, 0.08)
    for x, y in ((-1.2, 0.62), (-0.6, 0.62), (0, 0.62), (1.1, 1.3), (0.55, 0.62)):
        label(m, x, y, 0.17)
    for x in (-1.2, -0.6, 0, 0.6, 1.2):
        m.box(0.05, 0.1, 0.14).at(x, 1.8, -0.1).paint("iron")


# --- Under the lane -----------------------------------------------------------------------------------------


@below("quay-mat-low")
def quay_mat_low(m, v):
    _mat(m)


@below("quay-flight")
def quay_flight(m, v):
    """Down 1.6 m in nine, its top at z = 0. Gold lies in the worn middle of every step."""
    count, tread, rise, wide = 9, 0.34, 1.6, 2.2
    each = rise / count
    for i in range(count):
        high = each * (count - i)
        m.box(wide, high, tread).at(0, 0, tread * (i + 0.5)).paint("rockDark" if i % 2 else "ashDark")
        m.box(0.3 + i * 0.09, 0.02, tread * 0.62).at(0.05, high - 0.01, tread * (i + 0.5)).paint("emberMid" if i > 5 else "clothMustard")


@below("grate-light")
def grate_light(m, v):
    """The light of the lane, let down through a grating: a pale window on the floor with bars in it."""
    m.box(1.7, 0.015, 1.15).paint("emberFilm")
    m.box(1.5, 0.02, 0.95).paint("lampPaper")
    for i in range(5):
        m.box(0.08, 0.026, 1.0).at(-0.6 + i * 0.3, 0, 0).paint("clothMustard")
    m.box(1.56, 0.026, 0.07).paint("clothMustard")
    m.light(0, 0.02, 0)


@below("gold-spill")
def gold_spill(m, v):
    """What shines in from the harbour: bands of its colour on the floor, brighter to the arch."""
    for i, (wide, deep, colour) in enumerate(((3.0, 0.62, "lampPaper"), (2.4, 0.8, "emberFilm"), (1.6, 0.7, "emberMid"))):
        m.box(wide, 0.02, deep).at(0, 0, sum((0.62, 0.8, 0.7)[:i]) + deep / 2 - 0.35).paint(colour)
    m.light(0, 0.01, 0.2)


def _arch(m, frame, glass, inner=None, high=1.95, half=0.65):
    m.box(half * 2 + 0.4, high, 0.12).at(0, 0, 0.02).paint(frame)
    m.cylinder(half + 0.2, 0.12, 12).tilt(x=90).at(0, high, -0.04).paint(frame)
    m.box(half * 2, high, 0.05).at(0, 0, 0.12).paint(glass).use("flame")
    m.cylinder(half, 0.05, 12).tilt(x=90).at(0, high, 0.12).paint(glass).use("flame")
    if inner:
        m.box(half * 2, 0.7, 0.03).at(0, 0, 0.16).paint(inner).use("flame")


@below("gold-arch", sits="wall")
def gold_arch(m, v):
    """The foot of the stair, and nothing to be seen beyond it but gold."""
    _arch(m, "rockLight", "emberFilm", "lampPaper")


@below("stair-arch", sits="wall")
def stair_arch(m, v):
    """The way back, dark, with a few steps in it."""
    m.box(1.8, 1.95, 0.12).at(0, 0, 0.02).paint("fenStone")
    m.cylinder(0.9, 0.12, 12).tilt(x=90).at(0, 1.95, -0.04).paint("fenStone")
    m.box(1.35, 1.92, 0.05).at(0, 0, 0.12).paint("voidBlack")
    m.cylinder(0.67, 0.05, 12).tilt(x=90).at(0, 1.92, 0.12).paint("voidBlack")
    for i in range(4):
        m.box(1.35, 0.18, 0.05).at(0, 0.02 + i * 0.26, 0.15 - i * 0.008).paint("clothMustard" if i < 2 else "peat")
    lantern(m, 0.42, 1.5, 0.24, size=0.9)


@below("lamp-arch", sits="wall")
def lamp_arch(m, v):
    """The arch to the lamplighters' room, with one lamp over it that somebody has always seen to."""
    m.box(1.8, 1.95, 0.12).at(0, 0, 0.02).paint("fenStoneTop")
    m.cylinder(0.9, 0.12, 12).tilt(x=90).at(0, 1.95, -0.04).paint("fenStoneTop")
    m.box(1.35, 1.92, 0.05).at(0, 0, 0.12).paint("inkIndigo")
    m.cylinder(0.67, 0.05, 12).tilt(x=90).at(0, 1.92, 0.12).paint("inkIndigo")
    for i in range(3):
        m.box(0.2, 0.16, 0.03).at(-0.4 + i * 0.4, 1.3, 0.15).paint("ghostCloth")
    m.box(0.08, 0.08, 0.5).at(0, 3.24, 0.22).paint("iron")
    lantern(m, 0, 2.84, 0.42, size=1.3)
    m.light(0, 2.9, 0.6)


@below("old-pier", sits="water")
def old_pier(m, v):
    """A short pier of boards older than the town, from z = 0 out 4.4 m. One walks on it."""
    for i in range(11):
        m.box(1.7 - 0.05 * (i % 3), 0.09, 0.36).at(0.02 * (i % 2), -0.06, 0.2 + i * 0.4).paint(("fenWood", "fenDeck", "thatch")[i % 3])
    for z in (1.0, 2.6, 4.2):
        for x in (-0.86, 0.86):
            m.cylinder(0.1, 0.9, 6).at(x, -0.7, z).paint("bogWood")
            m.lathe([(0.105, -0.3), (0.115, -0.2)], 6).at(x, 0, z).paint("sunGold")


@below("quay-steps")
def quay_steps(m, v):
    """Stone steps up to the raised quay: the top at z = 0 and 1.3 m up, coming down along +z."""
    for i in range(5):
        high = 1.3 * (5 - i) / 5
        m.box(2.2, high, 0.34).at(0, 0, 0.17 + i * 0.34).paint("fenStone" if i % 2 else "fenStoneTop")
        m.box(0.9, 0.02, 0.24).at(0.1, high - 0.008, 0.17 + i * 0.34).paint("fenStoneWet")


@below("drowned-post", sits="water")
def drowned_post(m, v):
    """A lamp post standing in the water up to its waist, and still alight."""
    m.cylinder(0.12, 2.5, 7, top=0.09).at(0, -0.5, 0).paint("bronzeDark")
    m.lathe([(0.2, -0.04), (0.17, 0.1)], 7).paint("sunGold")
    m.box(0.62, 0.08, 0.08).at(0.24, 1.96, 0).paint("bronzeDark")
    lantern(m, 0.46, 1.54, 0, size=1.45, frame="bronzeDark")
    m.light(0.46, 1.7, 0.2)


@below("drowned-boat", sits="water")
def drowned_boat(m, v):
    """A lamplighters' boat, sunk to her thwarts, with a row of lamps along her."""
    ring = lambda s, y: [(-0.0, y, -2.1 * s), (0.62 * s, y, -1.1 * s), (0.72 * s, y, 0.6 * s), (0.4 * s, y, 1.8 * s), (0, y, 2.2 * s), (-0.4 * s, y, 1.8 * s), (-0.72 * s, y, 0.6 * s), (-0.62 * s, y, -1.1 * s)]
    m.loft([ring(0.72, -0.5), ring(1.0, 0.24)]).tilt(z=9).paint("bronzeDark")
    m.loft([ring(0.9, 0.2), ring(0.9, 0.26)]).tilt(z=9).paint("emberMid")
    for z in (-0.9, 0.4):
        m.box(1.3, 0.07, 0.3).tilt(z=9).at(0, 0.27, z).paint("fenDeck")
    m.cylinder(0.07, 1.7, 6).tilt(z=9, x=6).at(0, 0.2, 1.0).paint("fenWood")
    lantern(m, -0.24, 1.7, 1.16, size=1.1, frame="bronzeDark")
    for z in (-1.4, -0.3):
        lantern(m, 0.1, 0.32, z, size=0.8, frame="bronzeDark")
    m.light(0, 0.7, 0)


@below("lamp-skiff")
def lamp_skiff(m, v):
    """Another, hauled up and never put back: her side open, her oars laid ready."""
    ring = lambda s, y: [(-0.0, y, -1.9 * s), (0.6 * s, y, -1.0 * s), (0.68 * s, y, 0.6 * s), (0.36 * s, y, 1.6 * s), (0, y, 1.95 * s), (-0.36 * s, y, 1.6 * s), (-0.68 * s, y, 0.6 * s), (-0.6 * s, y, -1.0 * s)]
    for z in (-0.9, 0.9):
        m.box(1.5, 0.16, 0.2).at(0, 0, z).paint("bogWood")
    m.loft([ring(0.66, 0.14), ring(1.0, 0.74)]).paint("mossBlueDark")
    m.loft([ring(1.03, 0.68), ring(1.03, 0.78)]).paint("sunGold")
    m.loft([ring(0.88, 0.7), ring(0.88, 0.79)]).paint("bogWood")
    for z in (-0.8, 0.5):
        m.box(1.1, 0.08, 0.26).at(0, 0.78, z).paint("fenDeck")
    for x in (-0.16, 0.18):
        m.box(0.07, 0.06, 2.8).turn(4 if x > 0 else -3).at(x, 0.87, 0).paint("fenDeck")
    lantern(m, 0, 0.8, 1.42, lit=False, size=1.0, frame="bronzeDark")


@below("old-crane")
def old_crane(m, v):
    """A treadwheel crane of black oak, its hook over the water along +z."""
    m.box(1.7, 0.16, 1.7).paint("fenStoneWet")
    m.box(0.36, 3.2, 0.36).at(0, 0.1, 0).paint("bogWood")
    m.box(0.26, 0.26, 3.0).tilt(x=-16).at(0, 3.1, 0.9).paint("bogWood")
    m.box(0.16, 1.7, 0.16).tilt(x=38).at(0, 1.9, 0.1).paint("fenRoot")
    m.cylinder(0.74, 0.5, 12).tilt(z=90).at(0.72, 1.2, -0.2).paint("fenRoot")
    m.cylinder(0.58, 0.52, 12).tilt(z=90).at(0.73, 1.2, -0.2).paint("belowRock")
    for i in range(6):
        m.box(0.54, 0.05, 1.2).tilt(x=0).turn(0).at(0.46, 1.2 - 0.02, -0.2).paint("bogWood") if i == 0 else None
    m.cylinder(0.2, 0.16, 9).tilt(z=90).at(0.08, 3.48, 2.16).paint("bronze")
    m.box(0.04, 1.9, 0.04).at(0, 1.6, 2.3).paint("rope")
    m.box(0.12, 0.2, 0.12).at(0, 1.42, 2.3).paint("iron")
    # What hangs on it: a basket of lamps that was never landed.
    m.lathe([(0.3, 0), (0.44, 0.4)], 8).at(0, 0.74, 2.3).paint("thatch")
    for i in range(3):
        a = i / 3 * math.tau
        lantern(m, math.sin(a) * 0.18, 1.02, 2.3 + math.cos(a) * 0.18, size=0.8, frame="bronzeDark")
    m.light(0, 1.1, 2.6)


@below("quay-face")
def quay_face(m, v):
    """The face of the raised quay, 6.4 m of it: great blocks, rings to tie up to, and gold in every joint near the foot."""
    for j in range(2):
        for i in range(5):
            x = -2.56 + i * 1.28 + (0.3 if j else -0.02)
            wide = 1.2 if abs(x) < 2.5 else 0.94
            x = max(-3.2 + wide / 2, min(3.2 - wide / 2, x))
            m.box(wide, 0.56, 0.1).at(x, 0.04 + j * 0.62, 0.05).paint(("fenStone", "fenStoneWet", "mossBlueDark")[(i * 2 + j) % 3])
    m.box(6.4, 0.1, 0.22).at(0, 1.24, 0.06).paint("fenStoneTop")
    m.box(6.3, 0.05, 0.04).at(0, 0.0, 0.12).paint("emberMid")
    for x in (-2.0, 0.6, 2.4):
        m.box(0.08, 0.34, 0.04).at(x, 0.62, 0.12).paint("sunGold")
        m.lathe([(0.16, 0), (0.2, 0.04), (0.16, 0.08)], 8).tilt(x=90).at(x, 0.52, 0.12).paint("bronzeDark")
    for x, long in ((-1.3, 0.5), (1.5, 0.7), (-2.8, 0.36)):
        m.box(0.2, long, 0.04).at(x, 1.2 - long, 0.12).paint("fenMoss")


@below("old-lamp-line", sits="free")
def old_lamp_line(m, v):
    """
    A rope of lamps across the water, 11.6 m along z and 4 m up, as they still
    hang over the lane above. Its posts stand on the stones at both ends.
    """
    reach, high, sag = 5.8, 3.9, 1.0
    for z, foot in ((-reach, 1.3), (reach, 0.0)):
        m.cylinder(0.1, high - foot, 6, top=0.07).at(0, foot, z).paint("bogWood")
        m.lathe([(0.16, foot), (0.13, foot + 0.2)], 6).paint("bronzeDark").at(0, 0, z)
    spots = []
    for i in range(11):
        t = -1 + i / 5
        spots.append((high - 0.1 - sag * (1 - t * t), t * reach))
    for (ya, za), (yb, zb) in zip(spots, spots[1:]):
        long = math.hypot(yb - ya, zb - za)
        m.box(0.05, long, 0.05).tilt(x=math.degrees(math.atan2(zb - za, yb - ya))).at(0, ya, za).paint("rope")
    for i, (y, z) in enumerate(spots[1:-1]):
        if i % 4 == 2:
            continue
        lantern(m, 0, y - 0.44, z, size=1.0 if i % 2 else 1.25, frame="bronzeDark")
        if i % 3 == 1:
            m.light(0, y - 0.3, z)


@below("old-bollard")
def old_bollard(m, v):
    m.lathe([(0.26, 0), (0.22, 0.4), (0.32, 0.5), (0.3, 0.64), (0.14, 0.7)], 9).paint("bronzeDark")
    for y in (0.12, 0.2):
        m.lathe([(0.25, y), (0.27, y + 0.05), (0.25, y + 0.09)], 9).paint("rope")
    m.lathe([(0.325, 0.5), (0.33, 0.56)], 9).paint("sunGold")


@below("lamp-crates")
def lamp_crates(m, v):
    """Lamps that were packed to go up when the lane was built, and never did."""
    m.box(0.9, 0.7, 0.7).paint("fenWood")
    m.box(0.94, 0.08, 0.74).at(0, 0.3, 0).paint("bogWood")
    m.box(0.74, 0.56, 0.6).turn(20).at(0.12, 0.7, 0.02).paint("fenDeck")
    m.box(0.7, 0.5, 0.62).turn(-14).at(-0.84, 0, 0.2).paint("fenDeck")
    lantern(m, -0.86, 0.5, 0.2, lit=False, size=1.1, frame="bronzeDark", turn=20)
    lantern(m, 0.06, 1.26, 0, size=1.0, frame="bronzeDark", turn=-10)


@below("old-bench")
def old_bench(m, v):
    m.box(2.2, 0.12, 0.6).at(0, 0.44, 0).paint("fenStoneTop")
    for x in (-0.8, 0.8):
        m.box(0.3, 0.44, 0.5).at(x, 0, 0).paint("fenStone")
    m.box(0.36, 0.06, 0.28).turn(12).at(0.5, 0.56, 0).paint("canvas")
    m.cylinder(0.08, 0.13, 7).at(0.12, 0.56, 0.05).paint("paintBlue")


def half_disc(m, radius, thick, sides=9):
    """The round top of an arch, its foot at y = 0 and its back at z = 0."""
    ring = lambda z: [(math.cos(i / sides * math.pi) * radius, math.sin(i / sides * math.pi) * radius, z) for i in range(sides + 1)]
    return m.loft([ring(0), ring(thick)])


@below("town-arch", 2, sits="wall")
def town_arch(m, v):
    """What holds the lane up: a brick arch let into the old quay, and through it more dark, with a small light."""
    half, high = 1.5, 1.35
    m.box(half * 2 + 0.7, high, 0.18).at(0, 0, 0.0).paint("kilnBrick")
    half_disc(m, half + 0.35, 0.18).at(0, high, 0).paint("kilnBrick")
    m.box(half * 2, high, 0.06).at(0, 0, 0.16).paint("voidBlack")
    half_disc(m, half, 0.06).at(0, high, 0.16).paint("voidBlack")
    for i in range(9):
        a = math.radians(-80 + i * 20)
        m.box(0.3, 0.34, 0.06).tilt(z=math.degrees(a)).at(math.sin(a) * (half + 0.03), high + math.cos(a) * (half + 0.03), 0.18).paint("roofDark" if i % 2 else "gardenWall")
    if v:
        m.box(0.3, 0.42, 0.03).at(-0.5, 1.0, 0.23).paint("lantern").use("flame")
        m.box(0.12, 0.3, 0.03).at(0.7, 0.6, 0.23).paint("emberMid").use("flame")
    else:
        for i in range(3):
            m.cylinder(0.3, 0.7, 8).tilt(x=90).at(-0.7 + i * 0.7, 0.32, 0.0).paint("bogWood")
        m.cylinder(0.3, 0.7, 8).tilt(x=90).at(-0.35, 0.86, 0.0).paint("fenRoot")
        m.cylinder(0.3, 0.7, 8).tilt(x=90).at(0.35, 0.86, 0.0).paint("fenRoot")


@below("water-mark", sits="wall")
def water_mark(m, v):
    """How high the light has stood, year by year, with a line cut for each and a gilt one for the best."""
    m.box(2.6, 3.0, 0.06).at(0, 0.4, 0.03).paint("fenStone")
    for i in range(11):
        gilt = i == 7
        long = 2.2 if gilt else (0.7 + 0.32 * ((i * 5) % 4))
        m.box(long, 0.07, 0.04).at(-1.1 + long / 2, 0.62 + i * 0.25, 0.07).paint("sunGold" if gilt else "fenStoneWet")


# --- Everybody who lit it -------------------------------------------------------------------------------------------


def _racks(m, v, lit):
    """Where the lanterns of a rack hang: the same whether they burn or not."""
    kinds = ("iron", "brass", "bronzeDark", "roofDark", "post")
    for row, y in enumerate((0.42, 1.16, 1.9)):
        for i in range(7):
            k = i * 3 + row * 5 + v * 4
            size = (0.86, 1.12, 0.98, 1.2)[k % 4]
            x = -1.38 + i * 0.46 + 0.06 * ((k * 7) % 3 - 1)
            yield x, y + 0.42 - 0.38 * size, 0.24, size, kinds[k % 5]


@below("lamp-rack", 2)
def lamp_rack(m, v):
    """Three rails of old lanterns, no two alike, each with a name on a paper tag. All of them are out."""
    for x in (-1.6, 1.6):
        m.box(0.14, 2.6, 0.5).at(x, 0, 0).paint("bogWood")
    m.box(3.34, 2.4, 0.06).at(0, 0.1, -0.16).paint("inkIndigo")
    for y in (0.88, 1.62, 2.36):
        m.box(3.2, 0.09, 0.12).at(0, y, 0.24).paint("fenRoot")
    for x, y, z, size, frame in _racks(m, v, False):
        lantern(m, x, y, z, lit=False, size=size * 0.92, frame=frame)
        m.box(0.03, 0.09, 0.03).at(x, y + 0.4 * size * 0.92, z).paint("iron")
        m.box(0.11, 0.08, 0.02).at(x + 0.08, y - 0.06, z + 0.13).paint("canvas")


@below("lamp-rack-lit", 2, sits="free")
def lamp_rack_lit(m, v):
    """The light in all of them."""
    for x, y, z, size, _ in _racks(m, v, True):
        s = size * 0.92
        m.box(0.2 * s, 0.25 * s, 0.2 * s).at(x, y + 0.035 * s, z).paint("lantern").use("flame")


@below("own-hook")
def own_hook(m, v):
    """One hook on a post by itself, with an empty tag."""
    m.box(0.6, 0.1, 0.5).paint("bogWood")
    m.box(0.13, 2.0, 0.13).at(0, 0.08, 0).paint("fenRoot")
    m.box(0.5, 0.1, 0.1).at(0.2, 1.96, 0).paint("fenRoot")
    m.box(0.04, 0.16, 0.04).at(0.4, 1.82, 0).paint("iron")
    m.box(0.14, 0.1, 0.02).at(0.1, 1.5, 0.08).paint("canvas")


@below("own-lamp", sits="free")
def own_lamp(m, v):
    """The player's own lamp on it, and with it every other."""
    lantern(m, 0.4, 1.3, 0, size=1.4, frame="sunGold")
    m.box(0.14, 0.1, 0.03).at(0.1, 1.5, 0.08).paint("sunGold")
    for i, x in enumerate((-5.1, -1.7, 1.7, 5.1)):
        with m.group() as rack:
            lamp_rack_lit(m, i % 2)
        rack.at(x, 0, -0.35)


# --- Out of doors -------------------------------------------------------------------------------------------------------


def _old_lamp(m):
    """An iron post with a crossbar for a ladder, and a six-sided glass on top that is dark."""
    m.lathe([(0.24, 0), (0.24, 0.12), (0.15, 0.2), (0.12, 0.5), (0.07, 0.62)], 8).paint("rockDark")
    m.cylinder(0.06, 1.9, 6).at(0, 0.5, 0).paint("iron")
    m.box(0.56, 0.05, 0.05).at(0, 2.02, 0).paint("iron")
    m.lathe([(0.08, 2.3), (0.15, 2.4), (0.25, 2.84), (0.22, 2.86)], 6).paint("lanternUnlit")
    for i in range(3):
        a = (i / 3 + 1 / 12) * math.tau
        m.box(0.03, 0.46, 0.03).at(math.cos(a) * 0.21, 2.4, math.sin(a) * 0.21).paint("iron")
    m.lathe([(0.3, 2.84), (0.2, 2.98), (0.06, 3.08), (0.06, 3.16)], 6).paint("iron")


@outside("old-lamp")
def old_lamp(m, v):
    _old_lamp(m)


@outside("old-lamp-flame", sits="free")
def old_lamp_flame(m, v):
    """What is seen of it while it burns."""
    m.lathe([(0.1, 2.34), (0.17, 2.42), (0.27, 2.82), (0.2, 2.84)], 6).paint("lantern").use("flame")
    m.lathe([(0.07, 2.44), (0.11, 2.52), (0.0, 2.8)], 5).paint("sparkWhite").use("flame")


@outside("ivy-lamp")
def ivy_lamp(m, v):
    """One more of them, grown over to the glass."""
    _old_lamp(m)
    m.ball(0.42).scale(1, 0.7, 1).at(0, -0.1, 0).paint("leaves")
    for i in range(12):
        a, y = i * 2.2, 0.35 + i * 0.17
        m.ball(0.2 if i % 2 else 0.16).scale(1.1, 0.8, 1.1).at(math.sin(a) * 0.13, y, math.cos(a) * 0.13).paint("leavesLight" if i % 3 == 0 else "leaves")
    m.ball(0.24).scale(1.2, 0.7, 1.2).at(0.08, 2.72, 0).paint("leaves")


@outside("lamp-barrow")
def lamp_barrow(m, v):
    """The lamplighter's handcart: oil cans, a box of wicks, a ladder, and the long pole in its rest."""
    for z in (-0.42, 0.42):
        m.cylinder(0.34, 0.07, 12).tilt(x=90).at(-0.3, 0.34, z - 0.03).paint("paintRed")
        m.cylinder(0.1, 0.1, 7).tilt(x=90).at(-0.3, 0.34, z - 0.04).paint("sunGold")
    m.box(1.7, 0.1, 0.74).at(0, 0.5, 0).paint("canvasBlue")
    for z in (-0.36, 0.36):
        m.box(1.7, 0.26, 0.06).at(0, 0.58, z).paint("canvasBlue")
        m.box(0.7, 0.07, 0.07).at(1.1, 0.62, z).paint("woodPale")
    m.box(0.08, 0.5, 0.08).at(0.6, 0, 0).paint("trunk")
    for i in range(3):
        m.lathe([(0.14, 0), (0.15, 0.26), (0.06, 0.36), (0.06, 0.44)], 7).at(-0.62 + i * 0.32, 0.6, -0.12).paint("brass")
    m.box(0.42, 0.24, 0.34).at(0.46, 0.6, 0.02).paint("crate")
    m.box(0.3, 0.06, 0.24).at(0.46, 0.84, 0.02).paint("paintWhite")
    # The pole stands in a rest at its end, a small flame at the top.
    m.box(0.14, 0.5, 0.14).at(-0.92, 0.42, 0).paint("trunk")
    m.box(0.05, 2.0, 0.05).at(-0.92, 0.5, 0).paint("woodPale")
    m.box(0.11, 0.12, 0.11).at(-0.92, 2.46, 0).paint("brass")
    m.lathe([(0.05, 0), (0.08, 0.08), (0.0, 0.26)], 5).at(-0.92, 2.56, 0).paint("lantern").use("flame")
    m.light(-0.92, 2.6, 0)


@outside("lighting-pole", sits="free")
def lighting_pole(m, v):
    """The pole in a hand, held at its origin."""
    m.box(0.045, 2.1, 0.045).at(0, -0.5, 0).paint("woodPale")
    m.box(0.1, 0.12, 0.1).at(0, 1.56, 0).paint("brass")
    m.box(0.13, 0.04, 0.03).at(0.06, 1.62, 0).paint("brass")
    m.lathe([(0.05, 0), (0.09, 0.09), (0.0, 0.3)], 5).at(0, 1.66, 0).paint("lantern").use("flame")
    m.lathe([(0.03, 0.02), (0.05, 0.08), (0.0, 0.18)], 5).at(0, 1.67, 0).paint("sparkWhite").use("flame")


@outside("low-door")
def low_door(m, v):
    """
    A low stone hood over a stair, its two iron leaves to +z, and three lamps
    over them that are out. Warm light comes in under the iron.
    """
    m.box(3.0, 0.24, 2.5).at(0, 0, 0).paint("rockDark")
    m.box(2.7, 1.72, 2.2).at(0, 0.2, 0).paint("fenStone")
    for i in range(5):
        for j in range(3):
            if (i * 3 + j * 5) % 4 == 0:
                m.box(0.46, 0.4, 0.05).at(-1.08 + i * 0.54, 0.34 + j * 0.52, 1.1).paint("fenStoneTop")
                m.box(0.05, 0.4, 0.44).at(1.35, 0.34 + j * 0.52, -0.86 + i * 0.44).paint("fenStoneTop")
    m.prism(3.1, 0.62, 2.6).at(0, 1.92, 0).paint("fenStoneWet")
    m.box(2.0, 1.62, 0.12).at(0, 0.2, 1.08).paint("fenStoneWet")
    for x in (-0.43, 0.43):
        m.box(0.8, 1.42, 0.1).at(x, 0.24, 1.14).paint("iron")
        for y in (0.42, 1.24):
            m.box(0.82, 0.12, 0.05).at(x, y, 1.2).paint("rockDark")
        for i in (-1, 1):
            m.box(0.07, 0.07, 0.03).at(x + i * 0.26, 0.45, 1.24).paint("rockLight")
            m.box(0.07, 0.07, 0.03).at(x + i * 0.26, 1.27, 1.24).paint("rockLight")
        m.cylinder(0.09, 0.05, 8).tilt(x=90).at(x * 0.36, 0.84, 1.2).paint("brass")
    m.box(1.72, 0.06, 0.05).at(0, 0.2, 1.2).paint("lantern").use("flame")
    m.box(1.5, 0.015, 0.5).at(0, 0.0, 1.62).paint("emberFilm")
    # The hooks and their dark lamps.
    for i, x in enumerate((-0.72, 0, 0.72)):
        y = 2.1 if i == 1 else 1.92
        m.box(0.05, 0.05, 0.32).at(x, y + 0.42, 1.28).paint("iron")
        m.box(0.05, 0.42, 0.05).at(x, y + 0.02, 1.14).paint("iron")
        m.box(0.2, 0.04, 0.2).at(x, y - 0.02 + 0.02, 1.42).paint("iron")
        m.box(0.15, 0.2, 0.15).at(x, y + 0.04, 1.42).paint("ghostCloth")
        m.pyramid(0.24, 0.12, 0.24).at(x, y + 0.24, 1.42).paint("iron")


@outside("lane-grate")
def lane_grate(m, v):
    """An iron grating in the paving, with light under it."""
    m.box(1.5, 0.04, 1.0).paint("rockDark")
    m.box(1.26, 0.045, 0.78).paint("sunGold").use("lamp")
    for i in range(6):
        m.box(0.09, 0.06, 0.82).at(-0.52 + i * 0.208, 0, 0).paint("iron")
    m.box(1.3, 0.055, 0.07).paint("iron")


@outside("harbour-mark", 2, sits="water")
def harbour_mark(m, v):
    """A mark on a rock that boats come in by: a red can to one side of the bay, a green cone to the other."""
    m.rock(1.5, 0.25).scale(1.2, 0.85, 1).at(0, -0.1, 0).paint("rockDark")
    m.cylinder(0.5, 0.5, 8, top=0.42).at(0, 0.7, 0).paint("rock")
    colour = ("paintRed", "leaves")[v]
    m.cylinder(0.3, 1.4, 8, top=0.24).at(0, 1.2, 0).paint(colour)
    m.cylinder(0.29, 0.34, 8, top=0.28).at(0, 1.7, 0).paint("paintWhite")
    if v == 0:
        m.cylinder(0.26, 0.4, 8).at(0, 2.86, 0).paint(colour)
    else:
        m.cone(0.34, 0.52, 8).at(0, 2.86, 0).paint(colour)
    m.box(0.3, 0.3, 0.3).at(0, 2.58, 0).paint(("coralRed", "reedGlow")[v]).use("lamp")
    m.light(0, 2.7, 0)


@outside("harbour-hand", sits="free")
def harbour_hand(m, v):
    """
    At five o'clock: the shutter of the harbourmaster's hut a little way up, a
    warm light under it, a sleeve with gold on it, and a cup of tea. It is set
    where the hut stands.
    """
    m.box(1.96, 0.62, 0.05).at(0, 1.42, 1.72).paint("woodPale")
    for i in range(3):
        m.box(1.96, 0.05, 0.03).at(0, 1.5 + i * 0.18, 1.76).paint("plankDark")
    m.box(1.96, 0.24, 0.04).at(0, 1.16, 1.72).paint("windowLit").use("flame")
    m.box(0.2, 0.14, 0.42).at(-0.1, 1.17, 1.92).paint("clothNavy")
    for i in range(2):
        m.box(0.22, 0.155, 0.05).at(-0.1, 1.165, 1.98 + i * 0.1).paint("sunGold")
    m.box(0.15, 0.1, 0.16).at(-0.1, 1.19, 2.18).paint("skinMid")
    m.lathe([(0.12, 0), (0.13, 0.02)], 8).at(0.24, 1.15, 1.98).paint("paintWhite")
    m.lathe([(0.06, 0), (0.09, 0.12)], 8).at(0.24, 1.17, 1.98).paint("paintBlue")


# --- What quests leave ------------------------------------------------------------------------------------------------------


def left(name, sits="ground"):
    return model(name, "quests", sits=sits)


@left("door-light", sits="free")
def low_light(m, v):
    """A light from far off, in one of the lamps over the low door."""
    m.box(0.19, 0.24, 0.19).at(0, -0.05, 0).paint("lantern").use("flame")
    m.box(0.09, 0.14, 0.21).at(0, 0, 0).paint("sparkWhite").use("flame")


@left("toy-boat", sits="water")
def toy_boat(m, v):
    """The Unsinkable, on the pond."""
    m.box(0.34, 0.16, 0.8).at(0, -0.04, 0).paint("paintRed")
    m.prism(0.34, 0.24, 0.16).tilt(x=90).at(0, 0.04, 0.4).paint("paintRed")
    m.box(0.36, 0.05, 0.82).at(0, 0.1, 0).paint("paintWhite")
    m.box(0.05, 0.86, 0.05).at(0, 0.12, 0.08).paint("woodPale")
    m.pyramid(0.04, 0.66, 0.62).at(0, 0.24, -0.04).paint("canvas")
    m.box(0.14, 0.09, 0.03).at(0, 0.94, 0.0).paint("sunGold")


@left("tin-cock", sits="free")
def tin_cock(m, v):
    """A cock of painted tin on a pole, for a roof."""
    m.box(0.07, 0.9, 0.07).paint("iron")
    m.box(0.72, 0.05, 0.05).at(0, 0.5, 0).paint("iron")
    m.box(0.05, 0.05, 0.72).at(0, 0.5, 0).paint("iron")
    m.box(0.09, 0.3, 0.5).at(0, 0.9, 0).paint("paintRed")
    m.box(0.09, 0.5, 0.2).tilt(x=-28).at(0, 1.0, -0.3).paint("sunGold")
    m.box(0.09, 0.26, 0.2).at(0, 1.14, 0.2).paint("paintRed")
    m.box(0.1, 0.12, 0.22).at(0, 1.38, 0.2).paint("coralRed")
    m.box(0.07, 0.07, 0.14).at(0, 1.24, 0.34).paint("sunGold")


@left("nells-parasol")
def nells_parasol(m, v):
    """A parasol in blue and white, planted in the sand, with a towel in its shade."""
    m.box(0.07, 2.1, 0.07).tilt(z=8).paint("woodPale")
    with m.group() as shade:
        for i in range(8):
            a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
            m.loft([[(0, 0.5, 0)] * 4, [(math.sin(a) * 1.15, 0, math.cos(a) * 1.15), (math.sin(b) * 1.15, 0, math.cos(b) * 1.15), (math.sin(b) * 1.13, -0.06, math.cos(b) * 1.13), (math.sin(a) * 1.13, -0.06, math.cos(a) * 1.13)]]).paint("canvasBlue" if i % 2 else "paintWhite")
        m.ball(0.08).at(0, 0.44, 0).paint("sunGold")
    shade.tilt(z=8).at(-0.27, 1.72, 0)
    m.box(0.8, 0.03, 1.5).turn(16).at(0.7, 0, 0.35).paint("canvas")
    for z in (-0.3, 0.3):
        m.box(0.81, 0.034, 0.16).turn(16).at(0.7 + z * 0.27, 0, 0.35 + z).paint("canvasRed")
