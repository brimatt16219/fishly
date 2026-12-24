"""
The great fish of the hunts past the first three (task 5.30), in the pieces the
page moves them with (apps/client/src/hunts), and what they leave with whoever
has met them often.

As in hunts.py, everything of a beast is in metres as drawn, each piece about its
own joint, head end at +z. What is painted for `flame` gives off light.

- Nobody's Ship is a sloop with a man at the rail, and the mouth under it.
- The Bailiff is a strongbox with fins: its body, its lid, a fin, and the ropes.
- The House That Left is a house, a lit window, a leg, and what sleeps under it.
- Slowburn is a head, a length and a tail, each with its crust on and off.
- The Long Drink is a head, a length and a leafy one.
- The Walking Light is flat, since it is only ever seen through ice.
"""

import math

from character import TOP
from hunts import piece, ring
from kit import model


def bar(m, a, b, thick, colour, slot="solid", end=None):
    """A square rod from one spot to another."""
    (ax, ay, az), (bx, by, bz) = a, b
    end = thick if end is None else end
    dx, dy, dz = bx - ax, by - ay, bz - az
    long = math.sqrt(dx * dx + dy * dy + dz * dz) or 1
    d = (dx / long, dy / long, dz / long)
    up = (0, 1, 0) if abs(d[1]) < 0.9 else (1, 0, 0)
    u = (d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0])
    lu = math.sqrt(sum(c * c for c in u)) or 1
    u = tuple(c / lu for c in u)
    v = (d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0])

    def square(p, s):
        return [tuple(p[k] + (u[k] * i + v[k] * j) * s / 2 for k in range(3)) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]

    return m.loft([square(a, thick), square(b, end)]).paint(colour).use(slot)


# --- Nobody's Ship ------------------------------------------------------------------------


@piece("nobody-ship")
def nobody_ship(m, v):
    """
    A small sloop that is a little too tidy. Its planks have pores, its sail has veins,
    and the man at the rail is in one piece with the rail. The joint is at its keel.
    """
    hull = lambda z, w, y: [(-w, y, z), (w, y, z), (w * 0.72, 0.1, z), (-w * 0.72, 0.1, z)]
    m.loft([hull(-2.0, 0.62, 0.95), hull(-1.0, 0.86, 0.82), hull(0.4, 0.9, 0.78), hull(1.6, 0.56, 0.9), hull(2.3, 0.08, 1.05)]).paint("wreckHull")
    m.loft([hull(-1.86, 0.52, 0.99), hull(-1.0, 0.74, 0.86), hull(0.4, 0.78, 0.82), hull(1.5, 0.46, 0.94), hull(2.0, 0.1, 1.05)]).paint("wreckDeck")
    for s in (-1, 1):
        for (az, aw, ay), (bz, bw, by) in zip(((-2.0, 0.62, 1.2), (-1.0, 0.86, 1.1), (0.4, 0.9, 1.08), (1.6, 0.56, 1.2)), ((-1.0, 0.86, 1.1), (0.4, 0.9, 1.08), (1.6, 0.56, 1.2), (2.3, 0.06, 1.34))):
            bar(m, (s * aw, ay, az), (s * bw, by, bz), 0.09, "ivoryWarm")
        for z, w in ((-1.5, 0.74), (-0.6, 0.88), (0.3, 0.9), (1.1, 0.72)):
            m.box(0.07, 0.34, 0.07).at(s * w, 0.78, z).paint("ivoryWarm")
    # The mast, the yard, and a sail that is skin.
    bar(m, (0, 0.7, 0.1), (0, 3.9, -0.1), 0.17, "wreckHullTop", end=0.1)
    bar(m, (-1.15, 3.05, 0.02), (1.15, 3.2, 0.02), 0.09, "wreckHullTop")
    m.loft([[(-1.05, 3.02, 0.06), (1.05, 3.15, 0.06), (1.05, 3.15, 0.1), (-1.05, 3.02, 0.1)], [(-0.95, 2.2, 0.42), (0.95, 2.25, 0.42), (0.95, 2.25, 0.46), (-0.95, 2.2, 0.46)], [(-0.8, 1.45, 0.16), (0.82, 1.5, 0.16), (0.82, 1.5, 0.2), (-0.8, 1.45, 0.2)]]).paint("canvas")
    for x in (-0.55, 0.05, 0.6):
        bar(m, (x, 3.05, 0.14), (x * 0.8, 1.55, 0.26), 0.05, "lampRose")
    # Washing on a line, from the mast to the stern.
    bar(m, (0, 2.3, 0.0), (0, 1.5, -1.95), 0.04, "rope")
    for i, (z, colour) in enumerate(((-0.55, "canvasRed"), (-1.0, "paintWhite"), (-1.45, "canvasBlue"))):
        y = 2.3 + z * 0.41
        m.box(0.05, 0.42, 0.32).at(0, y - 0.44, z).paint(colour)
    m.box(0.86, 0.42, 0.7).at(0, 0.95, -1.4).paint("wreckHullTop")
    m.box(0.98, 0.09, 0.84).at(0, 1.36, -1.4).paint("roofBlue")
    m.box(0.22, 0.2, 0.03).at(0, 1.08, -1.04).paint("windowLit").use("flame")
    # The man. He is smiling. He has been for some time.
    m.box(0.26, 0.5, 0.2).at(0.62, 0.86, 0.75).paint("clothNavy")
    m.ball(0.17, 1).at(0.62, 1.34, 0.75).paint("skinLight")
    m.box(0.4, 0.05, 0.4).at(0.62, 1.6, 0.75).paint("clothMustard")
    m.box(0.22, 0.1, 0.22).at(0.62, 1.64, 0.75).paint("clothMustard")
    bar(m, (0.7, 1.2, 0.8), (0.95, 1.75, 0.95), 0.09, "clothNavy")
    m.box(0.12, 0.1, 0.1).at(0.96, 1.72, 0.97).paint("skinLight")


@piece("nobody-lamp")
def nobody_lamp(m, v):
    """The lamp at the top of its mast. This is the part that matters to it."""
    m.lathe([(0.1, 0), (0.24, 0.08), (0.27, 0.26), (0.2, 0.46), (0.06, 0.54)], 8).paint("lantern").use("flame")
    m.lathe([(0.28, 0.2), (0.3, 0.24), (0.28, 0.28)], 8).paint("bronzeDark")
    m.lathe([(0.17, 0.5), (0.2, 0.55), (0.02, 0.7)], 8).paint("bronzeDark")


