"""
The yard of the Half-Pint (task 5.71.1): a flat rock, a tin shed, a kettle and a slip.
Outlines are in packages/content/src/places/halfPintYard.json, and what stands where in
halfPintYard.ts beside it. The boat herself, whom the page draws wherever she is, is here
too, with a model for every part that is found for her (packages/content/src/halfPint.ts).
"""

import math

from kit import grow, model
from near_kit import outline, sea_floor, shapes
from townsfolk import FRONT, HIP, arm, body, eyes, hair_cap, head_of, legs, skull, townsperson

LAWN = 0.95
YARD = shapes("halfPintYard")
HERS = "half-pint"


def yard(name, variants=1, sits="ground"):
    return model(name, "islet-half-pint-yard", variants=variants, sits=sits)


def hers(name, variants=1, sits="free"):
    return model(name, HERS, variants=variants, sits=sits)


# --- The rock ------------------------------------------------------------------------------


@yard("isle-half-pint-yard", sits="water")
def isle(m, v):
    """A low quay of brick with a pale edge, swept, and in its floor plates of copper and brass among the stone."""
    edge = outline(YARD["outer"])
    sea_floor(m, edge)
    m.land(m.uneven(grow(edge, 0.8), 4, 0.35), 0.2, -1.9, 1.5).paint("rustStoneDark")
    m.land(m.uneven(grow(edge, 0.3), 4, 0.2), 0.6, -0.4, 0.5).paint("kilnBrick")
    m.land(edge, LAWN, 0.1, 0.35).paint("ivoryWarm")
    for i in range(-3, 4):
        for j in range(-3, 4):
            x, z = i * 3.1 + 0.6, j * 2.9 - 0.4
            if math.hypot(x, z) > 9.6 or (i * 5 + j * 3) % 4 == 0:
                continue
            m.box(2.9, 0.06, 2.7).at(x, LAWN - 0.03, z).paint(("ivoryLight", "ruinTop", "rustStoneTop")[(i * 2 + j) % 3])
            for a in (-1.25, 1.25):
                m.box(0.14, 0.05, 0.14).at(x + a, LAWN + 0.03, z + 1.1).paint("brass")


@yard("pint-slip", sits="water")
def slip(m, v):
    """Two rails on sleepers, from the rock down into the water. Its lower end is at +z."""
    for s in (-1, 1):
        m.loft([[(s * 0.8 - 0.08, LAWN + 0.12, -2.4), (s * 0.8 + 0.08, LAWN + 0.12, -2.4), (s * 0.8 + 0.08, LAWN, -2.4), (s * 0.8 - 0.08, LAWN, -2.4)],
                [(s * 0.8 - 0.08, LAWN + 0.1, 0.8), (s * 0.8 + 0.08, LAWN + 0.1, 0.8), (s * 0.8 + 0.08, LAWN - 0.1, 0.8), (s * 0.8 - 0.08, LAWN - 0.1, 0.8)],
                [(s * 0.8 - 0.08, -0.9, 6.6), (s * 0.8 + 0.08, -0.9, 6.6), (s * 0.8 + 0.08, -1.1, 6.6), (s * 0.8 - 0.08, -1.1, 6.6)]]).paint("brass")
    for k in range(9):
        z = -2.1 + k * 0.95
        y = LAWN if z < 0.8 else LAWN - (z - 0.8) * 0.33
        m.box(2.3, 0.12, 0.34).at(0, y - 0.05, z).paint("wreckTar" if k % 2 else "stormPlankDark")
    # The winch that lets her down, with a hand on it to say which way.
    m.box(0.9, 0.5, 0.5).at(0, LAWN, -3.0).paint("paintRed")
    m.cylinder(0.2, 1.0, 9).tilt(z=90).at(0.5, LAWN + 0.66, -3.0).paint("rope")
    for s in (-1, 1):
        m.box(0.1, 0.5, 0.4).at(s * 0.5, LAWN + 0.4, -3.0).paint("iron")
    m.box(0.08, 0.5, 0.08).tilt(z=40).at(0.64, LAWN + 0.6, -3.0).paint("woodPale")


