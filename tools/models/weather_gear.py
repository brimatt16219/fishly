"""
What a player wears against cold, storm and depth (task 5.4), over whatever
else they have on. Each piece is a whole outfit, in pieces for the joints it
covers as the clothes are (`clothes.py`), named `gear-<id>-<joint>` with the id
from packages/content/src/hazards.ts:

- `torso`, `hips`, `upper`, `lower`, `thigh` and `shin` as for clothes, cut for
  the sturdy build and stretched by the game for the others. Hands and feet
  are covered: mittens and gloves are part of `lower`, boots of `shin`.
- `head` hangs from the neck like a hat. The hoods leave the face open, and
  the helmets have a window with nothing in it, so that the face looks out.

A pixel of the game is about 6 cm, so everything is made of a few large
shapes in strong colours: which outfit it is has to be plain at 11 pixels.
Glass Clogs go over the Oilskins, and are only their own `shin`.

They are a group, and so a file, of their own, which the page fetches when
somebody first has one on.
"""

import math

from clothes import CALF, DEPTH, FRONT, GROUND, HEIGHT, LEG, THIGH, UPPER, WIDTH, WRIST, flare
from kit import model

LOWER = 0.3


def piece(gear, joint):
    return model("gear-{:s}-{:s}".format(gear, joint), "weather-gear", sits="joint")


def ring_of(m, radius, count, wide, thick, z, y, colour, turn=0.0):
    """A round frame that faces +z, out of short bars: the window of a helmet."""
    for i in range(count):
        a = turn + i / count * math.tau
        long = 2 * radius * math.tan(math.pi / count) + 0.02
        bar = m.box(long, wide, thick)
        bar.tilt(z=math.degrees(a)).at(-math.sin(a) * radius, y + math.cos(a) * radius, z)
        bar.paint(colour)


def hood(m, colour, rim, thick=0.07, fluffy=0.07):
    """A hood round the head with the face left open, and a thick rim round the face."""
    side = 0.23 + thick / 2
    for x in (-side, side):
        m.box(thick, 0.5, 0.46).at(x, 0.0, -0.03).paint(colour)
    m.box(0.46 + thick * 2, thick + 0.02, 0.48).at(0, 0.48, -0.03).paint(colour)
    m.box(0.46 + thick * 2, 0.52, thick + 0.02).at(0, 0.0, -0.25).paint(colour)
    m.box(0.36, 0.1, 0.34).at(0, 0.54, -0.06).paint(colour)
    front = 0.21
    for x in (-side + 0.01, side - 0.01):
        m.box(thick + 0.02, 0.46, fluffy).at(x, 0.02, front).paint(rim)
    m.box(0.5 + thick, thick + 0.03, fluffy).at(0, 0.45, front).paint(rim)
    m.box(0.46, 0.07, fluffy).at(0, -0.03, front - 0.02).paint(rim)


# ---------------------------------------------------------------- cold

FELT, FELT_DARK, FLEECE, MITTEN = "coralDark", "trunk", "ivoryLight", "sunGold"


@piece("felted-coat", "torso")
def felted_torso(m, v):
    m.box(WIDTH + 0.09, HEIGHT, DEPTH + 0.09).paint(FELT)
    m.box(0.12, HEIGHT - 0.04, 0.04).at(0, 0, FRONT + 0.05).paint(FLEECE)
    for y in (0.12, 0.28, 0.44):
        m.box(0.2, 0.05, 0.05).at(0, y, FRONT + 0.065).paint("woodPale")
    m.box(WIDTH + 0.12, 0.1, DEPTH + 0.13).at(0, HEIGHT - 0.09, 0).paint(FLEECE)
    # The string that the mittens hang from, so that they come home too.
    m.box(WIDTH + 0.1, 0.03, 0.03).tilt(z=6).at(0, 0.36, FRONT + 0.05).paint(MITTEN)


@piece("felted-coat", "hips")
def felted_hips(m, v):
    flare(m, 0.05, -0.36, 0.345, 0.41).paint(FELT)
    flare(m, -0.3, -0.4, 0.41, 0.425).paint(FLEECE)
    for side in (-1, 1):
        m.box(0.15, 0.05, 0.04).at(side * 0.2, -0.13, FRONT + 0.08).paint(FELT_DARK)


@piece("felted-coat", "upper")
def felted_upper(m, v):
    m.box(0.24, UPPER + 0.02, 0.24).at(0, -UPPER, 0).paint(FELT)