@piece("nobody-maw")
def nobody_maw(m, v):
    """
    What is under it: a mouth as wide as a pond, opened straight up. The joint is at
    the level of the water. Two mild eyes look out over the back lip.
    """
    egg = lambda s, y, k=0.0: [(math.sin(a) * 3.2 * s, y + k * math.cos(a * 7), 0.5 + math.cos(a) * 3.75 * s) for a in (i / 16 * math.tau for i in range(16))]
    m.loft([egg(0.8, -1.6), egg(1.02, -0.8), egg(1.06, 0.0), egg(1.0, 0.36, 0.05), egg(0.9, 0.42, 0.05), egg(0.84, -0.3)]).paint("wreckTar")
    m.loft([egg(0.9, -0.6), egg(0.93, 0.36, 0.05), egg(0.87, 0.47, 0.05), egg(0.8, -0.2)]).paint("coralDark")
    # The throat, in rings, each lighter: there is a lamp down there too.
    m.loft([egg(0.84, -0.25), egg(0.78, -0.02), egg(0.6, 0.02)]).paint("coralMagenta")
    m.loft([egg(0.6, -0.1), egg(0.55, 0.07), egg(0.36, 0.08)]).paint("coralPink")
    m.loft([egg(0.36, 0.0), egg(0.3, 0.13), egg(0.1, 0.14)]).paint("lampPaper").use("flame")
    # Teeth like the ribs of a wreck, all round but at the back.
    for i in range(15):
        a = -2.35 + i * 4.7 / 14
        x, z = math.sin(a), math.cos(a)
        tall = 0.95 if i % 2 else 0.62
        foot = (x * 3.02, 0.3, 0.5 + z * 3.52)
        bar(m, foot, (x * 2.62, 0.35 + tall, 0.5 + z * 3.05), 0.3, "ivoryWarm", end=0.05)
    for s in (-1, 1):
        m.ball(0.72, 1).at(s * 1.55, -0.1, -3.05).paint("wreckHull")
        m.ball(0.44, 1).at(s * 1.5, 0.36, -2.72).paint("lantern").use("flame")
        m.box(0.14, 0.42, 0.14).at(s * 1.45, 0.62, -2.36).paint("eye")
        # A lid that is all kindness.
        m.loft([ring(-3.1, 0.6, 0.42, 7, low=0.05, lift=0.9), ring(-2.5, 0.5, 0.26, 7, low=0.05, lift=0.96)]).at(s * 1.52, 0, 0).paint("wreckHullTop")
        m.loft([[(s * 2.9, -0.2, -0.6), (s * 2.9, 0.1, -0.6), (s * 2.7, 0, -1.8)], [(s * 4.4, -0.3, -1.5), (s * 4.4, -0.15, -1.5), (s * 4.0, -0.2, -2.7)]]).paint("wreckHullTop")
    for x, z, size in ((-2.6, -2.2, 0.4), (2.7, -1.9, 0.34), (-3.1, 1.8, 0.3), (0.3, -3.5, 0.4)):
        m.ball(size, 1).scale(1.5, 0.6, 1.2).at(x, 0.15, z).paint("weedDark").use("leaves")


@piece("nobody-stalk")
def nobody_stalk(m, v):
    """The feeler that the ship grows on, from between its eyes to the keel, a metre and a half up."""
    ringed = lambda y, z, r: [(math.sin(a) * r, y, z + math.cos(a) * r) for a in (i / 7 * math.tau for i in range(7))]
    m.loft([ringed(-0.6, -3.1, 0.34), ringed(0.5, -3.2, 0.28), ringed(1.2, -2.7, 0.24), ringed(1.6, -1.9, 0.3)]).paint("wreckHull")


# --- The Bailiff --------------------------------------------------------------------------


def chest(z, half, top, foot, brow=0.5):
    """An outline of it: a box with its corners cut, `half` wide each way."""
    cut = brow
    return [(-half, foot, z), (-half, top - cut, z), (-half + cut, top, z), (half - cut, top, z), (half, top - cut, z), (half, foot, z)]


@piece("bailiff-body")
def bailiff_body(m, v):
    """A strongbox with a tail. Iron all over, brass at the corners, and a face that has heard it all."""
    m.loft([chest(-3.0, 1.0, 0.75, -0.8, 0.3), chest(-2.2, 2.3, 1.15, -1.1), chest(-0.6, 3.05, 1.4, -1.2), chest(1.4, 3.1, 1.35, -1.2), chest(2.3, 2.8, 0.7, -1.2, 0.35)]).paint("clothNavy")
    for z, half, top in ((-1.9, 2.5, 1.26), (0.1, 3.12, 1.44), (1.75, 3.06, 1.2)):
        m.loft([chest(z - 0.17, half, top, -1.1), chest(z + 0.17, half + 0.03, top + 0.02, -1.1)]).paint("brass")
        for i in range(5):
            m.box(0.17, 0.1, 0.17).at((i - 2) * half * 0.38, top + 0.01, z).paint("sunGold")
    for x in (-1.55, 1.55):
        m.box(0.24, 0.07, 3.6).at(x, 1.36, -0.2).paint("clothGrey")
    # What it has written so far, in a ledger that is chained to it.
    m.box(1.1, 0.16, 0.8).turn(8).at(-0.1, 1.42, -0.9).paint("feltRed")
    m.box(1.0, 0.18, 0.72).turn(8).at(-0.08, 1.43, -0.86).paint("ivoryLight")
    # A tail like a big key's bit.
    m.box(0.5, 0.5, 1.2).at(0, -0.1, -3.6).paint("clothNavy")
    for s in (-1, 1):
        m.loft([[(0, 0.05, -3.7), (0, 0.4, -3.7), (0, 0.2, -4.2)], [(s * 1.8, 0.1, -4.4), (s * 1.8, 0.3, -4.4), (s * 1.5, 0.2, -5.1)]]).paint("clothNavy")
        m.loft([[(s * 1.7, 0.08, -4.32), (s * 1.7, 0.34, -4.32), (s * 1.6, 0.2, -4.5)], [(s * 1.95, 0.08, -4.5), (s * 1.95, 0.34, -4.5), (s * 1.6, 0.2, -5.2)]]).paint("brass")


