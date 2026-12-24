"""
The kit of clutter (task 5.65.2): 60 small things, ten of them lamps, and
eight stalls. Each is made in the three dye colours, so a row in a list gives
it any of six colourings: its own red, `brine`, `mustard`, `navy`, `plum` or
`chalk` (apps/client/src/models/dyes.json). What is not dyed is wood, iron,
brass or white, and goes with all of them.

Things face +z. They are small, and there are many in a street: about a
hundred triangles each. Most stand on a table as well as on the ground.
"""

import math

from kit import model
from kit_growth import blade, limb, polar

GROUP = "kit-clutter"
WOOD, DARK = "wreckDeck", "wreckDeckDark"
MAIN, SHADE, TRIM = "dyeMain", "dyeShade", "dyeTrim"


def bit(name, variants=1, sits="ground", stands=None):
    """A small thing. `stands` is the box a person bumps into; without one it is stepped over."""

    def wrap(build):
        def made(m, v):
            build(m, v)
            if stands is None:
                m.stands()
            elif stands:
                m.stands(*stands)

        return model("bit-" + name, GROUP, variants=variants, sits=sits)(made)

    return wrap


def handle(m, x, y, z, r, thick=0.035, paint="iron", turn=0):
    """Half a ring that stands up over (x, y, z), or on its side with `turn` 90."""
    with m.group() as one:
        limb(m, [(r * math.cos(t), r * math.sin(t), 0, thick) for t in (0, math.pi / 3, 2 * math.pi / 3, math.pi)], paint, 3)
    return one.tilt(z=turn).at(x, y, z)


def glow(m, x, y, z, size=0.18, tall=None, lit=True):
    """The glass of a lamp, and where its light comes from."""
    tall = tall or size * 1.3
    m.box(size, tall, size).at(x, y, z).paint("lantern").use("lamp")
    if lit:
        m.light(x, y + tall / 2, z)


# --- To drink from and to cook in ---------------------------------------------------


@bit("teapot")
def teapot(m, v):
    m.lathe([(0.16, 0), (0.28, 0.14), (0.24, 0.3), (0.1, 0.36)], 8).paint(MAIN)
    m.lathe([(0.26, 0.15), (0.29, 0.18), (0.26, 0.21)], 8).paint(TRIM)
    m.ball(0.05).at(0, 0.35, 0).paint(TRIM)
    limb(m, [(0.22, 0.12, 0, 0.06), (0.38, 0.2, 0, 0.045), (0.46, 0.34, 0, 0.035)], MAIN, 4)
    handle(m, -0.24, 0.18, 0, 0.11, 0.03, SHADE, 90)


@bit("kettle")
def kettle(m, v):
    m.lathe([(0.24, 0), (0.28, 0.1), (0.2, 0.28), (0.1, 0.32)], 8).paint("iron")
    m.cylinder(0.1, 0.05, 6).at(0, 0.31, 0).paint(MAIN)
    limb(m, [(0.2, 0.12, 0, 0.05), (0.42, 0.3, 0, 0.03)], "iron", 4)
    handle(m, 0, 0.28, 0, 0.2, 0.03, MAIN)


@bit("mugs")
def mugs(m, v):
    """Three mugs, stacked by somebody who was called away."""
    for i, (x, y, z, c) in enumerate(((0, 0, 0, MAIN), (0.24, 0, 0.05, TRIM), (0.1, 0.2, 0.02, SHADE))):
        m.cylinder(0.1, 0.2, 7).at(x, y, z).paint(c)
        m.cylinder(0.075, 0.02, 6).at(x, y + 0.195, z).paint("wreckTar")
        m.box(0.03, 0.12, 0.08).at(x + 0.02 * i, y + 0.04, z + 0.12).paint(c)


@bit("bottles", 2)
def bottles(m, v):
    """Four in a row. The second row has a ship in one, with a smaller bottle on it."""
    for i in range(4 if v == 0 else 2):
        h = (0.3, 0.36, 0.26, 0.33)[i]
        m.lathe([(0.075, 0), (0.08, h * 0.6), (0.03, h * 0.78), (0.035, h)], 6).at(-0.3 + i * 0.2, 0, 0.03 * (i % 2)).paint((MAIN, "bronze", SHADE, TRIM)[i])
    if v:
        m.lathe([(0.0, 0), (0.15, 0.04), (0.15, 0.42), (0.05, 0.54), (0.05, 0.64)], 7).tilt(z=-90).at(0.0, 0.17, 0.02).paint("lagoonSand")
        m.box(0.26, 0.06, 0.1).at(0.24, 0.3, 0.02).paint("wreckHull")
        m.box(0.02, 0.24, 0.02).at(0.24, 0.34, 0.02).paint(DARK)
        m.box(0.16, 0.14, 0.03).at(0.24, 0.42, 0.03).paint(MAIN)


@bit("jar", 2)
def jar(m, v):
    """Something in brine. From the second somebody looks out."""
    m.lathe([(0.17, 0), (0.2, 0.06), (0.2, 0.36), (0.14, 0.42)], 8).paint("poolMint" if v else "emberFilm")
    m.cylinder(0.17, 0.07, 8).at(0, 0.41, 0).paint(MAIN)
    if v:
        m.ball(0.09).at(0.02, 0.15, 0.15).paint("ivoryLight")
        m.box(0.05, 0.08, 0.04).at(0.03, 0.2, 0.235).paint("eye")
    else:
        for i in range(3):
            m.box(0.09, 0.09, 0.05).at(-0.08 + i * 0.08, 0.08 + 0.09 * i, 0.18).paint(SHADE)


@bit("bowls")
def bowls(m, v):
    for i in range(4):
        m.lathe([(0.08, i * 0.08), (0.2 - 0.01 * i, i * 0.08 + 0.1)], 8).at(0.02 * (i % 2), 0, 0).paint((MAIN, TRIM, SHADE, MAIN)[i])
    m.cylinder(0.14, 0.02, 7).at(0.02, 0.33, 0).paint("emberMid")


@bit("cauldron", stands=(0.8,))
def cauldron(m, v):
    """The soup. It has been going since before the town."""
    m.lathe([(0.2, 0.12), (0.42, 0.34), (0.42, 0.6), (0.34, 0.74), (0.4, 0.8)], 8).paint("iron")
    m.cylinder(0.33, 0.03, 8).at(0, 0.75, 0).paint("fenMossSun")
    for i in range(3):
        x, _, z = polar(0.28, i / 3 + 0.08)
        m.box(0.08, 0.24, 0.08).at(x, 0, z).paint("iron")
    m.box(0.06, 0.6, 0.06).tilt(z=-24).at(0.05, 0.6, 0.05).paint(WOOD)
    m.ball(0.07).at(-0.12, 0.74, 0.08).paint(MAIN)
    for i in range(3):
        m.box(0.36, 0.09, 0.09).turn(i * 60).at(0, 0, 0).paint(DARK)


@bit("cake")
def cake(m, v):
    """On a stand, under no cover, with one slice gone and nobody owning up."""
    m.lathe([(0.16, 0), (0.05, 0.08), (0.05, 0.18), (0.3, 0.22), (0.3, 0.25)], 8).paint("paintWhite")
    ring = lambda y: [(0, y, 0)] + [(0.23 * math.cos(t), y, 0.23 * math.sin(t)) for t in (0.3 + i / 6 * 5.2 for i in range(7))]
    m.loft([ring(0.25), ring(0.42)]).paint(TRIM)
    m.loft([ring(0.41), ring(0.47)]).paint(MAIN)
    m.ball(0.05).at(-0.08, 0.46, 0.02).paint("coralRed")


@bit("cheese")
def cheese(m, v):
    """A whole one, claimed with a flag."""
    ring = lambda y: [(0, y, 0)] + [(0.34 * math.cos(t), y, 0.34 * math.sin(t)) for t in (0.5 + i / 7 * 5.3 for i in range(8))]
    m.loft([ring(0), ring(0.24)]).paint("coralYellow")
    m.box(0.09, 0.09, 0.05).at(0.12, 0.08, 0.06).turn(28).paint("emberMid")
    m.box(0.025, 0.44, 0.025).at(-0.1, 0.22, 0).paint(DARK)
    m.box(0.24, 0.15, 0.02).at(0.03, 0.5, 0).paint(MAIN)