@piece("felted-coat", "lower")
def felted_lower(m, v):
    m.box(0.23, 0.2, 0.23).at(0, -0.2, 0).paint(FELT)
    m.box(0.26, 0.07, 0.26).at(0, -0.23, 0).paint(FLEECE)
    m.box(0.2, 0.12, 0.2).at(0, -0.34, 0).paint(MITTEN)
    m.box(0.07, 0.08, 0.09).at(0.11, -0.3, 0.03).paint(MITTEN)


@piece("felted-coat", "thigh")
def felted_thigh(m, v):
    m.box(LEG, THIGH, LEG).at(0, -THIGH, 0).paint("trunk")


@piece("felted-coat", "shin")
def felted_shin(m, v):
    m.box(LEG + 0.02, 0.24, LEG + 0.02).at(0, GROUND + 0.08, 0).paint("post")
    m.box(LEG + 0.07, 0.08, LEG + 0.07).at(0, GROUND + 0.27, 0).paint(FLEECE)
    m.box(LEG + 0.05, 0.13, LEG + 0.14).at(0, GROUND, 0.05).paint("post")


@piece("felted-coat", "head")
def felted_head(m, v):
    hood(m, FELT, FLEECE)
    # Its tail hangs down behind, with a tuft of fleece at the end.
    m.box(0.26, 0.16, 0.14).at(0, 0.42, -0.33).paint(FELT)
    m.box(0.15, 0.24, 0.1).at(0, 0.2, -0.37).paint(FELT_DARK)
    m.box(0.13, 0.11, 0.13).at(0, 0.1, -0.38).paint(FLEECE)


PUFF, PUFF_DARK, FUR = "coralOrange", "mapleOrange", "snow"


def puffs(m, width, depth, rows, top, tall, colour=PUFF):
    """Rolls of down, one under another, every other one a shade darker and a little less wide."""
    for i in range(rows):
        less = 0.03 * (i % 2)
        roll = m.box(width - less, tall + 0.015, depth - less).bevel(min(tall, width) * 0.24)
        roll.at(0, top - (i + 1) * tall, 0).paint(PUFF_DARK if i % 2 else colour)


@piece("down-suit", "torso")
def down_torso(m, v):
    puffs(m, WIDTH + 0.2, DEPTH + 0.22, 4, HEIGHT, 0.155)
    m.box(0.06, 0.56, 0.04).at(0, 0, FRONT + 0.11).paint(FUR)
    m.box(0.15, 0.1, 0.04).at(0.19, 0.32, FRONT + 0.11).paint("clothNavy")


@piece("down-suit", "upper")
def down_upper(m, v):
    puffs(m, 0.29, 0.29, 2, 0.03, 0.17)


@piece("down-suit", "lower")
def down_lower(m, v):
    puffs(m, 0.27, 0.27, 2, 0.0, 0.11)
    m.box(0.22, 0.13, 0.23).at(0, -0.35, 0).paint("clothNavy")


@piece("down-suit", "thigh")
def down_thigh(m, v):
    puffs(m, 0.3, 0.32, 2, 0.02, 0.18)


@piece("down-suit", "shin")
def down_shin(m, v):
    puffs(m, 0.28, 0.3, 1, 0.0, 0.16)
    m.box(LEG + 0.09, 0.2, LEG + 0.16).at(0, GROUND, 0.05).paint("clothNavy")
    m.box(LEG + 0.11, 0.05, LEG + 0.18).at(0, GROUND, 0.05).paint(FUR)


@piece("down-suit", "head")
def down_head(m, v):
    hood(m, PUFF, FUR, 0.11, 0.12)
    m.box(0.3, 0.06, 0.05).at(0, 0.53, 0.2).paint("clothNavy")


# ---------------------------------------------------------------- storm

OIL, OIL_DARK, RUBBER = "coralYellow", "clothMustard", "clothNavy"


@piece("oilskins", "torso")
def oil_torso(m, v):
    m.box(WIDTH + 0.07, HEIGHT, DEPTH + 0.07).paint(OIL)
    m.box(0.09, HEIGHT, 0.03).at(0.07, 0, FRONT + 0.04).paint(OIL_DARK)
    for y in (0.14, 0.32, 0.5):
        m.box(0.12, 0.04, 0.05).at(0.06, y, FRONT + 0.05).paint(RUBBER)
    m.box(WIDTH + 0.12, 0.09, DEPTH + 0.12).at(0, HEIGHT - 0.07, 0).paint(OIL_DARK)