@piece("bailiff-lid")
def bailiff_lid(m, v):
    """Its upper jaw, about the hinge behind its eyes: a lid with a lock that has lost its key."""
    m.loft([chest(0.0, 2.75, 0.55, -0.35, 0.35), chest(1.1, 2.6, 0.5, -0.35, 0.35), chest(1.7, 2.2, 0.12, -0.35, 0.2)]).paint("clothGrey")
    m.loft([chest(1.5, 2.36, 0.3, -0.4, 0.2), chest(1.78, 2.24, 0.14, -0.4, 0.14)]).paint("brass")
    for i in range(8):
        x = -1.9 + i * 3.8 / 7
        m.box(0.3, 0.4, 0.16).at(x, -0.72, 1.56).paint("sunGold")
    m.box(0.66, 0.5, 0.24).at(0, -0.22, 1.76).paint("brass")
    m.cylinder(0.11, 0.06, 8).tilt(x=90).at(0, 0.08, 1.98).paint("eye")
    m.box(0.09, 0.2, 0.05).at(0, -0.14, 1.99).paint("eye")
    for s in (-1, 1):
        # Half-moon spectacles, over eyes that look past them.
        m.ball(0.42, 2).at(s * 1.25, 0.32, 0.72).paint("sparkWhite").use("flame")
        m.box(0.2, 0.16, 0.14).at(s * 1.2, 0.86, 1.0).paint("eye")
        m.lathe([(0.5, 0), (0.54, 0.05), (0.5, 0.1)], 10).tilt(x=52).at(s * 1.25, 0.46, 1.02).paint("sunGold")
        m.loft([[(s * 0.75, 1.02, 0.5), (s * 0.75, 1.2, 0.5), (s * 0.75, 1.02, 0.8)], [(s * 1.75, 1.22, 0.42), (s * 1.75, 1.42, 0.42), (s * 1.75, 1.22, 0.74)]]).paint("hairGrey")
        # A moustache, combed.
        m.loft([[(s * 0.12, -0.3, 1.95), (s * 0.12, -0.06, 1.95), (s * 0.12, -0.18, 2.12)], [(s * 1.0, -0.42, 2.02), (s * 1.0, -0.1, 2.02), (s * 1.0, -0.26, 2.26)], [(s * 1.8, -0.02, 1.96), (s * 1.8, 0.1, 1.96), (s * 1.8, 0.02, 2.06)]]).paint("hairGrey")


@piece("bailiff-fin")
def bailiff_fin(m, v):
    """One of its side fins, about where it joins on the right: a hand that is always held open."""
    flat = lambda x, z, d, y: [(x, y, z), (x, y + 0.16, z - d * 0.5), (x, y, z - d)]
    m.loft([flat(-0.1, 0.6, 1.2, 0), flat(0.7, 0.7, 1.5, 0.05), flat(1.3, 0.3, 1.1, 0.08)]).paint("clothNavy")
    for i in range(4):
        z = 0.45 - i * 0.4
        bar(m, (0.9, 0.12, z), (1.75 - abs(i - 1.2) * 0.12, 0.1, z - 0.1), 0.24, "brass" if i == 0 else "clothNavy", end=0.12)


@piece("bailiff-rope", 2)
def bailiff_rope(m, v):
    """A post with one of the ropes that hold the town, which runs off at +z: hanging, and hauled tight."""
    m.cylinder(0.17, 0.95, 8, top=0.15).paint("post")
    m.box(0.72, 0.13, 0.13).at(0, 0.66, 0).paint("plankDark")
    m.cylinder(0.21, 0.08, 8).at(0, 0.93, 0).paint("brass")
    turns = 4 if v else 2
    for i in range(turns):
        m.lathe([(0.2, 0), (0.27, 0.05), (0.2, 0.1)], 9).at(0, 0.24 + i * 0.1, 0).paint("rope")
    if v:
        bar(m, (0.1, 0.5, 0.1), (0.1, 0.42, 1.7), 0.1, "rope")
        m.box(0.24, 0.3, 0.03).at(0.1, 0.14, 0.95).paint("canvasRed")
    else:
        bar(m, (0.1, 0.4, 0.1), (0.1, 0.05, 0.7), 0.1, "rope")
        bar(m, (0.1, 0.05, 0.7), (0.1, 0.02, 1.7), 0.1, "rope")
        m.lathe([(0.2, 0), (0.42, 0.04), (0.42, 0.1), (0.2, 0.12)], 10).at(-0.6, 0, 0.25).paint("rope")


# --- The House That Left ------------------------------------------------------------------


@piece("house-left")
def house_left(m, v):
    """A drowned cottage on its own floor, which it has taken along. The joint is under the middle of that."""
    m.box(3.3, 0.22, 5.0).paint("fenDeck")
    for z in (-2.3, -1.15, 0, 1.15, 2.3):
        m.box(3.4, 0.1, 0.2).at(0, -0.08, z).paint("fenRoot")
    m.box(2.9, 1.75, 4.5).at(0, 0.2, 0).paint("wall")
    for s in (-1, 1):
        for z in (-2.2, -0.85, 0.85, 2.2):
            m.box(0.16, 1.8, 0.16).at(s * 1.42, 0.2, z).paint("bogWood")
        m.box(0.14, 0.14, 4.5).at(s * 1.45, 0.36, 0).paint("bogWood")
        for z in (1.7, 0, -1.7):
            # A dark window, for the lit one to stand before.
            m.box(0.08, 0.86, 0.8).at(s * 1.46, 0.72, z).paint("bogWood")
            m.box(0.06, 0.66, 0.6).at(s * 1.5, 0.82, z).paint("window")
            m.box(0.24, 0.08, 0.9).at(s * 1.52, 0.66, z).paint("fenRootTop")
    # Thatch, thick and green, down over its ears.
    gable = lambda z, k=1.0: [(-2.0 * k, 1.7, z), (0, 3.35, z), (2.0 * k, 1.7, z), (0, 2.75, z)]
    m.loft([gable(-2.65), gable(2.65)]).paint("thatch")
    m.loft([[(-0.32, 3.12, -2.7), (0, 3.52, -2.7), (0.32, 3.12, -2.7)], [(-0.32, 3.12, 2.7), (0, 3.52, 2.7), (0.32, 3.12, 2.7)]]).paint("thatchWet")
    for x, z, s in ((-1.1, 1.4, 0.5), (1.2, -1.2, 0.6), (0.9, 1.9, 0.4), (-1.3, -1.7, 0.45)):
        m.ball(s, 1).scale(1.3, 0.4, 1.2).at(x, 2.45 - abs(x) * 0.12 + 0.08, z).paint("fenMossSun" if s > 0.45 else "fenMoss").use("leaves")
    m.box(0.56, 1.5, 0.56).at(0.65, 2.3, -1.3).paint("kilnBrick")
    m.box(0.7, 0.14, 0.7).at(0.65, 3.75, -1.3).paint("ashDark")
    # The front: a door with a lamp by it, and a doormat.
    for z in (2.25, -2.25):
        m.loft([[(-1.45, 1.9, z - 0.06), (1.45, 1.9, z - 0.06), (0, 3.05, z - 0.06)], [(-1.45, 1.9, z + 0.06), (1.45, 1.9, z + 0.06), (0, 3.05, z + 0.06)]]).paint("wall")
    m.box(0.9, 1.45, 0.1).at(0, 0.22, 2.27).paint("feltBlue")
    m.box(0.12, 0.12, 0.08).at(0.28, 0.86, 2.36).paint("brass")
    m.box(0.9, 0.05, 0.4).at(0, 0.2, 2.62).paint("rope")
    m.ball(0.15, 1).at(-0.75, 1.3, 2.42).paint("lantern").use("flame")