@bit("fish-plate")
def fish_plate(m, v):
    """Supper. It does not look surprised."""
    m.lathe([(0.2, 0), (0.34, 0.05), (0.33, 0.07)], 9).scale(1.25, 1, 0.85).paint(TRIM)
    m.loft([[(-0.26, 0.09, 0)] * 6, [(-0.12, 0.09 + 0.08 * s, 0.1 * c) for c, s in ((1, 0.2), (0.5, 1), (-0.5, 1), (-1, 0.2), (-0.5, -0.2), (0.5, -0.2))], [(0.1, 0.09 + 0.06 * s, 0.08 * c) for c, s in ((1, 0.2), (0.5, 1), (-0.5, 1), (-1, 0.2), (-0.5, -0.2), (0.5, -0.2))], [(0.2, 0.1, 0)] * 6]).paint(MAIN)
    m.loft([[(0.18, 0.1, 0)] * 3, [(0.32, 0.1, -0.1), (0.32, 0.12, 0.1), (0.28, 0.14, 0)]]).paint(SHADE)
    m.box(0.04, 0.04, 0.04).at(-0.14, 0.16, 0.05).paint("ivoryLight")
    m.cylinder(0.07, 0.03, 6).at(0.05, 0.06, 0.2).paint("coralYellow")


# --- To keep things in ----------------------------------------------------------------


@bit("keg", 2, stands=(0.6, 0.6))
def keg(m, v):
    """Standing, or on its side on a rack with a tap."""
    with m.group() as one:
        m.lathe([(0.24, 0), (0.31, 0.2), (0.31, 0.44), (0.24, 0.64)], 8).paint(WOOD)
        for y in (0.1, 0.48):
            m.lathe([(0.3, y), (0.32, y + 0.08)], 8).paint(MAIN)
        m.cylinder(0.2, 0.02, 7).at(0, 0.635, 0).paint(DARK)
    if v:
        one.tilt(x=90).at(0, 0.5, -0.32)
        for z in (-0.2, 0.18):
            m.box(0.62, 0.24, 0.1).at(0, 0, z).paint(DARK)
        m.box(0.07, 0.07, 0.16).at(0, 0.3, 0.38).paint("brass")
        m.box(0.05, 0.12, 0.05).at(0, 0.34, 0.4).paint("brass")


@bit("crate", 3, stands=(0.8, 0.8))
def crate(m, v):
    """Shut, open with things in it, or stood on a corner of another."""
    m.box(0.8, 0.62, 0.8).paint("crate")
    for y in (0.06, 0.44):
        m.box(0.84, 0.12, 0.84).at(0, y, 0).paint("crateDark")
    m.box(0.4, 0.22, 0.03).at(0, 0.2, 0.41).paint(MAIN)
    if v == 1:
        m.box(0.66, 0.02, 0.66).at(0, 0.62, 0).paint("wreckTar")
        for i in range(5):
            x, _, z = polar(0.2 * (i > 0), i / 4)
            m.ball(0.13).at(x, 0.55, z).paint((MAIN, TRIM, MAIN, SHADE, TRIM)[i])
    if v == 2:
        m.box(0.56, 0.5, 0.56).turn(28).at(-0.06, 0.62, 0.04).paint("crate")
        m.box(0.6, 0.1, 0.6).turn(28).at(-0.06, 0.96, 0.04).paint(SHADE)


@bit("sack", 2)
def sack(m, v):
    m.lathe([(0.24, 0), (0.32, 0.14), (0.27, 0.42), (0.12, 0.55), (0.18, 0.66)], 7).paint("shoreDry")
    m.lathe([(0.14, 0.5), (0.15, 0.56)], 7).paint(MAIN)
    m.box(0.2, 0.18, 0.04).at(0, 0.16, 0.29).paint(MAIN)
    if v:
        m.lathe([(0.24, 0), (0.29, 0.14), (0.24, 0.34), (0.1, 0.42), (0.16, 0.5)], 7).at(0.5, 0, 0.1).turn(20).paint("rope")
        m.lathe([(0.12, 0.38), (0.13, 0.43)], 7).at(0.5, 0, 0.1).paint(SHADE)


@bit("chest", 2, stands=(1.0, 0.6))
def chest(m, v):
    """Locked; or open, and full of keys to other chests."""
    m.box(1.0, 0.42, 0.6).paint("wreckHullTop")
    for x in (-0.42, 0, 0.42):
        m.box(0.1, 0.44, 0.64).at(x, 0, 0).paint(MAIN)
    lid = [(-0.3, 0), (-0.3, 0.12), (-0.14, 0.24), (0.14, 0.24), (0.3, 0.12), (0.3, 0)]
    with m.group() as top:
        m.loft([[(x, y, z + 0.3) for z, y in lid] for x in (-0.5, 0.5)]).paint("wreckHullTop")
        for x in (-0.42, 0, 0.42):
            m.loft([[(x + d, y * 1.08, z * 1.05 + 0.3) for z, y in lid] for d in (-0.05, 0.05)]).paint(MAIN)
    if v == 0:
        top.at(0, 0.43, -0.3)
        m.box(0.14, 0.16, 0.05).at(0, 0.34, 0.31).paint("brass")
    else:
        top.tilt(x=-72).at(0, 0.43, -0.3)
        m.box(0.86, 0.03, 0.46).at(0, 0.41, 0).paint("wreckTar")
        for i in range(6):
            x, z = -0.33 + 0.13 * i, 0.06 * (-1) ** i
            m.box(0.05, 0.04, 0.22).turn(i * 50).at(x, 0.44, z).paint("brass")
            m.cylinder(0.055, 0.04, 5).at(x + 0.09 * math.sin(math.radians(i * 50)), 0.44, z + 0.09 * math.cos(math.radians(i * 50))).paint("brass")


@bit("basket", 2)
def basket(m, v):
    m.lathe([(0.2, 0), (0.3, 0.3)], 8).paint("rope")
    m.lathe([(0.29, 0.24), (0.33, 0.27), (0.31, 0.34)], 8).paint(MAIN)
    handle(m, 0, 0.3, 0, 0.29, 0.03, "crateDark")
    if v:
        for i in range(4):
            x, _, z = polar(0.14 * (i > 0), i / 3)
            m.ball(0.12).scale(0.8, 1.15, 0.8).at(x, 0.22, z).paint((TRIM, MAIN, "ivoryLight", SHADE)[i])


@bit("bucket", 2)
def bucket(m, v):
    """Upright; or upside down with a hole in it, for sitting on and complaining."""
    if v == 0:
        m.cylinder(0.16, 0.34, 8, top=0.23).paint(MAIN)
        m.cylinder(0.19, 0.02, 7).at(0, 0.33, 0).paint("poolDeep")
        m.lathe([(0.215, 0.24), (0.235, 0.3)], 8).paint(TRIM)
        handle(m, 0, 0.32, 0, 0.22, 0.02)
    else:
        m.cylinder(0.25, 0.36, 8, top=0.18).paint(MAIN)
        m.lathe([(0.255, 0.02), (0.25, 0.1)], 8).paint(TRIM)
        m.cylinder(0.07, 0.02, 5).at(0.05, 0.355, 0).paint("wreckTar")


@bit("case")
def case(m, v):
    """A suitcase with labels from places that never existed."""
    m.box(0.74, 0.5, 0.24).at(0, 0, 0).paint(MAIN)
    for x in (-0.24, 0.24):
        m.box(0.07, 0.52, 0.26).at(x, 0, 0).paint(SHADE)
    handle(m, 0, 0.5, 0, 0.09, 0.025, SHADE)
    m.cylinder(0.1, 0.02, 6).tilt(x=90).at(-0.05, 0.3, 0.12).paint(TRIM)
    m.box(0.14, 0.1, 0.02).at(0.08, 0.1, 0.12).turn(0).paint("sunGold")


@bit("hatbox")
def hatbox(m, v):
    m.cylinder(0.27, 0.26, 9).paint(TRIM)
    m.cylinder(0.29, 0.08, 9).at(0, 0.25, 0).paint(MAIN)
    m.box(0.1, 0.35, 0.02).at(0, 0, 0.27).paint(MAIN)
    m.cylinder(0.2, 0.18, 9).at(0.03, 0.33, 0).paint(SHADE)
    m.cylinder(0.22, 0.06, 9).at(0.03, 0.5, 0).paint(TRIM)


@bit("tub", stands=(1.5, 0.85))
def tub(m, v):
    """A bath with its feet up, and a duck in charge."""
    m.lathe([(0.3, 0.12), (0.44, 0.5), (0.5, 0.56)], 9).scale(1.6, 1, 0.9).paint("paintWhite")
    m.lathe([(0.46, 0.34), (0.47, 0.44)], 9).scale(1.6, 1, 0.9).paint(MAIN)
    m.cylinder(0.42, 0.02, 9).scale(1.6, 1, 0.88).at(0, 0.54, 0).paint("poolMint")
    for x in (-0.42, 0.42):
        for z in (-0.2, 0.2):
            m.box(0.12, 0.2, 0.12).at(x, 0, z).paint("brass")
    m.ball(0.12).scale(1.2, 0.8, 1).at(0.3, 0.52, 0.05).paint("coralYellow")
    m.ball(0.07).at(0.38, 0.64, 0.05).paint("coralYellow")
    m.box(0.07, 0.03, 0.05).at(0.46, 0.7, 0.05).paint("coralOrange")


# --- To sit on, sleep on and look at -----------------------------------------------------


