"""
Furniture for the aquarium halls (task 5.98), in FURNITURE of packages/content:
what each piece costs, how much floor it takes and where its seats are.

A piece faces +z and stands within the size its row in the game data gives it.
What the player paints is `tint`; the rest keeps its own colours. The seats'
heights there are the tops of the cushions here. A rug lies within 0.05 of the
floor, and the page draws the hands of the clock with `piece-clock-hand`.
"""

import math

from kit import model

GROUP = "aquarium"


def piece(name, sits="ground"):
    return model("piece-" + name, GROUP, sits=sits)


def slab(m, x0, z0, x1, z1, y0, y1):
    """A flat box between two corners."""
    return m.box(x1 - x0, y1 - y0, z1 - z0).at((x0 + x1) / 2, y0, (z0 + z1) / 2)


def dyed(shape, color="canvasRed"):
    return shape.paint(color).use("tint")


def legs(m, x, z, height, paint, thick=0.08):
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box(thick, height, thick).at(sx * x, 0, sz * z).paint(paint)


@piece("keg-stool")
def keg_stool(m, v):
    m.lathe([(0.21, 0), (0.27, 0.16), (0.27, 0.34), (0.23, 0.5)], 8).paint("barrel")
    for y in (0.08, 0.36):
        m.cylinder(0.275, 0.05, 8).at(0, y, 0).paint("iron")
    dyed(m.lathe([(0.24, 0.5), (0.28, 0.55), (0.24, 0.6)], 8))


@piece("tub-palm")
def tub_palm(m, v):
    dyed(m.lathe([(0.25, 0), (0.35, 0.44), (0.35, 0.5)], 8))
    for y in (0.1, 0.34):
        m.cylinder(0.3 + y * 0.16, 0.05, 8).at(0, y, 0).paint("iron")
    m.cylinder(0.3, 0.02, 8).at(0, 0.49, 0).paint("peat")
    # A stem that leans, in rings.
    for i in range(5):
        m.cylinder(0.075 - i * 0.006, 0.24, 6, top=0.055).at(i * 0.025, 0.48 + i * 0.2, 0).paint(
            "shoreTrunk" if i % 2 else "shoreTrunkDark"
        )
    for i in range(7):
        a = math.radians(i * 360 / 7 + 10)
        c, s = math.cos(a), math.sin(a)
        rows = []
        for t, y, w in ((0.03, 1.46, 0.03), (0.2, 1.66, 0.1), (0.4, 1.62, 0.09), (0.56, 1.38, 0.01)):
            x, z = 0.1 + c * t * 0.86, s * t * 0.86
            rows.append([
                (x - s * w, y, z + c * w), (x, y + 0.045, z), (x + s * w, y, z - c * w), (x, y - 0.015, z),
            ])
        m.loft(rows).paint("palmLeaf" if i % 2 else "leavesLight")


@piece("wing-chair")
def wing_chair(m, v):
    legs(m, 0.38, 0.34, 0.16, "door")
    dyed(slab(m, -0.46, -0.42, 0.46, 0.42, 0.16, 0.42))
    slab(m, -0.31, -0.26, 0.31, 0.44, 0.42, 0.58).paint("canvas").bevel(0.03)
    dyed(m.box(0.92, 0.98, 0.18).tilt(x=-6).at(0, 0.4, -0.33)).bevel(0.05)
    for side in (-1, 1):
        dyed(slab(m, side * 0.39 - 0.08, -0.34, side * 0.39 + 0.08, 0.43, 0.42, 0.74))
        # The wings, by the ears.
        dyed(m.box(0.12, 0.5, 0.34).turn(side * -10).at(side * 0.4, 0.8, -0.2)).bevel(0.03)
        m.box(0.17, 0.05, 0.05).at(side * 0.39, 0.62, 0.43).paint("brass")
    for x in (-0.2, 0, 0.2):
        m.box(0.05, 0.05, 0.03).at(x, 0.98, -0.255).paint("brass")


@piece("round-rug")
def round_rug(m, v):
    """Rings of plaited line: the painted ones and the bare."""
    for radius, top, paint in (
        (1.18, 0.02, None), (1.0, 0.026, "canvas"), (0.86, 0.032, None),
        (0.6, 0.038, "rope"), (0.46, 0.044, None), (0.2, 0.05, "canvas"),
    ):
        ring = m.cylinder(radius, top, 14)
        ring.paint(paint) if paint else dyed(ring)
    m.stands()