@piece("house-window")
def house_window(m, v):
    """A window with somebody behind it, looking out at +x."""
    m.box(0.07, 0.7, 0.64).at(0.0, 0, 0).paint("windowLit").use("flame")
    m.box(0.1, 0.72, 0.07).at(0.01, 0, 0).paint("bogWood")
    m.box(0.1, 0.07, 0.66).at(0.01, 0.34, 0).paint("bogWood")
    # Its shutters, thrown open.
    for s in (-1, 1):
        m.box(0.06, 0.74, 0.3).turn(s * 24).at(0.05, -0.02, s * 0.5).paint("feltBlue")
    m.ball(0.17, 1).at(0.02, 0.08, 0.14).paint("bogWood")


@piece("house-leg", 2)
def house_leg(m, v):
    """One of its legs, about the hip: out at +x to a high knee, and down into the water. The second is a shin longer."""
    m.ball(0.34, 1).paint("fenRoot")
    bar(m, (0, 0, 0), (1.15, 0.75, 0), 0.42, "fenRoot", end=0.32)
    m.ball(0.3, 1).at(1.15, 0.5, 0).paint("fenRootTop")
    # A slipper would be too much. A sock is not.
    bar(m, (1.15, 0.75, 0), (1.6, -1.5 - v * 0.2, 0), 0.32, "fenRoot", end=0.2)
    bar(m, (1.36, -0.3, 0), (1.46, -0.8, 0), 0.38, "canvasRed", end=0.36)
    m.ball(0.2, 1).scale(1.3, 0.5, 1.3).at(1.12, 0.98, 0).paint("fenMossSun").use("leaves")


@piece("house-under")
def house_under(m, v):
    """What has slept under it: a mossy back that fits the floor exactly, and two eyes in front."""
    rows = ((-2.7, 0.5, 0.1), (-1.8, 1.5, 0.3), (0, 1.9, 0.35), (1.7, 1.55, 0.3), (2.9, 0.9, 0.2), (3.35, 0.4, 0.1))
    m.loft([ring(z, w, t, 12, low=0.75, lift=-0.25) for z, w, t in rows]).paint("fenRoot")
    for s in (-1, 1):
        m.ball(0.27, 1).at(s * 0.52, -0.28, 2.98).paint("spiritPale").use("flame")
        m.box(0.12, 0.12, 0.08).at(s * 0.55, -0.06, 3.22).paint("eye")
        m.box(0.6, 0.14, 0.4).at(s * 0.54, 0.16, 2.95).paint("fenRootTop")


# --- Slowburn -----------------------------------------------------------------------------


def coal(m, rows, hot, sides=8, lift=0.0):
    """A length of it. Cold it is a crust with cracks of light, hot it is all light with some crust left on."""
    m.loft([ring(z, w * 0.94, h * 0.94, sides, lift=lift) for z, w, h in rows]).paint("emberGold" if hot else "mothCinder").use("flame")
    for i, ((az, aw, ah), (bz, bw, bh)) in enumerate(zip(rows, rows[1:])):
        long = bz - az
        if hot:
            # Only scabs of it, along the back.
            z = az + long * 0.5
            w, h = (aw + bw) / 2, (ah + bh) / 2
            m.box(w * 0.7, 0.1, abs(long) * 0.5).turn(i * 23).at((i % 3 - 1) * w * 0.4, lift + h * 0.86, z).paint("blackSandLight")
            continue
        a, b = az + long * 0.13, bz - long * 0.13
        m.loft([ring(a, aw * 1.03, ah * 1.05, sides, lift=lift), ring(b, bw * 1.03, bh * 1.05, sides, lift=lift)]).paint("blackSand" if i % 2 else "blackSandLight")


@piece("slow-head", 2)
def slow_head(m, v):
    """A blunt, patient face. Its joint is at the neck. The second has shed its crust and opened its eyes."""
    rows = ((-0.5, 0.86, 0.72), (0.3, 0.98, 0.8), (1.0, 0.95, 0.72), (1.6, 0.72, 0.52), (1.95, 0.42, 0.3))
    coal(m, rows, v == 1)
    for s in (-1, 1):
        m.ball(0.25, 1).at(s * 0.6, 0.28, 1.25).paint("emberWhite" if v else "blackSandDark").use("flame" if v else "solid")
        if v:
            m.box(0.12, 0.16, 0.1).at(s * 0.66, 0.44, 1.46).paint("eye")
        m.box(0.5, 0.13, 0.36).tilt(z=s * -12).at(s * 0.6, 0.66 if v else 0.5, 1.24).paint("blackSandDark")
        bar(m, (s * 0.75, 0.35, 0.5), (s * 1.35, 0.7, -0.3), 0.24, "blackSandDark", end=0.05)
        bar(m, (s * 0.2, -0.05, 1.9), (s * 0.85, 0.0, 1.55), 0.1, "emberGold", "flame")


@piece("slow-length", 2)
def slow_length(m, v):
    """A length of 1.3 m, its joint in front, with a row of spines like a poker's end."""
    coal(m, ((-1.35, 0.8, 0.66), (-0.9, 0.88, 0.74), (-0.45, 0.88, 0.74), (0.05, 0.84, 0.7)), v == 1)
    for z in (-1.1, -0.65, -0.2):
        bar(m, (0, 0.6, z + 0.1), (0, 1.12, z - 0.22), 0.26, "emberWhite" if v else "ashDark", "flame" if v else "solid", end=0.04)


@piece("slow-tail", 2)
def slow_tail(m, v):
    """It thins to a flame, which is never quite out."""
    coal(m, ((-1.8, 0.2, 0.18), (-1.2, 0.46, 0.4), (-0.6, 0.66, 0.56), (0.05, 0.78, 0.64)), v == 1)
    for k, tall in ((-1, 0.7), (0, 1.05), (1, 0.7)):
        bar(m, (k * 0.1, 0.0, -1.7), (k * 0.45, tall * 0.4, -1.75 - tall), 0.24, "emberGold" if k else "emberWhite", "flame", end=0.03)


# --- The Long Drink -----------------------------------------------------------------------


@piece("drink-head")
def drink_head(m, v):
    """Broad, flat and blissful, chin in the river, both eyes shut. Its joint is at the neck, its nose at +z."""
    rows = ((-0.5, 0.62, 0.55), (0.3, 0.8, 0.62), (1.1, 1.16, 0.66), (1.9, 1.2, 0.56), (2.6, 0.9, 0.4), (3.0, 0.5, 0.24))
    m.loft([ring(z, w, h, 10) for z, w, h in rows]).paint("steamGreen")
    m.loft([ring(z, w * 1.02, 0.12, 10, low=h * 0.9, lift=-0.08) for z, w, h in rows[1:]]).paint("steamVein")
    for i, z in enumerate((0.1, 0.8, 1.5)):
        m.loft([ring(z - 0.12, 0.5 + i * 0.06, 0.08, 6, lift=0.58), ring(z + 0.12, 0.3, 0.06, 6, lift=0.6)]).paint("steamLime")
    for s in (-1, 1):
        m.ball(0.3, 1).at(s * 0.78, 0.18, 1.5).paint("steamBright")
        # Shut, with long lashes.
        m.box(0.5, 0.07, 0.09).turn(s * 24).at(s * 0.88, 0.5, 1.72).paint("eye")
        for k in range(3):
            m.box(0.05, 0.05, 0.2).turn(s * 24).at(s * (0.72 + k * 0.17), 0.46, 1.86 - k * 0.06).paint("eye")
        m.box(0.12, 0.07, 0.12).at(s * 0.2, 0.32, 2.72).paint("steamDark")
        m.ball(0.2, 1).scale(1.2, 0.4, 1).at(s * 0.95, 0.14, 2.05).paint("lampRose")
    # A leaf that came down with it.
    m.loft([[(-0.1, 0.72, 0.5), (0.1, 0.72, 0.5), (0, 0.76, 0.5)], [(0.5, 0.8, 0.0), (0.9, 0.78, 0.1), (0.7, 0.84, 0.05)], [(1.1, 0.7, -0.6)] * 3]).paint("hallLeafLight").use("leaves")


