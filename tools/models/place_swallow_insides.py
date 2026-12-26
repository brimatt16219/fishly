"""
The rooms in the Swallow (task 5.70.1): the porch behind her baleen, the parlour, the
belly, the heart and the way up. Outlines are in swallowInsides.json, and what stands
where in packages/content/src/insides/swallowInsides.ts. Whatever moves by itself, which
the page hangs up (apps/client/src/swallow), is at the end.

She is alive, and it is to be seen from every room: her walls lean in towards the roof
as a ribcage does, they are soft and in folds, and nothing the inn has put up is quite
straight against them. Nothing in her is wet or raw.
"""

import math

from insides import THICK, Room, boards, model, tiles

GROUP = "inside-swallow"
FILE = "swallowInsides.json"
SOFT, SOFT_LIGHT, SOFT_DARK, SEAM = "crabRose", "crabPale", "giantLip", "crabShell"
BONE, BONE_SHADE = "ivoryLight", "boneOld"


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The shells ---------------------------------------------------------------------------


def _lean(high):
    """How far in over the room she comes at a height, as a share of the way up: a vault that is cut off."""
    return lambda t: 0.95 * t * t * (high / 5)


def flesh(main=SOFT, light=SOFT_LIGHT, dark=SOFT_DARK, cap="crabShell", papered=None, folds=4):
    """Her side: soft folds one over another, leaning in as they go up. `papered(m, long, high)` puts something on the lower part."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        lean = _lean(high)
        steps = 6
        m.loft([[(-wide / 2, high * k / steps, -THICK), (wide / 2, high * k / steps, -THICK),
                 (wide / 2, high * k / steps, lean(k / steps)), (-wide / 2, high * k / steps, lean(k / steps))] for k in range(steps + 1)]).paint(main)
        start = 0.62 if papered else 0.0
        for k in range(folds):
            t = start + (0.94 - start) * (k + 0.5) / folds
            y, out = high * t, lean(t)
            tall = (0.94 - start) * high / folds * 0.36
            m.loft([[(-long / 2, y - tall, out - 0.12), (-long / 2, y, out + 0.13), (-long / 2, y + tall, out - 0.04)],
                    [(long / 2, y - tall, out - 0.12), (long / 2, y, out + 0.13), (long / 2, y + tall, out - 0.04)]]).paint(light if k % 2 else dark)
        m.box(wide, 0.12, THICK + 0.1).at(0, high, lean(1) - THICK / 2).paint(cap)
        if papered:
            papered(m, long, high)

    return face


def wallpaper(m, long, high):
    """Stripes, a rail, and a row of small gold birds: all one could get in at the time."""
    count = max(1, round(long / 0.5))
    each = long / count
    tall = high * 0.58
    lean = _lean(high)
    for i in range(count):
        x = -long / 2 + (i + 0.5) * each
        m.loft([[(x - each / 2 + 0.01, y, lean(y / high)), (x + each / 2 - 0.01, y, lean(y / high)), (x + each / 2 - 0.01, y, lean(y / high) + 0.07), (x - each / 2 + 0.01, y, lean(y / high) + 0.07)]
                for y in (0.75, tall)]).paint("dyeMain" if i % 2 else "dyeShade")
        if i % 2 and each > 0.3:
            for y in (1.35, 2.15):
                z = lean(y / high) + 0.1
                m.box(0.2, 0.06, 0.03).at(x, y, z).paint("mapleGold")
                m.box(0.08, 0.06, 0.03).tilt(z=30).at(x - 0.1, y + 0.05, z).paint("mapleGold")
                m.box(0.08, 0.06, 0.03).tilt(z=-30).at(x + 0.1, y + 0.05, z).paint("mapleGold")
    m.box(long, 0.75, 0.1).at(0, 0, 0.05).paint("wreckHull")
    for i in range(max(1, round(long / 0.8))):
        x = -long / 2 + (i + 0.5) * long / max(1, round(long / 0.8))
        m.box(0.6, 0.4, 0.04).at(x, 0.16, 0.12).paint("wreckHullTop")
    m.box(long, 0.09, 0.18).at(0, 0.75, 0.09).paint("boxWoodLight")
    m.box(long, 0.09, 0.14).at(0, tall, lean(tall / high) + 0.07).paint("boxWoodLight")


def pads(colours, size=1.5):
    """Her own floor: rounded cushions of it, close together."""

    def lay(m, room, outline, y, free):
        from insides import _pieces, within
        for x, z, i, j in _pieces(outline, size, size * 0.86, free):
            x += size / 2 * (j % 2) - size / 4
            ring = [(x + math.cos(k / 6 * math.tau + math.pi / 6) * size * 0.55, z + math.sin(k / 6 * math.tau + math.pi / 6) * size * 0.55) for k in range(6)]
            if not all(within(outline, cx, cz) and free(cx, cz) for cx, cz in ring):
                ring = [(x + (cx - x) * 0.55, z + (cz - z) * 0.55) for cx, cz in ring]
                if not all(within(outline, cx, cz) and free(cx, cz) for cx, cz in ring):
                    continue
            m.land(ring, y + 0.01, y - 0.06, 0.1).paint(colours[(i * 3 + j * 5) % len(colours)])

    return lay


porch = Room(FILE, "swallow-porch", GROUP)
porch.floor(boards(("plank", "woodPale", "stormPlankPale"), 0.46), stub=SOFT_DARK, under="crabShellDark", rim="wreckHull", deep=1.2)
porch.walls(flesh(cap="crabShellDark"))

parlour = Room(FILE, "swallow-parlour", GROUP)
parlour.floor(boards(("boxWood", "bootLeatherLight", "boxWoodLight"), 0.42), stub="wreckHull", under="wreckTar")
parlour.walls(flesh(papered=wallpaper, folds=3))

belly = Room(FILE, "swallow-belly", GROUP)
belly.floor(pads((SOFT_LIGHT, SOFT, "giantSkinLight")), stub=SOFT_DARK, under=SEAM, rim="crabPale", deep=1.4)
belly.walls(flesh(folds=5))

heart = Room(FILE, "swallow-heart", GROUP)
heart.floor(pads(("crabShell", "coralRed", "giantLip"), 1.7), stub="crabShellDark", under="crabShellDark")
heart.walls(flesh("crabShell", "giantLip", "crabShellDark", "crabShellDark", folds=5))

hatch = Room(FILE, "swallow-hatch", GROUP)
hatch.floor(pads((SOFT, SOFT_LIGHT), 1.2), stub=SOFT_DARK, under=SEAM)
hatch.walls(flesh("slateViolet", "snowViolet", "giantSkinShade", "inkDark", folds=6))


# --- Hers ---------------------------------------------------------------------------------


@thing("swallow-rib", 2)
def rib(m, v):
    """One of her ribs, out of the wall and over: they are what the wallpaper is cut round. One has a hook in it."""
    points = [(0, 0.12), (1.2, 0.16), (2.4, 0.36), (3.5, 0.72), (4.4, 1.24)]
    for i, ((y0, z0), (y1, z1)) in enumerate(zip(points, points[1:])):
        w0, w1 = 0.26 - i * 0.02, 0.24 - i * 0.02
        m.loft([[(-w0, y0, z0 - 0.2), (w0, y0, z0 - 0.2), (w0 * 0.6, y0, z0 + 0.18), (-w0 * 0.6, y0, z0 + 0.18)],
                [(-w1, y1, z1 - 0.2), (w1, y1, z1 - 0.2), (w1 * 0.6, y1, z1 + 0.18), (-w1 * 0.6, y1, z1 + 0.18)]]).paint(BONE if i % 2 else BONE_SHADE)
    m.box(0.62, 0.16, 0.5).at(0, 0, 0.12).paint(BONE_SHADE)
    if v:
        m.box(0.06, 0.06, 0.26).at(0, 1.9, 0.5).paint("brass")
        m.box(0.06, 0.14, 0.06).at(0, 1.9, 0.62).paint("brass")
        m.box(0.42, 0.62, 0.1).at(0, 1.28, 0.56).paint("canvas")
        m.box(0.42, 0.08, 0.12).at(0, 1.5, 0.56).paint("canvasBlue")
    m.stands(0.5, 0.4, z=0.1)


@thing("swallow-arch")
def arch(m, v):
    """A way through her: a round lip that opens, warm behind, with a bead curtain somebody has hung in it."""
    for i in range(9):
        a0, a1 = math.pi * i / 9, math.pi * (i + 1) / 9
        ring = lambda a, r: (math.cos(a) * r * 0.82, math.sin(a) * r * 1.02 + 0.5)
        (x0, y0), (x1, y1) = ring(a0, 1.45), ring(a1, 1.45)
        (u0, w0), (u1, w1) = ring(a0, 1.05), ring(a1, 1.05)
        m.loft([[(x0, y0, -0.1), (u0, w0, -0.1), (u0, w0, 0.34), (x0, y0, 0.26)], [(x1, y1, -0.1), (u1, w1, -0.1), (u1, w1, 0.34), (x1, y1, 0.26)]]).paint(SOFT_LIGHT if i % 2 else SOFT_DARK)
    for s in (-1, 1):
        m.box(0.34, 0.52, 0.4).at(s * 1.02, 0, 0.1).paint(SOFT_DARK)
    m.box(1.72, 1.35, 0.06).at(0, 0, -0.06).paint("windowLit").use("lamp")
    m.box(1.2, 0.2, 0.06).at(0, 1.35, -0.06).paint("windowLit").use("lamp")
    for i in range(7):
        x = -0.66 + i * 0.22
        long = 1.42 - abs(x) * 0.7
        m.box(0.05, long, 0.05).at(x, 1.5 - long, 0.08).paint(("coralRed", "brass", "clothTeal")[i % 3])
    m.stands(0)


@thing("swallow-kerb")
def kerb(m, v):
    """Round the pool: smooth cushions of her own, with a brass foot rail that Marjorie keeps bright."""
    pool = belly.pools["belly"][1]
    count = len(pool)
    for i in range(count):
        (x0, z0), (x1, z1) = pool[i], pool[(i + 1) % count]
        long = math.hypot(x1 - x0, z1 - z0)
        parts = max(1, round(long / 1.15))
        for k in range(parts):
            t = (k + 0.5) / parts
            x, z = (x0 + (x1 - x0) * t) * 1.07, (z0 + (z1 - z0) * t) * 1.07
            m.cylinder(long / parts * 0.52, 0.17, 6, top=long / parts * 0.4).turn(i * 20).at(x, 0, z).paint(SOFT_LIGHT if (i + k) % 2 else "giantSkinLight")
    m.stands(0)


# --- What the inn has brought ----------------------------------------------------------------


@thing("swallow-post")
def post(m, v):
    """A mooring post with a brass knob and a turn of rope."""
    m.cylinder(0.15, 0.95, 7).at(0, -0.1, 0).paint("post")
    m.ball(0.17, 1).at(0, 0.8, 0).paint("brass")
    for y in (0.3, 0.42):
        m.cylinder(0.21, 0.09, 8).at(0, y, 0).paint("rope")
    m.stands(0.3)


@thing("swallow-board")
def board(m, v):
    """The board by the way in: VACANCIES, and always has been."""
    for x in (-0.6, 0.6):
        m.box(0.1, 1.7, 0.1).at(x, 0, 0).paint("post")
    m.box(1.5, 0.95, 0.09).at(0, 0.78, 0).paint("paintBlue")
    m.box(1.62, 0.1, 0.15).at(0, 1.72, 0).paint("sunGold")
    for side in (-0.06, 0.06):
        for y, w in ((1.5, 1.0), (1.32, 0.7)):
            m.box(w, 0.08, 0.03).at(0, y, side).paint("sunGold")
        m.box(0.5, 0.1, 0.03).at(0, 1.08, side).paint("sunGold")
        for s in (-1, 1):
            m.box(0.26, 0.09, 0.03).tilt(z=s * 32).at(s * 0.3, 1.14, side).paint("sunGold")
        m.box(0.9, 0.06, 0.03).at(0, 0.88, side).paint("paintWhite")
    m.stands(1.5, 0.3)


@thing("swallow-crates")
def crates(m, v):
    """What has come in with the tide, sorted: corks, a barrel of odd oars, and a wheel."""
    m.box(0.9, 0.7, 0.8).turn(8).at(-0.4, 0, 0).paint("crate")
    m.box(0.94, 0.1, 0.84).turn(8).at(-0.4, 0.3, 0).paint("crateDark")
    m.box(0.6, 0.5, 0.6).turn(-14).at(-0.35, 0.7, 0).paint("crateDark")
    m.lathe([(0.34, 0), (0.42, 0.45), (0.34, 0.9)], 9).at(0.55, 0, 0.1).paint("barrel")
    m.cylinder(0.43, 0.08, 9).at(0.55, 0.42, 0.1).paint("iron")
    for x, tilt, colour in ((0.45, 8, "woodPale"), (0.62, -12, "paintRed"), (0.7, -4, "woodPale")):
        m.box(0.07, 1.5, 0.07).tilt(z=tilt).at(x, 0.6, 0.05).paint(colour)
        m.box(0.2, 0.42, 0.05).tilt(z=tilt).at(x - math.sin(math.radians(tilt)) * 1.4, 1.95, 0.05).paint(colour)


@thing("swallow-mat")
def mat(m, v):
    """A doormat, with a worn place for each foot. It marks the ways out that stand where no wall is drawn."""
    m.box(1.3, 0.04, 0.8).paint("thatch")
    m.box(1.1, 0.05, 0.6).paint("canvasRed")
    for x in (-0.2, 0.2):
        m.box(0.18, 0.06, 0.4).at(x, 0, 0).paint("roofDark")
    m.stands(0)


@thing("swallow-bar")
def bar(m, v):
    """The bar, off a ship and too long for where it is, with taps, glasses upside down, the book, and the pepper."""
    m.box(3.6, 1.0, 0.62).paint("wreckHull")
    for i in range(6):
        m.box(0.48, 0.66, 0.06).at(-1.5 + i * 0.6, 0.16, 0.31).paint("wreckHullTop")
        m.box(0.24, 0.05, 0.04).at(-1.5 + i * 0.6, 0.5, 0.36).paint("brass")
    m.box(3.8, 0.1, 0.8).at(0, 1.0, 0.02).paint("boxWoodLight")
    m.box(3.6, 0.07, 0.07).at(0, 0.14, 0.46).paint("brass")
    for i in range(3):
        m.box(0.09, 0.36, 0.09).at(-1.1 + i * 0.22, 1.1, 0).paint("brass")
        m.box(0.09, 0.09, 0.2).at(-1.1 + i * 0.22, 1.38, 0.08).paint(("canvasRed", "paintWhite", "clothTeal")[i])
    for i in range(4):
        m.cylinder(0.09, 0.2, 7, top=0.07).at(-0.3 + (i % 2) * 0.2, 1.1, -0.14 + (i // 2) * 0.2).paint("spongeGlass")
    m.box(0.62, 0.06, 0.44).turn(-8).at(0.42, 1.1, 0.02).paint("canvas")
    m.box(0.04, 0.07, 0.44).turn(-8).at(0.42, 1.11, 0.02).paint("canvasRed")
    # A shelf of bottles on two brackets behind, and her own small bell.
    m.box(3.2, 0.08, 0.3).at(0, 1.95, -1.4).paint("boxWoodLight")
    for i in range(8):
        m.cylinder(0.1, 0.3 + 0.1 * (i % 3), 6).at(-1.4 + i * 0.4, 2.03, -1.4).paint(("glassGreen", "paneAmber", "coralRed", "poolTurquoise", "mothDusk")[i % 5])
    m.stands(3.7, 0.7)


@thing("swallow-pepper")
def pepper(m, v):
    """The pepper: a mill as tall as a cat, on a red cloth. It is meant to be seen."""
    m.box(0.52, 0.03, 0.52).turn(45).paint("canvasRed")
    m.lathe([(0.16, 0.02), (0.11, 0.2), (0.15, 0.34), (0.1, 0.48)], 9).paint("wreckTar")
    m.lathe([(0.12, 0.48), (0.12, 0.53)], 9).paint("brass")
    m.lathe([(0.1, 0.53), (0.15, 0.62), (0.05, 0.72)], 9).paint("wreckTar")
    m.ball(0.055, 1).at(0, 0.7, 0).paint("brass")
    m.stands(0)


@thing("swallow-stove")
def stove(m, v):
    """A round iron stove with a red window. Its pipe goes out through her somewhere, and she has never said anything."""
    for x in (-0.3, 0.3):
        for z in (-0.3, 0.3):
            m.box(0.12, 0.26, 0.12).at(x, 0, z).paint("iron")
    m.lathe([(0.5, 0.2), (0.62, 0.5), (0.6, 1.1), (0.4, 1.36)], 10).paint("iron")
    m.lathe([(0.64, 0.72), (0.64, 0.8)], 10).paint("brass")
    m.box(0.52, 0.4, 0.1).at(0, 0.5, 0.56).paint("bogWood")
    m.box(0.4, 0.28, 0.1).at(0, 0.56, 0.6).paint("emberGold").use("lamp")
    for x in (-0.07, 0.07):
        m.box(0.04, 0.3, 0.12).at(x, 0.55, 0.6).paint("iron")
    for i in range(3):
        m.cylinder(0.15, 0.95, 7).at(0, 1.3 + i * 0.9, 0).paint("iron" if i % 2 else "clothGrey")
    m.lathe([(0.24, 3.96), (0.24, 4.1)], 7).paint("brass")
    m.lathe([(0.2, 1.36), (0.24, 1.5), (0.16, 1.62)], 8).at(0.18, 0, 0.12).paint("canvasBlue")
    m.box(0.16, 0.05, 0.05).at(0.42, 1.5, 0.12).paint("canvasBlue")
    m.light(0, 0.8, 0.64)
    m.stands(1.2)


@thing("swallow-armchair", 2)
def armchair(m, v):
    """A deep chair that has taken somebody's shape; green, or mustard with a cushion."""
    a, b = (("pineDark", "pine"), ("clothMustard", "mapleGold"))[v]
    m.box(1.06, 0.36, 0.9).bevel(0.05).at(0, 0.12, 0).paint(a)
    m.box(0.72, 0.16, 0.7).bevel(0.04).at(0, 0.44, 0.06).paint(b)
    m.box(1.06, 0.95, 0.24).bevel(0.07).tilt(x=-8).at(0, 0.36, -0.4).paint(a)
    for x in (-0.46, 0.46):
        m.box(0.22, 0.42, 0.9).bevel(0.06).at(x, 0.4, 0.02).paint(b)
        m.box(0.1, 0.12, 0.1).at(x, 0, 0.34).paint("post")
    m.box(0.62, 0.03, 0.18).at(0, 1.24, -0.42).paint("ivoryLight")
    if v:
        m.box(0.42, 0.3, 0.14).bevel(0.05).tilt(x=-16).at(0, 0.58, -0.2).paint("canvasRed")
    else:
        m.box(0.5, 0.05, 0.36).tilt(x=8).at(0.0, 0.6, 0.1).paint("canvas")
    m.stands(1.1, 0.95)