@piece("mess-table")
def mess_table(m, v):
    m.cylinder(0.12, 0.7, 6).paint("post")
    for turn in (45, 135):
        m.box(0.95, 0.1, 0.14).turn(turn).paint("post")
    m.cylinder(0.56, 0.07, 10).at(0, 0.68, 0).paint("plank")
    # The rim that nothing slides over.
    for i in range(10):
        a = i * 36 + 18
        with m.group() as bit:
            dyed(m.box(0.36, 0.13, 0.05).at(0, 0, 0.545))
        bit.turn(a).at(0, 0.68, 0)
    m.cylinder(0.17, 0.03, 8).at(-0.18, 0.75, 0.1).paint("paintWhite")
    m.cylinder(0.07, 0.13, 7).at(0.24, 0.75, -0.14).paint("clothNavy")
    m.lathe([(0.05, 0), (0.08, 0.06), (0.05, 0.12)], 6).at(0.12, 0.75, 0.26).paint("coralOrange")


@piece("reading-lamp")
def reading_lamp(m, v):
    m.cylinder(0.22, 0.06, 8).paint("iron")
    m.cylinder(0.035, 1.42, 6).at(0, 0.06, 0).paint("brass")
    m.ball(0.06).at(0, 0.78, 0).paint("brass")
    dyed(m.lathe([(0.24, 1.38), (0.13, 1.72)], 8))
    m.cylinder(0.2, 0.02, 8).at(0, 1.365, 0).paint("lantern").use("lamp")
    m.box(0.02, 0.2, 0.02).at(0.15, 1.18, 0.1).paint("brass")
    m.light(0, 1.3, 0)


@piece("long-runner")
def long_runner(m, v):
    dyed(slab(m, -1.55, -0.54, 1.55, 0.54, 0, 0.022))
    for side in (-1, 1):
        slab(m, -1.55, side * 0.42 - 0.05, 1.55, side * 0.42 + 0.05, 0, 0.032).paint("canvas")
        slab(m, side * 1.48 - 0.05, -0.54, side * 1.48 + 0.05, 0.54, 0, 0.034).paint("canvas")
        for i in range(6):
            z = -0.45 + i * 0.18
            slab(m, side * 1.6 - 0.05, z - 0.03, side * 1.6 + 0.05, z + 0.03, 0, 0.018).paint("rope")
    # Waves down the middle.
    for i in range(7):
        m.box(0.24, 0.036, 0.24).turn(45).at(-1.14 + i * 0.38, 0, 0).paint("canvas")
        m.box(0.12, 0.042, 0.12).turn(45).at(-1.14 + i * 0.38, 0, 0).paint("brass")
    m.stands()


@piece("log-shelf")
def log_shelf(m, v):
    for side in (-1, 1):
        slab(m, side * 0.75 - 0.04, -0.23, side * 0.75 + 0.04, 0.21, 0, 1.6).paint("plankDark")
    slab(m, -0.75, -0.23, 0.75, -0.19, 0.06, 1.6).paint("door")
    for y in (0.08, 0.58, 1.08, 1.56):
        slab(m, -0.76, -0.22, 0.76, 0.22, y, y + 0.06).paint("plank")
    # Logbooks: the painted ones between others, some leaning, with gaps where one is out.
    spines = ("tint", "clothNavy", "tint", "bootLeather", "ivoryDark", "tint", "clothMustard", "tint", "door")
    for row, y in enumerate((0.14, 0.64, 1.14)):
        x = -0.68
        for i in range(12):
            wide = (0.09, 0.12, 0.08, 0.1)[(i + row) % 4]
            if x + wide > 0.68:
                break
            if (i * 5 + row * 3) % 11 != 4:
                tall = 0.3 + 0.03 * ((i * 7 + row) % 4)
                book = m.box(wide - 0.012, tall, 0.28).at(x + wide / 2, y, -0.02)
                paint = spines[(i * 4 + row * 2) % 9]
                dyed(book) if paint == "tint" else book.paint(paint)
            x += wide
    m.lathe([(0.09, 0), (0.12, 0.08), (0.06, 0.2), (0.08, 0.24)], 7).at(0.5, 1.62, 0).paint("bronze")


