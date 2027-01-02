"""
Clamorne (task 5.26), the great boss of the Sunken Choir: a hermit crab as high as a
house in the greatest bell of a drowned city; and the Empty Robes, the hunt that walks
up the aisle of the same Nave. In the pieces the page moves them with
(apps/client/src/boss/Bell.ts and apps/client/src/hunts/EmptyRobes.ts), beside what
they leave with players.

Everything of it is in metres as drawn, its face at +z, each piece about its own joint.
Legs and claws are right ones: the page mirrors them. The bell's origin is the middle of
its mouth. What is painted for `flame` gives off light.
"""

import math

from aquarium import decor
from character import TOP, cloth, hat, second
from far_hunts import bar
from hunts import piece as hunted
from kit import model
from rods import TIP, around, bent, grip, plate, reel, rod, round_plate, shaft, stick

GROUP = "clamorne"


def piece(name, variants=1):
    return model(name, GROUP, variants=variants, sits="joint")


def ring(r, y, sides=12, tall=1.0):
    return [(math.sin(i / sides * math.tau) * r, y, math.cos(i / sides * math.tau) * r * tall) for i in range(sides)]


# --- The bell -----------------------------------------------------------------------------


def bell(m, metal, light, dark, sides=12):
    """A bell as wide as a room, from the middle of its mouth up."""
    m.lathe([(3.0, 0), (3.12, 0.16), (2.92, 0.52), (2.45, 1.35), (2.15, 2.5), (2.0, 3.8), (1.76, 4.7), (1.15, 5.35), (0.5, 5.55)], sides).paint(metal)
    # Its mouth is open below, and dark.
    m.lathe([(2.8, 0.04), (0, 0.1)], sides).paint(dark)
    for r, y, tall in ((3.16, 0.12, 0.24), (2.47, 1.42, 0.16), (2.04, 3.66, 0.18), (1.44, 5.02, 0.14)):
        m.lathe([(r - 0.12, y), (r + 0.05, y + tall * 0.4), (r - 0.14, y + tall)], sides).paint(light)
    # The crown that it hung by: three loops.
    m.lathe([(0.62, 5.45), (0.66, 5.67), (0.4, 5.75)], 8).paint(light)
    for turn in (0, 60, 120):
        a = math.radians(turn)
        s, c = math.sin(a), math.cos(a)
        bar(m, (-0.5 * s, 5.65, -0.5 * c), (-0.42 * s, 6.23, -0.42 * c), 0.2, metal)
        bar(m, (0.5 * s, 5.65, 0.5 * c), (0.42 * s, 6.23, 0.42 * c), 0.2, metal)
        bar(m, (-0.5 * s, 6.23, -0.5 * c), (0.5 * s, 6.23, 0.5 * c), 0.2, light)


def on_wall(m, turn, y, wide, high, colour, out=0.0, slot="solid", tip=1.0):
    """A plate that lies against the bell's side at a height, whichever way it faces."""
    y, high = y * 1.3, high * 1.3
    slope = lambda h: 2.45 - (h - 1.35) * 0.26 if h < 2.5 else 2.15 - (h - 2.5) * 0.115
    a = math.radians(turn)
    s, c = math.sin(a), math.cos(a)

    def at(u, h, deep):
        r = slope(h) + deep
        return (r * s + u * c, h, r * c - u * s)

    def outline(deep):
        w = wide / 2
        return [at(-w, y, deep), at(w, y, deep), at(w * tip, y + high, deep), at(-w * tip, y + high, deep)]

    m.loft([outline(-0.2), outline(0.09 + out)]).paint(colour).use(slot)