@piece("oilskins", "hips")
def oil_hips(m, v):
    flare(m, 0.05, -0.42, 0.335, 0.45).paint(OIL)
    flare(m, -0.38, -0.44, 0.45, 0.46).paint(OIL_DARK)


@piece("oilskins", "upper")
def oil_upper(m, v):
    m.box(0.22, UPPER + 0.02, 0.22).at(0, -UPPER, 0).paint(OIL)


@piece("oilskins", "lower")
def oil_lower(m, v):
    m.box(0.21, 0.24, 0.21).at(0, -0.23, 0).paint(OIL)
    m.box(0.24, 0.05, 0.24).at(0, -0.24, 0).paint(OIL_DARK)
    m.box(WRIST + 0.02, 0.11, WRIST + 0.03).at(0, -0.33, 0).paint(RUBBER)


@piece("oilskins", "thigh")
def oil_thigh(m, v):
    m.box(LEG + 0.02, THIGH, LEG + 0.02).at(0, -THIGH, 0).paint(OIL_DARK)


@piece("oilskins", "shin")
def oil_shin(m, v):
    m.box(CALF + 0.07, 0.25, CALF + 0.07).at(0, GROUND + 0.08, 0).paint(RUBBER)
    m.box(CALF + 0.09, 0.05, CALF + 0.09).at(0, GROUND + 0.3, 0).paint("canvas")
    m.box(LEG + 0.03, 0.12, LEG + 0.12).at(0, GROUND, 0.05).paint(RUBBER)


@piece("oilskins", "head")
def oil_head(m, v):
    # A sou'wester: short in front, and long behind to keep it off the neck.
    m.lathe([(0.31, 0.44), (0.29, 0.6), (0.18, 0.68), (0, 0.69)], 8).paint(OIL)
    m.box(0.7, 0.05, 0.3).tilt(x=14).at(0, 0.45, 0.2).paint(OIL_DARK)
    m.box(0.62, 0.05, 0.36).tilt(x=-34).at(0, 0.34, -0.36).paint(OIL_DARK)
    for x in (-0.27, 0.27):
        m.box(0.05, 0.42, 0.24).at(x, 0.02, -0.02).paint(OIL)
    m.box(0.52, 0.05, 0.12).at(0, -0.02, 0.17).paint(RUBBER)


@piece("glass-clogs", "shin")
def glass_shin(m, v):
    m.box(CALF + 0.07, 0.2, CALF + 0.07).at(0, GROUND + 0.13, 0).paint(RUBBER)
    # As thick as a paperweight, with a light rim and a bubble in each.
    m.box(LEG + 0.13, 0.09, LEG + 0.26).bevel(0.02).at(0, GROUND, 0.06).paint("glassGreen")
    m.box(LEG + 0.1, 0.12, LEG + 0.2).bevel(0.025).at(0, GROUND + 0.08, 0.05).paint("glassPale")
    m.box(LEG + 0.12, 0.035, 0.1).at(0, GROUND + 0.18, 0.17).paint("glassWhite")
    m.box(LEG + 0.12, 0.05, LEG + 0.12).at(0, GROUND + 0.19, 0).paint("glassGreen")
    m.box(0.06, 0.06, 0.03).at(0.05, GROUND + 0.1, 0.23).paint("glassWhite")


# ---------------------------------------------------------------- depth


def helmet(m, colour, light, dark, sides=10, window=0.17):
    """
    A round helmet with the front left open where the window is, so that the
    face looks out of it: a dome above, a back and two cheeks, and a frame.
    """
    m.lathe([(0.35, 0.4), (0.34, 0.5), (0.25, 0.62), (0.1, 0.68), (0, 0.69)], sides).paint(colour)
    m.box(0.56, 0.42, 0.12).at(0, 0.02, -0.29).paint(colour)
    for x in (-0.3, 0.3):
        m.box(0.12, 0.42, 0.5).at(x, 0.02, -0.03).paint(colour)
    m.lathe([(0.38, -0.05), (0.39, 0.0), (0.36, 0.06)], sides).paint(dark)
    m.box(0.62, 0.1, 0.1).at(0, 0.02, 0.24).paint(colour)
    m.box(0.62, 0.08, 0.1).at(0, 0.4, 0.24).paint(colour)
    ring_of(m, window + 0.045, 8, 0.07, 0.08, 0.31, 0.24, light)
    m.cylinder(0.05, 0.07, 6).at(0, 0.67, 0).paint(light)


