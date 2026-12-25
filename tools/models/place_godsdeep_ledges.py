"""
The ledges of the Godsdeep (task 5.27), from the last daylight down to where he sits.
Outlines are in packages/content/src/insides/godsdeepInsides.json, and what stands where
in godsdeepInsides.ts beside it. Nothing here is black: the darkest ground is an ink blue
with a lighter edge, so that a phone shows it in daylight.
"""

import math
import random

from insides import THICK, Room, boards, model, within
from place_frostspire import flat
from place_godsdeep import rope

FILE = "godsdeepInsides.json"
GROUP = "inside-godsdeep"


def thing(name, variants=1, sits="ground"):
    return model(name, GROUP, variants=variants, sits=sits)


# --- The shells -------------------------------------------------------------------


def bedrock(colours, size=2.3, loose=0.34):
    """Worn slabs that fit one another badly, each of one face: their corners are shared, and pushed about."""

    def lay(m, room, outline, y, free):
        xs, zs = [p[0] for p in outline], [p[1] for p in outline]
        columns, rows = math.ceil((max(xs) - min(xs)) / size), math.ceil((max(zs) - min(zs)) / size)
        rng = random.Random(len(outline) * 31 + columns)
        at = {
            (i, j): (min(xs) + i * size + rng.uniform(-loose, loose) * size * 0.7, min(zs) + j * size + rng.uniform(-loose, loose) * size * 0.7)
            for i in range(columns + 1)
            for j in range(rows + 1)
        }
        for i in range(columns):
            for j in range(rows):
                corners = [at[i, j], at[i + 1, j], at[i + 1, j + 1], at[i, j + 1]]
                mid = (sum(p[0] for p in corners) / 4, sum(p[1] for p in corners) / 4)
                corners = [(mid[0] + (x - mid[0]) * 0.955, mid[1] + (z - mid[1]) * 0.955) for x, z in corners]
                if not all(within(outline, *c) and free(*c) for c in corners):
                    continue
                # In patches as wide as a room, and not a chessboard.
                tone = math.sin(i * 0.7 + j * 0.31) + math.cos(j * 0.83 - i * 0.22) + rng.uniform(-0.7, 0.7)
                flat(m, corners, y).paint(colours[0 if tone > 0.7 else 1 if tone > -0.8 else 2])

    return lay