@thing("swallow-table")
def table(m, v):
    """The table with the accounts on it: a very straight pile, a pot of pens, and one cup."""
    m.cylinder(0.85, 0.09, 12).at(0, 0.7, 0).paint("boxWoodLight")
    m.cylinder(0.13, 0.7, 7).paint("wreckHull")
    m.cylinder(0.45, 0.09, 8, top=0.3).paint("wreckHull")
    for i in range(5):
        m.box(0.5, 0.07, 0.36).at(-0.3, 0.79 + i * 0.07, -0.1).paint(("roofDark", "clothNavy", "canvas", "pineDark", "canvasRed")[i])
    m.box(0.62, 0.03, 0.42).at(0.3, 0.79, 0.24).paint("paintWhite")
    for i in range(4):
        m.box(0.46, 0.01, 0.025).at(0.3, 0.82, 0.1 + i * 0.09).paint("clothGrey")
    m.cylinder(0.1, 0.17, 7).at(0.46, 0.79, -0.28).paint("glassDeep")
    for x in (-0.03, 0.04):
        m.box(0.025, 0.3, 0.025).tilt(z=x * 300).at(0.46 + x, 0.85, -0.28).paint("ivoryLight")
    m.stands(1.4)


@thing("swallow-suitcases")
def suitcases(m, v):
    """Four of Mr Tarrow's, strapped, labelled, and with a cobweb between the third and the wall."""
    at = 0
    for i, (w, h, d, colour, band) in enumerate(((1.2, 0.44, 0.7, "bootLeather", "bootStitch"), (1.0, 0.36, 0.62, "clothNavy", "bootLeatherLight"), (0.82, 0.32, 0.54, "bootLeatherLight", "bootLeatherDark"), (0.5, 0.28, 0.4, "dyeMain", "dyeTrim"))):
        with m.group() as case:
            m.box(w, h, d).paint(colour)
            for x in (-w * 0.3, w * 0.3):
                m.box(0.08, h + 0.02, d + 0.03).at(x, -0.005, 0).paint(band)
            m.box(0.22, 0.05, 0.04).at(0, h * 0.72, d / 2 + 0.02).paint("brass")
            m.box(0.16, 0.13, 0.02).tilt(z=-10).at(w * 0.12, h * 0.2, d / 2 + 0.015).paint("paintWhite")
        case.turn((0, 7, -9, 14)[i]).at(0, at, 0)
        at += h
    m.box(0.5, 0.14, 0.5).turn(20).at(0.02, at, 0).paint("clothGrey")
    m.cylinder(0.17, 0.2, 8).at(0.02, at + 0.12, 0).paint("clothGrey")
    m.stands(1.2, 0.75)