@piece("clamorne-bell", 2)
def the_bell(m, v):
    """The one it lives in, green where hands never came; and the new one that the founder has cast."""
    if v == 0:
        bell(m, "bellBronze", "bellGold", "choirSea")
        # The four voices go round its waist, as strokes of gold: one, two, three, four.
        for k, count in enumerate((1, 2, 3, 4)):
            for i in range(count):
                on_wall(m, k * 90 + (i - (count - 1) / 2) * 11, 1.62, 0.22, 0.95, "bellGold")
        # Old green in long runs, a split lip, a patch with rivets, and what has settled on it.
        for turn, y, wide, high in ((38, 1.25, 0.9, 1.5), (128, 1.2, 0.6, 1.1), (204, 1.25, 1.0, 1.4), (300, 1.3, 0.7, 1.2), (52, 2.9, 0.7, 0.5), (232, 2.9, 0.9, 0.55)):
            on_wall(m, turn, y, wide, high, "copperGreen", tip=0.5)
        on_wall(m, 316, 1.2, 0.12, 1.3, "choirSea", 0.02, tip=0.1)
        on_wall(m, 330, 1.35, 0.8, 0.7, "wetCopper", 0.05)
        for turn, y in ((70, 1.12), (78, 1.4), (160, 1.2), (250, 1.1), (256, 1.36)):
            a = math.radians(turn)
            m.cone(0.2, 0.2, 5).at(math.sin(a) * 2.4, y * 1.3, math.cos(a) * 2.4).paint("choirPale")
        for turn, long in ((20, 1.0), (110, 0.8), (186, 1.1), (276, 0.7)):
            on_wall(m, turn, 2.3 - long * 0.5, 0.24, long * 0.5, "choirWeedLight", 0.05, tip=1.6)
        return
    bell(m, "choirGold", "choirGoldPale", "bellBronzeDark")
    # New: a wave all round its waist, and a door with a lamp beside it, since it is a house.
    for k in range(10):
        on_wall(m, k * 36, 1.5 if k % 2 else 1.75, 0.7, 0.2, "choirWhite")
    on_wall(m, 0, 2.08, 0.8, 0.72, "paneTeal", 0.04, tip=0.7)
    on_wall(m, 24, 2.2, 0.26, 0.36, "lampYellow", 0.1, "flame", tip=0.7)
    on_wall(m, -24, 2.2, 0.26, 0.36, "lampYellow", 0.1, "flame", tip=0.7)


@piece("clamorne-chain")
def chain(m, v):
    """Two metres of the chain that the new bell hangs by."""
    for i in range(4):
        y = i * 0.5
        wide, deep = (0.34, 0.1) if i % 2 else (0.1, 0.34)
        for s in (-1, 1):
            m.box(0.1 if i % 2 else 0.1, 0.56, 0.1).at(s * wide / 2 if i % 2 else 0, y, 0 if i % 2 else s * deep / 2).paint("bellBronzeDark")
        m.box(wide + 0.1, 0.1, deep + 0.1 if not i % 2 else 0.12).at(0, y, 0).paint("bellBronze")


@piece("clamorne-rope")
def rope(m, v):
    """A metre of old bell rope, along +z; the page lays as many as it needs end to end."""
    bar(m, (0, 0.05, 0), (0, 0.05, 1.04), 0.17, "rope")
    for z in (0.15, 0.5, 0.85):
        bar(m, (-0.07, 0.06, z - 0.05), (0.07, 0.06, z + 0.09), 0.1, "choirWhite")


@piece("clamorne-knot")
def knot(m, v):
    """The end of a rope: a bright wool grip, as ringers have, so that it is found on a pale floor."""
    bar(m, (0, 0.13, -0.75), (0, 0.13, 0.75), 0.34, "paneRose")
    for z in (-0.5, 0, 0.5):
        bar(m, (0, 0.13, z - 0.1), (0, 0.13, z + 0.1), 0.4, "choirWhite")
    for x, z in ((-0.2, 1.15), (0.0, 1.25), (0.22, 1.12)):
        bar(m, (0, 0.13, 0.7), (x, 0.06, z), 0.13, "rope", end=0.06)


# --- Whoever lives in it ---------------------------------------------------------------------