def cliff(main, light, dark, cap, every=3.4, specks=None):
    """A cliff in buttresses, each with a lit edge, and a line or two of an older floor across it."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(main)
        m.box(wide, 0.16, THICK + 0.1).at(0, high, -THICK / 2).paint(cap)
        count = max(1, round(long / every))
        each = long / count
        for i in range(count):
            x = -long / 2 + (i + 0.5) * each
            w = each * (0.36 + 0.12 * ((i * 7) % 3) / 2)
            tall = high * (0.62 + 0.14 * ((i * 5) % 3))
            out = 0.5 + 0.3 * ((i * 3) % 2)
            m.loft(
                [
                    [(x - w, 0, 0), (x - w * 0.5, 0, out), (x + w * 0.6, 0, out * 0.9), (x + w, 0, 0)],
                    [(x - w * 0.8, tall, 0), (x - w * 0.3, tall, out * 0.5), (x + w * 0.4, tall, out * 0.45), (x + w * 0.7, tall, 0)],
                ]
            ).paint((light, main, dark)[(i * 2 + i // 3) % 3])
            if specks and i % 2 == 0:
                for k in range(3):
                    m.box(0.16, 0.16, 0.1).at(x + w * (0.7 - k * 0.4), high * (0.3 + 0.2 * k), 0.16 + out * 0.4).paint(specks[k % len(specks)]).use("flame")
        for y in (0.36, 0.7):
            m.box(long, 0.14, 0.12).at(0, high * y, 0.06).paint(dark if y < 0.5 else light)

    return face


def shell(name, floor, wall, **more):
    room = Room(FILE, name, GROUP)
    room.floor(floor, **more)
    room.walls(wall)


shell(
    "deep-ledge",
    bedrock(("deepSand", "deepStoneLight", "deepStone")),
    cliff("deepStone", "deepStoneLight", "deepStoneDark", "deepEdge", specks=("spongeGlow", "lampSky")),
    stub="deepStoneLight",
    under="deepStoneDark",
    rim="deepEdge",
)
shell(
    "deep-table",
    bedrock(("tableLight", "tableStone", "tableDark")),
    cliff("tableStone", "tableLight", "tableDark", "glimLight", specks=("glimLight", "poolMint")),
    stub="tableLight",
    under="tableDark",
    rim="boneOld",
)
shell(
    "deep-ink",
    bedrock(("inkLight", "inkStone", "inkStone")),
    cliff("inkStone", "inkLight", "inkDark", "inkEdge"),
    stub="inkLight",
    under="inkDark",
    rim="inkEdge",
)


def quilt(m, room, outline, y, free):
    """A bed as wide as a harbour: squares of cloth, with a stitch at each corner."""
    size = 3.0
    xs, zs = [p[0] for p in outline], [p[1] for p in outline]
    high = y > room.y + 0.1
    colours = ("pillowWhite", "pillowWhite", "pillowShade") if high else ("blanketBlue", "blanketBlueLight", "blanketBlueDark", "blanketBlueLight")
    for i in range(math.ceil((max(xs) - min(xs)) / size)):
        for j in range(math.ceil((max(zs) - min(zs)) / size)):
            x, z = min(xs) + (i + 0.5) * size, min(zs) + (j + 0.5) * size
            half = size / 2 - 0.07
            whole = [(x + p * half, z + q * half) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            if all(within(outline, *c) and free(*c) for c in whole):
                flat(m, whole, y).paint(colours[(i * 3 + j * 5 + i * j) % len(colours)])
                continue
            for a, b in ((-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5)):
                corners = [(x + (a + p) * half, z + (b + q) * half) for p, q in ((-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5))]
                if all(within(outline, *c) and free(*c) for c in corners):
                    flat(m, corners, y).paint(colours[(i * 3 + j * 5 + i * j) % len(colours)])


def curtain(main, light, dark, cap, every=1.5):
    """Cloth that hangs in folds."""

    def face(m, long, high, edge):
        wide = long + THICK * 0.8
        m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint(dark)
        m.box(wide, 0.3, THICK + 0.3).at(0, high - 0.1, -THICK / 2 + 0.1).paint(cap)
        count = max(1, round(long / every))
        for i in range(count):
            x = -long / 2 + (i + 0.5) * long / count
            w = long / count * 0.42
            m.loft([[(x - w, y, 0), (x - w * 0.3, y, d), (x + w * 0.4, y, d * 0.9), (x + w, y, 0)] for y, d in ((0, 0.62), (high * 0.5, 0.36), (high - 0.1, 0.3))]).paint((main, light, main)[i % 3])

    return face


shell("deep-bed", quilt, curtain("blanketBlue", "blanketBlueLight", "blanketBlueDark", "brass", 2.4), stub="blanketBlueLight", under="blanketBlueDark", rim="spongeGlow")


def compartments(m, long, high, edge):
    """The side of a tackle box: planed boards, a shelf, and small drawers with a brass pull each."""
    wide = long + THICK * 0.8
    m.box(wide, high, THICK).at(0, 0, -THICK / 2).paint("boxWood")
    m.box(wide, 0.2, THICK + 0.2).at(0, high, -THICK / 2).paint("brass")
    m.box(long, 0.3, 0.12).at(0, 0, 0.06).paint("boxWoodDark")
    m.box(long, 0.18, 0.7).at(0, high * 0.56, 0.35).paint("boxWoodLight")
    count = max(1, round(long / 2.0))
    for i in range(count):
        x = -long / 2 + (i + 0.5) * long / count
        m.box(long / count - 0.24, high * 0.34, 0.14).at(x, high * 0.12, 0.07).paint(("boxWoodLight", "boxWood")[i % 2])
        m.box(0.36, 0.14, 0.12).at(x, high * 0.28, 0.18).paint("brass")
        # On the shelf, by size.
        if i % 3 == 0:
            m.lathe([(0.3, 0), (0.42, 0.3), (0.2, 0.7)], 7).at(x, high * 0.56 + 0.18, 0.36).paint(("canvasRed", "paneTeal", "sunGold")[(i // 3) % 3])
        elif i % 3 == 1:
            m.box(0.7, 0.4, 0.4).at(x, high * 0.56 + 0.18, 0.34).paint(("clothTeal", "wallPink")[(i // 3) % 2])
        else:
            for k in range(2):
                m.box(0.12, 0.8 - 0.2 * k, 0.12).at(x - 0.16 + k * 0.34, high * 0.56 + 0.18, 0.34).paint("fishSilver")


shell("deep-box", boards(("boxWoodLight", "boxWood", "boxWoodLight", "crate"), wide=1.1, along="x", gap=0.07), compartments, stub="boxWoodLight", under="boxWoodDark")
shell("deep-fold", bedrock(("coatWoolLight", "coatWool", "coatWool"), 1.1, 0.2), curtain("coatWool", "coatWoolLight", "coatWoolDark", "brass", 1.1), stub="coatWoolLight", under="coatWoolDark")


@thing("deep-steps", sits="water")
def steps(m, v):
    """Three worn steps, 3 m wide, up 1.05 m from +z to -z, a line of light along each."""
    m.box(3.0, 0.1, 1.35).at(0, -0.08, 0).paint("deepStoneDark")
    for k in range(3):
        deep = 1.35 - 0.45 * k
        z = -0.675 + deep / 2
        m.box(3.0, 0.35, deep).at(0, 0.35 * k, z).paint(("deepStoneLight", "deepSand", "deepStoneLight")[k])
        m.box(3.0, 0.07, 0.08).at(0, 0.35 * k + 0.28, z + deep / 2 - 0.03).paint("deepEdge")


# --- The Lamp Ledge ----------------------------------------------------------------


@thing("deep-cage-foot")
def cage_foot(m, v):
    """Where the cage comes down: a ring of brass lamps in the rock, and the cage in the middle of it, open."""
    m.lathe([(1.9, 0), (1.9, 0.1)], 12).paint("wetCopper")
    m.lathe([(1.4, 0), (1.4, 0.2)], 10).paint("wreckHullTop")
    for i in range(10):
        if i in (0, 9):
            continue
        a = (i + 0.5) / 10 * math.tau
        m.box(0.1, 2.4, 0.1).turn(-math.degrees(a)).at(1.3 * math.cos(a), 0.2, 1.3 * math.sin(a)).paint("brass")
    m.lathe([(1.34, 1.0), (1.34, 1.12)], 10).paint("wetCopper")
    m.lathe([(1.4, 0), (1.4, 0.2), (0.8, 0.6), (0.2, 0.8)], 10).at(0, 2.6, 0).paint("copperGreen")
    m.ball(0.24, 1).at(0, 2.1, 0).paint("lampPaper").use("flame")
    rope(m, 0, 3.4, 0, 0, 8.6, 0, 0.14)
    for i in range(6):
        a = i / 6 * math.tau
        m.box(0.24, 0.16, 0.24).at(1.75 * math.cos(a), 0.08, 1.75 * math.sin(a)).paint("spongeGlow").use("flame")
    m.light(0, 2.0, 0.6)
    m.stands(2.6)


@thing("deep-sponge", 3)
def sponge(m, v):
    """A glass sponge, with a little of the day in it: a tall vase, a clump of pipes, a fan."""
    m.rock(0.7 if v != 1 else 0.9, 0.2).paint("deepStoneLight")
    if v == 0:
        m.lathe([(0.24, 0.2), (0.5, 0.9), (0.62, 1.7), (0.56, 2.3)], 8).paint("spongeGlass")
        for y in (0.7, 1.2, 1.7):
            m.lathe([(0.65, y), (0.65, y + 0.12)], 8).paint("deepEdge")
        m.lathe([(0.66, 2.24), (0.5, 2.44)], 8).paint("paintWhite")
        m.lathe([(0.42, 2.3), (0.42, 2.48)], 8).paint("spongeGlow").use("flame")
        m.light(0, 2.4, 0)
        m.stands(1.1)
    elif v == 1:
        for i, (x, z, tall) in enumerate(((-0.4, 0.1, 1.5), (0.1, -0.3, 2.2), (0.46, 0.2, 1.1), (0.0, 0.42, 0.8))):
            m.lathe([(0.16, 0.2), (0.3, tall)], 7).at(x, 0, z).paint(("spongeGlass", "lampSky")[i % 2])
            m.lathe([(0.22, 0), (0.22, 0.1)], 7).at(x, tall - 0.04, z).paint("spongeGlow").use("flame")
            m.lathe([(0.32, 0), (0.32, 0.1)], 7).at(x, tall * 0.6, z).paint("deepEdge")
        m.light(0.1, 2.2, 0)
        m.stands(1.3)
    else:
        for k in range(5):
            a = (-50, -24, 0, 26, 52)[k]
            long = (1.5, 1.9, 2.2, 1.8, 1.4)[k]
            m.box(0.36, long, 0.16).tilt(z=a).at(0, 0.3, 0).paint(("coralPink", "wallPink")[k % 2])
            x, y = -math.sin(math.radians(a)) * (long + 0.05), 0.3 + math.cos(math.radians(a)) * (long + 0.05)
            m.ball(0.14, 1).at(x, y - 0.14, 0).paint("spongeGlow").use("flame")
        m.light(0, 2.4, 0.3)
        m.stands(1.0, 0.8)


@thing("deep-lantern")
def lantern(m, v):
    """A lamp that somebody left for whoever comes after: a jar on a flat stone, and what glows in it."""
    m.lathe([(0.5, 0), (0.4, 0.3)], 7).paint("deepStoneLight")
    m.lathe([(0.26, 0), (0.34, 0.2), (0.34, 0.62), (0.2, 0.8)], 8).at(0, 0.3, 0).paint("lampPaper").use("flame")
    m.lathe([(0.22, 0), (0.22, 0.14)], 8).at(0, 1.08, 0).paint("brass")
    m.lathe([(0.36, 0), (0.36, 0.08)], 8).at(0, 0.32, 0).paint("brass")
    m.lathe([(0.36, 0), (0.36, 0.06)], 8).at(0, 0.66, 0).paint("brass")
    m.light(0, 0.9, 0.2)
    m.stands(0.8)


# --- The Long Table ----------------------------------------------------------------


@thing("deep-skull")
def skull(m, v):
    """The head end of the table: a whale's, with room for a family in each eye."""
    m.loft(
        [
            [(-3.4, 0, -2.2), (3.0, 0, -2.4), (3.0, 0, 2.4), (-3.4, 0, 2.2)],
            [(-3.6, 1.6, -2.4), (3.2, 1.2, -2.0), (3.2, 1.2, 2.0), (-3.6, 1.6, 2.4)],
            [(-2.6, 3.2, -1.6), (2.6, 1.6, -0.9), (2.6, 1.6, 0.9), (-2.6, 3.2, 1.6)],
        ]
    ).paint("boneOld")
    m.loft([[(2.6, 0, -1.6), (2.6, 1.2, -1.2), (2.6, 1.2, 1.2), (2.6, 0, 1.6)], [(6.0, 0, -0.5), (6.0, 0.5, -0.4), (6.0, 0.5, 0.4), (6.0, 0, 0.5)]]).paint("ivoryLight")
    m.lathe([(0.9, 0), (0.7, 0.16)], 8).tilt(x=90).at(-1.4, 1.5, 2.26).paint("boneOldDark")
    m.lathe([(0.5, 0), (0.4, 0.1)], 7).tilt(x=90).at(-1.4, 1.5, 2.4).paint("glimLight").use("flame")
    for x in (0.4, 1.5):
        m.lathe([(0.34, 0), (0.26, 0.12)], 7).tilt(x=78).at(x, 1.0, 2.0).paint("boneOldShade")
    for k in range(6):
        m.box(0.2, 0.5, 0.2).at(3.0 + k * 0.5, -0.05, 1.5 - k * 0.18).paint("paintWhite")
    m.box(5.0, 0.24, 0.6).tilt(z=-12).at(-0.2, 2.5, 0).paint("ivoryLight")
    for i in range(5):
        m.box(0.24, 0.5, 0.24).at(-3.0 + i * 1.1, 0, 2.6).paint(("coralRed", "coralPink")[i % 2])
    m.light(-1.4, 1.6, 2.6)
    m.stands(8.6, 4.4, 1.0, 0)