@piece("settle")
def settle(m, v):
    for x in (-1.0, 0, 1.0):
        for z in (-0.34, 0.34):
            m.box(0.1, 0.2, 0.1).at(x, 0, z).paint("door")
    slab(m, -1.1, -0.43, 1.1, 0.43, 0.2, 0.4).paint("plankDark")
    for x in (-0.62, 0, 0.62):
        dyed(slab(m, x - 0.29, -0.24, x + 0.29, 0.44, 0.4, 0.58)).bevel(0.04)
        dyed(m.box(0.58, 0.5, 0.14).tilt(x=-8).at(x, 0.58, -0.28)).bevel(0.04)
    slab(m, -1.1, -0.45, 1.1, -0.36, 0.4, 1.16).paint("plankDark")
    slab(m, -1.13, -0.47, 1.13, -0.33, 1.14, 1.22).paint("plank")
    for side in (-1, 1):
        slab(m, side * 1.03 - 0.09, -0.4, side * 1.03 + 0.09, 0.42, 0.4, 0.76).paint("plankDark")
        slab(m, side * 1.03 - 0.11, -0.4, side * 1.03 + 0.11, 0.45, 0.76, 0.82).paint("plank")
    m.box(0.34, 0.3, 0.12).tilt(x=-20, z=14).at(-0.72, 0.6, -0.12).paint("canvas")


@piece("chart-table")
def chart_table(m, v):
    legs(m, 0.82, 0.38, 0.72, "post", 0.1)
    slab(m, -0.82, -0.05, 0.82, 0.05, 0.16, 0.24).paint("post")
    dyed(slab(m, -0.86, -0.44, 0.86, 0.44, 0.56, 0.72))
    slab(m, -0.93, -0.48, 0.93, 0.48, 0.72, 0.79).paint("plank")
    for x in (-0.45, 0.45):
        slab(m, x - 0.09, 0.44, x + 0.09, 0.47, 0.62, 0.66).paint("brass")
    # The chart: a coast nobody knows, a course and a compass.
    slab(m, -0.6, -0.34, 0.5, 0.34, 0.79, 0.8).paint("ivoryLight")
    slab(m, -0.55, -0.29, 0.45, 0.29, 0.8, 0.806).paint("poolMint")
    for x, z, w, d in ((-0.4, -0.12, 0.2, 0.26), (-0.28, -0.2, 0.2, 0.12), (0.28, 0.14, 0.24, 0.18), (0.05, -0.18, 0.1, 0.08)):
        m.box(w, 0.012, d).at(x, 0.803, z).paint("sand")
    for x, z in ((-0.2, 0.02), (-0.08, 0.07), (0.04, 0.09), (0.13, 0.12)):
        m.box(0.05, 0.014, 0.03).at(x, 0.803, z).paint("paintRed")
    m.cylinder(0.05, 0.98, 6).tilt(z=90).at(0.46, 0.84, -0.42).paint("ivory")
    m.cylinder(0.09, 0.07, 8).at(0.72, 0.79, 0.22).paint("brass")
    m.cylinder(0.07, 0.01, 8).at(0.72, 0.86, 0.22).paint("paintWhite")
    m.box(0.02, 0.012, 0.1).turn(30).at(0.72, 0.867, 0.22).paint("paintRed")
    m.cylinder(0.04, 0.16, 6).at(-0.78, 0.79, -0.32).paint("ivoryLight")
    m.box(0.03, 0.06, 0.03).at(-0.78, 0.95, -0.32).paint("lantern").use("flame")


@piece("tall-clock")
def tall_clock(m, v):
    dyed(slab(m, -0.3, -0.22, 0.3, 0.22, 0, 0.42))
    slab(m, -0.32, -0.24, 0.32, 0.24, 0.42, 0.48).paint("plank")
    dyed(slab(m, -0.21, -0.17, 0.21, 0.17, 0.48, 1.42))
    # The long glass and the weight behind it.
    slab(m, -0.13, 0.16, 0.13, 0.18, 0.58, 1.32).paint("clothNavy")
    slab(m, -0.015, 0.17, 0.015, 0.19, 0.72, 1.32).paint("brass")
    m.cylinder(0.075, 0.03, 8).tilt(x=90).at(0, 0.72, 0.17).paint("brass")
    slab(m, -0.29, -0.21, 0.29, 0.2, 1.42, 2.02).paint("plankDark")
    m.cylinder(0.23, 0.03, 10).tilt(x=90).at(0, 1.72, 0.2).paint("brass")
    m.cylinder(0.195, 0.03, 10).tilt(x=90).at(0, 1.72, 0.21).paint("paintWhite")
    for i in range(12):
        a = math.radians(i * 30)
        s = 0.04 if i % 3 == 0 else 0.022
        m.box(s, s, 0.012).at(math.sin(a) * 0.155, 1.72 + math.cos(a) * 0.155 - s / 2, 0.24).paint("clothNavy")
    dyed(slab(m, -0.32, -0.24, 0.32, 0.24, 2.02, 2.1))
    m.prism(0.56, 0.18, 0.4).at(0, 2.1, 0).paint("plankDark")
    m.ball(0.06).at(0, 2.28, 0.1).paint("brass")


