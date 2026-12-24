"""
What lies inside Frostspire Reach (task 5.19): the cobbler's shop in the heel and
who lives behind its smallest door; the Rib Hall behind the breastbone, a plain
stair, and his heart, which is a garden; and the marrow of his arm, a market in
blue light with a bath on one side of it and a black well on the other. Outlines
are in packages/content/src/insides/frostInsides.json, and what stands where in
frostInsides.ts beside it.
"""

import math

from insides import Room, THICK, boards, model, plain, studs, tiled, tiles
from place_frostspire import group_of

FILE = "frostInsides.json"
BOOT, RIBS, MARROW = "inside-frost-boot", "inside-frost-ribs", "inside-frost-marrow"


def on(group):
    return lambda name, variants=1, sits="ground": model(name, group, variants=variants, sits=sits)


boot, ribs, marrow = on(BOOT), on(RIBS), on(MARROW)


def oval(rx, ry, count=8, turn=0.0):
    return [(rx * math.cos(turn + i / count * math.tau), ry * math.sin(turn + i / count * math.tau)) for i in range(count)]


# --- The shells --------------------------------------------------------------------------


def hide(main, stitch, foot, cap):
    """A wall of leather in great panels, sewn together."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        m.box(long, 0.4, 0.08).at(0, 0, 0.04).paint(foot)
        m.box(wide, 0.14, THICK + 0.08).at(0, high, -THICK / 2).paint(cap)
        count = max(1, round(long / 1.7))
        for i in range(1, count):
            x = -long / 2 + long * i / count
            m.box(0.07, high - 0.5, 0.04).at(x, 0.4, 0.02).paint(foot)
            for k in range(int(high / 0.55) - 1):
                m.box(0.34, 0.09, 0.05).tilt(z=(12, -12)[k % 2]).at(x, 0.62 + k * 0.55, 0.05).paint(stitch)

    return face


def bone_wall(main, shade, glow, cap, size=1.32):
    """A wall of bone, open in cells like a honeycomb, with a light in some of them."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        m.box(wide, 0.16, THICK + 0.1).at(0, high, -THICK / 2).paint(cap)
        columns = max(1, round(long / size))
        each = long / columns
        for i in range(columns):
            for j in range(int((high - 0.3) / (size * 0.9))):
                x = -long / 2 + (i + (0.75 if j % 2 else 0.25)) * each
                if abs(x) > long / 2 - 0.3:
                    continue
                y = 0.5 + j * size * 0.9
                lit = (i * 5 + j * 3 + edge.way) % 4 == 0
                if lit:
                    m.cylinder(size * 0.42, 0.05, 6).tilt(x=90).at(x, y, 0.0).paint(shade)
                m.cylinder(size * 0.3, 0.05, 6).tilt(x=90).at(x, y, 0.03).paint(glow if lit else "marrowDeep").use("flame" if lit else "solid")

    return face


def rocky(main, pale, cap, moss=None):
    """Rough slabs standing against each other."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        count = max(2, round(long / 1.1))
        for i in range(count):
            x = -long / 2 + (i + 0.5) * long / count
            tall = high * (0.5 + 0.42 * ((i * 7 + edge.way * 3) % 5) / 4)
            m.box(long / count * 0.92, tall, 0.14).at(x, 0, 0.05).paint(pale if (i + edge.way) % 2 else main)
            if moss:
                m.box(long / count * 0.96, 0.1, 0.24).at(x, tall, 0.06).paint(moss)
        m.box(wide, 0.14, THICK + 0.08).at(0, high, -THICK / 2).paint(cap)

    return face


heel = Room(FILE, "heel-shop", BOOT)
heel.floor(boards(("bootLeatherDark", "post", "bootLeather", "post"), wide=0.5), stub="bootLeatherDark", under="eye")
heel.walls(hide("bootLeather", "bootStitch", "bootLeatherDark", "furPale"))

parlour = Room(FILE, "mouse-parlour", BOOT)
parlour.floor(boards(("woodPale", "crate", "woodPale"), wide=0.95), stub="crateDark", under="post")
parlour.walls(plain("wallYellow", "crateDark", "woodPale", band="roof", foot_high=0.6))

hall = Room(FILE, "rib-hall", RIBS)
hall.floor(boards(("plankDark", "plank", "plankDark", "crateDark"), wide=0.5), stub="boneOldDark", under="post")
hall.walls(studs("tentOrangeDark", "boneOldShade", "boneOld", every=2.6))

stair = Room(FILE, "heart-stair", RIBS)
stair.floor(tiles(("boneOldShade", "boneOldDark", "ivoryShade"), 0.8), stub="boneOldDark", under="post")
stair.walls(plain("boneOldDark", "post", "boneOldShade", foot_high=0.4))

heart = Room(FILE, "greenheart", RIBS)
heart.floor(tiles(("hallMoss", "hallLeaf", "hallMoss", "mossBlue", "grass"), 0.9, gap=0.0, high=0.02), stub="mossBlueDark", under="mossBlueDark")
heart.walls(rocky("mossBlueDark", "mossBlue", "hallLeafLight", moss="hallLeaf"))

market = Room(FILE, "marrow-market", MARROW)
market.floor(tiles(("boneOldShade", "serpentSheen", "boneOldShade", "serpentMid"), 1.1, gap=0.06), stub="serpentSheen", under="marrowDeep")
market.walls(bone_wall("serpentMid", "marrowDeep", "marrowGlow", "boneOld"))

bath = Room(FILE, "bath-room", MARROW)
bath.floor(tiles(("blossomLight", "wallPink", "blush", "wallPink"), 0.8), stub="roof", under="roofDark", rim="ivoryLight")
bath.walls(tiled(("wallPink", "blush", "wallPink", "blossomLight"), "roof", "ivoryLight", 1.05))

well = Room(FILE, "black-well-room", MARROW)
well.floor(tiles(("inkIndigo", "ghostCloth", "inkIndigo"), 1.3, gap=0.08), stub="ghostWall", under="belowRock", rim="ghostWall")
well.walls(rocky("inkIndigo", "ghostCloth", "ghostWall"))


def mat(m, main, edge):
    m.box(1.5, 0.05, 0.8).paint(main)
    for x in (-0.6, 0.6):
        m.box(0.1, 0.06, 0.8).at(x, 0, 0).paint(edge)


@boot("heel-mat")
def heel_mat(m, v):
    mat(m, "canvas", "feltRed")


@ribs("ribs-mat")
def hall_mat(m, v):
    mat(m, "furShade", "feltRed")


@marrow("marrow-mat")
def marrow_mat(m, v):
    mat(m, "canvas", "feltBlue")


# --- The cobbler's ---------------------------------------------------------------------------


@boot("heel-step")
def heel_step(m, v):
    m.box(1.8, 0.4, 0.4).at(0, 0, -0.2).paint("bootLeatherDark")
    m.box(1.8, 0.2, 0.4).at(0, 0, 0.2).paint("bootLeather")


@boot("cobbler-bench")
def cobbler_bench(m, v):
    """The bench: a boot upside down on its last, an awl, nails in three sizes, and tea that has gone cold."""
    m.box(2.7, 0.12, 1.1).at(0, 0.8, 0).paint("plankDark")
    for x in (-1.2, 1.2):
        for z in (-0.4, 0.4):
            m.box(0.16, 0.8, 0.16).at(x, 0, z).paint("post")
    m.box(2.3, 0.4, 0.8).at(0, 0.24, 0).paint("bootLeatherDark")
    m.cylinder(0.12, 0.5, 7).at(-0.5, 0.92, 0).paint("iron")
    m.loft([[(-0.9, 1.36, -0.22), (0.1, 1.36, -0.18), (0.1, 1.36, 0.18), (-0.9, 1.36, 0.22)], [(-0.86, 1.62, -0.2), (0.16, 1.54, -0.15), (0.16, 1.54, 0.15), (-0.86, 1.62, 0.2)]]).paint("feltRed")
    m.box(1.1, 0.07, 0.5).at(-0.4, 1.6, 0).tilt(z=4).paint("bootLeatherDark")
    m.box(0.5, 0.5, 0.36).at(-0.7, 1.0, 0).paint("feltRed")
    for i, colour in enumerate(("brass", "fishSilver", "brass")):
        m.cylinder(0.15, 0.12, 7).at(0.5 + i * 0.32, 0.92, -0.3).paint("crate")
        m.cylinder(0.12, 0.13, 7).at(0.5 + i * 0.32, 0.92, -0.3).paint(colour)
    m.cylinder(0.1, 0.17, 7).at(1.1, 0.92, 0.26).paint("feltBlue")
    m.box(0.5, 0.05, 0.08).turn(24).at(0.55, 0.92, 0.2).paint("woodPale")
    m.box(0.1, 0.12, 0.3).turn(24).at(0.8, 0.92, 0.1).paint("fishSilver")
    m.box(0.22, 0.34, 0.22).at(1.2, 0.92, -0.05).paint("lantern").use("flame")
    m.light(1.0, 1.7, 0.3)


@boot("blue-boot")
def blue_boot(m, v):
    """One blue boot as tall as a man, with a ladder against it. It is not his size. It is somebody's."""
    m.loft([[(-0.6, 0, -0.7), (0.6, 0, -0.7), (0.66, 0, 1.3), (-0.66, 0, 1.3)], [(-0.58, 0.24, -0.7), (0.58, 0.24, -0.7), (0.62, 0.2, 1.36), (-0.62, 0.2, 1.36)]]).paint("bootLeatherDark")
    m.loft([[(-0.56, 0.2, -0.66), (0.56, 0.2, -0.66), (0.58, 0.2, 1.28), (-0.58, 0.2, 1.28)], [(-0.5, 0.8, -0.62), (0.5, 0.8, -0.62), (0.4, 0.6, 1.1), (-0.4, 0.6, 1.1)]]).paint("feltBlue")
    m.loft([[(-0.52, 0.7, -0.66), (0.52, 0.7, -0.66), (0.5, 0.7, 0.36), (-0.5, 0.7, 0.36)], [(-0.58, 2.1, -0.74), (0.58, 2.1, -0.74), (0.58, 2.1, 0.4), (-0.58, 2.1, 0.4)]]).paint("canvasBlue")
    m.box(1.32, 0.4, 1.3).at(0, 1.98, -0.18).paint("furPale")
    for i in range(4):
        m.box(0.7, 0.08, 0.06).tilt(z=(14, -14)[i % 2]).at(0, 0.86 + i * 0.27, 0.42).paint("bootStitch")
        for x in (-0.36, 0.36):
            m.cylinder(0.08, 0.06, 7).tilt(x=90).at(x, 0.9 + i * 0.27, 0.42).paint("brass")
    for x in (0.86, 1.2):
        m.box(0.07, 2.2, 0.07).tilt(z=-10).at(x, 0, 0.1).paint("woodPale")
    for i in range(5):
        m.box(0.4, 0.06, 0.06).tilt(z=-10).at(1.0 - 0.06 * i, 0.3 + i * 0.4, 0.1).paint("woodPale")