@thing("deep-spine")
def spine(m, v):
    """One bone of its back, as long as a bench: people sit on it."""
    m.lathe([(0.9, 0), (0.9, 1.0)], 8).tilt(x=90).at(0, 0.95, -0.5).paint("boneOld")
    m.lathe([(0.55, 0), (0.55, 1.06)], 8).tilt(x=90).at(0, 0.95, -0.53).paint("boneOldShade")
    for s in (-1, 1):
        m.loft([[(s * 0.7, 0.7, -0.4), (s * 0.7, 1.1, -0.4), (s * 0.7, 1.1, 0.4), (s * 0.7, 0.7, 0.4)], [(s * 2.5, 0.8, -0.2), (s * 2.5, 1.0, -0.2), (s * 2.5, 1.0, 0.2), (s * 2.5, 0.8, 0.2)]]).paint("ivoryLight")
        m.box(0.34, 0.8, 0.4).at(s * 2.1, 0, 0).paint("boneOldShade")
    m.loft([[(-0.3, 1.7, -0.4), (0.3, 1.7, -0.4), (0.3, 1.7, 0.4), (-0.3, 1.7, 0.4)], [(-0.14, 3.0, -0.6), (0.14, 3.0, -0.6), (0.14, 3.0, -0.1), (-0.14, 3.0, -0.1)]]).paint("boneOld")
    m.stands(5.0, 1.1)


@thing("deep-rib", 2)
def rib(m, v):
    """A rib that stands up out of the floor and leans over the water: two of them make an arch."""
    way = (1, -1)[v]
    points = [(0, 0.05, 0.62), (-0.5, 2.0, 0.58), (-0.2, 4.2, 0.52), (1.4, 6.2, 0.44), (4.0, 7.6, 0.34), (6.6, 8.0, 0.2)]
    for k, ((x0, y0, r0), (x1, y1, r1)) in enumerate(zip(points, points[1:])):
        long = math.hypot(x1 - x0, y1 - y0)
        nx, ny = -(y1 - y0) / long, (x1 - x0) / long
        ring = lambda x, y, r: [(way * (x + nx * r), y + ny * r, 0), (way * x, y, r * 0.8), (way * (x - nx * r), y - ny * r, 0), (way * x, y, -r * 0.8)]
        m.loft([ring(x0, y0, r0), ring(x1, y1, r1)]).paint(("boneOld", "ivoryLight")[k % 2])
    m.rock(1.0, 0.2).at(0, -0.1, 0).paint("tableLight")
    for i in range(4):
        m.ball(0.12, 1).at(way * (0.2 + i * 0.1), 1.0 + i * 0.9, 0.46 - i * 0.03).paint("glimLight").use("flame")
    m.stands(1.4)