@yard("pint-shed")
def shed(m, v):
    """A shed of tin sheets, no two from the same roof, with its door shut tight and rags stuffed under it."""
    w, d = 4.6, 3.6
    m.box(w, 2.3, d).paint("stormSlateLight")
    n = 11
    for i in range(n):
        x = -w / 2 + (i + 0.5) * w / n
        m.box(0.24, 2.3, 0.08).at(x, 0, d / 2 + 0.02).paint(("fishSilver", "rustStoneTop", "fishBlue", "fishSilver", "copperGreen")[i % 5])
    for i in range(8):
        z = -d / 2 + (i + 0.5) * d / 8
        m.box(0.08, 2.3, 0.26).at(w / 2 + 0.02, 0, z).paint(("fishBlue", "fishSilver", "rustStoneTop")[i % 3])
    m.loft([[(-w / 2 - 0.3, 2.3, d / 2 + 0.35), (w / 2 + 0.3, 2.3, d / 2 + 0.35), (w / 2 + 0.3, 2.42, d / 2 + 0.35), (-w / 2 - 0.3, 2.42, d / 2 + 0.35)],
            [(-w / 2 - 0.3, 3.3, -d / 2 - 0.3), (w / 2 + 0.3, 3.3, -d / 2 - 0.3), (w / 2 + 0.3, 3.42, -d / 2 - 0.3), (-w / 2 - 0.3, 3.42, -d / 2 - 0.3)]]).paint("copperGreen")
    m.box(w, 1.0, 0.2).at(0, 2.3, -d / 2 + 0.1).paint("fishSilver")
    for i in range(7):
        x = -w / 2 + 0.1 + i * 0.73
        m.loft([[(x, 2.42, d / 2 + 0.35), (x + 0.1, 2.42, d / 2 + 0.35), (x + 0.1, 2.5, d / 2 + 0.35), (x, 2.5, d / 2 + 0.35)],
                [(x, 3.42, -d / 2 - 0.3), (x + 0.1, 3.42, -d / 2 - 0.3), (x + 0.1, 3.5, -d / 2 - 0.3), (x, 3.5, -d / 2 - 0.3)]]).paint("wetCopper")
    m.box(1.1, 1.8, 0.1).at(-1.0, 0, d / 2 + 0.08).paint("paintRed")
    m.box(0.9, 1.6, 0.05).at(-1.0, 0.08, d / 2 + 0.13).paint("canvasRed")
    m.box(0.1, 0.1, 0.1).at(-0.66, 0.9, d / 2 + 0.18).paint("brass")
    m.box(1.3, 0.16, 0.2).at(-1.0, 0, d / 2 + 0.24).paint("canvas")
    # A round window, which she makes better than anybody.
    m.cylinder(0.52, 0.12, 12).tilt(x=90).at(1.1, 1.3, d / 2 + 0.06).paint("brass")
    m.cylinder(0.38, 0.14, 12).tilt(x=90).at(1.1, 1.3, d / 2 + 0.07).paint("windowLit").use("window")
    # A pipe for the kettle's sake, with a hat on it.
    m.cylinder(0.14, 1.6, 8).at(1.5, 2.6, -0.6).paint("iron")
    m.cone(0.3, 0.24, 8).at(1.5, 4.26, -0.6).paint("rustStone")
    m.stands(4.8, 3.9)


@yard("pint-kettle")
def kettle(m, v):
    """A kettle the size of a cow over a small fire, always just about to boil."""
    for k in range(3):
        a = k / 3 * math.tau
        m.box(0.09, 0.9, 0.09).tilt(x=math.sin(a) * -14, z=math.cos(a) * 14).at(math.cos(a) * 0.62, 0, math.sin(a) * 0.62).paint("iron")
    for k in range(4):
        m.box(0.6, 0.12, 0.14).turn(k * 45).at(0, 0.02, 0).paint("trunk")
    m.cone(0.3, 0.42, 6).at(0, 0.12, 0).paint("emberMid").use("flame")
    m.lathe([(0.4, 0.62), (0.74, 0.8), (0.74, 1.15), (0.46, 1.46), (0.16, 1.54)], 11).paint("wetCopper")
    m.lathe([(0.76, 0.9), (0.76, 1.0)], 11).paint("lampYellow")
    m.ball(0.1, 1).at(0, 1.5, 0).paint("bogWood")
    m.loft([[(0.6, 0.95, -0.1), (0.6, 0.95, 0.1), (0.6, 1.15, 0.1), (0.6, 1.15, -0.1)], [(1.1, 1.42, -0.06), (1.1, 1.42, 0.06), (1.16, 1.52, 0.06), (1.16, 1.52, -0.06)]]).paint("wetCopper")
    for a, b in (((-0.5, 1.42), (-0.36, 1.9)), ((-0.36, 1.9), (0.36, 1.9)), ((0.36, 1.9), (0.5, 1.42))):
        m.loft([[(x - 0.05, y, -0.05), (x + 0.05, y, -0.05), (x + 0.05, y + 0.08, 0.05), (x - 0.05, y + 0.08, 0.05)] for x, y in (a, b)]).paint("bogWood")
    m.light(0, 0.5, 0)
    m.stands(1.4)