@bit("stool")
def stool(m, v):
    for i in range(3):
        x, _, z = polar(0.2, i / 3)
        m.box(0.07, 0.44, 0.07).tilt(z=x * 40, x=-z * 40).at(x, 0, z).paint(DARK)
    m.cylinder(0.26, 0.1, 8).at(0, 0.42, 0).paint(MAIN)


@bit("chair", 2, stands=(0.5, 0.5))
def chair(m, v):
    """The second has a leg that came off something else."""
    for i, (x, z) in enumerate(((-0.2, -0.2), (0.2, -0.2), (-0.2, 0.2), (0.2, 0.2))):
        paint = SHADE if v and i == 3 else DARK
        m.box(0.08 if paint == DARK else 0.13, 0.46, 0.08 if paint == DARK else 0.13).at(x, 0, z).paint(paint)
    m.box(0.54, 0.09, 0.54).at(0, 0.44, 0).paint(MAIN)
    for x in (-0.2, 0.2):
        m.box(0.08, 0.6, 0.08).at(x, 0.5, -0.22).tilt(x=-6).paint(DARK)
    m.box(0.5, 0.2, 0.07).at(0, 0.84, -0.26).paint(WOOD)


@bit("table", 3, stands=(1.3, 0.8))
def table(m, v):
    """Bare, with a cloth, or a door on two kegs that still has its handle."""
    if v < 2:
        for x in (-0.52, 0.52):
            for z in (-0.28, 0.28):
                m.box(0.1, 0.72, 0.1).at(x, 0, z).paint(DARK)
        m.box(1.3, 0.09, 0.8).at(0, 0.7, 0).paint(WOOD)
        if v:
            m.box(0.9, 0.02, 0.86).at(0, 0.79, 0).paint(MAIN)
            for s in (-1, 1):
                m.loft([[(-0.45, 0.8, s * 0.42), (0.45, 0.8, s * 0.42), (0.45, 0.8, s * 0.45), (-0.45, 0.8, s * 0.45)], [(-0.45, 0.48, s * 0.44), (0.45, 0.48, s * 0.44), (0.45, 0.48, s * 0.47), (-0.45, 0.48, s * 0.47)]]).paint(MAIN)
                m.box(0.92, 0.08, 0.05).at(0, 0.46, s * 0.46).paint(TRIM)
    else:
        for x in (-0.38, 0.38):
            m.lathe([(0.2, 0), (0.26, 0.34), (0.2, 0.7)], 7).at(x, 0, 0).paint(DARK)
        m.box(1.6, 0.08, 0.76).at(0, 0.7, 0).paint(MAIN)
        for x in (-0.4, 0.36):
            m.box(0.56, 0.03, 0.5).at(x, 0.77, 0).paint(SHADE)
        m.ball(0.05).at(0.7, 0.76, 0.1).paint("brass")


@bit("bunk", stands=(1.9, 0.9))
def bunk(m, v):
    for x in (-0.9, 0.9):
        m.box(0.1, 0.8 if x < 0 else 0.55, 0.9).at(x, 0, 0).paint(DARK)
    m.box(1.8, 0.14, 0.84).at(0, 0.24, 0).paint(WOOD)
    m.box(1.3, 0.16, 0.86).at(0.2, 0.38, 0).paint(MAIN)
    m.box(0.16, 0.17, 0.88).at(-0.38, 0.38, 0).paint(TRIM)
    m.box(0.4, 0.16, 0.64).at(-0.66, 0.38, 0).paint("paintWhite")


@bit("rug", 2)
def rug(m, v):
    """2 by 1.2 m, square or round."""
    if v == 0:
        m.box(2.0, 0.03, 1.2).paint(MAIN)
        m.box(1.7, 0.03, 0.9).at(0, 0.012, 0).paint(TRIM)
        m.box(1.5, 0.03, 0.7).at(0, 0.024, 0).paint(SHADE)
        for x in (-0.45, 0, 0.45):
            m.cylinder(0.16, 0.03, 4).at(x, 0.036, 0).paint(MAIN)
        for x in (-1.04, 1.04):
            m.box(0.08, 0.02, 1.1).at(x, 0, 0).paint(TRIM)
    else:
        for i, (r, c) in enumerate(((0.8, MAIN), (0.6, TRIM), (0.42, SHADE), (0.2, TRIM))):
            m.cylinder(r, 0.03, 10).at(0, 0.012 * i, 0).paint(c)


@bit("cushions")
def cushions(m, v):
    for i, (x, y, z, t, c) in enumerate(((0, 0, 0, 10, MAIN), (0.05, 0.16, 0.02, 34, TRIM), (0.5, 0, 0.12, -20, SHADE))):
        m.loft([[(-0.18, y, -0.18), (0.18, y, -0.18), (0.18, y, 0.18), (-0.18, y, 0.18)], [(-0.27, y + 0.08, -0.27), (0.27, y + 0.08, -0.27), (0.27, y + 0.08, 0.27), (-0.27, y + 0.08, 0.27)], [(-0.18, y + 0.17, -0.18), (0.18, y + 0.17, -0.18), (0.18, y + 0.17, 0.18), (-0.18, y + 0.17, 0.18)]]).turn(t).at(x, 0, z).paint(c)


@bit("clock", stands=(0.56, 0.4))
def clock(m, v):
    """A tall clock. It has only one hand and will not say which."""
    m.box(0.56, 0.24, 0.4).paint(DARK)
    m.box(0.42, 1.0, 0.3).at(0, 0.24, 0).paint(MAIN)
    m.box(0.22, 0.6, 0.03).at(0, 0.4, 0.15).paint("wreckTar")
    m.cylinder(0.08, 0.03, 6).tilt(x=90).at(0.03, 0.6, 0.16).paint("brass")
    m.box(0.56, 0.52, 0.36).at(0, 1.24, 0).paint(SHADE)
    m.cylinder(0.2, 0.04, 9).tilt(x=90).at(0, 1.5, 0.17).paint("ivoryLight")
    m.box(0.035, 0.18, 0.03).at(0, 1.5, 0.2).tilt(z=-40).paint("eye")
    m.prism(0.64, 0.2, 0.42).at(0, 1.76, 0).paint(DARK)


@bit("mirror", stands=(0.7, 0.3))
def mirror(m, v):
    m.box(0.66, 1.4, 0.08).at(0, 0.14, 0).tilt(x=-7).paint(MAIN)
    m.box(0.5, 1.2, 0.03).at(0, 0.24, 0.035).tilt(x=-7).paint("iceSheet")
    m.box(0.1, 0.7, 0.02).at(0.1, 0.5, 0.03).tilt(x=-7, z=-24).paint("paintWhite")
    m.box(0.3, 0.16, 0.1).at(0, 1.52, -0.17).paint("brass")
    m.box(0.76, 0.14, 0.3).paint(DARK)


@bit("books", 2)
def books(m, v):
    """A pile, the top one open. Or a shelf full, stood on the ground."""
    if v == 0:
        for i, c in enumerate((MAIN, "wreckHullTop", SHADE, TRIM)):
            m.box(0.42 - 0.02 * i, 0.09, 0.3).turn((8, -14, 22, 0)[i]).at(0, i * 0.09, 0).paint(c)
        for s in (-1, 1):
            m.box(0.24, 0.03, 0.32).tilt(z=s * -9).at(s * 0.12, 0.37, 0).paint("ivoryLight")
        return
    m.box(1.0, 1.1, 0.3).at(0, 0, -0.04).paint(DARK)
    for row in range(2):
        y = 0.12 + row * 0.5
        m.box(0.86, 0.4, 0.05).at(0, y, 0.1).paint("wreckTar")
        x = -0.4
        for i in range(6):
            wide = (0.12, 0.09, 0.14, 0.1, 0.12, 0.1)[(i + row * 2) % 6]
            m.box(wide - 0.015, (0.34, 0.28, 0.36, 0.3)[(i + row) % 4], 0.12).at(x + wide / 2, y, 0.1).paint((MAIN, "wallYellow", SHADE, TRIM, MAIN)[(i * 2 + row) % 5])
            x += wide + 0.01


# --- What a quay is littered with ----------------------------------------------------------


@bit("coil")
def coil(m, v):
    """Rope laid down in rings, with the dark in the middle of it, a tie round one side and its end left out."""
    m.cylinder(0.195, 0.012, 9).at(0, 0.222, 0).paint("wreckTar")
    for i, (r, paint) in enumerate(((0.38, "rope"), (0.36, "crateDark"), (0.37, "rope"), (0.34, "crateDark"), (0.35, "rope"))):
        y = 0.055 * i
        m.lathe([(0.2, y), (r, y), (r + 0.02, y + 0.03), (r - 0.02, y + 0.055), (0.2, y + 0.055), (0.2, y)], 9).turn(i * 16).at(0.012 * (i % 2), 0, 0).paint(paint)
    m.box(0.24, 0.31, 0.09).turn(-35).at(0.23, 0, 0.12).paint(MAIN)
    limb(m, [(0.3, 0.06, 0.1, 0.045), (0.55, 0.05, 0.25, 0.045), (0.7, 0.04, 0.05, 0.04)], "rope", 3)