@thing("deep-guest", 3)
def guest(m, v):
    """Somebody who came to dinner, with a napkin on: a long-legged crab, a wood-louse as large as a dog, a sea pig."""
    if v == 0:
        m.lathe([(0.5, 0.7), (0.8, 0.9), (0.6, 1.3), (0.2, 1.4)], 8).paint("coralRed")
        for s in (-1, 1):
            for k in range(3):
                z = -0.5 + k * 0.4
                m.loft([[(s * 0.6, 0.9, z), (s * 0.6, 1.08, z), (s * 0.6, 1.08, z + 0.14), (s * 0.6, 0.9, z + 0.14)], [(s * 1.5, 1.5, z * 1.4), (s * 1.5, 1.66, z * 1.4), (s * 1.5, 1.66, z * 1.4 + 0.12), (s * 1.5, 1.5, z * 1.4 + 0.12)]]).paint("coralOrange")
                m.loft([[(s * 1.42, 1.5, z * 1.4), (s * 1.58, 1.5, z * 1.4), (s * 1.58, 1.5, z * 1.4 + 0.12), (s * 1.42, 1.5, z * 1.4 + 0.12)], [(s * 2.0, 0, z * 1.8)] * 4]).paint("coralRed")
            m.box(0.12, 0.34, 0.12).at(s * 0.2, 1.34, 0.4).paint("coralOrange")
            m.ball(0.12, 1).at(s * 0.2, 1.62, 0.4).paint("eye")
            m.box(0.3, 0.3, 0.5).at(s * 0.5, 0.86, 1.0).paint("coralPink")
        m.box(0.6, 0.44, 0.06).at(0, 0.66, 0.74).paint("paintWhite")
        m.stands(2.4, 1.6)
    elif v == 1:
        for k in range(6):
            r = 0.5 + 0.16 * math.sin(k / 5 * math.pi)
            m.lathe([(r * 0.8, 0.0), (r * 1.06, 0.4), (r * 0.6, 0.86)], 8).at(0, 0, -0.9 + k * 0.32).paint(("wallPink", "porcelainShade")[k % 2])
        for s in (-1, 1):
            for k in range(5):
                m.box(0.4, 0.08, 0.1).tilt(z=s * 24).at(s * 0.62, 0.14, -0.8 + k * 0.34).paint("porcelainShade")
            m.box(0.18, 0.14, 0.08).at(s * 0.24, 0.5, 1.16).paint("eye")
            m.box(0.06, 0.06, 0.7).turn(s * 24).at(s * 0.4, 0.5, 1.4).paint("porcelainShade")
        m.box(0.6, 0.34, 0.06).tilt(x=-14).at(0, 0.12, 1.22).paint("canvasRed")
        m.box(0.06, 0.06, 0.8).at(0.8, 0.3, 1.0).paint("fishSilver")
        m.stands(1.5, 2.2)
    else:
        for k in range(5):
            m.ball(0.42, 1).at(0, 0.24, -0.8 + k * 0.4).paint(("coralPink", "blossom")[k % 2])
        for s in (-1, 1):
            for k in range(4):
                m.cylinder(0.12, 0.5, 6).at(s * 0.3, 0, -0.7 + k * 0.46).paint("blossom")
            m.box(0.1, 0.8, 0.1).tilt(x=20, z=-s * 14).at(s * 0.16, 0.9, 0.5).paint("coralPink")
            m.box(0.08, 0.1, 0.04).at(s * 0.14, 0.8, 1.22).paint("eye")
        m.box(0.5, 0.34, 0.06).at(0, 0.28, 1.24).paint("paintWhite")
        m.stands(1.1, 2.2)


@thing("deep-dish", 2)
def dish(m, v):
    """What there is: soup, which steams under water, and something under a cover that has moved."""
    m.rock(1.0, 0.16).scale(1, 0.7, 1).paint("tableLight")
    if v == 0:
        m.lathe([(0.4, 0.36), (0.9, 0.6), (1.0, 0.94)], 10).paint("porcelain")
        m.lathe([(1.04, 0.86), (1.04, 0.98)], 10).paint("clothTeal")
        m.lathe([(0.9, 0.9), (0.9, 0.97)], 10).paint("glimLight").use("flame")
        m.box(0.12, 0.12, 1.3).tilt(x=-34).at(0.5, 1.1, 0.4).paint("fishSilver")
        m.light(0, 1.4, 0)
    else:
        m.lathe([(1.1, 0.5), (1.2, 0.62)], 10).paint("fishSilver")
        m.lathe([(0.96, 0.62), (0.86, 1.1), (0.4, 1.44), (0.1, 1.5)], 10).paint("iceSheet")
        m.ball(0.14, 1).at(0, 1.46, 0).paint("brass")
        # A tail, which ought to be inside as well.
        m.loft([[(0.8, 0.62, -0.1), (0.8, 0.8, 0), (0.8, 0.62, 0.1), (0.8, 0.6, 0)], [(1.5, 0.7, -0.3), (1.5, 0.74, 0), (1.5, 0.7, 0.3), (1.5, 0.66, 0)]]).paint("coralPink")
    m.stands(1.9)


# --- The Ink -----------------------------------------------------------------------


@thing("deep-cairn", 2)
def cairn(m, v):
    """Stones that somebody piled up by feel, with a white one on the top."""
    y = 0
    for k, r in enumerate(((1.0, 0.74, 0.54, 0.36), (0.9, 0.62, 0.42))[v]):
        m.lathe([(r * 0.8, 0), (r, r * 0.3), (r * 0.76, r * 0.62)], 7).turn(k * 40).at((k % 2) * 0.12 - 0.06, y, (k % 3) * 0.08).paint(("inkLight", "deepStoneLight", "inkLight", "inkEdge")[k])
        m.lathe([(r * 0.78, r * 0.6), (r * 0.7, r * 0.64)], 7).turn(k * 40).at((k % 2) * 0.12 - 0.06, y, (k % 3) * 0.08).paint("inkEdge")
        y += r * 0.62
    m.ball(0.2, 1).at(0, y - 0.04, 0.1).paint("paintWhite")
    m.stands(1.5)


# --- The Bedside -------------------------------------------------------------------


def lump(m, x0, y0, x1, y1, z0, z1, inset, colour):
    """A block whose front is smaller than its back, so that it is round to the light."""
    ring = lambda i, z: [(x0 + i, y0 + i, z), (x1 - i, y0 + i, z), (x1 - i, y1 - i, z), (x0 + i, y1 - i, z)]
    return m.loft([ring(0, z0), ring(0, z0 + (z1 - z0) * 0.55), ring(inset, z1)]).paint(colour)