@piece("drink-length", 3)
def drink_length(m, v):
    """A length of 1.5 m, its joint in front. The third is grown over: that end has not been down for a while."""
    m.loft([ring(z, 0.62, 0.56, 10) for z in (0.12, -0.7, -1.55)]).paint("steamGreen" if v != 1 else "steamBright")
    m.loft([ring(z, 0.6, 0.06, 10, low=0.5, lift=-0.1) for z in (0.1, -1.53)]).paint("steamVein")
    if v == 1:
        m.loft([[(-0.34, 0.5, -0.2), (0, 0.62, 0.02), (0.34, 0.5, -0.2), (0, 0.52, -0.24)], [(-0.4, 0.48, -0.75), (0, 0.63, -0.75), (0.4, 0.48, -0.75), (0, 0.5, -0.78)], [(-0.3, 0.5, -1.25), (0, 0.62, -1.45), (0.3, 0.5, -1.25), (0, 0.52, -1.2)]]).paint("steamLime")
    else:
        for s in (-1, 1):
            m.ball(0.2, 1).scale(1.2, 0.5, 1.6).at(s * 0.32, 0.36, -0.75).paint("steamDark")
    if v == 2:
        for i, (x, z, s) in enumerate(((0.1, -0.3, 0.42), (-0.35, -0.9, 0.36), (0.3, -1.25, 0.38))):
            m.ball(s, 1).scale(1.3, 0.55, 1.2).at(x, 0.42, z).paint("hallMoss" if i % 2 else "hallLeaf").use("leaves")
        bar(m, (0.5, 0.2, -0.5), (0.72, -0.6, -0.5), 0.07, "steamBright", "leaves")
        m.box(0.24, 0.1, 0.24).turn(45).at(0.1, 0.78, -0.35).paint("steamBloom")


# --- The Walking Light --------------------------------------------------------------------


@piece("walk-light")
def walk_light(m, v):
    """
    Flat, for it is seen through ice: a long gown of a fish that holds a candle before
    it. Its nose is at +z, and it lies at y = 0.
    """
    def flat(points, y, colour, slot="flame"):
        m.loft([[(x, y, z) for x, z in points], [(x, y + 0.02, z) for x, z in points]]).paint(colour).use(slot)

    both = lambda half: half + [(-x, z) for x, z in reversed(half)]
    # Its veils, its body, and its light, each over the last.
    flat(both([(0.0, 1.05), (0.5, 0.7), (1.55, -0.1), (1.9, -1.0), (1.1, -0.75), (0.95, -1.9), (0.45, -1.5), (0.3, -3.1)]), 0.0, "iceBlue")
    flat(both([(0.0, 1.1), (0.42, 0.72), (0.95, 0.0), (0.7, -0.6), (0.35, -1.3), (0.12, -2.4)]), 0.03, "lampSky")
    flat(both([(0.0, 1.2), (0.3, 0.9), (0.42, 0.4), (0.3, -0.3), (0.1, -1.2)]), 0.06, "lampPaper")
    for s in (-1, 1):
        flat([(s * 0.12, 0.86), (s * 0.2, 0.86), (s * 0.2, 0.76), (s * 0.12, 0.76)], 0.09, "nightIce", "solid")
        # Small hands, one of them round the candle.
        flat([(s * 0.3, 0.75), (s * 0.42, 0.7), (s * 0.2, 1.42), (s * 0.08, 1.42)], 0.09, "lampSky")
    flat([(-0.1, 1.35), (0.1, 1.35), (0.1, 1.75), (-0.1, 1.75)], 0.1, "ivoryLight")
    flat([(-0.17, 1.8), (0, 1.68), (0.17, 1.8), (0.13, 2.02), (0, 2.3), (-0.13, 2.02)], 0.12, "emberGold")
    flat([(-0.08, 1.84), (0.08, 1.84), (0.05, 2.0), (0, 2.12), (-0.05, 2.0)], 0.14, "sparkWhite")


# --- What is given to whoever has met them often ------------------------------------------


@model("bobber-all-hands", "bobbers", variants=2, sits="water")
def all_hands(m, v):
    """A ship's boat with a painted man in it. At a bite he has his arm up."""
    hull = lambda z, w, y: [(-w, y, z), (w, y, z), (w * 0.6, -0.1, z), (-w * 0.6, -0.1, z)]
    m.loft([hull(-0.24, 0.1, 0.1), hull(-0.08, 0.17, 0.07), hull(0.1, 0.16, 0.07), hull(0.28, 0.02, 0.13)]).paint("wreckHullTop")
    m.box(0.11, 0.17, 0.09).at(0, 0.05, -0.04).paint("clothNavy")
    m.ball(0.065, 1).at(0, 0.21, -0.04).paint("skinLight")
    m.box(0.16, 0.03, 0.16).at(0, 0.32, -0.04).paint("clothMustard")
    m.box(0.09, 0.05, 0.09).at(0, 0.34, -0.04).paint("clothMustard")
    top = (0.16, 0.36, 0.0) if v else (0.15, 0.1, 0.03)
    bar(m, (0.05, 0.19, -0.03), top, 0.045, "clothNavy")
    m.ball(0.045, 1).at(-0.12, 0.13, 0.12).paint("lantern").use("flame")


@model("bobber-paid-in-full", "bobbers", variants=2, sits="water")
def paid_in_full(m, v):
    """An empty tin with its lid up, and a receipt that stands out of it at a bite."""
    m.cylinder(0.15, 0.25, 10).at(0, -0.09, 0).paint("fishSilver")
    m.cylinder(0.156, 0.13, 10).at(0, -0.03, 0).paint("feltRed")
    m.box(0.1, 0.07, 0.02).at(0, 0.0, 0.15).paint("sunGold")
    m.cylinder(0.15, 0.02, 10).tilt(x=-62).at(0, 0.17, -0.14).paint("ivoryCool")
    m.box(0.17, 0.12 if not v else 0.26, 0.02).tilt(x=8).at(0, 0.13, 0.02).paint("ivoryLight")
    m.box(0.06, 0.05, 0.025).tilt(x=8).at(0.03, 0.17 if not v else 0.28, 0.035).paint("feltRed")