@bit("net-heap")
def net_heap(m, v):
    m.ball(0.42).scale(1.3, 0.6, 1).roughen(0.12).cut_below(0.3).at(0, -0.18, 0).paint("net")
    m.ball(0.3).scale(1.2, 0.6, 1).roughen(0.1).cut_below(0.18).at(0.4, -0.108, 0.2).paint("clothTeal")
    for i in range(5):
        x, _, z = polar(0.36, i / 5 + 0.05)
        m.ball(0.075).at(x * 1.25, 0.14 + 0.06 * (i % 2), z).paint((MAIN, TRIM)[i % 2])


@bit("float", 3, stands=(0.55,))
def buoy(m, v):
    """A buoy out of the water: round, tall, and one that somebody has given a face."""
    if v == 1:
        m.lathe([(0.2, 0), (0.27, 0.2), (0.27, 0.6), (0.06, 1.0)], 8).paint(MAIN)
        m.lathe([(0.275, 0.3), (0.275, 0.48)], 8).paint(TRIM)
        m.box(0.06, 0.3, 0.06).at(0, 0.95, 0).paint(DARK)
    else:
        m.lathe([(0.0, 0.0), (0.24, 0.08), (0.34, 0.32), (0.24, 0.56), (0, 0.64)], 8).paint(MAIN)
        m.lathe([(0.33, 0.26), (0.35, 0.32), (0.33, 0.38)], 8).paint(TRIM)
        handle(m, 0, 0.6, 0, 0.08, 0.03, "iron")
        if v == 2:
            for s in (-1, 1):
                m.box(0.08, 0.1, 0.05).at(s * 0.1, 0.42, 0.26).paint("eye")
            m.box(0.22, 0.04, 0.05).at(0.02, 0.2, 0.3).tilt(z=8).paint("eye")


@bit("oars")
def oars(m, v):
    """Leaned on whatever is behind them, at -z."""
    for s in (-1, 1):
        with m.group() as oar:
            m.box(0.07, 1.9, 0.07).paint(WOOD)
            m.box(0.2, 0.62, 0.05).at(0, 1.4, 0).paint(MAIN)
            m.box(0.21, 0.1, 0.06).at(0, 1.6, 0).paint(TRIM)
        oar.tilt(x=-13, z=s * 7).at(s * 0.16, 0, 0.3)


@bit("lifebelt", 2)
def lifebelt(m, v):
    """Leaned, or lying down with a cat's cushion in it."""
    with m.group() as ring:
        for i in range(8):
            a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
            m.loft([[(r * math.cos(t), r * math.sin(t), z) for r, z in ((0.25, 0), (0.35, 0.08), (0.45, 0), (0.35, -0.08))] for t in (a, b)]).paint(TRIM if i % 2 else MAIN)
    if v == 0:
        ring.tilt(x=-14).at(0, 0.44, 0.08)
    else:
        ring.tilt(x=90).at(0, 0.08, 0)
        m.ball(0.26).scale(1, 0.4, 1).at(0, 0, 0).paint(SHADE)


@bit("lobster-pot", 2, stands=(0.8, 0.6))
def lobster_pot(m, v):
    """The second is let: there are curtains."""
    m.box(0.8, 0.07, 0.6).paint(DARK)
    arch = [(-0.28, 0), (-0.28, 0.24), (-0.15, 0.42), (0.15, 0.42), (0.28, 0.24), (0.28, 0)]
    for x in (-0.36, 0, 0.36):
        for (z0, y0), (z1, y1) in zip(arch, arch[1:]):
            limb(m, [(x, y0 + 0.05, z0, 0.04), (x, y1 + 0.05, z1, 0.04)], WOOD, 3)
    for z, y in ((-0.28, 0.26), (0, 0.46), (0.28, 0.26), (0.24, 0.12)):
        m.box(0.8, 0.045, 0.045).at(0, y, z).paint("net")
    if v:
        for s in (-1, 1):
            m.box(0.2, 0.26, 0.03).at(s * 0.2, 0.12, 0.26).paint(MAIN)
        m.box(0.7, 0.05, 0.04).at(0, 0.38, 0.27).paint(TRIM)


@bit("fish-line")
def fish_line(m, v):
    """Five of them hung up to dry, by size, one of them a sock. 2 m."""
    for x in (-1.0, 1.0):
        m.box(0.09, 1.5, 0.09).at(x, 0, 0).paint(DARK)
    m.box(2.0, 0.04, 0.04).at(0, 1.42, 0).paint("rope")
    for i in range(5):
        x, s = -0.72 + i * 0.36, (0.5, 0.42, 0.36, 0.3, 0.24)[i]
        if i == 3:
            m.box(0.12, 0.3, 0.08).at(x, 1.12, 0).paint(MAIN)
            m.box(0.22, 0.1, 0.08).at(x + 0.05, 1.06, 0).paint(TRIM)
            continue
        m.loft([[(x, 1.4, 0)] * 4, [(x - s * 0.2, 1.4 - s * 0.5, 0), (x, 1.4 - s * 0.5, 0.06), (x + s * 0.2, 1.4 - s * 0.5, 0), (x, 1.4 - s * 0.5, -0.06)], [(x, 1.4 - s, 0)] * 4]).paint("fishSilver" if i % 2 else SHADE)
        m.loft([[(x, 1.42 - s, 0)] * 3, [(x - s * 0.16, 1.3 - s, 0), (x + s * 0.16, 1.3 - s, 0), (x, 1.3 - s, 0.04)]]).paint("fishSilver" if i % 2 else SHADE)


@bit("washing", 2, sits="free")
def washing(m, v):
    """A line 3 m long with the week's wash; its ends are at the origin's height. The second is all socks, none a pair."""
    limb(m, [(-1.5, 0, 0, 0.03), (0, -0.16, 0, 0.03), (1.5, 0, 0, 0.03)], "rope", 3)
    if v == 0:
        for x, w, h, c in ((-1.1, 0.5, 0.7, "paintWhite"), (-0.4, 0.62, 0.5, MAIN), (0.35, 0.5, 0.8, "paintWhite"), (1.02, 0.4, 0.42, TRIM)):
            m.loft([[(x - w / 2, -0.1, z), (x + w / 2, -0.1, z), (x + w / 2, -0.1, z + 0.03), (x - w / 2, -0.1, z + 0.03)] if y == 0 else [(x - w / 2, -0.1 - h, z + 0.1), (x + w / 2, -0.1 - h, z + 0.06), (x + w / 2, -0.1 - h, z + 0.09), (x - w / 2, -0.1 - h, z + 0.13)] for y, z in ((0, 0), (1, 0))]).paint(c).use("leaves")
    else:
        for i in range(7):
            x = -1.2 + i * 0.4
            c = (MAIN, "paintWhite", SHADE, TRIM, "clothTeal", MAIN, "sunGold")[i]
            m.box(0.12, 0.34, 0.05).at(x, -0.46, 0).paint(c).use("leaves")
            m.box(0.22, 0.1, 0.05).at(x + 0.05, -0.54, 0).paint(c).use("leaves")


# --- Oddments, each with something about it ------------------------------------------------


@bit("boot")
def boot(m, v):
    """One boot, and what has grown in it."""
    m.box(0.2, 0.4, 0.22).at(0, 0, -0.06).paint(MAIN)
    m.box(0.21, 0.17, 0.42).at(0, 0, 0.05).paint(MAIN)
    m.box(0.23, 0.05, 0.46).at(0, -0.01, 0.05).paint("wreckTar")
    m.box(0.24, 0.07, 0.26).at(0, 0.36, -0.06).paint(TRIM)
    for i in range(3):
        x, _, z = polar(0.14, i / 3 + 0.1)
        blade(m, [(0, 0.42, -0.06), (x * 0.8, 0.62, -0.06 + z * 0.8), (x * 1.7, 0.6, -0.06 + z * 1.7)], (0.03, 0.06, 0), "leavesLight", 0.4)
    m.box(0.1, 0.1, 0.1).at(0, 0.66, -0.06).paint("coralYellow").use("leaves")


@bit("legs", stands=(0.5,))
def legs(m, v):
    """An umbrella stand with three umbrellas and a wooden leg in it."""
    m.cylinder(0.2, 0.5, 8, top=0.25).paint(MAIN)
    m.cylinder(0.21, 0.02, 7).at(0, 0.49, 0).paint("wreckTar")
    for i, c in enumerate((SHADE, TRIM, "clothNavy")):
        x, _, z = polar(0.11, i / 3 + 0.1)
        m.lathe([(0.02, 0.3), (0.07, 0.5), (0.02, 0.98)], 5).tilt(z=-x * 60, x=z * 60).at(x, 0, z).paint(c)
        m.box(0.04, 0.16, 0.04).tilt(z=-x * 60, x=z * 60).at(x * 2.1, 0.94, z * 2.1).paint(DARK)
    m.lathe([(0.04, 0.3), (0.06, 0.8), (0.13, 1.0), (0.12, 1.08)], 6).tilt(z=8).at(-0.02, 0, 0.02).paint(WOOD)