@thing("deep-face", 3)
def face(m, v):
    """His face, in three: the nose and the smile, and on each side a cheek and an eye that is shut."""
    if v == 0:
        lump(m, -5.4, 0, 5.4, 8.9, -3.0, 1.0, 0.7, "giantSkin")
        # The brow, the nose with its two round wings, and what it breathes through.
        lump(m, -4.6, 6.7, 4.6, 8.0, 0.6, 1.7, 0.3, "giantSkinLight")
        m.loft([[(-1.0, 6.6, 0.8), (1.0, 6.6, 0.8), (1.0, 6.6, 1.5), (-1.0, 6.6, 1.5)], [(-1.7, 3.6, 0.8), (1.7, 3.6, 0.8), (1.5, 3.6, 3.3), (-1.5, 3.6, 3.3)]]).paint("giantSkinLight")
        for s in (-1, 1):
            m.ball(0.85, 1).at(s * 1.5, 3.1, 1.5).paint("giantSkin")
            m.box(0.7, 0.34, 0.5).at(s * 0.76, 3.4, 2.86).paint("giantSkinShade")
        m.box(3.4, 0.4, 1.2).at(0, 3.5, 1.6).paint("giantSkinShade")
        # He smiles, a little to one side.
        lump(m, -2.9, 1.5, 2.9, 2.4, 0.8, 1.7, 0.24, "giantLip")
        m.box(5.0, 0.18, 0.2).at(0, 1.92, 1.62).paint("inkRed")
        for s in (-1, 1):
            m.box(0.7, 0.18, 0.2).tilt(z=s * 34).at(s * 2.7, 1.94, 1.58).paint("inkRed")
        lump(m, -2.6, 0.0, 2.6, 1.3, 0.8, 2.0, 0.4, "giantSkinLight")
        # Lit from below, by what he fishes for.
        m.box(9.4, 0.18, 0.3).at(0, 0.02, 1.0).paint("spongeGlow").use("flame")
        m.light(0, 1.4, 3.2)
        m.stands(10.8, 5.0, 0, -0.4)
        return
    s = (-1, 1)[v - 1]
    lump(m, -5.4, 0, 5.4, 8.6, -3.4, 0.6, 1.4, "giantSkin")
    m.ball(2.5, 2).scale(1, 0.72, 0.5).at(-s * 1.4, 0.8, 0.6).paint("giantSkinLight")
    m.ball(1.4, 1).scale(1, 0.6, 0.3).at(-s * 1.0, 1.6, 1.8).paint("blush")
    # The lid, its lashes, and a brow like a hedge.
    m.ball(1.8, 2).scale(1.1, 0.62, 0.5).at(-s * 2.0, 4.6, 0.2).paint("giantSkinLight")
    for k in range(7):
        t = k / 6 * 2 - 1
        m.box(0.62, 0.2, 0.24).tilt(z=-t * 28).at(-s * 2.0 + t * 1.66, 4.94 + 0.5 * t * t, 1.06 - 0.5 * t * t).paint("giantHairDark")
        if k % 2 == 0:
            m.box(0.14, 0.5, 0.14).tilt(x=-40, z=-t * 24).at(-s * 2.0 + t * 1.6, 4.6 + 0.5 * t * t, 1.2 - 0.5 * t * t).paint("giantHairDark")
    for k in range(4):
        m.box(1.2, 0.6, 0.7).tilt(z=(-8, 4, 0, 10)[k] * s).at(-s * (3.6 - k * 1.05), 7.0 + (0.1, 0.3, 0.3, 0.0)[k], 0.9).paint(("giantHair", "giantHairShade")[k % 2])
    # An ear, for whoever does not believe it.
    m.lathe([(0.9, 0), (1.3, 0.5), (1.1, 0.9)], 8).tilt(z=-s * 80).at(s * 4.6, 4.2, -0.4).paint("giantSkinLight")
    m.lathe([(0.6, 0), (0.6, 0.2)], 7).tilt(x=70).at(s * 5.2, 4.1, 0.5).paint("giantSkinShade")
    m.stands(10.4, 4.0, 0, -1.2)


@thing("deep-hair", sits="free")
def hair(m, v):
    """What is to be seen of his hair, and the brim of a hat that has slipped back."""
    for i in range(9):
        x = -9.6 + i * 2.4
        m.box(2.6, 2.0 - 0.3 * (i % 2), 3.0).tilt(z=(x * -1.2)).at(x, -0.9 - abs(x) * 0.1, 0.6 + 0.3 * (i % 3)).paint(("giantHair", "giantHairShade", "giantHair")[i % 3])
    m.box(24.0, 0.6, 3.6).at(0, 0.9, -1.2).paint("coatWoolDark")
    m.box(15.0, 2.6, 2.4).at(0, 1.4, -1.8).paint("coatWool")
    m.box(15.1, 0.7, 2.5).at(0, 1.5, -1.8).paint("brass")
    # A fly in the band of it, as anybody has.
    m.box(1.0, 0.5, 0.3).tilt(z=30).at(4.0, 1.8, -0.4).paint("paneTeal")
    m.box(0.5, 1.2, 0.2).tilt(z=-30).at(4.6, 1.8, -0.4).paint("canvasRed")


@thing("deep-beard")
def beard(m, v):
    """His beard lies on the pillow before him, in locks. Somebody has combed it."""
    for i in range(7):
        x = -4.8 + i * 1.6
        long = 2.8 - abs(x) * 0.24
        m.loft([[(x - 0.8, 0, -2.6), (x + 0.8, 0, -2.6), (x + 0.6, 1.5 - abs(x) * 0.1, -2.6), (x - 0.6, 1.5 - abs(x) * 0.1, -2.6)], [(x * 0.9 - 0.5, 0, long - 1.2), (x * 0.9 + 0.5, 0, long - 1.2), (x * 0.9 + 0.3, 0.5, long - 1.4), (x * 0.9 - 0.3, 0.5, long - 1.4)]]).paint(("giantHair", "giantHairShade")[i % 2])
    m.stands(10.4, 3.4, 0, -0.9)


@thing("deep-hand")
def hand(m, v):
    """One hand, shut round the rod as softly as round a cup. It has not slipped."""
    m.loft([[(4.6, 0, -2.0), (4.6, 0, 2.0), (4.6, 3.2, 1.7), (4.6, 3.2, -1.7)], [(1.4, 0, -2.3), (1.4, 0, 2.3), (1.4, 3.8, 1.9), (1.4, 3.8, -1.9)]]).paint("giantSkin")
    m.box(2.6, 3.9, 4.4).at(5.8, 0, 0).paint("coatWool")
    m.box(0.8, 4.2, 4.8).at(4.7, 0, 0).paint("coatWoolLight")
    m.lathe([(0.5, 0), (0.5, 0.2)], 8).tilt(x=90).at(5.8, 2.2, 2.2).paint("brass")
    for k in range(4):
        y = 0.15 + k * 0.92
        lump(m, -1.4, y, 1.6, y + 0.88, -1.8, 2.5, 0.2, ("giantSkin", "giantSkinLight")[k % 2])
        m.box(0.5, 0.5, 0.12).at(-0.9, y + 0.2, 2.46).paint("giantSkinLight")
    m.box(2.6, 0.9, 1.1).tilt(z=-14).at(0.2, 3.5, 1.2).paint("giantSkinLight")
    m.stands(7.2, 4.4, 2.6, 0)