@yard("pint-bench")
def bench(m, v):
    """A workbench with a drawing of a bath on it, a vice, and a duck with its back off."""
    m.box(2.6, 0.14, 1.1).at(0, 0.8, 0).paint("woodPale")
    for x in (-1.1, 1.1):
        for z in (-0.4, 0.4):
            m.box(0.14, 0.8, 0.14).at(x, 0, z).paint("plankDark")
    m.box(2.2, 0.08, 0.8).at(0, 0.24, 0).paint("plankDark")
    m.box(0.95, 0.02, 0.7).turn(8).at(-0.5, 0.94, 0.05).paint("lampSky")
    m.box(0.5, 0.02, 0.05).turn(8).at(-0.5, 0.96, 0.16).paint("paintWhite")
    m.box(0.05, 0.02, 0.24).turn(8).at(-0.74, 0.96, 0.08).paint("paintWhite")
    m.box(0.05, 0.02, 0.24).turn(8).at(-0.26, 0.96, 0.04).paint("paintWhite")
    m.box(0.3, 0.26, 0.24).at(1.05, 0.94, 0.3).paint("paintRed")
    m.box(0.36, 0.08, 0.08).at(1.05, 1.2, 0.3).paint("iron")
    with m.group() as d:
        duck(m)
    d.turn(-20).at(0.5, 0.94, 0.1)
    m.stands(2.7, 1.2)


def duck(m):
    """Clockwork, brass, and perfectly calm."""
    m.lathe([(0.1, 0), (0.24, 0.08), (0.24, 0.2), (0.12, 0.3)], 8).scale(0.8, 1, 1.2).paint("sunGold")
    m.box(0.1, 0.1, 0.18).tilt(x=-30).at(0, 0.2, -0.28).paint("sunGold")
    m.ball(0.14, 1).at(0, 0.28, 0.18).paint("lampYellow")
    m.box(0.12, 0.05, 0.14).at(0, 0.38, 0.33).paint("coralOrange")
    for s in (-1, 1):
        m.box(0.03, 0.05, 0.05).at(s * 0.11, 0.44, 0.25).paint("eye")
    m.box(0.05, 0.12, 0.05).at(0, 0.28, -0.06).paint("iron")
    m.box(0.22, 0.1, 0.04).at(0, 0.38, -0.06).paint("bronze")


@yard("pint-board")
def board(m, v):
    """What is allowed in: a glass drawn on a board, half of it blue."""
    for x in (-0.55, 0.55):
        m.box(0.12, 1.8, 0.12).at(x, 0, 0).paint("post")
    m.box(1.5, 1.1, 0.1).at(0, 0.7, 0.06).paint("paintWhite")
    m.box(1.6, 0.1, 0.18).at(0, 1.8, 0.06).paint("copperGreen")
    m.box(0.5, 0.36, 0.04).at(0, 0.88, 0.12).paint("lampSky")
    for x in (-0.28, 0.28):
        m.box(0.06, 0.76, 0.05).at(x, 0.86, 0.13).paint("inkIndigo")
    m.box(0.62, 0.06, 0.05).at(0, 0.82, 0.13).paint("inkIndigo")
    m.box(0.86, 0.05, 0.05).at(0, 1.24, 0.14).paint("paintRed")
    m.stands(1.5, 0.35)