@model("piece-clock-hand", GROUP)
def clock_hand(m, v):
    """One long: it points up from where it turns, and the page scales it to each hand."""
    m.box(0.14, 1.12, 0.05).at(0, -0.12, 0).paint("voidBlack")
    m.stands()


@piece("finds-cabinet")
def finds_cabinet(m, v):
    dyed(slab(m, -0.72, -0.28, 0.72, 0.26, 0, 0.56))
    for side in (-1, 1):
        slab(m, side * 0.35 - 0.3, 0.25, side * 0.35 + 0.3, 0.28, 0.08, 0.48).paint("plank")
        m.box(0.05, 0.05, 0.03).at(side * 0.1, 0.27, 0.28).paint("brass")
    slab(m, -0.75, -0.3, 0.75, 0.3, 0.56, 0.62).paint("plankDark")
    slab(m, -0.7, -0.28, 0.7, -0.24, 0.62, 1.72).paint("clothNavy")
    for y in (0.94, 1.32):
        slab(m, -0.7, -0.26, 0.7, 0.14, y, y + 0.03).paint("plank")
    for x in (-0.7, 0, 0.7):
        dyed(slab(m, x - 0.035, -0.28, x + 0.035, 0.18, 0.62, 1.72))
    dyed(slab(m, -0.76, -0.3, 0.76, 0.22, 1.72, 1.82))
    # What was in the net: a boot, a skull of something, a jar of glow, a cup, shells, a bell.
    slab(m, -0.55, -0.1, -0.3, 0.02, 0.62, 0.7).paint("bootLeather")
    slab(m, -0.55, -0.1, -0.44, 0.02, 0.7, 0.88).paint("bootLeather")
    m.ball(0.12).at(0.3, 0.62, -0.04).paint("boneOld")
    for x in (0.25, 0.35):
        m.box(0.04, 0.05, 0.02).at(x, 0.71, 0.075).paint("voidBlack")
    m.cylinder(0.08, 0.2, 7).at(-0.45, 0.97, -0.04).paint("glimLight").use("glow")
    m.cylinder(0.06, 0.04, 7).at(-0.45, 1.17, -0.04).paint("iron")
    m.cone(0.09, 0.2, 7).at(-0.18, 0.97, 0).paint("coralPink")
    m.lathe([(0.07, 0), (0.03, 0.06), (0.09, 0.2)], 7).at(0.22, 0.97, -0.02).paint("crownGold")
    m.rock(0.09).at(0.5, 0.97, -0.02).paint("paneViolet")
    m.lathe([(0.12, 0), (0.08, 0.1), (0.05, 0.19)], 7).at(-0.4, 1.35, -0.04).paint("bronze")
    m.box(0.24, 0.16, 0.12).at(0.36, 1.35, -0.04).paint("crate")
    m.ball(0.05).at(-0.14, 1.35, 0).paint("sparkWhite")