@piece("clamorne-head")
def head(m, v):
    """Its front, that looks out under the rim: a pink face, cheeks, feelers and a small worried mouth."""
    m.loft([
        [(-1.0, -0.5, -1.4), (1.0, -0.5, -1.4), (1.1, 0.5, -1.4), (0.6, 1.0, -1.4), (-0.6, 1.0, -1.4), (-1.1, 0.5, -1.4)],
        [(-1.2, -0.6, 0.2), (1.2, -0.6, 0.2), (1.35, 0.35, 0.2), (0.7, 0.95, 0.2), (-0.7, 0.95, 0.2), (-1.35, 0.35, 0.2)],
        [(-0.7, -0.4, 1.2), (0.7, -0.4, 1.2), (0.8, 0.2, 1.2), (0.4, 0.5, 1.2), (-0.4, 0.5, 1.2), (-0.8, 0.2, 1.2)],
    ]).paint("crabRose")
    m.loft([[(-0.8, 0.86, -1.3), (0.8, 0.86, -1.3), (0.8, 1.06, -1.3), (-0.8, 1.06, -1.3)], [(-0.4, 0.55, 0.9), (0.4, 0.55, 0.9), (0.4, 0.72, 0.9), (-0.4, 0.72, 0.9)]]).paint("crabShell")
    for s in (-1, 1):
        m.ball(0.26, 1).scale(1, 0.7, 0.6).at(s * 0.86, 0.12, 0.82).paint("coralPink")
        # Feelers, long, and never quite still.
        bar(m, (s * 0.3, 0.3, 1.1), (s * 0.8, 0.7, 2.0), 0.13, "crabShell", end=0.09)
        bar(m, (s * 0.8, 0.7, 2.0), (s * 1.7, 0.4, 2.7), 0.09, "crabShell", end=0.03)
        bar(m, (s * 0.2, -0.25, 1.1), (s * 0.3, -0.7, 1.35), 0.17, "crabPale", end=0.08)
    m.box(0.36, 0.12, 0.08).at(0, -0.12, 1.2).paint("eye")


@piece("clamorne-eye", 2)
def eye(m, v):
    """An eye on its stalk, about the stalk's foot; and the same shut tight."""
    bar(m, (0, 0, 0), (0.14, 0.8, 0.5), 0.3, "crabRose", end=0.24)
    m.ball(0.58, 1).at(0.16, 1.22, 0.6).paint("sparkWhite" if not v else "crabShell")
    if v:
        m.box(0.66, 0.11, 0.12).at(0.16, 1.72, 1.12).paint("eye")
        return
    m.box(0.4, 0.56, 0.16).at(0.16, 1.48, 1.06).paint("eye")
    m.box(0.14, 0.17, 0.06).at(0.26, 1.82, 1.15).paint("sparkWhite")


@piece("clamorne-body")
def body(m, v):
    """What nobody was meant to see: a soft pink curl, with a bow of weed at the very end."""
    spots = [(0, 0.7, -0.4, 1.15), (0.1, 0.85, -1.4, 1.2), (0.35, 0.9, -2.4, 1.05), (0.95, 0.85, -3.15, 0.82), (1.65, 0.75, -3.3, 0.6), (2.0, 0.75, -2.8, 0.42)]
    for i, (x, y, z, r) in enumerate(spots):
        m.ball(r, 1).scale(1.05, 0.95, 0.8).at(x, y - 0.1, z).paint("crabPale" if i % 2 else "crabRose")
    for x, y, z in ((0.5, 1.85, -1.5), (-0.4, 1.75, -0.7), (0.0, 1.8, -2.4)):
        m.ball(0.2, 1).scale(1, 0.4, 1).at(x, y, z).paint("coralPink")
    for s in (-1, 1):
        m.loft([[(2.0, 1.1, -2.5), (2.1, 1.3, -2.45), (2.0, 1.3, -2.35), (1.95, 1.1, -2.4)], [(2.0 + s * 0.5, 1.0, -2.35), (2.0 + s * 0.55, 1.6, -2.3), (2.0 + s * 0.45, 1.6, -2.2), (2.0 + s * 0.4, 1.0, -2.25)]][:: s]).paint("choirWeedLight")


@piece("clamorne-leg", 2)
def leg(m, v):
    """A right leg about its hip: out, over a high knee and down to a point on the floor. The second is folded in."""
    if v:
        bar(m, (0, 0, 0), (1.0, 0.5, 0), 0.5, "crabShell", end=0.44)
        bar(m, (1.0, 0.5, 0), (0.7, -0.7, 0.1), 0.4, "crabRose", end=0.18)
        return
    bar(m, (0, 0, 0), (1.7, 1.0, 0), 0.54, "crabShell", end=0.46)
    bar(m, (1.7, 1.0, 0), (2.9, -0.2, 0), 0.46, "crabRose", end=0.32)
    bar(m, (2.9, -0.2, 0), (3.3, -1.5, 0), 0.32, "crabShell", end=0.08)
    m.ball(0.34, 1).at(1.72, 1.02, 0).paint("crabPale")
    bar(m, (1.1, 0.95, 0), (1.5, 1.2, 0), 0.24, "crabShellDark", end=0.1)