@thing("swallow-rug")
def rug(m, v):
    """A round rug in rings, worn to a path between the bar and the stove."""
    for r, colour in ((2.5, "dyeShade"), (2.2, "dyeTrim"), (1.95, "clothTeal"), (1.45, "dyeTrim"), (1.25, "dyeMain"), (0.6, "mapleGold")):
        m.cylinder(r, 0.03, 16).scale(1, 1, 0.72).at(0, (2.5 - r) * 0.012, 0).paint(colour)
    m.stands(0)


@thing("swallow-tall-clock")
def tall_clock(m, v):
    """A clock as tall as a door, open, its weights in a row on the floor beside it. The page puts on its hands."""
    m.box(0.86, 0.36, 0.56).paint("wreckHull")
    m.box(0.62, 1.4, 0.42).at(0, 0.36, 0).paint("bootLeather")
    m.box(0.4, 1.1, 0.04).at(0, 0.5, 0.2).paint("bogWood")
    m.box(0.05, 0.75, 0.05).at(0, 0.8, 0.22).paint("brass")
    m.cylinder(0.13, 0.05, 9).tilt(x=90).at(0, 0.72, 0.22).paint("brass")
    m.box(0.42, 1.1, 0.05).turn(70).at(0.36, 0.5, 0.36).paint("boxWood")
    m.box(0.84, 0.84, 0.5).at(0, 1.76, 0).paint("wreckHull")
    m.prism(0.96, 0.3, 0.56).at(0, 2.6, 0).paint("wreckHull")
    m.cylinder(0.33, 0.05, 12).tilt(x=90).at(0, 2.18, 0.25).paint("ivoryLight")
    for i in range(3):
        m.cylinder(0.07, 0.22, 7).at(0.6 + i * 0.17, 0, 0.3).paint("brass")
    m.stands(0.86, 0.6)