@bit("cannonballs")
def cannonballs(m, v):
    """A heap of ten. One is a cabbage."""
    spots = [(x, 0, z) for x, z in ((-0.26, -0.15), (0, -0.15), (0.26, -0.15), (-0.13, 0.08), (0.13, 0.08), (0, 0.31))] + [(-0.13, 0.2, -0.07), (0.13, 0.2, -0.07), (0, 0.2, 0.15), (0, 0.4, 0)]
    for i, (x, y, z) in enumerate(spots):
        m.lathe([(0.05, 0), (0.13, 0.13), (0.05, 0.26)], 6).turn(i * 31).at(x, y, z).paint("springPale" if i == 8 else MAIN if i == 9 else "iron")


@bit("signpost", 2, stands=(0.3,))
def signpost(m, v):
    """Both arms say the same place. The second has given up and points down."""
    m.box(0.14, 1.9, 0.14).paint(DARK)
    if v == 0:
        for s, y in ((-1, 1.45), (1, 1.12)):
            m.loft([[(s * 0.04, y, z), (s * 0.7, y, z), (s * 0.88, y + 0.13, z), (s * 0.7, y + 0.26, z), (s * 0.04, y + 0.26, z)] for z in (0.05, 0.12)]).paint(MAIN if s < 0 else TRIM)
            m.box(0.42, 0.05, 0.02).at(s * 0.38, y + 0.1, 0.125).paint("wreckTar")
    else:
        m.loft([[(-0.16, 1.5, z), (-0.16, 0.85, z), (0, 0.6, z), (0.16, 0.85, z), (0.16, 1.5, z)] for z in (0.07, 0.14)]).paint(MAIN)
        m.box(0.05, 0.4, 0.02).at(0, 0.95, 0.145).paint(TRIM)
    m.pyramid(0.22, 0.12, 0.22).at(0, 1.9, 0).paint(SHADE)


@bit("map")
def treasure_map(m, v):
    """Spread out and held down by two mugs. The cross is under one of them."""
    m.box(0.9, 0.02, 0.6).paint("lagoonSand")
    m.cylinder(0.17, 0.02, 7).scale(1.4, 1, 0.8).at(-0.14, 0.008, 0.02).paint("grass")
    m.cylinder(0.09, 0.02, 6).at(0.26, 0.008, -0.12).paint("grass")
    for i in range(4):
        m.box(0.06, 0.02, 0.03).at(-0.02 + i * 0.09, 0.012, 0.14 - i * 0.04).paint(MAIN)
    for s in (-1, 1):
        m.cylinder(0.05, 0.62, 5).tilt(x=90).at(s * 0.45, 0.04, -0.31).paint("ivoryDark")
    for x, z in ((-0.34, -0.2), (0.34, 0.18)):
        m.cylinder(0.07, 0.13, 6).at(x, 0.01, z).paint(MAIN)


@bit("perch", stands=(0.4,))
def perch(m, v):
    """For a parrot. It has gone out, and left half a biscuit."""
    m.cylinder(0.24, 0.07, 8).paint(DARK)
    m.box(0.08, 1.3, 0.08).paint(WOOD)
    m.box(0.74, 0.07, 0.07).at(0, 1.3, 0).paint(WOOD)
    m.lathe([(0.07, 1.36), (0.12, 1.48)], 6).at(0.3, 0, 0).paint(MAIN)
    m.lathe([(0.07, 1.36), (0.12, 1.48)], 6).at(-0.3, 0, 0).paint(SHADE)
    m.cylinder(0.09, 0.04, 5).at(-0.3, 1.46, 0).paint("woodPale")
    m.box(0.05, 0.02, 0.16).at(0.08, 0.07, 0.1).turn(30).paint("coralRed")


@bit("trophy", sits="wall")
def trophy(m, v):
    """A very small fish on a very large plaque."""
    m.loft([[(x * k, y, z) for x, y in ((-0.5, 1.7), (0.5, 1.7), (0.6, 1.35), (0.42, 0.95), (0, 0.8), (-0.42, 0.95), (-0.6, 1.35))] for z, k in ((0, 1), (0.08, 0.94))]).paint(DARK)
    m.loft([[(x * 0.72, 1.28 + (y - 1.28) * 0.72, z) for x, y in ((-0.5, 1.7), (0.5, 1.7), (0.6, 1.35), (0.42, 0.95), (0, 0.8), (-0.42, 0.95), (-0.6, 1.35))] for z in (0.07, 0.1)]).paint(MAIN)
    m.loft([[(-0.12, 1.3, 0.13)] * 4, [(-0.03, 1.36, 0.13), (-0.03, 1.3, 0.17), (-0.03, 1.24, 0.13), (-0.03, 1.3, 0.1)], [(0.07, 1.3, 0.13)] * 4]).paint("fishSilver")
    m.loft([[(0.06, 1.3, 0.13)] * 3, [(0.13, 1.36, 0.12), (0.13, 1.24, 0.12), (0.12, 1.3, 0.15)]]).paint("fishSilver")
    m.box(0.4, 0.09, 0.02).at(0, 1.02, 0.1).paint("brass")


@bit("scales")
def scales(m, v):
    m.box(0.4, 0.06, 0.2).paint(DARK)
    m.box(0.05, 0.5, 0.05).paint("brass")
    m.box(0.72, 0.04, 0.05).at(0, 0.5, 0).tilt(z=-9).paint("brass")
    for s, y in ((-1, 0.24), (1, 0.12)):
        m.lathe([(0.05, y), (0.15, y + 0.06)], 7).at(s * 0.34, 0, 0).paint(MAIN)
        m.box(0.02, 0.3, 0.02).at(s * 0.34, y + 0.04, 0).paint("brass")
    m.ball(0.09).at(0.34, 0.16, 0).paint(TRIM)


@bit("globe")
def globe(m, v):
    """The world, by somebody who was sure that it is flat."""
    m.cylinder(0.18, 0.06, 8).paint(DARK)
    m.box(0.05, 0.3, 0.05).paint("brass")
    with m.group() as world:
        m.cylinder(0.3, 0.06, 10).at(0, 0, 0).paint(MAIN)
        for x, z, s in ((-0.1, 0.05, 0.11), (0.12, -0.08, 0.08), (0.08, 0.16, 0.06)):
            m.cylinder(s, 0.03, 6).at(x, 0.05, z).paint(TRIM)
        m.lathe([(0.3, 0.01), (0.33, 0.03), (0.3, 0.05)], 10).paint("brass")
    world.tilt(x=50, z=14).at(0, 0.42, 0)


@bit("duck")
def duck(m, v):
    """On wheels, on a string, on its way."""
    m.box(0.42, 0.05, 0.22).at(0, 0.09, 0).paint(SHADE)
    for x in (-0.14, 0.14):
        for z in (-0.14, 0.14):
            m.cylinder(0.08, 0.05, 6).tilt(x=90).at(x, 0.08, z - 0.025).paint(TRIM)
    m.ball(0.17).scale(1.25, 0.85, 0.9).at(-0.02, 0.13, 0).paint(MAIN)
    m.ball(0.11).at(0.13, 0.34, 0).paint(MAIN)
    m.box(0.12, 0.04, 0.09).at(0.26, 0.42, 0).paint("coralOrange")
    m.box(0.16, 0.05, 0.05).at(-0.22, 0.3, 0).tilt(z=30).paint(SHADE)
    limb(m, [(0.2, 0.12, 0, 0.018), (0.45, 0.03, 0.1, 0.018), (0.72, 0.03, 0.0, 0.018)], "rope", 3)


@bit("horn")
def horn(m, v):
    """It plays one tune, and that one slowly."""
    m.box(0.5, 0.26, 0.42).paint(DARK)
    m.box(0.52, 0.05, 0.44).at(0, 0.04, 0).paint(MAIN)
    m.cylinder(0.18, 0.03, 9).at(0.02, 0.26, 0).paint("wreckTar")
    m.cylinder(0.06, 0.035, 6).at(0.02, 0.26, 0).paint(TRIM)
    limb(m, [(-0.18, 0.26, -0.12, 0.03), (-0.2, 0.5, -0.12, 0.04), (-0.12, 0.62, -0.05, 0.07)], "brass", 5)
    with m.group() as bell:
        m.lathe([(0.06, 0), (0.12, 0.16), (0.3, 0.34), (0.33, 0.34), (0.13, 0.12)], 8).paint(MAIN)
        m.cylinder(0.24, 0.02, 8).at(0, 0.27, 0).paint(SHADE)
    bell.tilt(x=52, z=-16).at(-0.13, 0.6, -0.06)