@piece("clamorne-claw", 2)
def claw(m, v):
    """The right claw, which is the door of its house; and the left (drawn as a right one), which is only a hand."""
    size = 1.0 if v == 0 else 0.62
    with m.group() as one:
        bar(m, (0, 0, 0), (1.0, 0.25, 1.0), 0.6, "crabShell", end=0.5)
        m.loft([
            [(0.5, -0.3, 0.8), (1.5, -0.3, 0.7), (1.6, 0.6, 0.7), (0.5, 0.6, 0.8)],
            [(0.0, -0.55, 1.9), (2.0, -0.55, 1.8), (2.1, 1.0, 1.8), (0.0, 1.0, 1.9)],
            [(0.2, -0.3, 2.8), (1.2, -0.3, 2.9), (1.2, 0.8, 2.9), (0.2, 0.8, 2.8)],
            [(0.5, 0.05, 3.9), (0.7, 0.05, 3.9), (0.7, 0.3, 3.9), (0.5, 0.3, 3.9)],
        ]).paint("crabRose")
        bar(m, (1.7, 0.2, 2.0), (1.8, 0.25, 3.0), 0.6, "crabShell", end=0.4)
        bar(m, (1.8, 0.25, 3.0), (1.25, 0.25, 3.8), 0.4, "crabPale", end=0.08)
        for x, z in ((0.5, 1.6), (1.1, 1.9), (0.6, 2.3)):
            m.ball(0.17, 1).scale(1, 0.6, 1).at(x, 0.95, z).paint("crabShellDark")
    one.scale(size)


# --- The Nave around it --------------------------------------------------------------------------


@model("choir-pier", "inside-choir")
def pier(m, v):
    """The foot of a column that broke, as wide as two people, with a ring to tie to on its side."""
    m.box(1.6, 0.36, 1.6).paint("choirShade")
    m.box(1.44, 0.14, 1.44).at(0, 0.36, 0).paint("choirGold")
    m.lathe([(0.62, 0.5), (0.58, 2.6), (0.72, 2.9)], 8).paint("choirWhite")
    for i in range(4):
        a = (i + 0.5) / 4 * math.tau
        m.cylinder(0.17, 2.1, 5).at(0.56 * math.sin(a), 0.5, 0.56 * math.cos(a)).paint("choirPale")
    m.lathe([(0.78, 2.84), (0.84, 2.98), (0.78, 3.12)], 8).paint("choirGold")
    # It broke long ago, aslant.
    m.loft([[(-0.6, 3.1, -0.6), (0.6, 3.1, -0.6), (0.6, 3.1, 0.6), (-0.6, 3.1, 0.6)], [(-0.5, 3.7, -0.5), (0.3, 3.35, -0.5), (0.35, 3.3, 0.5), (-0.5, 3.55, 0.5)]]).paint("choirPale")
    m.lathe([(0.66, 0.62), (0.64, 0.84)], 8).paint("choirWeed")
    # An iron ring, on the side of the aisle.
    for s in (-1, 1):
        bar(m, (0.62, 1.7, s * 0.05), (0.92, 1.42, s * 0.26), 0.11, "bellBronzeDark")
        bar(m, (0.92, 1.42, s * 0.26), (0.92, 1.12, s * 0.02), 0.11, "bellBronzeDark")
    m.stands(0.9)


# --- What it leaves ----------------------------------------------------------------------------------