@thing("swallow-green-door")
def green_door(m, v):
    """The one thing in the room that is this green: a street door with a step, a number and a letter box, let into a whale."""
    m.box(1.75, 2.7, 0.16).at(0, 0, 0.1).paint("paintWhite")
    m.box(1.35, 2.42, 0.1).at(0, 0, 0.18).paint("steamBright")
    for x in (-0.33, 0.33):
        for y, h in ((0.22, 0.75), (1.2, 0.75)):
            m.box(0.46, h, 0.05).at(x, y, 0.24).paint("steamLime")
            m.box(0.34, h - 0.14, 0.05).at(x, y + 0.07, 0.26).paint("steamBright")
    m.box(0.4, 0.09, 0.05).at(0, 1.04, 0.25).paint("brass")
    m.ball(0.08, 1).at(0.52, 0.95, 0.3).paint("brass")
    m.box(0.09, 0.26, 0.04).at(-0.1, 2.06, 0.25).paint("brass")
    m.box(0.09, 0.26, 0.04).at(0.1, 2.06, 0.25).paint("brass")
    m.loft([[(-0.85, 2.7, 0.0), (0.85, 2.7, 0.0), (0.85, 2.7, 0.3), (-0.85, 2.7, 0.3)], [(-0.5, 3.05, 0.0), (0.5, 3.05, 0.0), (0.5, 3.05, 0.26), (-0.5, 3.05, 0.26)]]).paint("windowLit").use("lamp")
    m.box(1.9, 0.12, 0.7).at(0, 0, 0.42).paint("ivoryCool")
    m.stands(0)