@model("bobber-night-knocker", "bobbers", variants=2, sits="water")
def night_knocker(m, v):
    """A very small front door on a float. At a bite it stands open, and there is light."""
    m.box(0.34, 0.09, 0.26).at(0, -0.06, 0).paint("fenRoot")
    m.box(0.3, 0.42, 0.05).at(0, 0.03, -0.04).paint("bogWood")
    m.box(0.21, 0.33, 0.055).at(0, 0.05, -0.035).paint("windowLit").use("flame")
    with m.group() as door:
        m.box(0.2, 0.33, 0.03).at(0.1, 0, 0).paint("feltBlue")
        m.lathe([(0.03, 0), (0.05, 0.01), (0.03, 0.02)], 8).tilt(x=90).at(0.1, 0.19, 0.02).paint("sunGold")
    door.turn(0 if not v else -72).at(-0.1, 0.05, 0.01)
    m.loft([[(-0.2, 0.44, -0.12), (0.2, 0.44, -0.12), (0.2, 0.44, 0.07), (-0.2, 0.44, 0.07)], [(-0.03, 0.56, -0.05), (0.03, 0.56, -0.05), (0.03, 0.56, 0.0), (-0.03, 0.56, 0.0)]]).paint("thatch")


@model("bobber-slow-coal", "bobbers", variants=2, sits="water")
def slow_coal(m, v):
    """A coal in a small iron basket. A bite blows on it."""
    m.lathe([(0.1, -0.1), (0.2, 0.0), (0.21, 0.06), (0.17, 0.02)], 9).paint("blackSandDark")
    m.ball(0.15, 1).at(0, -0.03, 0).paint("mothCinder" if not v else "emberWhite").use("flame")
    for i in range(4):
        a = i * math.tau / 4 + 0.4
        m.box(0.12, 0.06, 0.09).turn(i * 77).at(math.sin(a) * 0.08, 0.17 - i * 0.03, math.cos(a) * 0.08).paint("blackSandLight")
    for i in range(3):
        a = i * math.tau / 3
        bar(m, (math.sin(a) * 0.19, 0.04, math.cos(a) * 0.19), (0, 0.42, 0), 0.03, "clothGrey")
    if v:
        bar(m, (0, 0.18, 0), (0.05, 0.4, 0), 0.1, "emberGold", "flame", end=0.02)


@model("bobber-one-for-the-road", "bobbers", variants=2, sits="water")
def one_for_the_road(m, v):
    """A green bottle, corked. At a bite the cork is off."""
    with m.group() as bottle:
        m.lathe([(0.12, 0), (0.15, 0.04), (0.15, 0.2), (0.06, 0.3), (0.055, 0.42), (0.07, 0.44)], 9).paint("steamBright")
        m.lathe([(0.153, 0.06), (0.156, 0.08), (0.156, 0.17), (0.153, 0.18)], 9).paint("ivoryLight")
        m.box(0.08, 0.05, 0.02).at(0, 0.09, 0.15).paint("jugLip")
        m.cylinder(0.045, 0.08, 7).at(0, 0.42 if not v else 0.62, 0).paint("crate")
        if v:
            m.ball(0.05, 1).at(0.02, 0.46, 0).paint("steamVein").use("flame")
    bottle.tilt(z=14 if not v else -10).at(0, -0.12, 0)


@model("bobber-still-up", "bobbers", variants=2, sits="water")
def still_up(m, v):
    """A candle in a saucer with a handle, and a cap on it for later."""
    m.lathe([(0.1, -0.05), (0.21, 0.0), (0.22, 0.04), (0.14, 0.02)], 10).paint("iceBlue")
    m.lathe([(0.05, 0), (0.075, 0.02), (0.05, 0.04)], 8).at(0.26, -0.01, 0).paint("iceBlue")
    m.cylinder(0.06, 0.2, 8).at(0, 0.01, 0).paint("ivoryLight")
    tall = 0.13 if not v else 0.24
    m.lathe([(0.02, 0), (0.05, 0.04), (0.03, tall * 0.7), (0.0, tall)], 7).at(0, 0.21, 0).paint("emberGold").use("flame")
    m.lathe([(0.01, 0.01), (0.022, 0.04), (0.0, tall * 0.55)], 6).at(0, 0.215, 0.03).paint("sparkWhite").use("flame")


@model("decor-very-large-bottle", "aquarium")
def very_large_bottle(m, v):
    """The ship, in a bottle on a stand. One wonders who is looking at whom."""
    for x in (-0.42, 0.42):
        m.box(0.12, 0.22, 0.62).at(x, 0, 0).paint("bogWood")
    with m.group() as ship:
        hull = lambda x, w, y: [(x, y, -w), (x, y, w), (x, 0.0, w * 0.6), (x, 0.0, -w * 0.6)]
        m.loft([hull(-0.34, 0.11, 0.2), hull(0, 0.17, 0.15), hull(0.3, 0.1, 0.17), hull(0.42, 0.01, 0.21)]).paint("wreckHull")
        bar(m, (0, 0.15, 0), (0, 0.6, 0), 0.04, "wreckHullTop")
        m.loft([[(0.03, 0.54, -0.2), (0.03, 0.54, 0.2), (0.05, 0.54, 0.2), (0.05, 0.54, -0.2)], [(0.08, 0.26, -0.17), (0.08, 0.26, 0.17), (0.1, 0.26, 0.17), (0.1, 0.26, -0.17)]]).paint("canvas")
        m.ball(0.05, 1).at(0, 0.58, 0).paint("lantern").use("flame")
    ship.at(-0.05, 0.36, 0)
    m.box(1.0, 0.06, 0.4).at(-0.05, 0.31, 0).paint("poolDeep")
    # The bottle is only its ribs of light: glass would hide what is in it.
    for z in (-0.36, 0.36):
        bar(m, (-0.62, 0.3, z), (0.5, 0.3, z), 0.04, "glassPale")
        bar(m, (0.5, 0.3, z), (0.82, 0.52, z * 0.35), 0.04, "glassPale")
    for x in (-0.62, 0.5):
        for i in range(8):
            a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
            bar(m, (x, 0.62 + math.cos(a) * 0.4, math.sin(a) * 0.4), (x, 0.62 + math.cos(b) * 0.4, math.sin(b) * 0.4), 0.04, "glassPale")
    bar(m, (-0.62, 1.02, 0), (0.5, 1.02, 0), 0.04, "glassWhite")
    bar(m, (0.5, 1.02, 0), (0.82, 0.74, 0), 0.04, "glassWhite")
    m.box(0.2, 0.24, 0.24).at(0.9, 0.51, 0).paint("crate")