@piece("pot-stove")
def pot_stove(m, v):
    m.cylinder(0.38, 0.05, 8).paint("rock")
    for i in range(3):
        a = math.radians(i * 120 + 60)
        m.box(0.07, 0.16, 0.07).at(math.sin(a) * 0.22, 0.05, math.cos(a) * 0.22).paint("iron")
    dyed(m.lathe([(0.2, 0.2), (0.34, 0.36), (0.34, 0.68), (0.24, 0.9)], 8))
    m.cylinder(0.35, 0.05, 8).at(0, 0.5, 0).paint("iron")
    m.cylinder(0.28, 0.05, 8).at(0, 0.9, 0).paint("iron")
    # The door, and the fire behind its bars.
    slab(m, -0.15, 0.28, 0.15, 0.36, 0.34, 0.64).paint("iron")
    slab(m, -0.1, 0.35, 0.1, 0.37, 0.39, 0.59).paint("emberMid").use("flame")
    for x in (-0.05, 0.05):
        slab(m, x - 0.012, 0.36, x + 0.012, 0.385, 0.38, 0.6).paint("iron")
    m.cylinder(0.085, 1.3, 7).at(0, 0.95, -0.1).paint("iron")
    m.cylinder(0.11, 0.06, 7).at(0, 1.55, -0.1).paint("brass")
    m.cylinder(0.13, 0.05, 7).at(0, 2.25, -0.1).paint("iron")
    m.lathe([(0.1, 0), (0.12, 0.08), (0.05, 0.16)], 7).at(0.08, 0.95, 0.1).paint("paintBlue")
    m.box(0.12, 0.03, 0.03).tilt(z=30).at(0.2, 1.0, 0.1).paint("paintBlue")
    m.light(0, 0.5, 0.36)


@piece("deck-hammock")
def deck_hammock(m, v):
    for side in (-1, 1):
        m.box(0.12, 0.09, 0.96).at(side * 1.12, 0, 0).paint("post")
        m.box(0.1, 1.3, 0.1).tilt(z=side * -7).at(side * 1.08, 0.05, 0).paint("post")
        # From the head of the post to the end of the cloth.
        for z in (-0.3, 0, 0.3):
            m.loft([
                [(side * 1.2, 1.2, 0.02), (side * 1.2, 1.24, 0), (side * 1.2, 1.2, -0.02)],
                [(side * 0.86, 0.85, z + 0.015), (side * 0.86, 0.88, z), (side * 0.86, 0.85, z - 0.015)],
            ]).paint("rope")
        m.box(0.05, 0.05, 0.78).at(side * 0.86, 0.84, 0).paint("woodPale")
    slab(m, -1.1, -0.05, 1.1, 0.05, 0.02, 0.1).paint("post")
    # The cloth, hanging between its two spreaders, in broad stripes.
    n = 8
    for i in range(n):
        x0, x1 = -0.86 + 1.72 * i / n, -0.86 + 1.72 * (i + 1) / n
        ring = []
        for x in (x0, x1):
            sag = 0.32 * (1 - (x / 0.86) ** 2)
            y = 0.88 - sag
            ring.append([(x, y + 0.06, -0.38), (x, y, 0), (x, y + 0.06, 0.38), (x, y + 0.02, 0.38), (x, y - 0.04, 0), (x, y + 0.02, -0.38)])
        strip = m.loft(ring)
        strip.paint("canvas") if i % 2 else dyed(strip)
    m.box(0.26, 0.1, 0.44).tilt(z=24).at(-0.62, 0.74, 0).paint("canvas")


# ---- For the walls. The middle stands 0.25 from the wall, so the wall is at z = -0.25, its pillars
# come out to -0.01, and every board has its face at 0.02 (`WALL_FACE` in apps/client).

WALL = -0.25


def brass_plate(m, y, wide=0.3):
    m.box(wide, 0.09, 0.03).at(0, y, 0.03).paint("brass")
    m.box(wide - 0.08, 0.02, 0.01).at(0, y + 0.035, 0.05).paint("plankDark")


@piece("trophy-plaque", "wall")
def trophy_plaque(m, v):
    slab(m, -0.46, WALL, 0.46, -0.03, 1.5, 2.14).paint("plankDark").bevel(0.04)
    dyed(slab(m, -0.41, WALL, 0.41, 0.02, 1.55, 2.09)).bevel(0.03)
    brass_plate(m, 1.43, 0.26)


@piece("trophy-board", "wall")
def trophy_board(m, v):
    slab(m, -0.84, WALL, 0.84, -0.03, 1.34, 2.34).paint("plankDark").bevel(0.05)
    dyed(slab(m, -0.77, WALL, 0.77, 0.02, 1.41, 2.27)).bevel(0.04)
    for x in (-0.7, 0.7):
        for y in (1.48, 2.16):
            m.ball(0.035).at(x, y, 0.02).paint("brass")
    brass_plate(m, 1.27, 0.42)