def _ladder(m, high, lean=0.0):
    for x in (-0.34, 0.34):
        m.loft([[(x - 0.05, 0, 0.3), (x + 0.05, 0, 0.3), (x + 0.05, 0, 0.42), (x - 0.05, 0, 0.42)],
                [(x - 0.05, high, 0.3 + lean), (x + 0.05, high, 0.3 + lean), (x + 0.05, high, 0.42 + lean), (x - 0.05, high, 0.42 + lean)]]).paint("boxWoodLight")
    for i in range(int(high / 0.36)):
        y = 0.3 + i * 0.36
        m.box(0.7, 0.07, 0.1).at(0, y, 0.36 + lean * y / high).paint("boxWood")


@thing("swallow-ladder")
def ladder(m, v):
    """Up into a round soft hole over the parlour, pale light coming down it."""
    _ladder(m, 3.5, 0.45)
    for i in range(8):
        a = i / 8 * math.tau
        m.ball(0.3, 1).at(math.cos(a) * 0.72, 3.3, 0.72 + math.sin(a) * 0.4).paint(SOFT_LIGHT if i % 2 else SOFT_DARK)
    m.cylinder(0.55, 0.08, 10).scale(1, 1, 0.55).at(0, 3.52, 0.72).paint("lampSky").use("lamp")
    m.box(0.6, 0.2, 0.05).at(0.0, 1.95, 0.5).paint("paintWhite")
    m.pyramid(0.16, 0.14, 0.04).at(0, 1.98, 0.54).paint("canvasRed")
    m.stands(0)


@thing("swallow-long-ladder")
def long_ladder(m, v):
    """The same ladder, farther up, to the lid. While she is under, the lid is shut and drips."""
    _ladder(m, 5.9, 1.05)
    m.cylinder(0.78, 0.12, 12).tilt(x=16).at(0, 5.85, 1.5).paint("brass")
    m.stands(0)


@thing("swallow-daylight")
def daylight(m, v):
    """A round of light on the floor under the blowhole."""
    m.cylinder(1.25, 0.03, 14).paint("lampSky")
    m.cylinder(0.95, 0.045, 14).paint("sparkWhite").use("lamp")
    m.stands(0)