@rod("clamorne-rod")
def said_twice(m, v):
    """A bell rope wound round a shaft of bronze; a bell hangs from it, and a smaller one that says it again."""
    shaft(m, 0.07, 0.03, ["bellBronze", "copperGreen", "bellBronze"], pieces=8, sides=6)
    for z in (0.46, 0.56, 0.66, 0.76):
        round_plate(m, z, 0, 0.098, "choirWhite" if z in (0.46, 0.66) else "paneRose", 0.17, 7)
    # The crab has a hold of it, and will not say why.
    bent(m, [(0.98, 0.05), (1.08, 0.2), (1.24, 0.24)], "crabRose", 0.05, 0.045)
    plate(m, [(1.22, 0.17), (1.4, 0.14), (1.54, 0.2), (1.38, 0.24), (1.52, 0.3), (1.34, 0.34), (1.2, 0.3)], "crabRose", 0.12)
    m.ball(0.06).at(0, 0.36, 1.42).paint("paneRose").use("glow")
    for z, size, colour in ((0.98, 1.22, "choirGold"), (1.46, 0.86, "choirGoldPale")):
        stick(m, (z, -0.02), (z, -0.1), "rope", 0.018)
        plate(m, [(z - 0.13 * size, -0.1 - 0.27 * size), (z + 0.13 * size, -0.1 - 0.27 * size), (z + 0.08 * size, -0.1 - 0.12 * size), (z + 0.04 * size, -0.1), (z - 0.04 * size, -0.1), (z - 0.08 * size, -0.1 - 0.12 * size)], colour, 0.17 * size)
        plate(m, [(z - 0.03 * size, -0.1 - 0.33 * size), (z + 0.03 * size, -0.1 - 0.33 * size), (z + 0.03 * size, -0.1 - 0.26 * size), (z - 0.03 * size, -0.1 - 0.26 * size)], "glowAmberPale", 0.1).use("glow")
        # What it says, still in the air on both sides of it.
        for s in (-1, 1):
            bent(m, around(z, -0.1 - 0.2 * size, 0.22 * size, 2, 90 - s * 65, 90 - s * 115), "oddGold", 0.042)[0].use("glow")
    stick(m, (TIP - 0.16, 0.0), (TIP, 0.0), "choirGoldPale", 0.055, 0.02)
    grip(m, "bootLeatherDark", 0.09)
    reel(m, "bellBronzeDark", "choirGold", 0.12)


def little(m, scale, x, y, z, turn=0):
    """The whole of it, small, in one piece."""
    with m.group() as small:
        m.lathe([(3.05, 1.4), (3.2, 1.6), (2.62, 2.5), (2.2, 3.6), (1.8, 5.0), (0.6, 5.7)], 9).paint("bellBronze")
        m.lathe([(3.1, 1.5), (3.34, 1.7), (3.1, 1.95)], 9).paint("bellGold")
        m.lathe([(2.1, 4.1), (2.24, 4.25), (2.0, 4.4)], 9).paint("bellGold")
        m.box(0.7, 0.7, 0.7).at(0, 5.6, 0).paint("bellGold")
        m.box(2.0, 1.3, 1.6).bevel(0.3).at(0, 0.7, 2.7).paint("crabRose")
        for s in (-1, 1):
            bar(m, (s * 0.6, 1.8, 3.0), (s * 0.8, 2.8, 3.7), 0.3, "crabRose")
            m.ball(0.6, 1).at(s * 0.85, 3.0, 3.8).paint("sparkWhite")
            m.box(0.4, 0.5, 0.3).at(s * 0.8, 2.8, 4.25).paint("eye")
            for ahead in (1.4, -0.2, -1.8):
                bar(m, (s * 2.0, 1.5, ahead), (s * 3.6, 2.0, ahead * 1.3), 0.55, "crabShell")
                bar(m, (s * 3.6, 2.0, ahead * 1.3), (s * 4.3, 0, ahead * 1.5), 0.5, "crabRose", end=0.2)
        bar(m, (1.3, 1.0, 3.0), (2.3, 1.2, 4.4), 0.9, "crabShell", end=1.5)
        bar(m, (2.3, 1.2, 4.4), (1.7, 1.4, 6.0), 1.5, "crabRose", end=0.3)
    small.scale(scale).turn(turn).at(x, y, z)


@decor("small-clamorne")
def small_clamorne(m, v):
    """It walks over a step of the Nave, with a stroke of gold for every voice."""
    m.box(1.3, 0.14, 1.0).bevel(0.03).paint("choirShade")
    m.box(1.14, 0.1, 0.86).at(0, 0.14, 0).paint("choirWhite")
    m.box(1.18, 0.03, 0.9).at(0, 0.2, 0).paint("choirGold")
    little(m, 0.125, 0, 0.24, -0.08, 18)
    for i in range(4):
        m.box(0.04, 0.08, 0.03).at(-0.12 + i * 0.08, 0.03, 0.505).paint("choirGold")