@piece("trophy-shield", "wall")
def trophy_shield(m, v):
    # Three boards and a point under the middle, with rope all round the top.
    slab(m, -1.32, WALL, 1.32, -0.04, 1.3, 2.46).paint("plankDark").bevel(0.06)
    dyed(slab(m, -1.24, WALL, 1.24, 0.02, 1.38, 2.38)).bevel(0.05)
    slab(m, -0.8, WALL, 0.8, -0.05, 1.18, 1.32).paint("plankDark")
    slab(m, -1.34, -0.12, 1.34, 0.06, 2.42, 2.5).paint("brass")
    slab(m, -1.34, -0.12, 1.34, 0.06, 1.28, 1.34).paint("brass")
    for x in (-1.2, 1.2):
        m.ball(0.09).at(x, 2.46, 0.02).paint("crownGold")
    m.box(0.5, 0.16, 0.05).at(0, 1.13, 0).paint("crownGold")


@piece("last-page", "wall")
def last_page(m, v):
    """A page of the book in a gold frame: rows of small fish, and a space among them for one more."""
    slab(m, -0.86, WALL, 0.86, 0.04, 1.14, 2.5).paint("crownGold").bevel(0.05)
    dyed(slab(m, -0.76, WALL, 0.76, 0.05, 1.24, 2.4))
    slab(m, -0.7, WALL, 0.7, 0.06, 1.3, 2.34).paint("canvas")
    for row, y in enumerate((1.38, 1.53)):
        for i in range(5):
            x = -0.52 + i * 0.26
            paint = ("clothNavy", "canvasRed", "poolDeep")[(i + row) % 3]
            m.ball(0.075).scale(1, 0.55, 0.3).at(x, y, 0.06).paint(paint)
            m.box(0.05, 0.07, 0.02).at(x + 0.085, y, 0.07).paint(paint)
    for sx in (-1, 1):
        for y in (1.18, 2.44):
            m.ball(0.085).at(sx * 0.8, y - 0.03, 0.02).paint("sunGold")
    m.box(0.46, 0.13, 0.05).at(0, 2.46, 0.02).paint("sunGold")


@piece("clothes-press")
def clothes_press(m, v):
    """A wardrobe as tall as its owner, one door open on what hangs in it, with a long glass on the other."""
    slab(m, -0.76, -0.28, 0.76, 0.22, 0.12, 2.16).paint("door")
    for x in (-0.66, 0.66):
        m.box(0.14, 0.12, 0.44).at(x, 0, -0.03).paint("trunk")
    slab(m, -0.84, -0.3, 0.84, 0.28, 2.12, 2.24).paint("trunk")
    slab(m, -0.8, -0.3, 0.8, 0.26, 0.1, 0.2).paint("trunk")
    # The shut door, painted, with a long glass on it.
    dyed(slab(m, 0.02, 0.22, 0.72, 0.28, 0.24, 2.08))
    slab(m, 0.14, 0.28, 0.6, 0.3, 0.42, 1.92).paint("sunGold")
    slab(m, 0.19, 0.3, 0.55, 0.31, 0.47, 1.87).paint("iceSheet")
    m.ball(0.045).at(0.08, 1.12, 0.31).paint("brass")
    # The open side: a rail, and clothes on it.
    slab(m, -0.7, 0.215, -0.02, 0.23, 0.24, 2.08).paint("trunk")
    slab(m, -0.68, 0.23, -0.04, 0.26, 1.84, 1.89).paint("brass")
    for i, paint in enumerate(("clothTeal", "canvasRed", "clothMustard", "clothNavy", "canvas")):
        m.box(0.105, (0.95, 1.15, 0.85, 1.25, 1.0)[i], 0.07).at(-0.61 + i * 0.125, 1.82 - (0.95, 1.15, 0.85, 1.25, 1.0)[i], 0.25).paint(paint)
    for x, paint in ((-0.55, "coralRed"), (-0.32, "trunk"), (-0.16, "trunk")):
        m.box(0.12, 0.1, 0.07).at(x, 0.26, 0.25).paint(paint)
    # Its other door stands open against the side.
    dyed(slab(m, -0.82, -0.24, -0.76, 0.24, 0.24, 2.08))
    # Hat boxes on top.
    m.cylinder(0.2, 0.22, 8).at(-0.42, 2.24, 0).paint("clothPurple")
    m.cylinder(0.21, 0.05, 8).at(-0.42, 2.44, 0).paint("coralPink")
    m.box(0.5, 0.2, 0.34).at(0.3, 2.24, -0.02).paint("crate")