@thing("swallow-coats")
def coats(m, v):
    """Oilskins for whoever goes up, and one umbrella in the stand. There were two."""
    m.box(1.5, 0.14, 0.12).at(0, 1.7, -0.1).paint("boxWoodDark")
    for x in (-0.6, 0.6):
        m.box(0.1, 1.8, 0.1).at(x, 0, -0.1).paint("boxWoodDark")
    for i, colour in enumerate(("coralYellow", "tentOrange", "coralYellow")):
        x = -0.42 + i * 0.42
        m.loft([[(x - 0.24, 0.5, -0.1), (x + 0.24, 0.5, -0.1), (x + 0.24, 0.5, 0.16), (x - 0.24, 0.5, 0.16)], [(x - 0.12, 1.68, -0.06), (x + 0.12, 1.68, -0.06), (x + 0.12, 1.68, 0.08), (x - 0.12, 1.68, 0.08)]]).paint(colour)
    m.cylinder(0.2, 0.5, 8).at(0.95, 0, 0.1).paint("verdigris")
    m.cylinder(0.07, 0.75, 6, top=0.03).at(0.95, 0.3, 0.1).paint("clothNavy")
    m.stands(1.6, 0.5)


@thing("swallow-flight")
def flight(m, v):
    """Up to the gallery: 1.2 m in seven treads, its top at z = 0, with a rail somebody has wound with ribbon."""
    count, tread, rise, wide = 7, 0.32, 1.2, 1.6
    each = rise / count
    for i in range(count):
        high = each * (count - i)
        m.box(wide, high, tread).at(0, 0, tread * (i + 0.5)).paint("boxWoodLight" if i % 2 else "boxWood")
        m.box(wide * 0.6, 0.02, tread * 0.7).at(0, high - 0.01, tread * (i + 0.5)).paint("clothTeal")


@thing("swallow-rail")
def rail(m, v):
    """The rail of the gallery, over the pool."""
    for i in range(9):
        m.box(0.07, 0.8, 0.07).at(-3.7 + i * 0.925, 0, 0).paint("boxWoodLight")
    m.box(7.6, 0.08, 0.14).at(0, 0.8, 0).paint("boxWood")
    for i in (1, 4, 6):
        m.box(0.6, 0.5, 0.05).at(-3.7 + i * 0.925 + 0.4, 0.34, 0.09).paint(("canvasRed", "paintWhite", "clothTeal")[i % 3])
    m.stands(7.6, 0.16)


@thing("swallow-tub")
def tub(m, v):
    """The wash tub, the board in it, and suds."""
    m.lathe([(0.5, 0), (0.62, 0.52)], 10).paint("woodPale")
    m.lathe([(0.6, 0.16), (0.61, 0.24)], 10).paint("iron")
    for i in range(6):
        a = i / 6 * math.tau
        m.ball(0.2, 1).at(math.cos(a) * 0.32, 0.36, math.sin(a) * 0.32).paint("cloudWhite")
    m.box(0.42, 0.8, 0.06).tilt(x=-16).at(0, 0.28, -0.2).paint("boxWood")
    m.stands(1.15)


@thing("swallow-stool")
def stool(m, v):
    """A stool by the pool, a tin of worms on it with a lid."""
    m.cylinder(0.32, 0.09, 9).at(0, 0.42, 0).paint("boxWoodLight")
    for i in range(3):
        a = i / 3 * math.tau
        m.box(0.08, 0.46, 0.08).at(math.cos(a) * 0.2, 0, math.sin(a) * 0.2).paint("boxWood")
    m.cylinder(0.13, 0.16, 8).at(0.04, 0.51, 0).paint("verdigris")
    m.stands(0.6)


@thing("swallow-chair")
def chair(m, v):
    """One plain chair, its arms worn pale. It is the only thing in the room."""
    for x in (-0.28, 0.28):
        m.box(0.09, 0.46, 0.09).at(x, 0, 0.26).paint("boxWoodDark")
        m.box(0.09, 1.25, 0.09).tilt(x=-5).at(x, 0, -0.26).paint("boxWoodDark")
        m.box(0.12, 0.07, 0.6).at(x * 1.12, 0.72, 0.02).paint("woodPale")
        m.box(0.08, 0.3, 0.08).at(x * 1.12, 0.44, 0.24).paint("boxWoodDark")
    m.box(0.66, 0.08, 0.62).at(0, 0.44, 0).paint("boxWood")
    for y in (0.72, 0.92, 1.12):
        m.box(0.56, 0.12, 0.05).at(0, y, -0.32).paint("boxWood")
    m.box(0.5, 0.05, 0.46).at(0, 0.52, 0.02).paint("paintWhite")
    m.stands(0.6)


# --- What moves by itself, which the page hangs up --------------------------------------------------


@thing("swallow-lamp", sits="joint")
def lamp(m, v):
    """A hanging lamp about its hook, which leans as she turns. One of forty."""
    m.box(0.03, 0.75, 0.03).at(0, -0.75, 0).paint("iron")
    m.lathe([(0.32, -1.08), (0.22, -0.84)], 8).paint("lampYellow").use("lamp")
    m.lathe([(0.34, -1.14), (0.33, -1.06)], 8).paint("brass")
    m.lathe([(0.23, -0.86), (0.06, -0.72)], 8).paint("brass")
    m.ball(0.12, 1).at(0, -1.2, 0).paint("lampYellow").use("lamp")
    m.light(0, -1.2, 0)