def gloves(m, colour, cuff):
    m.box(0.24, 0.05, 0.24).at(0, -0.24, 0).paint(cuff)
    m.box(0.19, 0.12, 0.2).at(0, -0.35, 0).paint(colour)


CLOTH, CLOTH_DARK = "woodPale", "crate"


@piece("canvas-suit", "torso")
def canvas_torso(m, v):
    m.box(WIDTH + 0.1, HEIGHT, DEPTH + 0.12).bevel(0.03).paint(CLOTH)
    m.box(WIDTH + 0.13, 0.07, DEPTH + 0.15).at(0, 0.05, 0).paint("post")
    m.box(0.12, 0.1, 0.04).at(0, 0.035, FRONT + 0.08).paint("brass")
    # The brass collar that the hat screws onto, and the weight on the chest.
    m.lathe([(0.45, 0.42), (0.43, 0.52), (0.34, 0.6)], 10).scale(1, 1, 0.78).paint("brass")
    m.box(0.24, 0.17, 0.05).at(0, 0.21, FRONT + 0.08).paint("iron")


@piece("canvas-suit", "upper")
def canvas_upper(m, v):
    m.box(0.24, UPPER + 0.02, 0.24).at(0, -UPPER, 0).paint(CLOTH)
    m.box(0.25, 0.04, 0.25).at(0, -0.2, 0).paint(CLOTH_DARK)


@piece("canvas-suit", "lower")
def canvas_lower(m, v):
    m.box(0.22, 0.22, 0.22).at(0, -0.21, 0).paint(CLOTH)
    gloves(m, "trunk", "brass")


@piece("canvas-suit", "thigh")
def canvas_thigh(m, v):
    m.box(0.27, THIGH + 0.03, 0.28).at(0, -THIGH, 0).paint(CLOTH)
    m.box(0.16, 0.13, 0.03).at(0, -0.32, 0.145).paint(CLOTH_DARK)


@piece("canvas-suit", "shin")
def canvas_shin(m, v):
    m.box(0.26, 0.19, 0.26).at(0, -0.19, 0).paint(CLOTH)
    m.box(LEG + 0.08, 0.14, LEG + 0.18).at(0, GROUND, 0.05).paint("iron")
    m.box(LEG + 0.1, 0.09, 0.12).at(0, GROUND, 0.19).paint("brass")


@piece("canvas-suit", "head")
def canvas_head(m, v):
    helmet(m, "brass", "sunGold", "plankDark")


METAL, METAL_LIGHT, METAL_DARK = "brass", "sunGold", "plankDark"


@piece("brass-suit", "torso")
def brass_torso(m, v):
    # A bell with somebody in it.
    m.lathe([(0.36, 0.0), (0.43, 0.1), (0.45, 0.3), (0.41, 0.48), (0.3, 0.6)], 12).scale(1, 1, 0.74).paint(METAL)
    for y, wide in ((0.02, 0.41), (0.45, 0.44)):
        m.cylinder(wide, 0.06, 12).scale(1, 1, 0.75).at(0, y, 0).paint(METAL_DARK)
    m.box(0.05, 0.36, 0.05).at(0, 0.09, 0.31).paint(METAL_LIGHT)
    for x in (-0.2, 0.2):
        for y in (0.14, 0.34):
            m.box(0.05, 0.05, 0.06).at(x, y, 0.27).paint(METAL_LIGHT)


@piece("brass-suit", "upper")
def brass_upper(m, v):
    m.ball(0.17, 2).at(0, -0.2, 0).paint(METAL_LIGHT)
    m.cylinder(0.12, 0.2, 8).at(0, -UPPER, 0).paint(METAL)


@piece("brass-suit", "lower")
def brass_lower(m, v):
    m.cylinder(0.15, 0.06, 8).at(0, -0.05, 0).paint(METAL_DARK)
    m.cylinder(0.14, 0.2, 8, 0.12).at(0, -0.23, 0).paint(METAL)
    gloves(m, "iron", METAL_LIGHT)


@piece("brass-suit", "thigh")
def brass_thigh(m, v):
    m.cylinder(0.15, 0.3, 8, 0.17).at(0, -THIGH + 0.04, 0).paint(METAL)
    m.cylinder(0.16, 0.06, 8).at(0, -THIGH, 0).paint(METAL_DARK)