@thing("deep-rod-of-his", sits="free")
def his_rod(m, v):
    """His rod: a whole pine, with rings as large as cartwheels, out over the pool."""
    points = ((1.2, 0.4, 0.42), (-1.4, 4.4, 0.36), (-4.0, 7.4, 0.28), (-7.0, 9.4, 0.2), (-10.4, 10.2, 0.12))
    for k, ((x0, y0, r0), (x1, y1, r1)) in enumerate(zip(points, points[1:])):
        ring = lambda x, y, r: [(x - r, y - r, 0), (x, y, r), (x + r, y + r, 0), (x, y, -r)]
        m.loft([ring(x0, y0, r0), ring(x1, y1, r1)]).paint(("boxWoodLight", "boxWood")[k % 2])
        m.lathe([(r1 + 0.16, 0), (r1 + 0.16, 0.3)], 8).at(x1, y1 - 0.15, 0).paint("brass")
    # Straight down, as all of them do.
    rope(m, -10.4, 0.0, 0, -10.4, 10.2, 0, 0.08, "paintWhite")
    m.ball(0.5, 1).at(-10.4, -0.5, 0).paint("canvasRed")
    m.lathe([(0.46, 0), (0.3, 0.3)], 8).at(-10.4, 0.1, 0).paint("paintWhite")


@thing("deep-other-hand")
def other_hand(m, v):
    """The other hand, open, and in it half a sandwich. It is cheese."""
    m.loft([[(-4.4, 0, -1.8), (-4.4, 0, 1.8), (-4.4, 1.8, 1.4), (-4.4, 1.8, -1.4)], [(1.0, 0, -2.4), (1.0, 0, 2.4), (1.0, 1.5, 2.1), (1.0, 1.5, -2.1)]]).paint("giantSkin")
    m.box(2.6, 2.4, 4.4).at(-5.4, 0, 0).paint("coatWool")
    m.box(0.8, 2.7, 4.8).at(-4.4, 0, 0).paint("coatWoolLight")
    for k in range(4):
        z = -1.8 + k * 1.2
        long = (2.4, 2.8, 2.6, 2.0)[k]
        m.loft([[(0.9, 0, z - 0.5), (0.9, 0, z + 0.5), (0.9, 1.3, z + 0.4), (0.9, 1.3, z - 0.4)], [(0.9 + long, 0.7, z - 0.4), (0.9 + long, 0.7, z + 0.4), (0.9 + long, 1.7, z + 0.34), (0.9 + long, 1.7, z - 0.34)]]).paint(("giantSkinLight", "giantSkin")[k % 2])
    m.box(1.0, 1.0, 1.6).tilt(x=20).at(-1.0, 1.0, 2.4).paint("giantSkinLight")
    with m.group() as bread:
        for y, colour, wide in ((0, "crate", 3.0), (0.42, "choirWeedLight", 3.2), (0.56, "sunGold", 3.3), (0.76, "crate", 3.0)):
            m.box(wide, 0.44 if colour == "crate" else 0.18, 2.4).at(0, y, 0).paint(colour)
        m.box(2.8, 0.06, 2.2).at(0, 1.2, 0).paint("woodPale")
        # The bite.
        for k in range(3):
            m.box(0.5, 1.24, 0.6).at(1.5, 0.01, -0.6 + k * 0.6).paint("ivoryLight")
    bread.turn(14).at(-0.6, 1.5, 0)
    m.stands(9.4, 4.6, -1.4, 0)


@thing("deep-little-line")
def little_line(m, v):
    """A second rod in a forked stick, as if for a child: only as long as a mast."""
    for s in (-1, 1):
        m.box(0.2, 1.7, 0.2).tilt(z=s * 16).at(s * 0.1, 0, 0).paint("boxWoodDark")
    for k, ((x0, y0), (x1, y1)) in enumerate((((-1.6, 0.4), (0.4, 1.9)), ((0.4, 1.9), (2.2, 3.0)), ((2.2, 3.0), (3.8, 3.5)))):
        ring = lambda x, y, r: [(x - r, y, -r), (x + r, y, -r), (x + r, y, r), (x - r, y, r)]
        m.loft([ring(x0, y0, 0.16 - k * 0.04), ring(x1, y1, 0.12 - k * 0.03)]).paint(("boxWoodLight", "boxWood")[k % 2])
    m.lathe([(0.24, 0), (0.24, 0.6)], 7).tilt(z=-52).at(-1.6, 0.4, 0).paint("crateDark")
    for k in range(4):
        m.box(0.04, 0.3, 0.04).at(-1.4 + k * 0.12, 0.72 + k * 0.09, 0.22).paint("paintWhite")
    rope(m, 3.8, 0, 0, 3.8, 3.5, 0, 0.06, "paintWhite")
    m.box(1.0, 0.3, 0.9).at(-0.6, 0, 1.0).paint("wallPink")
    m.stands(1.6, 0.9)


@thing("deep-blanket", 2)
def blanket(m, v):
    """The edge of his blanket, in a heap, with its red stitches."""
    m.loft([[(-4.6, 0, -2.4), (4.6, 0, -2.8), (4.2, 0, 2.6), (-4.4, 0, 2.2)], [(-3.8, 1.2, -1.6), (3.6, 1.6, -2.0), (3.2, 1.0, 1.6), (-3.4, 0.8, 1.4)], [(-2.0, 2.0, -0.8), (2.0, 2.2, -1.0), (1.6, 1.6, 0.4), (-1.8, 1.4, 0.4)]]).paint(("blanketBlueLight", "pillowWhite")[v])
    m.loft([[(-5.0, 0, 1.2), (4.6, 0, 1.6), (4.4, 0, 3.4), (-4.8, 0, 3.0)], [(-4.4, 0.7, 1.6), (4.0, 0.8, 1.9), (3.9, 0.5, 2.8), (-4.2, 0.4, 2.6)]]).paint(("blanketBlue", "pillowShade")[v])
    for k in range(9):
        m.box(0.6, 0.12, 0.14).at(-4.0 + k, 0.5, 2.94 + k * 0.03).paint("canvasRed")
    m.stands(8.8, 5.0, 0, 0.2)


# --- The Tackle Box ----------------------------------------------------------------