@bit("flag", 2, stands=(0.3,))
def flag(m, v):
    """On a pole 3 m high, a pennant or a square one with a fish bone on it."""
    m.cylinder(0.2, 0.12, 6).paint(DARK)
    m.box(0.09, 3.0, 0.09).paint(WOOD)
    m.ball(0.09).at(0, 2.96, 0).paint("brass")
    if v == 0:
        m.loft([[(0.04, 2.2, -0.02), (0.04, 2.85, -0.02), (0.04, 2.85, 0.02), (0.04, 2.2, 0.02)], [(0.7, 2.3, 0.08), (0.7, 2.7, 0.08), (0.7, 2.7, 0.12), (0.7, 2.3, 0.12)], [(1.4, 2.42, 0.0)] * 4]).paint(MAIN).use("leaves")
        m.box(0.12, 0.6, 0.07).at(0.12, 2.22, 0.0).paint(TRIM).use("leaves")
    else:
        m.loft([[(x, 2.05, z), (x, 2.88, z), (x, 2.88, z + 0.04), (x, 2.05, z + 0.04)] for x, z in ((0.04, 0), (0.55, 0.12), (1.15, 0.02))]).paint(MAIN).use("leaves")
        m.box(0.6, 0.06, 0.05).at(0.58, 2.45, 0.13).paint(TRIM).use("leaves")
        for x, h in ((0.4, 0.34), (0.56, 0.28), (0.72, 0.2)):
            m.box(0.05, h, 0.05).at(x, 2.48 - h / 2, 0.14).paint(TRIM).use("leaves")
        m.box(0.18, 0.2, 0.05).at(0.26, 2.38, 0.1).paint(TRIM).use("leaves")


@bit("pot-plant", 3)
def pot_plant(m, v):
    """A geranium, a small tree, and a cactus in a scarf."""
    m.lathe([(0.15, 0), (0.22, 0.24), (0.25, 0.24), (0.25, 0.32)], 7).paint(MAIN)
    m.cylinder(0.2, 0.02, 7).at(0, 0.31, 0).paint("bogWood")
    if v == 0:
        for i in range(4):
            x, _, z = polar(0.13 * (i > 0), i / 3)
            m.ball(0.15).at(x, 0.32 + 0.1 * (i == 0), z).paint("leaves" if i % 2 else "leavesLight").use("leaves")
            m.box(0.12, 0.1, 0.12).at(x * 1.1, 0.56 + 0.12 * (i == 0), z * 1.1).paint(TRIM if i % 2 else "coralRed").use("leaves")
    elif v == 1:
        m.box(0.07, 0.5, 0.07).at(0, 0.3, 0).paint("trunk")
        m.ball(0.27).at(0, 0.66, 0).paint("leaves").use("leaves")
        for i in range(3):
            x, _, z = polar(0.22, i / 3 + 0.08)
            m.box(0.1, 0.1, 0.1).at(x, 0.8 + 0.08 * (i % 2), z).paint("coralOrange").use("leaves")
    else:
        m.lathe([(0.12, 0.3), (0.16, 0.5), (0.15, 0.86), (0, 0.98)], 7).paint("bronze")
        limb(m, [(0.12, 0.58, 0, 0.07), (0.3, 0.6, 0, 0.07), (0.3, 0.8, 0, 0.06)], "bronze", 5)
        m.lathe([(0.17, 0.66), (0.185, 0.72), (0.17, 0.78)], 7).paint(TRIM)
        m.box(0.09, 0.22, 0.05).at(-0.08, 0.5, 0.16).paint(TRIM)
        m.box(0.1, 0.08, 0.1).at(0.02, 0.96, 0).paint("coralPink")


@bit("broom")
def broom(m, v):
    """Leaned on whatever is behind it, at -z."""
    with m.group() as one:
        m.lathe([(0.2, 0), (0.09, 0.34)], 6).scale(1, 1, 0.55).paint("shoreDry")
        m.box(0.2, 0.06, 0.12).at(0, 0.26, 0).paint(MAIN)
        m.box(0.05, 1.3, 0.05).at(0, 0.32, 0).paint(WOOD)
    one.tilt(x=-12, z=6).at(0, 0, 0.28)


@bit("board", 2, stands=(0.7, 0.4))
def board(m, v):
    """What there is today, chalked up on two boards that lean together. On the second it is all crossed out."""
    for s in (-1, 1):
        with m.group() as one:
            m.box(0.68, 1.0, 0.06).paint(MAIN)
            m.box(0.54, 0.8, 0.03).at(0, 0.12, s * 0.03).paint("wreckTar")
            for i in range(4):
                m.box((0.36, 0.42, 0.3, 0.38)[i], 0.05, 0.02).at(-0.03 * (i % 2), 0.26 + i * 0.16, s * 0.05).paint("ivoryLight")
            if v:
                for t in (-1, 1):
                    m.box(0.07, 0.9, 0.02).tilt(z=t * 34).at(t * 0.25, 0.14, s * 0.06).paint("coralRed")
        one.tilt(x=-s * 12).at(0, 0, s * 0.22)


@bit("chess")
def chess(m, v):
    """A game that has stood like this for eleven years. It is nobody's move."""
    m.box(0.56, 0.06, 0.56).paint(DARK)
    for i in range(16):
        x, z = i % 4, i // 4
        if (x + z) % 2 == 0:
            m.box(0.12, 0.02, 0.12).at(-0.18 + 0.12 * x, 0.05, -0.18 + 0.12 * z).paint("ivoryLight")
    for x, z, c, h in ((-0.18, -0.18, MAIN, 0.2), (0.06, -0.06, MAIN, 0.12), (-0.06, 0.18, TRIM, 0.2), (0.18, 0.06, TRIM, 0.12), (0.18, -0.18, MAIN, 0.12)):
        m.cone(0.055, h, 5).at(x, 0.06, z).paint(c)
        m.ball(0.035).at(x, 0.03 + h, z).paint(c)


@bit("spyglass", stands=(0.5,))
def spyglass(m, v):
    """On three legs, and pointed at the neighbours."""
    for i in range(3):
        x, _, z = polar(0.3, i / 3 + 0.08)
        limb(m, [(x, 0, z, 0.03), (0, 1.0, 0, 0.03)], WOOD, 3)
    with m.group() as tube:
        m.lathe([(0.06, -0.45), (0.07, -0.05)], 7).tilt(x=90).paint("brass")
        m.lathe([(0.085, -0.08), (0.095, 0.35)], 7).tilt(x=90).paint(MAIN)
        m.lathe([(0.115, 0.33), (0.115, 0.42)], 7).tilt(x=90).paint(TRIM)
    tube.tilt(x=-6).at(0, 1.08, 0)


# --- Ten lamps ----------------------------------------------------------------------------


@bit("lamp-hand")
def lamp_hand(m, v):
    """One to put down anywhere."""
    m.cylinder(0.16, 0.07, 6).paint(MAIN)
    glow(m, 0, 0.07, 0, 0.19, 0.24)
    for x, z in ((-0.12, -0.12), (0.12, -0.12), (-0.12, 0.12), (0.12, 0.12)):
        m.box(0.03, 0.24, 0.03).at(x, 0.07, z).paint("iron")
    m.cone(0.2, 0.13, 6).at(0, 0.31, 0).paint(MAIN)
    handle(m, 0, 0.42, 0, 0.1, 0.02)


@bit("lamp-post", 2, stands=(0.3,))
def lamp_post(m, v):
    """For a street: 2.6 m, its lamp hung out over +x. The second leans, and has a gull's nest on it."""
    with m.group() as one:
        m.cylinder(0.2, 0.2, 6).paint(DARK)
        m.box(0.13, 2.6, 0.13).paint("wreckHullTop")
        limb(m, [(0, 2.3, 0, 0.06), (0.3, 2.62, 0, 0.05), (0.62, 2.55, 0, 0.05)], "wreckHullTop", 4)
        m.box(0.03, 0.2, 0.03).at(0.58, 2.35, 0).paint("iron")
        m.cone(0.24, 0.18, 6).at(0.58, 2.2, 0).paint(MAIN)
        glow(m, 0.58, 1.9, 0, 0.24, 0.3)
        m.cylinder(0.15, 0.05, 6).at(0.58, 1.86, 0).paint(MAIN)
        if v:
            m.lathe([(0.1, 2.58), (0.26, 2.72), (0.16, 2.72)], 7).paint("shoreDry")
            m.ball(0.08).at(0.03, 2.66, 0.03).paint("iceSheet")
    one.tilt(z=-5 * v)