@model("decor-second-notice", "aquarium")
def second_notice(m, v):
    """A strongbox with a look about it, its lid a hand open, and a bill nailed to the front."""
    m.box(1.1, 0.5, 0.72).at(0, 0, 0).paint("clothNavy")
    for x in (-0.4, 0.4):
        m.box(0.12, 0.52, 0.76).at(x, 0, 0).paint("brass")
    with m.group() as lid:
        m.loft([[(-0.56, 0, -0.02), (0.56, 0, -0.02), (0.56, 0.2, -0.02), (-0.56, 0.2, -0.02)], [(-0.56, 0, 0.74), (0.56, 0, 0.74), (0.56, 0.16, 0.74), (-0.56, 0.16, 0.74)]]).paint("clothGrey")
        for i in range(7):
            m.box(0.09, 0.11, 0.05).at(-0.42 + i * 0.14, -0.1, 0.7).paint("sunGold")
        for s in (-1, 1):
            m.ball(0.1, 1).at(s * 0.24, 0.13, 0.5).paint("sparkWhite").use("flame")
            m.box(0.05, 0.05, 0.05).at(s * 0.24, 0.24, 0.6).paint("eye")
            m.box(0.24, 0.06, 0.1).turn(s * 12).at(s * 0.24, 0.31, 0.5).paint("hairGrey")
    lid.tilt(x=-16).at(0, 0.54, -0.36)
    m.box(0.36, 0.3, 0.02).at(0.02, 0.12, 0.37).paint("ivoryLight")
    m.box(0.24, 0.05, 0.02).at(0.02, 0.33, 0.38).paint("feltRed")


@model("decor-house-with-knees", "aquarium")
def house_with_knees(m, v):
    """A cottage the size of a hatbox, getting up."""
    m.box(0.7, 0.07, 0.95).at(0, 0.48, 0).paint("fenDeck")
    m.box(0.58, 0.36, 0.84).at(0, 0.54, 0).paint("wall")
    m.loft([[(-0.42, 0.88, -0.52), (0, 1.24, -0.52), (0.42, 0.88, -0.52)], [(-0.42, 0.88, 0.52), (0, 1.24, 0.52), (0.42, 0.88, 0.52)]]).paint("thatch")
    m.box(0.12, 0.3, 0.12).at(0.14, 1.06, -0.26).paint("kilnBrick")
    m.box(0.18, 0.28, 0.03).at(0, 0.55, 0.43).paint("feltBlue")
    for s in (-1, 1):
        for i, z in enumerate((0.3, 0, -0.3)):
            lit = (i + (s > 0)) % 2 == 0
            m.box(0.03, 0.16, 0.15).at(s * 0.3, 0.64, z).paint("windowLit" if lit else "window").use("flame" if lit else "solid")
            bar(m, (s * 0.3, 0.48, z), (s * 0.55, 0.62, z * 1.2), 0.1, "fenRoot", end=0.08)
            bar(m, (s * 0.55, 0.62, z * 1.2), (s * 0.66, 0.0, z * 1.35), 0.08, "fenRoot", end=0.05)


@model("decor-down-in-one", "aquarium")
def down_in_one(m, v):
    """It lies round and round a jug, with a mouthful on its way."""
    m.lathe([(0.2, 0), (0.34, 0.12), (0.36, 0.45), (0.2, 0.72), (0.24, 0.86), (0.2, 0.84)], 10).paint("jugLip")
    m.lathe([(0.18, 0.8), (0.17, 0.82), (0.0, 0.82)], 10).paint("riverTeaLight")
    last = None
    for i in range(23):
        a = i * 0.62
        r = 0.42 + (0.05 if i < 20 else 0.02)
        spot = (math.sin(a) * r, 0.07 + i * 0.036, math.cos(a) * r)
        if last:
            fat = 0.27 if i in (10, 11) else 0.21 if i in (9, 12) else 0.15
            bar(m, last, spot, fat, "steamLime" if i in (9, 10, 11, 12) else "steamGreen" if i % 2 else "steamBright", end=fat)
        last = spot
    x, y, z = last
    m.box(0.24, 0.13, 0.3).turn(200).at(x * 0.72, y + 0.02, z * 0.72).paint("steamGreen")
    for s in (-1, 1):
        m.box(0.07, 0.02, 0.03).at(x * 0.72 + s * 0.06, y + 0.15, z * 0.72 - 0.04).paint("eye")


@model("decor-candle-in-ice", "aquarium")
def candle_in_ice(m, v):
    """A block of the lake, and somebody's candle in it, which burns."""
    for a, b, tall in (((-0.38, -0.32), (0.38, -0.3), 0.95), ((-0.38, -0.32), (-0.34, 0.3), 0.8), ((0.38, -0.3), (0.36, 0.28), 1.1)):
        bar(m, (a[0], tall * 0.98, a[1]), (b[0], tall, b[1]), 0.07, "iceSheet")
    m.loft([[(-0.5, 0, -0.42), (0.5, 0, -0.4), (0.48, 0, 0.42), (-0.46, 0, 0.44)], [(-0.42, 0.24, -0.36), (0.42, 0.26, -0.34), (0.4, 0.2, 0.34), (-0.38, 0.18, 0.36)]]).paint("iceBlue")
    for x, z, tall in ((-0.38, -0.32, 0.95), (0.38, -0.3, 1.1), (-0.34, 0.3, 0.5), (0.36, 0.28, 0.42)):
        bar(m, (x, 0.1, z), (x * 0.96, tall, z * 0.96), 0.11, "iceSheet", end=0.07)
    m.lathe([(0.12, 0.2), (0.2, 0.24), (0.2, 0.28), (0.1, 0.26)], 9).paint("brass")
    m.cylinder(0.075, 0.34, 8).at(0, 0.25, 0).paint("ivoryLight")
    m.lathe([(0.03, 0), (0.075, 0.07), (0.05, 0.18), (0.0, 0.32)], 8).at(0, 0.59, 0).paint("emberGold").use("flame")


@model("back-poker", "character", sits="joint")
def back_poker(m, v):
    """A poker as long as an arm, its end still red."""
    bar(m, (0.3, 0.72, -0.17), (-0.26, -0.32, -0.17), 0.055, "blackSandLight")
    bar(m, (-0.26, -0.32, -0.17), (-0.34, -0.46, -0.17), 0.08, "emberGold", "flame", end=0.04)
    bar(m, (-0.2, -0.2, -0.17), (-0.34, -0.17, -0.17), 0.06, "mothCinder", "flame", end=0.04)
    m.ball(0.075, 1).at(0.32, 0.71, -0.17).paint("brass")
    m.lathe([(0.06, 0), (0.085, 0.02), (0.06, 0.04)], 8).tilt(z=-28).at(0.2, 0.52, -0.17).paint("brass")
    bar(m, (-0.2, 0.28, -0.09), (0.24, -0.02, -0.09), 0.07, "bootLeather").use("tint")


# --- The Unquiet Night ----------------------------------------------------------------------


#: Where a cap's hem sits, from the joint of a head.
HEAD = TOP - 0.12