@boot("leather-rolls")
def leather_rolls(m, v):
    for i, (x, y, colour) in enumerate(((-0.7, 0, "bootLeatherLight"), (0, 0, "feltRed"), (0.7, 0, "bootLeather"), (-0.36, 0.52, "feltBlue"), (0.36, 0.52, "bootLeatherLight"), (0, 1.04, "furPale"))):
        m.cylinder(0.31, 1.3, 8).tilt(x=90).at(x, y + 0.29, -0.65).paint(colour)
        m.cylinder(0.14, 0.06, 7).tilt(x=90).at(x, y + 0.31, 0.64).paint("post")


@boot("shoe-heap")
def shoe_heap(m, v):
    """Shoes that have been brought to be mended. One is a horse's. One is a table's."""
    colours = ("feltRed", "bootLeather", "feltBlue", "bootLeatherLight", "hallMoss", "rockDark", "clothMustard")
    for i in range(11):
        a, r = i * 2.4, 0.16 + 0.1 * (i % 6)
        with m.group() as shoe:
            m.loft([[(-0.09, 0, -0.18), (0.09, 0, -0.18), (0.1, 0, 0.24), (-0.1, 0, 0.24)], [(-0.08, 0.2, -0.17), (0.08, 0.2, -0.17), (0.06, 0.1, 0.2), (-0.06, 0.1, 0.2)]]).paint(colours[i % 7])
        shoe.turn(i * 67).tilt(z=(0, 14, -20)[i % 3]).at(r * 1.5 * math.cos(a), 0.12 * (i // 4), r * 1.5 * math.sin(a))
    m.lathe([(0.16, 0.36), (0.18, 0.44), (0.1, 0.46)], 8).at(0, 0.1, 0).paint("iron")


@boot("heel-stove")
def heel_stove(m, v):
    m.lathe([(0.5, 0.2), (0.62, 0.6), (0.5, 1.1), (0.3, 1.24)], 8).paint("iron")
    for a in (45, 135, 225, 315):
        m.box(0.1, 0.26, 0.1).at(0.4 * math.cos(math.radians(a)), 0, 0.4 * math.sin(math.radians(a))).paint("rockDark")
    m.box(0.46, 0.34, 0.1).at(0, 0.46, 0.54).paint("coralOrange").use("flame")
    m.box(0.36, 0.16, 0.06).at(0, 0.48, 0.6).paint("coralYellow").use("flame")
    m.cylinder(0.14, 2.0, 7).at(0, 1.2, -0.1).paint("iron")
    m.lathe([(0.2, 1.24), (0.24, 1.36), (0.12, 1.52)], 7).at(0.12, 0, 0.12).paint("brass")
    m.light(0, 0.8, 0.6)


@boot("thread-reel")
def thread_reel(m, v):
    m.cylinder(0.5, 0.1, 9).paint("crateDark")
    m.cylinder(0.36, 0.5, 9).at(0, 0.1, 0).paint("bootStitch")
    m.cylinder(0.5, 0.1, 9).at(0, 0.6, 0).paint("crateDark")
    m.box(0.9, 0.05, 0.07).turn(20).at(0.6, 0.0, 0.3).paint("bootStitch")


@boot("last-wall", sits="wall")
def last_wall(m, v):
    """Wooden feet on pegs, in pairs, each with a name. There is one as long as a bench, with none."""
    m.box(3.7, 0.12, 0.3).at(0, 2.42, 0.15).paint("crateDark")
    for row, y in enumerate((1.9, 1.36)):
        m.box(3.7, 0.08, 0.1).at(0, y + 0.3, 0.05).paint("post")
        for i in range(6):
            x = -1.55 + i * 0.62
            for k in (-0.1, 0.1):
                m.loft([[(x + k - 0.06, y, 0.06), (x + k + 0.06, y, 0.06), (x + k + 0.06, y, 0.2), (x + k - 0.06, y, 0.2)], [(x + k - 0.05, y + 0.3, 0.06), (x + k + 0.05, y + 0.3, 0.06), (x + k + 0.05, y + 0.3, 0.16), (x + k - 0.05, y + 0.3, 0.16)]]).paint("woodPale" if (i + row) % 2 else "crate")
    m.loft([[(-1.6, 0.5, 0.05), (1.5, 0.56, 0.05), (1.5, 0.56, 0.34), (-1.6, 0.5, 0.34)], [(-1.5, 1.16, 0.05), (0.9, 0.86, 0.05), (0.9, 0.86, 0.26), (-1.5, 1.16, 0.26)]]).paint("woodPale")
    for i in range(5):
        m.cylinder(0.12, 0.2, 7).at(-1.5 + i * 0.7, 2.54, 0.16).paint(("feltRed", "brass", "feltBlue", "hallMoss", "brass")[i])


@boot("tiny-door", sits="wall")
def tiny_door(m, v):
    """A door as high as a hand, with a mat, a boot-scraper and a light in its keyhole."""
    m.box(0.62, 0.72, 0.05).at(0, 0, 0.02).paint("bootLeatherDark")
    m.box(0.42, 0.5, 0.05).at(0, 0, 0.05).paint("feltRed")
    m.cylinder(0.21, 0.05, 9).tilt(x=90).at(0, 0.5, 0.05).paint("feltRed")
    m.box(0.07, 0.07, 0.05).at(0.1, 0.28, 0.09).paint("windowLit").use("flame")
    m.box(0.5, 0.03, 0.26).at(0, 0, 0.24).paint("bootStitch")
    m.box(0.16, 0.12, 0.06).at(0.38, 0, 0.16).paint("iron")
    m.box(0.12, 0.17, 0.12).at(-0.36, 0.44, 0.1).paint("lantern").use("flame")
    m.light(-0.3, 0.5, 0.3)


@boot("heel-window", sits="wall")
def heel_window(m, v):
    m.cylinder(0.62, 0.1, 12).tilt(x=90).at(0, 1.6, 0.0).paint("brass")
    m.cylinder(0.5, 0.1, 12).tilt(x=90).at(0, 1.6, 0.04).paint("iceSheet").use("flame")
    m.box(0.07, 1.0, 0.05).at(0, 1.1, 0.14).paint("brass")
    m.box(1.0, 0.07, 0.05).at(0, 1.57, 0.14).paint("brass")
    m.box(1.3, 0.12, 0.3).at(0, 0.88, 0.14).paint("crateDark")
    for x in (-0.3, 0.2):
        m.cylinder(0.1, 0.16, 7).at(x, 1.0, 0.18).paint("feltRed")
        m.ball(0.13).at(x, 1.14, 0.18).paint("hallLeafLight")


# --- Behind the very small door ---------------------------------------------------------------------


@boot("spool-table")
def spool_table(m, v):
    """A spool of red thread, set for two: acorn cups, a crumb as large as a loaf, and a button for a tray."""
    m.cylinder(1.0, 0.14, 12).paint("woodPale")
    for i in range(3):
        m.cylinder(0.72 - 0.02 * (i % 2), 0.24, 12).at(0, 0.14 + i * 0.22, 0).paint("feltRed" if i % 2 == 0 else "roofDark")
    m.cylinder(1.06, 0.14, 12).at(0, 0.82, 0).paint("woodPale")
    m.cylinder(0.4, 0.05, 10).at(0.1, 0.96, 0).paint("clothTeal")
    m.rock(0.22, 0.2).at(0.12, 0.98, 0).paint("crate")
    for x, z in ((-0.55, 0.3), (0.62, -0.3)):
        m.lathe([(0.06, 0), (0.14, 0.05), (0.15, 0.17)], 7).at(x, 0.96, z).paint("barrel")
    m.cylinder(0.1, 0.36, 7).at(-0.3, 0.96, -0.5).paint("ivoryLight")
    m.cone(0.06, 0.16, 5).at(-0.3, 1.32, -0.5).paint("lantern").use("flame")
    m.light(-0.2, 1.46, -0.2)
    for a in (40, 220):
        m.cylinder(0.3, 0.3, 9).at(1.5 * math.cos(math.radians(a)), 0, 1.4 * math.sin(math.radians(a))).paint("canvasBlue")
        m.cylinder(0.32, 0.07, 9).at(1.5 * math.cos(math.radians(a)), 0.3, 1.4 * math.sin(math.radians(a))).paint("canvas")


@boot("matchbox-bed")
def matchbox_bed(m, v):
    """The bed, a matchbox: whoever sleeps here is out. One boot stands under it, and there is a place for the other."""
    m.box(1.3, 0.5, 2.1).paint("wallBlue")
    m.box(1.34, 0.2, 2.14).at(0, 0.1, 0).paint("roof")
    m.box(1.14, 0.12, 1.94).at(0, 0.46, 0).paint("paintWhite")
    m.box(1.2, 0.14, 1.3).at(0, 0.52, 0.3).paint("canvasBlue")
    for i in range(3):
        m.box(1.22, 0.03, 0.12).at(0, 0.66, -0.1 + i * 0.4).paint("canvas")
    m.box(0.8, 0.2, 0.4).at(0, 0.54, -0.7).paint("furPale")
    m.loft([[(0.84, 0, 0.3), (1.02, 0, 0.3), (1.04, 0, 0.7), (0.84, 0, 0.7)], [(0.86, 0.16, 0.3), (1.0, 0.16, 0.3), (1.0, 0.12, 0.66), (0.86, 0.12, 0.66)]]).paint("bootLeatherLight")
    m.box(0.18, 0.3, 0.2).at(0.93, 0.1, 0.38).paint("bootLeather")


@boot("cheese-wheel")
def cheese_wheel(m, v):
    m.loft([[(math.cos(a) * 1.1, 0, math.sin(a) * 1.1) for a in [i / 12 * math.tau for i in range(11)]] + [(0, 0, 0)], [(math.cos(a) * 1.1, 0.7, math.sin(a) * 1.1) for a in [i / 12 * math.tau for i in range(11)]] + [(0, 0.7, 0)]]).paint("sunGold")
    for x, z, r in ((-0.4, 0.3, 0.16), (0.2, 0.6, 0.12), (-0.5, -0.5, 0.13)):
        m.cylinder(r, 0.03, 7).at(x, 0.69, z).paint("clothMustard")
    m.box(0.06, 1.1, 0.06).tilt(z=20).at(0.2, 0.66, -0.2).paint("woodPale")
    m.box(0.5, 0.3, 0.04).at(-0.05, 1.5, -0.2).paint("feltRed")


@boot("thimble-stove")
def thimble_stove(m, v):
    m.lathe([(0.5, 0), (0.56, 0.12), (0.44, 0.9), (0.3, 1.0)], 10).paint("fishSilver")
    for y in (0.4, 0.56, 0.72):
        for i in range(8):
            a = i / 8 * math.tau + y
            m.box(0.05, 0.05, 0.05).at(0.5 * math.cos(a), y, 0.5 * math.sin(a)).paint("iron")
    m.box(0.3, 0.28, 0.1).at(0, 0.08, 0.5).paint("coralOrange").use("flame")
    m.cylinder(0.09, 1.7, 6).at(0, 0.9, 0).paint("woodPale")
    m.light(0, 0.5, 0.54)


@boot("stamp-gallery", sits="wall")
def stamp_gallery(m, v):
    """Family portraits. They are postage stamps, and one of them is a very good likeness of a queen."""
    for i, (x, y, colour, inner) in enumerate(((-1.7, 1.1, "roof", "blossomLight"), (-0.6, 1.3, "canvasBlue", "ivoryLight"), (0.6, 1.05, "hallMoss", "ivoryLight"), (1.7, 1.25, "clothPurple", "blossomLight"))):
        m.box(0.8, 1.0, 0.04).at(x, y, 0.02).paint("paintWhite")
        for k in range(5):
            m.box(0.08, 0.08, 0.05).at(x - 0.4, y + 0.08 + k * 0.2, 0.02).paint("wallYellow")
            m.box(0.08, 0.08, 0.05).at(x + 0.4, y + 0.08 + k * 0.2, 0.02).paint("wallYellow")
        m.box(0.64, 0.82, 0.03).at(x, y + 0.09, 0.05).paint(colour)
        m.ball(0.17).at(x, y + 0.4, 0.06).scale(1, 1, 0.3).paint(inner)
        for s in (-1, 1):
            m.ball(0.09).at(x + s * 0.17, y + 0.68, 0.06).scale(1, 1, 0.3).paint(inner)
        m.box(0.34, 0.2, 0.04).at(x, y + 0.2, 0.07).paint(inner)


# --- The Rib Hall --------------------------------------------------------------------------------------


@ribs("long-fire")
def long_fire(m, v):
    """The fire down the middle of the hall, which has been handed on and never lit again."""
    m.box(4.6, 0.3, 1.6).paint("rockDark")
    for x in (-2.1, -1.05, 0, 1.05, 2.1):
        for z in (-0.74, 0.74):
            m.box(0.8, 0.42, 0.26).turn(4).at(x, 0, z).paint("rock" if x else "rockLight")
    m.box(4.2, 0.12, 1.1).at(0, 0.26, 0).paint("roofDark").use("flame")
    for i in range(6):
        x = -1.7 + i * 0.68
        m.box(0.9, 0.18, 0.18).turn(30 - i * 12).at(x, 0.34, 0.1 * (-1) ** i).paint("post")
        m.cone(0.24, (0.8, 1.15, 0.9, 1.3, 0.95, 0.7)[i], 5).at(x, 0.36, 0).paint("coralOrange").use("flame")
        m.cone(0.13, (0.55, 0.8, 0.6, 0.9, 0.65, 0.5)[i], 5).at(x + 0.05, 0.4, 0.12).paint("coralYellow").use("flame")
    m.light(-1.2, 1.4, 0)
    m.light(1.2, 1.4, 0)


@ribs("hall-table", 2)
def hall_table(m, v):
    """A board laid for whoever comes down, by whoever went up. The bowls are turned over to keep them clean."""
    m.box(5.6, 0.12, 1.0).at(0, 0.8, 0).paint("plank")
    for x in (-2.2, 0, 2.2):
        m.box(0.16, 0.8, 0.8).at(x, 0, 0).paint("boneOldShade")
    for z in (-0.86, 0.86):
        m.box(5.4, 0.1, 0.4).at(0, 0.44, z).paint("plankDark")
        for x in (-2.2, 2.2):
            m.box(0.12, 0.44, 0.34).at(x, 0, z).paint("post")
    for i in range(6):
        x = -2.3 + i * 0.92
        m.lathe([(0.17, 0), (0.12, 0.1), (0.05, 0.12)], 8).at(x, 0.92, 0.26 if i % 2 else -0.26).paint(("ivoryLight", "feltRed", "ivoryLight")[i % 3])
    m.box(0.8, 0.14, 0.34).at(0.4 if v else -0.9, 0.92, 0).paint("crate")
    m.cylinder(0.14, 0.32, 7).at(1.5 if v else 0.8, 0.92, 0.05).paint("feltBlue")
    m.box(0.16, 0.24, 0.16).at(-0.2 if v else 1.8, 0.92, 0).paint("lantern").use("flame")
    m.light(-0.2 if v else 1.8, 1.2, 0.2)


@ribs("hall-steps")
def hall_steps(m, v):
    m.box(2.6, 0.47, 0.42).at(0, 0, 0.21).paint("boneOldShade")
    m.box(2.6, 0.24, 0.42).at(0, 0, 0.63).paint("boneOld")


@ribs("high-seat")
def high_seat(m, v):
    """The high seat, cut for him out of his own knuckle, in case he should ever sit down. A cat uses it."""
    m.loft([[(-1.0, 0, -0.5), (1.0, 0, -0.5), (1.0, 0, 0.7), (-1.0, 0, 0.7)], [(-0.9, 0.7, -0.5), (0.9, 0.7, -0.5), (0.9, 0.7, 0.6), (-0.9, 0.7, 0.6)]]).paint("boneOld")
    m.loft([[(-0.95, 0.6, -0.55), (0.95, 0.6, -0.55), (0.95, 0.6, -0.2), (-0.95, 0.6, -0.2)], [(-0.6, 2.4, -0.6), (0.6, 2.4, -0.6), (0.6, 2.4, -0.35), (-0.6, 2.4, -0.35)]]).paint("boneOldShade")
    for s in (-1, 1):
        m.box(0.28, 0.5, 1.0).at(s * 0.86, 0.6, 0.05).paint("boneOldShade")
        m.ball(0.2).at(s * 0.86, 1.02, 0.5).paint("boneOld")
    m.box(1.3, 0.12, 0.9).at(0, 0.7, 0.1).paint("feltRed")
    m.ball(0.24).scale(1.5, 0.7, 1).at(0.1, 0.8, 0.1).paint("tentOrange")
    m.ball(0.14).at(0.42, 0.86, 0.2).paint("tentOrange")
    for x in (0.36, 0.5):
        m.cone(0.05, 0.1, 4).at(x, 1.1, 0.2).paint("tentOrange")


@ribs("soup-pot")
def soup_pot(m, v):
    """A pot as deep as a well, on its own fire. The cook has gone to find salt, which the pot has not been told."""
    for a in (0, 120, 240):
        m.box(0.14, 2.0, 0.14).tilt(x=14).turn(a).at(-0.8 * math.sin(math.radians(a)), 0, -0.8 * math.cos(math.radians(a))).paint("iron")
    m.cylinder(0.7, 0.14, 9).paint("rockDark")
    m.cone(0.4, 0.5, 6).at(0, 0.12, 0).paint("coralOrange").use("flame")
    m.lathe([(0.4, 0.5), (0.74, 0.8), (0.78, 1.2), (0.68, 1.34)], 10).paint("iron")
    m.cylinder(0.66, 0.04, 10).at(0, 1.3, 0).paint("clothMustard")
    m.box(0.08, 1.0, 0.08).tilt(z=30).at(0.4, 1.2, 0).paint("woodPale")
    m.light(0, 0.7, 0.76)


@ribs("hall-bunks")
def hall_bunks(m, v):
    m.box(2.2, 0.14, 1.0).at(0, 0.5, 0).paint("plankDark")
    m.box(2.2, 0.14, 1.0).at(0, 1.6, 0).paint("plankDark")
    for x in (-1.05, 1.05):
        for z in (-0.44, 0.44):
            m.box(0.12, 2.3, 0.12).at(x, 0, z).paint("post")
    for y, colour in ((0.64, "feltBlue"), (1.74, "feltRed")):
        m.box(1.9, 0.18, 0.86).at(0.06, y, 0).paint(colour)
        m.box(0.4, 0.2, 0.7).at(-0.8, y + 0.04, 0).paint("furPale")
        m.box(0.3, 0.2, 0.9).at(0.4, y + 0.02, 0).paint("bootStitch")
    m.ball(0.2).scale(1.2, 0.8, 1).at(-0.3, 1.86, 0.1).paint("furShade")


@ribs("snow-shoes")
def snow_shoes(m, v):
    for i, (x, lean) in enumerate(((-0.5, -10), (0.0, 4), (0.5, 12))):
        m.loft([[(x + 0.22 * c, 0.62 + 0.62 * s, -0.03) for c, s in oval(1, 1, 8)], [(x + 0.22 * c, 0.62 + 0.62 * s, 0.03) for c, s in oval(1, 1, 8)]]).tilt(z=lean).at(0, 0, 0.1 * i).paint("rope")
        m.loft([[(x + 0.15 * c, 0.62 + 0.5 * s, -0.05) for c, s in oval(1, 1, 8)], [(x + 0.15 * c, 0.62 + 0.5 * s, 0.05) for c, s in oval(1, 1, 8)]]).tilt(z=lean).at(0, 0, 0.1 * i).paint("furShade")
        m.box(0.3, 0.09, 0.12).tilt(z=lean).at(x, 0.57, 0.1 * i).paint("feltRed")


@ribs("ice-window", sits="wall")
def ice_window(m, v):
    """A pane of the lake, set in the wall over the seat, with the day coming in through it."""
    m.loft([[(2.3 * c, 3.0 + 1.5 * s, 0.0) for c, s in oval(1, 1, 12)], [(2.2 * c, 3.0 + 1.4 * s, 0.16) for c, s in oval(1, 1, 12)]]).paint("boneOld")
    m.loft([[(1.95 * c, 3.0 + 1.18 * s, 0.14) for c, s in oval(1, 1, 12)], [(1.95 * c, 3.0 + 1.18 * s, 0.19) for c, s in oval(1, 1, 12)]]).paint("iceSheet").use("flame")
    for x, tilt in ((-0.9, 20), (0.5, -26), (1.1, 34)):
        m.box(0.06, 1.7, 0.03).tilt(z=tilt).at(x, 2.2, 0.2).paint("paintWhite")
    m.box(0.9, 0.3, 0.03).at(-0.5, 2.9, 0.21).paint("iceBlue")
    m.box(0.3, 0.4, 0.03).at(-1.05, 2.85, 0.21).paint("iceBlue")
    m.light(0, 2.6, 0.22)


@ribs("rib-arch", sits="wall")
def rib_arch(m, v):
    """One of his smaller ribs, going up into the dark, with strings of drying mushrooms and mittens on it."""
    m.loft([[(-0.34, 0, 0), (0.34, 0, 0), (0.34, 0, 0.4), (-0.34, 0, 0.4)], [(-0.26, 2.6, 0), (0.26, 2.6, 0), (0.26, 2.6, 0.5), (-0.26, 2.6, 0.5)], [(-0.2, 4.7, 0.2), (0.2, 4.7, 0.2), (0.2, 4.5, 0.9), (-0.2, 4.5, 0.9)]]).paint("boneOld")
    for k in range(6):
        m.box(0.13, 0.13, 0.1).at(0.42 + 0.03 * k, 3.4 - k * 0.26, 0.3).paint(("bootLeatherLight", "feltRed", "bootLeatherLight")[k % 3])
    m.box(0.22, 0.3, 0.22).at(0, 2.2, 0.56).paint("lantern").use("flame")
    m.light(0, 2.4, 0.8)


@ribs("heart-arch", sits="wall")
def heart_arch(m, v):
    """The way on: a plain arch, and a drip of green down its step."""
    m.box(2.0, 2.4, 0.12).at(0, 0, 0.02).paint("boneOldDark")
    m.cylinder(1.0, 0.12, 12).tilt(x=90).at(0, 2.4, -0.04).paint("boneOldDark")
    m.box(1.4, 2.3, 0.07).at(0, 0, 0.1).paint("mossBlueDark")
    m.cylinder(0.7, 0.07, 12).tilt(x=90).at(0, 2.3, 0.06).paint("mossBlueDark")
    m.box(1.2, 0.5, 0.03).at(0, 0, 0.16).paint("hallLeafLight").use("flame")
    for x, h in ((-0.7, 0.8), (0.66, 1.2), (0.3, 0.5)):
        m.box(0.12, h, 0.05).at(x, 2.5 - h, 0.17).paint("hallLeaf").use("leaves")
    m.ball(0.2).at(0.8, 0, 0.3).paint("hallMoss")


@ribs("climber-wall", sits="wall")
def climber_wall(m, v):
    """The names of everybody who has gone up, on a slate. Beside each is a line for when they came down. Two have none."""
    m.box(3.2, 2.0, 0.1).at(0, 0.9, 0.03).paint("post")
    m.box(2.9, 1.76, 0.06).at(0, 1.02, 0.09).paint("clothGrey")
    for row in range(6):
        long = (1.1, 0.8, 1.3, 0.9, 1.2, 0.7)[row]
        m.box(long, 0.09, 0.02).at(-1.2 + long / 2, 1.18 + row * 0.25, 0.16).paint("paintWhite")
        if row not in (2, 4):
            m.box(0.5, 0.09, 0.02).at(1.0, 1.18 + row * 0.25, 0.16).paint("coralYellow")
    m.box(0.1, 1.4, 0.1).tilt(z=8).at(1.9, 0, 0.14).paint("woodPale")
    m.box(0.5, 0.1, 0.1).tilt(z=8).at(1.7, 1.36, 0.14).paint("fishSilver")


# --- The bare stair and the heart ---------------------------------------------------------------------------


@ribs("bare-flight")
def bare_flight(m, v):
    """Up 1.6 m towards -z, its top at z = 0."""
    count, tread, rise = 9, 0.38, 1.6
    for i in range(count):
        m.box(2.2, rise / count * (count - i), tread).at(0, 0, tread * (i + 0.5)).paint("boneOldShade" if i % 2 else "ivoryShade")
    for z, x in ((0.4, -0.7), (1.5, 0.6), (2.6, -0.5)):
        m.ball(0.13).scale(1.4, 0.5, 1).at(x, rise * (1 - z / 3.42) + 0.08, z).paint("hallMoss")


@ribs("green-fall")
def green_fall(m, v):
    """What comes down from the room above: light, and the smell of rain."""
    for i, (wide, deep, colour) in enumerate(((2.9, 0.7, "hallLeafLight"), (2.4, 0.8, "hallMoss"), (1.7, 0.6, "mossBlue"))):
        m.box(wide, 0.02, deep).at(0, 0, -0.8 + sum((0.7, 0.8, 0.6)[:i]) + deep / 2).paint(colour)
    m.light(0, 0.02, -0.6)


@ribs("green-arch", sits="wall")
def green_arch(m, v):
    m.box(1.8, 1.9, 0.1).at(0, 0, 0.02).paint("mossBlueDark")
    m.cylinder(0.9, 0.1, 12).tilt(x=90).at(0, 1.9, -0.03).paint("mossBlueDark")
    m.box(1.4, 1.86, 0.06).at(0, 0, 0.08).paint("hallLeafLight").use("flame")
    m.cylinder(0.7, 0.06, 12).tilt(x=90).at(0, 1.86, 0.05).paint("hallLeafLight").use("flame")
    m.box(1.0, 0.8, 0.03).at(0.1, 0, 0.13).paint("lampPaper").use("flame")
    for x, h in ((-0.7, 1.0), (-0.4, 0.6), (0.5, 0.8), (0.76, 1.3)):
        m.box(0.13, h, 0.05).at(x, 2.3 - h, 0.16).paint("hallLeaf").use("leaves")


@ribs("creeper", sits="wall")
def creeper(m, v):
    for i in range(7):
        x, y = -0.9 + i * 0.32, 0.4 + 0.9 * math.sin(i * 0.9) ** 2 + 0.1 * i
        m.box(0.42, 0.06, 0.05).tilt(z=20 * math.cos(i)).at(x, y, 0.03).paint("mossBlueDark")
        m.box(0.2, 0.2, 0.05).tilt(z=45).at(x + 0.1, y + 0.05, 0.07).paint(("hallLeaf", "hallLeafLight", "hallMoss")[i % 3])


@ribs("warm-heart")
def warm_heart(m, v):
    """
    His heart: as large as a cart, grown over with moss and flowers, and rosy
    where the moss is thin. Whoever sits by it falls asleep.
    """
    m.loft([[(1.9 * c, 0, 1.4 * s) for c, s in oval(1, 1, 10)], [(2.1 * c, 0.6, 1.6 * s) for c, s in oval(1, 1, 10)], [(2.0 * c, 1.5, 1.45 * s) for c, s in oval(1, 1, 10)], [(1.3 * c, 2.2, 0.95 * s) for c, s in oval(1, 1, 10)], [(0.5 * c, 2.45, 0.4 * s) for c, s in oval(1, 1, 10)]]).paint("coralPink").use("flame")
    m.lathe([(0.5, 2.1), (0.42, 2.9), (0.5, 3.0)], 8).at(-0.7, 0, -0.3).paint("blush")
    m.lathe([(0.4, 2.0), (0.32, 2.6), (0.4, 2.7)], 8).at(0.6, 0, -0.4).paint("coralRed")
    # Moss, in cushions, thickest where he is least warm.
    for i in range(15):
        a = i * 2.4
        y = 0.1 + 0.15 * (i % 9)
        k = 1.0 - max(0, y - 1.0) * 0.28
        m.ball(0.42 - 0.02 * (i % 5)).scale(1.2, 0.7, 1.1).at(2.0 * k * math.cos(a), y, 1.5 * k * math.sin(a)).paint(("hallMoss", "hallLeaf", "hallLeafLight", "mossBlue")[i % 4])
    for i in range(7):
        a = i * 0.9 + 0.3
        y = 0.9 + 0.2 * (i % 4)
        m.ball(0.12).at(1.9 * math.cos(a), y, 1.5 * math.sin(a)).paint(("blossom", "coralYellow", "blossomLight")[i % 3])
    m.light(0, 1.6, 1.8)
    m.light(-1.8, 1.4, 0.6)


@ribs("root-step")
def root_step(m, v):
    """Up 1.2 m by the roots of something that grew here, its top at z = 0."""
    for i in range(6):
        m.box(2.3, 0.2 * (6 - i), 0.34).at(0.05 * (-1) ** i, 0, 0.34 * (i + 0.5) - 0.02).paint("trunk" if i % 2 else "fenRoot")
        m.box(1.4, 0.04, 0.2).at(0.2 * (-1) ** i, 0.2 * (6 - i) - 0.02, 0.34 * (i + 0.5)).paint("hallMoss")


@ribs("orange-tree", 2)
def orange_tree(m, v):
    """An orange tree. Nobody planted it. He must have had one in his pocket."""
    m.loft([[(0.16 * c, 0, 0.16 * s) for c, s in oval(1, 1, 6)], [(0.13 * c + 0.1, 1.0, 0.13 * s) for c, s in oval(1, 1, 6)], [(0.1 * c, 1.7, 0.1 * s) for c, s in oval(1, 1, 6)]]).paint("trunk")
    for x, y, z, r, colour in ((0, 1.5, 0, 0.85, "hallLeaf"), (0.5, 1.3, 0.3, 0.56, "hallMoss"), (-0.5, 1.4, 0.1, 0.6, "hallLeafLight"), (0.1, 2.1, -0.1, 0.6, "hallLeafLight")):
        m.ball(r).scale(1, 0.86, 1).at(x, y, z).paint(colour).use("leaves")
    for i in range(8 - v * 2):
        a = i * 1.9 + v
        m.ball(0.12).at(0.8 * math.cos(a), 1.7 + 0.22 * (i % 4), 0.5 + 0.5 * math.sin(a)).paint("coralOrange").use("leaves")


@ribs("heart-fern", 3)
def heart_fern(m, v):
    count = (7, 6, 5)[v]
    for i in range(count):
        a = i / count * 360 + v * 30
        long = (1.0, 0.8, 0.6)[v]
        m.loft([[(-0.05, 0, 0), (0.05, 0, 0), (0, 0.06, 0)], [(-0.17, long * 0.9, long * 0.45), (0.17, long * 0.9, long * 0.45), (0, long * 0.97, long * 0.45)], [(0, long * 0.7, long * 1.05)] * 3]).turn(a).paint(("hallLeaf", "hallLeafLight", "hallMoss")[i % 3]).use("leaves")
    if v == 2:
        m.cylinder(0.04, 0.6, 5).paint("hallLeaf")
        m.ball(0.14).at(0, 0.56, 0).paint("blossom").use("leaves")


@ribs("gardener-bench")
def gardener_bench(m, v):
    m.box(2.2, 0.1, 0.8).at(0, 0.8, 0).paint("woodPale")
    for x in (-0.95, 0.95):
        m.box(0.12, 0.8, 0.7).at(x, 0, 0).paint("crateDark")
    for i in range(5):
        m.lathe([(0.12, 0), (0.17, 0.24)], 7).at(-0.8 + i * 0.36, 0.9, -0.12).paint("kilnBrick")
        m.ball(0.14).scale(1, 0.8 + 0.2 * (i % 3), 1).at(-0.8 + i * 0.36, 1.1, -0.12).paint(("hallLeafLight", "hallLeaf", "hallMoss")[i % 3])
    m.lathe([(0.16, 0.9), (0.2, 1.1), (0.14, 1.24)], 8).at(0.8, 0, 0.2).paint("clothTeal")
    m.box(0.4, 0.06, 0.06).tilt(z=24).at(1.06, 1.1, 0.2).paint("clothTeal")
    m.box(0.1, 1.2, 0.1).tilt(z=-14).at(-1.3, 0, 0.1).paint("trunk")
    m.box(0.26, 0.26, 0.06).tilt(z=-14).at(-1.3, 0, 0.1).paint("fishSilver")


@ribs("bean-row")
def bean_row(m, v):
    m.box(2.4, 0.3, 0.7).paint("trunk")
    m.box(2.2, 0.06, 0.54).at(0, 0.28, 0).paint("bogWood")
    for i in range(4):
        x = -0.85 + i * 0.57
        m.box(0.06, 1.5, 0.06).tilt(x=8).at(x, 0.3, 0.16).paint("woodPale")
        m.box(0.06, 1.5, 0.06).tilt(x=-8).at(x, 0.3, -0.16).paint("woodPale")
        for k in range(4):
            m.box(0.22, 0.18, 0.12).tilt(z=45).at(x + 0.08 * (-1) ** k, 0.44 + k * 0.33, 0.05).paint(("hallLeaf", "hallLeafLight")[(i + k) % 2]).use("leaves")
        m.box(0.07, 0.3, 0.07).at(x + 0.16, 0.8, 0.16).paint("hallMoss").use("leaves")
        m.ball(0.07).at(x - 0.12, 1.3, 0.14).paint("coralRed").use("leaves")


@ribs("moss-seat")
def moss_seat(m, v):
    m.rock(0.62, 0.1).scale(1.4, 0.75, 1).paint("mossBlueDark")
    m.ball(0.6).scale(1.4, 0.34, 1).at(0, 0.22, 0).paint("hallMoss")
    for x, z in ((-0.7, 0.3), (0.6, 0.4), (0.1, 0.6)):
        m.ball(0.08).at(x, 0.2, z).paint("blossomLight")


@ribs("vine-wall", sits="wall")
def vine_wall(m, v):
    """Vines from the roof to the floor, in flower where the lamp of him reaches."""
    for i in range(9):
        x = -1.6 + i * 0.4
        long = 2.2 + 1.2 * ((i * 5) % 4) / 3
        m.box(0.07, long, 0.05).at(x, 4.8 - long, 0.1).paint("mossBlueDark")
        for k in range(int(long / 0.5)):
            m.box(0.28, 0.24, 0.07).tilt(z=45).at(x + 0.1 * (-1) ** k, 4.6 - k * 0.5 - 0.3, 0.16).paint(("hallLeaf", "hallLeafLight", "hallMoss")[(i + k) % 3])
        if i % 3 == 1:
            m.ball(0.13).at(x, 4.7 - long, 0.2).paint(("blossom", "coralOrange", "blossomLight")[i % 3])


@ribs("snow-crack", sits="wall")
def snow_crack(m, v):
    """The way out: a crack with white day behind it, and snow that has come in a little and thought better of it."""
    m.loft([[(-0.9, 0, 0), (0.9, 0, 0), (0.9, 0, 0.12), (-0.9, 0, 0.12)], [(-0.5, 2.5, 0), (0.7, 2.5, 0), (0.7, 2.5, 0.12), (-0.5, 2.5, 0.12)]]).paint("mossBlueDark")
    m.loft([[(-0.62, 0, 0.1), (0.66, 0, 0.1), (0.66, 0, 0.18), (-0.62, 0, 0.18)], [(-0.2, 2.3, 0.1), (0.46, 2.3, 0.1), (0.46, 2.3, 0.18), (-0.2, 2.3, 0.18)]]).paint("snow").use("flame")
    m.ball(0.4).scale(1.8, 0.34, 1).at(0, 0, 0.4).paint("snow")
    m.box(1.0, 0.02, 0.9).at(0, 0, 0.9).paint("lampSky")


@ribs("stair-mouth", sits="wall")
def stair_mouth(m, v):
    m.box(1.7, 2.1, 0.1).at(0, 0, 0.02).paint("boneOldDark")
    m.cylinder(0.85, 0.1, 12).tilt(x=90).at(0, 2.1, -0.03).paint("boneOldDark")
    m.box(1.3, 2.06, 0.06).at(0, 0, 0.08).paint("post")
    m.box(1.2, 0.7, 0.03).at(0, 0, 0.12).paint("tentOrangeDark").use("flame")
    for x in (-0.7, 0.72):
        m.box(0.14, 1.2, 0.06).at(x, 1.3, 0.14).paint("hallLeaf").use("leaves")


# --- The marrow -------------------------------------------------------------------------------------------------


@marrow("carver-stall", 2)
def carver_stall(m, v):
    """What they make of him: combs and buttons on one, lamps and spoons on the other. Nothing larger than he would mind."""
    m.box(3.0, 0.86, 0.9).paint("boneOldShade")
    m.box(3.2, 0.12, 1.1).at(0, 0.84, 0).paint("boneOld")
    for x in (-1.5, 1.5):
        m.box(0.13, 2.7, 0.13).at(x, 0, -0.4).paint("boneOld")
    m.box(3.5, 0.1, 1.4).tilt(x=10).at(0, 2.6, 0).paint("clothMustard" if v else "feltRed")
    for i in range(4):
        m.box(0.4, 0.05, 1.42).tilt(x=10).at(-1.3 + i * 0.87, 2.66, 0).paint("canvas")
    if v == 0:
        for i in range(6):
            x = -1.25 + i * 0.5
            m.box(0.36, 0.06, 0.1).at(x, 0.96, -0.2).paint("ivoryLight")
            for k in range(3):
                m.box(0.06, 0.05, 0.2).at(x - 0.12 + k * 0.12, 0.96, -0.05).paint("ivoryLight")
            m.cylinder(0.1, 0.05, 8).at(x, 0.96, 0.3).paint(("brass", "marrowGlow", "ivoryLight")[i % 3])
    else:
        for i in range(4):
            x = -1.1 + i * 0.7
            m.lathe([(0.12, 0.96), (0.2, 1.1), (0.16, 1.32), (0.08, 1.38)], 7).at(x, 0, -0.1).paint("marrowGlow").use("flame")
            m.box(0.34, 0.05, 0.08).turn(20 * i).at(x, 0.96, 0.34).paint("ivoryLight")
    m.box(0.2, 0.28, 0.2).at(1.3, 2.0, 0.5).paint("lantern").use("flame")
    m.light(1.0, 2.0, 0.6)


@marrow("great-comb")
def great_comb(m, v):
    """A comb that took nine winters, for a beard that nobody has seen. It is a gift. They are waiting for him to ask."""
    m.box(2.8, 0.5, 0.2).at(0, 2.0, 0).paint("ivoryLight")
    for i in range(9):
        m.loft([[(-1.3 + i * 0.32 - 0.05, 0.2, -0.05), (-1.3 + i * 0.32 + 0.05, 0.2, -0.05), (-1.3 + i * 0.32 + 0.05, 0.2, 0.05), (-1.3 + i * 0.32 - 0.05, 0.2, 0.05)], [(-1.3 + i * 0.32 - 0.12, 2.0, -0.08), (-1.3 + i * 0.32 + 0.12, 2.0, -0.08), (-1.3 + i * 0.32 + 0.12, 2.0, 0.08), (-1.3 + i * 0.32 - 0.12, 2.0, 0.08)]]).paint("ivoryLight")
    for i in range(5):
        m.cylinder(0.12, 0.05, 7).tilt(x=90).at(-1.0 + i * 0.5, 2.24, 0.1).paint("marrowBlue").use("flame")
    for x in (-1.2, 1.2):
        m.box(0.3, 0.3, 0.9).at(x, 0, 0).paint("boneOldShade")


@marrow("bone-pillar")
def bone_pillar(m, v):
    m.lathe([(0.5, 0), (0.36, 0.3), (0.26, 0.9), (0.26, 1.3)], 7).paint("boneOld")
    m.lathe([(0.26, 1.28), (0.12, 1.32)], 7).paint("marrowGlow").use("flame")
    m.light(0, 1.3, 0)


@marrow("listening-stone")
def listening_stone(m, v):
    """A block with a hollow for an ear, polished by ears."""
    m.lathe([(0.6, 0), (0.5, 0.5), (0.56, 0.76), (0.4, 0.84)], 8).paint("boneOldShade")
    m.cylinder(0.3, 0.03, 9).at(0, 0.83, 0.02).paint("marrowGlow").use("flame")
    m.cylinder(0.17, 0.04, 8).at(0, 0.84, 0.02).paint("marrowDeep")
    m.light(0, 0.86, 0)


@marrow("comb-basket")
def comb_basket(m, v):
    m.lathe([(0.4, 0), (0.54, 0.5), (0.5, 0.52)], 9).paint("rope")
    m.lathe([(0.5, 0.24), (0.51, 0.32)], 9).paint("feltRed")
    for i in range(6):
        m.box(0.08, 0.6, 0.2).tilt(z=(i - 2.5) * 12).at((i - 2.5) * 0.12, 0.34, 0.1 * (-1) ** i).paint("ivoryLight")


@marrow("cell-wall", 2, sits="wall")
def cell_wall(m, v):
    """Cells as large as doors, some of them lived in: a lamp, a shelf, a pair of slippers."""
    for i, (x, y, r, kind) in enumerate(((-1.6, 3.0, 0.72, 0), (0, 3.3, 0.72, 1), (1.6, 3.0, 0.72, 2))):
        if v:
            kind = (kind + 1) % 3
        m.cylinder(r + 0.12, 0.12, 6).tilt(x=90).at(x, y, 0.0).paint("boneOld")
        m.cylinder(r, 0.1, 6).tilt(x=90).at(x, y, 0.05).paint("marrowDeep")
        if kind == 0:
            m.box(0.24, 0.32, 0.12).at(x, y - 0.2, 0.18).paint("lantern").use("flame")
        elif kind == 1:
            m.box(0.9, 0.06, 0.14).at(x, y - 0.1, 0.18).paint("woodPale")
            for k in range(3):
                m.box(0.14, 0.24, 0.1).at(x - 0.26 + k * 0.24, y - 0.04, 0.18).paint(("feltRed", "sunGold", "feltBlue")[k])
        else:
            m.box(0.7, 0.1, 0.16).at(x, y - 0.44, 0.18).paint("feltRed")
            m.ball(0.17).at(x - 0.1, y - 0.36, 0.2).scale(1.4, 0.8, 0.6).paint("furPale")
    m.light(-1.6 if v == 0 else 1.6, 2.9, 0.28)


def _way(m, inner, glow, trim):
    m.box(1.9, 2.3, 0.12).at(0, 0, 0.02).paint(trim)
    m.cylinder(0.95, 0.12, 6).tilt(x=90).at(0, 2.2, -0.04).paint(trim)
    m.box(1.4, 2.2, 0.07).at(0, 0, 0.1).paint(inner)
    m.box(1.2, 0.8, 0.03).at(0, 0, 0.16).paint(glow).use("flame")


@marrow("bath-arch", sits="wall")
def bath_arch(m, v):
    """To the bath: rosy light, and a towel on a hook for whoever forgot theirs."""
    _way(m, "roof", "blossom", "boneOld")
    m.box(0.5, 0.9, 0.1).at(1.25, 0.9, 0.08).paint("paintWhite")
    m.box(0.5, 0.1, 0.12).at(1.25, 1.1, 0.08).paint("poolTurquoise")


@marrow("well-arch", sits="wall")
def well_arch(m, v):
    """To the well: nearly no light, and a sign on which somebody has written MIND."""
    _way(m, "belowRock", "marrowBlue", "boneOldShade")
    m.box(0.7, 0.36, 0.06).tilt(z=6).at(-1.4, 1.5, 0.05).paint("woodPale")
    for k in range(4):
        m.box(0.07, 0.18, 0.02).tilt(z=6).at(-1.62 + k * 0.15, 1.58, 0.12).paint("post")


@marrow("spring-spout")
def spring_spout(m, v):
    """Where it comes in: a crack in the bone that somebody has given a lip and a face."""
    m.loft([[(-1.0, 0, -0.5), (1.0, 0, -0.5), (1.0, 0, 0.3), (-1.0, 0, 0.3)], [(-0.7, 2.3, -0.5), (0.7, 2.3, -0.5), (0.7, 2.3, 0.1), (-0.7, 2.3, 0.1)]]).paint("ivoryLight")
    m.box(0.9, 0.2, 0.5).at(0, 1.3, 0.2).paint("ivoryShade")
    m.box(0.6, 0.1, 0.3).at(0, 1.44, 0.3).paint("poolFilm")
    for x in (-0.3, 0.3):
        m.box(0.2, 0.07, 0.05).at(x, 1.86, 0.16).paint("iron")
    m.box(1.1, 0.14, 0.2).at(0, 2.06, 0.1).paint("ivoryShade")


@marrow("towel-rack")
def towel_rack(m, v):
    """Eleven towels, folded in the way of whoever lives in the spring. The twelfth is in use."""
    for x in (-0.8, 0.8):
        m.box(0.1, 1.7, 0.4).at(x, 0, 0).paint("woodPale")
    count = 0
    for y in (0.3, 0.8, 1.3):
        m.box(1.6, 0.06, 0.4).at(0, y, 0).paint("crate")
        for i in range(2):
            for k in range(2):
                if count == 11:
                    continue
                count += 1
                m.box(0.58, 0.13, 0.32).at(-0.37 + i * 0.72, y + 0.06 + k * 0.14, 0.02).paint(("paintWhite", "poolFilm", "blossomLight")[(i + k) % 3])


@marrow("wet-boots")
def wet_boots(m, v):
    for i, (x, colour) in enumerate(((-0.5, "feltRed"), (0.0, "bootLeather"), (0.5, "feltBlue"))):
        for k in (-0.1, 0.12):
            m.box(0.16, 0.4, 0.18).at(x + k, 0, -0.04).paint(colour)
            m.box(0.16, 0.14, 0.34).at(x + k, 0, 0.06).paint(colour)
            m.box(0.19, 0.08, 0.21).at(x + k, 0.38, -0.04).paint("furPale")
    m.box(1.6, 0.04, 0.6).at(0, 0, 0).paint("rope")


@marrow("steam-stones")
def steam_stones(m, v):
    for i, (x, z, r) in enumerate(((0, 0, 0.5), (0.55, 0.2, 0.34), (-0.5, 0.25, 0.3), (0.1, 0.5, 0.24))):
        m.rock(r, 0.14).at(x, 0, z).paint(("kilnBrick", "roof", "blush", "kilnBrick")[i])
    m.box(0.5, 0.05, 0.1).turn(20).at(0.1, 0.36, 0.1).paint("coralOrange").use("flame")
    m.light(0, 0.7, 0.4)


@marrow("bath-tiles", sits="wall")
def bath_tiles(m, v):
    """A picture in tiles of a very large person in a very small bath."""
    m.box(2.6, 1.7, 0.05).at(0, 1.2, 0.03).paint("ivoryLight")
    m.box(2.4, 1.5, 0.03).at(0, 1.3, 0.07).paint("poolFilm")
    m.box(1.0, 0.36, 0.03).at(0, 1.4, 0.1).paint("serpentSheen")
    m.box(0.7, 0.6, 0.03).at(0, 1.7, 0.09).paint("blush")
    m.box(0.44, 0.36, 0.03).at(0, 2.2, 0.1).paint("blush")
    m.box(0.5, 0.16, 0.03).at(0, 2.5, 0.12).paint("hairGrey")
    for x in (-0.7, 0.7):
        m.box(0.36, 0.2, 0.03).at(x, 1.7, 0.11).paint("blush")
        m.box(0.2, 0.36, 0.03).at(x * 1.2, 1.36, 0.11).paint("blush")


@marrow("well-rope")
def well_rope(m, v):
    """A windlass with more rope on it than there is mountain. All of it has been let down, once."""
    for x in (-1.0, 1.0):
        m.box(0.2, 1.5, 0.3).at(x, 0, 0).paint("boneOldShade")
        m.box(0.3, 0.2, 0.9).at(x, 0, 0).paint("boneOldDark")
    m.cylinder(0.42, 1.7, 9).tilt(z=90).at(0.85, 1.2, 0).paint("rope")
    for x in (-0.6, 0, 0.6):
        m.cylinder(0.44, 0.1, 9).tilt(z=90).at(x, 1.2, 0).paint("crateDark")
    m.box(0.1, 0.6, 0.1).at(1.2, 1.2, 0).paint("iron")
    m.box(0.09, 1.0, 0.09).at(0, 0.2, 0.44).paint("rope")


@marrow("well-lamp")
def well_lamp(m, v):
    m.lathe([(0.34, 0), (0.12, 0.2), (0.08, 1.3)], 7).paint("boneOldShade")
    m.box(0.26, 0.36, 0.26).at(0, 1.3, 0).paint("lantern").use("flame")
    m.box(0.34, 0.06, 0.34).at(0, 1.66, 0).paint("brass")
    m.light(0, 1.6, 0.3)


@marrow("name-scratches", sits="wall")
def name_scratches(m, v):
    """A tally of how much rope went down, by day, for a year. The last line is a question mark."""
    for row in range(4):
        for i in range(7 - row):
            m.box(0.06, 0.34, 0.03).tilt(z=(i * 13 + row * 7) % 11 - 5).at(-0.8 + i * 0.22, 2.4 - row * 0.5, 0.07 + 0.12).paint("ghostPath")
    m.box(0.3, 0.07, 0.03).at(0.9, 1.3, 0.19).paint("marrowGlow").use("flame")
    m.box(0.07, 0.26, 0.03).at(1.02, 1.08, 0.19).paint("marrowGlow").use("flame")
    m.box(0.08, 0.08, 0.03).at(0.9, 0.8, 0.19).paint("marrowGlow").use("flame")


def _lift(m):
    m.lathe([(0.95, 0), (1.0, 0.12), (0.9, 0.16)], 9).paint("boneOld")
    for i in range(7):
        if i in (1,):
            continue
        a = i / 7 * math.tau
        m.box(0.09, 1.0, 0.09).at(0.86 * math.cos(a), 0.1, 0.86 * math.sin(a)).paint("boneOldShade")
    m.lathe([(0.9, 1.06), (0.92, 1.14), (0.84, 1.14)], 9).paint("rope")
    for a in (0.4, 2.5, 4.6):
        m.loft([[(0.86 * math.cos(a) - 0.04, 1.1, 0.86 * math.sin(a)), (0.86 * math.cos(a) + 0.04, 1.1, 0.86 * math.sin(a)), (0.86 * math.cos(a), 1.1, 0.86 * math.sin(a) + 0.07)], [(-0.04, 2.6, 0), (0.04, 2.6, 0), (0, 2.6, 0.07)]]).paint("rope")


@marrow("bone-lift")
def bone_lift(m, v):
    """A basket of bone on a rope of hair. It goes up into the dark, humming."""
    _lift(m)
    m.box(0.09, 2.2, 0.09).at(0, 2.5, 0).paint("rope")
    m.ball(0.16).at(0, 2.44, 0).paint("marrowGlow").use("flame")
    m.light(0, 2.2, 0.6)


@model("bone-lift-top", group_of("hand"))
def bone_lift_top(m, v):
    """The same at the top, under a gallows of bone, beside a hole with a breath of warm air coming out of it."""
    _lift(m)
    m.cylinder(1.2, 0.05, 9).paint("nightIceDark")
    m.box(0.2, 3.4, 0.2).at(-1.3, 0, -0.5).paint("boneOldShade")
    m.box(1.7, 0.2, 0.2).at(-0.6, 3.3, -0.4).paint("boneOldShade")
    m.box(0.09, 0.8, 0.09).at(0, 2.55, 0).paint("rope")
    m.cylinder(0.24, 0.14, 8).tilt(x=90).at(0, 3.2, -0.1).paint("brass")
    m.box(0.2, 0.28, 0.2).at(-1.3, 2.3, -0.24).paint("lantern").use("lamp")
    m.light(-1.2, 2.4, 0)