@bit("lamp-hung", 2, sits="free")
def lamp_hung(m, v):
    """It hangs from its origin on 0.4 m of cord: a round one of paper, or a ship's lantern."""
    m.box(0.03, 0.4, 0.03).at(0, -0.4, 0).paint("rope")
    if v == 0:
        m.lathe([(0.1, -0.86), (0.24, -0.72), (0.24, -0.56), (0.1, -0.42)], 8).paint("lampPaper").use("lamp")
        for y in (-0.88, -0.44):
            m.cylinder(0.11, 0.05, 8).at(0, y, 0).paint(MAIN)
        m.box(0.03, 0.12, 0.03).at(0, -0.98, 0).paint(TRIM)
        m.light(0, -0.64, 0)
    else:
        m.cone(0.22, 0.14, 6).at(0, -0.46, 0).paint(MAIN)
        glow(m, 0, -0.76, 0, 0.24, 0.3)
        m.cylinder(0.18, 0.06, 6).at(0, -0.82, 0).paint(MAIN)


@bit("lamp-candles")
def lamp_candles(m, v):
    """Candles on everything that was flat, run together."""
    m.lathe([(0.24, 0), (0.2, 0.06)], 8).paint(MAIN)
    for i, (x, z, h) in enumerate(((0, 0, 0.34), (0.12, 0.06, 0.22), (-0.1, 0.09, 0.26), (-0.03, -0.12, 0.16))):
        m.cylinder(0.06, h, 5, top=0.045).at(x, 0.04, z).paint("ivoryLight" if i % 2 == 0 else TRIM)
        m.cone(0.035, 0.09, 4).at(x, 0.04 + h, z).paint("windowLit").use("flame")
    m.light(0, 0.45, 0)


@bit("lamp-jar")
def lamp_jar(m, v):
    """A jar of something that shines. Nobody has asked it."""
    m.lathe([(0.14, 0), (0.18, 0.06), (0.18, 0.3), (0.12, 0.36)], 8).paint("glassPale").use("lamp")
    m.cylinder(0.14, 0.07, 8).at(0, 0.36, 0).paint(MAIN)
    m.lathe([(0.185, 0.14), (0.185, 0.18)], 8).paint(TRIM)
    m.light(0, 0.2, 0)


@bit("lamp-bottle")
def lamp_bottle(m, v):
    """A candle in the neck of a bottle under six years of wax."""
    m.lathe([(0.11, 0), (0.12, 0.2), (0.045, 0.32), (0.05, 0.4)], 7).paint("bronzeDark")
    m.lathe([(0.1, 0.22), (0.06, 0.38), (0.045, 0.41)], 6).paint("ivoryLight")
    m.cylinder(0.04, 0.16, 5).at(0, 0.4, 0).paint(MAIN)
    m.cone(0.045, 0.12, 4).at(0, 0.56, 0).paint("windowLit").use("flame")
    m.light(0, 0.6, 0)


@bit("lamp-brazier", stands=(0.7,))
def lamp_brazier(m, v):
    for i in range(3):
        x, _, z = polar(0.26, i / 3)
        limb(m, [(x, 0, z, 0.04), (x * 0.5, 0.45, z * 0.5, 0.04), (x * 1.1, 0.72, z * 1.1, 0.03)], "iron", 3)
    m.lathe([(0.16, 0.42), (0.34, 0.58), (0.34, 0.72)], 8).paint(MAIN)
    for i in range(4):
        x, _, z = polar(0.13 * (i > 0), i / 3)
        m.cone(0.14, 0.3 + 0.18 * (i == 0), 5).at(x, 0.66, z).paint("windowLit" if i % 2 else "coralOrange").use("flame")
    m.light(0, 0.95, 0)


@bit("lamp-stern", sits="wall")
def lamp_stern(m, v):
    """A great ship's lantern on an iron arm, for a wall or a hull: 2 m up."""
    limb(m, [(0, 1.7, 0.02, 0.06), (0, 1.75, 0.3, 0.05), (0, 1.95, 0.45, 0.04)], "iron", 4)
    m.lathe([(0.1, 1.96), (0.24, 2.05), (0.16, 2.05)], 6).at(0, 0, 0.45).paint(MAIN)
    m.lathe([(0.17, 2.05), (0.24, 2.4)], 6).at(0, 0, 0.45).paint("lantern").use("lamp")
    m.lathe([(0.29, 2.4), (0.14, 2.56), (0.05, 2.7)], 6).at(0, 0, 0.45).paint(MAIN)
    m.light(0, 2.24, 0.45)


@bit("lamp-tall", stands=(0.4,))
def lamp_tall(m, v):
    """A standard lamp with a fringe, a long way from its drawing room."""
    m.cylinder(0.22, 0.07, 8).paint(DARK)
    m.lathe([(0.04, 0.05), (0.06, 0.4), (0.03, 0.6), (0.03, 1.4)], 5).paint("brass")
    m.lathe([(0.34, 1.32), (0.16, 1.72)], 8).paint(MAIN)
    m.lathe([(0.35, 1.26), (0.35, 1.34)], 8).paint(TRIM)
    m.cylinder(0.3, 0.02, 8).at(0, 1.3, 0).paint("lantern").use("lamp")
    m.cylinder(0.12, 0.02, 8).at(0, 1.72, 0).paint("lantern").use("lamp")
    m.light(0, 1.28, 0)


@bit("lamp-fish", sits="free")
def lamp_fish(m, v):
    """A fish of paper that hangs from its origin, 1.2 m long, lit from within, with somebody else's hook still in its lip."""
    m.box(0.03, 0.3, 0.03).at(0, -0.3, 0).paint("rope")
    ring = lambda x, r, y=-0.55: [(x, y + r * math.sin(t), r * 0.6 * math.cos(t)) for t in (i / 7 * math.tau for i in range(7))]
    m.loft([ring(-0.46, 0.09), ring(-0.2, 0.27), ring(0.1, 0.25), ring(0.38, 0.08)]).paint("lampPaper").use("lamp")
    for x, r in ((-0.33, 0.21), (0.0, 0.275), (0.26, 0.17)):
        m.loft([ring(x - 0.02, r), ring(x + 0.02, r)]).paint(MAIN)
    m.loft([ring(0.36, 0.09), [(0.68, -0.55 + 0.24 * math.sin(i / 7 * math.tau), 0.02 * math.cos(i / 7 * math.tau)) for i in range(7)]]).paint(MAIN)
    m.loft([ring(-0.46, 0.1), ring(-0.54, 0.05)]).paint(TRIM)
    for s in (-1, 1):
        m.box(0.07, 0.07, 0.03).at(-0.34, -0.5, s * 0.13).paint("eye")
    m.light(0, -0.55, 0)


# --- Eight stalls --------------------------------------------------------------------------


def stall(name, stands):
    """A stall, its front to +z: about 2.4 m wide, its board 0.9 m up and bare, for things to be put on."""

    def wrap(build):
        def made(m, v):
            build(m, v)
            m.stands(*stands)

        return model("stall-" + name, GROUP)(made)

    return wrap


def awning(m, y0, y1, z0, z1, wide, stripes=5):
    """A sloping cloth in stripes, from its back edge to its front one, with a scalloped hem."""
    for i in range(stripes):
        a, b = -wide / 2 + wide * i / stripes, -wide / 2 + wide * (i + 1) / stripes
        paint = MAIN if i % 2 == 0 else TRIM
        m.loft([[(a, y0, z0), (b, y0, z0), (b, y0 + 0.05, z0), (a, y0 + 0.05, z0)], [(a, y1, z1), (b, y1, z1), (b, y1 + 0.05, z1), (a, y1 + 0.05, z1)]]).paint(paint)
        m.loft([[(a, y1, z1), (b, y1, z1), (b, y1, z1 + 0.03), (a, y1, z1 + 0.03)], [((a + b) / 2, y1 - 0.24, z1 + 0.02)] * 4]).paint(paint)


@stall("awning", (2.4, 0.9))
def stall_awning(m, v):
    """The plain one: a board, four posts and a striped cloth."""
    m.box(2.4, 0.1, 0.9).at(0, 0.82, 0).paint(WOOD)
    m.box(2.3, 0.74, 0.08).at(0, 0.06, 0.38).paint(SHADE)
    for x in (-1.12, 1.12):
        m.box(0.11, 2.5, 0.11).at(x, 0, -0.5).paint(DARK)
        m.box(0.11, 2.0, 0.11).at(x, 0, 0.42).paint(DARK)
    awning(m, 2.5, 1.98, -0.65, 0.85, 2.7)