@piece("brass-suit", "shin")
def brass_shin(m, v):
    m.cylinder(0.17, 0.2, 8, 0.14).at(0, -0.2, 0).paint(METAL)
    m.box(LEG + 0.12, 0.15, LEG + 0.2).bevel(0.02).at(0, GROUND, 0.05).paint(METAL_DARK)
    m.box(LEG + 0.13, 0.05, LEG + 0.21).at(0, GROUND, 0.05).paint(METAL_LIGHT)


@piece("brass-suit", "head")
def brass_head(m, v):
    helmet(m, METAL, METAL_LIGHT, METAL_DARK, 12, 0.18)
    # Bars over the window, and a small round one on either side.
    m.box(0.03, 0.4, 0.04).at(0, 0.05, 0.34).paint(METAL_LIGHT)
    for x in (-0.37, 0.37):
        m.box(0.05, 0.18, 0.18).at(x, 0.16, 0.0).paint(METAL_LIGHT)
        m.box(0.06, 0.1, 0.1).at(x, 0.2, 0.0).paint("poolTurquoise")


SHELL, SHELL_DARK, RIB = "bronze", "bronzeDark", "ivoryLight"


def ribs(m, radius, rows, top, tall, squash=1.0):
    """Hoops one under another with a dark seam between: what lets a stiff limb bend."""
    for i in range(rows):
        y = top - (i + 1) * tall
        m.cylinder(radius, tall * 0.7, 8).scale(1, 1, squash).at(0, y + tall * 0.3, 0).paint(SHELL)
        m.cylinder(radius * 0.86, tall * 0.32, 8).scale(1, 1, squash).at(0, y, 0).paint(SHELL_DARK)


@piece("pressure-suit", "torso")
def pressure_torso(m, v):
    m.lathe([(0.4, 0.0), (0.47, 0.12), (0.48, 0.38), (0.42, 0.54), (0.32, 0.62)], 12).scale(1, 1, 0.78).paint(SHELL)
    for y, wide in ((0.1, 0.48), (0.38, 0.49)):
        m.cylinder(wide, 0.05, 12).scale(1, 1, 0.79).at(0, y, 0).paint(RIB)
    m.box(0.2, 0.15, 0.06).at(0, 0.19, 0.36).paint(SHELL_DARK)
    m.box(0.1, 0.07, 0.07).at(0, 0.23, 0.365).paint("lantern")
    for x in (-0.17, 0.17):
        m.cylinder(0.11, 0.46, 8).at(x, 0.08, -0.42).paint(RIB)


@piece("pressure-suit", "upper")
def pressure_upper(m, v):
    m.ball(0.19, 2).at(0, -0.23, 0).paint(RIB)
    ribs(m, 0.15, 2, -0.1, 0.1)


@piece("pressure-suit", "lower")
def pressure_lower(m, v):
    ribs(m, 0.15, 2, 0.0, 0.1)
    m.cylinder(0.16, 0.06, 8).at(0, -0.25, 0).paint(RIB)
    # Two brass fingers and a thumb: enough for a rod.
    for x in (-0.06, 0.06):
        m.box(0.07, 0.13, 0.08).at(x, -0.36, 0.05).paint("brass")
    m.box(0.09, 0.12, 0.07).at(0, -0.35, -0.06).paint("brass")


@piece("pressure-suit", "thigh")
def pressure_thigh(m, v):
    ribs(m, 0.18, 3, 0.02, 0.12)


@piece("pressure-suit", "shin")
def pressure_shin(m, v):
    ribs(m, 0.17, 2, 0.0, 0.1)
    m.box(LEG + 0.15, 0.13, LEG + 0.23).bevel(0.02).at(0, GROUND, 0.05).paint(SHELL_DARK)
    m.box(LEG + 0.16, 0.05, LEG + 0.24).at(0, GROUND, 0.05).paint(RIB)


@piece("pressure-suit", "head")
def pressure_head(m, v):
    helmet(m, SHELL, RIB, SHELL_DARK, 12, 0.18)
    for x in (-0.36, 0.36):
        m.box(0.08, 0.22, 0.22).at(x, 0.14, 0.02).paint(RIB)
        m.box(0.1, 0.12, 0.12).at(x, 0.19, 0.02).paint("lantern")
    m.box(0.3, 0.1, 0.14).at(0, 0.56, 0.2).paint(SHELL_DARK)
    m.box(0.16, 0.08, 0.06).at(0, 0.57, 0.27).paint("lantern")