@decor("bell-with-legs")
def bell_with_legs(m, v):
    """A bell for the shelf that has been given legs, so that it feels at home. One foot is always up."""
    m.lathe([(0.42, 0.3), (0.45, 0.35), (0.34, 0.52), (0.28, 0.78), (0.22, 0.96), (0.06, 1.02)], 10).paint("choirGold")
    m.lathe([(0.42, 0.32), (0.48, 0.37), (0.4, 0.43)], 10).paint("choirGoldPale")
    m.lathe([(0.27, 0.8), (0.3, 0.83), (0.25, 0.87)], 10).paint("choirWhite")
    m.box(0.14, 0.12, 0.14).at(0, 1.0, 0).paint("choirGoldPale")
    m.ball(0.09, 1).at(0, 0.24, 0).paint("bellBronzeDark")
    for i in range(4):
        a = math.radians(45 + i * 90)
        s, c = math.sin(a), math.cos(a)
        foot = 0.16 if i == 0 else 0.0
        bar(m, (0.3 * s, 0.32, 0.3 * c), (0.62 * s, 0.42 + foot * 0.5, 0.62 * c), 0.08, "crabShell")
        bar(m, (0.62 * s, 0.42 + foot * 0.5, 0.62 * c), (0.68 * s, foot, 0.68 * c), 0.08, "crabRose", end=0.05)


@hat("smallbell")
def hat_smallbell(m, v):
    """A bell to live in, as far down as the brow."""
    with m.group() as one:
        cloth(m.lathe([(0.36, 0), (0.39, 0.03), (0.3, 0.14), (0.25, 0.3), (0.18, 0.4), (0.04, 0.44)], 10), "choirGold")
        second(m.lathe([(0.36, 0.01), (0.41, 0.04), (0.35, 0.09)], 10), "choirGoldPale")
        second(m.lathe([(0.25, 0.27), (0.275, 0.3), (0.23, 0.33)], 10), "choirGoldPale")
        second(m.box(0.12, 0.1, 0.05).at(0, 0.42, 0), "choirGoldPale")
        for s in (-1, 1):
            m.box(0.06, 0.13, 0.04).at(s * 0.09, 0.13, 0.31).paint("eye")
    one.tilt(x=-5, z=6).at(0, TOP - 0.1, 0)


# --- The Empty Robes ---------------------------------------------------------------------------------------


@hunted("robe-body", 3)
def robe(m, v):
    """A robe of the choir with nobody in it: it hangs from nothing, open in front, and its hem never touches the floor."""
    cloth_, fold, trim = (("paneViolet", "choirDeep", "choirGold"), ("choirWhite", "choirShade", "choirGold"), ("paneBlue", "choirSea", "choirGoldPale"))[v]
    m.lathe([(0.5, 0.18), (0.44, 0.6), (0.34, 1.15), (0.33, 1.42), (0.16, 1.62)], 8).paint(cloth_)
    # Dark inside, all the way down.
    m.lathe([(0.45, 0.2), (0, 0.5)], 8).paint("choirSea")
    for i in range(6):
        a = (i + 0.5) / 6 * math.tau
        m.box(0.08, 0.95, 0.07).tilt(x=-6 * math.cos(a), z=6 * math.sin(a)).at(0.45 * math.sin(a), 0.2, 0.45 * math.cos(a)).paint(fold)
    m.lathe([(0.48, 0.16), (0.53, 0.21), (0.48, 0.28)], 8).paint(trim)
    m.box(0.12, 1.2, 0.05).tilt(x=-7).at(0, 0.24, 0.45).paint(trim)
    # Two sleeves held out before it, and no hands.
    for s in (-1, 1):
        m.loft([[(s * 0.24, 1.12, 0.0), (s * 0.42, 1.12, 0.0), (s * 0.42, 1.44, 0.0), (s * 0.24, 1.44, 0.0)], [(s * 0.02, 0.92, 0.56), (s * 0.24, 0.92, 0.6), (s * 0.24, 1.26, 0.6), (s * 0.02, 1.26, 0.56)]][:: s]).paint(cloth_)
        m.box(0.24, 0.36, 0.06).at(s * 0.14, 0.9, 0.6).paint(trim)