@stall("barrels", (2.4, 0.8))
def stall_barrels(m, v):
    """A ship's rudder laid over two barrels, a pole and a rag."""
    for x in (-0.82, 0.82):
        m.lathe([(0.3, 0), (0.39, 0.4), (0.3, 0.82)], 8).at(x, 0, 0).paint(DARK)
        for y in (0.14, 0.58):
            m.lathe([(0.37, y), (0.385, y + 0.09)], 8).at(x, 0, 0).paint(MAIN)
    m.loft([[(x, y, z) for x, z in ((-1.3, -0.35), (1.1, -0.42), (1.35, 0.0), (1.1, 0.42), (-1.3, 0.35))] for y in (0.82, 0.92)]).paint(WOOD)
    m.box(0.1, 2.3, 0.1).at(-1.1, 0, -0.45).paint(DARK)
    m.box(0.1, 2.5, 0.1).at(1.1, 0, -0.45).paint(DARK)
    m.loft([[(-1.2, 2.25, -0.5), (1.2, 2.45, -0.5), (1.2, 2.5, -0.5), (-1.2, 2.3, -0.5)], [(-1.0, 1.95, 0.35), (0.2, 1.8, 0.5), (0.2, 1.85, 0.5), (-1.0, 2.0, 0.35)]]).paint(MAIN)
    m.box(0.5, 0.02, 0.4).at(-0.4, 2.13, 0.02).tilt(x=22).paint(TRIM)


@stall("cart", (2.0, 1.0))
def stall_cart(m, v):
    """A handcart, for whoever may have to leave."""
    m.box(2.0, 0.12, 0.94).at(0, 0.78, 0).paint(WOOD)
    for z in (-0.44, 0.44):
        m.box(2.0, 0.24, 0.07).at(0, 0.78, z).paint(MAIN)
    for z in (-0.55, 0.47):
        m.lathe([(0.42, 0), (0.42, 0.08)], 10).tilt(x=90).at(-0.35, 0.42, z).paint("wreckTar")
        m.lathe([(0.33, 0), (0.33, 0.1)], 10).tilt(x=90).at(-0.35, 0.42, z - 0.01).paint(TRIM)
        m.cylinder(0.09, 0.14, 6).tilt(x=90).at(-0.35, 0.42, z - 0.03).paint(SHADE)
        m.box(0.7, 0.08, 0.08).at(1.3, 0.8, z * 0.8).paint(DARK)
    m.box(0.1, 0.78, 0.1).at(0.8, 0, 0).paint(DARK)
    for x in (-0.9, 0.9):
        m.box(0.08, 1.3, 0.08).at(x, 0.88, 0).paint(DARK)
    for i, c in enumerate((MAIN, TRIM, MAIN)):
        a, b = -1.0 + 2.0 * i / 3, -1.0 + 2.0 * (i + 1) / 3
        m.loft([[(x, y, z) for z, y in ((-0.6, 1.95), (0, 2.25), (0.6, 1.95), (0.6, 1.9), (0, 2.18), (-0.6, 1.9))] for x in (a, b)]).paint(c)


@stall("boat", (2.4, 1.0))
def stall_boat(m, v):
    """Half a rowing boat stood on its end behind a board: the best roof there is."""
    m.loft([
        [(x * k, y, -0.35 + z * k + lean) for x, z in ((-1.0, 0.1), (-0.82, -0.4), (0, -0.6), (0.82, -0.4), (1.0, 0.1))]
        for y, k, lean in ((0, 1.0, 0), (1.2, 1.06, 0.05), (2.0, 0.8, 0.2), (2.65, 0.1, 0.5))
    ]).paint("wreckHull")
    m.loft([[(x * k * 0.86, y, -0.3 + z * k + lean) for x, z in ((-1.0, 0.08), (0, -0.0), (1.0, 0.08), (0, 0.09))] for y, k, lean in ((0.05, 1.0, 0), (1.2, 1.06, 0.05), (2.0, 0.8, 0.2), (2.5, 0.2, 0.44))]).paint("wreckTar")
    for s in (-1, 1):
        limb(m, [(s * 1.0, 0, -0.24, 0.07), (s * 1.06, 1.2, -0.18, 0.07), (s * 0.8, 2.0, -0.04, 0.07), (s * 0.08, 2.66, 0.18, 0.07)], MAIN, 4)
    m.box(1.7, 0.08, 0.3).at(0, 1.45, -0.26).paint(WOOD)
    m.box(2.4, 0.1, 0.7).at(0, 0.82, 0.25).paint(WOOD)
    for x in (-1.0, 1.0):
        m.box(0.12, 0.82, 0.5).at(x, 0, 0.25).paint(DARK)


@stall("rug", (0,))
def stall_rug(m, v):
    """Everything on a cloth on the ground, whose corners tie up in one second."""
    ring = lambda k, y: [(x * k, y, z * k) for x, z in ((-1.2, -0.8), (0, -0.72), (1.2, -0.8), (1.12, 0), (1.2, 0.8), (0, 0.72), (-1.2, 0.8), (-1.12, 0))]
    m.loft([ring(1, 0), ring(1, 0.04)]).paint(MAIN)
    m.loft([ring(0.84, 0.03), ring(0.84, 0.05)]).paint(TRIM)
    m.loft([ring(0.76, 0.04), ring(0.76, 0.06)]).paint(SHADE)
    for x in (-1.2, 1.2):
        for z in (-0.8, 0.8):
            limb(m, [(x, 0.03, z, 0.05), (x * 1.08, 0.1, z * 1.1, 0.04), (x * 1.12, 0.03, z * 1.2, 0.03)], "rope", 3)


@stall("shelves", (2.2, 0.8))
def stall_shelves(m, v):
    """A wall of shelves behind a narrow board; its owner stands at the side. The shelves are 0.9, 1.4 and 1.9 m up."""
    m.box(2.2, 2.4, 0.08).at(0, 0, -0.4).paint("wreckHull")
    for x in (-1.1, 0, 1.1):
        m.box(0.09, 2.4, 0.42).at(x, 0, -0.2).paint(DARK)
    for y in (1.4, 1.9):
        m.box(2.2, 0.07, 0.4).at(0, y - 0.07, -0.2).paint(WOOD)
    m.box(2.3, 0.09, 0.74).at(0, 0.81, 0).paint(WOOD)
    m.box(2.1, 0.8, 0.06).at(0, 0, 0.26).paint(MAIN)
    m.box(1.7, 0.1, 0.03).at(0, 0.36, 0.29).paint(TRIM)
    m.box(2.5, 0.12, 0.7).at(0, 2.4, -0.12).tilt(x=8).paint(MAIN)


@stall("umbrella", (1.5, 1.5))
def stall_umbrella(m, v):
    """A round table under a great umbrella."""
    m.cylinder(0.75, 0.09, 10).at(0, 0.82, 0).paint(WOOD)
    m.lathe([(0.34, 0), (0.12, 0.14), (0.12, 0.82)], 7).paint(DARK)
    m.box(0.08, 1.7, 0.08).at(0, 0.8, 0).paint(DARK)
    for i in range(8):
        a, b = i / 8 * math.tau, (i + 1) / 8 * math.tau
        rim = lambda t, y, r: (r * math.cos(t), y, r * math.sin(t))
        m.loft([[(0, 2.75, 0), (0, 2.75, 0), (0, 2.7, 0)], [rim(a, 2.45, 0.85), rim(b, 2.45, 0.85), rim((a + b) / 2, 2.4, 0.7)], [rim(a, 2.05, 1.45), rim(b, 2.05, 1.45), rim((a + b) / 2, 2.0, 1.2)]]).paint(MAIN if i % 2 else TRIM)
    m.ball(0.07).at(0, 2.72, 0).paint("brass")


@stall("kiosk", (2.0, 1.4))
def stall_kiosk(m, v):
    """A ship's galley sawn out of a ship, with a flap to serve from and a stove pipe."""
    m.box(2.0, 0.9, 1.4).paint("wreckHull")
    m.box(2.04, 0.16, 1.44).at(0, 0.42, 0).paint(MAIN)
    m.box(2.0, 1.1, 0.12).at(0, 0.9, -0.64).paint("wreckHull")
    for x in (-0.94, 0.94):
        m.box(0.12, 1.1, 1.4).at(x, 0.9, 0).paint("wreckHull")
    m.box(1.76, 1.0, 0.04).at(0, 0.95, -0.55).paint("wreckTar")
    m.box(2.2, 0.09, 0.5).at(0, 0.88, 0.82).paint(WOOD)
    m.loft([[(x, y, z) for z, y in ((-0.85, 2.0), (0, 2.3), (0.85, 2.0), (0.85, 1.92), (-0.85, 1.92))] for x in (-1.15, 1.15)]).paint(DARK)
    # The flap, propped open.
    m.loft([[(x, y, z) for z, y in ((0.72, 1.95), (1.35, 2.2), (1.36, 2.26), (0.72, 2.02))] for x in (-0.9, 0.9)]).paint(MAIN)
    for x in (-0.8, 0.8):
        limb(m, [(x, 1.35, 0.72, 0.03), (x, 2.16, 1.28, 0.03)], DARK, 3)
    m.cylinder(0.12, 0.8, 6).at(0.6, 2.05, -0.35).paint("iron")
    m.cone(0.2, 0.14, 6).at(0.6, 2.86, -0.35).paint("iron")
    m.box(0.24, 0.3, 0.24).at(-0.55, 1.5, -0.35).paint("lantern").use("lamp")
    m.light(-0.55, 1.65, -0.35)