@thing("deep-hook", 2)
def hook(m, v):
    """A hook as tall as a door, in cork, so that nobody sits on it."""
    colour = ("fishSilver", "brass")[v]
    m.box(2.6, 0.7, 1.2).paint("crateDark")
    points = ((0.7, 0.7), (0.7, 3.4), (0.3, 4.2), (-0.5, 4.3), (-1.0, 3.6), (-0.9, 2.7))
    # Upside down: the barb is in the cork, and the eye looks out over the box.
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        long = math.hypot(x1 - x0, y1 - y0)
        nx, ny = -(y1 - y0) / long * 0.17, (x1 - x0) / long * 0.17
        ring = lambda x, y: [(x + nx, y + ny, 0), (x, y, 0.16), (x - nx, y - ny, 0), (x, y, -0.16)]
        m.loft([ring(x0, y0), ring(x1, y1)]).paint(colour)
    m.loft([[(-1.3, 2.7, 0), (-0.9, 2.8, 0.12), (-0.5, 2.7, 0), (-0.9, 2.8, -0.12)], [(-0.86, 2.0, 0)] * 4]).paint(colour)
    for k in range(3):
        m.box(0.8, 0.16, 0.16).turn(k * 60).at(0.7, 0.9 + k * 0.2, 0).paint(("canvasRed", "paneTeal", "sunGold")[(k + v) % 3])
    m.stands(2.6, 1.2)


@thing("deep-float", 2)
def bobber(m, v):
    """A float, on its side, as large as a hut."""
    top, low = (("canvasRed", "paintWhite"), ("paneTeal", "sunGold"))[v]
    with m.group() as one:
        m.lathe([(0.2, 0), (1.3, 0.7), (1.6, 1.6)], 10).paint(low)
        m.lathe([(1.6, 1.6), (1.3, 2.5), (0.3, 3.2)], 10).paint(top)
        m.lathe([(1.66, 1.5), (1.66, 1.74)], 10).paint("clothNavy")
        m.cylinder(0.14, 1.6, 6).at(0, 3.1, 0).paint("woodPale")
    one.tilt(x=62).at(0, 0.82, -1.4)
    m.stands(3.2, 3.6, 0, 0.2)


@thing("deep-lure", 2)
def lure(m, v):
    with m.group() as one:
        _bait(m, v)
    one.at(0, (-0.19, -0.125)[v], 0)
    m.stands(3.2, 1.6)


def _bait(m, v):
    """Something that would very much like to be bitten: a spoon with eyes, and a fly with too many feathers."""
    if v == 0:
        m.loft([[(-1.8, 0.3, 0)] * 4, [(-0.8, 0.2, -0.8), (-0.8, 0.2, 0.8), (-0.8, 0.7, 0.6), (-0.8, 0.7, -0.6)], [(0.9, 0.2, -0.9), (0.9, 0.2, 0.9), (0.9, 0.8, 0.7), (0.9, 0.8, -0.7)], [(2.0, 0.4, -0.2), (2.0, 0.4, 0.2), (2.0, 0.6, 0.2), (2.0, 0.6, -0.2)]]).paint("choirGoldPale")
        for k in range(3):
            m.box(0.3, 0.06, 1.2 - k * 0.2).at(0.6 - k * 0.6, 0.76, 0).paint("canvasRed")
        for s in (-1, 1):
            m.ball(0.2, 1).at(1.4, 0.66, s * 0.4).paint("paintWhite")
            m.ball(0.1, 1).at(1.5, 0.86, s * 0.42).paint("eye")
        for a in (0, 120, 240):
            m.box(0.14, 0.14, 0.9).turn(a).at(-2.2 - 0.3 * math.sin(math.radians(a)), 0.2, 0.36 * math.cos(math.radians(a))).paint("fishSilver")
    else:
        m.lathe([(0.3, 0), (0.5, 0.6), (0.34, 1.6)], 8).tilt(z=78).at(0.8, 0.7, 0).paint("clothPurple")
        for k in range(7):
            m.box(0.2, 1.7, 0.34).tilt(z=20 + k * 7, x=(k % 3 - 1) * 34).at(-0.4, 0.6, 0).paint(("paneRose", "sunGold", "paneTeal", "paintWhite")[k % 4])
        for k in range(3):
            m.lathe([(0.54, 0), (0.54, 0.1)], 8).tilt(z=78).at(0.4 - k * 0.4, 0.62, 0).paint("brass")
        m.box(1.4, 0.14, 0.14).at(1.2, 0.3, 0).paint("fishSilver")


@thing("deep-spool")
def spool(m, v):
    """A spool of line. The end of it is tied to nothing, and has a label."""
    for y in (0, 2.2):
        m.lathe([(1.5, 0), (1.5, 0.3)], 10).at(0, y, 0).paint("boxWoodDark")
        m.lathe([(1.2, 0), (1.2, 0.34)], 10).at(0, y, 0).paint("boxWoodLight")
    m.lathe([(1.0, 0.3), (1.2, 1.2), (1.0, 2.2)], 10).paint("paneTeal")
    for k in range(4):
        m.lathe([(1.18, 0), (1.18, 0.12)], 10).at(0, 0.5 + k * 0.42, 0).paint("poolMint")
    rope(m, 1.0, 1.0, 0.7, 2.2, 0.06, 1.6, 0.1, "poolMint")
    m.box(0.7, 0.05, 0.4).turn(30).at(2.4, 0.02, 1.8).paint("paintWhite")
    m.stands(3.0)