@thing("swallow-washing", 2, sits="joint")
def washing(m, v):
    """A line across the belly about its middle, twelve metres long, and the washing on it, blown one way or the other as she breathes."""
    s = -1 if v else 1
    for i in range(12):
        x0, x1 = -6 + i, -5 + i
        sag = lambda x: -0.7 * (1 - (x / 6) ** 2)
        m.loft([[(x0, sag(x0) - 0.02, -0.02), (x0, sag(x0) + 0.02, -0.02), (x0, sag(x0), 0.03)], [(x1, sag(x1) - 0.02, -0.02), (x1, sag(x1) + 0.02, -0.02), (x1, sag(x1), 0.03)]]).paint("rope")
    for x, w, h, colour, band in ((-4.6, 0.9, 1.1, "paintWhite", "canvasBlue"), (-3.3, 0.5, 0.7, "canvasRed", "canvasRed"), (-2.4, 0.36, 0.55, "clothMustard", "clothNavy"), (-1.9, 0.36, 0.55, "clothMustard", "clothNavy"),
                                  (-0.8, 1.2, 1.2, "blossomLight", "coralPink"), (0.7, 0.8, 0.9, "clothTeal", "poolMint"), (1.8, 0.4, 0.6, "paintWhite", "paintWhite"), (2.7, 0.9, 1.1, "canvas", "canvasRed"), (3.9, 0.5, 0.75, "mothDusk", "coralLavender"), (4.8, 0.36, 0.55, "coralRed", "paintWhite")):
        y = -0.7 * (1 - (x / 6) ** 2)
        out = 0.16 * s
        m.loft([[(x - w / 2, y - h, out - 0.02), (x + w / 2, y - h, out - 0.02), (x + w / 2, y - h, out + 0.03), (x - w / 2, y - h, out + 0.03)],
                [(x - w / 2, y, -0.02), (x + w / 2, y, -0.02), (x + w / 2, y, 0.03), (x - w / 2, y, 0.03)]]).paint(colour)
        m.box(w, 0.1, 0.07).at(x, y - h * 0.78, out * 0.78).paint(band)
        for k in (-1, 1):
            m.box(0.05, 0.14, 0.09).at(x + k * w * 0.36, y - 0.07, 0).paint("woodPale")


@thing("swallow-rope", 2)
def rope(m, v):
    """The bell rope beside the pool, on a crook of her own rib, with a striped grip. The second is it pulled."""
    down = 0.28 if v else 0.0
    m.box(0.5, 0.14, 0.5).paint("boxWoodDark")
    m.box(0.16, 3.2, 0.16).paint("boxWood")
    m.box(0.12, 0.12, 1.1).at(0, 3.1, 0.45).paint("boxWood")
    m.lathe([(0.36, 0), (0.3, 0.14), (0.22, 0.44), (0.07, 0.54)], 9).tilt(z=12 if v else 0).at(0, 2.52, 0.9).paint("brass")
    m.ball(0.09, 1).at(-0.1 if v else 0, 2.42, 0.9).paint("bronzeDark")
    m.box(0.05, 1.3, 0.05).at(0.22, 1.35 - down, 0.9).paint("rope")
    for i in range(4):
        m.box(0.15, 0.14, 0.15).at(0.22, 0.86 + i * 0.14 - down, 0.9).paint("canvasRed" if i % 2 else "paintWhite")
    m.box(0.12, 0.12, 0.12).at(0.22, 0.72 - down, 0.9).paint("sunGold")
    m.stands(0.4)


@thing("swallow-gauge")
def gauge(m, v):
    """What lies outside, on painted tiles in a brass frame: the deep, a mountain of fire, coral, and ice. The page lights the one it is."""
    for x in (-1.5, 1.5):
        m.box(0.12, 2.75, 0.16).at(x, 0, 0).paint("brass")
    for y in (1.0, 2.7):
        m.box(3.1, 0.12, 0.2).at(0, y, 0).paint("brass")
    m.box(3.0, 1.7, 0.1).at(0, 1.05, -0.02).paint("inkDark")
    m.box(3.0, 0.5, 0.08).at(0, 0.3, -0.02).paint("boxWood")
    m.stands(3.1, 0.35)


@thing("swallow-tile", 8, sits="joint")
def tile(m, v):
    """One tile of the gauge about its middle, 0.6 m square: four pictures, dull, and then the same four lit."""
    kind, lit = v % 4, v >= 4
    ground = ("inkStone", "rustStoneDark", "bronzeDark", "slateViolet")[kind] if not lit else ("paneBlue", "tentOrange", "poolTurquoise", "wisp")[kind]
    mark = ("inkLight", "rustStone", "verdigris", "snowViolet")[kind] if not lit else ("sparkWhite", "lampYellow", "coralPink", "cloudWhite")[kind]
    tile_part = m.box(0.62, 0.62, 0.06).at(0, -0.31, 0)
    tile_part.paint(ground)
    if lit:
        tile_part.use("lamp")
        m.box(0.7, 0.7, 0.04).at(0, -0.35, -0.02).paint("sunGold")
    if kind == 0:
        for y in (-0.16, 0.0, 0.16):
            for i in range(3):
                m.box(0.14, 0.05, 0.03).at(-0.18 + i * 0.18, y + (0.04 if i % 2 else 0), 0.04).paint(mark)
    elif kind == 1:
        m.pyramid(0.46, 0.34, 0.06).at(0, -0.2, 0.04).paint(mark)
        m.box(0.08, 0.14, 0.05).at(0, 0.1, 0.05).paint(mark)
    elif kind == 2:
        m.box(0.07, 0.36, 0.04).at(0, -0.2, 0.05).paint(mark)
        for s, y in ((-1, -0.08), (1, 0.0)):
            m.box(0.07, 0.24, 0.04).tilt(z=-s * 40).at(s * 0.02, y, 0.05).paint(mark)
    else:
        for k in range(3):
            m.box(0.06, 0.46, 0.04).tilt(z=k * 60).at(math.sin(math.radians(k * 60)) * 0.23, -math.cos(math.radians(k * 60)) * 0.23, 0.05).paint(mark)