@yard("pint-spares")
def spares(m, v):
    """Round plates and panes leaning together, and a coil of pipe."""
    for k, (x, r, c) in enumerate(((-0.8, 0.62, "wetCopper"), (-0.1, 0.72, "stormSlateLight"), (0.7, 0.56, "brass"))):
        m.cylinder(r, 0.1, 11).tilt(x=74).at(x, r * 0.98, 0.1 * k).paint(c)
        m.cylinder(r * 0.66, 0.12, 11).tilt(x=74).at(x, r * 0.98, 0.1 * k + 0.01).paint("spongeGlass" if k % 2 else "rustStoneTop")
    for k in range(3):
        m.lathe([(0.36, 0), (0.44, 0.06), (0.36, 0.12), (0.28, 0.06)], 9).at(1.5, k * 0.12, 0.5).paint("copperGreen" if k % 2 else "wetCopper")
    m.stands(2.8, 1.0)


@yard("pint-bath")
def bath(m, v):
    """An ordinary bath, for comparison. It is full of earth, and there are carrots in it."""
    m.lathe([(0.5, 0.22), (0.7, 0.34), (0.78, 0.86), (0.86, 0.92), (0.7, 0.92), (0.64, 0.8)], 12).scale(1.45, 1, 0.86).paint("porcelain")
    m.cylinder(0.68, 0.1, 12).scale(1.45, 1, 0.86).at(0, 0.76, 0).paint("bogWood")
    for x in (-0.7, 0.7):
        for z in (-0.35, 0.35):
            m.box(0.16, 0.3, 0.16).at(x, 0, z).paint("brass")
    for k in range(6):
        x, z = -0.7 + (k % 3) * 0.7, -0.22 + (k // 3) * 0.44
        m.cone(0.13, 0.42, 5).at(x, 0.84, z).paint("leavesLight" if k % 2 else "springPale").use("leaves")
        m.cylinder(0.07, 0.1, 6).at(x, 0.84, z).paint("coralOrange")
    m.stands(2.3, 1.4)


@yard("pint-lamp")
def lamp(m, v):
    """A copper pipe bent over at the top, with a jar at the end of it."""
    m.cylinder(0.16, 0.12, 8).paint("iron")
    m.cylinder(0.06, 2.0, 7).paint("wetCopper")
    m.box(0.5, 0.1, 0.1).at(0.22, 1.96, 0).paint("wetCopper")
    m.lathe([(0.1, 1.44), (0.17, 1.52), (0.17, 1.74), (0.1, 1.84)], 8).at(0.44, 0, 0).paint("lantern").use("lamp")
    m.cylinder(0.12, 0.1, 8).at(0.44, 1.84, 0).paint("brass")
    m.light(0.44, 1.6, 0)
    m.stands(0.34)


@townsperson("effie")
def effie(m, v):
    """Effie Gasket: fifty, in oilskins, waders and a life ring, on dry land, with a spanner."""
    legs(m, "bogWood", "wreckTar", leg=0.2)
    body(m, "lampYellow", width=0.54, depth=0.36)
    m.lathe([(0.46, 0.34), (0.32, HIP + 0.12)], 10).paint("lampYellow")
    m.box(0.05, 0.6, 0.04).at(0, HIP - 0.05, 0.2).paint("sunGold")
    m.lathe([(0.34, HIP + 0.1), (0.48, HIP + 0.02), (0.52, HIP + 0.12), (0.46, HIP + 0.24), (0.34, HIP + 0.2)], 12).paint("paintWhite")
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        m.box(0.2, 0.26, 0.24).turn(-math.degrees(a)).at(math.cos(a) * 0.42, HIP, math.sin(a) * 0.42).paint("paintRed")
    arm(m, 1, "lampYellow", "skinMid", width=0.6, thick=0.16, forward=50, bend=60)
    arm(m, -1, "lampYellow", "skinMid", width=0.6, thick=0.16, forward=16, bend=30)
    m.box(0.07, 0.6, 0.05).tilt(z=16).at(0.3, 0.92, 0.48).paint("fishSilver")
    m.box(0.2, 0.14, 0.05).tilt(z=16).at(0.21, 1.46, 0.48).paint("fishSilver")


@head_of("effie")
def effie_head(m, v):
    skull(m, "skinMid")
    eyes(m, y=0.26, height=0.1)
    hair_cap(m, "hairGinger")
    # A sou'wester, tied, under a clear sky.
    m.cylinder(0.27, 0.22, 10, top=0.16).at(0, 0.42, 0).paint("lampYellow")
    m.cylinder(0.38, 0.05, 10).tilt(x=-8).at(0, 0.41, -0.04).paint("sunGold")
    for s in (-1, 1):
        m.box(0.04, 0.34, 0.05).at(s * 0.235, 0.08, 0.06).paint("sunGold")
    m.box(0.12, 0.05, 0.03).at(0, 0.09, FRONT + 0.005).paint("blush")
    for x in (-0.12, 0.12):
        m.box(0.09, 0.05, 0.05).at(x, 0.31, FRONT + 0.02).paint("hairGinger")


# --- The boat ------------------------------------------------------------------------------


@hers("pint-hull")
def hull(m, v):
    """The size of a bath, with a lid: riveted copper, a hatch, and one round window underneath. Her nose is at +z."""
    rings = []
    for z, r, y in ((-1.7, 0.3, 0.12), (-1.4, 0.72, 0.04), (-0.7, 1.02, 0.0), (0.5, 1.06, 0.0), (1.2, 0.84, 0.02), (1.62, 0.44, 0.06), (1.78, 0.12, 0.08)):
        rings.append([(r * math.cos(a), y + r * 0.72 * math.sin(a), z) for a in [(k + 0.5) / 10 * math.tau for k in range(10)]])
    m.loft(rings).paint("wetCopper")
    for z, r in ((-0.72, 1.07), (0.5, 1.11)):
        m.loft([[(r * math.cos(a), r * 0.72 * math.sin(a), z + s) for a in [(k + 0.5) / 10 * math.tau for k in range(10)]] for s in (-0.08, 0.08)]).paint("brass")
    # A line of white round her, and how much is let in.
    for s in (-1, 1):
        m.box(0.05, 0.14, 1.5).at(s * 1.02, 0.12, -0.1).paint("paintWhite")
    m.cylinder(0.52, 0.42, 10).at(0, 0.62, -0.1).paint("wetCopper")
    m.cylinder(0.56, 0.1, 10).at(0, 1.0, -0.1).paint("brass")
    m.lathe([(0.5, 1.1), (0.4, 1.24), (0.1, 1.3)], 10).at(0, 0, -0.1).paint("copperGreen")
    m.box(0.3, 0.08, 0.08).at(0, 1.3, -0.1).paint("iron")
    for s in (-1, 1):
        m.cylinder(0.13, 0.1, 8).tilt(z=-90 * s).at(s * 0.52, 0.82, -0.1).paint("windowLit").use("window")
    # Her tail: a fin and a screw like a clover leaf.
    m.box(0.08, 0.9, 0.5).at(0, -0.3, -1.6).paint("paintRed")
    m.cylinder(0.1, 0.3, 7).tilt(x=-90).at(0, 0.1, -1.7).paint("brass")
    for k in range(3):
        m.box(0.2, 0.42, 0.06).tilt(z=k * 120).at(0, 0.1, -1.98).paint("lampYellow")
    # A bent pipe to breathe by, for as long as that is of any use.
    m.cylinder(0.06, 0.8, 7).at(0.28, 1.1, -0.62).paint("fishSilver")
    m.box(0.1, 0.1, 0.32).at(0.28, 1.88, -0.5).paint("fishSilver")


@hers("pint-part-lamp")
def part_lamp(m, v):
    """The lamp, under her nose."""
    m.box(0.1, 0.1, 0.4).at(0, -0.2, 1.6).paint("iron")
    m.lathe([(0.16, -0.36), (0.26, -0.24), (0.14, -0.04)], 9).at(0, 0, 1.86).paint("lantern").use("lamp")
    m.cylinder(0.2, 0.08, 9, top=0.1).at(0, -0.04, 1.86).paint("brass")


@hers("pint-part-pane", 2)
def part_pane(m, v):
    """The rim of a larger window, out past her sides."""
    r = 1.2 if v == 0 else 1.42
    m.lathe([(r - 0.2, -0.66), (r, -0.6), (r, -0.46), (r - 0.2, -0.4)], 14).paint("lampYellow" if v else "brass")
    for k in range(7):
        a = k / 7 * math.tau
        m.box(0.12, 0.1, 0.12).at(r * math.cos(a), -0.44, r * math.sin(a)).paint("bronzeDark")


@hers("pint-part-stove")
def part_stove(m, v):
    """A stove-pipe with a hat, and a red-hot ring on it."""
    m.cylinder(0.12, 0.9, 8).at(-0.42, 0.6, 0.5).paint("iron")
    m.cylinder(0.15, 0.1, 8).at(-0.42, 0.9, 0.5).paint("emberMid").use("flame")
    m.cone(0.24, 0.18, 8).at(-0.42, 1.52, 0.5).paint("wreckTar")


@hers("pint-part-hand")
def part_hand(m, v):
    """A brass hand on a jointed arm. It is waving."""
    for (x0, y0, z0), (x1, y1, z1) in (((0.95, 0.1, 0.5), (1.55, 0.35, 0.8)), ((1.55, 0.35, 0.8), (1.5, 0.95, 1.1))):
        m.loft([[(x + a, y, z + b) for a, b in ((-0.07, -0.07), (0.07, -0.07), (0.07, 0.07), (-0.07, 0.07))] for x, y, z in ((x0, y0, z0), (x1, y1, z1))]).paint("fishSilver")
    m.ball(0.13, 1).at(1.55, 0.24, 0.8).paint("brass")
    m.box(0.3, 0.3, 0.12).at(1.5, 0.92, 1.1).paint("lampYellow")
    for k in range(4):
        m.box(0.06, 0.24, 0.08).tilt(z=(k - 1.5) * -8).at(1.39 + k * 0.075, 1.2, 1.1).paint("lampYellow")
    m.box(0.07, 0.2, 0.08).tilt(z=50).at(1.34, 1.0, 1.1).paint("lampYellow")


@hers("pint-part-ear")
def part_ear(m, v):
    """A brass horn as wide as a tray, turned to the dark."""
    m.box(0.1, 0.4, 0.1).at(-0.6, 0.55, -0.5).paint("iron")
    m.lathe([(0.08, 0), (0.12, 0.24), (0.3, 0.44), (0.46, 0.5), (0.4, 0.44), (0.2, 0.3)], 11).tilt(z=62, x=16).at(-0.7, 0.9, -0.5).paint("brass")
    m.cylinder(0.2, 0.04, 9).tilt(z=62, x=16).at(-1.02, 1.08, -0.42).paint("coralPink")


@hers("pint-duck")
def pint_duck(m, v):
    """The duck that has the helm while nobody else does."""
    duck(m)


@hers("pint-buoy")
def pint_buoy(m, v):
    """Where one may also go down: a red cork with a copper cap, a bell, and an arrow that points the wrong way for a buoy."""
    m.lathe([(0.3, -1.2), (1.1, -0.5), (1.25, 0.1), (1.0, 0.6), (0.5, 0.75)], 11).paint("paintRed")
    m.lathe([(1.28, 0.0), (1.28, 0.2)], 11).paint("paintWhite")
    for k in range(3):
        a = k / 3 * math.tau
        m.box(0.09, 1.7, 0.09).tilt(x=math.sin(a) * -10, z=math.cos(a) * 10).at(math.cos(a) * 0.55, 0.7, math.sin(a) * 0.55).paint("wetCopper")
    m.lathe([(0.24, 1.5), (0.16, 1.62), (0.1, 1.9)], 8).paint("bellGold")
    m.cylinder(0.34, 0.1, 8).at(0, 2.3, 0).paint("copperGreen")
    m.lathe([(0.13, 2.4), (0.18, 2.5), (0.13, 2.7)], 8).paint("lantern").use("lamp")
    m.box(0.12, 0.5, 0.06).at(0, 0.98, 0.52).paint("paintWhite")
    m.loft([[(-0.26, 1.02, 0.49), (0.26, 1.02, 0.49), (0.26, 1.02, 0.55), (-0.26, 1.02, 0.55)], [(0, 0.72, 0.49), (0, 0.72, 0.49), (0, 0.72, 0.55), (0, 0.72, 0.55)]]).paint("paintWhite")
    m.light(0, 2.55, 0)