PLACES = [(-1.95 + (i % 4) * 1.3, -0.44 + (i // 4) * 0.88) for i in range(8)]
ISLES = ("quay", "coral", "fen", "ember", "frost", "swelter", "crown", "choir")


@thing("deep-tray")
def tray(m, v):
    """A tray with a green cloth in it and eight places, each of its own shape."""
    m.box(5.8, 0.3, 2.3).at(0, 0.7, 0).paint("boxWoodDark")
    for x in (-2.6, 2.6):
        for z in (-0.9, 0.9):
            m.box(0.3, 0.7, 0.3).at(x, 0, z).paint("boxWood")
    m.box(5.5, 0.04, 2.0).at(0, 1.0, 0).paint("clothTeal")
    for i, (x, z) in enumerate(PLACES):
        m.lathe([(0.42, 0), (0.42, 0.03)], (8, 5, 7, 6, 4, 9, 6, 8)[i]).turn(i * 31).at(x, 1.03, z).paint("inkIndigo")
    for z in (-1.1, 1.1):
        m.box(5.8, 0.24, 0.14).at(0, 0.96, z).paint("boxWoodLight")
    for x in (-2.85, 2.85):
        m.box(0.14, 0.24, 2.3).at(x, 0.96, 0).paint("boxWoodLight")
    m.stands(5.8, 2.3)


def islet(m, kind):
    """One of the eight, as small as a hat. One could name every one of them."""
    if kind == "quay":
        m.lathe([(0.34, 0), (0.28, 0.12)], 7).paint("grass")
        m.lathe([(0.38, 0), (0.34, 0.04)], 7).paint("sand")
        m.cylinder(0.05, 0.28, 6, 0.035).at(0.1, 0.12, -0.06).paint("paintWhite")
        m.box(0.09, 0.06, 0.09).at(0.1, 0.4, -0.06).paint("lampPaper").use("flame")
        m.pyramid(0.12, 0.08, 0.12).at(0.1, 0.46, -0.06).paint("roof")
        m.box(0.14, 0.08, 0.1).at(-0.1, 0.12, 0.04).paint("wall")
        m.prism(0.16, 0.07, 0.12).at(-0.1, 0.2, 0.04).paint("roof")
        m.box(0.05, 0.02, 0.2).at(0.02, 0.05, 0.36).paint("plank")
    elif kind == "coral":
        for k in range(3):
            m.lathe([(0.36 - k * 0.1, 0), (0.32 - k * 0.1, 0.1)], 8).at(0, k * 0.1, 0).paint(("ivory", "ivoryLight", "ivory")[k])
            m.lathe([(0.3 - k * 0.1, 0.1), (0.3 - k * 0.1, 0.11)], 8).at(0, k * 0.1, 0).paint(("poolTurquoise", "poolMint", "poolTurquoise")[k])
        m.box(0.04, 0.16, 0.04).at(0.24, 0.1, 0.1).paint("coralPink")
    elif kind == "fen":
        m.lathe([(0.36, 0), (0.3, 0.08)], 7).paint("fenMoss")
        for x, z, tall in ((-0.12, 0.04, 0.24), (0.1, -0.08, 0.3), (0.12, 0.14, 0.18)):
            m.box(0.12, tall, 0.12).at(x, 0.06, z).paint("fenWood")
            m.prism(0.18, 0.12, 0.16).at(x, 0.06 + tall, z).paint("thatch")
    elif kind == "ember":
        m.lathe([(0.38, 0), (0.24, 0.24), (0.13, 0.36)], 7).paint("blackSandLight")
        m.lathe([(0.11, 0.3), (0.11, 0.37)], 7).paint("emberPetal").use("flame")
        m.box(0.07, 0.03, 0.32).tilt(x=54).at(0.02, 0.17, 0.22).paint("emberGold").use("flame")
    elif kind == "frost":
        m.lathe([(0.36, 0), (0.3, 0.1)], 7).paint("snow")
        for x, z, tall in ((0, -0.06, 0.52), (0.16, 0.06, 0.3), (-0.16, 0.08, 0.24)):
            m.lathe([(0.1, 0), (0.0, tall)], 5).at(x, 0.08, z).paint(("iceBlue", "iceSheet")[z > 0])
    elif kind == "swelter":
        m.lathe([(0.34, 0), (0.3, 0.1)], 7).paint("steamDark")
        for i in range(5):
            a = i / 5 * math.tau
            m.ball(0.14, 1).at(0.16 * math.cos(a), 0.08, 0.16 * math.sin(a)).paint(("steamGreen", "steamBright")[i % 2])
        m.lathe([(0.05, 0), (0.12, 0.2)], 6).at(0, 0.24, 0).paint("jugLip")
    elif kind == "crown":
        for i in range(6):
            a = i / 6 * math.tau
            m.box(0.12, 0.26 + 0.08 * (i % 2), 0.1).turn(-math.degrees(a) + 90).at(0.26 * math.cos(a), 0, 0.26 * math.sin(a)).paint(("stormSlateLight", "stormSlateTop")[i % 2])
            m.pyramid(0.1, 0.1, 0.08).at(0.26 * math.cos(a), 0.25 + 0.08 * (i % 2), 0.26 * math.sin(a)).paint("crownGold")
        m.lathe([(0.2, 0), (0.2, 0.05)], 7).paint("stormShallow")
    else:
        m.lathe([(0.36, 0), (0.32, 0.08)], 8).paint("choirPale")
        m.lathe([(0.14, 0.08), (0.12, 0.3), (0.0, 0.6)], 8).paint("choirWhite")
        m.lathe([(0.15, 0.28), (0.15, 0.32)], 8).paint("choirGold")
        for s in (-1, 1):
            m.lathe([(0.06, 0.08), (0.0, 0.28)], 5).at(s * 0.22, 0, 0.04).paint("choirPale")


def _single(kind):
    @thing("deep-isle-" + kind)
    def one(m, v):
        with m.group() as big:
            islet(m, kind)
        big.scale(1.5)
        # The little shine that they have down there.
        m.lathe([(0.66, 0), (0.66, 0.02)], 9).paint("spongeGlow").use("flame")
        m.light(0, 0.4, 0.3)
        m.stands(0.6)

    return one


for _kind in ISLES:
    _single(_kind)


class Lean:
    """A sketch whose round things have few sides: the eight together are as much as one model may be."""

    def __init__(self, m):
        self.m = m
        self.box, self.prism, self.pyramid = m.box, m.prism, m.pyramid

    def lathe(self, profile, sides=8):
        return self.m.lathe(profile, min(sides, 4))

    def cylinder(self, radius, height, sides=8, top=None):
        return self.m.cylinder(radius, height, 4, top)

    def ball(self, radius, detail=1):
        return self.m.lathe([(radius * 0.6, 0), (radius, radius), (0, radius * 2)], 4)


@thing("deep-islands", sits="free")
def islands(m, v):
    """All eight in their tray."""
    for kind, (x, z) in zip(ISLES, PLACES):
        with m.group() as one:
            islet(Lean(m), kind)
        one.at(x, 0.05, z)
    m.light(0, 0.5, 0.4)


@thing("deep-button")
def button(m, v):
    """A button, sewn on again long ago in a colour that does not quite match."""
    with m.group() as disc:
        m.lathe([(1.7, 0), (1.8, 0.16), (1.7, 0.36), (1.3, 0.36), (1.2, 0.26)], 12).paint("brass")
        m.lathe([(1.2, 0.24), (1.2, 0.28)], 12).paint("choirGoldPale")
        for x in (-0.4, 0.4):
            for z in (-0.4, 0.4):
                m.lathe([(0.24, 0.26), (0.24, 0.31)], 7).at(x, 0, z).paint("coatWoolDark")
        for s in (-1, 1):
            m.box(1.3, 0.16, 0.2).turn(45 * s).at(0, 0.3, 0).paint(("canvasRed", "coralPink")[s > 0])
    disc.tilt(x=14).at(0, 0.3, 0)
    m.lathe([(0.7, 0), (0.6, 0.4)], 8).paint("coatWoolLight")
    m.stands(3.2, 3.0)