@thing("swallow-clock", 3, sits="joint")
def clock(m, v):
    """A wall clock about its middle, against a wall behind it: round, square, or like a small house. All at ten past four."""
    if v == 0:
        m.cylinder(0.36, 0.12, 12).tilt(x=90).at(0, 0, 0).paint("brass")
    elif v == 1:
        m.box(0.7, 0.7, 0.14).at(0, -0.35, 0.06).paint("wreckHull")
    else:
        m.box(0.62, 0.66, 0.2).at(0, -0.36, 0.08).paint("boxWood")
        m.prism(0.9, 0.36, 0.3).at(0, 0.28, 0.08).paint("roof")
        for x in (-0.12, 0.12):
            m.box(0.03, 0.5, 0.03).at(x, -0.85, 0.1).paint("iron")
            m.cylinder(0.05, 0.14, 6).at(x, -0.95, 0.1).paint("bronzeDark")
    m.cylinder(0.27, 0.05, 12).tilt(x=90).at(0, 0, 0.16).paint("ivoryLight")
    m.stands(0)


@thing("swallow-hand", 2, sits="joint")
def hand(m, v):
    """A clock's hand about its pin, pointing up: the long and the short."""
    m.box(0.045, 0.23 if v == 0 else 0.15, 0.02).at(0, -0.02, 0).paint("bogWood")


@thing("swallow-heart", 3, sits="joint")
def heart_model(m, v):
    """Her heart, as large as a rowing boat stood on end, lit from within: at rest, filling, and full. No veins: it is a lamp."""
    k = (1.0, 1.06, 1.12)[v]
    rows = ((0.25, 0.5), (0.9, 1.15), (1.7, 1.65), (2.5, 1.75), (3.1, 1.4), (3.45, 0.8))
    for (y0, r0), (y1, r1), colour in zip(rows, rows[1:], ("crabShell", "coralRed", "coralPink", "coralRed", "crabShell")):
        ring = lambda y, r: [(math.cos(i / 10 * math.tau) * r * k, y * (1 + (k - 1) * 0.6), math.sin(i / 10 * math.tau) * r * 0.72 * k) for i in range(10)]
        piece = m.loft([ring(y0, r0), ring(y1, r1)]).paint(colour)
        if colour == "coralPink":
            piece.use("lamp")
    for s, r in ((-1, 0.85), (1, 0.72)):
        m.ball(r * k, 2).at(s * 0.72 * k, 2.55, 0).paint("coralRed")
    m.light(0, 2.1, 1.15)
    # Soft bands that hold it to the wall.
    for x, y, tilt in ((-1.5, 2.9, 40), (1.5, 2.9, -40)):
        m.cylinder(0.24, 2.0, 7, top=0.36).tilt(z=tilt, x=-24).at(x, y, -0.3).paint("giantLip")
    m.stands(2.8, 1.8)


@thing("swallow-curtain", sits="joint")
def curtain(m, v):
    """One plate of the baleen curtain about where it hangs, five metres long and frayed. The page hangs a row of them, and light through it."""
    m.loft([[(-0.24, -4.7, 0.0), (0.24, -4.7, 0.0), (0.24, -4.7, 0.08), (-0.24, -4.7, 0.08)], [(-0.36, 0, 0), (0.36, 0, 0), (0.36, 0, 0.12), (-0.36, 0, 0.12)]]).paint("boneOld")
    m.box(0.1, 4.2, 0.05).at(-0.08, -4.3, 0.1).paint("ivoryLight")
    for i in range(4):
        m.box(0.07, 0.3 + 0.12 * (i % 2), 0.05).at(-0.18 + i * 0.12, -5.0, 0.04).paint("boneOldShade")


@thing("swallow-opening", 2, sits="joint")
def opening(m, v):
    """What is seen out through her mouth, against the wall behind the curtain: sky and sea, or the dark of the deep with a few lights in it."""
    half, high = 5.2, 4.2
    count = 13
    for i in range(count):
        x = (i - (count - 1) / 2) * (2 * half / count)
        top = high * math.sqrt(max(0.05, 1 - (abs(x) / (half + 0.5)) ** 2.4))
        wide = 2 * half / count + 0.01
        m.box(wide, 0.32, 0.12).at(x, top - 0.1, 0.04).paint("crabPale")
        m.box(wide, 0.24, 0.16).at(x, 0, 0.04).paint("crabPale")
        if v == 0:
            sea = min(top, 1.5)
            m.box(wide, sea, 0.06).at(x, 0, 0).paint("poolTurquoise").use("lamp")
            m.box(wide, 0.1, 0.03).at(x, sea - 0.1, 0.05).paint("cloudWhite").use("lamp")
            if top > sea:
                m.box(wide, top - sea, 0.06).at(x, sea, 0).paint("wisp").use("lamp")
        else:
            m.box(wide, top, 0.06).at(x, 0, 0).paint("inkDark")
            m.box(wide, top * 0.45, 0.03).at(x, top * 0.55, 0.05).paint("inkStone")
    if v == 0:
        for x, y, w in ((-2.6, 2.5, 1.5), (-1.9, 2.8, 0.9), (1.7, 2.1, 1.7), (2.4, 2.4, 0.8)):
            m.box(w, 0.22, 0.03).at(x, y, 0.05).paint("cloudWhite").use("lamp")
        for x, y in ((-3, 0.6), (-0.6, 0.9), (1.4, 0.5), (3.2, 0.8)):
            m.box(0.7, 0.08, 0.03).at(x, y, 0.05).paint("wisp").use("lamp")
    else:
        for x, y in ((-3.2, 1.2), (-1.4, 2.6), (0.6, 0.9), (1.5, 2.2), (3.1, 1.5)):
            m.box(0.12, 0.12, 0.03).at(x, y, 0.07).paint("poolTurquoise").use("lamp")
        m.box(1.4, 0.3, 0.03).at(-0.2, 1.7, 0.07).paint("inkLight")
        m.box(0.3, 0.6, 0.03).at(-1.0, 1.55, 0.07).paint("inkLight")