@hunted("robe-hood", 3)
def hood(m, v):
    """Its hood, about the neck, and nothing in it but dark. The page turns it to whoever walks in step."""
    cloth_, trim = (("paneViolet", "choirGold"), ("choirWhite", "choirGold"), ("paneBlue", "choirGoldPale"))[v]
    m.loft([
        [(-0.2, -0.05, -0.3), (0.2, -0.05, -0.3), (0.22, 0.34, -0.34), (0, 0.5, -0.4), (-0.22, 0.34, -0.34)],
        [(-0.29, -0.08, 0.14), (0.29, -0.08, 0.14), (0.31, 0.4, 0.14), (0, 0.66, 0.1), (-0.31, 0.4, 0.14)],
    ]).paint(cloth_)
    m.loft([
        [(-0.29, -0.08, 0.13), (0.29, -0.08, 0.13), (0.31, 0.4, 0.13), (0, 0.66, 0.1), (-0.31, 0.4, 0.13)],
        [(-0.3, -0.09, 0.21), (0.3, -0.09, 0.21), (0.32, 0.41, 0.21), (0, 0.68, 0.18), (-0.32, 0.41, 0.21)],
    ]).paint(trim)
    m.loft([
        [(-0.22, -0.02, 0.14), (0.22, -0.02, 0.14), (0.23, 0.36, 0.14), (0, 0.55, 0.11), (-0.23, 0.36, 0.14)],
        [(-0.22, -0.02, 0.23), (0.22, -0.02, 0.23), (0.23, 0.36, 0.23), (0, 0.55, 0.2), (-0.23, 0.36, 0.23)],
    ]).paint("choirSea")


@hunted("robe-eyes")
def robe_eyes(m, v):
    """What there is in a hood that has turned to somebody: two small lights."""
    for s in (-1, 1):
        m.box(0.07, 0.1, 0.03).at(s * 0.1, 0.16, 0.24).paint("lampYellow").use("flame")


@hunted("robe-candle")
def robe_candle(m, v):
    """What they carry between their sleeves, about its middle."""
    m.lathe([(0.1, -0.12), (0.14, -0.1), (0.14, -0.05), (0.06, -0.04)], 8).paint("choirGold")
    m.cylinder(0.055, 0.26, 6).at(0, -0.06, 0).paint("choirWhite")
    m.lathe([(0.0, 0), (0.06, 0.07), (0.0, 0.2)], 6).at(0, 0.21, 0).paint("lampYellow").use("flame")


@model("bobber-candle-end", "bobbers", variants=2, sits="water")
def candle_end(m, v):
    """The end of a candle on its own saucer. At a bite it burns up."""
    m.lathe([(0.12, -0.07), (0.24, 0.0), (0.24, 0.05), (0.18, 0.04)], 10).paint("choirGold")
    m.cylinder(0.09, 0.22, 7).at(0, 0.02, 0).paint("choirWhite")
    m.box(0.06, 0.14, 0.05).at(0.08, 0.1, 0.03).paint("choirWhite")
    tall = 0.34 if v else 0.17
    m.lathe([(0.0, 0), (0.05 + 0.02 * v, tall * 0.35), (0.0, tall)], 6).at(0, 0.25, 0).paint("lampYellow").use("flame")


@hat("emptyhood")
def hat_emptyhood(m, v):
    """The hood of a robe, over one's own head. For once there is somebody in it."""
    cloth(m.box(0.56, 0.62, 0.07).at(0, 0.0, -0.36), "paneViolet")
    for s in (-1, 1):
        # Open in front: two sides, and two slopes that meet over the head.
        cloth(m.box(0.07, 0.56, 0.6).at(s * 0.31, 0.0, -0.08), "paneViolet")
        cloth(m.box(0.43, 0.08, 0.62).tilt(z=-s * 34).at(s * 0.17, 0.62, -0.08), "paneViolet")
        second(m.box(0.1, 0.6, 0.07).at(s * 0.32, 0.0, 0.24), "choirGold")
        second(m.box(0.45, 0.11, 0.07).tilt(z=-s * 34).at(s * 0.175, 0.62, 0.24), "choirGold")