def cushion(m, wide, tall, deep, colour, band=None):
    """A pillow with four pulled-out corners, its foot at y = 0."""
    def outline(k, y):
        out = []
        for i in range(20):
            a = i / 20 * math.tau
            x, z = math.sin(a), math.cos(a)
            square = max(abs(x), abs(z))
            pull = 1 + 0.12 * max(0.0, (1 / square - 1.2) / 0.21)
            out.append((x / square * wide / 2 * k * pull, y, z / square * deep / 2 * k * pull))
        return out

    m.loft([outline(0.7, 0.0), outline(0.98, tall * 0.4), outline(1.0, tall * 0.5), outline(0.94, tall * 0.68), outline(0.6, tall * 0.95), outline(0.2, tall)]).paint(colour)
    if band:
        m.loft([outline(1.03, tall * 0.42), outline(1.05, tall * 0.5), outline(1.02, tall * 0.56)]).paint(band)


@model("giants-pillow", "islet-coral-steps")
def giants_pillow(m, v):
    """
    Left on the top step by somebody very large, and never sent for. Moss has begun on
    one side. There is a dent in it of the size of a person.
    """
    with m.group() as pillow:
        cushion(m, 3.0, 1.0, 2.1, "moonWhite", "nightViolet")
        for x in (-0.95, 0.0, 0.95):
            m.box(0.12, 0.03, 1.5).at(x, 0.82 if x else 0.95, 0).paint("snowLilac")
        m.ball(0.42, 1).scale(1.8, 0.16, 1).at(0.1, 0.95, 0.15).paint("snowViolet")
    pillow.turn(-14)
    for x, z, s in ((-1.4, -0.5, 0.36), (-1.2, -0.95, 0.3), (-1.55, 0.1, 0.24)):
        m.ball(s, 1).scale(1.3, 0.7, 1).at(x, 0.1, z).paint("mossBlue").use("leaves")
    # Embroidered in one corner: a moon that is asleep.
    m.lathe([(0.2, 0), (0.22, 0.02), (0.2, 0.04)], 10).at(0.98, 0.62, 0.72).paint("oddGold")


@model("night-cushion", "inside-night", variants=4)
def night_cushion(m, v):
    """A place to lie down at the edge of the pool, one of four."""
    cushion(m, 1.15, 0.34, 0.8, ("oddRose", "lampSky", "springPale", "oddGold")[v], "snowViolet")


@model("night-star", "inside-night", variants=3)
def night_star(m, v):
    """What one sleeps under, fallen on the floor: a star of paper with a light in it."""
    size = (0.34, 0.26, 0.2)[v]
    with m.group() as star:
        for i in range(5):
            a = i / 5 * math.tau
            bar(m, (0, 0, 0), (math.sin(a) * size, math.cos(a) * size, 0), size * 0.6, ("oddGold", "lampSky", "lampRose")[v], "flame", end=0.03)
    star.tilt(x=-24).turn(v * 40).at(0, size * 0.95, 0)


@model("night-bed", "inside-night")
def night_bed(m, v):
    """The foot of a bed whose head is out of sight: two posts like trees, and a quilt that is the hill between."""
    for x in (-3.4, 3.4):
        m.lathe([(0.5, 0), (0.42, 0.3), (0.3, 0.5), (0.3, 2.6), (0.46, 2.9), (0.36, 3.2), (0.0, 3.6)], 10).at(x, 0, 0).paint("nightIce")
        m.lathe([(0.47, 0.32), (0.5, 0.4), (0.44, 0.48)], 10).at(x, 0, 0).paint("oddGold")
    m.loft([[(-3.2, 0, -0.5), (3.2, 0, -0.5), (3.2, 0, 0.6), (-3.2, 0, 0.6)], [(-3.2, 1.5, -0.5), (3.2, 1.5, -0.5), (3.2, 1.3, 0.3), (-3.2, 1.3, 0.3)], [(-3.0, 1.9, -0.45), (3.0, 1.9, -0.45), (3.0, 1.85, 0.0), (-3.0, 1.85, 0.0)]]).paint("nightViolet")
    for i in range(6):
        x = -2.6 + i * 1.04
        m.box(0.72, 0.1, 0.12).tilt(x=-14).at(x, 0.5 + (i % 2) * 0.45, 0.5 - (i % 2) * 0.1).paint(("oddRose", "lampSky", "oddGold")[i % 3])


@model("hat-dozecap", "character", sits="joint")
def dozecap(m, v):
    """For a first watch slept through: a nightcap with a bob."""
    with m.group() as worn:
        cap(m, ((0.0, 0.3, 0.0), (0.1, 0.42, -0.06), (0.22, 0.4, -0.12)), 0.23)
    worn.at(0, HEAD, 0)


@model("hat-longcap", "character", sits="joint")
def longcap(m, v):
    """For a second: longer, and it comes down to the shoulder."""
    with m.group() as worn:
        cap(m, ((0.0, 0.32, 0.0), (0.14, 0.48, -0.06), (0.32, 0.42, -0.1), (0.4, 0.2, -0.1), (0.42, -0.02, -0.08)), 0.23)
    worn.at(0, HEAD, 0)


def cap(m, line, wide):
    """A soft cone over the head along a line, with a white hem and a bob at its end."""
    m.lathe([(wide + 0.035, 0.06), (wide + 0.055, 0.11), (wide + 0.03, 0.16)], 12).paint("paintWhite").use("trim")
    round_ = lambda p, r: [(p[0] + math.sin(a) * r, p[1], p[2] + math.cos(a) * r) for a in (i / 9 * math.tau for i in range(9))]
    rows = [round_((0, 0.13, 0), wide + 0.02)]
    for i, spot in enumerate(line):
        rows.append(round_(spot, wide * (0.72 - 0.6 * (i + 0.4) / len(line))))
    m.loft(rows).paint("clothNavy").use("tint")
    x, y, z = line[-1]
    m.ball(0.065, 1).at(x, y - 0.05, z).paint("paintWhite").use("trim")


@model("decor-somebodys-pillow", "aquarium")
def somebodys_pillow(m, v):
    """The pillow, for one's own hall. The dent is still in it."""
    cushion(m, 1.2, 0.42, 0.85, "moonWhite", "nightViolet")
    m.ball(0.22, 1).scale(1.7, 0.2, 1).at(0, 0.38, 0.03).paint("snowViolet")
    m.lathe([(0.09, 0), (0.1, 0.015), (0.09, 0.03)], 9).at(0.4, 0.28, 0.24).paint("oddGold")
    for i in range(3):
        m.box(0.13, 0.03, 0.05).turn(20).at(-0.1 + i * 0.12, 0.5 + i * 0.16, -0.05).paint("sparkWhite").use("flame")
        m.box(0.05, 0.03, 0.15).turn(20).at(-0.1 + i * 0.12, 0.53 + i * 0.16, -0.05).paint("sparkWhite").use("flame")
